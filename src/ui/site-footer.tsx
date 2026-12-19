import Link from 'next/link'
import { certification, company, navigationPages, primaryAction } from '@/lib/site'
import { CurrentYear } from './current-year'
import { Wordmark } from './wordmark'
import styles from './site-footer.module.css'

/** The footer is set as a drawing title block: the company's particulars in ruled cells. */
export function SiteFooter() {
  const year = new Date().getFullYear()
  const a = company.address

  return (
    <footer className={`field-graphite on-graphite ${styles.footer}`} data-light="b">
      <div className={`wrap ${styles.inner}`}>
        <div className={styles.top}>
          <Link href="/" className={styles.home} aria-label="Rotadyne Precision Engineering, home">
            <Wordmark tone="light" />
          </Link>
          <nav aria-label="Footer" className={styles.nav}>
            <ul>
              {navigationPages.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={styles.navLink}>
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={primaryAction.href} className={styles.navLink}>
                  {primaryAction.label}
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <dl className={`${styles.block} glass`}>
          <div className={`${styles.cell} ${styles.works}`}>
            <dt>Works and office</dt>
            <dd className={styles.places}>
              <div>
                <h3 className={styles.place}>Works, Unit 1</h3>
                <address>
                  {a.street}
                  <br />
                  {a.locality} {a.postalCode}, {a.district} district
                  <br />
                  {a.region}, {a.country}
                </address>
                <a className={styles.inline} href={company.mapsUrl} rel="noopener noreferrer" target="_blank">
                  Open in Google Maps<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
              <div>
                <h3 className={styles.place}>Works, Unit 2</h3>
                <address>
                  {company.unit2.lines.map((line, i) => (
                    <span key={line}>
                      {line}
                      {i < company.unit2.lines.length - 1 ? <br /> : null}
                    </span>
                  ))}
                </address>
                <a className={styles.inline} href={company.unit2.mapsUrl} rel="noopener noreferrer" target="_blank">
                  Open in Google Maps<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
              <div>
                <h3 className={styles.place}>Business development office</h3>
                <address>
                  {company.businessOffice.lines.map((line, i) => (
                    <span key={line}>
                      {line}
                      {i < company.businessOffice.lines.length - 1 ? <br /> : null}
                    </span>
                  ))}
                </address>
                <a className={styles.inline} href={company.businessOffice.mapsUrl} rel="noopener noreferrer" target="_blank">
                  Open in Google Maps<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>
            </dd>
          </div>
          <div className={styles.cell}>
            <dt>Telephone</dt>
            <dd className="tabular">
              {company.phones.map((phone) => (
                <a key={phone.e164} className={styles.inline} href={`tel:${phone.e164}`}>
                  {phone.display}
                </a>
              ))}
            </dd>
          </div>
          <div className={styles.cell}>
            <dt>Email</dt>
            <dd>
              <a className={styles.inline} href={`mailto:${company.email}`}>
                {company.email}
              </a>
            </dd>
          </div>
          <div className={styles.cell}>
            <dt>Certification</dt>
            <dd>
              {certification.primary.standard}
              <br />
              {certification.also.map((c) => c.standard).join(', ')}
              <br />
              Certified by {certification.body}
            </dd>
          </div>
          <div className={`${styles.cell} ${styles.company}`}>
            <dt>Registered company</dt>
            <dd>
              <span translate="no">{company.legalNameShort}</span>
              <span className="tabular" translate="no">
                CIN {company.cin}
              </span>
            </dd>
          </div>
          <div className={styles.cell}>
            <dt>Established</dt>
            <dd className="tabular">
              <span>{company.establishedYear}</span>
              <span>Incorporated 18&nbsp;March {company.incorporatedYear}</span>
            </dd>
          </div>
        </dl>

        <div className={styles.base}>
          <p className="tabular">
            © <CurrentYear builtIn={year} /> <span translate="no">{company.legalNameShort}</span>
          </p>
          <Link href="/privacy" className={styles.navLink}>
            Privacy notice
          </Link>
        </div>
      </div>
    </footer>
  )
}
