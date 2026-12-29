import { and, desc, eq, like } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertStrategicLead, InsertUser, strategicLeads, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createStrategicLead(lead: InsertStrategicLead) {
  const db = await getDb();
  if (!db) return { persisted: false, id: null as number | null };
  try {
    const [result] = await db.insert(strategicLeads).values(lead);
    const insertId = (result as { insertId?: number } | undefined)?.insertId;
    return { persisted: true, id: typeof insertId === "number" && insertId > 0 ? insertId : null };
  } catch (error) {
    console.error("[Database] Failed to persist strategic lead:", error);
    return { persisted: false, id: null as number | null };
  }
}

export async function updateStrategicLeadNotes(id: number, notes: string) {
  const db = await getDb();
  if (!db) return false;
  try {
    await db.update(strategicLeads).set({ notes }).where(eq(strategicLeads.id, id));
    return true;
  } catch (error) {
    console.error("[Database] Failed to update strategic lead notes:", error);
    return false;
  }
}

export async function deleteStrategicLead(id: number) {
  const db = await getDb();
  if (!db) return false;
  try {
    await db.delete(strategicLeads).where(eq(strategicLeads.id, id));
    return true;
  } catch (error) {
    console.error("[Database] Failed to delete strategic lead:", error);
    return false;
  }
}

/** Lead "conta-pf-pago" já gravado para o código, se houver (dedupe sem migração). */
export async function findPaidNoticeLead(code: string) {
  const db = await getDb();
  if (!db) return null;
  try {
    const rows = await db
      .select()
      .from(strategicLeads)
      .where(and(eq(strategicLeads.source, "conta-pf-pago"), like(strategicLeads.notes, `%${code}%`)))
      .orderBy(desc(strategicLeads.createdAt))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error("[Database] Failed to look up paid notice lead:", error);
    return null;
  }
}

export async function getStrategicLeadById(id: number) {
  const db = await getDb();
  if (!db) return null;
  try {
    const rows = await db.select().from(strategicLeads).where(eq(strategicLeads.id, id)).limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error("[Database] Failed to get strategic lead:", error);
    return null;
  }
}

export async function listStrategicLeads(limit = 200) {
  const db = await getDb();
  if (!db) return [];
  try {
    return await db.select().from(strategicLeads).orderBy(desc(strategicLeads.createdAt)).limit(limit);
  } catch (error) {
    console.error("[Database] Failed to list strategic leads:", error);
    return [];
  }
}
