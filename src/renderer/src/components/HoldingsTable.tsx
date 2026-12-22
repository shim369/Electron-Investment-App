import type { ReactElement } from 'react'
import type { Investment } from '../types'
import { dateText, money, signed } from '../lib/format'
import { profit, sum } from '../lib/portfolio'

interface Props {
  items: Investment[]
  selectedId: string | null
  hidden: boolean
  onSelect: (id: string) => void
}

export default function HoldingsTable({
  items,
  selectedId,
  hidden,
  onSelect
}: Props): ReactElement {
  return (
    <div className="table-wrap" hidden={hidden}>
      <table>
        <thead>
          <tr>
            <th scope="col">Stock</th>
            <th scope="col">Purchase price</th>
            <th scope="col">Current price</th>
            <th scope="col">Target price</th>
            <th scope="col">Quantity</th>
            <th scope="col">Purchase date</th>
            <th scope="col">Profit/loss</th>
          </tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.id} aria-selected={i.id === selectedId}>
              <th scope="row">
                <button type="button" onClick={() => onSelect(i.id)}>
                  {i.name}
                </button>
              </th>
              <td>{money(i.purchasePrice)}</td>
              <td>{money(i.currentPrice)}</td>
              <td>{i.targetPrice ? money(i.targetPrice) : 'None'}</td>
              <td>{i.amount.toLocaleString('en-US')}</td>
              <td>{dateText(i.purchaseDate)}</td>
              <td>
                <span className={`pl${profit(i) < 0 ? ' is-loss' : ''}`}>{signed(profit(i))}</span>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={6}>
              Total profit/loss
            </th>
            <td>{signed(sum(items, profit))}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
