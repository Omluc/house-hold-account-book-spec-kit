"use client";

import { format } from "date-fns";
import { ja } from "date-fns/locale";
import { MoreHorizontal, Trash2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import type { RefObject } from "react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import useSWR, { mutate } from "swr";
import { useOnClickOutside } from "usehooks-ts";
import { deleteEntryAction, entryKeys } from "@/app/(dashboard)/_actions/entries";
import type { Entry } from "@/app/(dashboard)/_types/entry";
import { AppHeader } from "@/components/app-header";
import { PageShell } from "@/components/page-shell";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/features/shared/components";
import { SectionCard } from "@/features/shared/components/section-card";
import { formatDateDisplay } from "@/utils/date";
import { fetcher, HttpError } from "@/utils/fetcher";

function EntryActionsMenu({ onDelete }: { onDelete: () => void | Promise<void> }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useOnClickOutside(menuRef as unknown as RefObject<HTMLElement>, () => setMenuOpen(false));

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label="その他の操作"
        onClick={() => setMenuOpen((prev) => !prev)}
        className="inline-flex items-center rounded-full border border-slate-200 bg-white p-2 text-slate-600 shadow-sm transition hover:border-slate-300 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
      >
        <MoreHorizontal size={18} />
      </button>
      {menuOpen ? (
        <div
          role="menu"
          className="absolute right-0 top-full z-20 mt-2 min-w-[160px] rounded-lg border border-slate-200 bg-white py-1 text-sm text-slate-700 shadow-lg ring-1 ring-black/5"
        >
          <button
            type="button"
            role="menuitem"
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-rose-600 hover:bg-rose-50"
            onClick={() => {
              setMenuOpen(false);
              setConfirmOpen(true);
            }}
          >
            <Trash2 size={16} />
            <span>記録を削除</span>
          </button>
        </div>
      ) : null}
      <ConfirmDialog
        open={confirmOpen}
        title="記録を削除しますか？"
        description="削除すると履歴一覧にも戻せません。"
        confirmLabel="削除する"
        confirmTone="danger"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={async () => {
          await onDelete();
          setConfirmOpen(false);
        }}
      />
    </div>
  );
}

export default function EntryDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const id = params?.id;
  const { data, error, isLoading } = useSWR<Entry>(id ? entryKeys.detail(id) : null, fetcher);
  const entry = data;

  const renderHeader = (type?: Entry["type"]) => (
    <AppHeader
      title="記録の詳細"
      titleClassName="text-2xl"
      actions={
        type ? (
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ring-1 ${
              type === "income"
                ? "bg-emerald-50 text-emerald-700 ring-emerald-100"
                : "bg-rose-50 text-rose-700 ring-rose-100"
            }`}
          >
            {type === "income" ? "収入" : "支出"}
          </span>
        ) : undefined
      }
    />
  );

  const handleDelete = async () => {
    if (!id) return;
    try {
      await deleteEntryAction(id);
      await Promise.all([
        mutate(entryKeys.list),
        mutate((key) => typeof key === "string" && key.startsWith("/api/entries?")),
      ]);
      toast.success("削除しました");
      router.push("/history");
    } catch (err) {
      const message = err instanceof HttpError ? err.message : "削除に失敗しました";
      toast.error(message);
    }
  };

  if (isLoading) {
    return (
      <PageShell maxWidthClassName="max-w-4xl">
        {renderHeader()}
        <SectionCard
          title="記録情報"
          description="金額やメモの読み込み中"
          contentClassName="space-y-3"
        >
          <Skeleton className="h-4 w-32 bg-zinc-100" />
          <Skeleton className="h-4 w-48 bg-zinc-100" />
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-4 w-full bg-zinc-100" />
          ))}
        </SectionCard>
      </PageShell>
    );
  }

  const renderFallback = (message: string) => (
    <PageShell maxWidthClassName="max-w-4xl">
      {renderHeader()}
      <SectionCard title="記録情報">
        <p className="text-sm text-zinc-500">{message}</p>
      </SectionCard>
    </PageShell>
  );

  if (error) {
    const status = (error as Error & { status?: number }).status;
    const message =
      status === 404
        ? "該当の記録が見つかりませんでした。"
        : "読み込みに失敗しました。しばらくしてから再度お試しください。";
    return renderFallback(message);
  }

  if (!entry) {
    return renderFallback("該当の記録が見つかりませんでした。");
  }

  return (
    <PageShell maxWidthClassName="max-w-4xl">
      {renderHeader(entry.type)}
      <SectionCard
        title="記録情報"
        description="金額やメモなどの詳細"
        headerAccessory={<EntryActionsMenu onDelete={handleDelete} />}
        contentClassName="space-y-6"
      >
        <dl className="grid grid-cols-[auto,1fr] items-start gap-x-6 gap-y-3 text-sm text-zinc-700">
          <dt className="text-zinc-500">金額</dt>
          <dd className="text-right text-base font-semibold tabular-nums">
            {entry.amount.toLocaleString("ja-JP", { style: "currency", currency: "JPY" })}
          </dd>
          <dt className="text-zinc-500">日付</dt>
          <dd className="text-right">{formatDateDisplay(entry.date)}</dd>
          <dt className="text-zinc-500">メモ</dt>
          <dd className="text-left whitespace-pre-wrap break-words text-sm text-slate-900">
            {entry.memo || "—"}
          </dd>
          <dt className="text-zinc-500">作成日時</dt>
          <dd className="text-right">
            {format(new Date(entry.createdAt), "yyyy/MM/dd HH:mm", { locale: ja })}
          </dd>
          <dt className="text-zinc-500">更新日時</dt>
          <dd className="text-right">
            {format(new Date(entry.updatedAt), "yyyy/MM/dd HH:mm", { locale: ja })}
          </dd>
        </dl>
      </SectionCard>
    </PageShell>
  );
}
