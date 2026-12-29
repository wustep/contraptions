import { shuttle, star, stride } from '../figures'
import { H, W } from '../atlas'
import { makeRng } from '../../../../../src/core/rng'
import { BLUE, cellsOf, contraption, curve, curveOn, disc, ends, even, exitOf, frame, kick, line, oval, paint, Path, poly, ramp01, rect, row, runMarks, runOf, runPath, sliver, smooth, TAU, turned, V, wobble, type G, type Live, type Pal, type Pt, type Realm, type Rng } from '../kit'

/** Painted paper and a pair of scissors. Every edge was cut in one go. */

const HUES = ['pink', 'orange', 'green', 'yellow', 'white', 'violet'] as const
/** Paper: the shape, and the thin shadow of its lying on another. */
function cut(g: G, fill: string, shape: () => void, lift = 0.02): void {
  g.save()
  g.translate(lift, lift * 1.3)
  shape()
  paint(g, 'rgba(30,20,20,0.24)')
  g.restore()
  shape()
  paint(g, fill)
}
/** Several shapes that are one piece of paper: one shadow for all of them, and no edge where one runs into another. A part adds itself to a path that has been begun. */
function whole(g: G, fill: string, parts: (() => void)[], lift = 0.02): void {
  g.save()
  g.translate(lift, lift * 1.3)
  g.beginPath()
  for (const part of parts) part()
  paint(g, 'rgba(30,20,20,0.24)')
  g.restore()
  for (const part of parts) {
    g.beginPath()
    part()
    paint(g, fill)
  }
}
/** A limb, cut freehand: fat where it is told to be. */
function cutLimb(g: G, pts: Pt[], w: number[]): void {
  g.beginPath()
  limbOn(g, pts, w)
}
function limbOn(g: G, pts: Pt[], w: number[]): void {
  const L: Pt[] = []
  const R: Pt[] = []
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)]
    const b = pts[Math.min(pts.length - 1, i + 1)]
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const nx = -(b[1] - a[1]) / d
    const ny = (b[0] - a[0]) / d
    L.push([p[0] + nx * w[i], p[1] + ny * w[i]])
    R.unshift([p[0] - nx * w[i], p[1] - ny * w[i]])
  })
  curveOn(g, [...L, ...R], true)
}
/** Somebody cut out of one sheet, all in one go. An elbow or a knee is to the right of the way to the hand or the foot at 1, and to the left at -1; and somebody seen from in front is `wide`, from the side is not, and from behind is -1. */
function acrobat(g: G, ink: string, s: number, hip: Pt, lean: number, hands: [Pt, Pt], feet: [Pt, Pt], bend: [number, number, number, number] = [1, -1, 1, -1], wide = 1): void {
  const neck: Pt = [hip[0] + Math.sin(lean) * 0.42 * s, hip[1] - Math.cos(lean) * 0.42 * s]
  const limb = (a: Pt, b: Pt, long: number, k: number, w: [number, number, number]) => () => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const out = (k * Math.max(0.03 * s, Math.sqrt(Math.max(0, (long * s) ** 2 - d * d)) / 2)) / d
    limbOn(g, [a, [(a[0] + b[0]) / 2 - (b[1] - a[1]) * out, (a[1] + b[1]) / 2 + (b[0] - a[0]) * out], b], w.map((q) => q * s))
  }
  whole(g, ink, [
    () => limbOn(g, [hip, [(hip[0] + neck[0]) / 2 + Math.cos(lean) * 0.025 * s, (hip[1] + neck[1]) / 2 + Math.sin(lean) * 0.025 * s], neck], [0.1 * s, 0.075 * s, 0.13 * s]),
    // The seat, that both legs come out of.
    () => { g.moveTo(hip[0] + 0.12 * s, hip[1] + 0.04 * s); g.ellipse(hip[0], hip[1] + 0.04 * s, 0.12 * s, 0.1 * s, 0, 0, TAU) },
    ...hands.map((h, i) => limb([neck[0] + (i ? 0.09 : -0.09) * wide * s, neck[1] + 0.03 * s], h, 0.6, bend[i], [0.062, 0.05, 0.045])),
    ...feet.map((f, i) => limb([hip[0] + (i ? 0.05 : -0.05) * s, hip[1] + 0.05 * s], f, 0.56, bend[i + 2], [0.105, 0.075, 0.045])),
    // The neck, and the head on it.
    () => limbOn(g, [neck, [neck[0] + Math.sin(lean) * 0.06 * s, neck[1] - Math.cos(lean) * 0.06 * s], [neck[0] + Math.sin(lean) * 0.12 * s, neck[1] - Math.cos(lean) * 0.12 * s]], [0.05 * s, 0.036 * s, 0.036 * s]),
    () => { const [x, y] = [neck[0] + Math.sin(lean) * 0.165 * s, neck[1] - Math.cos(lean) * 0.165 * s]; g.moveTo(x + 0.085 * s * Math.cos(lean), y + 0.085 * s * Math.sin(lean)); g.ellipse(x, y, 0.085 * s, 0.11 * s, lean, 0, TAU) },
  ])
}
/** Weed: a stem, and lobes to both sides of it. */
function weed(g: G, fill: string, rng: Rng, x: number, y: number, h: number, a: number, s = 1): void {
  frame(g, x, y, a, () => {
    const sway = rng.range(-0.12, 0.12)
    const n = Math.max(3, Math.round(h / (0.26 * Math.max(1, s))))
    const at = (f: number): Pt => [Math.sin(f * 4) * sway, -h * f]
    cut(g, fill, () => {
      const pts = Array.from({ length: n + 1 }, (_, i) => at(i / n))
      cutLimb(g, pts, pts.map((_, i) => 0.055 * s * (1 - (i / n) * 0.35)))
    })
    for (let i = 0; i < n; i++) for (const d of [-1, 1]) {
      const [px, py] = at((i + 0.35) / n)
      const l = h * 0.3 * (1 - (i / n) * 0.45) * rng.range(0.85, 1.15)
      cut(g, fill, () => cutLimb(g, [[px, py], [px + d * l * 0.55, py - l * 0.18], [px + d * l * 0.82, py - l * 0.72]], [0.04 * s, 0.052 * s, 0.062 * s]), 0.012)
    }
  })
}

/** A frond: lobes to both sides of a spine that can bend. */
function frond(g: G, fill: string, spine: Pt[], w: number, lobes: number, taper = 0.55): void {
  const at = even(spine)
  cut(g, fill, () => cutLimb(g, Array.from({ length: 7 }, (_, i) => at(i / 6)), [0.4, 0.42, 0.4, 0.36, 0.32, 0.26, 0.2].map((q) => q * w * 0.62)))
  for (let i = 0; i < lobes; i++) for (const d of [-1, 1]) {
    const f = (i + 0.55) / lobes
    const [x, y] = at(f * 0.94)
    const [u, v] = at(Math.min(1, f * 0.94 + 0.05))
    const a = Math.atan2(v - y, u - x) + d * 1.02
    const long = w * (1 - f * (1 - taper))
    cut(g, fill, () => cutLimb(g, [[x, y], [x + Math.cos(a) * long * 0.5, y + Math.sin(a) * long * 0.5], [x + Math.cos(a - d * 0.34) * long, y + Math.sin(a - d * 0.34) * long]], [w * 0.13, w * 0.17, w * 0.15]), 0.012)
  }
}

/* ------------------------------------------------------------------ the toboggan */

const RUN: Pt[] = [[0.4, 0.2], [0.86, 0.23], [1.24, 0.56], [1.6, 1.08], [2.02, 1.26], [2.44, 1.4], [2.8, 1.9], [3.2, 2.17], [3.66, 2.2]]
const onRun = even(RUN)
/** How far down it a sledge has got, `f` of the way through the ride. */
const gone = (f: number): number => (f < 0.2 ? f * f * 1.6 : 0.064 + (f - 0.2) * 1.17)
const sit = (f: number): [Pt, number] => {
  const k = Math.min(1, gone(f))
  const [x, y] = onRun(k)
  const [u, v] = onRun(Math.max(0, k - 0.05))
  const [q, w] = onRun(Math.min(1, k + 0.05))
  return [[x, y], Math.atan2(w - v, q - u)]
}
const RIDE = 1.5
/** Three of them, and one is always on the way down. */
const toboggan = contraption<{ on: number }>({
  name: 'the toboggan',
  big: true,
  firm: true,
  on: ['RRDRDRRR'],
  clear: () => [[0, -1], [1, -1], [0, 1], [0, 2], [1, 2], [2, 0], [3, 1]],
  make() {
    const held = (f: number): Pt => { const [[x, y], a] = sit(f); return [x + Math.cos(a) * 0.2 + Math.sin(a) * 0.3, y + Math.sin(a) * 0.2 - Math.cos(a) * 0.3] }
    const p = new Path().to(0.1, 0)
    p.hop(...held(0), 0.3, 0.16)
    const on = p.t
    p.along(held, RIDE, 40)
    p.hop(4.12, 2, 0.24, 0.1).to(4.5, 2)
    return { path: p, s: { on } }
  },
  draw(l, s) {
    const { g, pal } = l
    const back = Array.from({ length: 24 }, (_, i) => onRun(i / 23))
    cut(g, pal.ink, () => poly(g, [[-0.5, 0.22], [-0.08, 0.22], [-0.08, 0.29], [-0.5, 0.29]]))
    cut(g, pal.violet, () => poly(g, [[0.3, 2.44], [0.34, 0.19], ...back, [4.5, 2.22], [4.48, 2.47]]))
    cut(g, pal.yellow, () => poly(g, [[0.52, 2.45], [0.6, 1.02], [1.24, 1.16], [1.7, 1.72], [1.62, 2.45]]), 0.012)
    frond(g, pal.green, [[1.12, 2.4], [1.06, 2.0], [0.92, 1.62], [0.86, 1.3]], 0.36, 4)
    frond(g, pal.green, [[2.1, 2.42], [2.2, 2.1], [2.16, 1.84], [2.24, 1.6]], 0.27, 3)
    // The steps at the back of it.
    for (const x of [-0.12, 0.2]) line(g, pal.ink, 0.045, [x - 0.06, 2.46], [x + 0.08, 0.2])
    for (let i = 0; i < 9; i++) line(g, pal.ink, 0.04, [-0.17 + i * 0.013, 2.28 - i * 0.24], [0.17 + i * 0.013, 2.28 - i * 0.24])
    cut(g, pal.ink, () => poly(g, [[-0.32, 2.44], [4.48, 2.45], [4.48, 2.5], [-0.3, 2.5]]))
    // The one on the way down, and then those on the way back, who are nearer to us.
    for (let i = 0; i < 3; i++) rider(l, l.since(s.on) + i * 2)
  },
})
const sled = (g: G, pal: Pal): void => cut(g, pal.pink, () => curve(g, [[-0.42, -0.07], [0.32, -0.08], [0.5, -0.2], [0.56, -0.12], [0.42, 0.01], [-0.4, 0.0]], true))
/** Somebody and a sled, at a moment: joints, how much the limbs give, and the sled's place and slope. */
interface Stance { hip: Pt; lean: number; hands: [Pt, Pt]; feet: [Pt, Pt]; bends: [number, number, number, number]; sled: [number, number, number]; dot: number }
const between = (a: Stance, b: Stance, f: number): Stance => {
  const n = (p: number, q: number) => p + (q - p) * f
  const pt = (p: Pt, q: Pt): Pt => [n(p[0], q[0]), n(p[1], q[1])]
  return { hip: pt(a.hip, b.hip), lean: n(a.lean, b.lean), hands: [pt(a.hands[0], b.hands[0]), pt(a.hands[1], b.hands[1])], feet: [pt(a.feet[0], b.feet[0]), pt(a.feet[1], b.feet[1])], bends: a.bends.map((q, i) => n(q, b.bends[i])) as Stance['bends'], sled: a.sled.map((q, i) => n(q, b.sled[i])) as Stance['sled'], dot: n(a.dot, b.dot) }
}
function show({ g, pal }: Live, a: Stance): void {
  frame(g, ...a.sled, () => sled(g, pal))
  acrobat(g, pal.ink, 0.9, a.hip, a.lean, a.hands, a.feet, a.bends)
  if (a.dot < 0.05) return
  disc(g, a.hip[0] + Math.sin(a.lean) * 0.28, a.hip[1] - Math.cos(a.lean) * 0.28, 0.032 * a.dot)
  paint(g, pal.pink)
}
/** Where to take hold of it, so far along from the middle. */
const grip = ([x, y, a]: Stance['sled'], d: number): Pt => [x + Math.cos(a) * d, y + Math.sin(a) * d]
/** Sat down, holding it in the lap, `f` of the way down; `up` is how far the arms have gone up to let it go. */
function sat(f: number, up: number): Stance {
  const [[x, y], a] = sit(Math.min(1, f))
  const [c, s] = [Math.cos(a), Math.sin(a)]
  const at = (u: number, v: number): Pt => [x + u * c - v * s, y + u * s + v * c]
  return { hip: at(-0.2, -0.155), lean: a - 0.3 + up * 0.3, hands: [at(0.08 - up * 0.1, -0.46 - up * 0.4), at(0.18 + up * 0.06, -0.5 - up * 0.34)], feet: [at(0.24, -0.11), at(0.33, -0.13)], bends: [1, 1, -1, -1], sled: [x, y, a], dot: 1 }
}
const [WALK, CLIMB, STEP] = [1.95, 1.24, 0.6]
/** Stooping along the foot of it with the sled across the shoulders, `d` from where that was taken up. The sixth step is the one to the ladder. */
function carrying(d: number): Stance {
  const x = 0.087 + 5.5 * STEP - d
  const [p, q] = stride(-x, 2.44, d / STEP / 2, STEP, 0.3)
  // Low with the feet apart, and up as the one goes by the other.
  const y = 2.015 + Math.cos((d / STEP) * TAU) * 0.03
  const it: Stance['sled'] = [x - 0.08, y - 0.355, 0.04]
  return { hip: [x, y], lean: -0.42, hands: [grip(it, -0.3), grip(it, 0.3)], feet: [[-p[0], p[1]], [-q[0], q[1]]], bends: [-1, 1, 1, 1], sled: it, dot: 0 }
}
/** Off it, and down to it with both hands. */
const taking = (): Stance => {
  const it = sat(1, 1).sled
  return { ...carrying(0), hip: [3.43, 2.1], lean: 0.42, hands: [grip(it, -0.3), grip(it, 0.3)], bends: [1, -1, 1, -1], sled: it }
}
/** The `n`th of the steps: as high as that, and `d` to the side. */
const rung = (n: number, d: number): Pt => [n * 0.013 + d, Math.max(0.17, Math.min(2.44, 2.28 - n * 0.24))]
/** Up them with it under an arm: the other hand and a foot go two steps up, and then the other foot. */
function climbing(u: number): Stance {
  const f = Math.max(0, Math.min(1, u / CLIMB)) * 8
  const up = (q: number): number => 2 * (Math.floor(q / 2) + smooth(Math.min(1, q - 2 * Math.floor(q / 2))))
  const [a, b] = [up(f) - 1, up(f - 1)]
  const [x, y] = [0.02 + f * 0.013, 1.975 - f * 0.24]
  const it: Stance['sled'] = [x + 0.25, y - 0.05, -1.38]
  return { hip: [x, y], lean: 0.02, hands: [rung(a + 5, -0.13), grip(it, -0.1)], feet: [rung(b, -0.08), rung(a, 0.1)], bends: [-1, -1, 1, -1], sled: it, dot: 0 }
}
/** Where one of them is, `u` seconds after setting off: down, off it and up with it, back, up the steps, and sat ready. */
function rider(l: Live, u: number): void {
  const by = (a: number, b: number): number => smooth(ramp01(u, a, b))
  if (u < 1.88) return show(l, between(sat(u / RIDE, by(RIDE - 0.08, RIDE + 0.16)), taking(), by(1.6, 1.88)))
  const foot = 2 + WALK
  const back = carrying(ramp01(u, 2, foot) * 5.57 * STEP)
  if (u < 3) return show(l, between(taking(), back, by(1.88, 2.16)))
  const up = climbing(u - foot)
  if (u < foot + 0.5) {
    const f = by(foot - 0.2, foot + 0.1)
    const it = between(back, up, f)
    // It slips through the one hand until it hangs from it.
    return show(l, { ...it, hands: [it.hands[0], grip(it.sled, 0.3 - f * 0.4)] })
  }
  const ready = sat(0, 0)
  const top = foot + CLIMB
  const laid: Stance = { ...up, hands: [up.hands[0], grip(ready.sled, -0.1)], sled: ready.sled }
  show(l, between(between(up, laid, by(top - 0.06, top + 0.16)), ready, by(top + 0.12, top + 0.32)))
}

/* ------------------------------------------------------------------ Icarus */

/** How far it is, how long he is about it, and how long the net has hold of him. */
const [HIGH, LOW, DROP, GIVE] = [0.3, 2.84, 0.87, 0.26]
/** Where he is, `t` seconds after setting off: down, into the net, and up to where he began. */
const height = (t: number): number => (t < DROP ? HIGH + (LOW - HIGH) * (t / DROP) ** 2 : t < DROP + GIVE ? LOW + Math.sin(((t - DROP) / GIVE) * Math.PI) * 0.2 : HIGH + (LOW - HIGH) * ((2 - t) / DROP) ** 2)
/** It had been thought of, this time, to put something under him. */
const icarus = contraption<{ on: number; off: number }>({
  name: 'Icarus',
  big: true,
  firm: true,
  on: ['RRDDDRR'],
  clear: () => [[2, 0], [0, 1], [2, 1], [0, 2], [2, 2], [0, 3]],
  make() {
    const lap = (t: number): Pt => [1, height(t) - 0.31]
    const p = new Path().to(0.34, 0).hop(...lap(0), 0.3, 0.14)
    const on = p.t
    p.along((f) => lap(f * (DROP + GIVE * 0.62)), DROP + GIVE * 0.62, 30)
    const off = p.t
    p.hop(2.06, 3, 0.36, 0.34).to(2.5, 3)
    return { path: p, s: { on, off } }
  },
  draw(l, s) {
    const { g, pal } = l
    const t = l.since(s.on)
    // The sky, pinned up a sheet at a time.
    cut(g, pal.violet, () => poly(g, [[-0.4, -0.44], [2.42, -0.47], [2.45, 1.5], [-0.43, 1.54]]))
    cut(g, pal.violet, () => poly(g, [[-0.42, 1.48], [2.44, 1.46], [2.41, 3.46], [-0.39, 3.44]]), 0.012)
    cut(g, pal.green, () => curve(g, [[-0.4, 3.45], [-0.36, 2.98], [0.1, 3.08], [0.7, 3.24], [1.5, 3.2], [2.1, 3.1], [2.4, 3.16], [2.42, 3.46]], true), 0.012)
    // Stars, that he disturbs a little on the way.
    for (const [i, [x, y, r]] of ([[0.1, 0.78, 0.3], [2.17, 0.56, 0.267], [2.15, 1.5, 0.217], [-0.015, 1.74, 0.195], [2.18, 2.36, 0.24], [0.057, 2.505, 0.146]] as const).entries()) {
      const by = DROP * Math.sqrt((y - HIGH) / (LOW - HIGH))
      const hit = kick(l.since(s.on + by - 0.02), 0.1, 0.6)
      cut(g, i === 3 ? pal.white : pal.yellow, () => star(g, x, y, r * 0.42, r * (1 + hit * 0.14), 7, i + l.clock * 0.12 + hit * 0.16, (k) => 1 + 0.2 * Math.sin(k * 2.4 + i * 1.7)))
    }
    // What is left of the wings.
    for (let i = 0; i < 3; i++) {
      const f = (l.clock / 7 + i / 3) % 1
      const q = l.clock * 1.5 + i * 2
      const at: Pt = [[0.5, 1.62, 0.26][i] + Math.sin(q) * 0.2, 0.1 + f * 2.9]
      frame(g, ...at, Math.cos(q) * 0.7 + 1.2, () => cut(g, pal.white, () => cutLimb(g, [[-0.17, 0], [0, 0.03], [0.17, 0]], [0.012, 0.06, 0.02]), 0.012), Math.min(1, f * 8, (1 - f) * 8))
    }
    cut(g, pal.ink, () => poly(g, [[-0.5, 0.22], [0.42, 0.2], [0.44, 0.28], [-0.5, 0.31]]))
    cut(g, pal.ink, () => poly(g, [[1.98, 3.22], [2.5, 3.2], [2.5, 3.28], [1.96, 3.3]]))
    // The net, and the two posts it is between.
    const dip = t > DROP && t < DROP + GIVE ? Math.sin(((t - DROP) / GIVE) * Math.PI) * 0.2 : wobble(Math.max(0, t - DROP - GIVE), 0.7, 3) * 0.05
    for (const x of [0.02, 1.94]) cut(g, pal.ink, () => cutLimb(g, [[x, 2.96], [x + 0.01, 3.2], [x, 3.46]], [0.035, 0.045, 0.06]))
    const sag = (x: number): number => 3.0 + 0.1 * Math.sin(((x - 0.02) / 1.92) * Math.PI) + dip * Math.exp(-(((x - 1.26) / 0.55) ** 2)) * Math.min(1, (1.94 - x) * 4)
    for (let i = 0; i < 13; i++) { const x = 0.05 + i * 0.142; line(g, pal.white, 0.02, [x, sag(x)], [x + 0.07, sag(x) + 0.12], [x + 0.142, sag(x + 0.142)]) }
    cut(g, pal.white, () => { const pts: Pt[] = []; for (let i = 0; i <= 14; i++) { const x = 0.02 + (i / 14) * 1.92; pts.push([x, sag(x)]) } cutLimb(g, pts, pts.map(() => 0.032)) }, 0.012)
    icarusAt(l, t)
  },
})
/** On his back as he comes down, with it in his lap; the right way up as he goes back for the next. */
function icarusAt({ g, pal }: Live, t: number): void {
  const back = 1 - smooth(ramp01(t, DROP + 0.16, DROP + 0.494)) + smooth(ramp01(t, 1.51, 1.79))
  const mix = (a: number, b: number): number => a + (b - a) * back
  const tuck = kick(t - DROP + 0.08, 0.214, 0.358)
  const follow = kick(t - 1, 0.182, 0.42)
  // Turn the shoulders and pelvis together. Swing fixed-length limbs about
  // the joints so his feet describe arcs even as he rolls onto his back.
  frame(g, mix(0.96, 1.234) - follow * 0.285, height(t) + mix(0.02, 0.115) - follow * 0.12, mix(-0.08, -1.265) + follow * 0.348, () => {
    const reach = ([x, y]: Pt, a: number, d: number): Pt => [x + Math.sin(a) * d, y + Math.cos(a) * d]
    const arm = (side: number, upper: number, lower: number) => () => {
      const shoulder: Pt = [side * 0.093, -0.426]
      const elbow = reach(shoulder, upper, 0.242)
      const wrist = reach(elbow, lower, 0.208)
      limbOn(g, [shoulder, reach(shoulder, upper, 0.11), elbow, reach(elbow, lower, 0.08), wrist, reach(wrist, lower, 0.047), reach(wrist, lower + side * 0.18, 0.112)], [0.063, 0.052, 0.04, 0.044, 0.026, 0.039, 0.014])
    }
    const leg = (side: number, thigh: number, shin: number) => () => {
      const hip: Pt = [side * 0.052, -0.015]
      const knee = reach(hip, thigh, 0.31)
      const ankle = reach(knee, shin, 0.298)
      limbOn(g, [hip, reach(hip, thigh, 0.115), knee, reach(knee, shin, 0.108), ankle, reach(ankle, shin, 0.034), reach(ankle, shin + 0.63, 0.16)], [0.086, 0.079, 0.051, 0.059, 0.03, 0.04, 0.021])
    }
    whole(g, pal.ink, [
      () => limbOn(g, [[0, 0.087], [0, -0.015], [0.008, -0.17], [0, -0.33], [0, -0.452], [0, -0.496]], [0.096, 0.138, 0.084, 0.128, 0.153, 0.074]),
      () => limbOn(g, [[0, -0.443], [0, -0.54], [0, -0.618]], [0.06, 0.044, 0.053]),
      () => { g.moveTo(0.097, -0.65); g.ellipse(0, -0.65, 0.097, 0.116, 0, 0, TAU) },
      arm(-1, mix(-2.22, -2.535), mix(-2.76, -3.26) - tuck * 0.06),
      arm(1, mix(2.08, 0.52), mix(2.65, 1.24) + follow * 0.66),
      leg(-1, mix(-0.28, 0.71) + tuck * 0.21 + follow * 0.15, mix(-0.14, 0.2) + follow * 0.21),
      leg(1, mix(0.86, 1.442) + tuck * 0.13 - follow * 0.25, mix(-0.39, 0.24) - tuck * 0.16 + follow * 0.11),
    ])
    oval(g, 0.021, -0.335, 0.05, 0.042, 0.4)
    paint(g, pal.orange)
  })
}

/* ------------------------------------------------------------------ the goldfish */

const [BOWL, HALF, RIM, FOOT] = [2, 0.98, -1.18, 0.3]
const goldfish = contraption<{ up: number; in: number; leap: number }>({
  name: 'the goldfish',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2)],
  make() {
    const p = new Path().to(0.12, 0.04)
    const up = p.t
    p.hop(1.42, -0.98, 0.62, 0.9)
    const into = p.t
    // Down through them, more and more slowly, and up again under one of them.
    const swim = even([[1.42, -0.98], [1.5, -0.4], [1.98, -0.02], [2.5, -0.2], [2.28, -0.6], [1.78, -0.5], [1.84, -0.12], [2.3, -0.16], [2.54, -0.62], [2.56, -0.94]])
    p.along((f) => swim(1 - (1 - f) ** 1.3), 2.4, 50)
    const leap = p.t
    p.hop(3.7, -0.02, 0.62, 0.9)
    p.to(4.5, 0)
    return { path: p, s: { up, in: into, leap } }
  },
  draw(l, s) {
    const { g, pal } = l
    cut(g, pal.green, () => poly(g, [[0.46, -2.4], [3.56, -2.44], [3.5, 0.2], [0.5, 0.16]]))
    frond(g, pal.white, [[0.86, 0.14], [0.8, -0.7], [0.96, -1.5], [0.8, -2.2]], 0.3, 6)
    frond(g, pal.white, [[3.2, 0.12], [3.26, -0.8], [3.08, -1.5], [3.24, -2.24]], 0.3, 6)
    // A round table, tipped up to be looked at.
    cut(g, pal.pink, () => oval(g, BOWL, 0.3, 1.62, 0.17))
    cut(g, pal.ink, () => poly(g, [[-0.5, 0.24], [0.42, 0.24], [0.42, 0.31], [-0.5, 0.31]]))
    cut(g, pal.ink, () => poly(g, [[3.58, 0.2], [4.5, 0.2], [4.5, 0.28], [3.58, 0.28]]))
    cut(g, pal.white, () => { g.beginPath(); g.moveTo(BOWL - HALF, RIM); g.lineTo(BOWL - HALF, FOOT - 0.1); g.ellipse(BOWL, FOOT - 0.1, HALF, 0.12, 0, Math.PI, 0, true); g.lineTo(BOWL + HALF, RIM); g.ellipse(BOWL, RIM, HALF, 0.13, 0, 0, Math.PI, true); g.closePath(); return g })
    // The far side of the rim is behind whatever goes in or comes out, and the near side is in front of it.
    g.beginPath()
    g.ellipse(BOWL, RIM, HALF, 0.13, 0, Math.PI, TAU)
    paint(g, null, pal.ink, 0.035)
    // What throws it in.
    const k = l.since(s.up)
    const f = k < 0.12 ? smooth(k / 0.12) * 0.48 : 0.48 * (1 - smooth(ramp01(k, 0.12, 0.7))) + Math.abs(wobble(Math.max(0, k - 0.6), 0.8, 2)) * 0.08
    frond(g, pal.orange, [[-0.42, 0.26], [-0.2, 0.25 - f * 0.3], [0.12, 0.25 - f * 0.8], [0.4, 0.22 - f * 1.4]], 0.17, 3, 0.8)
    water(l, s, -1)
  },
  over(l, s) {
    const { g, pal } = l
    water(l, s, 1)
    // Glass is one long snip of light, and the way the top of the water cuts it.
    g.globalAlpha = 0.85
    cut(g, pal.white, () => cutLimb(g, [[BOWL - 0.8, RIM + 0.36], [BOWL - 0.83, RIM + 0.7], [BOWL - 0.8, FOOT - 0.42]], [0.02, 0.045, 0.016]), 0)
    g.globalAlpha = 1
    g.beginPath()
    g.ellipse(BOWL, RIM, HALF, 0.13, 0, 0, Math.PI)
    paint(g, null, pal.ink, 0.035)
    for (const d of [-1, 1]) line(g, pal.ink, 0.035, [BOWL + d * HALF, RIM], [BOWL + d * HALF, FOOT - 0.1])
    g.beginPath()
    g.ellipse(BOWL, FOOT - 0.1, HALF, 0.12, 0, 0, Math.PI)
    paint(g, null, pal.ink, 0.035)
    const k = l.since(s.in)
    if (k < 0.5) for (const d of [-1, 0, 1]) cut(g, pal.white, () => oval(g, 1.42 + d * k * 0.7, RIM + 0.1 - Math.sin((k / 0.5) * Math.PI) * (0.4 - Math.abs(d) * 0.12), 0.045, 0.07), 0.01)
  },
})
/** One goldfish, facing right at a `turn` of 1, and left at -1. */
function fish(g: G, fill: string, x: number, y: number, a: number, s: number, turn: number, flap: number): void {
  frame(g, x, y, a, () => {
    cut(g, fill, () => curve(g, [[0.3, 0.0], [0.12, -0.11], [-0.12, -0.07], [-0.36, -0.17 + flap * 0.09], [-0.27, 0.0 + flap * 0.05], [-0.36, 0.15 + flap * 0.09], [-0.12, 0.06], [0.12, 0.1]], true), 0.012)
    disc(g, 0.19, -0.025, 0.018)
    paint(g, '#17150f')
  }, s * turn, s)
}
/** The way of one of them under water, from where it falls in to where it goes up. */
const ROUND = even([[2.49, -0.64], [2.46, -0.34], [2.24, -0.1], [1.92, -0.12], [1.72, -0.36], [1.92, -0.56], [2.28, -0.42], [2.48, -0.52], [2.55, -0.76]])
/** The four of them, those behind what has fallen in or those in front of it; and what is over their heads. */
function water(l: Live, s: { leap: number }, side: 1 | -1): void {
  const { g, pal } = l
  const top = RIM + 0.26
  g.save()
  if (side < 0) {
    g.globalAlpha = 0.34
    g.beginPath()
    g.moveTo(BOWL - HALF, top)
    g.lineTo(BOWL + HALF, top)
    g.ellipse(BOWL, FOOT - 0.1, HALF, 0.12, 0, 0, Math.PI)
    g.closePath()
    paint(g, pal.green)
    g.globalAlpha = 1
    oval(g, BOWL, top, HALF, 0.11)
    paint(g, pal.white, pal.green, 0.02)
  }
  const flap = Math.sin(l.clock * 9)
  for (let i = 0; i < 3; i++) {
    const a = (l.clock / 6 + i / 3) * TAU
    const near = Math.sin(a)
    if ((near > 0 ? 1 : -1) !== side) continue
    // End on to us for a moment as it comes about.
    const turn = -side * Math.max(0.14, Math.min(1, Math.abs(near) * 1.8))
    const x = BOWL + Math.cos(a) * 0.62
    const y = -0.5 + i * 0.24 + Math.sin(l.clock * 0.7 * Math.PI + i) * 0.03
    fish(g, pal.orange, x, y, 0, 0.92 + near * 0.16, turn, flap)
    // The same fish again, seen through the top of the water.
    if (side < 0) fish(g, pal.orange, x, top - 0.01, 0, 0.42, turn, flap)
  }
  if (side < 0) {
    // The one that goes with it: out over the edge, back in again, and round by the bottom to the next.
    const at = (t: number): Pt => {
      const u = ((t % l.T) + l.T) % l.T
      const out = u / 0.52
      return out < 1 ? [BOWL + 0.55 + Math.sin(out * Math.PI) * 0.16 - out * 0.06, -0.76 - Math.sin(out * Math.PI) * 0.62 + out * 0.12] : ROUND((u - 0.52) / (l.T - 0.52))
    }
    const u = l.since(s.leap)
    const [[p, q], [v, w]] = [at(u - 0.03), at(u + 0.03)]
    // It comes down nearly where it went up, and takes its time to turn over.
    fish(g, pal.pink, ...at(u), u < 0.52 ? -1.3 + 3 * smooth(ramp01(u, 0.08, 0.44)) : Math.atan2(w - q, v - p), 1.06, 1, flap)
  }
  g.restore()
}

/* ------------------------------------------------------------------ a cowboy, out of the same book */

/** How far out he swings it; and where it is `f` of the way through being swung: once round him, and past his front again. */
const ROPE = 0.6
const roped = (c: number, f: number): Pt => {
  const up = smooth(Math.min(1, f * 3.4)) * smooth(Math.min(1, (1 - f) * 3.4))
  return [c - ROPE * Math.cos(f * Math.PI * 2.5), up * (-0.3 + 0.13 * Math.sin(f * Math.PI * 2.5))]
}
function roper(l: Live, s: { on: number; off: number; c: number }, front: 0 | 1): void {
  const { g, pal } = l
  const k = l.since(s.on)
  const d = s.off - s.on
  const f = Math.min(1, k / d)
  const behind = k < d && Math.sin(f * Math.PI * 2.5) < 0
  // The hand goes round over his head, a little before what it has hold of.
  const idle = l.T - d
  // Between one and the next it goes on round, to be back where it began.
  const lead = 0.5 + Math.PI * (k < d ? f * 2.5 : 2.5 + (1.5 + 2 * Math.max(0, Math.round((idle * 6) / TAU - 0.75))) * ((k - d) / idle))
  const hand: Pt = [s.c + 0.16 - Math.cos(lead) * 0.17, -1.2 + Math.sin(lead) * 0.03]
  // The noose: round the ball, or over his head, or on the way to where the next will be.
  const over: Pt = [s.c - Math.cos(lead) * 0.17, -1.34 + Math.sin(lead) * 0.04]
  let [x, y] = over
  let [rx, ry] = [0.33, 0.085]
  if (k < d) { [x, y] = roped(s.c, f); [rx, ry] = [0.245, 0.245] } else {
    const go = smooth(ramp01(k, d, d + 0.3))
    const come = smooth(ramp01(k, l.T - 0.34, l.T - 0.03))
    const last = roped(s.c, 1)
    const [w, v] = [1 - go, come]
    x = over[0] * (1 - w) * (1 - v) + last[0] * w + (s.c - ROPE) * v
    y = over[1] * (1 - w) * (1 - v) + last[1] * w
    ry = 0.085 + 0.16 * Math.max(w, v)
    rx = 0.33 - 0.085 * Math.max(w, v)
  }
  const rope = () => {
    for (const [ink, o] of [['rgba(30,20,20,0.24)', 0.018], [pal.orange, 0]] as const) {
      g.save()
      g.translate(o, o * 1.3)
      const a = Math.atan2(hand[1] - y, hand[0] - x)
      const tie: Pt = [x + Math.cos(a) * rx, y + Math.sin(a) * ry]
      curve(g, [hand, [(hand[0] + tie[0]) / 2 + (tie[1] - hand[1]) * 0.12, (hand[1] + tie[1]) / 2 - (tie[0] - hand[0]) * 0.12], tie])
      paint(g, null, ink, 0.042)
      oval(g, x, y, rx, ry)
      paint(g, null, ink, 0.05)
      g.restore()
    }
  }
  const him = () => {
    const sway = 0.05 * (k < d ? Math.sin(f * Math.PI * 2.5) : 1 - smooth(ramp01(k, d, d + 0.3)))
    acrobat(g, pal.ink, 0.98, [s.c + sway * 0.6, -0.27], sway, [[s.c - 0.14, -0.33], hand], [[s.c - 0.2, 0.2], [s.c + 0.21, 0.2]], [1, 1, 1, -1])
    const [hx, hy] = [s.c + sway * 2.2, -0.93]
    cut(g, pal.yellow, () => curve(g, [[hx - 0.24, hy - 0.05], [hx - 0.11, hy - 0.05], [hx - 0.1, hy - 0.2], [hx, hy - 0.17], [hx + 0.1, hy - 0.2], [hx + 0.11, hy - 0.05], [hx + 0.24, hy - 0.06], [hx + 0.12, hy + 0.025], [hx - 0.12, hy + 0.03]], true))
    cut(g, pal.pink, () => poly(g, [[hx - 0.09, -0.74], [hx + 0.1, -0.73], [hx + 0.02, -0.58]]))
  }
  if (!front) {
    if (behind) rope()
    else { him(); rope() }
  } else if (behind) him()
}

export const matisse: Realm = {
  id: 'matisse',
  school: 'Gouache on paper, cut and pinned',
  names: [['The Fall of', 'The Parakeet and', 'Decoration with', 'Memory of'], ['the Round One', 'Weeds', 'the Trapeze', 'Four Pins', 'Scissors', 'an Acrobat']],
  pals: [
    { ground: '#f5ead6', ink: '#17150f', pink: '#c92f7c', orange: '#f07f22', green: '#148f5c', yellow: '#f5c71f', white: '#fbf4e4', violet: '#8a5ab0', deep: '#c92f7c', glow: '#fbf4e4' },
    { ground: '#f5ead6', ink: '#1b1213', pink: '#e2554e', orange: '#f2a032', green: '#4aa36a', yellow: '#f7d95a', white: '#fdf6e8', violet: '#c96a9c', deep: '#148f5c', glow: '#f7d95a' },
    { ground: '#f1e6d0', ink: '#11150f', pink: '#d8431f', orange: '#e89a18', green: '#0f7a55', yellow: '#efc22a', white: '#f9f1df', violet: '#a64a86', deep: '#efc22a', glow: '#fbf4e4' },
  ],
  ring: { fill: '#17150f', ink: '#fbf4e4', lw: 0.06 },
  ball: (g, b) => {
    // Cut out by hand, so it is not quite round, and that is how it is seen to turn.
    const cut = (x: number, y: number) => {
      g.beginPath()
      for (let i = 0; i <= 34; i++) {
        const a = (i / 34) * TAU
        const q = b.r * (1 + 0.02 * Math.sin(a * 2 + 0.6) + 0.011 * Math.sin(a * 5 + 2))
        const px = x + Math.cos(a + b.spin) * q
        const py = y + Math.sin(a + b.spin) * q
        i ? g.lineTo(px, py) : g.moveTo(px, py)
      }
      g.closePath()
    }
    cut(b.x + 0.014, b.y + 0.02)
    paint(g, 'rgba(30,20,20,0.22)')
    cut(b.x, b.y)
    paint(g, BLUE)
    g.save()
    g.translate(b.x, b.y)
    turned(g, b, sliver('#6a8ff0', 0.14))
    g.restore()
  },
  ground(g, pal, rng) {
    rect(g, 0, 0, W, H, pal.ground)
    // Oblongs, laid side by side and over one another.
    const xs = [0, rng.range(2.1, 3.3), rng.range(5.1, 6.4), W]
    const ys = [0, rng.range(1.9, 2.8), rng.range(4.2, 5.2), H]
    const bag = rng.shuffle([...HUES, 'orange', 'green', 'pink'] as string[])
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      const j4 = () => rng.range(-0.07, 0.07)
      const [a, b, c, d] = [xs[i] - 0.05, ys[j] - 0.05, xs[i + 1] + 0.05, ys[j + 1] + 0.05]
      const hue = bag[j * 3 + i] === 'white' ? pal.ground : pal[bag[j * 3 + i]]
      const pts: Pt[] = [[a + j4(), b + j4()], [c + j4(), b + j4()], [c + j4(), d + j4()], [a + j4(), d + j4()]]
      cut(g, hue, () => poly(g, pts))
      g.save()
      // A thinner coat than anything that is laid on it.
      g.globalAlpha = 0.25
      poly(g, pts)
      paint(g, pal.ground)
      // The brush it was painted with, before anybody cut it.
      g.clip()
      const up = rng.bool()
      for (let k = 0; k < 7; k++) {
        g.globalAlpha = 0.05
        const at = rng.next()
        const ink = rng.bool() ? '#ffffff' : '#30141a'
        if (up) line(g, ink, rng.range(0.1, 0.3), [a + (c - a) * at, b], [a + (c - a) * at + rng.range(-0.1, 0.1), d])
        else line(g, ink, rng.range(0.1, 0.3), [a, b + (d - b) * at], [c, b + (d - b) * at + rng.range(-0.1, 0.1)])
      }
      g.restore()
    }
  },
  track(g, pal, run) {
    g.lineCap = 'butt'
    g.save()
    g.translate(0.02, 0.03)
    runPath(g, run)
    paint(g, null, 'rgba(30,20,20,0.22)', 0.58)
    g.restore()
    runPath(g, run)
    paint(g, null, pal.ink, 0.58)
    // Scalloped, by snipping.
    const long = run.cells.reduce((s, c) => s + (c.half ? 0.5 : c.in !== c.out ? Math.PI / 4 : 1), 0) - 0.56
    const last: [Pt, Pt] = [[-9, -9], [-9, -9]]
    // On the inside of a tight bend a triangle can land behind either yellow tab.
    const tabs: Pt[][] = [[], []]
    ends(run, (x, y, a, side) => {
      for (const d of [-1, 1]) tabs[d > 0 ? 1 : 0].push([x - Math.sin(a) * d * side * 0.34, y + Math.cos(a) * d * side * 0.34])
    })
    const intervals = Math.max(1, Math.round(long / 0.33))
    if (long > 0) runMarks(run, long / intervals, (x, y, a, i) => {
      if (i > intervals) return
      for (const d of [-1, 1]) {
        // There is room for fewer on the inside of a bend.
        const at: Pt = [x - Math.sin(a) * d * 0.34, y + Math.cos(a) * d * 0.34]
        const n = d > 0 ? 1 : 0
        if (Math.hypot(at[0] - last[n][0], at[1] - last[n][1]) < 0.25) continue
        if (tabs[n].some(([u, v]) => Math.hypot(at[0] - u, at[1] - v) < 0.25)) continue
        last[n] = at
        frame(g, x, y, a, () => {
          curve(g, [[-0.107, d * 0.333], [0, d * 0.181], [0.107, d * 0.333]])
          paint(g, pal[HUES[(i * 2 + n) % 4]])
        })
      }
    }, 0.28)
    // Turned by hand, so that its shadow falls the way they all do.
    ends(run, (x, y, a) => cut(g, pal.yellow, () => poly(g, ([[-0.118, -0.355], [0.022, -0.337], [0.033, 0.34], [-0.107, 0.356]] as Pt[]).map(([u, v]): Pt => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]))))
  },
  kit: [
    contraption<{ on: number; off: number }>({
      name: 'the dance',
      big: true,
      firm: true,
      on: ['RRRRRR'],
      clear: () => [...row(5, -1), ...row(5, -2)],
      make() {
        const p = new Path().to(-0.1, 0)
        const [x, y] = joint(Math.PI)
        p.hop(x, y - 0.24, 0.46, 0.34)
        const on = p.t
        // Handed round the back of the ring: five dancers, and one step of it to a beat.
        p.along((f) => { const [a, b] = joint(Math.PI + f * Math.PI); return [a, b - 0.24] }, 5, 40)
        const off = p.t
        p.hop(4.1, 0, 0.46, 0.2).to(4.5, 0)
        return { path: p, s: { on, off } }
      },
      draw(l, s) {
        const { g, pal } = l
        cut(g, pal.white, () => poly(g, [[-0.36, -2.38], [4.42, -2.44], [4.36, 0.46], [-0.42, 0.42]]))
        cut(g, pal.green, () => curve(g, [[-0.42, 0.46], [-0.36, -0.1], [0.8, -0.42], [2.3, -0.52], [3.7, -0.34], [4.4, 0.0], [4.38, 0.48], [2, 0.52]], true))
        ringOf(l, s.on, -1)
      },
      over(l, s) { ringOf(l, s.on, 1) },
    }),
    toboggan,
    icarus,
    goldfish,
    contraption<{ a: number; b: number; w: number; late: number }>({
      name: 'the trapeze',
      weight: 3,
      on: ['RRR', 'RRRR'],
      clear: (on) => row(runOf(on), -1),
      make(_rng, on) {
        const n = runOf(on)
        const w = Math.asin(0.58 / 1.42)
        const p = new Path()
        if (n > 2) {
          // There is room to roll out to the hands, go over in them, and roll off.
          p.to(0.5, 0).along((f) => [0.5 + f, Math.max(0, -1.36 + Math.sqrt(1.42 ** 2 - (f - 0.5) ** 2))], 0.5581, 20).to(2.5, 0)
          return { path: p, s: { a: p.t / 2 - 0.515, b: p.t / 2 + 0.515, w, late: 0.26 } }
        }
        p.to(-0.3, 0)
        const a = p.t
        p.along((f) => { const t = -w * Math.cos(f * Math.PI); return [n / 2 - 0.5 + Math.sin(t) * 1.42, -1.36 + Math.cos(t) * 1.42 + (0.0)] }, 0.42 * n, 26)
        const b = p.t
        p.to(n - 0.5, 0)
        return { path: p, s: { a, b, w, late: 0 } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const k = l.since(s.a)
        const d = s.b - s.a
        // On the longer run the hands meet it a little way into a wider swing.
        const swing = s.w * (n > 2 ? 1.1 : 1)
        const phase = (k < d ? k / d : 1 + (k - d) / (l.T - d)) * Math.PI
        const t = -swing * Math.cos(phase)
        const speed = Math.sin(phase)
        const [c, q] = [Math.cos(t), Math.sin(t)]
        for (const e of [-0.17, 0.17]) line(g, pal.ink, 0.026, [n / 2 - 0.5 + e * 0.8, -1.4], [n / 2 - 0.5 + e * c + 0.38 * q, -1.36 - e * q + 0.38 * c])
        if (n > 2) for (const x of [-0.5, 1.45]) cut(g, pal.ink, () => poly(g, [[x, 0.22], [x + 1.05, 0.22], [x + 1.05, 0.29], [x, 0.29]]))
        // The arms are open for it until it comes, and again once it has gone.
        const u = l.since(s.a + s.late - 0.16)
        const open = 1 - smooth(ramp01(u, 0, 0.16)) * (1 - smooth(ramp01(u, d - 2 * s.late + 0.16, d - 2 * s.late + 0.36)))
        frame(g, n / 2 - 0.5, -1.36, -t, () => {
          // Hung by the knees and seen from the side: up with the thighs, over the bar, and down behind with the shins, which trail.
          const legs = [0.2, -0.12].map((o, i): [Pt, Pt] => { const a = 0.85 + o - speed * 0.28; const x = 0.06 - i * 0.09; return [[x, 0.33], [x + Math.sin(a) * 0.31, 0.35 + Math.cos(a) * 0.31]] })
          const shins = legs.map(([knee, foot]) => () => limbOn(g, [knee, [(knee[0] + foot[0]) / 2 + 0.018, (knee[1] + foot[1]) / 2 - 0.014], foot], [0.042, 0.046, 0.02]))
          const feet = legs.map(([knee, foot]) => () => { const a = Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - 0.5; limbOn(g, [[foot[0] - Math.cos(a) * 0.02, foot[1] - Math.sin(a) * 0.02], [foot[0] + Math.cos(a) * 0.05, foot[1] + Math.sin(a) * 0.05], [foot[0] + Math.cos(a) * 0.1, foot[1] + Math.sin(a) * 0.1]], [0.022, 0.024, 0.012]) })
          whole(g, pal.ink, [...shins, ...feet])
          cut(g, pal.yellow, () => { g.beginPath(); g.rect(-0.21, 0.36, 0.42, 0.055) })
          whole(g, pal.ink, [
            ...legs.map(([knee], i) => () => limbOn(g, [[0.02 - i * 0.03, 0.72], [knee[0] - 0.03, 0.52], [knee[0], 0.325]], [0.08, 0.062, 0.042])),
            () => limbOn(g, [[0.005, 0.66], [0.02, 0.82], [0, 0.98]], [0.088, 0.062, 0.1]),
            ...[-1, 1].map((e) => () => limbOn(g, [[e * 0.055, 0.95], [e * (0.255 + open * 0.05), 1.19], [e * (0.2 + open * 0.1), 1.45]], [0.05, 0.042, 0.034])),
            () => limbOn(g, [[0, 0.94], [0, 1.0], [0, 1.06]], [0.05, 0.034, 0.034]),
            () => { g.moveTo(0.07, 1.1); g.ellipse(0, 1.1, 0.07, 0.092, 0, 0, TAU) },
          ])
        })
        cut(g, pal.ink, () => { g.beginPath(); g.rect(n / 2 - 0.85, -1.44, 0.7, 0.07) })
      },
    }),
    contraption<{ on: number; off: number; c: number }>({
      name: 'the one with the rope',
      weight: 2,
      on: ['RRR', 'RRRR'],
      clear: (on) => row(runOf(on), -1),
      make(_rng, on) {
        const n = runOf(on)
        const c = (n - 1) / 2
        const p = new Path().to(c - ROPE, 0, n > 2 ? 2.2 : 1.7)
        const at = p.t
        p.along((f) => roped(c, f), 1.05, 44)
        const off = p.t
        p.ramp(n - 0.5, 0, 3, 1.8)
        return { path: p, s: { on: at, off, c } }
      },
      draw(l, s) {
        cut(l.g, l.pal.ink, () => poly(l.g, [[-0.5, 0.22], [l.n - 0.5, 0.22], [l.n - 0.5, 0.29], [-0.5, 0.29]]))
        roper(l, s, 0)
      },
      over(l, s) { roper(l, s, 1) },
    }),
    contraption<{ a: number }>({
      name: 'the scissors',
      weight: 1.6,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.to(-0.3, 0)
        const a = p.t
        p.in(n - 0.62, 0, 0.62 * n)
        p.to(n - 0.5, 0)
        return { path: p, s: { a } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const pairs: [number, number][] = []
        l.near(0.6, 0.46, ([x], age) => pairs.push([x + 0.64, 0.5 - 0.5 * Math.cos((age - s.a) * 14)]))
        pairs.sort((p, q) => q[0] - p[0])
        // Paper and scissors come in at one end of it and go out at the other.
        g.save()
        g.beginPath()
        g.rect(-0.5, -0.6, n, 1.2)
        g.clip()
        // Behind each pair the halves curl off, and the next sheet is run in after them.
        let end = n - 0.5
        for (const [x, open] of pairs) {
          // The cut runs towards the tips as the blades close. The paper feeds steadily.
          const reach = 0.12 * (1 - open) ** 2
          const tail = x + 0.035 - CURL
          sheet(g, pal.white, Math.max(-0.5, tail), end, x + 0.035 + reach, CURL + reach)
          end = Math.min(end, tail - 0.12)
        }
        sheet(g, pal.white, -0.5, end, -0.5)
        for (const [x, open] of pairs) {
          // A sweep from the bow to the tip. Punch the finger hole in the same piece.
          for (const e of [-1, 1]) cut(g, pal.ink, () => frame(g, x, 0, e * 0.334 * open, () => {
            g.scale(1, e)
            g.beginPath()
            g.moveTo(-0.168, -0.098)
            g.quadraticCurveTo(-0.057, -0.023, 0.022, -0.015)
            g.lineTo(0.369, 0)
            g.quadraticCurveTo(0.282, 0.044, 0.038, 0.052)
            g.quadraticCurveTo(-0.042, 0.048, -0.187, -0.049)
            g.closePath()
            frame(g, -0.269, -0.119, 0.422, () => {
              g.moveTo(0.144, 0)
              g.ellipse(0, 0, 0.144, 0.101, 0, 0, TAU)
              g.moveTo(0.095, 0)
              g.ellipse(0, 0, 0.095, 0.055, 0, 0, -TAU, true)
            })
          }), 0.012)
          disc(g, x, 0, 0.059)
          paint(g, pal.ink)
          disc(g, x, 0, 0.021)
          paint(g, pal.white)
        }
        g.restore()
      },
    }),
    contraption<{ at: number[]; y: number[] }>({
      name: 'the snail',
      weight: 1.3,
      on: ['DDD', 'DDDD'],
      leans: (on) => [[0, runOf(on)]],
      spills: (on) => cellsOf(on).flatMap(([x, y]): Pt[] => [[x - 1, y], [x + 1, y]]),
      make(_rng, on) {
        const n = runOf(on)
        const m = n * 2
        const p = new Path(0, -0.5)
        const at: number[] = []
        const y: number[] = []
        for (let i = 0; i < m; i++) {
          const to = -0.24 + i * 0.47
          const d = i % 2 ? 1 : -1
          if (i) p.in(d * 0.17, to, 0.17, 'in')
          else p.fall(d * 0.17, to)
          at.push(p.t)
          y.push(to)
          p.in(d * -0.02, to + 0.1, 0.15)
        }
        p.ramp(0, n - 0.5, 0.8, 2.4)
        return { path: p, s: { at, y } }
      },
      draw(l, s) {
        const { g, pal } = l
        s.at.forEach((at, i) => {
          const d = i % 2 ? 1 : -1
          const k = l.since(at)
          // The last stands to one side of the way out.
          const end = i === s.at.length - 1
          const a = -d * ((end ? 0.9 : 0.44) + kick(k, 0.08, 0.4) * 0.22 + wobble(Math.max(0, k - 0.3), 0.8, 2) * 0.1)
          frame(g, d * (end ? 0.46 : 0.24), s.y[i] + (end ? 0.03 : 0.32), a, () => {
            // Edged in white, for the one that comes down on its own colour.
            cut(g, pal.white, () => poly(g, [[-0.35, -0.12], [0.33, -0.15], [0.36, 0.14], [-0.32, 0.17]]))
            poly(g, [[-0.31, -0.08], [0.29, -0.11], [0.32, 0.1], [-0.28, 0.13]])
            paint(g, pal[HUES[(i + 1) % HUES.length]])
          }, end ? 0.8 : 1)
        })
      },
    }),
    contraption<{ at: number[] }>({
      name: 'the weeds',
      weight: 1.3,
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        const at: number[] = []
        const m = n * 2
        for (let i = 0; i < m; i++) {
          p.hop((i % 2 ? 1 : -1) * 0.13, 0.5 - ((i + 0.6) * n) / m, 0.24, 0.05)
          at.push(p.t)
        }
        p.in(0, 0.5 - n, 0.16)
        return { path: p, s: { at } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const m = s.at.length
        s.at.forEach((at, i) => {
          const d = i % 2 ? 1 : -1
          const y = 0.5 - ((i + 0.6) * n) / m
          // Each tosses to the next.
          const a = kick(l.since(at), 0.1, 0.7) * 0.5
          frame(g, 0, y + 0.3, -d * a, () => cut(g, pal.ink, () => cutLimb(g, [[0, 0.02], [d * 0.22, 0.04], [d * 0.36, -0.06], [d * 0.41, -0.24]], [0.05, 0.065, 0.075, 0.05])))
        })
        cut(g, pal.ink, () => cutLimb(g, Array.from({ length: 7 }, (_, i) => [Math.sin(i + l.clock) * 0.03, 0.5 - (n * i) / 6] as Pt), [0.07, 0.06, 0.06, 0.055, 0.05, 0.045, 0.03]))
      },
    }),
    contraption<{ a: number; m: number; step: number; pace: number; part: number }>({
      name: 'the parakeet',
      weight: 1.2,
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        // Three cells of it are a long way down again too: it goes up those in quicker steps, that run into one another, and is let wait for the ball.
        const long = n > 2
        const [pace, part, still] = long ? [0.205, 0.5, 0.04] : [0.26, 1, 0.1]
        const p = new Path(0, 0.5)
        p.ramp(0.17, 0.14, V, long ? 0 : V)
        const a = p.t
        const m = n * 2
        const step = (n - 0.78) / m
        for (let i = 0; i < m; i++) p.wait(still).in(0.17, 0.14 - (i + 1) * step, pace - still, 'inout')
        p.hop(0, 0.5 - n, long ? 0.3358 : 0.24, 0.05)
        return { path: p, s: { a, m, step, pace, part } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        cut(g, pal.ink, () => cutLimb(g, [[-0.33, 0.5], [-0.3, 0.5 - n * 0.35], [-0.34, 0.5 - n * 0.7], [-0.31, 0.5 - n]], [0.045, 0.04, 0.035, 0.03]))
        // Keep the climbing side clear of leaves, especially where the beak hooks over the stem.
        for (let i = 0; i < n * 2; i++) {
          const y = 0.3 - i * 0.5
          const rise = i % 2 ? 0.06 : 0
          cut(g, i % 3 ? pal.green : pal.yellow, () => curve(g, [[-0.32, y], [-0.42, y - 0.16 - rise], [-0.49, y - 0.08 - rise]], true))
        }
        const { y, beak, hold, grip } = perched(l, s)
        for (const [x, d, hue] of [[0.02, 0.5, pal.pink], [-0.05, 0.42, pal.orange]] as const) cut(g, hue, () => cutLimb(g, [[-0.1, y + 0.08], [(x - 0.1) / 2, y + 0.26], [x, Math.min(0.62, y + d)]], [0.05, 0.05, 0.02]))
        cut(g, pal.ink, () => cutLimb(g, [[-0.08, y + 0.04], [(grip[0] - 0.08) / 2 - 0.02, (y + grip[1]) / 2 + 0.07], grip], [0.032, 0.026, 0.024]))
        cut(g, pal.ink, () => cutLimb(g, [[-0.12, y + 0.02], [-0.22, (y + hold) / 2 + 0.06], [-0.33, hold]], [0.03, 0.025, 0.02]))
        cut(g, pal.green, () => curve(g, [[-0.2, beak + 0.02], [-0.06, beak - 0.02], [0.04, beak + 0.14], [0.05, y - 0.16], [0, y + 0.1], [-0.1, y + 0.18], [-0.2, y + 0.04], [-0.2, y - 0.14], [-0.14, (beak + y) / 2 - 0.02]], true))
        cut(g, pal.yellow, () => curve(g, [[0.03, y - 0.22], [0.06, y - 0.04], [-0.04, y + 0.16], [-0.1, y + 0.06], [-0.08, y - 0.14]], true))
        cut(g, pal.orange, () => curve(g, [[-0.16, beak + 0.02], [-0.3, beak + 0.03], [-0.35, beak + 0.15], [-0.24, beak + 0.11], [-0.15, beak + 0.12]], true))
        disc(g, -0.08, beak + 0.06, 0.028)
        paint(g, pal.white)
        disc(g, -0.085, beak + 0.06, 0.013)
        paint(g, pal.ink)
      },
      over(l, s) {
        const { g, pal } = l
        // Two toes come round to the front of what it holds.
        const { grip: [x, y], held } = perched(l, s)
        const f = 0.45 + 0.55 * held
        for (const [u, v, p, q] of [[0.1, -0.08, 0.22, -0.07], [0.12, 0.0, 0.21, 0.04]]) cut(g, pal.ink, () => cutLimb(g, [[x - 0.01, y], [x + u * f, y + v * f], [x + p * f, y + q * f]], [0.026, 0.024, 0.01]), 0.01)
      },
    }),
    contraption<{ hit: number }>({
      name: 'the leap',
      weight: 1.8,
      on: ['RRR', 'RRRR'],
      clear: () => [[0, 1]],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.to(-0.1, 0.04)
        const hit = p.t
        p.hop(n - 0.54, 0, 0.32 + n * 0.12, 0.32)
        p.to(n - 0.5, 0)
        return { path: p, s: { hit } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const k = l.since(s.hit)
        const u = l.until(s.hit)
        // The hand comes up under it, to be there as it comes; and goes on up a little way with it.
        const f = u < 0.28 ? (1 - u / 0.28) ** 2 : k < 0.14 ? 1 + Math.sin((k / 0.14) * Math.PI / 2) : 2 - 2 * smooth(ramp01(k, 0.14, 0.9))
        const up = Math.max(0, f - 1)
        const b = Math.sin(l.clock * Math.PI) * 0.02
        const go = (a: number, c: number, d: number): number => (f < 1 ? a + (c - a) * f : c + (d - c) * up)
        const hip: Pt = [-0.06, 0.94 - up * 0.08 + b]
        const lean = 0.12 + Math.min(1, f) * 0.12
        acrobat(g, pal.ink, 1, hip, lean, [[go(-0.37, -0.12, -0.03), go(0.5, 0.28, 0.08)], [0.5, go(0.84, 0.7, 0.66)]], [[-0.4, 1.41], [0.32 + up * 0.08, 1.4 - up * 0.1]], [-1, -1, 1, -1])
        cut(g, pal.pink, () => { g.beginPath(); g.ellipse(hip[0] + Math.sin(lean) * 0.31, hip[1] - Math.cos(lean) * 0.31, 0.035, 0.045, 0, 0, TAU) }, 0)
        cut(g, pal.ink, () => poly(g, [[n - 1.06, 0.22], [n - 0.5, 0.22], [n - 0.5, 0.29], [n - 1.06, 0.29]]))
        cut(g, pal.ink, () => poly(g, [[-0.62, 1.43], [0.54, 1.42], [0.55, 1.49], [-0.6, 1.5]]))
      },
    }),
    contraption<{ at: number; top: number; cx: number }>({
      name: 'the white elephant',
      weight: 2.4,
      on: ['RUR', 'RURR', 'RRUR', 'RRURR'],
      clear: (on) => (on.startsWith('RR') ? [[0, -1], [2, 0]] : [[1, 0]]),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        p.to(cx - 0.12, 0)
        const at = p.t
        p.along((f) => { const q = trunk(smooth(f)); const [x, y] = q[q.length - 1]; return [cx + x - 0.02, y - 0.16] }, 0.62, 24)
        const top = p.t
        p.hop(cx + 0.46, -1, 0.2, 0.08)
        p.to(...exitOf(on))
        return { path: p, s: { at, top, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const f = smooth(shuttle(l, s.at, s.top))
        const rest = s.cx - 0.14
        cut(g, pal.ink, () => poly(g, [[-0.5, 0.22], [rest, 0.22], [rest, 0.29], [-0.5, 0.29]]))
        const ex = l.at(1e9).x
        if (ex > s.cx + 1) cut(g, pal.ink, () => poly(g, [[s.cx + 0.5, -0.78], [ex, -0.78], [ex, -0.71], [s.cx + 0.5, -0.71]]))
        frame(g, s.cx, 0, 0, () => {
          const b = Math.sin(l.clock * Math.PI) * 0.03
          cut(g, pal.yellow, () => poly(g, [[0.6, 0.24], [1.36, 0.24], [1.46, 0.48], [0.5, 0.48]]))
          for (let i = 0; i < 4; i++) cut(g, i % 2 ? pal.pink : pal.orange, () => { g.beginPath(); g.ellipse(0.68 + i * 0.2, 0.37, 0.05, 0.06, 0, 0, TAU); return g }, 0.006)
          for (const x of [1.18, 0.98, 1.31, 0.83]) cut(g, pal.white, () => cutLimb(g, [[x, 0.0], [x + (x - 1.07) * 0.1, 0.14], [x + (x - 1.07) * 0.14, 0.25]], [0.09, 0.062, 0.068]))
          cut(g, pal.white, () => curve(g, [[0.7, 0.04], [0.8, -0.26 + b * 0.4], [1.1, -0.34 + b * 0.4], [1.36, -0.2], [1.42, 0.02], [1.3, 0.12], [0.94, 0.16]], true))
          cut(g, pal.white, () => cutLimb(g, [[1.38, -0.08], [1.46, 0.04], [1.44, 0.18]], [0.02, 0.014, 0.03]), 0.01)
          const q = trunk(f)
          cut(g, pal.white, () => cutLimb(g, q, [0.13, 0.1, 0.075, 0.055, 0.045]))
          cut(g, pal.white, () => curve(g, [[0.44, -0.18 - f * 0.05], [0.56, -0.38 - f * 0.05], [0.76, -0.36], [0.84, -0.12], [0.66, 0.06], [0.48, 0.02]], true))
          cut(g, pal.pink, () => curve(g, [[0.76, -0.32], [0.98 + b, -0.36], [1.04 + b, -0.08], [0.9 + b, 0.08], [0.78, -0.04]], true))
          cut(g, pal.yellow, () => cutLimb(g, [[0.56, 0.02], [0.44, 0.1], [0.32, 0.05]], [0.04, 0.034, 0.012]), 0.01)
          disc(g, 0.6, -0.18, 0.026)
          paint(g, pal.ink)
        })
      },
    }),
    contraption<{ in: number; out: number; cx: number }>({
      name: 'the sword swallower',
      weight: 2.3,
      on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      clear: (on) => (on.startsWith('RR') ? [[0, 1]] : []),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path().to(cx - 0.34, 0).hop(cx + 0.06, 0.3, 0.3, 0.14)
        const at = p.t
        p.in(cx + 0.09, 0.68, 0.09).hide(cx + 0.27, 1.1, 0.35).in(cx + 0.44, 1.02, 0.12)
        const out = p.t
        p.to(cx + 0.5, 1).to(...exitOf(on))
        return { path: p, s: { in: at, out, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        if (s.cx) cut(g, pal.ink, () => poly(g, [[-0.5, 0.22], [s.cx - 0.4, 0.22], [s.cx - 0.4, 0.29], [-0.5, 0.29]]))
        if (ex > s.cx + 0.6) cut(g, pal.ink, () => poly(g, [[s.cx + 0.56, 1.22], [ex, 1.22], [ex, 1.29], [s.cx + 0.56, 1.29]]))
        // Behind the lips, so the ball can pass in front of the dark of his mouth.
        frame(g, s.cx, 0, 0, () => { disc(g, 0.076, 0.533, 0.119); paint(g, pal.ink) })
      },
      over(l, s) {
        const { g, pal } = l
        const k = l.since(s.in)
        const d = s.out - s.in
        const u = l.until(s.in)
        const agape = 0.1 + 0.9 * (u < 0.34 ? smooth(1 - u / 0.34) : 1 - smooth(ramp01(k, 0.06, 0.2))) + 0.1 * kick(k - d, 0.1, 0.4)
        // Where in him it has got to, until it is out of the sleeve.
        const f = ramp01(k, 0.09, d - 0.12)
        const [bx, by] = f < 1 ? GULLET(f) : k < d ? [l.at(s.in + k).x - s.cx, l.at(s.in + k).y] : [0.44 + V * (k - d), 1]
        frame(g, s.cx, 0, 0, () => {
          // The cheek, hinged jaw and throat are a single cut. Follow the bulge right down to his collar.
          const cheek = kick(k - 0.017, 0.073, 0.195)
          const throat = (y: number) => f < 1 ? 0.065 * Math.exp(-(((y - by) / 0.1) ** 2)) : 0
          const gulp = kick(k - 0.05, 0.12, 0.36)
          const chin = (y: number) => 0.134 + throat(y) + 0.136 * cheek * (1 - smooth(ramp01(y, 0.75, 0.955)))
          const tilt = 0.07 - agape * 0.11 + gulp * 0.05
          const face = (fn: () => void) => frame(g, 0, 0.72, tilt, () => { g.translate(0, -0.72); fn() })
          face(() => cut(g, pal.ink, () => curve(g, [[-0.18, 0.398], [-0.284, 0.45], [-0.35, 0.62], [-0.296, 0.786], [-0.15, 0.88], [-0.014, 0.808], [-0.025, 0.55]], true)))
          const lip = 0.075 + agape * 0.125
          const jaw = 0.397 + agape * 0.093
          cut(g, pal.white, () => {
            g.beginPath()
            g.moveTo(-0.16, 1.17)
            for (let i = 0; i <= 12; i++) {
              const y = 1.14 - i * 0.025
              g.lineTo(-0.112 - throat(y), y)
            }
            face(() => {
              g.bezierCurveTo(-0.114, 0.765, -0.242, 0.702, -0.239, 0.568)
              g.quadraticCurveTo(-0.234, 0.436, -0.161, 0.396)
              g.lineTo(-0.13, 0.392)
              g.lineTo(-0.105, 0.25)
              g.quadraticCurveTo(-0.064, 0.265, -0.043, 0.365)
              g.quadraticCurveTo(0.013, 0.328, 0.03, 0.38)
              g.lineTo(0.058, 0.47)
              g.quadraticCurveTo(lip, jaw - 0.09, lip + 0.036, jaw + 0.006)
              g.bezierCurveTo(lip + 0.127, jaw - 0.013, lip + 0.139, jaw + 0.073, lip + 0.109 + 0.03 * cheek, jaw + 0.128)
            })
            g.bezierCurveTo(lip + 0.074 + 0.081 * cheek, jaw + 0.205, 2 * chin(0.77) - chin(0.82), 0.72, chin(0.77), 0.77)
            for (let i = 0; i < 14; i++) {
              const y = 0.795 + i * 0.025
              g.lineTo(chin(y), y)
            }
            g.lineTo(0.177, 1.17)
            g.closePath()
          }, 0.014)
          face(() => {
            cut(g, pal.ink, () => cutLimb(g, [[-0.205, 0.466], [-0.16, 0.431], [-0.116, 0.423]], [0.008, 0.016, 0.005]), 0.004)
            curve(g, [[-0.167, 0.517], [-0.125, 0.513], [-0.088, 0.483]])
            paint(g, null, pal.ink, 0.02)
            cut(g, pal.pink, () => { g.beginPath(); g.ellipse(-0.092, 0.634, 0.045, 0.061, -0.5, 0, TAU) }, 0.006)
          })
          // The guard, grip and blade rock together in his fist.
          const hand = 1.044 - agape * 0.035 + gulp * 0.02
          frame(g, -0.394, hand, -0.06 + Math.sin(l.clock * 1.7) * 0.036, () => {
            cut(g, pal.orange, () => cutLimb(g, [[0, -0.054], [-0.008, -0.24], [-0.042, -0.424], [-0.016, -0.59]], [0.038, 0.035, 0.023, 0.003]))
            cut(g, pal.ink, () => cutLimb(g, [[0, -0.082], [0, 0.11]], [0.026, 0.026]))
            cut(g, pal.ink, () => cutLimb(g, [[-0.095, -0.065], [0, -0.088], [0.098, -0.072]], [0.017, 0.025, 0.018]))
            cut(g, pal.white, () => curve(g, [[-0.052, 0.106], [-0.07, 0.058], [-0.066, 0.036], [-0.076, 0.014], [-0.059, -0.011], [0.008, -0.019], [0.035, -0.009], [0.053, 0.037], [0.038, 0.103]], true))
            cut(g, pal.white, () => cutLimb(g, [[0.044, 0.065], [0.039, 0.018], [0.003, -0.003]], [0.024, 0.025, 0.017]), 0.013)
          })
          // Violet, with a sleeve that a good deal could go up; and yellow at the neck.
          cut(g, pal.violet, () => curve(g, [[-0.337, 1.454], [-0.359, 1.24], [-0.258, 1.109], [-0.074, 1.095], [0.145, 1.082], [0.306, 1.147], [0.324, 1.31], [0.29, 1.455]], true))
          cut(g, pal.ink, () => poly(g, [[-0.48, 1.43], [0.4, 1.43], [0.4, 1.5], [-0.48, 1.5]]))
          cut(g, pal.violet, () => curve(g, [[-0.24, 1.129], [-0.302, 1.191], [-0.332, hand + 0.075], [-0.459, hand + 0.069], [-0.47, 1.275], [-0.413, 1.351], [-0.25, 1.312], [-0.177, 1.185]], true))
          cut(g, pal.violet, () => curve(g, [[0.062, 1.119], [0.246, 1.031], [0.347, 0.884], [0.529, 0.825], [0.422, 1.228], [0.195, 1.316], [0.107, 1.257]], true))
          if (f > 0.55 && k < d + 0.4) {
            // The sleeve swells round it as far as the cuff, and no further.
            g.save()
            poly(g, [[-0.5, 0.6], [0.61, 0.6], [0.36, 1.42], [-0.5, 1.42]]).clip()
            disc(g, bx, by, 0.22 * ramp01(f, 0.55, 0.85))
            paint(g, pal.violet)
            g.restore()
          }
          cut(g, pal.pink, () => { g.beginPath(); g.ellipse(0.48, 1.02, 0.06, 0.24, 0.3, 0, TAU) }, 0.01)
          const collar = 1.06 + 0.013 * kick(k - 0.16, 0.08, 0.215)
          cut(g, pal.yellow, () => curve(g, [[-0.225, 1.118], [-0.15, 1.045], [-0.017, collar], [0.148, 1.044], [0.225, 1.122], [0.139, 1.144], [0.102, 1.12], [0.049, 1.181], [-0.012, 1.148], [-0.082, 1.184], [-0.14, 1.123]], true), 0.009)
        })
      },
    }),
    contraption<{ on: number; off: number; cx: number }>({
      name: 'the frond',
      weight: 2,
      on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      clear: (on) => (on.startsWith('RR') ? [[0, 1]] : []),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        p.to(cx - 0.3, 0)
        const at = p.t
        // It gives as the ball goes out along it, and lets go of it at the bottom.
        p.along((f) => { const [x, y] = even(leaf(f))(0.2 + f * 0.62); return [cx + x + Math.sin(f * Math.PI) * 0.03, y - 0.26 + f * 0.04] }, 0.74, 26)
        const off = p.t
        p.hop(cx + 0.42, 1, 0.14, 0.02)
        p.to(...exitOf(on))
        return { path: p, s: { on: at, off, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        const k = l.since(s.on)
        const d = s.off - s.on
        const f = k < d ? k / d : Math.max(0, 1 - smooth(ramp01(k, d, d + 0.34))) + wobble(Math.max(0, k - d - 0.3), 0.9, 3) * -0.16
        if (s.cx) cut(g, pal.ink, () => poly(g, [[-0.5, 0.22], [s.cx - 0.4, 0.22], [s.cx - 0.4, 0.29], [-0.5, 0.29]]))
        if (ex > s.cx + 1) cut(g, pal.ink, () => poly(g, [[s.cx + 0.5, 1.22], [ex, 1.22], [ex, 1.29], [s.cx + 0.5, 1.29]]))
        frame(g, s.cx, 0, 0, () => {
          cut(g, pal.ink, () => cutLimb(g, [[-0.36, 1.46], [-0.42, 0.9], [-0.44, 0.26]], [0.06, 0.05, 0.04]))
          frond(g, pal.ink, leaf(f), 0.27, 5, 0.7)
        })
      },
    }),
  ],
  props: [
    { w: 1, h: 2, max: 1, of: 'weed', draw: (g, pal, rng) => weed(g, pal[rng.pick(['white', 'yellow', 'orange', 'ink'])], rng, 0.5, 1.66, 1.25, rng.range(-0.08, 0.08), 1.05) },
    { w: 2, h: 3, max: 1, of: 'weed', draw: (g, pal, rng) => weed(g, pal[rng.pick(['white', 'pink', 'green', 'ink'])], rng, 1, 2.92, 2.75, rng.range(-0.06, 0.06), 1.5) },
    { w: 2, h: 2, max: 1, of: 'card', draw(g, pal, rng) { const [card, own] = [rng.pick(HUES), rng.pick(['white', 'ink', 'orange'])]; cut(g, pal[card], () => poly(g, [[0.14, 0.2], [1.8, 0.12], [1.88, 1.82], [0.2, 1.88]])); weed(g, pal[own === card ? 'ink' : own], rng, 1, 1.72, 1.35, 0, 1.25) } },
    {
      w: 2, h: 3, max: 1, weight: 1.3,
      draw(g, pal, rng) {
        // A window for a chapel, by somebody who did not go to it.
        const [a, b, c] = [pal.yellow, pal.green, pal.pink]
        const arch = () => { g.beginPath(); g.moveTo(0.12, 2.9); g.lineTo(0.12, 1.0); g.arc(1, 1.0, 0.88, Math.PI, TAU); g.lineTo(1.88, 2.9); g.closePath() }
        cut(g, a, arch)
        g.beginPath()
        g.moveTo(0.98, 2.9)
        g.arc(1, 1.0, 0.88, -Math.PI / 2 - 0.02, 0)
        g.lineTo(1.88, 2.9)
        paint(g, pal.white)
        g.save()
        arch()
        g.clip()
        for (const [x, fill, d] of [[0.55, b, -1], [1.44, c, 1]] as const) frond(g, fill, [[x, 2.82], [x + d * 0.08, 2.0], [x - d * 0.06, 1.2], [x, 0.5]], 0.32, 7, 0.7)
        for (const [x, y, f] of [[0.2, 2.6, c], [1.74, 0.72, b], [1.0, 0.36, c], [1.0, 1.62, b], [1.0, 2.66, c]] as const) frame(g, x, y, rng.range(-0.4, 0.4), () => cut(g, f, () => { curve(g, [[0, -0.16], [0.1, -0.04], [0.05, 0.13], [-0.06, 0.12], [-0.1, -0.03]], true) }, 0.01))
        g.restore()
        line(g, pal.ink, 0.03, [0.98, 0.14], [0.98, 2.9])
        for (const y of [1.0, 1.96]) line(g, pal.ink, 0.024, [0.12, y], [1.88, y])
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal, rng) {
        // A jug, with something from the garden in it.
        const hue = rng.pick([pal.pink, pal.orange, pal.violet])
        for (const [a, l] of [[-0.42, 0.86], [0, 1.02], [0.42, 0.82]] as const) weed(g, pal.green, rng, 0.5, 1.24, l, a, 0.72)
        cut(g, pal.ink, () => { curve(g, [[0.72, 1.3], [0.94, 1.34], [0.92, 1.62], [0.72, 1.7], [0.74, 1.6], [0.83, 1.55], [0.84, 1.42], [0.73, 1.4]], true) })
        cut(g, hue, () => { curve(g, [[0.32, 1.12], [0.68, 1.12], [0.66, 1.26], [0.8, 1.5], [0.7, 1.88], [0.3, 1.88], [0.2, 1.5], [0.34, 1.26]], true) })
        for (const y of [1.46, 1.62]) cut(g, pal.white, () => { curve(g, [[0.32, y], [0.42, y - 0.06], [0.5, y + 0.02], [0.6, y - 0.05], [0.7, y + 0.01], [0.6, y + 0.03], [0.5, y + 0.08], [0.4, y + 0.02]], true) }, 0.008)
      },
    },
    {
      w: 2, h: 2, max: 1, of: 'card',
      draw(g, pal, rng) {
        // What was cut out, and what it was cut out of.
        const [a, b] = rng.pick([[pal.pink, pal.white], [pal.green, pal.yellow], [pal.violet, pal.white], [pal.orange, pal.ink]])
        cut(g, a, () => poly(g, [[0.12, 0.12], [1.0, 0.1], [1.0, 1.88], [0.1, 1.9]]))
        cut(g, b, () => poly(g, [[1.0, 0.1], [1.88, 0.14], [1.9, 1.86], [1.0, 1.88]]))
        const one = `${rng.next()}`
        for (const d of [-1, 1]) {
          g.save()
          rect(g, d < 0 ? 0 : 1, 0, 1, 2, null)
          g.clip()
          weed(g, d < 0 ? b : a, makeRng(one), 1, 1.76, 1.56, 0, 1.5)
          g.restore()
        }
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal, rng) {
        // The sky over somewhere he went once, sixteen years before.
        const sky = pal[rng.pick(['green', 'violet', 'pink', 'orange'])]
        cut(g, sky, () => poly(g, [[0.06, 0.08], [1.94, 0.05], [1.92, 0.94], [0.09, 0.92]]))
        for (const [x, y, s, a, d] of [[0.42, 0.37, 0.9, -0.3, 1], [1.12, 0.62, 1, 0.2, 1], [1.56, 0.3, 0.72, -0.1, -1]] as const) frame(g, x, y, a, () => {
          cut(g, pal.white, () => { curve(g, [[0.34, 0.0], [0.2, -0.06], [0.1, -0.05], [0.02, -0.28], [-0.12, -0.36], [-0.08, -0.12], [-0.2, -0.02], [-0.4, -0.1], [-0.32, 0.03], [-0.42, 0.12], [-0.16, 0.08], [-0.02, 0.1], [0.06, 0.3], [0.16, 0.3], [0.12, 0.08], [0.24, 0.04]], true) }, 0.012)
          disc(g, 0.22, -0.02, 0.018)
          paint(g, sky)
        }, d * s, s)
      },
    },
    {
      w: 2, h: 2, max: 1,
      draw(g, pal, rng) {
        // A face, in nine strokes. The tenth would have spoiled it.
        cut(g, pal[rng.pick(['white', 'yellow'])], () => poly(g, [[0.2, 0.1], [1.84, 0.16], [1.8, 1.9], [0.16, 1.84]]))
        const ink = (w: number, ...pts: Pt[]) => { g.lineCap = 'round'; curve(g, pts); paint(g, null, pal.ink, w) }
        ink(0.075, [0.62, 0.6], [0.56, 1.06], [0.74, 1.5], [1.04, 1.68], [1.32, 1.46], [1.46, 1.0], [1.4, 0.56])
        ink(0.075, [0.5, 0.92], [0.5, 0.52], [0.78, 0.28], [1.1, 0.26], [1.42, 0.42], [1.54, 0.8], [1.5, 1.1])
        ink(0.05, [0.9, 0.32], [0.7, 0.52], [0.62, 0.72])
        ink(0.05, [1.0, 0.3], [1.2, 0.46], [1.38, 0.62])
        for (const d of [-1, 1]) {
          ink(0.06, [1.02 + d * 0.12, 0.78], [1.02 + d * 0.24, 0.72], [1.02 + d * 0.36, 0.79])
          ink(0.045, [1.02 + d * 0.14, 0.94], [1.02 + d * 0.24, 0.89], [1.02 + d * 0.34, 0.95], [1.02 + d * 0.24, 0.98], [1.02 + d * 0.14, 0.94])
          disc(g, 1.02 + d * 0.24, 0.935, 0.035)
          paint(g, pal.ink)
        }
        ink(0.055, [1.0, 0.8], [0.98, 1.08], [0.92, 1.2], [1.06, 1.22])
        ink(0.055, [0.84, 1.38], [0.96, 1.34], [1.03, 1.37], [1.1, 1.34], [1.22, 1.38], [1.03, 1.47], [0.84, 1.38])
      },
    },
    {
      w: 1, h: 1, max: 1,
      draw(g, pal, rng) {
        // A pomegranate, open.
        const hue = pal[rng.pick(['orange', 'pink'])]
        cut(g, hue, () => { curve(g, [[0.4, 0.2], [0.42, 0.06], [0.5, 0.14], [0.58, 0.06], [0.6, 0.2], [0.82, 0.34], [0.86, 0.62], [0.66, 0.88], [0.36, 0.88], [0.14, 0.64], [0.18, 0.34]], true) })
        cut(g, pal.white, () => { curve(g, [[0.5, 0.3], [0.7, 0.42], [0.72, 0.62], [0.52, 0.76], [0.32, 0.66], [0.3, 0.42]], true) }, 0.008)
        for (const [x, y] of [[0.42, 0.44], [0.54, 0.42], [0.62, 0.52], [0.4, 0.57], [0.51, 0.55], [0.6, 0.63], [0.48, 0.67]]) { oval(g, x, y, 0.04, 0.052, 0.4); paint(g, hue === pal.pink ? pal.orange : pal.pink) }
      },
    },
    {
      w: 3, h: 1, max: 1,
      draw(g, pal, rng) {
        // The pool. He was seventy-nine, and wanted to see some divers.
        cut(g, pal.white, () => poly(g, [[0.05, 0.05], [2.95, 0.02], [2.93, 0.93], [0.07, 0.94]]))
        const [hue, sea] = rng.pick([['ink', 'green'], ['pink', 'green'], ['ink', 'violet'], ['orange', 'violet']] as const)
        const d = rng.sign()
        // Water, with a top to it that somebody can swim along: what is above it is out of it, and the rest is seen through the one in front. It ends where the sheet does.
        const top = (dy: number): Pt[] => Array.from({ length: 13 }, (_, i): Pt => [0.06 + i * 0.24, 0.47 + dy + (i % 2 ? -0.035 : 0.035)])
        const water = (dy: number) => { g.beginPath(); curveOn(g, top(dy)); g.lineTo(2.93, 0.934); g.lineTo(0.07, 0.944); g.closePath(); paint(g, pal[sea]) }
        water(0)
        frame(g, 1.5, 0.5, 0, () => whole(g, pal[hue], [
          // On the chest, one arm coming over while the other is down under, and both legs kicking.
          () => limbOn(g, [[-0.5, 0.03], [-0.1, -0.03], [0.3, -0.05]], [0.085, 0.1, 0.12]),
          () => limbOn(g, [[0.27, -0.09], [0.6, -0.36], [0.98, -0.18], [1.18, 0.05]], [0.075, 0.06, 0.05, 0.032]),
          () => limbOn(g, [[-0.42, 0.0], [-0.84, -0.03], [-1.22, -0.1]], [0.085, 0.066, 0.026]),
          () => limbOn(g, [[-0.42, 0.03], [-0.8, 0.03], [-1.1, 0.0]], [0.085, 0.066, 0.026]),
          () => limbOn(g, [[0.3, -0.05], [0.42, -0.06], [0.5, -0.07]], [0.06, 0.05, 0.05]),
          () => { g.moveTo(0.68, -0.08); g.ellipse(0.56, -0.08, 0.12, 0.1, 0, 0, TAU) },
        ], 0.01), d, 1)
        water(0.1)
        // Fish, that are going the same way.
        for (const [x, y, k] of [[0.62, 0.77, 1], [1.5, 0.83, 0.8], [2.3, 0.75, 1]] as const) frame(g, d < 0 ? 3 - x : x, y, 0, () => cut(g, pal.yellow, () => curve(g, [[0.15, 0], [0.04, -0.055], [-0.08, -0.012], [-0.17, -0.06], [-0.145, 0], [-0.17, 0.06], [-0.08, 0.012], [0.04, 0.055]], true), 0.008), d * k, k)
      },
    },
  ],
}
/** The parakeet goes up a stem as they do: it reaches with the neck, comes up after it, and brings up last what it has hold of. */
function perched(l: Live, s: { a: number; m: number; step: number; pace: number; part: number }): { y: number; beak: number; hold: number; grip: Pt; held: number } {
  const k = l.since(s.a)
  // It lets go sooner if there is hardly time to be back for the next.
  const end = Math.min(s.m * s.pace, l.T - 0.22)
  const q = Math.min(s.m - 1e-6, k / s.pace)
  const back = smooth(ramp01(k, Math.min(end + 0.12, l.T - 0.2), l.T - 0.02))
  const on = (f0: number, f1: number) => 0.14 - (Math.floor(q) + smooth(ramp01(q % 1, f0, f1))) * s.step * (1 - back)
  const y = on(0.15 * s.part, 1 - 0.15 * s.part)
  const held = k < end ? 1 : 1 - smooth(ramp01(k, end, end + 0.1)) + smooth(ramp01(k, l.T - 0.12, l.T))
  const ball = on(0.385 * s.part, 1)
  return { y, beak: on(0, 1 - 0.3 * s.part) - 0.44, hold: on(0.5 * s.part, 1) + 0.02, grip: [0.03 + 0.01 * held, y + 0.12 + (ball - y) * held], held }
}
/** Down through the sword swallower, from the back of the mouth to the elbow. */
const GULLET = even([[0.09, 0.68], [0.04, 0.95], [0.03, 1.2], [0.14, 1.25], [0.27, 1.1]])
/** Where two of them have hold of each other's hands, in a ring seen from a little above. */
function joint(a: number): Pt {
  return [2 + Math.cos(a) * 1.5, -0.86 + Math.sin(a) * (Math.sin(a) > 0 ? 0.26 : 0.42)]
}
/** Seconds in which one of them goes all the way round, and in which he takes two steps; and how much of those a foot is down. */
const [LAP, PACE, DOWN] = [10, 10 / 12, 0.58]
/** How long after he got hold of a ball he has a foot under the next. */
const TOSS = LAP - 0.46
/** Where in the ring he is, `u` seconds after he got hold of one, and where on the grass that is. */
const round = (u: number): number => Math.PI + ((u + 1) / LAP) * TAU
const grass = (a: number): Pt => [2 + Math.cos(a) * (1.24 + 0.46 * Math.cos(a) ** 4), 0.02 + Math.sin(a) * 0.32]
/** One of his feet, the left of the two or the right: put down where he will be halfway through standing on it, and there until he has gone by. */
function footOf(u: number, d: 1 | -1): Pt {
  const half = d > 0 ? 0.5 : 0
  const q = (u - TOSS) / PACE + half
  const n = Math.floor(q)
  const put = (k: number): Pt => {
    // This one goes under the ball as it comes in.
    if (d < 0 && k === -1) return [0.03, 0.19]
    const [x, y] = grass(round(TOSS + (k + 1 - half - DOWN / 2) * PACE))
    return [x + d * 0.24, y + 0.08]
  }
  const [[x, y], [v, w]] = [put(n - 1), put(n)]
  const f = Math.min(1, (q - n) / (1 - DOWN))
  // And the next step sends it up.
  const up = d < 0 && n === 0 ? kick(u - TOSS, 0.12, (1 - DOWN) * PACE) * 0.42 : Math.sin(f * Math.PI) * 0.12
  return [x + (v - x) * smooth(f), y + (w - y) * smooth(f) - up]
}
/** The dancers, those on the far side of the ring or those on the near. They have their backs to the middle of it. */
function ringOf(l: Live, on: number, side: 1 | -1): void {
  const { g, pal } = l
  const ring = Array.from({ length: 5 }, (_, i): [number, number, number] => { const u = l.since(on) + i * 2; return [i, u, round(u)] })
  for (const [i, u, a] of ring.filter(([, , a]) => (Math.sin(a) > 0 ? 1 : -1) === side).sort((p, q) => Math.sin(p[2]) - Math.sin(q[2]))) {
    const near = Math.sin(a)
    const s = 1.36
    const [x, y] = grass(a)
    // Whichever of the five it is that has got this far round.
    const who = (((i - l.count(on)) % 5) + 5) % 5
    // Down when the feet are apart and up as they come together; and right down over the ball.
    const low = 0.06 + 0.09 * near * Math.cos(((u - TOSS) / PACE - 0.42) * TAU)
    const toss = smooth(ramp01(u, 8.9, 9.46)) * (1 - smooth(ramp01(u, TOSS, 9.95)))
    // They lean out against each other.
    const lean = Math.cos(a) * 0.34 * (1 - toss)
    const hands: [Pt, Pt] = [joint(a + TAU / 10), joint(a - TAU / 10)]
    // An arm that goes away from us, or comes toward us, looks short and not bent.
    const [p, q] = hands.map(([h]) => Math.max(-1, Math.min(1, (x - h) / 0.8)))
    acrobat(g, [pal.pink, pal.orange, pal.violet, pal.yellow, pal.ink][who], s, [x - Math.cos(a) * 0.08 - toss * 0.15, y - 0.5 * s + low + toss * 0.15], lean, hands, [footOf(u, -1), footOf(u, 1)], [p, q, 1, -1], near)
  }
}
/** An elephant's trunk, from down with the ball to right up over its head. */
function trunk(f: number): Pt[] {
  const low: Pt[] = [[0.56, -0.12], [0.34, 0.02], [0.2, 0.22], [0.0, 0.26], [-0.12, 0.2]]
  const high: Pt[] = [[0.56, -0.16], [0.34, -0.26], [0.22, -0.46], [0.18, -0.66], [0.2, -0.8]]
  return low.map(([x, y], i): Pt => [x + (high[i][0] - x) * f + Math.sin(f * Math.PI) * -0.05 * i, y + (high[i][1] - y) * f])
}
/** The spine of a frond with something heavy `f` of the way out along it. */
function leaf(f: number): Pt[] {
  return [[-0.44, 0.27], [-0.16, 0.2 + f * 0.1], [0.12 - f * 0.02, 0.2 + f * 0.36], [0.34 - f * 0.1, 0.26 + f * 0.74], [0.46 - f * 0.18, 0.34 + f * 0.96]]
}
/** How far behind the scissors the paper is before it has curled right away. */
const CURL = 1.25
/** A strip of paper from `a` to `b`, cut as far as `by` from the left: one piece as long as there is any of it to hold it together. */
function sheet(g: G, fill: string, a: number, b: number, by: number, curl = CURL): void {
  if (b <= a) return
  const to = Math.min(b, by)
  const half = (e: number): [Pt[], Pt[]] => {
    const [inner, outer]: [Pt[], Pt[]] = [[], []]
    for (let i = 0; i <= 8; i++) {
      const x = to + (a - to) * (i / 8)
      const f = Math.max(0, by - x) / curl
      inner.push([x, e * 0.41 * f ** 0.77])
      outer.unshift([x, e * (0.42 + 0.065 * f * f)])
    }
    return [inner, outer]
  }
  if (by <= a) return cut(g, fill, () => rect(g, a, -0.42, b - a, 0.84, null))
  const [[p, q], [u, v]] = [half(-1), half(1)]
  if (by < b) cut(g, fill, () => poly(g, [...p, ...q, [b, -0.42], [b, 0.42], ...[...v].reverse(), ...[...u].reverse()]))
  else for (const [i, o] of [[p, q], [u, v]]) cut(g, fill, () => poly(g, [...i, ...o]))
}
export type { Pal }
