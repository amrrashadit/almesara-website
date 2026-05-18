import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import os from "os";
import sharp from "sharp";
import { db, clientsTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { requireAdmin } from "../middleware/requireAdmin";
import { uploadToGcs } from "../lib/gcsUpload";

const router = Router();

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, os.tmpdir()),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `client-${Date.now()}${ext}`);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
});

async function compressAndUploadLogo(filePath: string, label?: string): Promise<string> {
  const compressedPath = filePath.replace(/\.[^.]+$/, `-out-${Date.now()}.png`);
  await sharp(filePath)
    .resize({ width: 400, withoutEnlargement: true })
    .png({ compressionLevel: 8 })
    .toFile(compressedPath);
  if (compressedPath !== filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
  const objectPath = await uploadToGcs(compressedPath, "image/png", label);
  return `/api/storage${objectPath}`;
}

router.get("/clients", async (_req, res) => {
  const rows = await db.select().from(clientsTable)
    .where(eq(clientsTable.active, true))
    .orderBy(asc(clientsTable.sortOrder), asc(clientsTable.createdAt));
  res.json(rows);
});

router.get("/clients/all", requireAdmin, async (_req, res) => {
  const rows = await db.select().from(clientsTable)
    .orderBy(asc(clientsTable.sortOrder), asc(clientsTable.createdAt));
  res.json(rows);
});

router.post("/clients", requireAdmin, upload.single("logo"), async (req, res) => {
  if (!req.file) { res.status(400).json({ error: "No logo file provided" }); return; }
  const body = req.body as { nameAr?: string; nameEn?: string; website?: string; sortOrder?: string };
  if (!body.nameAr?.trim() && !body.nameEn?.trim()) {
    if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(400).json({ error: "nameAr or nameEn is required" });
    return;
  }

  const label = body.nameAr?.trim() || body.nameEn?.trim() || undefined;
  let logoUrl: string;
  try {
    logoUrl = await compressAndUploadLogo(req.file.path, label);
  } catch (err) {
    if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    req.log.error({ err }, "Logo upload failed");
    res.status(500).json({ error: "Upload failed" });
    return;
  }

  const [row] = await db.insert(clientsTable).values({
    nameAr: body.nameAr ?? "",
    nameEn: body.nameEn ?? "",
    logoUrl,
    website: body.website ?? null,
    sortOrder: body.sortOrder ? parseInt(body.sortOrder, 10) : 0,
    active: true,
  }).returning();
  res.status(201).json(row);
});

router.put("/clients/:id", requireAdmin, async (req, res) => {
  const id = parseInt(String(req.params.id), 10);
  const body = req.body as Partial<{ nameAr: string; nameEn: string; website: string; sortOrder: number; active: boolean }>;
  const [row] = await db.update(clientsTable).set(body).where(eq(clientsTable.id, id)).returning();
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(row);
});

router.post("/clients/:id/logo", requireAdmin, upload.single("logo"), async (req, res) => {
  if (!req.file) { res.status(400).json({ error: "No logo file provided" }); return; }
  const id = parseInt(String(req.params.id), 10);
  const [existing] = await db.select({ nameAr: clientsTable.nameAr, nameEn: clientsTable.nameEn })
    .from(clientsTable).where(eq(clientsTable.id, id));
  const label = existing?.nameAr?.trim() || existing?.nameEn?.trim() || undefined;
  let logoUrl: string;
  try {
    logoUrl = await compressAndUploadLogo(req.file.path, label);
  } catch (err) {
    if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    req.log.error({ err }, "Logo upload failed");
    res.status(500).json({ error: "Upload failed" });
    return;
  }
  const [row] = await db.update(clientsTable).set({ logoUrl }).where(eq(clientsTable.id, id)).returning();
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(row);
});

router.delete("/clients/:id", requireAdmin, async (req, res) => {
  const id = parseInt(String(req.params.id), 10);
  await db.delete(clientsTable).where(eq(clientsTable.id, id));
  res.status(204).end();
});

export default router;
