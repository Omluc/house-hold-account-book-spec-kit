import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 text-zinc-900">
      <div className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 text-center shadow-sm">
        <p className="text-sm font-medium uppercase tracking-wide text-zinc-500">404</p>
        <h1 className="text-2xl font-semibold">ページが見つかりません</h1>
        <p className="text-sm text-zinc-600">URLを確認するか、ダッシュボードに戻ってください。</p>
        <div className="flex items-center justify-center gap-2">
          <Link
            href="/"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            ダッシュボードへ戻る
          </Link>
        </div>
      </div>
    </div>
  );
}
