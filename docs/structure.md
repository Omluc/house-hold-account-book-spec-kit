# ディレクトリ責務マップ

| URL/機能 | ルートファイル | ドメインロジック / _lib | 型 / _types | _actions | _components | 備考 |
| --- | --- | --- | --- | --- | --- | --- |
| `/` (ダッシュボード) | `src/app/(dashboard)/page.tsx` | `src/app/(dashboard)/_lib/schema.ts`（フォーム検証） | `src/app/(dashboard)/_types/entry.ts` | `src/app/(dashboard)/_actions/entries.ts`（追加） | `src/features/dashboard/components/stat-card.tsx` | SWRキーは `_actions/entries.ts` に集約 |
| `/history` (一覧) | `src/app/(dashboard)/history/page.tsx` | `src/app/(dashboard)/_lib/schema.ts` | `src/app/(dashboard)/_types/entry.ts` | `src/app/(dashboard)/_actions/entries.ts`（削除） | `src/features/history/components/entry-row.tsx` | ページングキーも `_actions/entries.ts` を利用 |
| `/history/[id]` (詳細) | `src/app/(dashboard)/history/[id]/page.tsx` | `src/app/(dashboard)/_lib/schema.ts` | `src/app/(dashboard)/_types/entry.ts` | `src/app/(dashboard)/_actions/entries.ts`（削除） | - | 取得/削除のSWRキーは `_actions/entries.ts` |
| `/api/entries` | `src/app/(dashboard)/api/entries/route.ts` | `src/app/(dashboard)/_lib/entries.ts`（list/create/aggregate） | `src/app/(dashboard)/_types/entry.ts` | - | - | Zodバリデーションは `_lib/schema.ts` |
| `/api/entries/[id]` | `src/app/(dashboard)/api/entries/[id]/route.ts` | `src/app/(dashboard)/_lib/entries.ts`（get/delete） | `src/app/(dashboard)/_types/entry.ts` | - | - | UUID検証はローカルZodスキーマ |
| 共有UI | `src/components/ui/toast.tsx` | - | - | - | Provider/Hook | `src/app/layout.tsx` で供給 |
| インフラ | - | `src/lib/db.ts` | - | - | - | Drizzle + pg Pool 接続 |

### コンポーネント配置ルール
- 全体共有: `src/components` （ヘッダー・PageShell・UI プリミティブなど）
- 機能内共有: `src/features/<feature>/components` （例: ダッシュボードの `stat-card`, 履歴の `detail-modal`）
- 複数機能で横断利用: `src/features/shared/components`（例: `Skeleton`, `DeleteActionPanel`, `DeleteConfirmButton`）
- ページ専用: 各 `page.tsx` 直下にとどめ、再利用したくなったら `features` へ昇格させる。

補足:
- SWRのキーを `_actions/entries.ts` に集約し、APIとUIの紐付け位置を明示。
- ドメイン型・スキーマ・サーバーI/Oを同一グループ `(entries)` 配下に寄せ、ルートごとの責務境界をはっきりさせた。
- `src/components/ui/card.tsx` の Card/CardHeader/CardContent をダッシュボード・history・report の主要セクションで共通利用し、余白・枠線・見出し表現を統一。
