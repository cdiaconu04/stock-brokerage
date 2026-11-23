import type { Account } from '../types/trading'
import { apiRequest } from './client'

export const accountApi = {
  // Logged-in user's cash balance and holdings
  get: (token: string, signal?: AbortSignal) =>
    apiRequest<Account>('/api/account', { token, signal }),
}
