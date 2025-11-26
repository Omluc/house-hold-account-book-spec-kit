"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/utils/cn";

const navItems = [
  { href: "/history", label: "取引一覧" },
  { href: "/report", label: "レポート" },
];

export function GlobalHeader() {
  const pathname = usePathname();

  return (
    <header className="w-full border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90">
      <div className="mx-auto flex w-full max-w-screen-2xl items-center justify-between px-5 py-4 sm:px-8">
        <Link href="/" className="text-lg font-semibold text-slate-900">
          家計簿アプリ
        </Link>
        <nav className="flex items-center gap-1 overflow-x-auto text-sm font-medium text-slate-700 sm:gap-2">
          {navItems.map((item) => {
            const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-3 py-1.5 transition hover:bg-slate-100",
                  active ? "bg-slate-900 text-white" : "text-slate-700",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
