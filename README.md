# CDMS Frontend

React、TypeScript、Vite を使用したフロントエンドです。

## 開発環境

```sh
npm ci
npm run dev
```

## コマンド

- `npm run build`: TypeScript の確認と本番用ビルド
- `npm run lint`: ESLint による静的解析
- `npm run preview`: ビルド結果のプレビュー

## UI 基盤プレビュー

`npm run dev` の起動後、`/foundation-preview.html` で共通レイアウト、基本 UI 部品、
ダイアログの表示を確認できます。これは開発用の表示確認ページで、通常のアプリ画面には含まれません。

## 現在の画面

- `/` または `/residents`: 入居者一覧。名前で取得結果を絞り込めます。
- `/residents/{id}`: 入居者詳細と所有衣類の一覧。
- `/garments/{id}`: 衣類詳細、現在の状態、状態変更履歴。

一覧と詳細は実 API から取得します。入居者追加、衣類登録・編集、状態更新、QR 操作は後続の実装対象です。

## API リポジトリ

`src/data` から `residentRepository`、`garmentRepository` と各 API 型を利用できます。
入居者の一覧・詳細・登録、衣類の詳細・登録・編集・状態変更を扱います。
メソッドはバックエンドの応答を返し、画面状態や取得データのキャッシュは管理しません。
写真の取得は応答の `photoUrl` を画像表示に使います。

API がエラーを返した場合は `ApiError` を送出します。`status` は HTTP ステータス
（通信失敗やトークン欠落時は `null`）、`fieldErrors` は項目別の検証メッセージです。
衣類の登録・編集では `apiClient` が `/api/residents` から CSRF トークンを取得して送信します。
`FormData` の Content-Type はブラウザが設定します。

開発時の `/api` リクエストは Vite のプロキシでバックエンドの
`http://localhost:5297` に転送します。バックエンドは `http` 起動プロファイルを使ってください。
