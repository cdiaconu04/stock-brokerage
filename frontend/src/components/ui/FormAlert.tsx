import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'

type AlertTone = 'error' | 'success' | 'info'

const TONES: Record<AlertTone, string> = {
  error: 'bg-danger-bg text-danger-text',
  success: 'bg-success-bg text-gain-text',
  info: 'bg-surface-subtle text-ink-secondary',
}

export function FormAlert({ children, tone = 'error' }: { children: ReactNode; tone?: AlertTone }) {
  return (
    <div
      className={cx('rounded-sm px-3.5 py-3 text-[14px] font-medium', TONES[tone])}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      {children}
    </div>
  )
}
