"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export type DeleteActionPanelProps = {
  title?: string;
  description?: string;
  confirmLabel?: string;
  onConfirm: () => void | Promise<void>;
};

/**
 * 削除時の警告帯と確認モーダルをまとめた共通コンポーネント。
 */
export function DeleteActionPanel({
  title = "削除は取り消せません。",
  description,
  confirmLabel = "削除する",
  onConfirm,
}: DeleteActionPanelProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-0.5 leading-relaxed">
        <p className="font-semibold">{title}</p>
        {description ? <p className="text-xs text-rose-600">{description}</p> : null}
      </div>
      <Button
        type="button"
        onClick={() => setOpen(true)}
        variant="destructive"
        size="sm"
        className="self-start sm:self-center"
      >
        {confirmLabel}
      </Button>
      <ConfirmDialog
        open={open}
        title="記録を削除しますか？"
        description={description ?? "この操作は取り消せません。"}
        confirmLabel={confirmLabel}
        confirmTone="danger"
        onCancel={() => setOpen(false)}
        onConfirm={async () => {
          await onConfirm();
          setOpen(false);
        }}
      />
    </div>
  );
}
