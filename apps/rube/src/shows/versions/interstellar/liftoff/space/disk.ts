import { hash, smooth } from '../kit'

/**
 * The black hole's disk, from the way light bends rather than from a compass.
 *
 * A thin disk of gas turns round a mass, seen from all but in its plane. Its light does not come to us
 * straight, so we see the disk three times over:
 *
 * - its near side crosses in front of the dark, a blade of light that runs out level either way;
 * - its far side is bent up over the dark, a ring that stands on the dark's edge;
 * - its far side again, the under face of it, is bent down beneath: a thin crescent, nothing where it leaves the blade.
 *
 * The gas turns nearly as fast as anything can, so it comes in all but to the dark and there is no gap between the
 * arches and the dark's edge: the dark is a hole in the light. The curves are worked out once, here, by following light
 * back from the eye (u'' = 3u² - u, the path of light round a mass of 1). The disk is laid along them in fine rings,
 * white at its inner edge and through gold and amber down into nothing, with no step in it and no blur; the wisps that
 * ride it go round at the pace of their orbits, the inner ones fastest.
 *
 * Lengths here are in the dark's own radius: 1 is the edge of the dark, and `r` of the disk is in masses.
 */

const TAU = Math.PI * 2
/** The dark's edge, in masses: light that passes closer is not seen again. */
const EDGE = Math.sqrt(27)
/**
 * How far over the disk's plane we are looking from (radians from its axis), for each picture of it. All but in the
 * plane, so the near side is a blade across the dark's middle. The far side is taken from nearer the plane still: from
 * there the light of a whole circle of it comes up out of the blade and round the dark at one height, a ring, where from
 * any higher it comes down to the blade in a long slope either side, a bell. The arch beneath is taken from higher: it is
 * nothing at the blade and swells to its most at the foot, a crescent.
 */
const INCLINE = { near: 1.54, far: 1.566, under: 1.3 }
/** The disk's inner edge, all but on the dark's, and its outer, in masses. */
const INNER = 3.3
const OUTER = 23
/** The arches stand on the dark's edge, this far off its middle at the least. */
const RIM = 1.012
/** How much the arches are brought in on the dark from where the light puts them, once they are clear of the blade. */
const DRAWN_IN = { far: 0.58, under: 0.73 }
/** How soon the ring is drawn in, going up from the blade (the height, in the dark's radii, at which it is half done). */
const EASE = 0.012

/** The step along each path of light (radians). */
const STEP = 0.02
/** The steps along the far half of each circle of the disk, along the near half, and along the arch beneath. */
const ALONG_FAR = 136
const ALONG_NEAR = 72
const ALONG_UNDER = 88
/** The rings the disk is laid in. */
const RINGS = 72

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
  for (let b = 0.01; b < 0.6; b *= 1.12) bs.push(b)
  for (let b = 0.6; b < 5; b += 0.1) bs.push(b)
  for (let b = 5; b < 5.7; b += 0.008) bs.push(b)
  for (let b = 5.7; b < 10; b += 0.06) bs.push(b)
  for (let b = 10; b < OUTER * 1.35; b += 0.5) bs.push(b)
  traced = { bs, us: bs.map(path) }
  return traced
}

/** How far off the middle we see what is `r` masses out, `turn` radians round the mass from us, in the dark's radii. */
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
  return (bs[lo] + (bs[hi] - bs[lo]) * u) / EDGE
}

/** The three pictures of the disk: its near side, its far side bent up over the dark, and its far side bent down beneath. */
type Side = 'near' | 'far' | 'under'

/**
 * Where a picture of the disk shows the place `r` masses out and `a` radians round it (from the right-hand side, over
 * the far side, and back round the near).
 */
function place(r: number, a: number, side: Side): [number, number] {
  const incline = INCLINE[side]
  const turn = Math.acos(-Math.sin(a) * Math.sin(incline))
  const face = Math.atan2(Math.sin(a) * Math.cos(incline), Math.cos(a))
  const up = Math.sin(face)
  if (side === 'near') {
    // The gas nearest in would end inside the dark at either side: it is drawn out to the dark's edge, where the arches stand.
    const b = seenAt(r, turn)
    return [b * Math.cos(face) * Math.max(1, RIM / seenAt(r, Math.PI / 2)), -b * up]
  }
  if (side === 'under') {
    // As deep, all along, as the light puts it at the foot, but for how far down it is: the crescent between the dark and
    // a circle a little lower, round at the foot and nothing at the blade.
    const d = RIM + Math.max(0, seenAt(r, Math.PI * 1.5 - incline) - RIM) * (1 - DRAWN_IN.under) * up
    return [-d * Math.cos(face), d * up]
  }
  // The ring is drawn in as it leaves the blade, soonest at the blade, so that it goes into it in a curve and not at a corner.
  const d = RIM + (Math.max(RIM, seenAt(r, turn)) - RIM) * (1 - (DRAWN_IN.far * up * (1 + EASE)) / (up + EASE))
  return [d * Math.cos(face), -d * up]
}

/**
 * Where round the disk each step of its far half is: most of them even steps of the picture, not of the disk. The
 * bending spreads the few degrees straight behind the dark over the whole arch, so even steps of the disk leave the
 * arch in facets; and some of them even steps of the disk, for its two ends, where a circle turns back on itself. The
 * same steps for every circle, spaced by what the inner and the outer one measure as we see them.
 */
function farSteps(steps: number, side: 'far' | 'under'): number[] {
  const N = 2400
  const run = new Float64Array(N + 1)
  for (const r of [INNER, OUTER]) {
    const each = new Float64Array(N + 1)
    let [px, py] = place(r, 0, side)
    for (let i = 1; i <= N; i++) {
      const [x, y] = place(r, (i / N) * Math.PI, side)
      each[i] = each[i - 1] + Math.hypot(x - px, y - py)
      px = x
      py = y
    }
    for (let i = 0; i <= N; i++) run[i] += 0.36 * (each[i] / each[N])
  }
  for (let i = 0; i <= N; i++) run[i] += 0.28 * (i / N)
  const out = [0]
  for (let i = 1, j = 0; i < steps; i++) {
    while (run[j + 1] < i / steps) j++
    out.push(((j + (i / steps - run[j]) / (run[j + 1] - run[j])) / N) * Math.PI)
  }
  out.push(Math.PI)
  return out
}

/** A circle of the disk, or half of one, as it is seen: x, y pairs, a pair a step. */
type Curve = Float64Array
interface Shape {
  /** Where round the disk each step of a whole circle is: over the far side, then back round the near. */
  turns: number[]
  /** The rings' edges, inner to outer (masses), and how each is seen: all the way round; and the far half again, from beneath. */
  radii: number[]
  round: Curve[]
  under: Curve[]
}
let shaped: Shape | null = null
function shape(): Shape {
  if (shaped) return shaped
  const far = farSteps(ALONG_FAR, 'far')
  const near = Array.from({ length: ALONG_NEAR }, (_, i) => Math.PI * (1 + (i + 1) / ALONG_NEAR))
  const down = farSteps(ALONG_UNDER, 'under')
  const curve = (pts: [number, number][]): Curve => Float64Array.from(pts.flat())
  const radii = Array.from({ length: RINGS + 1 }, (_, i) => INNER + (OUTER - INNER) * (i / RINGS) ** 1.25)
  shaped = {
    turns: [...far, ...near],
    radii,
    round: radii.map((r) => curve([...far.map((a) => place(r, a, 'far')), ...near.map((a) => place(r, a, 'near'))])),
    under: radii.map((r) => curve(down.map((a) => place(r, a, 'under')))),
  }
  return shaped
}

/* ------------------------------------------------------------------ its light */

/** The disk's light, from its inner edge (0) out to where there is none (1): its colour, and how solid it is. */
const LIGHT: [number, [number, number, number], number][] = [
  [0, [255, 246, 226], 1],
  [0.12, [255, 232, 186], 1],
  [0.28, [250, 200, 112], 1],
  [0.45, [238, 154, 66], 1],
  [0.62, [212, 108, 48], 1],
  [0.76, [176, 76, 40], 0.86],
  [0.89, [140, 54, 38], 0.4],
  [1, [122, 44, 40], 0],
]
/** The light `s` of the way down, as a colour. Each ring laps the next one in, so there what is not solid is laid down twice. */
function lightAt(s: number, twice: boolean): string {
  const x = Math.max(0, Math.min(1, s))
  let i = 0
  while (i < LIGHT.length - 2 && x > LIGHT[i + 1][0]) i++
  const [a, ca, oa] = LIGHT[i]
  const [b, cb, ob] = LIGHT[i + 1]
  const u = (x - a) / (b - a)
  const [r, g, bl] = ca.map((v, n) => Math.round(v + (cb[n] - v) * u))
  const solid = oa + (ob - oa) * u
  return `rgba(${r}, ${g}, ${bl}, ${twice ? 1 - Math.sqrt(1 - solid) : solid})`
}
/** How far down its light has gone at `r` masses out. */
const downAt = (r: number): number => ((r - INNER) / (OUTER - INNER)) ** 0.6

/** The light across the picture, `s` of the way down, out to `reach`: the side coming at us (the left) a little hotter, the side going away a little less. */
function across(ctx: CanvasRenderingContext2D, s: number, reach: number, twice: boolean): CanvasGradient {
  const g = ctx.createLinearGradient(-reach, 0, reach, 0)
  for (const [at, off] of [[0, -0.05], [0.4, -0.02], [0.7, 0.05], [1, 0.12]]) g.addColorStop(at, lightAt(s + off, twice))
  return g
}
/** The light of the arch beneath, `s` of the way down: it comes up out of the shade under the near side, full by its foot. */
function beneath(ctx: CanvasRenderingContext2D, s: number): CanvasGradient {
  const g = ctx.createLinearGradient(0, 0.05, 0, 0.85)
  for (const [at, off] of [[0, 0.5], [0.3, 0.26], [0.65, 0.1], [1, 0.04]]) g.addColorStop(at, lightAt(s + off, true))
  return g
}

/* ------------------------------------------------------------------ its rings */

/** One of the disk's pictures laid down, from the outside in, each ring lapping the next one in, so there is no seam between them. */
function layRings(ctx: CanvasRenderingContext2D, side: Side, px: number): void {
  const { radii, round, under } = shape()
  const curves = side === 'under' ? under : round
  // Far off it is a mark in the sky: fewer rings make it, and fewer steps.
  const skip = px < 40 ? 4 : px < 110 ? 2 : 1
  const last = curves[0].length / 2 - 1
  const along: number[] = []
  for (let i = side === 'near' ? ALONG_FAR : 0, to = side === 'far' ? ALONG_FAR : last; i < to; i += skip) along.push(i)
  along.push(side === 'far' ? ALONG_FAR : last)
  // At the disk's two ends the far half goes on round under the near by a hair: only touching, they showed a crease.
  if (side === 'far') {
    along.unshift(last - 2, last - 1)
    along.push(ALONG_FAR + 1, ALONG_FAR + 2)
  }
  const back = [...along].reverse()
  const edge = (c: Curve, steps: number[]) => {
    for (const i of steps) ctx.lineTo(c[2 * i], c[2 * i + 1])
  }
  for (let b = RINGS - skip; b >= 0; b -= skip) {
    // A little unevenness in it from ring to ring, fixed, as grooves are.
    const s = downAt((radii[b] + radii[b + skip]) / 2) + 0.014 * Math.sin(b * 2.4) * Math.sin(b * 0.9)
    ctx.fillStyle = side === 'under' ? beneath(ctx, s) : across(ctx, s, radii[b + skip] / EDGE, true)
    ctx.beginPath()
    edge(curves[b + skip], along)
    edge(curves[Math.max(0, b - skip)], back)
    ctx.closePath()
    ctx.fill()
  }
}

/** What is beyond the dark (the two arches), and what is before it (the near side), painted once at a size and laid down at any near it. */
type Plate = 'beyond' | 'before'
interface Painted { canvas: HTMLCanvasElement; x: number; y: number; w: number; h: number }
const plates = new Map<string, Painted>()
/** The sizes they are painted at, each half as big again as the last, and the biggest there is. */
const SIZES = Array.from({ length: 9 }, (_, i) => Math.round(20 * 1.5 ** i))
const KEPT = 8
function plate(which: Plate, px: number): Painted {
  const size = SIZES.find((n) => n >= px) ?? SIZES[SIZES.length - 1]
  const key = `${which}${size}`
  const had = plates.get(key)
  if (had) {
    // The last to be used is the last to go.
    plates.delete(key)
    plates.set(key, had)
    return had
  }
  const { round, under } = shape()
  const most = round[RINGS]
  const seen = which === 'beyond' ? [...most.slice(0, 2 * ALONG_FAR + 2), ...under[RINGS]] : [...most.slice(2 * ALONG_FAR), most[0], most[1]]
  const xs = seen.filter((_, i) => i % 2 === 0)
  const ys = seen.filter((_, i) => i % 2 === 1)
  const pad = 2 / size
  const x = Math.min(...xs) - pad
  const y = Math.min(...ys) - pad
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil((Math.max(...xs) + pad - x) * size)
  canvas.height = Math.ceil((Math.max(...ys) + pad - y) * size)
  const ctx = canvas.getContext('2d')!
  ctx.scale(size, size)
  ctx.translate(-x, -y)
  if (which === 'beyond') {
    layRings(ctx, 'under', size)
    layRings(ctx, 'far', size)
  } else layRings(ctx, 'near', size)
  const made = { canvas, x, y, w: canvas.width / size, h: canvas.height / size }
  plates.set(key, made)
  if (plates.size > KEPT) plates.delete(plates.keys().next().value!)
  return made
}
function layPlate(ctx: CanvasRenderingContext2D, which: Plate, o: DiskLook): void {
  const q = plate(which, o.px)
  const was = ctx.globalAlpha
  ctx.globalAlpha = was * o.light
  ctx.drawImage(q.canvas, q.x, q.y, q.w, q.h)
  ctx.globalAlpha = was
}

/* ------------------------------------------------------------------ what rides it */

/** Radians a second round the disk, `r` masses out: a turn in 6 s at the inner edge, slower and slower going out. */
const paceAt = (r: number): number => (TAU / 6) * (INNER / r) ** 1.2

/** Long thin wisps of it, a little hotter or cooler than what they lie in, drawn out to nothing at either end. */
const WISPS = Array.from({ length: 22 }, (_, i) => {
  const r = INNER + 0.4 + 7.6 * ((i + 0.6 * hash(i, 81)) / 22) ** 1.2
  return { r, from: hash(i, 82) * TAU, len: 1 + 1.6 * hash(i, 83), wide: 0.05 + 0.02 * r * hash(i, 84), tone: hash(i, 85) < 0.55 ? -0.09 : 0.07 }
})

/** Where in the steps round the disk `a` radians is (with a part of a step). */
function stepAt(a: number): number {
  const { turns } = shape()
  const x = ((a % TAU) + TAU) % TAU
  let lo = 0
  let hi = turns.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (turns[mid] <= x) lo = mid
    else hi = mid
  }
  return lo + (x - turns[lo]) / (turns[hi] - turns[lo])
}
/** Where we see step `f` round the circle `r` masses out, between the rings' own edges. */
function spot(r: number, f: number): [number, number] {
  const { radii, round, turns } = shape()
  let k = 0
  while (k < RINGS - 1 && radii[k + 1] < r) k++
  const w = Math.max(0, Math.min(1, (r - radii[k]) / (radii[k + 1] - radii[k])))
  const n = turns.length - 1
  const g = ((f % n) + n) % n
  const i = Math.min(n - 1, Math.floor(g))
  const at = (c: Curve, xy: number) => c[2 * i + xy] + (c[2 * i + 2 + xy] - c[2 * i + xy]) * (g - i)
  return [at(round[k], 0) * (1 - w) + at(round[k + 1], 0) * w, at(round[k], 1) * (1 - w) + at(round[k + 1], 1) * w]
}
/** A wisp: from `a` for `len` radians along the circle at `r`, `wide` masses either way at its middle and nothing at its ends. */
function wisp(ctx: CanvasRenderingContext2D, r: number, a: number, len: number, wide: number): void {
  const from = stepAt(a)
  let to = stepAt(a + len)
  if (to < from) to += shape().turns.length - 1
  const n = Math.max(6, Math.ceil(to - from))
  ctx.beginPath()
  ctx.moveTo(...spot(r, from))
  for (let i = 1; i <= n; i++) ctx.lineTo(...spot(r + wide * Math.sin((Math.PI * i) / n), from + ((to - from) * i) / n))
  for (let i = n - 1; i > 0; i--) ctx.lineTo(...spot(r - wide * Math.sin((Math.PI * i) / n), from + ((to - from) * i) / n))
  ctx.closePath()
}

/** Something gone through the disk: which side (0 the right, π the left), how far out (in the dark's radii), how long ago, how hard. */
export interface Ripple { side: number; r: number; ago: number; power: number }
/** How long the disk rings where something has gone through it, seconds. */
const RING = 1.1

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
  /** Only what is beyond the dark, or only the dark and what is before it: to draw something between them. */
  only?: Plate
}

/** What rides the disk. */
function drawWisps(ctx: CanvasRenderingContext2D, o: DiskLook): void {
  const { px, t, light } = o
  const near = smooth(px, 26, 80)
  const was = ctx.globalAlpha
  ctx.globalAlpha = was * light
  if (near > 0.01) {
    for (const q of WISPS) {
      ctx.fillStyle = across(ctx, downAt(q.r) + q.tone * near, q.r / EDGE, false)
      wisp(ctx, q.r, q.from + paceAt(q.r) * t, q.len, q.wide)
      ctx.fill()
    }
  }
  // Something has gone through it: the gas it crossed lights from there, and the light runs on round with it as it cools.
  for (const w of o.ripples ?? []) {
    if (w.ago < 0 || w.ago > RING) continue
    const r = w.r * EDGE
    ctx.fillStyle = across(ctx, downAt(r) - 0.6 * w.power * (1 - w.ago / RING) ** 1.5, w.r, false)
    wisp(ctx, r, w.side - 0.18, 0.25 + 2.6 * (1 - Math.exp(-w.ago / 0.5)), 0.32 * (1 - w.ago / RING))
    ctx.fill()
  }
  ctx.globalAlpha = was
}

/** The whole of it, about the canvas's origin, its plane level (and `rim`, whatever else shines at the dark's edge, in the dark's radii). */
export function drawDisk(ctx: CanvasRenderingContext2D, o: DiskLook, rim?: () => void): void {
  const { px, light, only } = o
  if (px <= 0) return
  const lit = light > 0.004
  ctx.save()
  ctx.scale(px, px)
  if (lit && only !== 'before') layPlate(ctx, 'beyond', o)
  if (only !== 'beyond') {
    ctx.fillStyle = o.dark
    ctx.beginPath()
    ctx.arc(0, 0, 1.004, 0, TAU)
    ctx.fill()
    if (lit) {
      // Light that has gone right round: a hair at the dark's edge, out of the shade under the near side as the arch is.
      const hair = ctx.createLinearGradient(0, -1, 0, 1)
      for (const [at, s] of [[0.52, 0], [0.53, 0.9], [0.575, 0.45], [0.645, 0.26], [0.785, 0.1], [0.92, 0]]) hair.addColorStop(at, lightAt(s, false))
      const was = ctx.globalAlpha
      ctx.globalAlpha = was * light
      ctx.strokeStyle = hair
      ctx.lineWidth = Math.max(0.9 / px, 0.018 + 0.03 * (o.flare ?? 0))
      ctx.beginPath()
      ctx.arc(0, 0, 1.006, 0, TAU)
      ctx.stroke()
      ctx.globalAlpha = was
      rim?.()
      layPlate(ctx, 'before', o)
      // The near side's own inner edge, ruled over the plate's: the sharpest line in it.
      const edge = shape().round[0]
      ctx.globalAlpha = was * light
      ctx.strokeStyle = across(ctx, 0.02, 1, false)
      ctx.lineWidth = Math.max(0.8 / px, 0.012)
      ctx.beginPath()
      for (let i = ALONG_FAR + 1; i < ALONG_FAR + ALONG_NEAR; i++) ctx.lineTo(edge[2 * i], edge[2 * i + 1])
      ctx.stroke()
      ctx.globalAlpha = was
      drawWisps(ctx, o)
    }
  }
  ctx.restore()
}
