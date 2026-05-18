import { execFile } from "node:child_process";
import { promisify } from "node:util";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";
import { Router } from "express";
import multer from "multer";
import JSZip from "jszip";
import { requireAdmin, getAdminToken } from "../middleware/requireAdmin";
import { objectStorageClient } from "../lib/objectStorage";

const execFileAsync = promisify(execFile);
const router = Router();
const BUCKET = process.env.DEFAULT_OBJECT_STORAGE_BUCKET_ID ?? "";
const DB_URL = process.env.DATABASE_URL ?? "";

const WORKSPACE_ROOT = "/home/runner/workspace";

const EXCLUDE_DIRS = new Set([
  "node_modules", "dist", ".git", ".cache", ".local",
  "attached_assets", ".replit-artifact",
]);
const EXCLUDE_FILENAMES = new Set([
  "pnpm-lock.yaml", "masara_db_export.sql", "masara_export.tar.gz",
]);
const EXCLUDE_EXTS = new Set([".map", ".log"]);

function collectSourceFiles(dir: string, relBase: string, entries: { relPath: string; absPath: string }[]): void {
  let items: string[];
  try { items = fs.readdirSync(dir); } catch { return; }
  for (const item of items) {
    if (EXCLUDE_FILENAMES.has(item)) continue;
    const abs = path.join(dir, item);
    let stat: fs.Stats;
    try { stat = fs.statSync(abs); } catch { continue; }
    const rel = relBase ? `${relBase}/${item}` : item;
    if (stat.isDirectory()) {
      if (EXCLUDE_DIRS.has(item)) continue;
      collectSourceFiles(abs, rel, entries);
    } else {
      if (EXCLUDE_EXTS.has(path.extname(item).toLowerCase())) continue;
      if (stat.size > 5 * 1024 * 1024) continue;
      entries.push({ relPath: rel, absPath: abs });
    }
  }
}

async function archiveSourceCode(): Promise<Buffer> {
  const zip = new JSZip();
  const entries: { relPath: string; absPath: string }[] = [];
  collectSourceFiles(WORKSPACE_ROOT, "", entries);
  for (const { relPath, absPath } of entries) {
    try {
      const contents = fs.readFileSync(absPath);
      zip.file(relPath, contents);
    } catch { /* skip unreadable */ }
  }
  return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
}

function requireAdminFlexible(
  req: import("express").Request,
  res: import("express").Response,
  next: import("express").NextFunction
): void {
  const queryToken = req.query.token as string | undefined;
  if (queryToken) {
    const expected = getAdminToken();
    if (queryToken === expected) { next(); return; }
    res.status(401).json({ error: "Unauthorized" }); return;
  }
  requireAdmin(req, res, next);
}

async function dumpDatabase(): Promise<Buffer> {
  const tmpFile = path.join(os.tmpdir(), `masara-db-${Date.now()}.sql`);
  try {
    await execFileAsync("pg_dump", [
      "--dbname", DB_URL,
      "--clean",
      "--if-exists",
      "--no-owner",
      "--no-acl",
      "--file", tmpFile,
    ]);
    const sql = fs.readFileSync(tmpFile);
    return sql;
  } finally {
    if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
  }
}

async function restoreDatabase(sqlBuffer: Buffer): Promise<void> {
  const tmpFile = path.join(os.tmpdir(), `masara-restore-${Date.now()}.sql`);
  try {
    fs.writeFileSync(tmpFile, sqlBuffer);
    await execFileAsync("psql", [
      "--dbname", DB_URL,
      "--file", tmpFile,
      "--single-transaction",
      "--quiet",
    ]);
  } finally {
    if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
  }
}

router.get("/admin/backup/storage", requireAdminFlexible, async (req, res) => {
  if (!BUCKET) { res.status(500).json({ error: "Object storage not configured" }); return; }
  try {
    const bucket = objectStorageClient.bucket(BUCKET);
    const [files] = await bucket.getFiles();
    const zip = new JSZip();
    await Promise.all(
      files.filter((f) => f.name && !f.name.endsWith("/")).map(async (file) => {
        const [contents] = await file.download();
        zip.file(file.name, contents);
      })
    );
    const zipBuffer = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
    const date = new Date().toISOString().slice(0, 10);
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="masara-storage-backup-${date}.zip"`);
    res.setHeader("Content-Length", zipBuffer.length);
    res.send(zipBuffer);
  } catch (err) {
    req.log.error(err, "Storage backup failed");
    if (!res.headersSent) res.status(500).json({ error: "Backup failed" });
  }
});

router.get("/admin/backup/code", requireAdminFlexible, async (req, res) => {
  try {
    req.log.info("Starting code backup...");
    const zipBuffer = await archiveSourceCode();
    const date = new Date().toISOString().slice(0, 10);
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="masara-code-backup-${date}.zip"`);
    res.setHeader("Content-Length", zipBuffer.length);
    req.log.info({ size: zipBuffer.length }, "Code backup complete");
    res.send(zipBuffer);
  } catch (err) {
    req.log.error(err, "Code backup failed");
    if (!res.headersSent) res.status(500).json({ error: "Backup failed" });
  }
});

router.get("/admin/backup/full", requireAdminFlexible, async (req, res) => {
  if (!BUCKET || !DB_URL) {
    res.status(500).json({ error: "Server not configured" }); return;
  }
  try {
    req.log.info("Starting full backup...");
    const zip = new JSZip();

    const [sqlBuffer, [storageFiles], codeZipBuffer] = await Promise.all([
      dumpDatabase(),
      objectStorageClient.bucket(BUCKET).getFiles(),
      archiveSourceCode(),
    ]);

    zip.file("database.sql", sqlBuffer);

    const storageFolder = zip.folder("storage")!;
    await Promise.all(
      storageFiles
        .filter((f) => f.name && !f.name.endsWith("/"))
        .map(async (file) => {
          const [contents] = await file.download();
          storageFolder.file(file.name, contents);
        })
    );

    const codeInner = await JSZip.loadAsync(codeZipBuffer);
    const codeFolder = zip.folder("code")!;
    await Promise.all(
      Object.entries(codeInner.files).map(async ([name, entry]) => {
        if (entry.dir) return;
        const data = await entry.async("nodebuffer");
        codeFolder.file(name, data);
      })
    );

    const zipBuffer = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
    const date = new Date().toISOString().slice(0, 10);
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="masara-full-backup-${date}.zip"`);
    res.setHeader("Content-Length", zipBuffer.length);
    req.log.info({ size: zipBuffer.length }, "Full backup complete");
    res.send(zipBuffer);
  } catch (err) {
    req.log.error(err, "Full backup failed");
    if (!res.headersSent) res.status(500).json({ error: "Backup failed" });
  }
});

const restoreUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 100 * 1024 * 1024 } });

router.post("/admin/restore/full", requireAdmin, restoreUpload.single("backup"), async (req, res) => {
  if (!req.file) { res.status(400).json({ error: "No file uploaded" }); return; }
  if (!BUCKET || !DB_URL) { res.status(500).json({ error: "Server not configured" }); return; }

  try {
    req.log.info({ size: req.file.size }, "Starting full restore...");
    const zip = await JSZip.loadAsync(req.file.buffer);

    const sqlFile = zip.file("database.sql");
    if (!sqlFile) { res.status(400).json({ error: "Invalid backup: missing database.sql" }); return; }

    const sqlBuffer = Buffer.from(await sqlFile.async("arraybuffer"));
    await restoreDatabase(sqlBuffer);
    req.log.info("Database restored");

    const storageEntries = Object.entries(zip.files).filter(
      ([name, entry]) => name.startsWith("storage/") && !entry.dir
    );

    const bucket = objectStorageClient.bucket(BUCKET);
    await Promise.all(
      storageEntries.map(async ([name, entry]) => {
        const objectName = name.replace(/^storage\//, "");
        if (!objectName) return;
        const contents = Buffer.from(await entry.async("arraybuffer"));
        const gcsFile = bucket.file(objectName);
        await gcsFile.save(contents);
      })
    );

    req.log.info({ files: storageEntries.length }, "Storage restored");
    res.json({ ok: true, message: `تمت الاستعادة بنجاح — ${storageEntries.length} ملف` });
  } catch (err) {
    req.log.error(err, "Full restore failed");
    res.status(500).json({ error: "فشلت الاستعادة، تأكد من صحة الملف" });
  }
});

export default router;
