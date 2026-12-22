import type { Investment } from '../types'
import { round2 } from './format'

export const profit = (i: Investment): number =>
  round2((i.currentPrice - i.purchasePrice) * i.amount)
export const value = (i: Investment): number => i.currentPrice * i.amount
export const cost = (i: Investment): number => i.purchasePrice * i.amount
export const rate = (i: Investment): number => (i.currentPrice - i.purchasePrice) / i.purchasePrice
export const sum = <T>(list: T[], fn: (item: T) => number): number =>
  list.reduce((total, item) => total + fn(item), 0)

export type ReturnClass = 'r1' | 'r2' | 'r3' | 'r4' | 'r5' | 'r6'

export function returnClass(r: number): ReturnClass {
  if (r < -0.05) return 'r1'
  if (r < 0) return 'r2'
  if (r < 0.08) return 'r3'
  if (r < 0.15) return 'r4'
  if (r < 0.25) return 'r5'
  return 'r6'
}

export interface Month {
  key: string // YYYY-MM
  total: number
  names: string[]
}

/** Profit grouped by purchase month. Up to a year, the months between are filled in. */
export function monthlyData(items: Investment[]): Month[] {
  const byMonth = new Map<string, Month>()
  for (const i of items) {
    const key = i.purchaseDate.slice(0, 7)
    const entry = byMonth.get(key) ?? { key, total: 0, names: [] }
    entry.total = round2(entry.total + profit(i))
    entry.names.push(i.name)
    byMonth.set(key, entry)
  }
  const months = [...byMonth.values()].sort((a, b) => a.key.localeCompare(b.key))
  if (!months.length) return months
  const index = (key: string): number => Number(key.slice(0, 4)) * 12 + Number(key.slice(5)) - 1
  const first = index(months[0].key)
  const length = index(months[months.length - 1].key) - first + 1
  if (length > 12) return months
  return Array.from({ length }, (_, n) => {
    const m = first + n
    const key = `${Math.floor(m / 12)}-${String((m % 12) + 1).padStart(2, '0')}`
    return byMonth.get(key) ?? { key, total: 0, names: [] }
  })
}
