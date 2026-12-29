import { BALL, TAU, V, contraption, curve, disc, frame, kick, line, oval, paint, Path, poly, ramp01, rect, round, runOf, exitOf, say, smooth, wobble, type Contraption, type G, type Live, type Pal, type Pt } from '../kit'
import { shuttle, star } from '../figures'
import { LW, night } from './great'

const lerp = (a: number, b: number, f: number): number => a + (b - a) * f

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
    p.stop(0, 0.02)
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
    // The glass, from collar to collar.
    rect(g, -0.27, 0.5 - n, 0.54, n, pal.e)
    for (const x of [-0.27, 0.27]) line(g, pal.ink, w, [x, 0.5 - n], [x, 0.5])
    // The nozzle, and a gauge that believes in itself.
    poly(g, [[0.26, 0.12], [0.62, 0.04], [0.62, 0.24], [0.26, 0.18]])
    paint(g, pal.a, pal.ink, w)
    disc(g, 0.52, -0.24, 0.15)
    paint(g, pal.e, pal.ink, w)
    line(g, pal.ink, w * 0.8, [0.52, -0.09], [0.52, 0.06])
    const a = -Math.PI * 0.85 + (k < 0.16 ? k / 0.16 : Math.max(0, 1 - (k - 0.16) / 0.7)) * Math.PI * 0.7
    line(g, night(pal) ? pal.c : pal.b, w * 0.9, [0.52, -0.24], [0.52 + Math.cos(a) * 0.11, -0.24 + Math.sin(a) * 0.11])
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
    p.fall(0, TOOTH0)
    const at = p.t
    for (let i = 1; i < m; i++) {
      p.wait(0.1)
      p.in(i % 2 ? 0.05 : -0.05, TOOTH0 + i * toothGap(n), 0.13, 'in')
    }
    p.wait(0.08)
    p.ramp(0, n - 0.5, 0.6, 2.4)
    return { path: p, s: { on: at, m } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    const k = l.since(s.on)
    // One tick per tooth brings the rocker back to the first side. Only add whole pairs in the time left.
    const teeth = s.m - 1
    const d = teeth * 0.23
    const pairs = Math.floor((l.T - d + 0.1) / 0.46)
    const beat = k < d ? k / 0.23 : teeth + (pairs > 0 ? ((k - d) / (l.T - d)) * pairs * 2 : 0)
    const i = Math.floor(beat)
    const f = beat - i
    const go = smooth(ramp01(f, 0.36, 0.72))
    // The first catch is on the left. Pull that tooth out of the way as the ball drops to the right.
    const lean = i % 2 ? 1 - go * 2 : -1 + go * 2
    const gap = toothGap(n)
    for (const side of [-1, 1] as const) {
      const x = side * 0.38 - lean * 0.075
      const dy = (side * lean - 1) * 0.032
      rect(g, x - 0.045, -0.36 + dy, 0.09, n - 0.24, pal.c, pal.ink, w)
      for (let q = side < 0 ? 0 : 1; q < teeth; q += 2) {
        const y = TOOTH0 + 0.2 + q * gap + dy
        poly(g, [[x - side * 0.04, y - 0.01], [x - side * 0.27, y + 0.03], [x - side * 0.27, y + 0.07], [x - side * 0.04, y + 0.13]])
        paint(g, pal.a, pal.ink, w * 0.9)
      }
    }
    // A rocker at the head of them, and another at the foot.
    for (const y of [-0.39, n - 0.61]) {
      frame(g, 0, y, lean * 0.09, () => {
        round(g, -0.51, -0.045, 1.02, 0.1, 0.04)
        paint(g, pal.b, pal.ink, w)
      })
      disc(g, 0, y, 0.055)
      paint(g, pal.a, pal.ink, w * 0.8)
    }
  },
})
const TOOTH0 = -0.12
const toothGap = (n: number): number => (n - 0.62) / (n * 2)

/* ------------------------------------------------------------------ the garden */

/** What a climber stands on. As a rule it is the ring at the end of a tube; where it comes straight after another machine there is none, and it has its own. */
function ring({ g, pal, first }: Live, w: number): void {
  if (!first) return
  const y = 0.5 + w * 0.7
  line(g, pal.ink, w * 3.2, [-0.33, y], [0.33, y])
  line(g, pal.a, w * 1.4, [-0.32, y], [0.32, y])
}
/** Two of them, on a cane. One goes up with it while the other lets itself down on a thread for the next. */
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
  draw(l) {
    const { g, pal, n } = l
    const w = LW(pal)
    ring(l, w)
    line(g, pal.ink, 0.1, [0.16, 0.5], [0.16, 0.5 - n])
    line(g, pal.c, 0.1 - w * 1.3, [0.16, 0.5], [0.16, 0.5 - n])
    for (let i = 0; i < n * 2; i++) line(g, pal.ink, w * 0.7, [0.12, 0.26 - i * 0.5], [0.2, 0.26 - i * 0.5])
    for (let i = 0; i < n; i++) {
      const y = 0.0 - i
      g.beginPath()
      g.moveTo(0.18, y + 0.18)
      g.quadraticCurveTo(0.4, y + 0.1, 0.5, y - 0.12)
      g.quadraticCurveTo(0.26, y - 0.12, 0.18, y + 0.18)
      paint(g, pal.a, pal.ink, w * 0.8)
    }
  },
  // They have the ball between them and the cane.
  over(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    const d = s.off - s.on
    /** From its tail to its head, which points `turn` of the way over from up to down. */
    const crawl = (tail: Pt, head: Pt, gather: number, turn: number, ink: string) => {
      // Its tail holds, its middle goes up in the air, and its head goes on ahead: then the other way about.
      const [dx, dy] = [head[0] - tail[0], head[1] - tail[1]]
      const hump = (0.05 + gather * 0.17) / Math.hypot(dx, dy)
      const pts = [[0, 0], [0.22, 0.75], [0.5, 1], [0.78, 0.75], [1, 0]].map(([q, h]): Pt => [tail[0] + dx * q + dy * h * hump, tail[1] + dy * q - dx * h * hump])
      curve(g, pts)
      paint(g, null, pal.ink, 0.15 + w)
      paint(g, null, ink, 0.15 - w * 0.6)
      for (let q = 1; q < 4; q++) { disc(g, ...pts[q], 0.02); paint(g, pal.ink) }
      frame(g, head[0], head[1], turn * Math.PI, () => {
        for (const e of [-0.05, 0.01]) line(g, pal.ink, w * 0.59, [e, -0.065], [e * 1.8 + 0.022, -0.154])
        disc(g, -0.02, 0, 0.095)
        paint(g, ink, pal.ink, w * 0.9)
        disc(g, -0.045, -0.017, 0.019)
        paint(g, pal.ink)
      })
    }
    const pace = (f: number) => { const q = f * n * 3; const h = q % 1; return { head: (Math.floor(q) + smooth(Math.min(1, h * 2))) / (n * 3), tail: (Math.floor(q) + smooth(Math.max(0, h * 2 - 1))) / (n * 3) } }
    const far = n - 0.42
    // They change places every time, and keep their own colours while they do it.
    const own = (i: number) => (((l.count(s.on) + i) % 2) + 2) % 2 ? pal.d : pal.b
    const climb = (f: number, ink: string) => { const at = pace(f); crawl([0.02, 0.52 - far * at.tail], [0.02, 0.36 - far * at.head], Math.abs(1 - (at.head - at.tail) * n * 3), 0, ink) }
    // Over to the other side of the cane, and the other way up: `q` of the way, at the top or at the foot. Its head goes over first, and its tail after it.
    const over = (q: number, y0: number, y1: number): Pt => { const e = smooth(q); return [lerp(0.02, 0.27, e), lerp(y0, y1, e) - Math.sin(e * Math.PI) * 0.06] }
    const round = (q: number, rise: number, ink: string) => { const [h, t] = [ramp01(q, 0, 0.55), ramp01(q, 0.45, 1)]; crawl(over(t, 0.52 - rise, 0.34 - rise), over(h, 0.36 - rise, 0.5 - rise), 1, smooth(h), ink) }
    // Down on a thread, with its tail to it: it stretches out as it lets go, and draws itself in again to land.
    const silk = (y: number, x = 0.2 + 0.07 * Math.min(1, (y - 0.2 + far) / 0.14)) => { for (const [ink, lw] of [[pal.ink, 0.03], [pal.foam ?? '#ffffff', 0.012]] as const) line(g, ink, lw, [0.2, 0.2 - far], [x, y]) }
    const drop = (f: number, ink: string) => {
      const y = 0.34 - far + far * smooth(f)
      const out = Math.min(smooth(ramp01(f, 0, 0.25)), 1 - smooth(ramp01(f, 0.75, 1)))
      silk(y)
      crawl([0.27, y], [0.27 + 0.05 * out * Math.sin(f * 11), y + 0.16 + 0.17 * out], 1 - 0.8 * out, 1, ink)
    }
    const free = 2 * l.T - d
    const TURN = Math.max(0.24, Math.min(0.42, free * 0.18))
    const down = Math.min(free - 2 * TURN, far / 1.3)
    for (const i of [1, 0]) {
      const k = l.since(s.on) + i * l.T
      const foot = (k - d - TURN - down) / TURN
      if (k < d) climb(k / d, own(i))
      else if (k < d + TURN) round((k - d) / TURN, far, own(i))
      else if (foot < 0) drop((k - d - TURN) / down, own(i))
      else {
        // It is let go of, hangs straight, and is drawn up out of the way.
        if (foot < 0.8) silk(0.34 - (far + 0.14) * smooth(foot / 0.8), lerp(0.27, 0.2, smooth(Math.min(1, foot * 4))))
        round(1 - Math.min(1, foot), 0, own(i))
      }
    }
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
    const rise = 0.5 * n + 0.14
    p.along((f) => [0.02 + drift(f, n), 0.24 - (n - 0.96) * (f * f * 0.3 + f * 0.7)], rise, 30)
    // It is let go of while there is still room for the parasol, and goes the rest of the way by itself.
    const off = at + rise * (n > 3 ? 0.92 : 0.88)
    p.to(0, 0.5 - n, 1.9)
    return { path: p, s: { on: at, off } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    ring(l, w)
    // The head of it, which has one fewer every beat and never runs out.
    const puff = kick(l.since(s.on - 0.1), 0.1, 0.7)
    const sway = Math.sin(l.clock * 1.3) * 0.02 - puff * 0.05
    const x0 = -0.24
    curve(g, [[x0, 0.5], [x0 - 0.03, 0.34], [x0 + sway, 0.14]])
    paint(g, null, pal.ink, 0.075)
    paint(g, null, pal.a, 0.075 - w * 1.2)
    for (const [x, d] of [[x0, -1], [x0 + 0.04, 1]] as const) { curve(g, [[x, 0.5], [x + d * 0.12, 0.38], [x + d * 0.22, 0.42], [x + d * 0.14, 0.46], [x + d * 0.18, 0.5]], true); paint(g, pal.a, pal.ink, w * 0.8) }
    disc(g, x0 + sway, 0.1, 0.2)
    paint(g, pal.e, pal.ink, w * 0.3)
    for (let i = 0; i < 19; i++) {
      const a = (i / 19) * TAU + 0.1
      const r = i === 3 ? 0.18 * (1 - puff) : 0.18
      const [x, y] = [x0 + sway + Math.cos(a) * r, 0.1 + Math.sin(a) * r]
      line(g, pal.ink, w * 0.22, [x0 + sway, 0.1], [x, y])
      for (const d of [-0.7, 0, 0.7]) line(g, pal.ink, w * 0.22, [x, y], [x + Math.cos(a + d) * 0.05, y + Math.sin(a + d) * 0.05])
    }
    disc(g, x0 + sway, 0.1, 0.05)
    paint(g, pal.b, pal.ink, w * 0.7)
    l.near(0, 0.42, ([x, y], age) => {
      const k = age - s.on
      if (k < -0.02) return
      const gone = ramp01(age, s.off, s.off + 0.42)
      const f = Math.min(k, s.off - s.on) / (0.5 * n + 0.14)
      const tilt = Math.cos(f * n * 3.4) * 0.16 * Math.min(1, k * 4)
      const free = l.at(s.off)
      const [bx, by] = gone ? [free.x + gone * 0.36, free.y + gone * 0.06] : [x, y]
      // Let go of, it drifts off, shuts, and is gone.
      if (gone < 1) seed(g, pal, bx, by - 0.18, tilt + gone * 0.7, Math.min(1, 0.3 + k * 5) * (1 - gone * gone), w)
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
    p.ramp(0, n - 0.5, 0, 2.4)
    return { path: p, s: { take, let: done } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    // A web across the corner, for something to hang from.
    const hub: Pt = [0, -0.48]
    const rim = Array.from({ length: 6 }, (_, i): Pt => {
      const a = (i / 5) * Math.PI
      return [Math.cos(a) * 0.33, Math.sin(a) * 0.33]
    })
    for (const [x, y] of rim) line(g, pal.ink, w * 0.5, hub, [x, hub[1] + y])
    for (const r of [0.48, 0.74, 1]) line(g, pal.ink, w * 0.5, ...rim.map(([x, y]): Pt => [r * x, hub[1] + r * y]))
    const f = spun(l, s)
    const [x, y] = [l.since(s.take) < s.let - s.take ? Math.sin(f * Math.PI * 2) * 0.03 * f : 0, (n - 0.86) * f - 0.26]
    line(g, pal.ink, w * 0.7, [0, -0.48], [x, y])
  },
  over(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    const k = l.since(s.take)
    const d = s.let - s.take
    const f = spun(l, s)
    const held = k < d ? 1 : Math.max(smooth(ramp01(l.until(s.take), 0.2, 0)), 1 - ramp01(k, d, d + 0.14))
    const x = k < d ? Math.sin(f * Math.PI * 2) * 0.03 * f : 0
    const y = (n - 0.86) * f - 0.26
    const wave = Math.sin(l.clock * 6) * 0.04 * (1 - held)
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
      // Round the ball while there is one, and all over the place when there is not.
      const [knee, shin, foot, loose, toe] = LEGS[i]
      const at = (a: Pt, b: Pt, u = 0): Pt => [x + side * lerp(b[0], a[0], held), y + lerp(b[1] + u, a[1], held)]
      const u = wave * (i % 2 ? 1 : -1)
      line(g, pal.ink, w * 0.7, [x + side * 0.05, y - i * 0.02], at(knee, knee), at(shin, loose, u * 0.5), at(foot, toe, u))
    }
    oval(g, x, y - 0.1, 0.13, 0.14)
    paint(g, pal.b, pal.ink, w)
    disc(g, x, y + 0.015, 0.105)
    paint(g, pal.b, pal.ink, w * 0.82)
    for (const e of [-0.039, 0.039]) {
      disc(g, x + e, y + 0.016, 0.029)
      paint(g, pal.e, pal.ink, w * 0.3)
      disc(g, x + e, y + 0.024, 0.013)
      paint(g, pal.ink)
    }
  },
})
/** Her legs on one side, from the front one back: the knee; then the next joint and the foot, round a ball; and the same two with nothing to hold. */
const LEGS: Pt[][] = [
  [[0.18, 0.02], [0.18, 0.06], [0.15, 0.11], [0.2, 0.12], [0.15, 0.22]],
  [[0.27, -0.07], [0.27, 0.11], [0.2, 0.21], [0.32, 0.08], [0.32, 0.2]],
  [[0.35, -0.18], [0.35, 0.18], [0.2, 0.33], [0.41, -0.02], [0.44, 0.1]],
  [[0.41, -0.31], [0.43, 0.25], [0.13, 0.43], [0.46, -0.16], [0.49, -0.04]],
]
function spun(l: { since(t: number): number; T: number }, s: { take: number; let: number }): number {
  const k = l.since(s.take)
  const d = s.let - s.take
  // However little time there is before the next.
  const q = Math.min(1, (l.T - d) / 0.6)
  return k < d ? smooth(k / d) ** 0.9 : 1 - smooth(ramp01(k, d + 0.12 * q, l.T - 0.18 * q))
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
    p.stop(0, 0.16)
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
    rect(g, -0.33, 0.5 - n, 0.66, n - 0.02, null)
    paint(g, pal.e, pal.ink, w)
    // Lamps up both sides of it, lit as it goes by.
    const m = n * 4
    for (let i = 0; i < m; i++) {
      const y = 0.2 - (i * (n - 0.6)) / (m - 1)
      const lit = k < 0.9 && 1 - (1 - rise) ** 2 > i / m ? Math.min(1, (0.9 - k) / 0.4) : 0
      const c = [pal.d, pal.b, pal.c, pal.a][Math.min(3, Math.floor((i / m) * 4))]
      for (const x of [-0.25, 0.25]) {
        g.save()
        g.globalAlpha *= 0.35 + lit * 0.65
        disc(g, x, y, 0.04)
        paint(g, c)
        g.restore()
      }
    }
    // The bell, on a corner of it, at the top.
    frame(g, -0.345, 0.54 - n, wobble(l.since(s.ding), 0.8, 5) * 0.2, () => { g.beginPath(); g.arc(0, 0.12, 0.08, Math.PI, TAU); g.lineTo(0.1, 0.19); g.lineTo(-0.1, 0.19); g.closePath(); paint(g, pal.c, pal.ink, w) })
    // The pad, and a mallet nobody is holding.
    const press = kick(k, 0.045, 0.17)
    line(g, pal.ink, w * 1.4, [-1.29, 0.55], [-0.4, 0.55])
    rect(g, -0.44, 0.45, 0.18, 0.1, pal.ink)
    poly(g, [[-1.26, 0.54], [-1.15, 0.3], [-1.04, 0.54]])
    g.lineJoin = 'round'
    paint(g, pal.b, pal.ink, w)
    // The struck end dips with the mallet while the other kicks up under the ball.
    frame(g, -0.35, 0.45, -0.18 * press, () => {
      round(g, -0.39, -0.09, 0.96, 0.09, 0.04)
      paint(g, pal.b, pal.ink, w)
    })
    const u = l.until(s.hit)
    const a = u < 0.2 ? -1.25 * (1 - (1 - u / 0.2) ** 2) : 0.06 * press - 1.25 * smooth(ramp01(k, 0.15, 0.75))
    frame(g, -1.15, 0.31, a, () => {
      line(g, pal.ink, 0.085, [0, 0], [0.59, -0.13])
      line(g, pal.c, 0.085 - w * 1.4, [0, 0], [0.59, -0.13])
      frame(g, 0.61, -0.13, -0.08, () => { round(g, -0.12, -0.19, 0.24, 0.37, 0.05); paint(g, pal.a, pal.ink, w); for (const y of [-0.12, 0.11]) line(g, pal.ink, w * 0.8, [-0.12, y], [0.12, y]) })
    })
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
    rect(g, -0.47, -0.49, 0.94, n - 0.02, pal.e, pal.ink, w)
    const hue = [pal.a, pal.b, pal.c, pal.d]
    s.p.forEach((_, i) => {
      const y = PIN0 + i * pinGap(n)
      for (const x of i % 2 ? [-0.32, 0.32] : [-0.44, 0, 0.44]) {
        const hit = Math.abs(x - s.p[i][0]) < 0.01 ? Math.max(0, 1 - l.since(s.at[i]) / 0.7) : 0
        disc(g, x, y, 0.048 + hit * 0.026)
        paint(g, hue[i % 4], pal.ink, w * 0.7)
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
    p.hide(x, on(8.87), whenPast(1, 8.87) - whenPast(1, 6.4))
    ride(8.87, 10, 8)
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
      const lit = won < 0.7 || (i + Math.floor(l.clock * 3)) % 3 === 0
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
    rect(g, -0.3, 0.3, 1.54, 2.06, pal.e)
    g.save()
    rect(g, -0.24, PAYS - 0.42, 1.38, 0.84, pal.e)
    g.clip()
    REELS.forEach(({ x, n, dur }, i) => {
      const o = c * n + past(i, t) + (t > dur ? Math.sin((t - dur) * 34) * Math.exp((dur - t) * 14) * 0.12 : 0) * (i === 1 ? 0 : 1)
      const fast = 1 + smooth(ramp01(t, 0, 0.09)) * Math.max(0, 1 - t / dur) * 0.5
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
    p.stop(0, 0.12)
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
    // A davit on a plate, and a block; the rope comes down to a cleat on the davit.
    line(g, pal.ink, w * 1.5, [0.26, 0.462], [0.46, 0.462])
    line(g, pal.ink, 0.1, [0.42, 0.42], [0.42, 0.66 - n], [0.0, 0.56 - n])
    line(g, pal.c, 0.1 - w * 1.4, [0.42, 0.42], [0.42, 0.66 - n], [0.0, 0.56 - n])
    // Its bridle is pulled out flat as it comes up under the block.
    const eye = Math.max(y - 0.34, 0.67 - n)
    line(g, pal.ink, w * 0.8, [x, eye], [0, 0.6 - n], [0.42, 0.2])
    line(g, pal.ink, w * 1.6, [0.42, 0.1], [0.42, 0.28])
    for (const d of [-1, 1]) line(g, pal.ink, w * 0.7, [x, eye], [x + d * 0.25, y - 0.12])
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
    // Stretch the mesh between the two rims of the pot.
    for (let i = 0; i < 4; i++) {
      const a = x - 0.26 + i * 0.13
      line(g, pal.c, w * 0.46, [a, y - 0.1], [a + 0.13, y + 0.16])
      line(g, pal.c, w * 0.46, [a + 0.13, y - 0.1], [a, y + 0.16])
    }
    line(g, pal.ink, w, [x - 0.26, y - 0.11], [x + 0.26, y - 0.11])
    round(g, x - 0.3, y + 0.16, 0.6, 0.11, 0.05)
    paint(g, pal.c, pal.ink, w)
    // The crab, along for it, up the side.
    frame(g, x - 0.32, y + 0.06 + Math.sin(l.clock * 2.4) * 0.008, -Math.PI / 2, () => crab(l, pal.b, w, 0), 0.7)
  },
})
/** A crab on three pairs of legs, `step` of the way through a pair of steps, with something to say. */
export function crab({ g, pal, clock }: { g: G; pal: Pal; clock: number }, fill: string, w: number, step: number): void {
  const snip = Math.abs(Math.sin(clock * 5)) * 0.3
  for (const d of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const s = Math.sin(step * TAU + i * 2.1 + d)
      const lift = Math.max(0, Math.cos(step * TAU + i * 2.1 + d)) * (step ? 0.02 : 0)
      const foot: Pt = [d * (0.285 - i * 0.075) + (step ? s * 0.018 : 0), 0.105 - lift]
      line(g, pal.ink, w * 0.8, [d * 0.1, 0.01 + i * 0.02], [d * (0.235 - i * 0.05), -0.04 + i * 0.045 - lift], foot)
    }
    line(g, pal.ink, w * 1.1, [d * 0.12, -0.04], [d * 0.24, -0.12])
    for (const e of [-1, 1]) frame(g, d * 0.25, -0.14, d * 0.3 + e * (0.18 + snip), () => { oval(g, 0, -0.05, 0.032, 0.065); paint(g, fill, pal.ink, w * 0.7) })
    line(g, pal.ink, w * 0.6, [d * 0.04, -0.08], [d * 0.05, -0.14])
    disc(g, d * 0.05, -0.15, 0.026)
    paint(g, pal.e, pal.ink, w * 0.6)
  }
  oval(g, 0, 0, 0.16, 0.095)
  paint(g, fill, pal.ink, w)
}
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
    for (let i = 0, q = y - 0.72; q > head + 0.01; i++, q -= link) {
      if (i % 2) { round(g, -0.022, q - 0.09, 0.044, 0.15, 0.02); paint(g, pal.ink) } else { oval(g, 0, q - 0.02, 0.05, 0.085); paint(g, null, pal.ink, 0.036) }
    }
    // It is made fast to the rim of the tube it stands by.
    line(g, pal.ink, w * 1.5, [-0.45, 0.462], [-0.26, 0.462])
    line(g, pal.ink, 0.09, [-0.45, 0.46], [-0.45, head], [0.2, head])
    line(g, pal.c, 0.09 - w * 1.4, [-0.45, 0.45], [-0.45, head], [0.2, head])
    frame(g, 0, head, -y * 7, () => {
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; line(g, pal.ink, w * 0.9, [Math.cos(a) * 0.1, Math.sin(a) * 0.1], [Math.cos(a) * 0.15, Math.sin(a) * 0.15]) }
      disc(g, 0, 0, 0.11)
      paint(g, pal.b, pal.ink, w)
      disc(g, 0, 0, 0.035)
      paint(g, pal.e, pal.ink, w * 0.7)
    })
    // Ring, stock, shank, and the arms with a fluke to each.
    disc(g, 0, y - 0.6, 0.075)
    paint(g, null, pal.ink, 0.05)
    line(g, pal.ink, 0.11, [0, y - 0.52], [0, y + 0.26])
    line(g, pal.a, 0.11 - w * 1.4, [0, y - 0.52], [0, y + 0.26])
    line(g, pal.ink, 0.085, [-0.2, y - 0.42], [0.2, y - 0.42])
    for (const e of [-1, 1]) { disc(g, e * 0.21, y - 0.42, 0.045); paint(g, pal.a, pal.ink, w) }
    const arms: Pt[] = [[-0.3, y - 0.04], [-0.24, y + 0.16], [0, y + 0.28], [0.24, y + 0.16], [0.3, y - 0.04]]
    curve(g, arms)
    paint(g, null, pal.ink, 0.12)
    paint(g, null, pal.a, 0.12 - w * 1.4)
    for (const e of [-1, 1]) { poly(g, [[e * 0.35, y - 0.17], [e * 0.21, y - 0.01], [e * 0.375, y + 0.04]]); paint(g, pal.a, pal.ink, w) }
    // Weed, and what runs off it.
    const d = s.top - s.on
    const swing = Math.sin(l.clock * 4) * 0.03 + (up ? 0.03 * Math.sin((k / d) * Math.PI) : -0.05 * Math.sin(((k - d) / (l.T - d)) * Math.PI))
    for (const [x, long] of [[0.27, 0.22], [-0.27, 0.17]] as const) { curve(g, [[x, y + 0.07], [x + 0.03 + swing * 0.5, y + 0.07 + long * 0.5], [x + swing, y + 0.07 + long]]); paint(g, null, pal.d, 0.055) }
    const wet = ramp01(k, 0, 0.12) * (1 - ramp01(k, d, d + 0.45))
    if (wet) for (let i = 0; i < 4; i++) { const q = (k * 2.1 + i * 0.27) % 1; g.save(); g.globalAlpha *= (1 - q) * wet; oval(g, -0.24 + i * 0.16, y + 0.34 + q * q * 0.5, 0.016, 0.034); paint(g, pal.d); g.restore() }
  },
})

/** One length of rope. Keep both bridles and the two halves of the sling on it through the recoil. */
function hoist(l: Live, s: { on: number; off: number }) {
  const k = l.since(s.on)
  const d = s.off - s.on
  const q = k / d
  const spare = l.T - d
  const f = k < d ? q * q * (1.9 - 0.9 * q) : 1 - smooth(ramp01(k, d + Math.min(0.12, spare / 4), l.T - Math.min(0.14, spare / 6)))
  const fall = (l.n - 0.78) * f
  return { k, d, fall, y: 0.02 + fall }
}

/** One goes down as the other goes up. It weighs more than the barrel until it gets off. */
export const barrel: Contraption = contraption<{ on: number; off: number }>({
  name: 'the ball and the barrel',
  weight: 1.8,
  on: ['DDD', 'DDDD'],
  make(_rng, on) {
    const n = runOf(on)
    const p = new Path(0, -0.5)
    p.stop(-0.1, 0.02)
    const at = p.t
    p.along((f) => [-0.1, 0.02 + (n - 0.78) * f * f * (1.9 - 0.9 * f)], 0.4 * n, 24)
    const off = p.t
    p.wait(0.05)
    p.ramp(0, n - 0.5, 0, 2.2)
    return { path: p, s: { on: at, off } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    const { fall, y: ay } = hoist(l, s)
    const ax = -0.1
    const [bx, by] = [0.35, n - 0.74 - fall]
    const hub = (ax + bx) / 2
    const r = (bx - ax) / 2
    // A beam, a wheel, one rope.
    rect(g, -0.5, -0.5, 1, 0.07, pal.c, pal.ink, w)
    disc(g, hub, -0.31, r)
    paint(g, pal.e, pal.ink, w)
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU - fall / r; line(g, pal.ink, w * 0.8, [hub, -0.31], [hub + Math.cos(a) * r, -0.31 + Math.sin(a) * r]) }
    line(g, pal.ink, w * 0.9, [ax, ay - 0.24], [ax, -0.31])
    line(g, pal.ink, w * 0.9, [bx, by - 0.18], [bx, -0.31])
    disc(g, hub, -0.31, 0.05)
    paint(g, pal.b, pal.ink, w * 0.8)
    // The barrel it is up against.
    for (const e of [-1, 1]) line(g, pal.ink, w * 0.7, [bx, by - 0.18], [bx + e * 0.08, by - 0.08])
    curve(g, [[bx - 0.095, by - 0.1], [bx - 0.13, by + 0.02], [bx - 0.095, by + 0.14], [bx + 0.095, by + 0.14], [bx + 0.13, by + 0.02], [bx + 0.095, by - 0.1]], true)
    paint(g, pal.c, pal.ink, w)
    for (const e of [-0.035, 0.075]) line(g, pal.a, w, [bx - 0.105, by + e], [bx + 0.105, by + e])
    for (const e of [-1, 1]) line(g, pal.ink, w * 0.7, [ax, ay - 0.26], [ax + e * 0.235, ay + 0.03])
  },
  over(l, s) {
    const { g, pal } = l
    const w = LW(pal)
    const { k, d, y } = hoist(l, s)
    const open = smooth(ramp01(k, d, d + 0.08)) * (1 - smooth(ramp01(k, d + Math.min(0.3, (l.T - d) / 2), Math.min(d + 0.6, l.T)))) * 1.5
    // A canvas sling that lets go at the bottom: its two halves drop, and swing out of the way.
    for (const e of [-1, 1]) frame(g, -0.1 + e * 0.235, y + 0.03, -e * open, () => {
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
  spills: (on) => (on.startsWith('RR') ? [[2, 0]] : [[1, 0]]),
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
    p.ramp(cx + 0.5, 1, 1.4, 2.4)
    p.to(...exitOf(on))
    return { path: p, s: { at, tip, out, cx } }
  },
  draw(l, s) {
    const { g, pal } = l
    const w = LW(pal)
    const ex = l.at(1e9).x
    line(g, pal.ink, w, [-0.5, 0.2], [s.cx - 0.26, 0.2])
    // Where there is no track after it to stand on piles, its way out has one.
    if (l.last || ex > s.cx + 0.6) {
      rect(g, s.cx + 0.37, 1.2, 0.14, 0.34, pal.c, pal.ink, w * 0.8)
      curve(g, [[s.cx + 0.24, 1.52], [s.cx + 0.34, 1.48], [s.cx + 0.44, 1.52], [s.cx + 0.54, 1.48], [s.cx + 0.64, 1.52]])
      paint(g, null, pal.sea ?? pal.a, w)
    }
    line(g, pal.ink, w, [s.cx + 0.34, 1.2], [ex, 1.2])
    const b = bill(l, s)
    frame(g, s.cx, 0, 0, () => {
      // What it stands on.
      rect(g, -0.36, 1.36, 0.3, 0.17, pal.c, pal.ink, w)
      rect(g, -0.41, 1.31, 0.4, 0.08, pal.d, pal.ink, w)
      curve(g, [[-0.47, 1.52], [-0.34, 1.48], [-0.21, 1.52], [-0.08, 1.48], [0.05, 1.52]])
      paint(g, null, pal.sea ?? pal.a, w)
      for (const x of [-0.28, -0.13]) {
        line(g, pal.c, w * 1.2, [x, 1.1], [x, 1.25])
        poly(g, [[x - 0.02, 1.215], [x + 0.1, 1.282], [x - 0.035, 1.282]])
        paint(g, pal.c, pal.c, w * 0.4)
      }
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
      const neck: Pt[] = [[-0.045, 0.88], [-0.035, 0.82], [0.0, 0.76], [-0.09 - hook, 0.68], [NECK[0] - 0.05, NECK[1] - 0.02]]
      curve(g, neck)
      paint(g, null, pal.ink, 0.13 + w * 2)
      // The white of it runs on into the breast.
      curve(g, [[-0.06, 0.98], ...neck])
      paint(g, null, pal.e, 0.13)
      // Turn the upper bill away under the end of the track until the ball has cleared it.
      const k = l.since(s.tip)
      const tuck = smooth(ramp01(k, 0.92, 1.22)) * (1 - smooth(ramp01(k, l.T - 0.25, l.T)))
      frame(g, NECK[0], NECK[1], b.a - b.open - 0.3 * tuck, () => {
        g.scale(1 - 0.43 * tuck, 1)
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
      // The lower half, and what hangs off it. That goes down to the rail to let it out.
      const deep = 0.13 + b.load * 0.27
      g.save()
      g.rotate(b.drop)
      curve(g, [[-0.02, 0.03], [0.32, 0.06], [0.68, 0.03], [0.62, 0.03 + deep * 0.62], [0.42, 0.04 + deep], [0.18, 0.02 + deep * 0.72], [0.0, 0.1]], true)
      g.globalAlpha *= 0.8
      paint(g, pal.b)
      g.restore()
      paint(g, null, pal.ink, w)
      // And a head, to be going on with. Its crest goes up as the bill comes down.
      const crest = smooth(ramp01(b.a, UPWARD, DOWNWARD))
      for (const a of [2.5, 2.8, 3.1]) line(g, pal.ink, w * 0.9, [Math.cos(a) * 0.09, -0.02 - Math.sin(a) * 0.06], [Math.cos(a) * (0.09 + 0.11 * crest), -0.02 - 0.01 * crest - Math.sin(a) * (0.06 + 0.11 * crest)])
      disc(g, 0, 0, 0.115)
      paint(g, pal.e, pal.ink, w)
      disc(g, 0.02, -0.025, 0.034)
      paint(g, pal.ink)
    })
  },
})
/** Which way its bill points, how far open that is, above and below, and how much there is in it. */
function bill(l: Live, s: { at: number; tip: number; out: number }): { a: number; open: number; drop: number; load: number; flap: number } {
  const k = l.since(s.at)
  const [d, e] = [s.tip - s.at, s.out - s.at]
  const down = k < d ? 0 : k < e ? smooth((k - d) / (e - d)) : 1 - smooth(ramp01(k, e + 0.16, e + 0.62))
  // It fills as the ball drops into it, and goes flat as that rolls out.
  const load = smooth(ramp01(k - l.T, -0.1, 0.02)) + smooth(ramp01(k, -0.1, 0.02)) * (1 - smooth(ramp01(k, e - 0.15, e + 0.1)))
  const drop = 0.43 * (smooth(ramp01(k, e - 0.15, e + 0.01)) - smooth(ramp01(k, e + 0.3, e + 0.5)))
  // It is shut only once that has gone from under it, and open again for the next.
  const open = 0.85 - 0.5 * smooth(ramp01(k, 0, 0.14)) + 0.15 * smooth(ramp01(k, e - 0.1, e + 0.1)) - 0.5 * smooth(ramp01(k, e + 0.32, e + 0.5)) + 0.85 * smooth(ramp01(k, e + 0.48, e + 0.8))
  return { a: UPWARD + (DOWNWARD - UPWARD) * down, open, drop, load, flap: kick(k, 0.06, 0.4) }
}

export type { G, Pal }
