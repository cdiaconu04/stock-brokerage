import { createChartScale } from '../../lib/chartScale'
import { cx } from '../../lib/cx'
import type { PricePoint, Trend } from '../../types/market'
import styles from './Sparkline.module.css'

interface SparklineProps {
  points: PricePoint[]
  trend: Trend
  baseline?: number
  width?: number
  height?: number
}

// Decorative mini chart; the row next to it carries the actual numbers
export function Sparkline({ points, trend, baseline, width = 64, height = 28 }: SparklineProps) {
  const scale = createChartScale(points, { width, height, paddingTop: 2, paddingBottom: 2, include: baseline })

  return (
    <svg className={cx(styles.sparkline, `trend-${trend}`)} width={width} height={height} aria-hidden="true">
      {baseline !== undefined && (
        <line className={styles.baseline} x1={0} x2={width} y1={scale.y(baseline)} y2={scale.y(baseline)} />
      )}
      <path className={styles.line} d={scale.path()} />
    </svg>
  )
}
