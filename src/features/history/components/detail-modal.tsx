"use client";

import { format } from "date-fns";
import { ja } from "date-fns/locale";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import useSWR, { mutate } from "swr";
import { deleteEntryAction, entryKeys } from "@/app/(dashboard)/_actions/entries";
import type { Entry } from "@/app/(dashboard)/_types/entry";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { Skeleton } from "@/features/shared/components";
import { formatDateDisplay } from "@/utils/date";
import { fetcher, HttpError } from "@/utils/fetcher";

type Props = {
  entryId: string;
  onClose: () => void;
  onDeleted?: () => void;
};

export function DetailModal({ entryId, onClose, onDeleted }: Props) {
  const { push } = useToast();
  const { data, error, isLoading } = useSWR<Entry>(entryKeys.detail(entryId), fetcher);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleDelete = async () => {
    try {
      await deleteEntryAction(entryId);
      await Promise.all([mutate(entryKeys.list), mutate(entryKeys.paginated(0, 50))]);
      push({ variant: "success", message: "削除しました" });
      onClose();
      onDeleted?.();
    } catch (err) {
      const message = err instanceof HttpError ? err.message : "削除に失敗しました";
      push({ variant: "error", message });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs uppercase tracking-wide text-zinc-500">記録詳細</p>
            <h2 className="text-xl font-semibold">記録の詳細</h2>
          </div>
          <button
            type="button"
            aria-label="閉じる"
            className="rounded-full p-1.5 text-zinc-500 transition hover:bg-zinc-100"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        {isLoading ? (
          <div className="mt-4 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-4 w-full bg-zinc-100" />
            ))}
          </div>
        ) : error ? (
          <p className="mt-4 text-sm text-rose-600">
            読み込みに失敗しました。しばらくしてから再度お試しください。
          </p>
        ) : !data ? (
          <p className="mt-4 text-sm text-zinc-500">記録が見つかりませんでした。</p>
        ) : (
          <div className="mt-6 space-y-3 text-sm text-zinc-700">
            <div className="flex justify-between">
              <span className="text-zinc-500">種別</span>
              <span
                className={`rounded-full px-3 py-1 text-sm font-medium ${
                  data.type === "income"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-rose-50 text-rose-700"
                }`}
              >
                {data.type === "income" ? "収入" : "支出"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">金額</span>
              <span className="font-semibold tabular-nums">
                {data.amount.toLocaleString("ja-JP", { style: "currency", currency: "JPY" })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">日付</span>
              <span>{formatDateDisplay(data.date)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">メモ</span>
              <span className="text-right">{data.memo || "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">作成日時</span>
              <span>{format(new Date(data.createdAt), "yyyy/MM/dd HH:mm", { locale: ja })}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">更新日時</span>
              <span>{format(new Date(data.updatedAt), "yyyy/MM/dd HH:mm", { locale: ja })}</span>
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onClose}>
            閉じる
          </Button>
          <Button
            variant="secondary"
            size="sm"
            className="border-rose-100 text-rose-700 hover:border-rose-200 hover:bg-rose-50"
            onClick={() => setConfirmOpen(true)}
            disabled={isLoading || !!error}
          >
            削除する
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="この記録を削除しますか？"
        description="削除すると元に戻せません。"
        confirmLabel="削除する"
        confirmTone="danger"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={async () => {
          await handleDelete();
          setConfirmOpen(false);
        }}
      />
    </div>
  );
}
