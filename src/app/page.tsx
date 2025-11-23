"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import useSWR, { mutate } from "swr";
import type { Entry, EntryListResponse } from "./types";
import { fetcher } from "./utils/fetcher";

const today = () => new Date().toISOString().slice(0, 10);

const dateRegex = /^\d{4}-\d{2}-\d{2}$/; // YYYY-MM-DD

const entrySchema = z.object({
  date: z.string().regex(dateRegex, "YYYY-MM-DD形式で入力してください。"),
  type: z.enum(["income", "expense"]),
  amount: z.coerce.number().int().positive("金額は1以上で入力してください。"),
  memo: z.string().optional(),
});

type EntryForm = z.infer<typeof entrySchema>;

export default function Home() {
  const { data } = useSWR<EntryListResponse>("/api/entries", fetcher);
  const entries = useMemo(() => data?.entries ?? [], [data]);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(entrySchema),
    defaultValues: { date: today(), type: "expense", amount: undefined, memo: "" },
  });

  const totals = useMemo(() => {
    const income = entries.filter((e) => e.type === "income").reduce((s, e) => s + e.amount, 0);
    const expense = entries.filter((e) => e.type === "expense").reduce((s, e) => s + e.amount, 0);
    return { income, expense, balance: income - expense };
  }, [entries]);

  const onSubmit = async (data: EntryForm) => {
    setFormError(null);
    setFormSuccess(null);
    try {
      const res = await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, memo: data.memo?.trim() || undefined }),
      });
      if (!res.ok) {
        throw new Error("failed to save");
      }
      await mutate("/api/entries");
      reset({ date: today(), type: "expense", amount: undefined, memo: "" });
      setFormSuccess("保存しました");
      setTimeout(() => setFormSuccess(null), 2500);
    } catch {
      setFormError("保存に失敗しました。接続設定とDBを確認してください。");
    }
  };

  const inputBase =
    "w-full rounded-lg border px-3 py-3 text-base focus:border-blue-500 focus:outline-none transition h-11";

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 to-white px-4 py-12 font-sans text-zinc-900">
      <div className="mx-auto flex max-w-3xl flex-col gap-8">
        <header className="flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-wide text-zinc-500">Household Book</p>
            <h1 className="text-3xl font-semibold">シンプル家計簿</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="#add-form"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
            >
              + 記録
            </Link>
            <Link href="/history" className="text-sm text-blue-600 hover:text-blue-700">
              一覧へ
            </Link>
            <div className="rounded-lg bg-white px-4 py-2 text-right shadow-sm">
              <p className="text-xs text-zinc-500">残高</p>
              <p className="text-2xl font-semibold">
                {totals.balance.toLocaleString("ja-JP", { style: "currency", currency: "JPY" })}
              </p>
            </div>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-3">
          <StatCard label="収入" value={totals.income} tone="green" />
          <StatCard label="支出" value={totals.expense} tone="red" />
          <StatCard label="差額" value={totals.balance} tone={totals.balance >= 0 ? "blue" : "red"} />
        </section>

        <section id="add-form" className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-medium">記録を追加</h2>
          <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
            <label className="flex flex-col gap-2 text-sm font-medium text-zinc-700">
              日付
              <input
                type="date"
                {...register("date")}
                className={`${inputBase} border-zinc-200`}
              />
              {errors.date && <span className="text-xs text-rose-600">{errors.date.message}</span>}
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-zinc-700">
              種別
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
                        className={
                          `flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 ` +
                          (field.value === opt.value
                            ? opt.tone === "rose"
                              ? "bg-rose-100 text-rose-700 shadow-sm"
                              : "bg-emerald-100 text-emerald-700 shadow-sm"
                            : "bg-white text-zinc-600 hover:bg-zinc-100")
                        }
                      >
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
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-zinc-700">
              金額（円）
              <input
                type="number"
                min={1}
                inputMode="numeric"
                step={1}
                onWheel={(e) => e.currentTarget.blur()}
                {...register("amount", { valueAsNumber: true })}
                className={`${inputBase} ${
                  errors.amount ? "border-rose-400 focus:border-rose-500" : "border-zinc-200"
                }`}
                placeholder="例: 1,200"
              />
              <div className="flex flex-wrap gap-2 text-xs text-zinc-600">
                {[500, 1000, 3000, 5000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setValue("amount", val)}
                    className="rounded-full bg-zinc-100 px-3 py-1 transition hover:bg-zinc-200"
                  >
                    +{val.toLocaleString()}
                  </button>
                ))}
              </div>
              {errors.amount && <span className="text-xs text-rose-600">{errors.amount.message}</span>}
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-zinc-700 sm:col-span-2">
              メモ（任意）
              <input
                type="text"
                {...register("memo")}
                className={`${inputBase} border-zinc-200`}
                placeholder="昼食、給料、交通など"
              />
            </label>
            <div className="sm:col-span-2 flex justify-end">
              {formError && <p className="mr-auto text-sm text-rose-600">{formError}</p>}
              {formSuccess && <p className="mr-auto text-sm text-emerald-600">{formSuccess}</p>}
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                {isSubmitting && (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                )}
                追加する
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-medium">最近の記録</h2>
            <p className="text-sm text-zinc-500">
              {data?.total ?? entries.length} 件
              {entries.length < (data?.total ?? 0) ? `（最新${entries.length}件を表示）` : ""}
            </p>
          </div>
          {!data ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-lg bg-zinc-100" />
              ))}
            </div>
          ) : entries.length === 0 ? (
            <div className="flex flex-col items-start gap-2 rounded-lg border border-dashed border-zinc-200 bg-zinc-50 p-4">
              <p className="text-sm text-zinc-600">まだ記録がありません。最初の1件を追加してみましょう。</p>
              <Link href="#add-form" className="text-sm font-semibold text-blue-600 hover:text-blue-700">
                記録を追加する
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {entries.slice(0, 50).map((entry) => (
                <li
                  key={entry.id}
                  className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <Link
                    href={`/history/${entry.id}`}
                    className="flex flex-1 items-center gap-3 rounded-lg px-2 py-1 transition hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"
                  >
                    <span
                      className={`inline-flex min-w-[60px] justify-center rounded-full px-3 py-1 text-sm font-medium ${
                        entry.type === "income"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {entry.type === "income" ? "収入" : "支出"}
                    </span>
                    <div className="space-y-1">
                      <p className="text-base font-semibold">
                        {entry.amount.toLocaleString("ja-JP", { style: "currency", currency: "JPY" })}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-zinc-500">
                        <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600">
                          {entry.date}
                        </span>
                        <span className="truncate max-w-[220px]">{entry.memo || "メモなし"}</span>
                      </div>
                    </div>
                  </Link>
                  <button
                    onClick={() =>
                      confirm("この記録を削除しますか？") &&
                      fetch(`/api/entries/${entry.id}`, { method: "DELETE" }).then(() =>
                        mutate("/api/entries")
                      )
                    }
                    className="flex items-center gap-1 rounded-md px-2 py-1 text-sm text-zinc-500 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 size={16} />
                    削除
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "green" | "red" | "blue";
}) {
  const color =
    tone === "green" ? "text-emerald-600" : tone === "red" ? "text-rose-600" : "text-blue-600";
  const bg =
    tone === "green" ? "bg-emerald-50" : tone === "red" ? "bg-rose-50" : "bg-blue-50";
  return (
    <div className={`rounded-xl ${bg} p-4`}>
      <p className="text-sm text-zinc-600">{label}</p>
      <p className={`mt-1 text-2xl font-semibold ${color}`}>
        {value.toLocaleString("ja-JP", { style: "currency", currency: "JPY" })}
      </p>
    </div>
  );
}
