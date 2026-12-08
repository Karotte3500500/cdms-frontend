# CDMS Frontend

React、TypeScript、Vite を使用したフロントエンドです。

## 開発環境

```sh
npm ci
npm run dev
```

## LAN 上のスマートフォンでカメラを確認する

スマートフォンから開発 PC のLAN IPアドレスへアクセスするときは、カメラを使うためHTTPSが必要です。
以下は `mkcert` で開発用CAと証明書を作る手順です。`mkcert` の導入方法は[公式README](https://github.com/FiloSottile/mkcert#installation)を参照してください。

開発 PC で一度だけローカルCAを作成し、信頼させます。

```sh
mkcert -install
```

開発 PC のLAN IPアドレスを調べ、証明書を作成します。下記の `192.168.1.10` は実際のIPアドレスに置き換えてください。IPアドレスが変わった場合は、新しいIPを含めて証明書を作り直します。

```sh
mkdir -p .cert
mkcert -cert-file .cert/dev.pem -key-file .cert/dev-key.pem localhost 127.0.0.1 192.168.1.10
```

生成した証明書と秘密鍵は `.cert/` に保存され、Gitの追跡対象外です。コミットや共有をしないでください。`mkcert -CAROOT` が示すディレクトリの `rootCA-key.pem` はCAの秘密鍵です。端末へコピーしたり、コミット・共有したりしないでください。

次に、接続するスマートフォンへ `mkcert -CAROOT` 内の `rootCA.pem` だけを安全な方法で転送し、端末にインストールして信頼させます。端末やOSのバージョンにより画面名は異なる場合があります。

- **iOS:** `rootCA.pem` を開いて構成プロファイルをインストールします。その後、「設定」→「一般」→「情報」→「証明書信頼設定」で、このルート証明書の完全な信頼を有効にします。詳しくは[Appleの手順](https://support.apple.com/en-ie/102390)を参照してください。
- **Android:** 設定の「セキュリティ」または「暗号化と認証情報」から、`rootCA.pem` をCA証明書としてインストールします。設定名は端末メーカーにより異なります。

開発 PC とスマートフォンを同じLANに接続し、開発 PC でHTTPS開発サーバーを起動します。

```sh
npm run dev:https
```

ターミナルに表示されるポート番号を使い、スマートフォンで `https://<開発PCのLAN_IP>:<ポート>/scan` を開きます。ファイアウォールで開発サーバーのポートへのLAN接続が許可されていることも確認してください。

HTTPS起動時も `/api` は開発 PC 上の `http://localhost:5297` へプロキシされます。バックエンドは従来どおり `http` 起動プロファイルで起動してください。通常の `npm run dev` は引き続きHTTPで起動します。

ページ上でカメラを開始し、必要な権限を許可してください。ブラウザーのコンソールで `window.isSecureContext` が `true` であることも確認できます。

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
