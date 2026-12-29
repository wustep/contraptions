import { H, W } from '../atlas'
import { BALL, BLUE, clouds, contraption, curve, disc, ends, even, exitOf, frame, inBall, kick, line, oval, paint, Path, poly, ramp01, rect, rim, round, row, runOf, runPath, say, sliver, smooth, TAU, turned, wobble, type G, type Live, type Pal, type Pt, type Realm } from '../kit'
import { about, person, taper } from '../figures'
import { CURRENT, HALF, lip, oarsman, shelf, tuck, wave } from '../great/middle'
import { onden } from '../great/second'
import { litter } from '../small/middle'
import { wrestler } from '../small/steps'

/** A woodblock print: flat colour let run at the edges, one hard line round everything, and the sea in charge. */

const mincho = '700 $ "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", "Songti SC", serif'

/** On down the falls from `y0` to `y1`, `q` of the way out from the middle: as wide as the current at either end, where it joins it, and `w` to a side in between. `lap` is how far it goes in under what it joins. */
function chute(g: G, w: number, y0: number, y1: number, q: number, lap = 0.024): void {
  const [a, b] = [q * HALF, q * w]
  g.lineTo(a, y0 - lap)
  g.lineTo(a, y0)
  g.bezierCurveTo(a, y0 + 0.16, b, y0 + 0.1, b, y0 + 0.34)
  g.lineTo(b, y1 - 0.34)
  g.bezierCurveTo(b, y1 - 0.1, a, y1 - 0.16, a, y1)
  g.lineTo(a, y1 + lap)
}
/** The whole of a falls that wide: the colour of it, and a line down either side. */
function falls(g: G, pal: Pal, w: number, y0: number, y1: number, fill: string, lap = 0.012): void {
  const side = (q: number) => { g.beginPath(); chute(g, w, y0, y1, q, lap) }
  side(1)
  // The other side is the same from the foot up, turned round.
  frame(g, 0, y0 + y1, Math.PI, () => chute(g, w, y0, y1, 1, lap))
  g.closePath()
  paint(g, fill)
  for (const q of [-1, 1]) { side(q); paint(g, null, pal.ink, 0.03) }
}
/** The threads a falls has of its own, that come in between the lines of the current: where, as those are, and which ink. */
const THREADS = [[-0.255, 'deepsea'], [-0.15, 'foam'], [-0.04, 'foam'], [0.075, 'foam'], [0.17, 'foam'], [0.255, 'deepsea']] as const
/** The bed of the water, `x` along `n` cells of it: it comes up to the bank at either end. */
const bed = (x: number, n: number): number => 0.27 + 0.25 * Math.sin((x / n) * Math.PI) ** 0.5
/** That water, all but `short` of it at the ends, with its top at `y` or so. */
function swell(g: G, pal: Pal, n: number, y: number, t: number, fill: string, short = 0): void {
  const on = Array.from({ length: n * 16 + 1 }, (_, i) => short + ((n - short * 2) * i) / (n * 16))
  const top = on.map((x): Pt => [x - 0.5, Math.min(bed(x, n), y + 0.05 - Math.abs(Math.sin((x - 0.5) * 3.1 + t)) * 0.09)])
  poly(g, [...top, ...on.map((x): Pt => [x - 0.5, bed(x, n)]).reverse()])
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

/* ------------------------------------------------------------------ the ferry */

/** When the ball is in the boat, and how long it takes it to get out again and off along the current. */
const [ABOARD, ASHORE] = [0.58, 0.42]
/** How far it is from the end of the track to the middle of a boat that is in, and from there to the ball. */
const [BERTH, SEAT] = [0.66, 0.18]
type Boat = { x: number; y: number; stroke: number; pull: number; duck: number }
/** The boat that took a ball `age` ago, `n` cells over, `off` when it got there. It is in again by `home`, backing water, and one that is not `lone` goes behind the next. */
function boat(n: number, off: number, home: number, age: number, lone = false): Boat {
  const [a, z] = [BERTH - 0.5, n - 0.5 - BERTH]
  const row = (u: number, strokes: number): [at: number, stroke: number, pull: number] => {
    const stroke = 0.75 + strokes * u
    return [smooth(u) - 0.03 * Math.sin(stroke * TAU) * Math.sin(Math.PI * u), stroke, u > 0 && u < 1 ? Math.max(0, Math.sin(stroke * TAU)) : 0]
  }
  if (age < off + 0.06) {
    const [at, stroke, pull] = row(ramp01(age, ABOARD, off - 0.04), n - 1)
    return { x: a + (z - a) * at, y: 0.045 * kick(age - ABOARD, 0.05, 0.45), stroke, pull, duck: ramp01(age, 0.25, 0.36) * (1 - ramp01(age, 0.42, 0.6)) }
  }
  const u = ramp01(age, off + 0.06, home)
  const [at, stroke, pull] = row(u, lone ? 1 : Math.max(1, Math.round((home - off) / 0.8)))
  const aside = Math.min(0.45 / (home - off - 0.06), 0.4)
  return { x: z + (a - z) * at, y: lone ? 0 : -0.1 * smooth(ramp01(u, 0, aside)) * (1 - smooth(ramp01(u, 1 - aside, 1))), stroke: 1.5 - stroke, pull, duck: 0 }
}
/** Over with a ball and back for another: one boat of them is always on its way to somebody. */
const ferry = contraption<{ off: number }>({
  name: 'the ferry',
  weight: 1.3,
  on: ['RRR', 'RRRR'],
  make(_rng, on) {
    const n = runOf(on)
    const off = n / 1.2 - ASHORE
    const at = (t: number): Pt => { const b = boat(n, off, 1e9, t); return [b.x + SEAT, b.y + 0.03] }
    const p = new Path().in(-0.4, 0, 0.1)
    p.hop(...at(ABOARD), ABOARD - 0.1, 0.45)
    p.along((f) => at(ABOARD + (off - ABOARD) * f), off - ABOARD, n * 12)
    p.hop(n - 0.67, 0, 0.31, 0.13).in(n - 0.5, 0, 0.11)
    return { path: p, s: { off } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    swell(g, pal, n, 0.245, l.clock * 1.4, pal.pale)
    for (const b of fleet(l, s.off)) { crew(g, pal, b); if (b.y < 0) hull(g, pal, b) }
    tuck(l, 'in')
    tuck(l, 'out')
  },
  over(l, s) {
    const { g, pal, n } = l
    for (const b of fleet(l, s.off)) if (b.y >= 0) hull(g, pal, b)
    swell(g, pal, n, 0.42, l.clock * -1.9 + 1, pal.sea, 0.15)
  },
})
const WOOD = '#d9b27a'
/** As many boats as it takes for there to be one in whenever a ball comes, whoever is furthest out first. */
function fleet(l: Live, off: number): Boat[] {
  const many = l.n < 3 ? 1 : Math.ceil((off + 1.1) / l.T)
  return Array.from({ length: many }, (_, i) => boat(l.n, off, many * l.T + 0.2, l.since(0.25) + 0.25 + i * l.T, many === 1)).sort((a, b) => a.y - b.y)
}
/** Him, in the stern, as far down as the side of the boat covers. */
const sits = (g: G, b: Boat, draw: () => void): void => frame(g, b.x - 0.25, b.y + 0.255, 0, draw)
const crew = (g: G, pal: Pal, b: Boat): void => sits(g, b, () => {
  g.beginPath()
  g.rect(-1, -1, 2, 1.06)
  g.clip()
  oarsman(g, pal, 0, 0, b.stroke, -b.duck, 'man')
})
const AWASH = 0.145
/** The near side of the boat, as far as the water comes up it, and the oar over it. */
function hull(g: G, pal: Pal, b: Boat): void {
  frame(g, b.x, b.y + 0.2, 0, () => {
    g.save()
    g.beginPath()
    g.rect(-1, -0.4, 2, 0.4 + AWASH)
    g.clip()
    curve(g, [[-0.44, -0.1], [-0.31, 0.035], [0, 0.05], [0.31, 0.035], [0.44, -0.1], [0.37, 0.14], [0, 0.22], [-0.37, 0.14]], true)
    paint(g, pal.ground, pal.ink, 0.028)
    line(g, pal.red, 0.024, [-0.32, 0.09], [0, 0.1], [0.32, 0.09])
    g.restore()
    line(g, pal.foam, 0.028, [-0.43, AWASH], [0.43, AWASH])
  })
  sits(g, b, () => {
    // The blade goes into the water and out of sight, and leaves a ring there for as long as he pulls.
    const y = AWASH - 0.055 + 0.03
    g.save()
    g.beginPath()
    g.rect(-1, -1, 2, 1 + y)
    g.clip()
    oarsman(g, pal, 0, 0, b.stroke, -b.duck, 'oar')
    g.restore()
    if (b.pull > 0.05) { oval(g, 0.165 + 0.19 * Math.cos(b.stroke * TAU), y, 0.04 + 0.08 * b.pull, 0.022); paint(g, pal.foam, pal.ink, 0.014) }
  })
}

/* ------------------------------------------------------------------ the carp, the tub, and the crane */

const [MOUTH, TAIL] = [0.42, 3.86]
/** The notch in the tail, where a ball comes out, is this much of the way along the cloth. */
const OF = 0.935
const THROUGH = 1.7
/** Where the middle of the cloth is, `f` along it and `t` seconds into its wave: held at the mouth, loose at the tail. */
const ripple = (f: number, t: number): number => (0.03 + f * f * 0.3) * Math.sin(f * 5.2 - t * Math.PI * 2 + 0.6) * smooth(Math.min(1, f * 3))
const girth = (f: number): number => (f < 0.2 ? 0.3 + smooth(f / 0.2) * 0.14 : f < 0.86 ? 0.44 - smooth((f - 0.2) / 0.66) * 0.24 : 0.2 + smooth((f - 0.86) / 0.14) * 0.36)
/** A cloth carp on a line, `long` cells of it from (x, y), with something going down it at each of `lumps`: how far along, and how much of it is in there. */
function streamer(g: G, pal: Pal, x: number, y: number, long: number, fat: number, t: number, body: string, scale: string, lumps: Pt[]): void {
  const at = (f: number, q: number): Pt => {
    const lump = lumps.reduce((m, [u, much]) => m + much * Math.exp(-(((f - u) * long) ** 2) / 0.055), 0)
    return [x + f * long, y + ripple(f, t) * fat * 1.4 + q * (girth(f) * fat + lump * Math.min(1, f * 8) * 0.17 * (0.4 + (1 - girth(f))))]
  }
  const N = 64
  const edge = (q: number): Pt[] => Array.from({ length: N + 1 }, (_, i) => at(i / N, q))
  const outline = () => { const [a, b] = [edge(-1), edge(1)]; g.beginPath(); a.forEach(([u, v], i) => (i ? g.lineTo(u, v) : g.moveTo(u, v))); const m = at(0.93, 0); g.lineTo(m[0], m[1]); b.reverse().forEach(([u, v]) => g.lineTo(u, v)); g.closePath() }
  // The small red one has a single fin below, clear of the blue one's back.
  const small = fat < 1
  for (const [f, q, d] of [[0.34, -1, -1], [0.3, 1, 1], [0.66, 1, 1]] as const) {
    if (small && f > 0.5) continue
    const [fx, fy] = at(f, q * 0.9)
    const w = Math.sin(t * Math.PI * 2 - f * 5) * 0.05 * fat
    const tall = d < 0 ? 0.23 : 0.34
    curve(g, [[fx - 0.08, fy], [fx + 0.1 * fat, fy + d * (tall - 0.08) * fat + w], [fx + 0.42 * fat, fy + d * tall * fat + w], [fx + 0.34 * fat, fy + d * 0.02]], true)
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
  // Each scale meets the next row halfway round, even over the travelling bulge.
  const rows = Math.round(long / 0.2)
  const step = small ? 0.5 : 0.36
  for (let i = Math.ceil(rows * 0.2); i < rows - 2; i++) for (let q = small ? -1 : -2; q <= 1; q++) {
    const f = (i + (q & 1 ? 0.5 : 0)) / rows
    const h = q * step + 0.1
    const [u, a] = at(f, h - step)
    const [, b] = at(f, h + step)
    const [mx, my] = at(f + 0.5 / rows, h)
    g.beginPath()
    g.moveTo(u, a)
    g.quadraticCurveTo(mx, a, mx, my)
    g.quadraticCurveTo(mx, b, u, b)
    paint(g, null, scale, small ? 0.019 : 0.026)
  }
  g.restore()
  outline()
  paint(g, null, pal.ink, 0.034)
  for (const q of [-0.7, -0.35, 0.35, 0.7]) line(g, pal.ink, 0.018, at(0.89, q * 0.8), at(0.93 + 0.07 * Math.abs(q), q))
  // Gill, and eye.
  g.beginPath()
  for (let i = 0; i <= 8; i++) { const [u, v] = at(0.17 + Math.sin((i / 8) * Math.PI) * 0.03, -1 + i / 4); i ? g.lineTo(u, v) : g.moveTo(u, v) }
  paint(g, null, pal.ink, 0.03)
  const [ex, ey] = at(0.09, -0.36)
  disc(g, ex, ey, 0.125 * fat)
  paint(g, pal.foam, pal.ink, 0.026)
  disc(g, ex - 0.01, ey, 0.06 * fat)
  paint(g, pal.ink)
}
/** The ring that holds its mouth open, and the dark in there. */
function mouth(g: G, pal: Pal, x: number, y: number, fat: number): void {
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
    const p = new Path().hop(MOUTH, 0, (MOUTH + 0.5) / 1.7, 0.13)
    const in_ = p.t
    p.along((f) => [MOUTH + (TAIL - MOUTH) * f, ripple(f * OF, f * THROUGH) * 1.4], THROUGH, 60)
    p.hop(4.36, 0, 0.26, 0.1).to(4.5, 0)
    return { path: p, s: { in: in_ } }
  },
  draw(l) {
    const { g, pal } = l
    // The pole, with a pinwheel, and a small red one flying from the top of it.
    g.lineCap = 'butt'
    for (const [ink, w] of [[pal.ink, 0.13], ['#c98d5a', 0.075]] as const) line(g, ink, w, [0.2, 1.45], [0.2, -1.3])
    g.lineCap = 'round'
    line(g, pal.ink, 0.045, [-0.24, 1.46], [0.64, 1.46])
    for (let i = 1; i < 9; i++) line(g, pal.ink, 0.02, [0.15, 1.3 - i * 0.3], [0.25, 1.3 - i * 0.3])
    frame(g, 0.2, -1.32, l.clock * 3.4, () => { for (let i = 0; i < 8; i++) frame(g, 0, 0, (i / 8) * TAU, () => { poly(g, [[0, 0], [0.16, -0.045], [0.17, 0.035]]); paint(g, i % 2 ? pal.red : pal.foam, pal.ink, 0.014) }) })
    streamer(g, pal, 0.38, -1.08, 2.4, 0.4, l.clock + 0.4, pal.red, pal.foam, [])
    mouth(g, pal, 0.38, -1.08, 0.4)
    line(g, pal.ink, 0.02, [0.2, -1.16], [0.4, -1.14])
    line(g, pal.ink, 0.02, [0.2, -0.95], [0.4, -1.02])
    line(g, pal.ink, 0.026, [0.2, -0.36], [MOUTH, -0.26])
    line(g, pal.ink, 0.026, [0.2, 0.36], [MOUTH, 0.26])
    mouth(g, pal, MOUTH, 0, 1)
  },
  over(l, s) {
    const { g, pal } = l
    const lumps: Pt[] = []
    l.each((_b, age) => { const f = (age - s.in) / THROUGH; lumps.push([Math.min(1, f) * OF, smooth(ramp01(f, 0, 0.08)) * (1 - smooth(ramp01(f, 1, 1.12)))]) })
    // All but the mouth of it, and then the near side of the ring: a ball goes in between that and the far one.
    g.save()
    g.beginPath()
    g.rect(0, -2, 5, 4)
    g.ellipse(MOUTH + 0.01, 0, 0.075, 0.3, 0, 0, TAU)
    g.clip('evenodd')
    streamer(g, pal, MOUTH, 0, (TAIL - MOUTH) / OF, 1, l.since(s.in), pal.sea, pal.pale, lumps)
    g.restore()
    g.beginPath()
    g.ellipse(MOUTH + 0.01, 0, 0.075, 0.3, 0, -Math.PI * 0.62, Math.PI * 0.62)
    paint(g, null, pal.red, 0.05)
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
    // The chocks it stands on, cut to the round of it.
    const round_ = (d: number): Pt => [x + d, y + Math.sqrt((R + 0.24) ** 2 - d * d)]
    for (const d of [-1, 1]) { poly(g, [[x + d * 0.6, 1.44], [x + d * 1.3, 1.44], ...[1.24, 1.12, 1, 0.88, 0.76, 0.64].map((q) => round_(d * q))]); paint(g, '#a8683c', pal.ink, 0.032) }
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
    g.moveTo(x + R - 0.03, y)
    g.arc(x, y, R - 0.03, 0, TAU, true)
    paint(g, '#cf9a62', pal.ink, 0.034)
    for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU + 0.05; line(g, pal.ink, 0.018, [x + Math.cos(a) * (R - 0.02), y + Math.sin(a) * (R - 0.02)], [x + Math.cos(a) * (R + 0.12), y + Math.sin(a) * (R + 0.12)]) }
    disc(g, x, y, R + 0.2)
    paint(g, null, pal.ink, 0.13)
    paint(g, null, pal.green, 0.065)
    rect(g, 0.3, 1.41, 3.4, 0.07, pal.ink)
    for (const [a, b] of [[-0.5, 0.66], [3.34, 4.5]]) { rect(g, a, 0.2, b - a, 0.09, '#cf9a62', pal.ink, 0.028) }
    tuck(l, 'in')
    tuck(l, 'out')
    // The cooper, at the staves with a plane, who gets his feet out of the way.
    const k = l.since(s.under)
    const t = k < l.T / 2 ? k : k - l.T
    const air = Math.max(0, 1 - (t / 0.26) ** 2)
    // Down before he goes up, and down again as he lands.
    const bent = t < 0 ? smooth(ramp01(t, -0.54, -0.36)) * (1 - smooth(ramp01(t, -0.36, -0.24))) : smooth(ramp01(t, 0.22, 0.34)) * (1 - smooth(ramp01(t, 0.36, 0.62)))
    const off = t < 0 ? smooth(ramp01(t, -0.52, -0.32)) : 1 - smooth(ramp01(t, 0.34, 0.62))
    const push = Math.sin(l.clock * TAU) * (1 - off)
    const mix = (a: number, b: number) => a + (b - a) * off
    const wood = (q: number): Pt => [x + Math.sin(q) * (R - 0.03), y + Math.cos(q) * (R - 0.03)]
    const hip: Pt = [x + mix(0.02 + push * 0.04, -0.02), y + R - 0.61 + bent * 0.15 - air * 0.44]
    const lean = mix(1.04 + push * 0.04, 0.55)
    const at = 0.5 + push * 0.09
    // On the wood while he is at it, and held up in front of him while he is not.
    const plane: Pt = [mix(wood(at)[0], hip[0] + 0.5), mix(wood(at)[1], hip[1] - 0.02)]
    const tilt = -at * (1 - off)
    const grip = (q: number): Pt => [plane[0] + Math.cos(tilt) * q + Math.sin(tilt) * 0.14, plane[1] + Math.sin(tilt) * q - Math.cos(tilt) * 0.14]
    const foot = (d: number, up: number): Pt => [x + d * (1 - air * 0.45), y + Math.sqrt((R - 0.03) ** 2 - d * d) - 0.045 - air * up]
    const pose = { hip, lean, hands: [grip(0.07), grip(-0.09)] as [Pt, Pt], feet: [foot(0.24, 0.56), foot(-0.34, 0.5)] as [Pt, Pt] }
    // The line round him first. A bigger head would be further from the neck, so that has its own.
    person(g, { h: 1.32, skin: pal.ink, limb: 0.13, trunk: 0.295, head: 0.115, legs: false }, pose, (_n, h) => { disc(g, h[0], h[1], 0.135); paint(g, pal.ink) })
    frame(g, plane[0], plane[1], tilt, () => {
      rect(g, -0.2, -0.11, 0.42, 0.1, '#cf9a62', pal.ink, 0.03)
      line(g, pal.ink, 0.035, [0.0, -0.1], [-0.05, -0.17])
    })
    person(g, { h: 1.32, skin: '#e8b48a', limb: 0.085, trunk: 0.25, cloth: pal.red, head: 0.115, legInk: pal.ink }, pose, (_n, h, r) => {
      // A sash round the coat, a cloth round the brow, and an eye on the work.
      const [u, v] = [Math.sin(lean), -Math.cos(lean)]
      const belt = (q: number, up: number): Pt => [hip[0] + u * up - v * q, hip[1] + v * up + u * q]
      g.lineCap = 'butt'
      curve(g, [belt(-0.127, 0.05), belt(0, 0.02), belt(0.127, 0.05)])
      paint(g, null, pal.deepsea, 0.08)
      g.lineCap = 'round'
      frame(g, h[0], h[1], lean * 0.45, () => {
        line(g, pal.foam, 0.06, [-r * 1.0, -r * 0.3], [r * 0.96, -r * 0.42])
        disc(g, -r * 0.35, -r * 1.05, r * 0.42)
        paint(g, pal.ink)
        disc(g, r * 0.5, r * 0.08, 0.016)
        paint(g, pal.ink)
      })
    })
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
    // It has to be back for the next, however soon that is.
    p.along((f) => aloft(from, to, f), Math.min(1.12, Math.hypot(to[0] - from[0], to[1] - from[1]) / 1.7), 24)
    const b = p.t
    p.to(ex, ey)
    return { path: p, s: { a, b, from, to } }
  },
  draw(l, s) {
    shelf(l, -0.5, s.from[0] + 0.1)
    shelf(l, s.to[0] - 0.1, l.at(1e9).x, s.to[1])
  },
  over(l, s) {
    const { g, pal } = l
    const k = l.since(s.a)
    const d = s.b - s.a
    const laden = k < d
    const f = laden ? k / d : 1 - smooth(Math.min(1, (k - d) / Math.max(0.05, l.T - d)))
    const [x, y0] = aloft(s.from, s.to, f)
    const y = y0 - (laden ? 0 : Math.sin(f * Math.PI) * 0.12)
    // It comes about at either end, by way of facing you.
    const turn = about(l, s.a, s.b)
    const wide = Math.sqrt(Math.max(0, 1 - turn * turn))
    const beat = l.clock * 11
    // Up on the down stroke, and it settles a little between.
    const lift = 0.02 * Math.cos(beat - 0.5)
    const held = laden ? 1 : Math.max(1 - smooth(ramp01(k - d, 0.02, 0.27)), 1 - smooth(ramp01(l.until(s.a), 0.02, 0.27)))
    const a = -0.2 * turn
    const at = (ahead: number, out: number, v: number): Pt => { const u = (ahead * turn + out * wide) * 0.92; return [x - 0.02 * turn + u * Math.cos(a) - v * 0.92 * Math.sin(a), y - 0.36 - lift + u * Math.sin(a) + v * 0.92 * Math.cos(a)] }
    // Its feet are round the ball from above, and out behind when it has not got one.
    const leg = (o: number) => {
      const hip = at(-0.02 + o, o, 0.05)
      const free = at(-0.5 + o, o, 0.1)
      const foot: Pt = [free[0] + (x + o * 1.7 - free[0]) * held, free[1] + (y - 0.215 - free[1]) * held]
      const knee: Pt = [(hip[0] + foot[0]) / 2 - 0.05 * turn * held, (hip[1] + foot[1]) / 2]
      line(g, pal.ink, 0.028, hip, knee, foot)
      for (const q of [-1, 0, 1]) {
        // Each toe lies along the ball, or straight out in line with the leg.
        const r = Math.atan2(foot[1] - y, foot[0] - x) + q * 0.5
        const on: Pt = [x + Math.cos(r) * 0.213, y + Math.sin(r) * 0.213]
        const out: Pt = [foot[0] - 0.1 * turn, foot[1] + q * 0.028 + 0.02]
        line(g, pal.ink, 0.026, foot, [out[0] + (on[0] - out[0]) * held, out[1] + (on[1] - out[1]) * held])
      }
    }
    const wing = (side: 1 | -1) => {
      // The tip comes after the wrist, up and down.
      const much = 0.55 + 0.45 * Math.abs(turn)
      const [up, late] = [0.16 + 0.86 * much * Math.sin(beat), 0.1 + 0.98 * much * Math.sin(beat - 0.8)]
      const o = side < 0 ? 0.1 : 0
      const wrist = [-0.1 + o, side * 0.24, -0.02 - 0.3 * Math.sin(up)]
      const tip = [wrist[0] - 0.28 - 0.1 * Math.cos(late), side * 0.46, wrist[2] - 0.36 * Math.sin(late)]
      const mid = [(wrist[0] + tip[0]) / 2, side * 0.36, (wrist[2] + tip[2]) / 2]
      const edge: Pt[] = [at(0.14 + o, side * 0.03, -0.05), at(wrist[0] + 0.12, wrist[1], wrist[2] - 0.03), at(mid[0] + 0.04, mid[1], mid[2] - 0.03), at(tip[0], tip[1], tip[2])]
      const back: Pt[] = [at(mid[0] - 0.12, mid[1] - side * 0.12, mid[2] * 0.8 + 0.07), at(wrist[0] - 0.16, side * 0.08, wrist[2] * 0.4 + 0.05), at(-0.12 + o, 0, 0.05)]
      curve(g, [...edge, ...back], true)
      paint(g, side < 0 ? pal.pale : pal.foam, pal.ink, 0.026)
      curve(g, [at(mid[0] - 0.02, mid[1], mid[2]), edge[3], back[0], at(wrist[0] - 0.12, side * 0.12, wrist[2] * 0.5 + 0.03)], true)
      paint(g, pal.ink)
    }
    leg(-0.05)
    wing(-1)
    leg(0.05)
    // The tail passes behind her. The breast stays round when seen head on.
    curve(g, [at(-0.28, 0, 0), at(-0.48, 0, 0.05), at(-0.4, 0, 0.1), at(-0.18, 0, 0.06)], true)
    paint(g, pal.ink)
    const side = (u: number, v: number): Pt => at(u * turn - 0.05, u * 0.36 * wide, v)
    curve(g, [side(-0.29, 0), side(-0.05, -0.1), side(0.21, -0.08), side(0.29, 0), side(0.11, 0.09), side(-0.13, 0.07)], true)
    paint(g, pal.foam, pal.ink, 0.026)
    // The neck: broad at the breast and thin at the head, black down the throat and white down the nape.
    const neck = [at(0.13, 0, -0.02), at(0.28, 0, -0.05), at(0.37, 0, -0.13), at(0.43, 0, -0.23), at(0.55, 0, -0.27)]
    const bone = even(neck)
    taper(g, bone, (f) => (0.15 - 0.09 * Math.min(1, f * 1.6)) * (0.55 + 0.45 * Math.min(1, f * 7)), 24, true)
    paint(g, pal.ink)
    taper(g, (f) => { const [u, v] = bone(0.17 + f * 0.72); return [u - 0.022 * turn * (1 - f * 0.5), v - 0.024] }, (f) => 0.05 - 0.028 * f, 14, true)
    paint(g, pal.foam)
    const [hx, hy] = at(0.59, 0, -0.275)
    poly(g, [[hx + 0.03 * turn, hy - 0.022], at(0.84, 0, -0.245), [hx + 0.03 * turn, hy + 0.026]])
    paint(g, pal.ink, pal.ink, 0.012)
    oval(g, hx, hy, 0.062, 0.054)
    paint(g, pal.foam, pal.ink, 0.022)
    oval(g, hx - 0.005 * turn, hy - 0.042, 0.042, 0.022, a)
    paint(g, pal.red)
    disc(g, hx + 0.026 * turn, hy + 0.002, 0.012)
    paint(g, pal.ink)
    wing(1)
  },
})
/** Up from one to the other, steepest in the middle. */
const aloft = (a: Pt, b: Pt, f: number): Pt => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * (0.5 - Math.cos(f * Math.PI) / 2) - Math.sin(f * Math.PI) * 0.06]

/** Where the bamboo is hung, and the way it points empty and full. */
const SPOUT: Pt = [-0.02, 0.62]
const [UPRIGHT, OVER] = [-0.92, 0.62]
/** The mouth of it, which is cut on the slant: where along it, and at what angle. */
const SLANT: [number, number, number] = [0.4, 0, 1.03]
/** Which way it points `k` seconds after something fell in, for one that takes `d` to tip that out. */
const tipped = (k: number, d: number): number => (k < d ? UPRIGHT + (OVER - UPRIGHT) * smooth(k / d) : UPRIGHT + (OVER - UPRIGHT) * (1 - ramp01(k, d + 0.08, d + 0.42) ** 2) - wobble(Math.max(0, k - d - 0.42), 0.4, 2) * 0.05)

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
    // A lacquer rail for all of them to stand on.
    line(g, pal.ink, 0.045, [s.x[0] - 0.24, 0.535], [s.x[s.x.length - 1] + 0.24, 0.535])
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
        // The sticks, no thicker than there is room for between them.
        for (let q = 0; q <= folds; q++) line(g, pal.ink, Math.max(0.009, Math.min(0.028, (to - from) * 0.0095)), [0, 0], at(from + ((to - from) * q) / folds, 0.18))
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
        for (const a of [from, to]) line(g, pal.ink, 0.036, [0, 0], at(a, LEAF + 0.005))
        disc(g, 0, 0, 0.036)
        paint(g, pal.red, pal.ink, 0.024)
      }, FOLD)
    })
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
/** How much lower down the pole her hand is than his. */
const HERS = 0.085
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
    const face = () => oval(g, 0.045, -0.095, 0.054, 0.072, -0.12)
    face()
    paint(g, pal.foam)
    g.save()
    face()
    g.clip()
    // The hair, as much as the hood lets be seen of it.
    curve(g, [[-0.03, -0.02], [0.0, -0.11], [0.05, -0.142], [0.12, -0.13], [0.12, -0.2], [-0.03, -0.2]], true)
    paint(g, pal.ink)
    g.restore()
    face()
    paint(g, null, fold, 0.013)
    line(g, pal.ink, 0.013, [0.045, -0.105], [0.078, -0.113])
    disc(g, 0.07, -0.062, 0.011)
    paint(g, pal.red)
    curve(g, [[-0.05, 0.03], [0.0, -0.01], [0.055, -0.015]])
    paint(g, null, fold, 0.016)
  })
  // A sleeve to the knee, from the hand on the pole.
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
    for (const [x0, x1] of [[-0.5, s.mid - SPAN - 0.1], [s.mid + SPAN + 0.1, n - 0.5]]) if (x1 - x0 > 0.12) shelf(l, x0, x1)
    // Snow to either side, and none between.
    for (let i = 0; i < 14; i++) {
      const d = i % 2 ? 1 : -1
      const y = (((l.clock * (0.2 + (i % 5) * 0.022) + i * 0.381) % 1) + 1) % 1
      disc(g, s.mid + d * (0.74 + ((i * 0.618) % 1) * 0.24) + Math.sin(l.clock * 1.1 + i * 2) * 0.035, 0.3 + y * (floor - 0.28), 0.02 + (i % 3) * 0.006)
      paint(g, '#fffdf5', pal.pale, 0.008)
    }
    curve(g, [[s.mid - 0.92, floor + 0.08], [s.mid - 0.66, floor - 0.01], [s.mid - 0.34, floor - 0.03], [s.mid, floor + 0.01], [s.mid + 0.32, floor - 0.04], [s.mid + 0.64, floor - 0.02], [s.mid + 0.92, floor + 0.08], [s.mid + 0.4, floor + 0.09], [s.mid - 0.4, floor + 0.09]], true)
    paint(g, pal.foam, pal.ink, 0.028)
    // They watch it go over: he from the start of it, she to the end.
    const q = k / s.dur
    const eyes = (at: number) => -0.1 - 0.26 * smooth(ramp01(q, at - 0.3, at)) * (1 - smooth(ramp01(q, at + 0.3, at + 0.55)))
    frame(g, s.mid - 0.2, floor, 0, () => lover(g, pal, pal.ink, pal.sea, pal.foam, pal.deepsea, eyes(0.42), give))
    frame(g, s.mid + 0.2, floor, 0, () => lover(g, pal, pal.foam, pal.pale, pal.red, pal.ink, eyes(0.6), give + HERS), -1, 1)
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
      // A hand each round the pole, his over hers.
      for (const [d, y] of [[1, HERS], [-1, 0]]) {
        const v = floor - 0.66 - GRIP + y
        curve(g, [[d * 0.07, v - 0.02], [d * 0.02, v - 0.042], [-d * 0.045, v - 0.034], [-d * 0.052, v + 0.03], [d * 0.02, v + 0.04], [d * 0.07, v + 0.034]], true)
        paint(g, pal.foam, pal.ink, 0.018)
        for (const q of [-0.012, 0.012]) line(g, pal.ink, 0.01, [-d * 0.05, v + q], [d * 0.005, v + q])
      }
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
        for (const [q, fill] of [[0.27, pal.pale], [0.19, pal.ground], [0.12, pal.pale], [0.055, pal.ground]] as const) {
          disc(g, x, y + 0.24, q)
          paint(g, fill, pal.sea, 0.01)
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
    for (const [d, w, ink] of CURRENT) {
      runPath(g, run, d)
      paint(g, null, pal[ink], w)
    }
    // Along the level it breaks, and going down it hangs. Going up, what it runs into has the end of it in hand.
    ends(run, (x, y, a, side) => {
      const [along, down] = [Math.round(Math.cos(a)), Math.round(Math.sin(a))]
      if (along) frame(g, x, y, 0, () => lip(g, pal, 'level', side * along), along, 1)
      else if (down > 0) frame(g, x, y, a, () => lip(g, pal, 'sheer', side))
    })
  },
  kit: [
    wave,
    onden,
    carp,
    barrel,
    crane,
    ferry,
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
      draw(l, s) {
        const { g, pal, n } = l
        // The current goes over the edge as it is, lines and all, and opens out between green banks.
        g.lineCap = 'butt'
        falls(g, pal, 0.49, -0.5, n - 0.5, pal.green, 0)
        falls(g, pal, 0.4, -0.5, n - 0.5, pal.sea)
        for (const [d, w, ink] of CURRENT) { g.beginPath(); chute(g, 0.4, -0.5, n - 0.5, (-d * l.flip) / HALF); paint(g, null, pal[ink], w) }
        g.lineCap = 'round'
        // Where it is wide more threads come in, and there is something going down every one of them.
        THREADS.forEach(([d, ink], i) => {
          const x = (-d * l.flip * 0.4) / HALF
          const [y0, y1] = [-0.12 - (i % 2) * 0.05, n - 0.88 + (i % 2) * 0.05]
          line(g, pal[ink], 0.035, [x, y0], [x, y1])
          for (let y = y0 - 1 + ((((l.clock * (1.3 + (i % 3) * 0.3) + i * 0.37) % 1) + 1) % 1); y < y1; y++) {
            const [a, b] = [Math.max(y0, y), Math.min(y1, y + 0.3)]
            if (b > a) line(g, ink === 'foam' ? pal.pale : pal.sea, 0.04, [x, a], [x, b])
          }
        })
        // At the foot it leaps up, and higher as the ball goes in.
        frame(g, 0, n - 0.5, -Math.PI / 2, () => lip(g, pal, 'sheer', -l.flip), 1 + 0.4 * kick(l.since(s.out - 0.1), 0.12, 0.6), 1)
      },
      over(l) {
        const { g, pal, n } = l
        // The two white lines at the sides come down in front, one to either side of the ball.
        g.lineCap = 'butt'
        for (const [d, w, ink] of [CURRENT[0], CURRENT[4]]) { const x = (-d * l.flip * 0.4) / HALF; line(g, pal[ink], w, [x, -0.16], [x, n - 0.84]) }
        g.lineCap = 'round'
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
        falls(g, pal, 0.42, 0.5 - n, 0.5, pal.deepsea)
        for (let i = 0; i < 8; i++) {
          const x = -0.35 + i * 0.1
          const at = (((l.clock * (1.1 + (i % 3) * 0.25) + i * 0.31) % 1) + 1) % 1
          for (let y = at - 1; y < n; y += 1) {
            const a = Math.max(0.2, Math.min(n - 0.2, y))
            const b = Math.max(0.2, Math.min(n - 0.2, y + 0.55))
            if (b > a) line(g, i % 2 ? pal.pale : pal.sea, 0.04, [x, 0.5 - n + a], [x, 0.5 - n + b])
          }
        }
        // In from under the current that it leaves, and out under the one that it comes to.
        g.save()
        g.beginPath()
        g.rect(-0.7, 0.5 - n, 1.4, n)
        g.clip()
        l.near(0.5, 1.0, ([x, y], age) => frame(g, x, y + 0.2, Math.sin(age * 4) * 0.12, () => koi(g, pal, age)))
        g.restore()
        frame(g, 0, 0.5, -Math.PI / 2, () => lip(g, pal, 'sheer', l.flip))
        // With no current under it to stand on, it hangs there.
        if (l.first) frame(g, 0, 0.5, Math.PI / 2, () => lip(g, pal, 'sheer', -l.flip))
        frame(g, 0, 0.5 - n, Math.PI / 2, () => lip(g, pal, 'sheer', -l.flip))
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
        p.in(0, 1.04 - n, Math.min(1.02, 0.42 * n + 0.2), 'out')
        const b = p.t
        p.to(0, 0.5 - n)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const d = s.b - s.a
        const k = l.since(s.a)
        const left = l.until(s.a)
        // Up under the ball, down again into its husks before the next is there, and then close behind that one.
        const top = 0.16 + BALL * 0.96
        const down = 1 - smooth(ramp01(k, d, l.T - 0.21))
        const y = k < d ? top + (0.88 - n) * (1 - (1 - k / d) ** 2) : left < 0.2 ? top + left * 1.7 : 0.46 + (top + 0.88 - n - 0.46) * down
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
        const a = tipped(k, d)
        const cane = (x0: number, x1: number, y: number) => { line(g, pal.ink, 0.1, [x0, y], [x1, y]); line(g, pal.green, 0.062, [x0, y], [x1, y]) }
        if (s.cx) { cane(-0.5, s.cx - 0.36, 0.25); tuck(l, 'in') }
        if (ex > s.cx + 0.6) { cane(s.cx + 0.42, ex, 1.25); tuck(l, 'out') }
        frame(g, s.cx, 0, 0, () => {
          // The stone it knocks on, and a little water that has nowhere to be.
          curve(g, [[-0.52, 1.46], [-0.5, 1.18], [-0.32, 1.05], [-0.14, 1.17], [-0.1, 1.46]], true)
          paint(g, pal.pale, pal.ink, 0.03)
          curve(g, [[-0.02, 1.47], [0.1, 1.4], [0.34, 1.4], [0.46, 1.47]], true)
          paint(g, pal.sea, pal.ink, 0.02)
          // One post beyond it and one on this side, and a pin through from the one to the other.
          const post = (x: number, y: number) => { line(g, pal.ink, 0.07, [x, 1.44], [x, y]); line(g, pal.green, 0.036, [x, 1.44], [x, y]) }
          post(SPOUT[0] + 0.1, SPOUT[1] - 0.06)
          frame(g, ...SPOUT, a, () => {
            // Cut on the slant, so it can be filled: dark inside, and a pale edge.
            frame(g, ...SLANT, () => {
              oval(g, 0, 0, 0.198, 0.085)
              paint(g, pal.pale, pal.ink, 0.03)
              oval(g, -0.004, 0.004, 0.15, 0.05)
              paint(g, pal.ink)
            })
          })
        })
      },
      over(l, s) {
        const { g, pal } = l
        const k = l.since(s.in)
        const d = s.out - s.in
        const a = tipped(k, d)
        frame(g, s.cx, 0, 0, () => {
          // The near side of the cane, that whatever is in it is behind.
          frame(g, ...SPOUT, a, () => {
            const side = () => {
              g.beginPath()
              g.moveTo(-0.46, 0.17)
              g.lineTo(-0.46, -0.17)
              g.lineTo(SLANT[0] - Math.cos(SLANT[2]) * 0.198, -0.17)
              g.ellipse(SLANT[0], SLANT[1], 0.198, 0.085, SLANT[2], Math.PI, 0, true)
              g.closePath()
            }
            side()
            paint(g, pal.green)
            for (const x of [-0.26, 0.06]) { line(g, pal.ink, 0.022, [x, -0.17], [x, 0.17]); line(g, pal.pale, 0.02, [x + 0.03, -0.15], [x + 0.03, 0.15]) }
            line(g, pal.pale, 0.03, [-0.4, -0.09], [0.2, -0.09])
            side()
            paint(g, null, pal.ink, 0.03)
          })
          line(g, pal.ink, 0.07, [SPOUT[0], 1.44], [SPOUT[0], SPOUT[1] - 0.06])
          line(g, pal.green, 0.036, [SPOUT[0], 1.44], [SPOUT[0], SPOUT[1] - 0.06])
          disc(g, ...SPOUT, 0.034)
          paint(g, pal.pale, pal.ink, 0.022)
        })
      },
    }),
    fans,
  ],
  props: [
    {
      w: 3, h: 2, max: 1, rows: [3, 5], of: 'mountain',
      draw(g, pal) {
        disc(g, 0.72, 0.62, 0.36)
        paint(g, pal.red)
        const slopes = () => { curve(g, [[0.1, 1.9], [0.8, 1.42], [1.24, 0.84], [1.5, 0.44], [1.66, 0.4], [1.84, 0.46], [2.14, 0.9], [2.5, 1.45], [2.95, 1.9]]); g.closePath() }
        slopes()
        paint(g, pal.sea)
        // The snow is on the mountain, and goes no wider than it does.
        g.save()
        slopes()
        g.clip()
        poly(g, [[1.1, 0.8], [1.3, 0.2], [2.1, 0.2], [2.3, 0.86], [2.08, 0.82], [1.96, 0.96], [1.86, 0.82], [1.74, 1.06], [1.62, 0.84], [1.48, 1.0], [1.4, 0.82], [1.26, 0.88]])
        paint(g, pal.foam, pal.ink, 0.022)
        g.restore()
        slopes()
        paint(g, null, pal.ink, 0.03)
        for (const [x, y, w] of [[0.05, 1.5, 1.2], [1.9, 1.62, 1.1], [0.8, 1.8, 1.4]] as const) { round(g, x, y, w, 0.12, 0.06); paint(g, pal.ground, pal.ink, 0.018) }
      },
    },
    {
      w: 1, h: 2, max: 1, rows: [0, 4],
      draw(g, pal, rng) {
        const title = rng.pick(['青玉波乗之圖', '球行不止之景', '富嶽転玉図'])
        rect(g, 0.28, 0.14, 0.44, 1.42, pal.foam, pal.ink, 0.026)
        rect(g, 0.32, 0.18, 0.36, 1.34, null, pal.red, 0.012)
        const s = 1.24 / title.length
        ;[...title].forEach((c, i) => say(g, c, 0.5, 0.23 + s / 2 + i * s, Math.min(0.23, s * 0.98), mincho, pal.ink))
        rect(g, 0.38, 1.62, 0.24, 0.24, pal.red)
        say(g, '玉', 0.5, 1.75, 0.18, mincho, pal.foam)
      },
    },
    {
      w: 2, h: 2, max: 1, rows: [3, 5],
      draw(g, pal) {
        // A pine that has had wind all its life.
        const wood: [number, Pt[]][] = [[0.1, [[0.42, 1.88], [0.62, 1.5], [0.5, 1.12], [0.86, 0.8], [1.18, 0.72]]], [0.05, [[0.52, 1.2], [0.36, 0.98], [0.32, 0.72]]], [0.05, [[0.82, 0.83], [0.9, 0.66], [0.86, 0.5]]], [0.05, [[1.12, 0.74], [1.24, 0.82], [1.22, 0.96]]], [0.05, [[0.54, 1.3], [0.66, 1.2], [0.74, 1.06]]], [0.05, [[1.1, 0.71], [1.34, 0.69], [1.42, 0.6]]]]
        for (const [w, pts] of wood) { curve(g, pts); paint(g, null, pal.ink, w + 0.05) }
        for (const [w, pts] of wood) { curve(g, pts); paint(g, null, '#7a5a3c', w) }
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
      w: 1, h: 1, max: 1, rows: [5, 6],
      draw(g, pal) {
        g.lineCap = 'butt'
        for (const [ink, q] of [[pal.ink, 0.02], [pal.red, 0]] as const) {
          for (const x of [0.28, 0.72]) line(g, ink, 0.09 + q * 2, [x, 0.92 + q], [x, 0.2])
          line(g, ink, 0.09 + q * 2, [0.18 - q, 0.44], [0.82 + q, 0.44])
        }
        for (const x of [0.28, 0.72]) rect(g, x - 0.075, 0.87, 0.15, 0.07, pal.ink)
        g.lineCap = 'round'
        curve(g, [[0.08, 0.14], [0.5, 0.22], [0.92, 0.14]])
        paint(g, null, pal.ink, 0.13)
        paint(g, null, pal.red, 0.09)
      },
    },
    {
      w: 1, h: 1, max: 1, rows: [0, 4],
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
        // The deck is a quadratic arch. Both feet and the heads of the posts meet that same curve.
        const deck = (x: number) => 1.21 + 0.23 * ((x - 1.5) / 1.6) ** 2
        for (let i = 0; i < 4; i++) { const x = 0.34 + i * 0.78; for (const d of [0, 0.12]) line(g, pal.ink, 0.05, [x + d, deck(x + d) + 0.06], [x + d, 1.95]) }
        g.beginPath()
        g.moveTo(-0.1, 1.44)
        g.quadraticCurveTo(1.5, 0.98, 3.1, 1.44)
        g.lineTo(3.1, 1.6)
        g.quadraticCurveTo(1.5, 1.14, -0.1, 1.6)
        g.closePath()
        paint(g, pal.sky, pal.ink, 0.03)
        for (const [x, c, d] of [[0.86, pal.red, 1], [1.62, pal.foam, -1], [2.12, pal.green, -1]] as const) {
          const y = deck(x)
          line(g, pal.ink, 0.04, [x - 0.05, y - 0.2], [x - 0.09, deck(x - 0.09)])
          line(g, pal.ink, 0.04, [x + 0.03, y - 0.2], [x + 0.1, deck(x + 0.1)])
          poly(g, [[x - 0.11, y - 0.16], [x - 0.05, y - 0.42], [x + 0.07, y - 0.42], [x + 0.11, y - 0.16]])
          paint(g, WOOD, pal.ink, 0.024)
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
      w: 2, h: 2, max: 1, rows: [0, 3],
      draw(g, pal) {
        // Geese, and the moon, and nobody to see it but you.
        disc(g, 1, 1, 0.84)
        paint(g, pal.foam, pal.ink, 0.028)
        for (const [x, y, s] of [[1.0, 0.54, 0.58], [0.54, 1.02, 0.58], [1.28, 1.22, 0.66]] as const) frame(g, x, y, 0.32, () => {
          // Up from the shoulder, and back from the wrist; the near one shows the feathers at the edge of it.
          const wing = (d: number, fill: string) => { curve(g, [[0.12 + d, -0.03], [0.2 + d, -0.24], [0.1 + d, -0.4], [-0.16 + d, -0.56], [-0.42 + d, -0.6], [-0.26 + d, -0.42], [-0.13 + d, -0.24], [-0.12 + d, -0.01]], true); paint(g, fill, pal.ink, 0.022 / s) }
          wing(0.12, pal.pale)
          poly(g, [[-0.28, 0.0], [-0.46, -0.03], [-0.44, 0.07], [-0.28, 0.06]])
          paint(g, pal.deepsea, pal.ink, 0.02 / s)
          // Body, neck and head all in one, and a bill.
          poly(g, [[0.5, -0.055], [0.62, -0.02], [0.5, 0.015]])
          paint(g, pal.red, pal.ink, 0.018)
          curve(g, [[-0.32, 0.03], [-0.14, -0.07], [0.08, -0.08], [0.22, -0.04], [0.38, -0.055], [0.47, -0.08], [0.54, -0.03], [0.48, 0.02], [0.38, 0.01], [0.24, 0.05], [0.08, 0.1], [-0.14, 0.09]], true)
          paint(g, pal.sea, pal.ink, 0.022 / s)
          wing(0, pal.deepsea)
          for (let i = 0; i < 3; i++) line(g, pal.pale, 0.014, [-0.05 + i * 0.05, -0.16 - i * 0.03], [-0.2 + i * 0.07, -0.42 + i * 0.02])
          disc(g, 0.47, -0.035, 0.014)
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
        paint(g, pal.pale, pal.ink, 0.024)
        rect(g, 0.115, 1.3, 1.77, 0.3, pal.green, pal.ink, 0.02)
        for (const [x, y] of [[0.44, 0.41], [0.52, 0.32], [0.57, 0.22]] as const) { curve(g, [[x, y], [x + 0.04, y + 0.04], [x + 0.09, y - 0.01]]); paint(g, null, pal.ink, 0.016) }
        for (let i = 1; i < 6; i++) line(g, pal.ink, 0.034, [0.1 + i * 0.3, 0.115], [0.1 + i * 0.3, 1.58])
        for (const y of [0.52, 1.06]) line(g, pal.ink, 0.028, [0.1, y], [1.9, y])
        rect(g, 0.06, 1.56, 1.88, 0.34, pal.sea, pal.ink, 0.03)
        // The tail comes out of the back of it, and thins to the end.
        const tail = even([[1.34, 1.5], [1.54, 1.56], [1.7, 1.5], [1.73, 1.36], [1.63, 1.27]])
        taper(g, tail, (f) => 0.15 - 0.085 * f, 20, true)
        paint(g, pal.foam, pal.ink, 0.032)
        // What is on it goes to its edge and no further.
        const marked = (shape: () => void, mark: () => void) => {
          shape()
          paint(g, pal.foam)
          g.save()
          g.clip()
          mark()
          g.restore()
          shape()
          paint(g, null, pal.ink, 0.032)
        }
        marked(() => curve(g, [[0.98, 1.62], [0.86, 1.3], [0.94, 1.04], [1.14, 0.94], [1.34, 1.04], [1.46, 1.34], [1.44, 1.62]], true), () => {
          curve(g, [[0.84, 0.95], [1.13, 1.13], [1.44, 0.95]])
          paint(g, null, pal.red, 0.05)
        })
        taper(g, (f) => tail(f * 0.4), (f) => 0.118 - 0.034 * f, 10)
        paint(g, pal.foam)
        marked(() => {
          g.beginPath()
          g.moveTo(0.94, 0.7)
          g.lineTo(1.06, 0.8)
          g.lineTo(1.2, 0.8)
          g.lineTo(1.32, 0.7)
          g.bezierCurveTo(1.36, 0.94, 1.3, 1.09, 1.13, 1.09)
          g.bezierCurveTo(0.96, 1.09, 0.9, 0.94, 0.94, 0.7)
          g.closePath()
        }, () => {
          poly(g, [[0.9, 0.6], [1.12, 0.8], [1.06, 0.94], [0.9, 0.92]])
          paint(g, pal.ink)
        })
        curve(g, [[1.28, 1.16], [1.4, 1.26], [1.43, 1.5], [1.3, 1.52], [1.22, 1.34]], true)
        paint(g, pal.ink)
      },
    },
    {
      w: 1, h: 2, max: 1, rows: [0, 3],
      draw(g, pal, rng) {
        // Wisteria, and a swallow going under it.
        line(g, pal.ink, 0.07, [0, 0.12], [1, 0.05])
        for (const [x, l] of [[0.13, 1.2], [0.375, 1.15], [0.62, 1.05], [0.865, 0.7]] as const) {
          line(g, pal.green, 0.02, [x, 0.1], [x, 0.1 + l])
          for (let i = 0; i < l * 13; i++) {
            const y = 0.3 + i * 0.078
            const w = 0.1 * (1 - i / (l * 13 + 1.5))
            // Each on a stalk of its own, for as long as they are far enough out to want one.
            line(g, pal.green, 0.016, [x - w * 0.8, y], [x, y - 0.035], [x + w * 0.8, y])
            for (const d of [-1, 1]) { oval(g, x + d * w * 0.8 + rng.range(-0.012, 0.012), y, 0.042, 0.032, d * 0.5); paint(g, (i + (d > 0 ? 1 : 0)) % 3 ? pal.sky : pal.foam, pal.ink, 0.011) }
          }
          for (const d of [-1, 1]) { oval(g, x + d * 0.08, 0.18, 0.09, 0.035, d * 0.5); paint(g, pal.green, pal.ink, 0.014) }
        }
        frame(g, 0.62, 1.72, -0.3, () => {
          curve(g, [[0.2, -0.02], [0.06, -0.07], [-0.1, -0.03], [-0.3, -0.12], [-0.16, 0.02], [-0.3, 0.12], [-0.06, 0.05], [0.1, 0.04]], true)
          paint(g, pal.ink)
          curve(g, [[0.04, -0.04], [-0.08, -0.2], [-0.24, -0.26], [-0.08, -0.03]], true)
          paint(g, pal.ink)
          disc(g, 0.13, 0.0, 0.022)
          paint(g, pal.red)
        })
      },
    },
    {
      w: 1, h: 2, max: 1, rows: [0, 4],
      draw(g, pal) {
        // The lantern from the gate.
        line(g, pal.ink, 0.04, [0.5, 0], [0.5, 0.2])
        rect(g, 0.28, 0.18, 0.44, 0.12, pal.ink)
        curve(g, [[0.3, 0.3], [0.7, 0.3], [0.92, 0.56], [0.94, 0.98], [0.86, 1.34], [0.68, 1.56], [0.32, 1.56], [0.14, 1.34], [0.06, 0.98], [0.08, 0.56]], true)
        paint(g, pal.red, pal.ink, 0.035)
        g.save()
        g.clip()
        for (let i = 0; i < 9; i++) { const y = 0.42 + i * 0.13; const w = 0.47 * Math.sqrt(1 - ((y - 0.94) / 0.78) ** 2); curve(g, [[0.5 - w, y], [0.5, y + 0.035], [0.5 + w, y]]); paint(g, null, pal.ink, 0.014) }
        g.restore()
        say(g, '玉', 0.5, 0.95, 0.52, mincho, pal.ink, 1, pal.foam, 0.05)

        for (let i = 0; i < 5; i++) line(g, pal.red, 0.024, [0.42 + i * 0.04, 1.62], [0.41 + i * 0.045, 1.94])
        rect(g, 0.3, 1.55, 0.4, 0.11, pal.ink)
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal, rng) {
        // Plum, before there is any reason to be cheerful.
        const bough: Pt[] = [[0, 0.88], [0.4, 0.7], [0.72, 0.74], [1.1, 0.5], [1.5, 0.46], [1.96, 0.2]]
        for (const [a, b, c] of [[[0.42, 0.7], [0.56, 0.4], [0.5, 0.12]], [[1.1, 0.5], [1.12, 0.26], [1.3, 0.06]], [[0.78, 0.72], [1.1, 0.8], [1.36, 0.94]], [[1.5, 0.46], [1.7, 0.56], [1.92, 0.58]]] as [Pt, Pt, Pt][]) { curve(g, [a, b, c]); paint(g, null, pal.ink, 0.036) }
        curve(g, bough)
        paint(g, null, pal.ink, 0.1)
        paint(g, null, '#7a5a3c', 0.055)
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
      w: 1, h: 2, max: 1, rows: [3, 5],
      draw(g, pal) {
        // Irises, by the plank bridge.
        for (const [x, a, h] of [[0.2, -0.16, 1.1], [0.36, -0.05, 1.3], [0.52, 0.06, 1.2], [0.66, 0.12, 1.36], [0.82, 0.2, 1.05]] as const) { curve(g, [[x - 0.05, 1.84], [x + a * 0.5 - 0.03, 1.9 - h * 0.6], [x + a * 1.2, 1.9 - h], [x + a * 0.5 + 0.04, 1.9 - h * 0.55], [x + 0.05, 1.84]], true); paint(g, pal.green, pal.ink, 0.02) }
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
