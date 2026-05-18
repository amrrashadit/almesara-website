import crypto from "node:crypto";
import { type Request, type Response, type NextFunction } from "express";

export function getAdminToken(): string {
  const secret = process.env.ADMIN_PASSWORD ?? "masara2024";
  return crypto.createHmac("sha256", secret).update("admin-token").digest("hex");
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const token = authHeader.slice(7);
  const expected = getAdminToken();

  let valid = false;
  try {
    const tokenBuf = Buffer.from(token);
    const expectedBuf = Buffer.from(expected);
    if (tokenBuf.length === expectedBuf.length) {
      valid = crypto.timingSafeEqual(tokenBuf, expectedBuf);
    }
  } catch {
    valid = false;
  }

  if (!valid) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  next();
}
