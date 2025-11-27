"use client";

import type { ReactNode } from "react";
import { Suspense } from "react";

const fallbackBaseClasses =
  "flex w-full items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white/40 p-8 text-sm text-slate-500";

const defaultFallback = <div className={fallbackBaseClasses}>URLクエリ情報を読み込み中です…</div>;

export type QueryStateBoundaryProps = {
  children: ReactNode;
  fallback?: ReactNode;
};

export function QueryStateBoundary({ children, fallback }: QueryStateBoundaryProps) {
  return <Suspense fallback={fallback ?? defaultFallback}>{children}</Suspense>;
}
