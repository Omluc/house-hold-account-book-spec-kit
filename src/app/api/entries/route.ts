import { NextResponse } from "next/server";
import {
  countEntries,
  createEntry,
  getEntriesStats,
  listEntries,
} from "@/app/(dashboard)/_lib/entries";
import { entrySchema, parsePagination } from "@/app/(dashboard)/_lib/schema";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const { limit, offset } = parsePagination(request.url);
  const memoQuery = (() => {
    const raw = url.searchParams.get("memo");
    if (!raw) return undefined;
    const trimmed = raw.trim();
    return trimmed.length === 0 ? undefined : trimmed;
  })();
  const [stats, entries, filteredTotal] = await Promise.all([
    getEntriesStats(),
    listEntries({ limit, offset, memoQuery }),
    memoQuery ? countEntries({ memoQuery }) : Promise.resolve<number | null>(null),
  ]);

  const { total, income, expense, balance } = stats;
  const responseTotal = memoQuery ? filteredTotal ?? 0 : total;
  const effectiveLimit = typeof limit === "number" ? limit : entries.length;
  return NextResponse.json({
    entries,
    total: responseTotal,
    limit: effectiveLimit,
    offset,
    totals: { income, expense, balance },
  });
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = entrySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_INPUT",
          message: "入力値が不正です",
          details: parsed.error.flatten(),
        },
      },
      { status: 400 },
    );
  }
  const entry = await createEntry(parsed.data);
  return NextResponse.json(entry, { status: 201 });
}
