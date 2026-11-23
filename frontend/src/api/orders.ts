import type { Order, PlaceOrderRequest } from '../types/trading'
import { apiRequest } from './client'

export const ordersApi = {
  // Saved as PENDING, the backend worker fills or rejects it a few seconds later
  place: (token: string, request: PlaceOrderRequest) =>
    apiRequest<Order>('/api/orders', { method: 'POST', body: request, token }),

  // Newest first
  list: (token: string, signal?: AbortSignal) =>
    apiRequest<Order[]>('/api/orders', { token, signal }),
}
