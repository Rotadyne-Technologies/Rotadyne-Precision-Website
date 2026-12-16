import Link from 'next/link'
import { navigation, primaryAction } from '@/lib/site'
import s from './inner.module.css'

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1}>
      <section className="section">
        <div className="wrap grid">
          <div className={s.colText}>
            <h1 className="head">This page is not here</h1>
            <p className="lead">The address may have changed when the site was rebuilt. These pages are:</p>
            <ul className={s.list}>
              <li>
                <Link href="/" className="link">
                  Home
                </Link>
              </li>
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={primaryAction.href} className="button">
              {primaryAction.label}
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
