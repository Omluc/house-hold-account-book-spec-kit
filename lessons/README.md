# Lessons: スロークエリ改善ワークショップ手引き

AI を相棒にスロークエリを観測・改善する 4 フェーズ構成の研修です。すべて `npm exec tsx lessons/<script>.ts` で実行でき、各フェーズごとに得られたログを AI と共有しながら進めます。

## フェーズ 0. 事前準備
| 手順 | コマンド | 目的 |
| --- | --- | --- |
| 0-1 | `npm install` | 依存パッケージを導入（初回のみ） |
| 0-2 | `npm exec tsx lessons/start-db.ts` | Docker Compose で Postgres を起動 |
| 0-3 | `npm exec tsx lessons/enable-pgcrypto.ts` | `gen_random_uuid()` を使うための `pgcrypto` を有効化 |

## フェーズ 1. データ生成と遅延再現
1. **大量データ投入**: `npm exec tsx lessons/seed-heavy.ts [件数]`
   - 既定は 500,000 件。例: `npm exec tsx lessons/seed-heavy.ts 750000`。
2. **インデックス削除**: `npm exec tsx lessons/drop-history-index.ts`
   - 履歴 API を意図的に遅くするため、`entries_date_created_at_idx` を外します。

## フェーズ 2. 観測と仮説立案
1. `npm exec tsx lessons/explain-history-query.ts` で `EXPLAIN (ANALYZE, BUFFERS)` を取得。
2. `Parallel Seq Scan` や `Gather Merge`、`Buffers: shared hit` が大きい理由を AI に説明させ、ボトルネック仮説を整理します。
3. 実行ログをファイルやノートに保存し、後続フェーズで参照できるようにしてください。

## フェーズ 3. 改善と検証
1. **Drizzle マイグレーション適用**: `npm exec tsx lessons/run-migrations.ts`
   - `entries_date_created_at_idx (date, created_at)` が再作成されます。
2. **再計測**: 再び `npm exec tsx lessons/explain-history-query.ts` を実行し、`Index Scan Backward` に切り替わったことと実行時間の差分を記録します。
3. **Before/After レポート**: 実行時間、`Buffers`、`Execution Time` を表にして AI に改善レポートを生成させます。

## フェーズ 4. 振り返りとクリーンアップ
- AI に残課題（集計クエリの最適化、キャッシュ案など）を問いかけ、次アクションを洗い出します。
- 作業後は `npm exec tsx lessons/stop-db.ts` で Docker を停止し、環境をクリーンに戻します。
- 研修成果はログ／スクリーンショット／AI との対話記録をまとめ、Pull Request や社内ナレッジに貼り付けてください。

> 💡 **TIP**: 各フェーズで得られたコマンド結果をそのまま AI に貼り付けると、原因究明から改善案出し、検証・振り返りまでの対話がスムーズになります。エラー時のログも必ず保存してください。
