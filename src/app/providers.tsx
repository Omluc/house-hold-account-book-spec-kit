"use client";

import { ResizeObserver as ResizeObserverPolyfill } from "@juggle/resize-observer";
import type { ReactNode } from "react";

declare global {
  interface Window {
    ResizeObserver?: typeof ResizeObserverPolyfill;
  }
}

if (typeof window !== "undefined" && typeof window.ResizeObserver === "undefined") {
  window.ResizeObserver = ResizeObserverPolyfill;
}

export function AppProviders({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
