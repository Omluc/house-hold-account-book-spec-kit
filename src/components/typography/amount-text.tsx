import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cn } from "@/utils/cn";
import { formatCurrency } from "@/utils/format";

type AmountValue = number | null | undefined;
type AmountVariant = "positive" | "negative" | "neutral";
type AmountSize = "sm" | "md" | "lg" | "xl";

type AmountTextProps<T extends ElementType> = {
  as?: T;
  value: AmountValue;
  variant?: AmountVariant;
  size?: AmountSize;
  align?: "left" | "right";
} & Omit<ComponentPropsWithoutRef<T>, "as" | "children" | "value">;

const baseClassName = "font-semibold tabular-nums leading-tight";

const variantClassName: Record<AmountVariant, string> = {
  positive: "text-emerald-700",
  negative: "text-rose-700",
  neutral: "text-slate-900",
};

const sizeClassName: Record<AmountSize, string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-xl",
  xl: "text-2xl",
};

export function AmountText<T extends ElementType = "p">({
  as,
  value,
  variant = "neutral",
  size = "md",
  align = "left",
  className,
  ...props
}: AmountTextProps<T>) {
  const Component = as ?? "p";
  const formatted = formatCurrency(value);

  return (
    <Component
      className={cn(
        baseClassName,
        sizeClassName[size],
        variantClassName[variant],
        align === "right" && "text-right",
        className,
      )}
      {...props}
    >
      {formatted}
    </Component>
  );
}
