import { useCallback, useEffect, useRef, useState, type ReactElement } from 'react'
import type { Investment } from './types'
import { clockText, money } from './lib/format'
import { value } from './lib/portfolio'
import { loadInvestments, saveInvestments } from './lib/storage'
import { priceError } from './lib/messages'
import TopBar from './components/TopBar'
import Mosaic from './components/Mosaic'
import HoldingsTable from './components/HoldingsTable'
import Summary from './components/Summary'
import AddForm from './components/AddForm'
import MonthlyChart from './components/MonthlyChart'
import NewsList from './components/NewsList'
import Toasts, { type Toast } from './components/Toasts'

// Once an hour: the free Alpha Vantage key allows only 25 requests a day.
const UPDATE_EVERY_MS = 60 * 60_000

const largest = (items: Investment[]): string | null =>
  [...items].sort((a, b) => value(b) - value(a))[0]?.id ?? null

export default function App(): ReactElement {
  const [items, setItems] = useState<Investment[]>(loadInvestments)
  const [selectedId, setSelectedId] = useState<string | null>(() => largest(items))
  const [table, setTable] = useState(false)
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState<Investment | null>(null)
  const [status, setStatus] = useState('Prices from Alpha Vantage')
  const [updating, setUpdating] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [toasts, setToasts] = useState<Toast[]>([])
  const addButton = useRef<HTMLButtonElement>(null)

  useEffect(() => saveInvestments(items), [items])

  const toast = useCallback((text: string, target = false) => {
    const id = Date.now() + Math.random()
    setToasts((list) => [...list, { id, text, target }])
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), target ? 8000 : 3000)
  }, [])

  // ---------- Prices ----------
  // The latest holdings, for the timer's updates.
  const itemsRef = useRef(items)
  useEffect(() => {
    itemsRef.current = items
  }, [items])
  const busy = useRef(false)
  const lastUpdateFailed = useRef(false)

  const updatePrices = useCallback(
    async (manual: boolean) => {
      const snapshot = itemsRef.current
      if (busy.current || !snapshot.length) return
      busy.current = true
      setUpdating(true)
      const results = await Promise.all(
        snapshot.map((i) => window.api.getQuote(i.name).catch(() => null))
      )
      const prices = new Map<string, number>()
      let firstError: Parameters<typeof priceError>[0] | null = null
      snapshot.forEach((i, n) => {
        const result = results[n]
        if (result?.ok) {
          prices.set(i.id, result.value)
          const target = i.targetPrice ?? 0
          if (target > 0 && i.currentPrice < target && result.value >= target) {
            toast(`${i.name} reached its ${money(target)} target`, true)
          }
        } else {
          firstError ??= result ? result.error : 'network'
        }
      })
      setItems((list) =>
        list.map((i) => (prices.has(i.id) ? { ...i, currentPrice: prices.get(i.id)! } : i))
      )

      const failed = snapshot.length - prices.size
      // Automatic updates report a failure once, not every minute.
      if (failed && (manual || !lastUpdateFailed.current)) {
        if (firstError === 'no-api-key' || firstError === 'rate-limited')
          toast(priceError(firstError, ''))
        else
          toast(
            `${failed} of ${snapshot.length} prices could not be updated. Try again in a minute.`
          )
      } else if (!failed && manual) {
        toast('Prices updated')
      }
      lastUpdateFailed.current = failed > 0
      if (prices.size) setStatus(`Prices updated ${clockText(new Date())}`)
      busy.current = false
      setUpdating(false)
    },
    [toast]
  )

  useEffect(() => {
    const timer = setInterval(() => void updatePrices(false), UPDATE_EVERY_MS)
    return (): void => clearInterval(timer)
  }, [updatePrices])

  // ---------- Selection and the add form ----------
  const closeForm = useCallback(() => {
    setAdding(false)
    setDraft(null)
  }, [])

  const select = (id: string): void => {
    if (adding) closeForm()
    setSelectedId(id)
  }

  const cancelAdd = (): void => {
    closeForm()
    addButton.current?.focus()
  }

  const add = (item: Investment): void => {
    setItems((list) => [...list, item])
    setSelectedId(item.id)
    closeForm()
    toast(`${item.name} added`)
    addButton.current?.focus()
  }

  const exportPdf = async (): Promise<void> => {
    setExporting(true)
    try {
      const result = await window.api.exportPdf()
      if (result === 'saved') toast('PDF saved')
      else if (result === 'failed') toast('The PDF could not be saved. Try another folder.')
    } catch {
      toast('The PDF could not be saved. Try another folder.')
    } finally {
      setExporting(false)
    }
  }

  const selected = items.find((i) => i.id === selectedId) ?? null
  const none = !items.length && !draft

  return (
    <>
      <TopBar
        status={status}
        table={table}
        updating={updating}
        exporting={exporting}
        addButtonRef={addButton}
        onToggleView={() => setTable((t) => !t)}
        onUpdatePrices={() => void updatePrices(true)}
        onExportPdf={() => void exportPdf()}
        onAdd={() => setAdding(true)}
      />

      <main>
        <div className="stage">
          <section className="holdings" aria-label="Holdings">
            <Mosaic
              items={items}
              draft={draft}
              selectedId={selectedId}
              hidden={none || table}
              onSelect={select}
            />
            <HoldingsTable
              items={items}
              selectedId={selectedId}
              hidden={none || !table}
              onSelect={select}
            />
            <div className="empty" hidden={!none}>
              <p>Add your first investment to see it here.</p>
              <button type="button" className="btn btn--primary" onClick={() => setAdding(true)}>
                Add investment
              </button>
            </div>
          </section>

          <aside className="side">
            {adding ? (
              <AddForm onDraft={setDraft} onAdd={add} onCancel={cancelAdd} />
            ) : (
              <Summary items={items} selected={selected} showLegend={!none && !table} />
            )}
          </aside>
        </div>

        <div className="lower">
          <section className="monthly">
            <h2>Profit by purchase month</h2>
            <MonthlyChart items={items} />
          </section>
          <NewsList />
        </div>
      </main>

      <Toasts toasts={toasts} />
    </>
  )
}
