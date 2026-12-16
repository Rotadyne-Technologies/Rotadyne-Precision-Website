import Link from 'next/link'
import type { ReactNode } from 'react'
import { operations, type Machine } from '@/lib/content'
import { certification, company, primaryAction } from '@/lib/site'
import styles from './blocks.module.css'

/** The opening of an inner page: one h1, a lead, and an optional aside on the right. */
export function PageIntro({
  title,
  lead,
  aside,
  id = 'page-title',
}: {
  title: string
  lead: ReactNode
  aside?: ReactNode
  id?: string
}) {
  return (
    <header className={`wrap grid ${styles.intro}`}>
      <h1 id={id} className={styles.introTitle}>
        {title}
      </h1>
      <div className={styles.introLead}>
        <p className="lead">{lead}</p>
      </div>
      {aside ? <div className={styles.introAside}>{aside}</div> : null}
    </header>
  )
}

/** A short list of key facts for a page intro's aside. */
export function IntroFacts({ facts }: { facts: readonly { label: string; value: ReactNode }[] }) {
  return (
    <dl className={styles.introFacts}>
      {facts.map((f) => (
        <div key={f.label}>
          <dt>{f.label}</dt>
          <dd>{f.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Links to the sections of a long page. */
export function JumpLinks({ links, label = 'On this page' }: { links: readonly { href: string; text: string }[]; label?: string }) {
  return (
    <nav aria-label={label} className={styles.jump}>
      <p className={styles.jumpLabel}>{label}</p>
      <ul>
        {links.map((l) => (
          <li key={l.href}>
            <a className="link" href={l.href}>
              {l.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** The register entry for the certificate, with a link to check it with the certification body. */
export function CertificateRecord({ tone = 'graphite' }: { tone?: 'graphite' | 'paper' }) {
  return (
    <div className={`${styles.certificate} ${tone === 'graphite' ? 'glass' : ''}`} data-tone={tone}>
      <h3 className={styles.certificateTitle}>Certificate record</h3>
      <dl className={styles.record}>
        <div>
          <dt>Standard</dt>
          <dd>{certification.primary.standard}</dd>
        </div>
        <div>
          <dt>Certification body</dt>
          <dd>{certification.body}</dd>
        </div>
        <div>
          <dt>Scope</dt>
          <dd>{certification.primary.scope}</dd>
        </div>
        <div>
          <dt>Reference</dt>
          <dd className="tabular">{certification.primary.reference}</dd>
        </div>
        <div>
          <dt>Also certified</dt>
          <dd>{certification.also.map((c) => c.standard).join(', ')}</dd>
        </div>
      </dl>
      <a className={`link ${styles.recordLink}`} href={certification.registerUrl} target="_blank" rel="noopener noreferrer">
        Check the certificate in the DQS register
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  )
}

/** The process route of a shaft as a route card: one row per operation, in order. */
export function RouteCard() {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <caption id="route-card-caption" className={styles.caption}>
          Example process route for a stepped shaft
        </caption>
        <thead>
          <tr>
            <th scope="col" className="tabular">
              Op.
            </th>
            <th scope="col">Operation</th>
            <th scope="col">Machines</th>
            <th scope="col">Produces</th>
          </tr>
        </thead>
        <tbody>
          {operations.map((op, index) => (
            <tr key={op.id}>
              <td className="tabular" data-label="Op.">
                {(index + 1) * 10}
              </td>
              <th scope="row">{op.name}</th>
              <td data-label="Machines">{op.machines}</td>
              <td data-label="Produces">{op.makes}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** The closing invitation on every inner page. */
export function EnquiryBand({ title = 'Discuss your component' }: { title?: string }) {
  return (
    <section className={`section field-graphite on-graphite ${styles.band}`} data-light="c" aria-labelledby="band-title">
      <div className={`wrap grid ${styles.bandGrid}`}>
        <h2 id="band-title" className={`head ${styles.bandTitle}`} data-reveal>
          {title}
        </h2>
        <div className={`${styles.bandBody} glass`} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
          <p className="lead">
            Send the drawing, the material and the quantity you expect each year. We reply by email or phone.
          </p>
          <div className={styles.bandActions}>
            <Link href={primaryAction.href} className="button">
              {primaryAction.label}
            </Link>
            <p className={styles.bandDirect}>
              <a className="link tabular" href={`tel:${company.phones[0].e164}`}>
                {company.phones[0].display}
              </a>
              <a className="link" href={`mailto:${company.email}`}>
                {company.email}
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

/** The machine list as a table: what each machine is, its capacity and how many there are. */
export function MachineTable({ machines, caption }: { machines: readonly Machine[]; caption: string }) {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <caption className={styles.caption}>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Machine</th>
            <th scope="col">Capacity</th>
            <th scope="col" className={`tabular ${styles.num}`}>
              Number
            </th>
          </tr>
        </thead>
        <tbody>
          {machines.map((machine) => (
            <tr key={machine.name}>
              <th scope="row">{machine.name}</th>
              <td data-label="Capacity">{machine.capacity}</td>
              <td className={`tabular ${styles.num}`} data-label="Number">
                {machine.count ?? '–'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Large figures with a short label under each, for tolerances, sizes and counts. */
export function Figures({ figures, className }: { figures: readonly { value: string; label: string }[]; className?: string }) {
  return (
    <dl className={[styles.figures, className].filter(Boolean).join(' ')}>
      {figures.map((figure) => (
        <div key={figure.label}>
          <dt>{figure.label}</dt>
          <dd>{figure.value}</dd>
        </div>
      ))}
    </dl>
  )
}
