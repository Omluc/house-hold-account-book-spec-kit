"use client";

import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface AppHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  titleClassName?: string;
  actionsClassName?: string;
  className?: string;
  padded?: boolean;
}

export function AppHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  titleClassName = "text-3xl",
  actionsClassName,
  className,
  padded = false,
}: AppHeaderProps) {
  return (
    <div
      className={cn(
        "relative flex w-full flex-col gap-3 py-6 sm:py-7",
        padded && "mx-auto max-w-screen-2xl px-5 sm:px-8",
        className,
      )}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          {eyebrow ? (
            <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-slate-700 ring-1 ring-slate-200">
              {eyebrow}
            </span>
          ) : null}
          <div className="space-y-1.5">
            <h1
              className={cn(
                titleClassName,
                "text-balance font-semibold text-slate-900 sm:text-4xl",
              )}
            >
              {title}
            </h1>
            {subtitle ? <p className="text-sm text-slate-600">{subtitle}</p> : null}
          </div>
        </div>
        {actions ? (
          <div
            className={cn(
              "flex flex-wrap items-center gap-2 text-sm sm:justify-end",
              actionsClassName,
            )}
          >
            {actions}
          </div>
        ) : null}
      </div>
    </div>
  );
}
