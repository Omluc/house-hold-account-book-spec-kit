"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/features/dashboard/components/stat-card";
import { Skeleton } from "@/features/shared/components";
import { fetcher } from "@/utils/fetcher";

const currency = (value: number) =>
  value.toLocaleString("ja-JP", { style: "currency", currency: "JPY", maximumFractionDigits: 0 });
const formatMonth = (value: string) => {
  const [y, m] = value.split("-");
  if (!y || !m) return value;
  return `${Number(y)}年${Number(m)}月`;
};

export default function ReportPage() {
  const { data, error, isLoading } = useSWR<ReportResponse>(reportKeys.summary, fetcher);
  const monthly = data?.monthly ?? [];
  const [ready, setReady] = useState(false);
  const chartRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(0);
  const chartHeight = 340;

  useEffect(() => setReady(true), []);

  useEffect(() => {
    const el = chartRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry?.contentRect?.width) {
        setChartWidth(entry.contentRect.width);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hasData = ready && monthly.length > 0;
  const yMax = useMemo(() => {
    if (!hasData) return undefined;
    const maxVal = Math.max(...monthly.flatMap((row) => [row.income ?? 0, row.expense ?? 0]), 0);
    return maxVal === 0 ? 1000 : undefined;
  }, [hasData, monthly]);

  return (
    <PageShell maxWidthClassName="max-w-5xl">
      <AppHeader eyebrow="レポート" title="レポート" subtitle="収支の推移をまとめて確認" />

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl bg-white shadow-sm" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          レポートの取得に失敗しました。リロードして再試行してください。
        </div>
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
            <CardDescription>直近12か月の収入・支出推移</CardDescription>
          </div>
          <span className="text-xs text-zinc-500">単位: 円</span>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-[320px] rounded-lg bg-zinc-100" />
          ) : !hasData ? (
            <div className="rounded-lg border border-dashed border-zinc-200 bg-zinc-50 p-6 text-sm text-zinc-600">
              まだレポートを作成できるデータがありません。記録を追加するとここに推移が表示されます。
            </div>
          ) : (
            <>
              <div className="sr-only" id="monthly-chart-desc">
                直近12か月の収入と支出の推移を示す折れ線グラフ。縦軸は金額（円）、横軸は年月。
              </div>
              <div
                className="w-full min-w-[280px]"
                style={{ height: chartHeight }}
                ref={chartRef}
                role="img"
                aria-label="収支の月次推移グラフ"
                aria-describedby="monthly-chart-desc"
              >
                {chartWidth > 0 ? (
                  <ResponsiveContainer width={chartWidth} height={chartHeight}>
                    <LineChart data={monthly} margin={{ top: 20, right: 16, left: 0, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} tickFormatter={formatMonth} />
                      <YAxis
                        width={96}
                        domain={yMax ? [0, yMax] : undefined}
                        tickFormatter={(v: number) => `￥${v.toLocaleString("ja-JP")}`}
                      />
                      <Tooltip
                        formatter={(value: number) => currency(value)}
                        labelFormatter={(label: string) => `${formatMonth(label)} の合計`}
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
                ) : (
                  <div className="h-full w-full animate-pulse rounded-lg bg-zinc-100" />
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {monthly.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">月次サマリ一覧</CardTitle>
            <CardDescription>月ごとの収支をテーブルで確認</CardDescription>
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
                      {formatMonth(row.month)}
                    </td>
                    <td className="px-3 py-2 text-right text-emerald-700">
                      {currency(row.income)}
                    </td>
                    <td className="px-3 py-2 text-right text-rose-700">{currency(row.expense)}</td>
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
