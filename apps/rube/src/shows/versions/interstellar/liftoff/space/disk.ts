import { mixHex } from '../../../../../parts'
import { hash, smooth } from '../kit'
import { DARK } from '../worlds'

/**
 * The black hole's disk, from the way light bends rather than from a compass.
 *
 * A thin disk of gas turns round a mass, seen from a little above its plane. Light from it does not come to us
 * straight: the far side's is bent over the top of the dark, the near side's crosses in front of it, and a little goes
 * right round and comes back as a hair of light at the dark's edge. So a circle of the disk is seen as a closed curve,
 * low across the front and arched over the back. Those curves are worked out once, here, by following light back from
 * the eye (u'' = 3u² - u, the path of light round a mass of 1), and everything the disk is made of lies on them: its
 * bands, its dark lanes and its bright filaments, which go round at the pace of their orbits, the inner ones fastest.
 *
 * Lengths here are in the dark's own radius: 1 is the edge of the dark, and `r` of the disk is in masses.
 */

const TAU = Math.PI * 2
/** The dark's edge, in masses: light that passes closer is not seen again. */
const EDGE = Math.sqrt(27)
/** How far over the disk's plane we are looking from (radians from its axis). */
const INCLINE = 1.45
/** The disk's inner edge (nothing holds an orbit closer) and its outer, in masses. */
export const INNER = 6
export const OUTER = 21

/** The step along each path of light (radians), and the steps round each circle of the disk. */
const STEP = 0.02
const AROUND = 216
/** The step (and part of one) at `a` radians round the disk. */
function stepAt(a: number): number {
  const TURNS = turns()
  const x = ((a % TAU) + TAU) % TAU
  let lo = 0
  let hi = AROUND
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (TURNS[mid] <= x) lo = mid
    else hi = mid
  }
  return lo + (x - TURNS[lo]) / (TURNS[hi] - TURNS[lo])
}

/** The path of light that would miss the mass by `b`: 1/r at each step round it, big once it has gone in. */
function path(b: number): Float64Array {
  const n = Math.ceil(TAU / STEP) + 2
  const out = new Float64Array(n).fill(9)
  let u = 0
  let v = 1 / b
  const acc = (x: number) => 3 * x * x - x
  for (let i = 0; i < n; i++) {
    out[i] = u
    if (u > 1) break
    // Gone off to the sky again: it never comes to the disk from here on.
    if (u < -0.2) {
      out.fill(-1, i)
      break
    }
    const k1 = acc(u)
    const k2 = acc(u + (STEP / 2) * v)
    const k3 = acc(u + (STEP / 2) * v + (STEP * STEP * k1) / 4)
    const k4 = acc(u + STEP * v + (STEP * STEP * k2) / 2)
    u += STEP * v + ((STEP * STEP) / 6) * (k1 + k2 + k3)
    v += (STEP / 6) * (k1 + 2 * k2 + 2 * k3 + k4)
  }
  return out
}

interface Paths { bs: number[]; us: Float64Array[] }
let traced: Paths | null = null
/** Every path of light the curves need, close together near the dark's edge, where a hair's breadth sends it anywhere. */
function paths(): Paths {
  if (traced) return traced
  const bs: number[] = []
  for (let b = 0.2; b < 5; b += 0.16) bs.push(b)
  for (let b = 5; b < 5.6; b += 0.012) bs.push(b)
  for (let b = 5.6; b < 9; b += 0.08) bs.push(b)
  for (let b = 9; b < OUTER * 1.35; b += 0.6) bs.push(b)
  traced = { bs, us: bs.map(path) }
  return traced
}

/** How far off the middle we see what is `r` masses out, `turn` radians round the mass from us. */
function seenAt(r: number, turn: number): number {
  const { bs, us } = paths()
  const i = Math.min(us[0].length - 2, Math.floor(turn / STEP))
  const w = turn / STEP - i
  const at = (j: number) => us[j][i] + (us[j][i + 1] - us[j][i]) * w
  const want = 1 / r
  let lo = 0
  let hi = bs.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (at(mid) > want) lo = mid
    else hi = mid
  }
  const a = at(lo)
  const b = at(hi)
  const u = a === b ? 0 : Math.max(0, Math.min(1, (a - want) / (a - b)))
  return bs[lo] + (bs[hi] - bs[lo]) * u
}

/** Where we see the place `r` masses out and `a` radians round the disk: from the right-hand side, over the far side, and back round the near. */
function place(r: number, a: number): [number, number] {
  const turn = Math.acos(-Math.sin(a) * Math.sin(INCLINE))
  const face = Math.atan2(Math.sin(a) * Math.cos(INCLINE), Math.cos(a))
  const b = seenAt(r, turn) / EDGE
  return [b * Math.cos(face), -b * Math.sin(face)]
}

let spaced: Float64Array | null = null
/**
 * Where round the disk each step is: even steps of the picture, not of the disk. The bending spreads the far side's few
 * degrees over the whole arch, so even steps of the disk leave the arch in facets. The same steps for every circle,
 * spaced by what the inner and the outer one measure as we see them.
 */
function turns(): Float64Array {
  if (spaced) return spaced
  const N = 1440
  const run = new Float64Array(N + 1)
  for (const r of [INNER, OUTER]) {
    const each = new Float64Array(N + 1)
    let [px, py] = place(r, 0)
    for (let i = 1; i <= N; i++) {
      const [x, y] = place(r, (i / N) * TAU)
      each[i] = each[i - 1] + Math.hypot(x - px, y - py)
      px = x
      py = y
    }
    for (let i = 0; i <= N; i++) run[i] += each[i] / each[N] / 2
  }
  spaced = new Float64Array(AROUND + 1)
  for (let i = 1, j = 0; i < AROUND; i++) {
    while (run[j + 1] < i / AROUND) j++
    spaced[i] = ((j + (i / AROUND - run[j]) / (run[j + 1] - run[j])) / N) * TAU
  }
  spaced[AROUND] = TAU
  return spaced
}

/** A circle of the disk as it is seen: x, y pairs, a pair a step. */
type Curve = Float64Array
function circle(r: number): Curve {
  const at = turns()
  const out = new Float64Array((AROUND + 1) * 2)
  for (let i = 0; i <= AROUND; i++) {
    const [x, y] = place(r, at[i])
    out[2 * i] = x
    out[2 * i + 1] = y
  }
  return out
}

const HOT = '#FFF1D2'
const RUST = '#6E3420'
/** What the disk's light goes down into at its edge, and on the side going away from us. */
const EMBER = '#1B1218'
/** The disk's bands, inner to outer: where each begins (masses), and its colour. Flat and solid: nothing shows through it. */
const BANDS: [number, string][] = [
  [INNER, HOT],
  [6.7, mixHex(HOT, DARK.gold, 0.6)],
  [7.7, DARK.gold],
  [9.2, mixHex(DARK.gold, DARK.amber, 0.65)],
  [11, mixHex(DARK.amber, RUST, 0.35)],
  [13.2, mixHex(DARK.amber, RUST, 0.8)],
  [15.6, mixHex(RUST, EMBER, 0.4)],
  [18.2, mixHex(RUST, EMBER, 0.78)],
  [OUTER, EMBER],
]
/** The circles the lanes and filaments ride on. */
const LANES = [6.35, 7.2, 8.1, 9.2, 10.4, 11.8, 13.2, 14.6, 16.4, 18.2, 19.8]

interface Shape { edges: Curve[]; lanes: Curve[] }
let shaped: Shape | null = null
const shape = (): Shape => (shaped ??= { edges: BANDS.map(([r]) => circle(r)), lanes: LANES.map(circle) })

/** Radians a second round the disk, `r` masses out: a turn in 3.2 s at the inner edge, about 24 s at the outer. */
const paceAt = (r: number): number => (TAU / 3.2) * (INNER / r) ** 1.5

/** What rides the lanes: filaments (light) and gaps (dark), each a stretch of one circle. */
const RIDERS = LANES.flatMap((r, lane) =>
  Array.from({ length: 4 }, (_, i) => ({
    r,
    lane,
    from: ((i + 0.7 * hash(lane, i, 81)) / 4) * TAU,
    len: 0.45 + 0.75 * hash(lane, i, 82),
    dark: hash(lane, i, 83) < 0.42,
    wide: 0.6 + 0.8 * hash(lane, i, 84),
  })),
)

const rgba = (hex: string, a: number): string => {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${Math.max(0, Math.min(1, a))})`
}

/** Something gone through the disk: which side (0 the right, π the left), how far out (in the dark's radii), how long ago, how hard. */
export interface Ripple { side: number; r: number; ago: number; power: number }

export interface DiskLook {
  /** The dark's radius, pixels. */
  px: number
  /** Show seconds: where the gas has got to. */
  t: number
  /** How much of its light is left, 0..1. */
  light: number
  /** The dark's own colour. */
  dark: string
  ripples?: Ripple[]
  /** A flare of the hair of light at the dark's edge, 0..1: something has gone in. */
  flare?: number
}

/** A whole circle of the disk, added to the path. */
function round(ctx: CanvasRenderingContext2D, c: Curve, px: number): void {
  ctx.moveTo(c[0] * px, c[1] * px)
  for (let i = 1; i < AROUND; i++) ctx.lineTo(c[2 * i] * px, c[2 * i + 1] * px)
  ctx.closePath()
}

/** A stretch of a circle of the disk, from `a` for `len` radians, added to the path: its two ends and every step between. */
function stretch(ctx: CanvasRenderingContext2D, c: Curve, px: number, a: number, len: number): void {
  const at = (f: number): [number, number] => {
    const g = ((f % AROUND) + AROUND) % AROUND
    const i = Math.min(AROUND - 1, Math.floor(g))
    const w = g - i
    return [(c[2 * i] + (c[2 * i + 2] - c[2 * i]) * w) * px, (c[2 * i + 1] + (c[2 * i + 3] - c[2 * i + 1]) * w) * px]
  }
  const from = stepAt(a)
  let to = stepAt(a + len)
  if (to < from) to += AROUND
  ctx.moveTo(...at(from))
  for (let i = Math.ceil(from + 1e-6); i < to; i++) ctx.lineTo(...at(i))
  ctx.lineTo(...at(to))
}

/**
 * The disk itself: its bands, then what rides them. One ring, drawn once: the far side is bent clear over the dark and
 * never meets it, so the whole of the ring can lie over the dark, and there is no join between its far half and its near.
 */
function ring(ctx: CanvasRenderingContext2D, o: DiskLook): void {
  const { px, t, light } = o
  const { edges, lanes } = shape()
  // As its light goes it goes down through ember, not out through grey.
  const cool = (hex: string) => (light < 1 ? mixHex(EMBER, hex, light) : hex)
  // The side coming at us (the left) is the brighter: the gas there is moving at a good part of the speed of light.
  const lit = (hex: string, a: number, reach: number): CanvasGradient => {
    const g = ctx.createLinearGradient(-reach * px, 0, reach * px, 0)
    const away = mixHex(mixHex(hex, DARK.amber, 0.42), RUST, 0.45)
    g.addColorStop(0, rgba(cool(mixHex(hex, HOT, 0.16)), a))
    g.addColorStop(0.42, rgba(cool(hex), a))
    g.addColorStop(0.75, rgba(cool(away), a))
    g.addColorStop(1, rgba(cool(mixHex(away, EMBER, 0.55)), a))
    return g
  }
  // From the outside in, each band laid over the ones outside it, down to the disk's inner edge: no seams.
  for (let b = BANDS.length - 2; b >= 0; b--) {
    ctx.fillStyle = lit(BANDS[b][1], light, edges[b + 1][0])
    ctx.beginPath()
    round(ctx, edges[b + 1], px)
    round(ctx, edges[0], px)
    ctx.fill('evenodd')
  }
  // Far off it is a mark in the sky; near, it is made of something, and turning.
  const close = smooth(px, 26, 70) * light
  if (close <= 0.01) return
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const q of RIDERS) {
    ctx.strokeStyle = q.dark ? rgba(EMBER, 0.42 * close) : lit(q.r < 10 ? HOT : DARK.gold, 0.6 * close * (1 - (q.r - INNER) / 26), q.r / EDGE)
    ctx.lineWidth = Math.max(0.6, px * 0.013 * q.wide)
    ctx.beginPath()
    stretch(ctx, lanes[q.lane], px, q.from + paceAt(q.r) * t, q.len)
    ctx.stroke()
  }
  // Something has gone through it: the lane it crossed lights from there, and the light runs on round with the gas.
  for (const w of o.ripples ?? []) {
    if (w.ago < 0 || w.ago > RING) continue
    const r = w.r * EDGE
    let lane = 0
    for (let i = 0; i < LANES.length; i++) if (Math.abs(LANES[i] - r) < Math.abs(LANES[lane] - r)) lane = i
    const u = w.ago / RING
    ctx.strokeStyle = rgba(HOT, 0.95 * w.power * light * (1 - u) ** 1.4)
    ctx.lineWidth = Math.max(1, px * 0.03 * (1 - 0.5 * u))
    ctx.beginPath()
    stretch(ctx, lanes[lane], px, w.side - 0.18, 0.25 + 2.6 * (1 - Math.exp(-w.ago / 0.5)))
    ctx.stroke()
  }
}
/** How long the disk rings where something has gone through it, seconds. */
const RING = 1.1

/** The whole of it, about the canvas's origin, its plane level: the dark, the hair of light at its edge (and `rim`, whatever else shines round it), and the disk over them. */
export function drawDisk(ctx: CanvasRenderingContext2D, o: DiskLook, rim?: () => void): void {
  const { px, light } = o
  if (px <= 0) return
  ctx.save()
  if (light > 0.004) {
    // Between the disk's inner edge and the dark is sky seen through the worst of the bending: no star of ours keeps
    // its place there, so none shows.
    ctx.fillStyle = rgba(mixHex(o.dark, '#0B1020', 0.7), light)
    ctx.beginPath()
    round(ctx, shape().edges[0], px)
    ctx.fill()
  }
  ctx.fillStyle = o.dark
  ctx.beginPath()
  ctx.arc(0, 0, px * 1.02, 0, TAU)
  ctx.fill()
  if (light > 0.004) {
    // Light that has gone right round: a hair at the dark's edge, brighter on the side that comes at us.
    const g = ctx.createLinearGradient(-px, 0, px, 0)
    g.addColorStop(0, rgba(HOT, light))
    g.addColorStop(1, rgba(DARK.gold, 0.55 * light))
    ctx.strokeStyle = g
    ctx.lineWidth = Math.max(0.9, px * (0.02 + 0.035 * (o.flare ?? 0)))
    ctx.beginPath()
    ctx.arc(0, 0, px * 1.03, 0, TAU)
    ctx.stroke()
    rim?.()
    ring(ctx, o)
  }
  ctx.restore()
}
