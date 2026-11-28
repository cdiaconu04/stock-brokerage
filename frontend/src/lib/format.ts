import type { TimeRange } from '../types/market'

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

const signedCurrency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  signDisplay: 'exceptZero',
})

const signedPercent = new Intl.NumberFormat('en-US', {
  style: 'percent',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  // 'always' so a tiny loss reads "-0.00%" next to its ▼, not "0.00%"
  signDisplay: 'always',
})

const shareCount = new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 })

const timeFormats: Record<TimeRange, Intl.DateTimeFormat> = {
  '1D': new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }),
  '1W': new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric' }),
  '1M': new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
  '3M': new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
  '1Y': new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
  ALL: new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' }),
}

export const RANGE_LABELS: Record<TimeRange, string> = {
  '1D': 'Today',
  '1W': 'Past week',
  '1M': 'Past month',
  '3M': 'Past 3 months',
  '1Y': 'Past year',
  ALL: 'All time',
}

export const formatCurrency = (value: number) => currency.format(value)

export const formatSignedCurrency = (value: number) => signedCurrency.format(value)

export const formatSignedPercent = (fraction: number) => signedPercent.format(fraction)

export const formatShares = (shares: number) => `${shareCount.format(shares)} ${shares === 1 ? 'share' : 'shares'}`

export const formatPointTime = (time: number, range: TimeRange) => timeFormats[range].format(time)

const dateTime = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

export const formatDateTime = (isoString: string) => dateTime.format(new Date(isoString))
