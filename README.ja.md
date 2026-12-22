# Electron Investment Tracker

[English](README.md) | **日本語**

Electron・React・TypeScript で作った、株のポートフォリオを管理するデスクトップアプリです。
Alpha Vantage から現在の株価を取得して損益を表示し、NewsAPI から投資関連の最新ニュースを表示します。

| | 技術 |
|---|---|
| デスクトップ | Electron 33 / electron-vite / electron-builder |
| 画面 | React 18 / React Router 6 / TypeScript / Bootstrap 5 |
| グラフ・PDF | Chart.js(react-chartjs-2)/ jsPDF + jspdf-autotable |
| API | Alpha Vantage(株価)/ NewsAPI(ニュース) |

## 機能

- **ポートフォリオの表**: 銘柄・購入価格・現在価格・目標価格・数量・購入日・損益
- **株価の更新**: 1分ごと、またはボタンで Alpha Vantage から現在価格を取得
- **目標価格の通知**: 目標価格に達した銘柄をアラートで知らせる
- **月別の損益グラフ**: 購入月ごとの損益を折れ線グラフで表示
- **PDF 出力**: ポートフォリオの表を PDF で保存
- **投資ニュース**: 投資・株式市場の最新記事を一覧表示
- 保有銘柄は `localStorage` に保存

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
