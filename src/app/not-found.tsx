import Link from "next/link";
import { FullScreenMessage } from "@/components/full-screen-message";

export default function NotFound() {
  return (
    <FullScreenMessage
      tone="not-found"
      align="center"
      title="ページが見つかりません"
      description="URLを確認するか、ダッシュボードに戻ってください。"
      actionsClassName="justify-center"
      actions={
        <Link
          href="/"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          ダッシュボードへ戻る
        </Link>
      }
    />
  );
}
