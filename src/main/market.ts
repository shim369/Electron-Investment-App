import { net } from 'electron'
import type { NewsArticle, Result } from '../shared/api'

// The API keys live only in the main process: the page never sees them.
const ALPHA_VANTAGE_API_KEY = import.meta.env.MAIN_VITE_ALPHA_VANTAGE_API_KEY ?? ''
const NEWS_API_KEY = import.meta.env.MAIN_VITE_NEWS_API_KEY ?? ''

const TIMEOUT_MS = 10_000
const USER_AGENT = 'electron-investment'

// Tickers such as AAPL, BRK.B or 7203.T: letters, digits, dot and dash.
const SYMBOL = /^[A-Z0-9][A-Z0-9.-]{0,9}$/

export function normalizeSymbol(input: unknown): string | null {
  if (typeof input !== 'string') return null
  const symbol = input.trim().toUpperCase()
  return SYMBOL.test(symbol) ? symbol : null
}

async function getJson(url: URL, headers: Record<string, string> = {}): Promise<unknown> {
  const response = await net.fetch(url.href, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json', ...headers },
    redirect: 'error',
    signal: AbortSignal.timeout(TIMEOUT_MS)
  })
  if (response.status === 429) throw new Error('rate-limited')
  if (!response.ok) throw new Error('network')
  return response.json()
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

export async function getQuote(input: unknown): Promise<Result<number>> {
  const symbol = normalizeSymbol(input)
  if (!symbol) return { ok: false, error: 'invalid-symbol' }
  if (!ALPHA_VANTAGE_API_KEY) return { ok: false, error: 'no-api-key' }

  const url = new URL('https://www.alphavantage.co/query')
  url.search = new URLSearchParams({
    function: 'TIME_SERIES_INTRADAY',
    symbol,
    interval: '5min',
    apikey: ALPHA_VANTAGE_API_KEY
  }).toString()

  try {
    const data = await getJson(url)
    if (!isRecord(data)) return { ok: false, error: 'network' }
    // Alpha Vantage answers 200 with a "Note" or "Information" when the quota is used up.
    if ('Note' in data || 'Information' in data) return { ok: false, error: 'rate-limited' }
    const series = data['Time Series (5min)']
    if (!isRecord(series)) return { ok: false, error: 'not-found' }
    const latest = Object.keys(series).sort().at(-1)
    const bar = latest ? series[latest] : undefined
    const price = isRecord(bar) ? Number(bar['4. close']) : NaN
    if (!Number.isFinite(price) || price <= 0) return { ok: false, error: 'not-found' }
    return { ok: true, value: price }
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error && error.message === 'rate-limited' ? 'rate-limited' : 'network'
    }
  }
}

export async function getNews(): Promise<Result<NewsArticle[]>> {
  if (!NEWS_API_KEY) return { ok: false, error: 'no-api-key' }

  const url = new URL('https://newsapi.org/v2/everything')
  url.search = new URLSearchParams({
    q: 'investment OR stock market',
    language: 'en',
    sortBy: 'publishedAt',
    pageSize: '20'
  }).toString()

  try {
    // Sent as a header so the key does not appear in the URL.
    const data = await getJson(url, { 'X-Api-Key': NEWS_API_KEY })
    if (!isRecord(data) || !Array.isArray(data.articles)) return { ok: false, error: 'network' }
    // Pass on only plain strings, and only https links.
    const articles = data.articles.flatMap((a): NewsArticle[] => {
      if (!isRecord(a) || typeof a.title !== 'string' || typeof a.url !== 'string') return []
      let link: URL
      try {
        link = new URL(a.url)
      } catch {
        return []
      }
      if (link.protocol !== 'https:') return []
      const publishedAt = typeof a.publishedAt === 'string' ? a.publishedAt : ''
      return [{ title: a.title.slice(0, 300), url: link.href, publishedAt }]
    })
    return { ok: true, value: articles }
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error && error.message === 'rate-limited' ? 'rate-limited' : 'network'
    }
  }
}
