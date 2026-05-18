import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import os from "os";
import sharp from "sharp";
import { db, servicesTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { requireAdmin } from "../middleware/requireAdmin";
import { uploadToGcs } from "../lib/gcsUpload";

const router = Router();

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, os.tmpdir()),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `service-${Date.now()}${ext}`);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
});

async function compressAndUploadServiceImage(filePath: string, label?: string): Promise<string> {
  const compressedPath = filePath.replace(/\.[^.]+$/, ".webp");
  await sharp(filePath)
    .resize({ width: 1200, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(compressedPath);
  if (compressedPath !== filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
  const objectPath = await uploadToGcs(compressedPath, "image/webp", label);
  return `/api/storage${objectPath}`;
}

const SEED_SERVICES = [
  {
    nameAr: "أنظمة الأمن والمراقبة",
    nameEn: "Security & Surveillance Systems",
    descriptionAr: "توريد وتركيب كاميرات المراقبة بأحدث التقنيات لضمان أعلى مستويات الأمان لمنشآتك.",
    descriptionEn: "Supply and installation of surveillance cameras using the latest technology.",
    category: "security",
    icon: "camera",
    imageUrl: "https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=800&h=500&fit=crop&q=80",
  },
  {
    nameAr: "أنظمة الإنذار",
    nameEn: "Alarm Systems",
    descriptionAr: "تصميم وتركيب أنظمة إنذار الحريق والاقتحام مع عقود صيانة دورية.",
    descriptionEn: "Design and installation of fire and intrusion alarm systems.",
    category: "security",
    icon: "bell",
    imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=500&fit=crop&q=80",
  },
  {
    nameAr: "أجهزة البصمة والحضور",
    nameEn: "Fingerprint & Attendance Devices",
    descriptionAr: "توريد وتركيب أجهزة البصمة وأنظمة الحضور والانصراف والتحكم في الدخول.",
    descriptionEn: "Supply and installation of fingerprint and access control systems.",
    category: "access",
    icon: "fingerprint",
    imageUrl: "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=800&h=500&fit=crop&q=80",
  },
  {
    nameAr: "شبكات الحاسب والبنية التحتية",
    nameEn: "Computer Networks & Infrastructure",
    descriptionAr: "تصميم وتنفيذ شبكات LAN/WAN وتركيب البنية التحتية للاتصالات بأعلى معايير الجودة.",
    descriptionEn: "Design and implementation of LAN/WAN networks and communications infrastructure.",
    category: "network",
    icon: "network",
    imageUrl: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&h=500&fit=crop&q=80",
  },
  {
    nameAr: "تجهيز غرف الداتا والسيرفرات",
    nameEn: "Data Centers & Server Rooms",
    descriptionAr: "تصميم وتجهيز غرف الخوادم ومراكز البيانات بمعدات احترافية وأنظمة تبريد وطاقة.",
    descriptionEn: "Design and setup of server rooms and data centers.",
    category: "datacenter",
    icon: "server",
    imageUrl: "https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?w=800&h=500&fit=crop&q=80",
  },
  {
    nameAr: "أجهزة UPS وإمداد الطاقة",
    nameEn: "UPS & Power Supply",
    descriptionAr: "توريد وتركيب أجهزة UPS وحلول إمداد الطاقة غير المنقطعة لحماية معداتك.",
    descriptionEn: "Supply and installation of UPS and uninterruptible power solutions.",
    category: "power",
    icon: "zap",
    imageUrl: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=800&h=500&fit=crop&q=80",
  },
  {
    nameAr: "خدمات تقنية المعلومات",
    nameEn: "IT Services",
    descriptionAr: "دعم فني شامل، صيانة الحاسبات، وحلول تقنية المعلومات للشركات والمؤسسات.",
    descriptionEn: "Comprehensive technical support, computer maintenance, and IT solutions.",
    category: "it",
    icon: "monitor",
    imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=500&fit=crop&q=80",
  },
  {
    nameAr: "عقود الصيانة الدورية",
    nameEn: "Maintenance Contracts",
    descriptionAr: "عقود صيانة دورية شاملة لجميع الأنظمة المثبتة لضمان استمرارية العمل.",
    descriptionEn: "Comprehensive periodic maintenance contracts for all installed systems.",
    category: "maintenance",
    icon: "wrench",
    imageUrl: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&h=500&fit=crop&q=80",
  },
  {
    nameAr: "أعمال الكهرباء",
    nameEn: "Electrical Works",
    descriptionAr: "تصميم وتنفيذ أعمال الكهرباء للمنشآت التجارية والصناعية، من لوحات الكهرباء والأسلاك الكهربائية وأنظمة الإضاءة وصولاً إلى التأريض والحماية الكهربائية.",
    descriptionEn: "Design and implementation of electrical works for commercial and industrial facilities.",
    category: "electrical",
    icon: "zap",
    imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=500&fit=crop&q=80",
  },
];

async function seedServices() {
  const existing = await db.select().from(servicesTable);
  if (existing.length === 0) {
    await db.insert(servicesTable).values(SEED_SERVICES);
  }
}

router.get("/services", async (_req, res) => {
  await seedServices();
  const rows = await db.select().from(servicesTable).orderBy(asc(servicesTable.sortOrder));
  res.json(rows.map(serializeService));
});

function parseFeatures(val: unknown): string {
  if (Array.isArray(val)) return JSON.stringify(val);
  if (typeof val === "string") {
    try { JSON.parse(val); return val; } catch { return "[]"; }
  }
  return "[]";
}

function serializeService(row: typeof servicesTable.$inferSelect) {
  return {
    ...row,
    featuresAr: (() => { try { return JSON.parse(row.featuresAr); } catch { return []; } })(),
    featuresEn: (() => { try { return JSON.parse(row.featuresEn); } catch { return []; } })(),
  };
}

router.post("/services", requireAdmin, async (req, res) => {
  const body = req.body as {
    nameAr: string; nameEn: string; descriptionAr: string;
    descriptionEn?: string; featuresAr?: unknown; featuresEn?: unknown;
    category?: string; icon?: string; imageUrl?: string | null; active?: boolean;
  };
  const [row] = await db.insert(servicesTable).values({
    nameAr: body.nameAr,
    nameEn: body.nameEn,
    descriptionAr: body.descriptionAr,
    descriptionEn: body.descriptionEn ?? "",
    featuresAr: parseFeatures(body.featuresAr),
    featuresEn: parseFeatures(body.featuresEn),
    category: body.category ?? "general",
    icon: body.icon ?? "star",
    imageUrl: body.imageUrl ?? null,
    active: body.active ?? true,
  }).returning();
  res.status(201).json(serializeService(row));
});

router.put("/services/:id", requireAdmin, async (req, res) => {
  const id = parseInt(String(req.params.id), 10);
  const body = req.body as Partial<{
    nameAr: string; nameEn: string; descriptionAr: string;
    descriptionEn: string; featuresAr: unknown; featuresEn: unknown;
    category: string; icon: string; imageUrl: string | null; active: boolean;
  }>;
  const updateData: Record<string, unknown> = { ...body, updatedAt: new Date() };
  if (body.featuresAr !== undefined) updateData.featuresAr = parseFeatures(body.featuresAr);
  if (body.featuresEn !== undefined) updateData.featuresEn = parseFeatures(body.featuresEn);
  const [row] = await db.update(servicesTable)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .set(updateData as any)
    .where(eq(servicesTable.id, id))
    .returning();
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(serializeService(row));
});

router.delete("/services/:id", requireAdmin, async (req, res) => {
  const id = parseInt(String(req.params.id), 10);
  await db.delete(servicesTable).where(eq(servicesTable.id, id));
  res.status(204).end();
});

router.post("/services/:id/image", requireAdmin, upload.single("image"), async (req, res) => {
  const id = parseInt(String(req.params.id), 10);
  if (!req.file) { res.status(400).json({ error: "No image file provided" }); return; }
  const [svc] = await db.select({ nameAr: servicesTable.nameAr, nameEn: servicesTable.nameEn })
    .from(servicesTable).where(eq(servicesTable.id, id));
  const label = svc?.nameAr || svc?.nameEn || undefined;
  const imageUrl = await compressAndUploadServiceImage(req.file.path, label);
  const [row] = await db.update(servicesTable)
    .set({ imageUrl, updatedAt: new Date() })
    .where(eq(servicesTable.id, id))
    .returning();
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(row);
});

export default router;
