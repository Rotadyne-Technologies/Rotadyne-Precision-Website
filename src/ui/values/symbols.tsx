import type { ValueKey } from '@/lib/content'
import styles from './company-values.module.css'

/**
 * Symbols for the vision, mission and values, drawn like the rest of the site:
 * ink lines on a 64-unit grid, one red element, and thin dash-dot construction lines.
 */

type SymbolProps = { className?: string }

function Frame({ className, children }: SymbolProps & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 64 64" className={[styles.symbol, className].filter(Boolean).join(' ')} aria-hidden="true" focusable="false">
      {children}
    </svg>
  )
}

/** A gear outline: trapezoidal teeth between a root and a tip circle. */
function gearPath(cx: number, cy: number, tip: number, root: number, teeth: number, phase = 0) {
  const step = (Math.PI * 2) / teeth
  const points: string[] = []
  for (let i = 0; i < teeth; i++) {
    const a = phase + i * step
    const corners = [
      [root, a - step * 0.5],
      [root, a - step * 0.28],
      [tip, a - step * 0.16],
      [tip, a + step * 0.16],
      [root, a + step * 0.28],
    ] as const
    for (const [r, angle] of corners) {
      points.push(`${(cx + r * Math.cos(angle)).toFixed(2)} ${(cy + r * Math.sin(angle)).toFixed(2)}`)
    }
  }
  return `M${points.join(' L')}Z`
}

/** Vision: a target, the point everything is aimed at. */
export function VisionSymbol({ className }: SymbolProps) {
  return (
    <Frame className={className}>
      <path className={styles.guide} d="M4 32H60M32 4V60" />
      <circle className={styles.line} cx="32" cy="32" r="19" />
      <circle className={styles.line} cx="32" cy="32" r="10" />
      <path className={styles.line} d="M32 9V13M32 51V55M9 32H13M51 32H55" />
      <circle className={styles.accentFill} cx="32" cy="32" r="4.5" />
    </Frame>
  )
}

/** Mission: a part held between the jaws of a caliper, made and measured to the drawing. */
export function MissionSymbol({ className }: SymbolProps) {
  return (
    <Frame className={className}>
      <path className={styles.guide} d="M4 38H60" />
      <rect className={styles.line} x="6" y="12" width="52" height="9" rx="1" />
      <path className={styles.line} d="M12 21V48L18 43V21" />
      <path className={styles.line} d="M38 9V24H48V9Z" />
      <path className={styles.line} d="M42 24V48L36 43V24" />
      <path className={styles.thin} d="M14 12V15.5M19 12V15.5M24 12V17M29 12V15.5M34 12V15.5" />
      <rect className={styles.accentFill} x="18.5" y="31" width="17" height="14" />
    </Frame>
  )
}

/** Integrity and excellence: a spirit level, true and square. */
function IntegritySymbol({ className }: SymbolProps) {
  return (
    <Frame className={className}>
      <path className={styles.guide} d="M4 50H60" />
      <rect className={styles.line} x="6" y="22" width="52" height="20" rx="2.5" />
      <rect className={styles.line} x="21" y="27" width="22" height="10" rx="5" />
      <path className={styles.thin} d="M28 25V27M36 25V27M28 37V39M36 37V39" />
      <circle className={styles.accentFill} cx="32" cy="32" r="3.2" />
      <path className={styles.line} d="M32 46L28 50H36Z" />
    </Frame>
  )
}

/** Inclusion and responsibility: a leaf inside a circle that takes everyone in. */
function InclusionSymbol({ className }: SymbolProps) {
  return (
    <Frame className={className}>
      <circle className={styles.guide} cx="32" cy="32" r="26" />
      <path className={styles.line} d="M32 52C19 44 17 26 32 11C47 26 45 44 32 52Z" />
      <path className={styles.accentLine} d="M32 52V19" />
      <path className={styles.thin} d="M32 41L24.5 34M32 33L39 26.5M32 46.5L38.5 40.5" />
    </Frame>
  )
}

/** Being proactive: a stopwatch, with the time already won marked in red. */
function ProactiveSymbol({ className }: SymbolProps) {
  return (
    <Frame className={className}>
      <path className={styles.guide} d="M32 14V58M10 36H54" />
      <path className={styles.accentFill} d="M32 36V19A17 17 0 0 1 46.7 27.5Z" />
      <circle className={styles.line} cx="32" cy="36" r="17" />
      <path className={styles.line} d="M28 9H36M32 9V19M46 20L49.5 16.5" />
      <path className={styles.line} d="M32 36L40.5 27.5" />
      <circle className={styles.dot} cx="32" cy="36" r="2" />
    </Frame>
  )
}

/** Continuous improvement: steps rising like the diameters of a stepped shaft. */
function ImprovementSymbol({ className }: SymbolProps) {
  return (
    <Frame className={className}>
      <path className={styles.guide} d="M4 54H60" />
      <path className={styles.line} d="M8 54V46H20V38H32V30H44V22H56V54" />
      <path className={styles.accentLine} d="M10 37L43 11" />
      <path className={styles.accentFill} d="M47.5 7.5L45.5 16L39.5 9.5Z" />
    </Frame>
  )
}

/** Teamwork and collaboration: two gears that only turn together. */
function TeamworkSymbol({ className }: SymbolProps) {
  return (
    <Frame className={className}>
      <path className={styles.guide} d="M6 39H42M24 21V57M30 25.8H55M42.1 13V38.5" />
      <path className={styles.line} d={gearPath(24, 39, 15, 11.5, 10, 0)} />
      <circle className={styles.line} cx="24" cy="39" r="4" />
      <path className={styles.accentFill} d={gearPath(42.1, 25.8, 10.5, 7.8, 8, 0.55)} />
      <circle className={styles.hole} cx="42.1" cy="25.8" r="2.6" />
    </Frame>
  )
}

export const valueSymbols: Record<ValueKey, (props: SymbolProps) => React.JSX.Element> = {
  integrity: IntegritySymbol,
  inclusion: InclusionSymbol,
  proactive: ProactiveSymbol,
  improvement: ImprovementSymbol,
  teamwork: TeamworkSymbol,
}
