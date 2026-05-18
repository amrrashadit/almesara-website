import { pgTable, serial, text, timestamp, boolean } from "drizzle-orm/pg-core";

export const servicesTable = pgTable("services", {
  id: serial("id").primaryKey(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en").notNull(),
  descriptionAr: text("description_ar").notNull(),
  descriptionEn: text("description_en").notNull().default(""),
  featuresAr: text("features_ar").notNull().default("[]"),
  featuresEn: text("features_en").notNull().default("[]"),
  category: text("category").notNull().default("general"),
  icon: text("icon").notNull().default("star"),
  imageUrl: text("image_url"),
  active: boolean("active").notNull().default(true),
  sortOrder: serial("sort_order"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Service = typeof servicesTable.$inferSelect;
export type NewService = typeof servicesTable.$inferInsert;
