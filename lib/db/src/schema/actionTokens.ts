import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";

export const actionTokensTable = pgTable("action_tokens", {
  id: serial("id").primaryKey(),
  token: text("token").notNull().unique(),
  bookingId: integer("booking_id").notNull(),
  action: text("action").notNull(), // confirmed | completed | rejected
  usedAt: timestamp("used_at"),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type ActionToken = typeof actionTokensTable.$inferSelect;
