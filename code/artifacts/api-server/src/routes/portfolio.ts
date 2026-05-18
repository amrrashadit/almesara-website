import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import os from "os";
import sharp from "sharp";
import { db, portfolioTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { requireAdmin } from "../middleware/requireAdmin";
import { uploadToGcs } from "../lib/gcsUpload";

const router = Router();

const VIDEO_EXTS = [".mp4", ".mov", ".avi", ".mkv", ".webm"];

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, os.tmpdir()),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `portfolio-${Date.now()}${ext}`);
    },
  }),
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = /\.(jpg|jpeg|png|gif|webp|mp4|mov|avi|mkv|webm)$/i;
    if (allowed.test(path.extname(file.originalname))) cb(null, true);
    else cb(new Error("Only image and video files are allowed"));
  },
});

async function processAndUpload(filePath: string, originalName: string, label?: string): Promise<{ fileUrl: string; mediaType: string }> {
  const ext = path.extname(originalName).toLowerCase();
  const isVideo = VIDEO_EXTS.includes(ext);

  if (isVideo) {
    const objectPath = await uploadToGcs(filePath, `video/${ext.slice(1)}`, label);
    return { fileUrl: `/api/storage${objectPath}`, mediaType: "video" };
  }

  const compressedPath = path.join(os.tmpdir(), `portfolio-compressed-${Date.now()}.webp`);
  await sharp(filePath)
    .resize({ width: 1200, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(compressedPath);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

  const objectPath = await uploadToGcs(compressedPath, "image/webp", label);
  return { fileUrl: `/api/storage${objectPath}`, mediaType: "image" };
}

router.get("/portfolio", async (_req, res) => {
  const rows = await db.select().from(portfolioTable)
    .where(eq(portfolioTable.active, true))
    .orderBy(asc(portfolioTable.sortOrder), asc(portfolioTable.createdAt));
  res.json(rows);
});

router.get("/portfolio/all", requireAdmin, async (_req, res) => {
  const rows = await db.select().from(portfolioTable)
    .orderBy(asc(portfolioTable.sortOrder), asc(portfolioTable.createdAt));
  res.json(rows);
});

router.get("/portfolio/categories", async (_req, res) => {
  const rows = await db.select({ category: portfolioTable.category, subcategory: portfolioTable.subcategory })
    .from(portfolioTable)
    .where(eq(portfolioTable.active, true));
  const cats = new Map<string, Set<string>>();
  for (const r of rows) {
    const cat = r.category?.trim() || "";
    const sub = r.subcategory?.trim() || "";
    if (!cat) continue;
    if (!cats.has(cat)) cats.set(cat, new Set());
    if (sub) cats.get(cat)!.add(sub);
  }
  const result = Array.from(cats.entries()).map(([category, subs]) => ({
    category,
    subcategories: Array.from(subs),
  }));
  res.json(result);
});

router.post("/portfolio", requireAdmin, upload.single("file"), async (req, res) => {
  if (!req.file) { res.status(400).json({ error: "No file provided" }); return; }

  const body = req.body as {
    titleAr?: string; titleEn?: string; descriptionAr?: string;
    category?: string; categoryEn?: string; subcategory?: string; subcategoryEn?: string; sortOrder?: string;
  };
  const label = body.titleAr?.trim() || body.titleEn?.trim() || undefined;

  let processed: { fileUrl: string; mediaType: string };
  try {
    processed = await processAndUpload(req.file.path, req.file.originalname, label);
  } catch (err) {
    if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    req.log.error({ err }, "Portfolio upload/processing failed");
    res.status(500).json({ error: "Upload failed" });
    return;
  }
  const { fileUrl, mediaType } = processed;
  const [row] = await db.insert(portfolioTable).values({
    titleAr: body.titleAr ?? "",
    titleEn: body.titleEn ?? "",
    descriptionAr: body.descriptionAr ?? "",
    category: body.category ?? "",
    categoryEn: body.categoryEn ?? "",
    subcategory: body.subcategory ?? "",
    subcategoryEn: body.subcategoryEn ?? "",
    mediaType,
    imageUrl: fileUrl,
    sortOrder: body.sortOrder ? parseInt(body.sortOrder, 10) : 0,
    active: true,
  }).returning();
  res.status(201).json(row);
});

router.put("/portfolio/:id", requireAdmin, async (req, res) => {
  const id = parseInt(String(req.params.id), 10);
  const body = req.body as Partial<{
    titleAr: string; titleEn: string; descriptionAr: string;
    category: string; categoryEn: string; subcategory: string; subcategoryEn: string;
    mediaType: string; sortOrder: number; active: boolean;
  }>;
  const [row] = await db.update(portfolioTable).set(body).where(eq(portfolioTable.id, id)).returning();
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(row);
});

router.put("/portfolio/:id/image", requireAdmin, upload.single("file"), async (req, res) => {
  const id = parseInt(String(req.params.id), 10);
  if (!req.file) { res.status(400).json({ error: "No file provided" }); return; }

  const [existing] = await db.select({ titleAr: portfolioTable.titleAr, titleEn: portfolioTable.titleEn })
    .from(portfolioTable).where(eq(portfolioTable.id, id));
  const label = existing?.titleAr?.trim() || existing?.titleEn?.trim() || undefined;

  let processed: { fileUrl: string; mediaType: string };
  try {
    processed = await processAndUpload(req.file.path, req.file.originalname, label);
  } catch (err) {
    if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    req.log.error({ err }, "Portfolio image replace failed");
    res.status(500).json({ error: "Upload failed" });
    return;
  }

  const [row] = await db.update(portfolioTable)
    .set({ imageUrl: processed.fileUrl, mediaType: processed.mediaType })
    .where(eq(portfolioTable.id, id))
    .returning();
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(row);
});

router.delete("/portfolio/:id", requireAdmin, async (req, res) => {
  const id = parseInt(String(req.params.id), 10);
  await db.delete(portfolioTable).where(eq(portfolioTable.id, id));
  res.status(204).end();
});

export default router;
