"use client";

import { type ChangeEvent, type ReactNode, useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { entryKeys } from "@/app/(dashboard)/_actions/entries";
import type { EntryListResponse } from "@/app/(dashboard)/_types/entry";
import { AppHeader } from "@/components/app-header";
import { PageShell } from "@/components/page-shell";
import { QueryStateBoundary } from "@/components/query-state-boundary";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { HistoryEntryRow } from "@/features/history/components";
import { EmptyState, InlineAlert, PaginationFooter, Skeleton } from "@/features/shared/components";
import { SectionCard } from "@/features/shared/components/section-card";
import { useBoundedQueryIndex } from "@/hooks/useBoundedQueryIndex";
import { useQueryPageSize } from "@/hooks/useQueryPageSize";
import { fetcher } from "@/utils/fetcher";

const PAGE_SIZE_OPTIONS = [10, 20, 30, 50] as const;
const DEFAULT_PAGE_SIZE = PAGE_SIZE_OPTIONS[0];
type HistoryFilter = "all" | "income" | "expense";

const FILTER_LABELS: Record<HistoryFilter, string> = {
  all: "すべて",
  income: "収入",
  expense: "支出",
};

function HistoryPageContent() {
  const [pageSize, setPageSize] = useQueryPageSize({
    key: "pageSize",
    options: PAGE_SIZE_OPTIONS,
    defaultValue: DEFAULT_PAGE_SIZE,
  });
  const [page, setPage] = useBoundedQueryIndex("page");
  const pageStart = page * pageSize;
  const [typeFilter, setTypeFilter] = useState<HistoryFilter>("all");
  const pageKey = entryKeys.paginated(pageStart, pageSize);
  const { data, error, isLoading } = useSWR<EntryListResponse>(pageKey, fetcher);
  const entries = data?.entries ?? [];
  const total = data?.total ?? 0;

  useEffect(() => {
    if (typeof data?.total !== "number") return;
    const maxPageIndex = Math.max(0, Math.ceil(data.total / pageSize) - 1);
    void setPage((prev) => Math.min(prev, maxPageIndex));
  }, [data?.total, pageSize, setPage]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(Math.max(total, 0) / pageSize)),
    [pageSize, total],
  );
  const rangeStart = total === 0 ? 0 : Math.min(pageStart + 1, total);
  const rangeEnd = total === 0 ? 0 : Math.min(pageStart + entries.length, total);
  const hasPrev = page > 0;
  const hasNext = page < totalPages - 1;
  const filteredEntries = useMemo(
    () => entries.filter((entry) => typeFilter === "all" || entry.type === typeFilter),
    [entries, typeFilter],
  );
  const isFiltered = typeFilter !== "all";
  const filteredCountLabel = filteredEntries.length.toLocaleString("ja-JP");
  const footerPrimaryText = isFiltered
    ? `${FILTER_LABELS[typeFilter]}の記録 ${filteredCountLabel}件を表示中`
    : undefined;

  const handlePageSizeChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextSize = Number(event.target.value);
    if (!Number.isFinite(nextSize) || nextSize === pageSize) return;
    void setPage(0);
    void setPageSize(nextSize);
  };

  let contentClassName: string | undefined;
  let content: ReactNode;

  if (isLoading) {
    contentClassName = "space-y-3";
    content = [1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-14 rounded-lg bg-zinc-100" />);
  } else if (error) {
    content = (
      <InlineAlert variant="error">読み込みに失敗しました。再読み込みしてください。</InlineAlert>
    );
  } else if (entries.length === 0) {
    content = (
      <EmptyState
        variant="plain"
        title="まだ記録がありません。ダッシュボードで追加してください。"
      />
    );
  } else if (filteredEntries.length === 0) {
    content = (
      <EmptyState
        variant="plain"
        title="条件に合う記録がありません。フィルタを変えてみてください。"
      />
    );
  } else {
    contentClassName = "space-y-4";
    content = (
      <>
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
          <SegmentedControl
            aria-label="履歴の種別フィルタ"
            options={[
              { value: "all", label: "すべて", tone: "neutral" },
              { value: "income", label: "収入", tone: "income" },
              { value: "expense", label: "支出", tone: "expense" },
            ]}
            value={typeFilter}
            onChange={(next) => setTypeFilter(next)}
            variant="pill"
            showToneIndicator={false}
          />
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <label className="flex items-center gap-1 text-xs text-slate-600">
              <span>表示件数</span>
              <select
                value={pageSize}
                onChange={handlePageSizeChange}
                className="h-9 rounded-lg border border-zinc-200 bg-white px-2.5 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                {PAGE_SIZE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}件
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <ul className="space-y-2">
          {filteredEntries.map((entry) => (
            <HistoryEntryRow key={entry.id} entry={entry} />
          ))}
        </ul>
        <PaginationFooter
          variant="card"
          start={rangeStart}
          end={rangeEnd}
          total={total}
          page={page}
          totalPages={totalPages}
          hasPrev={hasPrev}
          hasNext={hasNext}
          primaryText={footerPrimaryText}
          showRangeSummary={!isFiltered}
          showPageInfo
          onPrev={() => {
            void setPage((p) => Math.max(p - 1, 0));
          }}
          onNext={() => {
            void setPage((p) => p + 1);
          }}
        />
      </>
    );
  }

  return (
    <PageShell maxWidthClassName="max-w-5xl">
      <AppHeader title="記録一覧" description="フィルタで過去の記録を素早く確認できます。" />
      <SectionCard contentClassName={contentClassName}>{content}</SectionCard>
    </PageShell>
  );
}

function HistoryPageSkeleton() {
  return (
    <PageShell maxWidthClassName="max-w-5xl">
      <AppHeader title="記録一覧" description="フィルタで過去の記録を素早く確認できます。" />
      <SectionCard contentClassName="space-y-3">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-14 rounded-lg bg-zinc-100" />
        ))}
      </SectionCard>
    </PageShell>
  );
}

export default function HistoryPage() {
  return (
    <QueryStateBoundary fallback={<HistoryPageSkeleton />}>
      <HistoryPageContent />
    </QueryStateBoundary>
  );
}
