import { COMPASS, ENTRIES, LINES, LOW, THREADS, VOICES } from './music'
import { clamp } from './calc'

/**
 * The cloth, drafted. A column a thread, a row a sixteenth of the fugue, from its first bar at the foot to its last at
 * the head. Across, the threads are the keyboard: C at an axis, c‴ forty-eight threads off, and back, so the 288
 * threads the prelude hangs are the compass six times over, three mirrored pairs. A note is woven where its key is, for
 * as long as it is held, as a leaf that swells and closes; a voice is a stem, since its weft runs on from each note to
 * the next. The subject is madder wherever it sounds; the rest of each voice is that voice's indigo.
 *
 * It is the whole fugue and nothing else: no cell is drawn for looks.
 */

/** Plain rows before the fugue's first bar and after its last. */
export const HEAD = 16
export const FOOT = 14
export const BARS = 27
export const ROWS = HEAD + BARS * 16 + FOOT

/** Cells: 0 the plain linen, 1 to 4 the voices from the bass up, 5 the subject. */
export const SUBJECT = 5
export const cells = new Uint8Array(THREADS * ROWS)

/** The columns a key is at: three axes, and either side of each. */
export function columnsOf(p: number): number[] {
  const x = p - LOW
  const out: number[] = []
  for (let k = 0; k < THREADS / (2 * COMPASS); k++) {
    out.push((k * 2 * COMPASS + x) % THREADS)
    if (x > 0 && x < COMPASS) out.push((k * 2 * COMPASS - x + THREADS) % THREADS)
  }
  return out
}

/** Which bar of the fugue a row belongs to: the row a beat is woven at. */
export const rowOf = (beat: number): number => HEAD + Math.round(beat * 4)

function put(row: number, x: number, id: number): void {
  if (row < 0 || row >= ROWS || x < 0 || x > COMPASS) return
  for (const c of columnsOf(x + LOW)) cells[row * THREADS + c] = id
}

for (const pass of ['voices', 'subject'] as const) {
  VOICES.forEach((v, k) => {
    const line = LINES[v].filter((n) => !n.grace)
    line.forEach((n, i) => {
      const own = n.entry === undefined ? k + 1 : SUBJECT
      const next = line[i + 1]
      const a = rowOf(n.beat)
      const written = next ? next.beat : BARS * 4
      // A voice's own rests are left open: a note runs to where its key came up, and to the next note if it reached it.
      const secondsHeld = n.end - n.t
      const secondsToNext = next ? next.t - n.t : secondsHeld
      const share = next ? clamp(secondsHeld / secondsToNext + 0.16) : 1
      const beats = share > 0.7 ? written - n.beat : Math.max(0.25, Math.round((written - n.beat) * share * 4) / 4)
      const b = Math.max(a + 1, rowOf(n.beat + beats))
      const x = n.p - LOW
      if ((pass === 'subject') === (own === SUBJECT)) {
        const len = b - a
        // A long note is a stem that thickens, not a tower.
        const swell = (len < 2 ? 0.5 : len > 20 ? 0.8 : 1.6) * (0.6 + 0.8 * clamp((n.v - 0.32) / 0.3))
        for (let r = a; r < b; r++) {
          const f = (r - a + 0.35) / len
          const w = 0.9 + swell * Math.sin(Math.PI * f ** 0.7)
          for (let d = -2; d <= 2; d++) if (Math.abs(d) < w - 0.4) put(r, x + d, own)
        }
      }
      // The weft's run to the next note, in the row that note begins.
      if (next && share > 0.7) {
        const id = own === SUBJECT && next.entry !== undefined ? SUBJECT : k + 1
        if ((pass === 'subject') === (id === SUBJECT)) {
          const r = rowOf(next.beat)
          for (let q = Math.min(x, next.p - LOW) + 1; q < Math.max(x, next.p - LOW); q++) put(r, q, id)
        }
      }
    })
  })
}

export const SUBJECT_ROWS = ENTRIES.map((e) => rowOf(e.beat))
