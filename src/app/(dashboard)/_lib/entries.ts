import { entries } from "@db/schema";
import { format, formatISO, parseISO } from "date-fns";
import { asc, count, desc, eq, ilike, sql, sum } from "drizzle-orm";
import type { Entry, EntryInput } from "@/app/(dashboard)/_types/entry";
import { db } from "@/lib/db";

const normalizeDate = (value: string | Date) => (value instanceof Date ? value : parseISO(value));

const map = (row: typeof entries.$inferSelect): Entry => ({
  id: row.id,
  date: format(normalizeDate(row.date), "yyyy-MM-dd"),
  type: row.type,
  amount: row.amount,
  memo: row.memo ?? undefined,
  createdAt: formatISO(normalizeDate(row.createdAt)),
  updatedAt: formatISO(normalizeDate(row.updatedAt)),
});

type ListArgs = { limit?: number; offset?: number; memoQuery?: string };
type CountArgs = { memoQuery?: string };

const buildMemoFilter = (memoQuery?: string) => {
  const normalized = memoQuery?.trim();
  return normalized && normalized.length > 0
    ? ilike(entries.memo, `%${normalized}%`)
    : undefined;
};

export async function listEntries({ limit, offset, memoQuery }: ListArgs = {}): Promise<Entry[]> {
  const memoFilter = buildMemoFilter(memoQuery);
  const baseQuery = db.select().from(entries);
  const filteredQuery = memoFilter ? baseQuery.where(memoFilter) : baseQuery;
  const orderedQuery = filteredQuery.orderBy(
    desc(entries.date),
    desc(entries.createdAt),
    asc(entries.memo),
  );
  const limitedQuery = typeof limit === "number" ? orderedQuery.limit(limit) : orderedQuery;
  const finalQuery =
    typeof offset === "number" && offset > 0 ? limitedQuery.offset(offset) : limitedQuery;

  const rows = await finalQuery;
  return rows.map(map);
}

export async function countEntries({ memoQuery }: CountArgs = {}): Promise<number> {
  const memoFilter = buildMemoFilter(memoQuery);
  const baseQuery = db.select({ value: count() }).from(entries);
  const filteredQuery = memoFilter ? baseQuery.where(memoFilter) : baseQuery;
  const [row] = await filteredQuery;
  return Number(row?.value ?? 0);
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
      memo: data.memo?.trim() || undefined,
    })
    .returning();
  return map(rows[0]);
}

export async function deleteEntry(id: string): Promise<boolean> {
  const [deleted] = await db.delete(entries).where(eq(entries.id, id)).returning();
  return Boolean(deleted);
}

export async function getEntriesStats(): Promise<{
  total: number;
  income: number;
  expense: number;
  balance: number;
}> {
  const [row] = await db
    .select({
      total: count(),
      income: sum(sql`case when ${entries.type} = 'income' then ${entries.amount} else 0 end`),
      expense: sum(sql`case when ${entries.type} = 'expense' then ${entries.amount} else 0 end`),
    })
    .from(entries);
  const total = Number(row?.total ?? 0);
  const income = Number(row?.income ?? 0);
  const expense = Number(row?.expense ?? 0);
  return { total, income, expense, balance: income - expense };
}

export async function aggregateTotals(): Promise<{
  income: number;
  expense: number;
  balance: number;
}> {
  const { income, expense, balance } = await getEntriesStats();
  return { income, expense, balance };
}
