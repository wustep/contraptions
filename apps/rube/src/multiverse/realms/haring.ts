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
function dancer(g: G, pal: Pal, fill: string, hip: Pt, h: number, hands: [Pt, Pt], feet: [Pt, Pt], lean = 0, knee: [1 | -1, 1 | -1] = [1, -1], elb: [1 | -1, 1 | -1 | Pt] = [-1, 1]): void {
  const w = h * 0.13
  const lw = Math.min(LW, h * 0.045)
  const up = (p: Pt, d: number, off = 0): Pt => [p[0] + Math.sin(lean) * d + Math.cos(lean) * off, p[1] - Math.cos(lean) * d + Math.sin(lean) * off]
  const neck = up(hip, h * 0.3)
  const head = up(neck, h * 0.2)
  const l = h * 0.24
  const a = h * 0.23
  const sh = (d: number): Pt => [neck[0] + d * h * 0.05, neck[1] + h * 0.02]
  // The legs carry on down from the two sides of the body, whichever way round the feet are.
  const side = feet[0][0] > feet[1][0] ? -1 : 1
  const legs = [up(hip, 0, -side * h * 0.025), up(hip, 0, side * h * 0.025)] as const
  tubes(g, pal, fill, w, [
    [legs[0], elbow(legs[0], feet[0], l, l, knee[0]), feet[0]],
    [legs[1], elbow(legs[1], feet[1], l, l, knee[1]), feet[1]],
    [sh(-1), elbow(sh(-1), hands[0], a, a, elb[0]), hands[0]],
    [sh(1), typeof elb[1] === 'number' ? elbow(sh(1), hands[1], a, a, elb[1]) : elb[1], hands[1]],
    [up(hip, 0, -h * 0.025), up(neck, 0, -h * 0.015)],
    [up(hip, 0, h * 0.025), up(neck, 0, h * 0.015)],
  ], undefined, lw)
  // The head goes in front of the arms, so that it is a head whatever they are doing.
  disc(g, ...head, h * 0.11 + lw / 2)
  paint(g, fill, pal.ink, lw)
}
/** Short lines off a thing, for noise, or light, or joy. */
function rays(g: G, ink: string, x: number, y: number, r: number, len: number, a0: number, a1: number, n: number, lw = 0.045): void {
  // One that is dying away gets thin as well as short, or it would end as a dot.
  const w = lw * Math.min(1, len / 0.07)
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / Math.max(1, n - 1)
    line(g, ink, w, [x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a) * (r + len), y + Math.sin(a) * (r + len)])
  }
}
// At the middle of a turn, two ears and two paws seen from the front.
const FRONT: Pt[] = [[-0.19, -0.36], [-0.19, -0.56], [-0.19, -0.7], [-0.15, -0.78], [-0.08, -0.7], [0.08, -0.7], [0.15, -0.78], [0.19, -0.7], [0.19, -0.56], [0.19, -0.48], [0.19, -0.42], [0.19, -0.38], [0.19, -0.36], [0.18, 0], [0.08, 0], [0.08, -0.22], [-0.08, -0.22], [-0.08, 0], [-0.18, 0]]
/** `run` is how far its legs are out, front and back, and `turn` how much of its length is to be seen when it turns round. */
function hound(g: G, pal: Pal, fill: string, x: number, y: number, s: number, jaw: number, hop: number, run = 0, turn = 1): void {
  frame(g, x, y - hop, 0, () => {
    const [r, up] = [run * 0.15, -Math.abs(run) * 0.05]
    const body: Pt[] = [[-0.5, -0.36], [-0.62, -0.56], [-0.5, -0.5], [-0.3, -0.52], [0.12, -0.52], [0.2, -0.78], [0.3, -0.7], [0.62, -0.7 - jaw * 0.12], [0.62, -0.58 - jaw * 0.1], [0.42, -0.52], [0.62, -0.46 + jaw * 0.1], [0.58, -0.36 + jaw * 0.1], [0.34, -0.34], [0.32 + r, up], [0.16 + r, up], [0.14, -0.22], [-0.2, -0.22], [-0.24 - r, up], [-0.42 - r, up]]
    const wide = facing(turn)
    const front = 1 - smooth(ramp01(Math.abs(turn), 0, 0.55))
    poly(g, body.map(([a, b], i): Pt => {
      const [u, v] = FRONT[i]
      return [a * wide * (1 - front) + u * Math.sign(wide) * front, b + (v - b) * front]
    }))
    g.lineJoin = 'round'
    // A big one has no thicker an edge than anybody else.
    paint(g, null, pal.ink, Math.min(LW * 2.6, (LW * 2) / s))
    paint(g, fill)
  }, s)
}
/** On all fours: where its hands and its knees are, the near ones first. */
type Fours = [Pt, Pt, Pt, Pt]
const [REST, SHOULDER, SEAT]: [Fours, Pt, Pt] = [[[0.18, 0.23], [0.04, 0.22], [-0.1, 0.24], [-0.2, 0.22]], [0.1, -0.04], [-0.2, 0.03]]
function baby(g: G, pal: Pal, x: number, y: number, s: number, fill: string, [ha, hb, ka, kb]: Fours = REST, a = 0): void {
  frame(g, x, y, a, () => {
    const arm = (p: Pt): Pt[] => [SHOULDER, p, [p[0] + 0.09, p[1] + 0.02]]
    const leg = (p: Pt): Pt[] => [SEAT, p, [p[0] - 0.18, p[1] + 0.02]]
    tubes(g, pal, fill, 0.13, [arm(hb), leg(kb)])
    tubes(g, pal, fill, 0.15, [[[-0.22, 0.02], [0.12, -0.06]], arm(ha), leg(ka)], [0.26, -0.17, 0.15])
  }, s)
}
/** A ledge for a ball to come in along, or go out by. It stops at the cap on the end of the track. Where there is only another machine it has a round end, just over the edge, and is all one with the ledge there if that has one. */
function ledge(l: Live, x0: number, x1: number, y: number): void {
  const { g, pal } = l
  const ex = l.at(1e9).x
  const a = x0 > -0.5 || l.first ? -9 : -0.42
  const b = x1 < ex || l.last ? 9 : ex - 0.08
  g.save()
  g.beginPath()
  g.rect(a, y - 1, b - a, 2)
  g.clip()
  line(g, pal.ink, 0.12, [x0, y], [x1, y])
  g.restore()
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
    ledge(l, -0.5, 0.06, 0.27)
    ledge(l, 3.98, 4.5, 0.27)
    // Cardboard, flat on the floor, and the one with the music.
    poly(g, [[0.5, 1.2], [4.26, 1.2], [4.46, 1.44], [0.14, 1.44]])
    paint(g, pal.d, pal.ink, 0.07)
    const thump = 1 + Math.max(0, Math.sin(l.clock * TAU)) ** 6 * 0.08
    frame(g, 3.84, 1.02, 0, () => {
      round(g, -0.42, -0.3, 0.84, 0.56, 0.07)
      paint(g, pal.c, pal.ink, 0.07)
      for (const x of [-0.2, 0.2]) { disc(g, x, 0.02, 0.145); paint(g, pal.b, pal.ink, 0.055); disc(g, x, 0.02, 0.05); paint(g, pal.ink) }
      line(g, pal.ink, 0.06, [-0.26, -0.32], [-0.26, -0.44], [0.26, -0.44], [0.26, -0.32])
    }, thump)
    // On the one side of it only: there is a ledge over the other.
    const loud = Math.sin(l.clock * TAU)
    if (loud > 0.1) rays(g, pal.ink, 3.84, 1.0, 0.62, 0.14 * loud, -2.35, -1.65, 3, 0.055)
    // The legs go round: whichever is behind goes first, then the body, then the other.
    const turn = a % (TAU * 2)
    const hip: Pt = [2, 0.36]
    const legTo = (o: number): Pt[] => { const [x, y] = soles(turn + o); const m: Pt = [hip[0] + (x - hip[0]) * 0.52, hip[1] - 0.02 + (y - 0.06) * 0.5 + 0.06]; return [[hip[0], hip[1]], m, [x, y + 0.05]] }
    // The arms go round with the rest of it, off the floor.
    const armTo = (o: number): Pt[] => { const c = -Math.cos(turn + o); const z = Math.sin(turn + o); return [[2 + c * 0.1, 0.84], [2 + c * 0.5, 0.94 + z * 0.03], [2 + c * 0.62, 1.2 + z * 0.06]] }
    const behind = Math.sin(turn) > 0 ? Math.PI : 0
    const leg = legTo(behind)
    const arm = armTo(behind)
    tubes(g, pal, pal.a, 0.23, [leg], undefined, 0.07)
    tubes(g, pal, pal.a, 0.17, [arm], undefined, 0.07)
    tubes(g, pal, pal.a, 0.3, [[[2, 0.4], [2, 0.86]]], [2, 1.12, 0.17], 0.07)
    tubes(g, pal, pal.a, 0.17, [armTo(Math.PI - behind)], undefined, 0.07)
    tubes(g, pal, pal.a, 0.23, [legTo(Math.PI - behind)], undefined, 0.07)
    // The far limbs join the body as he opens out. Both sides are one silhouette when they trade places.
    line(g, pal.a, 0.3, [2, 0.4], [2, 0.86])
    const open = smooth(ramp01(Math.abs(Math.cos(turn)), 0.35, 0.85))
    if (open) for (const [part, w] of [[leg, 0.23], [arm, 0.17]] as const) {
      const [[x, y], [u, v]] = part
      line(g, pal.a, w, part[0], [x + (u - x) * 0.5 * open, y + (v - y) * 0.5 * open])
    }
  },
})

const FACE: Pt = [1.5, -0.24]
const tongue = (f: number): Pt => [1.5 + f * 1.98, 0.93 + 0.155 * (1 - Math.cos(Math.min(1, f * 1.15) * Math.PI)) - Math.max(0, f - 0.6) ** 2 * 1.25]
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
    // In behind the edge of the face before it is out of sight, and out from behind the lip.
    p.in(0.62, 0.1, 0.28).hide(1.5, 0.16, 0.48).in(1.5, tongue(0)[1] - 0.26, 0.14, 'in')
    const out = p.t
    p.along((f) => { const [x, y] = tongue(f); return [x, y - 0.26] }, 0.86, 26)
    const off = p.t
    p.hop(4.1, 1, 0.34, 0.24).to(4.5, 1)
    return { path: p, s: { in: in_, out, off } }
  },
  draw(l, s) {
    const { g, pal } = l
    const t = l.since(s.in)
    const [x, y] = FACE
    ledge(l, -0.5, 0.1, 0.27)
    ledge(l, 3.96, 4.5, 1.27)
    const hum = smooth(ramp01(t, 0, 0.12)) * (1 - smooth(ramp01(t, s.out - s.in + 0.1, s.out - s.in + 0.3)))
    // Off its temples, and none off the crown: there may be track right over that.
    if (hum > 0.02) for (const a of [-2.75, -0.99]) rays(g, pal.ink, x, y, 1.42, (0.14 + 0.06 * Math.sin(l.clock * 20)) * hum, a, a + 0.59, 3, 0.065)
    // Ears, and the head.
    for (const d of [-1, 1]) { disc(g, x + d * 1.18, 0.02, 0.27); paint(g, pal.b, pal.ink, 0.08) }
    disc(g, 0.26, 0.0, 0.13)
    paint(g, pal.ink)
    face(l, s)
    // The mouth, and what comes out of it.
    mouth(g)
    paint(g, pal.ink, pal.ink, 0.07)
    const o = l.since(s.out - 0.2)
    const long = 0.05 + 0.95 * (o < 0.24 ? smooth(o / 0.24) : 1 - smooth(ramp01(o, 1.12, 1.5)))
    const w = 0.26 + 0.07 * Math.min(1, (long - 0.05) * 4)
    // It comes up out of the floor of the mouth, behind the lip, and lies on that from there.
    const lie = (f: number, down = 0): Pt => { const [a, b] = tongue(f); return [a, b + down - (w - 0.26) * 0.5 * (1 - smooth(ramp01(f, 0.05, 0.35)))] }
    const pts = Array.from({ length: 19 }, (_, i): Pt => i < 4 ? [1.48 - 0.22 * Math.cos(i * 0.4), 1.18 - 0.26 * Math.sin(i * 0.4)] : lie(((i - 4) / 14) * long))
    g.save()
    mouth(g)
    g.rect(1.6, -1, 4, 4)
    g.clip()
    line(g, pal.ink, w + 0.14, ...pts)
    line(g, pal.a, w, ...pts)
    g.restore()
    if (long > 0.2) line(g, pal.ink, 0.045, ...Array.from({ length: 11 }, (_, i): Pt => lie(0.1 + (i / 10) * (long * 0.75 - 0.1), 0.03)))
    // As much of the lip as it is behind.
    g.beginPath()
    g.moveTo(0.78, 0.36)
    g.quadraticCurveTo(0.86, 1.08, 1.5, 1.1)
    g.lineTo(1.6, 1.095)
    paint(g, null, pal.ink, 0.07)
    teeth(g, pal)
  },
  over(l, s) {
    // The near side of the ear hole is the face; and a ball is behind the lip and the teeth until it is past them.
    const { g, pal } = l
    let [ear, lip] = [false, false]
    l.each((q, age) => { ear ||= age > s.in && q.x < 0.9; lip ||= age > s.in && age < s.out + 0.34 && q.x > 1.4 })
    if (ear || lip) {
      g.save()
      g.beginPath()
      if (lip) { upper(g); g.lineTo(2.22, -0.08); g.lineTo(0.78, -0.08); g.closePath() } else poly(g, CHEEK)
      g.clip()
      face(l, s)
      g.restore()
    }
    if (!lip) return
    g.beginPath()
    upper(g)
    paint(g, null, pal.ink, 0.07)
    teeth(g, pal)
  },
})
function upper(g: G): void {
  g.moveTo(0.78, 0.36)
  g.quadraticCurveTo(1.5, 0.52, 2.22, 0.36)
}
function mouth(g: G): void {
  g.beginPath()
  upper(g)
  g.quadraticCurveTo(2.14, 1.08, 1.5, 1.1)
  g.quadraticCurveTo(0.86, 1.08, 0.78, 0.36)
  g.closePath()
}
function teeth(g: G, pal: Pal): void {
  for (let i = 0; i < 5; i++) { const q = 0.98 + i * 0.22; rect(g, q, 0.42 + Math.sin((i / 4) * Math.PI) * 0.035, 0.18, 0.13, pal.c, pal.ink, 0.035) }
}
/** As much of it as a ball in the ear goes behind, round the eye and short of the mouth. */
const CHEEK: Pt[] = [[0.2, -0.24], [0.5, -0.24], [0.55, -0.2], [0.64, -0.13], [0.74, -0.085], [0.86, -0.085], [0.86, 0.29], [0.74, 0.3], [0.66, 0.34], [0.2, 0.34]]
/** All of it but the mouth. */
function face(l: Live, s: { in: number; out: number }): void {
  const { g, pal } = l
  const t = l.since(s.in)
  const inside = s.out - s.in
  const jump = kick(t, 0.1, 0.4) * 0.05
  curve(g, [[0.34, -0.3], [0.5, -0.98 - jump], [1.5, -1.34 - jump], [2.5, -0.98 - jump], [2.66, -0.3], [2.6, 0.5], [2.16, 1.14], [1.5, 1.3], [0.84, 1.14], [0.4, 0.5]], true)
  paint(g, pal.b, pal.ink, 0.085)
  // Three eyes, which follow it round in there.
  const chase = Math.min(t, inside) * 9
  const ear: Pt = [-0.75, 0.25]
  const lip: Pt = [0.7, 0.8]
  const blend = (a: Pt, b: Pt, f: number): Pt => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
  for (const [i, ex] of [0.82, 1.5, 2.18].entries()) {
    const ey = -0.42 - (i === 1 ? 0.14 : 0) - jump
    disc(g, ex, ey, 0.29)
    paint(g, pal.c, pal.ink, 0.075)
    const spun: Pt = [Math.cos(chase + i * 2.1), Math.sin(chase + i * 2.1)]
    // Watch it out along the tongue, then look back at the ear before the next one comes in.
    const turn = t < inside ? blend(ear, spun, smooth(ramp01(t, 0, 0.16))) : t < inside + 0.16 ? blend(spun, lip, smooth(ramp01(t, inside, inside + 0.16))) : blend(lip, ear, smooth(ramp01(t, l.T - 0.34, l.T)))
    disc(g, ex + turn[0] * 0.12, ey + turn[1] * 0.12, 0.13)
    paint(g, pal.ink)
  }
  for (const d of [-1, 1]) line(g, pal.ink, 0.06, [1.5 + d * 0.06, 0.12], [1.5 + d * 0.1, 0.16])
}

/** Where the hole is, and how wide: anything that is going his way goes that way. */
const HOLE: Pt = [2, -0.3]
const BORE = 0.45
interface Holed { in: number; go: number; got: number; off: number }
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
    const off = p.t
    p.hop(4.06, 0, 0.3, 0.2).to(4.5, 0)
    return { path: p, s: { in: at, go, got, off } }
  },
  draw(l, s) {
    const { g, pal } = l
    ledge(l, -0.5, 0.02, 0.27)
    ledge(l, 3.98, 4.5, 0.27)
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
        dog(g, pal, i ? pal.d : pal.c, w)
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
    // His edge as far down as the arm that comes out of it.
    g.beginPath()
    g.ellipse(2, -0.16, 0.8375, 0.8775, 0, -0.5, 0.2)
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
  const [r, len] = [BORE + 0.09, 0.03 + 0.06 * (1 - t / 0.5)]
  for (let i = 0; i < 14; i++) {
    const a = 0.2 + (i / 14) * TAU
    if (half && Math.cos(a) < 0) continue
    line(l.g, l.pal.ink, 0.05, [HOLE[0] + Math.cos(a) * r, HOLE[1] + Math.sin(a) * r], [HOLE[0] + Math.cos(a) * (r + len), HOLE[1] + Math.sin(a) * (r + len)])
  }
}
/** How long a dog is in the air. */
const LEAP = 0.96
/** One of them, `w` seconds after it sets off: through, down, about, home along the floor, and about again. */
function dog(g: G, pal: Pal, fill: string, w: number): void {
  const f = w / LEAP
  const home = smooth(ramp01(w, 1.52, 3.46))
  const [tilt] = posed(w, [[0, -0.55], [0.2, -0.8], [LEAP / 2, 0], [0.76, 0.8], [LEAP, 0.55], [1.1, 0], [3.7, 0], [4, -0.55]])
  const turn = Math.cos(Math.PI * (ramp01(w, 1.26, 1.54) - ramp01(w, 3.44, 3.7)))
  const land = kick(w - LEAP, 0.07, 0.3) * (w > LEAP ? 0.2 : 0)
  const going = Math.min(1, home * 9, (1 - home) * 9)
  const step = Math.abs(Math.sin(home * 8 * Math.PI))
  // Its lowest paw is on the floor, unless it is in the air.
  const y = f < 1 ? 1.064 - 5.456 * f * (1 - f) : 1.4 - Math.abs(Math.sin(tilt)) * 0.2 - Math.cos(tilt) * 0.27 * (1 - land)
  const jaw = f < 1 ? 0.4 : w < 3.72 ? 0.3 + Math.max(0, Math.sin((w - 1.1) * 18)) * 0.3 * (1 - going) : 0.3
  frame(g, f < 1 ? 0.5 + 3 * f : 3.5 - 3 * home, y, tilt, () => hound(g, pal, fill, 0, 0.27, 0.62, jaw, going * step * 0.1, f < 1 ? Math.sin(f * Math.PI) * 0.9 : going * (step * 1.6 - 0.6), turn), 1 + land * 0.5, 1 - land)
}
/** A hand of his: under the ball for as long as he has it, on after it as far as `past` when it goes, and back to where the next one lands. */
function palm(l: Live, got: number, off: number, past: Pt): Pt {
  const k = l.since(got) - (off - got)
  const under = (t: number): Pt => { const { x, y } = l.at(t); return [x, y + 0.36] }
  if (k < 0) return under(off + k)
  const [from, to, f] = k < 0.14 ? [under(off), past, 1 - (1 - k / 0.14) ** 2] : [past, under(got), smooth(ramp01(k, 0.14, 0.8))]
  return [from[0] + (to[0] - from[0]) * f, from[1] + (to[1] - from[1]) * f]
}
/** All of him but the hole. */
function him(l: Live, s: Holed): void {
  const { g, pal } = l
  const hands = [palm(l, s.in, s.go, [0.88, 0.25]), palm(l, s.got, s.off, [3.63, 0.19])]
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
    for (const [i, hand] of hands.entries()) {
      const shoulder: Pt = [1.5 + i, -0.45]
      line(g, ink, w(0.25), shoulder, elbow(shoulder, hand, 0.55, 0.85, i ? 1 : -1), hand)
    }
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

/** Bent to it, up with it in his hands, and under it with both arms out: where everything is, `f` of the way. */
function hoist(f: number): { ball: Pt; hip: Pt; hands: [Pt, Pt]; lean: number } {
  const ball: Pt = [-0.16 + f * 0.22, -1.0 * f - Math.sin(f * Math.PI) * 0.02]
  const [x, y, lean] = posed(f, [[0, 0.25, 0.0, -0.75], [0.3, 0.16, -0.08, -0.35], [0.55, 0.06, -0.1, 0], [1, 0.06, -0.11, 0]])
  return { ball, hip: [x, y], hands: [[ball[0] - 0.15, ball[1] + 0.13 + f * 0.04], [ball[0] + 0.15, ball[1] + 0.17]], lean }
}
/** Taken from one side and put down on the other, straight over the head. */
const PIVOT: Pt = [0.06, 0.72]
const over = (f: number): Pt => { const a = -2.04 + f * 2.5; return [PIVOT[0] + Math.cos(a) * (0.56 - f * 0.11), PIVOT[1] + Math.sin(a) * (0.81 - f * 0.19)] }
/** The floor, wherever there is somebody to stand on it: its top is where their soles are. */
const floor = (g: G, pal: Pal, x0: number, x1: number, y: number): void => line(g, pal.ink, 0.06, [x0, y + 0.03], [x1, y + 0.03])

/** Where the water is; and a leap out of it: how long it takes, how far into it the ball is on its nose, and how long a dolphin is, in leaps. */
const SEA = 0.98
const DIVE = { t: 0.98, up: 0.25, long: 0.5 }
/** The way the nose goes, `u` of the way from under to under. It goes in steeper than it flies, so as to do it within its own water. */
function leap(i: number, u: number): Pt {
  const v = u * 2 - 1
  return [i + 0.5 + v * (1.0667 - 0.2667 * Math.min(1.15, Math.abs(v)) ** 2), -0.05 + (SEA + 0.05) * v * v]
}

/** Where the snake's neck begins. */
const GULLET = 0.08

/** The stairs: the middle of where a baby stops on each of them. */
const TREAD: Pt[] = [[-0.24, 0.52], [-0.02, 0.87], [0.17, 1.22]]
/** The same for somebody who faces up them, and is drawn the other way round: backwards down them, and up. */
const DOWN = TREAD.map(([x, y]): Pt => [-x, y])
const HOME = [...DOWN].reverse()
/** How a baby gets a ball down three stairs: where the ball is, `f` of the way. */
const crawl = (f: number, tread = TREAD): Pt => {
  const q = f * 3
  const i = Math.min(2, Math.floor(q))
  if (!i) return [tread[0][0], tread[0][1] - 0.52 + 0.03 * Math.sin(q * Math.PI)]
  const h = Math.min(1, (q - i) / 0.8)
  const [a, b] = [tread[i - 1], tread[i]]
  return [a[0] + (b[0] - a[0]) * smooth(h), a[1] - 0.52 + (b[1] - a[1]) * (b[1] > a[1] ? h * h : 1 - (1 - h) ** 2) - 0.05 * Math.sin(h * Math.PI)]
}
/** And its hands and knees, from where its middle is: a hand and the other knee, and then the other two, each put down on the next stair and left there. */
function onStairs(f: number, x: number, y: number, s: number, tread = TREAD): Fours {
  const q = f * 3
  const i = Math.min(2, Math.floor(q))
  const set = (off: number, from: number, at: Pt): Pt => {
    const m = i ? smooth(ramp01(q - i, from, from + 0.6)) : 0
    const [a, b] = [tread[Math.max(0, i - 1)], tread[i]]
    const p: Pt = [(a[0] + (b[0] - a[0]) * m + off - x) / s, (a[1] + (b[1] - a[1]) * m - 0.08 - Math.sin(m * Math.PI) * 0.06 - y) / s]
    // As far as it can reach, and no farther.
    const d = Math.hypot(p[0] - at[0], p[1] - at[1])
    const k = Math.min(1, 0.34 / d)
    return [at[0] + (p[0] - at[0]) * k, at[1] + (p[1] - at[1]) * k]
  }
  return [set(0.1, 0, SHOULDER), set(0.02, 0.3, SHOULDER), set(-0.05, 0.3, SEAT), set(-0.11, 0, SEAT)]
}

export const haring: Realm = {
  id: 'haring',
  school: 'Marker on a subway wall',
  names: [['Everybody', 'Untitled Party', 'Radiant', 'Block Party on'], ['Catches the Ball', 'Avenue D', 'Dancing Upstairs', 'in the Tunnel', 'With a Dog', 'Holds On']],
  pals: [
    { ground: '#ffd21a', ink: '#12100d', worm: '#ffb41c', a: '#ff3d8b', b: '#1fb35a', c: '#ffffff', d: '#ff5a26', deep: '#ff3d8b', glow: '#ffffff' },
    { ground: '#ff5b45', ink: '#12100d', worm: '#ff7f54', a: '#ffe23d', b: '#1fbf8a', c: '#ffffff', d: '#ff9fd0', deep: '#ffe23d', glow: '#ffffff' },
    { ground: '#14120f', ink: '#fff8e6', worm: '#3a342c', a: '#ff3d8b', b: '#26c96a', c: '#ffcf1f', d: '#ff6a2b', deep: '#ff3d8b', glow: '#ffcf1f' },
    { ground: '#7ddb8a', ink: '#12100d', worm: '#57bd6c', a: '#ff4f3d', b: '#ffe23d', c: '#ffffff', d: '#ff8ac4', deep: '#ff4f3d', glow: '#ffffff' },
  ],
  ring: { fill: '#ffffff', ink: '#12100d', lw: 0.065 },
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
    // As much left over at the one end as at the other, so that there is none half under a cap.
    const long = run.cells.reduce((s, c) => s + (c.half ? 0.5 : c.in !== c.out ? Math.PI / 4 : 1), 0)
    runMarks(run, 0.5, (x, y, a) => frame(g, x, y, a, () => line(g, pal.a, 0.07, [-0.05, -0.17], [0.04, 0], [-0.05, 0.17])), (long - Math.max(0, Math.floor((long - 0.6) / 0.5)) * 0.5) / 2)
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
        const at = (t: number) => kick(l.since(t - 0.07), 0.14, 0.5)
        // Its head is as high as it goes when the ball lands on it, and goes down with it from there.
        const h = l.since(s.head)
        const bob = Math.abs(Math.sin((h / l.T) * TAU)) * 0.06
        const nod = kick(h, 0.16, 0.5) * 0.1
        ledge(l, -0.5, -0.06, 0.27)
        ledge(l, 3.1, 3.5, 0.27)
        floor(g, pal, 0.15, 2.85, 0.46)
        // The foot is already out when the ball changes course.
        const kl = kick(l.since(s.kick - 0.14), 0.14, 0.5)
        const kr = kick(l.since(s.foot - 0.14), 0.14, 0.5)
        const down = 1 - (1 - kl) * (1 - kr)
        const hip: Pt = [1.5, -0.545 + (bob + nod * 0.6) * (1 - down) + down * 0.18]
        // Fold the left arm in to let the ball up, and the right one to let it down.
        const tuck = (k: number) => 0.41 * smooth(ramp01(k, 0, 0.23)) * (1 - smooth(ramp01(k, 0.42, 0.58)))
        const left: Pt = [0.6 + tuck(l.since(s.left - 0.5)), -1.42 - at(s.left) * 0.08 + down * 0.04]
        const right: Pt = [2.4 - tuck(l.until(s.right + 0.5)), -1.42 - at(s.right) * 0.08 + down * 0.04]
        dancer(g, pal, pal.a, hip, 2.05, [left, right], [[1.04 - kl * 0.27, 0.327 - kl * 0.06], [1.96 + kr * 0.31, 0.327 - kr * 0.06]])
        // Its heart, which jumps when the ball is on its head.
        const beat = 0.66 + nod + Math.abs(Math.sin(l.clock * Math.PI * 2)) * 0.06
        frame(g, 1.5, hip[1] - 0.48, 0, () => { curve(g, [[0, 0.17], [-0.17, 0], [-0.14, -0.14], [-0.04, -0.13], [0, -0.06], [0.04, -0.13], [0.14, -0.14], [0.17, 0]], true); paint(g, pal.c, pal.ink, 0.045) }, beat)
        // On the side of it that the ball does not go off by.
        for (const [t, x, y, a, n] of [[s.kick, 0.42, 0.06, 2.98, 3], [s.left, 0.62, -1.78, 2.75, 5], [s.head, 1.5, -2.06, -2.85, 4], [s.right, 2.38, -1.78, -1.11, 5]] as const) {
          const k = l.since(t)
          if (k < 0.32) rays(g, pal.ink, x, y, 0.3 + k * 0.5, 0.15 * (1 - (k / 0.32) ** 3), a, a + 0.375 * (n - 1), n)
        }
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
        floor(g, pal, -0.42, l.n - 0.58, 1.44)
        s.at.forEach((at, i) => {
          const k = l.since(at)
          const near = l.until(at) < 0.26 || k < 0.17
          const x = s.x[i]
          // Both hands take the weight, follow the dip and push up together. The hips still sway.
          const dip = k < 0.17 ? l.at(at + k).y - 0.06 : -0.04 * (1 - smooth(ramp01(k, 0.17, 0.33)))
          const groove = Math.sin((l.clock * 2 + i * 0.5) * Math.PI) * 0.05
          const up = near ? 1 : k < 0.6 ? 1 - smooth(ramp01(k, 0.17, 0.6)) : smooth(ramp01(l.T - k, 0.5, 0.26))
          const hy = 0.3 + dip + (1 - up) * 0.32
          const hx = 0.2 + (1 - up) * 0.16
          const sway = groove * (1 - up)
          const mid = x + (i % 2 ? sway : -sway)
          dancer(g, pal, [pal.a, pal.b, pal.d][i % 3], [x + groove, 0.99 + dip * 0.6], 1.04, [[mid - hx, hy + sway * 2], [mid + hx, hy - sway * 2]], [[x - 0.2, 1.372], [x + 0.2, 1.372]], groove * 1.5)
          if (k < 0.24) rays(g, pal.ink, x, 0.05, 0.32 + k * 0.4, 0.14 * (1 - (k / 0.24) ** 2), -2.36, -0.78, 4)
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
        const sea = Array.from({ length: n * 36 + 1 }, (_, i): Pt => { const x = -0.48 + (i / (n * 36)) * (n - 0.04); return [x, SEA + Math.sin(x * 9 - l.clock * 4) * 0.045] })
        // As much of them as is out of the water.
        g.save()
        poly(g, [[-0.8, -1.4], [-0.8, SEA], ...sea, [n - 0.2, SEA], [n - 0.2, -1.4]])
        g.clip()
        s.at.forEach((at, i) => {
          const k = l.since(at - DIVE.up * DIVE.t)
          const nose = k / DIVE.t
          if (nose > 1 + DIVE.long + 0.05) return
          const back = (f: number): Pt => leap(i, nose - DIVE.long * f)
          const fill = [pal.a, pal.c, pal.b][i % 3]
          // A beak, a brow behind it, and the rest.
          const wide = (f: number) => (f < 0.18 ? 0.075 + f * 0.17 : 0.09 + 0.24 * Math.sin(Math.min(1, (f - 0.18) * 1.26 + 0.12) * Math.PI) ** 0.75)
          const fin = (f: number, side: 1 | -1, len: number, lie: number): Pt[] => {
            const [x, y] = back(f)
            const [u, v] = back(f + 0.02)
            const a = Math.atan2(v - y, u - x)
            const w = wide(f) * 0.42 * side
            // Folded in at the water, or half of one would be past the end of that.
            const out = len * side * smooth(ramp01(SEA - y, 0.1, 0.45))
            const q = (d: number, o: number): Pt => [x + Math.cos(a) * d - Math.sin(a) * o, y + Math.sin(a) * d + Math.cos(a) * o]
            return [q(-0.1, w), q(lie * 0.6, w + out * 0.7), q(lie, w + out), q(0.1, w)]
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
          const [ex, ey] = back(0.28)
          const [bx, by] = back(0.33)
          const a = Math.atan2(ey - by, ex - bx)
          frame(g, ex, ey, a, () => {
            disc(g, 0, -0.045, 0.026)
            paint(g, pal.ink)
            curve(g, [[0.27, 0.0], [0.15, 0.015], [0.04, 0.05], [-0.05, 0.03]])
            paint(g, null, pal.ink, 0.032)
          })
        })
        g.restore()
        // The sea, which is one line.
        line(g, pal.ink, LW * 1.5, ...sea)
      },
    }),
    contraption<{ off: number }>({
      name: 'the dog',
      weight: 1.6,
      on: ['RRR', 'RRRR'],
      clear: (on) => (runOf(on) === 2 ? [[0, 1], [1, 1]] : [[1, 1], [0, 1]]),
      leans: () => [[-1, 1]],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.to(-0.14, 0.25, 1.5)
        // Along its back as far as its ears, and over them.
        p.to(0.36, 0.25, 1.5)
        p.hop(0.95, -0.12, 0.28, 0.2)
        const off = p.t
        p.hop(n - 0.86, 0, 0.28 + (n - 1.5) * 0.26, 0.26).to(n - 0.5, 0)
        return { path: p, s: { off } }
      },
      draw(l, s) {
        const { g, pal } = l
        const k = l.since(s.off)
        const u = l.until(s.off)
        // Panting; and, out of whatever that has got to and back into it, a bark.
        const bark = u < 0.12 ? smooth(1 - u / 0.12) : k < 0.35 ? 1 - smooth(k / 0.35) : 0
        const jaw = bark + (1 - bark) * (0.1 + 0.1 * Math.sin(l.clock * TAU))
        const hop = u < 0.2 ? Math.sin((1 - u / 0.2) * Math.PI) * 0.05 : 0
        floor(g, pal, -0.5, 1.44, 1.46)
        hound(g, pal, pal.d, 0.26, 1.41, 1.7, jaw, hop)
        if (k < 0.4) rays(g, pal.ink, 1.26, 0.6, 0.23 + k * 0.3, 0.15 * (1 - (k / 0.4) ** 2), -0.2, 0.55, 3)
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
        const sway = (i: number) => Math.sin((l.clock * 2 + i * 0.5) * Math.PI) * 0.02
        s.at.forEach((at, i) => {
          const k = l.since(at)
          // Up with the ball; out to the sides, to keep the whole thing standing; and down for the next.
          const up = 0.5 - Math.cos(Math.min(1, k / 0.3) * Math.PI) / 2
          const rest = smooth(ramp01(k, 0.3, 0.62)) * smooth(ramp01(l.until(at), 0.02, 0.34))
          // The last acrobat crouches under the ring and pushes the ball up the last few inches.
          const top = i === l.n - 1
          const from: Pt = k < l.T / 2 ? [0.25 - up * 0.04, 0.2 - up * (top ? 0.27 : 0.47)] : [0.25, 0.2]
          const hand: Pt = [from[0] + ((top ? 0.31 : 0.37) - from[0]) * rest, from[1] + ((top ? 0 : -0.16) - from[1]) * rest + sway(i) * rest * 2 - i]
          const b = sway(i)
          // The bottom one stands on the end of the track, and each of the others on a head.
          const [fx, fy, on] = i ? [0.07, 0.48 - i, sway(i - 1)] : [0.2, 0.347, 0]
          dancer(g, pal, [pal.b, pal.a, pal.d][i % 3], [b, (top ? 0.38 : 0.13) - i], top ? 0.75 : 0.92, [[b - hand[0], hand[1]], [b + hand[0], hand[1]]], [[on - fx, fy], [on + fx, fy]])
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
        p.in(0, 1 - n, Math.min(1.16, 0.4 * n + 0.1), 'out')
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
        const hand = y + 0.1
        // Up from the end of the track.
        const foot = 0.345
        // However low it gets it is still a person, with the ball in front of it.
        const tall = Math.max(0.6, foot - hand)
        const s1 = Math.max(0, f)
        const [hip, neck] = [foot - tall * 0.44, foot - tall * 0.76]
        const w = 0.13 - s1 * 0.025
        const parts: Pt[][] = []
        for (const e of [-1, 1]) {
          parts.push([[0, hip], [e * (0.13 + 0.25 * (1 - s1)), (hip + foot) / 2], [e * 0.2, foot]])
          parts.push([[0, neck], [e * (0.2 + 0.2 * (1 - s1)), (neck + hand) / 2 + 0.03], [e * 0.21, hand]])
        }
        parts.push([[0, hip], [0, neck]])
        tubes(g, pal, pal.d, w, parts)
        disc(g, 0, neck - 0.12, 0.1 + LW / 2)
        paint(g, pal.d, pal.ink, LW)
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
        // Down as far as it can be seen to go, along with the swelling, and out at the end of that.
        const d = 0.36 * n + 0.02
        p.in(0, 0.28, 0.12).hide(0, GULLET + (n - 0.62 - GULLET) * (1 - 0.1 / d), d - 0.22).in(0, n - 0.62, 0.1)
        const out = p.t
        p.in(0, n - 0.5, 0.08)
        return { path: p, s: { into, out } }
      },
      draw() {},
      over(l, s) {
        const { g, pal, n } = l
        const k = l.since(s.into)
        const d = s.out - s.into
        const top = GULLET
        const end = n - 0.62
        const lump = k / d
        const swell = 0.12 * smooth(ramp01(k, 0, 0.08)) * (1 - smooth(ramp01(k, d, d + 0.2)))
        const fat = (f: number) => swell * Math.exp(-(((f - lump) * (end - top)) ** 2) / 0.03)
        const w = (f: number) => 0.15 + fat(f)
        const mid = (f: number) => Math.sin(f * Math.PI * n * 1.0 + l.clock * Math.PI) * 0.12 * Math.sin(f * Math.PI)
        // Its jaws, open to the sky, are the same line as the rest of it.
        const near = l.until(s.into)
        const open = smooth(near < 0.25 ? 1 - near / 0.25 : k < 0.12 ? 1 - k / 0.12 : 0)
        const cheek = fat(0.1) * 0.5
        const jaw = (e: 1 | -1): Pt[] => [[e * (0.015 + open * 0.13), -0.12 + open * 0.02], [e * (0.1 + open * 0.2), -0.3 + open * 0.02], [e * (0.26 + open * 0.13 + cheek), -0.1], [e * (0.24 + open * 0.03 + cheek), 0.14]]
        const L: Pt[] = [[0, 0.06 + open * 0.06], ...jaw(-1)]
        const R: Pt[] = jaw(1).reverse()
        for (let i = 0; i <= 26; i++) {
          const f = i / 26
          const y = top + (end - top) * f
          if (y < 0.32) continue
          L.push([mid(f) - w(f), y])
          R.unshift([mid(f) + w(f), y])
        }
        curve(g, [...L, ...R], true)
        paint(g, pal.b, pal.ink, LW)
        for (let i = 1; i < n * 4; i++) { const f = i / (n * 4); if (f * (end - top) > 0.24) line(g, pal.ink, 0.045, [mid(f) - w(f) * 0.62, top + (end - top) * f], [mid(f), top + (end - top) * f + 0.06], [mid(f) + w(f) * 0.62, top + (end - top) * f]) }
        for (const e of [-1, 1]) {
          disc(g, e * (0.14 + open * 0.1 + cheek), 0.0, 0.045)
          paint(g, pal.c, pal.ink, 0.03)
        }
        const tail = Math.max(0.2, w(1) + 0.03)
        round(g, -tail, end - 0.06, tail * 2, 0.12, 0.05)
        paint(g, pal.c, pal.ink, LW)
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
        p.along((f) => [-0.2 + (n - 0.6) * smooth(f), 0.05 - Math.sin(f * Math.PI) * 0.3], Math.min(1.16, 0.5 * n))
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
        // It lets the beam down for a ball, and takes it up again after: narrower at the two ends, where the track is.
        const reach = k < d ? 1 : Math.max(1 - (k - d) / 0.16, 1 - l.until(s.a) / 0.2)
        const slim = 0.5 + 0.5 * smooth(Math.min(1, Math.min(x + 0.2, n - 0.8 - x) / 0.5))
        for (const e of [-0.24, -0.08, 0.08, 0.24]) for (let i = -1; i < 4; i++) {
          const q = ((l.clock * 1.5) % 0.25) + i * 0.25
          const [a, b] = [Math.max(0, q), Math.min(reach, q + 0.11)]
          const at = (c: number): Pt => [x + e * slim * (1 + c * 0.5), y + 0.2 + c * 1.02]
          if (b > a) line(g, pal.ink, 0.045, at(a), at(b))
        }
        g.beginPath()
        g.arc(x, y - 0.04, 0.24, Math.PI, 0)
        g.closePath()
        paint(g, pal.c, pal.ink, LW)
        oval(g, x, y + 0.04, 0.52, 0.15)
        paint(g, pal.b, pal.ink, LW)
        for (let i = 0; i < 4; i++) { disc(g, x - 0.3 + i * 0.2, y + 0.05, 0.035); paint(g, pal.c) }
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
        if (s.cx) ledge(l, -0.5, s.cx - 0.36, 0.27)
        if (ex > s.cx + 0.6) ledge(l, s.cx + 0.46, ex, -0.73)
        const k = l.since(s.at)
        const d = s.top - s.at
        const f = k < d ? smooth(k / d) : 1 - smooth(ramp01(k, d + 0.14, d + 0.62))
        frame(g, s.cx, 0, 0, () => {
          const h = hoist(f)
          floor(g, pal, -0.26, 0.62, 0.43)
          const cheer = k < d + 0.06 ? smooth(ramp01(f, 0.62, 0.8)) * (1 - ramp01(k, d - 0.1, d + 0.06)) : 0
          if (cheer > 0.05) rays(g, pal.ink, h.ball[0], h.ball[1], 0.3, 0.14 * cheer, -Math.PI * 0.8, -Math.PI * 0.35, 4)
          // The one hand goes up past its shoulder with that elbow out where it is, and the other all the way round.
          const step = smooth(ramp01(f, 0.25, 0.75))
          const [ex, ey] = posed(f, [[0, 0.16, 0.02], [0.3, 0.28, -0.19], [0.55, 0.34, -0.34], [0.75, 0.325, -0.45], [1, 0.2, -0.6]])
          dancer(g, pal, pal.a, h.hip, 1.0, h.hands, [[-0.03, 0.365], [0.35 - step * 0.2, 0.365 - Math.sin(step * Math.PI) * 0.05]], h.lean, [1, 1], [-1, [ex, ey]])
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
        const p = new Path().to(cx + TREAD[0][0], 0)
        const at = p.t
        // One at a time.
        p.along((f) => { const [x, y] = crawl(f); return [cx + x, y] }, 0.72, 30)
        const off = p.t
        p.hop(cx + 0.5, 1, 0.2, 0.14).to(...exitOf(on))
        return { path: p, s: { on: at, off, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        if (s.cx) ledge(l, -0.5, s.cx - 0.6, 0.27)
        if (ex > s.cx + 0.6) ledge(l, s.cx + 0.36, ex, 1.27)
        frame(g, s.cx, 0, 0, () => {
          poly(g, [[-0.5, 0.52], [-0.1, 0.52], [-0.1, 0.87], [0.1, 0.87], [0.1, 1.22], [0.35, 1.22], [0.35, 1.46], [-0.5, 1.46]])
          g.lineJoin = 'round'
          paint(g, pal.a, pal.ink, 0.08)
          for (const [x, y, a] of [[-0.36, 0.72, 0.2], [-0.22, 0.98, 1.1], [-0.4, 1.12, 0.6], [-0.1, 1.24, -0.4], [-0.02, 1.02, 0.9], [-0.3, 1.32, -0.2], [0.2, 1.34, 0.3]] as const) frame(g, x, y, a, () => line(g, pal.ink, 0.045, [-0.045, 0], [0.045, 0]))
          const k = l.since(s.on)
          const d = s.off - s.on
          // Down with it backwards, as they all do; and up again on hands and knees.
          const back = ramp01(k, Math.max(d + 0.18, l.T - 0.94), l.T - 0.13)
          const [f, tread] = k < d ? [k / d, DOWN] : [(1 + back * 2) / 3, HOME]
          const [x, y] = crawl(f, tread)
          const beam = 0.17 * (smooth(ramp01(back, 0, 0.2)) - smooth(ramp01(back, 0.5, 0.75)))
          const mid: Pt = [-x, y + 0.31]
          if (beam > 0.01) frame(g, ...mid, 0, () => rays(g, pal.ink, 0.06, -0.04, 0.56, beam, -2.1, -0.85, 4, 0.05), 0.54)
          frame(g, ...mid, 0, () => baby(g, pal, 0, 0, 0.54, pal.c, onStairs(f, x, mid[1], 0.54, tread)), -1, 1)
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
        p.hop(cx + 0.5, 1, 0.08, 0.0)
        p.to(...exitOf(on))
        return { path: p, s: { on: at, off, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        if (s.cx) ledge(l, -0.5, s.cx - 0.46, 0.27)
        if (ex > s.cx + 0.6) ledge(l, s.cx + 0.46, ex, 1.27)
        const k = l.since(s.on)
        const d = s.off - s.on
        const f = k < d ? smooth(k / d) : 1 - smooth(ramp01(k, d + 0.1, d + 0.62))
        frame(g, s.cx, 0, 0, () => {
          floor(g, pal, -0.4, 0.42, 1.44)
          const [x, y] = over(f)
          // Up on straight legs for it, and down and over with it: his arms are as long as they are.
          const [hx, hy, lean] = posed(f, [[0, 0.03, 0.875, -0.1], [0.2, 0.05, 0.875, 0], [0.55, 0.0, 0.9, 0.3], [1, -0.05, 0.97, 0.55]])
          const [u, v] = [x - hx - Math.sin(lean) * 0.31, y - hy + Math.cos(lean) * 0.31]
          const r = Math.hypot(u, v)
          const [px, py] = [u / r, v / r]
          const hand = (e: number): Pt => [x - px * 0.165 - py * 0.16 * e, y - py * 0.165 + px * 0.16 * e]
          dancer(g, pal, pal.b, [hx, hy], 1.08, [hand(-1), hand(1)], [[-0.13, 1.37], [0.22, 1.37]], lean)
        })
      },
    }),
  ],
  props: [
    { w: 2, h: 2, max: 1, weight: 1.6, draw() {}, live(g, pal, clock) {
      // On the spot: a hand and the other knee, and then the other two.
      const [a, b] = [Math.max(0, Math.sin(clock * 5)), Math.max(0, -Math.sin(clock * 5))]
      const lift = ([x, y]: Pt, q: number): Pt => [x + q * 0.04, y - q * 0.09]
      // All round it, but for where its foot is.
      frame(g, 0.95, 1.08 - (a + b) * 0.012, 0, () => {
        rays(g, pal.ink, 0.06, -0.04, 0.58, 0.17, 2.92, 2.92 + TAU - 0.95, 12, 0.05)
        baby(g, pal, 0, 0, 1, pal.c, [lift(REST[0], a), lift(REST[1], b), lift(REST[2], b), lift(REST[3], a)])
      }, 1.28)
    } },
    {
      w: 2, h: 2, max: 1,
      draw() {},
      live(g, pal, clock, rng) {
        const hue = rng.pick([pal.a, pal.b, pal.d])
        const f = rng.sign()
        const u = Math.sin(clock * Math.PI) * f
        const j = Math.abs(u) * 0.07
        floor(g, pal, 0.34, 1.64, 1.92)
        dancer(g, pal, hue, [1 + u * 0.05, 1.24 - j], 1.55, [[1 - 0.58, 0.54 + u * 0.18], [1 + 0.6, 0.54 - u * 0.18]], [[1 - 0.4, 1.82 - Math.max(0, u) * 0.2], [1 + 0.38, 1.82 - Math.max(0, -u) * 0.2]], 0.14 * u)
      },
    },
    {
      w: 2, h: 2, max: 1,
      draw() {},
      live(g, pal, clock) {
        // Two of them, and one heart.
        const up = Math.abs(Math.sin(clock * Math.PI)) * 0.06
        floor(g, pal, 0.12, 1.88, 1.92)
        for (const [x, c] of [[0.52, pal.d], [1.48, pal.c]] as const) dancer(g, pal, c, [x, 1.32 + up * 0.5], 1.2, [[x - 0.34, 0.64 - up], [x + 0.34, 0.64 - up]], [[x - 0.24, 1.84], [x + 0.24, 1.84]])
        frame(g, 1, 0.82 - up, 0, () => {
          curve(g, [[0, 0], [-0.28, -0.26], [-0.24, -0.5], [-0.06, -0.52], [0, -0.4], [0.06, -0.52], [0.24, -0.5], [0.28, -0.26]], true)
          paint(g, pal.a, pal.ink, LW / 0.9)
          rays(g, pal.ink, 0, -0.28, 0.42, 0.08, -2.7, -0.44, 6)
        }, 0.9)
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
        rays(g, pal.ink, 0.24, 0.55, 0.13, 0.1, 2.5, 3.8, 3)
        rays(g, pal.ink, 1.76, 0.55, 0.13, 0.1, -0.6, 0.6, 3)
      },
    },
    { w: 2, h: 1, max: 1, of: 'dog', draw: (g, pal) => { floor(g, pal, 0.36, 1.36, 0.92); hound(g, pal, pal.b, 0.9, 0.92, 1.05, 1, 0); rays(g, pal.ink, 1.6, 0.36, 0.08, 0.16, -0.6, 0.6, 3) } },
    { w: 1, h: 1, max: 1, draw(g, pal) { curve(g, [[0.5, 0.86], [0.14, 0.5], [0.18, 0.2], [0.4, 0.16], [0.5, 0.32], [0.6, 0.16], [0.82, 0.2], [0.86, 0.5]], true); paint(g, pal.a, pal.ink, LW) } },
    { w: 1, h: 1, max: 1, draw(g, pal) { disc(g, 0.5, 0.5, 0.26); paint(g, pal.c, pal.ink, LW); disc(g, 0.5, 0.5, 0.1); paint(g, pal.ink); rays(g, pal.ink, 0.5, 0.5, 0.34, 0.1, 0, TAU * 0.9, 10) } },
    { w: 2, h: 2, max: 1, draw(g, pal) { poly(g, [[0.1, 1.9], [1, 0.4], [1.9, 1.9]]); g.lineJoin = 'round'; paint(g, pal.c, pal.ink, LW); for (let j = 0; j < 4; j++) for (let i = 0; i <= j; i++) line(g, pal.ink, 0.045, [1 - j * 0.2 + i * 0.4 - 0.08, 0.88 + j * 0.27], [1 - j * 0.2 + i * 0.4 + 0.08, 0.88 + j * 0.27]); rays(g, pal.ink, 1, 0.4, 0.12, 0.2, -2.6, -0.5, 5) } },
    {
      w: 1, h: 2, max: 1,
      draw() {},
      live(g, pal, clock, rng) {
        // He has it on all the time.
        const u = Math.sin(clock * Math.PI + rng.next())
        floor(g, pal, 0.14, 0.88, 1.915)
        tubes(g, pal, pal.c, 0.15, [[[0.5, 1.2], [0.36, 1.5], [0.32 - u * 0.03, 1.84]], [[0.5, 1.2], [0.64, 1.5], [0.7 + u * 0.03, 1.84]], [[0.5, 0.86], [0.18, 1.0 + u * 0.05], [0.24, 1.26]], [[0.5, 0.86], [0.82, 1.0 - u * 0.05], [0.78, 1.26]], [[0.5, 1.22], [0.5, 0.84]]])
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
        floor(g, pal, 0.2, 2.36, 0.93)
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
        floor(g, pal, 0.2, 0.88, 0.92)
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
        // A dolphin, at the top of the sea. It got in because it was already smiling.
        const sea = (y: number, o: number, a: number, b: number): Pt[] => Array.from({ length: 49 }, (_, i): Pt => { const x = a + (i / 48) * (b - a); return [x, y + Math.sin(x * 9 + o) * 0.03] })
        g.save()
        poly(g, [[0, -0.2], ...sea(0.86, 0, 0, 2), [2, -0.2]])
        g.clip()
        g.translate(0.07, -0.02)
        g.scale(0.94, 0.94)
        curve(g, [[0.12, 0.66], [0.3, 0.66], [0.52, 0.42], [0.86, 0.24], [1.0, 0.04], [1.14, 0.22], [1.46, 0.36], [1.62, 0.52], [1.88, 0.58], [1.86, 0.68], [1.56, 0.7], [1.2, 0.7], [1.02, 0.92], [0.94, 0.68], [0.6, 0.7], [0.36, 0.84], [0.14, 0.94], [0.2, 0.78]], true)
        paint(g, pal.b, pal.ink, LW)
        disc(g, 1.5, 0.5, 0.035)
        paint(g, pal.ink)
        curve(g, [[1.86, 0.62], [1.66, 0.62], [1.52, 0.6]])
        paint(g, null, pal.ink, 0.035)
        rays(g, pal.ink, 1.36, 0.44, 0.3, 0.13, -1.0, -0.2, 3)
        g.restore()
        line(g, pal.ink, LW, ...sea(0.86, 0, 0.06, 1.94))
        for (const x of [0.3, 0.94, 1.5]) line(g, pal.ink, 0.045, ...sea(0.97, 1.4, x, x + 0.3))
      },
    },
  ],
}
export type { Rng }
