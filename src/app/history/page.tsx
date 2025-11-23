"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";
import useSWR, { mutate } from "swr";
import type { Entry } from "../types";
import { fetcher } from "../utils/fetcher";

export default function HistoryPage() {
  const { data } = useSWR<Entry[]>("/api/entries", fetcher);
  const entries = data ?? [];

  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-12 font-sans text-zinc-900">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <header className="flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-wide text-zinc-500">History</p>
            <h1 className="text-3xl font-semibold">取引一覧</h1>
          </div>
          <Link href="/" className="text-sm text-blue-600 hover:text-blue-700">
            ダッシュボードへ戻る
          </Link>
        </header>

        {entries.length === 0 ? (
          <p className="text-sm text-zinc-500">まだ記録がありません。ダッシュボードで追加してください。</p>
        ) : (
          <ul className="divide-y divide-zinc-100 rounded-xl bg-white shadow-sm">
            {entries.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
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
                      <span className="truncate max-w-[280px]">{entry.memo || "メモなし"}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Link href={`/history/${entry.id}`} className="text-blue-600 hover:text-blue-700">
                    詳細
                  </Link>
                  <button
                    onClick={() =>
                      fetch(`/api/entries/${entry.id}`, { method: "DELETE" }).then(() =>
                        mutate("/api/entries")
                      )
                    }
                    className="flex items-center gap-1 text-zinc-500 transition hover:text-red-600"
                  >
                    <Trash2 size={16} />
                    削除
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
