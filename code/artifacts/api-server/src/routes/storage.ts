import { Router } from "express";
import { gcsFileFromObjectPath } from "../lib/gcsUpload";
import { Readable } from "stream";

const router = Router();

/**
 * Serve GCS objects stored under PRIVATE_OBJECT_DIR.
 * Path: /api/storage/objects/<key>
 * Uses router.use() for catch-all (Express 5 compatible)
 */
router.use("/storage/objects", async (req, res) => {
  const objectPath = `/objects${req.path}`;

  const gcsFile = gcsFileFromObjectPath(objectPath);
  if (!gcsFile) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  try {
    const [exists] = await gcsFile.exists();
    if (!exists) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    const [metadata] = await gcsFile.getMetadata();
    const contentType = (metadata.contentType as string) || "application/octet-stream";

    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=31536000");
    if (metadata.size) res.setHeader("Content-Length", String(metadata.size));

    const stream = gcsFile.createReadStream();
    Readable.from(stream).pipe(res);
  } catch {
    res.status(404).json({ error: "Not found" });
  }
});

export default router;
