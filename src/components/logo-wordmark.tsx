"use client";

import { RocknRoll_One } from "next/font/google";
import Link from "next/link";
import { cn } from "@/utils/cn";

const rocknRollOne = RocknRoll_One({
  weight: "400",
  subsets: ["latin"],
});

export function LogoWordmark() {
  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-3 text-slate-900 no-underline"
      aria-label="カケイボ"
    >
      <span
        aria-hidden="true"
        className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 text-lg font-semibold text-white shadow-lg shadow-emerald-200/70 ring-2 ring-white transition group-hover:scale-105"
      >
        ¥
      </span>
      <span
        className={cn(
          rocknRollOne.className,
          "text-2xl tracking-[0.25em] text-slate-900 transition group-hover:text-emerald-700",
        )}
      >
        カケイボ
      </span>
    </Link>
  );
}
