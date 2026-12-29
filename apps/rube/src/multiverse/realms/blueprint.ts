import { BEAT, H, W } from '../atlas'
import { BALL, Path, TAU, V, contraption, corners, disc, elbow, exitOf, flat, frame, line, oval, paint, poly, ramp01, rect, row, runOf, say, smooth, wobble, type G, type Pal, type Pt, type Realm } from '../kit'
import { around, dot, DOWN, edge, ferry, hand, nooks, rail, shape, stage, stepAt, stripe, track, trip, type Pen } from '../rides'
import { screwLift } from '../works'

// A drawing that can be measured. Extension lines, witness marks, section hatches and one yellow pencil.
const sheets = [
  { ground: '#12528a', ink: '#effffe', a: '#f6d565', b: '#7dcdee', c: '#ef845a', pale: '#124572' },
  { ground: '#235977', ink: '#eefdf4', a: '#eabe75', b: '#91d7cf', c: '#fc9468', pale: '#163f58' },
  { ground: '#3d4779', ink: '#fffaeb', a: '#fba681', b: '#acbbe9', c: '#ffdf89', pale: '#30345f' },
]
const rule: Pen = (g, p) => {
  stripe(g, p.ink, 0.37)
  stripe(g, p.pale, 0.334)
  stripe(g, p.b, 0.024, 0.21, 0.05, 0.03, 0.05)
  edge(g, p.ink, 0.37, 0.018)
}
/** How long a thing is. The number is over the line, or where there is no room for that in a gap in it, so far to either side. */
function measure(g: G, p: Pal, w: number, flip: 1 | -1 = 1, gap = 0): void {
  line(g, p.b, 0.017, [0, 0.25], [0, -0.12], [0, 0], [w / 2 - gap, 0])
  line(g, p.b, 0.017, [w / 2 + gap, 0], [w, 0], [w, -0.12], [w, 0.25])
  for (const d of [1, -1]) frame(g, d === 1 ? 0 : w, 0, 0, () => shape(g, p.ink, [0, 0], [0.18, 0.046], [0.18, -0.046]), d, 1)
  say(g, String(Math.round(100 * w)), w / 2, gap ? 0.017 : -0.16, 0.21, '$ monospace', p.ink, flip)
}
function gear(g: G, p: Pal, x: number, y: number, r: number, a: number): void {
  frame(g, x, y, a, () => {
    // The root and the teeth are one outline, including where two wheels mesh.
    g.beginPath()
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12
      g.arc(0, 0, 0.81, a - 0.36, a - 0.16)
      for (const d of [-1, 1]) g.lineTo(Math.cos(a + d * 0.079), Math.sin(a + d * 0.079))
      g.lineTo(0.81 * Math.cos(a + 0.16), 0.81 * Math.sin(a + 0.16))
    }
    g.closePath()
    paint(g, p.ground, p.ink, 0.041)
    around(g, 0, 0, 6, 0, () => dot(g, 0.51, 0, 0.175, p.pale, p.b, 0.035))
    dot(g, 0, 0, 0.22, p.ground, p.a, 0.059)
  }, r)
}

const sweep = (f: number) => Math.PI * (1.5 - 0.5 * Math.cos(Math.PI * f))
/** Over how much of the way the compass has the ball stop, and start again; and how long it draws, with that taken out of it. */
const EASE = 0.15
const drawTime = 1.17 - (2 * EASE) / V

const at = (x: number, y: number, r: number, a: number): Pt => [x + r * Math.cos(a), y + r * Math.sin(a)]
/** Two short lines that cross, where something turns. */
const centre = (g: G, p: Pal, x: number, y: number, r: number): void => { line(g, p.b, 0.017, [x - r, y], [x + r, y]); line(g, p.b, 0.017, [x, y - r], [x, y + r]) }
/** Something that does not move: a line, hatched on the far side. It is under what it holds, or turned by `a` to be round some other side of it. */
const footing = (g: G, p: Pal, x: number, y: number, w: number, a = 0): void => frame(g, x, y, a, () => {
  line(g, p.ink, 0.024, [-w / 2, 0], [w / 2, 0])
  const n = Math.round(w / 0.065)
  for (let i = 0; i < n; i++) line(g, p.ink, 0.014, [((i + 0.75) / n - 0.5) * w, 0.01], [((i + 0.75) / n - 0.5) * w - 0.045, 0.062])
})
/** And the sign for a pivot on it. */
const mount = (g: G, p: Pal, x: number, y: number, a = 0, w = 0.27): void => frame(g, x, y, a, () => {
  poly(g, [[0, 0], [0.085, 0.145], [-0.085, 0.145]])
  paint(g, p.ground, p.ink, 0.02)
  footing(g, p, 0, 0.145, w)
})
/* ------------------------------------------------------------------ the great ones */

const GENEVA = { x: 2, c: 1, r: Math.SQRT1_2 }
/** How far round the wheel is, in quarters, `t` after a pin has gone in. */
const quarter = (t: number): number => {
  if (t >= 1) return 1
  const b = (t - 0.5) * Math.PI / 2
  return 0.5 + Math.atan2(GENEVA.r * Math.sin(b), GENEVA.c - GENEVA.r * Math.cos(b)) / (Math.PI / 2)
}
/** The driver never stops, and the wheel hardly ever goes. */
const geneva = contraption<number>({
  name: 'the Geneva wheel', on: ['RRRRRR'], big: true, firm: true,
  clear: (on) => stage(on, -1, 1),
  make(_rng, on) {
    const { x } = GENEVA
    const path = new Path().to(x - 1.3, 0).to(x - 1, 0, 0.85, 'out').wait(0.08)
    const go = path.t
    const swing = (k: number) => path.along((f) => at(x, 0, 1, Math.PI + (Math.PI / 2) * (k + quarter(f))), 1, 40)
    swing(0).wait(1)
    swing(1).wait(0.06).to(x + 1.3, 0, 0.85, 'in').to(...exitOf(on))
    return { path, s: go }
  },
  draw(l, go) {
    const { g, pal: p } = l
    const { x, c, r } = GENEVA
    rail(l, rule, [-0.5, 0], [x - 1.16, 0])
    rail(l, rule, [x + 1.16, 0], [4.5, 0])
    // The casing, from one side over to the other, with a foot on the track at either end.
    g.beginPath()
    g.arc(x, 0, 1.25, Math.PI + 0.165, TAU - 0.165)
    paint(g, null, p.ink, 0.045)
    for (const s of [-1, 1]) line(g, p.ink, 0.045, [x + s * 1.19, -0.2], [x + s * 1.32, -0.2])
    const t = l.since(go)
    const a = (quarter(t) * Math.PI) / 2
    const [dx, dy] = at(x, 0, c, (Math.PI * 3) / 4)
    // It turns the other way, half round to a ball, with a pin at either end.
    const b = -Math.PI / 4 + Math.PI / 4 - (t * Math.PI) / 2
    dot(g, dx, dy, r + 0.09, p.pale, p.b, 0.024)
    // The wheel is a cross, and each arm is slit for the pin and cupped for the ball.
    frame(g, x, 0, a, () => {
      g.beginPath()
      for (let i = 0; i < 4; i++) {
        const q = (i * Math.PI) / 2
        const put = (r: number, o: number): Pt => [r * Math.cos(q) - o * Math.sin(q), r * Math.sin(q) + o * Math.cos(q)]
        g.lineTo(...put(1.02, -0.32))
        g.lineTo(...put(1.02, -0.225))
        g.quadraticCurveTo(...put(0.8, -0.2), ...put(0.74, -0.085))
        g.lineTo(...put(0.27, -0.085))
        g.lineTo(...put(0.27, 0.085))
        g.lineTo(...put(0.74, 0.085))
        g.quadraticCurveTo(...put(0.8, 0.2), ...put(1.02, 0.225))
        g.lineTo(...put(1.02, 0.32))
        g.quadraticCurveTo(...put(0.44, 0.44), 1.02 * Math.cos(q + Math.PI / 2) + 0.32 * Math.sin(q + Math.PI / 2), 1.02 * Math.sin(q + Math.PI / 2) - 0.32 * Math.cos(q + Math.PI / 2))
      }
      g.closePath()
      paint(g, p.ground, p.ink, 0.04)
      dot(g, 0, 0, 0.13, p.pale, p.ink, 0.03)
    })
    const pins = [at(dx, dy, r, b), at(dx, dy, r, b + Math.PI)]
    line(g, p.a, 0.13, ...pins)
    for (const pin of pins) dot(g, ...pin, 0.07, p.a, p.ink, 0.026)
    dot(g, dx, dy, 0.13, p.a, p.ink, 0.03)
  },
})

/* ------------------------------------------------------------------ along */

const LEVEL = 0.12
/** It is not. The bubble will tell you so, from whichever end has gone up. */
const level = contraption<{ on: number; off: number; m: number; h: number }>({
  name: 'the spirit level', scraps: 'both', on: ['RRR', 'RRRR'], weight: 1.5,
  make(_rng, on) {
    const n = runOf(on)
    const m = (n - 1) / 2
    const h = n === 2 ? 0.74 : 0.84
    const path = new Path().to(m - h, 0)
    const start = path.t
    path.along((f) => {
      const x = (2 * f - 1 + 0.05 * Math.sin(f * TAU)) * h
      return [m + x, -h * LEVEL + x * LEVEL * lean(f)]
    }, (2 * h) / 1.5, 50)
    const off = path.t
    path.to(...exitOf(on))
    return { path, s: { on: start, off, m, h } }
  },
  draw(l, { on, off, m, h }) {
    const { g, pal: p, n } = l
    rail(l, rule, [-0.5, 0], [m - h - 0.05, 0])
    rail(l, rule, [m + h + 0.05, 0], [n - 0.5, 0])
    const tilt = (t: number): number => {
      const u = ((t % l.T) + l.T) % l.T
      return u < off - on ? lean(u / (off - on)) : 1 - 2 * smooth(ramp01(u, off - on + 0.05, Math.min(l.T - 0.02, off - on + 0.6)))
    }
    const t = l.since(on)
    footing(g, p, m, 0.43, 0.6)
    shape(g, p.ink, [m - 0.16, 0.43], [m + 0.16, 0.43], [m, 0.26])
    frame(g, m, BALL - h * LEVEL, LEVEL * tilt(t), () => {
      rect(g, -h, 0, 2 * h, 0.2, p.a, p.ink, 0.03)
      g.beginPath()
      g.roundRect(-0.36, 0.045, 0.72, 0.11, 0.055)
      paint(g, p.pale, p.ink, 0.02)
      oval(g, -0.25 * tilt(t - 0.09), 0.09, 0.075, 0.038)
      paint(g, p.ink)
      for (const s of [-1, 1]) line(g, p.b, 0.018, [s * 0.1, 0.05], [s * 0.1, 0.15])
    })
  },
})
/** Which end is down: the near one, until the ball is past the middle. */
const lean = (f: number): number => 2 * smooth(ramp01(f, 0.44, 0.74)) - 1

const WALK = { r: 0.2, beat: 0.4 }
/** Up, along, down and back, under a row of things that only ever go along. */
const walking = contraption<{ from: number; k: number; go: number }>({
  name: 'the walking beam', scraps: 'both', on: ['RRR', 'RRRR'], firm: true, weight: 1.5,
  spills: (on) => row(runOf(on), 1),
  make(_rng, on) {
    const n = runOf(on)
    const { r, beat } = WALK
    const k = n === 2 ? 3 : 5
    const from = (n - 1) / 2 - k * r
    const path = new Path().to(from, 0, 1.2, 'out').wait(0.04)
    const go = path.t
    for (let i = 0; i < k; i++) {
      path.along((f) => [from + r * (2 * i + 1 - Math.cos(f * Math.PI)), -r * Math.sin(f * Math.PI)], beat / 2, 10)
      if (i < k - 1) path.wait(beat / 2)
    }
    path.wait(0.03).to(...exitOf(on), 1.2, 'in')
    return { path, s: { from, k, go } }
  },
  draw(l, { from, k, go }) {
    const { g, pal: p, n } = l
    const { r, beat } = WALK
    rail(l, rule, [-0.5, 0], [from - 0.23, 0])
    rail(l, rule, [from + 2 * r * k + 0.23, 0], [n - 0.5, 0])
    const a = Math.PI + ((l.tau - go) / beat) * TAU
    const [x, y] = [from + r + r * Math.cos(a), r * Math.sin(a)]
    const mid = from + r * k
    // Two plates with the same bites out of them: one stands still.
    const plate = (x0: number, y0: number, count: number, foot: number) => {
      g.beginPath()
      g.moveTo(x0 - 0.23, y0 + foot)
      g.lineTo(x0 - 0.23, y0 + 0.14)
      for (let i = 0; i < count; i++) g.arc(x0 + 2 * r * i, y0, 0.22, Math.PI - 0.69, 0.69, true)
      g.lineTo(x0 + 2 * r * (count - 1) + 0.23, y0 + 0.14)
      g.lineTo(x0 + 2 * r * (count - 1) + 0.23, y0 + foot)
      g.closePath()
    }
    plate(from, 0, k + 1, 0.53)
    paint(g, p.pale, p.ink, 0.03)
    // It goes round on two cranks, which turn on the one that stands.
    const cranks = [-1, 1].map((s) => mid + s * (n === 2 ? 0.4 : 0.6))
    for (const c of cranks) {
      line(g, p.ink, 0.05, [c, 0.265], [c + r * Math.cos(a), 0.265 + y])
      dot(g, c, 0.265, 0.04, p.ink)
    }
    plate(x, y, k, 0.305)
    paint(g, p.a)
    for (const c of cranks) {
      dot(g, c + r * Math.cos(a), 0.265 + y, 0.035, p.c, p.ink, 0.02)
    }
  },
})

const OVAL = { a: 0.98, b: 0.58 }
/** Two blocks in a cross, neither of which can go anywhere but straight; and an ellipse. */
const trammel = contraption<{ on: number; off: number }>({
  name: 'the trammel', scraps: 'both', on: ['RRRR'], firm: true, weight: 1.5,
  clear: (on) => row(runOf(on), -1),
  spills: () => [[1, 1]],
  make(_rng, on) {
    const path = new Path().to(1 - OVAL.a, 0, 1.2, 'out')
    const start = path.t
    path.along((f) => { const q = Math.PI * (1 + smooth(f)); return [1 + OVAL.a * Math.cos(q), OVAL.b * Math.sin(q)] }, 0.95, 44)
    const off = path.t
    path.ramp(1 + OVAL.a + 0.3, 0, 0, 1.4).to(...exitOf(on), 1.344)
    return { path, s: { on: start, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p, n } = l
    const { a, b } = OVAL
    rail(l, rule, [-0.5, 0], [1 - a - 0.24, 0])
    rail(l, rule, [1 + a + 0.24, 0], [n - 0.5, 0])
    const t = l.since(on)
    const d = off - on
    const q = Math.PI * (1 + (t < d ? smooth(t / d) : 1 - smooth(ramp01(t, d + 0.34, l.T - 0.26))))
    g.beginPath()
    g.ellipse(1, 0, a, b, 0, Math.PI, TAU)
    g.setLineDash([0.09, 0.05])
    paint(g, null, p.b, 0.02)
    g.setLineDash([])
    // The cross, and the slots in it.
    const s = a - b
    const slots = [[s + 0.13, 0.115], [0.115, s + 0.12]]
    for (const [w, h] of slots) { g.beginPath(); g.rect(1 - w, -h, 2 * w, 2 * h); paint(g, null, p.ink, 0.06) }
    for (const [w, h] of slots) rect(g, 1 - w, -h, 2 * w, 2 * h, p.pale)
    const [ex, ey]: Pt = [1 + a * Math.cos(q), b * Math.sin(q)]
    const across: Pt = [1 + s * Math.cos(q), 0]
    const down: Pt = [1, -s * Math.sin(q)]
    rect(g, across[0] - 0.1, -0.115, 0.2, 0.23, p.b)
    rect(g, 0.885, down[1] - 0.09, 0.23, 0.18, p.b)
    const turn = Math.atan2(ey - down[1], ex - down[0])
    frame(g, ex, ey, turn, () => {
      line(g, p.a, 0.075, [-0.24, 0], [-a, 0])
      g.beginPath()
      g.arc(0, 0, BALL + 0.045, 1.05, TAU - 1.05)
      paint(g, null, p.a, 0.07)
    })
    for (const c of [across, down]) dot(g, ...c, 0.048, p.ink)
  },
})

/* ------------------------------------------------------------------ up a step */

/** Round and round on the one side, and straight up and down on the other. */
const yoke = contraption<{ x: number; on: number; off: number }>({
  name: 'the Scotch yoke', scraps: 'in', on: ['RURR', 'RRURR'], firm: true, weight: 1.6,
  clear: corners,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().to(x - 0.3, 0).to(x, 0, 0.85, 'out').wait(0.04)
    const start = path.t
    path.along((f) => [x, -(1 - Math.cos(f * Math.PI)) / 2], 0.8, 30)
    const off = path.t
    path.to(x + 0.3, -1, 0.85, 'in').to(...exitOf(on))
    return { path, s: { x, on: start, off } }
  },
  draw(l, { x, on, off }) {
    const { g, pal: p } = l
    // The guide hangs from the track. Take it under the white rim.
    line(g, p.b, 0.03, [x + 0.34, 0.42], [x + 0.34, -0.84])
    rail(l, rule, [-0.5, 0], [x - 0.3, 0])
    rail(l, rule, [x + 0.24, -1], [l.at(1e9).x, -1])
    const t = l.since(on)
    const d = off - on
    // Up on the far side of the wheel and down on the near one.
    const a = Math.PI / 2 - Math.PI * (t < d ? t / d : 1 + smooth(ramp01(t, d + 0.32, l.T - 0.36)))
    const c: Pt = [x + 0.94, -0.12]
    const pin: Pt = [c[0] + 0.5 * Math.cos(a), c[1] + 0.5 * Math.sin(a)]
    dot(g, ...c, 0.5, p.pale, p.ink, 0.036)
    centre(g, p, ...c, 0.47)
    // The slot is as wide as the wheel. The ball's end of it is bent up to where the ball is.
    const y = pin[1]
    g.beginPath()
    g.roundRect(x + 0.35, y - 0.1, 1.17, 0.2, 0.1)
    paint(g, null, p.a, 0.06)
    line(g, p.a, 0.06, [x - 0.29, y - 0.15], [x + 0.26, y - 0.15], [x + 0.26, y], [x + 0.35, y])
    line(g, p.ink, 0.07, c, pin)
    dot(g, ...c, 0.07, p.ink)
    dot(g, ...pin, 0.075, p.c, p.ink, 0.026)
  },
})

const RULERS = { l: 1.08, y: 0.32, low: Math.asin(1 - 1 / 1.08) }
const swung = (f: number): number => RULERS.low + (Math.PI / 2 - RULERS.low) * f
/** Whatever else they do they will not be out of true. */
const rulers = contraption<{ x: number; on: number; off: number }>({
  name: 'the parallel rulers', on: ['RRURR'], firm: true, weight: 1.8,
  clear: corners,
  make(_rng, on) {
    const x = stepAt(on) + 0.35
    const spot = (f: number): Pt => [x - RULERS.l * Math.cos(swung(f)), RULERS.y - RULERS.l * Math.sin(swung(f)) - 0.24]
    const from = spot(0)
    const path = new Path().to(from[0] - 0.3, 0).to(...from, 0.85, 'out').wait(0.04)
    const start = path.t
    path.along((f) => spot(f < 0.6 ? 0.5 * (f / 0.6) ** 2 : 0.5 + 0.5 * (1 - (1 - (f - 0.6) / 0.4) ** 1.25)), 0.86, 40)
    const off = path.t
    path.to(...exitOf(on), 1.4)
    return { path, s: { x, on: start, off } }
  },
  draw(l, { x, on, off }) {
    const { g, pal: p } = l
    const { l: long, y } = RULERS
    const t = l.since(on)
    const d = off - on
    const f0 = t / d
    // Wait until the ball has rolled off the raised ruler before swinging it back.
    const f = t < d ? (f0 < 0.6 ? 0.5 * (f0 / 0.6) ** 2 : 0.5 + 0.5 * (1 - (1 - (f0 - 0.6) / 0.4) ** 1.25)) : 1 - smooth(ramp01(t, d + 0.24, l.T - 0.39))
    const a = swung(f)
    const from = x - long * Math.cos(swung(0))
    rail(l, rule, [-0.5, 0], [from - 0.34, 0])
    rail(l, rule, [x + 0.34, -1], [l.at(1e9).x, -1])
    g.beginPath()
    g.arc(x, y - 0.24, long, Math.PI + RULERS.low, Math.PI * 1.5)
    g.setLineDash([0.09, 0.05])
    paint(g, null, p.b, 0.02)
    g.setLineDash([])
    const top: Pt = [x - long * Math.cos(a), y - long * Math.sin(a)]
    for (const s of [-0.22, 0.22]) for (const [ink, lw] of [[p.pale, 0.055], [p.ink, 0.034]] as const) line(g, ink, lw, [x + s, y + 0.055], [top[0] + s, top[1] + 0.055])
    footing(g, p, x, y + 0.09, 0.68)
    for (const [cx, cy] of [[x, y], top] as Pt[]) {
      rect(g, cx - 0.34, cy - 0.05, 0.68, 0.14, p.a, p.ink, 0.024)
      for (let i = 0; i < 9; i++) line(g, p.pale, 0.016, [cx - 0.28 + i * 0.07, cy - 0.03], [cx - 0.28 + i * 0.07, cy + (i % 4 ? 0.005 : 0.035)])
      for (const s of [-0.22, 0.22]) dot(g, cx + s, cy + 0.055, 0.026, p.ink)
    }
  },
})

/* ------------------------------------------------------------------ down a step */

const SNAIL = { pivot: [-0.4, 0.73] as Pt, arm: 1.46, roll: 0.4, x: 0, y: 1.09, fall: 0.62 }
const dip = (f: number): number => Math.asin((0.5 * (2 * f - 1)) / SNAIL.arm)
/** How far down the arm is, `t` after it has begun to go. */
const eased = (t: number): number => (t < SNAIL.fall ? smooth(t / SNAIL.fall) : 1 - smooth(ramp01(t, SNAIL.fall + 0.3, 1.86)))
/** It takes most of the turn to get the arm up, and lets it down in what is left. */
const cam = contraption<{ x: number; on: number }>({
  name: 'the cam', scraps: 'out', on: ['RRDR', 'RRDRR'], firm: true, weight: 1.8,
  clear: nooks,
  make(_rng, on) {
    const { pivot, arm, fall } = SNAIL
    const spot = (f: number): Pt => [pivot[0] + arm * Math.cos(dip(f)), pivot[1] - 0.2325 + arm * Math.sin(dip(f))]
    const path = new Path().to(spot(0)[0] - 0.3, 0).to(...spot(0), 0.85, 'out').wait(0.05)
    const start = path.t
    path.along((f) => spot(smooth(f)), fall, 26).wait(0.03)
    path.to(spot(1)[0] + 0.3, 1, 0.85, 'in').to(...exitOf(on))
    return { path, s: { x: spot(0)[0], on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p } = l
    const { pivot, arm, roll } = SNAIL
    rail(l, rule, [-0.5, 0], [x - 0.3, 0])
    rail(l, rule, [x + 0.34, 1], [l.at(1e9).x, 1])
    const t = l.since(on)
    const a = dip(eased(t))
    const rise = (s: number): number => SNAIL.y - (pivot[1] + roll * Math.sin(dip(eased(s))) + 0.075)
    // Its edge is the arm's whole day, once round.
    poly(g, Array.from({ length: 72 }, (_, i): Pt => at(SNAIL.x, SNAIL.y, rise((i / 72) * 2), -Math.PI / 2 + ((i / 72) * 2 - t) * Math.PI)))
    paint(g, p.pale, p.ink, 0.036)
    centre(g, p, SNAIL.x, SNAIL.y, 0.44)
    mount(g, p, SNAIL.x, SNAIL.y)
    dot(g, SNAIL.x, SNAIL.y, 0.05, p.ink)
    mount(g, p, ...pivot, Math.PI)
    frame(g, ...pivot, a, () => {
      line(g, p.a, 0.075, [0, 0], [arm, 0])
      dot(g, roll, 0.02, 0.06, p.c, p.ink, 0.024)
    })
    const end: Pt = [pivot[0] + arm * Math.cos(a), pivot[1] + arm * Math.sin(a)]
    // The pin slides along the tray so its lips clear the rails through the whole stroke.
    const y = end[1]
    line(g, p.a, 0.065, [x - 0.27, y - 0.03], [x - 0.23, y], [x + 0.27, y], [x + 0.31, y - 0.03])
    dot(g, ...end, 0.045, p.ink)
    dot(g, ...pivot, 0.065, p.ink)
  },
})

const pull = (f: number): number => smooth(ramp01(f, 0, 0.56)) + 0.1 * Math.sin(ramp01(f, 0.44, 1) * Math.PI)
/** One ball weighs exactly one cell. */
const balance = contraption<{ x: number; on: number; off: number }>({
  name: 'the spring balance', scraps: 'both', on: DOWN, weight: 1.6,
  clear: (on) => [...nooks(on), [stepAt(on), -1]],
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().to(x - 0.3, 0).to(x, 0, 0.85, 'out')
    const start = path.t
    path.along((f) => [x, pull(f)], 0.62, 34)
    const off = path.t
    path.to(x + 0.34, 1, 0.9, 'in').to(...exitOf(on))
    return { path, s: { x, on: start, off } }
  },
  draw(l, { x, on, off }) {
    const { g, pal: p } = l
    rail(l, rule, [-0.5, 0], [x - 0.4, 0])
    rail(l, rule, [x + 0.4, 1], [l.at(1e9).x, 1])
    const t = l.since(on)
    const d = off - on
    // It stays until the track has the ball, but is up again and has done bobbing before the next one is over it.
    const up = Math.min(d + 0.66, l.T - 0.4)
    const bob = Math.min(0.4, l.T - 0.36 - up)
    const back = smooth(ramp01(t, up - 0.22, up))
    const y = t < d ? pull(t / d) : 1 - back - 0.35 * bob * wobble(Math.max(0, t - up + 0.02), bob, bob * 8.75)
    const tip = 0.1 * smooth(ramp01(t, d - 0.02, d + 0.12)) * (1 - back)
    const hook = y - 0.4
    footing(g, p, x, -1.42, 0.6, Math.PI)
    // Leave air between turns even when the pan is empty.
    const coil = Array.from({ length: 13 }, (_, i): Pt => [x + (i === 0 || i === 12 ? 0 : i % 2 ? 0.12 : -0.12), -1.36 + (hook - 0.06 + 1.36) * (i / 12)])
    line(g, p.ink, 0.04, [x, -1.42], ...coil, [x, hook])
    // Read it off here.
    line(g, p.b, 0.022, [x + 0.4, -0.5], [x + 0.4, 0.815])
    for (let i = 0; i <= 10; i++) line(g, p.b, 0.02, [x + 0.4, -0.4 + i * 0.1], [x + (i % 5 ? 0.44 : 0.5), -0.4 + i * 0.1])
    line(g, p.c, 0.05, [x, hook], [x + 0.38, hook])
    frame(g, x, hook, tip, () => {
      for (const s of [-1, 1]) line(g, p.a, 0.028, [s * 0.32, 0.62], [0, 0])
      rect(g, -0.35, 0.6, 0.7, 0.06, p.a)
    })
    dot(g, x, hook, 0.05, p.a)
  },
})

/* ------------------------------------------------------------------ straight up */

const NIP = 1.25
/** One on either side, and each is going the way the other is not. */
const belts = contraption({
  name: 'the two belts', on: ['UUU', 'UUUU'], weight: 1.4,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, 0.5).to(0, 0.3).to(0, 0.7 - n, NIP).to(...exitOf(on))
    return { path, s: null }
  },
  draw(l) {
    const { g, pal: p, n } = l
    const [y0, y1] = [0.28, 0.72 - n]
    const r = 0.12
    const out = BALL + 0.02 + r
    // As far as they have run, which is as far as a ball goes with them.
    const far = l.clock * (l.T / BEAT) * NIP
    for (const s of [-1, 1]) {
      const x = s * out
      const long = y0 - y1
      g.beginPath()
      g.arc(x, y1, r, Math.PI, TAU)
      g.arc(x, y0, r, 0, Math.PI)
      g.closePath()
      paint(g, p.pale, p.a, 0.05)
      // Stitches in it: up the inside, over, down the outside and under.
      const half = long + Math.PI * r
      const gap = half / Math.round(half / 0.24)
      for (let at = far % gap; at < 2 * half; at += gap) {
        const k = at < half ? 1 : -1
        const on = at % half
        const a = Math.max(0, on - long) / r
        frame(g, x, k > 0 ? y1 : y0, 0, () => frame(g, 0, k * Math.max(0, long - on), s * a, () => line(g, p.ink, 0.022, [-k * s * (r - 0.014), 0], [-k * s * (r + 0.014), 0])))
      }
      for (const y of [y0, y1]) frame(g, x, y, (s * far) / r, () => { dot(g, 0, 0, r - 0.025, p.ground, p.ink, 0.024); line(g, p.ink, 0.022, [-0.09, 0], [0.09, 0]) })
    }
    // What they turn on goes from the one to the other, over the end of the track.
    for (const [y, end] of [[y0, 0.49], [y1, 0.51 - n]]) {
      line(g, p.ink, 0.04, [-out, y], [-out, end], [out, end], [out, y])
      for (const s of [-1, 1]) dot(g, s * out, y, 0.036, p.ink)
    }
  },
})

const RAM = { x: 0.78, hinge: 0.35, pivot: 0.28, finger: 0.31, lift: 1.2, rise: 0.78 }
/** A ball may go up past the finger. It may not come down again. */
const ram = contraption<{ slip: number; on: number; off: number }>({
  name: 'the telescopic ram', on: ['UUU'], firm: true, weight: 1.6,
  clear: () => [[1, 0], [1, -1]],
  make(_rng, on) {
    const path = new Path(0, 0.5).to(0, -0.13, 1.2, 'out')
    const slip = path.t
    const rest = RAM.hinge - 0.03 - BALL
    path.in(0, rest, 0.13, 'in').wait(0.04)
    const start = path.t
    path.along((f) => [0, rest - RAM.lift * f ** 1.35], RAM.rise, 34)
    const off = path.t
    path.in(...exitOf(on), 0.22)
    return { path, s: { slip, on: start, off } }
  },
  draw(l, { slip, on, off }) {
    const { g, pal: p } = l
    const { x, hinge, pivot, finger, lift } = RAM
    const t = l.since(on)
    const d = off - on
    const up = lift * (t < d ? (t / d) ** 1.35 : 1 - smooth(ramp01(t, d + 0.08, l.T - on - 0.06)))
    // The stages come out a bit at a time, all together.
    for (const [w, q, top] of [[0.1, 1, 0.22], [0.17, 2 / 3, 0.17], [0.24, 1 / 3, 0.13], [0.31, 0, 0.09]]) rect(g, x - w / 2, -top - up * q, w, top + 0.43, q === 1 ? p.ink : p.pale, p.ink, 0.03)
    footing(g, p, x, 0.43, 0.48)
    line(g, p.a, 0.07, [x + 0.06, -0.21 - up], [pivot, -0.21 - up], [pivot, hinge - up])
    // The ball puts the finger up as it comes, from a little before it is in here, and it drops behind it.
    const r = BALL + 0.03
    const lifted = (y: number): number => {
      const h = hinge - y
      const e = Math.hypot(pivot, h)
      // How far out along the finger they touch: no further than the end of it.
      const out = Math.min(finger, Math.sqrt(e * e - r * r))
      return Math.max(0, Math.atan2(h, pivot) + Math.acos(Math.min(1, (e * e + out * out - r * r) / (2 * e * out))))
    }
    const since = l.since(0)
    const top = lifted(l.at(slip).y)
    const a = since < slip ? lifted(l.at(since).y) : Math.max(top * (1 - ramp01(since, slip, slip + 0.09) ** 2), lifted(0.5 + V * (l.T - since)))
    frame(g, pivot, hinge - up, a, () => line(g, p.a, 0.06, [0, 0], [-finger, 0]))
    dot(g, pivot, hinge - up, 0.055, p.ink)
  },
})

/* ------------------------------------------------------------------ straight down */

const TAPE = { x: 0.31, home: 0.26, out: 1 }
/** Every one of them has been measured, and every one of them has been a hundred. */
const tape = contraption<{ on: number; off: number }>({
  name: 'the steel tape', on: ['DDD'], weight: 1.6,
  clear: () => [[1, 0]],
  make(_rng, on) {
    const rest = TAPE.home - 0.03 - BALL
    const path = new Path(0, -0.5).to(0, rest)
    const start = path.t
    path.along((f) => [0, rest + TAPE.out * f ** 1.4], 0.64, 30)
    const off = path.t
    path.wait(0.09).in(0, exitOf(on)[1], 0.36, 'in')
    return { path, s: { on: start, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p } = l
    const { x, home, out } = TAPE
    const t = l.since(on)
    const d = off - on
    const f = t < d ? (t / d) ** 1.4 : 1 - ramp01(t, d + 0.34, d + 0.52) ** 1.6
    const y = home + out * f
    const jolt = 0.05 * wobble(Math.max(0, t - d - 0.52), 0.35, 4) * (t > d + 0.5 ? 1 : 0)
    const drop = 1.57 * smooth(ramp01(t, d + 0.02, d + 0.12)) * (1 - smooth(ramp01(t, d + 0.42, d + 0.56)))
    const sway = t > d ? 0.1 * wobble(Math.max(0, t - d - 0.05), 0.3, 3) * f : 0
    frame(g, x, 0.2, -sway, () => {
      rect(g, -0.065, 0, 0.13, y - 0.16, p.a)
      for (let u = 0.1; y - 0.2 - u > 0.02; u += 0.1) line(g, p.pale, 0.018, [-0.065, y - 0.2 - u], [Math.round(u * 10) % 5 ? -0.015 : 0.04, y - 0.2 - u])
      frame(g, 0.01, y - 0.2, -drop, () => line(g, p.ink, 0.055, [0, 0], [-0.46, 0]))
      dot(g, 0.01, y - 0.2, 0.038, p.a, p.ink, 0.022)
    })
    line(g, p.ink, 0.06, [1, -0.12], [1.18, -0.12])
    footing(g, p, 1.2, -0.12, 0.4, -Math.PI / 2)
    frame(g, 0.66, -0.12, jolt, () => {
      g.beginPath()
      g.roundRect(-0.42, -0.35, 0.8, 0.7, [0.3, 0.3, 0.08, 0.04])
      paint(g, p.pale, p.ink, 0.036)
      frame(g, 0, -0.02, f * 5, () => { dot(g, 0, 0, 0.21, p.a, p.ink, 0.026); line(g, p.ink, 0.03, [-0.1, 0], [0.1, 0]) })
    })
  },
})

const FLAP = { a: [-0.4, 0.06] as Pt, b: [0.4, 0.92] as Pt, long: 0.6, turn: 1.12 }
/** Where a ball is that has got `s` along the first flap (or the second), at `a`. */
const upon = (which: 0 | 1, s: number, a: number): Pt => {
  const [x, y] = which ? FLAP.b : FLAP.a
  const k = which ? -1 : 1
  return [x + k * (s * Math.cos(a) + 0.23 * Math.sin(a)), y + s * Math.sin(a) - 0.23 * Math.cos(a)]
}
/** When one is up the other is down, and the ball has a use for both. */
const flaps = contraption<{ a: number; b: number }>({
  name: 'the flip and the flop', on: ['DDD'], weight: 1.6,
  make(_rng, on) {
    const { turn, long } = FLAP
    const path = new Path(0, -0.5).to(...upon(0, 0.4, 0), 1.7)
    const a = path.t
    path.along((f) => upon(0, 0.4 + (long - 0.4) * f * f, turn * f * f), 0.3, 18)
    path.in(...upon(1, 0.34, 0), 0.13, 'in')
    const b = path.t
    path.along((f) => upon(1, 0.34 + (long - 0.34) * f * f, turn * f * f), 0.3, 18).in(...exitOf(on), 0.12)
    return { path, s: { a, b } }
  },
  draw(l, { a, b }) {
    const { g, pal: p } = l
    const { turn, long } = FLAP
    const t = l.since(a)
    const f = t < 0.3 ? (t / 0.3) ** 2 : t < b - a ? 1 : t < b - a + 0.3 ? 1 - ((t - b + a) / 0.3) ** 2 : 0
    const settle = 0.07 * (wobble(Math.max(0, t - 0.3), 0.3, 4) * (t > 0.3 && t < b - a ? 1 : 0) - wobble(Math.max(0, t - (b - a + 0.3)), 0.4, 4) * (t > b - a + 0.3 ? 1 : 0))
    const q = turn * f - Math.abs(settle) * (f > 0.5 ? 1 : -1)
    // One link keeps them so, on a short crank at the back of each.
    const ear = (c: Pt): Pt => [c[0] + 0.12 * Math.cos(q + 2), c[1] + 0.12 * Math.sin(q + 2)]
    line(g, p.b, 0.034, ear(FLAP.a), ear(FLAP.b))
    for (const [c, s] of [[FLAP.a, 1], [FLAP.b, -1]] as [Pt, 1 | -1][]) {
      mount(g, p, ...c, Math.PI, 0.17)
      line(g, p.ink, 0.045, c, ear(c))
      frame(g, ...c, s > 0 ? q : q - turn, () => line(g, p.a, 0.06, [0, 0], [s * long, 0]))
      dot(g, ...ear(c), 0.035, p.b)
      dot(g, ...c, 0.06, p.ink)
    }
  },
})

export const blueprint: Realm = {
  id: 'blueprint', school: 'Engineering drawings',
  names: [['Patent', 'Metric', 'Section', 'Detail', 'Model'], ['No. 8', 'A–A', 'No. 31', 'Fig. 6', 'IV']],
  pals: sheets,
  ring: { fill: '#114679', ink: '#eeffff', lw: 0.029, bead: '#ffdb5a', n: 4, shape: 'square' },
  ball: (g, b, p) => flat(g, b, p.ink, 0.033, (h, r) => { for (const d of [-1, 1]) line(h, p.b, 0.018, [-r * 0.47, r * 0.47 * d], [r * 0.47, -r * 0.47 * d]) }),
  track: track(rule),
  ground(g, p) {
    rect(g, 0, 0, W, H, p.ground)
    for (let i = 0; i <= 45; i++) {
      const c = p.b + (i % 5 ? '3d' : '80')
      line(g, c, 0.009, [i / 5, 0], [i / 5, H])
      line(g, c, 0.009, [0, i / 5], [W, i / 5])
    }
  },
  kit: [
    contraption({
      name: 'the drawing compass', big: true, firm: true, on: ['RRRRRR'],
      clear: () => [...row(5, -1), ...row(5, -2)],
      make() {
        const path = new Path().stop(0.13, 0, V, EASE)
        const start = path.t
        path.along((f) => [2 + 1.87 * Math.cos(sweep(f)), 1.87 * Math.sin(sweep(f))], drawTime, 54).start(4.5, 0, V, EASE)
        return { path, s: start }
      },
      draw(l, start) {
        const { g, pal: p } = l
        rail(l, rule, [-0.5, 0], [0.13, 0])
        rail(l, rule, [3.87, 0], [4.5, 0])
        frame(g, 0.13, -2.25, 0, () => measure(g, p, 3.74, l.flip, 0.26))
        const a = sweep(trip(l, start, drawTime))
        for (let i = 1; i < 18; i++) frame(g, 2, 0, Math.PI + i * Math.PI / 18, () => {
          line(g, p.ink, 0.017, [1.91, 0], [i % 3 ? 1.98 : 2.03, 0])
        })
        // From the corner of the one track to the corner of the other.
        const corner = Math.asin(0.2 / 1.87)
        if (a > Math.PI + corner) {
          g.beginPath()
          g.arc(2, 0, 1.87, Math.PI + corner, Math.min(a, TAU - corner))
          stripe(g, p.a, 0.054)
        }
        frame(g, 2, 0, a, () => {
          rect(g, 0, -0.104, 1.87, 0.208, p.a, p.ink, 0.024)
          for (let i = 0; i < 12; i++) line(g, p.pale, 0.021, [0.35 + i * 0.102, -0.1], [0.35 + i * 0.102, i % 5 ? -0.04 : 0.04])
          dot(g, 1.87, 0, 0.24, p.pale, p.ink)
        })
        gear(g, p, 2, 0, 0.48, a)
        const angle = Math.round((a - Math.PI) * 180 / Math.PI)
        dot(g, 2, 0, 0.345, p.pale, p.a, 0.022)
        say(g, angle + '°', 2, 0, 0.19, '$ monospace', p.a, l.flip)
      },
    }),
    screwLift(hand(0.027), { name: 'the sectioned screw', rail: (l, a, b) => rail(l, rule, a, b) }),
    ferry(rule, { name: 'the pantograph', on: 'RRURRR', top: -2, bottom: 0,
      draw({ g, pal: p }, { x, y }) {
        const fixed: Pt = [1.5, -2]
        for (const side of [-1, 1] as const) {
          const joint = elbow(fixed, [x, y], 1.28, 1.28, side)
          line(g, p.ink, 0.072, fixed, joint, [x, y])
          dot(g, ...joint, 0.116, p.a, p.ink, 0.02)
        }
        frame(g, ...fixed, Math.PI, () => mount(g, p, 0, 0), 1.7)
        dot(g, ...fixed, 0.14, p.pale, p.ink)
        dot(g, x, y, 0.255, p.ground, p.a, 0.07)
      },
    }),
    geneva,
    contraption({
      name: 'the vernier', on: ['RRR', 'RRRR'],
      clear: (on) => row(on.length - 1, -1),
      make(_rng, on) {
        const width = on.length - 1
        const mid = (width - 1) / 2
        const path = new Path().stop(mid, 0)
        const stop = path.t
        path.wait(0.54).start(width - 0.5, 0)
        return { path, s: { mid, stop } }
      },
      draw(l, { mid, stop }) {
        const { g, pal: p } = l
        rail(l, rule, [-0.5, 0], [l.n - 0.5, 0])
        // The jaws take the diameter, and have let go of it before the ball goes on.
        const t = l.since(stop)
        const close = smooth(ramp01(t, 0, 0.2)) * smooth(ramp01(t, 0.54, 0.34))
        const gap = 0.54 - 0.34 * close
        // The beam they slide on stands over the track, and is marked off along the top.
        for (const s of [-1, 1]) line(g, p.ink, 0.04, [mid + s * 0.92, -0.815], [mid + s * 0.92, -0.2])
        rect(g, mid - 0.96, -0.865, 1.92, 0.1, p.pale, p.ink, 0.022)
        for (let i = 1; i < 24; i++) line(g, p.b, 0.014, [mid - 0.96 + i * 0.08, -0.85], [mid - 0.96 + i * 0.08, i % 4 ? -0.825 : -0.8])
        frame(g, mid - gap, -1, 0, () => measure(g, p, 2 * gap, l.flip))
        for (const d of [-1, 1]) frame(g, mid + d * gap, 0, 0, () => {
          rect(g, 0, -0.83, 0.09, 0.9, p.a)
          rect(g, -0.04, -0.88, 0.24, 0.13, p.pale, p.ink, 0.022)
        }, d, 1)
      },
    }),
    level,
    walking,
    trammel,
    yoke,
    rulers,
    cam,
    balance,
    belts,
    ram,
    tape,
    flaps,
  ],
  props: [
    { w: 1, h: 2, max: 1, bare: true, draw(g, p) {
      frame(g, 0.32, 1.74, -Math.PI / 2, () => measure(g, p, 1.48))
      g.save()
      g.beginPath()
      g.rect(0.43, 0.26, 0.42, 1.48)
      g.clip()
      for (let i = -3; i < 15; i++) line(g, p.b, 0.016, [0.42, 0.67 + i * 0.1], [0.86, 0.25 + i * 0.1])
      g.restore()
      rect(g, 0.43, 0.26, 0.42, 1.48, null, p.ink, 0.02)
    } },
    { w: 2, h: 1, max: 1, bare: true, draw(g, p, rng) {
      for (let i = 0; i < 2; i++) {
        const x = 0.5 + i
        dot(g, x, 0.5, 0.38, p.pale, p.ink, 0.018)
        around(g, x, 0.5, 12, 0, () => line(g, p.ink, 0.013, [0.27, 0], [0.33, 0]))
        frame(g, x, 0.5, rng.range(-1.4, 1.4), () => line(g, p.a, 0.038, [0, 0.08], [0, -0.23]))
        dot(g, x, 0.5, 0.042, p.ink)
      }
    } },
    { w: 1, h: 1, max: 1, bare: true, draw(g, p) {
      line(g, p.ink, 0.029, [0.1, 0.8], [0.88, 0.8], [0.1, 0.14], [0.1, 0.8])
      line(g, p.b, 0.023, [0.23, 0.68], [0.56, 0.68], [0.23, 0.4], [0.23, 0.68])
    } },
    { w: 2, h: 2, max: 1, bare: true, draw(g, p) {
      frame(g, 0.26, 0.41, 0, () => measure(g, p, 1.48))
      disc(g, 1, 1.21, 0.74)
      stripe(g, p.b, 0.02, 0.12, 0.07)
    }, live(g, p, t) { gear(g, p, 1, 1.21, 0.67, t * 0.44) } },
    { w: 2, h: 1, max: 1, bare: true, draw(g, p, rng) {
      rect(g, 0.07, 0.12, 1.86, 0.76, p.pale, p.ink, 0.024)
      say(g, 'FIG. ' + rng.int(10, 99), 1, 0.43, 0.33, '$ monospace', p.ink)
      line(g, p.ink, 0.018, [0.3, 0.66], [1.7, 0.66])
    } },
    { w: 1, h: 1, max: 1, bare: true, draw(g, p) { around(g, 0.5, 0.5, 4, 0, () => line(g, p.ink, 0.02, [0, 0], [0.42, 0])); disc(g, 0.5, 0.5, 0.25); paint(g, null, p.b, 0.025) } },
  ],
}
