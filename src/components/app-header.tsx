"use client";

import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface AppHeaderProps {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  titleClassName?: string;
  descriptionClassName?: string;
  actionsClassName?: string;
}

export function AppHeader({
  title,
  description,
  actions,
  titleClassName = "text-3xl",
  descriptionClassName,
  actionsClassName,
}: AppHeaderProps) {
  return (
    <div className="relative flex w-full flex-col gap-3 py-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1
            className={cn(titleClassName, "text-balance font-semibold text-slate-900 sm:text-4xl")}
          >
            {title}
          </h1>
          {description ? (
            <p className={cn("mt-1 text-sm text-slate-600", descriptionClassName)}>{description}</p>
          ) : null}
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
