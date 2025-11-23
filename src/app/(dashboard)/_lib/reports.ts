import { entries } from "@db/schema";
import { sql, sum } from "drizzle-orm";
import type { MonthlyReportRow } from "@/app/(dashboard)/_types/report";
import { db } from "@/lib/db";

const monthKey = sql<string>`to_char(date_trunc('month', ${entries.date}), 'YYYY-MM')`;
const monthOrder = sql`date_trunc('month', ${entries.date})`;

export async function aggregateMonthly(months = 12): Promise<MonthlyReportRow[]> {
  const rows = await db
    .select({
      month: monthKey,
      income: sum(sql`case when ${entries.type} = 'income' then ${entries.amount} else 0 end`),
      expense: sum(sql`case when ${entries.type} = 'expense' then ${entries.amount} else 0 end`),
      monthOrder,
    })
    .from(entries)
    .groupBy(monthKey, monthOrder)
    .orderBy(sql`${monthOrder} desc`)
    .limit(months);

  return rows
    .map((row) => {
      const income = Number(row.income ?? 0);
      const expense = Number(row.expense ?? 0);
      return {
        month: row.month,
        income,
        expense,
        balance: income - expense,
      } satisfies MonthlyReportRow;
    })
    .reverse();
}
