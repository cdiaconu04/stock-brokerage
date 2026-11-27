import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError } from '../api/client'
import { ordersApi } from '../api/orders'
import type { Order, PlaceOrderRequest } from '../types/trading'

// The backend worker runs every 5 seconds, so most orders settle within a few polls
const POLL_INTERVAL_MS = 1000
const POLL_TIMEOUT_MS = 30_000

export type OrderOutcome = { kind: 'settled'; order: Order } | { kind: 'error'; message: string }

// Places an order, then polls until the worker fills or rejects it
export function usePlaceOrder(token: string | null, onSettled: () => void) {
  const [submitting, setSubmitting] = useState(false)
  const [outcome, setOutcome] = useState<OrderOutcome | null>(null)
  const controllerRef = useRef<AbortController | null>(null)

  useEffect(() => () => controllerRef.current?.abort(), [])

  const placeOrder = useCallback(
    async (request: PlaceOrderRequest): Promise<Order | null> => {
      if (!token) return null

      controllerRef.current?.abort()
      const controller = new AbortController()
      controllerRef.current = controller

      setSubmitting(true)
      setOutcome(null)
      try {
        const placed = await ordersApi.place(token, request)
        const order = await waitUntilProcessed(token, placed, controller.signal)
        setOutcome({ kind: 'settled', order })
        onSettled()
        return order
      } catch (error) {
        if (controller.signal.aborted) return null
        setOutcome({ kind: 'error', message: getErrorMessage(error) })
        return null
      } finally {
        if (!controller.signal.aborted) setSubmitting(false)
      }
    },
    [token, onSettled],
  )

  const clearOutcome = useCallback(() => setOutcome(null), [])

  return { placeOrder, submitting, outcome, clearOutcome }
}

// Returns the order once it's FILLED or REJECTED, or still PENDING if it takes too long
async function waitUntilProcessed(token: string, placed: Order, signal: AbortSignal): Promise<Order> {
  const deadline = Date.now() + POLL_TIMEOUT_MS
  let latest = placed

  while (latest.status === 'PENDING' && Date.now() < deadline) {
    await wait(POLL_INTERVAL_MS, signal)
    const orders = await ordersApi.list(token, signal)
    latest = orders.find((order) => order.id === placed.id) ?? latest
  }
  return latest
}

function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const id = setTimeout(resolve, ms)
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(id)
        reject(signal.reason)
      },
      { once: true },
    )
  })
}

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 0) return error.message
  return "Couldn't place your order. Please try again."
}
