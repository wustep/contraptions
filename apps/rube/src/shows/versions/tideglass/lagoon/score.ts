/**
 * Tideglass, for one hollow stone. Read across in eighths. Each entry is a landing, its pitch, the
 * time to the next landing and the height of the bridge above the water. Negative heights hang
 * *under* the pontoons. The wider bars at the two crossings leave room for both halves of the dive.
 */
export type Kind = 'lyre' | 'fan' | 'wheel' | 'comb' | 'bell' | 'skip' | 'nest'
type Beat = [kind: Kind, pitch: number, eighths: number, height: number]
interface Bar {
  eighth: number
  /** Bass, then the open voicing the vanes pick out. */
  chord: number[]
  beats: Beat[]
}

const lyre = (pitch: number, n: number, h: number): Beat => ['lyre', pitch, n, h]
const fan = (pitch: number, n: number, h: number): Beat => ['fan', pitch, n, h]
const wheel = (pitch: number, n: number, h: number): Beat => ['wheel', pitch, n, h]
const comb = (pitch: number, n: number, h: number): Beat => ['comb', pitch, n, h]
const bell = (pitch: number, n: number, h: number): Beat => ['bell', pitch, n, h]
const skip = (pitch: number, n: number): Beat => ['skip', pitch, n, 0]
const bar = (eighth: number, chord: number[], ...beats: Beat[]): Bar => ({ eighth, chord, beats })

const score = [
  // An opening fourth, a step, then the fall back to G. The second time the water supplies the turn.
  bar(.405, [39, 55, 62, 65, 70], fan(67, 4, 1), lyre(72, 3, 1.48), lyre(74, 2, 1.76), fan(70, 3, 1.18)),
  bar(.4, [32, 51, 58, 63, 67], lyre(67, 4, .94), skip(63, 3), skip(65, 2), lyre(60, 3, .66)),
  bar(.395, [36, 55, 58, 63, 74], fan(67, 3, 1.13), lyre(72, 3, 1.45), fan(74, 4, 1.02), lyre(75, 2, .76)),
  bar(.4, [34, 53, 60, 62, 68], lyre(74, 4, 1.18), skip(72, 3), skip(70, 2), fan(65, 3, .62)),

  // The round instruments. Three broad strokes against the twelve, then a quicker climb.
  bar(.385, [32, 55, 60, 63, 70], wheel(72, 4, 1.82), fan(75, 4, 1.26), wheel(79, 4, 2.04)),
  bar(.38, [43, 53, 58, 62, 67], comb(77, 2, 1.51), comb(74, 2, 1.95), comb(70, 3, 2.28), fan(67, 3, 1.8), lyre(65, 2, 1.33)),
  bar(.39, [41, 51, 56, 60, 67], fan(68, 3, 1.16), wheel(72, 4, 1.9), skip(75, 3), skip(79, 2)),
  bar(.4, [34, 53, 60, 63, 68], lyre(77, 4, .51), wheel(74, 8, 1.76)),

  // The answer in inversion, against the underneath of the same sea.
  bar(.444, [36, 51, 55, 62, 70], fan(63, 4, -1.45), bell(58, 4, -2.4), wheel(55, 4, -2.12)),
  bar(.46, [29, 48, 56, 63, 67], bell(60, 3, -1.36), bell(63, 3, -1.06), fan(67, 3, -1.62), bell(68, 3, -2.41)),
  bar(.43, [32, 55, 58, 60, 67], wheel(70, 4, -2.04), wheel(67, 4, -2.3), fan(63, 4, -1.4)),
  bar(.403, [34, 53, 60, 62, 68], lyre(65, 4, -1.04), fan(70, 8, -1.8)),

  // Sunset. The opening returns up an octave in a quicker metre, then unravels.
  bar(.36, [39, 55, 62, 65, 70], wheel(79, 4, 1.88), lyre(84, 2, 1.94), lyre(86, 2, 2.19), fan(82, 4, 1.68)),
  bar(.35, [32, 51, 58, 63, 67], skip(79, 3), skip(75, 2), lyre(77, 2, .59), lyre(72, 2, .96), fan(70, 3, 1.17)),
  bar(.345, [36, 55, 58, 63, 74], comb(67, 2, 1.39), comb(72, 2, 1.68), comb(74, 2, 1.94), wheel(75, 3, 2.14), fan(79, 3, 1.85)),
  bar(.355, [37, 53, 56, 63, 72], wheel(80, 4, 2.35), fan(77, 3, 1.44), lyre(75, 2, 1.12), lyre(72, 3, .93)),
  bar(.37, [32, 55, 60, 63, 70], fan(70, 4, 1.05), wheel(75, 4, 1.92), wheel(79, 4, 2.32)),
  bar(.39, [34, 53, 60, 62, 68], lyre(77, 3, 1.4), fan(74, 4, 1.13), skip(70, 3), skip(65, 2)),

  // A last low fourth. The wings stay open.
  bar(.425, [39, 55, 62, 65, 70], lyre(67, 4, .73), fan(72, 3, .98), lyre(74, 2, 1.12), lyre(70, 3, .87)),
  bar(.45, [39, 51, 58, 62, 67], ['nest', 67, 0, .86]),
]

export const landings = (() => {
  let t = .52
  return score.flatMap(({ eighth, chord, beats }, measure) => beats.map(([kind, pitch, n, height], i) => {
    const at = t
    t += n * eighth
    return { at, kind, pitch, height, chord, measure, downbeat: i === 0, eighth }
  }))
})()

export type Landing = typeof landings[number]
export const LAST = landings.at(-1)!.at
export const END = LAST + 12
