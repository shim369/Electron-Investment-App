import type { RefObject, ReactElement } from 'react'

interface Props {
  status: string
  table: boolean
  updating: boolean
  exporting: boolean
  addButtonRef: RefObject<HTMLButtonElement | null>
  onToggleView: () => void
  onUpdatePrices: () => void
  onExportPdf: () => void
  onAdd: () => void
}

export default function TopBar({
  status,
  table,
  updating,
  exporting,
  addButtonRef,
  onToggleView,
  onUpdatePrices,
  onExportPdf,
  onAdd
}: Props): ReactElement {
  return (
    <header className="topbar">
      <h1 className="topbar__title">Investment Tracker</h1>
      <p className="topbar__status">{status}</p>
      <div className="topbar__actions">
        <button type="button" className="btn" onClick={onToggleView}>
          {table ? 'Mosaic view' : 'Table view'}
        </button>
        <button type="button" className="btn" onClick={onUpdatePrices} disabled={updating}>
          Update prices
        </button>
        <button type="button" className="btn" onClick={onExportPdf} disabled={exporting}>
          Export PDF
        </button>
        <button type="button" className="btn btn--primary" ref={addButtonRef} onClick={onAdd}>
          Add investment
        </button>
      </div>
    </header>
  )
}
