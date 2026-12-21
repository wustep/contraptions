import { CLOSE, COMPASS, ENTRIES, FUGUE, HIGH, LAST, LINES, LOW, PRELUDE, THREADS, VOICES, WARP, lastAt, type Note, type VoiceName } from './music'
import { clamp, ease, mix, over, type V3 } from './calc'
import { FOOT, HEAD, columnsOf } from './pattern'

/**
 * The loom, in units of about a hand. It hangs from one point and turns: a crown on which 288 threads run from an apex
 * over the ring and down, each to its own lead weight.
 *
 * The prelude hangs it. The weights wait latched under the crown; one of two hands on the shaft goes round letting
 * them go, each just early enough that it comes to the end of its thread as its note sounds, and the lower the note the
 * longer the thread. The other hand comes after and plucks what the first has hung, which is the figure's second time.
 *
 * The fugue weaves it. Each voice is a pair of hoops round the warp, turning against each other, three bobbins on each:
 * turned to a key, they stand at its six places on the compass at once. The bobbins carry two threads, the voice's
 * indigo and the madder, and turn over for the subject. Under them a race of plain bobbins goes round laying the
 * ground, a row to a sixteenth, and the weights the prelude hung are what draws the finished cloth down.
 *
 * Everything here is a function of show time alone.
 */

export const R = 3.2
export const CROWN = 5.4
export const APEX = CROWN + 5
export const STEP = (2 * Math.PI) / THREADS
/** From thread to thread, and from row to row. */
export const ARC = R * STEP
export const ROW = 0.045

/** How far below the fell a weight hangs: by the semitone. */
export const hang = (p: number): number => -(0.55 + (HIGH - p) * 0.085)

/* ------------------------------------------------------------------ the prelude */

/** Where the weights wait, under the crown. */
export const LATCH = CROWN - 0.2
const G = 46
/** How long each weight falls. */
const FALL = WARP.map((w) => Math.sqrt((2 * (LATCH - hang(w.p))) / G))
export const RELEASE = WARP.map((w, i) => w.t - FALL[i])

/** How high thread `i`'s weight is at `t`, before the weaving draws it down. */
export function weightY(i: number, t: number): number {
  const w = WARP[i]
  const since = t - RELEASE[i]
  if (since <= 0) return LATCH
  const end = hang(w.p)
  if (t < w.t) return LATCH - (G / 2) * since * since
  // Caught: the thread gives a little and has it back.
  let y = end - 0.10 * Math.exp(-(t - w.t) * 7) * Math.sin((t - w.t) * 26)
  for (const q of w.plucks) if (t > q.t) y += 0.02 * Math.exp(-(t - q.t) * 6) * Math.sin((t - q.t) * 30)
  return y
}

/** Every strike on every thread: when, and how far it is thrown. */
const strikes: { t: number; a: number }[][] = WARP.map((w) => [{ t: w.t, a: 0.075 * (0.4 + w.v) }, ...w.plucks.map((q) => ({ t: q.t, a: 0.06 * (0.4 + q.v) }))])
// The last chord goes round the whole warp, both ways from where it was closed.
const loud = CLOSE.reduce((a, n) => a + n.v, 0) / CLOSE.length
for (let i = 0; i < THREADS; i++) {
  const away = Math.min(i, THREADS - i) / (THREADS / 2)
  strikes[i].push({ t: PRELUDE.last + 0.05 + away * 1.1, a: 0.075 * (0.4 + loud) * (1 - 0.35 * away) })
}
for (const v of VOICES) {
  for (const n of LINES[v]) {
    for (const c of columnsOf(n.p)) {
      for (let d = -1; d <= 1; d++) strikes[(c + d + THREADS) % THREADS].push({ t: n.t, a: (d === 0 ? 0.07 : 0.03) * (0.25 + n.v) })
    }
  }
}
for (const s of strikes) s.sort((a, b) => a.t - b.t)
const strikeTimes = strikes.map((s) => Float64Array.from(s, (x) => x.t))

/** How widely thread `i` is ringing at `t`. */
export function ringing(i: number, t: number): number {
  let k = lastAt(strikeTimes[i], t)
  const woven = t > FUGUE.from - 1
  const tau = woven ? 0.32 : 0.75
  let sum = 0
  for (let n = 0; k >= 0 && n < 4; k--, n++) {
    const age = t - strikeTimes[i][k]
    if (age > tau * 6) break
    sum += strikes[i][k].a * Math.exp(-age / tau) * Math.min(1, age / 0.012)
  }
  return Math.min(0.1, sum)
}

/** A hand's way round: at each of its places on time, still there for a moment, and eased between. */
function stepper(at: { t: number; i: number }[]): (t: number) => number {
  const ts = Float64Array.from(at, (a) => a.t)
  return (t) => {
    const k = lastAt(ts, t)
    if (k < 0) return at[0].i - 5 * ease((ts[0] - t) / 1.6)
    if (k >= at.length - 1) return at[k].i
    const gap = ts[k + 1] - ts[k]
    return mix(at[k].i, at[k + 1].i, ease((t - ts[k] - gap * 0.12) / (gap * 0.8)))
  }
}
/** The letting hand, and the plucking one, as threads round from the first. */
export const letting = stepper(RELEASE.map((t, i) => ({ t, i })))
const plucked = WARP.flatMap((w, i) => w.plucks.map((q) => ({ t: q.t, i }))).sort((a, b) => a.t - b.t)
export const plucking = stepper([...plucked, { t: PRELUDE.last - 0.4, i: THREADS - 1.5 }])
const pluckTimes = Float64Array.from(plucked, (q) => q.t)
/** The quill's stroke: back before the note, through the thread on it. */
export function quill(t: number): number {
  const k = lastAt(pluckTimes, t)
  const next = pluckTimes[k + 1] - t
  const since = k >= 0 ? t - pluckTimes[k] : 9
  return (next < 0.1 ? -ease(1 - next / 0.1) : 0) + (since < 0.12 ? Math.cos((since / 0.12) * (Math.PI / 2)) : 0)
}
/** The hands fold up the shaft once the warp is hung. */
export const folded = (t: number): number => over(t, PRELUDE.last + 2.2, PRELUDE.last + 4.6)

/* -------------------------------------------------------------------- the fugue */

/** The race comes down and weaves the plain foot of the cloth while the last chord rings. */
export const WEAVES = FUGUE.from - 2.6
/** What follows the last chord: the last rows, the machine going up off its work, the cloth opened. */
export const ENDS = LAST + 4.3
export const LIFTS = LAST + 4.7
export const OPENS = LAST + 7.6
export const OPEN = LAST + 12.4

const S16 = FUGUE.sixteenths
const PLAIN = HEAD + 1
const DONE = HEAD + 108 * 4 + FOOT
/** Rows woven at `t`: a row is being laid while the bobbins are on their way to a note, and is beaten home as it sounds. */
export function woven(t: number): number {
  if (t <= WEAVES) return 0
  if (t < S16[0]) {
    const u = (t - WEAVES) / (S16[0] - WEAVES)
    return PLAIN * mix(u, ease(u), 0.35)
  }
  const k = lastAt(S16, t)
  if (k < S16.length - 1) {
    const u = (t - S16[k]) / (S16[k + 1] - S16[k])
    return PLAIN + k + mix(u, ease(u), 0.7)
  }
  const at = PLAIN + S16.length - 1
  const u = clamp((t - LAST) / (ENDS - LAST))
  return mix(at, DONE, mix(u, 1 - (1 - u) ** 2, 0.5))
}
/** How far the finished cloth has been drawn up under the crown, once the last row is in. */
export const drawnUp = (t: number): number => (CROWN - 0.62) * over(t, LIFTS, LIFTS + 3.4)
/** How open the cloth is: 0 a tube, 1 flat. */
export const opened = (t: number): number => ease(clamp((t - OPENS) / (OPEN - OPENS)))
/** How far the machine has gone up off its work. */
export const lifted = (t: number): number => {
  const u = clamp((t - LIFTS + 0.3) / 4.4)
  return 34 * u * u * u
}

/** How far the opening sheet billows, how deep the folds are that it hangs in, and the time they go by. */
export const stir = (t: number): V3 => {
  const f = opened(t)
  return [0.5 * Math.sin(Math.PI * f) + 0.1 * f, 0.3 * f, t]
}
/** How far out the sheet stands at thread `s`, `w` below its head. */
export function stirred(s: number, w: number, [billow, fold, t]: V3): number {
  const u = (s - THREADS / 2) * ARC
  const h = clamp(w / 7)
  const wave = billow * (Math.sin(u * 0.51 - w * 0.42 + t * 2.1) * 0.6 + Math.sin(u * 0.24 + w * 0.61 - t * 1.6) * 0.4)
  const folds = fold * (Math.sin(u * 1.31 + 0.6 + Math.sin(w * 0.21) * 0.5) * 0.6 + Math.sin(u * 2.17 + 2 - w * 0.06) * 0.4)
  return h * h * (3 - 2 * h) * (wave + folds)
}

/** What is left between two rows at the fell, before the next ones close it: rows below there lie close. */
const LOOSE = 3
export const rowsDown = (d: number): number => (d <= 0 ? d : d + LOOSE * (1 - Math.exp(-d / 3.2)))

const lines = Object.fromEntries(VOICES.map((v) => [v, { notes: LINES[v], ts: Float64Array.from(LINES[v], (n) => n.t) }])) as Record<VoiceName, { notes: Note[]; ts: Float64Array }>
/** Where a voice's first note is. */
export const enters = (v: VoiceName): number => lines[v].ts[0]

/** The key a voice's hoops are turned to, in semitones from C: there as the note sounds. */
export function aim(v: VoiceName, t: number): number {
  const { notes, ts } = lines[v]
  const k = lastAt(ts, t)
  if (k < 0) return notes[0].p - LOW
  const here = notes[k].p - LOW
  const next = notes[k + 1]
  let x = here
  if (next) {
    const gap = next.t - notes[k].t
    const move = Math.min(0.2, gap * 0.72)
    x = mix(here, next.p - LOW, ease(1 - (next.t - t) / move))
  }
  // It runs a hair past, and comes back.
  const from = k > 0 ? notes[k - 1].p - LOW : here
  const since = t - notes[k].t
  return x + clamp((here - from) * 0.07, -0.5, 0.5) * Math.exp(-since * 16) * Math.sin(since * 34)
}

/** How far a voice's bobbins are pressed to the cloth: down on each note as hard as it is played, and up off a rest. */
export function press(v: VoiceName, t: number): number {
  const { notes, ts } = lines[v]
  const k = lastAt(ts, t)
  if (k < 0) return 0
  const n = notes[k]
  const since = t - n.t
  const next = notes[k + 1]
  const rest = next ? Math.min(over(t, n.end + 0.1, n.end + 0.7), over(t, next.t - 0.15, next.t - 0.55 < n.end ? n.end : next.t - 0.6)) : over(t, n.end, n.end + 1)
  return -0.075 * (0.3 + n.v) * Math.exp(-since / 0.13) * Math.min(1, since / 0.03) + 0.2 * clamp(rest)
}

/** How far a voice's bobbins are turned over to the madder: over as an entry begins, back as it ends. */
export function turned(v: VoiceName, t: number): number {
  let f = 0
  for (const e of ENTRIES) {
    if (e.voice !== v) continue
    f = Math.max(f, Math.min(over(t, e.from - 0.34, e.from - 0.02), 1 - over(t, e.to + 0.02, e.to + 0.34)))
  }
  return f
}

/** How far down a voice's hoops have come from the crown to their place at the fell. */
export const lowered = (v: VoiceName, t: number): number => over(t, enters(v) - 3, enters(v) - 0.6)

/** Each voice's hoops at the fell, bass lowest and widest, so every thread runs in over the ones below. */
export const hoopY = (k: number): number => 0.5 + k * 0.37
export const hoopR = (k: number): number => R + 0.66 - k * 0.07

/** The race's turn, radians: a bobbin's place on, to a row. */
export const RACERS = 24
export const raced = (t: number): number => woven(t) * ((2 * Math.PI) / RACERS)
export const raceDown = (t: number): number => over(t, PRELUDE.last + 2.4, WEAVES + 0.2)

/* -------------------------------------------------------------------- where it is */

/**
 * The point `s` threads round and `y` up, `out` from the warp's face, with the loom turned by `yaw` and opened by `open`:
 * a ring of radius R, or, as it opens, a wider and wider arc through the same front line, to a flat sheet. Threads keep
 * their distance from each other all the way.
 */
export function place(s: number, y: number, out: number, yaw: number, open: number): V3 {
  if (open <= 0) {
    const a = s * STEP + yaw
    return [(R + out) * Math.sin(a), y, (R + out) * Math.cos(a)]
  }
  const u = (s - THREADS / 2) * ARC
  const k = (1 - open) / R
  if (k < 1e-4) return [u, y, R + out]
  const a = u * k
  return [Math.sin(a) * (1 / k + out), y, R - (1 - Math.cos(a)) / k + out * Math.cos(a)]
}

/** The angle at a column when the compass is counted from the first axis: where a hoop's bobbin stands. */
export const angleOf = (axis: number, x: number): number => (axis * 2 * COMPASS + x) * STEP
