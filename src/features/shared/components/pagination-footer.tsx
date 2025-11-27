import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";

export type PaginationFooterVariant = "dense" | "card";

export type PaginationFooterProps = {
  start: number;
  end: number;
  total: number;
  page: number;
  totalPages: number;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  secondaryText?: ReactNode;
  showPageInfo?: boolean;
  className?: string;
  variant?: PaginationFooterVariant;
};

const variantBaseClass: Record<PaginationFooterVariant, string> = {
  card: "flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm text-slate-600",
  dense: "flex flex-wrap items-center justify-between gap-3 text-sm text-zinc-600",
};

const primaryLabelClass: Record<PaginationFooterVariant, string> = {
  card: "text-sm font-semibold text-slate-700",
  dense: "text-sm font-semibold text-zinc-800",
};

const secondaryLabelClass: Record<PaginationFooterVariant, string> = {
  card: "text-xs text-slate-500",
  dense: "text-xs text-zinc-500",
};

export function PaginationFooter({
  start,
  end,
  total,
  page,
  totalPages,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  secondaryText,
  showPageInfo = false,
  className,
  variant = "dense",
}: PaginationFooterProps) {
  const baseClassName = variantBaseClass[variant];
  const _primaryClassName = primaryLabelClass[variant];
  const secondaryClassName = secondaryLabelClass[variant];

  const handlePrev = () => {
    if (!hasPrev) return;
    onPrev();
  };

  const handleNext = () => {
    if (!hasNext) return;
    onNext();
  };

  return (
    <div className={cn(baseClassName, className)}>
      <div className="flex flex-col gap-0.5 text-left">
        {showPageInfo ? (
          <span className={secondaryClassName}>
            ページ {Math.min(page + 1, totalPages)} / {totalPages}
          </span>
        ) : null}
        {secondaryText ? <span className={secondaryClassName}>{secondaryText}</span> : null}
      </div>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={handlePrev}
          disabled={!hasPrev}
          className="disabled:opacity-40 disabled:shadow-none"
        >
          前へ
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={handleNext}
          disabled={!hasNext}
          className="disabled:opacity-40 disabled:shadow-none"
        >
          次へ
        </Button>
      </div>
    </div>
  );
}
