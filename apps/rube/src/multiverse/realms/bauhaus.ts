import { H, W } from '../atlas'
import { BALL, contraption, corners, disc, ends, exitOf, fit, flat, frame, kick, line, oval, paint, Path, poly, ramp01, rect, row, runMarks, runOf, runPath, say, sliver, smooth, TAU, wobble, type G, type Live, type Pal, type Pt, type Realm, type Rng, under } from '../kit'

import { rings, ruled } from '../great/modern'
import { twitter } from '../great/third'
import { cableway } from '../works'
import { dividers } from '../small/modern'

const ladderway = cableway((p) => ({ ink: p.ink, lw: 0.05, a: p.red, b: p.ochre, c: p.red, pale: p.paper }), { name: 'the diagonal', weight: 0.7, rail: (l, a, b) => ruled(l, [a[0], a[1] + 0.23], [b[0], b[1] + 0.23]) })

/** Circle, square, triangle, and a diagram of how they go together. Set in lower case, to save time. */

const type = '700 $ Futura, "Century Gothic", "Inter", Inter, sans-serif'

/** How far from its middle a ball rides on the gear. */
const GEAR = 0.76
function gear(g: G, pal: Pal, x: number, y: number, r: number, n: number, a: number): void {
  frame(g, x, y, a, () => {
    g.beginPath()
    for (let i = 0; i < n; i++) {
      const s = (i / n) * TAU
      const w = TAU / n
      // A valley on every whole step, for a ball to sit in.
      for (const [f, q] of [[0.16, r * 0.89], [0.35, r], [0.65, r], [0.84, r * 0.89]] as const) g.lineTo(Math.cos(s + f * w) * q, Math.sin(s + f * w) * q)
    }
    g.closePath()
    paint(g, pal.ink)
    disc(g, 0, 0, r * 0.7)
    paint(g, pal.paper)
    const hue = [pal.red, pal.ochre, pal.ink, pal.grey, pal.red, pal.ochre]
    for (let i = 0; i < 6; i++) {
      g.beginPath()
      g.arc(0, 0, r * 0.63, (i / 6) * TAU, ((i + 1) / 6) * TAU)
      g.lineTo(0, 0)
      paint(g, hue[i])
    }
    disc(g, 0, 0, r * 0.3)
    paint(g, pal.paper)
    disc(g, 0, 0, r * 0.2)
    paint(g, pal.ink)
    disc(g, 0, 0, r * 0.08)
    paint(g, pal.paper)
  })
}

/* ------------------------------------------------------------------ a dancer */

/** Her skirt: how wide, how flat it is seen, and how far in from the edge a ball rides. */
const [WIDE, FLAT, IN] = [1.66, 0.2, 0.2]
/** Costume by the workshop. She turns once to every ball and a half to spare. */
const dancer = contraption<{ on: number }>({
  name: 'the triadic dancer',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, 1)],
leans: () => [[4, 3]],
  make() {
    const r = WIDE - IN
    const p = new Path().to(2 - r, 0)
    const on = p.t
    // Half a turn, on the side that is toward you.
    p.along((f) => [2 - Math.cos(f * Math.PI) * r, Math.sin(f * Math.PI) * r * FLAT], 1, 36)
    p.to(4.5, 0)
    return { path: p, s: { on } }
  },
  draw(l, s) {
    const { g, pal } = l
    const a = l.since(s.on) * Math.PI
    const [x, y] = [2, 0.2]
    ruled(l, [-0.5, 0.23], [x - WIDE + 0.02, 0.23])
    ruled(l, [x + WIDE - 0.02, 0.23], [4.5, 0.23])
    // The stage, and a leg to stand on.
    oval(g, x, 1.36, 0.92, 0.12)
    paint(g, pal.ink)
    oval(g, x, 1.33, 0.86, 0.1)
    paint(g, pal.ochre)
    const knee = Math.cos(a - 0.6)
    const band = (p0: Pt, p1: Pt, w0: number, w1: number, inks: string[]) => {
      const n = inks.length
      const at = (f: number): Pt => [p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f]
      const d = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) + Math.PI / 2
      const side = (f: number, q: number): Pt => { const [u, v] = at(f); const w = (w0 + (w1 - w0) * f) * q; return [u + Math.cos(d) * w, v + Math.sin(d) * w] }
      // One solid limb under the bands, so the stage can't show through at a join.
      const stripe = (a: number, b: number) => poly(g, [side(a, 1), side(b, 1), side(b, -1), side(a, -1)])
      stripe(0, 1)
      paint(g, inks[0])
      inks.forEach((ink, i) => { if (ink !== inks[0]) { stripe(i / n, (i + 1) / n); paint(g, ink) } })
      stripe(0, 1)
      paint(g, null, pal.ink, 0.025)
    }
    const lifted: Pt = [x + knee * 0.44, 0.74]
    const lift = () => {
      disc(g, ...lifted, 0.085)
      paint(g, pal.ink)
      band([x + knee * 0.06, 0.3], lifted, 0.12, 0.08, [pal.paper, pal.ink, pal.paper])
      band(lifted, [x + knee * 0.1, 1.0], 0.08, 0.03, [pal.red, pal.paper, pal.red])
    }
    // It goes round the other one: behind it, and then before it.
    const before = Math.sin(a - 0.6) < 0
    if (!before) lift()
    band([x, 0.3], [x, 1.3], 0.13, 0.03, [pal.ink, pal.paper, pal.ink, pal.paper, pal.ink, pal.red])
    if (before) lift()
    // The far arm goes behind her, whichever it is.
    const hand = (i: number): { at: Pt; near: boolean } => { const b = a * -1 + i * Math.PI; return { at: [x + Math.cos(b) * 0.92, -0.66 + Math.sin(b) * 0.1 - 0.18 * Math.abs(Math.cos(b))], near: Math.sin(b) > 0 } }
    const arm = (i: number) => {
      const { at } = hand(i)
      band([x + (at[0] - x) * 0.13, -0.6], at, 0.085, 0.05, i ? [pal.ink, pal.paper, pal.ink] : [pal.paper, pal.ink, pal.paper])
    }
    const palm = (i: number) => {
      const { at } = hand(i)
      disc(g, ...at, 0.15)
      paint(g, i ? pal.red : pal.ochre)
    }
    for (const i of [0, 1]) if (!hand(i).near) { arm(i); palm(i) }
    // The skirt: a disc, in rings and quarters, which is how you can tell that it is turning.
    oval(g, x, y + 0.05, WIDE, WIDE * FLAT)
    paint(g, pal.ink)
    frame(g, x, y, 0, () => {
      for (const [r, n, inks] of [[WIDE, 16, [pal.ink, pal.paper]], [1.3, 3, [pal.red, pal.ochre, pal.grey]], [0.94, 8, [pal.paper, pal.ink]], [0.62, 2, [pal.ochre, pal.red]]] as const) for (let i = 0; i < n; i++) {
        g.beginPath()
        g.moveTo(0, 0)
        g.arc(0, 0, r, Math.PI - a + (i / n) * TAU, Math.PI - a + ((i + 1) / n) * TAU + 0.004)
        g.closePath()
        paint(g, inks[i % inks.length])
      }
    }, 1, FLAT)
    oval(g, x, y, WIDE, WIDE * FLAT)
    paint(g, null, pal.ink, 0.035)
    // A bodice, a ruff, a head in two halves, and a hat that is mostly a circle.
    poly(g, [[x - 0.09, 0.16], [x + 0.09, 0.16], [x + 0.3, -0.56], [x - 0.3, -0.56]])
    paint(g, pal.paper, pal.ink, 0.03)
    for (let i = 0; i < 6; i++) { const b = -a + (i / 6) * TAU; if (Math.sin(b) > 0.05) line(g, pal.ink, 0.05 * Math.sin(b), [x + Math.cos(b) * 0.27, -0.55], [x + Math.cos(b) * 0.08, 0.15]) }
    for (const i of [0, 1]) if (hand(i).near) arm(i)
    oval(g, x, -0.6, 0.42, 0.09)
    paint(g, pal.red, pal.ink, 0.025)
    oval(g, x, -0.65, 0.28, 0.06)
    paint(g, pal.paper, pal.ink, 0.02)
    disc(g, x, -0.92, 0.23)
    paint(g, pal.paper)
    g.save()
    g.clip()
    // The dark half of it goes round with the rest of her: its own side of the head, and as far over as it has come.
    const dark = Math.cos(a) > 0 ? -1 : 1
    g.beginPath()
    g.ellipse(x, -0.92, 0.24, 0.24, 0, -Math.PI / 2, Math.PI / 2, dark < 0)
    g.ellipse(x, -0.92, Math.abs(Math.sin(a)) * 0.24, 0.24, 0, Math.PI / 2, -Math.PI / 2, dark * Math.sin(a) < 0)
    g.closePath()
    paint(g, pal.ink)
    for (const [e, ink] of [[0.37, pal.ink], [-0.37, pal.paper]] as const) if (Math.cos(a + e) > 0) { oval(g, x + Math.sin(a + e) * 0.22, -0.95, 0.03 * Math.cos(a + e) ** 0.5, 0.03); paint(g, ink) }
    if (Math.cos(a) > 0) rect(g, x + Math.sin(a) * 0.22 - 0.05 * Math.cos(a), -0.83, 0.1 * Math.cos(a), 0.03, pal.red)
    g.restore()
    disc(g, x, -0.92, 0.23)
    paint(g, null, pal.ink, 0.03)
    oval(g, x, -1.12, 0.3, 0.05)
    paint(g, pal.ink)
    disc(g, x, -1.24, 0.09)
    paint(g, pal.red)
    for (const i of [0, 1]) if (hand(i).near) palm(i)
  },
})

/** The cradle that Peter Keler made in 1922: two hoops and what goes between them. How far it goes over, and its size. */
const TIP = 0.7
const HOOP = 0.42
const [KEEL, SIDE]: [number, number] = [0.36, Math.SQRT1_2]
/** The ball in it: `s` along a side from the keel, left if it is less than nothing, with the cradle `a` over. */
const lying = (cx: number, a: number, s: number): Pt => {
  const d = s < 0 ? -1 : 1
  const u = Math.max(0.2, Math.abs(s))
  const [x, y] = [d * (u - 0.2) * SIDE, KEEL - (u + 0.2) * SIDE]
  return [cx + HOOP * a + x * Math.cos(a) - y * Math.sin(a), -0.03 + x * Math.sin(a) + y * Math.cos(a)]
}
const cradle = contraption<{ in: number; over: number; out: number; cx: number }>({
  name: 'the cradle',
  weight: 1.7,
  on: ['RRR', 'RRRR'],
  make(_rng, on) {
    const n = runOf(on)
    const cx = n / 2 - 0.5
    const p = new Path()
    const [x0, y0] = lying(cx, -TIP, -0.55)
    p.in(x0, y0, Math.max(0.1, (x0 + 0.5) / 1.7))
    const at = p.t
    p.along((f) => lying(cx, -TIP + 0.16 * f * f, -0.55 + 0.35 * f * (2 - f)), 0.26, 10)
    const over = p.t
    p.along((f) => lying(cx, -TIP + 0.16 + (TIP * 2 - 0.16) * smooth(f), 0.2), 0.5, 18)
    const out = p.t
    p.along((f) => lying(cx, TIP, 0.2 + 0.35 * f * f), 0.24, 10)
    p.to(n - 0.5, 0)
    return { path: p, s: { in: at, over, out, cx } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    ruled(l, [-0.5, 0.23], [s.cx - 0.74, 0.23])
    ruled(l, [s.cx + 0.74, 0.23], [n - 0.5, 0.23])
    rect(g, s.cx - 0.74, 0.39, 1.48, 0.06, pal.ink)
    hoops(l, s, 0)
  },
  over(l, s) { hoops(l, s, 1) },
})
function hoops(l: Live, s: { in: number; over: number; out: number; cx: number }, front: 0 | 1): void {
  const { g, pal } = l
  const k = l.since(s.in)
  const [d, e] = [s.over - s.in, s.out - s.in]
  const a = k < d ? -TIP + 0.16 * (k / d) ** 2 : k < e ? -TIP + 0.16 + (TIP * 2 - 0.16) * smooth((k - d) / (e - d)) : TIP - TIP * 2 * smooth(ramp01(k, e + 0.24, Math.min(l.T - 0.02, e + 0.86)))
  frame(g, s.cx + HOOP * a, -0.03, a, () => {
    if (!front) {
      disc(g, 0, 0, HOOP - 0.035)
      paint(g, null, pal.grey, 0.07)
      // The far gable, and the two sides.
      poly(g, [[0, KEEL], [-0.38, KEEL - 0.38], [0.38, KEEL - 0.38]])
      paint(g, pal.ochre)
      return
    }
    for (const q of [-1, 1]) line(g, q < 0 ? pal.red : pal.ink, 0.07, [q * 0.025, KEEL + 0.02], [q * 0.385, KEEL - 0.34])
    disc(g, 0, 0, HOOP - 0.035)
    paint(g, null, pal.ink, 0.075)
    disc(g, 0, KEEL + 0.015, 0.05)
    paint(g, pal.ink)
  })
}

export const bauhaus: Realm = {
  id: 'bauhaus',
  school: 'Poster for an exhibition of exercises',
  names: [['exercise in', 'study for', 'theory of', 'lesson four:'], ['one ball and a lever', 'circle square triangle', 'the working day', 'point and line to stair', 'the gear', 'a stage for spheres']],
  pals: [
    { ground: '#ece3d1', ink: '#1d1b1a', paper: '#f4eee0', red: '#c2392c', ochre: '#d29a34', grey: '#a7a49b', blush: '#e3bda6', sand: '#d9c39c', deep: '#1d1b1a', glow: '#c2392c' },
    { ground: '#e3dccd', ink: '#22201f', paper: '#f0eade', red: '#d2522b', ochre: '#e0ac3f', grey: '#9aa39c', blush: '#d9c9b4', sand: '#c9ccbd', deep: '#c2392c', glow: '#f0eade' },
    { ground: '#efe2c4', ink: '#201c18', paper: '#f7efd9', red: '#b22f2a', ochre: '#cf8f2a', grey: '#b0a793', blush: '#e8c08c', sand: '#dfcf9f', deep: '#201c18', glow: '#cf8f2a' },
  ],
  ring: { fill: '#f4eee0', ink: '#1d1b1a', lw: 0.07 },
  ball: (g, b) => flat(g, b, undefined, 0, sliver('#1a41c0', 0.34)),
  ground(g, pal, rng) {
    rect(g, 0, 0, W, H, pal.ground)
    // Three large quiet things, off the edge.
    g.save()
    g.beginPath()
    g.rect(0, 0, W, H)
    g.clip()
    const cx = rng.pick([0, W])
    disc(g, cx, rng.pick([0, H]), rng.range(2.3, 3.2))
    paint(g, pal.blush)
    const a = rng.range(-0.9, -0.5)
    frame(g, W / 2, H / 2, a, () => rect(g, -8, rng.range(0.6, 1.6), 16, rng.range(0.7, 1.3), pal.sand))
    poly(g, [[W - cx, 1.8], [W - cx, H - 0.8], [W / 2 + (W / 2 - cx) * 0.25, H - 0.8]])
    paint(g, pal.paper)
    g.restore()
  },
  track(g, pal, run) {
    g.lineCap = 'butt'
    under(run).forEach(({ run: part, side }, k, all) => {
      runPath(g, part, 0.23 * side)
      paint(g, null, pal.ink, 0.06)
      const [c] = part.cells
      const turn = (c.out - c.in + 4) & 3
      // On the inside of a bend by itself the thin line would be a scrap.
      const thin = part.cells.length > 1 || turn !== (side < 0 ? 1 : 3)
      if (thin) {
        runPath(g, part, -0.26 * side)
        paint(g, null, pal.ink, 0.018)
        // Every fourth is a long one, where there is room: not round a corner, nor for the first on the way straight down from a contraption, which may be hard beside it.
        const tight = !k && run.head === 'stand' && c.in === 1 && !turn
        runMarks(part, 0.25, (x, y, a, i) => frame(g, x, y, a, () => line(g, pal.ink, 0.018, [0, -0.26 * side], [0, -side * (i % 4 || (tight && !i) || Math.abs(Math.sin(a * 2)) > 0.01 ? 0.31 : 0.37)])))
      }
      // The thin line has a peg of its own only at the end of the run: where the two change sides the thick one's does for both.
      const last = (end: number) => thin && (end > 0 ? k === all.length - 1 : !k)
      ends(part, (x, y, a, end) => frame(g, x, y, a, () => { disc(g, -0.03, 0.23 * side * end, 0.07); paint(g, pal.red); if (last(end)) { disc(g, -0.03, -0.26 * side * end, 0.035); paint(g, pal.ink) } }))
    })
  },
  kit: [
    rings,
    dancer,
    twitter,
    ladderway,
    contraption<{ a: number; b: number; turn: number }>({
      name: 'the gear',
      weight: 4,
      on: ['RRDD', 'RRD'],
      clear: () => [[0, 1], [-1, 1]],
      leans: (on) => (on === 'RRD' ? [[1, 1]] : []),
      make(_rng, on) {
        // Over the shoulder of it: off at the side, or a little before, where the track turns down at once.
        const [turn, v, y, whole] = on === 'RRDD' ? [Math.PI / 2, 1.49, 1.5, 1.476983227885019] : [Math.PI / 3, 1.535, 0.5, 1.017713152397888]
        const p = new Path()
        p.to(0, 0)
        const a = p.t
        p.along((f) => [Math.sin(f * turn) * GEAR, GEAR - Math.cos(f * turn) * GEAR], (turn * GEAR) / v)
        const b = p.t
        // The universes are dealt by its seconds in all, to the last figure: the way down has what is left of them.
        const left = whole - b
        p.add({ from: [p.x, p.y], to: [1, y], dur: left, ramp: [v, (2 * Math.hypot(1 - p.x, y - p.y)) / left - v] })
        return { path: p, s: { a, b, turn } }
      },
      draw(l, s) {
        const { g, pal } = l
        const k = l.since(s.a)
        const d = s.b - s.a
        // It goes on at the speed it had with the ball on it, and is back to that by the next one.
        const rest = Math.max(0.1, l.T - d)
        const u = (k - d) / rest
        const a = k < d ? (s.turn * k) / d : s.turn + (Math.PI - s.turn) * smooth(u) + ((s.turn * rest) / d) * u * (1 - u) * (1 - 2 * u)
        ruled(l, [-0.5, 0.23], [-0.16, 0.23])
        // Half a turn to a ball: it is the other way up for every other one.
        gear(g, pal, 0, GEAR, GEAR - 0.13, 10, a - Math.PI / 2 + (l.count(s.a) % 2) * Math.PI)
      },
    }),
    contraption<{ hit: number; swing: number }>({
      name: 'the pendulum',
      weight: 1.6,
      on: ['RRR', 'RRRR'],
      clear: () => [[0, -1]],
      leans: () => [[-1, -1]],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.stop(0.52, 0)
        p.wait(0.2)
        const hit = p.t
        p.ramp(n - 0.5, 0, 4.2, 1.8)
        return { path: p, s: { hit, swing: 1.1 } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        ruled(l, [-0.5, 0.23], [n - 0.5, 0.23])
        const k = l.since(s.hit)
        // Held back until the ball is there, let go, all but stopped by it, and hoisted: it is up again before the next one is under it.
        const u = l.until(s.hit)
        const a = u < 0.3 ? Math.cos(((0.3 - u) / 0.3) * (Math.PI / 2)) * s.swing : k < 0.12 ? -Math.sin((k / 0.12) * (Math.PI / 2)) * 0.15 : -0.15 + (s.swing + 0.15) * smooth(ramp01(k, 0.12, l.T - s.hit - 0.2))
        const px = 0.11
        const py = -1.06
        frame(g, px, py, a, () => {
          line(g, pal.ink, 0.03, [0, 0], [0, 0.84])
          disc(g, 0, 1.02, 0.21)
          paint(g, pal.red)
          disc(g, 0, 1.02, 0.07)
          paint(g, pal.paper)
        })
        rect(g, px - 0.34, -1.46, 0.68, 0.09, pal.ink)
        line(g, pal.ink, 0.05, [px, -1.4], [px, py])
        disc(g, px, py, 0.055)
        paint(g, pal.paper, pal.ink, 0.032)
      },
    }),
    contraption<{ at: number[]; p: Pt[] }>({
      name: 'the stair',
      weight: 1.3,
      on: ['RDR', 'RDRR', 'RRDR', 'RDDR'],
      make(_rng, on) {
        const p = new Path()
        const h = on === 'RDDR' ? 2 : 1
        const x0 = on === 'RRDR' ? 0.62 : -0.38
        const at: number[] = []
        const pts: Pt[] = []
        p.to(x0, 0)
        const k = h * 3
        for (let i = 1; i <= k; i++) {
          p.hop(x0 + i * (0.72 / k), (i * h) / k, 0.21 + h * 0.02, 0.1)
          at.push(p.t)
          pts.push([p.x, p.y])
        }
        const [ex] = on === 'RDRR' ? [1.5] : on === 'RRDR' ? [1.5] : [0.5]
        p.to(ex, h)
        return { path: p, s: { at, p: pts } }
      },
      draw(l, s) {
        const { g, pal } = l
        const w = s.p[1][0] - s.p[0][0]
        const base = s.p[s.p.length - 1][1] + 0.5
        ruled(l, [-0.5, 0.23], [s.p[0][0] - w, 0.23])
        s.p.forEach(([x, y], i) => {
          // The last step still has to meet the outgoing rail when it gives.
          const d = kick(l.since(s.at[i]), 0.05, 0.4) * (i === s.p.length - 1 ? 0.03 : 0.06)
          rect(g, x - w / 2 - 0.005, y + 0.21 + d, w + 0.01, base - y - 0.21 - d, [pal.red, pal.ochre, pal.ink][i % 3])
        })
        const [lx, ly] = s.p[s.p.length - 1]
        ruled(l, [lx + w / 2 - 0.01, ly + 0.23], [l.at(1e9).x, ly + 0.23])
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the paternoster',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0, 0.24)
        const a = p.t
        p.in(0, 0.86 - n, 0.42 * n)
        const b = p.t
        p.to(0, 0.5 - n)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        // An endless belt with a shelf to each ball. It goes as fast as a ball does and never stops.
        const v = (n - 0.62) / (s.b - s.a)
        const gap = v * l.T
        const top = 0.62 - n
        const y0 = 0.24 + 0.24 - l.since(s.a) * v
        // The track has its thick line now on one side and now on the other, so the belts are alike; and the wheels go right over its pegs, if it is there.
        const [foot, head] = [l.first ? 0.37 : 0.53, (l.last ? 0.63 : 0.47) - n]
        for (const x of [-0.245, 0.245]) line(g, pal.ink, 0.045, [x, foot], [x, head])
        for (let i = -4; i < 8; i++) {
          const y = y0 + (i * gap) / 2
          if (y > 0.5 || y < top) continue
          // It is edge on as it comes round the bottom, and again as it goes round the top: thin, but as wide as ever, from belt to belt.
          const f = smooth(Math.min(1, (0.5 - y) / 0.1, (y - top) / 0.1))
          if (i % 2) { poly(g, [[-0.25, y], [0.25, y], [0, y - 0.14 * f]]); paint(g, pal.ochre) } else rect(g, -0.28, y - 0.04, 0.56, 0.08 * f, pal.red)
        }
        for (const y of [foot, head]) for (const x of [-0.245, 0.245]) { disc(g, x, y, 0.085); paint(g, pal.ink); disc(g, x, y, 0.025); paint(g, pal.paper) }
      },
    }),
    contraption<{ at: number[]; y: number[]; word: string; step: number }>({
      name: 'the sign on the wall',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const word = n > 2 ? 'KUGELBAHN' : 'KUGEL'
        const m = word.length
        const step = (n - 0.1) / m
        const p = new Path(0, 0.5)
        const at: number[] = []
        const y: number[] = []
        for (let i = 0; i < m; i++) {
          const to = 0.04 - (i * (n - 0.82)) / (m - 1)
          if (i) p.hop(0.2, to, (0.4 * n + 0.12) / (m - 1), 0.07)
          else p.in(0.2, to, 0.273)
          at.push(p.t)
          y.push(to)
        }
        p.in(0, 0.5 - n, 0.16)
        return { path: p, s: { at, y, word, step } }
      },
      draw(l, s) {
        const { g, pal, n, flip } = l
        const m = s.word.length
        rect(g, -0.47, 0.6 - n, 0.42, n - 0.1, pal.ink)
        const size = Math.min(0.36, s.step * 0.98)
        s.at.forEach((at, i) => {
          const k = kick(l.since(at - 0.05), 0.06, 0.34)
          // Every letter has a flap to it, and it is read from the bottom up.
          const y = s.y[i] + BALL + 0.03
          frame(g, -0.05, y, Math.PI * (0.5 - k * 0.54), () => rect(g, 0, -0.03, i ? 0.25 : 0.23, 0.06, [pal.red, pal.ochre, pal.ink][i % 3]))
          say(g, s.word[m - 1 - i], -0.27, 0.5 - (i + 0.5) * s.step, size * (1 + k * 0.12), type, k > 0.3 ? pal.ochre : pal.paper, flip)
        })
        // The tip of a resting flap goes behind the next pin.
        for (const y of s.y) {
          disc(g, -0.05, y + BALL + 0.03, 0.035)
          paint(g, pal.paper, pal.ink, 0.02)
        }
      },
    }),
    contraption<{ at: number[]; y: number[] }>({
      name: 'circle, square, triangle',
      weight: 1.4,
      on: ['DDD', 'DDDD'],
      make(_rng, on) {
        const n = runOf(on)
        const m = n * 2 - 1
        const p = new Path(0, -0.5)
        const at: number[] = []
        const y: number[] = []
        for (let i = 0; i < m; i++) {
          const to = -0.14 + (i * (n - 0.94)) / (m - 1)
          p.hop((i % 2 ? -1 : 1) * 0.17, to, i ? 0.33 - 0.115 / (m - 1) : 0.2, i ? 0.1 : 0)
          at.push(p.t)
          y.push(to)
        }
        p.ramp(0, n - 0.5, 1.2, 2.4)
        return { path: p, s: { at, y } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        // One side of the frame comes in at the foot, to be there for the last turn of all.
        poly(g, [[-0.5, -0.46], [0.5, -0.46], [0.5, n - 1.463], [0.23, n - 0.54], [-0.5, n - 0.54]])
        paint(g, null, pal.ink, 0.018)
        s.at.forEach((_, i) => {
          // The ball rolls off the first as it comes in, and comes down on each of the others from the one before.
          const at = i ? s.at[i - 1] : 0.05
          // Each goes round by as much as it takes to look as though nothing had happened to it.
          const d = i % 2 ? 1 : -1
          const shape = i % 3
          const k = l.since(at)
          const a = -d * (1 - (1 - ramp01(k, 0, 0.9)) ** 3 + (l.count(at) % 2)) * [TAU / 2, TAU / 4, TAU / 3][shape]
          const [x, y] = !i ? [-0.29, -0.26] : shape > 1 ? [d * 0.29, s.y[i - 1] + 0.31] : [d * 0.33, s.y[i - 1] + 0.33]
          line(g, pal.ink, 0.045, [x, y], [d * 0.485, y])
          frame(g, x, y, a, () => {
            if (shape === 0) {
              disc(g, 0, 0, 0.165)
              paint(g, pal.red)
              g.beginPath()
              g.arc(0, 0, 0.165, 0, Math.PI)
              paint(g, pal.ink)
            } else if (shape === 1) {
              rect(g, -0.13, -0.13, 0.26, 0.26, pal.ochre)
              for (const q of [-0.07, 0.07]) for (const w of [-0.07, 0.07]) { disc(g, q, w, 0.022); paint(g, pal.ink) }
            } else {
              const pts = [0, 1, 2].map((q): Pt => [Math.cos(Math.PI / 2 + (q / 3) * TAU) * 0.22, Math.sin(Math.PI / 2 + (q / 3) * TAU) * 0.22])
              poly(g, pts)
              paint(g, pal.ink)
              for (const [q, w] of pts) { disc(g, q * 0.5, w * 0.5, 0.026); paint(g, pal.paper) }
            }
            disc(g, 0, 0, 0.032)
            paint(g, pal.paper, pal.ink, 0.02)
          })
        })
      },
    }),
    contraption<{ at: number[]; x: number[]; w: number; lift: number }>({
      name: 'three bars, rising',
      weight: 2.2,
      on: ['RUR', 'RURR', 'RRUR', 'RRURR'],
      clear: corners,
      make(_rng, on) {
        const [ex, ey] = exitOf(on)
        const from = on.startsWith('RR') ? 0.16 : on === 'RURR' ? -0.14 : -0.26
        // Here the peg of the track above would be behind the last of them, so they are narrower, and the ball goes along the last one by as much as it is short, in the same time.
        const short = on === 'RRUR' ? 0.11 : 0
        const to = on.endsWith('RR') ? ex - 0.7 : ex - 0.2 - short
        const w = (to - from) / 2
        const lift = 0.24
        const p = new Path()
        const at: number[] = []
        const x: number[] = []
        for (let i = 0; i < 3; i++) {
          x.push(from + w * i)
          if (i && short) p.in(x[i], -i / 3, 0.3)
          else p.to(x[i], (-i * 1) / 3, 1.9)
          at.push(p.t)
          p.in(x[i] + (i > 1 ? short : 0), -(i + 1) / 3, lift, 'inout')
        }
        p.to(ex, ey)
        return { path: p, s: { at, x, w, lift } }
      },
      draw(l, s) {
        const { g, pal } = l
        ruled(l, [-0.5, 0.23], [s.x[0] - s.w / 2, 0.23])
        ruled(l, [s.x[2] + s.w / 2, -0.77], [l.at(1e9).x, -0.77])
        // Each takes it a third of the way, and is down again when the next one comes.
        s.at.forEach((at, i) => {
          // On the short stair the ball overhangs the next bar. Bring the two up together.
          const start = s.w < 2 * BALL && i ? s.at[i - 1] : at
          const k = l.since(start)
          const rise = at + s.lift - start
          const top = -(i + 1) / 3
          const y = BALL + (k < rise ? l.at(start + k).y : top + (l.at(start).y - top) * smooth(ramp01(k, rise + 0.15, l.T)))
          rect(g, s.x[i] - s.w / 2, y, s.w + 0.004, 0.5 - y, [pal.ink, pal.red, pal.ochre][i])
          for (let q = 1; q < (i ? 4 : 3); q++) line(g, i ? pal.ink : pal.paper, 0.014, [s.x[i] + s.w * 0.24, y + q * 0.1], [s.x[i] + s.w * 0.5, y + q * 0.1])
        })
        // What they all come up out of.
        rect(g, s.x[0] - s.w / 2 - 0.08, 0.47, s.w * 3 + 0.16, 0.06, pal.ink)
      },
    }),
    contraption<{ a: number; b: number; x: number; len: number }>({
      name: 'the balance',
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const x = n / 2 - 0.5
        const len = n / 2 - 0.08
        const p = new Path()
        p.to(-0.38, 0)
        const a = p.t
        p.along((f) => {
          const u = (-len + 0.2) + (2 * len - 0.32) * f
          const t = see(f)
          return [x + u * Math.cos(t), 0.1 + u * Math.sin(t) - 0.13]
        }, n * 0.45, 26)
        const b = p.t
        p.to(n - 0.5, 0, 2)
        return { path: p, s: { a, b, x, len } }
      },
      draw(l, s) {
        const { g, pal } = l
        const k = l.since(s.a)
        const d = s.b - s.a
        // It is back, and still, by the time the next one comes, however soon that is.
        const q = Math.min(d, l.T - 0.2)
        const rest = l.T - q
        const t = k < q ? see(k / d) : see(q / d) + (see(0) - see(q / d)) * smooth(Math.min(1, (k - q) / Math.min(0.4, rest))) + (rest > 0.4 ? wobble(Math.max(0, k - q - 0.15), Math.min(0.9, rest - 0.15), 3) * 0.06 : 0)
        poly(g, [[s.x, 0.23], [s.x + 0.24, 0.5], [s.x - 0.24, 0.5]])
        paint(g, pal.red)
        frame(g, s.x, 0.22, t, () => {
          rect(g, -s.len, -0.05, s.len * 2, 0.08, pal.ink)
          disc(g, -s.len + 0.1, 0.07, 0.055)
          paint(g, pal.ochre)
        })
        disc(g, s.x, 0.22, 0.035)
        paint(g, pal.paper)
      },
    }),
    dividers,
    cradle,
  ],
  props: [
    {
      w: 2, h: 2, max: 1, of: 'circle in circle',
      draw(g, pal, rng) {
        const [a, b] = rng.shuffle([pal.red, pal.ochre, pal.ink])
        disc(g, 1, 1, 0.82)
        paint(g, null, pal.ink, 0.05)
        disc(g, 1, 1, 0.6)
        paint(g, a)
        disc(g, 1.18, 1.1, 0.28)
        paint(g, b)
        g.beginPath()
        g.arc(1, 1, 0.94, -0.9, 0.7)
        paint(g, null, pal.ink, 0.1)
        line(g, pal.ink, 0.025, [0.1, 1.9], [1.9, 0.1])
      },
    },
    { w: 3, h: 1, max: 1, bare: true, draw(g, pal, rng) { const t = rng.pick(['bewegung', 'form', 'rund', 'spiel']); say(g, t, 1.5, 0.47, fit(g, t, type, 2.4, 0.78), type, pal.ink); rect(g, 0.3, 0.9, 2.4, 0.05, pal.red) } },
    { w: 1, h: 3, max: 1, bare: true, draw(g, pal, rng) { frame(g, 0.42, 1.5, -Math.PI / 2, () => say(g, rng.pick(['rollen', 'kreis', 'ball']), 0, 0, 0.72, type, pal.ink)); rect(g, 0.84, 0.2, 0.045, 2.6, pal.ink) } },
    { w: 1, h: 1, max: 1, draw(g, pal) { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) if ((i + j) % 2) rect(g, 0.14 + i * 0.18, 0.14 + j * 0.18, 0.18, 0.18, pal.ink); rect(g, 0.14, 0.14, 0.72, 0.72, null, pal.ink, 0.025) } },
    { w: 2, h: 1, max: 1, bare: true, draw(g, pal, rng) { for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0.4 + i * 0.6, 0.5, 0.3, Math.PI * (i % 2), Math.PI * (1 + (i % 2))); g.closePath(); paint(g, rng.pick([pal.red, pal.ink, pal.ochre, pal.grey])) } } },
    { w: 1, h: 2, max: 1, draw(g, pal) { for (let i = 0; i < 7; i++) line(g, pal.ink, 0.045, [0.215 + i * 0.095, 0.24], [0.215 + i * 0.095, 1.0 + (i % 7) * 0.13]); poly(g, [[0.15, 0.2], [0.85, 0.2], [0.5, 0.75]]); paint(g, pal.ochre) } },
    { w: 2, h: 2, max: 1, draw(g, pal) { for (let i = 0; i < 6; i++) line(g, i % 3 ? pal.ink : pal.red, i % 3 ? 0.05 : 0.11, [0.1 + i * 0.16, 1.9], [1.0 + i * 0.16, 0.2]); for (const [a, b, ink] of [[Math.PI - 0.82, TAU - 0.78, pal.ink], [-0.8, Math.PI - 0.8, pal.grey]] as const) { g.beginPath(); g.arc(0.52, 0.6, 0.34, a, b); paint(g, ink) } } },
    { w: 1, h: 1, max: 1, weight: 0.6, bare: true, draw(g, pal) { oval(g, 0.5, 0.5, 0.32, 0.32); paint(g, pal.ink); oval(g, 0.5, 0.5, 0.13, 0.13); paint(g, pal.ground) } },
    { w: 1, h: 1, max: 1, weight: 0.6, bare: true, draw(g, pal) { rect(g, 0.2, 0.2, 0.6, 0.6, pal.red) } },
    { w: 1, h: 1, max: 1, weight: 0.6, bare: true, draw(g, pal) { poly(g, [[0.5, 0.16], [0.86, 0.8], [0.14, 0.8]]); paint(g, pal.ochre) } },
    {
      w: 2, h: 2, max: 1,
      draw(g, pal) {
        // The director, in eleven rectangles.
        disc(g, 1, 1, 0.92)
        paint(g, pal.paper, pal.ink, 0.045)
        g.save()
        disc(g, 1, 1, 0.9)
        g.clip()
        rect(g, 0.42, 0.24, 0.62, 0.34, pal.red)
        rect(g, 1.04, 0.24, 0.13, 0.62, pal.ink)
        rect(g, 1.17, 0.7, 0.24, 0.16, pal.ink)
        rect(g, 0.82, 0.68, 0.13, 0.13, pal.ink)
        rect(g, 1.04, 0.95, 0.27, 0.1, pal.red)
        rect(g, 1.04, 1.09, 0.2, 0.09, pal.ink)
        rect(g, 0.86, 1.24, 0.36, 0.2, pal.ochre)
        rect(g, 0.56, 0.58, 0.075, 1.4, pal.ink)
        rect(g, 0.73, 0.94, 0.075, 1.0, pal.grey)
        rect(g, 0.86, 1.52, 0.13, 0.5, pal.ink)
        rect(g, 0.2, 0.92, 0.36, 0.05, pal.ink)
        g.restore()
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal) {
        // The lamp. You have seen the lamp.
        g.beginPath()
        g.arc(0.5, 0.68, 0.38, Math.PI, TAU)
        g.closePath()
        paint(g, pal.paper, pal.ink, 0.045)
        g.beginPath()
        g.arc(0.5, 0.68, 0.3, Math.PI * 1.1, Math.PI * 1.45)
        paint(g, null, pal.blush, 0.05)
        rect(g, 0.08, 0.68, 0.84, 0.055, pal.grey, pal.ink, 0.024)
        rect(g, 0.45, 0.74, 0.1, 0.96, pal.grey, pal.ink, 0.026)
        oval(g, 0.5, 1.76, 0.34, 0.075)
        paint(g, pal.sand, pal.ink, 0.04)
        line(g, pal.ink, 0.018, [0.7, 0.74], [0.7, 1.02])
        disc(g, 0.7, 1.05, 0.04)
        paint(g, pal.red)
      },
    },
    {
      w: 1, h: 1, max: 1,
      draw(g, pal) {
        // It has no back legs, and does not miss them.
        frame(g, 0.183, 0.25, -0.118, () => rect(g, 0.01, -0.16, 0.09, 0.32, pal.ochre, pal.ink, 0.02))
        rect(g, 0.26, 0.5, 0.52, 0.06, pal.ochre, pal.ink, 0.02)
        g.beginPath()
        g.moveTo(0.16, 0.06)
        g.lineTo(0.21, 0.48)
        g.quadraticCurveTo(0.22, 0.56, 0.3, 0.56)
        g.lineTo(0.76, 0.56)
        g.quadraticCurveTo(0.84, 0.56, 0.84, 0.64)
        g.lineTo(0.84, 0.84)
        g.quadraticCurveTo(0.84, 0.92, 0.76, 0.92)
        g.lineTo(0.2, 0.92)
        paint(g, null, pal.ink, 0.055)
      },
    },
    {
      w: 1, h: 1, max: 1,
      draw(g, pal) {
        // For tea, though it would prefer not to be used.
        for (const d of [-0.5, 0.5]) frame(g, 0.46, 0.84, 0, () => line(g, pal.ink, 0.06, [0, 0], [d * 0.46, 0.06]))
        poly(g, [[0.12, 0.5], [0.0, 0.4], [0.08, 0.37], [0.16, 0.44]])
        paint(g, pal.grey, pal.ink, 0.03)
        g.beginPath()
        g.arc(0.46, 0.44, 0.36, 0, Math.PI)
        g.closePath()
        paint(g, pal.grey, pal.ink, 0.04)
        oval(g, 0.46, 0.44, 0.36, 0.055)
        paint(g, pal.paper, pal.ink, 0.034)
        oval(g, 0.54, 0.43, 0.15, 0.03)
        paint(g, pal.grey, pal.ink, 0.024)
        rect(g, 0.51, 0.3, 0.05, 0.12, pal.ink)
        g.beginPath()
        g.arc(0.82, 0.42, 0.16, -Math.PI / 2, Math.PI / 2)
        g.closePath()
        paint(g, null, pal.ink, 0.055)
      },
    },
    {
      w: 3, h: 2, max: 1,
      draw(g, pal) {
        // The school. It is mostly window.
        rect(g, 0.06, 1.84, 2.88, 0.05, pal.ink)
        rect(g, 0.1, 1.2, 0.9, 0.64, pal.paper, pal.ink, 0.035)
        for (let i = 0; i < 3; i++) rect(g, 0.18, 1.3 + i * 0.18, 0.76, 0.07, pal.ink)
        rect(g, 0.96, 0.3, 1.36, 1.54, pal.paper, pal.ink, 0.035)
        rect(g, 1.04, 0.52, 1.2, 1.16, pal.grey, pal.ink, 0.03)
        for (let i = 1; i < 10; i++) line(g, pal.ink, 0.014, [1.04 + i * 0.12, 0.52], [1.04 + i * 0.12, 1.68])
        for (let i = 1; i < 9; i++) line(g, pal.ink, i % 3 ? 0.014 : 0.034, [1.04, 0.52 + i * 0.129], [2.24, 0.52 + i * 0.129])
        rect(g, 2.32, 0.14, 0.58, 1.7, pal.paper, pal.ink, 0.035)
        frame(g, 2.61, 1.0, Math.PI / 2, () => say(g, 'bauhaus', 0, 0.01, 0.36, type, pal.ink))
        rect(g, 1.5, 1.68, 0.3, 0.16, pal.red, pal.ink, 0.024)
        for (const [x, h] of [[1.24, 0.12], [1.34, 0.1]] as const) { disc(g, x, 1.84 - h, 0.022); paint(g, pal.ink); line(g, pal.ink, 0.026, [x, 1.84 - h + 0.034], [x, 1.83]) }
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal, rng) {
        // From the weaving workshop, which paid for the rest.
        const hues = [pal.red, pal.ochre, pal.ink, pal.grey, pal.paper, pal.blush, pal.sand]
        const [cols, rows] = [4, 11]
        for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
          const x = 0.14 + i * 0.18
          const y = 0.14 + j * 0.152
          const [a, b] = rng.shuffle(hues)
          rect(g, x, y, 0.18, 0.152, a)
          if (rng.bool(0.6)) for (let k = 0; k < 3; k++) rect(g, x, y + 0.02 + k * 0.05, 0.18, 0.022, b)
        }
        rect(g, 0.14, 0.14, 0.72, 1.672, null, pal.ink, 0.026)
        for (let i = 0; i < 13; i++) for (const [a, b] of [[0.14, 0.06], [1.812, 1.9]]) line(g, pal.ink, 0.014, [0.17 + i * 0.055, a], [0.17 + i * 0.055, b])
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal) {
        // Chess: each one the shape of how it goes.
        line(g, pal.ink, 0.045, [0.06, 0.93], [1.94, 0.93])
        const cube = (x: number, y: number, s: number, f: string) => rect(g, x - s / 2, y - s, s, s, f, pal.ink, 0.03)
        cube(0.24, 0.91, 0.2, pal.sand)
        cube(0.54, 0.91, 0.3, pal.ochre)
        frame(g, 0.9, 0.72, 0, () => { for (const d of [-1, 1]) line(g, pal.ink, 0.13, [-0.13 * d, -0.13], [0.13 * d, 0.13]); for (const d of [-1, 1]) line(g, pal.red, 0.075, [-0.13 * d, -0.13], [0.13 * d, 0.13]) })
        poly(g, [[1.12, 0.91], [1.12, 0.62], [1.24, 0.62], [1.24, 0.5], [1.4, 0.5], [1.4, 0.78], [1.28, 0.78], [1.28, 0.91]])
        paint(g, pal.grey, pal.ink, 0.03)
        cube(1.66, 0.91, 0.34, pal.paper)
        frame(g, 1.66, 0.4, Math.PI / 4, () => rect(g, -0.12, -0.12, 0.24, 0.24, pal.red, pal.ink, 0.03))
        disc(g, 0.54, 0.47, 0.13)
        paint(g, pal.ink)
      },
    },
  ],
}
const see = (f: number): number => -0.13 + 0.26 * smooth(Math.max(0, Math.min(1, (f - 0.4) / 0.35)))
export type { Rng }
