import type { Order, OrderPage, PlaceOrderRequest } from '../types/trading'
import { apiRequest } from './client'

export const ordersApi = {
  // Saved as PENDING, the backend worker fills or rejects it a few seconds later
  place: (token: string, request: PlaceOrderRequest) =>
    apiRequest<Order>('/api/orders', { method: 'POST', body: request, token }),

  // Newest first, page starts at 0
  list: (token: string, page = 0, size = 20, signal?: AbortSignal) =>
    apiRequest<OrderPage>(`/api/orders?page=${page}&size=${size}`, { token, signal }),

  get: (token: string, id: number, signal?: AbortSignal) =>
    apiRequest<Order>(`/api/orders/${id}`, { token, signal }),
}
