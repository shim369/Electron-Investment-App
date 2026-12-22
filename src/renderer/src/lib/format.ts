export const round2 = (n: number): number => Math.round(n * 100) / 100

export const num = (n: number, digits = 2): string =>
  Math.abs(n).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  })

export const money = (n: number): string => `$${num(n)}`
export const signed = (n: number): string => `${n < 0 ? '−' : '+'}$${num(n)}`
export const percent = (n: number): string => `${n < 0 ? '−' : '+'}${num(n * 100, 1)}%`

export const dateText = (d: string): string =>
  new Date(`${d}T00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })

export const clockText = (d: Date): string =>
  d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

/** Today's date as YYYY-MM-DD in local time. */
export function today(): string {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}
