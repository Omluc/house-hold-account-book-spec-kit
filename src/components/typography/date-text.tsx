import type { ComponentPropsWithoutRef, ElementType } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/utils/cn";
import { formatDateDisplay } from "@/utils/format";

type DateVariant = "plain" | "badge";
type DateTone = "default" | "muted";
type DateSize = "xs" | "sm" | "md";

type DateTextProps<T extends ElementType> = {
  as?: T;
  value?: string | Date | null;
  pattern?: string;
  variant?: DateVariant;
  tone?: DateTone;
  size?: DateSize;
  align?: "left" | "center" | "right";
  placeholder?: string;
  prefixLabel?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "children">;

const baseClassName = "tabular-nums leading-tight";

const sizeClassName: Record<DateSize, string> = {
  xs: "text-[11px]",
  sm: "text-sm",
  md: "text-base",
};

const toneClassName: Record<DateTone, string> = {
  default: "text-slate-800",
  muted: "text-zinc-600",
};

export function DateText<T extends ElementType = "span">({
  as,
  value,
  pattern,
  variant = "plain",
  tone = "muted",
  size = variant === "badge" ? "xs" : "sm",
  align = "left",
  placeholder = "",
  prefixLabel,
  className,
  ...props
}: DateTextProps<T>) {
  const Component = as ?? "span";
  const formatted = formatDateDisplay(value, pattern);
  const baseContent = formatted || placeholder;
  const content = baseContent ? (prefixLabel ? `${prefixLabel} ${baseContent}` : baseContent) : "";

  if (variant === "badge") {
    return (
      <Badge
        asChild
        size={size}
        className={cn(
          baseClassName,
          toneClassName[tone],
          align === "right" && "justify-end text-right",
          align === "center" && "justify-center text-center",
          className,
        )}
      >
        <Component {...props}>{content}</Component>
      </Badge>
    );
  }

  return (
    <Component
      className={cn(
        baseClassName,
        sizeClassName[size],
        toneClassName[tone],
        align === "right" && "text-right",
        align === "center" && "text-center",
        className,
      )}
      {...props}
    >
      {content}
    </Component>
  );
}
