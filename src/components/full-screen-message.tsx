import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

type FullScreenMessageTone = "info" | "error" | "not-found";

type FullScreenMessageProps = {
  tone?: FullScreenMessageTone;
  title: string;
  description?: string;
  eyebrow?: string;
  align?: "left" | "center";
  metadata?: ReactNode;
  actions?: ReactNode;
  actionsClassName?: string;
  children?: ReactNode;
  className?: string;
  cardClassName?: string;
  bodyClassName?: string;
  titleClassName?: string;
  descriptionClassName?: string;
};

const tonePresets: Record<FullScreenMessageTone, { badge?: string; badgeClass: string }> = {
  info: { badge: undefined, badgeClass: "text-zinc-500" },
  error: { badge: "Error", badgeClass: "text-rose-500" },
  "not-found": { badge: "404", badgeClass: "text-zinc-500" },
};

const alignmentClassName: Record<NonNullable<FullScreenMessageProps["align"]>, string> = {
  left: "text-left",
  center: "text-center",
};

export function FullScreenMessage({
  tone = "info",
  title,
  description,
  eyebrow,
  align = "left",
  metadata,
  actions,
  actionsClassName,
  children,
  className,
  cardClassName,
  bodyClassName,
  titleClassName,
  descriptionClassName,
}: FullScreenMessageProps) {
  const preset = tonePresets[tone];
  const eyebrowText = eyebrow ?? preset.badge;

  return (
    <div
      className={cn(
        "flex min-h-screen items-center justify-center bg-zinc-50 px-4 text-zinc-900",
        className,
      )}
    >
      <div
        className={cn(
          "w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-sm",
          cardClassName,
        )}
      >
        <div className={cn("space-y-2", alignmentClassName[align], bodyClassName)}>
          {eyebrowText && (
            <p className={cn("text-sm font-medium uppercase tracking-wide", preset.badgeClass)}>
              {eyebrowText}
            </p>
          )}
          <h1 className={cn("text-2xl font-semibold", titleClassName)}>{title}</h1>
          {description && (
            <p className={cn("text-sm text-zinc-600", descriptionClassName)}>{description}</p>
          )}
          {metadata}
          {children}
        </div>
        {actions && (
          <div className={cn("flex flex-wrap items-center gap-2", actionsClassName)}>{actions}</div>
        )}
      </div>
    </div>
  );
}
