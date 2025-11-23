import { NextResponse } from "next/server";
import { z } from "zod";
import { aggregateTotals } from "@/app/(dashboard)/_lib/entries";
import { aggregateMonthly } from "@/app/(dashboard)/_lib/reports";

const querySchema = z.object({
  months: z.coerce.number().int().min(1).max(24).default(12),
});

export async function GET(request: Request) {
  const searchParams = Object.fromEntries(new URL(request.url).searchParams.entries());
  const parsed = querySchema.safeParse(searchParams);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_QUERY",
          message: "クエリパラメータが不正です",
          details: parsed.error.flatten(),
        },
      },
      { status: 400 },
    );
  }
  const { months } = parsed.data;

  const [monthly, totals] = await Promise.all([aggregateMonthly(months), aggregateTotals()]);

  return NextResponse.json({ monthly, totals });
}
