import { eq, desc, count } from "drizzle-orm";
import { db } from "./db";
import { entries } from "@db/schema";
import type { Entry, EntryInput } from "@/types/entry";

const toDateString = (value: string | Date) =>
  typeof value === "string" ? value : value.toISOString().slice(0, 10);

const toISOString = (value: string | Date) =>
  value instanceof Date ? value.toISOString() : new Date(value).toISOString();

const map = (row: typeof entries.$inferSelect): Entry => ({
  id: row.id,
  date: toDateString(row.date),
  type: row.type,
  amount: row.amount,
  memo: row.memo ?? undefined,
  createdAt: toISOString(row.createdAt),
  updatedAt: toISOString(row.updatedAt),
});

type ListArgs = { limit?: number; offset?: number };

export async function listEntries({ limit, offset }: ListArgs = {}): Promise<Entry[]> {
  const rows = await db
    .select()
    .from(entries)
    .orderBy(desc(entries.date), desc(entries.createdAt))
    .limit(limit ?? 100)
    .offset(offset ?? 0);
  return rows.map(map);
}

export async function getEntry(id: string): Promise<Entry | null> {
  const rows = await db.select().from(entries).where(eq(entries.id, id)).limit(1);
  return rows[0] ? map(rows[0]) : null;
}

export async function createEntry(data: EntryInput): Promise<Entry> {
  const rows = await db
    .insert(entries)
    .values({
      id: crypto.randomUUID(),
      date: data.date,
      type: data.type,
      amount: data.amount,
      memo: data.memo,
    })
    .returning();
  return map(rows[0]);
}

export async function deleteEntry(id: string): Promise<void> {
  await db.delete(entries).where(eq(entries.id, id));
}

export async function countEntries(): Promise<number> {
  const [row] = await db.select({ value: count() }).from(entries);
  return Number(row?.value ?? 0);
}
