# シンプル家計簿 詳細設計書

## 1. 目的・範囲
- 個人利用のミニマム家計簿。ログインなし・ブラウザ内保存（localStorage）。
- 対応画面: ダッシュボード、登録フォーム（同ページ内モジュール）、一覧、詳細ビュー。

## 2. データモデル（TypeScript想定）
```ts
type EntryType = "income" | "expense";
interface Entry {
  id: string;
  date: string;      // YYYY-MM-DD
  type: EntryType;   // 収入 or 支出
  amount: number;    // 円
  memo?: string;
  createdAt: string;
  updatedAt: string;
}
```
- ストレージキー: `hh-book:v1`。値は `Entry[]`。
- ID: `crypto.randomUUID()`（フォールバックに Date.now 文字列）。

## 3. 画面設計

### 3-1. ダッシュボード（/）
- **ヘッダー**: アプリ名、残高カード（今月または全期間合計）。
- **サマリーカード**: 収入合計・支出合計・差額。色分け（緑/赤/青）。
- **登録フォームエリア**: 収入/支出切替、日付、金額、メモ、追加ボタン。
- **最近の記録リスト**: 新しい順。種別バッジ、金額、日付、メモ、削除ボタン。

### 3-2. 登録フォーム（コンポーネント）
- 入力項目: `type (select)`, `date (date)`, `amount (number, min 1)`, `memo (text optional)`.
- バリデーション: 金額 > 0、日付必須。
- 送信: 追加後フォームを初期化。失敗時はフォーム下にエラーメッセージ。

### 3-3. 一覧画面（/history 予定）
- 全件または一定件数表示。フィルタは後日拡張前提でプレースホルダに。
- 列: 日付 / 種別バッジ / 金額 / メモ（省略表示可）/ 詳細リンク。
- ソート: 日付降順固定（初期実装）。

### 3-4. 詳細ビュー（/history/[id] 予定）
- 項目: 種別、金額、日付、メモ、作成日/更新日。
- 操作: 削除、（将来）編集。
- ナビ: 一覧へ戻るリンク。

## 4. ユースケースとフロー
1) ユーザーがフォーム入力→「追加」→ バリデーション→ `Entry` 作成→ state 追加→ localStorage 保存→ サマリー/リスト再計算。
2) リストの「削除」→ 対象 ID をフィルタ→ state & storage 更新。
3) 一覧で行をクリック→ 詳細ページ表示（同一データを state か localStorage から取得）。

## 5. 計算ロジック
- 合計: `reduce` で `income`, `expense`, `balance = income - expense`。
- 表示フォーマット: `toLocaleString("ja-JP", { style: "currency", currency: "JPY" })`。
- 並び順: `entries` を `date` 降順、同日なら `createdAt` 降順。

## 6. 状態管理・永続化
- React state（useState）で `entries` を保持。
- `useEffect`(mount) で localStorage 読み込み、パース失敗時は空配列。
- `useEffect`(entries 変更) で localStorage に即書き込み。
- 将来のバックアップ/インポート用に JSON エクスポート関数を分離予定。

## 7. 非機能/スタイル
- テーマ: ライトモードのみ。背景 #f8fafc、カード白、アクセント #2563eb を基本。
- レイアウト: 最大幅 768px 付近、余白 16px 基準、角丸 md、影は薄め。
- パフォーマンス: 主要操作応答 <200ms を目標（ローカルのみなので充分）。

## 8. 実装優先度（最小スコープ）
1. データ型とストレージユーティリティ作成。
2. ダッシュボード（サマリー + 最近の記録 + 登録フォーム）。
3. 削除機能。
4. 一覧ページ雛形（同じデータを再利用）。
5. 詳細ページ雛形。

以上を満たせば、ミニマムな家計簿の利用開始が可能。***
