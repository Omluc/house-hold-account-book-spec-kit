"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { Check, Sparkles } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { DefaultValues, SubmitHandler } from "react-hook-form";
import { Controller, useForm, useWatch } from "react-hook-form";
import useSWR, { mutate } from "swr";
import type { z } from "zod";
import { createEntryAction, entryKeys } from "@/app/(dashboard)/_actions/entries";
import { formatAmount, normalizeAmount } from "@/app/(dashboard)/_lib/amount";
import { entrySchema } from "@/app/(dashboard)/_lib/schema";
import type { EntryListResponse } from "@/app/(dashboard)/_types/entry";
import { AppHeader } from "@/components/app-header";
import { PageShell } from "@/components/page-shell";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { StatCard } from "@/features/dashboard/components/stat-card";
import { formatDateDisplay } from "@/utils/date";
import { fetcher, HttpError } from "@/utils/fetcher";

const today = () => format(new Date(), "yyyy-MM-dd");

type EntryFormInput = z.input<typeof entrySchema>;

const defaultValues: DefaultValues<EntryFormInput> = {
  date: today(),
  type: "expense",
  amount: undefined,
  memo: "",
};

export default function Home() {
  const { data, error, isLoading } = useSWR<EntryListResponse>(entryKeys.list, fetcher);
  const entries = useMemo(() => data?.entries ?? [], [data]);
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
  const { push } = useToast();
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
      await mutate(entryKeys.list);
      reset(defaultValues);
      push({ variant: "success", message: "保存しました" });
    } catch (err) {
      if (err instanceof HttpError) {
        const fieldErrors = (err.details as { fieldErrors?: Record<string, string[]> } | undefined)
          ?.fieldErrors;
        if (fieldErrors) {
          Object.entries(fieldErrors).forEach(([field, messages]) => {
            const msg = messages?.[0];
            if (msg) {
              setError(field as keyof EntryFormInput, { type: "server", message: msg });
            }
          });
        }
      }
      const message =
        err instanceof HttpError
          ? err.message
          : "保存に失敗しました。接続設定とDBを確認してください。";
      setFormError(message);
      push({ variant: "error", message });
    }
  };

  const inputBase =
    "w-full rounded-lg border px-3 py-3 text-base focus:border-blue-500 focus:outline-none transition h-11";

  const quickAmounts = currentType === "income" ? [5000, 10000, 50000] : [500, 1000, 3000, 5000];

  return (
    <PageShell maxWidthClassName="max-w-5xl">
      <AppHeader
        eyebrow="家計ダッシュボード"
        title="家計ダッシュボード"
        subtitle="毎日の収支をさっと記録して、すぐに把握"
        actionsClassName="gap-2"
        actions={
          <ButtonLink href="/history" variant="secondary" size="sm" className="shadow-sm">
            履歴を見る
          </ButtonLink>
        }
      />

      <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
        <Sparkles size={16} className="text-amber-500" />
        今日 {format(new Date(), "M月d日")} のサマリ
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
              <CardDescription>
                直感的なボタンと自動カンマ整形で、入力の手間を最小限に。
              </CardDescription>
            </div>
            <span className="hidden text-xs font-medium text-slate-500 sm:inline">
              入力後は右上のトーストで保存結果を確認できます
            </span>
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
                    <div className="grid grid-cols-2 gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-1">
                      {[
                        { value: "expense", label: "支出", tone: "rose" },
                        { value: "income", label: "収入", tone: "emerald" },
                      ].map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => field.onChange(opt.value)}
                          aria-pressed={field.value === opt.value}
                          className={
                            `flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 ` +
                            (field.value === opt.value
                              ? opt.tone === "rose"
                                ? "bg-rose-100 text-rose-700 shadow-sm"
                                : "bg-emerald-100 text-emerald-700 shadow-sm"
                              : "bg-white text-zinc-600 hover:bg-zinc-100")
                          }
                        >
                          {field.value === opt.value ? (
                            <Check size={14} />
                          ) : (
                            <span className="h-2 w-2 rounded-full bg-zinc-300" />
                          )}
                          <span
                            className={`h-2 w-2 rounded-full ${
                              opt.tone === "rose" ? "bg-rose-500" : "bg-emerald-500"
                            }`}
                          />
                          {opt.label}
                        </button>
                      ))}
                    </div>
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
                      +{val.toLocaleString()}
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
              <div className="flex justify-end sm:col-span-2">
                {formError && <p className="mr-auto text-sm text-rose-600">{formError}</p>}
                {!hasAmount && !isSubmitting && !formError && (
                  <p className="mr-auto text-xs text-slate-500">金額を入力すると保存できます</p>
                )}
                <Button
                  type="submit"
                  disabled={isSubmitting || !hasAmount}
                  variant="primary"
                  size="md"
                  className="px-5"
                >
                  {isSubmitting && (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  )}
                  追加する
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">最近の記録</CardTitle>
            <CardDescription>直近の記録を時系列でさっと確認できます。</CardDescription>
          </div>
          <p className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {data?.total ?? entries.length} 件
            {entries.length < (data?.total ?? 0) ? `（最新${entries.length}件）` : ""}
          </p>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-lg bg-zinc-100" />
              ))}
            </div>
          ) : error ? (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              <span className="mt-0.5">⚠️</span>
              <div>
                <p>データの取得に失敗しました。リロードして再試行してください。</p>
              </div>
            </div>
          ) : entries.length === 0 ? (
            <div className="flex flex-col items-start gap-2 rounded-lg border border-dashed border-zinc-200 bg-zinc-50 p-4">
              <p className="text-sm text-zinc-600">
                まだ記録がありません。最初の1件を追加してみましょう。
              </p>
              <Link
                href="#add-form"
                className="text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                記録を追加する
              </Link>
            </div>
          ) : (
            <ul className="relative space-y-3">
              <div className="pointer-events-none absolute left-[10px] top-4 bottom-4 w-px bg-gradient-to-b from-sky-200 via-slate-200 to-transparent" />
              {entries.map((entry) => (
                <li
                  key={entry.id}
                  className="relative rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <Link
                      href={`/history/${entry.id}`}
                      className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:gap-4"
                    >
                      <span
                        className={`inline-flex min-w-[64px] justify-center rounded-full px-3 py-1 text-sm font-semibold ${
                          entry.type === "income"
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100"
                            : "bg-rose-50 text-rose-700 ring-1 ring-rose-100"
                        }`}
                      >
                        {entry.type === "income" ? "収入" : "支出"}
                      </span>
                      <div className="space-y-2">
                        <p className="text-lg font-semibold tabular-nums text-slate-900">
                          {entry.amount.toLocaleString("ja-JP", {
                            style: "currency",
                            currency: "JPY",
                          })}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600">
                          <span className="rounded-full bg-zinc-100 px-2.5 py-1 font-semibold ring-1 ring-zinc-200">
                            日付 {formatDateDisplay(entry.date)}
                          </span>
                          <span className="max-w-[240px] truncate rounded-full bg-zinc-100 px-2.5 py-1 font-semibold ring-1 ring-zinc-200">
                            メモ {entry.memo || "なし"}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </PageShell>
  );
}
