import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError } from '../api/client'
import { ordersApi } from '../api/orders'
import type { Order } from '../types/trading'

const PAGE_SIZE = 10

type OrderHistoryState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; orders: Order[]; page: number; hasMore: boolean }

// Reloads the first page whenever reloadKey changes, loadMore appends the next one
export function useOrderHistory(token: string | null, reloadKey: number) {
  const [state, setState] = useState<OrderHistoryState>({ status: 'loading' })
  const [loadingMore, setLoadingMore] = useState(false)
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null)
  const controllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (!token) return

    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller

    ordersApi
      .list(token, 0, PAGE_SIZE, controller.signal)
      .then((result) => {
        setState({ status: 'ready', orders: result.orders, page: 0, hasMore: result.hasMore })
        setLoadMoreError(null)
        setLoadingMore(false)
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setState({ status: 'error', message: getErrorMessage(error) })
      })

    return () => controller.abort()
  }, [token, reloadKey])

  const loadMore = useCallback(async () => {
    if (!token || state.status !== 'ready') return

    const controller = new AbortController()
    controllerRef.current = controller

    setLoadingMore(true)
    setLoadMoreError(null)
    try {
      const result = await ordersApi.list(token, state.page + 1, PAGE_SIZE, controller.signal)
      
      
      const seen = new Set(state.orders.map((order) => order.id))

      setState({
        status: 'ready',
        orders: [...state.orders, ...result.orders.filter((order) => !seen.has(order.id))],
        page: result.page,
        hasMore: result.hasMore,
      })
    } catch (error) {
      if (controller.signal.aborted) return
      setLoadMoreError(getErrorMessage(error))
    } finally {
      if (!controller.signal.aborted) setLoadingMore(false)
    }
  }, [token, state])

  return { state, loadMore, loadingMore, loadMoreError }
}

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 0) return error.message
  return "Couldn't load your order history."
}
