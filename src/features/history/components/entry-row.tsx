"use client";

import type { Entry } from "@/app/(dashboard)/_types/entry";
import { formatDateDisplay } from "@/utils/date";

type Props = {
  entry: Entry;
  onDetail: () => void;
};

export function HistoryEntryRow({ entry, onDetail }: Props) {
  return (
    <li className="group flex flex-col gap-2 rounded-2xl border border-slate-100 bg-white/90 px-4 py-3 shadow-sm ring-1 ring-transparent transition hover:-translate-y-0.5 hover:border-sky-100 hover:bg-slate-50 hover:shadow-lg hover:ring-slate-100 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <button
        type="button"
        onClick={onDetail}
        className="flex flex-1 items-center gap-3 rounded-xl p-2 text-left outline-none transition sm:gap-3 focus-visible:bg-slate-100 focus-visible:ring-2 focus-visible:ring-sky-300"
      >
        <span
          className={`inline-flex min-w-[64px] justify-center rounded-full px-3 py-1 text-sm font-semibold ring-1 ${
            entry.type === "income"
              ? "bg-emerald-50 text-emerald-700 ring-emerald-100"
              : "bg-rose-50 text-rose-700 ring-rose-100"
          }`}
        >
          {entry.type === "income" ? "収入" : "支出"}
        </span>
        <div className="flex flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
          <div className="flex-1 space-y-1">
            <p className="text-base font-semibold tabular-nums text-slate-900 group-hover:text-slate-950">
              {entry.amount.toLocaleString("ja-JP", { style: "currency", currency: "JPY" })}
            </p>
            <p className="line-clamp-1 text-sm text-zinc-600">{entry.memo || "メモなし"}</p>
          </div>
          <span className="shrink-0 self-start rounded bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-600 sm:self-center">
            {formatDateDisplay(entry.date)}
          </span>
        </div>
      </button>
    </li>
  );
}
