# electron-investment

An Electron application with React and TypeScript

## Recommended IDE Setup

- [VSCode](https://code.visualstudio.com/) + [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint) + [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)

## Project Setup

### Install

```bash
$ npm install
```

### API keys

The app uses [Alpha Vantage](https://www.alphavantage.co/) for stock prices and [NewsAPI](https://newsapi.org/) for investment news.
Copy `.env.example` to `.env` and set your own keys. `.env` is ignored by git.

```bash
RENDERER_VITE_ALPHA_VANTAGE_API_KEY=your-alpha-vantage-api-key
RENDERER_VITE_NEWS_API_KEY=your-newsapi-key
```

The keys are bundled into the renderer at build time, so do not ship a build with keys you need to keep private.

### Development

```bash
$ npm run dev
```

### Build

```bash
# For windows
$ npm run build:win

# For macOS
$ npm run build:mac

# For Linux
$ npm run build:linux
```
