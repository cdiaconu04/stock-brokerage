import type { Trend } from '../types/market'

export function changeBetween(start: number, end: number) {
  const change = end - start
  return { change, changePercent: start === 0 ? 0 : change / start }
}

export const trendOf = (change: number): Trend => (change < 0 ? 'down' : 'up')

export const trendClass = (trend: Trend) => (trend === 'up' ? 'trend-up' : 'trend-down')
