"use client";

import Link from "next/link";
import { useIsomorphicLayoutEffect } from "usehooks-ts";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useIsomorphicLayoutEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 text-zinc-900">
      <div className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-sm">
        <div className="space-y-1">
          <p className="text-sm font-medium uppercase tracking-wide text-rose-500">Error</p>
          <h1 className="text-xl font-semibold">予期しないエラーが発生しました</h1>
          <p className="text-sm text-zinc-600">時間をおいて再度お試しください。</p>
          {error.digest && <p className="text-xs text-zinc-400">Reference: {error.digest}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={reset}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            やり直す
          </button>
          <Link
            href="/"
            className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
          >
            ダッシュボードへ戻る
          </Link>
        </div>
      </div>
    </div>
  );
}
