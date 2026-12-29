import { H, W } from '../atlas'
import { makeRng } from '../../../../../src/core/rng'
import { bell, BLUE, contraption, curve, disc, elbow, exitOf, frame, inBall, kick, line, oval, paint, Path, poly, ramp01, rect, rim, row, runMarks, runOf, smooth, TAU, turned, wobble, type G, type Live, type Pal, type Pt, type Realm, type Rng } from '../kit'

import { WR, WX, WY, bucketWheel, vortex } from '../works'

/** Night, thickly. The air is made of the same strokes as everything in it, and all of it is going round. */

interface Eddy { x: number; y: number; r: number; d: 1 | -1 }
/** Which way the paint runs at a point: along, but round whatever is near enough. */
function flow(x: number, y: number, eddies: Eddy[]): number {
  let vx = 1
  let vy = Math.sin(x * 1.1 + y * 0.8) * 0.45
  for (const e of eddies) {
    const dx = x - e.x
    const dy = y - e.y
    const d = Math.hypot(dx, dy) || 1e-3
    const w = 5 * Math.exp(-((d / e.r) ** 2) * 1.1)
    vx += (-dy / d) * e.d * w
    vy += (dx / d) * e.d * w
  }
  return Math.atan2(vy, vx)
}
/** One stroke: a loaded brush, dragged a little, with its ridge. */
function stroke(g: G, x: number, y: number, a: number, len: number, w: number, ink: string, bend = 0): void {
  const c = Math.cos(a) * len * 0.5
  const s = Math.sin(a) * len * 0.5
  g.beginPath()
  g.moveTo(x - c, y - s)
  g.quadraticCurveTo(x - s * bend, y + c * bend, x + c, y + s)
  g.strokeStyle = ink
  g.lineWidth = w
  g.stroke()
}
/** Many strokes of one brush, a colour at a time: a night of them costs what a dozen would. */
class Loaded {
  private by = new Map<string, number[]>()
  add(x: number, y: number, a: number, len: number, ink: string, bend = 0): void {
    let l = this.by.get(ink)
    if (!l) this.by.set(ink, (l = []))
    const c = Math.cos(a) * len * 0.5
    const s = Math.sin(a) * len * 0.5
    l.push(x - c, y - s, x - s * bend, y + c * bend, x + c, y + s)
  }
  lay(g: G, w: number): void {
    g.lineWidth = w
    // Always in the same order, or whichever colour came first this time would jump to the bottom of the heap.
    for (const [ink, l] of [...this.by].sort(([p], [q]) => (p < q ? -1 : 1))) {
      g.beginPath()
      for (let i = 0; i < l.length; i += 6) { g.moveTo(l[i], l[i + 1]); g.quadraticCurveTo(l[i + 2], l[i + 3], l[i + 4], l[i + 5]) }
      g.strokeStyle = ink
      g.stroke()
    }
  }
}
/** Daubs by the hundred, laid in a few coats, each with its shade under it: as thick to look at, for a tenth of the strokes. */
class Coats {
  private n = 0
  private coats = Array.from({ length: 4 }, () => [new Loaded(), new Loaded()] as const)
  add(rng: Rng, hues: string[], x: number, y: number, a: number, len = 0.24): void {
    const [shade, light] = this.coats[this.n++ % 4]
    shade.add(x + 0.008, y + 0.012, a, len, 'rgba(6,14,20,0.4)')
    light.add(x, y, a, len, rng.pick(hues), rng.range(-0.15, 0.15))
  }
  lay(g: G, w = 0.05): void {
    for (const [shade, light] of this.coats) { shade.lay(g, w); light.lay(g, w) }
  }
}
/** The sky, going down a hole in itself. */
const whirl = vortex(() => ({ ink: '#000', lw: 0.04, a: '', b: '', c: '', pale: '' }), { name: 'the whirl in the sky' })
const DEEP = (r: number) => -0.32 + 1.3 * (1 - Math.min(1, r / 1.25)) ** 1.7
function daub(g: G, rng: Rng, hues: string[], x: number, y: number, a: number, len = 0.24, w = 0.05): void {
  stroke(g, x + 0.008, y + 0.012, a, len, w, 'rgba(6,14,20,0.4)')
  stroke(g, x, y, a, len, w, rng.pick(hues), rng.range(-0.15, 0.15))
}
/** A star, `t` round. */
function starlight(g: G, pal: Pal, x: number, y: number, r: number, t: number, seed: string): void {
  const rng = makeRng(seed)
  disc(g, x, y, r * 0.96)
  g.save()
  g.globalAlpha = 0.5
  paint(g, pal.green)
  g.restore()
  for (let ring = 5; ring >= 1; ring--) {
    const q = (r * ring) / 5.3
    const n = Math.round(6 + ring * 4)
    const loaded = new Loaded()
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + t * (1.6 - ring * 0.2) + ring
      loaded.add(x + Math.cos(a) * q, y + Math.sin(a) * q, a + Math.PI / 2 + 0.16, (TAU * q) / n * 1.15, rng.pick(ring > 4 ? [pal.green, pal.pale, pal.teal] : ring > 2 ? [pal.pale, pal.yellow, pal.lemon] : [pal.yellow, pal.orange, pal.lemon]), 0.12)
    }
    loaded.lay(g, r * 0.17)
  }
  disc(g, x, y, r * 0.2)
  paint(g, pal.lemon)
}
function cypress(g: G, pal: Pal, rng: Rng, x: number, y: number, h: number, w: number, t = 0): void {
  g.lineCap = 'round'
  const hues = [pal.pine, pal.dark, pal.pine, pal.moss, '#6a4a2a']
  for (let i = 0; i < h * 90; i++) {
    const f = rng.next() ** 1.15
    const half = w * (Math.sin(Math.min(1, f * 1.15 + 0.06) * Math.PI) * 0.7 + 0.3) * (1 - f) ** 0.55
    const u = rng.range(-1, 1)
    const sway = Math.sin(f * 5 + t) * 0.07 * w * 3 * f
    daub(g, rng, hues, x + u * half + sway, y - f * h, -Math.PI / 2 + u * 0.34 + Math.sin(f * 9 + u * 3 + t) * 0.34, rng.range(0.14, 0.32) * (0.6 + w), 0.045)
  }
}

/** A point `f` of the way along a bend. */
const bend = ([a, b, c]: [Pt, Pt, Pt], f: number): Pt => [(1 - f) ** 2 * a[0] + 2 * f * (1 - f) * b[0] + f * f * c[0], (1 - f) ** 2 * a[1] + 2 * f * (1 - f) * b[1] + f * f * c[1]]
/** A bough, or a blade, or a trunk: strokes laid along a bend, `w` across at the thick end. */
function limb(g: G, rng: Rng, hues: string[], b: [Pt, Pt, Pt], w: number, lw: number): void {
  const len = Math.hypot(b[2][0] - b[0][0], b[2][1] - b[0][1])
  const n = Math.max(6, Math.round((len / 0.1) * Math.max(1, (w / lw) * 0.9)))
  for (let i = 0; i <= n; i++) {
    const f = i / n
    const [x, y] = bend(b, f)
    const [x1, y1] = bend(b, Math.min(1, f + 0.02))
    const [x0, y0] = bend(b, Math.max(0, f - 0.02))
    const o = rng.range(-0.5, 0.5) * w * (1 - f * 0.7)
    const a = Math.atan2(y1 - y0, x1 - x0)
    daub(g, rng, hues, x - Math.sin(a) * o, y + Math.cos(a) * o, a + rng.range(-0.1, 0.1), 0.2, lw)
  }
}
/** A shape filled with strokes that run the way `along` says: with an edge to it and gone round if it is `hard`, and ragged if not. */
function thick(g: G, pal: Pal, rng: Rng, hues: string[], shape: () => G, [x, y, w, h]: readonly [number, number, number, number], along: (x: number, y: number) => number, n: number, len: number, hard: boolean): void {
  shape()
  const m = g.getTransform()
  const at: Pt[] = []
  for (let i = 0; i < n; i++) {
    const [a, b] = [x + rng.next() * w, y + rng.next() * h]
    if (hard || g.isPointInPath(m.a * a + m.c * b + m.e, m.b * a + m.d * b + m.f)) at.push([a, b])
  }
  g.save()
  if (hard) { paint(g, hues[0]); g.clip() }
  for (const [a, b] of at) daub(g, rng, hues, a, b, along(a, b), len, 0.05)
  g.restore()
  if (hard) { shape(); paint(g, null, pal.ink, 0.035) }
}
function blossom(g: G, pal: Pal, rng: Rng, x: number, y: number, r: number): void {
  const o = rng.next() * TAU
  for (let i = 0; i < 5; i++) { const a = o + (i / 5) * TAU; for (const d of [-0.22, 0.22]) daub(g, rng, ['#fffaf0', '#fdeef0', pal.pale, '#ffffff'], x + Math.cos(a + d) * r * 0.62, y + Math.sin(a + d) * r * 0.62, a, r * 0.7, r * 0.5) }
  for (let i = 0; i < 4; i++) daub(g, rng, [pal.yellow, pal.orange, '#d8788a'], x + rng.range(-0.02, 0.02), y + rng.range(-0.02, 0.02), rng.next() * 3, r * 0.28, r * 0.2)
}

/* ------------------------------------------------------------------ the café, and the bridge */

const mix = (a: number, b: number, f: number): number => a + (b - a) * f
/** The top of the table, seen from the door: `u` along it and `v` away. */
const baize = (u: number, v: number): Pt => [mix(mix(0.22, 0.82, v), mix(3.78, 3.18, v), u), mix(0.66, -0.3, v)]
const onBaize = (u: number, v: number): Pt => { const [x, y] = baize(u, v); return [x, y - 0.17] }
const CLOTH = ['#3f7f4c', '#2f6a44', '#5c9a55', '#4a8c50', '#79aa58']
const cafe = contraption<{ set: number; shot: number }>({
  name: 'the table at the night café',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(5, 1)],
  make() {
    const p = new Path().to(-0.1, 0)
    p.hop(...onBaize(0.14, 0.62), 0.42, 0.3)
    const set = p.t
    p.wait(0.5)
    const shot = p.t
    p.to(...onBaize(0.34, 0.08), 4.6).to(...onBaize(0.57, 0.9), 4.0).to(...onBaize(0.8, 0.1), 3.5).to(...onBaize(0.95, 0.56), 3.0)
    p.hop(4.2, 0, 0.44, 0.34).to(4.5, 0)
    return { path: p, s: { set, shot } }
  },
  draw(l, s) {
    const { g, pal } = l
    g.lineCap = 'round'
    const rng = makeRng('cafe')
    road(g, pal, -0.5, -0.08)
    road(g, pal, 4.12, 4.5)
    // Three lamps on a beam, each in a ring of its own light, and a post at either end of it.
    for (const x of [-0.02, 4.02]) {
      line(g, pal.ink, 0.13, [x, -2.42], [x, 1.2])
      line(g, '#8a4a22', 0.075, [x, -2.42], [x, 1.2])
      for (let i = 0; i < 10; i++) stroke(g, x - 0.01 + (i % 2) * 0.02, -2.2 + i * 0.34, Math.PI / 2, 0.24, 0.022, i % 3 ? '#b5692c' : '#6e3a1c')
    }
    line(g, pal.ink, 0.13, [-0.4, -2.42], [4.4, -2.42])
    line(g, '#8a4a22', 0.075, [-0.4, -2.42], [4.4, -2.42])
    for (let i = 0; i < 14; i++) stroke(g, -0.2 + i * 0.34, -2.43 + (i % 2) * 0.02, 0, 0.24, 0.022, i % 3 ? '#b5692c' : '#6e3a1c')
    for (const [i, x, y] of [[0, 1.1, -1.72], [1, 2, -1.92], [2, 2.9, -1.72]] as const) {
      starlight(g, pal, x, y, 0.36, l.clock * 0.7 + i, `lamp${i}`)
      line(g, pal.ink, 0.045, [x, -2.36], [x, y - 0.24])
      poly(g, [[x - 0.16, y - 0.1], [x + 0.16, y - 0.1], [x + 0.05, y - 0.24], [x - 0.05, y - 0.24]])
      paint(g, pal.pine, pal.ink, 0.03)
    }
    // The landlord, in white, who has all night.
    const u = l.until(s.shot)
    const k = l.since(s.shot)
    // Back, and through: it has got to the ball just as that goes, and a little of the way after it.
    const draw = u < 0.1 ? 0.17 * (1 - (1 - u / 0.1) ** 2) : u < 0.55 ? 0.17 * smooth(1 - (u - 0.1) / 0.45) : -0.13 * (1 - (1 - Math.min(1, k / 0.07)) ** 2) * (1 - smooth(ramp01(k, 0.25, 0.8)))
    // All of him goes with it, from the hips up.
    const up = (x: number, y: number): Pt => [x - draw * 0.25 * ramp01(-y, 0.1, 1.06), y]
    const [bx, by] = onBaize(0.14, 0.62)
    const aim = Math.atan2(onBaize(0.34, 0.08)[1] - by, onBaize(0.34, 0.08)[0] - bx)
    boards(g, pal, -0.12, 4.12, 1.12, 0.34)
    for (const [x, y] of [[0.3, 1.0], [0.62, 1.04]]) {
      line(g, pal.ink, 0.22, [x + 0.04, -0.14], [x, y])
      line(g, '#5f6f6c', 0.15, [x + 0.04, -0.14], [x, y])
      for (let i = 0; i < 6; i++) stroke(g, x + rng.range(-0.03, 0.05), 0.02 + i * 0.16, Math.PI / 2, 0.16, 0.035, rng.pick(['#8a978f', '#4a5856', '#748580']))
      line(g, pal.ink, 0.11, [x - 0.06, y + 0.1], [x + 0.1, y + 0.11])
    }
    line(g, pal.ink, 0.14, up(0.49, -1.14), up(0.51, -1.27))
    line(g, '#d9a05a', 0.08, up(0.49, -1.14), up(0.51, -1.27))
    const smock = () => poly(g, [[0.18, -0.1], up(0.24, -1.06), up(0.44, -1.2), up(0.72, -1.02), [0.8, -0.1]])
    smock()
    paint(g, '#cfd8c4')
    g.save()
    g.clip()
    const coat = new Coats()
    for (let i = 0; i < 46; i++) coat.add(rng, ['#e8ecd8', '#cfd8c4', '#f6f3df', '#b9c9b4', '#e8ecd8'], ...up(0.22 + rng.next() * 0.54, -1.06 + rng.next() * 0.94), Math.PI / 2 + rng.range(-0.3, 0.3), 0.17)
    coat.lay(g)
    g.restore()
    smock()
    paint(g, null, pal.ink, 0.04)
    frame(g, ...up(0.52, -1.36), 0, () => {
      disc(g, 0, 0, 0.17)
      paint(g, '#d9a05a', pal.ink, 0.035)
      for (let i = 0; i < 12; i++) stroke(g, -0.1 + rng.next() * 0.2, -0.12 + rng.next() * 0.08, rng.range(-0.4, 0.4), 0.14, 0.05, rng.pick(['#8a5a1e', '#6e4416', pal.orange]))
      stroke(g, 0.04, 0.07, 0.2, 0.13, 0.04, '#8a5a1e')
      for (const q of [-0.02, 0.08]) { disc(g, q, -0.02, 0.018); paint(g, pal.ink) }
    })
    // The table: legs, cloth, and a frame round it.
    for (const [q, v, h] of [[0.12, 1, 1.24], [0.88, 1, 1.24], [0.05, 0, 1.44], [0.95, 0, 1.44]] as const) {
      const [x, y] = baize(q, v)
      line(g, pal.ink, 0.28, [x, y + 0.2], [x, h - 0.06])
      line(g, '#8a4a22', 0.2, [x, y + 0.2], [x, h - 0.06])
      for (let i = 0; i < 6; i++) stroke(g, x + rng.range(-0.06, 0.06), y + 0.3 + rng.next() * Math.max(0.1, h - y - 0.5), Math.PI / 2, 0.16, 0.045, rng.pick(['#a8602a', '#6e3a1c', '#c47a34']))
    }
    const rim_ = [baize(0, 0), baize(1, 0), baize(1, 1), baize(0, 1)]
    poly(g, [rim_[0], rim_[1], [rim_[1][0] - 0.03, rim_[1][1] + 0.28], [rim_[0][0] + 0.03, rim_[0][1] + 0.28]])
    paint(g, '#8a4a22', pal.ink, 0.045)
    const wood = new Coats()
    for (let i = 0; i < 30; i++) wood.add(rng, ['#a8602a', '#6e3a1c', '#c47a34', '#8a4a22'], 0.36 + rng.next() * 3.28, 0.74 + rng.next() * 0.14, rng.range(-0.08, 0.08), 0.24)
    wood.lay(g)
    poly(g, rim_)
    paint(g, CLOTH[0])
    const nap = [new Loaded(), new Loaded(), new Loaded()]
    for (let i = 0; i < 110; i++) { const [x, y] = baize(0.04 + rng.next() * 0.92, 0.06 + rng.next() * 0.88); nap[i % 3].add(x, y, rng.range(-0.12, 0.12), 0.26, rng.pick(CLOTH)) }
    for (const l_ of nap) l_.lay(g, 0.055)
    // Where the light falls on it, and the other two balls, left where they lie.
    for (let i = 0; i < 22; i++) { const [x, y] = baize(0.36 + rng.next() * 0.28, 0.4 + rng.next() * 0.3); stroke(g, x, y, 0, 0.2, 0.045, rng.pick(['#a9c86a', '#8fb85e', pal.lemon])) }
    poly(g, rim_)
    paint(g, null, pal.ink, 0.2)
    paint(g, null, '#b5692c', 0.13)
    for (const [q, v, c, d] of [[0.86, 0.84, '#c9422a', '#e8745a'], [0.33, 0.8, '#efe8d0', '#ffffff']] as const) {
      const [x, y] = baize(q, v)
      oval(g, x + 0.03, y + 0.02, 0.13, 0.05)
      paint(g, '#24503a')
      disc(g, x, y - 0.1, 0.12)
      paint(g, c, pal.ink, 0.03)
      stroke(g, x - 0.04, y - 0.14, -0.6, 0.08, 0.035, d)
    }
    // The cue, and the arm that has it.
    const off = (d: number): Pt => [bx - Math.cos(aim) * d, by - Math.sin(aim) * d]
    const cue = [off(1.3 + draw), off(0.24 + draw)]
    line(g, pal.ink, 0.085, ...cue)
    line(g, pal.wheat, 0.045, ...cue)
    // One hand goes with it, and it goes through the other.
    const hold = off(0.79 + draw)
    const rest = off(0.54)
    for (const [a, h, side] of [[up(0.36, -1.04), hold, 1], [up(0.68, -0.94), rest, -1]] as [Pt, Pt, 1 | -1][]) {
      const e = elbow(a, h, 0.24, 0.24, side)
      line(g, pal.ink, 0.17, a, e, h)
      line(g, '#e8ecd8', 0.11, a, e, h)
      disc(g, ...a, 0.088)
      paint(g, '#e8ecd8')
      disc(g, ...h, 0.055)
      paint(g, '#d9a05a', pal.ink, 0.025)
    }
  },
})

const HINGE: Pt = [2.98, 0.305]
const DECK = 1.92
/** From the middle of the deck to that of a ball on it. */
const ON = 0.265
const heaveUp = (t: number): number => 0.62 * (t < 0.66 ? smooth(t / 0.66) : 1 - smooth(ramp01(t, 1.32, 1.92)))
/** How far up it the ball is, until it is on the road as well. */
const down = (t: number): number => DECK - 0.12 - (DECK - 0.205) * (t / 1.24) ** 2.1
const bridge = contraption<{ on: number }>({
  name: 'the drawbridge',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(5, 1)],
  leans: () => [[1, -3], [2, -3]],
  make() {
    const p = new Path().to(HINGE[0] - DECK + 0.12, 0.04)
    const on = p.t
    p.along((f) => { const a = heaveUp(f * 1.24); const d = down(f * 1.24); return [HINGE[0] - Math.cos(a) * d + Math.sin(a) * ON, HINGE[1] - Math.sin(a) * d - Math.cos(a) * ON] }, 1.24, 40)
    p.ramp(4.5, 0, 2.407, 1.8)
    return { path: p, s: { on } }
  },
  draw(l, s) {
    const { g, pal } = l
    g.lineCap = 'round'
    const rng = makeRng('langlois')
    // The canal, with the light in it.
    const wet = new Loaded()
    for (let i = 0; i < 120; i++) {
      const y = 0.72 + rng.next() * 0.72
      const x = 0.9 + ((rng.next() * 2.3 + l.clock * (0.1 + rng.next() * 0.12)) % 2.3)
      wet.add(x, y, Math.sin(x * 3 + l.clock + i) * 0.12, 0.26, ['#3f86a8', '#5aa6b8', '#2f6a90', pal.pale, '#7fc0c0', '#3f86a8'][i % 6], 0.1)
    }
    rect(g, 0.92, 0.74, 2.24, 0.72, '#2f6a90')
    wet.lay(g, 0.055)
    const deep = new Loaded()
    for (let i = 0; i < 40; i++) deep.add(0.9 + rng.next() * 2.3, 1.36 + rng.next() * 0.16, rng.range(-0.1, 0.1), 0.26, ['#2f6a90', pal.dark, pal.mid, '#24506e'][i % 4])
    deep.lay(g, 0.055)
    // Two piers of yellow stone, with the bank grown up round the foot of them.
    for (const [x0, x1] of [[-0.42, 1.0], [2.98, 4.42]]) {
      poly(g, [[x0, 0.26], [x1, 0.26], [x1 + (x0 < 1 ? 0.08 : 0), 1.46], [x0 - (x0 < 1 ? 0 : 0.08), 1.46]])
      paint(g, pal.wheat, pal.ink, 0.045)
      const stone = new Coats()
      for (let i = 0; i < 70; i++) stone.add(rng, [pal.wheat, pal.yellow, pal.orange, '#c98a3a', pal.pale], x0 + 0.1 + rng.next() * (x1 - x0 - 0.2), 0.36 + rng.next() * 1.04, rng.range(-0.12, 0.12), 0.22)
      stone.lay(g)
      const bank = new Coats()
      for (let i = 0; i < 54; i++) { const v = rng.next(); bank.add(rng, [pal.pine, pal.moss, pal.hill, pal.moss, pal.pine], x0 - 0.05 + rng.next() * (x1 - x0 + 0.12), 1.38 + v * 0.14, v < 0.5 ? -Math.PI / 2 + rng.range(-0.5, 0.5) : rng.range(-0.15, 0.15), v < 0.5 ? 0.16 : 0.24) }
      bank.lay(g, 0.045)
    }
    const a = heaveUp(l.since(s.on))
    // The deck, up on its hinge.
    const tip: Pt = [HINGE[0] - Math.cos(a) * DECK, HINGE[1] - Math.sin(a) * DECK]
    line(g, pal.ink, 0.13, HINGE, tip)
    line(g, '#a8602a', 0.07, HINGE, tip)
    for (let i = 1; i < 9; i++) stroke(g, mix(HINGE[0], tip[0], i / 9), mix(HINGE[1], tip[1], i / 9), a, 0.12, 0.03, i % 2 ? '#c98a4a' : '#7a4420')
    // The gate it hangs from, and the balance on top of that, which goes up when the deck does.
    const top: Pt = [HINGE[0] + 0.16, -1.62]
    for (const q of [0.3, 0.62]) line(g, pal.ink, 0.06, [HINGE[0] + 0.1 + q * 0.08, mix(0.27, top[1], q)], [HINGE[0] + 0.46 - q * 0.28, mix(0.27, top[1], q)])
    for (const x of [-0.06, 0.32]) {
      line(g, pal.ink, 0.15, [HINGE[0] + 0.14 + x, 0.27], [top[0] + x * 0.12, top[1]])
      line(g, '#7a4a26', 0.09, [HINGE[0] + 0.14 + x, 0.27], [top[0] + x * 0.12, top[1]])
    }
    frame(g, ...top, a, () => {
      line(g, pal.ink, 0.15, [-DECK - 0.04, 0], [1.2, 0.02])
      line(g, '#a8602a', 0.09, [-DECK - 0.04, 0], [1.2, 0.02])
      for (let i = 0; i < 12; i++) stroke(g, -1.8 + i * 0.26, 0, 0, 0.18, 0.035, i % 2 ? '#c98a4a' : '#7a4420')
      rect(g, 0.92, -0.2, 0.42, 0.42, '#8a8f7a', pal.ink, 0.045)
      for (let i = 0; i < 8; i++) stroke(g, 1.03 + (i % 4) * 0.067, -0.1 + Math.floor(i / 4) * 0.18, 0, 0.12, 0.05, i % 2 ? '#b5b89a' : '#6a705e')
    })
    disc(g, ...top, 0.095)
    paint(g, pal.yellow, pal.ink, 0.03)
    const end: Pt = [top[0] - Math.cos(a) * DECK, top[1] - Math.sin(a) * DECK]
    g.setLineDash([0.07, 0.06])
    line(g, pal.ink, 0.045, end, tip)
    g.setLineDash([])
    road(g, pal, -0.5, 1.0)
    road(g, pal, 3.0, 4.5)
    // Reeds on the bank.
    const reeds = new Coats()
    for (let i = 0; i < 26; i++) reeds.add(rng, [pal.pine, pal.moss, pal.yellow, pal.moss], (i % 2 ? 0.98 : 3.0) + rng.range(-0.2, 0.14), 1.4 - rng.next() * 0.3, -Math.PI / 2 + rng.range(-0.35, 0.35), 0.26)
    reeds.lay(g, 0.04)
  },
})

/** A bit of floor for something to stand on. */
function boards(g: G, pal: Pal, a: number, b: number, y: number, deep = 0.09): void {
  const rng = makeRng(`boards${a}`)
  const coats = new Coats()
  for (let i = 0; i < (b - a) * (10 + deep * 90); i++) {
    const v = rng.next()
    coats.add(rng, [pal.wheat, pal.orange, '#a8602a', '#7a4a26'], mix(a, b, rng.next() * (1 - v * 0.12) + v * 0.06), y + v * deep, rng.range(-0.08, 0.08), 0.24)
  }
  coats.lay(g, 0.045)
}
/** Where the smoke is, `f` of the way up from the bowl. */
const curl = (f: number, n: number): Pt => [Math.sin(f * Math.PI * n) * 0.13 * Math.min(1, f * 4), 0.16 - f * (n - 0.34)]
/** Worn. It stands on its heel at (x, y) with the toe to the left, and `a` is how far the toe has gone up. */
function boot(g: G, pal: Pal, x: number, y: number, a: number, which: 'near' | 'far'): void {
  // It goes over on its heel, and up on its toe.
  const on = a > 0 ? 0.12 : -0.62
  frame(g, x + on, y, a, () => {
    g.translate(-on, 0)
    g.lineCap = 'round'
    const hide: Pt[] = [[0.12, 0.0], [0.14, -0.3], [0.12, -0.62], [-0.02, -0.67], [-0.2, -0.62], [-0.23, -0.42], [-0.36, -0.29], [-0.6, -0.22], [-0.68, -0.08], [-0.62, 0.0], [-0.2, -0.01]]
    curve(g, hide, true)
    paint(g, '#4a3222', pal.ink, 0.04)
    const rng = makeRng(`boot${which}`)
    const l = new Loaded()
    for (let i = 0; i < 70; i++) {
      const f = rng.next()
      const up = rng.next()
      const [px, py] = f < 0.5 ? [-0.18 + rng.next() * 0.28, -0.04 - up * 0.56] : [-0.6 + rng.next() * 0.46, -0.03 - up * 0.17]
      l.add(px, py, f < 0.5 ? -1.4 + rng.range(-0.4, 0.4) : -0.3 + rng.range(-0.4, 0.4), 0.1, rng.pick(['#6b4a2c', '#8a6236', '#32221a', '#a57a42', '#5a6b4a', '#7a4a2a']), 0.2)
    }
    l.lay(g, 0.028)
    // The top of it, folded over, and laces that were never done up.
    curve(g, [[0.13, -0.6], [-0.02, -0.71], [-0.22, -0.63], [-0.06, -0.54]], true)
    paint(g, '#1d1512', pal.ink, 0.03)
    curve(g, [[-0.22, -0.63], [-0.3, -0.56], [-0.24, -0.46], [-0.1, -0.52]], true)
    paint(g, '#8a6236', pal.ink, 0.026)
    for (let i = 0; i < 3; i++) line(g, pal.lemon, 0.018, [-0.12 - i * 0.05, -0.46 + i * 0.07], [-0.26 - i * 0.05, -0.42 + i * 0.07])
    curve(g, [[-0.26, -0.42], [-0.36, -0.44], [-0.34, -0.3], [-0.46, -0.28]])
    paint(g, null, pal.lemon, 0.018)
    line(g, pal.ink, 0.06, [-0.64, 0.0], [0.12, 0.0])
    line(g, pal.wheat, 0.02, [-0.6, -0.025], [0.08, -0.03])
  })
}

/** Standing wheat, which leans out of the way of a ball and leans back after it: most of it behind, and some before. */
/** Where his arm goes from, how long it is, and how far round: as the ball comes to it, right back, and as it lets go. */
const SOW = { x: 0.07, y: -0.66, arm: 0.47, low: 1.66, back: 2.2, high: -0.12 }
const inHand = (a: number): Pt => [SOW.x + Math.cos(a) * SOW.arm + 0.02, SOW.y + Math.sin(a) * SOW.arm - 0.17]
function wheat(l: Live, front: 0 | 1): void {
  const { g, pal, n } = l
  const rng = makeRng(front ? 'wheat:near' : 'wheat')
  const balls: number[] = []
  l.near(0.45, 0.6, ([x]) => balls.push(x))
  g.lineCap = 'round'
  for (let i = 0; i < n * (front ? 24 : 44); i++) {
    const x = -0.5 + rng.next() * n
    let lean = Math.sin(l.clock * 1.7 + x * 3) * 0.12 + rng.range(-0.16, 0.16)
    for (const b of balls) lean += 0.8 * Math.exp(-(((x - b - 0.03) / 0.26) ** 2))
    const len = rng.range(0.24, front ? 0.27 : 0.4)
    const y = 0.5 - rng.next() * (front ? 0.02 : 0.08)
    const a = -Math.PI / 2 + Math.max(-1.25, Math.min(1.25, lean))
    stroke(g, x + (Math.cos(a) * len) / 2, y + (Math.sin(a) * len) / 2, a, len, 0.05, rng.pick(front ? [pal.wheat, pal.yellow, pal.orange] : [pal.wheat, pal.yellow, pal.lemon, pal.moss, pal.orange]), 0.1)
  }
  if (!front) return
  const earth = new Coats()
  const clod = makeRng('earth')
  for (let i = 0; i < n * 17; i++) earth.add(clod, ['#7a5330', '#a3744a', '#5a3a24', pal.moss, pal.wheat], clod.range(-0.4, n - 0.6), 0.5 + clod.range(-0.025, 0.045), clod.range(-0.14, 0.14), 0.2)
  earth.lay(g, 0.045)
}

export const gogh: Realm = {
  id: 'gogh',
  school: 'Thick oil on canvas, from a window',
  names: [['Night over', 'The Road with', 'Wheat under', 'Starlight on'], ['the Rolling Hills', 'a Ball and Cypress', 'Eleven Stars', 'the Yellow House', 'a Lot of Wind', 'Somewhere Awake']],
  pals: [
    { ground: '#1f4a52', ink: '#0e2227', teal: '#2f6f74', green: '#5f9a84', mid: '#23555f', dark: '#12303a', pale: '#c9dcb8', yellow: '#f2c233', lemon: '#fbea9a', orange: '#e58a24', pine: '#1f3d2a', moss: '#4a6b34', wheat: '#e0a92e', hill: '#2b5a58', deep: '#e58a24', glow: '#fbea9a' },
    { ground: '#c98f2a', ink: '#3a2412', teal: '#e0ab3a', green: '#d9c65a', mid: '#b9781f', dark: '#8a5418', pale: '#f6e7a6', yellow: '#f7d43c', lemon: '#fff3b4', orange: '#e0661f', pine: '#2c4a2c', moss: '#6a7a30', wheat: '#f2c233', hill: '#7a8a3c', deep: '#1f3d2a', glow: '#fff3b4' },
    { ground: '#4a4460', ink: '#1c1830', teal: '#6a5f86', green: '#8f9a8a', mid: '#3d3752', dark: '#282340', pale: '#e6d6c0', yellow: '#f5b83a', lemon: '#fde9a8', orange: '#e2702f', pine: '#23382f', moss: '#55683a', wheat: '#d99a34', hill: '#4a5a58', deep: '#e2702f', glow: '#fde9a8' },
  ],
  ring: { fill: '#f2c233', ink: '#0e2227', lw: 0.05, bead: '#e58a24', n: 20 },
  ball: (g, b) => {
    // Put on in short strokes that go round with it, none of them far from the blue.
    inBall(g, b, BLUE, (h, r) => {
      for (let i = 0; i < 9; i++) {
        const q = r * (0.3 + (i % 3) * 0.28)
        const a = (i / 9) * TAU + b.spin
        stroke(h, Math.cos(a) * q, Math.sin(a) * q, a + Math.PI / 2, r * 0.6, r * 0.18, ['#1b45cc', '#3a67ea', '#1a3fbe'][i % 3], 0.2)
      }
      // The sliver there is in every ball, in three of them.
      turned(h, b, () => { for (const i of [-1, 0, 1]) stroke(h, i * r * 0.46, r * (0.36 - 0.17 * i * i), -i * 0.55, r * 0.46, r * 0.12, i ? '#6f92f3' : '#86a5fa', 0.12) })
      stroke(h, -r * 0.34, -r * 0.42, -0.7, r * 0.36, r * 0.13, '#a9c2ff', 0.1)
    })
    rim(g, b, '#0b1c60', 0.02)
  },
  ground(g, pal, rng, { free }) {
    rect(g, 0, 0, W, H, pal.ground)
    g.lineCap = 'round'
    const eddies: Eddy[] = []
    for (let i = 0; i < 90 && eddies.length < 6; i++) {
      const x = rng.range(0.8, W - 0.8)
      const y = rng.range(0.6, H - 1.8)
      if (!free(Math.floor(x), Math.floor(y)) || eddies.some((e) => Math.hypot(e.x - x, e.y - y) < 1.7)) continue
      eddies.push({ x, y, r: rng.range(0.6, 1.15), d: rng.sign() as 1 | -1 })
    }
    const land = rng.range(H - 1.2, H - 0.7)
    const sky = [pal.teal, pal.mid, pal.dark, pal.green, pal.teal, pal.mid]
    const bright = [pal.green, pal.pale, pal.yellow, pal.teal]
    for (let i = 0; i < 7800; i++) {
      const x = rng.next() * W
      const y = rng.next() * H
      const hill = land + Math.sin(x * 1.3 + eddies.length) * 0.2
      if (y > hill) {
        const f = (y - hill) / (H - hill)
        if (f < 0.35) daub(g, rng, [pal.hill, pal.moss, pal.dark, pal.pine], x, y, Math.cos(x * 1.3) * 0.25, 0.22)
        else daub(g, rng, [pal.wheat, pal.yellow, pal.orange, pal.wheat, pal.moss], x, y, -1.25 + bell(rng) * 0.22, 0.26, 0.04)
        continue
      }
      const near = eddies.reduce((m, e) => Math.max(m, 1 - Math.hypot(e.x - x, e.y - y) / (e.r * 1.05)), 0)
      daub(g, rng, near > 0 && rng.bool(0.25 + near * 0.6) ? bright : sky, x, y, flow(x, y, eddies), rng.range(0.18, 0.32), rng.range(0.035, 0.06))
    }
    for (const e of eddies) if (rng.bool(0.35)) starlight(g, pal, e.x, e.y, 0.3 + e.r * 0.12, 0, `${e.x}`)
  },
  track(g, pal, run, rng) {
    // A road, in the light of something.
    g.lineCap = 'round'
    for (let k = 0; k < 5; k++) runMarks(run, 0.055, (x, y, a) => {
      const d = rng.range(-0.25, 0.25)
      daub(g, rng, [pal.pale, pal.wheat, pal.lemon, pal.green, pal.pale], x - Math.sin(a) * d, y + Math.cos(a) * d, a + rng.range(-0.12, 0.12), 0.17, 0.045)
    })
    for (const o of [-0.31, 0.31]) runMarks(run, 0.09, (x, y, a) => stroke(g, x - Math.sin(a) * o, y + Math.cos(a) * o, a, 0.13, 0.05, pal.ink))
  },
  kit: [
    {
      // Four sails, and a ball in the crook of every one that comes round.
      ...bucketWheel(() => ({ ink: '#000', lw: 0.04, a: '', b: '', c: '', pale: '' }), { name: 'the windmill', cups: 4 }),
      draw(l, s: { in: number }) {
        const { g, pal } = l
        const rng = makeRng('mill')
        g.lineCap = 'round'
        road(g, pal, -0.5, 0.12)
        // The body of it, brick by stroke.
        poly(g, [[WX - 0.36, WY - 0.2], [WX + 0.36, WY - 0.2], [WX + 0.74, 1.46], [WX - 0.74, 1.46]])
        paint(g, '#6e3320', pal.ink, 0.035)
        const bricks = new Coats()
        for (let i = 0; i < 300; i++) {
          const f = rng.next()
          const w = 0.3 + f * 0.36
          const u = rng.range(-1, 1)
          bricks.add(rng, u < -0.2 ? [pal.orange, '#a5522a', '#c4703a', pal.wheat] : ['#8a4326', '#6e3320', '#a5522a', pal.dark], WX + u * w, WY - 0.16 + f * 2.2, rng.range(-0.12, 0.12), 0.15)
        }
        bricks.lay(g)
        for (const [x, y, w, h] of [[WX - 0.02, 0.18, 0.2, 0.26], [WX + 0.12, 0.78, 0.2, 0.26]] as const) { rect(g, x - w / 2, y - h / 2, w, h, pal.yellow, pal.ink, 0.035); line(g, pal.ink, 0.024, [x, y - h / 2], [x, y + h / 2]) }
        rect(g, WX - 0.3, 1.08, 0.3, 0.4, pal.dark, pal.ink, 0.035)
        curve(g, [[WX - 0.44, WY - 0.12], [WX - 0.36, WY - 0.42], [WX, WY - 0.58], [WX + 0.36, WY - 0.42], [WX + 0.44, WY - 0.12]], true)
        paint(g, pal.pine, pal.ink, 0.035)
        const [cap, grass] = [new Coats(), new Coats()]
        for (let i = 0; i < 26; i++) cap.add(rng, [pal.pine, pal.moss, pal.dark], WX + rng.range(-0.34, 0.34), WY - 0.16 - rng.next() * 0.26, rng.range(-0.3, 0.3), 0.16)
        for (let i = 0; i < 95; i++) grass.add(rng, [pal.wheat, pal.yellow, pal.moss], WX + rng.range(-1.1, 2.05), 1.46 + rng.range(-0.05, 0.04), -1.3 + rng.range(-0.3, 0.3), 0.2)
        cap.lay(g)
        // The road off it, and the post that has the other end of that.
        line(g, pal.ink, 0.11, [3.32, -1.66], [3.32, 1.44])
        line(g, '#7a4a26', 0.06, [3.32, -1.66], [3.32, 1.44])
        for (let i = 0; i < 12; i++) stroke(g, 3.312, -1.52 + i * 0.26, Math.PI / 2, 0.16, 0.022, i % 2 ? '#a8602a' : '#5a3018')
        grass.lay(g, 0.04)
        road(g, pal, WX + 0.4, 3.5, -2)
        const turn = (l.since(s.in) / 2) * (TAU / 4)
        for (let i = 0; i < 4; i++) frame(g, WX, WY, turn + (i / 4) * TAU + Math.PI * (5 / 6), () => {
          const r = makeRng(`sail${(((i - l.count(s.in)) % 4) + 4) % 4}`)
          line(g, pal.ink, 0.1, [0, 0], [WR + 0.06, 0])
          line(g, '#8a5a34', 0.05, [0, 0], [WR + 0.06, 0])
          const cloth = new Coats()
          for (let k = 0; k < 24; k++) cloth.add(r, [pal.pale, pal.lemon, '#ffffff', pal.pale, pal.green], 0.36 + (k % 6) * 0.15 + r.range(-0.02, 0.02), 0.1 + Math.floor(k / 6) * 0.075, r.range(-0.1, 0.1), 0.15)
          cloth.lay(g, 0.055)
          for (let k = 0; k < 7; k++) stroke(g, 0.3 + k * 0.15, 0.2, Math.PI / 2, 0.36, 0.024, pal.ink)
          stroke(g, 0.75, 0.39, 0, 0.96, 0.035, pal.ink)
        })
        disc(g, WX, WY, 0.13)
        paint(g, pal.orange, pal.ink, 0.04)
      },
      over(l, s: { in: number }) {
        const { g, pal } = l
        const turn = (l.since(s.in) / 2) * (TAU / 4)
        for (let i = 0; i < 4; i++) {
          const a = turn + (i / 4) * TAU + Math.PI * (5 / 6)
          const top = Math.cos(a - Math.PI * 1.5)
          frame(g, WX + Math.cos(a) * WR, WY + Math.sin(a) * WR, 0.5 * smooth(Math.max(0, top - 0.86) / 0.14), () => {
            g.beginPath()
            g.arc(0, 0.02, 0.28, 0.1, Math.PI - 0.1)
            g.closePath()
            paint(g, pal.wheat, pal.ink, 0.045)
            g.lineCap = 'round'
            for (let k = 0; k < 5; k++) stroke(g, -0.15 + k * 0.075, 0.14, Math.PI / 2 + (k - 2) * -0.16, 0.13, 0.035, k % 2 ? pal.orange : pal.lemon)
          })
        }
      },
    },
    {
      ...whirl,
      draw(l) {
        const { g, pal } = l
        const rng = makeRng('whirl')
        g.lineCap = 'round'
        road(g, pal, -0.5, -0.1)
        // The tail of it, winding down to the ground.
        const wide = (f: number) => 0.2 + 0.55 * (1 - f) ** 2.2
        const side = (d: number) => Array.from({ length: 13 }, (_, i): Pt => [1.1 + d * wide(i / 12), 0.05 + i * 0.18])
        poly(g, [...side(-1), ...side(1).reverse()])
        paint(g, pal.dark)
        const tail = new Loaded()
        for (let i = 0; i < 150; i++) {
          const f = rng.next()
          const w = wide(f)
          const a = rng.next() * TAU + l.clock * (1.6 + f * 2)
          const [c, s] = [Math.cos(a), Math.sin(a)]
          // Round, but down the slope of it where it goes out of sight.
          const edge = 0.5 * c ** 8
          tail.add(1.1 + c * (w - 0.05), 0.05 + f * 2.16 + s * w * 0.26, Math.atan2(c * 0.3 + 0.22 * (1 - c ** 8) + 2.16 * edge * Math.sign(c), -s - 1.2 * (1 - f) ** 1.2 * edge), (0.13 + w * 0.3) * (1 - 0.45 * c ** 8), s > 0 ? [pal.pale, pal.lemon, pal.green, pal.yellow][i % 4] : [pal.dark, pal.teal, pal.ink][i % 3])
        }
        tail.lay(g, 0.065)
        oval(g, 1.1, DEEP(1.4), 1.42, 0.45)
        paint(g, pal.dark)
        // One arm of light and one of night, wound together.
        const arms = new Loaded()
        const S = 13
        for (let ring = 0; ring < S; ring++) {
          const r = 1.42 * (1 - ring / S) ** 0.8 + 0.1
          const n = Math.round(7 + r * 15)
          for (let k = 0; k < n; k++) {
            const a = (k / n) * TAU + ring * 1.7
            const lit = Math.cos(a * 2 + Math.log(r) * 4.6 - l.clock * 1.7)
            const hues = lit > 0.35 ? [pal.lemon, pal.yellow, pal.lemon, pal.orange] : lit > -0.2 ? [pal.pale, pal.green, pal.teal, pal.pale] : [pal.teal, pal.mid, pal.dark, pal.mid]
            arms.add(1.1 + Math.cos(a) * r, DEEP(r) + Math.sin(a) * r * 0.3, Math.atan2(Math.cos(a) * 0.3, -Math.sin(a)) + 0.12, ((TAU * r) / n) * (0.6 + 0.5 * Math.abs(Math.sin(a))) + 0.03, hues[(k * 5 + ring) % 4])
          }
        }
        arms.lay(g, 0.066)
        road(g, pal, 0.85, 2.5, 2)
      },
      over(l) {
        const { g, pal } = l
        const rng = makeRng('tail')
        const tail = new Loaded()
        for (let i = 0; i < 26; i++) { const f = rng.next(); const a = rng.next() * Math.PI + 0.001; tail.add(1.1 + Math.cos(a + Math.sin(l.clock * 3 + i)) * 0.13, 1.2 + f * 0.6, 0.35 + Math.sin(l.clock * 2 + i) * 0.2, 0.19, rng.pick([pal.pale, pal.lemon, pal.green, pal.teal])) }
        tail.lay(g, 0.06)
      },
    },
    cafe,
    bridge,
    contraption<{ a: number; b: number; x: number; r: number }>({
      name: 'the star',
      weight: 4,
      on: ['RRRR'],
      clear: (on) => row(runOf(on), -1),
      make() {
        // Up and right round it, and away: two radians a second, so that it is well over on the far side as the next comes in.
        const p = new Path()
        const r = 0.74
        p.to(0.5, 0.06)
        const a = p.t
        p.along((f) => { const t = Math.PI * 0.63 - f * (TAU + 0.8); return [1 + Math.cos(t) * r * (0.94 + 0.06 * f), -0.52 + Math.sin(t) * r] }, (TAU + 0.8) / 2, 60)
        const b = p.t
        p.to(2.5, 0)
        return { path: p, s: { a, b, x: 1, r } }
      },
      draw(l, s) {
        const { g, pal } = l
        g.lineCap = 'round'
        const rng = makeRng('orbit')
        for (let i = 0; i < 64; i++) {
          const a = (i / 64) * TAU - l.clock * 2
          const q = s.r + (rng.next() - 0.5) * 0.34
          stroke(g, s.x + Math.cos(a) * q, -0.52 + Math.sin(a) * q, a + Math.PI / 2, 0.22, 0.05, rng.pick([pal.pale, pal.green, pal.teal, pal.lemon, pal.dark]), 0.12)
        }
        starlight(g, pal, s.x, -0.52, 0.44, -l.clock * 1.2, 'great')
        road(g, pal, -0.5, 0.5)
        road(g, pal, 1.6, 2.5)
      },
    }),
    contraption<{ t: number }>({
      name: 'the wind',
      weight: 1.4,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        // A curl in the middle of it.
        const c = n / 2 - 0.5
        p.to(c, 0.24)
        p.along((f) => [c + Math.sin(f * TAU) * 0.27, 0.24 - (1 - Math.cos(f * TAU)) * 0.27], 0.78, 30)
        p.to(n - 0.5, 0)
        return { path: p, s: { t: p.t } }
      },
      draw(l) {
        const { g, pal, n } = l
        const c = n / 2 - 0.5
        g.lineCap = 'round'
        const rng = makeRng('wind')
        for (let i = 0; i < 26 * n; i++) {
          const y = -0.46 + rng.next() * 0.92
          const x = -0.5 + ((rng.next() * n + l.clock * (0.7 + rng.next() * 0.6)) % n)
          const d = x - c
          const w = Math.exp(-(d * d) / 0.12)
          // It gets up where the road leaves off, and drops where that begins again.
          const e = Math.max(0.02, Math.min(1, (x + 0.5) * 6, (n - 0.5 - x) * 6))
          stroke(g, x, y * (1 - w * 0.2), Math.sin(d * 5) * w * (y > 0 ? 1 : -1) * 0.8, 0.26 * e, 0.048 * Math.min(1, e * 3), rng.pick([pal.pale, pal.teal, pal.green, pal.mid, pal.lemon]), 0.1)
        }
        for (let i = 0; i < 22; i++) { const f = i / 21; const a = f * TAU * 1.4 - l.clock * 3.6; const q = 0.05 + 0.43 * f ** 1.2; stroke(g, c + Math.cos(a) * q, -0.03 + Math.sin(a) * q, a + Math.PI / 2 - 0.2, 0.07 + f * 0.14, 0.05, [pal.lemon, pal.yellow, pal.pale][i % 3], 0.14) }
      },
    }),
    contraption({
      name: 'the cypress',
      weight: 1.5,
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.along((f) => [Math.sin(f * Math.PI * n) * 0.12, 0.5 - n * f], 0.62 * n, 24)
        return { path: p, s: null }
      },
      draw(l) {
        const { g, pal, n } = l
        g.lineCap = 'round'
        const rng = makeRng('cypress')
        const hues = [pal.pine, pal.moss, pal.dark, pal.pine, pal.moss, pal.pine]
        // A green flame, burning upward the whole time.
        for (let i = 0; i < 74 * n; i++) {
          const f = (rng.next() + l.clock * (0.16 + rng.next() * 0.1)) % 1
          const u = rng.range(-1, 1)
          const half = 0.42 * Math.min(1, 0.5 + f * 2.5) * (1 - (0.8 * Math.max(0, f - 0.35)) / 0.65)
          const x = u * half + Math.sin(f * 7 + l.clock * 1.4) * 0.05
          stroke(g, x, 0.5 - f * n, -Math.PI / 2 + Math.sin(f * 11 + u * 2 + l.clock * 2) * 0.42, 0.27 * Math.min(1, f * 9, (1 - f) * 7), 0.06 * Math.min(1, f * 20, (1 - f) * 14), hues[i % hues.length], 0.1)
        }
      },
    }),
    contraption<{ out: number }>({
      name: 'the pipe',
      weight: 1.3,
      spills: () => [[0, 1]],
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.hide(0, 0.16, 0.26)
        const out = p.t
        p.along((f) => curl(f, n), 0.5 * n + 0.1, 26)
        return { path: p, s: { out } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const rng = makeRng('smoke')
        const hues = [pal.pale, pal.lemon, pal.pale, pal.green, pal.pale, pal.teal]
        const coats = new Coats()
        g.lineCap = 'round'
        // Good tobacco: it goes up in one piece, turning over as it goes.
        for (let i = 0; i < 46 * n; i++) {
          const f = (rng.next() + l.clock * 0.42) % 1
          const u = rng.range(-1, 1)
          const [x, y] = curl(f, n)
          const [x2, y2] = curl(f + 0.02, n)
          const wide = 0.1 + f * 0.24
          coats.add(rng, hues, x + u * wide, y + rng.range(-0.05, 0.05), Math.atan2(y2 - y, x2 - x) + u * 0.6 * f, 0.2 * Math.min(1, (1 - f) * 5, f * 8 + 0.2))
        }
        coats.lay(g, 0.055)
        // A ring of it round the ball, once that is clear of the bowl, and thin again before it gets to the road.
        const end = s.out + 0.5 * n + 0.1
        l.near(0, 0.1, ([x, y], age) => {
          const q = smooth(ramp01(age, 0.4, 0.7)) * (1 - smooth(ramp01(age, end - 0.34, end + 0.04)))
          if (q < 0.03) return
          const ring = new Coats()
          for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + l.clock * 3; ring.add(rng, hues, x + Math.cos(a) * (0.2 + q * 0.07), y + (0.05 + Math.sin(a) * 0.24) * q, a + Math.PI / 2, 0.17 * q) }
          ring.lay(g, 0.055 * q)
        })
      },
      over(l, s) {
        const { g, pal } = l
        const rng = makeRng('briar')
        g.lineCap = 'round'
        const glow = kick(l.since(s.out - 0.1), 0.12, 0.8)
        const wood = [pal.orange, '#7a4326', '#8f5630', '#a86a3a', '#5e3220']
        const shape = () => curve(g, [[-0.25, 0.12], [0.22, 0.12], [0.22, 0.28], [0.2, 0.42], [0.31, 0.36], [0.39, 0.12], [0.4, -0.12], [0.48, -0.12], [0.49, 0.16], [0.42, 0.42], [0.26, 0.55], [0, 0.56], [-0.2, 0.46], [-0.26, 0.3]], true)
        shape()
        paint(g, '#6b3a22', pal.ink, 0.05)
        g.save()
        shape()
        g.clip()
        for (let i = 0; i < 56; i++) { const x = rng.range(-0.26, 0.5); stroke(g, x, x > 0.3 ? rng.range(-0.1, 0.5) : rng.range(0.16, 0.54), x > 0.3 ? -1.35 : x > 0.2 ? -0.7 : Math.PI / 2 + x * 1.6, 0.16, 0.045, rng.pick(wood)) }
        g.restore()
        line(g, pal.ink, 0.13, [0.44, -0.1], [0.45, -0.24])
        line(g, pal.dark, 0.06, [0.44, -0.12], [0.45, -0.24])
        oval(g, 0, 0.13, 0.22, 0.045)
        paint(g, pal.dark, pal.ink, 0.03)
        for (let i = 0; i < 7; i++) stroke(g, -0.15 + i * 0.05, 0.13 + (i % 2) * 0.014, 0.2 - (i % 3) * 0.2, 0.08, 0.03 + glow * 0.02, i % 2 ? pal.orange : pal.yellow)
      },
    }),
    contraption<{ at: number[]; y: number[] }>({
      name: 'the sunflowers',
      weight: 1.4,
      on: ['DDD', 'DDDD'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, -0.5)
        const at: number[] = []
        const y: number[] = []
        for (let i = 0; i < n; i++) {
          const to = i - 0.08
          p.hop((i % 2 ? 1 : -1) * 0.1, to, i ? 0.44 : 0.24, i ? 0.3 : 0)
          at.push(p.t)
          y.push(to)
          p.in((i % 2 ? 1 : -1) * 0.1, to + 0.07, 0.08)
        }
        p.ramp(0, n - 0.5, 1, 2.4)
        return { path: p, s: { at, y } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        g.lineCap = 'round'
        // Each has its own stalk, which comes up beside the road, and gives with it.
        const foot = n - 0.46
        const at = s.at.map((t, i) => { const d = i % 2 ? 1 : -1; const k = kick(l.since(t), 0.07, 0.6); return [d, d * 0.1, s.y[i] + 0.38 + k * 0.08, k] })
        at.forEach(([d, x, y, k], i) => {
          const w = 0.4 + (i % 4 < 2 ? 0.03 : -0.02)
          const top = Math.min(y + 0.42, mix(y, foot, 0.6))
          curve(g, [[d * 0.31, foot + 0.06], [d * w, mix(foot, top, 0.5)], [d * (w - 0.03 + k * 0.03), top], [x + d * 0.14, y + 0.12 + k * 0.02], [x, y]])
          paint(g, null, pal.pine, 0.1)
          paint(g, null, pal.moss, 0.05)
          const m = Math.min(y + 0.75, mix(foot, top, 0.2))
          curve(g, [[d * w, m], [d * (w - 0.13), m - 0.13], [d * (w - 0.31), m - 0.1], [d * (w - 0.17), m + 0.02]], true)
          paint(g, pal.moss, pal.pine, 0.03)
          stroke(g, d * (w - 0.15), m - 0.05, 0.3 * d, 0.2, 0.022, pal.pine)
        })
        at.forEach(([d, x, y, k], i) => {
          frame(g, x, y, d * k * 0.2, () => {
            const rng = makeRng(`sun${i}`)
            oval(g, 0, 0, 0.27, 0.165)
            paint(g, pal.wheat)
            for (let q = 0; q < 34; q++) { const a = (q / 34) * TAU; const r = 0.23 + (q % 3) * 0.045; stroke(g, Math.cos(a) * r, Math.sin(a) * r * 0.62, Math.atan2(Math.sin(a) * 0.62, Math.cos(a)), 0.17, 0.055, rng.pick([pal.yellow, pal.orange, pal.wheat, pal.lemon])) }
            oval(g, 0, 0, 0.2, 0.125)
            paint(g, '#4a2812')
            for (let q = 0; q < 26; q++) { const a = rng.next() * TAU; const r = Math.sqrt(rng.next()) * 0.17; stroke(g, Math.cos(a) * r, Math.sin(a) * r * 0.62, a, 0.06, 0.05, rng.pick(['#6a3a16', '#8a5418', '#4a2812', pal.orange])) }
          })
        })
      },
    }),
    contraption<{ a: number; b: number; turn: number }>({
      name: 'the mill',
      weight: 4,
      on: ['RRDD', 'RRD'],
      clear: () => [[0, 1], [-1, 1]],
      leans: (on) => (on === 'RRD' ? [[0, 2], [1, 1]] : [[0, 2]]),
      make(_rng, on) {
        const turn = on === 'RRDD' ? Math.PI / 2 : Math.PI / 3
        const p = new Path()
        p.to(0, 0)
        const a = p.t
        p.along((f) => [Math.sin(f * turn), 1 - Math.cos(f * turn)], turn * 0.7)
        const b = p.t
        p.to(1, on === 'RRDD' ? 1.5 : 0.5, 2)
        return { path: p, s: { a, b, turn } }
      },
      draw(l, s) {
        const { g, pal } = l
        g.lineCap = 'round'
        const k = l.since(s.a)
        const d = s.b - s.a
        // Carry the speed of the loaded sail through release. Make up the rest of the half turn on the empty side.
        const speed = s.turn / d
        const a = speed * k + (Math.PI - speed * l.T) * smooth(ramp01(k, d, l.T))
        const rng = makeRng('mill')
        road(g, pal, -0.5, -0.1)
        poly(g, [[-0.19, 0.9], [0.19, 0.9], [0.36, 1.64], [-0.36, 1.64]])
        paint(g, '#5a3a24', pal.ink, 0.035)
        for (let i = 0; i < 70; i++) { const f = rng.next(); const u = rng.range(-1, 1); stroke(g, u * (0.14 + f * 0.15), 0.98 + f * 0.58, -Math.PI / 2 - u * 0.2, 0.14, 0.05, rng.pick(['#7a5330', '#a3744a', '#5a3a24', u < 0 ? '#c98a4a' : '#7a5330'])) }
        rect(g, -0.07, 1.42, 0.14, 0.22, pal.dark, pal.ink, 0.025)
        curve(g, [[-0.24, 0.92], [-0.18, 0.76], [0, 0.68], [0.18, 0.76], [0.24, 0.92]], true)
        paint(g, pal.pine, pal.ink, 0.03)
        for (let i = 0; i < 26; i++) stroke(g, rng.range(-0.46, 0.46), 1.64 + rng.range(-0.03, 0.04), i % 3 ? -1.3 + rng.range(-0.4, 0.4) : 0, 0.13, 0.04, rng.pick([pal.wheat, pal.yellow, pal.moss]))
        // The lip of the tray is what the ball leans on as it goes over: it drops to let that off, and is up again for the next.
        const drop = smooth(ramp01(k, d - 0.05, d + 0.08)) * (1 - smooth(ramp01(k, d + 0.12, l.T)))
        for (let i = 0; i < 4; i++) frame(g, 0, 1, a + (i * Math.PI) / 2, () => {
          line(g, pal.ink, 0.06, [0, 0], [0, -0.78])
          for (let q = 0; q < 6; q++) stroke(g, 0.1, -0.24 - q * 0.1, 0, 0.18, 0.055, q % 2 ? pal.pale : pal.lemon)
          stroke(g, 0.2, -0.5, Math.PI / 2, 0.52, 0.035, pal.ink)
          if (i % 2) return
          const q = i ? 0 : drop * 1.7
          const lip = ([[0, 0], [0.075, -0.06], [0.1, -0.19]] as Pt[]).map(([x, y]): Pt => [0.14 + x * Math.cos(q) - y * Math.sin(q), -0.77 + x * Math.sin(q) + y * Math.cos(q)])
          curve(g, [[-0.17, -0.77], [0, -0.77], ...lip])
          paint(g, null, pal.ink, 0.085)
          paint(g, null, pal.orange, 0.05)
        })
        disc(g, 0, 1, 0.08)
        paint(g, pal.orange, pal.ink, 0.03)
      },
    }),
    contraption<{ at: number; top: number; cx: number }>({
      name: 'the boots',
      weight: 2.4,
      on: ['RUR', 'RURR', 'RRUR', 'RRURR'],
      clear: (on) => (on.startsWith('RR') ? [[0, -1], [2, 0]] : [[1, 0]]),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        p.to(cx - 0.12, 0.02)
        const at = p.t
        p.hop(cx + 0.38, -1, 0.5, 0.36)
        const top = p.t
        p.to(...exitOf(on))
        return { path: p, s: { at, top, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        road(g, pal, -0.5, s.cx - 0.04)
        if (ex > s.cx + 0.6) road(g, pal, s.cx + 0.36, ex, -1)
        const k = l.since(s.at)
        const u = l.until(s.at)
        // Back on its toe, and into the ball, and up after that.
        const back = u < 0.45 ? smooth(ramp01(0.45 - u, 0, 0.3)) : 0
        const f = u < 0.13 ? (1 - u / 0.13) * 0.56 : k < 0.1 ? 0.56 + 4.4 * k : u < 0.45 ? 0 : 1 - smooth(ramp01(k, 0.14, 0.65))
        const swing = f ** 1.25
        const down = k < 0.1 || u < 0.13 ? 1 - swing : back
        boards(g, pal, s.cx - 0.1, s.cx + 1.2, 0.5, 0.06)
        boot(g, pal, s.cx + 1.02, 0.47, Math.sin(l.clock * Math.PI) * 0.012, 'far')
        boot(g, pal, s.cx + 0.65 + 0.07 * down - 0.09 * swing, 0.49, 0.76 * swing - 0.18 * down, 'near')
      },
    }),
    contraption<{ sit: number; off: number; cx: number }>({
      name: 'the yellow chair',
      weight: 2.4,
      on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      clear: (on) => (on.startsWith('RR') ? [[0, 1]] : []),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        p.to(cx - 0.3, 0)
        p.hop(cx + 0.0, 0.68, 0.36, 0.06)
        const sit = p.t
        p.hop(cx + 0.2, 0.7, 0.22, 0.12)
        const off = p.t
        p.hop(cx + 0.5, 1, 0.18, 0.02)
        p.to(...exitOf(on))
        return { path: p, s: { sit, off, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        if (s.cx) road(g, pal, -0.5, s.cx - 0.36)
        if (ex > s.cx + 0.6) road(g, pal, s.cx + 0.46, ex, 1)
        boards(g, pal, s.cx - 0.5, s.cx + 0.46, 1.44)
        const k = l.since(s.sit)
        const tip = wobble(k, 1.1, 2) * 0.16
        frame(g, s.cx + (tip > 0 ? 0.3 : -0.32), 1.46, tip, () => {
          g.translate(tip > 0 ? -0.3 : 0.32, -1.46)
          g.lineCap = 'round'
          const wood = (lw: number, ...pts: Pt[]) => { line(g, pal.ink, lw + 0.045, ...pts); line(g, pal.wheat, lw, ...pts); line(g, pal.lemon, lw * 0.3, ...pts.map(([x, y]): Pt => [x - lw * 0.2, y - lw * 0.1])) }
          // Four legs, none of them a pair; rungs; a rush seat; and a pipe that somebody will be back for.
          wood(0.06, [-0.2, 0.98], [-0.22, 1.38])
          wood(0.06, [0.18, 0.96], [0.2, 1.38])
          wood(0.045, [-0.32, 1.22], [0.28, 1.2])
          wood(0.045, [-0.3, 1.32], [0.28, 1.31])
          wood(0.075, [-0.34, 1.46], [-0.33, 0.9], [-0.37, 0.31])
          wood(0.075, [0.29, 1.46], [0.28, 0.98])
          wood(0.065, [-0.12, 0.88], [-0.17, 0.33])
          for (const y of [0.42, 0.55, 0.68]) wood(0.045, [-0.36, y], [-0.15, y - 0.02])
          const rush = () => poly(g, [[-0.35, 0.92], [-0.12, 0.84], [0.34, 0.86], [0.32, 0.98], [-0.33, 1.02]])
          rush()
          paint(g, pal.yellow)
          g.save()
          g.clip()
          const seat = new Loaded()
          for (let i = 0; i < 26; i++) { const x = -0.28 + (i % 9) * 0.07; const y = 0.89 + Math.floor(i / 9) * 0.036; seat.add(x + Math.floor(i / 9) * 0.015, y, i % 2 ? 0.12 : -0.12, 0.085, [pal.orange, pal.lemon, pal.wheat, pal.moss][i % 4]) }
          seat.lay(g, 0.02)
          g.restore()
          rush()
          paint(g, null, pal.ink, 0.032)
          line(g, pal.ink, 0.05, [-0.21, 0.955], [-0.05, 0.93])
          line(g, '#8a4a22', 0.024, [-0.21, 0.955], [-0.05, 0.93])
          poly(g, [[-0.29, 0.88], [-0.21, 0.885], [-0.2, 0.965], [-0.26, 0.97]])
          paint(g, '#8a4a22', pal.ink, 0.022)
        })
      },
    }),
    contraption<{ take: number; let: number; land: number }>({
      name: 'the sower',
      weight: 1.8,
      on: ['RRR', 'RRRR'],
      clear: (on) => row(runOf(on), -1),
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path().to(-0.3, 0)
        p.hop(...inHand(SOW.low), 0.26, 0.06)
        const take = p.t
        p.along((f) => inHand(SOW.low + (SOW.back - SOW.low) * smooth(f)), 0.16, 6)
        p.along((f) => inHand(SOW.back + (SOW.high - SOW.back) * f * f), 0.26, 14)
        const out = p.t
        p.hop(n - 0.84, 0, 0.3 + (n - 2) * 0.22, 0.2)
        const land = p.t
        p.to(n - 0.5, 0)
        return { path: p, s: { take, let: out, land } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const rng = makeRng('sower')
        // The sun has got down as far as the field, and it is the size of a house.
        const [sx, sy, sr] = [0.24, -0.5, 0.64]
        disc(g, sx, sy, sr)
        paint(g, pal.yellow)
        const rays = new Loaded()
        for (let ring = 1; ring <= 4; ring++) for (let i = 0; i < ring * 8; i++) {
          const a = (i / (ring * 8)) * TAU + ring + l.clock * 0.08
          rays.add(sx + Math.cos(a) * sr * ring * 0.24, sy + Math.sin(a) * sr * ring * 0.24, a + (ring > 3 ? 0 : Math.PI / 2), 0.15, rng.pick(ring > 3 ? [pal.orange, pal.yellow] : ring > 1 ? [pal.lemon, pal.yellow, pal.wheat] : [pal.lemon]))
        }
        rays.lay(g, 0.05)
        road(g, pal, -0.5, n - 0.5)
        const k = l.since(s.take)
        const [b, o] = [0.16, 0.42]
        // Back, round and up, and slowly down to where the next will come.
        const a = k < b ? SOW.low + (SOW.back - SOW.low) * smooth(k / b) : k < o ? SOW.back + (SOW.high - SOW.back) * ((k - b) / (o - b)) ** 2 : SOW.high - 0.22 * Math.sin(ramp01(k, o, o + 0.2) * Math.PI) + (SOW.low - SOW.high) * smooth(ramp01(k, o + 0.25, l.T - 0.25))
        // His weight goes back with it, on to the near leg, and then over on to the other, and the heel comes up behind him.
        const w = k < b ? -smooth(k / b) : k < o + 0.04 ? -1 + 2 * smooth((k - b) / (o + 0.04 - b)) : 1 - smooth(ramp01(k, o + 0.3, l.T - 0.1))
        const hip: Pt = [-0.02 + w * 0.055, -0.34]
        const arm: Pt = [SOW.x + w * 0.035, SOW.y]
        const neck: Pt = [arm[0] - 0.02, arm[1] - 0.05]
        const cloth = pal.dark
        const limbs = (ink: string, lw: number, ...pts: Pt[]) => { curve(g, pts); paint(g, null, pal.ink, lw + 0.035); paint(g, null, ink, lw) }
        const up = Math.max(0, w) * 0.6
        for (const [toe, a] of [[[-0.17, 0.225], up], [[0.35, 0.225], 0]] as [Pt, number][]) {
          const heel: Pt = [toe[0] - Math.cos(a) * 0.1 + Math.sin(a) * 0.05, toe[1] - Math.sin(a) * 0.1 - Math.cos(a) * 0.05]
          limbs(cloth, 0.105, hip, elbow(hip, heel, 0.325, 0.325, -1), heel, toe)
        }
        line(g, pal.ink, 0.085, arm, [neck[0] + 0.04, neck[1] - 0.05])
        limbs(cloth, 0.24, hip, [mix(hip[0], neck[0], 0.45), -0.52], [neck[0] - 0.01, neck[1] + 0.12])
        const bag = new Loaded()
        for (let i = 0; i < 13; i++) { const v = i / 12; bag.add(mix(neck[0], hip[0], v) + rng.range(-0.06, 0.06), mix(-0.56, -0.32, v), 1.45 + rng.range(-0.3, 0.3), 0.12, rng.pick([pal.teal, pal.green, pal.mid])) }
        bag.lay(g, 0.03)
        // The bag, and the hand that keeps it shut.
        frame(g, w * 0.05, 0, 0, () => {
          curve(g, [[-0.16, -0.46], [0.02, -0.5], [0.07, -0.34], [-0.03, -0.22], [-0.17, -0.27]], true)
          paint(g, pal.wheat, pal.ink, 0.032)
          for (let i = 0; i < 4; i++) stroke(g, -0.12 + i * 0.045, -0.35, 1.35, 0.13, 0.024, i % 2 ? pal.lemon : pal.orange)
        })
        const [from, shut]: Pt[] = [[arm[0] - 0.05, arm[1] + 0.02], [w * 0.05 - 0.03, -0.455]]
        limbs(cloth, 0.07, from, elbow(from, shut, 0.17, 0.17, 1), shut)
        disc(g, ...shut, 0.045)
        paint(g, pal.orange, pal.ink, 0.024)
        // A hat down over his face, and the brim of it.
        disc(g, neck[0] + 0.05, neck[1] - 0.1, 0.088)
        paint(g, pal.orange, pal.ink, 0.03)
        curve(g, [[neck[0] - 0.1, neck[1] - 0.15], [neck[0] - 0.04, neck[1] - 0.26], [neck[0] + 0.09, neck[1] - 0.27], [neck[0] + 0.21, neck[1] - 0.12], [neck[0] + 0.05, neck[1] - 0.13]], true)
        paint(g, pal.pine, pal.ink, 0.032)
        // Show the palm beneath it, right up to the instant of release.
        const [bx, by] = inHand(a)
        const palm: Pt = [bx - 0.05, by + 0.21]
        limbs(cloth, 0.08, arm, elbow(arm, palm, 0.255, 0.255, 1), palm)
        disc(g, ...palm, 0.055)
        paint(g, pal.orange, pal.ink, 0.024)
        // And what goes with it.
        const f = k - o
        const far = s.land - s.let
        if (f > 0 && f < far + 0.35) {
          const [x0, y0] = inHand(SOW.high)
          for (let i = 0; i < 12; i++) {
            const q = (f - 0.012 * i) / (far * (0.72 + ((i * 5) % 12) * 0.045))
            if (q <= 0) continue
            const e = Math.min(1, q)
            const x = x0 + (n - 1.0 - x0 + ((i * 7) % 12) * 0.045 - 0.12) * e
            const y = y0 + (0.2 - y0) * e - Math.sin(e * Math.PI) * (0.14 + ((i * 3) % 7) * 0.035)
            stroke(g, x, y, q < 1 ? Math.atan2(Math.cos(e * Math.PI) * -0.5 + 0.35, 1) : 0, 0.07, 0.036, i % 3 ? pal.lemon : pal.yellow)
          }
        }
      },
    }),
    contraption<{ at: number[]; x: number[] }>({
      name: 'the crows',
      weight: 1.6,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const v = 1.35
        const p = new Path()
        p.to(n - 0.5, 0, v)
        const x = Array.from({ length: n * 2 - 1 }, (_, i) => 0.02 + i * ((n - 1) / (n * 2 - 2)))
        return { path: p, s: { x, at: x.map((q) => (q + 0.5) / v) } }
      },
      draw(l, s) {
        wheat(l, 0)
        const { g, pal } = l
        // Up, round, and down again behind it, saying so.
        s.x.forEach((x0, i) => {
          const k = (l.since(s.at[i]) + 0.32) % l.T
          const far = Math.min(1.42, l.T - 0.1)
          const f = k < far ? k / far : 1
          const up = Math.sin(Math.min(1, f) * Math.PI) ** 0.7
          const d = i % 2 ? 1 : -1
          const x = x0 + Math.sin(f * TAU) * 0.26 * d
          const y = 0.12 - up * (0.5 + (i % 3) * 0.06)
          // Coming about it is head on for a moment, and there is no length to it.
          const c = Math.max(-1, Math.min(1, Math.cos(f * TAU) * d * 1.8))
          const open = smooth(ramp01(k, 0, 0.14)) * (1 - smooth(ramp01(k, far - 0.12, far)))
          const flap = Math.sin(k * 21 + i)
          frame(g, x, y, c * mix(-0.3, -0.28 * Math.cos(f * Math.PI), open), () => {
            g.lineCap = 'round'
            line(g, pal.ink, 0.05, [-0.06 * c, 0], [-0.17 * c, 0.022])
            line(g, pal.ink, 0.085, [-0.06 * c, 0], [0.04 * c, -0.012])
            for (const e of [-1, 1]) {
              const [m, t]: Pt[] = [[mix(-0.03 * c, e * 0.12, open), mix(-0.02, -0.05 - flap * 0.09, open)], [mix(-0.12 * c, e * 0.24, open), mix(0.012, 0.03 - flap * 0.15, open)]]
              curve(g, [[mix(0.03 * c, 0, open), -0.01], m, t])
              paint(g, null, pal.ink, 0.062)
              curve(g, [[mix(0.03 * c, e * 0.03, open), -0.015], [m[0], m[1] - 0.012], [mix(m[0], t[0], 0.4), mix(m[1], t[1], 0.4) - 0.01]])
              paint(g, null, pal.pale, 0.03)
            }
            line(g, pal.orange, 0.028, [0.1 * c, -0.04], [0.165 * c, -0.022])
            disc(g, 0.085 * c, -0.045, 0.046)
            paint(g, pal.ink)
          })
        })
      },
      over(l) { wheat(l, 1) },
    }),
  ],
  props: [
    { w: 2, h: 3, max: 1, rows: [3, 4], of: 'cypress', weight: 1.6, draw: (g, pal, rng) => cypress(g, pal, rng, 1, 2.95, 2.8, 0.52) },
    { w: 1, h: 2, max: 1, rows: [4, 5], of: 'cypress', draw: (g, pal, rng) => cypress(g, pal, rng, 0.5, 1.96, 1.8, 0.28) },
    {
      w: 3, h: 1, max: 1, rows: [5, 6], weight: 1.3,
      draw(g, pal, rng) {
        g.lineCap = 'round'
        for (let i = 0; i < 5; i++) {
          const x = 0.3 + i * 0.52
          const h = rng.range(0.2, 0.32)
          rect(g, x, 0.95 - h, 0.36, h, pal.teal, pal.ink, 0.03)
          for (let q = 0; q < 12; q++) daub(g, rng, [pal.green, pal.teal, pal.green], x + rng.range(0.04, 0.32), 0.88 - rng.next() * (h - 0.1), Math.PI / 2, 0.1, 0.04)
          poly(g, [[x - 0.06, 0.96 - h], [x + 0.18, 0.96 - h - 0.2], [x + 0.42, 0.96 - h]])
          paint(g, rng.pick(['#8a4a2a', pal.dark, '#6a3a24']), pal.ink, 0.03)
          rect(g, x + 0.12, 0.72, 0.1, 0.12, pal.yellow, pal.ink, 0.018)
        }
        rect(g, 1.42, 0.6, 0.18, 0.35, pal.green, pal.ink, 0.03)
        rect(g, 1.46, 0.72, 0.1, 0.12, pal.yellow, pal.ink, 0.018)
        poly(g, [[1.39, 0.62], [1.51, 0.06], [1.63, 0.62]])
        paint(g, pal.dark, pal.ink, 0.03)
        for (let i = 0; i < 44; i++) daub(g, rng, [pal.moss, pal.wheat, pal.hill], rng.range(0.12, 2.88), rng.range(0.93, 0.98), rng.range(-0.1, 0.1), 0.24, 0.045)
      },
    },
    { w: 2, h: 2, max: 1, rows: [0, 3], of: 'star', weight: 1.2, draw() {}, live: (g, pal, clock, rng) => { g.lineCap = 'round'; starlight(g, pal, 1, 1, rng.range(0.6, 0.86), rng.next() * 6 - clock * 0.5, `${rng.next()}`) } },
    { w: 1, h: 1, max: 1, rows: [0, 4], of: 'star', draw() {}, live: (g, pal, clock, rng) => { g.lineCap = 'round'; starlight(g, pal, 0.5, 0.5, rng.range(0.26, 0.42), rng.next() * 6 + clock * 0.7, `${rng.next()}`) } },
    {
      w: 2, h: 2, max: 1, rows: [0, 3],
      draw(g, pal, rng) {
        // The moon, on her back.
        g.lineCap = 'round'
        starlight(g, pal, 1, 1, 0.9, 0, 'moon')
        const dim = new Loaded()
        const dusk = makeRng('dusk')
        disc(g, 1, 1, 0.56)
        paint(g, pal.green)
        for (let i = 0; i < 130; i++) { const a = dusk.next() * TAU; const r = Math.sqrt(dusk.next()) * 0.58; dim.add(1 + Math.cos(a) * r, 1 + Math.sin(a) * r, a + Math.PI / 2 + 0.16, 0.16, dusk.pick([pal.green, pal.pale, pal.teal, pal.green]), 0.12) }
        dim.lay(g, 0.07)
        const horn = (d: number, thin: number) => Array.from({ length: 25 }, (_, i): Pt => { const u = d * (i / 12 - 1) * 2.25; const x = -0.29 + (0.46 * Math.cos(u) + 0.29) * thin; const y = 0.46 * Math.sin(u); return [1 + x * 0.82 - y * 0.57, 1 + x * 0.57 + y * 0.82] })
        g.save()
        poly(g, [...horn(1, 1), ...horn(-1, 0.58)])
        paint(g, pal.orange, pal.orange, 0.05)
        g.clip()
        for (const r of [rng, dusk]) for (let i = 0; i < 40; i++) { const a = r.range(-1.7, 2.9); const q = r.range(0.2, 0.44); stroke(g, 1 + Math.cos(a) * q, 1 + Math.sin(a) * q, a + Math.PI / 2, 0.14, 0.055, r.pick([pal.yellow, pal.lemon, pal.orange])) }
        g.restore()
      },
    },
    {
      w: 3, h: 1, max: 1, weight: 1.2,
      draw(g, pal, rng) {
        // For a nephew, who has just been born.
        g.lineCap = 'round'
        const bark = [pal.moss, '#6a4a2a', pal.moss, '#8a6a4a']
        const boughs: [Pt, Pt, Pt][] = [[[0.02, 0.94], [1.0, 0.7], [1.9, 0.52]], [[1.5, 0.62], [2.2, 0.62], [2.94, 0.28]], [[0.7, 0.8], [0.8, 0.4], [1.3, 0.12]], [[1.7, 0.56], [1.9, 0.24], [2.3, 0.08]], [[2.1, 0.6], [2.5, 0.8], [2.9, 0.86]]]
        boughs.forEach((b, i) => { curve(g, Array.from({ length: 9 }, (_, q) => bend(b, q / 8))); paint(g, null, pal.ink, i ? 0.085 : 0.13) })
        boughs.forEach((b, i) => limb(g, rng, bark, b, i ? 0.05 : 0.09, i ? 0.05 : 0.07))
        for (const [k, f] of [[0, 0.3], [0, 0.5], [0, 0.72], [0, 0.95], [1, 0.4], [1, 0.66], [1, 0.96], [2, 0.45], [2, 0.75], [2, 1], [3, 0.4], [3, 0.7], [3, 1], [4, 0.6], [4, 1]] as const) {
          const [x, y] = bend(boughs[k], f)
          blossom(g, pal, rng, x + rng.range(-0.04, 0.04), y + rng.range(-0.06, 0.03), rng.range(0.1, 0.14))
        }
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal, rng) {
        // Irises, from the garden, with nobody else in them.
        g.lineCap = 'round'
        for (let i = 0; i < 11; i++) { const x = 0.14 + i * 0.07; const a = (i - 5) * 0.05; limb(g, rng, [pal.moss, pal.green, pal.teal, pal.pine], [[x, 1.94], [x + a * 0.4, 1.4], [x + a * 1.6, rng.range(0.7, 1.05)]], 0.05, 0.03) }
        for (const [x, y] of [[0.28, 0.72], [0.66, 0.42], [0.8, 0.94], [0.44, 1.12]] as const) {
          limb(g, rng, [pal.moss, pal.green], [[x, y], [x + 0.02, y + 0.4], [0.5, 1.92]], 0.03, 0.02)
          for (const [a, l] of [[-2.7, 0.2], [-0.44, 0.2], [2.2, 0.18], [0.94, 0.18], [1.57, 0.17], [-1.9, 0.19], [-1.24, 0.19], [-1.57, 0.21]] as const) for (let q = 0; q < 3; q++) daub(g, rng, ['#6d5aa0', '#8a76b8', '#54447f', pal.pale], x + Math.cos(a) * l * 0.5 + rng.range(-0.025, 0.025), y + Math.sin(a) * l * 0.5 + rng.range(-0.025, 0.025), a, l, 0.05)
          for (let q = 0; q < 3; q++) daub(g, rng, [pal.yellow, pal.orange], x + rng.range(-0.02, 0.02), y + 0.03 + rng.range(-0.02, 0.03), 1.57, 0.08, 0.04)
        }
      },
    },
    {
      w: 2, h: 2, max: 1, rows: [4, 5],
      draw(g, pal, rng) {
        // An olive tree, holding on.
        g.lineCap = 'round'
        for (let i = 0; i < 26; i++) daub(g, rng, [pal.moss, pal.wheat, pal.hill], rng.range(0.1, 1.9), rng.range(1.72, 1.94), rng.range(-0.12, 0.12), 0.26, 0.05)
        const bark = [pal.ink, pal.dark, '#6a4a2a', '#8a6a4a']
        limb(g, rng, bark, [[0.84, 1.86], [0.7, 1.4], [1.06, 1.04]], 0.22, 0.06)
        limb(g, rng, bark, [[1.0, 1.16], [0.8, 0.9], [0.44, 0.8]], 0.09, 0.05)
        limb(g, rng, bark, [[1.0, 1.12], [1.3, 0.94], [1.54, 0.74]], 0.1, 0.05)
        for (const [x, y, r] of [[0.5, 0.66, 0.4], [1.02, 0.44, 0.42], [1.54, 0.62, 0.38], [0.92, 0.86, 0.26], [1.36, 0.96, 0.24]] as const) {
          for (let i = 0; i < r * 170; i++) { const a = rng.next() * TAU; const q = Math.sqrt(rng.next()) * r; daub(g, rng, [pal.moss, pal.green, pal.pine, pal.pale, pal.teal], x + Math.cos(a) * q, y + Math.sin(a) * q * 0.86, a + 1.9, 0.13, 0.045) }
        }
      },
    },
    {
      w: 3, h: 2, max: 1, rows: [4, 5], of: 'sower',
      draw(g, pal, rng) {
        // The sower, with the sun behind his head like a plate.
        g.lineCap = 'round'
        disc(g, 1.86, 0.74, 0.56)
        paint(g, pal.yellow)
        thick(g, pal, rng, [pal.yellow, pal.lemon, pal.wheat], () => { disc(g, 1.86, 0.74, 0.62); return g }, [1.2, 0.1, 1.3, 1.3], (x, y) => Math.atan2(y - 0.74, x - 1.86) + Math.PI / 2, 330, 0.16, false)
        thick(g, pal, rng, [pal.hill, pal.mid, pal.teal, pal.dark, '#6d5aa0'], () => poly(g, [[0.04, 1.24], [1.4, 1.14], [2.96, 1.2], [2.96, 1.94], [0.04, 1.94]]), [0, 1.1, 3, 0.9], (x, y) => 0.5 - (x - 1.5) * 0.25 + (y - 1.5) * 0.4, 380, 0.24, false)
        // A tree, which is mostly in the way.
        limb(g, rng, [pal.ink, pal.dark, '#6a4a2a'], [[2.5, 1.94], [2.3, 1.2], [1.9, 0.12]], 0.13, 0.06)
        limb(g, rng, [pal.ink, pal.dark], [[2.28, 1.04], [2.6, 0.8], [2.78, 0.44]], 0.05, 0.05)
        for (let i = 0; i < 26; i++) daub(g, rng, [pal.pine, pal.moss, pal.orange], 2.72 + rng.range(-0.2, 0.2), 0.42 + rng.range(-0.2, 0.2), rng.next() * 3, 0.1, 0.05)
        const man = pal.ink
        line(g, man, 0.13, [0.98, 1.32], [0.78, 1.6], [0.66, 1.84])
        line(g, man, 0.13, [0.98, 1.32], [1.16, 1.56], [1.32, 1.82])
        line(g, man, 0.1, [0.66, 1.84], [0.78, 1.86])
        line(g, man, 0.1, [1.32, 1.82], [1.45, 1.83])
        curve(g, [[0.84, 1.36], [0.82, 0.96], [0.94, 0.74], [1.14, 0.78], [1.18, 1.02], [1.12, 1.38]], true)
        paint(g, man)
        line(g, man, 0.1, [1.08, 0.88], [1.34, 1.04], [1.52, 0.96])
        line(g, man, 0.08, [1.04, 0.8], [1.06, 0.62])
        disc(g, 1.06, 0.57, 0.11)
        paint(g, man)
        line(g, man, 0.05, [0.88, 0.51], [1.24, 0.55])
        for (let i = 0; i < 22; i++) daub(g, rng, [pal.mid, pal.teal, pal.hill], 0.98 + rng.range(-0.1, 0.12), 1.06 + rng.range(-0.26, 0.26), 1.4, 0.12, 0.035)
        for (let i = 0; i < 10; i++) daub(g, rng, [pal.lemon, pal.yellow], 1.6 + i * 0.05, 1.04 + i * 0.035 + rng.range(-0.05, 0.05), 0.6, 0.05, 0.03)
      },
    },
    {
      w: 3, h: 1, max: 1, rows: [5, 6],
      draw(g, pal, rng) {
        // Boats, pulled up at Les Saintes-Maries. He was in a hurry: they go out early.
        g.lineCap = 'round'
        for (let i = 0; i < 34; i++) daub(g, rng, [pal.wheat, pal.pale, pal.yellow], rng.range(0.06, 2.94), rng.range(0.82, 0.96), rng.range(-0.1, 0.1), 0.22, 0.04)
        for (const [x, s, a, b] of [[0.78, 0.94, '#a63a24', pal.green], [2.2, 0.9, pal.orange, pal.teal]] as const) {
          line(g, pal.ink, 0.045, [x + 0.06, 0.62], [x + 0.14, 0.02])
          line(g, pal.ink, 0.035, [x - 0.4, 0.34], [x + 0.62, 0.12])
          thick(g, pal, rng, [a, a, b], () => curve(g, [[x - 0.72 * s, 0.44], [x - 0.2, 0.62], [x + 0.36, 0.6], [x + 0.78 * s, 0.32], [x + 0.6 * s, 0.76], [x + 0.2, 0.88], [x - 0.3, 0.88], [x - 0.58 * s, 0.74]], true), [x - 0.8, 0.3, 1.6, 0.6], () => 0.08, 60, 0.2, true)
          curve(g, [[x - 0.68 * s, 0.5], [x - 0.2, 0.7], [x + 0.3, 0.69], [x + 0.72 * s, 0.42]])
          paint(g, null, pal.lemon, 0.035)
        }
      },
    },
    {
      w: 2, h: 2, max: 1, rows: [4, 5],
      draw(g, pal, rng) {
        // The church. It has been leaning a little ever since.
        g.lineCap = 'round'
        thick(g, pal, rng, [pal.moss, pal.green, pal.wheat], () => poly(g, [[0.06, 1.94], [0.3, 1.5], [1.7, 1.5], [1.94, 1.94]]), [0, 1.4, 2, 0.6], (x) => (x - 1) * 0.5, 130, 0.18, false)
        thick(g, pal, rng, [pal.wheat, pal.pale, pal.orange], () => poly(g, [[0.72, 1.94], [0.86, 1.56], [1.12, 1.56], [1.34, 1.94]]), [0.6, 1.5, 0.8, 0.5], () => 0.2, 60, 0.14, false)
        const stone = [pal.pale, pal.teal, pal.mid, pal.green]
        thick(g, pal, rng, stone, () => poly(g, [[0.24, 1.6], [0.3, 1.0], [0.62, 0.78], [0.66, 0.44], [1.06, 0.4], [1.12, 0.8], [1.68, 0.94], [1.74, 1.62], [1.2, 1.56], [0.7, 1.6]]), [0.2, 0.3, 1.6, 1.4], () => 1.5, 120, 0.16, true)
        thick(g, pal, rng, [pal.orange, '#a63a24', pal.dark], () => poly(g, [[0.22, 1.04], [0.42, 0.72], [0.62, 0.74], [0.64, 0.9]]), [0.2, 0.7, 0.5, 0.4], () => -0.7, 22, 0.14, true)
        thick(g, pal, rng, [pal.orange, '#a63a24', pal.dark], () => poly(g, [[1.12, 0.86], [1.09, 0.62], [1.62, 0.7], [1.76, 0.98]]), [1.0, 0.6, 0.8, 0.5], () => 0.5, 30, 0.14, true)
        thick(g, pal, rng, [pal.mid, pal.dark, '#6d5aa0'], () => poly(g, [[0.6, 0.48], [0.84, 0.06], [1.12, 0.44]]), [0.5, 0, 0.7, 0.5], () => -1.0, 24, 0.12, true)
        for (const [x, y, h] of [[0.44, 1.12, 0.26], [0.86, 0.96, 0.36], [1.26, 1.06, 0.28], [1.52, 1.1, 0.26]] as const) { g.beginPath(); g.moveTo(x - 0.075, y + h); g.lineTo(x - 0.075, y + 0.08); g.quadraticCurveTo(x, y - 0.06, x + 0.075, y + 0.08); g.lineTo(x + 0.075, y + h); g.closePath(); paint(g, pal.dark, pal.ink, 0.03) }
        for (const x of [0.78, 0.94]) line(g, pal.ink, 0.06, [x, 0.56], [x, 0.7])
      },
    },
    {
      w: 2, h: 1, max: 1, rows: [5, 6],
      draw(g, pal, rng) {
        // Stacks, in a field that has just been let off.
        g.lineCap = 'round'
        for (let i = 0; i < 30; i++) daub(g, rng, [pal.wheat, pal.yellow, pal.moss], rng.range(0.06, 1.94), rng.range(0.84, 0.96), rng.range(-0.15, 0.15), 0.2, 0.045)
        for (const [x, w, h] of [[0.62, 0.52, 0.78], [1.5, 0.36, 0.54]] as const) thick(g, pal, rng, [pal.wheat, pal.yellow, pal.orange, pal.lemon, pal.moss], () => curve(g, [[x - w, 0.92], [x - w * 0.86, 0.62], [x - w * 0.3, 0.94 - h], [x + 0.03, 0.9 - h], [x + w * 0.4, 0.98 - h], [x + w * 0.9, 0.64], [x + w, 0.92]], true), [x - w, 0.94 - h, w * 2, h], (a) => 1.57 + (a - x) * 1.1, 110 * w * 2, 0.2, true)
      },
    },
  ],
}
/** The near edge of the road, which is all of it there is room for at a machine: under a ball that goes along at `y`. */
function road(g: G, pal: Pal, a: number, b: number, y = 0): void {
  const rng = makeRng(`road${a}`)
  const coats = new Coats()
  for (let i = 0; i < (b - a) * 30; i++) coats.add(rng, [pal.pale, pal.wheat, pal.lemon, pal.green, pal.pale], mix(a + 0.08, b - 0.08, rng.next()), y + rng.range(0.22, 0.265), rng.range(-0.08, 0.08), 0.17)
  coats.lay(g, 0.045)
  line(g, pal.ink, 0.05, [a, y + 0.31], [b, y + 0.31])
}
