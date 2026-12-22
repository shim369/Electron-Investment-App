# Electron Investment Tracker

**English** | [日本語](README.ja.md)

A desktop app for tracking a stock portfolio, built with Electron, React and TypeScript.
It fetches current prices from Alpha Vantage, shows profit and loss, and lists the latest investment news from NewsAPI.

| | Stack |
|---|---|
| Desktop | Electron 33 / electron-vite / electron-builder |
| UI | React 18 / React Router 6 / TypeScript / Bootstrap 5 |
| Charts and PDF | Chart.js (react-chartjs-2) / jsPDF + jspdf-autotable |
| APIs | Alpha Vantage (stock prices) / NewsAPI (news) |

## Features

- **Portfolio table**: stock name, purchase price, current price, target price, quantity, purchase date and profit/loss
- **Price updates**: current prices are fetched from Alpha Vantage every minute, or on demand
- **Target price alert**: an alert is shown when a stock reaches its target price
- **Monthly profit chart**: a line chart of profit grouped by purchase month
- **PDF export**: save the portfolio table as a PDF
- **Investment news**: the latest articles about investment and the stock market
- Holdings are saved in `localStorage`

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
