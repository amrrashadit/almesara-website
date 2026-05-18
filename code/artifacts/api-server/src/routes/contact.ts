import { Router } from "express";
import { db, contactMessagesTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import { requireAdmin } from "../middleware/requireAdmin";
import { submissionRateLimiter } from "../middleware/rateLimiter";
import { sendContactNotification } from "../lib/notifications";

const router = Router();

router.post("/contact", submissionRateLimiter, async (req, res) => {
  const body = req.body as {
    name?: string;
    phone?: string;
    email?: string;
    subject?: string;
    message?: string;
  };

  if (!body.name || !body.phone || !body.email || !body.subject || !body.message) {
    res.status(400).json({ error: "جميع الحقول مطلوبة" });
    return;
  }

  const data = {
    name: String(body.name).slice(0, 200),
    phone: String(body.phone).slice(0, 30),
    email: String(body.email).slice(0, 200),
    subject: String(body.subject).slice(0, 300),
    message: String(body.message).slice(0, 2000),
  };

  const [created] = await db.insert(contactMessagesTable).values(data).returning();

  sendContactNotification(data).catch(() => {});

  res.status(201).json(created);
});

router.get("/contact-messages", requireAdmin, async (_req, res) => {
  const rows = await db
    .select()
    .from(contactMessagesTable)
    .orderBy(desc(contactMessagesTable.createdAt));
  res.json(rows);
});

export default router;
