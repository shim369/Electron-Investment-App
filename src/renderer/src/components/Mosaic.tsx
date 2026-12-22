import { useMemo, useRef, type ReactElement } from 'react'
import type { Investment } from '../types'
import { money, percent } from '../lib/format'
import { rate, returnClass, value } from '../lib/portfolio'
import { squarify } from '../lib/squarify'
import { useSize } from '../hooks/useSize'

interface Props {
  items: Investment[]
  draft: Investment | null
  selectedId: string | null
  hidden: boolean
  onSelect: (id: string) => void
}

export default function Mosaic({
  items,
  draft,
  selectedId,
  hidden,
  onSelect
}: Props): ReactElement {
  const box = useRef<HTMLDivElement>(null)
  const { width, height } = useSize(box)

  // Tiles keep their DOM order (and so their element), so they glide to a new place.
  const list = useMemo(() => (draft ? [...items, draft] : items), [items, draft])
  const placed = useMemo(() => {
    if (!width || !height) return new Map()
    const sorted = [...list].sort((a, b) => value(b) - value(a))
    return new Map(squarify(sorted, 0, 0, width, height).map((p) => [p.item.id, p]))
  }, [list, width, height])

  return (
    <div className="mosaic" ref={box} hidden={hidden}>
      {list.map((item) => {
        const spot = placed.get(item.id)
        if (!spot) return null
        const isDraft = item === draft
        const tw = Math.max(spot.w - 2, 1)
        const th = Math.max(spot.h - 2, 1)
        const small = tw < 130 || th < 110
        const classes = ['tile', returnClass(rate(item))]
        if (Math.min(tw, th) > 230) classes.push('tile--big')
        if (small) classes.push('tile--small')
        if (th < 96) classes.push('tile--short')
        if (th < 58 || tw < 64) classes.push('tile--tiny')
        if (isDraft) classes.push('tile--draft')
        const room = tw - (small ? 20 : 36)
        const nameSize = Math.max(9, Math.min(68, room / (item.name.length * 0.96), th / 3.2))
        const label = `${item.name} ${money(value(item))} ${percent(rate(item))}`
        return (
          <button
            key={item.id}
            type="button"
            className={classes.join(' ')}
            style={{ left: spot.x + 1, top: spot.y + 1, width: tw, height: th }}
            title={label}
            aria-label={`${isDraft ? 'Preview: ' : ''}${item.name}, ${money(value(item))}, return ${percent(rate(item))}`}
            aria-pressed={item.id === selectedId}
            disabled={isDraft}
            onClick={() => onSelect(item.id)}
          >
            <span className="tile__name" style={{ fontSize: nameSize }}>
              {item.name}
            </span>
            <span className="tile__value">{money(value(item))}</span>
            <span className="tile__return">{percent(rate(item))}</span>
          </button>
        )
      })}
    </div>
  )
}
