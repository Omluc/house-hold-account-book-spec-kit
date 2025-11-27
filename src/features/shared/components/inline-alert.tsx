import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

type InlineAlertVariant = "error" | "info";

type InlineAlertProps = {
  variant?: InlineAlertVariant;
  title?: string;
  children: ReactNode;
  className?: string;
};

const variantStyles: Record<InlineAlertVariant, string> = {
  error: "text-rose-700",
  info: "text-slate-700",
};

const variantIcon: Record<InlineAlertVariant, string> = {
  error: "⚠️",
  info: "ℹ️",
};

export function InlineAlert({ variant = "info", title, children, className }: InlineAlertProps) {
  return (
    <div className={cn("flex items-start gap-2 text-sm", variantStyles[variant], className)}>
      <span className="mt-0.5" aria-hidden>
        {variantIcon[variant]}
      </span>
      <div className="space-y-0.5">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}
