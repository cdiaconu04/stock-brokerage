// Exactly like backend's account, order and stock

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

// GET /api/orders
export interface OrderPage {
  orders: Order[]
  page: number
  hasMore: boolean
}

// BUY/SELL send ticker and shares, DEPOSIT/WITHDRAW amount
export type PlaceOrderRequest =
  | { type: 'BUY' | 'SELL'; ticker: string; shares: number }
  | { type: 'DEPOSIT' | 'WITHDRAW'; amount: number }

// StockResponse, from GET /api/stock
export interface Stock {
  ticker: string
  currentPrice: number
  change: number
  changePercent: number
}
