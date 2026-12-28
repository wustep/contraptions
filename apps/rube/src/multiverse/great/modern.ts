import { makeRng } from '../../../../../src/core/rng'
import { BALL, contraption, curve, disc, frame, kick, line, oval, paint, Path, poly, ramp01, rect, round, row, said, say, smooth, TAU, wobble, type Contraption, type G, type Pal, type Pt } from '../kit'
import { cableway, cannon, swing, type Hand } from '../works'

/** The great works of the panel, the white room, the grid and the poster. */

/* ------------------------------------------------------------------ the panel: the gumball machine */

const LOUD = 'italic 900 $ Impact, "Arial Black", "Inter Black", Inter, sans-serif'
const GUM: { x: number; y: number; c: number; near: boolean }[] = (() => {
  const rng = makeRng('gum')
  const out: { x: number; y: number; c: number; near: boolean }[] = []
  // Dropped in one at a time, each as low as it will go.
  for (let n = 0; n < 900 && out.length < 62; n++) {
    const x = 1 + rng.range(-0.84, 0.84)
    const y = 1.25 + rng.range(-0.3, 0.88)
    if (Math.hypot(x - 1, y - 1.25) > 0.87 || y > 2.02) continue
    if (out.some((o) => Math.hypot(o.x - x, o.y - y) < 0.2)) continue
    out.push({ x, y, c: rng.int(0, 5), near: rng.bool(0.32) })
  }
  return out.sort((a, b) => a.y - b.y)
})()
export const gumball: Contraption = contraption<{ in: number; land: number; out: number }>({
  name: 'the gumball machine',
  big: true,
  on: ['RRDDDRR'],
  clear: () => [[0, 1], [2, 1], [0, 2], [2, 2], [0, 3], [2, 0]],
  make() {
    const p = new Path().to(0.72, 0)
    const at = p.t
    p.through([[0.94, 0.06], [1, 0.2]], 1.8).in(1, 0.78, 0.26, 'in')
    const land = p.t
    p.hop(1.28, 0.88, 0.26, 0.14).hop(1.4, 1.1, 0.2, 0.05)
    p.through([[1.24, 1.34], [0.92, 1.42], [0.68, 1.6], [0.86, 1.86], [1.0, 2.05]], 1.15)
    p.hide(1, 2.6, 0.35).hide(1.35, 3, 0.4)
    const out = p.t
    p.in(1.82, 3, 0.24).hop(2.14, 3, 0.2, 0.1).to(2.5, 3)
    return { path: p, s: { in: at, land, out } }
  },
  draw(l, s) {
    const { g, pal } = l
    const ink = pal.ink
    const hue = [pal.red, pal.yellow, pal.white, pal.green, pal.skin]
    line(g, ink, 0.07, [-0.5, 0.24], [0.7, 0.24])
    // The glass, and all the other balls there are.
    disc(g, 1, 1.25, 1.06)
    paint(g, pal.white, ink, 0.07)
    const hit = l.since(s.land)
    for (const b of GUM) if (!b.near) {
      const d = Math.hypot(b.x - 1, b.y - 0.95)
      const j = wobble(Math.max(0, hit - d * 0.1), 0.7, 3) * 0.05 * Math.max(0, 1 - d)
      disc(g, b.x, b.y - Math.abs(j), 0.115)
      paint(g, hue[b.c], ink, 0.032)
    }
    line(g, ink, 0.07, [1.6, 3.24], [2.5, 3.24])
  },
  over(l, s) {
    const { g, pal, flip } = l
    const ink = pal.ink
    const hue = [pal.red, pal.yellow, pal.white, pal.green, pal.skin]
    for (const b of GUM) if (b.near) {
      disc(g, b.x, b.y, 0.115)
      paint(g, hue[b.c], ink, 0.032)
      disc(g, b.x - 0.035, b.y - 0.04, 0.025)
      paint(g, pal.white)
    }
    curve(g, [[0.2, 1.3], [0.24, 0.92], [0.5, 0.58]])
    paint(g, null, pal.white, 0.1)
    disc(g, 0.24, 1.52, 0.05)
    paint(g, pal.white)
    // The lid lifts for it.
    const lid = kick(l.since(s.in - 0.12), 0.14, 0.7)
    poly(g, [[0.6, 0.34], [0.7, 0.2], [1.3, 0.2], [1.4, 0.34]])
    paint(g, pal.red, ink, 0.055)
    frame(g, 1.32, 0.2, lid * 0.95, () => {
      g.beginPath()
      g.arc(-0.3, 0, 0.28, Math.PI, TAU)
      g.closePath()
      paint(g, pal.red, ink, 0.055)
      disc(g, -0.3, -0.31, 0.07)
      paint(g, pal.yellow, ink, 0.045)
    })
    // The works, with a slot and a flap.
    poly(g, [[0.42, 2.16], [1.58, 2.16], [1.72, 3.24], [0.28, 3.24]])
    paint(g, pal.red, ink, 0.07)
    round(g, 0.26, 2.06, 1.48, 0.2, 0.06)
    paint(g, pal.yellow, ink, 0.055)
    poly(g, [[0.14, 3.24], [1.86, 3.24], [1.94, 3.46], [0.06, 3.46]])
    paint(g, pal.yellow, ink, 0.055)
    g.save()
    poly(g, [[0.45, 2.3], [0.75, 2.3], [0.62, 3.2], [0.33, 3.2]])
    g.clip()
    g.fillStyle = pal.white
    for (let r = 0; r < 10; r++) for (let c = 0; c < 4; c++) disc(g, 0.36 + c * 0.1 + (r % 2) * 0.05, 2.34 + r * 0.09, 0.03 * (1 - r / 13)).fill()
    g.restore()
    const crank = kick(l.since(s.out - 0.62), 0.45, 0.95) * Math.PI
    disc(g, 0.98, 2.58, 0.2)
    paint(g, pal.white, ink, 0.05)
    frame(g, 0.98, 2.58, crank, () => { round(g, -0.17, -0.05, 0.34, 0.1, 0.04); paint(g, pal.yellow, ink, 0.035) })
    say(g, '5¢', 0.66, 2.95, 0.3, LOUD, pal.white, flip, ink, 0.06)
    const flap = kick(l.since(s.out - 0.05), 0.08, 0.5)
    round(g, 1.1, 2.82, 0.5, 0.42, 0.06)
    paint(g, ink)
    frame(g, 1.35, 2.86, 0, () => { poly(g, [[-0.19, 0], [0.19, 0], [0.19 + flap * 0.16, 0.34 - flap * 0.24], [-0.19 + flap * 0.16, 0.34 - flap * 0.24]]); paint(g, pal.yellow, ink, 0.035) })
    const k = l.since(s.out)
    if (k < 0.55) frame(g, 1.98, 2.44 - k * 0.2, -0.14 * flip, () => say(g, 'GLUNK', 0, 0, 0.34 * said(k, 0.55), LOUD, pal.yellow, flip, ink, 0.07))
  },
})
const inked = (p: Pal): Hand => ({ ink: p.ink, lw: 0.055, a: p.red, b: p.yellow, c: p.yellow, pale: p.white })
export const bang = cannon(inked, { name: 'the gun, going off', weight: 0.8, word: 'BANG!' })

/* ------------------------------------------------------------------ the white room: the circus */

const [SX, SY] = [0.13, 0.17]
function lit(g: G, fn: (ink: (c: string) => string) => void): void {
  g.save()
  g.translate(SX, SY)
  g.globalAlpha *= 0.16
  fn(() => '#1c2420')
  g.restore()
  fn((c) => c)
}
const wired = (p: Pal): Hand => ({ ink: p.wire, lw: 0.034, a: p.red, b: p.black, c: p.yellow, pale: p.white })
export const trapeze = swing(wired, {
  name: 'the wire circus',
  leans: [[0, -2], [4, -2], [4, -3]],
  hub(g, h, R, a, l) {
    const { pal } = l
    lit(g, (ink) => {
      // Two poles, a line between them, and a ring at the foot.
      for (const x of [0.12, 3.88]) { line(g, ink(h.ink), 0.045, [x, 0.42], [x, -2.62]); poly(g, [[x, -2.62], [x + 0.3, -2.52], [x, -2.4]]); paint(g, ink(x < 1 ? pal.red : pal.yellow)) }
      curve(g, [[0.12, -2.34], [1, -2.27], [2, -2.3], [3, -2.27], [3.88, -2.34]])
      paint(g, null, ink(h.ink), 0.026)
      oval(g, 2, 0.38, 1.15, 0.1)
      paint(g, null, ink(pal.red), 0.05)
    })
    // The other one, who has let go already, and waits up top.
    lit(g, (ink) => {
      const [x, y] = [3.5, -2.3]
      const nod = Math.sin(l.clock * 2) * 0.03
      line(g, ink(h.ink), 0.026, [x, y - 0.34], [x + nod, y - 0.02], [x - 0.12, y + 0.22], [x - 0.05, y + 0.42])
      line(g, ink(h.ink), 0.026, [x + nod, y - 0.02], [x + 0.13, y + 0.2], [x + 0.1, y + 0.4])
      line(g, ink(h.ink), 0.026, [x - 0.26, y - 0.44 - a * 0.3], [x, y - 0.28], [x + 0.26, y - 0.44 + a * 0.3])
      disc(g, x, y - 0.46, 0.085)
      paint(g, null, ink(h.ink), 0.026)
    })
    void R
  },
  seat(g, h, l) {
    const R = 2.3
    const { pal } = l
    lit(g, (ink) => {
      for (const d of [-0.2, 0.2]) line(g, ink(h.ink), 0.018, [d * 0.4, 0], [d, R * 0.42])
      line(g, ink(pal.red), 0.06, [-0.27, R * 0.42], [0.27, R * 0.42])
      // By the knees, and both hands under the ball.
      const y = R * 0.42
      curve(g, [[-0.1, y + 0.24], [-0.09, y - 0.03], [0.02, y - 0.05], [0.0, y + 0.34], [0.02, y + 0.62]])
      paint(g, null, ink(h.ink), 0.03)
      curve(g, [[0.16, y + 0.22], [0.12, y - 0.03], [0.05, y - 0.04], [0.02, y + 0.36]])
      paint(g, null, ink(h.ink), 0.03)
      oval(g, 0.01, y + 0.46, 0.09, 0.16)
      paint(g, null, ink(h.ink), 0.024)
      disc(g, 0.02, y + 0.76, 0.1)
      paint(g, null, ink(h.ink), 0.028)
      line(g, ink(h.ink), 0.02, [0.0, y + 0.76], [0.045, y + 0.76])
      for (const d of [-1, 1]) { curve(g, [[0.02, y + 0.6], [d * 0.24, y + 0.8], [d * 0.27, R + 0.02], [d * 0.13, R + BALL + 0.03]]); paint(g, null, ink(h.ink), 0.028) }
    })
  },
})
export const hangers = cableway(wired, { name: 'the hanging line', weight: 0.6, up: true })

/* ------------------------------------------------------------------ the grid: the boogie */

const LINE = 0.11
/** From one little square of the traffic to the next. */
const GAP = 0.62
const STREETS: [Pt, Pt][] = [[[-0.5, -0.5], [1.5, -0.5]], [[2.5, -0.5], [4.5, -0.5]], [[-0.5, 0.5], [0.5, 0.5]], [[3.5, 0.5], [4.5, 0.5]], [[0.5, 0.5], [0.5, 2.5]], [[1.5, -0.5], [1.5, 1.5]], [[2.5, -0.5], [2.5, 1.5]], [[3.5, 0.5], [3.5, 2.5]], [[0.5, 2.5], [3.5, 2.5]], [[1.5, 1.5], [2.5, 1.5]], [[1.5, 0.5], [2.5, 0.5]], [[1.5, -0.5], [2.5, -0.5]], [[-0.5, 0.5], [-0.5, 2.5]], [[4.5, 0.5], [4.5, 2.5]], [[-0.5, 2.5], [0.5, 2.5]], [[3.5, 2.5], [4.5, 2.5]]]
/** Stop and go: how long it takes over each cell, and how long it waits when it is there. */
const STEPS: [Pt, number, number][] = [[[0, 0], 0.25, 0], [[1, 0], 0.25, 0.25], [[1, 1], 0.25, 0], [[1, 2], 0.25, 0.25], [[2, 2], 0.25, 0.25], [[3, 2], 0.25, 0.25], [[3, 1], 0.25, 0], [[3, 0], 0.25, 0.25], [[4, 0], 0.25, 0]]
export const boogie: Contraption = contraption<{ at: { p: Pt; t: number; d: Pt }[] }>({
  name: 'the boogie-woogie',
  big: true,
  firm: true,
  on: ['RRDDRRUURR'],
  clear: () => [[2, 0], [2, 1], [0, 1], [0, 2], [4, 1], [4, 2]],
  make() {
    const p = new Path()
    const at: { p: Pt; t: number; d: Pt }[] = []
    STEPS.forEach(([q, go, wait], i) => {
      p.in(q[0], q[1], i ? go : go / 2, wait ? 'out' : undefined)
      const n = STEPS[i + 1]?.[0] ?? [4.5, 0]
      if (wait) { p.wait(wait); at.push({ p: q, t: p.t, d: [Math.sign(n[0] - q[0]), Math.sign(n[1] - q[1])] }) }
    })
    p.in(4.5, 0, 0.125)
    return { path: p, s: { at } }
  },
  draw(l, s) {
    const { g, pal } = l
    const taxi = pal.yellow
    const block = (x: number, y: number, w: number, h: number, fill: string) => rect(g, x - 0.5, y - 0.5, w, h, fill)
    // The blocks between the avenues, that change when the light does.
    // On the beat, but eased over: a city of it going off at once is hard to look at. `n` beats to a change.
    const turned = (n: number, off: number): [number, number] => { const b = l.clock * 2 + off; return [Math.floor(b / n), smooth(ramp01((b % n) / 2, 0, 0.3))] }
    const fade = (n: number, off: number, was: (i: number) => void) => { const [i, f] = turned(n, off); was(i + 1); if (f < 1) { g.save(); g.globalAlpha *= 1 - f; was(i); g.restore() } }
    const slide = (n: number, off: number, a: number, b: number) => { const [i, f] = turned(n, off); return i % 2 ? b + (a - b) * f : a + (b - a) * f }
    fade(4, 0, (i) => block(2, 0, 1, 2, i % 2 ? pal.red : taxi))
    block(2, slide(2, 0.5, 0, 1), 1, 1, pal.white)
    rect(g, 1.72, -0.22 + slide(2, 0.5, 0, 1), 0.56, 0.44, pal.line === taxi ? pal.red : pal.dark)
    fade(4, 1.5, (i) => { block(0, 1, 1, 2, i % 2 ? pal.red : pal.grey); rect(g, -0.28, 0.9, 0.56, 1.2, i % 2 ? taxi : pal.white) })
    fade(8, 3, (i) => { block(4, 1, 1, 2, i % 2 ? pal.grey : taxi) })
    fade(8, 3, (i) => rect(g, 3.72, slide(2, 1, 1.2, 1.6), 0.56, 0.4, i % 2 ? pal.red : pal.white))
    g.lineCap = 'butt'
    const square = (x: number, y: number, fill: string) => rect(g, x - LINE / 2, y - LINE / 2, LINE, LINE, fill)
    for (const [a, b] of STREETS) {
      line(g, pal.line, LINE, a, b)
      // The traffic, that never stops: it goes in under one corner and comes out from under another.
      const len = Math.hypot(b[0] - a[0], b[1] - a[1])
      const from = Math.round(a[0] * 10 + a[1] * 6)
      const n = Math.ceil(len / GAP) + 1
      for (let i = 0; i < n; i++) {
        const q = (i * GAP + l.clock * 0.5 + (from + 11) * 0.13) % (n * GAP)
        if (q > len) continue
        const f = from % 2 ? 1 - q / len : q / len
        square(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, i % 2 ? pal.red : pal.line === taxi ? pal.grey : taxi)
      }
    }
    for (const [x, y] of STREETS.flat()) square(x, y, (x * 2 + y * 6 + 40) % 5 < 2 ? pal.red : pal.grey)
    // What sends it on from every corner.
    for (const { p, t, d } of s.at) {
      const k = l.since(t)
      const out = k < 0.12 ? smooth(k / 0.12) : 1 - smooth(ramp01(k, 0.12, 0.5))
      const near = l.until(t) < 0.25 ? -0.05 * (1 - l.until(t) / 0.25) : 0
      const at = 0.36 - out * 0.42 - near
      const [w, h] = d[0] ? [0.16, 0.6] : [0.6, 0.16]
      line(g, pal.line, 0.06, [p[0] - d[0] * 0.46, p[1] - d[1] * 0.46], [p[0] - d[0] * at, p[1] - d[1] * at])
      rect(g, p[0] - d[0] * at - w / 2, p[1] - d[1] * at - h / 2, w, h, out > 0.05 ? pal.red : pal.dark)
    }
  },
})

/* ------------------------------------------------------------------ the poster: the two circles */

const RR = 1.1
const RX = 2
export const rings: Contraption = contraption<{ in: number; out: number }>({
  name: 'circle in circle',
  big: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(3, -2, 1)],
  leans: () => [[RX, -3]],
  make() {
    const p = new Path().to(0.5, 0, 3).to(RX, 0, 4.6)
    const at = p.t
    p.coast((f) => [RX + Math.sin(f * 2 * TAU) * RR, -RR + Math.cos(f * 2 * TAU) * RR], 6.4, 2.6, 80, 6.4)
    const out = p.t
    p.to(4.5, 0, 4.4)
    return { path: p, s: { in: at, out } }
  },
  draw(l) {
    const { g, pal } = l
    const c: Pt = [RX, -RR]
    // The stand: a triangle, naturally.
    poly(g, [[RX - 0.95, 0.5], [RX, -1.0], [RX + 0.95, 0.5]])
    paint(g, pal.red)
    line(g, pal.ink, 0.055, [-0.5, 0.23], [4.5, 0.23])
    line(g, pal.ink, 0.05, [RX - 1.2, 0.5], [RX + 1.2, 0.5])
    disc(g, ...c, RR + BALL + 0.03)
    paint(g, null, pal.ink, 0.06)
    const half = (r: number, a: number, fill: string, span = Math.PI) => { g.beginPath(); g.arc(c[0], c[1], r, a, a + span); g.lineTo(...c); paint(g, fill) }
    const t = l.clock * Math.PI
    disc(g, ...c, 0.86)
    paint(g, pal.paper)
    half(0.86, t * 0.5, pal.ink, Math.PI / 2)
    half(0.86, t * 0.5 + Math.PI, pal.ink, Math.PI / 2)
    disc(g, ...c, 0.68)
    paint(g, pal.ochre)
    half(0.68, -t, pal.paper)
    disc(g, ...c, 0.46)
    paint(g, pal.ink)
    half(0.46, t * 0.5, pal.red, Math.PI * 0.66)
    disc(g, ...c, 0.2)
    paint(g, pal.paper)
    disc(g, ...c, 0.1)
    paint(g, pal.ink)
    // A dial round it. The marks swell where a ball has just been.
    const hot: number[] = []
    l.each((p) => { if (Math.hypot(p.x - c[0], p.y - c[1]) < RR + 0.1) hot.push(Math.atan2(p.y - c[1], p.x - c[0])) })
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * TAU
      const near = Math.max(0, ...hot.map((h) => { const d = (((h - a) % TAU) + TAU) % TAU; return d < 1.1 ? 1 - d / 1.1 : 0 }))
      const r0 = RR + BALL + 0.03
      line(g, near ? pal.red : pal.ink, 0.02 + near * 0.035, [c[0] + Math.cos(a) * r0, c[1] + Math.sin(a) * r0], [c[0] + Math.cos(a) * (r0 + (i % 6 ? 0.06 : 0.13) + near * 0.16), c[1] + Math.sin(a) * (r0 + (i % 6 ? 0.06 : 0.13) + near * 0.16)])
    }
  },
})
