import { mission, values, vision } from '@/lib/content'
import { MissionSymbol, valueSymbols, VisionSymbol } from './symbols'
import styles from './company-values.module.css'

const sentence = (lead: string, text: string) => `${lead} ${text.charAt(0).toLowerCase()}${text.slice(1)}`

/**
 * Vision, mission and values, in that order, each with its own drawn symbol.
 * On graphite the statements and the values sit on liquid glass panels.
 */
export function CompanyValues({
  tone = 'graphite',
  id = 'values-title',
}: {
  tone?: 'graphite' | 'paper'
  id?: string
}) {
  const dark = tone === 'graphite'
  const field = dark ? 'field-graphite on-graphite' : ''
  const glass = dark ? 'glass' : ''
  return (
    <section className={`section ${field} ${styles.section}`} data-tone={tone} data-light="b" aria-labelledby={id}>
      <div className="wrap">
        <h2 id={id} className={`head ${styles.title}`} data-reveal>
          Vision, mission and values
        </h2>

        <div className={styles.pair}>
          <article className={`${styles.statement} ${glass}`} data-reveal>
            <VisionSymbol />
            <h3 className="sr-only">Vision</h3>
            <p className={styles.statementText}>{sentence('Our vision is', vision)}</p>
          </article>

          <article className={`${styles.statement} ${glass}`} data-reveal style={{ ['--reveal-i' as string]: 1 }}>
            <MissionSymbol />
            <h3 className="sr-only">Mission</h3>
            <p className={styles.statementText}>{sentence('Our mission is', mission.statement)}</p>
            <dl className={styles.points}>
              {mission.points.map((point) => (
                <div key={point.title}>
                  <dt>{point.title}</dt>
                  <dd>{point.text}</dd>
                </div>
              ))}
            </dl>
          </article>
        </div>

        <h3 className={styles.valuesTitle} data-reveal>
          Values
        </h3>
        <ul className={`${styles.values} ${glass}`}>
          {values.map((value, index) => {
            const Symbol = valueSymbols[value.id]
            return (
              <li key={value.id} className={styles.value} data-reveal style={{ ['--reveal-i' as string]: index }}>
                <Symbol />
                <div>
                  <h4 className={styles.valueName}>{value.name}</h4>
                  <p className={styles.valueText}>{value.text}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
