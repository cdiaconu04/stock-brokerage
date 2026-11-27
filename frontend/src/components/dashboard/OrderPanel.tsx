import { useEffect, useState, type FormEvent } from 'react'
import { stockApi } from '../../api/stock'
import { usePlaceOrder, type OrderOutcome } from '../../hooks/usePlaceOrder'
import type { PortfolioHolding } from '../../hooks/usePortfolio'
import { cx } from '../../lib/cx'
import { formatCurrency, formatShares } from '../../lib/format'
import type { OrderType, PlaceOrderRequest } from '../../types/trading'
import { Button } from '../ui/Button'
import { FormAlert } from '../ui/FormAlert'
import { TextField } from '../ui/TextField'

const TABS: { type: OrderType; label: string }[] = [
  { type: 'BUY', label: 'Buy' },
  { type: 'SELL', label: 'Sell' },
  { type: 'DEPOSIT', label: 'Deposit' },
  { type: 'WITHDRAW', label: 'Withdraw' },
]

// Same limits as the backend's PlaceOrderRequest
const TICKER = /^[A-Z][A-Z.-]{0,9}$/
const SHARES = /^\d+(\.\d{1,4})?$/
const AMOUNT = /^\d+(\.\d{1,2})?$/

type Field = 'ticker' | 'shares' | 'amount'

interface OrderPanelProps {
  token: string | null
  cash: number
  holdings: PortfolioHolding[]
  onOrderSettled: () => void
}

export function OrderPanel({ token, cash, holdings, onOrderSettled }: OrderPanelProps) {
  const [type, setType] = useState<OrderType>('BUY')
  const [ticker, setTicker] = useState('')
  const [shares, setShares] = useState('')
  const [amount, setAmount] = useState('')
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const { placeOrder, submitting, outcome, clearOutcome } = usePlaceOrder(token, onOrderSettled)

  const isTrade = type === 'BUY' || type === 'SELL'
  const symbol = ticker.trim().toUpperCase()
  const price = useQuote(token, isTrade && TICKER.test(symbol) ? symbol : null)
  const held = holdings.find((holding) => holding.ticker === symbol)
  const shareCount = SHARES.test(shares.trim()) ? Number(shares) : 0
  const amountValue = AMOUNT.test(amount.trim().replace(/,/g, '')) ? Number(amount.replace(/,/g, '')) : 0
  const estimate = price && shareCount > 0 ? price * shareCount : null

  const selectType = (next: OrderType) => {
    setType(next)
    setErrors({})
    clearOutcome()
  }

  const clearError = (field: Field) => setErrors((current) => ({ ...current, [field]: undefined }))

  const validate = (): PlaceOrderRequest | null => {
    const next: Partial<Record<Field, string>> = {}

    if (type === 'BUY' || type === 'SELL') {
      if (!TICKER.test(symbol)) next.ticker = 'Enter a ticker, like AAPL'
      else if (price === null && !held) next.ticker = `${symbol} isn't a known ticker`

      if (shareCount <= 0) next.shares = 'Enter a number of shares (up to 4 decimals)'
      else if (type === 'SELL' && !held) next.shares = `You don't own any ${symbol || 'shares of this stock'}`
      else if (type === 'SELL' && held && shareCount > held.shares) next.shares = `You only own ${formatShares(held.shares)}`
      else if (type === 'BUY' && estimate !== null && estimate > cash) {
        next.shares = `That costs about ${formatCurrency(estimate)}, you have ${formatCurrency(cash)}`
      }

      setErrors(next)
      return Object.keys(next).length ? null : { type, ticker: symbol, shares: shareCount }
    }

    if (amountValue <= 0) next.amount = 'Enter an amount, like 100 or 49.99'
    else if (type === 'WITHDRAW' && amountValue > cash) next.amount = `You only have ${formatCurrency(cash)}`

    setErrors(next)
    return Object.keys(next).length ? null : { type, amount: amountValue }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const request = validate()
    if (!request) return

    const order = await placeOrder(request)
    if (order?.status === 'FILLED') {
      setShares('')
      setAmount('')
    }
  }

  const sharesHint = [
    type === 'SELL' && held ? `You own ${formatShares(held.shares)}` : null,
    estimate !== null ? `Estimated ${type === 'BUY' ? 'cost' : 'proceeds'} ${formatCurrency(estimate)}` : null,
  ]
    .filter(Boolean)
    .join(' · ')

  const message = outcome ? describeOutcome(outcome) : null

  return (
    <section className="mt-8" aria-labelledby="order-panel-heading">
      <h2 id="order-panel-heading" className="text-[20px] font-bold">
        Trade
      </h2>

      <div className="mt-2 flex gap-1 border-b border-line" role="group" aria-label="Order type">
        {TABS.map((tab) => (
          <button
            key={tab.type}
            type="button"
            className={cx(
              '-mb-px cursor-pointer border-b-2 bg-transparent px-3 py-3 text-[14px] font-bold',
              tab.type === type ? 'border-ink text-ink' : 'border-transparent text-ink-secondary hover:text-ink',
            )}
            aria-pressed={tab.type === type}
            onClick={() => selectType(tab.type)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form className="mt-5 flex max-w-md flex-col gap-5" onSubmit={handleSubmit} noValidate>
        {isTrade ? (
          <>
            <TextField
              label="Ticker"
              value={ticker}
              onChange={(event) => {
                setTicker(event.target.value.toUpperCase())
                clearError('ticker')
              }}
              maxLength={10}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="AAPL"
              error={errors.ticker}
              hint={price ? `${formatCurrency(price)} per share` : undefined}
            />
            <TextField
              label="Shares"
              value={shares}
              onChange={(event) => {
                setShares(event.target.value)
                clearError('shares')
              }}
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              error={errors.shares}
              hint={sharesHint || undefined}
            />
          </>
        ) : (
          <TextField
            label="Amount"
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value)
              clearError('amount')
            }}
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            error={errors.amount}
            hint={type === 'WITHDRAW' ? `${formatCurrency(cash)} available` : undefined}
          />
        )}

        {message && <FormAlert tone={message.tone}>{message.text}</FormAlert>}

        <Button type="submit" loading={submitting} className="self-start">
          {TABS.find((tab) => tab.type === type)?.label}
        </Button>
      </form>
    </section>
  )
}

// Current price for the ticker being typed: undefined while unknown, null if Finnhub has no such ticker
function useQuote(token: string | null, ticker: string | null) {
  const [quote, setQuote] = useState<{ ticker: string; price: number | null } | null>(null)

  useEffect(() => {
    if (!token || !ticker) return
    const controller = new AbortController()

    // Wait until the user stops typing
    const id = setTimeout(() => {
      stockApi
        .getPrices(token, [ticker], controller.signal)
        .then((stocks) => setQuote({ ticker, price: stocks[0]?.currentPrice ?? null }))
        .catch(() => {})
    }, 400)

    return () => {
      clearTimeout(id)
      controller.abort()
    }
  }, [token, ticker])

  return quote && quote.ticker === ticker ? quote.price : undefined
}

function describeOutcome(outcome: OrderOutcome): { tone: 'error' | 'success' | 'info'; text: string } {
  if (outcome.kind === 'error') return { tone: 'error', text: outcome.message }

  const { order } = outcome
  if (order.status === 'PENDING') {
    return { tone: 'info', text: 'Your order is still pending. It will be processed shortly.' }
  }
  if (order.status === 'REJECTED') {
    return { tone: 'error', text: `Order rejected: ${order.rejectReason ?? 'unknown reason'}` }
  }

  const shares = formatShares(order.shares ?? 0)
  const fillPrice = formatCurrency(order.fillPrice ?? 0)
  const amount = formatCurrency(order.amount ?? 0)

  switch (order.type) {
    case 'BUY':
      return { tone: 'success', text: `Bought ${shares} of ${order.ticker} at ${fillPrice}.` }
    case 'SELL':
      return { tone: 'success', text: `Sold ${shares} of ${order.ticker} at ${fillPrice}.` }
    case 'DEPOSIT':
      return { tone: 'success', text: `Deposited ${amount}.` }
    case 'WITHDRAW':
      return { tone: 'success', text: `Withdrew ${amount}.` }
  }
}
