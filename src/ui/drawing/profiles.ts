import type { Profile } from './geometry'

/*
 * Illustrative part profiles. Units are drawing units, not millimetres:
 * these drawings show the kind of part Rotadyne makes, never a customer's part,
 * so they carry no real dimensions or tolerances.
 */

/** A stepped diesel engine shaft with thread, journals, keyway, cross hole and spline. Length 928. */
export const engineShaft: Profile = {
  centres: [true, true],
  segments: [
    { len: 34, d: 44, kind: 'plain', feature: 'turning', chamfer: [4, 0] },
    { len: 70, d: 52, kind: 'thread', feature: 'turning', chamfer: [3, 0], pitch: 6 },
    { len: 10, d: 44, kind: 'groove', feature: 'turning' },
    { len: 112, d: 64, kind: 'journal', feature: 'grinding', chamfer: [2, 2] },
    { len: 30, d: 84, kind: 'collar', feature: 'turning', chamfer: [3, 3] },
    {
      len: 300,
      d: 74,
      kind: 'plain',
      feature: 'turning',
      keyway: { at: 60, len: 140, w: 18 },
      holes: [{ at: 250, d: 12 }],
    },
    { len: 70, d: 70, kind: 'plain', feature: 'turning', chamfer: [2, 0] },
    { len: 112, d: 64, kind: 'journal', feature: 'grinding', chamfer: [2, 2] },
    { len: 10, d: 52, kind: 'groove', feature: 'turning' },
    { len: 150, d: 58, kind: 'spline', feature: 'hobbing', teeth: 22, chamfer: [2, 3] },
    { len: 30, d: 40, kind: 'plain', feature: 'turning', chamfer: [0, 4] },
  ],
}

/** Axial positions on the engine shaft, for annotations. */
export const shaftMarks = {
  leftEnd: 0,
  thread: 69,
  journalA: 170,
  collar: 241,
  keyway: 386,
  crossHole: 506,
  step: 591,
  journalB: 682,
  spline: 823,
  rightEnd: 928,
} as const

/** A threaded, hexagon-bodied fuel-system part with a stepped bore, drawn in half-section. Length 120. */
export const fuelBody: Profile = {
  segments: [
    { len: 26, d: 30, kind: 'thread', pitch: 3, bore: 12, chamfer: [2, 0] },
    { len: 8, d: 24, kind: 'groove', bore: 12 },
    { len: 22, d: 46, kind: 'hex', bore: 12, chamfer: [3, 3] },
    { len: 34, d: 32, kind: 'plain', bore: 16 },
    { len: 30, d: 38, kind: 'thread', pitch: 3.5, bore: 22, chamfer: [0, 2] },
  ],
}

/** A flanged sleeve with a ground outside diameter, drawn in half-section. Length 124. */
export const groundSleeve: Profile = {
  segments: [
    { len: 16, d: 66, kind: 'collar', bore: 40, chamfer: [2, 2] },
    { len: 70, d: 52, kind: 'journal', bore: 40, chamfer: [0, 2] },
    { len: 8, d: 46, kind: 'groove', bore: 40 },
    { len: 30, d: 52, kind: 'plain', bore: 40, chamfer: [0, 2] },
  ],
}

/** A short shaft carrying a gear and collar: a machined subassembly. Length 224. */
export const gearSubassembly: Profile = {
  centres: [true, true],
  segments: [
    { len: 40, d: 30, kind: 'plain', chamfer: [2, 0] },
    { len: 50, d: 36, kind: 'journal' },
    { len: 28, d: 96, kind: 'spline', teeth: 30, chamfer: [3, 3] },
    { len: 16, d: 52, kind: 'collar', chamfer: [0, 2] },
    { len: 70, d: 36, kind: 'plain', keyway: { at: 15, len: 40, w: 10 } },
    { len: 20, d: 28, kind: 'thread', pitch: 3, chamfer: [0, 2] },
  ],
}
