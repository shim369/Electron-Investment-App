import { useLayoutEffect, useMemo, useRef, useState, type ReactElement } from 'react'
import type { Investment } from '../types'
import { num, signed } from '../lib/format'
import { monthlyData } from '../lib/portfolio'
import { useSize } from '../hooks/useSize'

const PAD = { top: 26, bottom: 40, left: 54 }

const tick = (v: number): string =>
  (v < 0 ? '−' : '') +
  '$' +
  (Math.abs(v) >= 1000 ? `${+(Math.abs(v) / 1000).toFixed(1)}k` : +Math.abs(v).toFixed(2))

interface TipProps {
  x: number
  y: number
  width: number
  total: number
  names: string[]
}

/** The tooltip, centred on x and kept inside the chart once its width is known. */
function Tip({ x, y, width, total, names }: TipProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null)
  const text = names.join(', ')
  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    const half = node.offsetWidth / 2
    node.style.left = `${Math.min(width - half, Math.max(half, x))}px`
    node.style.top = `${y}px`
  }, [x, y, width, total, text])
  return (
    <div className="tip" ref={ref}>
      <strong>{signed(total)}</strong>
      {text}
    </div>
  )
}

export default function MonthlyChart({ items }: { items: Investment[] }): ReactElement {
  const box = useRef<HTMLDivElement>(null)
  const { width: w, height: h } = useSize(box)
  const data = useMemo(() => monthlyData(items), [items])
  const [hover, setHover] = useState<number | null>(null)

  if (!data.length) {
    return (
      <div className="chart" ref={box}>
        <p className="muted">Your profit by month appears here once you add an investment.</p>
      </div>
    )
  }
  if (w < 160) return <div className="chart" ref={box} /> // not laid out yet

  const high = Math.max(0, ...data.map((d) => d.total))
  const low = Math.min(0, ...data.map((d) => d.total))
  const raw = (high - low || 1) / 3.5
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = ([1, 2, 5, 10].find((s) => s * mag >= raw) ?? 10) * mag
  const y = (v: number): number =>
    PAD.top + ((high - v) / (high - low || 1)) * (h - PAD.top - PAD.bottom)
  const slot = (w - PAD.left) / data.length
  const bar = Math.min(44, slot * 0.6)
  const every = Math.ceil(34 / slot)

  const grid: ReactElement[] = []
  for (let n = Math.ceil(low / step); n * step <= high; n++) {
    const v = n * step
    grid.push(
      <g key={n}>
        <line x1={PAD.left} x2={w} y1={y(v)} y2={y(v)} stroke={n ? '#e4e7ef' : '#12141c'} />
        <text x={PAD.left - 10} y={y(v) + 4} textAnchor="end" fill="#565b6b">
          {tick(v)}
        </text>
      </g>
    )
  }

  const hovered = hover === null ? null : (data[hover] ?? null)

  return (
    <div className="chart" ref={box}>
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Bar chart of profit by purchase month">
        {grid}
        {data.map((d, n) => {
          const cx = PAD.left + slot * (n + 0.5)
          const top = y(Math.max(0, d.total))
          const bottom = y(Math.min(0, d.total))
          const date = new Date(`${d.key}-01T00:00`)
          const showLabel = n % every === 0
          const showYear =
            showLabel && (n === 0 || d.key.slice(0, 4) !== data[n - every].key.slice(0, 4))
          return (
            <g key={d.key}>
              {d.names.length > 0 && (
                <>
                  <rect
                    x={cx - bar / 2}
                    y={top}
                    width={bar}
                    height={Math.max(1, bottom - top)}
                    fill={d.total < 0 ? '#ff7a45' : '#1c35c9'}
                  />
                  {slot > 46 && (
                    <text
                      x={cx}
                      y={top - 8}
                      textAnchor="middle"
                      fontWeight={600}
                      fill="#12141c"
                      stroke="#fff"
                      strokeWidth={5}
                      paintOrder="stroke"
                    >
                      {d.total < 0 ? '−' : ''}${num(d.total, 0)}
                    </text>
                  )}
                </>
              )}
              {showLabel && (
                <text x={cx} y={h - 20} textAnchor="middle" fill="#565b6b">
                  {date.toLocaleDateString('en-US', { month: 'short' })}
                </text>
              )}
              {showYear && (
                <text x={cx} y={h - 4} textAnchor="middle" fill="#565b6b">
                  {d.key.slice(0, 4)}
                </text>
              )}
            </g>
          )
        })}
        {data.map((d, n) =>
          d.names.length ? (
            <rect
              key={d.key}
              className="hit"
              x={PAD.left + slot * n}
              y={0}
              width={slot}
              height={h - PAD.bottom + 4}
              onPointerEnter={() => setHover(n)}
              onPointerLeave={() => setHover((c) => (c === n ? null : c))}
            />
          ) : null
        )}
      </svg>
      {hover !== null && hovered && (
        <Tip
          x={PAD.left + slot * (hover + 0.5)}
          y={y(Math.min(0, hovered.total)) + 8}
          width={w}
          total={hovered.total}
          names={hovered.names}
        />
      )}
    </div>
  )
}
