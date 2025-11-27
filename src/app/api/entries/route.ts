import { NextResponse } from "next/server";
import { createEntry, getEntriesStats, listEntries } from "@/app/(dashboard)/_lib/entries";
import { entrySchema, parsePagination } from "@/app/(dashboard)/_lib/schema";

export async function GET(request: Request) {
  const { limit, offset } = parsePagination(request.url);
  const [entries, stats] = await Promise.all([listEntries({ limit, offset }), getEntriesStats()]);
  const { total, income, expense, balance } = stats;
  const effectiveLimit = typeof limit === "number" ? limit : entries.length;
  return NextResponse.json({
    entries,
    total,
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
