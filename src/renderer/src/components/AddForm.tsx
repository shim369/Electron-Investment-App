import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactElement
} from 'react'
import type { Investment } from '../types'
import { today } from '../lib/format'
import { isSymbol } from '../lib/storage'
import { priceError } from '../lib/messages'

type Field = 'name' | 'currentPrice' | 'purchasePrice' | 'targetPrice' | 'amount' | 'purchaseDate'
type Values = Record<Field, string>
type Errors = Partial<Record<Field, string>>

const ORDER: Field[] = [
  'name',
  'currentPrice',
  'purchasePrice',
  'targetPrice',
  'amount',
  'purchaseDate'
]

const focus = (field: Field): void => document.getElementById(field)?.focus()

function toInvestment(id: string, values: Values): Investment {
  return {
    id,
    name: values.name.trim().toUpperCase(),
    purchasePrice: Number(values.purchasePrice),
    currentPrice: Number(values.currentPrice),
    targetPrice: Number(values.targetPrice) || undefined,
    amount: Number(values.amount),
    purchaseDate: values.purchaseDate
  }
}

interface Props {
  onDraft: (draft: Investment | null) => void
  onAdd: (item: Investment) => void
  onCancel: () => void
}

export default function AddForm({ onDraft, onAdd, onCancel }: Props): ReactElement {
  // The preview tile and the added holding share this id, so the tile stays in place.
  const [id] = useState(() => crypto.randomUUID())
  const [values, setValues] = useState<Values>(() => ({
    name: '',
    currentPrice: '',
    purchasePrice: '',
    targetPrice: '',
    amount: '',
    purchaseDate: today()
  }))
  const [errors, setErrors] = useState<Errors>({})
  const [fetching, setFetching] = useState(false)
  const priceRequest = useRef(0)

  const item = useMemo(() => toInvestment(id, values), [id, values])

  // Show the holding as a preview tile once it has everything a tile needs.
  useEffect(() => {
    const ready = item.name && item.purchasePrice > 0 && item.currentPrice > 0 && item.amount > 0
    onDraft(ready ? item : null)
  }, [item, onDraft])

  useEffect(() => focus('name'), [])

  const setError = (field: Field, message?: string): void =>
    setErrors((e) => ({ ...e, [field]: message }))

  const change = (e: ChangeEvent<HTMLInputElement>): void => {
    const field = e.target.name as Field
    const value = e.target.value
    if (field === 'name') {
      // A different stock needs a new price.
      priceRequest.current++
      setFetching(false)
      setValues((v) => ({ ...v, name: value, currentPrice: '' }))
    } else {
      setValues((v) => ({ ...v, [field]: value }))
    }
    setError(field)
  }

  const getPrice = async (): Promise<void> => {
    const name = values.name.trim().toUpperCase()
    if (!name) {
      setError('name', 'Enter a stock name, such as AAPL.')
      focus('name')
      return
    }
    if (!isSymbol(name)) {
      setError('name', priceError('invalid-symbol', name))
      focus('name')
      return
    }
    setError('name')
    const request = ++priceRequest.current
    setFetching(true)
    try {
      const result = await window.api.getQuote(name)
      if (request !== priceRequest.current) return
      if (result.ok) {
        setValues((v) => ({ ...v, currentPrice: result.value.toFixed(2) }))
        setError('currentPrice')
      } else {
        setError('name', priceError(result.error, name))
      }
    } catch {
      if (request === priceRequest.current) setError('name', priceError('network', name))
    } finally {
      if (request === priceRequest.current) setFetching(false)
    }
  }

  const submit = (e: FormEvent): void => {
    e.preventDefault()
    const found: Errors = {}
    if (!item.name) found.name = 'Enter a stock name, such as AAPL.'
    else if (!isSymbol(item.name)) found.name = priceError('invalid-symbol', item.name)
    else if (!(item.currentPrice > 0)) found.currentPrice = 'Press Get price to fill this in.'
    if (!(item.purchasePrice > 0)) found.purchasePrice = 'Enter a price above 0.'
    if (values.targetPrice && !(item.targetPrice! > 0)) {
      found.targetPrice = 'Enter a price above 0, or leave it empty.'
    }
    if (!(item.amount > 0)) found.amount = 'Enter a quantity above 0.'
    if (!item.purchaseDate) found.purchaseDate = 'Choose a date.'
    else if (item.purchaseDate > today()) found.purchaseDate = 'Choose today or earlier.'
    setErrors(found)
    const invalid = ORDER.find((f) => found[f])
    if (invalid) {
      focus(invalid)
      return
    }
    onAdd(item)
  }

  const keyDown = (e: KeyboardEvent<HTMLFormElement>): void => {
    if (e.key === 'Escape') onCancel()
  }

  const nameKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Enter' && !values.currentPrice) {
      e.preventDefault()
      void getPrice()
    }
  }

  const field = (name: Field): Record<string, unknown> => ({
    id: name,
    name,
    value: values[name],
    'aria-describedby': `${name}Error`,
    'aria-invalid': errors[name] ? true : undefined
  })

  const error = (name: Field): ReactElement => (
    <p className="error" id={`${name}Error`}>
      {errors[name]}
    </p>
  )

  return (
    <form className="form" noValidate onSubmit={submit} onKeyDown={keyDown}>
      <h2>Add investment</h2>
      <div className="field">
        <label htmlFor="name">Stock name</label>
        <div className="field__row">
          <input
            {...field('name')}
            onChange={change}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={10}
            onKeyDown={nameKeyDown}
          />
          <button type="button" className="btn btn--line" onClick={getPrice} disabled={fetching}>
            Get price
          </button>
        </div>
        {error('name')}
      </div>
      <div className="field">
        <label htmlFor="currentPrice">Current price</label>
        <input
          {...field('currentPrice')}
          onChange={change}
          readOnly
          placeholder="Filled in by Get price"
        />
        {error('currentPrice')}
      </div>
      <div className="form__pair">
        <div className="field">
          <label htmlFor="purchasePrice">Purchase price</label>
          <input
            {...field('purchasePrice')}
            onChange={change}
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
          />
          {error('purchasePrice')}
        </div>
        <div className="field">
          <label htmlFor="targetPrice">Target price (optional)</label>
          <input
            {...field('targetPrice')}
            onChange={change}
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
          />
          {error('targetPrice')}
        </div>
        <div className="field">
          <label htmlFor="amount">Quantity</label>
          <input
            {...field('amount')}
            onChange={change}
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
          />
          {error('amount')}
        </div>
        <div className="field">
          <label htmlFor="purchaseDate">Purchase date</label>
          <input {...field('purchaseDate')} onChange={change} type="date" max={today()} />
          {error('purchaseDate')}
        </div>
      </div>
      <div className="form__actions">
        <button type="submit" className="btn btn--primary">
          Add investment
        </button>
        <button type="button" className="btn btn--line" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
