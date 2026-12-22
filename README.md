# Electron Investment Tracker

**English** | [日本語](README.ja.md)

A desktop app for tracking a stock portfolio, built with Electron, React and TypeScript.
It fetches current prices from Alpha Vantage, shows profit and loss, and lists the latest investment news from NewsAPI.

![Mosaic view: tile size shows current value, color shows return](docs/screenshots/mosaic.png)

| | |
|---|---|
| ![Table view](docs/screenshots/table.png) | ![Adding an investment: the new stock appears as a preview tile](docs/screenshots/add.png) |

| | Stack |
|---|---|
| Desktop | Electron 45 / electron-vite 6 / electron-builder 26 |
| UI | React 19 / TypeScript 6 / plain CSS, Archivo font (bundled) |
| APIs | Alpha Vantage (stock prices) / NewsAPI (news) |

## Features

- **Mosaic view**: each holding is a tile; its size shows current value and its color shows return
- **Table view**: stock, purchase price, current price, target price, quantity, purchase date and profit/loss
- **Holding detail**: total profit, and for the selected stock its progress towards the target price, value and share of the portfolio
- **Add investment**: the new stock appears as a preview tile while you fill in the form
- **Price updates**: current prices are fetched from Alpha Vantage every hour, or on demand (the free key allows 25 requests a day)
- **Target price alert**: a notice appears when a stock reaches its target price
- **Profit by purchase month**: a bar chart of profit grouped by purchase month
- **PDF export**: save the total, table and chart as an A4 PDF
- **Investment news**: the latest articles about investment and the stock market
- Holdings are saved in `localStorage`

## Security

- The page runs sandboxed with context isolation and no Node.js. The preload script exposes only `getQuote`, `getNews` and `exportPdf`.
- API keys stay in the main process, which makes the requests. IPC is answered only for the app's own page.
- Stock symbols are checked before a request, and news links are passed on only when they are `https`.
- The window never navigates away from the app. Links open in the default browser, and only `https` links.
- Permission requests (camera, microphone, location and others) and webviews are refused.
- The Content-Security-Policy allows only the app's own scripts, styles, fonts and images, with no inline code in the build.
- Saved holdings are validated when they are loaded.

## Getting started

### API keys

Copy `.env.example` to `.env` and set your own keys. `.env` is ignored by git.

```bash
MAIN_VITE_ALPHA_VANTAGE_API_KEY=your-alpha-vantage-api-key
MAIN_VITE_NEWS_API_KEY=your-newsapi-key
```

The keys are used only in the main process. The page asks the main process for prices and news through IPC and never sees the keys.
They are still built into the app's main process code, so do not ship a build with keys you need to keep private.

If your `.env` still uses the old `RENDERER_VITE_` names, rename them to `MAIN_VITE_`.

### Run

```bash
npm install
npm run dev
```

### Build

```bash
npm run build:win     # Windows
npm run build:mac     # macOS
npm run build:linux   # Linux
```

## Font

The Archivo font in `src/renderer/src/assets/fonts` is licensed under the SIL Open Font License 1.1 (see `OFL.txt` there).
