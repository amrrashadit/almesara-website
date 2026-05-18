import { Router } from "express";
import { db, jobTypesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAdmin } from "../middleware/requireAdmin";

const router = Router();

router.get("/job-types", async (_req, res) => {
  const rows = await db.select().from(jobTypesTable);
  res.json(rows);
});

router.post("/job-types", requireAdmin, async (req, res) => {
  const { nameAr, nameEn } = req.body as { nameAr?: unknown; nameEn?: unknown };
  if (typeof nameAr !== "string" || nameAr.trim().length < 2 ||
      typeof nameEn !== "string" || nameEn.trim().length < 2) {
    res.status(400).json({ error: "nameAr and nameEn are required (min 2 chars)" });
    return;
  }
  const [created] = await db
    .insert(jobTypesTable)
    .values({ nameAr: nameAr.trim(), nameEn: nameEn.trim() })
    .returning();
  res.status(201).json(created);
});

router.delete("/job-types/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  await db.delete(jobTypesTable).where(eq(jobTypesTable.id, id));
  res.status(204).send();
});

export default router;
