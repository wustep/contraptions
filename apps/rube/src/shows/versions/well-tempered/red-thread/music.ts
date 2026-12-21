import plan from '../../../../../../../scripts/shows/plans/red-thread-performance.json'

/**
 * The music as the machine reads it. The recording was made from these notes (`scripts/shows/red-thread-render.py`), so
 * nothing here was measured: each `t` is when a hammer lands in the file, in show seconds.
 *
 * Two pieces, two uses. The prelude is a list of 288 threads: every figure of it is played twice but the last two, so
 * its first times, in order, are the threads it hangs (32 bars of eight notes, two of sixteen), and its second times
 * pluck the same threads again. The fugue is four voices on the compass Bach wrote them for, C to c‴.
 */

export interface Note {
  t: number
  /** When its key comes up. */
  end: number
  p: number
  /** Velocity, 0 to 1. */
  v: number
  beat: number
  /** Which entry of the subject it belongs to, and its place in it. */
  entry?: number
  nth?: number
  /** One of the quick notes of an ornament, before the note itself. */
  grace?: boolean
}

interface Row { t: number; e: number; p: number; v: number; k: string; b: number; entry?: number; nth?: number; grace?: number }
const read = (r: Row): Note => ({ t: r.t, end: r.e, p: r.p, v: r.v / 127, beat: r.b, entry: r.entry, nth: r.nth, grace: !!r.grace })

/** The keyboard the Well-Tempered Clavier was written for: four octaves, C to c‴. */
export const LOW = 36
export const HIGH = 84
export const COMPASS = HIGH - LOW

export const DURATION = plan.duration

/* ---------------------------------------------------------------- the prelude */

export const PRELUDE = { from: plan.prelude.from, last: plan.prelude.last, beats: plan.prelude.beats as number[] }
const prelude = (plan.prelude.notes as Row[]).map((r) => ({ ...read(r), k: r.k }))
/** Where bar `n` (from 1) of the prelude begins. */
export const preludeBar = (n: number): number => PRELUDE.beats[Math.min(PRELUDE.beats.length - 1, (n - 1) * 4)]

/** One warp thread: the prelude's note that hangs it, and the notes that pluck it after. */
export interface Warp {
  p: number
  /** When its weight comes to the end of its thread. */
  t: number
  v: number
  plucks: { t: number; v: number }[]
}

export const WARP: Warp[] = []
const figures = [...prelude].filter((n) => n.beat < 136).sort((a, b) => a.beat - b.beat)
for (const n of figures) {
  const bar = Math.floor(n.beat / 4)
  const half = n.beat % 4 >= 2
  const k = Math.round((n.beat % 2) / 0.25)
  if (bar < 32 && half) WARP[bar * 8 + k].plucks.push({ t: n.t, v: n.v })
  else WARP.push({ p: n.p, t: n.t, v: n.v, plucks: [] })
}
/** The last chord, each of its notes on its own thread and the whole warp after them. */
export const CLOSE = prelude.filter((n) => n.beat >= 136)
export const THREADS = WARP.length

/* ------------------------------------------------------------------ the fugue */

export type VoiceName = 'S' | 'A' | 'T' | 'B'
/** The four voices from the bottom up. */
export const VOICES: VoiceName[] = ['B', 'T', 'A', 'S']

export const FUGUE = { from: plan.fugue.from, last: plan.fugue.last, sixteenths: plan.fugue.sixteenths as number[] }
export const fugueBar = (n: number): number => FUGUE.sixteenths[Math.min(FUGUE.sixteenths.length - 1, Math.round((n - 1) * 16))]
/** Every fugue note, voice by voice, in order. */
export const LINES: Record<VoiceName, Note[]> = { S: [], A: [], T: [], B: [] }
for (const r of plan.fugue.notes as Row[]) LINES[r.k as VoiceName].push(read(r))
/** The twenty-four entries of the subject: whose, and from when to when. */
export const ENTRIES = (plan.fugue.entries as { voice: VoiceName; beat: number }[]).map((e, i) => {
  const ns = LINES[e.voice].filter((n) => n.entry === i)
  return { voice: e.voice, beat: e.beat, from: ns[0].t, to: ns[ns.length - 1].end }
})

/** The last chord of each piece, struck. */
export const LAST = FUGUE.last

/** The index of the last of `ts` (rising) at or before `t`, or -1. */
export function lastAt(ts: ArrayLike<number>, t: number): number {
  let lo = 0
  let hi = ts.length - 1
  if (hi < 0 || ts[0] > t) return -1
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (ts[mid] <= t) lo = mid
    else hi = mid - 1
  }
  return lo
}
