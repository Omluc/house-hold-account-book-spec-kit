"use client";

import { Menu, Plus, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/utils/cn";

const navItems = [
  { href: "/history", label: "取引一覧" },
  { href: "/report", label: "レポート" },
];

export function GlobalHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: close menu whenever pathname changes
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="relative left-1/2 right-1/2 w-screen -translate-x-1/2 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90">
      <div className="mx-auto flex w-full max-w-screen-2xl items-center justify-between px-5 py-4 sm:px-8">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-lg font-semibold text-slate-900">
            家計簿アプリ
          </Link>
          <nav className="hidden items-center gap-2 text-sm font-medium text-slate-700 sm:flex">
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
        <div className="flex items-center gap-2">
          <Link
            href="/#add-form"
            className="hidden items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 sm:inline-flex"
          >
            <Plus size={16} />
            記録を追加
          </Link>
          <button
            type="button"
            aria-label="メニューを開く"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-800 shadow-sm transition hover:bg-slate-50 sm:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
      {open ? (
        <div className="sm:hidden">
          <div className="mx-4 mb-4 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-lg">
            <nav className="flex flex-col gap-2 text-sm font-semibold text-slate-800">
              {navItems.map((item) => {
                const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "rounded-xl px-3 py-2 transition hover:bg-slate-100",
                      active ? "bg-slate-900 text-white" : "text-slate-800",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <Link
              href="/#add-form"
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
            >
              <Plus size={16} />
              記録を追加
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
