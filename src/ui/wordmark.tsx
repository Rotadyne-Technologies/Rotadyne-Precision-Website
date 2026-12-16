import { Logo } from './logo'
import styles from './wordmark.module.css'

/** The Rotadyne logo with the "Precision Engineering" descriptor beside it, set on two lines. */
export function Wordmark({ tone = 'ink' }: { tone?: 'ink' | 'light' }) {
  return (
    <span className={styles.wordmark} data-tone={tone} translate="no">
      <Logo plate={tone === 'light'} className={styles.logo} />
      <span className={styles.descriptor}>
        Precision
        <br />
        Engineering
      </span>
    </span>
  )
}
