/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly RENDERER_VITE_ALPHA_VANTAGE_API_KEY: string
  readonly RENDERER_VITE_NEWS_API_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
