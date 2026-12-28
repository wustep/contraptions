import { H, W } from '../atlas'
import { BALL, contraption, curve, disc, elbow, ends, exitOf, flat, frame, kick, line, oval, paint, Path, poly, ramp01, rect, round, row, runMarks, runOf, runPath, smooth, TAU, type G, type Live, type Pal, type Pt, type Realm, type Rng } from '../kit'
import { facing, posed, shuttle, taper } from '../figures'

/** One line, one thickness, and everybody in it is dancing. */

const LW = 0.055
/** A thick line with an edge: all that a figure here is made of. */
function tubes(g: G, pal: Pal, fill: string, w: number, parts: Pt[][], head?: [number, number, number], lw = LW): void {
  g.save()
  g.lineCap = 'round'
  g.lineJoin = 'round'
  for (const pass of [0, 1]) {
    for (const p of parts) line(g, pass ? fill : pal.ink, w + (pass ? 0 : lw * 2), ...p)
    if (head) { disc(g, head[0], head[1], head[2] + (pass ? 0 : lw)); paint(g, pass ? fill : pal.ink) }
  }
  g.restore()
}
function dancer(g: G, pal: Pal, fill: string, hip: Pt, h: number, hands: [Pt, Pt], feet: [Pt, Pt], lean = 0, knee: [1 | -1, 1 | -1] = [1, -1], elb: [1 | -1, 1 | -1] = [-1, 1]): void {
  const w = h * 0.13
  const neck: Pt = [hip[0] + Math.sin(lean) * h * 0.3, hip[1] - Math.cos(lean) * h * 0.3]
  const head: [number, number, number] = [neck[0] + Math.sin(lean) * h * 0.2, neck[1] - Math.cos(lean) * h * 0.2, h * 0.11]
  const l = h * 0.24
  const a = h * 0.21
  const sh = (d: number): Pt => [neck[0] + d * h * 0.05, neck[1] + h * 0.02]
  tubes(g, pal, fill, w, [
    [hip, elbow(hip, feet[0], l, l, knee[0]), feet[0]],
    [hip, elbow(hip, feet[1], l, l, knee[1]), feet[1]],
    [sh(-1), elbow(sh(-1), hands[0], a, a, elb[0]), hands[0]],
    [sh(1), elbow(sh(1), hands[1], a, a, elb[1]), hands[1]],
    [[hip[0] - h * 0.02, hip[1]], neck],
    [[hip[0] + h * 0.03, hip[1]], [neck[0] + h * 0.02, neck[1]]],
  ], head, Math.min(LW, h * 0.045))
}
/** Short lines off a thing, for noise, or light, or joy. */
function rays(g: G, ink: string, x: number, y: number, r: number, len: number, a0: number, a1: number, n: number, lw = 0.045): void {
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / Math.max(1, n - 1)
    line(g, ink, lw, [x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a) * (r + len), y + Math.sin(a) * (r + len)])
  }
}
function hound(g: G, pal: Pal, fill: string, x: number, y: number, s: number, jaw: number, hop: number): void {
  frame(g, x, y - hop, 0, () => {
    const body: Pt[] = [[-0.5, -0.36], [-0.62, -0.56], [-0.5, -0.5], [-0.3, -0.52], [0.12, -0.52], [0.2, -0.78], [0.3, -0.7], [0.62, -0.7 - jaw * 0.12], [0.62, -0.58 - jaw * 0.1], [0.42, -0.52], [0.62, -0.46 + jaw * 0.1], [0.58, -0.36 + jaw * 0.1], [0.34, -0.34], [0.32, 0], [0.16, 0], [0.14, -0.22], [-0.2, -0.22], [-0.24, 0], [-0.42, 0]]
    poly(g, body)
    g.lineJoin = 'round'
    paint(g, null, pal.ink, LW * 2.6)
    paint(g, fill)
  }, s)
}
function baby(g: G, pal: Pal, x: number, y: number, s: number, fill: string): void {
  frame(g, x, y, 0, () => {
    rays(g, pal.ink, 0.06, -0.04, 0.56, 0.17, 0.35, 0.35 + TAU * 0.92, 13, 0.05)
    tubes(g, pal, fill, 0.15, [[[-0.22, 0.02], [0.12, -0.06]], [[-0.22, 0.04], [-0.12, 0.24], [-0.32, 0.26]], [[0.1, -0.04], [0.14, 0.22], [0.24, 0.24]]], [0.26, -0.17, 0.15])
  }, s)
}

/* ------------------------------------------------------------------ two more, the size of a wall */

const SPIN = (3 * Math.PI) / 2
const soles = (a: number): Pt => [2 - Math.cos(a) * 1.22, -0.06 + Math.sin(a) * 0.2]
/** On its head, and going round. A ball stays on a sole for a turn and a half. */
const headspin = contraption<{ on: number }>({
  name: 'the headspin',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, 1), ...row(5, -1)],
  make() {
    const sole = (a: number): Pt => { const [x, y] = soles(a); return [x, y - 0.24] }
    const p = new Path().to(-0.02, 0).hop(...sole(0), 0.36, 0.3)
    const on = p.t
    p.along((f) => sole(f * Math.PI * 3), 2, 80)
    p.hop(4.12, 0, 0.36, 0.3).to(4.5, 0)
    return { path: p, s: { on } }
  },
  draw(l, s) {
    const { g, pal } = l
    const a = (l.count(s.on) * 2 + l.since(s.on)) * SPIN
    line(g, pal.ink, 0.12, [-0.46, 0.27], [0.06, 0.27])
    line(g, pal.ink, 0.12, [3.98, 0.27], [4.46, 0.27])
    // Cardboard, flat on the floor, and the one with the music.
    poly(g, [[0.5, 1.2], [3.5, 1.2], [3.86, 1.44], [0.14, 1.44]])
    paint(g, pal.d, pal.ink, 0.07)
    const thump = 1 + Math.max(0, Math.sin(l.clock * TAU)) ** 6 * 0.08
    frame(g, 3.84, 1.02, 0, () => {
      round(g, -0.42, -0.3, 0.84, 0.56, 0.07)
      paint(g, pal.c, pal.ink, 0.07)
      for (const x of [-0.2, 0.2]) { disc(g, x, 0.02, 0.145); paint(g, pal.b, pal.ink, 0.055); disc(g, x, 0.02, 0.05); paint(g, pal.ink) }
      line(g, pal.ink, 0.06, [-0.26, -0.32], [-0.26, -0.44], [0.26, -0.44], [0.26, -0.32])
    }, thump)
    if (Math.sin(l.clock * TAU) > 0.2) rays(g, pal.ink, 3.84, 1.0, 0.62, 0.14, -2.2, -0.9, 5, 0.055)
    // The legs go round: whichever is behind goes first, then the body, then the other.
    const turn = a % (TAU * 2)
    const hip: Pt = [2, 0.36]
    const legTo = (o: number): Pt[] => { const [x, y] = soles(turn + o); const m: Pt = [hip[0] + (x - hip[0]) * 0.52, hip[1] - 0.02 + (y - 0.06) * 0.5 + 0.06]; return [[hip[0], hip[1]], m, [x, y + 0.05]] }
    // How fast: marks that go round with it.
    for (const [r, y, o] of [[1.5, 0.12, 0], [0.86, 0.72, 1.4]] as const) for (const q of [0, Math.PI]) {
      const b = turn + o + q
      const pts: Pt[] = []
      for (let i = 0; i <= 8; i++) pts.push([2 - Math.cos(b - i * 0.09) * r, y + Math.sin(b - i * 0.09) * r * 0.16])
      if (Math.sin(b - 0.36) > -0.2) line(g, pal.ink, 0.055, ...pts)
    }
    const armTo = (o: number): Pt[] => { const c = -Math.cos(turn * 0.5 + o); const z = Math.sin(turn * 0.5 + o); return [[2 + c * 0.1, 0.84], [2 + c * 0.5, 0.96 + z * 0.03], [2 + c * 0.62, 1.24 + z * 0.08]] }
    const behind = Math.sin(turn) > 0 ? Math.PI : 0
    tubes(g, pal, pal.a, 0.23, [legTo(behind)], undefined, 0.07)
    tubes(g, pal, pal.a, 0.17, [armTo(Math.sin(turn * 0.5) > 0 ? Math.PI : 0)], undefined, 0.07)
    tubes(g, pal, pal.a, 0.3, [[[2, 0.4], [2, 0.86]]], [2, 1.12, 0.17], 0.07)
    tubes(g, pal, pal.a, 0.17, [armTo(Math.sin(turn * 0.5) > 0 ? 0 : Math.PI)], undefined, 0.07)
    tubes(g, pal, pal.a, 0.23, [legTo(Math.PI - behind)], undefined, 0.07)
    line(g, pal.a, 0.28, [2, 0.44], [2, 0.84])
  },
})

const FACE: Pt = [1.5, -0.24]
const tongue = (f: number): Pt => [1.62 + f * 1.86, 0.62 + 0.62 * Math.sin(Math.min(1, f * 1.15) * 1.5) - Math.max(0, f - 0.8) * 1.0]
/** In at one ear. It thinks about it, with all three. */
const threeEyes = contraption<{ in: number; out: number; off: number }>({
  name: 'the one with three eyes',
  big: true,
  firm: true,
  on: ['RRRDRRR'],
  clear: () => [...row(4, -1), [0, 1], [1, 1], [3, 0]],
  leans: () => [[1, -2], [2, -2]],
  make() {
    const p = new Path().to(0.12, 0)
    const in_ = p.t
    p.hide(1.72, 0.44, 0.9)
    const out = p.t
    p.along((f) => { const [x, y] = tongue(f); return [x, y - 0.26] }, 0.86, 26)
    const off = p.t
    p.hop(4.1, 1, 0.34, 0.24).to(4.5, 1)
    return { path: p, s: { in: in_, out, off } }
  },
  draw(l, s) {
    const { g, pal } = l
    const t = l.since(s.in)
    const inside = s.out - s.in
    const [x, y] = FACE
    const jump = kick(t, 0.1, 0.4) * 0.05
    line(g, pal.ink, 0.12, [-0.46, 0.27], [0.1, 0.27])
    line(g, pal.ink, 0.12, [3.96, 1.27], [4.46, 1.27])
    if (t < inside + 0.3) rays(g, pal.ink, x, y, 1.42, 0.2 + 0.1 * Math.sin(l.clock * 20), -2.75, -0.4, 9, 0.065)
    // Ears, and the head.
    for (const d of [-1, 1]) { disc(g, x + d * 1.18, 0.02, 0.27); paint(g, pal.b, pal.ink, 0.08) }
    disc(g, 0.26, 0.0, 0.13)
    paint(g, pal.ink)
    curve(g, [[0.34, -0.3], [0.5, -0.98 - jump], [1.5, -1.34 - jump], [2.5, -0.98 - jump], [2.66, -0.3], [2.6, 0.5], [2.16, 1.14], [1.5, 1.3], [0.84, 1.14], [0.4, 0.5]], true)
    paint(g, pal.b, pal.ink, 0.085)
    // Three eyes, which follow it round in there.
    const chase = t < inside ? t * 9 : 0
    const bored = l.until(s.in)
    const idle: Pt = [-0.95 * smooth(1 - Math.min(1, bored / 0.8)) + 0.2, 0.25]
    const blend = (a: Pt, b: Pt, f: number): Pt => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
    for (const [i, ex] of [0.82, 1.5, 2.18].entries()) {
      const ey = -0.42 - (i === 1 ? 0.14 : 0) - jump
      disc(g, ex, ey, 0.29)
      paint(g, pal.c, pal.ink, 0.075)
      const spun: Pt = [Math.cos((t < inside ? chase : inside * 9) + i * 2.1), Math.sin((t < inside ? chase : inside * 9) + i * 2.1)]
      const turn = t < inside ? blend(idle, spun, smooth(ramp01(t, 0, 0.16))) : t < inside + 0.9 ? blend(spun, [0.7, 0.8], smooth(ramp01(t, inside, inside + 0.16))) : blend([0.7, 0.8], idle, smooth(ramp01(t, inside + 0.9, inside + 1.15)))
      disc(g, ex + turn[0] * 0.12, ey + turn[1] * 0.12, 0.13)
      paint(g, pal.ink)
    }
    for (const d of [-1, 1]) line(g, pal.ink, 0.06, [1.5 + d * 0.06, 0.12], [1.5 + d * 0.1, 0.16])
    // The mouth, and what comes out of it.
    g.beginPath()
    g.moveTo(0.78, 0.36)
    g.quadraticCurveTo(1.5, 0.52, 2.22, 0.36)
    g.quadraticCurveTo(2.14, 1.08, 1.5, 1.1)
    g.quadraticCurveTo(0.86, 1.08, 0.78, 0.36)
    g.closePath()
    paint(g, pal.ink, pal.ink, 0.07)
    const o = l.since(s.out - 0.2)
    const long = o < 0.24 ? smooth(o / 0.24) : 1 - smooth(ramp01(o, 1.12, 1.5))
    if (long > 0.02) {
      const pts: Pt[] = [[1.4, 0.72]]
      for (let i = 0; i <= 14; i++) pts.push(tongue((i / 14) * long))
      line(g, pal.ink, 0.47, ...pts)
      line(g, pal.a, 0.33, ...pts)
      line(g, pal.ink, 0.045, ...pts.slice(1, 11).map(([a, b]) => [a, b + 0.03] as Pt))
    } else { oval(g, 1.5, 0.92, 0.32, 0.13); paint(g, pal.a) }
    for (let i = 0; i < 5; i++) { const q = 0.98 + i * 0.22; rect(g, q, 0.42 + Math.sin((i / 4) * Math.PI) * 0.035, 0.18, 0.13, pal.c, pal.ink, 0.035) }
  },
})

/** Where the hole is, and how wide: anything that is going his way goes that way. */
const HOLE: Pt = [2, -0.3]
const BORE = 0.45
interface Holed { in: number; go: number; got: number }
/** He has it from the one hand to the other by the shortest way there is. */
const holed = contraption<Holed>({
  name: 'the one with a hole in him',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, 1), ...row(5, -1)],
  make() {
    const p = new Path().to(-0.04, 0).hop(0.5, 0.03, 0.34, 0.2)
    const at = p.t
    p.in(0.46, 0.1, 0.13, 'out').in(0.66, 0, 0.13, 'in')
    const go = p.t
    p.hop(3.34, 0, 0.84, -HOLE[1])
    const got = p.t
    p.in(3.54, 0.1, 0.13, 'out').in(3.5, 0.02, 0.14, 'in')
    p.hop(4.06, 0, 0.3, 0.2).to(4.5, 0)
    return { path: p, s: { in: at, go, got } }
  },
  draw(l, s) {
    const { g, pal } = l
    line(g, pal.ink, 0.12, [-0.46, 0.27], [0.02, 0.27])
    line(g, pal.ink, 0.12, [3.98, 0.27], [4.46, 0.27])
    line(g, pal.ink, 0.1, [0.16, 1.45], [3.84, 1.45])
    // Two dogs, turn about, each a beat after a ball: first whatever is behind him, then him, then whatever is in front.
    const at = s.go + 0.94
    const u = l.since(at)
    for (const side of [-1, 1]) {
      if (side > 0) him(l, s)
      for (const i of [0, 1]) {
        const w = u + ((l.count(at) + i) % 2) * 2
        const leaping = w < LEAP
        if (side > 0 && !leaping) continue
        g.save()
        if (side > 0) {
          g.beginPath()
          g.rect(-1, -2, 3, 4)
          g.moveTo(HOLE[0] + BORE, HOLE[1])
          g.arc(...HOLE, BORE, 0, TAU)
          g.clip()
        }
        const f = w / LEAP
        const fill = i ? pal.d : pal.c
        const back = ramp01(w, 1.16, 3.6)
        if (leaping) frame(g, 0.72 + 2.56 * f, 1.14 - 4 * 1.44 * f * (1 - f), -0.95 + 1.9 * f, () => hound(g, pal, fill, 0, 0.27, 0.62, 0.4, 0))
        else if (w < 1.16) hound(g, pal, fill, 3.28, 1.4, 0.62, 0.6, 0)
        else if (back < 1) frame(g, 3.3 - 2.6 * back, 1.4, 0, () => hound(g, pal, fill, 0, 0, 0.62, 0.3, Math.abs(Math.sin(back * 7 * Math.PI)) * 0.1), -1, 1)
        else hound(g, pal, fill, 0.7, 1.4 + smooth(ramp01(w, 3.7, 3.95)) * 0.02, 0.62, Math.max(0, Math.sin(w * 18)) * 0.6, 0)
        g.restore()
      }
    }
  },
  over(l, s) {
    // Past the middle of him it is behind him: that side of him again, in front of it.
    const { g, pal } = l
    let behind = false
    l.each((q, age) => { behind ||= age > s.go + 0.42 && q.x < 2.88 + BALL })
    if (!behind) return
    g.beginPath()
    g.ellipse(2, -0.16, 0.8, 0.84, 0, -Math.PI / 2, Math.PI / 2)
    g.arc(...HOLE, BORE, Math.PI / 2, -Math.PI / 2, true)
    g.closePath()
    paint(g, pal.a)
    tickle(l, s, true)
    g.beginPath()
    g.ellipse(2, -0.16, 0.8375, 0.8775, 0, -0.27, 0.72)
    paint(g, null, pal.ink, 0.075)
    g.beginPath()
    g.arc(...HOLE, BORE, -Math.PI / 2, Math.PI / 2)
    paint(g, null, pal.ink, 0.08)
  },
})
/** Short lines all round the hole when something has just been through it: the half of them on the far side, if that is all there is to do. */
function tickle(l: Live, s: Holed, half = false): void {
  const t = Math.min(l.since(s.go + 0.42), l.since(s.go + 0.94 + LEAP / 2))
  if (t > 0.5) return
  const [r, len] = [BORE + 0.09, 0.05 + 0.1 * (1 - t / 0.5)]
  for (let i = 0; i < 14; i++) {
    const a = 0.2 + (i / 14) * TAU
    if (half && Math.cos(a) < 0) continue
    line(l.g, l.pal.ink, 0.05, [HOLE[0] + Math.cos(a) * r, HOLE[1] + Math.sin(a) * r], [HOLE[0] + Math.cos(a) * (r + len), HOLE[1] + Math.sin(a) * (r + len)])
  }
}
/** How long a dog is in the air. */
const LEAP = 0.96
/** All of him but the hole. */
function him(l: Live, s: Holed): void {
  const { g, pal } = l
  const [a, b] = posed(l.since(s.in), [[0, 0.5, 0.27], [0.13, 0.46, 0.34], [0.26, 0.66, 0.24], [0.44, 0.94, -0.06], [0.95, 0.5, 0.25], [1.8, 0.5, 0.25], [2, 0.5, 0.27]])
  const [c, d] = posed(l.since(s.got), [[0, 3.34, 0.24], [0.13, 3.54, 0.34], [0.27, 3.5, 0.26], [0.42, 3.62, 0.08], [0.9, 3.46, 0.26], [1.7, 3.36, 0.22], [2, 3.34, 0.24]])
  const jig = Math.sin(l.clock * Math.PI) * 0.05
  g.save()
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.save()
  g.beginPath()
  g.rect(-1, -2, 6, 4)
  g.moveTo(HOLE[0] + BORE, HOLE[1])
  g.arc(...HOLE, BORE, 0, TAU)
  g.clip('evenodd')
  for (const more of [0.075, 0]) {
    const ink = more ? pal.ink : pal.a
    const w = (q: number) => q + more * 2
    for (const e of [-1, 1]) line(g, ink, w(0.33), [2 + e * 0.38, 0.34], [2 + e * (0.5 + jig * e), 0.92], [2 + e * 0.62, 1.26], [2 + e * 0.92, 1.26])
    line(g, ink, w(0.25), [1.36, -0.6], [0.84, -0.44], [a, b])
    line(g, ink, w(0.25), [2.64, -0.6], [3.16, -0.44], [c, d])
    oval(g, 2, -0.16, 0.8 + more, 0.84 + more)
    paint(g, ink)
    disc(g, 2 + jig, -1.17, 0.21 + more)
    paint(g, ink)
  }
  tickle(l, s)
  g.restore()
  disc(g, ...HOLE, BORE)
  paint(g, null, pal.ink, 0.08)
  g.restore()
}

/** Bent to it, and then holding it up as high as it goes: where everything is, `f` of the way. */
function hoist(f: number): { ball: Pt; hip: Pt; hands: [Pt, Pt]; lean: number } {
  const ball: Pt = [-0.16 + f * 0.22, -1.0 * f - Math.sin(f * Math.PI) * 0.02]
  return { ball, hip: [0.18 - f * 0.12, 0.16 - f * 0.2], hands: [[ball[0] - 0.17, ball[1] + 0.17], [ball[0] + 0.17, ball[1] + 0.17]], lean: 0.42 * (1 - f) }
}
/** Taken from one side and put down on the other, straight over the head. */
const PIVOT: Pt = [0.06, 0.72]
const over = (f: number): Pt => { const a = -2.04 + f * 2.5; return [PIVOT[0] + Math.cos(a) * (0.56 + f * 0.05), PIVOT[1] + Math.sin(a) * (0.81 - f * 0.19)] }

/** Where the water is; and a leap out of it: how long it takes, how far into it the ball is on its nose, and how long a dolphin is, in leaps. */
const SEA = 0.98
const DIVE = { t: 0.98, up: 0.25, long: 0.5 }
/** The way the nose goes, `u` of the way from under to under. */
function leap(i: number, u: number): Pt {
  const v = u * 2 - 1
  return [i + 0.5 + v, -0.05 + (SEA + 0.05) * v * v]
}

/** How a baby gets a ball down three stairs: where the ball is, `f` of the way. */
const crawl = (f: number): Pt => {
  const q = f * 3
  const i = Math.min(2, Math.floor(q))
  const h = smooth(Math.min(1, (q - i) / 0.8))
  return [-0.28 + (i + h) * 0.24 - 0.02, i === 0 ? -0.03 * Math.sin(h * Math.PI) : 0.35 * (i - 1 + (q - i < 0.8 ? ((q - i) / 0.8) ** 2 : 1)) - 0.05 * Math.sin(Math.min(1, (q - i) / 0.8) * Math.PI)]
}

export const haring: Realm = {
  id: 'haring',
  school: 'Marker on a subway wall',
  names: [['Everybody', 'Untitled Party', 'Radiant', 'Block Party on'], ['Catches the Ball', 'Avenue D', 'Dancing Upstairs', 'in the Tunnel', 'With a Dog', 'Holds On']],
  pals: [
    { ground: '#ffd21a', ink: '#12100d', worm: '#ff9a1f', a: '#ff3d8b', b: '#1fb35a', c: '#ffffff', d: '#ff5a26', deep: '#ff3d8b', glow: '#ffffff' },
    { ground: '#ff5b45', ink: '#12100d', worm: '#ff8d5c', a: '#ffe23d', b: '#1fbf8a', c: '#ffffff', d: '#ff9fd0', deep: '#ffe23d', glow: '#ffffff' },
    { ground: '#14120f', ink: '#fff8e6', worm: '#3a342c', a: '#ff3d8b', b: '#26c96a', c: '#ffcf1f', d: '#ff6a2b', deep: '#ff3d8b', glow: '#ffcf1f' },
    { ground: '#7ddb8a', ink: '#12100d', worm: '#57bd6c', a: '#ff4f3d', b: '#ffe23d', c: '#ffffff', d: '#ff8ac4', deep: '#ff4f3d', glow: '#ffffff' },
  ],
  ring: { fill: '#ffffff', ink: '#12100d', lw: 0.065 },
  glaze: 'plaster',
  glazeAlpha: 0.35,
  // Pleased to be here.
  // One fat line round it and one short one on it.
  ball: (g, b, pal) => flat(g, b, pal.ink, 0.046, (h, r) => {
    h.lineCap = 'round'
    h.beginPath()
    h.arc(0, 0, r * 0.52, 0.5, 1.9)
    paint(h, null, 'rgba(255,255,255,0.78)', r * 0.15)
  }),
  ground(g, pal, rng) {
    rect(g, 0, 0, W, H, pal.ground)
    // Fill every gap: that is the rule.
    g.lineCap = 'round'
    g.lineJoin = 'round'
    const seen: Pt[] = []
    for (let i = 0; i < 1100 && seen.length < 220; i++) {
      const x = rng.next() * W
      const y = rng.next() * H
      if (seen.some(([a, b]) => Math.hypot(a - x, b - y) < 0.44)) continue
      seen.push([x, y])
      const a = rng.next() * TAU
      const s = rng.range(0.14, 0.2)
      const u: Pt = [Math.cos(a) * s, Math.sin(a) * s]
      const v: Pt = [-u[1] * rng.range(0.3, 0.8) * rng.sign(), u[0] * rng.range(0.3, 0.8)]
      const pts: Pt[] = rng.bool(0.6) ? [[x - u[0], y - u[1]], [x + v[0], y + v[1]], [x + u[0], y + u[1]]] : [[x - u[0], y - u[1]], [x - u[0] * 0.2 + v[0], y - u[1] * 0.2 + v[1]], [x + u[0] * 0.2 - v[0], y + u[1] * 0.2 - v[1]], [x + u[0], y + u[1]]]
      curve(g, pts)
      paint(g, null, pal.worm, 0.075)
    }
  },
  track(g, pal, run) {
    g.lineCap = 'butt'
    runPath(g, run)
    paint(g, null, pal.ink, 0.68)
    paint(g, null, pal.c, 0.56)
    runMarks(run, 0.25, (x, y, a, i) => frame(g, x, y, a, () => { if (i % 2) line(g, pal.a, 0.07, [-0.02, -0.17], [0.07, 0], [-0.02, 0.17]) }))
    ends(run, (x, y, a) => frame(g, x, y, a, () => { round(g, -0.1, -0.41, 0.16, 0.82, 0.08); paint(g, pal.d, pal.ink, 0.065) }))
  },
  kit: [
    contraption<{ kick: number; left: number; head: number; right: number; foot: number }>({
      name: 'the one with all the moves',
      big: true,
      on: ['RUURRRDDR'],
      clear: () => [[1, -1], [2, -1], [1, 0], [2, 0]],
      make() {
        const p = new Path().hop(0.42, 0.12, 0.44, 0.03)
        const kick = p.t
        p.hop(0.62, -1.78, 0.58, 0.16)
        const left = p.t
        p.hop(1.5, -2.06, 0.42, 0.24)
        const head = p.t
        p.hop(2.38, -1.78, 0.42, 0.24)
        const right = p.t
        p.hop(2.56, 0.02, 0.56, 0.16)
        const foot = p.t
        p.hop(3.1, 0, 0.3, 0.26).to(3.5, 0, 2)
        return { path: p, s: { kick, left, head, right, foot } }
      },
      draw(l, s) {
        const { g, pal } = l
        const at = (t: number, up = 0.12, end = 0.5) => kick(l.since(t - 0.06), up, end)
        const bob = Math.abs(Math.sin(l.clock * Math.PI)) * 0.06
        const nod = at(s.head) * 0.1
        // Two small ones, who will do anything it does.
        for (const [x, c, o] of [[0.62, pal.b, 0], [2.4, pal.d, 1]] as const) {
          const u = Math.sin((l.clock + o) * Math.PI)
          dancer(g, pal, c, [x, 0.0 - Math.abs(u) * 0.04], 0.72, [[x - 0.3, -0.16 - u * 0.22], [x + 0.3, -0.16 + u * 0.22]], [[x - 0.16, 0.42 - Math.max(0, u) * 0.1], [x + 0.16, 0.42 - Math.max(0, -u) * 0.1]])
        }
        const kl = at(s.kick)
        const kr = at(s.foot)
        const hip: Pt = [1.5, -0.5 + bob + nod * 0.6]
        dancer(g, pal, pal.a, hip, 2.05, [[0.66 + at(s.left) * 0.06, -1.5 - at(s.left) * 0.12], [2.34 - at(s.right) * 0.06, -1.5 - at(s.right) * 0.12]], [[1.04 - kl * 0.42, 0.42 - kl * 0.18], [1.96 + kr * 0.4, 0.42 - kr * 0.18]], 0, [1, -1], [1, -1])
        // Its heart, which jumps when the ball is on its head.
        const beat = 0.8 + nod * 3 + Math.abs(Math.sin(l.clock * Math.PI * 2)) * 0.12
        frame(g, 1.5, -0.86 + bob, 0, () => { curve(g, [[0, 0.17], [-0.17, 0], [-0.14, -0.14], [-0.04, -0.13], [0, -0.06], [0.04, -0.13], [0.14, -0.14], [0.17, 0]], true); paint(g, pal.c, pal.ink, 0.045) }, beat)
        for (const [t, x, y, a] of [[s.kick, 0.42, 0.06, 2.4], [s.left, 0.62, -1.78, 3.5], [s.head, 1.5, -2.06, -Math.PI / 2], [s.right, 2.38, -1.78, -0.36], [s.foot, 2.56, 0.02, 0.7]] as const) {
          const k = l.since(t)
          if (k < 0.32) rays(g, pal.ink, x, y, 0.3 + k * 0.5, 0.15, a - 0.75, a + 0.75, 5)
        }
        g.lineCap = 'round'
        line(g, pal.ink, 0.06, [0, 0.49], [3, 0.49])
      },
    }),
    headspin,
    holed,
    threeEyes,
    contraption<{ at: number[]; x: number[] }>({
      name: 'the crowd',
      weight: 3,
      on: ['RRR', 'RRRR'],
      clear: (on) => row(runOf(on), 1),
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        const at: number[] = []
        const x: number[] = []
        for (let i = 0; i < n; i++) {
          if (i) p.hop(i, 0.06, 0.46, 0.3)
          else p.to(0, 0.06)
          at.push(p.t)
          x.push(i)
          p.in(i, 0.14, 0.08)
          p.in(i, 0.02, 0.09)
        }
        p.hop(n - 0.5, 0, 0.26, 0.08)
        return { path: p, s: { at, x } }
      },
      draw(l, s) {
        const { g, pal } = l
        s.at.forEach((at, i) => {
          const k = l.since(at)
          const near = l.until(at) < 0.26 || k < 0.17
          const x = s.x[i]
          const dip = k < 0.17 ? Math.sin((k / 0.17) * Math.PI) * 0.08 : 0
          const groove = Math.sin((l.clock * 2 + i * 0.5) * Math.PI) * 0.05
          const up = near ? 1 : k < 0.6 ? 1 - smooth(ramp01(k, 0.17, 0.6)) : smooth(ramp01(l.T - k, 0.5, 0.26))
          const hy = 0.28 + dip + (1 - up) * 0.34
          const hx = 0.16 + (1 - up) * 0.2
          const dir = i % 2 ? 1 : -1
          dancer(g, pal, [pal.a, pal.b, pal.d][i % 3], [x + groove, 1.02 + dip * 0.6], 1.12, [[x - hx + groove * dir, hy + (1 - up) * groove * 2], [x + hx + groove * dir, hy - (1 - up) * groove * 2]], [[x - 0.2, 1.42], [x + 0.2, 1.42]], groove * 1.5)
          if (k < 0.35) rays(g, pal.ink, x, 0.05, 0.32 + k * 0.4, 0.14, -2.9, -0.24, 6)
        })
      },
    }),
    contraption<{ on: number; at: number[] }>({
      name: 'the dolphins',
      weight: 2.4,
      on: ['RRR', 'RRRR'],
      clear: (on) => row(runOf(on), 1),
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path().to(-0.06, 0)
        const start = p.t
        const at: number[] = []
        // One to a cell. Each takes it off the last on the way up, and is under again before the next ball.
        for (let i = 0; i < n - 1; i++) {
          at.push(p.t)
          p.along((f) => { const [x, y] = leap(i, DIVE.up + (1 - DIVE.up * 2) * f); return [x + (i ? 0 : -0.06 * (1 - f)) , y - 0.27] }, DIVE.t * (1 - DIVE.up * 2), 16)
        }
        p.in(n - 0.5, 0, 0.24)
        return { path: p, s: { on: start, at } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        g.save()
        g.beginPath()
        g.rect(-0.8, -1.4, n + 0.6, 1.4 + SEA + 0.02)
        g.clip()
        s.at.forEach((at, i) => {
          const k = l.since(at - DIVE.up * DIVE.t)
          const nose = k / DIVE.t
          if (nose > 1 + DIVE.long + 0.05) return
          const back = (f: number): Pt => leap(i, nose - DIVE.long * f)
          const fill = [pal.a, pal.c, pal.b][i % 3]
          const wide = (f: number) => 0.06 + 0.27 * Math.sin(Math.min(1, f * 1.18 + 0.1) * Math.PI) ** 0.75 * (f < 0.12 ? 0.35 + f * 5.4 : 1)
          const fin = (f: number, side: 1 | -1, len: number, lie: number): Pt[] => {
            const [x, y] = back(f)
            const [u, v] = back(f + 0.02)
            const a = Math.atan2(v - y, u - x)
            const w = wide(f) * 0.42 * side
            const q = (d: number, o: number): Pt => [x + Math.cos(a) * d - Math.sin(a) * o, y + Math.sin(a) * d + Math.cos(a) * o]
            return [q(-0.1, w), q(lie * 0.6, w + len * 0.7 * side), q(lie, w + len * side), q(0.1, w)]
          }
          const tail = (): Pt[] => {
            const [x, y] = back(0.96)
            const [u, v] = back(1)
            const a = Math.atan2(v - y, u - x)
            const q = (d: number, o: number): Pt => [x + Math.cos(a) * d - Math.sin(a) * o, y + Math.sin(a) * d + Math.cos(a) * o]
            return [q(-0.04, 0.02), q(0.2, 0.2), q(0.13, 0), q(0.2, -0.2), q(-0.04, -0.02)]
          }
          for (const pass of [0, 1]) {
            g.lineJoin = 'round'
            for (const part of [tail(), fin(0.46, 1, 0.17, 0.2), fin(0.36, -1, 0.17, 0.24)]) { curve(g, part, true); paint(g, pass ? fill : pal.ink, pass ? null : pal.ink, LW * 2) }
            taper(g, back, wide, 22, true)
            paint(g, pass ? fill : pal.ink, pass ? null : pal.ink, LW * 2)
          }
          const [ex, ey] = back(0.17)
          const [bx, by] = back(0.24)
          const a = Math.atan2(ey - by, ex - bx)
          frame(g, ex, ey, a, () => {
            disc(g, 0, -0.035, 0.024)
            paint(g, pal.ink)
            curve(g, [[0.16, 0.05], [0.05, 0.075], [-0.04, 0.045]])
            paint(g, null, pal.ink, 0.032)
          })
          // Where it came out, and where it goes in.
          for (const [u, side] of [[0, -1], [1, 1]] as const) {
            const w = (nose - u) * DIVE.t
            const [x] = leap(i, u)
            if (w > -0.02 && w < 0.42) rays(g, pal.ink, x + side * 0.02, SEA + 0.02, 0.12 + w * 0.7, 0.16 * (1 - w / 0.42) + 0.02, -2.5, -0.64, 4)
          }
        })
        g.restore()
        // The sea, which is one line, and the marks that say it is moving.
        for (const [y, o, w] of [[SEA, 0, LW * 1.5], [SEA + 0.2, 1.4, LW], [SEA + 0.38, 2.9, LW]] as const) {
          const pts = Array.from({ length: n * 12 + 1 }, (_, i): Pt => { const x = -0.48 + (i / (n * 12)) * (n - 0.04); return [x, y + Math.sin(x * 9 + o - l.clock * 4) * 0.045] })
          if (o) for (let i = 0; i < n * 2; i++) line(g, pal.ink, w, ...pts.slice(i * 6 + 1, i * 6 + 4))
          else line(g, pal.ink, w, ...pts)
        }
      },
    }),
    contraption<{ on: number; off: number; x0: number; x1: number }>({
      name: 'the dog',
      weight: 1.6,
      on: ['RRR', 'RRRR'],
      clear: (on) => (runOf(on) === 2 ? [[0, 1], [1, 1]] : [[1, 1], [0, 1]]),
      leans: () => [[-1, 1]],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.to(-0.1, 0.12, 1.5)
        const on_ = p.t
        p.to(0.62, 0.12, 1.5)
        p.hop(0.95, -0.12, 0.2, 0.08)
        const off = p.t
        p.hop(n - 0.5, 0, 0.3 + (n - 1.5) * 0.3, 0.3)
        return { path: p, s: { on: on_, off, x0: -0.1, x1: 0.62 } }
      },
      draw(l, s) {
        const { g, pal } = l
        const k = l.since(s.off)
        const u = l.until(s.off)
        const jaw = u < 0.12 ? smooth(1 - u / 0.12) : k < 0.35 ? 1 - smooth(k / 0.35) : 0.1 + 0.1 * Math.sin(l.clock * TAU)
        const hop = u < 0.2 ? Math.sin((1 - u / 0.2) * Math.PI) * 0.1 : 0
        hound(g, pal, pal.d, 0.3, 1.42, 1.72 * 0.95, jaw, hop)
        if (k < 0.45) rays(g, pal.ink, 1.24, 0.5, 0.14 + k * 0.5, 0.18, -0.75, 0.6, 4)
      },
    }),
    contraption<{ at: number[] }>({
      name: 'the human tower',
      weight: 1.8,
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        const at: number[] = []
        for (let i = 0; i < n; i++) {
          p.in(0, 0.24 - i, i ? 0.13 : 0.16)
          at.push(p.t)
          p.in(0, -0.3 - i, 0.3, 'inout')
        }
        p.in(0, 0.5 - n, 0.12)
        return { path: p, s: { at } }
      },
      draw(l, s) {
        const { g, pal } = l
        s.at.forEach((at, i) => {
          const k = l.since(at)
          const f = k < 0.3 ? 0.5 - Math.cos((k / 0.3) * Math.PI) / 2 : 1 - smooth(Math.min(1, (k - 0.3) / 0.7))
          const y = 0.24 - i - 0.54 * f
          const b = Math.sin((l.clock * 2 + i * 0.5) * Math.PI) * 0.02
          dancer(g, pal, [pal.b, pal.a, pal.d][i % 3], [b, 0.13 - i], 0.86, [[-0.21, y + 0.03], [0.21, y + 0.03]], [[-0.23, 0.46 - i], [0.23, 0.46 - i]], 0, [1, -1], [f > 0.4 ? 1 : -1, f > 0.4 ? -1 : 1])
        })
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the long one',
      weight: 1.6,
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0, 0)
        const a = p.t
        p.in(0, 1 - n, 0.4 * n + 0.1, 'out')
        const b = p.t
        p.to(0, 0.5 - n)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const k = l.since(s.a)
        const d = s.b - s.a
        const up = k < d
        const f0 = shuttle(l, s.a, s.b)
        // As tall as is needed, and back with a twang.
        const f = up ? 1 - (1 - f0) ** 2 : f0 + Math.sin(ramp01(k, d, l.T) * Math.PI * 6) * 0.05 * (1 - ramp01(k, d, l.T))
        const y = (1 - n) * f
        const hand = y + 0.17
        const tall = 0.45 - hand
        const s1 = Math.max(0, f)
        const [hip, neck] = [0.45 - tall * 0.44, 0.45 - tall * 0.76]
        const w = 0.13 - s1 * 0.025
        const parts: Pt[][] = []
        for (const e of [-1, 1]) {
          parts.push([[0, hip], [e * (0.13 + 0.25 * (1 - s1)), (hip + 0.45) / 2], [e * 0.2, 0.45]])
          parts.push([[0, neck], [e * (0.2 + 0.2 * (1 - s1)), (neck + hand) / 2 + 0.03], [e * 0.21, hand]])
        }
        parts.push([[0, hip], [0, neck]])
        if (up) for (const e of [-1, 1]) for (let i = 0; i < 3; i++) line(g, pal.ink, 0.045, [e * 0.42, neck + 0.12 + i * 0.16 * (1 + s1)], [e * 0.42, neck + 0.2 + i * 0.16 * (1 + s1)])
        tubes(g, pal, pal.a, w, parts, [0, neck - 0.1, 0.1])
      },
    }),
    contraption<{ into: number; out: number }>({
      name: 'the snake',
      weight: 1.3,
      on: ['DDD', 'DDDD'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, -0.5)
        p.to(0, -0.1)
        const into = p.t
        p.wait(0.36 * n, true)
        p.hide(0, n - 0.62, 0.02)
        const out = p.t
        p.in(0, n - 0.5, 0.08)
        return { path: p, s: { into, out } }
      },
      draw() {},
      over(l, s) {
        const { g, pal, n } = l
        const k = l.since(s.into)
        const d = s.out - s.into
        const top = 0.08
        const end = n - 0.62
        const lump = k < d ? k / d : -1
        const w = (f: number) => 0.15 + (lump >= 0 ? 0.12 * Math.exp(-(((f - lump) * (end - top)) ** 2) / 0.03) : 0)
        const mid = (f: number) => Math.sin(f * Math.PI * n * 1.0 + l.clock * Math.PI) * 0.12 * Math.sin(f * Math.PI)
        const L: Pt[] = []
        const R: Pt[] = []
        for (let i = 0; i <= 26; i++) {
          const f = i / 26
          L.push([mid(f) - w(f), top + (end - top) * f])
          R.unshift([mid(f) + w(f), top + (end - top) * f])
        }
        curve(g, [...L, ...R], true)
        paint(g, pal.a, pal.ink, LW)
        for (let i = 1; i < n * 4; i++) { const f = i / (n * 4); line(g, pal.ink, 0.045, [mid(f) - w(f) * 0.62, top + (end - top) * f], [mid(f), top + (end - top) * f + 0.06], [mid(f) + w(f) * 0.62, top + (end - top) * f]) }
        // Two jaws, open to the sky.
        const near = l.until(s.into)
        const open = near < 0.25 ? 1 - near / 0.25 : k < 0.12 ? 1 - k / 0.12 : 0
        for (const e of [-1, 1]) frame(g, e * 0.1, 0.14, e * (0.12 + open * 0.42), () => {
          round(g, -0.13, -0.4, 0.26, 0.42, 0.12)
          paint(g, pal.a, pal.ink, LW)
          disc(g, e * 0.02, -0.12, 0.045)
          paint(g, pal.c, pal.ink, 0.03)
        })
        round(g, -0.2, end - 0.06, 0.4, 0.12, 0.05)
        paint(g, pal.c, pal.ink, LW)
        if (l.since(s.out) < 0.3) rays(g, pal.ink, 0, end + 0.04, 0.26, 0.12, 0.2, Math.PI - 0.2, 5)
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the saucer',
      on: ['RRR', 'RRRR'],
      clear: (on) => row(runOf(on), -1),
      leans: (on) => [[-1, -1], [runOf(on), -1]],
      weight: 1.6,
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.to(-0.2, 0.05)
        const a = p.t
        p.along((f) => [-0.2 + (n - 0.6) * smooth(f), 0.05 - Math.sin(f * Math.PI) * 0.3], 0.5 * n)
        const b = p.t
        p.to(n - 0.5, 0)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const k = l.since(s.a)
        const d = s.b - s.a
        const f0 = shuttle(l, s.a, s.b)
        const f = k < d ? smooth(f0) : f0
        const x = -0.2 + (n - 0.6) * f
        const y = -1.02 + Math.sin(l.clock * Math.PI) * 0.05
        if (k < d) for (const e of [-0.24, -0.08, 0.08, 0.24]) for (let i = 0; i < 4; i++) {
          const q = (i / 4 + l.clock * 1.5) % 0.25 + i * 0.25
          line(g, pal.ink, 0.045, [x + e * (1 + q * 0.7), y + 0.24 + q * 1.1], [x + e * (1 + q * 0.7 + 0.1), y + 0.24 + q * 1.1 + 0.12])
        }
        g.beginPath()
        g.arc(x, y - 0.04, 0.24, Math.PI, 0)
        g.closePath()
        paint(g, pal.c, pal.ink, LW)
        oval(g, x, y + 0.04, 0.52, 0.15)
        paint(g, pal.b, pal.ink, LW)
        for (let i = 0; i < 4; i++) { disc(g, x - 0.3 + i * 0.2, y + 0.05, 0.035); paint(g, (Math.floor(l.clock * 6) + i) % 4 ? pal.c : pal.ink) }
      },
    }),
    contraption<{ at: number; top: number; cx: number }>({
      name: 'the lift',
      weight: 2.4,
      on: ['RUR', 'RURR', 'RRUR', 'RRURR'],
      clear: (on) => (on.startsWith('RR') ? [[0, -1]] : []),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        p.to(cx - 0.16, 0)
        const at = p.t
        p.along((f) => { const [x, y] = hoist(smooth(f)).ball; return [cx + x, y] }, 0.62, 24)
        const top = p.t
        p.hop(cx + 0.46, -1, 0.2, 0.04)
        p.to(...exitOf(on))
        return { path: p, s: { at, top, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        const bar = (x0: number, x1: number, y: number) => { line(g, pal.ink, 0.13, [x0, y], [x1, y]); line(g, pal.c, 0.05, [x0, y], [x1, y]) }
        if (s.cx) bar(-0.5, s.cx - 0.36, 0.27)
        if (ex > s.cx + 0.6) bar(s.cx + 0.46, ex, -0.73)
        const k = l.since(s.at)
        const d = s.top - s.at
        const f = k < d ? smooth(k / d) : 1 - smooth(ramp01(k, d + 0.14, d + 0.62))
        frame(g, s.cx, 0, 0, () => {
          const h = hoist(f)
          if (k < d + 0.06) rays(g, pal.ink, h.ball[0], h.ball[1], 0.3, 0.09 + f * 0.06, -Math.PI * 0.95, -Math.PI * 0.05, 7)
          dancer(g, pal, pal.a, h.hip, 1.12, h.hands, [[-0.12, 0.44], [0.24, 0.44]], h.lean, [-1, 1], f > 0.55 ? [-1, 1] : [1, -1])
          if (f > 0.5) for (const e of [-1, 1]) line(g, pal.ink, 0.04, [e * 0.36 + 0.06, 0.16], [e * 0.42 + 0.06, 0.02])
        })
      },
    }),
    contraption<{ on: number; off: number; cx: number }>({
      name: 'the stairs',
      weight: 2.4,
      on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      clear: (on) => (on.startsWith('RR') ? [[0, 1]] : []),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path().to(cx - 0.28, 0)
        const at = p.t
        // One at a time.
        p.along((f) => { const [x, y] = crawl(f); return [cx + x, y] }, 0.72, 30)
        const off = p.t
        p.hop(cx + 0.5, 1, 0.2, 0.06).to(...exitOf(on))
        return { path: p, s: { on: at, off, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        const bar = (x0: number, x1: number, y: number) => { line(g, pal.ink, 0.13, [x0, y], [x1, y]); line(g, pal.c, 0.05, [x0, y], [x1, y]) }
        if (s.cx) bar(-0.5, s.cx - 0.6, 0.27)
        if (ex > s.cx + 0.6) bar(s.cx + 0.6, ex, 1.27)
        frame(g, s.cx, 0, 0, () => {
          poly(g, [[-0.5, 0.52], [-0.08, 0.52], [-0.08, 0.87], [0.2, 0.87], [0.2, 1.22], [0.5, 1.22], [0.5, 1.46], [-0.5, 1.46]])
          g.lineJoin = 'round'
          paint(g, pal.a, pal.ink, 0.08)
          for (const [x, y, a] of [[-0.36, 0.72, 0.2], [-0.22, 0.98, 1.1], [-0.4, 1.12, 0.6], [-0.1, 1.24, -0.4], [0.06, 1.06, 0.9], [-0.3, 1.32, -0.2], [0.3, 1.34, 0.3]] as const) frame(g, x, y, a, () => line(g, pal.ink, 0.045, [-0.045, 0], [0.045, 0]))
          const k = l.since(s.on)
          const d = s.off - s.on
          // Down with it; about; up again by itself, which is easier; and about.
          const back = ramp01(k, d + 0.2, l.T - 0.16)
          const f = k < d ? k / d : 1 - back
          const [x, y] = crawl(f)
          const lift = back > 0 && back < 1 ? Math.abs(Math.sin(back * 3 * Math.PI)) * 0.05 : 0
          const turned = smooth(ramp01(k, d + 0.06, d + 0.2)) - smooth(ramp01(k, l.T - 0.16, l.T - 0.03))
          const face = facing(Math.cos(turned * Math.PI))
          const h = (f * 3) % 1
          frame(g, x, y + 0.31 - lift, k < d && f > 0.02 ? Math.sin(h * Math.PI) * 0.3 : 0, () => baby(g, pal, 0, 0, 1, pal.c), 0.56 * face, 0.56)
        })
      },
    }),
    contraption<{ on: number; off: number; cx: number }>({
      name: 'the hand-over',
      weight: 2.2,
      on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      clear: (on) => (on.startsWith('RR') ? [[0, 1]] : []),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        const from = over(0)
        p.to(cx + from[0], from[1])
        const at = p.t
        p.along((f) => { const [x, y] = over(smooth(f)); return [cx + x, y] }, 0.66, 26)
        const off = p.t
        p.hop(cx + 0.62, 1, 0.08, 0.0)
        p.to(...(on.endsWith('RR') ? exitOf(on) : [cx + 0.5, 1] as Pt))
        return { path: p, s: { on: at, off, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        const bar = (x0: number, x1: number, y: number) => { line(g, pal.ink, 0.13, [x0, y], [x1, y]); line(g, pal.c, 0.05, [x0, y], [x1, y]) }
        if (s.cx) bar(-0.5, s.cx - 0.46, 0.27)
        if (ex > s.cx + 0.6) bar(s.cx + 0.5, ex, 1.27)
        const k = l.since(s.on)
        const d = s.off - s.on
        const f = k < d ? smooth(k / d) : 1 - smooth(ramp01(k, d + 0.1, d + 0.62))
        frame(g, s.cx, 0, 0, () => {
          const [x, y] = over(f)
          const [u, v] = [x - PIVOT[0], y - PIVOT[1]]
          const r = Math.hypot(u, v) || 1
          const [px, py] = [u / r, v / r]
          const hand = (e: number): Pt => [x - px * 0.14 - py * 0.2 * e, y - py * 0.14 + px * 0.2 * e]
          dancer(g, pal, pal.b, [PIVOT[0] - 0.02 - px * 0.06, 1.0], 1.02, [hand(-1), hand(1)], [[-0.3, 1.44], [0.2, 1.44]], 0.02 + px * 0.42, [-1, 1], Math.abs(px) < 0.6 ? [-1, 1] : [px > 0 ? 1 : -1, px > 0 ? 1 : -1])
          for (const [a, b] of [[-2.7, -2.3], [-1.9, -1.5]] as const) { if (f < 0.1 || f > 0.9) continue; g.beginPath(); g.ellipse(PIVOT[0], PIVOT[1], 0.86, 0.92, 0, a, b); paint(g, null, pal.ink, 0.045) }
        })
      },
    }),
  ],
  props: [
    { w: 2, h: 2, max: 1, weight: 1.6, draw() {}, live: (g, pal, clock) => baby(g, pal, 0.95 + Math.sin(clock * 1.6) * 0.05, 1.1 - Math.abs(Math.sin(clock * 3.2)) * 0.03, 1.25 + (Math.floor(clock * 2) % 2) * 0.05, pal.c) },
    {
      w: 2, h: 2, max: 1,
      draw() {},
      live(g, pal, clock, rng) {
        const hue = rng.pick([pal.a, pal.b, pal.d])
        const f = rng.sign()
        const u = Math.sin(clock * Math.PI) * f
        const j = Math.abs(u) * 0.07
        dancer(g, pal, hue, [1 + u * 0.05, 1.12 - j], 1.55, [[1 - 0.62, 0.46 + u * 0.2], [1 + 0.66, 0.46 - u * 0.2]], [[1 - 0.46, 1.84 - Math.max(0, u) * 0.2], [1 + 0.42, 1.84 - Math.max(0, -u) * 0.2]], 0.14 * u)
        for (const [x, y, a] of [[0.2, 0.5, 2.6], [1.8, 0.4, -0.5], [0.24, 1.3, 3.0], [1.74, 1.4, 0.2]]) rays(g, pal.ink, x, y, 0, 0.16, a - 0.3, a + 0.3, 2)
      },
    },
    {
      w: 2, h: 2, max: 1,
      draw() {},
      live(g, pal, clock) {
        // Two of them, and one heart.
        const up = Math.abs(Math.sin(clock * Math.PI)) * 0.1
        for (const [x, c] of [[0.52, pal.a], [1.48, pal.b]] as const) dancer(g, pal, c, [x, 1.26 + up * 0.3], 1.2, [[x - 0.34, 0.5], [x + 0.34, 0.5]], [[x - 0.24, 1.84], [x + 0.24, 1.84]])
        g.translate(0, -up)
        curve(g, [[1, 0.62], [0.72, 0.36], [0.76, 0.12], [0.94, 0.1], [1, 0.22], [1.06, 0.1], [1.24, 0.12], [1.28, 0.36]], true)
        paint(g, pal.d, pal.ink, LW)
        rays(g, pal.ink, 1, 0.34, 0.4, 0.12, -2.7, -0.44, 6)
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal) {
        // What the noise is coming out of.
        line(g, pal.ink, LW, [0.6, 0.3], [0.6, 0.12], [1.4, 0.12], [1.4, 0.3])
        round(g, 0.24, 0.26, 1.52, 0.64, 0.06)
        paint(g, pal.d, pal.ink, LW)
        for (const x of [0.58, 1.42]) { disc(g, x, 0.6, 0.21); paint(g, pal.c, pal.ink, LW); disc(g, x, 0.6, 0.07); paint(g, pal.ink) }
        rect(g, 0.88, 0.48, 0.24, 0.18, pal.c, pal.ink, 0.04)
        rays(g, pal.ink, 0.24, 0.55, 0.06, 0.12, 2.5, 3.8, 3)
        rays(g, pal.ink, 1.76, 0.55, 0.06, 0.12, -0.6, 0.6, 3)
      },
    },
    { w: 2, h: 1, max: 1, of: 'dog', draw: (g, pal) => { hound(g, pal, pal.b, 0.9, 0.92, 1.05, 1, 0); rays(g, pal.ink, 1.6, 0.36, 0.08, 0.16, -0.6, 0.6, 3) } },
    { w: 1, h: 1, max: 1, draw(g, pal) { curve(g, [[0.5, 0.86], [0.14, 0.5], [0.18, 0.2], [0.4, 0.16], [0.5, 0.32], [0.6, 0.16], [0.82, 0.2], [0.86, 0.5]], true); paint(g, pal.a, pal.ink, LW) } },
    { w: 1, h: 1, max: 1, draw(g, pal) { disc(g, 0.5, 0.5, 0.26); paint(g, pal.c, pal.ink, LW); disc(g, 0.5, 0.5, 0.1); paint(g, pal.ink); rays(g, pal.ink, 0.5, 0.5, 0.34, 0.1, 0, TAU * 0.9, 10) } },
    { w: 2, h: 2, max: 1, draw(g, pal) { poly(g, [[0.1, 1.9], [1, 0.4], [1.9, 1.9]]); g.lineJoin = 'round'; paint(g, pal.c, pal.ink, LW); for (let j = 0; j < 4; j++) for (let i = 0; i <= j; i++) line(g, pal.ink, 0.045, [1 - j * 0.2 + i * 0.4 - 0.08, 0.88 + j * 0.27], [1 - j * 0.2 + i * 0.4 + 0.08, 0.88 + j * 0.27]); rays(g, pal.ink, 1, 0.4, 0.12, 0.2, -2.6, -0.5, 5) } },
    {
      w: 1, h: 2, max: 1,
      draw() {},
      live(g, pal, clock, rng) {
        // He has it on all the time.
        const u = Math.sin(clock * Math.PI + rng.next())
        tubes(g, pal, pal.b, 0.15, [[[0.5, 1.2], [0.36, 1.5], [0.32 - u * 0.03, 1.84]], [[0.5, 1.2], [0.64, 1.5], [0.7 + u * 0.03, 1.84]], [[0.5, 0.86], [0.18, 1.0 + u * 0.05], [0.24, 1.26]], [[0.5, 0.86], [0.82, 1.0 - u * 0.05], [0.78, 1.26]], [[0.5, 1.22], [0.5, 0.84]]])
        const y = 0.24 + Math.abs(u) * 0.03
        for (const d of [-1, 1]) line(g, pal.ink, 0.045, [0.5, y + 0.04], [0.5 + d * 0.16, y - 0.16])
        round(g, 0.18, y, 0.64, 0.5, 0.07)
        paint(g, pal.d, pal.ink, LW)
        rect(g, 0.27, y + 0.08, 0.46, 0.34, pal.c, pal.ink, 0.04)
        const n = Math.floor(clock * 2) % 3
        if (n === 0) { disc(g, 0.5, y + 0.25, 0.09); paint(g, pal.ink) } else if (n === 1) { line(g, pal.ink, 0.05, [0.36, y + 0.16], [0.64, y + 0.34]); line(g, pal.ink, 0.05, [0.64, y + 0.16], [0.36, y + 0.34]) } else for (const x of [0.38, 0.5, 0.62]) line(g, pal.ink, 0.05, [x, y + 0.16], [x, y + 0.34])
      },
    },
    {
      w: 3, h: 1, max: 1,
      draw() {},
      live(g, pal, clock) {
        // What comes of leaving a computer on overnight.
        const at = (i: number): Pt => [0.34 + i * 0.27, 0.62 + Math.sin(clock * 3 - i * 0.8) * 0.07]
        for (let i = 0; i < 8; i++) { const [x, y] = at(i); line(g, pal.ink, LW, [x, y + 0.12], [x + Math.sin(clock * 6 - i * 1.6) * 0.06, 0.93]) }
        for (let i = 0; i < 8; i++) { const [x, y] = at(i); disc(g, x, y, 0.17); paint(g, i % 2 ? pal.a : pal.d, pal.ink, LW) }
        const [hx, hy] = at(8)
        frame(g, hx + 0.02, hy - 0.18, Math.sin(clock * 3) * 0.06, () => {
          round(g, -0.24, -0.22, 0.5, 0.42, 0.06)
          paint(g, pal.c, pal.ink, LW)
          rect(g, -0.16, -0.14, 0.34, 0.24, pal.b, pal.ink, 0.035)
          for (const x of [-0.06, 0.08]) line(g, pal.ink, 0.05, [x, -0.07], [x, 0.0])
        })
      },
    },
    {
      w: 1, h: 1, max: 1,
      draw() {},
      live(g, pal, clock) {
        // Just the part that talks.
        const o = Math.abs(Math.sin(clock * 4)) * 0.09
        for (const [x, d] of [[0.36, -0.1], [0.62, 0.1]] as const) line(g, pal.ink, 0.06, [x, 0.6], [x + d * 0.4, 0.78], [x + d * 0.2, 0.92], [x + d * 0.2 + 0.1, 0.92])
        curve(g, [[0.08, 0.44], [0.3, 0.2 - o], [0.5, 0.27 - o], [0.7, 0.2 - o], [0.92, 0.44], [0.7, 0.66 + o], [0.3, 0.66 + o]], true)
        paint(g, pal.a, pal.ink, LW)
        curve(g, [[0.24, 0.44], [0.5, 0.36 - o], [0.76, 0.44], [0.5, 0.52 + o]], true)
        paint(g, pal.c, pal.ink, 0.045)
        for (let i = 0; i < 3; i++) line(g, pal.ink, 0.03, [0.4 + i * 0.1, 0.39 - o * 0.8], [0.4 + i * 0.1, 0.49 + o * 0.8])
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal) {
        // A dolphin. It got in because it was already smiling.
        curve(g, [[0.12, 0.66], [0.3, 0.66], [0.52, 0.42], [0.86, 0.24], [1.0, 0.04], [1.14, 0.22], [1.46, 0.36], [1.62, 0.52], [1.88, 0.58], [1.86, 0.68], [1.56, 0.7], [1.2, 0.7], [1.02, 0.92], [0.94, 0.68], [0.6, 0.7], [0.36, 0.84], [0.14, 0.94], [0.2, 0.78]], true)
        paint(g, pal.b, pal.ink, LW)
        disc(g, 1.5, 0.5, 0.035)
        paint(g, pal.ink)
        curve(g, [[1.86, 0.62], [1.66, 0.62], [1.52, 0.6]])
        paint(g, null, pal.ink, 0.035)
        rays(g, pal.ink, 1.36, 0.44, 0.3, 0.13, -1.0, -0.2, 3)
      },
    },
  ],
}
export type { Rng }
