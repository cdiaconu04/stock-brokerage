import { Spinner } from './Spinner'
import styles from './FullPageLoader.module.css'

export function FullPageLoader() {
  return (
    <div className={styles.loader}>
      <Spinner size="large" />
    </div>
  )
}
