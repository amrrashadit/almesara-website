import { Router } from "express";
import { db, siteSettingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAdmin } from "../middleware/requireAdmin";
import { sendTestNotification } from "../lib/notifications";

const router = Router();

const DEFAULT_SETTINGS: Record<string, string> = {
  phone: "0581213137",
  whatsapp: "966581213137",
  email: "amr@almsara.com",
  address: "الرياض، المملكة العربية السعودية",
  addressEn: "Riyadh, Saudi Arabia",
  workingHours: "الأحد – الخميس: 8 صباحاً – 5 مساءً",
  workingHoursEn: "Sunday – Thursday: 8 AM – 5 PM",
  visitorCount: "5000",
  twitter: "",
  linkedin: "",
  instagram: "",
  facebook: "",
  youtube: "",
  snapchat: "",
  tiktok: "",
  smtp_host: "",
  smtp_port: "",
  smtp_servername: "",
  smtp_user: "",
  smtp_pass: "",
  ultramsg_instance: "",
  ultramsg_token: "",
  callmebot_apikey: "",
  mapLat: "",
  mapLng: "",
  crNumber: "",
  vatNumber: "",
};

async function ensureDefaults() {
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    const existing = await db.select().from(siteSettingsTable).where(eq(siteSettingsTable.key, key));
    if (existing.length === 0) {
      await db.insert(siteSettingsTable).values({ key, value }).onConflictDoNothing();
    }
  }
}

router.get("/settings", async (_req, res) => {
  await ensureDefaults();
  const rows = await db.select().from(siteSettingsTable);
  const result: Record<string, string> = {};
  for (const row of rows) result[row.key] = row.value;
  res.json(result);
});

router.post("/visit", async (_req, res) => {
  await ensureDefaults();
  const rows = await db.select().from(siteSettingsTable).where(eq(siteSettingsTable.key, "visitorCount"));
  const current = rows.length > 0 ? parseInt(rows[0].value, 10) : 5000;
  const next = current + 1;
  await db.update(siteSettingsTable).set({ value: String(next), updatedAt: new Date() }).where(eq(siteSettingsTable.key, "visitorCount"));
  res.json({ count: next });
});

router.put("/settings", requireAdmin, async (req, res) => {
  const body = req.body as Record<string, string>;
  for (const [key, value] of Object.entries(body)) {
    if (typeof value !== "string") continue;
    const existing = await db.select().from(siteSettingsTable).where(eq(siteSettingsTable.key, key));
    if (existing.length > 0) {
      await db.update(siteSettingsTable).set({ value, updatedAt: new Date() }).where(eq(siteSettingsTable.key, key));
    } else {
      await db.insert(siteSettingsTable).values({ key, value });
    }
  }
  const rows = await db.select().from(siteSettingsTable);
  const result: Record<string, string> = {};
  for (const row of rows) result[row.key] = row.value;
  res.json(result);
});

router.post("/settings/test-notification", requireAdmin, async (req, res) => {
  try {
    const result = await sendTestNotification();
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Test notification failed");
    res.status(500).json({ error: "Failed to send test notification" });
  }
});

export default router;
