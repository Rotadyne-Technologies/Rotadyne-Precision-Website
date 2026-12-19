import { company } from '@/lib/site'
import styles from './places.module.css'

/** Unit 1, Unit 2 and the Pune office, each with its own Google Maps link. */
export function Places({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const a = company.address
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const places = [
    {
      name: 'Works, Unit 1',
      lines: [a.street, `${a.locality} ${a.postalCode}, ${a.district} district`, `${a.region}, ${a.country}`],
      mapsUrl: company.mapsUrl,
      phones: company.phones,
    },
    { name: 'Works, Unit 2', lines: company.unit2.lines, mapsUrl: company.unit2.mapsUrl, phones: [] },
    {
      name: 'Business development office',
      lines: company.businessOffice.lines,
      mapsUrl: company.businessOffice.mapsUrl,
      phones: company.businessOffice.phones,
    },
  ] as const

  return (
    <ul className={styles.places}>
      {places.map((place) => (
        <li key={place.name} className={styles.place}>
          <Heading className={styles.name}>{place.name}</Heading>
          <address>
            {place.lines.map((line, i) => (
              <span key={line}>
                {line}
                {i < place.lines.length - 1 ? <br /> : null}
              </span>
            ))}
          </address>
          {place.phones.map((p) => (
            <a key={p.e164} className="link tabular" href={`tel:${p.e164}`}>
              {p.display}
            </a>
          ))}
          <a className="link" href={place.mapsUrl} target="_blank" rel="noopener noreferrer">
            Open in Google Maps<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
