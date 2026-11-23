// Exactly like backend's account, order and stock
// BigDecimal fields arrive as JSON numbers

export interface Holding {
  id: number
  ticker: string
  shares: number
  averagePrice: number
}

// AccountResponse
export interface Account {
  cashBalance: number
  holdings: Holding[]
}

export type OrderType = 'DEPOSIT' | 'WITHDRAW' | 'BUY' | 'SELL'

export type OrderStatus = 'PENDING' | 'FILLED' | 'REJECTED'

export interface Order {
  id: number
  type: OrderType
  ticker: string | null
  shares: number | null
  amount: number | null
  fillPrice: number | null
  status: OrderStatus
  rejectReason: string | null
  createdAt: string
  filledAt: string | null
}

// BUY/SELL send ticker and shares, DEPOSIT/WITHDRAW amount
export type PlaceOrderRequest =
  | { type: 'BUY' | 'SELL'; ticker: string; shares: number }
  | { type: 'DEPOSIT' | 'WITHDRAW'; amount: number }

// Stock, from GET /api/stock
export interface Stock {
  id: number | null
  ticker: string
  currentPrice: number
}
