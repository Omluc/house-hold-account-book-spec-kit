"use client";

import { MoreHorizontal, Trash2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import type { ReactNode, RefObject } from "react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import useSWR from "swr";
import { useOnClickOutside } from "usehooks-ts";
import {
  deleteEntryAction,
  entryKeys,
  invalidateEntries,
} from "@/app/(dashboard)/_actions/entries";
import type { Entry } from "@/app/(dashboard)/_types/entry";
import { AppHeader } from "@/components/app-header";
import { PageShell } from "@/components/page-shell";
import { AmountText, DateText } from "@/components/typography";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EntryTypeBadge, Skeleton } from "@/features/shared/components";
import { SectionCard } from "@/features/shared/components/section-card";
import { cn } from "@/utils/cn";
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
        description="削除すると記録一覧にも戻せません。"
        confirmLabel="削除する"
        confirmTone="danger"
        onClose={() => setConfirmOpen(false)}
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
  const hasValidId = typeof id === "string" && id.length > 0;
  const {
    data: entry,
    error,
    isLoading,
  } = useSWR<Entry>(hasValidId ? entryKeys.detail(id) : null, fetcher);

  const renderHeader = () => <AppHeader title="記録の詳細" titleClassName="text-2xl" />;

  const handleDelete = async () => {
    if (!hasValidId || !id) return;
    try {
      await deleteEntryAction(id);
      await invalidateEntries();
      toast.success("削除しました");
      router.push("/history");
    } catch (err) {
      const message = err instanceof HttpError ? err.message : "削除に失敗しました";
      toast.error(message);
    }
  };

  if (!hasValidId) {
    return (
      <PageShell maxWidthClassName="max-w-4xl">
        {renderHeader()}
        <SectionCard title="記録情報">
          <p className="text-sm text-zinc-500">記録IDが不正です。</p>
        </SectionCard>
      </PageShell>
    );
  }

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

  if (error) {
    const status = (error as Error & { status?: number }).status;
    const message =
      status === 404
        ? "該当の記録が見つかりませんでした。"
        : "読み込みに失敗しました。しばらくしてから再度お試しください。";
    return (
      <PageShell maxWidthClassName="max-w-4xl">
        {renderHeader()}
        <SectionCard title="記録情報">
          <p className="text-sm text-zinc-500">{message}</p>
        </SectionCard>
      </PageShell>
    );
  }

  if (!entry) {
    return null;
  }

  const detailItems: Array<{
    label: string;
    content: ReactNode;
    wrapperClassName?: string;
    colSpan?: "full";
  }> = [
    {
      label: "メモ",
      content: entry.memo || "—",
      wrapperClassName: "whitespace-pre-wrap break-words text-sm text-slate-800",
      colSpan: "full",
    },
    {
      label: "作成日時",
      content: <DateText value={entry.createdAt} pattern="yyyy/MM/dd HH:mm" tone="default" />,
      wrapperClassName: "text-sm",
    },
    {
      label: "更新日時",
      content: <DateText value={entry.updatedAt} pattern="yyyy/MM/dd HH:mm" tone="default" />,
      wrapperClassName: "text-sm",
    },
  ];

  return (
    <PageShell maxWidthClassName="max-w-4xl">
      {renderHeader()}
      <SectionCard
        title="記録情報"
        description="金額やメモなどの詳細"
        headerAccessory={<EntryActionsMenu onDelete={handleDelete} />}
        contentClassName="space-y-6"
      >
        <div className="rounded-2xl border border-slate-100 bg-white/90 p-5 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <EntryTypeBadge type={entry.type} size="sm" />
                <span>金額</span>
              </div>
              <AmountText value={entry.amount} size="xl" className="sm:text-4xl" />
            </div>
            <div className="flex flex-col gap-1 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                日付
              </span>
              <DateText value={entry.date} tone="default" />
            </div>
          </div>
        </div>

        <dl className="grid gap-4 text-sm text-slate-700 sm:grid-cols-2">
          {detailItems.map((item) => (
            <div
              key={item.label}
              className={cn(
                "rounded-2xl border border-slate-100 bg-white/80 p-4",
                item.colSpan === "full" && "sm:col-span-2",
              )}
            >
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {item.label}
              </dt>
              <dd className={cn("mt-2 text-base text-slate-900", item.wrapperClassName)}>
                {item.content}
              </dd>
            </div>
          ))}
        </dl>
      </SectionCard>
    </PageShell>
  );
}
