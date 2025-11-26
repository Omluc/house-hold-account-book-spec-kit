"use client";

import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface AppHeaderProps {
  title: string;
  actions?: ReactNode;
  titleClassName?: string;
  actionsClassName?: string;
}

export function AppHeader({
  title,
  actions,
  titleClassName = "text-3xl",
  actionsClassName,
}: AppHeaderProps) {
  return (
    <div className="relative flex w-full flex-col gap-3 py-6 sm:py-7">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1
            className={cn(titleClassName, "text-balance font-semibold text-slate-900 sm:text-4xl")}
          >
            {title}
          </h1>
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
