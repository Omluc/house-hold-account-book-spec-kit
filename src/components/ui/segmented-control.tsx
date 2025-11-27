import type { HTMLAttributes } from "react";
import { cn } from "@/utils/cn";

const toneIndicatorClasses = {
  surface: {
    neutral: "bg-slate-400",
    income: "bg-emerald-500",
    expense: "bg-rose-500",
  },
  pill: {
    neutral: "bg-slate-200",
    income: "bg-emerald-300",
    expense: "bg-rose-300",
  },
} as const;

const variantStyles = {
  surface: {
    container: "grid grid-cols-2 gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-1",
    option:
      "flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500",
    inactive: "bg-white text-zinc-600 hover:bg-zinc-100",
    active: {
      neutral: "bg-slate-100 text-slate-800 shadow-sm",
      income: "bg-emerald-100 text-emerald-700 shadow-sm",
      expense: "bg-rose-100 text-rose-700 shadow-sm",
    },
  },
  pill: {
    container: "flex flex-wrap items-center gap-2 rounded-full bg-slate-100 p-1",
    option:
      "flex items-center justify-center gap-2 rounded-full px-3 py-1 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500",
    inactive: "text-slate-700 hover:bg-white hover:ring-1 hover:ring-slate-200",
    active: {
      neutral: "bg-slate-900 text-white shadow-sm",
      income: "bg-emerald-600 text-white shadow-sm shadow-emerald-200/80",
      expense: "bg-rose-600 text-white shadow-sm shadow-rose-200/80",
    },
  },
} as const;

export type SegmentedTone = "neutral" | "income" | "expense";

export type SegmentedOption<Value extends string> = {
  value: Value;
  label: string;
  tone?: SegmentedTone;
};

type GroupProps = Pick<
  HTMLAttributes<HTMLFieldSetElement>,
  "aria-label" | "aria-labelledby" | "id"
>;

export type SegmentedControlVariant = "surface" | "pill";

export type SegmentedControlProps<Value extends string> = GroupProps & {
  options: SegmentedOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  variant?: SegmentedControlVariant;
  className?: string;
  optionClassName?: string;
  showToneIndicator?: boolean;
};

export function SegmentedControl<Value extends string>({
  options,
  value,
  onChange,
  variant = "surface",
  className,
  optionClassName,
  showToneIndicator,
  ...groupProps
}: SegmentedControlProps<Value>) {
  const styles = variantStyles[variant];
  const indicatorPalette = toneIndicatorClasses[variant];
  const toneDot = showToneIndicator ?? variant === "surface";

  return (
    <fieldset {...groupProps} className={cn(styles.container, className)}>
      {options.map((option) => {
        const tone = option.tone ?? "neutral";
        const isActive = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            className={cn(
              styles.option,
              isActive ? styles.active[tone] : styles.inactive,
              optionClassName,
            )}
            onClick={() => {
              if (!isActive) onChange(option.value);
            }}
          >
            {toneDot ? (
              <span
                aria-hidden
                className={cn(
                  "h-2 w-2 rounded-full",
                  indicatorPalette[tone] ?? indicatorPalette.neutral,
                )}
              />
            ) : null}
            {option.label}
          </button>
        );
      })}
    </fieldset>
  );
}
