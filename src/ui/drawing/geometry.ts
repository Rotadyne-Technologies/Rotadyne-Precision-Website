import type { FeatureKey } from '@/lib/content'

export type SegmentKind = 'plain' | 'journal' | 'thread' | 'spline' | 'groove' | 'collar' | 'hex'

export type Segment = {
  len: number
  d: number
  kind?: SegmentKind
  feature?: FeatureKey
  /** Chamfer size at the left and right end of the segment. */
  chamfer?: readonly [number, number]
  keyway?: { at: number; len: number; w: number }
  holes?: readonly { at: number; d: number }[]
  /** Inner diameter, for hollow parts drawn in half-section. */
  bore?: number
  teeth?: number
  pitch?: number
}

export type Profile = {
  segments: readonly Segment[]
  /** Draw centre holes at the left and right ends. */
  centres?: readonly [boolean, boolean]
}

export type PlacedSegment = Segment & { x0: number; x1: number; r: number; index: number }

export type PlacedProfile = {
  segments: PlacedSegment[]
  length: number
  rMax: number
}

export function place(profile: Profile): PlacedProfile {
  let x = 0
  let rMax = 0
  const segments = profile.segments.map((segment, index) => {
    const placed: PlacedSegment = { ...segment, x0: x, x1: x + segment.len, r: segment.d / 2, index }
    x += segment.len
    rMax = Math.max(rMax, placed.r)
    return placed
  })
  return { segments, length: x, rMax }
}

/** Radius of the part at an axial position (0 outside the part). */
export function radiusAt(placed: PlacedProfile, x: number): number {
  const segment = placed.segments.find((s) => x >= s.x0 && x <= s.x1)
  return segment ? segment.r : 0
}

const round = (n: number) => Math.round(n * 100) / 100

/** Outline of the whole part, traced along the top edge and back along the bottom. */
export function silhouettePath(placed: PlacedProfile): string {
  const top: [number, number][] = []
  for (const s of placed.segments) {
    const [cl, cr] = s.chamfer ?? [0, 0]
    top.push([s.x0, -s.r + cl], [s.x0 + cl, -s.r], [s.x1 - cr, -s.r], [s.x1, -s.r + cr])
  }
  const bottom = top.map(([px, py]) => [px, -py] as [number, number]).reverse()
  const points = [...top, ...bottom]
  return (
    points.map(([px, py], i) => `${i === 0 ? 'M' : 'L'}${round(px)} ${round(py)}`).join(' ') + ' Z'
  )
}

/** Outline of a single segment, chamfers included. */
export function segmentPath(s: PlacedSegment): string {
  const [cl, cr] = s.chamfer ?? [0, 0]
  const pts: [number, number][] = [
    [s.x0, -s.r + cl],
    [s.x0 + cl, -s.r],
    [s.x1 - cr, -s.r],
    [s.x1, -s.r + cr],
    [s.x1, s.r - cr],
    [s.x1 - cr, s.r],
    [s.x0 + cl, s.r],
    [s.x0, s.r - cl],
  ]
  return pts.map(([px, py], i) => `${i === 0 ? 'M' : 'L'}${round(px)} ${round(py)}`).join(' ') + ' Z'
}

/**
 * Flat tone bands for a lit cylinder, from the top edge (t = -1) to the bottom
 * edge (t = 1). Each band names a step in the palette: 0 is the darkest.
 */
export const cylinderBands: readonly { from: number; to: number; step: number }[] = [
  { from: -1, to: -0.8, step: 3 },
  { from: -0.8, to: -0.46, step: 5 },
  { from: -0.46, to: -0.08, step: 4 },
  { from: -0.08, to: 0.36, step: 3 },
  { from: 0.36, to: 0.72, step: 2 },
  { from: 0.72, to: 1, step: 1 },
]

/** Three visible faces of a hexagon seen across its corners. */
export const hexBands: readonly { from: number; to: number; step: number }[] = [
  { from: -1, to: -0.5, step: 4 },
  { from: -0.5, to: 0.5, step: 3 },
  { from: 0.5, to: 1, step: 1 },
]

/** Bands for the inside of a bore seen in section: lit from above, so the far wall is darker at the top. */
export const boreBands: readonly { from: number; to: number; step: number }[] = [
  { from: 0, to: 0.3, step: 1 },
  { from: 0.3, to: 0.7, step: 2 },
  { from: 0.7, to: 1, step: 3 },
]

export function stepAt(t: number): number {
  const band = cylinderBands.find((b) => t >= b.from && t < b.to)
  return band ? band.step : 1
}

/** Radial positions of spline tooth edges on the visible half, from top to bottom. */
export function splineEdges(r: number, teeth: number): number[] {
  const visible = Math.max(4, Math.round(teeth / 2))
  const edges: number[] = []
  for (let k = 0; k <= visible * 2; k++) {
    const theta = (k / (visible * 2)) * Math.PI
    edges.push(-r * Math.cos(theta))
  }
  return edges
}

export type Orientation = 'horizontal' | 'vertical'

/** Maps part coordinates (x along the axis, y radial) to drawing coordinates. */
export function mapper(orientation: Orientation) {
  return orientation === 'horizontal'
    ? (x: number, y: number): [number, number] => [x, y]
    : (x: number, y: number): [number, number] => [y, x]
}
