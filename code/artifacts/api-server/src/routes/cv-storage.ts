import { Router } from "express";
import { randomUUID, createHmac, timingSafeEqual } from "crypto";
import { requireAdmin } from "../middleware/requireAdmin";
import { uploadRateLimiter } from "../middleware/rateLimiter";
import { objectStorageClient } from "../lib/objectStorage";
import { db, jobApplicationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const SIDECAR_ENDPOINT = "http://127.0.0.1:1106";

function getPrivateDir(): string {
  const dir = process.env.PRIVATE_OBJECT_DIR;
  if (!dir) throw new Error("PRIVATE_OBJECT_DIR not set");
  return dir.endsWith("/") ? dir : `${dir}/`;
}

function parsePath(fullPath: string): { bucket: string; object: string } {
  const path = fullPath.startsWith("/") ? fullPath.slice(1) : fullPath;
  const idx = path.indexOf("/");
  return { bucket: path.slice(0, idx), object: path.slice(idx + 1) };
}

async function signUrl(
  bucket: string,
  object: string,
  method: "PUT" | "GET",
  ttlSec: number
): Promise<string> {
  const res = await fetch(`${SIDECAR_ENDPOINT}/object-storage/signed-object-url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      bucket_name: bucket,
      object_name: object,
      method,
      expires_at: new Date(Date.now() + ttlSec * 1000).toISOString(),
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`Signing failed: ${res.status}`);
  const { signed_url } = (await res.json()) as { signed_url: string };
  return signed_url;
}

const router = Router();

router.post("/cv/upload-url", uploadRateLimiter, async (req, res) => {
  try {
    const dir = getPrivateDir();
    const rawName = (req.body as { name?: string }).name?.trim() ?? "";
    const ts = Date.now();
    const safeName = rawName
      ? rawName.replace(/[/\\:*?"<>|]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").slice(0, 80)
      : randomUUID();
    const fileName = `${safeName}-${ts}.pdf`;
    const objectKey = `cv/${fileName}`;
    const fullPath = `${dir}${objectKey}`;
    const { bucket, object } = parsePath(fullPath);
    const uploadURL = await signUrl(bucket, object, "PUT", 900);
    const objectPath = `/objects/${objectKey}`;
    res.json({ uploadURL, objectPath });
  } catch (err) {
    req.log.error({ err }, "Failed to generate CV upload URL");
    res.status(500).json({ error: "Failed to generate upload URL" });
  }
});

router.get("/cv/signed-url", requireAdmin, async (req, res) => {
  try {
    const objectPath = req.query.path as string;
    if (!objectPath?.startsWith("/objects/cv/")) {
      res.status(400).json({ error: "Invalid object path" });
      return;
    }
    const dir = getPrivateDir();
    const key = objectPath.slice("/objects/".length);
    const fullPath = `${dir}${key}`;
    const { bucket, object } = parsePath(fullPath);
    const [exists] = await objectStorageClient.bucket(bucket).file(object).exists();
    if (!exists) {
      res.status(404).json({ error: "CV not found" });
      return;
    }
    const signedUrl = await signUrl(bucket, object, "GET", 300);
    res.json({ signedUrl });
  } catch (err) {
    req.log.error({ err }, "Failed to generate CV signed URL");
    res.status(500).json({ error: "Failed to generate download URL" });
  }
});

router.get("/cv/download/:id", async (req, res) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

    const token = req.query.token as string;
    if (!token) { res.status(401).json({ error: "Missing token" }); return; }

    const secret = process.env.ADMIN_PASSWORD ?? "masara2024";
    const expected = createHmac("sha256", secret).update(`cv-download:${id}`).digest("hex");
    let valid = false;
    try {
      const a = Buffer.from(token); const b = Buffer.from(expected);
      if (a.length === b.length) valid = timingSafeEqual(a, b);
    } catch { valid = false; }

    if (!valid) { res.status(401).json({ error: "Invalid token" }); return; }

    const [job] = await db.select().from(jobApplicationsTable).where(eq(jobApplicationsTable.id, id));
    if (!job || !job.cvUrl) { res.status(404).json({ error: "CV not found" }); return; }

    const objectPath = job.cvUrl;
    if (!objectPath.startsWith("/objects/cv/")) { res.status(400).json({ error: "Invalid CV path" }); return; }

    const dir = getPrivateDir();
    const key = objectPath.slice("/objects/".length);
    const fullPath = `${dir}${key}`;
    const { bucket, object } = parsePath(fullPath);

    const [exists] = await objectStorageClient.bucket(bucket).file(object).exists();
    if (!exists) { res.status(404).json({ error: "CV file not found in storage" }); return; }

    const signedUrl = await signUrl(bucket, object, "GET", 600);
    res.redirect(302, signedUrl);
  } catch (err) {
    req.log.error({ err }, "Failed to serve CV download");
    res.status(500).json({ error: "Download failed" });
  }
});

export default router;
