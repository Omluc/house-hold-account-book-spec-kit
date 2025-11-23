import { NextResponse } from "next/server";
import { z } from "zod";
import { createEntry, listEntries, countEntries } from "../../lib/entries";

const dateRegex = /^\d{4}-\d{2}-\d{2}$/; // YYYY-MM-DD

const entrySchema = z.object({
  date: z.string().regex(dateRegex, "日付はYYYY-MM-DD形式で入力してください"),
  type: z.enum(["income", "expense"]),
  amount: z.number().int().positive(),
  memo: z.string().optional(),
});

const parsePagination = (url: string) => {
  const searchParams = new URL(url).searchParams;
  const limit = Number(searchParams.get("limit") ?? 50);
  const offset = Number(searchParams.get("offset") ?? 0);
  const safeLimit = Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 100) : 50;
  const safeOffset = Number.isFinite(offset) ? Math.max(offset, 0) : 0;
  return { limit: safeLimit, offset: safeOffset };
};

export async function GET(request: Request) {
  const { limit, offset } = parsePagination(request.url);
  const [entries, total] = await Promise.all([
    listEntries({ limit, offset }),
    countEntries(),
  ]);
  return NextResponse.json({ entries, total, limit, offset });
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = entrySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.format() }, { status: 400 });
  }
  const entry = await createEntry(parsed.data);
  return NextResponse.json(entry, { status: 201 });
}
