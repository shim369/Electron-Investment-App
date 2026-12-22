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

export default function TopBar(props: Props): ReactElement {
  return (
    <header className="topbar">
      <h1 className="topbar__title">Investment Tracker</h1>
      <p className="topbar__status">{props.status}</p>
      <div className="topbar__actions">
        <button type="button" className="btn" onClick={props.onToggleView}>
          {props.table ? 'Mosaic view' : 'Table view'}
        </button>
        <button
          type="button"
          className="btn"
          onClick={props.onUpdatePrices}
          disabled={props.updating}
        >
          Update prices
        </button>
        <button
          type="button"
          className="btn"
          onClick={props.onExportPdf}
          disabled={props.exporting}
        >
          Export PDF
        </button>
        <button
          type="button"
          className="btn btn--primary"
          ref={props.addButtonRef}
          onClick={props.onAdd}
        >
          Add investment
        </button>
      </div>
    </header>
  )
}
