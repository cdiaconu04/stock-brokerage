export const TIME_RANGES = ['1D', '1W', '1M', '3M', '1Y', 'ALL'] as const

export type TimeRange = (typeof TIME_RANGES)[number]

export type Trend = 'up' | 'down'

export interface PricePoint {
  time: number // epoch milliseconds
  value: number
}

export interface StockQuote {
  symbol: string
  name: string
  shares: number
  price: number
  dayHistory: PricePoint[]
  dayChange: number
  dayChangePercent: number // fraction, e.g. 0.0123 = 1.23%
}
