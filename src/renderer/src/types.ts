export interface Investment {
  id: string
  name: string
  purchasePrice: number
  currentPrice: number
  amount: number
  /** YYYY-MM-DD */
  purchaseDate: string
  targetPrice?: number
}
