import styles from './film.module.css'

/**
 * Plan view of angular plunge grinding, drawn like the rest of the site. The wheel is set at an
 * angle to the shaft, plunges into the corner and grinds the diameter and the shoulder face in one
 * movement, while an in-process gauge reads the diameter down to size. Loops; still under reduced motion.
 */

const AXIS_Y = 270
const LARGE_R = 95
const SMALL_R = 58
const SHOULDER_X = 420

// Steel tones, light from above: one flat band each, like the other drawings.
const STEEL = ['#4a5056', '#61686e', '#7c838a', '#9da4aa', '#c3c8cc']
const SHARES = [0.14, 0.2, 0.26, 0.22, 0.18]
const ORDER = [3, 4, 2, 1, 0]

function bands(x: number, width: number, radius: number) {
  const top = AXIS_Y - radius
  const height = radius * 2
  let y = top
  return SHARES.map((share, i) => {
    const h = height * share
    const band = <rect key={i} x={x} y={y} width={width} height={h} fill={STEEL[ORDER[i] ?? 0]} />
    y += h
    return band
  })
}

// The wheel: a slab whose axis rises at 30 degrees, with its working corner dressed square
// to the shaft so one flank meets the diameter and the other the shoulder face.
const C = [SHOULDER_X, AXIS_Y - SMALL_R] as const // the corner it grinds
const D = [C[0] + 140, C[1]] as const
const E = [C[0], C[1] - 30] as const
const U = [Math.cos(Math.PI / 6), -Math.sin(Math.PI / 6)] as const
const A = 230
const B = A + ((D[0] - E[0]) * U[0] + (D[1] - E[1]) * U[1])
const F = [D[0] + A * U[0], D[1] + A * U[1]] as const
const G = [E[0] + B * U[0], E[1] + B * U[1]] as const
const wheel = [E, C, D, F, G].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')

const sparks = [
  { x2: -120, y2: -34, delay: 0 },
  { x2: -150, y2: -8, delay: 0.12 },
  { x2: -96, y2: -58, delay: 0.24 },
  { x2: -168, y2: -24, delay: 0.06 },
  { x2: -110, y2: 4, delay: 0.3 },
  { x2: -136, y2: -46, delay: 0.18 },
  { x2: -82, y2: -20, delay: 0.36 },
]

const readings = ['+0.020', '+0.006', '+0.001', '0.000']

export function AngularGrinding({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 800 480"
      className={[styles.drawing, className].filter(Boolean).join(' ')}
      role="img"
      aria-labelledby="angular-grinding-title"
    >
      <title id="angular-grinding-title">
        Illustration of angular plunge grinding: a grinding wheel set at an angle to a stepped shaft grinds the
        diameter and the shoulder face in one plunge, while an in-process gauge reads the diameter down to size.
      </title>
      <defs>
        <pattern id="ag-grain" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
          <rect width="12" height="12" fill="#3d4348" />
          <circle cx="3" cy="3" r="1.3" fill="#8b9197" />
          <circle cx="9" cy="8" r="1" fill="#6c7378" />
          <circle cx="6" cy="11" r="0.8" fill="#a3a9ae" />
        </pattern>
        <clipPath id="ag-wheel-clip">
          <polygon points={wheel} />
        </clipPath>
      </defs>

      {/* Work axis */}
      <path className={styles.axis} d={`M30 ${AXIS_Y}H770`} />

      {/* The shaft: a large diameter, the shoulder, and the smaller diameter being ground */}
      <g className={styles.shaft}>
        {bands(70, SHOULDER_X - 70, LARGE_R)}
        {bands(SHOULDER_X, 300, SMALL_R)}
        <path
          className={styles.outline}
          d={`M70 ${AXIS_Y - LARGE_R}H${SHOULDER_X}V${AXIS_Y - SMALL_R}H${SHOULDER_X + 300}V${AXIS_Y + SMALL_R}H${SHOULDER_X}V${AXIS_Y + LARGE_R}H70Z`}
        />
        <path className={styles.rotation} d="M52 214A60 60 0 0 0 52 326" />
        <path className={styles.rotationHead} d="M52 326l-7-11h14z" />
      </g>

      {/* The faces this operation produces, marked in red as they are ground */}
      <rect className={styles.ground} x={SHOULDER_X} y={AXIS_Y - SMALL_R} width="140" height="9" />
      <rect className={styles.ground} x={SHOULDER_X - 9} y={AXIS_Y - LARGE_R} width="9" height={LARGE_R - SMALL_R} />

      {/* Sparks leave the corner while the wheel is cutting */}
      <g className={styles.sparks} transform={`translate(${C[0] + 8} ${C[1] + 2})`}>
        {sparks.map((s, i) => (
          <line key={i} className={styles.spark} x1="0" y1="0" x2={s.x2} y2={s.y2} style={{ animationDelay: `${s.delay}s` }} />
        ))}
      </g>

      {/* The wheel, set at an angle, with its grain moving as it turns */}
      <g className={styles.wheel}>
        <g clipPath="url(#ag-wheel-clip)">
          <g className={styles.grain}>
            <rect x="360" y="-40" width="480" height="300" fill="url(#ag-grain)" />
          </g>
        </g>
        <polygon className={styles.wheelEdge} points={wheel} />
        <path className={styles.wheelAxis} d="M528 175L790 24" />
      </g>

      {/* The angle between the wheel and the shaft, between its edge and the ground diameter */}
      <path
        className={styles.arc}
        d={`M${D[0] + 80} ${D[1]}A80 80 0 0 0 ${(D[0] + 80 * U[0]).toFixed(1)} ${(D[1] + 80 * U[1]).toFixed(1)}`}
      />

      {/* In-process gauge on the diameter being ground */}
      <g className={styles.gauge}>
        <path className={styles.gaugeArm} d={`M490 ${AXIS_Y + SMALL_R}V360`} />
        <rect className={styles.gaugeBody} x="430" y="360" width="120" height="42" rx="3" />
        {readings.map((reading, i) => (
          <text key={reading} className={`${styles.reading} ${styles[`reading${i}`] ?? ''}`} x="490" y="388" textAnchor="middle">
            {reading}
          </text>
        ))}
      </g>

      {/* Labels */}
      <g className={styles.labels}>
        <text x="300" y="92" textAnchor="end">
          Grinding wheel
        </text>
        <path d="M308 88L466 150" />
        <text x="96" y="140">Diameter and shoulder face,</text>
        <text x="96" y="160">ground in one plunge</text>
        <path d="M304 156L410 204" />
        <text x="652" y="200">Wheel at an angle</text>
        <text x="566" y="388">In-process gauge</text>
      </g>
    </svg>
  )
}
