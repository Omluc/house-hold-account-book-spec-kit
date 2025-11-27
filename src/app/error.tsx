"use client";

import Link from "next/link";
import { useIsomorphicLayoutEffect } from "usehooks-ts";
import { FullScreenMessage } from "@/components/full-screen-message";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useIsomorphicLayoutEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <FullScreenMessage
      tone="error"
      align="left"
      title="予期しないエラーが発生しました"
      titleClassName="text-xl font-semibold"
      description="時間をおいて再度お試しください。"
      metadata={
        error.digest ? <p className="text-xs text-zinc-400">Reference: {error.digest}</p> : null
      }
      actions={
        <>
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
        </>
      }
    />
  );
}
