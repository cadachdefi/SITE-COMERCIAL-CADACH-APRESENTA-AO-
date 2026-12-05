import { int, json, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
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

export const strategicLeads = mysqlTable("strategic_leads", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  company: varchar("company", { length: 180 }),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 40 }).notNull(),
  profile: varchar("profile", { length: 80 }).notNull(),
  pains: json("pains").notNull(),
  interests: json("interests").notNull(),
  timing: varchar("timing", { length: 80 }),
  notes: text("notes"),
  source: varchar("source", { length: 64 }).default("site-triage").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type StrategicLead = typeof strategicLeads.$inferSelect;
export type InsertStrategicLead = typeof strategicLeads.$inferInsert;
