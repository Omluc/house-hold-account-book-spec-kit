"use client";

import { useMemo } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import useSWR from "swr";
import { reportKeys } from "@/app/(dashboard)/_actions/reports";
import type { ReportResponse } from "@/app/(dashboard)/_types/report";
import { AppHeader } from "@/components/app-header";
import { PageShell } from "@/components/page-shell";
import { AmountText } from "@/components/typography";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/features/dashboard/components/stat-card";
import { EmptyState, InlineAlert, Skeleton } from "@/features/shared/components";
import { fetcher } from "@/utils/fetcher";
import { formatCurrency, formatMonthLabel } from "@/utils/format";

export default function ReportPage() {
  const { data, error, isLoading } = useSWR<ReportResponse>(reportKeys.summary, fetcher);
  const monthly = data?.monthly ?? [];
  const chartHeight = 340;
  const hasData = monthly.length > 0;

  const yMax = useMemo(() => {
    if (!hasData) return undefined;
    const maxVal = Math.max(...monthly.flatMap((row) => [row.income ?? 0, row.expense ?? 0]), 0);
    return maxVal === 0 ? 1000 : undefined;
  }, [hasData, monthly]);

  return (
    <PageShell maxWidthClassName="max-w-5xl">
      <AppHeader title="レポート" />

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl bg-white shadow-sm" />
          ))}
        </div>
      ) : error ? (
        <InlineAlert variant="error" className="rounded-xl border border-rose-200 bg-rose-50 p-4">
          レポートの取得に失敗しました。リロードして再試行してください。
        </InlineAlert>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2">
          <StatCard label="収入累計" value={data?.totals.income ?? 0} tone="green" />
          <StatCard label="支出累計" value={data?.totals.expense ?? 0} tone="red" />
        </section>
      )}

      <Card>
        <CardHeader className="flex items-center justify-between">
          <div>
            <CardTitle>月次推移</CardTitle>
            <CardDescription>直近12か月の収入・支出</CardDescription>
          </div>
          <span className="text-xs text-zinc-500">単位: 円</span>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-[320px] rounded-lg bg-zinc-100" />
          ) : !hasData ? (
            <EmptyState
              title="まだデータがありません"
              description="レポートに必要な記録がまだありません。追加するとここに推移が出ます。"
              align="center"
            />
          ) : (
            <>
              <div className="sr-only" id="monthly-chart-desc">
                直近12か月の収入と支出の推移を示す折れ線グラフ。縦軸は金額（円）、横軸は年月。
              </div>
              <div
                className="w-full min-w-[280px]"
                style={{ height: chartHeight }}
                role="img"
                aria-label="収支の月次推移グラフ"
                aria-describedby="monthly-chart-desc"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthly} margin={{ top: 20, right: 16, left: 0, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12 }}
                      tickFormatter={formatMonthLabel}
                    />
                    <YAxis
                      width={96}
                      domain={yMax ? [0, yMax] : undefined}
                      tickFormatter={(v: number) => formatCurrency(v)}
                    />
                    <Tooltip
                      formatter={(value: number) => formatCurrency(value)}
                      labelFormatter={(label: string) => `${formatMonthLabel(label)} の合計`}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="income"
                      name="収入"
                      stroke="#16a34a"
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="expense"
                      name="支出"
                      stroke="#dc2626"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {monthly.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">月次サマリ</CardTitle>
            <CardDescription>月ごとの収支一覧</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="min-w-full divide-y divide-zinc-100 text-sm">
              <thead className="bg-zinc-50 text-zinc-600">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">月</th>
                  <th className="px-3 py-2 text-right font-medium">収入</th>
                  <th className="px-3 py-2 text-right font-medium">支出</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {monthly.map((row) => (
                  <tr key={row.month} className="hover:bg-zinc-50">
                    <td className="px-3 py-2 font-medium text-zinc-800">
                      {formatMonthLabel(row.month)}
                    </td>
                    <td className="px-3 py-2">
                      <AmountText
                        as="span"
                        value={row.income}
                        variant="positive"
                        size="sm"
                        align="right"
                        className="block"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <AmountText
                        as="span"
                        value={row.expense}
                        variant="negative"
                        size="sm"
                        align="right"
                        className="block"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </PageShell>
  );
}
