"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import useSWR, { mutate } from "swr";
import type { Entry } from "../../types";
import { fetcher } from "../../utils/fetcher";

export default function EntryDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const id = params?.id;
  const { data } = useSWR<Entry>(id ? `/api/entries/${id}` : null, fetcher);
  const entry = data;

  const handleDelete = () => {
    if (!id) return;
    fetch(`/api/entries/${id}`, { method: "DELETE" }).then(() => {
      mutate("/api/entries");
      router.push("/history");
    });
  };

  if (!entry) {
    return (
      <div className="min-h-screen bg-zinc-50 px-4 py-12 font-sans text-zinc-900">
        <div className="mx-auto max-w-2xl rounded-xl bg-white p-6 shadow-sm">
          <p className="text-sm text-zinc-500">該当の記録が見つかりませんでした。</p>
          <div className="mt-4 flex gap-4">
            <Link href="/history" className="text-sm text-blue-600 hover:text-blue-700">
              一覧へ戻る
            </Link>
            <Link href="/" className="text-sm text-blue-600 hover:text-blue-700">
              ダッシュボードへ戻る
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-12 font-sans text-zinc-900">
      <div className="mx-auto max-w-2xl rounded-xl bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-wide text-zinc-500">Entry Detail</p>
            <h1 className="text-2xl font-semibold">記録の詳細</h1>
          </div>
          <div
            className={`rounded-full px-3 py-1 text-sm font-medium ${
              entry.type === "income" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
            }`}
          >
            {entry.type === "income" ? "収入" : "支出"}
          </div>
        </div>

        <dl className="mt-6 space-y-3 text-sm text-zinc-700">
          <div className="flex justify-between">
            <dt className="text-zinc-500">金額</dt>
            <dd className="font-semibold">
              {entry.amount.toLocaleString("ja-JP", { style: "currency", currency: "JPY" })}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-500">日付</dt>
            <dd>{entry.date}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-500">メモ</dt>
            <dd className="text-right">{entry.memo || "—"}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-500">作成日時</dt>
            <dd>{entry.createdAt}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-500">更新日時</dt>
            <dd>{entry.updatedAt}</dd>
          </div>
        </dl>

        <div className="mt-6 flex gap-4">
          <Link href="/history" className="text-sm text-blue-600 hover:text-blue-700">
            一覧へ戻る
          </Link>
          <Link href="/" className="text-sm text-blue-600 hover:text-blue-700">
            ダッシュボードへ戻る
          </Link>
          <button
            onClick={handleDelete}
            className="ml-auto rounded-lg bg-rose-600 px-4 py-2 text-sm text-white transition hover:bg-rose-700"
          >
            削除する
          </button>
        </div>
      </div>
    </div>
  );
}
