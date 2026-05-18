import { pgTable, serial, text, timestamp, boolean, integer } from "drizzle-orm/pg-core";

export const portfolioTable = pgTable("portfolio", {
  id: serial("id").primaryKey(),
  titleAr: text("title_ar").notNull().default(""),
  titleEn: text("title_en").notNull().default(""),
  descriptionAr: text("description_ar").notNull().default(""),
  imageUrl: text("image_url").notNull(),
  category: text("category").notNull().default(""),
  categoryEn: text("category_en").notNull().default(""),
  subcategory: text("subcategory").notNull().default(""),
  subcategoryEn: text("subcategory_en").notNull().default(""),
  mediaType: text("media_type").notNull().default("image"),
  sortOrder: integer("sort_order").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Portfolio = typeof portfolioTable.$inferSelect;
export type NewPortfolio = typeof portfolioTable.$inferInsert;
