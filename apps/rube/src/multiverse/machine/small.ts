import { BALL, TAU, V, contraption, curve, disc, frame, kick, line, oval, paint, Path, poly, ramp01, rect, round, runOf, exitOf, say, smooth, wobble, type Contraption, type G, type Live, type Pal, type Pt } from '../kit'
import { shuttle, star } from '../figures'
import { LW } from './great'

/**
 * Straight up and straight down, for Machine's own worlds, whose pieces were all made to go across: two to each, in its
 * hand and out of its things.
 */

/* ------------------------------------------------------------------ the workshop */

/** A leather lung, and a glass pipe. */
export const bellows: Contraption = contraption<{ blow: number; top: number }>({
  name: 'the bellows',
  weight: 1.6,
  on: ['UUU', 'UUUU'],
  clear: () => [[1, 0]],
  make(_rng, on) {
    const n = runOf(on)
    const p = new Path(0, 0.5)
    p.to(0, 0.02, 1.7, 'out')
    p.wait(0.16)
    const blow = p.t
    p.in(0, 0.62 - n, 0.2 * n + 0.12, 'out')
    const top = p.t
    p.to(0, 0.5 - n)
    return { path: p, s: { blow, top } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    const k = l.since(s.blow)
    const u = l.until(s.blow)
    // Fills slowly, and lets it go all at once.
    const full = k < 0.16 ? 1 - smooth(k / 0.16) : smooth(ramp01(k, 0.3, l.T - 0.1))
    const strain = u < 0.12 ? (1 - u / 0.12) * 0.06 : 0
    round(g, -0.27, 0.62 - n, 0.54, n - 0.32, 0.06)
    paint(g, pal.e, pal.ink, w)
    line(g, pal.ink, w * 0.7, [0.15, 0.86 - n], [0.15, 1.24 - n])
    if (k < 0.5) for (let i = 0; i < 3; i++) { const f = k / 0.5; g.save(); g.globalAlpha *= 1 - f; line(g, pal.ink, w * 0.8, [-0.12 + i * 0.12, 0.16 - f * 0.5], [-0.12 + i * 0.12, 0.02 - f * 0.9]); g.restore() }
    // The nozzle, and a gauge that believes in itself.
    poly(g, [[0.26, 0.12], [0.62, 0.04], [0.62, 0.24], [0.26, 0.18]])
    paint(g, pal.a, pal.ink, w)
    disc(g, 0.52, -0.24, 0.15)
    paint(g, pal.e, pal.ink, w)
    line(g, pal.ink, w * 0.8, [0.52, -0.09], [0.52, 0.06])
    const a = -Math.PI * 0.85 + (k < 0.16 ? k / 0.16 : Math.max(0, 1 - (k - 0.16) / 0.7)) * Math.PI * 0.7
    line(g, pal.b, w * 0.9, [0.52, -0.24], [0.52 + Math.cos(a) * 0.11, -0.24 + Math.sin(a) * 0.11])
    // Two boards on a hinge and a good deal of leather.
    frame(g, 0.62, 0.14, 0, () => {
      const gape = 0.1 + (full + strain) * 0.42
      const far: Pt = [0.74 * Math.cos(gape), -0.74 * Math.sin(gape)]
      const folds: Pt[] = [[0, 0]]
      for (let i = 1; i <= 4; i++) { const f = i / 5; folds.push([0.76 + (i % 2 ? 0.08 : 0) - f * (0.76 - far[0]), 0.1 + f * (far[1] - 0.1)]) }
      poly(g, [[0, 0.04], [0.72, 0.12], ...folds.slice(1), far, [0, -0.04]])
      paint(g, pal.b, pal.ink, w)
      for (let i = 1; i <= 4; i++) line(g, pal.ink, w * 0.6, [0.12, 0.02 - i * 0.004], folds[i])
      frame(g, 0, 0, -gape, () => { round(g, -0.04, -0.075, 0.92, 0.09, 0.03); paint(g, pal.a, pal.ink, w) })
      round(g, -0.04, 0.06, 0.92, 0.09, 0.03)
      paint(g, pal.a, pal.ink, w)
      line(g, pal.ink, w, [0.3, 0.15], [0.3, 0.36], [0.16, 0.36], [0.44, 0.36])
    })
  },
  over(l, s) {
    const { g, pal } = l
    const k = l.since(s.blow)
    void k
    g.save()
    g.globalAlpha *= 0.5
    line(g, pal.e, LW(pal) * 1.3, [-0.17, 0.74 - runOf(l.n === 2 ? 'UUU' : 'UUUU')], [-0.17, 0.1])
    g.restore()
  },
})

/** Two combs on a rocker. It may go down one tooth. Now it may go down another. */
export const escapement: Contraption = contraption<{ on: number; m: number }>({
  name: 'the escapement',
  weight: 1.6,
  on: ['DDD', 'DDDD'],
  make(_rng, on) {
    const n = runOf(on)
    const m = n * 2 + 1
    const p = new Path(0, -0.5)
    p.to(0, TOOTH0, 1.7, 'in')
    const at = p.t
    for (let i = 1; i < m; i++) {
      p.wait(0.1)
      p.in(i % 2 ? 0.05 : -0.05, TOOTH0 + i * toothGap(n), 0.13, 'in')
    }
    p.wait(0.08)
    p.in(0, n - 0.5, 0.16, 'in')
    return { path: p, s: { on: at, m } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    const k = l.since(s.on)
    const d = s.m * 0.23
    // As many ticks again as will fit before the next, so that it never misses one.
    const rest = Math.max(2, Math.round((l.T - d) / 0.23 / 2) * 2 + (s.m % 2 ? 1 : 0))
    const beat = k < d ? k / 0.23 : s.m + ((k - d) / Math.max(0.01, l.T - d)) * rest
    const i = Math.floor(beat)
    const f = beat - i
    const go = smooth(ramp01(f, 0.36, 0.72))
    const lean = i % 2 ? -1 + go * 2 : 1 - go * 2
    const gap = toothGap(n)
    for (const side of [-1, 1] as const) {
      const x = side * 0.36 + lean * -0.09
      rect(g, x - 0.045, -0.36, 0.09, n - 0.3, pal.c, pal.ink, w)
      for (let q = side < 0 ? 0 : 1; q < s.m - 1; q += 2) {
        const y = TOOTH0 + 0.2 + q * gap
        poly(g, [[x - side * 0.04, y - 0.01], [x - side * 0.27, y + 0.03], [x - side * 0.27, y + 0.07], [x - side * 0.04, y + 0.13]])
        paint(g, pal.a, pal.ink, w * 0.9)
      }
    }
    // The rocker at the head of it.
    frame(g, 0, -0.42, lean * 0.09, () => {
      round(g, -0.44, -0.045, 0.88, 0.1, 0.04)
      paint(g, pal.b, pal.ink, w)
    })
    disc(g, 0, -0.42, 0.055)
    paint(g, pal.a, pal.ink, w * 0.8)
  },
})
const TOOTH0 = -0.12
const toothGap = (n: number): number => (n - 0.62) / (n * 2)

/* ------------------------------------------------------------------ the garden */

/** Two of them, on a cane. One goes up with it while the other comes down for the next. */
export const inchworms: Contraption = contraption<{ on: number; off: number }>({
  name: 'the inchworms',
  weight: 1.8,
  on: ['UUU', 'UUUU'],
  make(_rng, on) {
    const n = runOf(on)
    const p = new Path(0, 0.5)
    p.to(-0.1, 0.24)
    const at = p.t
    const d = 0.62 * n
    p.along((f) => [-0.1 - 0.02 * Math.sin(f * Math.PI), 0.24 - (n - 0.42) * creep(f, n)], d, 40)
    const off = p.t
    p.to(0, 0.5 - n, 1.9)
    return { path: p, s: { on: at, off } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    line(g, pal.ink, 0.1, [0.16, 0.5], [0.16, 0.5 - n])
    line(g, pal.c, 0.1 - w * 1.3, [0.16, 0.5], [0.16, 0.5 - n])
    for (let i = 0; i < n * 2; i++) line(g, pal.ink, w * 0.7, [0.12, 0.26 - i * 0.5], [0.2, 0.26 - i * 0.5])
    for (let i = 0; i < n; i++) {
      const y = 0.0 - i
      const d = i % 2 ? 1 : -1
      g.beginPath()
      g.moveTo(0.18, y + 0.18)
      g.quadraticCurveTo(0.4, y + 0.1 * d, 0.5, y - 0.12)
      g.quadraticCurveTo(0.26, y - 0.12, 0.18, y + 0.18)
      paint(g, pal.a, pal.ink, w * 0.8)
    }
    const k = l.since(s.on)
    const d = s.off - s.on
    const up = k < d ? k / d : 1
    const worm = (y0: number, y1: number, gather: number, x: number, side: 1 | -1, ink: string) => {
      // Its tail holds, its middle goes up in the air, and its head goes on ahead: then the other way about.
      const hump = 0.05 + gather * 0.17
      const pts: Pt[] = [[x, y0], [x + side * hump * 0.75, y0 + (y1 - y0) * 0.22], [x + side * hump, (y0 + y1) / 2], [x + side * hump * 0.75, y0 + (y1 - y0) * 0.78], [x, y1]]
      curve(g, pts)
      paint(g, null, pal.ink, 0.15 + w)
      paint(g, null, ink, 0.15 - w * 0.6)
      for (let q = 1; q < 4; q++) { disc(g, ...pts[q], 0.02); paint(g, pal.ink) }
      disc(g, x + side * 0.02, y1, 0.095)
      paint(g, ink, pal.ink, w * 0.9)
      disc(g, x + side * 0.06, y1 - 0.03, 0.022)
      paint(g, pal.ink)
      for (const e of [-0.03, 0.05]) line(g, pal.ink, w * 0.7, [x + e, y1 - 0.08], [x + e * 2.4 + side * 0.03, y1 - 0.17])
    }
    const pace = (f: number) => { const q = f * n * 3; const h = q % 1; return { head: (Math.floor(q) + smooth(Math.min(1, h * 2))) / (n * 3), tail: (Math.floor(q) + smooth(Math.max(0, h * 2 - 1))) / (n * 3) } }
    const far = n - 0.42
    const at = pace(up)
    if (k < d) worm(0.5 - far * at.tail + 0.02, 0.36 - far * at.head - 0.12 + 0.12, Math.abs(1 - (at.head - at.tail) * n * 3), 0.02, -1, pal.b)
    // Down the back of it, in as long as there is.
    const v = pace(ramp01(k < d ? k + l.T - d : k - d, 0, l.T))
    const y = 0.36 - far
    worm(y + far * v.tail - 0.02, y + far * v.head + 0.14, Math.abs(1 - (v.head - v.tail) * n * 3), 0.27, 1, k < d ? pal.d : pal.b)
  },
})
/** One seed to a ball, and an even chance of ending up in next door's lawn. */
export const dandelion: Contraption = contraption<{ on: number; off: number }>({
  name: 'the dandelion clock',
  weight: 1.8,
  on: ['UUU', 'UUUU'],
  make(_rng, on) {
    const n = runOf(on)
    const p = new Path(0, 0.5)
    p.to(0.02, 0.24)
    const at = p.t
    p.along((f) => [0.02 + drift(f, n), 0.24 - (n - 0.96) * (f * f * 0.3 + f * 0.7)], 0.5 * n + 0.14, 30)
    const off = p.t
    p.to(0, 0.5 - n, 1.9)
    return { path: p, s: { on: at, off } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    // The head of it, which has one fewer every beat and never runs out.
    const puff = kick(l.since(s.on - 0.1), 0.1, 0.7)
    const sway = Math.sin(l.clock * 1.3) * 0.02 - puff * 0.05
    curve(g, [[-0.3, 0.5], [-0.33, 0.34], [-0.3 + sway, 0.14]])
    paint(g, null, pal.ink, 0.075)
    paint(g, null, pal.a, 0.075 - w * 1.2)
    for (const [x, d] of [[-0.3, -1], [-0.26, 1]] as const) { curve(g, [[x, 0.5], [x + d * 0.12, 0.38], [x + d * 0.22, 0.42], [x + d * 0.14, 0.46], [x + d * 0.18, 0.5]], true); paint(g, pal.a, pal.ink, w * 0.8) }
    disc(g, -0.3 + sway, 0.1, 0.215)
    paint(g, pal.e, pal.ink, w * 0.3)
    for (let i = 0; i < 19; i++) {
      const a = (i / 19) * TAU + 0.1
      const r = i === 3 ? 0.19 * (1 - puff) : 0.19
      const [x, y] = [-0.3 + sway + Math.cos(a) * r, 0.1 + Math.sin(a) * r]
      line(g, pal.ink, w * 0.22, [-0.3 + sway, 0.1], [x, y])
      for (const d of [-0.7, 0, 0.7]) line(g, pal.ink, w * 0.22, [x, y], [x + Math.cos(a + d) * 0.05, y + Math.sin(a + d) * 0.05])
    }
    disc(g, -0.3 + sway, 0.1, 0.05)
    paint(g, pal.b, pal.ink, w * 0.7)
    // Others, that nobody is holding on to.
    for (let i = 0; i < n + 1; i++) {
      const f = (l.clock * 0.2 + i * 0.37) % 1
      g.save()
      g.globalAlpha *= Math.min(1, f * 6, (1 - f) * 5)
      seed(g, pal, (i % 2 ? 0.34 : -0.36) + Math.sin(f * 7 + i) * 0.06, -0.1 - f * (n - 0.75), Math.sin(l.clock * 1.4 + i) * 0.3, 0.42, w)
      g.restore()
    }
    l.near(0, 0.42, ([x, y], age) => {
      const k = age - s.on
      if (k < -0.02) return
      const gone = ramp01(age, s.off, s.off + 0.42)
      const f = Math.min(1, k / (s.off - s.on))
      const tilt = Math.cos(f * n * 3.4) * 0.16 * Math.min(1, k * 4)
      const [bx, by] = gone ? [0.02 + drift(1, n) + gone * 0.16, 1.2 - n - gone * 0.1] : [x, y]
      g.save()
      g.globalAlpha *= 1 - gone
      seed(g, pal, bx, by - 0.18, tilt + gone * 0.7, Math.min(1, 0.3 + k * 5), w)
      g.restore()
    })
  },
})
const drift = (f: number, n: number): number => Math.sin(f * n * 3.4) * 0.09
/** A seed and its parasol: held at (x, y), and `s` of its size. */
function seed(g: G, pal: Pal, x: number, y: number, a: number, s: number, w: number): void {
  frame(g, x, y, a, () => {
    line(g, pal.ink, w * 0.6, [0, 0.02], [0, -0.34])
    for (let i = 0; i < 9; i++) {
      const b = -Math.PI / 2 + (i - 4) * 0.33
      const tip: Pt = [Math.cos(b) * 0.27, -0.32 + Math.sin(b) * 0.21]
      line(g, pal.ink, w * 0.26, [0, -0.34], tip)
      for (const d of [-0.5, 0, 0.5]) line(g, pal.ink, w * 0.26, tip, [tip[0] + Math.cos(b + d) * 0.075, tip[1] + Math.sin(b + d) * 0.075])
    }
    oval(g, 0, 0.01, 0.026, 0.05)
    paint(g, pal.b, pal.ink, w * 0.5)
  }, Math.max(0.01, s))
}
/** How far up something has got that goes by inches. */
const creep = (f: number, n: number): number => { const q = f * n * 3; return Math.min(1, (Math.floor(q) + smooth(Math.min(1, (q % 1) * 2))) / (n * 3)) }

/** She lets it down on a thread, and is sorry to see it go. */
export const spider: Contraption = contraption<{ take: number; let: number }>({
  name: 'the spider',
  weight: 1.8,
  on: ['DDD', 'DDDD'],
  make(_rng, on) {
    const n = runOf(on)
    const p = new Path(0, -0.5)
    p.to(0, 0.0, 1.8)
    const take = p.t
    p.along((f) => [Math.sin(f * Math.PI * 2) * 0.03 * f, (n - 0.86) * smooth(f) ** 0.9], 0.42 * n, 26)
    const done = p.t
    p.in(0, n - 0.5, 0.2, 'in')
    return { path: p, s: { take, let: done } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    // A web across the corner, for something to hang from.
    for (let i = 0; i <= 5; i++) { const a = (i / 5) * Math.PI; line(g, pal.ink, w * 0.5, [0, -0.44], [Math.cos(a) * 0.5, -0.44 + Math.sin(a) * 0.36]) }
    for (const r of [0.4, 0.7, 1]) { const pts: Pt[] = []; for (let i = 0; i <= 5; i++) { const a = (i / 5) * Math.PI; const q = r * 0.46; pts.push([Math.cos(a) * q, -0.44 + Math.sin(a) * q * 0.72]) } line(g, pal.ink, w * 0.5, ...pts) }
    const f = spun(l, s)
    const [x, y] = [l.since(s.take) < s.let - s.take ? Math.sin(f * Math.PI * 2) * 0.03 * f : 0, (n - 0.86) * f - 0.26]
    line(g, pal.ink, w * 0.7, [0, -0.44], [x, y])
  },
  over(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    const k = l.since(s.take)
    const d = s.let - s.take
    const f = spun(l, s)
    const held = l.until(s.take) < 0.2 ? smooth(1 - l.until(s.take) / 0.2) : k < d ? 1 : Math.max(0, 1 - (k - d) / 0.14)
    const x = k < d ? Math.sin(f * Math.PI * 2) * 0.03 * f : 0
    const y = (n - 0.86) * f - 0.26
    const wave = Math.sin(l.clock * 6) * 0.04 * (1 - held)
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
      // Round the ball while there is one, and all over the place when there is not.
      const a = 0.35 + i * 0.42
      const foot: Pt = held > 0 ? [side * (0.23 - i * 0.045) * held + side * (0.36 - i * 0.02) * (1 - held), 0.12 + i * 0.1 * held + (i * 0.13 - 0.2 + wave * (i % 2 ? 1 : -1)) * (1 - held)] : [side * (0.36 - i * 0.02), i * 0.13 - 0.08 + wave * (i % 2 ? 1 : -1)]
      line(g, pal.ink, w * 0.9, [x + side * 0.07, y], [x + side * (0.26 + Math.cos(a) * 0.08), y - 0.1 + i * 0.05], [x + foot[0], y + foot[1]])
    }
    oval(g, x, y - 0.1, 0.13, 0.14)
    paint(g, pal.b, pal.ink, w)
    for (const e of [-0.04, 0.05]) { disc(g, x + e, y - 0.13 + Math.abs(e) * 0.6, 0.024); paint(g, pal.c) }
    disc(g, x, y + 0.03, 0.09)
    paint(g, pal.b, pal.ink, w)
    for (const e of [-0.034, 0.034]) { disc(g, x + e, y + 0.04, 0.027); paint(g, pal.e, pal.ink, w * 0.4); disc(g, x + e, y + 0.05, 0.011); paint(g, pal.ink) }
  },
})
function spun(l: { since(t: number): number; T: number }, s: { take: number; let: number }): number {
  const k = l.since(s.take)
  const d = s.let - s.take
  return k < d ? smooth(k / d) ** 0.9 : 1 - smooth(ramp01(k, d + 0.12, l.T - 0.18))
}

/* ------------------------------------------------------------------ the arcade */

/** Three goes. The ball is the puck. */
export const striker: Contraption = contraption<{ hit: number; ding: number }>({
  name: 'the high striker',
  weight: 1.8,
  on: ['UUU', 'UUUU'],
  clear: () => [[-1, 0]],
  leans: (on) => [[0, -runOf(on)]],
  make(_rng, on) {
    const n = runOf(on)
    const p = new Path(0, 0.5)
    p.to(0, 0.16, 1.7, 'out')
    p.wait(0.2)
    const hit = p.t
    p.in(0, 0.78 - n, 0.22 * n + 0.1, 'out')
    const ding = p.t
    p.in(0, 0.5 - n, 0.14)
    return { path: p, s: { hit, ding } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    const k = l.since(s.hit)
    const rise = Math.min(1, k / (s.ding - s.hit))
    round(g, -0.33, 0.56 - n, 0.66, n - 0.14, 0.05)
    paint(g, pal.e, pal.ink, w)
    // Lamps up both sides of it, lit as it goes by.
    const m = n * 4
    for (let i = 0; i < m; i++) {
      const y = 0.2 - (i * (n - 0.6)) / (m - 1)
      const lit = k < 0.9 && 1 - (1 - rise) ** 2 > i / m ? Math.min(1, (0.9 - k) / 0.4) : 0
      const c = [pal.d, pal.b, pal.c, pal.a][Math.min(3, Math.floor((i / m) * 4))]
      for (const x of [-0.25, 0.25]) {
        if (lit) { g.save(); g.globalAlpha *= 0.3 * lit; disc(g, x, y, 0.1); paint(g, c); g.restore() }
        g.save()
        g.globalAlpha *= 0.35 + lit * 0.65
        disc(g, x, y, 0.04)
        paint(g, c)
        g.restore()
      }
    }
    // The bell.
    const ring = l.since(s.ding)
    frame(g, 0.0, 0.56 - n, wobble(ring, 0.8, 5) * 0.2, () => {
      for (const d of [-1, 1]) { g.beginPath(); g.arc(d * 0.38, 0.06, 0.15, Math.PI, TAU); g.lineTo(d * 0.38 + 0.19, 0.12); g.lineTo(d * 0.38 - 0.19, 0.12); g.closePath(); paint(g, pal.c, pal.ink, w) }
    })
    if (ring < 0.34) for (const a of [-2.6, -2.1, -1.0, -0.5]) { const r = 0.62 + ring * 0.4; line(g, pal.c, w * 1.1, [Math.cos(a) * r, 0.6 - n + Math.sin(a) * r * 0.5], [Math.cos(a) * (r + 0.13), 0.6 - n + Math.sin(a) * (r + 0.13) * 0.5]) }
    // The pad, and a mallet nobody is holding.
    const press = k < 0.12 ? 0.07 * (1 - k / 0.12) : 0
    rect(g, -0.64, 0.4, 0.3, 0.09, pal.ink)
    round(g, -0.74, 0.3 + press, 0.96, 0.1, 0.04)
    paint(g, pal.b, pal.ink, w)
    const u = l.until(s.hit)
    const a = u < 0.16 ? -1.25 * (u / 0.16) ** 0.6 : k < 0.14 ? 0 : -1.25 * smooth(ramp01(k, 0.2, 0.75))
    frame(g, -1.32, 0.4, a, () => {
      line(g, pal.ink, 0.085, [0, 0], [0.76, -0.13])
      line(g, pal.c, 0.085 - w * 1.4, [0, 0], [0.76, -0.13])
      frame(g, 0.78, -0.13, -0.08, () => { round(g, -0.12, -0.19, 0.24, 0.37, 0.05); paint(g, pal.a, pal.ink, w); for (const y of [-0.12, 0.11]) line(g, pal.ink, w * 0.8, [-0.12, y], [0.12, y]) })
    })
    if (k < 0.2) for (const q of [-2.5, -0.6]) line(g, pal.ink, w, [-0.5 + Math.cos(q) * (0.3 + k), 0.24 + Math.sin(q) * (0.2 + k)], [-0.5 + Math.cos(q) * (0.4 + k), 0.24 + Math.sin(q) * (0.3 + k)])
  },
})

/** Pins, and each has something to say about being hit. */
export const plinko: Contraption = contraption<{ at: number[]; p: Pt[] }>({
  name: 'penny falls',
  weight: 1.7,
  on: ['DDD', 'DDDD'],
  make(rng, on) {
    const n = runOf(on)
    const m = n * 2
    const p = new Path(0, -0.5)
    const at: number[] = []
    const pts: Pt[] = []
    let side = rng.sign()
    for (let i = 0; i < m; i++) {
      const y = PIN0 + i * pinGap(n)
      // Every other row has a pin in the middle; it goes to one side of that, and off the next one back.
      const x = i % 2 ? side * 0.16 : side * 0.055
      p.hop(x, y - 0.22, i ? 0.25 : 0.2, i ? 0.08 : 0)
      at.push(p.t)
      pts.push(i % 2 ? [side * 0.32, y] : [0, y])
      if (i % 2) side = rng.bool(0.6) ? -side : side
    }
    p.hop(0, n - 0.5, 0.22, 0.02)
    return { path: p, s: { at, p: pts } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    for (const x of [-0.47, 0.47]) line(g, pal.ink, w * 1.3, [x, -0.5], [x, n - 0.5])
    const hue = [pal.a, pal.b, pal.c, pal.d]
    s.p.forEach((_, i) => {
      const y = PIN0 + i * pinGap(n)
      for (const x of i % 2 ? [-0.32, 0.32] : [-0.44, 0, 0.44]) {
        const hit = Math.abs(x - s.p[i][0]) < 0.01 ? Math.max(0, 1 - l.since(s.at[i]) / 0.7) : 0
        if (hit) { g.save(); g.globalAlpha *= hit * 0.45; disc(g, x, y, 0.1 + (1 - hit) * 0.2); paint(g, hue[i % 4]); g.restore(); star(g, x, y, 0.09, 0.09 + hit * 0.09, 8, l.clock); paint(g, hue[i % 4]) }
        disc(g, x, y, 0.048 + hit * 0.02)
        paint(g, hit ? pal.ink : hue[i % 4], pal.ink, w * 0.7)
      }
    })
  },
})
const PIN0 = 0.08
const pinGap = (n: number): number => (n - 0.5) / (n * 2)

/** Symbols on a reel, how far apart they are, and the line they stop on. */
const PITCH = 0.44
const PAYS = 0.9
/** The reels: how many symbols each goes past, and how long it is about it. The ends stop on the same thing. */
const REELS = [{ x: 0.0, n: 6, dur: 0.85 }, { x: 0.45, n: 10, dur: 1.15 }, { x: 0.9, n: 11, dur: 1.42 }]
const past = (i: number, t: number): number => REELS[i].n * (1 - (1 - Math.max(0, Math.min(1, t / REELS[i].dur))) ** 2)
/** When a reel has gone past `n`. */
const whenPast = (i: number, n: number): number => REELS[i].dur * (1 - Math.sqrt(1 - n / REELS[i].n))
function fruit(g: G, pal: Pal, k: number, w: number, flip: 1 | -1): void {
  if (k === 0) {
    curve(g, [[-0.07, 0.04], [-0.02, -0.1], [0.06, -0.15], [0.09, 0.03]])
    paint(g, null, pal.d, w * 1.1)
    for (const [x, y] of [[-0.075, 0.075], [0.085, 0.06]]) { disc(g, x, y, 0.066); paint(g, pal.a, pal.ink, w * 0.7) }
  } else if (k === 1) {
    curve(g, [[-0.14, 0.09], [-0.09, 0.02], [-0.07, -0.09], [0, -0.15], [0.07, -0.09], [0.09, 0.02], [0.14, 0.09]], true)
    paint(g, pal.c, pal.ink, w * 0.7)
    disc(g, 0, 0.12, 0.035)
    paint(g, pal.c, pal.ink, w * 0.6)
  } else if (k === 2) say(g, '7', 0, 0.01, 0.38, '900 italic $ "Trebuchet MS", Inter, sans-serif', pal.a, flip)
  else if (k === 3) { oval(g, 0, 0, 0.15, 0.105, -0.4); paint(g, pal.d, pal.ink, w * 0.7) } else { star(g, 0, 0, 0.07, 0.155, 5, -Math.PI / 2); paint(g, pal.c, pal.ink, w * 0.7) }
}

/** The one-armed bandit. The ball is the money, and then it is the middle reel. */
export const bandit: Contraption = contraption<{ pull: number; pay: number; out: number }>({
  name: 'the one-armed bandit',
  weight: 5,
  on: ['RDDRR'],
  clear: () => [[1, 0], [1, 1]],
  make() {
    const p = new Path()
    const x = REELS[1].x
    const on = (n: number): number => PAYS + (n - 5 * Math.round(n / 5)) * PITCH
    // Along the top of it, and in. The reel comes round for the ball: once by at speed, and then the time that counts.
    p.to(x - 0.08, 0).hop(x, on(3.6), 0.17, 0.02)
    const pull = p.t - whenPast(1, 3.6)
    const ride = (a: number, b: number, k: number) => { for (let i = 1; i <= k; i++) { const [u, v] = [a + ((b - a) * (i - 1)) / k, a + ((b - a) * i) / k]; p.in(x, on(v), whenPast(1, v) - whenPast(1, u)) } }
    ride(3.6, 6.4, 6)
    p.hide(x, on(8.6), whenPast(1, 8.6) - whenPast(1, 6.4))
    ride(8.6, 10, 9)
    const pay = pull + REELS[2].dur + 0.12
    p.wait(pay - p.t).in(x, 2, 0.32, 'in')
    const out = p.t
    p.to(1.5, 2, V * 1.1)
    return { path: p, s: { pull, pay, out } }
  },
  draw(l, s) {
    const { g, pal, flip } = l
    const w = LW(pal)
    const t = l.since(s.pull)
    const c = l.count(s.pull) - 1
    const won = l.since(s.pay)
    line(g, pal.ink, w, [-0.5, BALL], [-0.34, BALL])
    // The board, and its bulbs, which run round, and all come on when it pays.
    curve(g, [[-0.22, 0.24], [-0.2, -0.2], [0.02, -0.42], [0.45, -0.49], [0.88, -0.42], [1.1, -0.2], [1.12, 0.24]])
    paint(g, pal.e, pal.ink, w)
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + ((i + 0.5) / 9) * Math.PI
      const [x, y] = [0.45 + Math.cos(a) * 0.53, 0.06 + Math.sin(a) * 0.42]
      const lit = won < 0.7 ? Math.floor(won * 10) % 2 === 0 : (i + Math.floor(l.clock * 6)) % 3 === 0
      if (lit) { g.save(); g.globalAlpha *= 0.3; disc(g, x, y, 0.1); paint(g, pal.c); g.restore() }
      disc(g, x, y, 0.045)
      paint(g, lit ? pal.c : pal.e, pal.ink, w * 0.6)
    }
    star(g, 0.45, -0.1, 0.075, 0.17, 5, -Math.PI / 2)
    paint(g, pal.c, pal.ink, w * 0.7)
    // The arm.
    const f = l.until(s.pull) < 0.22 ? smooth(1 - l.until(s.pull) / 0.22) : 1 - smooth(Math.min(1, t / 0.45))
    const knob: Pt = [1.37 + Math.sin(f * Math.PI) * 0.03, 0.66 + f * 0.92]
    line(g, pal.ink, 0.1, [1.24, 1.16], [1.36, 1.16], knob)
    line(g, pal.b, 0.1 - w * 1.3, [1.24, 1.16], [1.36, 1.16], knob)
    disc(g, ...knob, 0.1)
    paint(g, pal.c, pal.ink, w * 0.9)
    // What is inside: three reels, and a tray.
    rect(g, -0.3, 0.3, 1.5, 2.06, pal.e)
    g.save()
    rect(g, -0.24, PAYS - 0.42, 1.38, 0.84, pal.e)
    g.clip()
    REELS.forEach(({ x, n, dur }, i) => {
      const o = c * n + past(i, t) + (t > dur ? Math.sin((t - dur) * 34) * Math.exp((dur - t) * 14) * 0.12 : 0) * (i === 1 ? 0 : 1)
      const fast = 1 + Math.max(0, 1 - t / dur) * 0.5
      for (let j = Math.floor(o) - 2; j <= Math.floor(o) + 2; j++) {
        const k = ((j % 5) + 5) % 5
        if (i === 1 && k === 0) continue
        const y = PAYS + (o - j) * PITCH
        if (Math.abs(y - PAYS) < 0.64) frame(g, x, y, 0, () => fruit(g, pal, i === 1 ? k - 1 : k, w, flip), 1, fast)
      }
      if (i) line(g, pal.ink, w * 0.8, [x - 0.225, 0.4], [x - 0.225, 1.4])
    })
    g.restore()
    line(g, pal.ink, w, [0.12, 2 + BALL], [1.5, 2 + BALL])
  },
  over(l, s) {
    const { g, pal } = l
    const w = LW(pal)
    const t = l.since(s.pull)
    // The front of it: a window, and a way out on the right.
    g.beginPath()
    g.moveTo(-0.34, 0.2)
    g.lineTo(1.24, 0.2)
    g.lineTo(1.24, 1.68)
    g.lineTo(0.2, 1.68)
    g.quadraticCurveTo(0.12, 1.68, 0.12, 1.76)
    g.lineTo(0.12, 2 + BALL)
    g.lineTo(1.24, 2 + BALL)
    g.lineTo(1.24, 2.44)
    g.lineTo(-0.34, 2.44)
    g.closePath()
    g.rect(-0.24, PAYS - 0.36, 1.38, 0.72)
    g.lineJoin = 'round'
    g.fillStyle = pal.a
    g.fill('evenodd')
    g.strokeStyle = pal.ink
    g.lineWidth = w
    g.stroke()
    for (const [x, d] of [[-0.29, 1], [1.19, -1]]) { poly(g, [[x, PAYS - 0.06], [x + d * 0.08, PAYS], [x, PAYS + 0.06]]); paint(g, pal.c, pal.ink, w * 0.5) }
    // A light under each reel, for when it has made up its mind.
    REELS.forEach(({ x, dur }) => { disc(g, x, 1.47, 0.075); paint(g, t > dur && t < dur + 1 ? pal.c : pal.e, pal.ink, w * 0.8) })
    for (const y of [1.86, 2.02, 2.18]) line(g, pal.ink, w * 0.7, [-0.22, y], [0.0, y])
  },
})

/* ------------------------------------------------------------------ the harbour */

/** Up in the pot, with somebody who was already in there. */
export const crabPot: Contraption = contraption<{ in: number; top: number }>({
  name: 'the crab pot',
  weight: 1.8,
  on: ['UUU', 'UUUU'],
  make(_rng, on) {
    const n = runOf(on)
    const p = new Path(0, 0.5)
    p.to(0, 0.12, 1.8, 'out')
    const at = p.t
    p.along((f) => [Math.sin(f * Math.PI * 2) * 0.03, 0.12 - (n - 0.66) * smooth(f)], 0.44 * n, 26)
    const top = p.t
    p.to(0, 0.5 - n, 1.9)
    return { path: p, s: { in: at, top } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    const f = smooth(shuttle(l, s.in, s.top))
    const x = l.since(s.in) < s.top - s.in ? Math.sin((l.since(s.in) / (s.top - s.in)) * Math.PI * 2) * 0.03 : 0
    const y = 0.12 - (n - 0.66) * f
    // A davit and a block; the rope comes down the outside to a cleat.
    line(g, pal.ink, 0.1, [0.42, 0.5], [0.42, 0.66 - n], [0.0, 0.56 - n])
    line(g, pal.c, 0.1 - w * 1.4, [0.42, 0.5], [0.42, 0.66 - n], [0.0, 0.56 - n])
    line(g, pal.ink, w * 0.8, [x, y - 0.3], [0, 0.6 - n], [0.34, 0.5])
    for (const d of [-1, 1]) line(g, pal.ink, w * 0.7, [x, y - 0.34], [x + d * 0.25, y - 0.12])
    round(g, x - 0.3, y - 0.14, 0.6, 0.4, 0.09)
    paint(g, pal.e, pal.ink, w)
    disc(g, 0, 0.59 - n, 0.07)
    paint(g, pal.b, pal.ink, w * 0.8)
  },
  over(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    const k = l.since(s.in)
    const f = smooth(shuttle(l, s.in, s.top))
    const x = k < s.top - s.in ? Math.sin((k / (s.top - s.in)) * Math.PI * 2) * 0.03 : 0
    const y = 0.12 - (n - 0.66) * f
    // Netting.
    for (let i = 0; i < 5; i++) { const q = -0.24 + i * 0.12; line(g, pal.c, w * 0.7, [x + q - 0.05, y - 0.08], [x + q + 0.07, y + 0.24]); line(g, pal.c, w * 0.7, [x + q + 0.05, y - 0.08], [x + q - 0.07, y + 0.24]) }
    round(g, x - 0.3, y + 0.16, 0.6, 0.11, 0.05)
    paint(g, pal.c, pal.ink, w)
    // The crab, along for it.
    const snip = Math.abs(Math.sin(l.clock * 5)) * 0.3
    frame(g, x - 0.02, y + 0.31, Math.sin(l.clock * 2.4) * 0.08, () => {
      for (const d of [-1, 1]) {
        for (let i = 0; i < 3; i++) line(g, pal.ink, w * 0.8, [d * 0.1, 0.0], [d * (0.2 + i * 0.03), -0.02 + i * 0.05], [d * (0.22 + i * 0.03), 0.08 + i * 0.03])
        line(g, pal.ink, w * 1.1, [d * 0.12, -0.04], [d * 0.24, -0.12])
        for (const e of [-1, 1]) frame(g, d * 0.25, -0.14, d * 0.3 + e * (0.18 + snip), () => { oval(g, 0, -0.05, 0.032, 0.065); paint(g, pal.b, pal.ink, w * 0.7) })
        line(g, pal.ink, w * 0.6, [d * 0.04, -0.08], [d * 0.05, -0.14])
        disc(g, d * 0.05, -0.15, 0.026)
        paint(g, pal.e, pal.ink, w * 0.6)
      }
      oval(g, 0, 0, 0.16, 0.095)
      paint(g, pal.b, pal.ink, w)
    })
  },
})
/** Up it comes, with whatever was on it. */
export const anchor: Contraption = contraption<{ on: number; top: number }>({
  name: 'the anchor',
  weight: 1.7,
  on: ['UUU', 'UUUU'],
  make(_rng, on) {
    const n = runOf(on)
    const p = new Path(0, 0.5)
    p.to(0, 0.18)
    const at = p.t
    p.in(0, 1.3 - n, 0.44 * n + 0.1, 'inout')
    const top = p.t
    p.to(0, 0.5 - n, 1.9)
    return { path: p, s: { on: at, top } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    const k = l.since(s.on)
    const up = k < s.top - s.on
    const f = up ? smooth(shuttle(l, s.on, s.top)) : shuttle(l, s.on, s.top)
    const y = 0.18 + (1.12 - n) * f
    const head = 0.56 - n
    // The chain goes over a wheel with a dip in it for every link.
    const link = 0.13
    for (let i = 0, q = y - 0.68; q > head - 0.02; i++, q -= link) {
      if (i % 2) { round(g, -0.022, q - 0.09, 0.044, 0.15, 0.02); paint(g, pal.ink) } else { oval(g, 0, q - 0.02, 0.05, 0.085); paint(g, null, pal.ink, 0.036) }
    }
    line(g, pal.ink, 0.09, [-0.44, 0.5], [-0.44, head])
    line(g, pal.c, 0.09 - w * 1.4, [-0.44, 0.5], [-0.44, head])
    line(g, pal.ink, 0.09, [-0.48, head], [0.2, head])
    line(g, pal.c, 0.09 - w * 1.4, [-0.48, head], [0.2, head])
    frame(g, 0, head, -y * 7, () => { star(g, 0, 0, 0.095, 0.13, 7); paint(g, pal.b, pal.ink, w); disc(g, 0, 0, 0.035); paint(g, pal.e, pal.ink, w * 0.7) })
    // Ring, stock, shank, and the arms with a fluke to each.
    disc(g, 0, y - 0.6, 0.075)
    paint(g, null, pal.ink, 0.05)
    line(g, pal.ink, 0.11, [0, y - 0.52], [0, y + 0.26])
    line(g, pal.a, 0.11 - w * 1.8, [0, y - 0.52], [0, y + 0.26])
    line(g, pal.ink, 0.085, [-0.2, y - 0.42], [0.2, y - 0.42])
    for (const e of [-1, 1]) { disc(g, e * 0.21, y - 0.42, 0.045); paint(g, pal.a, pal.ink, w) }
    const arms: Pt[] = [[-0.36, y - 0.04], [-0.27, y + 0.16], [0, y + 0.28], [0.27, y + 0.16], [0.36, y - 0.04]]
    curve(g, arms)
    paint(g, null, pal.ink, 0.12)
    paint(g, null, pal.a, 0.12 - w * 1.8)
    for (const e of [-1, 1]) { poly(g, [[e * 0.42, y - 0.17], [e * 0.24, y - 0.01], [e * 0.45, y + 0.04]]); paint(g, pal.a, pal.ink, w) }
    // Weed, and what runs off it.
    const swing = Math.sin(l.clock * 4) * 0.03 + (up ? 0.03 : -0.05)
    for (const [x, long] of [[0.32, 0.26], [0.26, 0.18], [-0.3, 0.2]] as const) { curve(g, [[x, y + 0.1], [x + 0.03 + swing * 0.5, y + 0.1 + long * 0.5], [x + swing, y + 0.1 + long]]); paint(g, null, pal.ink, 0.055); paint(g, null, pal.d, 0.055 - w) }
    if (up) for (let i = 0; i < 4; i++) { const q = (k * 2.1 + i * 0.27) % 1; g.save(); g.globalAlpha *= 1 - q; oval(g, -0.24 + i * 0.16, y + 0.34 + q * q * 0.5, 0.016, 0.034); paint(g, pal.d); g.restore() }
  },
})

/** One goes down as the other goes up. It weighs more than the barrel until it gets off. */
export const barrel: Contraption = contraption<{ on: number; off: number }>({
  name: 'the ball and the barrel',
  weight: 1.8,
  on: ['DDD', 'DDDD'],
  make(_rng, on) {
    const n = runOf(on)
    const p = new Path(0, -0.5)
    p.to(-0.1, 0.02, 1.8, 'out')
    const at = p.t
    p.along((f) => [-0.1, 0.02 + (n - 0.78) * f * f * (1.9 - 0.9 * f)], 0.4 * n, 24)
    const off = p.t
    p.wait(0.05)
    p.in(0, n - 0.5, 0.18, 'in')
    return { path: p, s: { on: at, off } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    const k = l.since(s.on)
    const d = s.off - s.on
    const far = n - 0.78
    const f = k < d ? (() => { const q = k / d; return q * q * (1.9 - 0.9 * q) })() : 1 - smooth(ramp01(k, d + 0.12, l.T - 0.14))
    const jolt = k > d && k < d + 0.3 ? Math.sin(((k - d) / 0.3) * Math.PI) * 0.03 : 0
    const [ax, ay] = [-0.1, 0.02 + far * f + jolt]
    const [bx, by] = [0.33, 0.12 + far * (1 - f)]
    // A beam, a wheel, one rope.
    rect(g, -0.5, -0.5, 1, 0.07, pal.c, pal.ink, w)
    disc(g, 0.115, -0.31, 0.215)
    paint(g, pal.e, pal.ink, w)
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU - (f * far) / 0.215; line(g, pal.ink, w * 0.8, [0.115, -0.31], [0.115 + Math.cos(a) * 0.17, -0.31 + Math.sin(a) * 0.17]) }
    line(g, pal.ink, w * 0.9, [ax, ay - 0.24], [ax, -0.31])
    line(g, pal.ink, w * 0.9, [bx, by - 0.2], [bx, -0.31])
    disc(g, 0.115, -0.31, 0.05)
    paint(g, pal.b, pal.ink, w * 0.8)
    // The barrel it is up against.
    for (const e of [-1, 1]) line(g, pal.ink, w * 0.7, [bx, by - 0.22], [bx + e * 0.1, by - 0.1])
    curve(g, [[bx - 0.11, by - 0.12], [bx - 0.155, by + 0.04], [bx - 0.11, by + 0.2], [bx + 0.11, by + 0.2], [bx + 0.155, by + 0.04], [bx + 0.11, by - 0.12]], true)
    paint(g, pal.c, pal.ink, w)
    for (const e of [-0.05, 0.11]) line(g, pal.a, w * 1.3, [bx - 0.13, by + e], [bx + 0.13, by + e])
    for (const e of [-1, 1]) line(g, pal.ink, w * 0.7, [ax, ay - 0.26], [ax + e * 0.23, ay + 0.1])
  },
  over(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    const k = l.since(s.on)
    const d = s.off - s.on
    const far = n - 0.78
    const f = k < d ? (() => { const q = k / d; return q * q * (1.9 - 0.9 * q) })() : 1 - smooth(ramp01(k, d + 0.12, l.T - 0.14))
    const y = 0.02 + far * f
    const open = kick(k - d, 0.08, 0.4) * 1.1
    // A canvas sling that lets go at the bottom.
    for (const e of [-1, 1]) frame(g, -0.1 + e * 0.235, y + 0.03, e * open, () => {
      curve(g, [[e * 0.03, -0.03], [-e * 0.0, 0.13], [-e * 0.1, 0.225], [-e * 0.235, 0.255], [-e * 0.235, 0.17], [-e * 0.13, 0.14], [-e * 0.045, 0.04]], true)
      paint(g, pal.c, pal.ink, w)
      disc(g, e * 0.005, 0.0, 0.03)
      paint(g, pal.b, pal.ink, w * 0.6)
    })
  },
})

/** Where its neck is, how far along the bill a ball lies and how deep in it, and the two ways it points. */
const NECK: Pt = [-0.04, 0.6]
const PINCH: Pt = [0.4, 0.15]
const [UPWARD, DOWNWARD] = [-0.9, 0.62]
const inBill = (a: number): Pt => [NECK[0] + Math.cos(a) * PINCH[0] - Math.sin(a) * PINCH[1], NECK[1] + Math.sin(a) * PINCH[0] + Math.cos(a) * PINCH[1]]

/** It holds more than its belly can, and has been told so. */
export const pelican: Contraption = contraption<{ at: number; tip: number; out: number; cx: number }>({
  name: 'the pelican',
  weight: 2.4,
  on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
  clear: (on) => (on.startsWith('RR') ? [[0, 1]] : []),
  leans: (on) => (on.startsWith('RR') ? [] : [[-1, 0]]),
  make(_rng, on) {
    const cx = on.startsWith('RR') ? 1 : 0
    const p = new Path()
    p.to(cx - 0.14, 0)
    const [x, y] = inBill(UPWARD)
    p.along((f) => [cx - 0.14 + (x + 0.14) * f, y * f * f], 0.24, 12)
    const at = p.t
    p.wait(0.12)
    const tip = p.t
    p.along((f) => { const [u, v] = inBill(UPWARD + (DOWNWARD - UPWARD) * smooth(f)); return [cx + u, v] }, 0.42, 20)
    const out = p.t
    p.in(cx + 0.5, 1, 0.16, 'in')
    p.to(...exitOf(on))
    return { path: p, s: { at, tip, out, cx } }
  },
  draw(l, s) {
    const { g, pal } = l
    const w = LW(pal)
    const ex = l.at(1e9).x
    line(g, pal.ink, w, [-0.5, 0.2], [s.cx - 0.26, 0.2])
    if (ex > s.cx + 0.6) line(g, pal.ink, w, [s.cx + 0.42, 1.2], [ex, 1.2])
    const b = bill(l, s)
    frame(g, s.cx, 0, 0, () => {
      // What it stands on.
      rect(g, -0.36, 1.3, 0.3, 0.22, pal.a, pal.ink, w)
      rect(g, -0.4, 1.25, 0.38, 0.08, pal.d, pal.ink, w)
      for (const x of [-0.27, -0.15]) line(g, pal.c, w * 1.6, [x, 1.1], [x, 1.23])
      const squash = b.load * 0.02
      // Tail, body, folded wing.
      curve(g, [[-0.4, 0.94], [-0.56, 1.02], [-0.5, 1.1], [-0.36, 1.1]], true)
      paint(g, pal.ink)
      curve(g, [[-0.42, 0.9 + squash], [-0.36, 0.7 + squash], [-0.2, 0.62 + squash], [-0.03, 0.7 + squash], [0.05, 0.88 + squash], [-0.02, 1.08], [-0.2, 1.17], [-0.37, 1.1]], true)
      paint(g, pal.e, pal.ink, w)
      const lift = b.flap * 0.5
      frame(g, -0.12, 0.8 + squash, lift, () => {
        curve(g, [[0.03, -0.03], [-0.13, -0.08], [-0.31, 0.05], [-0.36, 0.23], [-0.2, 0.22], [-0.04, 0.15]], true)
        paint(g, pal.d, pal.ink, w)
        for (const e of [0, 1]) line(g, pal.ink, w * 0.7, [-0.28 + e * 0.1, 0.19 - e * 0.02], [-0.18 + e * 0.1, 0.08 - e * 0.02])
      })
      // Neck, in an S.
      const hook = b.a * 0.05
      for (const [ink, wide] of [[pal.ink, 0.13 + w * 2], [pal.e, 0.13]] as const) { curve(g, [[-0.06, 0.86], [0.0, 0.76], [-0.09 - hook, 0.68], [NECK[0] - 0.05, NECK[1] - 0.02]]); paint(g, null, ink, wide) }
      // The upper half of the bill goes behind whatever is in it.
      frame(g, NECK[0], NECK[1], b.a - b.open, () => {
        curve(g, [[-0.02, -0.1], [0.3, -0.085], [0.66, -0.07], [0.74, -0.01], [0.72, 0.07], [0.62, 0.025], [0.3, 0.03], [-0.02, 0.05]], true)
        paint(g, pal.c, pal.ink, w)
      })
    })
  },
  over(l, s) {
    const { g, pal } = l
    const w = LW(pal)
    const b = bill(l, s)
    frame(g, s.cx + NECK[0], NECK[1], b.a, () => {
      // The lower half, and what hangs off it.
      const deep = 0.13 + b.load * 0.27
      curve(g, [[-0.02, 0.03], [0.32, 0.06], [0.68, 0.03], [0.62, 0.03 + deep * 0.62], [0.42, 0.04 + deep], [0.18, 0.02 + deep * 0.72], [0.0, 0.1]], true)
      g.save()
      g.globalAlpha *= 0.8
      paint(g, pal.b)
      g.restore()
      paint(g, null, pal.ink, w)
      // And a head, to be going on with.
      for (const a of [2.5, 2.8, 3.1]) line(g, pal.ink, w * 0.9, [Math.cos(a) * 0.09, -0.02 - Math.sin(a) * 0.06], [Math.cos(a) * 0.2, -0.03 - Math.sin(a) * 0.17])
      disc(g, 0, 0, 0.115)
      paint(g, pal.e, pal.ink, w)
      disc(g, 0.02, -0.025, 0.034)
      paint(g, pal.ink)
    })
  },
})
/** Which way its bill points, how far open that is, and how much there is in it. */
function bill(l: Live, s: { at: number; tip: number; out: number }): { a: number; open: number; load: number; flap: number } {
  const k = l.since(s.at)
  const [d, e] = [s.tip - s.at, s.out - s.at]
  const down = k < d ? 0 : k < e ? smooth((k - d) / (e - d)) : 1 - smooth(ramp01(k, e + 0.16, e + 0.62))
  const load = k < e ? Math.min(1, 0.75 + 0.25 * kick(k, 0.05, 0.4) + 0.2) * Math.min(1, k / 0.05) : Math.max(0, 1 - (k - e) / 0.14)
  const wait = smooth(ramp01(k, e + 0.34, e + 0.68))
  const open = k < 0.14 ? 1.85 - 1.5 * smooth(k / 0.14) : k < e ? 0.35 : k < e + 0.16 ? 0.35 + 0.1 * smooth((k - e) / 0.1) : 0.45 - 0.45 * smooth(ramp01(k, e + 0.16, e + 0.3)) + 1.85 * wait
  return { a: UPWARD + (DOWNWARD - UPWARD) * down, open, load, flap: kick(k, 0.06, 0.4) }
}

export type { G, Pal }
