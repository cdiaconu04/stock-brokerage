import type { PricePoint } from '../types/market'

interface ScaleOptions {
  width: number
  height: number
  paddingTop?: number
  paddingBottom?: number
  // Extra value that must stay in view, e.g. a previous-close line
  include?: number
}

// Maps price points to SVG pixel coordinates
export function createChartScale(points: PricePoint[], options: ScaleOptions) {
  const { width, height, paddingTop = 0, paddingBottom = 0, include } = options
  const values = points.map((p) => p.value)
  if (include !== undefined) values.push(include)

  const min = Math.min(...values)
  const max = Math.max(...values)
  const pad = (max - min || Math.abs(max) || 1) * 0.05
  const low = min - pad
  const high = max + pad
  const plotHeight = height - paddingTop - paddingBottom
  const lastIndex = points.length - 1

  const x = (index: number) => (lastIndex === 0 ? width / 2 : (index / lastIndex) * width)
  const y = (value: number) => paddingTop + ((high - value) / (high - low)) * plotHeight

  // SVG path through points[0..endIndex]
  const path = (endIndex = lastIndex) =>
    points
      .slice(0, endIndex + 1)
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`)
      .join('')

  return { x, y, path }
}
