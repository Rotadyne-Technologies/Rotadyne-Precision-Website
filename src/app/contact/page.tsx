import type { Metadata } from 'next'
import { company, travel } from '@/lib/site'
import { PageIntro } from '@/ui/blocks'
import { Draft } from '@/ui/draft'
import { RegionMap } from '@/ui/map/supply-map'
import { PageTransition } from '@/ui/page-transition'
import { EnquiryForm } from './enquiry-form'
import s from '../inner.module.css'

export const metadata: Metadata = {
  title: 'Request a Quote',
  description:
    'Send a drawing and a few details to request a quotation for precision machined components from Rotadyne, Miraj, India.',
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  const a = company.address
  return (
    <PageTransition>
      <main id="main" tabIndex={-1}>
        <PageIntro
          title="Request a quote"
          lead="Send the drawing and a few details about the part. We reply by email or phone."
        />

        <section className="section" aria-label="Enquiry form and contact details" style={{ paddingTop: 0 }}>
          <div className={`wrap grid ${s.contactGrid}`}>
            <div className={s.formCol}>
              <p className={s.confidential}>
                <strong>Confidential.</strong> Drawings are used only for quoting, and we sign your NDA on request.
              </p>
              <EnquiryForm />
            </div>

            <aside className={s.contactAside} aria-label="Contact details and directions">
              <div className={s.asideBlock}>
                <h2>Call or email</h2>
                {company.phones.map((p) => (
                  <a key={p.e164} className="link tabular" href={`tel:${p.e164}`}>
                    {p.display}
                  </a>
                ))}
                <a className="link" href={`mailto:${company.email}`}>
                  {company.email}
                </a>
                <Draft>add office hours and the name of the person who answers enquiries.</Draft>
              </div>

              <div className={s.asideBlock}>
                <h2>Works, Unit 1</h2>
                <address>
                  {a.street}
                  <br />
                  {a.locality} {a.postalCode}, {a.district} district
                  <br />
                  {a.region}, {a.country}
                </address>
                <a className="link" href={company.mapsUrl} target="_blank" rel="noopener noreferrer">
                  Open in Google Maps<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>

              <div className={s.asideBlock}>
                <h2>Works, Unit 2</h2>
                <address>
                  {company.unit2.lines.map((line, i) => (
                    <span key={line}>
                      {line}
                      {i < company.unit2.lines.length - 1 ? <br /> : null}
                    </span>
                  ))}
                </address>
                <a className="link" href={company.unit2.mapsUrl} target="_blank" rel="noopener noreferrer">
                  Open in Google Maps<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>

              <div className={s.asideBlock}>
                <h2>Business development office</h2>
                <address>
                  {company.businessOffice.lines.map((line, i) => (
                    <span key={line}>
                      {line}
                      {i < company.businessOffice.lines.length - 1 ? <br /> : null}
                    </span>
                  ))}
                </address>
                {company.businessOffice.phones.map((p) => (
                  <a key={p.e164} className="link tabular" href={`tel:${p.e164}`}>
                    {p.display}
                  </a>
                ))}
                <a className="link" href={company.businessOffice.mapsUrl} target="_blank" rel="noopener noreferrer">
                  Open in Google Maps<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>

              <div className={s.asideBlock}>
                <h2>Nearest airports</h2>
                <ul className={s.travel}>
                  {travel.airports.map((airport) => (
                    <li key={airport.code}>
                      <span className={s.travelName}>
                        {airport.name} <span className="tabular">({airport.code})</span>
                      </span>
                      <span className={s.travelDistance}>{airport.road}</span>
                      <span className={s.travelNote}>{airport.note}</span>
                    </li>
                  ))}
                  <li>
                    <span className={s.travelName}>
                      {travel.rail.name} <span className="tabular">({travel.rail.code})</span>
                    </span>
                    <span className={s.travelDistance}>In Miraj</span>
                    <span className={s.travelNote}>Railway junction</span>
                  </li>
                </ul>
                <p className="small muted">Road distances from Miraj are approximate. Check current flights with the airlines.</p>
              </div>

              <figure className={s.mapFrame}>
                <RegionMap airports />
              </figure>
            </aside>
          </div>
        </section>
      </main>
    </PageTransition>
  )
}
