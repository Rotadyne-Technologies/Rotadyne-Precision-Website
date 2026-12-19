import type { CSSProperties } from 'react'
import { operations } from '@/lib/content'
import { PartDrawing, type Annotation } from './part-drawing'
import { engineShaft, fuelBody, gearSubassembly, groundSleeve, shaftMarks as m } from './profiles'

const vars = (label: number, balloon: number) =>
  ({ '--dw-label': `${label}px`, '--dw-balloon': `${balloon}px` }) as CSSProperties

/** The hero: a close view of the shaft standing upright, the ground journal marked in red. */
export function HeroShaft({ className }: { className?: string }) {
  const annotations: Annotation[] = [
    { kind: 'label', at: 612, side: 'a', text: 'Turned diameter', short: 'Turned', reach: 72, shift: -10 },
    { kind: 'datum', at: 652, side: 'a', letter: 'B' },
    { kind: 'label', at: 694, side: 'b', text: 'Ground journal', short: 'Ground', reach: 72, shift: 12, emphasis: true },
    { kind: 'label', at: 818, side: 'a', text: 'Hobbed spline', short: 'Hobbed', reach: 72, shift: 10 },
  ]
  return (
    <PartDrawing
      id="hero-shaft"
      title="Drawing of a stepped engine shaft standing upright: a turned diameter, a ground journal marked in red, and a hobbed spline."
      profile={engineShaft}
      orientation="vertical"
      tone="dark"
      active="grinding"
      window={{ from: 560, to: 900 }}
      radialExtent={132}
      preserveAspectRatio="xMidYMid slice"
      annotations={annotations}
      className={className}
    />
  )
}

/** The whole shaft, lying flat, with a balloon for each operation that links to its description. */
export function RouteShaft({ className, tone = 'light' }: { className?: string; tone?: 'light' | 'dark' }) {
  const at: Record<string, { at: number; side: 'a' | 'b'; shift?: number }> = {
    centres: { at: 3, side: 'b', shift: 10 },
    turning: { at: m.collar, side: 'a' },
    hobbing: { at: m.spline, side: 'a' },
    milling: { at: m.keyway, side: 'a' },
    grinding: { at: m.journalB, side: 'b' },
  }
  // Each balloon carries its operation number (Op 10 to Op 50), as on the route card. Inspection is an
  // activity, not a feature of the shaft, so it has no balloon.
  const annotations: Annotation[] = operations.flatMap((op, index) => {
    if (op.feature === 'inspection') return []
    const spot = at[op.feature] ?? { at: 0, side: 'a' as const }
    const number = String((index + 1) * 10)
    return [
      {
        kind: 'balloon' as const,
        at: spot.at,
        side: spot.side,
        shift: spot.shift,
        number,
        label: `Op ${number}: ${op.name}`,
        href: `#${op.id}`,
        feature: op.feature,
        reach: 70,
      },
    ]
  })
  return (
    <PartDrawing
      id="route-shaft"
      title="Drawing of a stepped engine shaft. Balloons carry the operation number of the feature each operation produces."
      profile={engineShaft}
      tone={tone}
      interactive
      radialExtent={92}
      window={{ from: -24, to: 952 }}
      annotations={annotations}
      balloonRadius={14}
      className={className}
      style={vars(9, 15)}
    />
  )
}

const FAMILY_ASPECT = 2.4

/** Fits a profile into a window with a shared aspect ratio, so every family drawing sits at one size. */
function frame(length: number, rMax: number, centre = length / 2, extent = rMax * 1.22) {
  const half = extent * FAMILY_ASPECT
  return { window: { from: centre - half, to: centre + half }, radialExtent: extent }
}

/** One illustration per component family, all drawn in the same language and at one aspect ratio. */
export function FamilyDrawing({ family, className }: { family: string; className?: string }) {
  switch (family) {
    case 'engine-shafts': {
      // The whole shaft: it is long, so it sits thin in the shared frame, like a general view.
      const f = frame(928, 42, 464, (928 + 48) / (2 * FAMILY_ASPECT))
      return (
        <PartDrawing
          id={`family-${family}`}
          title="Illustration of a stepped engine shaft with turned, ground and splined diameters"
          profile={engineShaft}
          tone="light"
          window={f.window}
          radialExtent={f.radialExtent}
          className={className}
        />
      )
    }
    case 'fuel-injection': {
      const f = frame(120, 23)
      return (
        <PartDrawing
          id={`family-${family}`}
          title="Illustration of a threaded fuel-system body with a hexagon, drawn in half-section to show its bore"
          profile={fuelBody}
          tone="light"
          section
          window={f.window}
          radialExtent={f.radialExtent}
          className={className}
        />
      )
    }
    case 'turned': {
      const f = frame(124, 33)
      return (
        <PartDrawing
          id={`family-${family}`}
          title="Illustration of a flanged sleeve with a ground outside diameter, drawn in half-section"
          profile={groundSleeve}
          tone="light"
          section
          window={f.window}
          radialExtent={f.radialExtent}
          className={className}
        />
      )
    }
    case 'machined': {
      const f = frame(224, 48)
      return (
        <PartDrawing
          id={`family-${family}`}
          title="Illustration of a short shaft carrying a gear and collar, as a machined subassembly"
          profile={gearSubassembly}
          tone="light"
          window={f.window}
          radialExtent={f.radialExtent}
          className={className}
        />
      )
    }
    default:
      return null
  }
}
