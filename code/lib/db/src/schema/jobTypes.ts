import { pgTable, serial, text, timestamp, unique } from "drizzle-orm/pg-core";

export const jobTypesTable = pgTable("job_types", {
  id: serial("id").primaryKey(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [unique("job_types_name_ar_unique").on(t.nameAr)]);

export type JobType = typeof jobTypesTable.$inferSelect;
