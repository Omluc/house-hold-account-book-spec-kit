## 開発手順

```bash
npm install
npm run dev
# lint (Biome)
npm run lint
# lint (ESLint, warning 0で失敗)
npm run lint:eslint -- --max-warnings=0
# e2e (Playwright)
npm run test:e2e
```

- デフォルトで `127.0.0.1:3100` で本番ビルドしたアプリを起動します。既にサーバーを動かしている場合は `BASE_URL=http://127.0.0.1:3000 E2E_USE_EXTERNAL_SERVER=1 npm run test:e2e` のように外部サーバーを利用してください。

ブラウザで <http://localhost:3000> を開きます。

## ディレクトリ構成（要点）

- `src/app/(dashboard)/page.tsx` … ダッシュボードUI
- `src/app/(dashboard)/history` … 一覧・詳細UI
- `src/app/(dashboard)/_actions/entries.ts` … クライアント側のエントリ操作とSWRキー
- `src/app/(dashboard)/_lib/schema.ts` … Zodスキーマ & ページネーション
- `src/app/(dashboard)/_lib/amount.ts` … 金額の正規化/整形ヘルパー（クライアント/サーバー共有）
- `src/app/(dashboard)/_lib/entries.ts` … エントリのDB I/O（server-only）
- `src/app/(dashboard)/_types/entry.ts` … エントリの型定義
- `src/lib/db.ts` … DB接続（Drizzle + Postgres）
- `src/components/ui/toast.tsx` … トーストのProvider/Hook
- `src/utils/fetcher.ts` … 共通fetchユーティリティ
- `db/schema.ts` … DrizzleのDDL
- `.data/postgres` … docker-compose用のデータ永続化ディレクトリ（gitignore済）

## 環境変数

`.env.local` に以下を設定してください（例は `.env.local.example` 参照）:

```
DATABASE_URL=postgres://app:app@localhost:5433/hhbook
# optional
DB_MAX_CLIENTS=10
DB_IDLE_TIMEOUT_MS=30000
DB_CONNECTION_TIMEOUT_MS=5000
```

`src/lib/env.ts` でURL形式を検証しています。

## Dockerサービス（Postgres / pgAdmin）

```bash
docker compose up -d db pgadmin
```

- Postgres: `postgres://app:app@localhost:5433/hhbook`
- pgAdmin: <http://localhost:5050>（初期ユーザー `admin@example.com` / パスワード `admin`）

pgAdminでDBを閲覧する場合は、`Servers > Create > Server` から以下の値で登録します:

- General → Name: 任意（例: `local-hhbook`）
- Connection → Host name/address: `db`
- Connection → Port: `5432`
- Username/Password: `app` / `app`

認証情報を変更したい場合は、リポジトリのルートに `.env` を作成し `PGADMIN_DEFAULT_EMAIL` / `PGADMIN_DEFAULT_PASSWORD` を定義してください（`docker compose up -d` 時に自動で読み込まれます）。
