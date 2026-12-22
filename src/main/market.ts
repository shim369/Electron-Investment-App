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

// The free Alpha Vantage key allows 1 request a second and 25 a day, so quotes
// go out one at a time, and a symbol asked for again within a minute is answered
// from the last result.
const QUOTE_GAP_MS = 1_100
const QUOTE_FRESH_MS = 60_000
const quotes = new Map<string, { price: number; at: number }>()
let queue: Promise<unknown> = Promise.resolve()
let lastRequestAt = 0

function inTurn<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const wait = lastRequestAt + QUOTE_GAP_MS - Date.now()
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait))
    lastRequestAt = Date.now()
    return task()
  })
  queue = run.catch(() => undefined)
  return run
}

export async function getQuote(input: unknown): Promise<Result<number>> {
  const symbol = normalizeSymbol(input)
  if (!symbol) return { ok: false, error: 'invalid-symbol' }
  if (!ALPHA_VANTAGE_API_KEY) return { ok: false, error: 'no-api-key' }

  return inTurn(async (): Promise<Result<number>> => {
    const cached = quotes.get(symbol)
    if (cached && Date.now() - cached.at < QUOTE_FRESH_MS) return { ok: true, value: cached.price }

    // GLOBAL_QUOTE is open to free keys; the intraday series is premium only.
    const url = new URL('https://www.alphavantage.co/query')
    url.search = new URLSearchParams({
      function: 'GLOBAL_QUOTE',
      symbol,
      apikey: ALPHA_VANTAGE_API_KEY
    }).toString()

    try {
      const data = await getJson(url)
      if (!isRecord(data)) return { ok: false, error: 'network' }
      // Alpha Vantage answers 200 with a "Note" or "Information" when the quota is used up.
      if ('Note' in data || 'Information' in data) return { ok: false, error: 'rate-limited' }
      const quote = data['Global Quote']
      const price = isRecord(quote) ? Number(quote['05. price']) : NaN
      if (!Number.isFinite(price) || price <= 0) return { ok: false, error: 'not-found' }
      quotes.set(symbol, { price, at: Date.now() })
      return { ok: true, value: price }
    } catch (error) {
      return {
        ok: false,
        error:
          error instanceof Error && error.message === 'rate-limited' ? 'rate-limited' : 'network'
      }
    }
  })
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
