"use client";

import { Check } from "lucide-react";
import { useMemo, useState } from "react";
import useSWR, { mutate } from "swr";
import { entryKeys } from "@/app/(dashboard)/_actions/entries";
import type { EntryListResponse } from "@/app/(dashboard)/_types/entry";
import { AppHeader } from "@/components/app-header";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DetailModal, HistoryEntryRow } from "@/features/history/components";
import { Skeleton } from "@/features/shared/components";
import { fetcher } from "@/utils/fetcher";

export default function HistoryPage() {
  const PAGE_SIZE = 50;
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<"all" | "income" | "expense">("all");
  const pageKey = entryKeys.paginated(page * PAGE_SIZE, PAGE_SIZE);
  const { data, error, isLoading } = useSWR<EntryListResponse>(pageKey, fetcher);
  const entries = data?.entries ?? [];
  const total = data?.total ?? 0;
  const hasPrev = page > 0;
  const hasNext = (page + 1) * PAGE_SIZE < total;
  const filteredEntries = useMemo(
    () => entries.filter((entry) => typeFilter === "all" || entry.type === typeFilter),
    [entries, typeFilter],
  );

  return (
    <PageShell maxWidthClassName="max-w-5xl">
      <AppHeader eyebrow="取引履歴" title="取引一覧" subtitle="取引履歴を一覧で確認" />

      {isLoading ? (
        <Card>
          <CardContent className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-14 rounded-lg bg-zinc-100" />
            ))}
          </CardContent>
        </Card>
      ) : error ? (
        <Card>
          <CardContent className="flex items-start gap-2 text-sm text-rose-700">
            <span className="mt-0.5">⚠️</span>
            <p>読み込みに失敗しました。再読み込みしてください。</p>
          </CardContent>
        </Card>
      ) : entries.length === 0 ? (
        <Card>
          <CardContent className="text-sm text-zinc-600">
            まだ記録がありません。ダッシュボードで追加してください。
          </CardContent>
        </Card>
      ) : filteredEntries.length === 0 ? (
        <Card>
          <CardContent className="text-sm text-zinc-600">
            指定のフィルタに合致する記録がありません。条件をリセットしてください。
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">履歴一覧とフィルタ</CardTitle>
              <CardDescription>フィルタとページングで履歴を絞り込み</CardDescription>
            </div>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
              {filteredEntries.length} / {total} 件表示中
            </span>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
              <div className="flex gap-2 rounded-full bg-slate-100 p-1">
                {[
                  { value: "all", label: "すべて" },
                  { value: "income", label: "収入" },
                  { value: "expense", label: "支出" },
                ].map((opt) => {
                  const active = typeFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setTypeFilter(opt.value as typeof typeFilter)}
                      aria-pressed={active}
                      className={`rounded-full px-3 py-1 font-semibold transition ${
                        active
                          ? opt.value === "income"
                            ? "bg-emerald-600 text-white shadow-sm shadow-emerald-200/80 hover:bg-emerald-50 hover:text-emerald-800"
                            : opt.value === "expense"
                              ? "bg-rose-600 text-white shadow-sm shadow-rose-200/80 hover:bg-rose-50 hover:text-rose-800"
                              : "bg-slate-900 text-white shadow-sm hover:bg-slate-100 hover:text-slate-900"
                          : "text-slate-700 hover:bg-white hover:ring-1 hover:ring-slate-200"
                      }`}
                    >
                      {active ? <Check size={14} className="mr-1" /> : null}
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 text-xs text-slate-600">
                <span className="rounded-lg bg-slate-50 px-2.5 py-1 font-semibold ring-1 ring-slate-200">
                  {page * PAGE_SIZE + 1} - {Math.min((page + 1) * PAGE_SIZE, total)} / {total} 件
                </span>
                <span className="rounded-lg bg-white px-2.5 py-1 font-semibold ring-1 ring-slate-200">
                  ページ {page + 1} / {Math.max(1, Math.ceil(total / PAGE_SIZE))}
                </span>
              </div>
            </div>
            <ul className="space-y-2">
              {filteredEntries.map((entry) => (
                <HistoryEntryRow
                  key={entry.id}
                  entry={entry}
                  onDetail={() => setSelectedId(entry.id)}
                />
              ))}
            </ul>
            <div className="flex items-center justify-between text-sm text-zinc-600">
              <span>
                {page * PAGE_SIZE + 1} - {Math.min((page + 1) * PAGE_SIZE, total)} / {total} 件
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(p - 1, 0))}
                  disabled={!hasPrev}
                  className="disabled:opacity-40"
                >
                  前へ
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => hasNext && setPage((p) => p + 1)}
                  disabled={!hasNext}
                  className="disabled:opacity-40"
                >
                  次へ
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      {selectedId ? (
        <DetailModal
          entryId={selectedId}
          onClose={() => setSelectedId(null)}
          onDeleted={() => {
            setSelectedId(null);
            mutate(pageKey);
          }}
        />
      ) : null}
    </PageShell>
  );
}
