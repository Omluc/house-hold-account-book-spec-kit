"use client";

import { ChevronRight, TrendingDown, TrendingUp } from "lucide-react";
import Link from "next/link";
import type { Entry } from "@/app/(dashboard)/_types/entry";
import { AmountText } from "@/components/typography";
import { EntryTypeBadge } from "@/features/shared/components";
import { cn } from "@/utils/cn";
import { EntryDateChip } from "./entry-date-chip";
import { EntryMemoText } from "./entry-memo-text";

export type EntryListItemProps = {
  entry: Entry;
  href: string;
  className?: string;
};

const ITEM_BASE_CLASS =
  "group relative overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-slate-200 hover:shadow-lg";
const OVERLAY_BASE_CLASS =
  "pointer-events-none absolute inset-0 bg-gradient-to-br opacity-70 transition-opacity group-hover:opacity-90";
const _INDICATOR_BASE_CLASS =
  "flex h-12 w-12 items-center justify-center rounded-2xl text-lg font-semibold ring-1 ring-inset shadow-sm";
const LINK_CLASS =
  "relative z-10 grid gap-4 p-4 outline-none sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500";

type TypePresentation = {
  indicator: string;
  gradient: string;
  amountVariant: "positive" | "negative";
  Icon: typeof TrendingUp;
};

const TYPE_PRESENTATION: Record<Entry["type"], TypePresentation> = {
  income: {
    indicator: "bg-emerald-100 text-emerald-700 ring-emerald-200",
    gradient: "from-emerald-50/80 via-white to-white",
    amountVariant: "positive",
    Icon: TrendingUp,
  },
  expense: {
    indicator: "bg-rose-100 text-rose-700 ring-rose-200",
    gradient: "from-rose-50/80 via-white to-white",
    amountVariant: "negative",
    Icon: TrendingDown,
  },
};

export function EntryListItem({ entry, href, className }: EntryListItemProps) {
  const presentation = TYPE_PRESENTATION[entry.type];
  const _IndicatorIcon = presentation.Icon;

  return (
    <li className={cn(ITEM_BASE_CLASS, className)}>
      <div
        className={cn(OVERLAY_BASE_CLASS, presentation.gradient)}
        aria-hidden
      />
      <Link href={href} className={LINK_CLASS}>
        <div className="flex items-center gap-4">
          <EntryTypeBadge type={entry.type} size="sm" />
          <span className="w-20">
          <AmountText
            value={entry.amount}
            size="sm"
            variant={presentation.amountVariant}
            className="tracking-tight"
          />
          </span>
          <EntryMemoText
            memo={entry.memo}
            className="text-sm text-slate-600 line-clamp-2"
            placeholder="メモなし"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-slate-600 sm:justify-end">
          <div className="flex flex-wrap items-center gap-2">
            <EntryDateChip date={entry.date} size="sm" />
          </div>
          <ChevronRight
            className="text-slate-300 transition group-hover:text-slate-500"
            aria-hidden
          />
        </div>
      </Link>
    </li>
  );
}
