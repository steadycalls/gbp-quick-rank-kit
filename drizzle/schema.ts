import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Purchases table - tracks all $49 kit purchases
 */
export const purchases = mysqlTable("purchases", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  businessName: varchar("businessName", { length: 255 }).notNull(),
  businessAddress: text("businessAddress").notNull(),
  businessPhone: varchar("businessPhone", { length: 50 }),
  businessWebsite: varchar("businessWebsite", { length: 500 }),
  status: mysqlEnum("status", ["pending", "processing", "completed", "failed"]).default("pending").notNull(),
  paymentId: varchar("paymentId", { length: 255 }),
  amount: int("amount").default(4900).notNull(), // stored in cents
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Purchase = typeof purchases.$inferSelect;
export type InsertPurchase = typeof purchases.$inferInsert;

/**
 * Generated kits table - stores the AI-generated audit and content
 */
export const generatedKits = mysqlTable("generatedKits", {
  id: int("id").autoincrement().primaryKey(),
  purchaseId: int("purchaseId").notNull(),
  userId: int("userId").notNull(),
  
  // GBP Audit Results
  completenessScore: int("completenessScore"),
  categoryRecommendations: text("categoryRecommendations"),
  optimizedDescription: text("optimizedDescription"),
  photoStrategy: text("photoStrategy"),
  reviewStrategy: text("reviewStrategy"),
  qaRecommendations: text("qaRecommendations"),
  
  // Generated Website Content
  websiteHtml: text("websiteHtml"),
  websiteContent: text("websiteContent"),
  schemaMarkup: text("schemaMarkup"),
  
  // Implementation Guide
  implementationGuide: text("implementationGuide"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type GeneratedKit = typeof generatedKits.$inferSelect;
export type InsertGeneratedKit = typeof generatedKits.$inferInsert;