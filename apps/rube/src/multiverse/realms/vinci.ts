import { H, W } from '../atlas'
import { BALL, BLUE, clouds, contraption, corners, curve, disc, ends, exitOf, frame, inBall, kick, line, oval, paint, Path, poly, ramp01, rect, rim, row, runMarks, runOf, runPath, sliver, smooth, TAU, turned, wobble, type G, type Live, type Pal, type Pt, type Realm, type Rng } from '../kit'
import { shuttle, star } from '../figures'
import { bombard, perpetual } from '../great/middle'
import { races } from '../small/old'
import { hammer } from '../small/steps'

/** A notebook page: brown ink, a wash, writing that runs the wrong way, and engines nobody has built yet. */

/** A pen line, gone over once more a hair off, and run past its end. */
function pen(g: G, pal: Pal, lw: number, ...pts: Pt[]): void {
  line(g, pal.ink, lw, ...pts)
  g.globalAlpha *= 0.4
  line(g, pal.ink, lw * 0.6, ...pts.map(([x, y], i) => [x + 0.012 * (i % 2 ? 1 : -1), y + 0.014] as Pt))
  g.globalAlpha /= 0.4
}
function beam(g: G, pal: Pal, a: Pt, b: Pt, w = 0.09): void {
  const d = Math.atan2(b[1] - a[1], b[0] - a[0])
  const len = Math.hypot(b[0] - a[0], b[1] - a[1])
  frame(g, a[0], a[1], d, () => {
    rect(g, -0.03, -w / 2, len + 0.06, w, pal.wood)
    pen(g, pal, 0.022, [-0.05, -w / 2], [len + 0.05, -w / 2])
    pen(g, pal, 0.022, [-0.05, w / 2], [len + 0.05, w / 2])
    g.globalAlpha *= 0.4
    for (let x = 0.06; x < len; x += 0.09) line(g, pal.ink, 0.012, [x, w / 2], [x + 0.05, 0])
    g.globalAlpha /= 0.4
  })
}
function gear(g: G, pal: Pal, x: number, y: number, r: number, n: number, a: number): void {
  frame(g, x, y, a, () => {
    const pts: Pt[] = []
    for (let i = 0; i < n * 4; i++) {
      const th = (i / (n * 4)) * TAU
      const q = i % 4 < 2 ? r : r * 0.82
      pts.push([Math.cos(th) * q, Math.sin(th) * q])
    }
    poly(g, pts)
    paint(g, pal.wood, pal.ink, 0.024)
    disc(g, 0, 0, r * 0.62)
    paint(g, pal.ground, pal.ink, 0.018)
    for (let i = 0; i < 3; i++) frame(g, 0, 0, (i / 3) * Math.PI, () => line(g, pal.ink, 0.045, [-r * 0.62, 0], [r * 0.62, 0]))
    disc(g, 0, 0, r * 0.14)
    paint(g, pal.ink)
  })
}
/** Writing that has to be held up to a glass. */
function hand(g: G, pal: Pal, rng: Rng, w: number, rows: number, y0 = 0.24): void {
  g.save()
  g.translate(w, 0)
  g.scale(-1, 1)
  for (let r = 0; r < rows; r++) {
    const y = y0 + r * 0.17
    let x = 0.08 + rng.range(0, 0.06)
    const end = w - 0.1 - (r === rows - 1 ? rng.range(0.3, w * 0.5) : rng.range(0, 0.15))
    while (x < end) {
      const len = Math.min(rng.range(0.1, 0.34), end - x)
      const pts: Pt[] = []
      for (let s = 0; s <= len; s += 0.028) pts.push([x + s, y + rng.range(-0.035, 0.03) - (rng.bool(0.1) ? 0.06 : 0)])
      if (pts.length > 1) {
        curve(g, pts)
        paint(g, null, pal.ink, 0.016)
      }
      x += len + 0.07
    }
  }
  g.restore()
}

/* ------------------------------------------------------------------ the great works */

const SHOULDER = -0.72
const ARM = 1.14
const NAVEL: Pt = [2, -0.14]
const [LOW, RAISED] = [-0.94, 0.75]
/** The hand at the end of a straight arm, `a` up from level. */
const palm = (a: number, d: 1 | -1): Pt => [2 + d * (0.22 + Math.cos(a) * ARM), SHOULDER - Math.sin(a) * ARM]
const inPalm = (a: number, d: 1 | -1): Pt => { const [x, y] = palm(a, d); return [x + d * 0.02, y - 0.2] }
const heave = (f: number) => LOW + (RAISED - LOW) * (0.5 - Math.cos(f * Math.PI) / 2)
/** The man in the circle and the square, who turns out to have been exercising. */
const vitruvian = contraption<{ take: number; catch: number }>({
  name: 'the Vitruvian man',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(5, 1)],
  make() {
    const p = new Path().to(...inPalm(LOW, -1))
    const take = p.t
    p.along((f) => inPalm(heave(f), -1), 0.92, 24)
    p.hop(...inPalm(RAISED, 1), 0.64, 0.46)
    const caught = p.t
    p.along((f) => inPalm(heave(1 - f), 1), 0.92, 24).to(4.5, 0)
    return { path: p, s: { take, catch: caught } }
  },
  draw(l, s) {
    const { g, pal } = l
    const [x, y] = NAVEL
    const R = 1.63
    // What it is all drawn inside of, and the measure of it along the foot.
    g.globalAlpha *= 0.4
    disc(g, x, y, R)
    paint(g, pal.glow)
    g.globalAlpha /= 0.4
    for (const [q, w] of [[0, 0.022], [0.02, 0.01]] as const) {
      disc(g, x + q, y - q, R)
      paint(g, null, pal.ink, w)
      rect(g, 0.65 - q, -1.21 + q, 2.7, 2.7, null, pal.ink, w)
    }
    for (let i = 0; i <= 12; i++) line(g, pal.ink, 0.012, [0.65 + i * 0.225, 1.49], [0.65 + i * 0.225, i % 3 ? 1.45 : 1.41])
    beam(g, pal, [-0.46, 0.25], [0.86, 0.25], 0.08)
    beam(g, pal, [3.14, 0.25], [4.46, 0.25], 0.08)
    const joint = (w0: number, w1: number, ghost: boolean, ...pts: Pt[]) => {
      for (const pass of [0, 1]) for (let i = 0; i < pts.length - 1; i++) {
        const w = (i ? w1 : w0) + (pass ? 0 : 0.045)
        line(g, pass ? (ghost ? pal.ground : pal.wood) : pal.ink, w, pts[i], pts[i + 1])
      }
    }
    const lift = (t: number) => (t < 0.92 ? 0.5 - Math.cos((t / 0.92) * Math.PI) / 2 : 1 - smooth(ramp01(t, 1.02, 1.96)))
    const left = lift(l.since(s.take))
    const right = lift(l.since(s.catch + 0.92 + 0.12))
    const arm = (a: number, d: 1 | -1, ghost: boolean) => {
      const h = palm(a, d)
      const e: Pt = [2 + d * (0.22 + Math.cos(a) * ARM * 0.5), SHOULDER - Math.sin(a) * ARM * 0.5 + 0.02]
      joint(0.17, 0.12, ghost, [2 + d * 0.2, SHOULDER], e, h)
      for (const q of [-0.5, -0.2, 0.1, 0.4]) line(g, pal.ink, 0.03, h, [h[0] + d * Math.cos(a + q) * 0.12, h[1] - Math.sin(a + q) * 0.12])
    }
    const foot = (f: number, d: 1 | -1): Pt => [2 + d * (0.1 + f * 0.86), 1.42 - f * 0.23]
    const leg = (f: number, d: 1 | -1, ghost: boolean) => {
      const at = foot(f, d)
      const knee: Pt = [2 + d * (0.14 + f * 0.45), 0.86 - f * 0.05]
      joint(0.25, 0.16, ghost, [2 + d * 0.13, 0.22], knee, at)
      joint(0.1, 0.1, ghost, at, [at[0] + d * 0.16, at[1] + 0.03])
    }
    // The other way he stood, still there under this one.
    g.globalAlpha *= 0.3
    const apart = smooth((left + right) / 2)
    for (const d of [-1, 1] as const) { arm(0, d, true); leg(1 - apart, d, true) }
    g.globalAlpha /= 0.3
    for (const d of [-1, 1] as const) { leg(apart, d, false); arm(LOW + (RAISED - LOW) * (d < 0 ? left : right), d, false) }
    // Trunk: chest, waist, hips, and what he has been doing for it.
    curve(g, [[1.8, -0.86], [2.2, -0.86], [2.32, -0.72], [2.26, -0.36], [2.2, -0.04], [2.27, 0.26], [2.0, 0.36], [1.73, 0.26], [1.8, -0.04], [1.74, -0.36], [1.68, -0.72]], true)
    paint(g, pal.wood, pal.ink, 0.024)
    g.globalAlpha *= 0.6
    curve(g, [[1.76, -0.52], [1.88, -0.46], [2.0, -0.52], [2.12, -0.46], [2.24, -0.52]])
    paint(g, null, pal.ink, 0.016)
    line(g, pal.ink, 0.014, [2, -0.8], [2, -0.06])
    for (const q of [-0.32, -0.18]) line(g, pal.ink, 0.012, [1.88, q], [2.12, q])
    for (let i = 0; i < 6; i++) line(g, pal.ink, 0.012, [2.27 - i * 0.012, -0.62 + i * 0.09], [2.14, -0.56 + i * 0.09])
    g.globalAlpha /= 0.6
    disc(g, 2, -0.14, 0.018)
    paint(g, pal.ink)
    curve(g, [[1.78, 0.2], [2, 0.3], [2.22, 0.2], [2.2, 0.36], [2, 0.44], [1.8, 0.36]], true)
    paint(g, pal.ground, pal.ink, 0.018)
    // The head: he watches it go over.
    line(g, pal.ink, 0.17, [2, -0.86], [2, -0.98])
    line(g, pal.wood, 0.13, [2, -0.84], [2, -0.98])
    const over = l.since(s.take + 0.92)
    const look = over < 0.64 ? (over / 0.64) * 2 - 1 : 1 - 2 * smooth(ramp01(over, 1.1, 1.7))
    for (const d of [-1, 1]) for (let i = 0; i < 4; i++) {
      curve(g, [[2 + d * 0.06, -1.3], [2 + d * (0.17 + i * 0.012), -1.2], [2 + d * (0.13 + i * 0.03), -1.06 + i * 0.02], [2 + d * (0.2 + i * 0.03), -0.92 + i * 0.015]])
      paint(g, null, pal.ink, 0.02)
    }
    oval(g, 2, -1.1, 0.135, 0.18)
    paint(g, pal.wood, pal.ink, 0.024)
    for (const d of [-1, 1]) {
      line(g, pal.ink, 0.016, [2 + d * 0.03, -1.17], [2 + d * 0.09, -1.18])
      disc(g, 2 + d * 0.058 + look * 0.018, -1.13 - (over < 0.64 ? 0.012 : 0), 0.014)
      paint(g, pal.ink)
    }
    line(g, pal.ink, 0.014, [2 + look * 0.01, -1.14], [2.02 + look * 0.01, -1.06], [1.99, -1.055])
    line(g, pal.ink, 0.016, [1.96, -1.01], [2.04, -1.01])
    curve(g, [[1.89, -1.2], [1.95, -1.27], [2.05, -1.27], [2.11, -1.2]])
    paint(g, null, pal.ink, 0.022)
  },
})

const HULL = 1
const lid = (l: Live, s: { up: number; top: number }): number => {
  const k = l.since(s.up)
  const d = s.top - s.up
  return k < d ? -3 * (0.5 - Math.cos((k / d) * Math.PI) / 2) : k < d + 0.24 ? -3 : -3 * (1 - smooth(ramp01(k, d + 0.24, 1.96)))
}
/** The aerial screw: linen, starched, and turned quickly. It would not have flown. */
const aerial = contraption<{ up: number; top: number }>({
  name: 'the aerial screw',
  big: true,
  firm: true,
  on: ['RRUUURR'],
  clear: () => [[0, -1], [0, -2], [0, -3], [2, 0], [2, -1], [2, -2], [0, -4], [1, -4], [2, -4]],
  make() {
    const p = new Path().to(0.68, 0)
    const up = p.t
    p.along((f) => [0.68, -3 * (0.5 - Math.cos(f * Math.PI) / 2)], 1.12, 24)
    const top = p.t
    p.to(2.5, -3, 2.6)
    return { path: p, s: { up, top } }
  },
  draw(l, s) {
    const { g, pal } = l
    beam(g, pal, [-0.46, 0.25], [0.3, 0.25], 0.08)
    beam(g, pal, [1.72, -2.75], [2.46, -2.75], 0.08)
    beam(g, pal, [2.3, -2.7], [1.98, 0.46], 0.07)
    beam(g, pal, [1.98, -2.7], [2.3, 0.46], 0.07)
    beam(g, pal, [0.1, 0.46], [2.42, 0.46], 0.09)
    const y = lid(l, s) + 0.24
    const spin = l.clock * 7.5
    frame(g, HULL, y, 0, () => {
      // The deck, a ring with spokes to it and stays up to the mast.
      oval(g, 0, 0.05, 0.66, 0.13)
      paint(g, pal.wood, pal.ink, 0.028)
      oval(g, 0, 0.0, 0.66, 0.13)
      paint(g, pal.glow, pal.ink, 0.028)
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2; line(g, pal.ink, 0.014, [0, 0], [Math.cos(a) * 0.64, Math.sin(a) * 0.126]) }
      for (const x of [-0.54, 0.54]) line(g, pal.ink, 0.016, [x, 0.02], [0, -0.62])
      line(g, pal.ink, 0.075, [0, 0], [0, -1.72])
      line(g, pal.wood, 0.036, [0, 0], [0, -1.72])
      sail(g, pal, spin)
    })
  },
  over(l, s) {
    const { g, pal } = l
    // The near side of the deck has a lip, so that nothing rolls off it.
    frame(g, HULL, lid(l, s) + 0.24, 0, () => {
      g.beginPath()
      g.ellipse(0, -0.02, 0.66, 0.13, 0, 0.12, Math.PI - 0.12)
      paint(g, null, pal.ink, 0.075)
      paint(g, null, pal.wood, 0.036)
    })
  },
})
/** A spiral of linen on a mast, as it looks `turn` round. */
function sail(g: G, pal: Pal, turn: number): void {
  const N = 40
  const turns = 2.2
  const at = (i: number): { rim: Pt; hub: Pt; z: number } => {
    const f = i / N
    const a = f * turns * TAU + turn
    const r = 0.72 - f * 0.4
    const y = -0.6 - f * 0.98
    return { rim: [Math.cos(a) * r, y + Math.sin(a) * r * 0.26], hub: [0, y - 0.03], z: Math.sin(a) }
  }
  for (let i = 0; i < N; i++) {
    const [a, b] = [at(i), at(i + 1)]
    poly(g, [a.hub, a.rim, b.rim, b.hub])
    const lit = 0.5 + 0.5 * Math.cos((i / N) * turns * TAU + turn - 2.2)
    g.fillStyle = lit > 0.55 ? pal.glow : lit > 0.2 ? pal.wood : pal.wash
    g.fill()
    g.lineWidth = 0.012
    g.strokeStyle = g.fillStyle
    g.stroke()
    line(g, pal.ink, 0.026, a.rim, b.rim)
    if (i % 3 === 0) { g.globalAlpha *= 0.5; line(g, pal.ink, 0.012, a.hub, a.rim); g.globalAlpha /= 0.5 }
    if (i === 0) line(g, pal.ink, 0.026, a.hub, a.rim)
    if (i === N - 1) line(g, pal.ink, 0.026, b.hub, b.rim)
  }
}

/** A tent of linen, twelve arms across and twelve high, says the note next to it. */
const parachute = contraption<{ open: number; shut: number }>({
  name: 'the tent of linen',
  on: ['DDD', 'DDDD'],
  weight: 1.4,
  make(_rng, on) {
    const n = runOf(on)
    const p = new Path(0, -0.5).in(0, 0.02, 0.2)
    const open = p.t
    p.along((f) => [Math.sin(f * TAU) * 0.09, 0.02 + (n - 0.86) * f], (n - 0.8) * 0.72, 30)
    const shut = p.t
    p.in(0, n - 0.5, 0.18)
    return { path: p, s: { open, shut } }
  },
  draw(l, s) {
    const { g, pal } = l
    const d = s.shut - s.open
    const n = l.n
    // One to a ball: it opens, comes down with it, and is dropped.
    for (let age = l.since(s.open); age < d + 0.55; age += l.T) {
      const f = Math.min(1, age / d)
      const x = Math.sin(f * TAU) * 0.09
      const y = 0.02 + (n - 0.86) * f + Math.max(0, age - d) * 0.5
      const wide = smooth(ramp01(age, -0.02, 0.24)) * (1 - 0.7 * ramp01(age, d, d + 0.5))
      g.save()
      g.globalAlpha *= 1 - ramp01(age, d + 0.1, d + 0.55)
      frame(g, x, y, Math.cos(f * TAU) * 0.09, () => {
        const w = 0.14 + wide * 0.36
        const top = -0.42 - wide * 0.56
        const hem = -0.46
        if (age < d) for (const q of [-1, -0.34, 0.34, 1]) line(g, pal.ink, 0.014, [q * w, hem + 0.02 + (1 - Math.abs(q)) * 0.05], [q * 0.08, -0.17])
        poly(g, [[0, top], [w, hem], [w * 0.36, hem + 0.07], [-w, hem]])
        paint(g, pal.glow, pal.ink, 0.026)
        poly(g, [[0, top], [w, hem], [w * 0.36, hem + 0.07]])
        paint(g, pal.wash, pal.ink, 0.02)
        g.globalAlpha *= 0.55
        for (const q of [-0.62, -0.2]) line(g, pal.ink, 0.012, [0, top], [q * w, hem + 0.03])
      })
      g.restore()
    }
  },
})

/** The lion that walked by itself to the king, and opened, and was full of lilies. `n` is how much road it has. */
const lion = contraption<{ in: number; open: number; out: number; c: number }>({
  name: 'the mechanical lion',
  weight: 1.5,
  on: ['RRR', 'RRRR'],
  clear: (on) => [[runOf(on) - 1, -1]],
  make(_rng, on) {
    const n = runOf(on)
    const c = n - 1.52
    const p = new Path()
    p.to(c - 0.48, 0)
    const at = p.t
    p.hide(c + 0.62, 0.02, 0.72)
    const open = p.t
    p.wait(0.1, true)
    p.in(c + 0.94, 0, 0.16, 'in')
    const out = p.t
    p.to(n - 0.5, 0)
    return { path: p, s: { in: at, open, out, c } }
  },
  draw(l, s) { creature(l, s, 0) },
  over(l, s) { creature(l, s, 1) },
})
function creature(l: Live, s: { in: number; open: number; out: number; c: number }, front: 0 | 1): void {
  const { g, pal, n } = l
  const k = l.since(s.in)
  const d = s.open - s.in
  // Three paces on the spot while the works go round; then it stands, and the breast lets down.
  const walk = k < d ? k / d : 0
  const step = (o: number): number => Math.sin((walk * 1.5 + o) * TAU) * (k < d ? smooth(Math.min(1, Math.min(walk, 1 - walk) * 6)) : 0)
  const ajar = smooth(ramp01(l.since(s.open), 0, 0.12)) * (1 - smooth(ramp01(l.since(s.open), 0.62, 0.86)))
  const nod = Math.abs(step(0.1)) * 0.03
  const joint = (x: number, y: number, r = 0.03) => { disc(g, x, y, r); paint(g, pal.ground, pal.ink, 0.014) }
  const leg = (x: number, y: number, a: number, fore: boolean, fill: string) => {
    frame(g, x, y, a * 0.36, () => {
      curve(g, [[-0.1, -0.08], [0.1, -0.08], [0.075, 0.12], [0.045, 0.17], [-0.045, 0.17], [-0.085, 0.1]], true)
      paint(g, fill, pal.ink, 0.022)
      frame(g, 0, 0.16, (fore ? -1 : 1) * Math.max(0, a) * 0.5 - a * 0.2, () => {
        curve(g, [[-0.045, -0.02], [0.045, -0.02], [0.04, 0.12], [0.1, 0.135], [0.12, 0.18], [-0.05, 0.18]], true)
        paint(g, fill, pal.ink, 0.022)
        for (const e of [0.04, 0.08]) line(g, pal.ink, 0.012, [e, 0.15], [e + 0.01, 0.18])
      })
      joint(0, 0.155, 0.022)
      joint(0, 0, 0.032)
    })
  }
  frame(g, s.c, 0.02 - nod, 0, () => {
    if (!front) {
      if (s.c > -0.4) beam(g, pal, [-0.5 - s.c, 0.23], [-0.46, 0.23], 0.05)
      leg(-0.24, 0.16, step(0.5), false, pal.wash)
      leg(0.42, 0.16, step(0), true, pal.wash)
      // The tail, which is a chain, and winds it up.
      curve(g, [[-0.46, -0.1], [-0.66, -0.12 + step(0.2) * 0.05], [-0.66, -0.36], [-0.52, -0.46 - step(0.2) * 0.04]])
      paint(g, null, pal.ink, 0.06)
      paint(g, null, pal.wood, 0.03)
      curve(g, [[-0.54, -0.42], [-0.6, -0.52], [-0.5, -0.62], [-0.42, -0.5], [-0.46, -0.42]], true)
      paint(g, pal.red, pal.ink, 0.02)
      // What it has in it.
      rect(g, 0.44, -0.24, 0.24, 0.44, pal.dark, pal.ink, 0.024)
      return
    }
    // The body, planked, with a window in it to see the reason.
    curve(g, [[-0.46, 0.06], [-0.48, -0.16], [-0.32, -0.27], [0.1, -0.24], [0.4, -0.3], [0.52, -0.24], [0.52, 0.18], [0.36, 0.22], [0.02, 0.17], [-0.26, 0.23]], true)
    paint(g, pal.wood, pal.ink, 0.032)
    for (const y of [-0.13, 0.02, 0.13]) { curve(g, [[-0.44, y - 0.01], [-0.1, y + 0.015], [0.46, y - 0.015]]); g.save(); g.globalAlpha *= 0.4; paint(g, null, pal.ink, 0.012); g.restore() }
    disc(g, -0.02, -0.03, 0.18)
    paint(g, pal.ground, pal.ink, 0.024)
    g.save()
    disc(g, -0.02, -0.03, 0.168)
    g.clip()
    const turn = l.since(s.in) < d ? smooth(walk) * TAU : 0
    for (const [x, y, r, m, a] of [[-0.07, -0.05, 0.12, 8, turn], [0.105, 0.05, 0.09, 6, 0.4 - turn * 1.33]] as const) frame(g, x, y, a, () => {
      star(g, 0, 0, r * 0.74, r * 1.08, m)
      paint(g, pal.wood, pal.ink, 0.018)
      disc(g, 0, 0, r * 0.62)
      paint(g, pal.wood)
      line(g, pal.ink, 0.022, [-r * 0.5, 0], [r * 0.5, 0])
      disc(g, 0, 0, 0.022)
      paint(g, pal.ink)
    })
    g.restore()
    leg(-0.32, 0.12, step(0), false, pal.wood)
    leg(0.32, 0.12, step(0.5), true, pal.wood)
    // The breast, on its hinge, and the flowers.
    const grown = smooth(ramp01(l.since(s.out), -0.02, 0.14)) * (l.since(s.out) < 0.9 ? 1 - smooth(ramp01(l.since(s.out), 0.42, 0.6)) : 0)
    if (grown > 0.02) for (const [e, h] of [[0.1, 0.02], [0.24, 0.12], [0.34, -0.04]] as const) {
      const [x, y] = [0.58 + e * grown, 0.06 - (0.06 + h) * grown]
      line(g, pal.ink, 0.018, [0.58, 0.12], [x, y])
      frame(g, x, y, 0.5 + e * 2.2, () => { for (const a of [-0.7, 0, 0.7]) { frame(g, 0, 0, a, () => { curve(g, [[0, 0.02], [-0.035, -0.06], [0, -0.13], [0.035, -0.06]], true); paint(g, a ? pal.glow : pal.ground, pal.ink, 0.014) }) } }, 0.4 + grown * 0.8)
    }
    frame(g, 0.62, 0.17, ajar * 1.5, () => { curve(g, [[-0.1, 0.03], [-0.1, -0.36], [0.02, -0.38], [0.09, -0.2], [0.07, 0.01]], true); paint(g, pal.wood, pal.ink, 0.028); joint(-0.02, -0.01, 0.026) })
    // Mane and face.
    frame(g, 0.52, -0.42 + nod * 0.6, -0.05 + kick(l.since(s.open), 0.1, 0.5) * -0.16, () => {
      for (let i = 0; i < 13; i++) { const a = 0.5 + (i / 12) * 5.1; const w = Math.sin(l.clock * 2 + i) * 0.012; frame(g, Math.cos(a) * 0.2, Math.sin(a) * 0.2, a, () => { curve(g, [[-0.06, -0.06], [0.08, -0.07], [0.15 + w, 0.0], [0.09, 0.05], [0.03, 0.02], [-0.05, 0.06]], true); paint(g, i % 2 ? pal.wash : pal.red, pal.ink, 0.018) }) }
      curve(g, [[-0.15, -0.1], [-0.02, -0.17], [0.13, -0.13], [0.2, -0.04], [0.29, 0.0], [0.29, 0.08], [0.19, 0.11], [0.1, 0.17], [-0.06, 0.15], [-0.16, 0.04]], true)
      paint(g, pal.wood, pal.ink, 0.028)
      const jaw = kick(l.since(s.open), 0.08, 0.6)
      frame(g, 0.06, 0.11, jaw * 0.4, () => { curve(g, [[0, -0.02], [0.19, 0.0], [0.17, 0.06], [0.02, 0.07]], true); paint(g, pal.wood, pal.ink, 0.022) })
      disc(g, 0.27, 0.01, 0.025)
      paint(g, pal.ink)
      disc(g, 0.1, -0.05, 0.026)
      paint(g, pal.ground, pal.ink, 0.013)
      disc(g, 0.107, -0.05, 0.011)
      paint(g, pal.ink)
      line(g, pal.ink, 0.02, [0.04, -0.1], [0.14, -0.095])
      curve(g, [[-0.1, -0.12], [-0.13, -0.21], [-0.04, -0.18]], true)
      paint(g, pal.wood, pal.ink, 0.02)
    })
  })
  void n
}

export const vinci: Realm = {
  id: 'vinci',
  school: 'Notebook sheet, brown ink and wash',
  names: [['A Study of', 'An Engine for', 'Notes upon', 'A Device for'], ['the Perpetual Fall', 'the Rising of Balls', 'Water and Will', 'the Flight of Stones', 'the Impossible Wheel', 'Moving Spheres']],
  pals: [
    { ground: '#e6d0a2', ink: '#5a3418', wood: '#d3ad72', dark: '#3d220f', wash: '#b58a50', red: '#a24a2c', deep: '#4a2b13', glow: '#edd3a0' },
    { ground: '#ddc79c', ink: '#4c2c1a', wood: '#c69f6a', dark: '#33190d', wash: '#a67c4c', red: '#934127', deep: '#3b2114', glow: '#e4c48c' },
    { ground: '#ecdab2', ink: '#6b3e1c', wood: '#dcb87e', dark: '#4a2a12', wash: '#c0955a', red: '#ad5230', deep: '#56320f', glow: '#f5dfb0' },
  ],
  ring: { fill: '#d3ad72', ink: '#5a3418', lw: 0.028, bead: '#5a3418', n: 10 },
  glaze: 'paper',
  // A globe, being studied.
  // A wash, and the shade hatched in with the left hand.
  ball: (g, b, pal) => {
    inBall(g, b, BLUE, (h, r) => {
      turned(h, b, sliver('rgba(196,212,255,0.55)', 0.13))
      h.strokeStyle = 'rgba(8,20,96,0.5)'
      h.lineWidth = r * 0.055
      h.beginPath()
      for (let i = 0; i < 7; i++) {
        const q = r * (0.16 + i * 0.13)
        h.moveTo(q - r * 0.1, r)
        h.lineTo(r, q - r * 0.1)
      }
      h.stroke()
    })
    rim(g, b, pal.dark, 0.02)
  },
  ground(g, pal, rng) {
    rect(g, 0, 0, W, H, pal.ground)
    clouds(g, rng, W, H, '#8a5a26', '#fff3d2', 0.42, [[4, 1], [10, 0.6], [34, 0.35]])
    // Rings from a cup, blots, and the arcs and lines the page was laid out with.
    for (let i = 0; i < 2; i++) {
      g.globalAlpha = 0.16
      disc(g, rng.range(0.5, W - 0.5), rng.range(0.5, H - 0.5), rng.range(0.4, 0.8))
      paint(g, null, '#6b3d16', rng.range(0.03, 0.08))
    }
    g.globalAlpha = 0.24
    for (let i = 0; i < 3; i++) line(g, pal.ink, 0.01, [0, rng.range(0, H)], [W, rng.range(0, H)])
    for (let i = 0; i < 3; i++) {
      disc(g, rng.range(0, W), rng.range(0, H), rng.range(0.9, 2.4))
      paint(g, null, pal.ink, 0.01)
    }
    g.globalAlpha = 0.5
    for (let i = 0; i < 16; i++) {
      disc(g, rng.range(0, W), rng.range(0, H), rng.range(0.008, 0.028))
      paint(g, pal.ink)
    }
    g.globalAlpha = 1
    const s = g.createRadialGradient(W / 2, H / 2, 2.6, W / 2, H / 2, 6.2)
    s.addColorStop(0, 'rgba(90,50,10,0)')
    s.addColorStop(1, 'rgba(90,50,10,0.3)')
    g.fillStyle = s
    g.fillRect(0, 0, W, H)
  },
  track(g, pal, run) {
    // A trough of planks.
    g.lineCap = 'butt'
    runPath(g, run)
    paint(g, null, pal.wood, 0.5)
    runMarks(run, 0.2, (x, y, a) => frame(g, x, y, a, () => {
      line(g, pal.ink, 0.014, [0, -0.25], [0, 0.25])
      g.globalAlpha = 0.45
      for (let i = 0; i < 3; i++) line(g, pal.ink, 0.012, [0.02 + i * 0.05, 0.25], [0.06 + i * 0.05, 0.12])
      g.globalAlpha = 1
    }))
    for (const d of [-0.25, 0.25]) { runPath(g, run, d); paint(g, null, pal.ink, 0.034) }
    g.globalAlpha = 0.4
    runPath(g, run, 0.285)
    paint(g, null, pal.ink, 0.018)
    g.globalAlpha = 1
    ends(run, (x, y, a) => frame(g, x, y, a, () => {
      rect(g, -0.09, -0.33, 0.1, 0.66, pal.wood, pal.ink, 0.026)
      for (const d of [-0.24, 0.24]) { disc(g, -0.04, d, 0.02); paint(g, pal.ink) }
    }))
  },
  kit: [
    vitruvian,
    aerial,
    perpetual,
    bombard,
    parachute,
    contraption<{ a: number; b: number; from: Pt; to: Pt; v: number }>({
      name: 'the water screw',
      weight: 2.4,
      on: ['RRURR', 'RRUR', 'RURR', 'RUR'],
      clear: corners,
      leans: (on) => (on.startsWith('RR') ? [] : [[-1, 0]]),
      make(_rng, on) {
        const [ex, ey] = exitOf(on)
        const p = new Path()
        const from: Pt = [on.startsWith('RR') ? -0.12 : -0.38, 0]
        const to: Pt = [ex - (on.endsWith('RR') ? 0.42 : 0.12), ey]
        p.to(...from)
        const a = p.t
        p.to(...to, 1.2)
        const b = p.t
        p.to(ex, ey)
        return { path: p, s: { a, b, from, to, v: 1.2 } }
      },
      draw(l, s) {
        const { g, pal } = l
        const [x0, y0] = s.from
        const [x1, y1] = s.to
        const len = Math.hypot(x1 - x0, y1 - y0)
        const slope = Math.atan2(y1 - y0, x1 - x0)
        // Legs, to the foot of the cell the low end stands in.
        const mid: Pt = [(x0 + x1) / 2, (y0 + y1) / 2]
        beam(g, pal, mid, [mid[0] - 0.12, 0.47], 0.06)
        beam(g, pal, [x1 - 0.12, y1 + 0.2], [Math.min(x1, 1.42), 0.47], 0.06)
        frame(g, x0, y0, slope, () => {
          rect(g, -0.06, -0.33, len + 0.12, 0.66, pal.ground)
          g.globalAlpha *= 0.5
          rect(g, -0.06, 0.05, len + 0.12, 0.28, pal.wash)
          g.globalAlpha /= 0.5
          line(g, pal.ink, 0.07, [-0.2, 0], [len + 0.2, 0])
          line(g, pal.wood, 0.036, [-0.2, 0], [len + 0.2, 0])
          // The far half of the thread.
          thread(g, pal, len, s.v, l.tau - s.a, l.T, 'far')
        })
        gear(g, pal, x0 - Math.cos(slope) * 0.12, y0 - Math.sin(slope) * 0.12 + 0.02, 0.27, 9, -l.tau * (TAU / l.T))
      },
      over(l, s) {
        const { g, pal } = l
        const [x0, y0] = s.from
        const [x1, y1] = s.to
        const len = Math.hypot(x1 - x0, y1 - y0)
        frame(g, x0, y0, Math.atan2(y1 - y0, x1 - x0), () => {
          thread(g, pal, len, s.v, l.tau - s.a, l.T, 'near')
          for (const d of [-0.33, 0.33]) beam(g, pal, [-0.06, d], [len + 0.06, d], 0.055)
          for (const x of [0.02, len - 0.02]) pen(g, pal, 0.03, [x, -0.33], [x, 0.33])
        })
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the rack and pinion',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0, 0.24)
        const a = p.t
        p.in(0, 1.3 - n, 0.42 * n + 0.2)
        const b = p.t
        p.to(0, 0.5 - n)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const f = shuttle(l, s.a, s.b)
        const y = 0.24 + (1.06 - n) * f + BALL
        for (const x of [-0.42, 0.3]) beam(g, pal, [x, 0.5], [x, 0.52 - n], 0.07)
        beam(g, pal, [-0.45, 0.56 - n], [0.34, 0.56 - n], 0.07)
        // The rack goes up through the frame with the ball on its head.
        beam(g, pal, [0, y + 0.06], [0, Math.min(0.5, y + 1.1)], 0.1)
        for (let i = 0; i < 9; i++) if (y + 0.14 + i * 0.1 < 0.48) line(g, pal.ink, 0.03, [0.05, y + 0.14 + i * 0.1], [0.11, y + 0.14 + i * 0.1])
        curve(g, [[-0.26, y - 0.08], [-0.16, y + 0.05], [0.16, y + 0.05], [0.26, y - 0.08]])
        paint(g, pal.wood, pal.ink, 0.03)
        gear(g, pal, 0.33, 0.28, 0.2, 8, -y * 5.2)
        frame(g, 0.33, 0.28, -y * 5.2, () => { line(g, pal.ink, 0.04, [0, 0], [0.24, 0.1]); disc(g, 0.24, 0.1, 0.035); paint(g, pal.ink) })
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the bags of wind',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0, 0.1)
        const a = p.t
        p.in(0, 1.06 - n, 0.42 * n + 0.2, 'out')
        const b = p.t
        p.to(0, 0.5 - n)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const k = l.since(s.a)
        const up = k < s.b - s.a
        const f = shuttle(l, s.a, s.b)
        const y = 0.1 + (0.96 - n) * (up ? 1 - (1 - f) ** 2 : f) + BALL
        for (const x of [-0.45, 0.45]) beam(g, pal, [x, 0.5], [x, 0.52 - n], 0.05)
        // A pile of skins with a pipe to them all: each fills as the one below it is full.
        const m = n * 2 + 1
        const tall = 0.42 - y
        const h = Array.from({ length: m }, (_, i) => 0.03 + smooth(ramp01((tall / (n - 0.58)) * m * 0.62 + 0.38 * m, i * 0.5, i * 0.5 + m * 0.5)))
        const sum = h.reduce((q, x) => q + x, 0)
        let foot = 0.42
        h.forEach((x, i) => {
          const d = (x / sum) * tall
          const full = Math.min(1, d / 0.26)
          const w = 0.4 - full * 0.08
          curve(g, [[-w, foot - d * 0.5], [-w * 0.72, foot - d * 0.96], [0, foot - d], [w * 0.72, foot - d * 0.96], [w, foot - d * 0.5], [w * 0.72, foot - d * 0.04], [0, foot], [-w * 0.72, foot - d * 0.04]], true)
          paint(g, i % 2 ? pal.wood : pal.wash, pal.ink, 0.024)
          // Slack, it is all creases.
          g.globalAlpha = 0.7
          for (const x0 of [-0.2, -0.05, 0.12]) { curve(g, [[x0, foot - d * 0.16], [x0 + 0.04 * (1 - full), foot - d * 0.5], [x0, foot - d * 0.84]]); paint(g, null, pal.ink, 0.012) }
          g.globalAlpha = 1
          disc(g, w - 0.01, foot - d * 0.5, 0.028)
          paint(g, pal.dark)
          foot -= d
        })
        beam(g, pal, [-0.32, y + 0.02], [0.32, y + 0.02], 0.06)
        beam(g, pal, [-0.46, 0.46], [0.46, 0.46], 0.07)
        if (up) for (const d of [-1, 1]) line(g, pal.ink, 0.014, [d * 0.4, y + 0.14], [d * 0.4, y + 0.3])
      },
    }),
    races,
    contraption<{ hold: number; go: number; x: number }>({
      name: 'the giant crossbow',
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        const x = n / 2 - 0.62
        p.to(x - 0.34, 0)
        const hold = p.t
        p.in(x - 0.44, 0, 0.42, 'inout')
        p.wait(0.1)
        const go = p.t
        p.to(n - 0.5, 0, 4.2)
        return { path: p, s: { hold, go, x } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        beam(g, pal, [-0.42, 0.26], [n - 0.58, 0.26], 0.1)
        for (const x of [-0.2, n - 0.8]) { gear(g, pal, x, 0.38, 0.12, 10, 0) }
        const k = l.since(s.go)
        const u = l.until(s.go)
        // Drawn back with the ball in front of it, then gone.
        const pull = u < 0.52 ? smooth(1 - u / 0.52) : k < 0.05 ? 1 - k / 0.05 : wobble(k - 0.05, 0.8, 5) * 0.4
        const nock: Pt = [s.x - 0.1 - pull * 0.58, 0]
        for (const d of [-1, 1]) {
          const tip: Pt = [s.x - 0.02 - pull * 0.16, d * (0.46 - pull * 0.04)]
          curve(g, [[s.x + 0.22, 0], [s.x + 0.2, d * 0.22], tip])
          paint(g, null, pal.ink, 0.085)
          paint(g, null, pal.wood, 0.045)
          line(g, pal.ink, 0.018, tip, nock)
        }
        if (k < 0.3) for (const d of [-0.12, 0, 0.12]) line(g, pal.ink, 0.016, [s.x + 0.1 + k * 3, d], [s.x + 0.4 + k * 3.6, d])
      },
    }),
    contraption<{ a: number; b: number; x0: number; x1: number }>({
      name: 'the flying machine',
      weight: 1.4,
      on: ['RRRR', 'RRR'],
      clear: (on) => row(runOf(on), -1),
      leans: (on) => [[runOf(on), -1], [-1, 0], ...(on === 'RRR' ? row(1, 0, 2) : [])],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.to(-0.24, 0)
        const a = p.t
        const x0 = p.x
        p.along((f) => [x0 + (n - 0.76 - x0) * f, -Math.sin(f * Math.PI) * 0.26 - Math.abs(Math.sin(f * n * Math.PI * 1.5)) * 0.05], (n - 0.5) / 2.15, 30)
        const b = p.t
        p.to(n - 0.5, 0)
        return { path: p, s: { a, b, x0, x1: n - 0.76 } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        for (const x of [-0.5, n - 1]) beam(g, pal, [x + 0.02, 0.25], [x + 0.48, 0.25], 0.06)
        const f = shuttle(l, s.a, s.b)
        const up = l.since(s.a) < s.b - s.a
        const x = s.x0 + (s.x1 - s.x0) * f
        const y = (up ? -Math.sin(f * Math.PI) * 0.26 : -Math.sin(f * Math.PI) * 0.4) - 0.3
        const flap = Math.sin(l.clock * 13) * 0.5 + 0.1
        frame(g, x, y, up ? -0.06 : 0.1, () => {
          line(g, pal.ink, 0.018, [-0.12, 0.05], [-0.13, 0.3])
          line(g, pal.ink, 0.018, [0.12, 0.05], [0.13, 0.3])
          for (const d of [-1, 1]) {
            const at = (r: number, k: number): Pt => [d * r, -0.02 - flap * r * 0.75 + k]
            curve(g, [[0, -0.04], at(0.34, -0.12), at(0.74, 0.02), at(0.6, 0.16), at(0.46, 0.1), at(0.32, 0.18), at(0.18, 0.1), [0, 0.06]], true)
            paint(g, pal.wood, pal.ink, 0.024)
            for (const r of [0.3, 0.46, 0.62]) line(g, pal.ink, 0.016, [d * 0.03, -0.02], at(r, 0.1))
          }
          oval(g, 0, 0.02, 0.15, 0.065)
          paint(g, pal.wash, pal.ink, 0.026)
        })
      },
    }),
    hammer,
    contraption<{ a: number; b: number }>({
      name: 'the mill wheel',
      on: ['RDR', 'RDRR'],
      make(_rng, on) {
        const p = new Path()
        p.to(-0.02, -0.02)
        const a = p.t
        p.along((f) => [0.02 + Math.sin(f * Math.PI) * 0.42, 0.5 - Math.cos(f * Math.PI) * 0.51], 0.95, 20)
        const b = p.t
        p.to(on.endsWith('RR') ? 1.5 : 0.5, 1)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal } = l
        const k = l.since(s.a)
        const d = s.b - s.a
        const turn = (k < d ? k / d : 1) * Math.PI
        beam(g, pal, [-0.14, 0.5], [-0.4, 1.46], 0.07)
        beam(g, pal, [-0.14, 0.5], [0.2, 1.46], 0.07)
        frame(g, -0.14, 0.5, turn, () => {
          for (let i = 0; i < 8; i++) frame(g, 0, 0, (i / 8) * TAU - Math.PI / 2 - 0.42, () => {
            line(g, pal.ink, 0.04, [0, 0], [0.42, 0])
            rect(g, 0.3, -0.035, 0.2, 0.07, pal.wood, pal.ink, 0.02)
          })
          for (const r of [0.33, 0.27]) { disc(g, 0, 0, r); paint(g, null, pal.ink, 0.026) }
          disc(g, 0, 0, 0.07)
          paint(g, pal.wood, pal.ink, 0.024)
        })
        const ex = l.at(1e9).x
        if (ex > 1) for (const d of [-0.12, 0.12]) beam(g, pal, [1, 1.27], [1 + d, 1.47], 0.05)
        beam(g, pal, [-0.1, 1.25], [ex, 1.25], 0.07)
      },
    }),
    lion,
  ],
  props: [
    {
      w: 2, h: 2, max: 1, of: 'Vitruvian',
      draw(g, pal) {
        // A man, or a clock.
        rect(g, 0.32, 0.36, 1.36, 1.36, null, pal.ink, 0.016)
        disc(g, 1, 0.98, 0.84)
        paint(g, null, pal.ink, 0.018)
        const joint = (a: Pt, b: Pt, w: number) => { line(g, pal.ink, w + 0.028, a, b); line(g, pal.wood, w, a, b) }
        for (const y of [0.62, 0.42]) for (const d of [-1, 1]) joint([1 + d * 0.12, 0.68], [1 + d * 0.66, y], 0.06)
        for (const [x, y] of [[0.14, 1.7], [0.42, 1.56]] as const) for (const d of [-1, 1]) joint([1 + d * 0.08, 1.12], [1 + d * x, y], 0.08)
        poly(g, [[0.84, 0.62], [1.16, 0.62], [1.1, 1.16], [0.9, 1.16]])
        paint(g, pal.wood, pal.ink, 0.022)
        disc(g, 1, 0.48, 0.11)
        paint(g, pal.wood, pal.ink, 0.022)
        for (let i = 0; i < 7; i++) line(g, pal.ink, 0.012, [0.9 + i * 0.033, 0.38], [0.87 + i * 0.04, 0.5])
        line(g, pal.ink, 0.012, [0.86, 0.86], [1.14, 0.86])
      },
    },
    {
      w: 2, h: 2, max: 1, of: 'aerial screw',
      draw(g, pal, rng) {
        // The aerial screw.
        for (let i = 0; i < 3; i++) {
          const y = 1.25 - i * 0.3
          const r = 0.74 - i * 0.16
          curve(g, [[1 - r, y], [1 - r * 0.5, y + 0.17], [1 + r * 0.5, y + 0.13], [1 + r, y - 0.08], [1 + r * 0.4, y - 0.2], [1, y - 0.14]])
          paint(g, pal.wood, pal.ink, 0.022)
          for (let k = 0; k < 9; k++) line(g, pal.ink, 0.01, [1, y - 0.16], [1 - r + (k / 8) * r * 2, y + 0.13 - Math.abs(k - 4) * 0.03])
        }
        line(g, pal.ink, 0.05, [1, 0.22], [1, 1.6])
        oval(g, 1, 1.64, 0.66, 0.13)
        paint(g, null, pal.ink, 0.024)
        for (const x of [0.5, 0.8, 1.2, 1.5]) line(g, pal.ink, 0.02, [x, 1.68], [1, 1.36])
        frame(g, 0.05, 0.02, 0, () => hand(g, pal, rng, 0.8, 2, 0.2))
      },
    },
    {
      w: 3, h: 1, max: 1,
      draw: (g, pal, rng, w) => hand(g, pal, rng, w, 4),
    },
    {
      w: 2, h: 1, max: 1,
      draw: (g, pal, rng, w) => hand(g, pal, rng, w, 4),
    },
    {
      w: 1, h: 1, max: 1,
      draw(g, pal) {
        const pts: Pt[] = Array.from({ length: 6 }, (_, i) => [0.5 + Math.cos((i / 6) * TAU + 0.3) * 0.36, 0.5 + Math.sin((i / 6) * TAU + 0.3) * 0.36])
        poly(g, pts)
        paint(g, pal.wood, pal.ink, 0.024)
        const inner: Pt[] = pts.filter((_, i) => i % 2).map(([x, y]) => [0.5 + (x - 0.5) * 0.55, 0.5 + (y - 0.5) * 0.55])
        poly(g, inner)
        paint(g, pal.ground, pal.ink, 0.018)
        inner.forEach((q, i) => { line(g, pal.ink, 0.014, q, pts[i * 2 + 1]); line(g, pal.ink, 0.014, q, pts[i * 2]); line(g, pal.ink, 0.014, q, pts[(i * 2 + 2) % 6]) })
      },
    },
    { w: 1, h: 1, max: 1, draw(g, pal) { gear(g, pal, 0.38, 0.42, 0.27, 9, 0.2); gear(g, pal, 0.74, 0.7, 0.17, 7, 0.5) } },
    { w: 1, h: 2, max: 1, draw: (g, pal, rng, w) => hand(g, pal, rng, w, 10) },
    {
      w: 3, h: 1, max: 1,
      draw(g, pal) {
        // A bridge with nothing in it to come undone: every beam is held down by the next.
        const at = (f: number): Pt => [0.16 + f * 2.68, 0.86 - Math.sin(f * Math.PI) * 0.56]
        for (const k of [0, 1]) for (let i = 0; i < 6; i++) {
          const a = at((i + k * 0.5) / 6.5)
          const b = at(Math.min(1, (i + 1.5 + k * 0.5) / 6.5))
          beam(g, pal, [a[0], a[1] + k * 0.035], [b[0], b[1] + k * 0.035], 0.055)
        }
        for (let i = 1; i < 7; i++) { const [x, y] = at(i / 6.9); disc(g, x, y + 0.045, 0.045); paint(g, pal.ground, pal.ink, 0.022) }
        for (const x of [0.08, 2.92]) for (let i = 0; i < 4; i++) line(g, pal.ink, 0.014, [x - 0.08 + i * 0.05, 0.98], [x - 0.02 + i * 0.05, 0.84])
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal) {
        // A very large hat with guns in it.
        for (let i = 0; i < 7; i++) { const x = 0.24 + i * 0.253; line(g, pal.ink, 0.075, [x, 0.72], [x + (i - 3) * 0.05, 0.84]); line(g, pal.wash, 0.035, [x, 0.72], [x + (i - 3) * 0.05, 0.84]) }
        oval(g, 1, 0.72, 0.84, 0.13)
        paint(g, pal.wood, pal.ink, 0.024)
        curve(g, [[0.16, 0.7], [0.6, 0.38], [0.9, 0.12], [1, 0.08], [1.1, 0.12], [1.4, 0.38], [1.84, 0.7], [1.4, 0.8], [1, 0.83], [0.6, 0.8]], true)
        paint(g, pal.wood, pal.ink, 0.026)
        for (let i = -4; i < 5; i++) { curve(g, [[1 + i * 0.02, 0.1], [1 + i * 0.1, 0.42], [1 + i * 0.19, 0.8 - Math.abs(i) * 0.02]]); paint(g, null, pal.ink, 0.012) }
        curve(g, [[0.52, 0.45], [1, 0.52], [1.48, 0.45]])
        paint(g, null, pal.ink, 0.016)
        for (const x of [0.9, 1.1]) rect(g, x - 0.03, 0.2, 0.06, 0.05, pal.dark)
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal) {
        // Water, getting round a plank. He drew it as if it were hair, and hair as if it were this.
        rect(g, 0.5, 0.1, 0.09, 0.44, pal.wood, pal.ink, 0.024)
        for (let k = 0; k < 7; k++) {
          const y = 0.14 + k * 0.1
          curve(g, [[0.02, y], [0.34, y + 0.01], [0.56, 0.56 + k * 0.045], [0.9, 0.62 + k * 0.05], [1.3, 0.5 + k * 0.07], [1.98, 0.46 + k * 0.08]])
          paint(g, null, pal.ink, 0.014)
        }
        for (const [x, y, r, d] of [[0.86, 0.36, 0.22, 1], [1.32, 0.3, 0.17, -1], [1.68, 0.26, 0.12, 1]] as const) for (const o of [0, 2.1, 4.2]) {
          const pts: Pt[] = []
          for (let i = 0; i <= 16; i++) { const q = r * (1 - i / 17); pts.push([x + Math.cos(o + d * i * 0.38) * q, y + Math.sin(o + d * i * 0.38) * q * 0.86]) }
          curve(g, pts)
          paint(g, null, pal.ink, 0.013)
        }
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal, rng) {
        // The star of Bethlehem, from life.
        for (let i = 0; i < 13; i++) {
          // Every blade goes out, and over, and some way round.
          const d = i % 2 ? 1 : -1
          const n = Math.floor(i / 2)
          const [ox, oy] = [0.5 + d * (0.46 - n * 0.05), 1.74 - n * 0.12]
          const up: Pt = [0.5 + d * (0.3 - n * 0.035), 1.44 - n * 0.1]
          curve(g, [[0.5 - 0.02, 1.76], [up[0] - 0.02, up[1] + 0.03], [ox, oy - 0.1], [ox - d * 0.03, oy + 0.03], [ox - d * 0.05, oy - 0.05], [up[0] + d * 0.02, up[1] + 0.12], [0.5 + 0.03, 1.77]], true)
          paint(g, i % 3 ? pal.wood : pal.wash, pal.ink, 0.017)
        }
        for (const [x, y, s] of [[0.3, 0.5, 1], [0.62, 0.26, 1.1], [0.8, 0.72, 0.9]] as const) {
          curve(g, [[0.5, 1.7], [0.48, 1.0], [x, y]])
          paint(g, null, pal.ink, 0.024)
          for (let i = 0; i < 6; i++) { oval(g, x + Math.cos((i / 6) * TAU) * 0.085 * s, y + Math.sin((i / 6) * TAU) * 0.085 * s, 0.075 * s, 0.03 * s, (i / 6) * TAU); paint(g, pal.ground, pal.ink, 0.016) }
          disc(g, x, y, 0.028 * s)
          paint(g, pal.ink)
        }
        frame(g, 0, 1.68, 0, () => hand(g, pal, rng, 1, 1, 0.14))
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal) {
        // Cats. He got as far as deciding that the smallest of them is a masterpiece.
        curve(g, [[0.08, 0.72], [0.14, 0.44], [0.4, 0.34], [0.66, 0.46], [0.72, 0.72], [0.5, 0.86], [0.22, 0.86]], true)
        paint(g, pal.wood, pal.ink, 0.024)
        curve(g, [[0.7, 0.7], [0.6, 0.84], [0.36, 0.84], [0.24, 0.74]])
        paint(g, null, pal.ink, 0.07)
        paint(g, null, pal.wood, 0.036)
        poly(g, [[0.12, 0.62], [0.13, 0.48], [0.22, 0.56], [0.32, 0.55], [0.4, 0.47], [0.42, 0.62], [0.36, 0.74], [0.26, 0.78], [0.16, 0.74]])
        paint(g, pal.wood, pal.ink, 0.022)
        for (const x of [0.2, 0.33]) line(g, pal.ink, 0.016, [x - 0.03, 0.66], [x + 0.03, 0.665])
        // And one who has seen something.
        curve(g, [[1.02, 0.86], [1.06, 0.5], [1.3, 0.24], [1.54, 0.34], [1.6, 0.6], [1.62, 0.86], [1.52, 0.86], [1.44, 0.64], [1.24, 0.66], [1.16, 0.86]], true)
        paint(g, pal.wood, pal.ink, 0.024)
        curve(g, [[1.06, 0.54], [0.9, 0.4], [0.94, 0.14], [1.04, 0.1]])
        paint(g, null, pal.ink, 0.075)
        paint(g, null, pal.wood, 0.04)
        poly(g, [[1.5, 0.3], [1.52, 0.12], [1.61, 0.22], [1.72, 0.22], [1.81, 0.13], [1.82, 0.32], [1.76, 0.46], [1.66, 0.5], [1.55, 0.45]])
        paint(g, pal.wood, pal.ink, 0.022)
        for (const x of [1.61, 1.73]) { disc(g, x, 0.31, 0.022); paint(g, pal.ink) }
        for (const d of [-1, 1]) for (const q of [0, 0.05]) line(g, pal.ink, 0.01, [1.67 + d * 0.04, 0.4], [1.67 + d * 0.2, 0.38 + q])
        for (let i = 0; i < 5; i++) line(g, pal.ink, 0.012, [1.18 + i * 0.07, 0.34 - i * 0.012], [1.16 + i * 0.07, 0.24 - i * 0.012])
        for (const [a, b] of [[0.02, 0.76], [0.94, 1.94]]) line(g, pal.ink, 0.016, [a, 0.9], [b, 0.9])
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal) {
        // Compasses, and what they have just done.
        for (const r of [0.34, 0.24]) { disc(g, 0.5, 1.5, r); paint(g, null, pal.ink, 0.013) }
        for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(0.5 + Math.cos((i / 6) * TAU) * 0.34, 1.5 + Math.sin((i / 6) * TAU) * 0.34, 0.34, (i / 6) * TAU + Math.PI * 0.667, (i / 6) * TAU + Math.PI * 1.333); paint(g, null, pal.ink, 0.013) }
        for (const [x, y] of [[0.5, 1.5], [0.84, 1.5]] as const) { poly(g, [[0.6, 0.28], [0.7, 0.28], [x + 0.02, y - 0.14], [x, y], [x - 0.02, y - 0.14]]); paint(g, pal.wood, pal.ink, 0.022) }
        curve(g, [[0.52, 0.86], [0.64, 0.92], [0.78, 0.86]])
        paint(g, null, pal.ink, 0.03)
        disc(g, 0.65, 0.26, 0.1)
        paint(g, pal.wash, pal.ink, 0.024)
        disc(g, 0.65, 0.26, 0.03)
        paint(g, pal.ink)
        rect(g, 0.61, 0.06, 0.08, 0.11, pal.wood, pal.ink, 0.02)
      },
    },
    {
      w: 2, h: 2, max: 1,
      draw(g, pal, rng) {
        // A horse, that was to have been in bronze, and seven metres high.
        for (const [a, b, c, w] of [[[0.62, 1.1], [0.5, 1.42], [0.66, 1.74], 0.12], [[0.8, 1.14], [0.8, 1.46], [0.98, 1.76], 0.13], [[1.3, 0.92], [1.62, 0.9], [1.6, 1.18], 0.1], [[1.24, 1.0], [1.5, 1.12], [1.42, 1.38], 0.1]] as [Pt, Pt, Pt, number][]) { line(g, pal.ink, w + 0.04, a, b, c); line(g, pal.wood, w, a, b, c) }
        curve(g, [[0.44, 1.02], [0.46, 0.74], [0.78, 0.7], [1.1, 0.6], [1.32, 0.36], [1.42, 0.22], [1.56, 0.26], [1.8, 0.5], [1.76, 0.6], [1.6, 0.56], [1.48, 0.62], [1.46, 0.9], [1.26, 1.12], [0.9, 1.2], [0.62, 1.26]], true)
        paint(g, pal.wood, pal.ink, 0.028)
        curve(g, [[0.46, 0.8], [0.22, 0.86], [0.2, 1.2], [0.1, 1.44]])
        paint(g, null, pal.ink, 0.07)
        for (let i = 0; i < 9; i++) { curve(g, [[1.4 - i * 0.045, 0.26 + i * 0.045], [1.26 - i * 0.045, 0.26 + i * 0.05], [1.18 - i * 0.05, 0.38 + i * 0.05]]); paint(g, null, pal.ink, 0.018) }
        poly(g, [[1.44, 0.24], [1.46, 0.08], [1.54, 0.24]])
        paint(g, pal.wood, pal.ink, 0.02)
        disc(g, 1.58, 0.36, 0.02)
        paint(g, pal.ink)
        for (let i = 0; i < 6; i++) { curve(g, [[0.56 + i * 0.1, 0.8], [0.6 + i * 0.1, 0.94], [0.56 + i * 0.1, 1.08]]); paint(g, null, pal.ink, 0.01) }
        line(g, pal.ink, 0.014, [0.3, 1.8], [1.4, 1.8])
        frame(g, 1.16, 1.42, 0, () => hand(g, pal, rng, 0.74, 2, 0.16))
      },
    },
  ],
}

/** The thread of the screw, half of it before the ball and half behind, moving up with it. */
function thread(g: G, pal: Pal, len: number, v: number, t: number, T: number, half: 'near' | 'far'): void {
  const pitch = (v * T) / Math.max(1, Math.round((v * T) / 0.62))
  const shift = (((v * t + pitch / 2) % pitch) + pitch) % pitch
  for (let u = shift - pitch; u < len + pitch; u += pitch) {
    const a: Pt = [u - 0.07, 0.31]
    const b: Pt = [u + 0.07 + (half === 'near' ? 0 : pitch * 0.4), -0.31]
    if (Math.min(a[0], b[0]) < 0 || Math.max(a[0], b[0]) > len) continue
    if (half === 'far') {
      g.globalAlpha *= 0.55
      curve(g, [b, [(a[0] + b[0]) / 2 + 0.03, 0], a])
      paint(g, null, pal.ink, 0.022)
      g.globalAlpha /= 0.55
    } else {
      curve(g, [a, [u + 0.05, 0.12], [u + 0.09, -0.12], b])
      paint(g, null, pal.ink, 0.075)
      paint(g, null, pal.wood, 0.04)
    }
  }
}
