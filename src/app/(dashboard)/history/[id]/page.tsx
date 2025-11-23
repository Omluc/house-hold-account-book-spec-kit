"use client";

import { format } from "date-fns";
import { ja } from "date-fns/locale";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import useSWR, { mutate } from "swr";
import { deleteEntryAction, entryKeys } from "@/app/(dashboard)/_actions/entries";
import type { Entry } from "@/app/(dashboard)/_types/entry";
import { AppHeader } from "@/components/app-header";
import { PageShell } from "@/components/page-shell";
import { useToast } from "@/components/ui/toast";
import { DeleteActionPanel, Skeleton } from "@/features/shared/components";
import { fetcher, HttpError } from "@/utils/fetcher";

export default function EntryDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { push } = useToast();

  const id = params?.id;
  const { data, error, isLoading } = useSWR<Entry>(id ? entryKeys.detail(id) : null, fetcher);
  const entry = data;

  const handleDelete = async () => {
    if (!id) return;
    try {
      await deleteEntryAction(id);
      await mutate(entryKeys.list);
      push({ variant: "success", message: "削除しました" });
      router.push("/history");
    } catch (err) {
      const message = err instanceof HttpError ? err.message : "削除に失敗しました";
      push({ variant: "error", message });
    }
  };

  if (isLoading) {
    return (
      <PageShell maxWidthClassName="max-w-2xl">
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="space-y-3">
            <Skeleton className="h-4 w-24 bg-zinc-100" />
            <Skeleton className="h-6 w-40 bg-zinc-100" />
            <div className="space-y-2 pt-2">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-4 w-full bg-zinc-100" />
              ))}
            </div>
          </div>
        </div>
      </PageShell>
    );
  }

  if (error) {
    const status = (error as Error & { status?: number }).status;
    const message =
      status === 404
        ? "該当の記録が見つかりませんでした。"
        : "読み込みに失敗しました。しばらくしてから再度お試しください。";
    return (
      <PageShell maxWidthClassName="max-w-2xl">
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <p className="text-sm text-zinc-500">{message}</p>
          <div className="mt-4 flex gap-4">
            <Link href="/history" className="text-sm text-blue-600 hover:text-blue-700">
              一覧へ戻る
            </Link>
            <Link href="/" className="text-sm text-blue-600 hover:text-blue-700">
              ダッシュボードへ戻る
            </Link>
          </div>
        </div>
      </PageShell>
    );
  }

  if (!entry) {
    return (
      <PageShell maxWidthClassName="max-w-2xl">
        <div className="rounded-xl bg-white p-6 shadow-sm">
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
      </PageShell>
    );
  }

  return (
    <PageShell maxWidthClassName="max-w-2xl">
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <AppHeader
          eyebrow="記録詳細"
          title="記録の詳細"
          subtitle="取引内容を確認し、必要なら削除もできます"
          titleClassName="text-2xl"
          actions={
            <div
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                entry.type === "income"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-rose-50 text-rose-700"
              }`}
            >
              {entry.type === "income" ? "収入" : "支出"}
            </div>
          }
        />

        <dl className="mt-6 space-y-3 text-sm text-zinc-700">
          <div className="flex justify-between">
            <dt className="text-zinc-500">金額</dt>
            <dd className="font-semibold tabular-nums">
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
            <dd>{format(new Date(entry.createdAt), "yyyy/MM/dd HH:mm", { locale: ja })}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-500">更新日時</dt>
            <dd>{format(new Date(entry.updatedAt), "yyyy/MM/dd HH:mm", { locale: ja })}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-col gap-3">
          <div className="flex flex-wrap gap-4">
            <Link href="/history" className="text-sm text-blue-600 hover:text-blue-700">
              一覧へ戻る
            </Link>
            <Link href="/" className="text-sm text-blue-600 hover:text-blue-700">
              ダッシュボードへ戻る
            </Link>
          </div>
          <DeleteActionPanel
            description="この操作は取り消せません。データベースから完全に削除されます。"
            onConfirm={handleDelete}
          />
        </div>
      </div>
    </PageShell>
  );
}
