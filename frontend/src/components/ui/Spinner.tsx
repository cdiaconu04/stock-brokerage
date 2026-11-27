import { cx } from '../../lib/cx'

interface SpinnerProps {
  size?: 'small' | 'large'
  label?: string
}

const SIZES = {
  small: 'size-[18px] border-2',
  large: 'size-8 border-[3px] text-accent',
}

export function Spinner({ size = 'small', label = 'Loading' }: SpinnerProps) {
  return (
    <span
      className={cx(
        'inline-block animate-spinner rounded-full border-current border-r-transparent motion-reduce:[animation-duration:2s]',
        SIZES[size],
      )}
      role="status"
      aria-label={label}
    />
  )
}
