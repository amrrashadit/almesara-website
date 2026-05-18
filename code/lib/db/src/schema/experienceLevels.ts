import { pgTable, serial, text, timestamp, unique } from "drizzle-orm/pg-core";

export const experienceLevelsTable = pgTable("experience_levels", {
  id: serial("id").primaryKey(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [unique("experience_levels_name_ar_unique").on(t.nameAr)]);

export type ExperienceLevel = typeof experienceLevelsTable.$inferSelect;
