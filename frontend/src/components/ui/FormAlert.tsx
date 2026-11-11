import type { ReactNode } from 'react'
import styles from './FormAlert.module.css'

export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <div className={styles.alert} role="alert">
      {children}
    </div>
  )
}
