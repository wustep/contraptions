import { H, W } from '../atlas'
import { taper } from '../figures'
import { BALL, contraption, corners, curve, disc, even, exitOf, frame, glass, kick, line, oval, paint, Path, poly, ramp01, rect, round, row, runOf, sliver, smooth, TAU, wobble, type G, type Pal, type Pt, type Realm } from '../kit'
import { ALONG, bands, dot, DOWN, edge, FALL, LIFT, nooks, rail, shape, stage, stepAt, stripe, track, UP, type Pen } from '../rides'
import { mixHex } from '../../parts'

const flavours = [
  { ground: '#ffc2ce', ink: '#81384f', a: '#ed315b', b: '#40cfae', c: '#ffbf3c', pale: '#fff8e8' },
  { ground: '#aadfbf', ink: '#6f3545', a: '#ed654e', b: '#fb90af', c: '#ffc959', pale: '#fffbea' },
  { ground: '#d9bef7', ink: '#5d3161', a: '#c94479', b: '#58c8d1', c: '#ffb863', pale: '#fff9ef' },
]
const twist: Pen = (g, p) => {
  stripe(g, p.ink, 0.39)
  stripe(g, p.a, 0.33)
  bands(g, p.pale, 0.33, 3)
  edge(g, p.ink, 0.39, 0.03)
}
function sweet(g: G, p: Pal, x: number, y: number, r: number, c: string): void {
  dot(g, x, y, r, c, p.ink, 0.04)
}
function swirl(g: G, p: Pal, x: number, y: number, r: number, a: number): void {
  frame(g, x, y, a, () => {
    g.save()
    dot(g, 0, 0, 1, p.pale)
    g.clip()
    // A round centre and a full turn out past the rim, even at the narrow end.
    g.lineCap = 'round'
    g.beginPath()
    for (let i = 0; i <= 264; i++) {
      const t = i * TAU / 64
      const d = 0.065 + 0.28 * i / 64
      g.lineTo(Math.cos(t) * d, Math.sin(t) * d)
    }
    paint(g, null, p.a, 0.145)
    g.restore()
    disc(g, 0, 0, 1)
    paint(g, null, p.ink, 0.07)
  }, r)
}

/* ------------------------------------------------------------------ the great ones */

/** Two arms turn against each other and the taffy goes from the one to the other. So does anything that is in it. */
const taffy = contraption<{ r: number; start: number }>({
  name: 'the taffy puller', scraps: 'out', on: ['RRRRR'], big: true, firm: true,
  clear: (on) => stage(on, -1, 1),
  make() {
    // Over the first and under the second, half a turn of each to a ball.
    const r = 0.85
    const path = new Path().to(1.5 - 2 * r, 0)
    const start = path.t
    path.round(1.5 - r, 0, r, Math.PI, TAU, 2).round(1.5 + r, 0, r, Math.PI, 0, 2).to(3.5, 0)
    return { path, s: { r, start } }
  },
  draw(l, { r, start }) {
    const { g, pal: p } = l
    const a = (Math.PI * l.since(start)) / l.T
    const hubs = [1.5 - r, 1.5 + r]
    for (const x of hubs) rect(g, x - 0.08, 0, 0.16, 1.36, p.a, p.ink, 0.036)
    round(g, 0.1, 1.28, 2.8, 0.17, 0.07)
    paint(g, p.a, p.ink, 0.036)
    rail(l, twist, [-0.5, 0], [1.5 - 2 * r, 0])
    rail(l, twist, [1.5 + 2 * r, 0], [3.5, 0])
    const end = (i: 0 | 1, q: number): Pt => [hubs[i] + r * Math.cos(q), r * Math.sin(q)]
    // It is as thick as it is short, but never so thick as to show round two knobs that are together.
    const pull = (from: Pt, to: Pt) => {
      const long = Math.hypot(to[0] - from[0], to[1] - from[1])
      const fat = Math.min(0.38 + long * 0.4, 0.62 / (1 + long * 0.75))
      const strand: Pt[] = [from, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + 0.12 * Math.sin(a) * Math.min(1, long)], to]
      for (const [ink, w] of [[p.ink, fat + 0.07], [p.b, fat], [p.pale, fat * 0.24]] as const) { curve(g, strand); paint(g, null, ink, w) }
    }
    pull(end(0, Math.PI + a), end(1, -a))
    pull(end(0, a), end(1, Math.PI - a))
    for (const i of [0, 1] as const) {
      const q = i ? -a : a
      for (const [ink, w] of [[p.ink, 0.17], [p.c, 0.095]] as const) line(g, ink, w, end(i, q), end(i, q + Math.PI))
      dot(g, hubs[i], 0, 0.15, p.a, p.ink, 0.036)
      for (const o of [0, Math.PI]) dot(g, ...end(i, q + o), 0.26, p.c, p.ink, 0.04)
    }
  },
})

/** Three tiers on one pole, and none of them quite level. */
const cake = contraption<{ on: number[]; off: number[] }>({
  name: 'the layer cake', scraps: 'out', on: ['RRDDRRR'], big: true, firm: true, legs: true,
  clear: (on) => stage(on, -1, 2),
  make(_rng, on) {
    const path = new Path().to(0.58, onTier(0, 0.58, 0)[1])
    const [at, off] = [[path.t], [] as number[]]
    const roll = (i: number, x0: number, x1: number, dur: number, v: number) => {
      const start = path.t
      // `v` is how much of its going it has at the start.
      for (let k = 1; k <= 40; k++) { const f = k / 40; path.in(...onTier(i, x0 + (x1 - x0) * (v * f + (1 - v) * f * f), f * dur), dur / 40) }
      off.push(start + dur)
    }
    roll(0, 0.58, 2.46, 0.94, 0.84)
    path.hop(...onTier(1, 2.7, 0), 0.3, 0.07)
    at.push(path.t)
    roll(1, 2.7, 0.12, 1.62, 0.3)
    path.hop(...onTier(2, -0.16, 0), 0.32, 0.15)
    at.push(path.t)
    roll(2, -0.16, 3.28, 1.8, 0.5)
    path.to(...exitOf(on), 2)
    return { path, s: { on: at, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p } = l
    rail(l, twist, [-0.5, 0], [0.62, 0])
    rail(l, twist, [3.22, 2], [3.5, 2])
    rect(g, 1.43, -0.5, 0.14, 3.12, p.pale, p.ink, 0.036)
    round(g, 1.04, 2.62, 0.92, 0.07, 0.035)
    paint(g, p.b, p.ink, 0.036)
    TIERS.forEach(({ y, half }, i) => frame(g, 1.5, y, lean(i, l.since(on[i])) + 0.05 * SIDE[i] * wobble(l.since(off[i]), 0.8, 2), () => {
      g.save()
      round(g, -half, 0, 2 * half, 0.35, 0.07)
      paint(g, [p.b, p.c, p.a][i])
      g.clip()
      // The icing has run a little.
      const n = Math.round(half * 5)
      const w = (2 * half) / n
      g.beginPath()
      g.moveTo(-half, -0.04)
      for (let j = 0; j < n; j++) g.ellipse(-half + (j + 0.5) * w, 0.07, w / 2, j % 2 ? 0.13 : 0.06, 0, Math.PI, 0, true)
      g.lineTo(half, -0.04)
      g.closePath()
      paint(g, p.pale, p.ink, 0.026)
      g.restore()
      round(g, -half, 0, 2 * half, 0.35, 0.07)
      paint(g, null, p.ink, 0.04)
    }))
    curve(g, [[1.5, -0.66], [1.54, -0.92], [1.72, -1.08]])
    paint(g, null, p.ink, 0.04)
    dot(g, 1.5, -0.62, 0.21, p.a, p.ink, 0.036)
    curve(g, [[1.38, -0.64], [1.41, -0.7], [1.46, -0.74]])
    paint(g, null, p.pale, 0.033)
  },
})
const TIERS = [{ y: 0.26, half: 0.92, a: 0.07 }, { y: 1.21, half: 1.34, a: -0.09 }, { y: 2.15, half: 1.76, a: 0.03 }]
const SIDE = [-1, 1, -1]
/** How far over a tier is, `t` seconds after something landed on the end of it. */
const lean = (i: number, t: number): number => TIERS[i].a + [0, 0.14, -0.05][i] * wobble(t, 1, 1.5)
const onTier = (i: number, x: number, t: number): Pt => [x, TIERS[i].y + (x - 1.5) * Math.tan(lean(i, t)) - BALL / Math.cos(lean(i, t))]

/** It comes round with the ball in the hollow of it, and turns it out at the top. */
const scoop = contraption<number>({
  name: 'the ice cream scoop', scraps: 'both', on: ['RRURR'], big: true, firm: true,
  clear: (on) => stage(on, -1, 1),
  make() {
    const path = new Path().to(0, 0).wait(0.06)
    const start = path.t
    path.along((f) => { const a = SCOOP.a + (Math.PI / 2) * smooth(f); return [1.5 + SCOOP.r * Math.cos(a), 0.5 + SCOOP.r * Math.sin(a)] }, 0.95, 32).to(2.5, -1)
    return { path, s: start }
  },
  draw(l, start) {
    const { g, pal: p } = l
    rail(l, twist, [-0.5, 0], [-0.24, 0])
    rail(l, twist, [2.19, -1], [2.5, -1])
    const t = l.since(start)
    const f = t < 0.95 ? smooth(t / 0.95) : 1 - smooth(ramp01(t, 1.12, l.T - 0.14))
    frame(g, 1.5, 0.5, SCOOP.a + (Math.PI / 2) * f, () => {
      line(g, p.ink, 0.17, [0, 0], [SCOOP.r - 0.3, 0])
      line(g, p.c, 0.09, [0, 0], [SCOOP.r - 0.3, 0])
      // The hollow is behind the ball all the way, so it is under it at the foot and pushing it off at the head.
      g.beginPath()
      g.arc(SCOOP.r, 0, 0.31, Math.PI - 0.35, TAU - 0.62)
      g.closePath()
      paint(g, p.b, p.ink, 0.045)
      g.beginPath()
      g.arc(SCOOP.r, 0, 0.25, Math.PI + 0.22, Math.PI + 0.96)
      paint(g, null, p.pale, 0.028)
    })
    // The cone stands in a ring, on two legs.
    round(g, 1.04, 1.38, 0.92, 0.07, 0.035)
    paint(g, p.b, p.ink, 0.036)
    for (const x of [1.13, 1.79]) rect(g, x, 0.88, 0.08, 0.5, p.a, p.ink, 0.036)
    // The waffle runs right to the sloping edges. The point rests on the stand.
    const cone: Pt[] = [[1.1, 0.6], [1.9, 0.6], [1.5, 1.37]]
    g.save()
    poly(g, cone)
    paint(g, p.c)
    g.clip()
    for (const d of [-1, 1]) for (const k of [0.25, 0.5, 0.75]) line(g, p.ink, 0.021, [1.5 + d * 0.4 * (2 * k - 1), 0.6], [1.5 + d * 0.4 * k, 1.37 - k * 0.77])
    g.restore()
    poly(g, cone)
    paint(g, null, p.ink, 0.038)
    round(g, 1.09, 0.84, 0.82, 0.09, 0.035)
    paint(g, p.a, p.ink, 0.036)
    curve(g, [[1.09, 0.66], [1.08, 0.4], [1.28, 0.14], [1.5, 0.08], [1.72, 0.14], [1.92, 0.4], [1.91, 0.66], [1.76, 0.72], [1.63, 0.65], [1.52, 0.76], [1.43, 0.75], [1.33, 0.65], [1.18, 0.73]], true)
    paint(g, p.a, p.ink, 0.045)
    curve(g, [[1.18, 0.39], [1.25, 0.28], [1.35, 0.21]])
    paint(g, null, p.pale, 0.038)
  },
})
const SCOOP = { r: Math.sqrt(2.5), a: Math.atan2(-0.5, -1.5) }

/* ------------------------------------------------------------------ along */

/** Done up, given a twist at both ends, and thought better of. */
const wrapper = contraption<{ x: number; on: number }>({
  name: 'the wrapper', on: ALONG, weight: 1.3,
  make(_rng, on) {
    const x = (runOf(on) - 1) / 2
    const path = new Path().stop(x, 0)
    const start = path.t
    path.wait(0.18).hop(x, 0, 0.4, 0.24).wait(0.16).start(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x }) {
    rail(l, twist, [-0.5, 0], [x - 0.5, 0])
    rail(l, twist, [x + 0.5, 0], [l.n - 0.5, 0])
  },
  over(l, { x, on }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const up = smooth(ramp01(t, 0, 0.17)) - smooth(ramp01(t, 0.6, 0.76))
    const y = t > 0.18 && t < 0.58 ? l.at(on + t).y : 0
    const turn = Math.cos(smooth(ramp01(t, 0.12, 0.66)) * TAU)
    frame(g, x, y, 0, () => {
      // Flat on the floor from the one rail to the other, and then up round it: all one sheet, with one line round it.
      const mid = 0.235 * (1 - up)
      const tall = 0.035 + 0.2 * up * (0.35 + 0.65 * Math.abs(turn))
      const [tip, notch] = [0.5 - 0.05 * up, 0.5 - 0.12 * up]
      const rim = Math.asin(Math.max(-1, (0.2 - 0.47 * up) / 0.27))
      const cup = () => { g.beginPath(); g.arc(0, 0, 0.27, rim, Math.PI - rim); g.closePath() }
      const ends = () => poly(g, [[0, mid - 0.035 - 0.04 * up], [tip, mid - tall], [notch, mid], [tip, mid + tall], [0, mid + 0.035 + 0.04 * up], [-tip, mid + tall], [-notch, mid], [-tip, mid - tall]])
      ends()
      paint(g, p.a, p.ink, 0.036)
      if (up === 0) return
      g.save()
      g.globalAlpha *= smooth(ramp01(up, 0, 0.16))
      cup()
      paint(g, p.a)
      g.clip()
      for (const s of [-1, 1]) { oval(g, s * 0.13 + 0.03 * turn, 0, 0.045, 0.27 * up); paint(g, p.pale) }
      g.restore()
      cup()
      paint(g, null, p.ink, 0.036 * smooth(ramp01(up, 0, 0.16)))
    })
  },
})

/** Both of them go up. One of them is meant to come down in the pan. */
const pancake = contraption<{ x: number; on: number; up: number }>({
  name: 'the pancake', scraps: 'in', on: ALONG, weight: 1.5,
  clear: (on) => row(runOf(on), -1),
  make(_rng, on) {
    const x = (runOf(on) - 2) / 2
    const path = new Path().stop(x, 0)
    const start = path.t
    path.in(x, 0.05, 0.1, 'out')
    for (let k = 1; k <= 8; k++) { const a = PAN.dip + (PAN.flick - PAN.dip) * (k / 8) ** 2; path.in(...inPan(x, a), 0.02) }
    const up = path.t
    path.hop(x + 1.12, 0, 0.62, 0.82).to(...exitOf(on))
    return { path, s: { x, on: start, up } }
  },
  draw(l, { x, on, up }) {
    const { g, pal: p } = l
    rail(l, twist, [-0.5, 0], [x - 0.36, 0])
    rail(l, twist, [x + 1.04, 0], [l.n - 0.5, 0])
    const t = l.since(on)
    const u = l.since(up)
    const d = up - on
    const a = t < 0.1 ? PAN.dip * smooth(t / 0.1) : t < d ? PAN.dip + (PAN.flick - PAN.dip) * ((t - 0.1) / (d - 0.1)) ** 2 : PAN.flick * (1 - smooth(ramp01(u, 0.05, 0.3))) - 0.12 * wobble(Math.max(0, u - 0.7), 0.5, 1.5)
    const [px, py] = [x + PAN.r, PAN.y]
    shape(g, p.ink, [px - 0.17, 0.48], [px + 0.17, 0.48], [px + 0.05, py], [px - 0.05, py])
    frame(g, px, py, a, () => {
      line(g, p.ink, 0.13, [0, 0], [-PAN.r + 0.3, 0])
      shape(g, p.ink, [-PAN.r + 0.29, 0], [-PAN.r + 0.25, 0.085], [-PAN.r + 0.32, 0.085], [-0.22, 0.065], [-0.22, -0.065])
      line(g, p.b, 0.06, [0, 0], [-PAN.r + 0.42, 0])
      const toss = ramp01(u, 0, 0.7)
      const cooked = (y: number, turn: number) => frame(g, -PAN.r, y, turn, () => { oval(g, 0, 0, 0.26, 0.055); paint(g, p.c, p.ink, 0.032) })
      if (t < d || toss >= 1) cooked(-0.075, 0)
      g.beginPath()
      g.moveTo(-PAN.r - 0.37, -0.11)
      g.lineTo(-PAN.r - 0.29, 0.07)
      g.lineTo(-PAN.r + 0.29, 0.07)
      g.lineTo(-PAN.r + 0.37, -0.11)
      g.lineTo(-PAN.r + 0.3, -0.11)
      g.lineTo(-PAN.r + 0.25, 0)
      g.lineTo(-PAN.r - 0.25, 0)
      g.lineTo(-PAN.r - 0.3, -0.11)
      g.closePath()
      paint(g, p.ink, p.ink, 0.03)
    })
    dot(g, px, py, 0.06, p.pale, p.ink, 0.034)
    const f = ramp01(u, 0, 0.7)
    if (t >= d && f < 1) {
      // Start and land at the centre of the pancake in the pan, even when the pan is tilted.
      const [ax, ay] = inPan(x, PAN.flick, 0.075)
      const [bx, by] = inPan(x, 0, 0.075)
      frame(g, ax + (bx - ax) * f, ay + (by - ay) * f - 3.4 * f * (1 - f), PAN.flick * (1 - f) + Math.PI * 3 * f ** 1.5, () => { oval(g, 0, 0, 0.26, 0.055); paint(g, p.c, p.ink, 0.032) })
    }
  },
})
const PAN = { r: 0.84, y: 0.33, dip: -0.06, flick: 0.52 }
/** The ball or the pancake, so far off the pan with the handle at that angle. */
const inPan = (x: number, a: number, height = 0.33): Pt => [x + PAN.r - PAN.r * Math.cos(a) + height * Math.sin(a), PAN.y - PAN.r * Math.sin(a) - height * Math.cos(a)]

/** Nothing crosses a jelly without its being mentioned for some time afterwards. */
const jelly = contraption<{ off: number; v: number }>({
  name: 'the jelly', on: ALONG, weight: 1.6, legs: true,
  clear: (on) => row(runOf(on), 1),
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path().to(-0.3, 0)
    const span = n - 0.4
    path.along((f) => [-0.3 + span * f, sink(f, n)], span / 1.35, n * 16)
    const off = path.t
    path.to(...exitOf(on))
    return { path, s: { off, v: 1.35 } }
  },
  draw(l, { off }) {
    const { g, pal: p, n } = l
    const [x0, x1] = [-0.3, n - 0.7]
    rail(l, twist, [-0.5, 0], [-0.29, 0])
    rail(l, twist, [n - 0.71, 0], [n - 0.5, 0])
    const t = l.since(off)
    const sway = 0.1 * wobble(t, 1.3, 3.5)
    const balls: Pt[] = []
    l.each(({ x, y }) => { if (x > x0 - 0.1 && x < x1 + 0.1) balls.push([x, y]) })
    // The top gives under a ball, and swells a little either side of it.
    const top = (x: number) => 0.2 + balls.reduce((h, [bx, by]) => { const d = (x - bx) / 0.27; return h + (by + 0.02) * Math.exp(-d * d) * (1 - 0.5 * d * d) }, 0) + 0.05 * wobble(t, 1.1, 3) * Math.sin(((x - x0) / (x1 - x0)) * TAU)
    // The two lips stay under their rails even as the middle wobbles.
    const m = n * 30
    const lip = (x: number): Pt => {
      const give = smooth(ramp01(Math.min(x - x0, x1 - x), 0, 0.2))
      const u = x + sway * give
      return [u, 0.194 + (top(u) - 0.194) * give]
    }
    const lid = Array.from({ length: m + 1 }, (_, i) => lip(x0 + ((x1 - x0) * i) / m))
    const side = (s: number, x: number): Pt[] => [[x + sway * 0.3 + s * 0.07, 0.26], [x + sway * 0.7 + s * 0.12, 0.6], [x + s * 0.15, 1.2]]
    const body = [...lid, ...side(1, x1), [x1, 1.2] as Pt, [x0, 1.2] as Pt, ...side(-1, x0).reverse()]
    curve(g, body, true)
    paint(g, p.a, p.ink, 0.045)
    for (let i = 1; i < n * 3 - 1; i++) {
      const u = i / (n * 3 - 1)
      const [x, y] = lip(x0 + (x1 - x0) * u)
      const foot = x0 - 0.15 + (x1 - x0 + 0.3) * u
      const flute = even([[x, y + 0.14], [(x + foot) / 2, 0.62], [foot, 1.07]])
      taper(g, flute, (f) => 0.035 + 0.03 * (1 - f), 12, true)
      paint(g, p.pale)
    }
    round(g, x0 - 0.2, 1.19, x1 - x0 + 0.4, 0.1, 0.05)
    paint(g, p.pale, p.ink, 0.036)
    round(g, (x0 + x1) / 2 - 0.26, 1.29, 0.52, 0.15, 0.045)
    paint(g, p.pale, p.ink, 0.036)
  },
})
/** How deep into it a ball is, that far across. */
const sink = (f: number, n: number): number => 0.15 * smooth(ramp01(f, 0, 0.16)) * smooth(ramp01(1 - f, 0, 0.16)) * (1 + 0.3 * Math.sin(f * TAU * (n - 0.5)))

/** It opens for a filling, goes over with it to the other end of the shelf, and rolls home shut. */
const macaroon = contraption<{ x: number; on: number; off: number }>({
  name: 'the macaroon', on: ALONG, firm: true, weight: 1.4,
  make(_rng, on) {
    const x = (runOf(on) - 2) / 2
    const path = new Path().stop(x, 0).wait(0.12)
    const start = path.t
    path.along((f) => [x + smooth(f), 0], 0.62, 24)
    const off = path.t
    path.wait(0.09).start(...exitOf(on))
    return { path, s: { x, on: start, off } }
  },
  draw(l, { x }) {
    const { g, pal: p, n } = l
    // Hang the shelf from the rails. Leave its end open where it rolls straight into another machine.
    const left = x > 0 || !l.first
    const right = x > 0 || !l.last
    if (left) {
      line(g, p.ink, 0.05, [x - 0.465, 0.1], [x - 0.465, 0.47])
      rail(l, twist, [-0.5, 0], [x - 0.44, 0])
    }
    if (right) {
      line(g, p.ink, 0.05, [x + 1.465, 0.1], [x + 1.465, 0.47])
      rail(l, twist, [x + 1.44, 0], [n - 0.5, 0])
    }
  },
  over(l, { x, on, off }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const d = off - on
    const f = t < d ? smooth(t / d) : 1 - smooth(ramp01(t, d + 0.46, l.T - 0.52))
    // How far from the middle of it the nearest ball is.
    let b = 9
    l.near(0.4, 0.4, ([bx]) => { if (Math.abs(bx - x - f) < Math.abs(b)) b = bx - x - f })
    // The upper half lies on that, and the end of it that is further off comes down on the lower half.
    const o = Math.abs(b)
    const high = 2 * FILL * (1 - ramp01(o, 0.42, 0.78) ** 2)
    const low = high * (1 - smooth(ramp01(o, 0, 0.42)))
    const end = low + ((high - low) * 0.8) / (0.4 + Math.min(o, 0.4))
    const gap = (low + end) / 4
    const tilt = -Math.sign(b) * Math.atan((end - low) / 0.8)
    const a = f * Math.PI
    // With a ball in it, it goes like a wheel. Shut, it is up on its edge half way and down on its back again.
    const settle = 0.028 * Math.sin(a) ** 8
    frame(g, x + f, settle + (1 - gap / FILL) * (0.02 + 0.144 * Math.abs(Math.cos(a)) ** 3), a, () => {
      for (const s of [-1, 1]) frame(g, 0, s * gap, s * Math.cos(a) < 0 ? tilt : 0, () => {
        g.beginPath()
        g.moveTo(-0.35, 0)
        g.lineTo(0.35, 0)
        g.bezierCurveTo(0.405, 0, 0.405, 0.07, 0.36, 0.075)
        g.bezierCurveTo(0.36, 0.32, -0.36, 0.32, -0.36, 0.075)
        g.bezierCurveTo(-0.405, 0.07, -0.405, 0, -0.35, 0)
        g.closePath()
        paint(g, p.b, p.ink, 0.042)
        // A pale filling just inside the frill.
        round(g, -0.35, 0.014, 0.7, 0.047, 0.023)
        paint(g, p.pale)
        g.beginPath()
        for (let i = 0; i < 7; i++) g.ellipse(-0.3 + i * 0.1, 0.08, 0.05, 0.035, 0, Math.PI, 0, true)
        paint(g, null, p.ink, 0.024)
      }, 1, s)
    })
    // Its edge passes behind the shelf.
    line(g, p.ink, 0.05, [x - 0.465, 0.47], [x + 1.465, 0.47])
  },
})
/** Half as far as the two halves of it are apart with a ball in it. */
const FILL = 0.164

/* ------------------------------------------------------------------ up a step */

/** Run, run, as fast as you can, and come down on the other end of the spoon. */
const spoon = contraption<{ x: number; hit: number }>({
  name: 'the sugar spoon', scraps: 'in', on: ['RURR', 'RRURR'], weight: 2,
  clear: corners,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().stop(x, 0).wait(0.14)
    const hit = path.t
    path.in(x + 0.03, -0.33, 0.12, 'in').hop(x + 0.52, -1, 0.42, 0.26).to(...exitOf(on))
    return { path, s: { x, hit } }
  },
  draw(l, { x, hit }) {
    const { g, pal: p } = l
    if (x || !l.first) rail(l, twist, [-0.5, 0], [x - 0.3, 0])
    rail(l, twist, [x + 0.36, -1], [l.at(1e9).x, -1])
    const [px, py] = [x + 0.62, 0.16]
    const t = l.since(hit)
    const left = l.until(hit)
    // Low at the bowl, until somebody lands on the handle.
    const tip = t < 0.1 ? smooth(t / 0.1) : 1 - smooth(ramp01(t, 0.52, 0.72))
    const a = -0.16 + 0.6 * tip + 0.06 * wobble(t - 0.72 > 0 ? t - 0.72 : 9, 0.3, 1.5)
    poly(g, [[px - 0.2, 0.41], [px + 0.2, 0.41], [px + 0.05, py], [px - 0.05, py]])
    paint(g, p.pale, p.ink, 0.036)
    round(g, x + 0.3, 0.41, 1.18, 0.07, 0.035)
    paint(g, p.b, p.ink, 0.036)
    frame(g, px, py, a, () => {
      line(g, p.ink, 0.13, [-0.5, 0], [0.38, 0])
      line(g, p.a, 0.06, [-0.5, 0], [0.38, 0])
      g.beginPath()
      g.moveTo(-0.9, -0.045)
      g.bezierCurveTo(-0.86, 0.17, -0.44, 0.17, -0.38, -0.045)
      g.closePath()
      paint(g, p.a, p.ink, 0.04)
    })
    // Both heels land on the flat of the handle, just in from its tip.
    const foot: Pt = [px + 0.29 * Math.cos(a) + 0.1 * Math.sin(a), py + 0.29 * Math.sin(a) - 0.1 * Math.cos(a)]
    const home: Pt = [x + 1.29, 0.36]
    const off = ramp01(t, 0.5, 0.78)
    const go = 1 - ramp01(left, 0, 0.36)
    const at: Pt = t < 0.5 ? foot : off < 1 ? [foot[0] + (home[0] - foot[0]) * off, foot[1] + (home[1] - foot[1]) * off - 0.6 * off * (1 - off)] : go > 0 ? [home[0] + (foot[0] - home[0]) * go, home[1] + (foot[1] - home[1]) * go - 1.25 * go * (1 - go)] : home
    const spring = smooth(ramp01(go, 0, 0.2))
    const crouch = smooth(ramp01(left, 0.5, 0.36)) * (1 - spring) + 0.9 * kick(t, 0.09, 0.3) + kick(t - 0.76, 0.07, 0.28)
    const up = off < 1 ? (0.6 + 0.4 * smooth(ramp01(off, 0, 0.22))) * (1 - smooth(ramp01(off, 0.78, 1))) : spring * (1 - 0.4 * smooth(ramp01(go, 0.8, 1)))
    const balance = off < 1 ? 1 - smooth(ramp01(off, 0, 0.75)) : smooth(go)
    frame(g, ...at, a * balance, () => biscuit(g, p, 0.8 * Math.min(1, crouch), up))
  },
})
/** He is all one piece, and does what he can with it: `low` is how far he is bent, and `up` how high his arms are. */
function biscuit(g: G, p: Pal, low: number, up: number): void {
  const h = 1 - 0.28 * low
  const at = (u: number, v: number): Pt => [u * (1 + 0.18 * low), -v * h]
  for (const [ink, more] of [[p.ink, 0.075], [p.c, 0]] as const) {
    for (const s of [-1, 1]) {
      line(g, ink, 0.12 + more, at(0, 0.24), [s * 0.09, -0.052])
      line(g, ink, 0.105 + more, at(0, 0.32), [s * (0.135 + 0.047 * up), -(0.22 + 0.19 * up) * h])
    }
    line(g, ink, 0.17 + more, at(0, 0.22), at(0, 0.32))
    dot(g, ...at(0, 0.48), 0.115 + more / 2, ink)
  }
  for (const s of [-1, 1]) dot(g, ...at(s * 0.04, 0.51), 0.017, p.ink)
  curve(g, [at(-0.039, 0.46), at(0, 0.437), at(0.039, 0.46)])
  paint(g, null, p.ink, 0.019)
  for (const v of [0.22, 0.32]) dot(g, ...at(0, v), 0.024, p.a)
}

/** It rises for as long as nobody opens the oven. */
const souffle = contraption<{ x: number; on: number }>({
  name: 'the soufflé', scraps: 'both', on: UP, weight: 1.6,
  clear: corners,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().stop(x, 0).wait(0.05)
    const start = path.t
    path.in(x, -1, 0.72, 'inout').to(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p } = l
    rail(l, twist, [-0.5, 0], [x - 0.42, 0])
    rail(l, twist, [x + 0.42, -1], [l.at(1e9).x, -1])
    const t = l.since(on)
    const f = t < 0.72 ? smooth(t / 0.72) : 1 - smooth(ramp01(t, 0.94, 1.16))
    const fall = t > 0.94 && t < 1.16 ? Math.sin(Math.PI * ramp01(t, 0.94, 1.16)) : 0
    const y = 0.2 - f
    const w = 0.27 - 0.06 * fall
    const lip = 0.12 * smooth(ramp01(f, 0.08, 0.4))
    // The part that is out of the dish, with a crust that has got away over the side.
    const side = (s: number): Pt[] => [[x + s * 0.2, y + 0.01], [x + s * (w + lip * 0.8), y + 0.07], [x + s * (w + lip), Math.min(0.3, y + 0.2)], [x + s * w, Math.min(0.34, y + 0.29)], [x + s * w, 0.36]]
    curve(g, [[x, y], ...side(1), ...side(-1).reverse()], true)
    paint(g, p.c, p.ink, 0.042)
    if (f > 0.25) for (let k = 0; k < 2; k++) { const v = y + 0.36 + (0.28 - y - 0.36) * ((k + 0.5) / 3); curve(g, [[x - 0.13, v], [x, v + 0.035], [x + 0.11, v]]); paint(g, null, p.ink, 0.024) }
    g.beginPath()
    g.moveTo(x - 0.4, 0.2)
    g.lineTo(x + 0.4, 0.2)
    g.lineTo(x + 0.34, 0.41)
    g.lineTo(x - 0.34, 0.41)
    g.closePath()
    paint(g, p.pale, p.ink, 0.042)
    for (const d of [-0.18, 0, 0.18]) line(g, p.a, 0.045, [x + d * 1.12, 0.27], [x + d, 0.35])
    round(g, x - 0.46, 0.41, 0.92, 0.07, 0.035)
    paint(g, p.b, p.ink, 0.036)
  },
})

/* ------------------------------------------------------------------ down a step */

/** It lets go in the end, but not of the rail. */
const toffee = contraption<{ x: number; on: number; off: number }>({
  name: 'the toffee', scraps: 'both', on: DOWN, weight: 1.6,
  clear: nooks,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().stop(x, 0).wait(0.05)
    const start = path.t
    path.along((f) => [x + 0.06 * Math.sin(Math.PI * f), f * f * (2.6 - 1.6 * f)], 0.78, 24)
    const off = path.t
    path.start(...exitOf(on))
    return { path, s: { x, on: start, off } }
  },
  draw(l, { x, on, off }) {
    const { g, pal: p } = l
    rail(l, twist, [-0.5, 0], [x - 0.36, 0])
    rail(l, twist, [x + 0.31, 1], [l.at(1e9).x, 1])
    const t = l.since(on)
    const d = off - on
    // It holds on until the ball is over on the rail.
    const s = t - d - Math.min(0.4, l.T - d - 0.42)
    const y = t < d ? l.at(on + t).y : s < 0 ? 1 : 1 - smooth(ramp01(s, 0, 0.16)) - 0.16 * wobble(Math.max(0, s - 0.12), 0.5, 2) * (1 - ramp01(t, l.T - 0.12, l.T))
    // From the lump on the end of the rail, round and under the ball. What it gains in length it loses in width.
    const strand = even([[x - 0.36, 0.02], [x - 0.35, 0.08 + y * 0.5], [x - 0.31, 0.12 + y * 0.97], [x - 0.2, y + 0.235], [x - 0.04, y + 0.285], [x + 0.1, y + 0.275], [x + 0.21, y + 0.235]])
    const thin = 0.15 / (1 + 1.5 * Math.max(0, y))
    const w = (f: number) => (f < 0.5 ? thin + (0.19 - thin) * (1 - smooth(ramp01(f, 0, 0.3))) : thin + (0.13 - thin) * smooth(ramp01(f, 0.5, 0.75)))
    round(g, x - 0.48, -0.25, 0.26, 0.5, 0.1)
    paint(g, p.c, p.ink, 0.045)
    for (const [ink, more] of [[p.ink, 0.085], [p.c, 0]] as const) {
      taper(g, strand, (f) => w(f) + more, 44)
      paint(g, ink)
      dot(g, ...strand(1), (w(1) + more) / 2, ink)
    }
    round(g, x - 0.4575, -0.2275, 0.215, 0.455, 0.0775)
    paint(g, p.c)
    line(g, p.pale, 0.04, [x - 0.41, -0.12], [x - 0.41, 0.06])
  },
})

/** He does not mind. He goes back into shape. */
const bear = contraption<{ x: number; on: number; off: number }>({
  name: 'the gummy bear', scraps: 'both', on: DOWN, weight: 1.6,
  clear: nooks,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().stop(x, 0)
    const start = path.t
    path.in(x, 0.16, 0.1, 'out').in(x, 0.05, 0.12, 'inout').in(x, 1, 0.42, 'inout')
    const off = path.t
    path.start(...exitOf(on))
    return { path, s: { x, on: start, off } }
  },
  draw(l, { x, on, off }) {
    const { g, pal: p } = l
    if (x || !l.first) rail(l, twist, [-0.5, 0], [x - 0.42, 0])
    rail(l, twist, [x + 0.46, 1], [l.at(1e9).x, 1])
    round(g, x - 0.46, 1.41, 0.92, 0.07, 0.035)
    paint(g, p.b, p.ink, 0.036)
    const t = l.since(on)
    const d = off - on
    // He stays down until the ball has got off him.
    const s = t - d - Math.min(0.42, l.T - d - 0.44)
    const y = t < d ? l.at(on + t).y : s < 0 ? 1 : 1 - smooth(ramp01(s, 0, 0.17)) - 0.22 * wobble(Math.max(0, s - 0.12), 0.55, 2) * (1 - ramp01(t, l.T - 0.12, l.T))
    // As wide as he is not high.
    const h = (1.18 - y) / 1.18
    const w = 0.92 + 0.36 * (1 - h)
    const at = (u: number, v: number): Pt => [x + u * w, 1.38 - v * 1.18 * h]
    // One skin round all of him, however flat that is.
    const lumps = [[-0.25, 0.94, 0.085, 0.075], [0.25, 0.94, 0.085, 0.075], [0, 0.36, 0.28, 0.3], [-0.2, 0.12, 0.15, 0.115], [0.2, 0.12, 0.15, 0.115], [-0.3, 0.47, 0.1, 0.085], [0.3, 0.47, 0.1, 0.085], [0, 0.78, 0.27, 0.2]]
    for (const [ink, more] of [[p.ink, 0.04], [p.a, 0]] as const) for (const [u, v, rx, ry] of lumps) { oval(g, ...at(u, v), rx * w + more, ry * 1.18 * h + more); paint(g, ink) }
    // His eyes squeeze shut with the rest of him. Keep the nose inside the muzzle.
    for (const e of [-1, 1]) { oval(g, ...at(e * 0.105, 0.82), 0.028, 0.028 * h); paint(g, p.ink) }
    oval(g, ...at(0, 0.71), 0.1 * w, 0.065 * 1.18 * h)
    paint(g, p.pale)
    oval(g, ...at(0, 0.735), 0.028, 0.028 * h)
    paint(g, p.ink)
    oval(g, ...at(0, 0.36), 0.13 * w, 0.17 * 1.18 * h)
    paint(g, p.pale)
  },
})

/* ------------------------------------------------------------------ straight up */

/** One at a time, and mind the beak. */
const dispenser = contraption<{ on: number; off: number }>({
  name: 'the sweet dispenser', on: LIFT, weight: 1.3,
  clear: (on) => [[1, 1 - runOf(on)]],
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, 0.5).stop(0, 0.02).wait(0.05)
    const start = path.t
    path.in(0, 1.04 - n, 0.43 * (n - 1), 'inout')
    const off = path.t
    path.in(...exitOf(on), 0.46, 'in')
    return { path, s: { on: start, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p, n } = l
    const t = l.since(on)
    const d = off - on
    const top = 1.17 - n
    const y = BALL + 0.05 + (t < d ? l.at(on + t).y - 0.02 : (1.02 - n) * (1 - smooth(ramp01(t, d + 0.05, d + 0.3))))
    // The body is a box with a window all the way up it.
    round(g, -0.33, top, 0.66, 0.5 - top, 0.05)
    paint(g, p.a, p.ink, 0.042)
    rect(g, -0.235, top, 0.47, 0.5 - top, p.pale, p.ink, 0.03)
    for (const s of [-1, 1]) { round(g, s < 0 ? -0.46 : 0.2, 0.36, 0.26, 0.13, 0.05); paint(g, p.a, p.ink, 0.036) }
    // A spring, and two flaps that a ball can come up through and not go down.
    const coil = Array.from({ length: 7 }, (_, i): Pt => [i % 6 ? (i % 2 ? 0.15 : -0.15) : 0, 0.485 + ((y + 0.015 - 0.485) * Math.min(5, Math.max(0, i - 0.5))) / 5])
    for (const [ink, w] of [[p.ink, 0.05], [p.b, 0.02]] as const) line(g, ink, w, ...coil)
    const open = l.until(on) < 0.34 ? Math.sin(Math.PI * ramp01(l.until(on), 0.34, 0.04)) : 0
    for (const s of [-1, 1]) {
      line(g, p.ink, 0.06, [s * 0.215, y], [s * (0.215 - 0.2 * Math.cos(open * 1.3)), y - 0.2 * Math.sin(open * 1.3)])
      dot(g, s * 0.223, y, 0.039, p.b, p.ink, 0.026)
    }
  },
  over(l, { off }) {
    const { g, pal: p, n } = l
    const t = l.since(off)
    const back = smooth(1 - ramp01(l.until(off), 0, 0.16)) * (t > 0.85 ? 1 : 0) + (t <= 0.85 ? 1 - smooth(ramp01(t, 0.58, 0.79)) : 0)
    frame(g, 0.32, 1.17 - n, back * 1.82, () => {
      round(g, -0.64, -0.12, 0.64, 0.12, 0.04)
      paint(g, p.b, p.ink, 0.04)
      shape(g, p.ink, [-0.5, -0.5], [-0.78, -0.34], [-0.5, -0.24])
      shape(g, p.c, [-0.5, -0.45], [-0.7, -0.345], [-0.5, -0.28])
      curve(g, [[-0.58, -0.12], [-0.6, -0.42], [-0.46, -0.62], [-0.2, -0.65], [-0.04, -0.45], [-0.05, -0.12]], true)
      paint(g, p.b, p.ink, 0.042)
      dot(g, -0.42, -0.42, 0.045, p.ink)
    })
  },
})

/** Two sticks of it, turning. The twist goes up and the sticks stay where they are. */
const barley = contraption<number>({
  name: 'the barley sugar', on: LIFT, weight: 1.3,
  make(_rng, on) {
    return { path: new Path(0, 0.5).to(...exitOf(on), 1.3), s: 1.3 }
  },
  draw(l, v) {
    const { g, pal: p, n } = l
    // A whole number of twists to a ball, so that there is always a hollow for it.
    const pitch = (v * l.T) / Math.round((v * l.T) / 0.52)
    const lead = 0.5 - v * l.tau
    const [a, b] = [0.44, 0.56 - n]
    for (const s of [-1, 1]) {
      const axis = 0.305
      const side = (o: number) => Array.from({ length: n * 40 + 1 }, (_, i): Pt => { const y = a + ((b - a) * i) / (n * 40); return [s * (axis + o * (0.126 - 0.045 * Math.cos((TAU * (y - lead)) / pitch))), y] })
      const edge = [...side(-1), ...side(1).reverse()]
      g.save()
      poly(g, edge)
      paint(g, p.pale)
      g.clip()
      for (let y = lead + Math.ceil((a - lead) / pitch + 1) * pitch; y > b - pitch; y -= pitch) {
        // Each stripe rounds the face of the twist before it disappears behind it.
        g.beginPath()
        g.moveTo(s * 0.11, y + pitch * 0.31)
        g.bezierCurveTo(s * 0.21, y + pitch * 0.05, s * 0.42, y + pitch * 0.1, s * 0.5, y - pitch * 0.17)
        g.lineTo(s * 0.5, y + pitch * 0.26)
        g.bezierCurveTo(s * 0.42, y + pitch * 0.53, s * 0.21, y + pitch * 0.48, s * 0.11, y + pitch * 0.74)
        g.closePath()
        paint(g, p.c)
      }
      g.restore()
      poly(g, edge)
      paint(g, null, p.ink, 0.036)
      for (const y of [a, b]) {
        round(g, s * axis - 0.185, y - 0.05, 0.37, 0.1, 0.04)
        paint(g, p.a, p.ink, 0.03)
      }
    }
  },
})

/* ------------------------------------------------------------------ straight down */

/** The hole is a very little smaller than the ball. */
const doughnuts = contraption<number[]>({
  name: 'the doughnuts', on: FALL, weight: 1.6,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, -0.5)
    const at: number[] = []
    for (let i = 0; i < n; i++) {
      path.in(0, i - 0.12, i ? 0.24 : 0.2, i ? 'in' : undefined)
      at.push(path.t)
      path.in(0, i + 0.24, 0.2)
    }
    path.to(0, n - 0.5, 1.9)
    return { path, s: at }
  },
  draw(l, at) {
    const { g, pal: p, n } = l
    // The strings are tied off at the last of them, and come and go with it.
    for (const s of [-1, 1]) line(g, p.ink, 0.03, [s * 0.42, -0.46], [s * 0.42, n - 0.97 + tug(l.since(at[n - 1]))])
    line(g, p.ink, 0.07, [-0.47, -0.465], [0.47, -0.465])
    at.forEach((t, i) => ring(g, p, i + tug(l.since(t)), i, false))
  },
  over(l, at) {
    at.forEach((t, i) => ring(l.g, l.pal, i + tug(l.since(t)), i, true))
  },
})
/** It goes down with the ball for a bit, and comes back. */
const tug = (t: number): number => (t < 0.2 ? 0.17 * smooth(t / 0.2) : 0.17 * (1 - smooth(ramp01(t, 0.2, 0.3))) - 0.07 * wobble(Math.max(0, t - 0.27), 0.6, 2))
function ring(g: G, p: Pal, y: number, i: number, near: boolean): void {
  g.save()
  if (near) {
    // Only what is this side of the hole, and from a whole pixel on, or the edge of it shows.
    const m = g.getTransform()
    g.beginPath()
    g.rect(-1, (Math.round(m.d * y + m.f) - m.f) / m.d, 2, 1)
    g.clip()
  }
  // The hole stretches around the ball and closes as the dough springs back.
  const give = (y - i) / 0.17
  const hole = 0.19 + 0.023 * give
  const lip = 0.056 + 0.016 * give
  g.beginPath()
  g.ellipse(0, y + 0.033, 0.47, 0.212, 0, 0, TAU)
  g.moveTo(hole, y - 0.01)
  g.ellipse(0, y - 0.01, hole, lip, 0, 0, TAU, true)
  paint(g, p.c, p.ink, 0.042)
  // The icing runs down the near edge, leaving a narrow band of crust.
  curve(g, Array.from({ length: 48 }, (_, k): Pt => {
    const a = TAU * k / 48
    const drip = 0.038 * Math.max(0, Math.sin(a)) * (0.5 + 0.5 * Math.cos(9 * a + i)) ** 2
    return [0.421 * Math.cos(a), y - 0.009 + 0.145 * Math.sin(a) + drip]
  }), true)
  g.moveTo(hole + 0.027, y - 0.01)
  g.ellipse(0, y - 0.01, hole + 0.027, lip + 0.019, 0, 0, TAU, true)
  paint(g, [p.a, p.pale, p.b][i % 3])
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * TAU + i
    const ink = i % 3 === 1 ? p.a : p.pale
    frame(g, 0.32 * Math.cos(a), y - 0.006 + 0.112 * Math.sin(a), a + Math.PI / 2 + (k % 2 ? 0.38 : -0.42), () => line(g, ink, 0.025, [-0.02, 0], [0.02, 0]))
  }
  g.restore()
}

/** How long a gumdrop has hold of a ball for. */
const SQUASH = 0.17

export const candy: Realm = {
  id: 'candy', school: 'Sugar and spun glass',
  names: [['Cherry', 'Sugar', 'Toffee', 'Lemon', 'Peach'], ['Parade', 'Drops', 'Twist', 'Whirl', 'Springs']],
  pals: flavours, ring: { fill: '#ed315b', ink: '#80384f', lw: 0.034, bead: '#fff9ef', n: 14 },
  ball: (g, b) => glass(g, b, '#fffaff', 0.024, sliver('#8abbff', 0.25)),
  track: track(twist),
  ground(g, p, rng) {
    rect(g, 0, 0, W, H, mixHex(p.ground, p.pale, 0.35))
    const hills = Array.from({ length: 11 }, () => rng.range(3.8, 5.6))
    // The more distant row peeks through the gaps between the gumdrops.
    for (const odd of [0, 1]) for (let i = odd; i < 11; i += 2) {
      const x = i - 0.21
      const y = hills[i] + odd * 0.25
      const r = odd ? 0.71 : 0.85
      curve(g, [[x - r - 0.12, H], [x - r, y + r], [x - r * 0.72, y + r * 0.27], [x, y], [x + r * 0.72, y + r * 0.27], [x + r, y + r], [x + r + 0.12, H]])
      paint(g, mixHex(p.pale, odd ? p.b : p.ground, odd ? 0.39 : 0.76))
    }
    // Even scallops along the cream, without the tiny cusps between buried circles.
    for (let i = 0; i < 16; i++) dot(g, i * 0.6, H + 0.15, rng.range(0.61, 0.75), p.pale)
  },
  kit: [
    contraption({
      name: 'the gumdrop springs', scraps: 'both', big: true, on: ['RRRRRR'],
      clear: () => [...row(5, -2), ...row(5, -1), ...row(5, 1)],
      make() {
        const path = new Path().to(0, 0)
        const hits = []
        for (let i = 0; i <= 4; i++) {
          hits.push(path.t)
          // Ride the squash all the way down and up before leaving the spring.
          const y = i % 2 ? -0.51 : 0
          path.hop(i, y, SQUASH, -0.19)
          if (i < 4) {
            const height = i === 1 || i === 2 ? 1.58 : 0.78
            path.hop(i + 1, i % 2 ? 0 : -0.51, Math.sqrt(height / 2.9), height)
          }
        }
        path.to(4.5, 0)
        return { path, s: hits }
      },
      draw(l, hits) {
        const { g, pal: p } = l
        rail(l, twist, [-0.5, 0], [-0.21, 0])
        rail(l, twist, [4.21, 0], [4.5, 0])
        for (let i = 0; i < 5; i++) {
          const t = l.since(hits[i])
          const y = 0.2 + (t < SQUASH ? l.at(hits[i] + t).y : -(i % 2) * 0.51 - 0.081 * wobble(t - SQUASH, 0.57, 1.65))
          const c = [p.a, p.b, p.c, p.b, p.a][i]
          round(g, i - 0.46, y, 0.92, 1.41 - y, 0.44)
          paint(g, c, p.ink, 0.04)
          curve(g, [[i - 0.34, y + 0.33], [i - 0.26, y + 0.2], [i - 0.15, y + 0.13]])
          paint(g, null, p.pale, 0.04)
          for (let j = 0; j < 6; j++) dot(g, i + (j % 2 ? -1 : 1) * (0.17 + 0.1 * Math.sin(j * 2.45 + i)), y + (1.41 - y) * (0.35 + j * 0.082), 0.031, p.pale)
        }
        round(g, -0.48, 1.31, 4.96, 0.11, 0.05)
        paint(g, p.a, p.ink, 0.04)
      },
    }),
    taffy,
    cake,
    scoop,
    pancake,
    wrapper,
    jelly,
    macaroon,
    spoon,
    souffle,
    toffee,
    bear,
    dispenser,
    barley,
    doughnuts,
  ],
  props: [
    { w: 1, h: 2, max: 1, of: 'ice cream', draw(g, p) {
      const cone: Pt[] = [[0.14, 0.79], [0.86, 0.79], [0.5, 1.73]]
      poly(g, cone)
      paint(g, p.c)
      for (const k of [0.2, 0.4, 0.6, 0.8]) for (const d of [-1, 1]) {
        line(g, p.a, 0.018, [0.5 + d * 0.36 * (2 * k - 1), 0.79], [0.5 + d * 0.36 * k, 1.73 - k * 0.94])
      }
      poly(g, cone)
      paint(g, null, p.ink, 0.031)
      // The same scalloped edge as the scoop.
      curve(g, [[0.09, 0.8], [0.11, 0.57], [0.25, 0.36], [0.5, 0.28], [0.75, 0.36], [0.89, 0.57], [0.91, 0.8], [0.78, 0.92], [0.65, 0.87], [0.5, 0.96], [0.35, 0.87], [0.22, 0.92]], true)
      paint(g, p.b, p.ink, 0.036)
      curve(g, [[0.49, 0.28], [0.57, 0.15], [0.66, 0.125]])
      paint(g, null, p.ink, 0.032)
      sweet(g, p, 0.48, 0.28, 0.112, p.a)
    } },
    { w: 2, h: 1, max: 1, of: 'wrapper', draw(g, p) {
      for (const d of [-1, 1]) frame(g, 1, 0.45, 0, () => {
        poly(g, [[0.24, 0], [0.85, 0.27], [0.79, 0.11], [0.85, 0], [0.79, -0.11], [0.85, -0.27]])
        paint(g, p.b, p.ink, 0.03)
        for (const e of [-1, 1]) line(g, p.ink, 0.021, [0.3, e * 0.016], [0.64, e * 0.086])
      }, d, 1)
    }, live(g, p, t) { swirl(g, p, 1, 0.45, 0.313, t) } },
    { w: 1, h: 1, max: 1, draw(g, p, rng) {
      // A crimped biscuit, with a little space between the chips.
      curve(g, Array.from({ length: 32 }, (_, i): Pt => {
        const r = i % 2 ? 0.347 : 0.364
        return [0.5 + r * Math.cos(i * TAU / 32), 0.5 + r * Math.sin(i * TAU / 32)]
      }), true)
      paint(g, p.c, p.ink, 0.03)
      // One about the middle, and six about that.
      const a = rng.next() * TAU
      for (let i = 0; i < 7; i++) {
        const q = a + ((i + rng.range(-0.13, 0.13)) * TAU) / 6
        const r = i ? rng.range(0.18, 0.235) : 0.024
        dot(g, 0.5 + r * Math.cos(q), 0.5 + r * Math.sin(q), rng.range(0.032, 0.046), p.ink)
      }
    } },
    { w: 2, h: 2, max: 1, draw(g, p) {
      round(g, 0.94, 1, 0.12, 0.75, 0.055)
      paint(g, p.pale, p.ink, 0.036)
    }, live(g, p, t) { swirl(g, p, 1, 0.91, 0.665, t * 0.55) } },
  ],
}
