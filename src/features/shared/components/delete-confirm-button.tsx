"use client";

import { useState, type ReactNode } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export type DeleteConfirmButtonProps = {
  label?: ReactNode;
  description?: string;
  confirmLabel?: string;
  className?: string;
  disabled?: boolean;
  onConfirm: () => void | Promise<void>;
};

/**
 * 小さな削除ボタン＋ConfirmDialog の共通ラッパー。
 */
export function DeleteConfirmButton({
  label = "削除",
  description,
  confirmLabel = "削除する",
  className,
  disabled = false,
  onConfirm,
}: DeleteConfirmButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={disabled}
        className={
          className ??
          "inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 disabled:cursor-not-allowed disabled:bg-rose-200 disabled:text-white disabled:opacity-70 disabled:shadow-none"
        }
      >
        {label}
      </button>
      <ConfirmDialog
        open={open}
        title="この記録を削除しますか？"
        description={description ?? "削除すると元に戻せません。"}
        confirmLabel={confirmLabel}
        confirmTone="danger"
        onCancel={() => setOpen(false)}
        onConfirm={async () => {
          await onConfirm();
          setOpen(false);
        }}
      />
    </>
  );
}
