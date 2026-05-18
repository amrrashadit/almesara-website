import fs from "fs";
import path from "path";
import { objectStorageClient } from "./objectStorage";

function getPrivateDir(): string {
  const dir = process.env.PRIVATE_OBJECT_DIR;
  if (!dir) throw new Error("PRIVATE_OBJECT_DIR not set");
  return dir.endsWith("/") ? dir : `${dir}/`;
}

function parsePath(fullPath: string): { bucket: string; object: string } {
  const p = fullPath.startsWith("/") ? fullPath.slice(1) : fullPath;
  const idx = p.indexOf("/");
  return { bucket: p.slice(0, idx), object: p.slice(idx + 1) };
}

/**
 * Converts a label (Arabic or English) into a safe filename slug.
 * Keeps Arabic/English/digits, replaces spaces and invalid chars with "-".
 */
export function toFileSlug(label: string): string {
  return label
    .trim()
    .replace(/[/\\:*?"<>|]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

/**
 * Uploads a local file to GCS under PRIVATE_OBJECT_DIR/media/<name-timestamp>.<ext>
 * If label is provided, the file is named "<slug>-<timestamp><ext>", otherwise uses timestamp only.
 * Deletes the local file after uploading.
 * Returns the object path used for serving: /objects/media/<filename>
 */
export async function uploadToGcs(
  localFilePath: string,
  contentType = "application/octet-stream",
  label?: string
): Promise<string> {
  const ext = path.extname(localFilePath).toLowerCase();
  const ts = Date.now();
  const baseName = label ? `${toFileSlug(label)}-${ts}` : `${ts}`;
  const objectKey = `media/${baseName}${ext}`;
  const fullGcsPath = `${getPrivateDir()}${objectKey}`;
  const { bucket, object } = parsePath(fullGcsPath);

  const gcsFile = objectStorageClient.bucket(bucket).file(object);
  await gcsFile.save(fs.readFileSync(localFilePath), {
    contentType,
    metadata: { cacheControl: "public, max-age=31536000" },
  });

  fs.unlinkSync(localFilePath);

  return `/objects/media/${baseName}${ext}`;
}

/**
 * Resolves a stored object path (/objects/...) to a GCS File handle.
 * Returns null if the path doesn't start with /objects/.
 */
export function gcsFileFromObjectPath(objectPath: string) {
  if (!objectPath.startsWith("/objects/")) return null;
  const key = objectPath.slice("/objects/".length);
  const fullPath = `${getPrivateDir()}${key}`;
  const { bucket, object } = parsePath(fullPath);
  return objectStorageClient.bucket(bucket).file(object);
}
