import type { ReactNode } from 'react'

export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-sm bg-danger-bg px-3.5 py-3 text-[14px] font-medium text-danger-text" role="alert">
      {children}
    </div>
  )
}
