import { H, W } from '../atlas'
import { BALL, BLUE, clouds, contraption, curve, disc, ends, exitOf, frame, inBall, kick, line, oval, paint, Path, poly, ramp01, rect, rim, round, row, runOf, runPath, say, sliver, smooth, TAU, turned, wobble, type G, type Pal, type Pt, type Realm } from '../kit'
import { facing, person, shuttle } from '../figures'
import { wave } from '../great/middle'
import { onden } from '../great/second'
import { litter } from '../small/middle'
import { wrestler } from '../small/steps'

/** A woodblock print: flat colour let run at the edges, one hard line round everything, and the sea in charge. */

const mincho = '700 $ "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", "Songti SC", serif'

/** Foam: a row of claws along a curve. */
function claws(g: G, pal: Pal, pts: Pt[], s: number, a = 0): void {
  pts.forEach(([x, y], i) => frame(g, x, y, a + Math.sin(i * 2.1) * 0.35, () => {
    curve(g, [[0.02, 0.1], [-0.07, 0.02], [-0.04, -0.09], [0.07, -0.1], [0.12, -0.02], [0.19, 0.03], [0.14, 0.05], [0.16, 0.12], [0.09, 0.09]], true)
    paint(g, pal.foam, pal.ink, 0.024 / s)
  }, s))
}
function swell(g: G, pal: Pal, x0: number, x1: number, y: number, t: number, depth: number, fill: string): void {
  g.beginPath()
  g.moveTo(x0, y + depth)
  const n = Math.round((x1 - x0) / 0.125)
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n
    g.lineTo(x, y + Math.abs(Math.sin(x * 3.1 + t)) * -0.09 + 0.05)
  }
  g.lineTo(x1, y + depth)
  g.closePath()
  paint(g, fill, pal.ink, 0.026)
}
function koi(g: G, pal: Pal, t: number): void {
  const w = (y: number) => Math.sin(t * 9 - y * 5) * (0.03 + y * 0.07)
  const side = (d: number): Pt[] => [[0, -0.02], [d * 0.12, 0.12], [d * 0.13, 0.34], [d * 0.07, 0.58]].map(([x, y]) => [x + w(y), y] as Pt)
  for (const d of [-1, 1]) {
    curve(g, [[d * 0.1 + w(0.2), 0.2], [d * 0.27 + w(0.2), 0.34], [d * 0.1 + w(0.3), 0.32]], true)
    paint(g, pal.red, pal.ink, 0.02)
  }
  curve(g, [[w(0.56), 0.54], [-0.16 + w(0.85), 0.88], [w(0.75), 0.74], [0.16 + w(0.85), 0.88]], true)
  paint(g, pal.red, pal.ink, 0.022)
  curve(g, [...side(-1), ...side(1).reverse().slice(0, 3)], true)
  paint(g, pal.foam, pal.ink, 0.026)
  oval(g, w(0.18), 0.17, 0.085, 0.08)
  paint(g, pal.red)
  oval(g, w(0.42) + 0.02, 0.41, 0.06, 0.07)
  paint(g, pal.red)
  for (const d of [-1, 1]) { disc(g, d * 0.055 + w(0.06), 0.07, 0.014); paint(g, pal.ink) }
}

/* ------------------------------------------------------------------ the carp, the tub, and the crane */

const [MOUTH, TAIL] = [0.42, 3.86]
const THROUGH = 1.7
/** Where the middle of the cloth is, `f` along it and `t` seconds into its wave: held at the mouth, loose at the tail. */
const ripple = (f: number, t: number): number => (0.03 + f * f * 0.3) * Math.sin(f * 5.2 - t * Math.PI * 2 + 0.6) * smooth(Math.min(1, f * 3))
const girth = (f: number): number => (f < 0.2 ? 0.3 + smooth(f / 0.2) * 0.14 : f < 0.86 ? 0.44 - smooth((f - 0.2) / 0.66) * 0.24 : 0.2 + smooth((f - 0.86) / 0.14) * 0.36)
/** A cloth carp on a line, `long` cells of it from (x, y), with something going down it at each of `lumps`. */
function streamer(g: G, pal: Pal, x: number, y: number, long: number, fat: number, t: number, body: string, scale: string, lumps: number[]): void {
  const at = (f: number, q: number): Pt => {
    const lump = lumps.reduce((m, u) => m + Math.exp(-(((f - u) * long) ** 2) / 0.055), 0)
    return [x + f * long, y + ripple(f, t) * fat * 1.4 + q * (girth(f) * fat + lump * 0.17 * (0.4 + (1 - girth(f))))]
  }
  const N = 26
  const edge = (q: number): Pt[] => Array.from({ length: N + 1 }, (_, i) => at(i / N, q))
  const outline = () => { const [a, b] = [edge(-1), edge(1)]; g.beginPath(); a.forEach(([u, v], i) => (i ? g.lineTo(u, v) : g.moveTo(u, v))); const m = at(0.93, 0); g.lineTo(m[0], m[1]); b.reverse().forEach(([u, v]) => g.lineTo(u, v)); g.closePath() }
  // Fins, behind.
  for (const [f, q, d] of [[0.34, -1, -1], [0.3, 1, 1], [0.66, 1, 1]] as const) {
    const [fx, fy] = at(f, q * 0.9)
    const w = Math.sin(t * Math.PI * 2 - f * 5) * 0.05
    curve(g, [[fx - 0.08, fy], [fx + 0.1 * fat, fy + d * 0.26 * fat + w], [fx + 0.42 * fat, fy + d * 0.34 * fat + w], [fx + 0.34 * fat, fy + d * 0.02]], true)
    paint(g, body, pal.ink, 0.026)
  }
  outline()
  paint(g, body, pal.ink, 0.034)
  g.save()
  outline()
  g.clip()
  // A pale belly, then scales, row on row.
  g.beginPath()
  for (let i = 0; i <= N; i++) { const [u, v] = at(i / N, 0.52); i ? g.lineTo(u, v) : g.moveTo(u, v) }
  g.lineTo(x + long, y + 1.2)
  g.lineTo(x, y + 1.2)
  g.closePath()
  paint(g, pal.foam)
  const rows = Math.round(long / 0.2)
  for (let i = 3; i < rows - 1; i++) for (let q = -2; q <= 1; q++) {
    const [u, v] = at((i + (q & 1 ? 0.5 : 0)) / rows, q * 0.36 + 0.1)
    g.beginPath()
    g.arc(u, v, 0.115 * fat + 0.02, -Math.PI / 2, Math.PI / 2)
    paint(g, null, scale, 0.026)
  }
  g.restore()
  outline()
  paint(g, null, pal.ink, 0.034)
  for (const q of [-0.7, -0.35, 0.35, 0.7]) line(g, pal.ink, 0.018, at(0.9, q * 0.8), at(0.99, q))
  // Gill, eye, and the ring that holds its mouth open.
  g.beginPath()
  for (let i = 0; i <= 8; i++) { const [u, v] = at(0.17 + Math.sin((i / 8) * Math.PI) * 0.03, -1 + i / 4); i ? g.lineTo(u, v) : g.moveTo(u, v) }
  paint(g, null, pal.ink, 0.03)
  const [ex, ey] = at(0.09, -0.36)
  disc(g, ex, ey, 0.125 * fat)
  paint(g, pal.foam, pal.ink, 0.026)
  disc(g, ex - 0.01, ey, 0.06 * fat)
  paint(g, pal.ink)
  oval(g, x + 0.01, y, 0.075 * fat, 0.3 * fat)
  paint(g, pal.deepsea, pal.red, 0.05)
}
/** One for every child in the house, says the custom. This one has swallowed something. */
const carp = contraption<{ in: number }>({
  name: 'the carp streamer',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, 1)],
  make() {
    const p = new Path().to(MOUTH, 0)
    const in_ = p.t
    p.along((f) => [MOUTH + (TAIL - MOUTH) * f, ripple(f, f * THROUGH) * 1.4], THROUGH, 60)
    p.hop(4.36, 0, 0.26, 0.1).to(4.5, 0)
    return { path: p, s: { in: in_ } }
  },
  draw(l) {
    const { g, pal } = l
    // The pole, with a pinwheel, and a small red one flying from the top of it.
    line(g, pal.ink, 0.13, [0.2, 1.46], [0.2, -1.3])
    line(g, '#c98d5a', 0.075, [0.2, 1.46], [0.2, -1.3])
    for (let i = 0; i < 9; i++) line(g, pal.ink, 0.02, [0.15, 1.3 - i * 0.3], [0.25, 1.3 - i * 0.3])
    frame(g, 0.2, -1.32, l.clock * 3.4, () => { for (let i = 0; i < 8; i++) frame(g, 0, 0, (i / 8) * TAU, () => { poly(g, [[0, 0], [0.16, -0.045], [0.17, 0.035]]); paint(g, i % 2 ? pal.red : pal.foam, pal.ink, 0.014) }) })
    streamer(g, pal, 0.34, -0.86, 2.2, 0.56, l.clock + 0.4, pal.red, pal.foam, [])
    line(g, pal.ink, 0.02, [0.2, -1.0], [0.36, -0.94])
    line(g, pal.ink, 0.02, [0.2, -0.72], [0.36, -0.78])
    line(g, pal.ink, 0.026, [0.2, -0.36], [MOUTH, -0.26])
    line(g, pal.ink, 0.026, [0.2, 0.36], [MOUTH, 0.26])
  },
  over(l, s) {
    const lumps: number[] = []
    l.each((_b, age) => { const f = (age - s.in) / THROUGH; if (f > 0.04 && f < 0.93) lumps.push(f) })
    streamer(l.g, l.pal, MOUTH, 0, TAIL - MOUTH + 0.24, 1, l.since(s.in), l.pal.sea, l.pal.pale, lumps.map((f) => (f * (TAIL - MOUTH)) / (TAIL - MOUTH + 0.24)))
    // It shows, a little, through the cloth.
    l.each((b, age) => {
      const f = (age - s.in) / THROUGH
      if (f < 0.12 || f > 0.9) return
      l.g.save()
      l.g.globalAlpha *= 0.34
      disc(l.g, b.x, b.y, 0.17)
      paint(l.g, BLUE)
      l.g.restore()
    })
  },
})

const TUB: Pt = [2, -0.36]
const HOOP = 1.24
const SLOPE = Math.acos(0.36 / HOOP)
/** To and fro in it, once: down one side, and up the other as far as it came down. */
const inTub = (f: number): Pt => { const a = SLOPE * Math.cos(f * Math.PI); return [TUB[0] - Math.sin(a) * HOOP, TUB[1] + Math.cos(a) * HOOP] }
const barrel = contraption<{ in: number; under: number }>({
  name: 'the great tub',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(5, 1)],
  make() {
    const p = new Path().to(...inTub(0))
    const in_ = p.t
    p.along(inTub, 1.12, 40)
    p.to(4.5, 0)
    return { path: p, s: { in: in_, under: in_ + 0.56 } }
  },
  draw(l, s) {
    const { g, pal } = l
    const [x, y] = TUB
    const R = HOOP + 0.21
    // What there is to see through it: fields, and the mountain, a long way off and quite small.
    g.save()
    disc(g, x, y, R)
    g.clip()
    rect(g, x - R, y - R, R * 2, R * 2, pal.foam)
    const sky = g.createLinearGradient(0, y - R, 0, y + 0.4)
    sky.addColorStop(0, pal.sea)
    sky.addColorStop(0.34, pal.pale)
    sky.addColorStop(1, pal.foam)
    g.fillStyle = sky
    g.fillRect(x - R, y - R, R * 2, R + 0.5)
    curve(g, [[x - 0.72, y + 0.42], [x - 0.36, y + 0.16], [x - 0.12, y - 0.16], [x + 0.0, y - 0.2], [x + 0.12, y - 0.17], [x + 0.38, y + 0.15], [x + 0.8, y + 0.42]], true)
    paint(g, pal.deepsea, pal.ink, 0.024)
    curve(g, [[x - 0.23, y - 0.01], [x - 0.12, y - 0.16], [x + 0.0, y - 0.2], [x + 0.12, y - 0.17], [x + 0.25, y - 0.0], [x + 0.14, y - 0.06], [x + 0.06, y + 0.04], [x - 0.03, y - 0.05], [x - 0.12, y + 0.04]], true)
    paint(g, pal.foam, pal.ink, 0.016)
    rect(g, x - R, y + 0.42, R * 2, R, pal.green)
    for (let i = 0; i < 6; i++) line(g, i % 2 ? pal.pale : pal.ink, 0.022, [x - R, y + 0.48 + i * 0.16], [x + R, y + 0.44 + i * 0.17])
    for (const q of [-0.86, -0.7, 0.92]) { curve(g, [[x + q - 0.14, y + 0.42], [x + q - 0.1, y + 0.24], [x + q + 0.03, y + 0.2], [x + q + 0.13, y + 0.42]], true); paint(g, pal.green, pal.ink, 0.018) }
    g.restore()
    // The tub itself, on its side: staves, end on, and two hoops of plaited bamboo.
    disc(g, x, y, R + 0.13)
    g.arc(x, y, R - 0.03, 0, TAU, true)
    paint(g, '#cf9a62', pal.ink, 0.034)
    for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU + 0.05; line(g, pal.ink, 0.018, [x + Math.cos(a) * (R - 0.02), y + Math.sin(a) * (R - 0.02)], [x + Math.cos(a) * (R + 0.12), y + Math.sin(a) * (R + 0.12)]) }
    disc(g, x, y, R + 0.2)
    paint(g, null, pal.ink, 0.1)
    paint(g, null, pal.green, 0.055)
    for (const d of [-1, 1]) { poly(g, [[x + d * 0.62, 1.44], [x + d * 1.28, 1.44], [x + d * 1.2, 0.98], [x + d * 0.86, 1.18]]); paint(g, '#a8683c', pal.ink, 0.032) }
    rect(g, 0.3, 1.41, 3.4, 0.07, pal.ink)
    for (const [a, b] of [[-0.5, 0.9], [3.1, 4.5]]) { rect(g, a, 0.2, b - a, 0.09, '#cf9a62', pal.ink, 0.028) }
    // The cooper, who gets his feet out of the way.
    const u = l.until(s.under)
    const k = l.since(s.under)
    const leap = u < 0.3 ? smooth(1 - u / 0.3) : 1 - smooth(ramp01(k, 0.06, 0.34))
    const floor = y + R - 0.05
    const hip: Pt = [x - 0.02, floor - 0.56 - leap * 0.42 + (1 - leap) * Math.sin(l.clock * TAU) * 0.02]
    const plane = Math.sin(l.clock * TAU) * 0.12
    const tool: Pt = [x + 0.5 + plane, y + 0.36 - leap * 0.24]
    line(g, pal.ink, 0.13, [tool[0] - 0.22, tool[1]], [tool[0] + 0.24, tool[1] - 0.04])
    line(g, '#cf9a62', 0.075, [tool[0] - 0.22, tool[1]], [tool[0] + 0.24, tool[1] - 0.04])
    person(g, { h: 1.32, skin: '#e8b48a', limb: 0.085, trunk: 0.25, cloth: pal.deepsea, head: 0.115 }, { hip, hands: [[tool[0] + 0.04, tool[1] - 0.04], [tool[0] - 0.12, tool[1] - 0.02]], feet: [[x + 0.26, floor - leap * 0.5], [x - 0.3, floor - 0.03 - leap * 0.46]], face: 1, lean: 0.5 }, (_n, h, r) => {
      line(g, pal.foam, 0.06, [h[0] - r * 1.05, h[1] - r * 0.3], [h[0] + r * 1.0, h[1] - r * 0.42])
      disc(g, h[0] - r * 0.35, h[1] - r * 1.05, r * 0.42)
      paint(g, pal.ink)
      disc(g, h[0] + r * 0.45, h[1] + r * 0.05, 0.016)
      paint(g, pal.ink)
    })
    line(g, pal.red, 0.09, [hip[0] - 0.13, hip[1] - 0.02], [hip[0] + 0.13, hip[1] - 0.02])
  },
})

/** A thousand years, they are meant to live. It has time for this. */
const crane = contraption<{ a: number; b: number; from: Pt; to: Pt }>({
  name: 'the crane',
  weight: 3,
  on: ['RRURR', 'RRUR', 'RURR', 'RUR'],
  leans: (on) => (on.startsWith('RR') ? [[2, -2]] : [[1, -2], [-1, -1]]),
  // Its wings go up a good way over whatever it has come up to.
  clear: (on) => (on.startsWith('RR') ? [[0, -1], [1, -2]] : [[0, -2], ...(on.endsWith('RR') ? [[1, -2] as Pt] : [])]),
  make(_rng, on) {
    const [ex, ey] = exitOf(on)
    const from: Pt = [on.startsWith('RR') ? -0.06 : -0.34, 0]
    const to: Pt = [ex - (on.endsWith('RR') ? 0.42 : 0.12), ey]
    const p = new Path().to(...from)
    const a = p.t
    p.along((f) => aloft(from, to, f), Math.hypot(to[0] - from[0], to[1] - from[1]) / 1.7, 24)
    const b = p.t
    p.to(ex, ey)
    return { path: p, s: { a, b, from, to } }
  },
  draw(l, s) {
    const { g, pal } = l
    for (const [x0, x1, y] of [[-0.5, s.from[0] + 0.1, 0], [s.to[0] - 0.1, exitX(s.to[0]), s.to[1]]]) { for (let i = 0; i < 3; i++) line(g, [pal.ink, pal.foam, pal.sea][i], [0.09, 0.05, 0.02][i], [x0, y + 0.24], [x1, y + 0.24]) }
  },
  over(l, s) {
    const { g, pal } = l
    const k = l.since(s.a)
    const d = s.b - s.a
    const laden = k < d
    const f = laden ? k / d : 1 - smooth(Math.min(1, (k - d) / Math.max(0.05, l.T - d)))
    const [x, y0] = aloft(s.from, s.to, f)
    const y = y0 - (laden ? 0 : Math.sin(f * Math.PI) * 0.12)
    // It comes about at either end.
    const face = facing(laden ? Math.cos((1 - ramp01(k, 0, 0.09)) * (Math.PI / 2)) : k < d + 0.2 ? Math.cos(ramp01(k, d, d + 0.2) * Math.PI) : -Math.cos((1 - ramp01(l.until(s.a), 0, 0.09)) * (Math.PI / 2)))
    const flap = Math.sin(l.clock * 11)
    // The ball is in its feet; its neck is out in front, and its legs would be behind if it had one free.
    frame(g, x - face * 0.02, y - 0.36, -0.2 * face, () => {
      for (const q of [-0.06, 0.06]) line(g, pal.ink, 0.028, [q, 0.04], [q * 1.5, laden ? 0.2 : 0.12], [q * 2.2 - face * (laden ? 0 : 0.2) * face, laden ? 0.3 : 0.16])
      const wing = (o: number, far: boolean) => {
        const up = -0.12 - flap * 0.3
        curve(g, [[0.12, -0.04], [0.02 + o, up - 0.18], [-0.3 + o, up * 1.6 - 0.24], [-0.56 + o, up * 1.7 - 0.12], [-0.42 + o, up * 0.9 + 0.0], [-0.18, 0.04]], true)
        paint(g, far ? pal.pale : pal.foam, pal.ink, 0.026)
        curve(g, [[-0.26 + o, up * 1.55 - 0.22], [-0.56 + o, up * 1.7 - 0.12], [-0.42 + o, up * 0.9 + 0.0], [-0.3 + o, up * 1.1 - 0.06]], true)
        paint(g, pal.ink)
      }
      wing(0.12, true)
      curve(g, [[-0.34, 0.0], [-0.1, -0.1], [0.16, -0.08], [0.24, 0.0], [0.06, 0.09], [-0.18, 0.07]], true)
      paint(g, pal.foam, pal.ink, 0.026)
      curve(g, [[-0.3, 0.0], [-0.48, 0.05], [-0.4, 0.1], [-0.2, 0.06]], true)
      paint(g, pal.ink)
      curve(g, [[0.2, -0.02], [0.36, -0.06], [0.44, -0.2], [0.58, -0.24]])
      paint(g, null, pal.ink, 0.085)
      disc(g, 0.6, -0.25, 0.055)
      paint(g, pal.foam, pal.ink, 0.022)
      oval(g, 0.59, -0.295, 0.045, 0.022, -0.1)
      paint(g, pal.red)
      line(g, pal.ink, 0.026, [0.64, -0.25], [0.82, -0.23])
      wing(0, false)
    }, 0.92 * face, 0.92)
  },
})
const exitX = (x: number): number => Math.ceil(x) - 0.5 > x ? Math.ceil(x) - 0.5 : Math.ceil(x) + 0.5
/** Up from one to the other, steepest in the middle. */
const aloft = (a: Pt, b: Pt, f: number): Pt => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * (0.5 - Math.cos(f * Math.PI) / 2) - Math.sin(f * Math.PI) * 0.06]

/** Where the bamboo is hung, and the way it points empty and full. */
const SPOUT: Pt = [-0.02, 0.62]
const [UPRIGHT, OVER] = [-0.92, 0.62]

/** Far enough apart that a ball goes from the crest of one over the shoulder of the next. */
const PLEAT = 0.5
const LEAF = 0.42
const WIDE = 1.08
/** Drawn large and stood small, so that the whole of it is above the floor. */
const [FOLD, CREST] = [0.67, 0.42 * 0.67 + 0.2]
/** Folding fans, on a stand each. One opens under the ball as it goes over it, and is shut again behind. */
const fans = contraption<{ at: number[]; x: number[]; dur: number }>({
  name: 'the folding fans',
  weight: 1.8,
  on: ['RRR', 'RRRR'],
  make(_rng, on) {
    const n = runOf(on)
    const m = Math.floor((n - 0.1) / PLEAT)
    const x = Array.from({ length: m }, (_, i) => (n - 1) / 2 + (i - (m - 1) / 2) * PLEAT)
    const reach = Math.asin(PLEAT / 2 / CREST)
    const p = new Path()
    const dip = CREST * (1 - Math.cos(reach))
    p.in(x[0] - PLEAT / 2, dip, (x[0] - PLEAT / 2 + 0.5) / 1.5 + 0.03)
    const at: number[] = []
    const dur = PLEAT / 1.45
    for (const q of x) { at.push(p.t); p.along((f) => { const a = -reach + reach * 2 * f; return [q + Math.sin(a) * CREST, CREST * (1 - Math.cos(a))] }, dur, 10) }
    p.in(n - 0.5, 0, 0.12)
    return { path: p, s: { at, x, dur } }
  },
  draw(l, s) {
    const { g, pal } = l
    s.x.forEach((x, i) => {
      const k = l.since(s.at[i])
      const early = l.until(s.at[i])
      // Half open while it waits. The leading rib keeps a little ahead of the ball, and it goes back once that is off.
      const open = k < s.dur ? 0.44 + 0.56 * (k / s.dur) : 1 - 0.56 * smooth(ramp01(k, s.dur + 0.18, s.dur + 0.62))
      const from = -WIDE * (1 - 0.34 * smooth(ramp01(k, s.dur + 0.3, s.dur + 0.7)) * smooth(ramp01(early, 0, 0.24)))
      const to = from + 0.1 + open * (WIDE * 2 - 0.1)
      frame(g, x, CREST, Math.sin(l.clock * 1.3 + i) * 0.02 * open, () => {
        const at = (a: number, r: number): Pt => [Math.sin(a) * r, -Math.cos(a) * r]
        const folds = 9
        // The paper, in pleats.
        const paper = () => { const pts: Pt[] = []; for (let q = 0; q <= folds * 2; q++) pts.push(at(from + ((to - from) * q) / (folds * 2), q % 2 ? LEAF - 0.012 : LEAF)); for (let q = folds * 2; q >= 0; q--) pts.push(at(from + ((to - from) * q) / (folds * 2), 0.17)); poly(g, pts) }
        for (let q = 0; q <= folds; q++) line(g, pal.ink, 0.028, [0, 0], at(from + ((to - from) * q) / folds, 0.18))
        paper()
        paint(g, [pal.red, pal.sea, pal.foam][i % 3], pal.ink, 0.036)
        g.save()
        paper()
        g.clip()
        if (i % 3 === 0) { const [u, v] = at((from + to) / 2, 0.3); disc(g, u, v, 0.085); paint(g, pal.foam) } else if (i % 3 === 1) {
          // The sea, with its crests on.
          for (let r = 0; r < 3; r++) for (let q = 0; q < 8; q++) { const [u, v] = at(from + ((to - from) * (q + (r % 2) * 0.5)) / 7, 0.2 + r * 0.085); for (const z of [0.062, 0.036]) { disc(g, u, v + 0.02, z); paint(g, pal.sea, pal.foam, 0.013) } }
        } else { for (let q = 0; q < 5; q++) { const [u, v] = at(from + ((to - from) * (q + 0.5)) / 5, 0.24 + (q % 2) * 0.08); for (let z = 0; z < 5; z++) { const a = (z / 5) * TAU + q; disc(g, u + Math.cos(a) * 0.026, v + Math.sin(a) * 0.026, 0.021); paint(g, pal.sky) } disc(g, u, v, 0.012); paint(g, pal.red) } }
        for (let q = 1; q < folds * 2; q++) { const a = from + ((to - from) * q) / (folds * 2); g.globalAlpha = q % 2 ? 0.34 : 0.12; line(g, pal.ink, 0.012, at(a, 0.17), at(a, LEAF)) }
        g.restore()
        for (const a of [from, to]) line(g, pal.ink, 0.046, [0, 0], at(a, LEAF + 0.005))
        disc(g, 0, 0, 0.036)
        paint(g, pal.red, pal.ink, 0.024)
      }, FOLD)
    })
    // A lacquer rail for all of them to stand on.
    line(g, pal.ink, 0.045, [s.x[0] - 0.24, 0.49], [s.x[s.x.length - 1] + 0.24, 0.49])
  },
})

/* ------------------------------------------------------------------ one umbrella, for two */

/** How far out it goes from the pole, how far down from the top of it, and where the pole is held. */
const [SPAN, FALL, GRIP] = [0.86, 0.3, 0.76]
/** The paper, from the side: down from the top of it, `q` of the way out. */
const slant = (q: number): number => FALL * (0.86 * (Math.sqrt(q * q + 0.02) - 0.1414) + 0.14 * q ** 4 + 0.02)
/** Where a ball's middle is, on the outside of it. */
const onPaper = (q: number): Pt => {
  const d = (slant(q + 0.01) - slant(q - 0.01)) / (0.02 * SPAN)
  const s = 0.2 / Math.hypot(1, d)
  return [q * SPAN + d * s, slant(q) - s]
}
const TOP = -onPaper(1)[1]
/** It leans to whichever side the ball is on, and gives under it: about the hands, `f` of the way over. */
const leans = (f: number): number => -0.085 * Math.sin(f * TAU)
const gives = (f: number): number => 0.05 * Math.sin(f * Math.PI)
const overIt = (mid: number, f: number): Pt => {
  const [x, y] = onPaper(-1 + 2 * (f + 0.055 * Math.sin(f * TAU)))
  const [c, s] = [Math.cos(leans(f)), Math.sin(leans(f))]
  const v = TOP + y - GRIP
  return [mid + x * c - v * s, GRIP + gives(f) + x * s + v * c]
}
/** One of the two, a cell high, standing at (0, 0) with a hand on the pole in front. */
function lover(g: G, pal: Pal, robe: string, fold: string, lining: string, sash: string, up: number, hand: number): void {
  const body = () => curve(g, [[-0.05, -0.83], [-0.135, -0.74], [-0.15, -0.54], [-0.125, -0.34], [-0.17, -0.12], [-0.235, 0.02], [-0.08, 0.05], [0.085, 0.02], [0.075, -0.2], [0.095, -0.44], [0.085, -0.68], [0.05, -0.81]], true)
  // The bow of the sash, behind.
  curve(g, [[-0.12, -0.64], [-0.225, -0.63], [-0.235, -0.5], [-0.2, -0.4], [-0.12, -0.46]], true)
  paint(g, sash, pal.ink, 0.024)
  body()
  paint(g, robe, pal.ink, 0.03)
  g.save()
  body()
  g.clip()
  curve(g, [[0.03, -0.5], [-0.01, -0.2], [-0.07, 0.08], [0.12, 0.08], [0.1, -0.2]], true)
  paint(g, lining)
  curve(g, [[0.06, -0.5], [0.05, -0.2], [0.01, 0.08], [0.14, 0.08], [0.14, -0.3]], true)
  paint(g, robe, pal.ink, 0.016)
  for (const [x, w] of [[-0.09, 0.03], [-0.045, 0.02]]) { curve(g, [[x + 0.02, -0.42], [x, -0.2], [x - w * 2, 0.04]]); paint(g, null, fold, 0.016) }
  poly(g, [[-0.2, -0.62], [0.14, -0.6], [0.14, -0.47], [-0.2, -0.45]])
  paint(g, sash, pal.ink, 0.018)
  g.restore()
  body()
  paint(g, null, pal.ink, 0.03)
  // The hood, tied under the chin, and the face in it looking up.
  frame(g, 0.0, -0.84, up, () => {
    curve(g, [[-0.075, 0.05], [-0.115, -0.05], [-0.1, -0.17], [-0.01, -0.225], [0.085, -0.19], [0.11, -0.1], [0.075, 0.0], [0.05, 0.055]], true)
    paint(g, robe, pal.ink, 0.028)
    oval(g, 0.045, -0.095, 0.052, 0.07, -0.12)
    paint(g, pal.foam, pal.ink, 0.016)
    line(g, pal.ink, 0.013, [0.045, -0.115], [0.078, -0.123])
    disc(g, 0.07, -0.062, 0.011)
    paint(g, pal.red)
    curve(g, [[-0.05, 0.03], [0.0, -0.01], [0.055, -0.015]])
    paint(g, null, fold, 0.016)
  })
  // A sleeve to the knee, from the hand on the pole.
  disc(g, 0.2, -0.66 + hand, 0.032)
  paint(g, pal.foam, pal.ink, 0.018)
  curve(g, [[-0.05, -0.76], [0.06, -0.73 + hand * 0.6], [0.165, -0.71 + hand], [0.18, -0.6 + hand], [0.155, -0.36 + hand * 0.6], [0.075, -0.34 + hand * 0.4], [0.045, -0.5], [-0.05, -0.6]], true)
  paint(g, robe, pal.ink, 0.026)
  curve(g, [[0.15, -0.66 + hand], [0.13, -0.5 + hand * 0.7], [0.115, -0.39 + hand * 0.5]])
  paint(g, null, lining, 0.02)
}
/** The crow and the heron, Harunobu called them, out in the snow. It is a big umbrella, and there is always something on it. */
const umbrella = contraption<{ in: number; dur: number; mid: number }>({
  name: 'one umbrella for two',
  weight: 3,
  on: ['RRR', 'RRRR'],
  clear: (on) => row(runOf(on), 1),
  make(_rng, on) {
    const n = runOf(on)
    const mid = n / 2 - 0.5
    const p = new Path().to(...overIt(mid, 0))
    const in_ = p.t
    const dur = 1.16
    p.along((f) => overIt(mid, f), dur, 40)
    p.to(n - 0.5, 0)
    return { path: p, s: { in: in_, dur, mid } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const k = l.since(s.in)
    const f = Math.min(1, k / s.dur)
    const late = k - s.dur
    const lean = late < 0 ? leans(f) : -0.03 * Math.sin(late * 10) * Math.exp(-late * 3.6) * Math.min(1, l.until(s.in) / 0.2)
    const give = gives(f)
    const floor = 1.4
    for (const [x0, x1] of [[-0.5, s.mid - SPAN - 0.1], [s.mid + SPAN + 0.1, n - 0.5]]) if (x1 - x0 > 0.12) for (let i = 0; i < 3; i++) line(g, [pal.ink, pal.foam, pal.sea][i], [0.09, 0.05, 0.02][i], [x0, 0.24], [x1, 0.24])
    // Snow to either side, and none between.
    for (let i = 0; i < 14; i++) {
      const d = i % 2 ? 1 : -1
      const y = (((l.clock * (0.2 + (i % 5) * 0.022) + i * 0.381) % 1) + 1) % 1
      disc(g, s.mid + d * (0.74 + ((i * 0.618) % 1) * 0.24) + Math.sin(l.clock * 1.1 + i * 2) * 0.035, 0.3 + y * (floor - 0.28), 0.02 + (i % 3) * 0.006)
      paint(g, '#fffdf5', pal.pale, 0.008)
    }
    // Some of it comes off the edge that the ball goes off.
    if (late > -0.06 && late < 0.6) for (let i = 0; i < 6; i++) { const t = late + 0.06 - i * 0.02; if (t < 0) continue; disc(g, s.mid + SPAN - 0.08 + i * 0.035 + t * 0.16, 0.26 + t * t * 3.2 + (i % 3) * 0.03, 0.034 - (i % 3) * 0.007); paint(g, '#fffdf5', pal.pale, 0.008) }
    curve(g, [[s.mid - 0.92, floor + 0.08], [s.mid - 0.66, floor - 0.01], [s.mid - 0.34, floor - 0.03], [s.mid, floor + 0.01], [s.mid + 0.32, floor - 0.04], [s.mid + 0.64, floor - 0.02], [s.mid + 0.92, floor + 0.08], [s.mid + 0.4, floor + 0.09], [s.mid - 0.4, floor + 0.09]], true)
    paint(g, pal.foam, pal.ink, 0.028)
    // They watch it go over: he from the start of it, she to the end.
    const eyes = (at: number) => -0.1 - 0.26 * smooth(ramp01(f, at - 0.3, at)) * (1 - smooth(ramp01(f, at + 0.3, at + 0.55)))
    frame(g, s.mid - 0.2, floor, 0, () => lover(g, pal, pal.ink, pal.sea, pal.foam, pal.deepsea, eyes(0.42), give))
    frame(g, s.mid + 0.2, floor, 0, () => lover(g, pal, pal.foam, pal.pale, pal.red, pal.ink, eyes(0.6), give), -1, 1)
    frame(g, s.mid, GRIP + give, lean, () => {
      const top = TOP - GRIP
      line(g, pal.ink, 0.062, [0, 0.12], [0, top + 0.05])
      line(g, '#c98d5a', 0.03, [0, 0.11], [0, top + 0.05])
      // The paper: a ring of white on red, a rib to every fold, and an edge that dips between them.
      const ribs = 10
      const rib = (i: number, r: number): Pt => { const a = (i / ribs - 0.5) * Math.PI; return [Math.sin(a) * SPAN * r, top + slant(r) + Math.cos(a) * 0.13 * r] }
      const hem = (r: number) => { const pts: Pt[] = []; for (let i = 0; i <= ribs; i++) { pts.push(rib(i, r)); if (i < ribs && r === 1) { const [x, y] = rib(i + 0.5, 1); pts.push([x, y - 0.018]) } } return pts }
      const side = (d: number): Pt[] => Array.from({ length: 9 }, (_, i) => [d * SPAN * (i / 8), top + slant(i / 8)] as Pt)
      const canopy = () => poly(g, [...side(-1), ...hem(1), ...side(1).reverse()])
      canopy()
      paint(g, pal.red, pal.ink, 0.034)
      g.save()
      canopy()
      g.clip()
      poly(g, [...hem(0.76), ...hem(0.46).reverse()])
      paint(g, pal.foam, pal.ink, 0.014)
      for (let i = 0; i <= ribs; i++) line(g, pal.ink, 0.015, [0, top], rib(i, 0.5), rib(i, 1))
      g.restore()
      canopy()
      paint(g, null, pal.ink, 0.034)
      oval(g, 0, top + 0.005, 0.07, 0.036)
      paint(g, pal.ink)
      line(g, pal.ink, 0.05, [0, top - 0.035], [0, top])
    })
  },
})

export const ukiyo: Realm = {
  id: 'ukiyo',
  school: 'Woodblock print, Edo',
  names: [['View from', 'Evening at', 'Sudden Swell at', 'Fair Wind over'], ['Blue Pearl Strait', 'Rolling Bay', 'the Koi Falls', 'Nine Umbrellas', 'the Far Mountain', 'Ferryman’s Point']],
  pals: [
    { ground: '#efe0c0', ink: '#1c2f3d', sea: '#2d6470', deepsea: '#1e4553', pale: '#9cc0b8', foam: '#f6f0de', red: '#cf4a36', sky: '#eba287', green: '#54704c', deep: '#1e4553', glow: '#f6f0de' },
    { ground: '#e7e0c8', ink: '#22303a', sea: '#3c7568', deepsea: '#27524a', pale: '#aecdb0', foam: '#f7f3e2', red: '#d2583a', sky: '#d9c26e', green: '#5e7a42', deep: '#27524a', glow: '#f7f3e2' },
    { ground: '#e9d6c4', ink: '#2a2738', sea: '#5a5f82', deepsea: '#3a3d5e', pale: '#b9b5c6', foam: '#f8efe4', red: '#c43d43', sky: '#d98a94', green: '#5b6a58', deep: '#3a3d5e', glow: '#f8efe4' },
  ],
  ring: { fill: '#cf4a36', ink: '#1c2f3d', lw: 0.035 },
  glaze: 'paper',
  // Three commas, chasing.
  // Wiped on the block, so it goes from deep at the top to pale at the foot.
  ball: (g, b, pal) => {
    inBall(g, b, BLUE, (h, r) => {
      const wipe = h.createLinearGradient(0, -r, 0, r)
      wipe.addColorStop(0, 'rgba(14,34,128,0.5)')
      wipe.addColorStop(0.5, 'rgba(14,34,128,0)')
      h.fillStyle = wipe
      h.fillRect(-r, -r, r * 2, r * 2)
      turned(h, b, sliver('rgba(214,226,255,0.62)', 0.14))
    })
    rim(g, b, pal.ink, 0.026)
  },
  ground(g, pal, rng) {
    const sky = g.createLinearGradient(0, 0, 0, H)
    sky.addColorStop(0, pal.pale)
    sky.addColorStop(0.09, pal.ground)
    sky.addColorStop(0.45, pal.ground)
    sky.addColorStop(0.78, pal.sky)
    sky.addColorStop(1, pal.sky)
    g.fillStyle = sky
    g.fillRect(0, 0, W, H)
    // The grain of the block.
    g.globalAlpha = 0.09
    for (let i = 0; i < 60; i++) {
      const y = rng.range(0, H)
      curve(g, [[0, y], [2.6, y + rng.range(-0.06, 0.06)], [6, y + rng.range(-0.08, 0.08)], [W, y]])
      paint(g, null, pal.ink, rng.range(0.008, 0.02))
    }
    g.globalAlpha = 1
    clouds(g, rng, W, H, '#c8a878', '#fffaf0', 0.12)
    // The sea along the foot of it.
    for (let r = 0; r < 3; r++) {
      const y = H - 0.64 + r * 0.24
      const step = 0.5
      for (let x = -0.25 + (r % 2) * 0.25; x < W + 0.3; x += step) {
        for (const [q, fill] of [[0.27, pal.sea], [0.19, pal.foam], [0.12, pal.pale], [0.055, pal.deepsea]] as const) {
          disc(g, x, y + 0.24, q)
          paint(g, fill, pal.ink, 0.016)
        }
      }
    }
  },
  track(g, pal, run) {
    // A current: the water it goes on, in lines.
    g.lineCap = 'butt'
    runPath(g, run)
    paint(g, null, pal.ink, 0.62)
    paint(g, null, pal.sea, 0.56)
    for (const [d, w, ink] of [[-0.2, 0.05, pal.foam], [-0.1, 0.03, pal.pale], [0.02, 0.06, pal.deepsea], [0.13, 0.03, pal.pale], [0.21, 0.04, pal.foam]] as const) {
      runPath(g, run, d)
      paint(g, null, ink, w)
    }
    ends(run, (x, y, a) => frame(g, x, y, a, () => {
      for (const [d, r] of [[-0.24, 0.1], [-0.08, 0.13], [0.1, 0.12], [0.25, 0.1]] as const) { disc(g, -0.03, d, r); paint(g, pal.foam, pal.ink, 0.022) }
      for (const d of [-0.15, 0.02, 0.18]) { disc(g, 0.09, d, 0.05); paint(g, pal.foam, pal.ink, 0.018) }
    }))
  },
  kit: [
    wave,
    onden,
    carp,
    barrel,
    crane,
    contraption({
      name: 'the ferry',
      weight: 1.3,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.along((f) => [-0.5 + n * f, Math.sin(f * n * TAU * 0.75) * 0.03 * Math.min(1, f * 6, (1 - f) * 6)], n / 1.2, n * 14)
        return { path: p, s: null }
      },
      draw(l) {
        const { g, pal, n } = l
        swell(g, pal, -0.5, n - 0.5, 0.3, l.clock * 1.4, 0.2, pal.pale)
        g.save()
        g.beginPath()
        g.rect(-0.5, -1, n, 2)
        g.clip()
        l.near(0.7, 0.7, ([x, y0], age) => {
          const y = y0 + 0.2
          frame(g, x, y, Math.sin(age * 5) * 0.05, () => {
            for (const [d, o] of [[-0.34, 0], [0.3, 0.4]] as const) {
              const w = Math.sin(age * 6 + o)
              person(g, { h: 0.52, skin: pal.foam, limb: 0.045, cloth: pal.red, trunk: 0.13, head: 0.05 }, { hip: [d, 0.04], lean: 0.2 + w * 0.2, hands: [[d + 0.14, -0.06], [d + 0.14, -0.06]], feet: [[d + 0.1, 0.08], [d - 0.04, 0.08]] }, (_k, h, r) => { oval(g, h[0], h[1] - r * 0.6, r * 1.7, r * 0.6); paint(g, pal.ground, pal.ink, 0.016) })
              line(g, pal.ink, 0.024, [d + 0.14, -0.06], [d - 0.08 - w * 0.14, 0.28])
            }
            curve(g, [[-0.62, -0.1], [-0.42, 0.05], [0.42, 0.05], [0.66, -0.14], [0.5, 0.16], [0, 0.2], [-0.46, 0.16]], true)
            paint(g, pal.ground, pal.ink, 0.028)
            line(g, pal.red, 0.026, [-0.44, 0.1], [0.5, 0.1])
          })
        })
        g.restore()
      },
      over(l) {
        const { g, pal, n } = l
        swell(g, pal, -0.5, n - 0.5, 0.42, l.clock * -1.9 + 1, 0.1, pal.sea)
        for (const x of [-0.42, n - 0.62]) claws(g, pal, [[x - 0.06, 0.4], [x + 0.08, 0.36], [x + 0.18, 0.42]], 0.85)
      },
    }),
    litter,
    contraption<{ out: number }>({
      name: 'the thread falls',
      on: ['DDD', 'DDDD'],
      leans: () => [[0, -1]],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, -0.5)
        p.along((f) => [Math.sin(f * n * 2.4) * 0.09 * (1 - f), -0.5 + (n - 0.25) * (f * 0.55 + f * f * 0.45)], n / 2.0, 20)
        const out = p.t
        p.to(0, n - 0.5)
        return { path: p, s: { out } }
      },
      draw(l) {
        const { g, pal, n } = l
        rect(g, -0.4, -0.5, 0.8, n, pal.sea, pal.ink, 0.03)
        for (let i = 0; i < 9; i++) {
          const x = -0.35 + i * 0.0875
          const at = (((l.clock * (1.3 + (i % 3) * 0.3) + i * 0.37) % 1) + 1) % 1
          line(g, i % 2 ? pal.foam : pal.deepsea, 0.045, [x, -0.48], [x, n - 0.6])
          for (let y = at - 1; y < n; y += 1) line(g, i % 2 ? pal.pale : pal.sea, 0.05, [x, Math.max(-0.46, y - 0.5)], [x, Math.min(n - 0.6, Math.max(-0.46, y - 0.2))])
        }
        for (const d of [-1, 1]) {
          curve(g, [[d * 0.36, -0.5], [d * 0.46, 0], [d * 0.38, n / 2 - 0.4], [d * 0.48, n - 1], [d * 0.44, n - 0.5], [d * 0.52, n - 0.5], [d * 0.52, -0.5]], true)
          paint(g, pal.green, pal.ink, 0.028)
        }
      },
      over(l, s) {
        const { g, pal, n } = l
        for (const x of [-0.26, 0.02, 0.27]) line(g, pal.foam, 0.03, [x, -0.48], [x, n - 0.7])
        const k = kick(l.since(s.out), 0.08, 0.6)
        claws(g, pal, [[-0.38, n - 0.58], [-0.22, n - 0.64], [-0.04, n - 0.6], [0.14, n - 0.65], [0.28, n - 0.58]], 1 + k * 0.35)
      },
    }),
    umbrella,
    contraption({
      name: 'the koi',
      weight: 1.6,
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.along((f) => [Math.sin(f * n * Math.PI) * 0.07, 0.5 - n * f], n / 1.35, n * 12)
        return { path: p, s: null }
      },
      draw(l) {
        const { g, pal, n } = l
        rect(g, -0.42, 0.5 - n, 0.84, n, pal.deepsea, pal.ink, 0.03)
        for (let i = 0; i < 8; i++) {
          const x = -0.35 + i * 0.1
          const at = (((l.clock * (1.1 + (i % 3) * 0.25) + i * 0.31) % 1) + 1) % 1
          for (let y = at - 1; y < n; y += 1) {
            const a = Math.max(0, Math.min(n, y))
            const b = Math.max(0, Math.min(n, y + 0.55))
            if (b > a) line(g, i % 2 ? pal.pale : pal.sea, 0.04, [x, 0.5 - n + a], [x, 0.5 - n + b])
          }
        }
        // In from under the one foam and out under the other.
        g.save()
        g.beginPath()
        g.rect(-0.7, 0.42 - n, 1.4, n + 0.1)
        g.clip()
        l.near(0.3, 0.8, ([x, y], age) => frame(g, x, y + 0.2, Math.sin(age * 4) * 0.12, () => koi(g, pal, age)))
        g.restore()
      },
      over(l) {
        const { g, pal, n } = l
        claws(g, pal, [[-0.36, 0.42], [-0.2, 0.46], [-0.02, 0.44], [0.16, 0.47], [0.3, 0.42]], 1.05)
        claws(g, pal, [[-0.4, 0.55 - n], [-0.24, 0.51 - n], [0.24, 0.52 - n], [0.36, 0.55 - n]], 0.9)
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the bamboo shoot',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0, 0.16)
        const a = p.t
        p.in(0, 1.04 - n, 0.42 * n + 0.2, 'out')
        const b = p.t
        p.to(0, 0.5 - n)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const k = l.since(s.a)
        const up = k < s.b - s.a
        const f = shuttle(l, s.a, s.b)
        const y = 0.16 + (0.88 - n) * (up ? 1 - (1 - f) ** 2 : f) + BALL * 0.96
        const sway = (q: number) => Math.sin(l.clock * 1.6 + q) * 0.012 * (0.44 - q)
        // It is said that one can hear it grow.
        g.save()
        g.beginPath()
        g.rect(-0.7, -n, 1.4, n + 0.43)
        g.clip()
        const joint = 0.44
        for (let i = 0; y + i * joint < 0.44; i++) {
          const a = y + i * joint
          const w = 0.1 + Math.min(0.035, i * 0.012)
          const x = sway(a)
          const out = Math.min(1, Math.max(0, (0.44 - a) / 0.6)) * (i ? 1 : 0)
          const d = i % 2 ? 1 : -1
          for (const [t, s2] of [[-0.45, 1], [0.1, 0.85], [0.6, 0.62]] as const) frame(g, x + d * w * 0.7, a + 0.02, d > 0 ? t : Math.PI - t, () => { curve(g, [[0, 0], [0.14, -0.05], [0.4, 0.015], [0.14, 0.055]], true); paint(g, t > 0.3 ? pal.sea : pal.green, pal.ink, 0.018) }, Math.max(0.01, out * s2))
          round(g, x - w, a, w * 2, joint + 0.02, 0.03)
          paint(g, i % 2 ? pal.green : pal.pale, pal.ink, 0.028)
          line(g, pal.foam, 0.024, [x - w * 0.45, a + 0.07], [x - w * 0.45, a + joint - 0.08])
          line(g, pal.ink, 0.045, [x - w - 0.02, a + 0.015], [x + w + 0.02, a + 0.015])
        }
        g.restore()
        // The husks of it, thrown open at the foot.
        for (const d of [-1, 1]) { curve(g, [[0, 0.5], [d * 0.14, 0.24], [d * 0.34, 0.14], [d * 0.28, 0.36], [d * 0.2, 0.5]], true); paint(g, pal.sky, pal.ink, 0.028); line(g, pal.ink, 0.014, [d * 0.12, 0.46], [d * 0.26, 0.24]) }
        curve(g, [[-0.42, 0.5], [-0.2, 0.41], [0.02, 0.45], [0.24, 0.4], [0.42, 0.5]], true)
        paint(g, pal.deepsea, pal.ink, 0.026)
      },
    }),
    wrestler,
    contraption<{ in: number; tip: number; out: number; cx: number }>({
      name: 'the deer scarer',
      weight: 2.2,
      on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      clear: (on) => (on.startsWith('RR') ? [[0, 1]] : []),
      leans: (on) => [[on.startsWith('RR') ? 0 : -1, 1]],
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const at = (a: number, q = 0.4): Pt => [cx + SPOUT[0] + Math.cos(a) * q, SPOUT[1] + Math.sin(a) * q - 0.05]
        const p = new Path()
        p.to(cx - 0.24, 0)
        p.hop(...at(UPRIGHT), 0.24, 0.06)
        const into = p.t
        p.along((f) => at(UPRIGHT + (OVER - UPRIGHT) * smooth(f), 0.4 + f * 0.08), 0.42, 18)
        const out = p.t
        p.hop(cx + 0.5, 1, 0.12, 0.0)
        p.to(...exitOf(on))
        return { path: p, s: { in: into, tip: into, out, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        const k = l.since(s.in)
        const d = s.out - s.in
        const a = k < d ? UPRIGHT + (OVER - UPRIGHT) * smooth(k / d) : UPRIGHT + (OVER - UPRIGHT) * (1 - ramp01(k, d + 0.08, d + 0.42) ** 2) - wobble(Math.max(0, k - d - 0.42), 0.4, 2) * 0.05
        const clack = k - d - 0.42
        const cane = (x0: number, x1: number, y: number) => { line(g, pal.ink, 0.1, [x0, y], [x1, y]); line(g, pal.green, 0.062, [x0, y], [x1, y]) }
        if (s.cx) cane(-0.5, s.cx - 0.36, 0.25)
        if (ex > s.cx + 0.6) cane(s.cx + 0.42, ex, 1.25)
        frame(g, s.cx, 0, 0, () => {
          // The stone it knocks on, and a little water that has nowhere to be.
          curve(g, [[-0.52, 1.46], [-0.5, 1.22], [-0.32, 1.12], [-0.14, 1.24], [-0.1, 1.46]], true)
          paint(g, pal.pale, pal.ink, 0.03)
          curve(g, [[-0.02, 1.47], [0.1, 1.4], [0.34, 1.4], [0.46, 1.47]], true)
          paint(g, pal.sea, pal.ink, 0.02)
          for (const x of [-0.12, 0.08]) { line(g, pal.ink, 0.07, [x, 1.46], [x, 0.5]); line(g, pal.green, 0.036, [x, 1.46], [x, 0.5]) }
          frame(g, ...SPOUT, a, () => {
            round(g, -0.56, -0.17, 1.02, 0.34, 0.03)
            paint(g, pal.green, pal.ink, 0.03)
            for (const x of [-0.3, 0.1]) { line(g, pal.ink, 0.022, [x, -0.17], [x, 0.17]); line(g, pal.pale, 0.02, [x + 0.03, -0.15], [x + 0.03, 0.15]) }
            line(g, pal.pale, 0.03, [-0.5, -0.09], [0.36, -0.09])
            // Cut on the slant, so it can be filled.
            curve(g, [[0.44, 0.17], [0.32, 0.0], [0.4, -0.17], [0.54, -0.04]], true)
            paint(g, pal.ink)
          })
          if (clack > 0 && clack < 0.36) for (const q of [-2.7, -2.2, -1.7]) { const r = 0.26 + clack * 0.3; line(g, pal.red, 0.034, [-0.36 + Math.cos(q) * r, 1.1 + Math.sin(q) * r], [-0.36 + Math.cos(q) * (r + 0.1), 1.1 + Math.sin(q) * (r + 0.1)]) }
        })
      },
      over(l, s) {
        const { g, pal } = l
        const k = l.since(s.in)
        const d = s.out - s.in
        if (k > d) return
        frame(g, s.cx + SPOUT[0], SPOUT[1], UPRIGHT + (OVER - UPRIGHT) * smooth(k / d), () => {
          curve(g, [[0.2, 0.17], [0.28, 0.02], [0.44, 0.06], [0.45, 0.17]], true)
          paint(g, pal.green, pal.ink, 0.024)
        })
      },
    }),
    fans,
  ],
  props: [
    {
      w: 3, h: 2, max: 1, of: 'mountain',
      draw(g, pal) {
        disc(g, 0.72, 0.62, 0.36)
        paint(g, pal.red)
        curve(g, [[0.1, 1.9], [0.8, 1.42], [1.24, 0.84], [1.5, 0.44], [1.66, 0.4], [1.84, 0.46], [2.14, 0.9], [2.5, 1.45], [2.95, 1.9]])
        g.closePath()
        paint(g, pal.sea, pal.ink, 0.03)
        poly(g, [[1.27, 0.8], [1.5, 0.44], [1.66, 0.4], [1.84, 0.46], [2.08, 0.8], [1.96, 0.96], [1.86, 0.82], [1.74, 1.06], [1.62, 0.84], [1.48, 1.0], [1.4, 0.82]])
        paint(g, pal.foam, pal.ink, 0.022)
        for (const [x, y, w] of [[0.05, 1.5, 1.2], [1.9, 1.62, 1.1], [0.8, 1.8, 1.4]] as const) { round(g, x, y, w, 0.12, 0.06); paint(g, pal.ground, pal.ink, 0.018) }
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal, rng) {
        const title = rng.pick(['青玉波乗之圖', '球行不止之景', '富嶽転玉図'])
        rect(g, 0.28, 0.14, 0.44, 1.42, pal.foam, pal.ink, 0.026)
        rect(g, 0.32, 0.18, 0.36, 1.34, null, pal.red, 0.012)
        const s = 1.24 / title.length
        ;[...title].forEach((c, i) => say(g, c, 0.5, 0.3 + i * s, Math.min(0.23, s * 0.98), mincho, pal.ink))
        rect(g, 0.38, 1.62, 0.24, 0.24, pal.red)
        say(g, '玉', 0.5, 1.75, 0.18, mincho, pal.foam)
      },
    },
    {
      w: 2, h: 2, max: 1,
      draw(g, pal) {
        // A pine that has had wind all its life.
        curve(g, [[0.4, 1.95], [0.62, 1.5], [0.5, 1.12], [0.86, 0.8], [1.3, 0.7]])
        paint(g, null, pal.ink, 0.16)
        paint(g, null, '#7a5a3c', 0.1)
        curve(g, [[0.52, 1.2], [0.3, 0.98], [0.26, 0.86]])
        paint(g, null, pal.ink, 0.08)
        for (const [x, y, r] of [[0.32, 0.72, 0.3], [0.86, 0.5, 0.38], [1.42, 0.62, 0.42], [1.2, 1.0, 0.3], [0.74, 1.08, 0.2]] as const) {
          g.beginPath()
          g.ellipse(x, y, r, r * 0.52, 0, Math.PI, TAU)
          g.closePath()
          paint(g, pal.green, pal.ink, 0.026)
          for (let i = -4; i < 5; i++) line(g, pal.ink, 0.012, [x, y], [x + i * r * 0.2, y - r * 0.42 * Math.sqrt(1 - (i * 0.2) ** 2)])
        }
        curve(g, [[0.05, 1.98], [0.4, 1.84], [0.8, 1.98]])
        paint(g, pal.green, pal.ink, 0.026)
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal, rng) {
        for (let i = 0; i < 3; i++) {
          const w = rng.range(0.8, 1.4)
          round(g, rng.range(0.04, 1.96 - w), 0.2 + i * 0.22, w, 0.16, 0.08)
          paint(g, i % 2 ? pal.pale : pal.foam, pal.ink, 0.02)
        }
      },
    },
    {
      w: 1, h: 1, max: 1,
      draw(g, pal) {
        for (const x of [0.28, 0.72]) line(g, pal.red, 0.09, [x, 0.92], [x, 0.24])
        line(g, pal.red, 0.09, [0.2, 0.44], [0.8, 0.44])
        curve(g, [[0.08, 0.14], [0.5, 0.22], [0.92, 0.14]])
        paint(g, null, pal.ink, 0.13)
        paint(g, null, pal.red, 0.09)
      },
    },
    {
      w: 1, h: 1, max: 2,
      draw(g, pal, rng) {
        for (let i = 0; i < 3; i++) {
          const x = rng.range(0.15, 0.7)
          const y = 0.25 + i * 0.25
          curve(g, [[x - 0.13, y - 0.05], [x - 0.03, y - 0.02], [x, y + 0.03], [x + 0.04, y - 0.03], [x + 0.15, y - 0.07]])
          paint(g, null, pal.ink, 0.024)
        }
      },
    },
    {
      w: 3, h: 2, max: 1,
      draw(g, pal, rng) {
        // It has come on to rain, on the bridge, all at once.
        round(g, 0.06, 0.06, 2.88, 1.88, 0.04)
        paint(g, pal.pale, pal.ink, 0.03)
        g.save()
        rect(g, 0.075, 0.075, 2.85, 1.85, pal.pale)
        g.clip()
        rect(g, 0, 0, 3, 0.34, pal.deepsea)
        curve(g, [[0, 0.3], [0.5, 0.4], [1.1, 0.3], [1.7, 0.44], [2.4, 0.32], [3, 0.42], [3, 0.2], [0, 0.2]], true)
        paint(g, pal.deepsea)
        curve(g, [[-0.1, 1.0], [0.6, 0.9], [1.4, 0.92], [2.2, 0.84], [3.1, 0.9], [3.1, 1.06], [-0.1, 1.1]], true)
        paint(g, pal.sea)
        for (let i = 0; i < 4; i++) { const x = 0.34 + i * 0.78; for (const d of [0, 0.12]) line(g, pal.ink, 0.05, [x + d, 1.42 - Math.sin(((x + d) / 3) * Math.PI) * 0.2], [x + d, 1.95]) }
        g.beginPath()
        g.moveTo(-0.1, 1.44)
        g.quadraticCurveTo(1.5, 0.98, 3.1, 1.44)
        g.lineTo(3.1, 1.6)
        g.quadraticCurveTo(1.5, 1.14, -0.1, 1.6)
        g.closePath()
        paint(g, pal.sky, pal.ink, 0.03)
        for (const [x, c, d] of [[0.86, pal.red, 1], [1.62, pal.foam, -1], [2.12, pal.green, -1]] as const) {
          const y = 1.44 - Math.sin((x / 3) * Math.PI) * 0.21
          line(g, pal.ink, 0.04, [x - 0.05, y - 0.2], [x - 0.09 * d, y])
          line(g, pal.ink, 0.04, [x + 0.03, y - 0.2], [x + 0.1 * d, y])
          poly(g, [[x - 0.11, y - 0.16], [x - 0.05, y - 0.42], [x + 0.07, y - 0.42], [x + 0.11, y - 0.16]])
          paint(g, pal.sea, pal.ink, 0.024)
          curve(g, [[x - 0.28 + d * 0.05, y - 0.36], [x + d * 0.05, y - 0.62], [x + 0.28 + d * 0.05, y - 0.36]])
          g.closePath()
          paint(g, c, pal.ink, 0.026)
          for (const q of [-0.12, 0, 0.12]) line(g, pal.ink, 0.012, [x + d * 0.05, y - 0.58], [x + q + d * 0.05, y - 0.38])
        }
        for (let i = 0; i < 70; i++) { const x = rng.range(-0.1, 3.3); const y = rng.range(0, 1.9); const l = rng.range(0.3, 0.7); line(g, pal.ink, 0.009, [x, y], [x - l * 0.22, y + l]) }
        g.restore()
        round(g, 0.06, 0.06, 2.88, 1.88, 0.04)
        paint(g, null, pal.ink, 0.035)
      },
    },
    {
      w: 2, h: 2, max: 1,
      draw(g, pal) {
        // Geese, and the moon, and nobody to see it but you.
        disc(g, 1, 1, 0.84)
        paint(g, pal.foam, pal.ink, 0.028)
        for (const [x, y, s] of [[0.46, 0.78, 0.8], [1.0, 1.0, 1], [1.5, 1.42, 0.86]] as const) frame(g, x, y, 0.32, () => {
          curve(g, [[0.12, -0.05], [0.18, -0.3], [0.08, -0.56], [0.0, -0.3], [-0.04, -0.03]], true)
          paint(g, pal.pale, pal.ink, 0.022)
          curve(g, [[0.44, 0.02], [0.24, -0.04], [0.05, -0.08], [-0.2, -0.04], [-0.34, 0.0], [-0.3, 0.06], [-0.12, 0.09], [0.08, 0.08], [0.26, 0.03]], true)
          paint(g, pal.sea, pal.ink, 0.022)
          curve(g, [[0.08, -0.05], [0.02, -0.3], [-0.2, -0.6], [-0.18, -0.3], [-0.14, -0.03]], true)
          paint(g, pal.deepsea, pal.ink, 0.022)
          for (let i = 0; i < 3; i++) line(g, pal.pale, 0.014, [-0.03 - i * 0.03, -0.1], [-0.1 - i * 0.02, -0.34 + i * 0.05])
          disc(g, 0.37, -0.005, 0.014)
          paint(g, pal.ink)
        }, s)
        for (const [x, y, w] of [[0.1, 1.5, 0.8], [1.1, 1.68, 0.76]] as const) { round(g, x, y, w, 0.12, 0.06); paint(g, pal.ground, pal.ink, 0.02) }
      },
    },
    {
      w: 2, h: 2, max: 1,
      draw(g, pal) {
        // The cat has been at the window all afternoon.
        rect(g, 0.1, 0.1, 1.8, 1.8, pal.sky, pal.ink, 0.03)
        poly(g, [[0.12, 1.34], [0.12, 1.18], [0.5, 1.02], [0.78, 0.8], [0.98, 0.58], [1.08, 0.55], [1.18, 0.58], [1.4, 0.84], [1.66, 1.04], [1.88, 1.16], [1.88, 1.34]])
        paint(g, pal.foam, pal.ink, 0.024)
        rect(g, 0.115, 1.3, 1.77, 0.3, pal.green, pal.ink, 0.02)
        for (let i = 0; i < 5; i++) { const x = 0.36 + i * 0.09; curve(g, [[x, 0.4 + (i % 2) * 0.09], [x + 0.04, 0.44 + (i % 2) * 0.09], [x + 0.09, 0.39 + (i % 2) * 0.09]]); paint(g, null, pal.ink, 0.016) }
        for (let i = 1; i < 6; i++) line(g, pal.ink, 0.034, [0.1 + i * 0.3, 0.1], [0.1 + i * 0.3, 1.58])
        for (const y of [0.52, 1.06]) line(g, pal.ink, 0.028, [0.1, y], [1.9, y])
        rect(g, 0.06, 1.56, 1.88, 0.34, pal.sea, pal.ink, 0.03)
        curve(g, [[0.98, 1.62], [0.86, 1.3], [0.94, 1.04], [1.14, 0.94], [1.34, 1.04], [1.46, 1.34], [1.44, 1.62]], true)
        paint(g, pal.foam, pal.ink, 0.032)
        poly(g, [[0.96, 0.96], [0.94, 0.7], [1.06, 0.8], [1.2, 0.8], [1.32, 0.7], [1.3, 0.96], [1.2, 1.08], [1.06, 1.08]])
        paint(g, pal.foam, pal.ink, 0.032)
        curve(g, [[0.99, 1.06], [1.13, 1.14], [1.28, 1.06]])
        paint(g, null, pal.red, 0.05)
        curve(g, [[1.42, 1.56], [1.66, 1.52], [1.72, 1.36], [1.6, 1.3]])
        paint(g, null, pal.ink, 0.1)
        paint(g, null, pal.foam, 0.055)
        curve(g, [[1.28, 1.16], [1.4, 1.26], [1.43, 1.5], [1.3, 1.52], [1.22, 1.34]], true)
        paint(g, pal.ink)
        poly(g, [[0.96, 0.92], [0.955, 0.74], [1.05, 0.815], [1.1, 0.82], [1.06, 0.94]])
        paint(g, pal.ink)
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal, rng) {
        // Wisteria, and a swallow going under it.
        line(g, pal.ink, 0.07, [0, 0.12], [1, 0.05])
        for (const [x, l] of [[0.18, 1.2], [0.44, 1.5], [0.7, 1.05], [0.9, 0.7]] as const) {
          line(g, pal.green, 0.02, [x, 0.1], [x, 0.1 + l])
          for (let i = 0; i < l * 13; i++) {
            const y = 0.3 + i * 0.078
            const w = 0.1 * (1 - i / (l * 13 + 1.5))
            for (const d of [-1, 1]) { oval(g, x + d * w * 0.8 + rng.range(-0.012, 0.012), y, 0.042, 0.032, d * 0.5); paint(g, (i + (d > 0 ? 1 : 0)) % 3 ? pal.sky : pal.foam, pal.ink, 0.011) }
          }
          for (const d of [-1, 1]) { oval(g, x + d * 0.08, 0.18, 0.09, 0.035, d * 0.5); paint(g, pal.green, pal.ink, 0.014) }
        }
        frame(g, 0.62, 1.72, -0.3, () => {
          curve(g, [[0.2, -0.02], [0.06, -0.07], [-0.1, -0.03], [-0.3, -0.12], [-0.16, 0.02], [-0.3, 0.12], [-0.06, 0.05], [0.1, 0.04]], true)
          paint(g, pal.ink)
          curve(g, [[0.04, -0.04], [-0.08, -0.2], [-0.24, -0.26], [-0.08, -0.03]], true)
          paint(g, pal.ink)
          disc(g, 0.13, 0.0, 0.03)
          paint(g, pal.red)
        })
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal) {
        // The lantern from the gate.
        line(g, pal.ink, 0.04, [0.5, 0], [0.5, 0.2])
        rect(g, 0.28, 0.18, 0.44, 0.12, pal.ink)
        curve(g, [[0.3, 0.3], [0.7, 0.3], [0.92, 0.56], [0.94, 0.98], [0.86, 1.34], [0.68, 1.56], [0.32, 1.56], [0.14, 1.34], [0.06, 0.98], [0.08, 0.56]], true)
        paint(g, pal.red, pal.ink, 0.035)
        for (let i = 0; i < 9; i++) { const y = 0.42 + i * 0.13; const w = 0.42 * Math.sqrt(1 - ((y - 0.94) / 0.78) ** 2); curve(g, [[0.5 - w, y], [0.5, y + 0.035], [0.5 + w, y]]); paint(g, null, pal.ink, 0.014) }
        say(g, '玉', 0.5, 0.95, 0.52, mincho, pal.ink, 1, pal.foam, 0.05)
        rect(g, 0.3, 1.55, 0.4, 0.11, pal.ink)
        for (let i = 0; i < 5; i++) line(g, pal.red, 0.024, [0.42 + i * 0.04, 1.68], [0.41 + i * 0.045, 1.94])
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal, rng) {
        // Plum, before there is any reason to be cheerful.
        const bough: Pt[] = [[0, 0.88], [0.4, 0.7], [0.72, 0.74], [1.1, 0.5], [1.5, 0.46], [1.96, 0.2]]
        curve(g, bough)
        paint(g, null, pal.ink, 0.1)
        paint(g, null, '#7a5a3c', 0.055)
        for (const [a, b, c] of [[[0.42, 0.7], [0.56, 0.4], [0.5, 0.12]], [[1.1, 0.5], [1.12, 0.26], [1.3, 0.06]], [[0.78, 0.72], [1.1, 0.8], [1.36, 0.94]], [[1.5, 0.46], [1.7, 0.56], [1.92, 0.58]]] as [Pt, Pt, Pt][]) { curve(g, [a, b, c]); paint(g, null, pal.ink, 0.036) }
        for (const [x, y] of [[0.5, 0.14], [0.55, 0.42], [0.3, 0.66], [0.78, 0.6], [1.13, 0.3], [1.3, 0.08], [1.36, 0.92], [1.08, 0.72], [1.62, 0.34], [1.9, 0.56], [1.46, 0.6]] as const) {
          const r = 0.062 + rng.next() * 0.02
          const o = rng.next()
          for (let i = 0; i < 5; i++) { const a = o + (i / 5) * TAU; disc(g, x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, r * 0.66); paint(g, i % 5 === 4 && r > 0.075 ? pal.sky : pal.foam, pal.ink, 0.013) }
          disc(g, x, y, r * 0.34)
          paint(g, pal.red)
        }
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal) {
        // Irises, by the plank bridge.
        for (const [x, a, h] of [[0.2, -0.16, 1.1], [0.36, -0.05, 1.3], [0.52, 0.06, 1.2], [0.66, 0.12, 1.36], [0.82, 0.2, 1.05]] as const) { curve(g, [[x - 0.05, 1.9], [x + a * 0.5 - 0.03, 1.9 - h * 0.6], [x + a * 1.2, 1.9 - h], [x + a * 0.5 + 0.04, 1.9 - h * 0.55], [x + 0.05, 1.9]], true); paint(g, pal.green, pal.ink, 0.02) }
        for (const [x, y] of [[0.3, 0.62], [0.72, 0.36]] as const) {
          line(g, pal.ink, 0.045, [x, y], [x + 0.02, 1.86])
          line(g, pal.green, 0.02, [x, y], [x + 0.02, 1.86])
          for (const d of [-1, 1]) { curve(g, [[x, y - 0.02], [x + d * 0.17, y - 0.06], [x + d * 0.26, y + 0.12], [x + d * 0.14, y + 0.18]], true); paint(g, pal.deepsea, pal.ink, 0.022) }
          curve(g, [[x - 0.03, y + 0.02], [x - 0.12, y - 0.2], [x, y - 0.3], [x + 0.12, y - 0.2], [x + 0.03, y + 0.02]], true)
          paint(g, pal.sea, pal.ink, 0.022)
          curve(g, [[x - 0.07, y], [x - 0.07, y + 0.18], [x, y + 0.26], [x + 0.07, y + 0.18], [x + 0.07, y]], true)
          paint(g, pal.deepsea, pal.ink, 0.022)
          line(g, pal.foam, 0.03, [x, y + 0.03], [x, y + 0.13])
        }
        rect(g, 0.02, 1.86, 0.96, 0.09, pal.sky, pal.ink, 0.024)
      },
    },
  ],
}
