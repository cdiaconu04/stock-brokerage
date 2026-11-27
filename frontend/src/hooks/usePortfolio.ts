import { useCallback, useEffect, useState } from 'react'
import { accountApi } from '../api/account'
import { ApiError } from '../api/client'
import { stockApi } from '../api/stock'
import type { Stock } from '../types/trading'

// GET /api/stock takes at most 20 tickers per request
const MAX_TICKERS_PER_REQUEST = 20

export interface PortfolioHolding {
  ticker: string
  shares: number
  averagePrice: number
  price: number
  value: number
  dayChange: number
  dayChangePercent: number
}

export interface Portfolio {
  cash: number
  holdings: PortfolioHolding[]
  holdingsValue: number
  totalValue: number
  dayChange: number
  dayChangePercent: number
  pricesUnavailable: boolean
}

type PortfolioState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; portfolio: Portfolio }

// Loads the logged in user's account
export function usePortfolio(token: string | null) {
  const [state, setState] = useState<PortfolioState>({ status: 'loading' })
  const [reloadKey, setReloadKey] = useState(0)

  // Re-fetches in the background, the old data stays on screen until the new data arrives
  const refresh = useCallback(() => setReloadKey((key) => key + 1), [])

  useEffect(() => {
    if (!token) return
    const controller = new AbortController()

    loadPortfolio(token, controller.signal)
      .then((portfolio) => setState({ status: 'ready', portfolio }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setState({ status: 'error', message: getErrorMessage(error) })
      })

    return () => controller.abort()
  }, [token, reloadKey])

  return { ...state, refresh }
}

async function loadPortfolio(token: string, signal: AbortSignal): Promise<Portfolio> {
  const account = await accountApi.get(token, signal)
  const tickers = account.holdings.map((holding) => holding.ticker)

  // Prices failing shouldn't hide the account, so fall back to average prices instead
  const quotes = new Map<string, Stock>()

  let pricesUnavailable = false

  try {
    const batches = await Promise.all(
      chunk(tickers, MAX_TICKERS_PER_REQUEST).map((batch) => stockApi.getPrices(token, batch, signal)),
    )
    batches.flat().forEach((stock) => quotes.set(stock.ticker, stock))
  } catch (error) {
    if (signal.aborted) throw error
    pricesUnavailable = true
  }

  const holdings = account.holdings.map((holding): PortfolioHolding => {
    const quote = quotes.get(holding.ticker)
    const price = quote?.currentPrice ?? holding.averagePrice

    return {
      ticker: holding.ticker,
      shares: holding.shares,
      averagePrice: holding.averagePrice,
      price,
      value: holding.shares * price,
      dayChange: quote?.change ?? 0,
      dayChangePercent: (quote?.changePercent ?? 0) / 100,
    }
  })

  const holdingsValue = holdings.reduce((total, holding) => total + holding.value, 0)
  const totalValue = account.cashBalance + holdingsValue
  const dayChange = holdings.reduce((total, holding) => total + holding.shares * holding.dayChange, 0)
  const valueYesterday = totalValue - dayChange

  return {
    cash: account.cashBalance,
    holdings,
    holdingsValue,
    totalValue,
    dayChange,
    dayChangePercent: valueYesterday > 0 ? dayChange / valueYesterday : 0,
    pricesUnavailable,
  }
}

function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = []
  for (let i = 0; i < items.length; i += size) chunks.push(items.slice(i, i + size))
  return chunks
}

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 0) return error.message

  return "Couldn't load your portfolio. Please try again."
}
