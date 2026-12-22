import type { Investment } from '../types'
import { sum, value } from './portfolio'

export interface Placed {
  item: Investment
  x: number
  y: number
  w: number
  h: number
}

/** Squarified treemap: tile area follows current value. Give items largest first. */
export function squarify(
  items: Investment[],
  x: number,
  y: number,
  w: number,
  h: number,
  out: Placed[] = []
): Placed[] {
  if (!items.length || w <= 0 || h <= 0) return out
  const scale = (w * h) / sum(items, value)
  const side = Math.min(w, h)
  let row: Investment[] = []
  let worst = Infinity
  for (const item of items) {
    const next = [...row, item]
    const depth = (sum(next, value) * scale) / side
    const ratio = Math.max(
      ...next.map((i) => {
        const length = (value(i) * scale) / depth
        return Math.max(length / depth, depth / length)
      })
    )
    if (ratio > worst) break
    row = next
    worst = ratio
  }
  const depth = (sum(row, value) * scale) / side
  let offset = 0
  for (const item of row) {
    const length = (value(item) * scale) / depth
    out.push(
      w >= h
        ? { item, x, y: y + offset, w: depth, h: length }
        : { item, x: x + offset, y, w: length, h: depth }
    )
    offset += length
  }
  const rest = items.slice(row.length)
  return w >= h
    ? squarify(rest, x + depth, y, w - depth, h, out)
    : squarify(rest, x, y + depth, w, h - depth, out)
}
