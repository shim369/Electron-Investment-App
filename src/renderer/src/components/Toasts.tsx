import type { ReactElement } from 'react'
export interface Toast {
  id: number
  text: string
  target: boolean
}

export default function Toasts({ toasts }: { toasts: Toast[] }): ReactElement {
  return (
    <div className="toasts" role="status">
      {toasts.map((t) => (
        <div key={t.id} className={`toast${t.target ? ' toast--target' : ''}`}>
          {t.text}
        </div>
      ))}
    </div>
  )
}
