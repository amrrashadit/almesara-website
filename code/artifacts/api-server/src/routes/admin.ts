import crypto from "node:crypto";
import { Router } from "express";
import { getAdminToken } from "../middleware/requireAdmin";

const router = Router();

router.post("/admin/login", (req, res) => {
  const { password } = req.body as { password?: unknown };

  if (typeof password !== "string" || password.length === 0) {
    res.status(400).json({ error: "Password required" });
    return;
  }

  const adminPassword = process.env.ADMIN_PASSWORD ?? "masara2024";

  let valid = false;
  try {
    const inputBuf = Buffer.from(password);
    const secretBuf = Buffer.from(adminPassword);
    if (inputBuf.length === secretBuf.length) {
      valid = crypto.timingSafeEqual(inputBuf, secretBuf);
    }
  } catch {
    valid = false;
  }

  if (!valid) {
    res.status(401).json({ error: "Invalid password" });
    return;
  }

  const token = getAdminToken();
  res.json({ token });
});

export default router;
