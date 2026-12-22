import type { Investment } from '../types'

const STORAGE_KEY = 'investments'
const MAX_ITEMS = 500
const SYMBOL = /^[A-Z0-9][A-Z0-9.-]{0,9}$/
const DATE = /^\d{4}-\d{2}-\d{2}$/

const positive = (v: unknown): number | undefined => {
  const n = Number(v)
  return Number.isFinite(n) && n > 0 ? n : undefined
}

/** Reads one saved holding, or nothing if it is not a valid one. Saved data is never trusted. */
function parse(raw: unknown): Investment | null {
  if (typeof raw !== 'object' || raw === null) return null
  const r = raw as Record<string, unknown>
  const name = typeof r.name === 'string' ? r.name.trim().toUpperCase() : ''
  const purchasePrice = positive(r.purchasePrice)
  const currentPrice = positive(r.currentPrice)
  const amount = positive(r.amount)
  // Older versions saved a full ISO date; keep its day.
  const purchaseDate = typeof r.purchaseDate === 'string' ? r.purchaseDate.slice(0, 10) : ''
  if (
    !SYMBOL.test(name) ||
    !purchasePrice ||
    !currentPrice ||
    !amount ||
    !DATE.test(purchaseDate)
  ) {
    return null
  }
  const id = typeof r.id === 'string' && /^[\w-]{1,64}$/.test(r.id) ? r.id : crypto.randomUUID()
  return {
    id,
    name,
    purchasePrice,
    currentPrice,
    amount,
    purchaseDate,
    targetPrice: positive(r.targetPrice)
  }
}

export function loadInvestments(): Investment[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(saved)) return []
    const seen = new Set<string>()
    return saved
      .slice(0, MAX_ITEMS)
      .map(parse)
      .filter((i): i is Investment => {
        if (!i || seen.has(i.id)) return false
        seen.add(i.id)
        return true
      })
  } catch {
    return []
  }
}

export function saveInvestments(items: Investment[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    // Storage full or unavailable: keep the holdings in memory.
  }
}

export const isSymbol = (s: string): boolean => SYMBOL.test(s)
