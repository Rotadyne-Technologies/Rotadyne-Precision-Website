import { detailMap, worldMap } from './map-data'
import styles from './supply-map.module.css'

type Point = readonly [number, number]

/** A curved line from one point to another, bowed upward, ending in a small arrowhead. */
function arc(from: Point, to: Point, lift: number) {
  const mx = (from[0] + to[0]) / 2
  const my = (from[1] + to[1]) / 2 - lift
  // Tangent at the end of the quadratic curve, for the arrowhead.
  const tx = to[0] - mx
  const ty = to[1] - my
  const len = Math.hypot(tx, ty) || 1
  const ux = tx / len
  const uy = ty / len
  const size = 11
  const wing = 4.5
  const bx = to[0] - ux * size
  const by = to[1] - uy * size
  return {
    line: `M${from[0]} ${from[1]} Q${mx} ${my} ${bx} ${by}`,
    head: `M${to[0]} ${to[1]} L${bx - uy * wing} ${by + ux * wing} L${bx + uy * wing} ${by - ux * wing} Z`,
  }
}

/** World view: the works in Miraj and the export customers in the USA and Germany. */
export function WorldSupplyMap() {
  const p = worldMap.points
  const toUsa = arc(p.miraj, [p.usa[0] + 8, p.usa[1] + 4], 170)
  const toGermany = arc(p.miraj, [p.germany[0] + 6, p.germany[1] + 6], 90)
  return (
    <svg
      className={styles.world}
      viewBox={`0 0 ${worldMap.width} ${worldMap.height}`}
      role="img"
      aria-labelledby="world-map-title"
    >
      <title id="world-map-title">
        Map from the Rotadyne works in Miraj, India, to customers in the USA and Germany
      </title>
      <path d={worldMap.land} className={styles.land} />
      <g className={styles.routes} aria-hidden="true">
        <path d={toUsa.line} className={styles.route} />
        <path d={toUsa.head} className={styles.head} />
        <path d={toGermany.line} className={styles.route} />
        <path d={toGermany.head} className={styles.head} />
      </g>
      <g aria-hidden="true">
        <circle cx={p.usa[0]} cy={p.usa[1]} r="6" className={styles.customer} />
        <text x={p.usa[0]} y={p.usa[1] + 30} textAnchor="middle" className={styles.label}>
          USA
        </text>
        <circle cx={p.germany[0]} cy={p.germany[1]} r="6" className={styles.customer} />
        <text x={p.germany[0] - 14} y={p.germany[1] - 14} textAnchor="end" className={styles.label}>
          Germany
        </text>
        <circle cx={p.miraj[0]} cy={p.miraj[1]} r="13" className={styles.worksRing} />
        <circle cx={p.miraj[0]} cy={p.miraj[1]} r="7" className={styles.works} />
        <text x={p.miraj[0] - 22} y={p.miraj[1] + 34} textAnchor="end" className={`${styles.label} ${styles.labelStrong}`}>
          Miraj works
        </text>
      </g>
    </svg>
  )
}

/** Regional view: the works, customers in Pune and Aurangabad and, optionally, the nearest airports. */
export function RegionMap({ airports = false, className }: { airports?: boolean; className?: string }) {
  const p = detailMap.points
  const bar = detailMap.scale50km
  return (
    <svg
      className={className ? `${styles.region} ${className}` : styles.region}
      viewBox={`0 0 ${detailMap.width} ${detailMap.height}`}
      role="img"
      aria-labelledby={airports ? 'region-map-title-airports' : 'region-map-title'}
    >
      <title id={airports ? 'region-map-title-airports' : 'region-map-title'}>
        {airports
          ? 'Map of western Maharashtra showing the Rotadyne works in Miraj, Pune and Aurangabad, and the airports at Kolhapur, Belagavi, Pune and Mumbai'
          : 'Map of western Maharashtra showing the Rotadyne works in Miraj and customers in Pune and Aurangabad'}
      </title>
      <path d={detailMap.land} className={styles.land} />
      <text x="34" y="420" className={styles.sea}>
        Arabian Sea
      </text>

      <g aria-hidden="true">
        {airports ? (
          <>
            <Airport at={p.mumbaiAirport} label="Mumbai (BOM)" anchor="start" dx={14} dy={5} />
            <Airport at={p.kolhapurAirport} label="Kolhapur (KLH)" anchor="end" dx={-14} dy={5} />
            <Airport at={p.belagaviAirport} label="Belagavi (IXG)" anchor="start" dx={14} dy={5} />
          </>
        ) : null}

        <circle cx={p.pune[0]} cy={p.pune[1]} r="6" className={styles.customer} />
        <text x={p.pune[0] + 14} y={p.pune[1] + 22} className={styles.label}>
          {airports ? 'Pune, airport PNQ' : 'Pune'}
        </text>

        <circle cx={p.aurangabad[0]} cy={p.aurangabad[1]} r="6" className={styles.customer} />
        <text x={p.aurangabad[0] - 12} y={p.aurangabad[1] + 28} textAnchor="middle" className={styles.label}>
          Aurangabad
        </text>

        <circle cx={p.miraj[0]} cy={p.miraj[1]} r="13" className={styles.worksRing} />
        <circle cx={p.miraj[0]} cy={p.miraj[1]} r="7" className={styles.works} />
        <text x={p.miraj[0] + 20} y={p.miraj[1] + 6} className={`${styles.label} ${styles.labelStrong}`}>
          Miraj works
        </text>

        <g transform={`translate(${detailMap.width - 40 - bar} ${detailMap.height - 34})`}>
          <rect width={bar} height="5" className={styles.scale} />
          <rect width={bar / 2} height="5" className={styles.scaleAlt} />
          <text x={bar} y="-9" textAnchor="end" className={styles.scaleText}>
            50 km
          </text>
        </g>
      </g>
    </svg>
  )
}

function Airport({
  at,
  label,
  anchor,
  dx,
  dy,
}: {
  at: Point
  label: string
  anchor: 'start' | 'end'
  dx: number
  dy: number
}) {
  return (
    <g>
      <rect x={at[0] - 5.5} y={at[1] - 5.5} width="11" height="11" className={styles.airport} />
      <text x={at[0] + dx} y={at[1] + dy} textAnchor={anchor} className={styles.label}>
        {label}
      </text>
    </g>
  )
}
