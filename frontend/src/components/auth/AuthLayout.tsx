import type { ReactNode } from 'react'
import { Logo } from '../ui/Logo'
import styles from './AuthLayout.module.css'

interface AuthLayoutProps {
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
}

// Split screen: brand panel on the left (hidden on small screens), form on the right
export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className={styles.layout}>
      <aside className={styles.brandPanel} aria-hidden="true">
        <Logo inverted />
        <div>
          <p className={styles.headline}>Build your portfolio, one trade at a time.</p>
          <svg className={styles.illustration} viewBox="0 0 400 160" preserveAspectRatio="none">
            <path d="M0 130 L40 118 L80 124 L120 96 L160 104 L200 72 L240 84 L280 52 L320 60 L360 28 L400 18" />
          </svg>
        </div>
        <p className={styles.tagline}>Commission-free investing in stocks you believe in.</p>
      </aside>

      <main className={styles.formColumn}>
        <div className={styles.formInner}>
          <div className={styles.mobileLogo}>
            <Logo />
          </div>
          <h1 className={styles.title}>{title}</h1>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          {children}
          {footer && <p className={styles.footer}>{footer}</p>}
        </div>
      </main>
    </div>
  )
}
