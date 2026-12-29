import { cubic, shuttle, taper } from '../figures'
import { H, W } from '../atlas'
import { makeRng } from '../../../../../src/core/rng'
import { BALL, clouds, contraption, curve, disc, ends, even, exitOf, frame, glass, kick, line, oval, paint, Path, poly, ramp01, rect, row, runMarks, runOf, runPath, sliver, smooth, specks, TAU, V, type G, type Pal, type Pt, type Realm, type Rng, under } from '../kit'
import { hens } from '../small/middle'

/** Gold leaf, and what grows on it. Every branch comes round to where it began. */

/** A branch that curls: from (0,0) out to a whorl of `turns`, `r` across. */
function whorl(g: G, pal: Pal, x: number, y: number, r: number, turns: number, a: number, w: number, d: 1 | -1 = 1): void {
  const pts: Pt[] = []
  const n = Math.ceil(turns * 18)
  for (let i = 0; i <= n; i++) {
    const f = i / n
    const q = r * (0.08 + 0.92 * f)
    const t = a + d * f * turns * TAU
    pts.push([x + Math.cos(t) * q, y + Math.sin(t) * q])
  }
  gilt(g, pal, pts, w)
}
/** A gold line: dark under it, bright along it. */
function gilt(g: G, pal: Pal, pts: Pt[], w: number): void {
  g.lineCap = 'round'
  g.lineJoin = 'round'
  curve(g, pts)
  paint(g, null, pal.umber, w * 1.7)
  paint(g, null, pal.gold, w)
  g.save()
  g.translate(-w * 0.14, -w * 0.18)
  paint(g, null, pal.lit, w * 0.28)
  g.restore()
}
/** On from a point the way it is going, and round to one side of that: a whorl from the outside in. */
const curl = ([x, y]: Pt, way: number, r: number, turns: number, d: 1 | -1): Pt[] => {
  const n = Math.ceil(turns * 18)
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const t = way + d * ((i / n) * turns * TAU - Math.PI / 2)
    const q = r * (1 - 0.92 * (i / n))
    return [x - Math.sin(way) * r * d + Math.cos(t) * q, y + Math.cos(way) * r * d + Math.sin(t) * q]
  })
}
/** Limbs of one tree: each from as thick as it sets out to as thin as it stops, and one line round the lot of them. */
function grown(g: G, pal: Pal, limbs: [Pt[], number, number][]): void {
  g.lineCap = 'round'
  g.lineJoin = 'round'
  const on = limbs.map(([pts, a, b]) => { const at = even(pts, 6); return { at, w: (f: number) => a + (b - a) * f, n: Math.max(16, pts.length * 3) } })
  for (const [k, ink] of [[0.7, pal.umber], [0, pal.gold]] as const) for (const { at, w, n } of on) {
    const wide = (f: number) => w(f) + Math.min(w(f), 0.24) * k
    taper(g, at, wide, n)
    paint(g, ink)
    for (const f of [0, 1]) { disc(g, ...at(f), wide(f) / 2); paint(g, ink) }
  }
  for (const { at, w, n } of on) {
    curve(g, Array.from({ length: n + 1 }, (_, i): Pt => { const [x, y] = at(i / n); return [x - w(i / n) * 0.14, y - w(i / n) * 0.18] }))
    paint(g, null, pal.lit, Math.min(0.055, (w(0) + w(1)) * 0.14))
  }
}
/** The rail itself, under a ball at 0: square at the end where the track goes on with it, and round where it stops. */
function rail(g: G, pal: Pal, pts: Pt[], stop?: 'head' | 'tail' | 'both'): void {
  g.lineCap = 'butt'
  if (stop && stop !== 'tail') { disc(g, ...pts[0], 0.065); paint(g, pal.umber) }
  if (stop && stop !== 'head') { disc(g, ...pts[pts.length - 1], 0.065); paint(g, pal.umber) }
  curve(g, pts)
  paint(g, null, pal.umber, 0.13)
  // Lap the gold over the joint, so the dark line stays along the edges.
  g.lineCap = 'round'
  paint(g, null, pal.gold, 0.08)
  const glint = pts.map(([x, y]): Pt => [x, y - 0.015])
  const last = glint.length - 1
  const lap = Math.sign(glint[last][0] - glint[0][0]) * 0.03
  if (!stop || stop === 'tail') glint[0][0] -= lap
  if (!stop || stop === 'head') glint[last][0] += lap
  curve(g, glint)
  paint(g, null, pal.lit, 0.02)
}
function eye(g: G, pal: Pal, x: number, y: number, s: number, open: number, look: number): void {
  frame(g, x, y, 0, () => {
    curve(g, [[-0.26, 0], [0, -0.13 * open - 0.01], [0.26, 0], [0, 0.13 * open + 0.01]], true)
    paint(g, pal.ivory, pal.dark, 0.03)
    if (open > 0.12) {
      g.save()
      g.clip()
      disc(g, look * 0.1, 0, 0.09)
      paint(g, pal.dark)
      disc(g, look * 0.1, 0, 0.04)
      paint(g, pal.gold)
      g.restore()
    }
  }, s)
}
/** The cloth of a robe: a mosaic, clipped to a shape. */
function mosaic(g: G, pal: Pal, rng: Rng, x: number, y: number, w: number, h: number, kind: 'square' | 'round', shape: () => void, k = 0.13): void {
  g.save()
  shape()
  paint(g, kind === 'square' ? pal.gold : pal.amber)
  shape()
  g.clip()
  if (kind === 'square') {
    for (let b = y; b < y + h; b += k) for (let a = x; a < x + w; a += k * 0.62) if (rng.bool(0.8)) rect(g, a, b, k * rng.pick([0.4, 0.55]), k * rng.pick([0.6, 0.9]), rng.pick([pal.dark, pal.ivory, pal.lit, pal.dark, pal.umber, pal.rust]))
  } else {
    for (let i = 0; i < (w * h) / (k * k * 0.9); i++) {
      const a = x + rng.next() * w
      const b = y + rng.next() * h
      const r = k * rng.range(0.3, 0.62)
      for (const [f, q] of [[pal[rng.pick(['rust', 'green', 'ivory', 'violet', 'gold'])], 1], [pal.lit, 0.62], [pal[rng.pick(['rust', 'dark', 'green'])], 0.34]] as const) { disc(g, a, b, r * q); paint(g, f) }
    }
  }
  g.restore()
  shape()
  paint(g, null, pal.umber, 0.03)
}
function face(g: G, pal: Pal, x: number, y: number, s: number, tip: number, hair: string): void {
  frame(g, x, y, tip, () => {
    curve(g, [[-0.19, 0.02], [-0.17, -0.18], [0, -0.26], [0.17, -0.18], [0.19, 0.02], [0.1, -0.02], [-0.1, -0.02]], true)
    paint(g, hair)
    oval(g, 0, 0, 0.125, 0.16)
    paint(g, pal.skin)
    for (const e of [-0.055, 0.055]) line(g, pal.dark, 0.016, [e - 0.03, -0.02], [e, -0.008], [e + 0.03, -0.02])
    line(g, pal.dark, 0.01, [0, 0], [-0.012, 0.045])
    line(g, pal.rust, 0.026, [-0.022, 0.09], [0.022, 0.09])
    for (const e of [-0.08, 0.08]) { disc(g, e, 0.05, 0.026); paint(g, 'rgba(214,110,80,0.4)') }
    for (let i = 0; i < 5; i++) { disc(g, -0.15 + i * 0.075, -0.15 - Math.sin((i / 4) * Math.PI) * 0.07, 0.03); paint(g, [pal.ivory, pal.rust, pal.lit, pal.violet, pal.ivory][i]) }
  }, s)
}

/** How far under the way a small whorl's middle is, where a ball rolls over the top of it. */
const CROWN = 0.4
/** Drops of gold: each has a line of its own to come down, and its own pace, and they do not set out together. */
const RAIN = ((rng: Rng) => Array.from({ length: 22 }, (_, i) => ({ x: -0.42 + ((((i * 7) % 22) + 0.5) / 22) * 0.84, from: rng.next(), v: rng.range(0.35, 0.65) })))(makeRng('rain'))

/* ------------------------------------------------------------------ the water serpents */

/** How long a wave of them is, how high, and how wide a body: a ball goes along in the eye between two. */
const [LONG, HIGH, BODY] = [2.2, 0.355, 0.24]
const [HEAD, TAIL] = [4.3, -0.3]
/** Where the back of one of them is at `x`, `turns` waves in. */
const coil = (x: number, turns: number, d: 1 | -1): number => d * HIGH * Math.cos(((x - TAIL) / LONG - turns) * TAU)
const serpents = contraption<{ on: number }>({
  name: 'the water serpents',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, 1)],
  leans: () => [[-1, 0], [5, 0]],
  make() {
    const p = new Path().to(TAIL, 0)
    const on = p.t
    p.to(HEAD - 0.02, 0, LONG / 2).to(4.5, 0)
    return { path: p, s: { on } }
  },
  draw(l, s) {
    const { g, pal } = l
    const turns = l.since(s.on) / 2
    const part = (d: 1 | -1, from: number, to: number) => {
      // It comes to a point at one end, and at the other there is a head.
      const at = (x: number): Pt => [x, coil(x, turns, d)]
      const w = (x: number) => { const f = (x - TAIL) / (HEAD - TAIL); const q = d > 0 ? f : 1 - f; return BODY * Math.min(1, 0.08 + q * 3) }
      const steps = Math.max(4, Math.ceil((to - from) / 0.045))
      const L: Pt[] = []
      const R: Pt[] = []
      for (let i = 0; i <= steps; i++) {
        const x = from + ((to - from) * i) / steps
        const [, y] = at(x)
        const a = Math.atan2(at(x + 0.02)[1] - at(x - 0.02)[1], 0.04)
        const q = w(x) / 2
        L.push([x + Math.sin(a) * q, y - Math.cos(a) * q])
        R.unshift([x - Math.sin(a) * q, y + Math.cos(a) * q])
      }
      poly(g, [...L, ...R])
      paint(g, d > 0 ? pal.gold : pal.amber)
      line(g, pal.umber, 0.035, ...L)
      line(g, pal.umber, 0.035, ...R)
      // Scales, and each is a flower or an eye.
      for (let x = Math.ceil((Math.max(TAIL, from - 0.09) - TAIL) / 0.17) * 0.17 + TAIL; x < Math.min(HEAD, to + 0.09); x += 0.17) {
        const i = Math.round((x - TAIL) / 0.17)
        const [, y] = at(x)
        const r = w(x) * 0.33
        if (r < 0.03) continue
        disc(g, x, y, r)
        paint(g, d > 0 ? [pal.rust, pal.dark, pal.green][i % 3] : [pal.ivory, pal.violet, pal.dark][i % 3], pal.umber, 0.012)
        disc(g, x, y, r * 0.5)
        paint(g, i % 2 ? pal.lit : pal.ivory)
      }
    }
    const head = (d: 1 | -1) => {
      const x = d > 0 ? HEAD : TAIL
      frame(g, x, coil(x, turns, d), Math.atan2(coil(x + 0.05, turns, d) - coil(x - 0.05, turns, d), 0.1) * 0.7, () => {
        const flick = Math.max(0, Math.sin(l.clock * 5 + d) - 0.4) * 0.3
        for (const e of [-1, 1]) line(g, pal.rust, 0.022, [0.3, 0.02], [0.36 + flick * 0.6, 0.02], [0.42 + flick, 0.02 + e * 0.05])
        curve(g, [[-0.12, -0.13], [0.1, -0.2], [0.32, -0.07], [0.34, 0.05], [0.12, 0.16], [-0.12, 0.12]], true)
        paint(g, d > 0 ? pal.gold : pal.amber, pal.umber, 0.035)
        for (const [u, v] of [[-0.02, -0.1], [-0.02, 0.05], [0.09, 0.08]]) { disc(g, u, v, 0.03); paint(g, pal.rust) }
        eye(g, pal, 0.13, -0.05, 0.34, 0.95, 0.5)
      }, d, 1)
    }
    part(-1, TAIL, HEAD)
    part(1, TAIL, HEAD)
    // Over, then under: every other crossing is the other way about.
    for (let k = -2; k < 12; k++) {
      const x = TAIL + LONG * (k / 2 + 0.25 + turns)
      if (k % 2 && x > TAIL + 0.3 && x < HEAD - 0.3) part(-1, x - 0.24, x + 0.24)
    }
    head(-1)
    head(1)
  },
})

/* ------------------------------------------------------------------ the lady with the fan */

/** Where it is held, how long it is, and how far down it goes at the ends. */
const [HOLD, SPAN, DIP]: [Pt, number, number] = [[2, 0.4], 1.6, 0.224]
const lady = contraption<{ on: number; off: number }>({
  name: 'the lady with the fan',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(5, 1)],
  make() {
    const r = SPAN + 0.2
    const p = new Path().to(HOLD[0] - Math.cos(DIP) * r, 0)
    const on = p.t
    p.along((f) => { const a = Math.PI + DIP + smooth(f) * (Math.PI - DIP * 2); return [HOLD[0] + Math.cos(a) * r, HOLD[1] + Math.sin(a) * r] }, 1.2, 44)
    const off = p.t
    p.to(4.5, 0)
    return { path: p, s: { on, off } }
  },
  draw(l, s) {
    const { g, pal } = l
    const [x, y] = HOLD
    const k = l.since(s.on)
    const d = s.off - s.on
    const f = k < d ? smooth(k / d) : 1 - smooth(ramp01(k, d + 0.06, 1.94))
    rail(g, pal, [[-0.5, 0.24], [x - SPAN - 0.16, 0.24]], 'tail')
    rail(g, pal, [[x + SPAN + 0.16, 0.24], [4.5, 0.24]], 'head')
    // A halo, her hair, and a robe that is most of the picture.
    disc(g, x, -0.6, 0.86)
    paint(g, pal.gold, pal.umber, 0.03)
    for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; disc(g, x + Math.cos(a) * 0.75, -0.6 + Math.sin(a) * 0.75, 0.05); paint(g, [pal.ivory, pal.rust, pal.lit][i % 3], pal.umber, 0.01) }
    mosaic(g, pal, makeDice(3), 0.7, 0.1, 2.6, 1.36, 'round', () => curve(g, [[0.72, 1.4], [0.98, 0.72], [1.5, 0.24], [x, 0.14], [2.5, 0.24], [3.02, 0.72], [3.28, 1.4]], true), 0.24)
    mosaic(g, pal, makeDice(4), 1.7, 0.1, 0.6, 1.36, 'square', () => poly(g, [[1.8, 0.16], [2.2, 0.16], [2.3, 1.4], [1.7, 1.4]]), 0.2)
    poly(g, [[1.86, -0.3], [2.14, -0.3], [2.2, 0.2], [2, 0.36], [1.8, 0.2]])
    paint(g, pal.skin, pal.umber, 0.02)
    g.lineCap = 'butt'
    for (let i = 0; i < 3; i++) line(g, i % 2 ? pal.dark : pal.lit, 0.05, [1.85 - i * 0.006, -0.16 + i * 0.05], [2.15 + i * 0.006, -0.16 + i * 0.05])
    g.lineCap = 'round'
    face(g, pal, x, -0.6, 1.95, 0.1 - f * 0.2, pal.dark)
    // The arm it is held up with.
    const arm = even([[2.5, 0.3], [2.7, 0.6], [2.66, 0.86], [2.4, 0.84], [x + 0.04, y + 0.06]])
    line(g, pal.umber, 0.17, arm(0.8), arm(1))
    line(g, pal.skin, 0.13, arm(0.8), arm(1))
    mosaic(g, pal, makeDice(6), 2.1, 0.2, 0.8, 0.9, 'square', () => taper(g, (q) => arm(q * 0.86), (q) => Math.sqrt(Math.min(1, q * 3 + 0.1)) * 0.24 - q * 0.03, 20), 0.15)
    // The fan. It opens with the ball on the last rib, and is shut again before the next.
    const from = Math.PI + DIP - 0.09
    const to = Math.PI + DIP + f * (Math.PI - DIP * 2)
    const N = 13
    const rib = (i: number) => from + ((to - from) * i) / N
    const at = (a: number, r: number): Pt => [x + Math.cos(a) * r, y + Math.sin(a) * r]
    for (let i = 0; i < N; i++) {
      const [a, b] = [rib(i), rib(i + 1)]
      const leaf = (r0: number, r1: number) => { g.beginPath(); g.arc(x, y, r1, a, b); g.arc(x, y, r0, b, a, true); g.closePath() }
      leaf(0.5, SPAN - 0.02)
      paint(g, i % 2 ? pal.ivory : pal.lit)
      leaf(1.34, SPAN - 0.02)
      paint(g, i % 2 ? pal.rust : pal.dark)
      leaf(0.5, 0.64)
      paint(g, i % 2 ? pal.green : pal.violet)
      const m = (a + b) / 2
      const wide = Math.min(1, ((b - a) * 1.1) / 0.2)
      for (const [r, q, ink] of [[1.12, 0.092, pal.rust], [0.88, 0.07, pal.green]] as const) {
        frame(g, ...at(m, r), m + Math.PI / 2, () => { oval(g, 0, 0, q * wide, q); paint(g, i % 2 ? ink : pal.violet); oval(g, 0, 0, q * 0.5 * wide, q * 0.5); paint(g, pal.lit) })
      }
      frame(g, ...at(m, 1.47), m + Math.PI / 2, () => { poly(g, [[0, -0.07], [0.06 * wide, 0.05], [-0.06 * wide, 0.05]]); paint(g, pal.gold) })
      line(g, pal.umber, 0.03, at(a, 0.08), at(a, SPAN))
    }
    line(g, pal.umber, 0.085, at(to, 0.05), at(to, SPAN + 0.02))
    line(g, pal.gold, 0.05, at(to, 0.05), at(to, SPAN + 0.02))
    // Two curls at the end of it, to hold on with.
    for (const e of [-1, 1] as const) gilt(g, pal, [at(to, SPAN - 0.04), ...curl(at(to, SPAN + 0.03), to, 0.085, 1.3, e)], 0.03)
    // Her hand, round the end of it.
    oval(g, x, y + 0.03, 0.15, 0.11)
    paint(g, pal.skin, pal.umber, 0.022)
    for (let i = 0; i < 4; i++) line(g, pal.umber, 0.014, [x - 0.08 + i * 0.05, y - 0.04], [x - 0.08 + i * 0.05, y + 0.08])
    disc(g, x + 0.08, y + 0.03, 0.028)
    paint(g, pal.rust, pal.umber, 0.01)
  },
})

/* ------------------------------------------------------------------ the kithara */

/** The strings, and how far up and down they go; and how far a ball leans on one before it has to give. */
const STRINGS = Array.from({ length: 7 }, (_, i) => 1.27 + i * 0.28)
const [YOKE, BRIDGE, LEAN] = [-1.34, 0.72, 0.21]
const PLUCK = 0.27
/** Somebody has to hold it. It does the playing. */
const kithara = contraption<{ at: number[] }>({
  name: 'the kithara',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(5, 1)],
  make() {
    const p = new Path().to(STRINGS[0] - BALL, 0)
    const at: number[] = []
    for (const x of STRINGS) {
      p.to(x - BALL, 0, 2.4)
      at.push(p.t)
      p.in(x - BALL + LEAN, 0, PLUCK, 'out')
    }
    p.to(3.4, 0, 2.2).to(4.5, 0)
    return { path: p, s: { at } }
  },
  draw(l, s) {
    const { g, pal } = l
    // Whoever has the holding of it: a robe to the ground, and her head down to hear.
    mosaic(g, pal, makeDice(11), 2.9, -0.8, 1.6, 2.3, 'round', () => curve(g, [[3.3, -0.62], [3.62, -0.78], [3.96, -0.6], [4.16, 0.1], [4.38, 1.34], [2.98, 1.36], [3.14, 0.7], [3.16, -0.1]], true), 0.25)
    mosaic(g, pal, makeDice(12), 3.42, -0.7, 0.42, 2.2, 'square', () => poly(g, [[3.5, -0.62], [3.72, -0.66], [3.89, 1.35], [3.44, 1.36]]), 0.17)
    const hum = Math.sin(l.clock * 1.4) * 0.02
    curve(g, [[3.18, -1.5], [3.44, -1.86], [3.86, -1.74], [4.02, -1.3], [3.96, -0.8], [4.08, -0.36], [3.86, -0.3], [3.74, -0.72], [3.5, -0.86]], true)
    paint(g, pal.dark, pal.umber, 0.03)
    for (let i = 0; i < 5; i++) { const q = i * 0.11; curve(g, [[3.46 + q * 0.5, -1.74 + q * 0.3], [3.84 + q * 0.2, -1.3], [3.8 + q * 0.4, -0.7], [3.84 + q * 0.4, -0.4]]); paint(g, null, i % 2 ? pal.rust : pal.umber, 0.018) }
    curve(g, [[3.34, -1.16], [3.42, -0.96], [3.44, -0.76], [3.36, -0.66], [3.6, -0.5], [3.8, -0.68], [3.66, -0.8], [3.62, -1.0], [3.6, -1.2]], true)
    paint(g, pal.skin, pal.umber, 0.018)
    // It is dark between its arms, so that the strings show.
    const side = (d: 1 | -1) => ([[1, 0.74], [1.2, 0.3], [1.02, -0.36], [0.98, -0.9], [1.14, -1.4]] as const).map(([u, y]): Pt => [2.05 + d * u, y])
    poly(g, [...side(-1), ...side(1).reverse()])
    paint(g, pal.dark)
    for (let i = 0; i < 26; i++) { const [x, y] = [1.12 + ((i * 0.618) % 1) * 1.86, YOKE + 0.12 + ((i * 0.37) % 1) * 1.8]; disc(g, x, y, 0.014 + (i % 3) * 0.008); paint(g, [pal.amber, pal.umber, pal.gold][i % 3]) }
    // The strings, each doing whatever was last done to it.
    for (const [i, x] of STRINGS.entries()) {
      const k = l.since(s.at[i])
      const w = 0.03 - i * 0.002
      if (k < PLUCK) {
        const bx = l.at(s.at[i] + k).x
        const pts: Pt[] = [[x, YOKE], [bx + BALL * 0.92, -0.08], [bx + BALL, 0], [bx + BALL * 0.92, 0.08], [x, BRIDGE]]
        line(g, pal.lit, w, ...pts)
      } else {
        const t = k - PLUCK
        const wide = 0.17 * Math.exp(-t * 3.2)
        const bow = (q: number): Pt[] => [0, 0.17, 0.33, 0.5, 0.67, 0.83, 1].map((f): Pt => [x + Math.sin(f * Math.PI) * q, YOKE + (BRIDGE - YOKE) * f])
        curve(g, bow(wide * Math.cos(t * 46)))
        paint(g, null, pal.lit, w)
      }
    }
    // The arms, and the box they stand in, with an eye at each end.
    for (const d of [-1, 1] as const) grown(g, pal, [[[...side(d), ...curl([2.05 + d * 1.16, -1.72], -Math.PI / 2, 0.18, 1.5, d > 0 ? -1 : 1)], 0.12, 0.035]])
    curve(g, [[0.86, 0.62], [1.5, 0.7], [2.05, 0.68], [2.6, 0.7], [3.24, 0.62], [3.16, 1.08], [2.8, 1.44], [2.05, 1.38], [1.3, 1.44], [0.94, 1.08]], true)
    paint(g, pal.gold, pal.umber, 0.045)
    for (const d of [-1, 1]) { eye(g, pal, 2.05 + d * 0.62, 1.04, 0.92, 0.9 + 0.1 * Math.sin(l.clock * 0.9), Math.sin(l.clock * 0.6)); whorl(g, pal, 2.05 + d * 0.94, 1.02, 0.12, 1.4, d > 0 ? 0 : Math.PI, 0.026, d as 1 | -1) }
    disc(g, 2.05, 1.1, 0.16)
    paint(g, pal.dark, pal.lit, 0.03)
    // What a ball rolls on goes by in front of it all.
    rail(g, pal, [[-0.5, 0.24], [4.5, 0.24]])
    // The bar across the top, and for every string a peg and a pin.
    gilt(g, pal, [[0.72, YOKE], [2.05, YOKE - 0.02], [3.38, YOKE]], 0.1)
    for (const [i, x] of STRINGS.entries()) {
      const k = l.since(s.at[i] + PLUCK)
      disc(g, x, YOKE - 0.01, 0.055 + kick(k, 0.05, 0.4) * 0.02)
      paint(g, [pal.ivory, pal.rust, pal.green][i % 3], pal.umber, 0.018)
      disc(g, x, BRIDGE - 0.035, 0.034)
      paint(g, [pal.rust, pal.ivory, pal.dark][i % 3], pal.umber, 0.01)
    }
    // Her face, and the hand she has round the arm of it.
    face(g, pal, 3.4, -1.3 + hum, 1.6, -0.42, pal.dark)
    const arm = even([[3.92, -0.5], [3.84, -0.26], [3.62, -0.16], [3.38, -0.38], [3.13, -0.69]])
    taper(g, (f) => arm(0.3 + f * 0.7), (f) => 0.17 - f * 0.06, 20)
    paint(g, pal.skin, pal.umber, 0.03)
    taper(g, (f) => arm(f * 0.42), (f) => Math.sqrt(Math.min(1, f * 3 + 0.1)) * 0.23, 24)
    paint(g, pal.amber, pal.umber, 0.03)
    for (const [w, r, ink] of [[0.064, 0.082, pal.umber], [0.042, 0.068, pal.skin]] as const) {
      disc(g, 3.115, -0.715, r)
      paint(g, ink)
      for (let i = 0; i < 4; i++) line(g, ink, w, [3.1, -0.79 + i * 0.05], [2.99, -0.8 + i * 0.053])
    }
    line(g, pal.skin, 0.1, arm(0.92), arm(1))
    for (const f of [0, 0.5, 1]) { disc(g, 3.44 - f * 0.12, -0.33 - f * 0.13, 0.03); paint(g, pal.lit, pal.umber, 0.01) }
  },
})

const LEFT: Pt = [0.75, -1.34]
const RIGHT: Pt = [2.25, -1.34]
const WHEEL = 0.66

/** From her wrist, round under, and up: 0 is as low as it will put its head, and 1 is as high. */
const wound = (f: number): ((q: number) => Pt) => {
  const m = (a: number, b: number) => a + (b - a) * f
  return cubic([0.6, 0.5], [m(0.3, 0.24), m(1.72, 1.16)], [m(-0.7, -0.44), m(1.24, 0.42)], [m(-0.04, 0.02), 0.27 - f])
}

export const klimt: Realm = {
  id: 'klimt',
  school: 'Oil and gold leaf on canvas',
  names: [['The Tree of', 'Portrait of', 'Expectation,', 'The Hour of'], ['One Ball, Reclining', 'the Whorl', 'Fulfilment', 'Many Eyes', 'a Lady with a Ball', 'the Gilded Loop']],
  pals: [
    { ground: '#a97f2c', ink: '#2c2010', gold: '#d9a93a', lit: '#fbe391', umber: '#4a3312', amber: '#c98f2c', dark: '#231a12', ivory: '#f6ecd2', rust: '#b8452a', green: '#5c7a3c', violet: '#7a4f8a', skin: '#f3d9c0', deep: '#231a12', glow: '#fbe391' },
    { ground: '#6f5a2c', ink: '#1c160c', gold: '#cf9f38', lit: '#f8dd8a', umber: '#33260f', amber: '#a9782a', dark: '#171210', ivory: '#efe4c8', rust: '#c2542c', green: '#4f7050', violet: '#85507a', skin: '#efd2b8', deep: '#b8452a', glow: '#fbe391' },
    { ground: '#c9a657', ink: '#33260f', gold: '#e6bd52', lit: '#fff0b0', umber: '#5d4218', amber: '#d9a440', dark: '#2a1f14', ivory: '#fdf5df', rust: '#b04a34', green: '#7a8f4c', violet: '#8f629c', skin: '#f6dcc6', deep: '#5c7a3c', glow: '#fdf5df' },
  ],
  ring: { fill: '#d9a93a', ink: '#33260f', lw: 0.045, bead: '#f6ecd2', n: 26 },
  // The one thing in it that is not gold, but for a thread.
  ball: (g, b, pal) => glass(g, b, pal.umber, 0.022, sliver(pal.lit, 0.09)),
  ground(g, pal, rng) {
    rect(g, 0, 0, W, H, pal.ground)
    // Leaf, laid square by square.
    for (let y = 0; y < H * 2; y++) for (let x = 0; x < W * 2; x++) {
      g.globalAlpha = rng.range(0, 0.15)
      rect(g, x / 2, y / 2, 0.505, 0.505, rng.bool() ? pal.lit : pal.umber)
    }
    g.globalAlpha = 1
    clouds(g, rng, W, H, pal.umber, pal.lit, 0.2, [[4, 1]])
    specks(g, rng, W, H, 220, [0.007, 0.018], [pal.lit, '#fff6cf', pal.umber], 0.6)
  },
  track(g, pal, run, rng) {
    for (const { run: part, side } of under(run)) {
      const low = (x: number, y: number, a: number, d: number): Pt => [x - Math.sin(a) * 0.39 * d, y + Math.cos(a) * 0.39 * d]
      const taken: Pt[] = []
      // Round at the ends.
      ends(part, (x, y, a, end) => {
        taken.push(low(x, y, a, side * end))
        frame(g, x, y, a, () => { for (const [r, ink] of [[0.065, pal.umber], [0.04, pal.gold]] as const) { disc(g, 0, 0.24, r); paint(g, ink) } }, 1, side * end)
      })
      // Curls hang from it: each leaves from behind it, the way the ball goes, and comes round under it.
      runMarks(part, 0.5, (x, y, a, i) => {
        const at = low(x, y, a, side)
        // There is no room for more than one of them on the inside of a bend, or for any right at an end.
        if (rng.bool(0.25) || taken.some((p) => Math.hypot(p[0] - at[0], p[1] - at[1]) < 0.4)) return
        taken.push(at)
        frame(g, x, y, a, () => gilt(g, pal, [[-0.14, 0.24], [-0.05, 0.26], ...curl([0.03, 0.285], 0.35, 0.115 + (i % 3) * 0.012, 1.4, 1)], 0.028), 1, side)
      })
      g.lineCap = 'butt'
      runPath(g, part, 0.24 * side)
      paint(g, null, pal.umber, 0.13)
      paint(g, null, pal.gold, 0.08)
      runPath(g, part, 0.225 * side)
      paint(g, null, pal.lit, 0.02)
    }
  },
  kit: [
    contraption<{ a: number; b: number; c: number; d: number }>({
      name: 'the tree of life',
      big: true,
      firm: true,
      on: ['RUURRRDDR'],
      clear: () => [[1, -1], [2, -1], [1, 0], [2, 0]],
      make() {
        const p = new Path()
        p.through([[-0.24, -0.02], [-0.04, -0.16], [0.05, -0.5], [0.07, -0.95]], 1.9).to(LEFT[0] - WHEEL, LEFT[1], 2.2)
        const a = p.t
        // Each whorl turns three quarters of the way round to a beat, with two ends to it: one for this ball, one for the next.
        p.round(LEFT[0], LEFT[1], WHEEL, Math.PI, Math.PI * 3.5, 5 / 3)
        const b = p.t
        p.through([[1.1, -2.06], [1.5, -2.1], [1.9, -2.06], [RIGHT[0], RIGHT[1] - WHEEL]], 2.4)
        const c = p.t
        p.round(RIGHT[0], RIGHT[1], WHEEL, -Math.PI / 2, Math.PI * 2, 5 / 3)
        const d = p.t
        p.through([[2.93, -0.95], [2.96, -0.5], [3.05, -0.16], [3.24, -0.02], [3.5, 0]], 2.2)
        return { path: p, s: { a, b, c, d } }
      },
      draw(l, s) {
        const { g, pal } = l
        // Roots, bole, and the two boughs of it.
        const mirror = (pts: Pt[]) => pts.map(([x, y]): Pt => [3 - x, y])
        const twig: Pt[] = [[1.5, -0.2], [1.12, -0.47], ...curl([0.84, -0.46], 3.3, 0.27, 1.9, -1)]
        const bough: Pt[] = [[1.5, 0.1], [1.5, -0.4], [1.4, -0.9], [1.12, -1.2], LEFT]
        const root = (x: number): Pt[] => [[1.5, -0.1], [(x + 1.5) / 2, 0.34], [x, 0.5]]
        grown(g, pal, [[twig, 0.1, 0.035], [mirror(twig), 0.1, 0.035], [[[1.5, -0.6], [1.47, -1.2], [1.5, -1.86]], 0.15, 0.08], [root(0.86), 0.2, 0.08], [root(2.14), 0.2, 0.08], [root(1.14), 0.24, 0.13], [root(1.86), 0.24, 0.13], [bough, 0.26, 0.22], [mirror(bough), 0.26, 0.22]])
        // The way in and the way out, and the way over between.
        rail(g, pal, [[-0.5, 0.24], [-0.1, 0.18], [0.24, -0.1], [0.32, -0.6], [0.3, -0.95]], 'tail')
        rail(g, pal, mirror([[-0.5, 0.24], [-0.1, 0.18], [0.24, -0.1], [0.32, -0.6], [0.3, -0.95]]), 'tail')
        rail(g, pal, [[LEFT[0] + 0.3, -1.865], [1.5, -1.865], [RIGHT[0] - 0.3, -1.865]], 'both')
        const ends = (c: Pt, a: number) => {
          for (const h of [0, Math.PI]) {
            const pts: Pt[] = []
            for (let i = 0; i <= 30; i++) { const f = i / 30; const q = 0.05 + (WHEEL + 0.2) * f; const th = a + h - (1 - f) * 3.6 + 0.34; pts.push([c[0] + Math.cos(th) * q, c[1] + Math.sin(th) * q]) }
            gilt(g, pal, pts, 0.075)
            // A leaf at the end of it, curled back to hold on.
            const th = a + h
            for (const [o, r] of [[0.34, 0.25], [0.2, 0.217], [0.05, 0.181], [-0.12, 0.14]] as const) { disc(g, c[0] + Math.cos(th + o) * (WHEEL + r), c[1] + Math.sin(th + o) * (WHEEL + r), 0.05); paint(g, o > 0.1 ? pal.rust : pal.ivory, pal.umber, 0.014) }
          }
          disc(g, ...c, 0.13)
          paint(g, pal.rust, pal.umber, 0.024)
          disc(g, ...c, 0.07)
          paint(g, pal.lit)
        }
        const blink = (n: number) => { const k = (l.clock * 0.31 + n * 0.37) % 1; return k < 0.06 ? Math.abs(k - 0.03) / 0.03 : 0.95 }
        ;[[1.5, 0.12, 0.62], [1.13, -0.46, 0.36], [1.87, -0.46, 0.36], [1.26, -1.07, 0.3], [1.74, -1.07, 0.3]].forEach(([x, y, k], i) => eye(g, pal, x, y, k, blink(i), Math.sin(l.clock * 0.8)))
        ends(LEFT, Math.PI + l.since(s.a) * Math.PI * 1.5)
        ends(RIGHT, -Math.PI / 2 + l.since(s.c) * Math.PI * 1.5)
      },
    }),
    serpents,
    kithara,
    lady,
    contraption<{ a: number; b: number; x: number[] }>({
      name: 'the whorls',
      weight: 1.8,
      on: ['RRR', 'RRRR'],
      spills: (on) => row(runOf(on), 1),
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        // A row of them, close enough that it goes from the top of one to the top of the next.
        const m = Math.round(n / 0.42)
        const step = n / m
        p.along((f) => { const u = f * m; const off = (u - Math.round(u)) * step; return [-0.5 + n * f, CROWN - Math.sqrt(CROWN ** 2 - off ** 2)] }, 0.72 * n, m * 8)
        return { path: p, s: { a: 0, b: p.t, x: Array.from({ length: m - 1 }, (_, i) => -0.5 + step * (i + 1)) } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        // One bar through the middles of all of them, that is the rail at either end.
        rail(g, pal, [[-0.5, 0.24], [-0.43, 0.24], [-0.35, 0.27], [-0.26, 0.335], ...s.x.map((x): Pt => [x, CROWN]), [n - 0.74, 0.335], [n - 0.65, 0.27], [n - 0.57, 0.24], [n - 0.5, 0.24]])
        s.x.forEach((x, i) => {
          disc(g, x, CROWN, CROWN - BALL)
          paint(g, pal.umber)
          whorl(g, pal, x, CROWN, CROWN - BALL - 0.03, 1.9, (l.clock / 2) * TAU * 0.5, 0.036, 1)
          disc(g, x, CROWN, 0.03)
          paint(g, i % 2 ? pal.rust : pal.ivory)
        })
      },
    }),
    contraption<{ at: number[]; x: number[] }>({
      name: 'the watchers',
      weight: 1.4,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        const at: number[] = []
        const x: number[] = []
        for (let i = 0; i < n * 2; i++) {
          p.to(-0.25 + i * 0.5, -0.02, 1.45)
          at.push(p.t)
          x.push(-0.25 + i * 0.5)
        }
        p.to(n - 0.5, 0)
        return { path: p, s: { at, x } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        s.at.forEach((at, i) => {
          const u = l.until(at)
          const k = l.since(at)
          const open = Math.max(u < 0.5 ? smooth(1 - u / 0.5) : 0, k < 0.75 ? 1 - smooth(ramp01(k, 0.35, 0.75)) : 0)
          const look = k < 0.75 ? Math.min(1, k * 3) : u < 0.5 ? -Math.min(1, u * 3) : 0
          poly(g, [[s.x[i] - 0.25, 0.5], [s.x[i] + 0.25, 0.5], [s.x[i], 0.29]])
          paint(g, i % 2 ? pal.gold : pal.dark, pal.umber, 0.02)
          eye(g, pal, s.x[i], 0.425, 0.4, 0.08 + open, look)
        })
        rail(g, pal, [[-0.5, 0.24], [n - 0.5, 0.24]])
      },
    }),
    hens,
    contraption<{ hit: number; from: number }>({
      name: 'the kiss',
      weight: 4,
      on: ['RRR', 'RRRR'],
      clear: (on) => row(runOf(on), 1),
      make(_rng, on) {
        const n = runOf(on)
        const c = n / 2 - 0.5
        const p = new Path()
        p.to(c - 0.62, 0.0)
        const from = p.t
        p.hop(c - 0.22, 0.06, 0.24, 0.08)
        p.to(c + 0.22, 0.06, 0.95)
        const hit = p.t - 0.24
        p.hop(c + 0.62, 0, 0.24, 0.08)
        p.to(n - 0.5, 0)
        return { path: p, s: { hit, from } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const c = n / 2 - 0.5
        const u = l.until(s.hit)
        const k = l.since(s.hit)
        const near = Math.max(u < 0.5 ? smooth(1 - u / 0.5) : 0, k < 0.9 ? 1 - smooth(ramp01(k, 0.35, 0.9)) : 0)
        rail(g, pal, [[-0.5, 0.24], [c - 0.9, 0.24], [c - 0.66, 0.24], [c - 0.5, 0.27], [c - 0.34, 0.38]])
        rail(g, pal, [[c + 0.34, 0.38], [c + 0.5, 0.27], [c + 0.66, 0.24], [c + 0.9, 0.24], [n - 0.5, 0.24]])
        // Two robes, leaning, and the ball goes over both their heads.
        g.save()
        const halo = () => curve(g, [[c - 0.72, 1.38], [c - 0.7, 0.7], [c - 0.42, 0.32], [c, 0.24], [c + 0.42, 0.32], [c + 0.7, 0.7], [c + 0.72, 1.38]], true)
        halo()
        paint(g, pal.gold, pal.umber, 0.035)
        halo()
        g.clip()
        for (const i of [0, 1]) for (const e of [-1, 1]) whorl(g, pal, c + e * (0.5 + i * 0.04), 0.55 + i * 0.27, 0.12, 1.6, i, 0.022, e as 1 | -1)
        g.restore()
        const lean = near * 0.07
        const one = makeDice(1)
        const two = makeDice(2)
        for (const [d, y] of [[-1, 0.6], [1, 0.64]] as const) for (const [w, ink] of [[0.13, pal.umber], [0.095, pal.skin]] as const) line(g, ink, w, [c + d * (0.18 - near * 0.045), y], [c + d * 0.21, y + 0.24])
        frame(g, c - 0.2, 1.38, -0.08 + lean, () => mosaic(g, pal, one, -0.36, -0.84, 0.72, 0.86, 'square', () => curve(g, [[-0.34, 0.02], [-0.3, -0.48], [-0.12, -0.7], [0.12, -0.68], [0.2, -0.38], [0.22, 0.02]], true)), 1, 0.9)
        frame(g, c + 0.2, 1.38, 0.08 - lean, () => mosaic(g, pal, two, -0.36, -0.78, 0.72, 0.8, 'round', () => curve(g, [[-0.2, 0.02], [-0.18, -0.38], [-0.08, -0.62], [0.12, -0.64], [0.3, -0.42], [0.34, 0.02]], true)), 1, 0.9)
        face(g, pal, c - 0.17 + near * 0.045, 0.53, 0.92, 0.2 + near * 0.14, pal.dark)
        face(g, pal, c + 0.17 - near * 0.045, 0.57, 0.88, -0.24 - near * 0.18, pal.rust)
      },
    }),
    contraption<{ at: number[] }>({
      name: 'the climbing branch',
      weight: 1.6,
      firm: true,
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        const at: number[] = []
        for (let i = 0; i < n; i++) {
          // Half a turn on each, one side and then the other; they go round once to a ball.
          p.to(0, 0.42 - i)
          at.push(p.t)
          const d = i % 2 ? -1 : 1
          p.round(0, -i, 0.42, Math.PI / 2, Math.PI / 2 - d * Math.PI, 0.84)
        }
        p.to(0, 0.5 - n)
        return { path: p, s: { at } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        for (const x of [-0.46, 0.46]) line(g, pal.umber, 0.05, [x, 0.5], [x, 0.5 - n])
        for (const x of [-0.46, 0.46]) line(g, pal.gold, 0.024, [x, 0.5], [x, 0.5 - n])
        s.at.forEach((at, i) => {
          const d = (i % 2 ? -1 : 1) as 1 | -1
          const k = l.since(at)
          const a = Math.PI / 2 - d * (k < 0.84 ? (k / 0.84) * Math.PI : Math.PI + ((k - 0.84) / 1.16) * Math.PI)
          for (const e of [-1, 1]) line(g, pal.umber, 0.03, [0, -i], [e * 0.46, -i])
          whorl(g, pal, 0, -i, 0.44, 2.2, a + d * 2.2 * TAU + d * 0.42, 0.055, (-d) as 1 | -1)
          for (const o of [0.5, 0.72, 0.94]) { disc(g, Math.cos(a + d * o) * 0.44, -i + Math.sin(a + d * o) * 0.44, 0.045); paint(g, o === 0.72 ? pal.rust : pal.ivory, pal.umber, 0.012) }
          disc(g, 0, -i, 0.06)
          paint(g, i % 2 ? pal.green : pal.rust, pal.umber, 0.02)
        })
      },
    }),
    contraption<{ at: number[]; y: number[] }>({
      name: 'the gold steps',
      weight: 1.3,
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const m = n * 2
        const p = new Path(0, 0.5)
        const at: number[] = []
        const y: number[] = []
        for (let i = 0; i < m; i++) {
          const to = 0.16 - (i * (n - 0.56)) / (m - 1)
          const x = (i % 2 ? -1 : 1) * 0.13
          if (i) p.hop(x, to, (0.38 * n + 0.1) / (m - 1), 0.1)
          else p.to(x, to)
          at.push(p.t)
          y.push(to)
          p.wait(0.05)
        }
        p.hop(0, 0.5 - n, 0.2, 0.02)
        return { path: p, s: { at, y } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        // Two borders, and squares that come out of them when they are wanted.
        for (const e of [-1, 1]) {
          const x = e > 0 ? 0.38 : -0.5
          rect(g, x, 0.5 - n, 0.12, n, pal.gold, pal.umber, 0.02)
          for (let i = 0; i < n * 8; i++) rect(g, x + 0.02 + (i % 2) * 0.045, 0.51 - n + i / 8, 0.04, 0.085, [pal.dark, pal.ivory, pal.rust, pal.lit][(i * 7 + (e > 0 ? 1 : 0)) % 4])
        }
        s.at.forEach((at, i) => {
          const e = i % 2 ? -1 : 1
          const k = l.since(at - 0.16)
          const out = kick(k, 0.14, 0.62)
          const y = s.y[i] + BALL
          const far = 0.3 - out * 0.36
          const x = e > 0 ? far : -0.44
          rect(g, x, y, 0.44 - far, 0.15, pal.gold, pal.umber, 0.024)
          line(g, pal.lit, 0.02, [x + 0.02, y + 0.024], [x + 0.42 - far, y + 0.024])
          const q = e > 0 ? far + 0.13 : -far - 0.13
          if (out > 0.3) {
            if (i % 3 === 1) eye(g, pal, q, y + 0.085, 0.2, out, e * -0.4)
            else { disc(g, q, y + 0.085, 0.045); paint(g, i % 3 ? pal.ivory : pal.rust, pal.umber, 0.014); disc(g, q, y + 0.085, 0.016); paint(g, pal.dark) }
          }
        })
      },
    }),
    contraption<{ on: number; off: number; cx: number }>({
      name: 'her snake',
      weight: 4.5,
      on: ['RUR', 'RURR', 'RRUR', 'RRURR'],
      clear: (on) => (on.startsWith('RR') ? [[2, 0], [2, 1], [1, 1]] : [[1, 0], [1, 1], [0, 1]]),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path().to(cx - 0.05, 0).wait(0.05)
        const at = p.t
        p.along((f) => { const [x, y] = wound(smooth(f))(1); return [cx + x, y - 0.27] }, 0.7, 24)
        const off = p.t
        p.hop(cx + 0.42, -1, 0.16, 0.03).to(...exitOf(on))
        return { path: p, s: { on: at, off, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        const f = smooth(shuttle(l, s.on, s.off))
        rail(g, pal, [[-0.5, 0.24], [s.cx - 0.21, 0.24]], 'tail')
        rail(g, pal, [[s.cx + 0.36, -0.76], [Math.max(ex, s.cx + 0.5), -0.76]], 'head')
        frame(g, s.cx, 0, 0, () => {
          const X = 0.98
          // She is Health, and she is not looking at you.
          mosaic(g, pal, makeDice(41), 0.52, 0, 0.92, 1.47, 'round', () => curve(g, [[X - 0.12, 0.0], [X - 0.26, 0.12], [X - 0.32, 0.6], [X - 0.42, 1.2], [X - 0.46, 1.47], [X + 0.46, 1.47], [X + 0.42, 1.2], [X + 0.32, 0.6], [X + 0.26, 0.12], [X + 0.12, 0.0]], true), 0.16)
          curve(g, [[X - 0.13, 0.02], [X - 0.06, 0.5], [X - 0.1, 1.36], [X + 0.1, 1.36], [X + 0.06, 0.5], [X + 0.13, 0.02]], true)
          paint(g, pal.rust, pal.umber, 0.022)
          for (let i = 0; i < 6; i++) { disc(g, X, 0.3 + i * 0.21, 0.042); paint(g, pal.gold, pal.umber, 0.014); disc(g, X, 0.3 + i * 0.21, 0.016); paint(g, pal.dark) }
          rect(g, X - 0.055, -0.1, 0.11, 0.16, pal.skin)
          curve(g, [[X - 0.15, 0.02], [X, 0.1], [X + 0.15, 0.02], [X + 0.1, -0.03], [X, 0.03], [X - 0.1, -0.03]], true)
          paint(g, pal.gold, pal.umber, 0.018)
          face(g, pal, X, -0.22, 0.86, 0.03 + Math.sin(l.clock * 0.7) * 0.02, pal.dark)
          // One arm for the snake, and the other for what it has come for. The sleeves are short.
          const arm = (pts: Pt[]) => {
            const to = even(pts)
            curve(g, [0.3, 0.5, 0.7, 0.85, 1].map(to))
            paint(g, null, pal.umber, 0.115)
            paint(g, null, pal.skin, 0.085)
            taper(g, (q) => to(q * 0.42), (q) => Math.sqrt(Math.min(1, q * 3 + 0.12)) * 0.16, 24)
            paint(g, pal.amber, pal.umber, 0.022)
          }
          const hand = (x: number, y: number, a: number) => frame(g, x, y, a, () => {
            oval(g, 0, 0, 0.085, 0.06)
            paint(g, pal.skin, pal.umber, 0.018)
            for (const q of [-0.03, 0.005, 0.04]) line(g, pal.umber, 0.01, [q, -0.036], [q, 0.03])
          })
          arm([[X - 0.15, 0.09], [X - 0.33, 0.3], [0.64, 0.46]])
          arm([[X + 0.15, 0.09], [X + 0.35, 0.34], [X + 0.2, 0.54]])
          curve(g, [[X + 0.02, 0.4], [X + 0.34, 0.4], [X + 0.28, 0.54], [X + 0.18, 0.58], [X + 0.08, 0.54]], true)
          paint(g, pal.gold, pal.umber, 0.02)
          hand(X + 0.18, 0.55, -0.15)
          // Gold, and in no hurry: it goes out through her hand.
          const at = wound(f)
          const body = Array.from({ length: 26 }, (_, i) => at(i / 25))
          const all = even([[0.76, 0.33], [0.71, 0.36], [0.65, 0.42], ...body], 8)
          taper(g, all, (q) => Math.min(0.145, 0.02 + q * 0.62) - q * 0.02, 48, true)
          paint(g, pal.gold, pal.umber, 0.03)
          hand(0.62, 0.47, 0.35)
          const along = even(body, 8)
          for (let i = 2; i < 25; i++) { const [x, y] = along(i / 25); disc(g, x, y, 0.034); paint(g, i % 2 ? pal.dark : pal.rust); disc(g, x, y, 0.014); paint(g, pal.lit) }
          const [hx, hy] = body[25]
          oval(g, hx, hy, 0.15, 0.075)
          paint(g, pal.gold, pal.umber, 0.026)
          for (const e of [-0.075, 0.075]) { disc(g, hx + e, hy - 0.005, 0.02); paint(g, pal.dark); disc(g, hx + e, hy - 0.01, 0.007); paint(g, pal.ivory) }
        })
      },
    }),
    contraption<{ at: number; top: number; cx: number }>({
      name: 'the branch that uncurls',
      weight: 2.2,
      on: ['RUR', 'RURR', 'RRUR', 'RRURR'],
      clear: (on) => (on.startsWith('RR') ? [[0, -1]] : []),
      leans: (on) => [[on.startsWith('RR') ? 2 : 1, 0]],
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        const from = crook(0).ball
        p.to(cx + from[0], 0)
        const at = p.t
        p.along((f) => { const q = crook(smooth(f)).ball; return [cx + q[0], q[1]] }, 0.72, 26)
        const top = p.t
        p.hop(cx + 0.44, -1, 0.14, 0.02)
        p.to(...exitOf(on))
        return { path: p, s: { at, top, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        const f = smooth(shuttle(l, s.at, s.top))
        rail(g, pal, [[-0.5, 0.24], [s.cx - 0.48, 0.24]], 'tail')
        frame(g, s.cx, 0, 0, () => {
          // The tip flattens under the landing as the branch comes up.
          const pts = crook(f).pts.map(([x, y]): Pt => [x - Math.max(0, x - 0.44) * smooth(ramp01(-y, 0.42, 0.72)), Math.max(y, -0.76)])
          grown(g, pal, [[pts, 0.1, 0.06]])
          disc(g, -0.48, 0.275, 0.085)
          paint(g, pal.rust, pal.umber, 0.024)
          // Buds on the outer side of it.
          pts.forEach(([x, y], i) => { if (i % 3 !== 1 || i < 3 || i > 14) return; const [q, w] = pts[i + 1]; const a = Math.atan2(w - y, q - x); const out = 0.107 - 0.034 * (i / 18); disc(g, x - Math.sin(a) * out, y + Math.cos(a) * out, 0.042); paint(g, i % 2 ? pal.rust : pal.ivory, pal.umber, 0.012) })
        })
        rail(g, pal, [[s.cx + 0.38, -0.76], [Math.max(ex, s.cx + 0.5), -0.76]], 'head')
      },
    }),
    contraption<{ on: number; off: number; cx: number }>({
      name: 'her hair, let down',
      weight: 2.2,
      on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      clear: (on) => (on.startsWith('RR') ? [[0, 1]] : []),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        p.to(cx - 0.4, 0)
        const at = p.t
        // It rolls on the outside of it all the way, and in a little where it comes round at the foot.
        p.coast(even(([[-0.4, 0], [-0.2, 0.03], [0, 0.09], [0.12, 0.18], [0.24, 0.34], [0.32, 0.5], [0.35, 0.66], [0.37, 0.83], [0.42, 0.96], [0.5, 1]] as const).map(([x, y]): Pt => [cx + x, y])), V, 0.9, 30, 2.8658)
        const off = p.t
        p.to(...exitOf(on))
        return { path: p, s: { on: at, off, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        rail(g, pal, [[-0.57, 0.24], [s.cx - 0.46, 0.24]], 'tail')
        rail(g, pal, [[s.cx + 0.3, 1.24], [Math.max(ex, s.cx + 0.5), 1.24]])
        frame(g, s.cx, 0, 0, () => {
          const k = l.since(s.on)
          // Every hair of it gives a little as the ball goes by, and most on the outside. Those on the inside are never quite still.
          const strands = 9
          const hair = (q: number) => lock(Math.sin(l.clock * 1.7 + q * 5.4) * Math.sin(q * Math.PI) * 0.012 - kick(k, 0.3, 0.9) * 0.0054 * (1 - q), q)
          line(g, pal.umber, 0.125, [-0.25, 0.86], [-0.17, 1.14])
          line(g, pal.skin, 0.095, [-0.25, 0.86], [-0.17, 1.14])
          curve(g, [...hair(0), ...hair(1).reverse()], true)
          paint(g, pal.umber, pal.umber, 0.085)
          for (let i = 0; i < strands; i++) {
            curve(g, hair((i + 0.5) / strands))
            paint(g, null, i % 3 === 1 ? pal.lit : i % 3 ? pal.amber : pal.rust, 0.05)
          }
          for (const [q, f, c] of [[0.3, 0.22, pal.ivory], [0.62, 0.46, pal.violet], [0.36, 0.72, pal.green]] as const) {
            const [x, y] = even(hair(q))(f)
            for (const [r, ink] of [[0.062, pal.umber], [0.052, c], [0.024, pal.lit]] as const) { disc(g, x, y, r); paint(g, ink) }
          }
          mosaic(g, pal, makeDice(5), -0.5, 1.0, 0.7, 0.5, 'square', () => curve(g, [[-0.48, 1.48], [-0.46, 1.16], [-0.28, 1.02], [-0.08, 1.08], [0.04, 1.3], [0.1, 1.48]], true), 0.12)
          face(g, pal, -0.26, 0.8, 1.05, -0.34 + Math.sin(l.clock * 0.7) * 0.03, pal.rust)
        })
      },
    }),
    contraption<{ at: number[]; y: number[] }>({
      name: 'the golden rain',
      weight: 1.3,
      on: ['DDD', 'DDDD'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, -0.5)
        const at: number[] = []
        const y: number[] = []
        const m = n * 2 - 1
        for (let i = 0; i < m; i++) {
          p.hop((i % 2 ? 1 : -1) * 0.14, -0.16 + i * 0.5, i ? 0.32 : 0.22, i ? 0.07 : 0)
          at.push(p.t)
          y.push(-0.16 + i * 0.5)
        }
        p.ramp(0, n - 0.5, 1.6, 2.4)
        return { path: p, s: { at, y } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        RAIN.forEach(({ x, from, v }, i) => {
          const y = ((from * n + l.clock * v) % n) - 0.5
          // Out of nothing under the end of one rail, and into nothing over the end of the next.
          const r = ramp01(y, -0.42, -0.22) - ramp01(y, n - 0.78, n - 0.58)
          if (r > 0) { oval(g, x, y, 0.025 * r, 0.05 * r); paint(g, i % 4 ? pal.lit : pal.ivory) }
        })
        for (const x of [-0.47, 0.47]) for (const [w, ink] of [[0.05, pal.umber], [0.024, pal.gold]] as const) line(g, ink, w, [x, -0.5], [x, n - 0.5])
        s.at.forEach((at, i) => {
          const d = i % 2 ? 1 : -1
          const a = kick(l.since(at), 0.06, 0.5)
          // Each on a twig of its own, and it gives.
          frame(g, d * 0.47, s.y[i] + 0.44, -d * a * 0.24, () => {
            gilt(g, pal, [[0, 0], [-d * 0.07, -0.02], [-d * 0.15, -0.1]], 0.034)
            g.translate(-d * 0.17, -0.14)
            for (const [r, f] of [[0.2, pal.umber], [0.18, i % 2 ? pal.rust : pal.green], [0.125, pal.gold], [0.075, pal.ivory], [0.035, pal.dark]] as const) { oval(g, 0, 0, r, r * 0.52); paint(g, f) }
          })
        })
      },
    }),
  ],
  props: [
    {
      w: 3, h: 3, max: 1, of: 'tree of life', weight: 1.8,
      draw(g, pal, rng) {
        // The tree: it goes up, and then it goes round.
        const limbs: [Pt[], number, number][] = []
        for (const [sx, sy, mx, my, x, y, r, turns, d] of [[1.44, 2.1, 1.38, 1.5, 1.28, 0.98, 0.5, 2.5, -1], [1.48, 2.1, 1.54, 1.5, 1.66, 0.98, 0.52, 2.5, 1], [1.44, 2.5, 1.12, 2.22, 0.74, 2.26, 0.32, 2.2, 1], [1.48, 2.5, 1.82, 2.22, 2.22, 2.26, 0.34, 2.2, -1]] as const) limbs.push([[[sx, sy], [mx, my], ...curl([x, y], Math.atan2(3 * y - 4 * my + sy, 3 * x - 4 * mx + sx), r, turns, d)], 0.15, 0.05])
        limbs.push([[[1.46, 1.9], [1.445, 1.5], [1.435, 1.1], [1.43, 0.8], ...curl([1.425, 0.5], -1.58, 0.19, 1.8, 1)], 0.15, 0.05])
        grown(g, pal, [...limbs, [[[1.46, 2.1], [1.455, 2.4], [1.46, 2.68]], 0.17, 0.32]])
        meadow(g, pal, rng, 1.46, 2.95, 0.86, 0.26, 30)
        // Its eyes are all on the boughs.
        for (const [pts] of limbs) for (const q of [0.3, 0.5, 0.7]) eye(g, pal, ...even(pts, 6)(q), 0.26, 0.9, 0)
      },
    },
    {
      w: 2, h: 3, max: 1, of: 'lady with the fan', weight: 2.2,
      draw(g, pal, rng) {
        // She has been waiting some time.
        const robe = () => curve(g, [[0.12, 2.85], [0.4, 1.8], [0.74, 1.12], [1.26, 1.12], [1.6, 1.8], [1.88, 2.85]], true)
        mosaic(g, pal, rng, 0, 1, 2, 2, 'square', robe, 0.2)
        mosaic(g, pal, rng, 0.7, 1.2, 0.6, 1.8, 'round', () => poly(g, [[0.8, 1.16], [1.2, 1.16], [1.4, 2.86], [0.6, 2.86]]), 0.16)
        disc(g, 1, 0.66, 0.5)
        paint(g, pal.gold, pal.umber, 0.03)
        for (let i = 0; i < 20; i++) { disc(g, 1 + Math.cos((i / 20) * TAU) * 0.43, 0.66 + Math.sin((i / 20) * TAU) * 0.43, 0.035); paint(g, i % 2 ? pal.ivory : pal.rust) }
        rect(g, 0.92, 0.9, 0.16, 0.26, pal.skin)
        g.lineCap = 'butt'
        for (let i = 0; i < 3; i++) line(g, i % 2 ? pal.dark : pal.lit, 0.05, [0.915, 1.02 + i * 0.05], [1.085, 1.02 + i * 0.05])
        g.lineCap = 'round'
        face(g, pal, 1, 0.7, 1.75, 0.08, pal.dark)
      },
    },
    { w: 2, h: 2, max: 1, draw(g, pal, rng) { const d = rng.sign() as 1 | -1; whorl(g, pal, 1, 1, 0.74, 3, rng.next() * TAU, 0.085, d) } },
    { w: 1, h: 1, max: 2, draw(g, pal, rng) { whorl(g, pal, 0.5, 0.5, 0.36, 2.2, rng.next() * TAU, 0.06, rng.sign() as 1 | -1) } },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal, rng) {
        // A sunflower, standing the way a person does.
        const robe = () => curve(g, [[0.5, 0.56], [0.76, 0.86], [0.82, 1.3], [0.96, 1.92], [0.04, 1.92], [0.18, 1.3], [0.24, 0.86]], true)
        robe()
        paint(g, pal.green, pal.umber, 0.03)
        for (let i = 0; i < 26; i++) {
          const y = 0.74 + (i / 26) * 0.98
          const w = 0.1 + (y - 0.6) * 0.24
          const x = 0.5 + (i % 2 ? 1 : -1) * rng.range(0.02, w)
          const a = Math.PI / 2 - (x - 0.5) * 0.7
          frame(g, x, y, a, () => { curve(g, [[-0.05, 0], [0.05, -0.09], [0.2, 0], [0.05, 0.09]], true); paint(g, rng.pick([pal.green, pal.green, '#7f9a50', '#46603a']), pal.umber, 0.018); line(g, pal.umber, 0.01, [0, 0], [0.16, 0]) })
        }
        for (let i = 0; i < 9; i++) { disc(g, 0.18 + ((i * 0.618) % 1) * 0.64, rng.range(1.76, 1.84), 0.045); paint(g, rng.pick([pal.rust, pal.ivory, pal.violet, pal.lit]), pal.umber, 0.01) }
        for (const [n, r, l, c] of [[20, 0.2, 0.2, pal.amber], [18, 0.17, 0.19, pal.gold], [16, 0.14, 0.17, pal.lit]] as const) for (let i = 0; i < n; i++) frame(g, 0.5, 0.44, (i / n) * TAU + r * 3, () => { curve(g, [[r, -0.03], [r + l * 0.5, -0.045], [r + l, 0], [r + l * 0.5, 0.045], [r, 0.03]], true); paint(g, c, pal.umber, 0.012) })
        disc(g, 0.5, 0.44, 0.2)
        paint(g, pal.umber, pal.dark, 0.02)
        for (let i = 0; i < 46; i++) { const a = i * 2.4; const q = 0.185 * Math.sqrt(i / 46); disc(g, 0.5 + Math.cos(a) * q, 0.44 + Math.sin(a) * q, 0.014); paint(g, i % 3 ? pal.rust : pal.gold) }
      },
    },
    {
      w: 3, h: 2, max: 1, weight: 1.3,
      draw(g, pal, rng) {
        // A birch wood, in October, square on.
        rect(g, 0.06, 0.06, 2.88, 1.88, pal.umber, pal.dark, 0.03)
        g.save()
        rect(g, 0.075, 0.075, 2.85, 1.85, pal.umber)
        g.clip()
        for (let i = 0; i < 560; i++) { const y = 0.5 + rng.next() * 1.5; const s = 0.02 + (y - 0.4) * 0.02; oval(g, rng.range(0, 3), y, s * 1.5, s, rng.range(-0.5, 0.5)); paint(g, rng.pick([pal.rust, pal.amber, pal.gold, pal.lit, pal.rust, pal.green])) }
        for (const [x, w, foot] of [[0.18, 0.07, 1.0], [0.5, 0.15, 1.5], [0.86, 0.08, 1.1], [1.1, 0.06, 0.94], [1.36, 0.18, 1.72], [1.78, 0.07, 1.02], [2.02, 0.12, 1.36], [2.36, 0.06, 0.96], [2.64, 0.17, 1.62], [2.88, 0.07, 1.08]] as const) {
          rect(g, x - w / 2, 0, w, foot, pal.ivory, pal.dark, 0.016)
          rect(g, x + w * 0.16, 0.02, w * 0.3, foot - 0.03, pal.amber)
          for (let y = rng.range(0.06, 0.2); y < foot - 0.04; y += rng.range(0.07, 0.24)) { const d = rng.sign(); poly(g, [[x + d * w * 0.5, y - 0.018], [x - d * w * rng.range(-0.1, 0.36), y], [x + d * w * 0.5, y + 0.022]]); paint(g, pal.dark) }
          // The leaves are deeper than the foot of it.
          const s = 0.02 + (foot - 0.4) * 0.02
          const n = Math.ceil(w / s) + 2
          for (let i = 0; i < n * 2; i++) { oval(g, x + (((i % n) + 0.5) / n - 0.5) * (w + s * 3), foot - 0.01 + (i < n ? 0 : s * 1.2) + rng.range(-0.3, 0.3) * s, s * 1.5, s, rng.range(-0.5, 0.5)); paint(g, rng.pick([pal.rust, pal.amber, pal.gold, pal.lit, pal.rust, pal.green])) }
        }
        g.restore()
        rect(g, 0.06, 0.06, 2.88, 1.88, null, pal.gold, 0.05)
        rect(g, 0.06, 0.06, 2.88, 1.88, null, pal.umber, 0.014)
      },
    },
    {
      w: 1, h: 1, max: 1,
      draw(g, pal) {
        // It sits in the tree and does not sing.
        gilt(g, pal, [[0.06, 0.86], [0.4, 0.83], [0.62, 0.89], ...curl([0.78, 0.92], 0.05, 0.14, 1.5, -1)], 0.045)
        curve(g, [[0.12, 0.94], [0.24, 0.6], [0.34, 0.34], [0.48, 0.14], [0.66, 0.14], [0.72, 0.28], [0.66, 0.46], [0.6, 0.66], [0.4, 0.82]], true)
        paint(g, pal.dark, pal.gold, 0.022)
        for (const x of [0.38, 0.5]) for (const [w, ink] of [[0.045, pal.dark], [0.024, pal.gold]] as const) {
          line(g, ink, w, [x + 0.02, 0.73], [x, 0.8])
          for (const q of [-0.045, 0, 0.045]) line(g, ink, w, [x, 0.8], [x + q, 0.87])
        }
        poly(g, [[0.68, 0.18], [0.9, 0.33], [0.7, 0.31]])
        paint(g, pal.gold, pal.dark, 0.014)
        disc(g, 0.6, 0.23, 0.05)
        paint(g, pal.ivory, pal.gold, 0.016)
        disc(g, 0.61, 0.23, 0.022)
        paint(g, pal.dark)
        for (let i = 0; i < 4; i++) { curve(g, [[0.52 - i * 0.05, 0.4 + i * 0.09], [0.42 - i * 0.05, 0.48 + i * 0.09], [0.34 - i * 0.05, 0.62 + i * 0.07]]); paint(g, null, pal.gold, 0.02) }
      },
    },
    {
      w: 2, h: 2, max: 1,
      draw(g, pal, rng) {
        // An apple tree: there is no air in it anywhere.
        grown(g, pal, [[[[0.98, 1.4], [0.72, 1.12], [0.54, 0.96]], 0.09, 0.05], [[[1, 1.36], [1.28, 1.12], [1.46, 0.94]], 0.09, 0.05], [[[1, 1.1], [0.97, 1.44], [0.99, 1.74]], 0.12, 0.2]])
        meadow(g, pal, rng, 1, 1.95, 0.8, 0.22, 26)
        for (let i = 0; i < 330; i++) { const a = rng.next() * TAU; const q = Math.sqrt(rng.next()); oval(g, 1 + Math.cos(a) * q * 0.88, 0.74 + Math.sin(a) * q * 0.66, 0.065, 0.045, rng.next() * 3); paint(g, rng.pick([pal.green, pal.green, '#46603a', '#7f9a50', pal.umber])) }
        for (let i = 0; i < 26; i++) { const a = i * 2.4; const q = Math.sqrt((i + 0.6) / 27) * 0.94; const [x, y] = [1 + Math.cos(a) * q * 0.82, 0.74 + Math.sin(a) * q * 0.6]; disc(g, x, y, 0.066); paint(g, i % 3 ? pal.rust : pal.amber, pal.dark, 0.012); disc(g, x - 0.02, y - 0.022, 0.018); paint(g, pal.lit) }
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal, rng) {
        // The knight, who would like it known that he was asked.
        const mail = () => curve(g, [[0.3, 0.6], [0.7, 0.6], [0.84, 0.9], [0.76, 1.3], [0.8, 1.92], [0.2, 1.92], [0.24, 1.3], [0.16, 0.9]], true)
        mosaic(g, pal, rng, 0, 0.6, 1, 1.4, 'square', mail, 0.13)
        for (const [x, y, r] of [[0.24, 0.74, 0.15], [0.76, 0.74, 0.15]] as const) for (const [q, c] of [[1, pal.gold], [0.66, pal.lit], [0.36, pal.umber]] as const) { disc(g, x, y, r * q); paint(g, c, pal.umber, 0.014) }
        // His head, in a hoop of helmet.
        disc(g, 0.5, 0.4, 0.24)
        paint(g, pal.gold, pal.umber, 0.026)
        for (let i = 0; i < 14; i++) { disc(g, 0.5 + Math.cos((i / 14) * TAU) * 0.195, 0.4 + Math.sin((i / 14) * TAU) * 0.195, 0.02); paint(g, i % 2 ? pal.rust : pal.ivory) }
        oval(g, 0.5, 0.42, 0.105, 0.135)
        paint(g, pal.skin, pal.umber, 0.016)
        for (const e of [-0.045, 0.045]) { line(g, pal.dark, 0.016, [0.5 + e - 0.025, 0.4], [0.5 + e + 0.025, 0.4]); line(g, pal.dark, 0.012, [0.5 + e - 0.03, 0.365], [0.5 + e + 0.03, 0.36]) }
        line(g, pal.rust, 0.018, [0.475, 0.5], [0.525, 0.5])
        for (const d of [-1, 0, 1]) { curve(g, [[0.5 + d * 0.06, 0.18], [0.5 + d * 0.11, 0.06], [0.5 + d * 0.2, 0.02]]); paint(g, null, pal.umber, 0.036); paint(g, null, pal.lit, 0.018) }
        line(g, pal.umber, 0.075, [0.5, 0.94], [0.5, 1.88])
        line(g, pal.ivory, 0.045, [0.5, 0.94], [0.5, 1.86])
        line(g, pal.umber, 0.085, [0.32, 0.96], [0.68, 0.96])
        line(g, pal.lit, 0.05, [0.33, 0.96], [0.67, 0.96])
        for (const d of [-1, 1]) for (const [w, ink] of [[0.13, pal.umber], [0.095, pal.gold]] as const) line(g, ink, w, [0.5 + d * 0.28, 0.82], [0.5 + d * 0.23, 0.98], [0.5 + d * 0.1, 0.88])
        line(g, pal.umber, 0.07, [0.5, 0.74], [0.5, 0.94])
        line(g, pal.rust, 0.036, [0.5, 0.74], [0.5, 0.94])
        disc(g, 0.5, 0.72, 0.04)
        paint(g, pal.lit, pal.umber, 0.014)
        for (const [d, y] of [[1, 0.89], [-1, 0.82]] as const) {
          oval(g, 0.5 + d * 0.022, y, 0.066, 0.036, -d * 0.15)
          paint(g, pal.skin, pal.umber, 0.014)
          for (const q of [-0.024, 0, 0.024]) line(g, pal.umber, 0.008, [0.5 + q, y - 0.024], [0.5 + q, y + 0.024])
        }
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal, rng) {
        // The lake, square on, and no wind.
        rect(g, 0.06, 0.06, 1.88, 0.88, '#46603a', pal.dark, 0.03)
        for (let i = 0; i < 30; i++) { oval(g, 0.32 + ((i * 0.618) % 1) * 1.36, 0.14 + (i / 30) * 0.74, rng.range(0.1, 0.2), 0.012, 0); paint(g, [pal.green, pal.violet, pal.green, '#7f9a50', pal.green][i % 5]) }
        for (const [x, y, s] of [[0.4, 0.34, 0.9], [1.02, 0.62, 1.15], [1.6, 0.3, 0.8], [1.68, 0.76, 0.9], [0.36, 0.78, 0.8]] as const) {
          oval(g, x, y + 0.03 * s, 0.22 * s, 0.075 * s)
          paint(g, pal.green, pal.umber, 0.014)
          for (let i = 0; i < 7; i++) { const a = Math.PI + ((i + 0.5) / 7) * Math.PI; oval(g, x + Math.cos(a) * 0.06 * s, y + Math.sin(a) * 0.05 * s, 0.075 * s, 0.03 * s, a); paint(g, i % 2 ? pal.ivory : pal.lit, pal.umber, 0.01) }
          disc(g, x, y - 0.01, 0.028 * s)
          paint(g, pal.gold)
        }
        rect(g, 0.06, 0.06, 1.88, 0.88, null, pal.gold, 0.05)
        rect(g, 0.06, 0.06, 1.88, 0.88, null, pal.umber, 0.014)
      },
    },
  ],
}
/** A little of a meadow for a tree to stand in, flat underneath at `y`: `w` to either side of `x`, and `h` high. */
function meadow(g: G, pal: Pal, rng: Rng, x: number, y: number, w: number, h: number, n: number): void {
  g.beginPath()
  g.ellipse(x, y, w, h, 0, Math.PI, 0)
  g.closePath()
  paint(g, pal.green, pal.umber, 0.03)
  for (let i = 0; i < n; i++) {
    const u = ((i * 0.618) % 1) * 1.68 - 0.84
    disc(g, x + u * w, y - h * Math.sqrt(1 - u * u) * (0.16 + ((i * 0.414) % 1) * 0.66), rng.range(0.018, 0.034))
    paint(g, [pal.ivory, pal.rust, pal.violet, pal.lit][i % 4], pal.umber, 0.008)
  }
}
/** A lock of it, from the crown of her head down to the lower branch: 0 is the top of it and 1 the underside. */
function tress(give: number, f: number): Pt[] {
  return ([[-0.5, 0.26, 0.24], [-0.24, 0.3, 0.3], [-0.02, 0.56, 0.24], [0.06, 0.88, 0.2], [0.2, 1.14, 0.18], [0.5, 1.25, 0.08]] as const).map(([x, y, w], i): Pt => { const a = [0, 0.7, 1.2, 1.3, 0.7, 0][i]; return [x - Math.sin(a) * w * (f - 0.5) + give * i, y + Math.cos(a) * w * f + (f - 0.5) * w * 0.2] })
}
/** The same, from where it grows: up one side of her head, and over. */
const lock = (give: number, f: number): Pt[] => [[-0.42 + f * 0.05, 0.72], [-0.52 + f * 0.1, 0.62 + f * 0.04], [-0.47 + f * 0.1, 0.33 + f * 0.24], ...tress(give, f).slice(1, -1), [0.58, 1.215 + f * 0.05]]
/** A branch with a crook at the end: curled up round a ball lying down, and `f` of the way to being an arch with it on top. */
function crook(f: number): { pts: Pt[]; ball: Pt } {
  const N = 18
  const step = 1.62 / N
  const pts: Pt[] = [[-0.48, 0.3]]
  let a = -0.04 - f * 1.42
  for (let i = 1; i <= N; i++) {
    const s = i / N
    // Bent upward toward the tip, to begin with; in the end, bent over.
    a += -(1 - f) * 4.6 * s ** 2.2 * (3.2 / N) * (s > 0.36 ? 1 : 0.2) * 0.62 + f * (1.5 / N) * (s > 0.4 ? 1.5 : 0.25)
    const [x, y] = pts[i - 1]
    pts.push([x + Math.cos(a) * step, y + Math.sin(a) * step])
  }
  // It sits in the bend, a little way back from the tip.
  const j = Math.round(8 + f * 6)
  const [x, y] = pts[j]
  const [u, v] = pts[j + 1]
  const b = Math.atan2(v - y, u - x)
  return { pts, ball: [x + Math.sin(b) * 0.25, y - Math.cos(b) * 0.25] }
}
/** A robe's pattern does not change while it is being looked at. */
const makeDice = (n: number): Rng => makeRng(`robe${n}`)
