import type { Stock } from '../types/trading'
import { apiRequest } from './client'

export const stockApi = {
  // Current prices, max 20 tickers, unknown tickers are left out
  getPrices: (token: string, tickers: string[], signal?: AbortSignal) =>
    apiRequest<Stock[]>(`/api/stock?tickers=${tickers.map(encodeURIComponent).join(',')}`, { token, signal }),
}
