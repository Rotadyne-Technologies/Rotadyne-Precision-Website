import Link from 'next/link'
import { company, primaryAction } from '@/lib/site'
import styles from './action-bar.module.css'

/**
 * On phones, a bar fixed to the bottom of every page: call the works, or request a quote.
 * Desktop has the header button instead. A WhatsApp button joins it once Rotadyne names the number.
 */
export function ActionBar() {
  return (
    <nav className={styles.bar} aria-label="Call or request a quote">
      <a className={`${styles.action} ${styles.call}`} href={`tel:${company.phones[0].e164}`}>
        Call<span className="sr-only"> {company.phones[0].display}</span>
      </a>
      <Link className={`${styles.action} ${styles.quote}`} href={primaryAction.href}>
        {primaryAction.label}
      </Link>
    </nav>
  )
}
