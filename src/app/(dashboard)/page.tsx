"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { Sparkles } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useMemo, useState } from "react";
import type { DefaultValues, SubmitHandler } from "react-hook-form";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import useSWR from "swr";
import type { z } from "zod";
import {
  createEntryAction,
  entryKeys,
  invalidateEntries,
} from "@/app/(dashboard)/_actions/entries";
import { entrySchema } from "@/app/(dashboard)/_lib/schema";
import type { EntryListResponse } from "@/app/(dashboard)/_types/entry";
import { AppHeader } from "@/components/app-header";
import { PageShell } from "@/components/page-shell";
import { QueryStateBoundary } from "@/components/query-state-boundary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { StatCard } from "@/features/dashboard/components/stat-card";
import { EntryListItem } from "@/features/entries/components";
import { EmptyState, InlineAlert, PaginationFooter, Skeleton } from "@/features/shared/components";
import { SectionCard } from "@/features/shared/components/section-card";
import { useQueryPagination } from "@/hooks/useQueryPagination";
import { cn } from "@/utils/cn";
import { fetcher, HttpError } from "@/utils/fetcher";
import { formatAmount, formatNumber, normalizeAmount } from "@/utils/format";

const today = () => format(new Date(), "yyyy-MM-dd");

type EntryFormInput = z.input<typeof entrySchema>;

const defaultValues: DefaultValues<EntryFormInput> = {
  date: today(),
  type: "expense",
  amount: undefined,
  memo: "",
};

const RECENT_PAGE_SIZE = 10;

function DashboardPageContent() {
  const { data, error, isLoading } = useSWR<EntryListResponse>(entryKeys.list, fetcher);
  const entries = useMemo(() => data?.entries ?? [], [data]);
  const totalRecentEntries = entries.length;
  const {
    page: recentPage,
    setPage: setRecentPage,
    start: recentStart,
    end: recentEnd,
    totalPages: totalRecentPages,
    hasPrev: hasPrevRecent,
    hasNext: hasNextRecent,
  } = useQueryPagination({
    key: "recentPage",
    pageSize: RECENT_PAGE_SIZE,
    totalItems: totalRecentEntries,
  });
  const recentOffset = recentPage * RECENT_PAGE_SIZE;
  const paginatedEntries = useMemo(
    () => entries.slice(recentOffset, recentOffset + RECENT_PAGE_SIZE),
    [entries, recentOffset],
  );
  const todayKey = today();
  const todaysTotals = useMemo(() => {
    const todayEntries = entries.filter(
      (entry) => format(new Date(entry.date), "yyyy-MM-dd") === todayKey,
    );
    return todayEntries.reduce(
      (acc, curr) => {
        if (curr.type === "income") acc.income += curr.amount;
        if (curr.type === "expense") acc.expense += curr.amount;
        return acc;
      },
      { income: 0, expense: 0 },
    );
  }, [entries, todayKey]);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<EntryFormInput>({
    resolver: zodResolver(entrySchema),
    defaultValues,
  });

  const currentType = useWatch({ control, name: "type" }) as EntryFormInput["type"];
  const currentAmount = useWatch({ control, name: "amount" }) as EntryFormInput["amount"];
  const currentAmountNumber = normalizeAmount(currentAmount);
  const hasAmount = currentAmountNumber != null && currentAmountNumber > 0;

  const onSubmit: SubmitHandler<EntryFormInput> = async (data) => {
    setFormError(null);
    try {
      const parsed = entrySchema.parse(data);
      await createEntryAction(parsed);
      await invalidateEntries();
      reset(defaultValues);
      toast.success("保存しました");
    } catch (err) {
      if (err instanceof HttpError && err.fieldErrors) {
        Object.entries(err.fieldErrors).forEach(([field, messages]) => {
          const msg = messages?.[0];
          if (msg) {
            setError(field as keyof EntryFormInput, { type: "server", message: msg });
          }
        });
      }
      const message =
        err instanceof HttpError
          ? err.message
          : "保存に失敗しました。接続設定とDBを確認してください。";
      setFormError(message);
      toast.error(message);
    }
  };

  const inputBase =
    "w-full rounded-lg border px-3 py-3 text-base focus:border-blue-500 focus:outline-none transition h-11";

  const quickAmounts = currentType === "income" ? [5000, 10000, 50000] : [500, 1000, 3000, 5000];

  const totalCount = typeof data?.total === "number" ? data.total : null;
  const latestChunkCount = entries.length;
  const showPageInfo = latestChunkCount > RECENT_PAGE_SIZE;
  const perPageText = showPageInfo ? `（1ページ${RECENT_PAGE_SIZE}件表示）` : "";
  const perPageDetail = showPageInfo ? `・1ページ${RECENT_PAGE_SIZE}件表示` : "";
  const badgeText =
    totalCount == null
      ? null
      : totalCount > latestChunkCount
        ? `${totalCount} 件（最新${latestChunkCount}件${perPageDetail}）`
        : `${totalCount} 件${perPageText}`;
  const badgeAccessory = isLoading ? (
    <Skeleton className="h-5 w-28 rounded-full" aria-hidden />
  ) : badgeText ? (
    <Badge size="xs" className="bg-slate-100 text-slate-700 ring-slate-200">
      {badgeText}
    </Badge>
  ) : null;

  let recentContentClassName: string | undefined;
  let recentContent: ReactNode;

  if (isLoading) {
    recentContentClassName = "space-y-3";
    recentContent = [1, 2, 3].map((i) => (
      <div key={i} className="h-14 animate-pulse rounded-lg bg-zinc-100" />
    ));
  } else if (error) {
    recentContent = (
      <InlineAlert variant="error">
        データの取得に失敗しました。リロードして再試行してください。
      </InlineAlert>
    );
  } else if (entries.length === 0) {
    recentContent = (
      <EmptyState
        title="まだ記録がありません。"
        description="最初の1件を追加してみましょう。"
        cta={
          <Link
            href="#add-form"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            記録を追加する
          </Link>
        }
      />
    );
  } else {
    recentContentClassName = "space-y-4";
    recentContent = (
      <>
        <ul className="space-y-2">
          {paginatedEntries.map((entry) => (
            <EntryListItem
              key={entry.id}
              entry={entry}
              href={`/history/${entry.id}`}
            />
          ))}
        </ul>
        {totalRecentEntries > RECENT_PAGE_SIZE ? (
          <PaginationFooter
            variant="card"
            start={recentStart}
            end={recentEnd}
            total={totalRecentEntries}
            page={recentPage}
            totalPages={totalRecentPages}
            hasPrev={hasPrevRecent}
            hasNext={hasNextRecent}
            onPrev={() => {
              void setRecentPage((prev) => Math.max(prev - 1, 0));
            }}
            onNext={() => {
              void setRecentPage((prev) => Math.min(prev + 1, totalRecentPages - 1));
            }}
            secondaryText={
              totalCount != null && totalRecentEntries < totalCount
                ? `全${totalCount}件中の最新${totalRecentEntries}件を表示中`
                : undefined
            }
          />
        ) : null}
      </>
    );
  }

  return (
    <PageShell maxWidthClassName="max-w-5xl">
      <AppHeader title="家計ダッシュボード" />

      <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
        <Sparkles size={16} className="text-amber-500" aria-hidden />
        <span className="whitespace-nowrap">{`今日${format(new Date(), "M月d日")}のサマリ`}</span>
      </div>

      <section className="grid gap-4 sm:grid-cols-2">
        <StatCard label="収入" value={todaysTotals.income} tone="green" />
        <StatCard label="支出" value={todaysTotals.expense} tone="red" />
      </section>

      <section id="add-form">
        <Card>
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">記録を追加</CardTitle>
              <CardDescription>シンプル入力で収支をすぐ登録できます。</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
              <div className="flex flex-col gap-2 text-sm font-medium text-zinc-700">
                <label htmlFor="date">日付</label>
                <input
                  id="date"
                  type="date"
                  {...register("date")}
                  className={`${inputBase} border-zinc-200`}
                />
                {errors.date && (
                  <span className="text-xs text-rose-600">{errors.date.message}</span>
                )}
              </div>
              <fieldset className="flex flex-col gap-2 text-sm font-medium text-zinc-700">
                <legend className="text-sm font-medium text-zinc-700">種別</legend>
                <Controller
                  name="type"
                  control={control}
                  render={({ field }) => (
                    <SegmentedControl
                      aria-label="種別"
                      options={[
                        { value: "expense", label: "支出", tone: "expense" },
                        { value: "income", label: "収入", tone: "income" },
                      ]}
                      value={field.value}
                      onChange={(next) => field.onChange(next)}
                      variant="surface"
                      showToneIndicator
                    />
                  )}
                />
              </fieldset>
              <div className="flex flex-col gap-2 text-sm font-medium text-zinc-700">
                <label htmlFor="amount">金額（円）</label>
                <Controller
                  name="amount"
                  control={control}
                  render={({ field }) => (
                    <input
                      id="amount"
                      type="text"
                      inputMode="numeric"
                      placeholder="例: 1,200"
                      value={formatAmount(field.value)}
                      onChange={(e) => {
                        field.onChange(normalizeAmount(e.target.value));
                      }}
                      onBlur={(e) => {
                        field.onChange(normalizeAmount(e.target.value));
                      }}
                      className={`${inputBase} ${
                        errors.amount ? "border-rose-400 focus:border-rose-500" : "border-zinc-200"
                      }`}
                    />
                  )}
                />
                <div className="flex flex-wrap gap-2 text-xs text-zinc-600">
                  {quickAmounts.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        const base = normalizeAmount(currentAmount) ?? 0;
                        setValue("amount", base + val, { shouldValidate: true, shouldDirty: true });
                      }}
                      className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-sm"
                    >
                      +{formatNumber(val)}
                    </button>
                  ))}
                </div>
                {errors.amount && (
                  <span className="text-xs text-rose-600">{errors.amount.message}</span>
                )}
              </div>
              <div className="flex flex-col gap-2 text-sm font-medium text-zinc-700 sm:col-span-2">
                <label htmlFor="memo">メモ（任意）</label>
                <input
                  id="memo"
                  type="text"
                  {...register("memo")}
                  className={`${inputBase} border-zinc-200`}
                  placeholder="昼食、給料、交通など"
                />
              </div>
              <div className="sm:col-span-2">
                <div
                  className={cn(
                    "flex w-full flex-col gap-2 sm:flex-row sm:items-center",
                    formError || (!hasAmount && !isSubmitting)
                      ? "sm:justify-between"
                      : "sm:justify-end",
                  )}
                >
                  {formError && <p className="text-sm text-rose-600">{formError}</p>}

                  <div className="flex sm:justify-end w-full">
                    <Button
                      type="submit"
                      disabled={isSubmitting || !hasAmount}
                      variant="primary"
                      size="md"
                      className="min-w-[136px] px-5 sm:ml-auto"
                    >
                      {isSubmitting && (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      )}
                      追加する
                    </Button>
                  </div>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </section>

      <SectionCard
        title="最近の記録"
        description="直近の記録を時系列で確認できます。"
        headerAccessory={badgeAccessory}
        contentClassName={recentContentClassName}
      >
        {recentContent}
      </SectionCard>

    </PageShell>
  );
}

function DashboardPageSkeleton() {
  return (
    <PageShell maxWidthClassName="max-w-5xl">
      <AppHeader title="家計ダッシュボード" />

      <section className="grid gap-4 sm:grid-cols-2">
        {[0, 1].map((key) => (
          <div key={key} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="h-4 w-20 animate-pulse rounded bg-slate-100" />
            <div className="mt-3 h-8 w-32 animate-pulse rounded bg-slate-100" />
          </div>
        ))}
      </section>

    </PageShell>
  );
}

export default function Home() {
  return (
    <QueryStateBoundary fallback={<DashboardPageSkeleton />}>
      <DashboardPageContent />
    </QueryStateBoundary>
  );
}
