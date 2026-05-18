import { Router } from "express";
import { db, quoteRequestsTable, jobApplicationsTable } from "@workspace/db";
import { desc, eq, count } from "drizzle-orm";
import { SubmitQuoteRequestBody } from "@workspace/api-zod";
import { sendQuoteNotification } from "../lib/notifications";
import { requireAdmin } from "../middleware/requireAdmin";
import { submissionRateLimiter } from "../middleware/rateLimiter";

const QUOTE_STATUSES = ["pending", "reviewed", "completed", "rejected"] as const;
type QuoteStatus = typeof QUOTE_STATUSES[number];

const router = Router();

router.post("/quotes", submissionRateLimiter, async (req, res) => {
  const parsed = SubmitQuoteRequestBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error });
    return;
  }
  const [created] = await db
    .insert(quoteRequestsTable)
    .values(parsed.data)
    .returning();

  sendQuoteNotification(parsed.data).catch(() => {});

  res.status(201).json(created);
});

router.get("/quotes", requireAdmin, async (_req, res) => {
  const rows = await db
    .select()
    .from(quoteRequestsTable)
    .orderBy(desc(quoteRequestsTable.createdAt));
  res.json(rows);
});

router.put("/quotes/:id/status", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const status = (req.body as { status?: string }).status;
  if (!status || !(QUOTE_STATUSES as readonly string[]).includes(status)) {
    res.status(400).json({ error: "Invalid status" }); return;
  }
  const [row] = await db
    .update(quoteRequestsTable)
    .set({ status: status as QuoteStatus })
    .where(eq(quoteRequestsTable.id, id))
    .returning();
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(row);
});

router.get("/quotes/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [row] = await db
    .select()
    .from(quoteRequestsTable)
    .where(eq(quoteRequestsTable.id, id));
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(row);
});

router.get("/stats", requireAdmin, async (_req, res) => {
  const [totalQuotesRow] = await db.select({ value: count() }).from(quoteRequestsTable);
  const [pendingQuotesRow] = await db
    .select({ value: count() })
    .from(quoteRequestsTable)
    .where(eq(quoteRequestsTable.status, "pending"));
  const [totalJobsRow] = await db.select({ value: count() }).from(jobApplicationsTable);
  const [pendingJobsRow] = await db
    .select({ value: count() })
    .from(jobApplicationsTable)
    .where(eq(jobApplicationsTable.status, "pending"));

  res.json({
    totalQuotes: totalQuotesRow?.value ?? 0,
    totalApplications: totalJobsRow?.value ?? 0,
    pendingQuotes: pendingQuotesRow?.value ?? 0,
    pendingApplications: pendingJobsRow?.value ?? 0,
  });
});

export default router;
