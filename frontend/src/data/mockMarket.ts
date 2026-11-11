// Hardcoded demo market data. Swap these functions for API calls once the backend serves prices.
import { changeBetween } from '../lib/series'
import type { PricePoint, StockQuote, TimeRange } from '../types/market'

interface StockDefinition {
  symbol: string
  name: string
  price: number
  shares: number
  volatility: number // annualized, e.g. 0.4 = 40%
  drift: number // annualized expected return
}

const HOLDINGS: StockDefinition[] = [
  { symbol: 'AAPL', name: 'Apple', price: 228.52, shares: 12, volatility: 0.28, drift: 0.12 },
  { symbol: 'NVDA', name: 'NVIDIA', price: 182.31, shares: 30, volatility: 0.5, drift: 0.35 },
  { symbol: 'MSFT', name: 'Microsoft', price: 512.4, shares: 5, volatility: 0.25, drift: 0.14 },
  { symbol: 'TSLA', name: 'Tesla', price: 251.07, shares: 8, volatility: 0.6, drift: 0.05 },
  { symbol: 'AMZN', name: 'Amazon', price: 221.66, shares: 10, volatility: 0.32, drift: 0.1 },
]

const WATCHLIST: StockDefinition[] = [
  { symbol: 'GOOGL', name: 'Alphabet', price: 191.24, shares: 0, volatility: 0.3, drift: 0.11 },
  { symbol: 'META', name: 'Meta Platforms', price: 734.9, shares: 0, volatility: 0.38, drift: 0.15 },
  { symbol: 'AMD', name: 'Advanced Micro Devices', price: 164.18, shares: 0, volatility: 0.55, drift: 0.08 },
]

export const BUYING_POWER = 2431.58

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const YEAR = 365 * DAY

// How many points each range has, and how far apart they are
const RANGE_STEPS: Record<TimeRange, { count: number; step: number }> = {
  '1D': { count: 79, step: 5 * MINUTE },
  '1W': { count: 57, step: 3 * HOUR },
  '1M': { count: 31, step: DAY },
  '3M': { count: 91, step: DAY },
  '1Y': { count: 53, step: 7 * DAY },
  ALL: { count: 61, step: 30 * DAY },
}

// Every chart ends at the moment the app loaded
const NOW = Date.now()

// Seeded random numbers so the same stock always draws the same chart
function mulberry32(seed: number) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hashString(text: string) {
  let hash = 2166136261
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function gaussian(random: () => number) {
  return Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random())
}

// Random walk run backwards from today's price, so every range ends at the same current price
function generateHistory(stock: StockDefinition, range: TimeRange): PricePoint[] {
  const { count, step } = RANGE_STEPS[range]
  const random = mulberry32(hashString(`${stock.symbol}:${range}`))
  const dt = step / YEAR

  const values = new Array<number>(count)
  values[count - 1] = stock.price
  for (let i = count - 1; i > 0; i--) {
    const periodReturn = stock.drift * dt + stock.volatility * Math.sqrt(dt) * gaussian(random)
    values[i - 1] = values[i] / (1 + periodReturn)
  }

  return values.map((value, i) => ({ time: NOW - (count - 1 - i) * step, value }))
}

function toQuote(stock: StockDefinition): StockQuote {
  const dayHistory = generateHistory(stock, '1D')
  const { change, changePercent } = changeBetween(dayHistory[0].value, stock.price)
  return {
    symbol: stock.symbol,
    name: stock.name,
    shares: stock.shares,
    price: stock.price,
    dayHistory,
    dayChange: change,
    dayChangePercent: changePercent,
  }
}

const holdingQuotes = HOLDINGS.map(toQuote)
const watchlistQuotes = WATCHLIST.map(toQuote)
const portfolioCache = new Map<TimeRange, PricePoint[]>()

export const getHoldings = (): StockQuote[] => holdingQuotes

export const getWatchlist = (): StockQuote[] => watchlistQuotes

// Total value of all holdings at each point in the range
export function getPortfolioHistory(range: TimeRange): PricePoint[] {
  const cached = portfolioCache.get(range)
  if (cached) return cached

  const histories = HOLDINGS.map((stock) => generateHistory(stock, range))
  const portfolio = histories[0].map((point, i) => ({
    time: point.time,
    value: HOLDINGS.reduce((total, stock, s) => total + stock.shares * histories[s][i].value, 0),
  }))

  portfolioCache.set(range, portfolio)
  return portfolio
}
