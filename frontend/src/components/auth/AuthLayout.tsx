import type { ReactNode } from 'react'
import { Logo } from '../ui/Logo'

interface AuthLayoutProps {
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="grid min-h-svh grid-cols-2 max-[900px]:grid-cols-1">
      <aside
        className="flex flex-col justify-between gap-8 bg-accent px-14 py-10 text-on-accent max-[900px]:hidden"
        aria-hidden="true"
      >
        <Logo inverted />
        <div>
          <p className="mb-8 max-w-[14ch] text-[clamp(36px,4vw,56px)] leading-[1.05] font-bold tracking-[-0.03em]">
            Build your portfolio, one trade at a time.
          </p>
          <svg className="h-40 w-full" viewBox="0 0 400 160" preserveAspectRatio="none">
            <path
              className="fill-none stroke-on-accent stroke-4 [stroke-linecap:round] [stroke-linejoin:round] [vector-effect:non-scaling-stroke]"
              d="M0 130 L40 118 L80 124 L120 96 L160 104 L200 72 L240 84 L280 52 L320 60 L360 28 L400 18"
            />
          </svg>
        </div>
        <p className="text-[15px] font-medium">Commission-free investing in stocks you believe in.</p>
      </aside>

      <main className="flex items-center justify-center px-6 py-12 max-[900px]:items-start max-[900px]:px-4 max-[900px]:py-10">
        <div className="w-full max-w-[400px]">
          <div className="mb-8 hidden max-[900px]:block">
            <Logo />
          </div>
          <h1 className="mb-2 text-[28px] font-bold tracking-[-0.02em] [&+form]:mt-7">{title}</h1>
          {subtitle && <p className="mb-7 text-ink-secondary">{subtitle}</p>}
          {children}
          {footer && (
            <p className="mt-7 text-[14px] text-ink-secondary [&_a]:font-semibold [&_a]:text-ink">{footer}</p>
          )}
        </div>
      </main>
    </div>
  )
}
