# Electron Investment Tracker

[English](README.md) | **日本語**

Electron・React・TypeScript で作った、株のポートフォリオを管理するデスクトップアプリです。
Alpha Vantage から現在の株価を取得して損益を表示し、NewsAPI から投資関連の最新ニュースを表示します。

![モザイク表示: タイルの大きさが評価額、色が損益率](docs/screenshots/mosaic.png)

| | |
|---|---|
| ![表表示](docs/screenshots/table.png) | ![銘柄の追加: 入力中の銘柄がプレビューのタイルとして出る](docs/screenshots/add.png) |

| | 技術 |
|---|---|
| デスクトップ | Electron 45 / electron-vite 6 / electron-builder 26 |
| 画面 | React 19 / TypeScript 6 / CSS、Archivo フォント(同梱) |
| API | Alpha Vantage(株価)/ NewsAPI(ニュース) |

## 機能

- **モザイク表示**: 保有銘柄をタイルで並べ、大きさで評価額、色で損益率を表す
- **表表示**: 銘柄・購入価格・現在価格・目標価格・数量・購入日・損益
- **銘柄の詳細**: 合計損益と、選んだ銘柄の目標価格までの進み具合・評価額・ポートフォリオに占める割合
- **銘柄の追加**: 入力中の銘柄がモザイクにプレビューとして出る
- **株価の更新**: 1時間ごと、またはボタンで Alpha Vantage から現在価格を取得(無料キーは1日25回まで)
- **目標価格の通知**: 目標価格に達した銘柄を画面の通知で知らせる
- **購入月ごとの損益**: 購入月ごとの損益を棒グラフで表示
- **PDF 出力**: 合計・表・グラフを A4 の PDF で保存
- **投資ニュース**: 投資・株式市場の最新記事を一覧表示
- 保有銘柄は `localStorage` に保存

## セキュリティ

- 画面はサンドボックスと contextIsolation の中で動き、Node.js は使えません。preload が画面に渡すのは `getQuote`・`getNews`・`exportPdf` だけです。
- API キーはメインプロセスだけが持ち、通信もメインプロセスが行います。IPC はアプリ自身のページからのときだけ応えます。
- 銘柄名は通信の前に検証し、ニュースのリンクは `https` のものだけを渡します。
- ウィンドウはアプリ以外のページへ移りません。リンクは既定のブラウザで開き、`https` のものだけを開きます。
- カメラ・マイク・位置情報などの権限要求と webview は拒否します。
- Content-Security-Policy で、スクリプト・スタイル・フォント・画像はアプリ自身のものだけを許し、ビルドではインラインのコードも許しません。
- 保存した銘柄データは読み込むときに検証します。

## 起動方法

### API キー

`.env.example` を `.env` にコピーし、自分のキーを書きます。`.env` は git の管理対象外です。

```bash
MAIN_VITE_ALPHA_VANTAGE_API_KEY=your-alpha-vantage-api-key
MAIN_VITE_NEWS_API_KEY=your-newsapi-key
```

キーはメインプロセスだけで使います。画面は IPC でメインプロセスに株価とニュースを頼むので、画面からキーは見えません。
ただしキーはビルド時にメインプロセスのコードへ埋め込まれます。公開したくないキーを入れたままビルドを配布しないでください。

以前の `RENDERER_VITE_` という名前で `.env` を書いている場合は、`MAIN_VITE_` に変えてください。

### 実行

```bash
npm install
npm run dev
```

### ビルド

```bash
npm run build:win     # Windows
npm run build:mac     # macOS
npm run build:linux   # Linux
```

## フォント

`src/renderer/src/assets/fonts` の Archivo フォントは SIL Open Font License 1.1 で配布されています(同じフォルダの `OFL.txt` を参照)。
