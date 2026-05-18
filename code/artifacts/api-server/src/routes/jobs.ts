import { Router } from "express";
import { db, jobApplicationsTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { SubmitJobApplicationBody } from "@workspace/api-zod";
import { sendJobNotification } from "../lib/notifications";
import { requireAdmin } from "../middleware/requireAdmin";
import { submissionRateLimiter } from "../middleware/rateLimiter";

const JOB_STATUSES = ["pending", "reviewed", "accepted", "rejected"] as const;
type JobStatus = typeof JOB_STATUSES[number];

const router = Router();

router.post("/jobs", submissionRateLimiter, async (req, res) => {
  const parsed = SubmitJobApplicationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error });
    return;
  }
  const [created] = await db
    .insert(jobApplicationsTable)
    .values(parsed.data)
    .returning();

  sendJobNotification({ id: created.id, ...parsed.data, cvUrl: created.cvUrl }).catch(() => {});

  res.status(201).json(created);
});

router.put("/jobs/:id/status", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const status = (req.body as { status?: string }).status;
  if (!status || !(JOB_STATUSES as readonly string[]).includes(status)) {
    res.status(400).json({ error: "Invalid status" }); return;
  }
  const [row] = await db
    .update(jobApplicationsTable)
    .set({ status: status as JobStatus })
    .where(eq(jobApplicationsTable.id, id))
    .returning();
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  res.json(row);
});

router.get("/jobs", requireAdmin, async (_req, res) => {
  const rows = await db
    .select()
    .from(jobApplicationsTable)
    .orderBy(desc(jobApplicationsTable.createdAt));
  res.json(rows);
});

export default router;
