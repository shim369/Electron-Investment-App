// Types shared by the main process, the preload script and the page.

export type ApiError = 'invalid-symbol' | 'no-api-key' | 'rate-limited' | 'not-found' | 'network'
export type Result<T> = { ok: true; value: T } | { ok: false; error: ApiError }

export interface NewsArticle {
  title: string
  url: string
  publishedAt: string
}

export type ExportResult = 'saved' | 'canceled' | 'failed'

// What the preload script exposes to the page as window.api.
export interface AppApi {
  getQuote(symbol: string): Promise<Result<number>>
  getNews(): Promise<Result<NewsArticle[]>>
  exportPdf(): Promise<ExportResult>
}
