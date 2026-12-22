import { useEffect, useRef, useState, type ReactElement } from 'react'
import type { Investment } from '../types'
import { dateText, money, num, percent, signed } from '../lib/format'
import { cost, profit, sum, value } from '../lib/portfolio'
import { useReducedMotion } from '../hooks/useReducedMotion'

interface Props {
  items: Investment[]
  selected: Investment | null
  showLegend: boolean
}

/** Counts the shown number towards the new one. */
function useCountUp(target: number): number {
  const reduced = useReducedMotion()
  const [shown, setShown] = useState(target)
  const current = useRef(target)
  useEffect(() => {
    const from = current.current
    if (from === target || reduced) {
      current.current = target
      setShown(target)
      return
    }
    const start = performance.now()
    let frame = 0
    const step = (now: number): void => {
      const t = Math.min(1, Math.max(0, (now - start) / 480))
      current.current = t < 1 ? from + (target - from) * (1 - (1 - t) ** 3) : target
      setShown(current.current)
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return (): void => cancelAnimationFrame(frame)
  }, [target, reduced])
  return shown
}

function Detail({ item, items }: { item: Investment; items: Investment[] }): ReactElement {
  const hasTarget = (item.targetPrice ?? 0) > 0
  const target = item.targetPrice ?? 0
  let now = `Now ${money(item.currentPrice)}`
  if (hasTarget) {
    now +=
      item.currentPrice >= target
        ? ', target reached'
        : `, ${money(target - item.currentPrice)} to go`
  }
  const span = target - item.purchasePrice
  const progress =
    span > 0 ? (item.currentPrice - item.purchasePrice) / span : Number(item.currentPrice >= target)
  const at = `${Math.min(1, Math.max(0, progress)) * 100}%`
  const total = sum(items, value)

  return (
    <section className="detail" aria-live="polite">
      <div className="detail__head">
        <h2>{item.name}</h2>
        <p>{signed(profit(item))}</p>
      </div>
      <p className="track__now">{now}</p>
      <div className="track" hidden={!hasTarget}>
        <div className="track__fill" style={{ width: hasTarget ? at : undefined }} />
        <div className="track__mark" style={{ left: hasTarget ? at : undefined }} />
      </div>
      <div className="track__ends">
        <span>Purchase {money(item.purchasePrice)}</span>
        <span>{hasTarget ? `Target ${money(target)}` : 'No target set'}</span>
      </div>
      <dl>
        <div>
          <dt>Quantity</dt>
          <dd>
            {item.amount.toLocaleString('en-US')} {item.amount === 1 ? 'share' : 'shares'}
          </dd>
        </div>
        <div>
          <dt>Purchase date</dt>
          <dd>{dateText(item.purchaseDate)}</dd>
        </div>
        <div>
          <dt>Current value</dt>
          <dd>{money(value(item))}</dd>
        </div>
        <div>
          <dt>Share of portfolio</dt>
          <dd>{total ? `${num((value(item) / total) * 100, 1)}%` : '—'}</dd>
        </div>
      </dl>
    </section>
  )
}

export default function Summary({ items, selected, showLegend }: Props): ReactElement {
  const total = sum(items, profit)
  const invested = sum(items, cost)
  const shown = useCountUp(total)

  return (
    <div id="summaryPanel">
      <p className="muted">Total profit</p>
      <p className="total">{signed(shown)}</p>
      <p className="total-note">
        {invested
          ? `${percent(total / invested)} on ${money(invested)} invested`
          : 'Nothing invested yet'}
      </p>

      {selected && <Detail item={selected} items={items} />}

      <div className="legend" hidden={!showLegend}>
        <ul>
          <li className="r1">below −5%</li>
          <li className="r2">−5 to 0%</li>
          <li className="r3">0 to 8%</li>
          <li className="r4">8 to 15%</li>
          <li className="r5">15 to 25%</li>
          <li className="r6">over 25%</li>
        </ul>
        <p>Tile size shows current value, color shows return</p>
      </div>
    </div>
  )
}
