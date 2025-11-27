import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

type EmptyStateVariant = "card" | "plain";

type EmptyStateProps = {
  icon?: ReactNode;
  title: string;
  description?: string;
  cta?: ReactNode;
  align?: "start" | "center";
  variant?: EmptyStateVariant;
  className?: string;
};

export function EmptyState({
  icon,
  title,
  description,
  cta,
  align = "start",
  variant = "card",
  className,
}: EmptyStateProps) {
  const isCard = variant === "card";
  const alignmentClass = align === "center" ? "items-center text-center" : "items-start";
  const titleClass = isCard ? "font-semibold text-zinc-800" : "text-zinc-600";
  const descriptionClass = isCard ? "text-zinc-600" : "text-zinc-500";

  return (
    <div
      className={cn(
        "flex flex-col gap-2 text-sm",
        alignmentClass,
        isCard ? "rounded-lg border border-dashed border-zinc-200 bg-zinc-50 p-4" : "text-zinc-600",
        className,
      )}
    >
      {icon ? (
        <div className="text-xl" aria-hidden>
          {icon}
        </div>
      ) : null}
      <div className="space-y-1">
        <p className={titleClass}>{title}</p>
        {description ? <p className={descriptionClass}>{description}</p> : null}
      </div>
      {cta ? <div className="pt-1">{cta}</div> : null}
    </div>
  );
}
