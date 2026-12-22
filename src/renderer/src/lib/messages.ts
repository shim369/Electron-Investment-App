import type { ApiError } from '../../../shared/api'

export function priceError(error: ApiError, name: string): string {
  switch (error) {
    case 'invalid-symbol':
      return 'Use letters, digits, dots or dashes, up to 10 characters.'
    case 'no-api-key':
      return 'Add an Alpha Vantage API key to .env to get prices.'
    case 'rate-limited':
      return 'The Alpha Vantage request limit is used up. Try again later.'
    case 'not-found':
      return `No price found for ${name}. Check the stock name.`
    default:
      return 'Alpha Vantage could not be reached. Check your connection.'
  }
}

export function newsError(error: ApiError): string {
  switch (error) {
    case 'no-api-key':
      return 'Add a NewsAPI key to .env to see news here.'
    case 'rate-limited':
      return 'The NewsAPI request limit is used up. Try again later.'
    default:
      return 'News could not be loaded. Check your connection and reopen the app.'
  }
}
