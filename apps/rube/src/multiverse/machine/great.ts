import { BALL, Path, TAU, contraption, curve, disc, elbow, even, frame, kick, line, oval, paint, poly, ramp01, rect, round, row, smooth, wobble, type Contraption, type G, type Live, type Pal, type Pt } from '../kit'
import { mixHex } from '../../parts'
import { star } from '../figures'

/**
 * The great works of Machine's own four worlds: what its hand would have built if it had had this much wall. Each is
 * something of its world's own, in one ink line and a few flat colours, and each keeps the beat itself.
 */

/** How thick Machine's line is. */
export const LW = (p: Pal): number => 0.055 * Number(p.lw ?? 1)
/** Whether that line is a light one on a dark ground, as in a blueprint. */
export const night = (p: Pal): boolean => parseInt(p.ground.slice(3, 5), 16) < 110
const lerp = (a: number, b: number, f: number): number => a + (b - a) * f
/** The outline of a creature that is turning round, from facing left at 1 to facing right at -1, by way of how it looks from in front: the same points of it, and the same either side of the middle. */
export const turned = (a: number, side: Pt[], front: Pt[]): Pt[] => side.map(([x, y], i) => [(a < 0 ? -1 : 1) * lerp(front[i][0], x, Math.abs(a)), lerp(front[i][1], y, Math.abs(a))])
/** Nothing outside of this for now. It is cut off on whole pixels, so that what is drawn again inside it has no edge. */
export function only(g: G, x0: number, y0: number, x1: number, y1: number): void {
  const m = g.getTransform()
  const [px, py] = [(x: number) => (Math.round(x * m.a + m.e) - m.e) / m.a, (y: number) => (Math.round(y * m.d + m.f) - m.f) / m.d]
  g.beginPath()
  g.rect(px(x0), py(y0), px(x1) - px(x0), py(y1) - py(y0))
  g.clip()
}
const shelf = (g: G, p: Pal, x0: number, x1: number, y = 0) => line(g, p.ink, LW(p), [x0, y + BALL], [x1, y + BALL])

/* ------------------------------------------------------------------ the workshop: a longcase clock */

/** Where a ball waits for each tick: one side of the case, then the other, and lower every time. */
const pallet = (k: number): Pt => [1 + (k & 1 ? 0.31 : -0.31), 0.45 + k * 0.425]
const TICKS = 6
/**
 * A seconds pendulum goes there and back in two seconds, which is a beat. So a clock can be let run on these: a ball
 * is an escapement's tooth, held on one side and then on the other, and comes down the case a tick at a time.
 */
/** What holds each ball, and lets it go. */
function tooth({ g, pal: p, since }: Live, first: number, k: number): void {
  const [x, y] = pallet(k)
  const side = x < 1 ? 1 : -1
  const drop = kick(since(first + k + 0.68), 0.08, 0.5) * 0.7
  // The case is wider at the foot.
  const far = k < TICKS - 1 ? 0.42 : 0.5
  frame(g, x - side * (far - 0.15), y + 0.2, side * (0.1 + drop), () => {
    poly(g, [[0, -0.05], [side * far, 0.0], [side * far, 0.045], [0, 0.12]])
    paint(g, p.a, p.ink, LW(p) * 0.75)
  })
}
export const longcase: Contraption = contraption<{ first: number; out: number }>({
  name: 'the longcase clock',
  big: true,
  firm: true,
  on: ['RRDDDRR'],
  clear: () => [[0, 1], [0, 2], [0, 3], [2, 0], [2, 1], [2, 2], [0, -1], [1, -1], [2, -1]],
  make() {
    const p = new Path().to(0.42, 0)
    p.hop(...pallet(0), 0.26, 0.05)
    const first = p.t
    for (let k = 1; k <= TICKS; k++) p.wait(0.68).hop(...pallet(k), 0.32, 0.05)
    const out = p.t
    p.to(2.5, 3, 2)
    return { path: p, s: { first, out } }
  },
  draw(l, s) {
    const { g, pal: p } = l
    const w = LW(p)
    shelf(g, p, -0.5, 0.36)
    shelf(g, p, 1.6, 2.5, 3)
    // The case: a foot, a trunk with a glass door in it, and a hood.
    rect(g, 0.16, 2.52, 1.68, 0.94, p.b, p.ink, w)
    rect(g, 0.06, 3.32, 1.88, 0.16, p.b, p.ink, w)
    rect(g, 0.3, -0.24, 1.4, 2.8, p.b, p.ink, w)
    round(g, 0.42, -0.12, 1.16, 2.58, 0.1)
    paint(g, p.e, p.ink, w * 0.8)
    // The foot of it is open at the side they go out by.
    rect(g, 0.34, 2.66, 1.32, 0.54, p.ground)
    rect(g, 1.6, 2.79, 0.245 + w, 0.41, p.ground)
    line(g, p.ink, w * 0.8, [1.84 + w * 0.1, 2.79], [1.66, 2.79], [1.66, 2.66], [0.34, 2.66], [0.34, 3.2])
    shelf(g, p, 0.34, 1.9, 3)
    rect(g, 0.1, 2.44, 1.8, 0.14, p.b, p.ink, w)
    // The last of them goes out past what held it.
    tooth(l, s.first, TICKS - 1)
    // The pendulum crosses the middle as a ball does.
    const swing = Math.sin(Math.PI * l.since(s.first + 0.84)) * 0.13
    frame(g, 1, -0.3, -swing, () => {
      line(g, p.ink, w * 0.9, [0, 0.2], [0, 2.32])
      disc(g, 0, 2.34, 0.25)
      paint(g, p.a, p.ink, w)
      disc(g, 0, 2.34, 0.13)
      paint(g, null, p.ink, w * 0.6)
    })
    // The hood.
    g.beginPath()
    g.moveTo(0.14, -0.2)
    g.lineTo(0.14, -0.86)
    g.bezierCurveTo(0.2, -1.5, 1.8, -1.5, 1.86, -0.86)
    g.lineTo(1.86, -0.2)
    g.closePath()
    paint(g, p.b, p.ink, w)
    rect(g, 0.06, -0.26, 1.88, 0.13, p.b, p.ink, w)
    disc(g, 1, -0.76, 0.47)
    paint(g, p.e, p.ink, w)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU
      line(g, p.ink, i % 3 ? w * 0.6 : w * 1.3, [1 + Math.cos(a) * 0.36, -0.76 + Math.sin(a) * 0.36], [1 + Math.cos(a) * 0.42, -0.76 + Math.sin(a) * 0.42])
    }
    // Its long hand is a second hand, and jumps.
    const beat = l.since(s.first + 0.68) % 1
    const tick = Math.floor((l.clock - s.first - 0.68) + 1e-6) + smooth(Math.min(1, beat / 0.12))
    // The way round that hands go, whichever way round the clock is.
    const hand = (a: number, r: number, lw: number, ink: string) => line(g, ink, lw, [1, -0.76], [1 + l.flip * Math.sin(a) * r, -0.76 - Math.cos(a) * r])
    hand((l.clock / 60 / 12) * TAU, 0.2, w * 1.7, p.ink)
    hand((l.clock / 60) * TAU * 0.2, 0.3, w * 1.2, p.ink)
    hand((tick / 60) * TAU, 0.36, w * 0.8, night(p) ? p.c : p.b)
    disc(g, 1, -0.76, 0.045)
    paint(g, p.ink)
    // The bell on the top is struck as each ball is let go.
    const hit = wobble(l.since(s.out), 0.6, 4) * 0.12
    frame(g, 1, -1.3, hit, () => {
      g.beginPath()
      g.arc(0, 0, 0.17, Math.PI, 0)
      g.lineTo(0.22, 0.06)
      g.lineTo(-0.22, 0.06)
      g.closePath()
      paint(g, p.a, p.ink, w)
    })
    const arm = 0.75 - kick(l.since(s.out - 0.05), 0.06, 0.4) * 0.55
    line(g, p.ink, w, [1.42, -1.18], [1.42 - Math.sin(arm) * 0.02 - Math.cos(arm) * 0.2, -1.18 - Math.sin(arm) * 0.32])
    disc(g, 1.42 - Math.cos(arm) * 0.2, -1.18 - Math.sin(arm) * 0.32, 0.06)
    paint(g, p.ink)
  },
  over(l, s) {
    for (let k = 0; k < TICKS - 1; k++) tooth(l, s.first, k)
  },
})

/* ------------------------------------------------------------------ the workshop: a beam engine */

const PIVOT: Pt = [1.75, -0.86]
const CRANK: Pt = [2.88, 0.42]
const [NEAR_ARM, FAR_ARM, ROD, THROW] = [1.95, 1.12, 1.28, 0.56]
/** The linkage, as it really goes: the crank turns evenly, once a beat, and the beam has to follow. */
function beam(f: number): { pin: Pt; tail: Pt; cup: Pt; a: number } {
  const pin: Pt = [CRANK[0] + Math.sin(f * TAU) * THROW, CRANK[1] - Math.cos(f * TAU) * THROW]
  const tail = elbow(PIVOT, pin, FAR_ARM, ROD, -1)
  const a = Math.atan2(tail[1] - PIVOT[1], tail[0] - PIVOT[0])
  return { pin, tail, cup: [PIVOT[0] - Math.cos(a) * NEAR_ARM, PIVOT[1] - Math.sin(a) * NEAR_ARM], a }
}
const inCup = (f: number): Pt => { const [x, y] = beam(f).cup; return [x, y - 0.13] }
export const beamEngine: Contraption = contraption<{ in: number }>({
  name: 'the beam engine',
  big: true,
  firm: true,
  on: ['RUURRRR'],
  clear: () => [...row(3, 0, 1), ...row(3, -1, 1), ...row(4, 1, 0)],
  leans: () => [[4, 0], [4, 1]],
  make() {
    const p = new Path().to(...inCup(0))
    const at = p.t
    p.along((f) => inCup(f * 0.49), 0.98, 20)
    p.hop(0.46, -2, 0.16, 0.05).to(3.5, -2, 2.2)
    return { path: p, s: { in: at } }
  },
  draw(l, s) {
    const { g, pal: p } = l
    const w = LW(p)
    const f = l.since(s.in) / 2
    const { pin, tail, cup, a } = beam(f)
    shelf(g, p, -0.5, -0.16)
    shelf(g, p, 0.36, 3.5, -2)
    // What carries the rail, and what the wheel turns on.
    line(g, p.ink, w, [PIVOT[0], -2 + BALL], PIVOT)
    line(g, p.ink, w * 1.5, CRANK, [CRANK[0], 1.42])
    rect(g, -0.1, 1.36, 3.84, 0.12, p.a, p.ink, w)
    // The flywheel.
    g.beginPath()
    g.arc(...CRANK, 0.86, 0, TAU)
    g.moveTo(CRANK[0] + 0.68, CRANK[1])
    g.arc(...CRANK, 0.68, TAU, 0, true)
    paint(g, p.c, p.ink, w)
    for (let i = 0; i < 6; i++) {
      const q = (f + i / 6) * TAU
      line(g, p.ink, w * 1.1, [CRANK[0], CRANK[1]], [CRANK[0] + Math.sin(q) * 0.68, CRANK[1] - Math.cos(q) * 0.68])
    }
    // The cylinder, and the rod that goes in and out of it.
    const k = 1 / FAR_ARM
    const joint: Pt = [PIVOT[0] - (tail[0] - PIVOT[0]) * k, PIVOT[1] - (tail[1] - PIVOT[1]) * k]
    line(g, p.ink, w * 1.5, joint, [0.8, 0.62])
    round(g, 0.56, 0.58, 0.5, 0.8, 0.06)
    paint(g, p.b, p.ink, w)
    for (const y of [0.58, 1.26]) rect(g, 0.48, y, 0.66, 0.12, p.a, p.ink, w)
    // The braces land on the tapered legs, clear of the flywheel.
    const edge = (side: number, y: number): Pt => [PIVOT[0] + side * lerp(0.09, 0.25, (y - PIVOT[1]) / (1.36 - PIVOT[1])), y]
    poly(g, [edge(-1, PIVOT[1]), edge(1, PIVOT[1]), edge(1, 1.36), edge(-1, 1.36)])
    paint(g, p.e, p.ink, w)
    for (const [a, b] of [[-0.23, 0.4], [0.4, 1.16]]) for (const side of [-1, 1]) line(g, p.ink, w * 0.7, edge(side, a), edge(-side, b))
    // The rod down to the crank, and the beam.
    line(g, p.ink, w * 3, tail, pin)
    line(g, p.a, w * 1.4, tail, pin)
    disc(g, ...CRANK, 0.12)
    paint(g, p.b, p.ink, w)
    disc(g, ...pin, 0.08)
    paint(g, p.e, p.ink, w)
    frame(g, ...PIVOT, a, () => {
      poly(g, [[-NEAR_ARM, -0.06], [-0.3, -0.21], [0.3, -0.21], [FAR_ARM, -0.07], [FAR_ARM, 0.07], [0.3, 0.21], [-0.3, 0.21], [-NEAR_ARM, 0.06]])
      paint(g, p.b, p.ink, w)
      for (const x of [-1.42, -0.98, -0.56, 0.52]) { disc(g, x, 0, 0.085 - Math.abs(x) * 0.02); paint(g, p.ground, p.ink, w * 0.7) }
      disc(g, 0, 0, 0.13)
      paint(g, p.a, p.ink, w)
    })
    disc(g, ...tail, 0.07)
    paint(g, p.e, p.ink, w)
    disc(g, ...cup, 0.06)
    paint(g, p.e, p.ink, w)
  },
  over(l, s) {
    const { g, pal: p } = l
    const f = l.since(s.in) / 2
    const [x, y] = beam(f).cup
    // Tipped at the top of its stroke.
    const tip = 0.75 * smooth(Math.max(0, 1 - Math.abs(f - 0.53) / 0.1))
    frame(g, x, y - 0.13, tip, () => {
      g.beginPath()
      g.arc(0, 0, BALL + 0.07, 0.1, Math.PI - 0.1)
      g.closePath()
      paint(g, p.a, p.ink, LW(p))
    })
  },
})

/* ------------------------------------------------------------------ the garden: moles */

const MOUTHS = [0.36, 1.56, 2.78, 3.74]
const FLOOR = 1.21
export const moles: Contraption = contraption<{ up: [number, number]; top: [number, number] }>({
  name: 'the moles',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, 1), ...row(5, -1)],
  make() {
    const p = new Path().to(0.12, 0)
    const [a, b, c, d] = MOUTHS
    const under = (x0: number, x1: number) => p.through([[x0 - 0.08, 0.06], [x0, 0.24]], 2.2).in(x0, 0.74, 0.2, 'in').through([[x0 + 0.08, 0.92], [x0 + 0.24, 0.98], [x1 - 0.24, 0.98], [x1 - 0.06, 0.92], [x1, 0.82]], 1.9)
    under(a, b)
    const up0 = p.t
    p.in(b, -0.52, 0.34, 'inout')
    const top0 = p.t
    p.hop(c - 0.02, 0.1, 0.66, 0.62).in(c, 0.74, 0.18).through([[c + 0.08, 0.92], [c + 0.24, 0.98], [d - 0.24, 0.98], [d - 0.06, 0.92], [d, 0.82]], 1.9)
    const up1 = p.t
    p.in(d, -0.4, 0.32, 'inout')
    const top1 = p.t
    p.hop(4.2, 0, 0.3, 0.12).to(4.5, 0)
    return { path: p, s: { up: [up0, up1], top: [top0, top1] } }
  },
  draw(l, s) {
    const { g, pal: p } = l
    const w = LW(p)
    const soil = p.soil ?? p.b
    shelf(g, p, -0.5, -0.3)
    shelf(g, p, 4.3, 4.5)
    for (const [x, q] of [[-0.3, 0.1], [-0.06, 0.13], [4.1, 0.12], [4.3, 0.09]]) {
      line(g, p.a, w, [x - 0.05, 0.2 - q], [x, 0.21], [x + 0.02, 0.18 - q * 1.3])
      line(g, p.a, w, [x, 0.21], [x + 0.08, 0.2 - q * 0.8])
    }
    // The ground, cut through.
    curve(g, [[-0.46, 0.6], [-0.46, 0.38], [-0.41, 0.26], [-0.3, 0.21], [-0.1, 0.21], [1, 0.21], [2, 0.21], [3, 0.21], [4.1, 0.21], [4.3, 0.21], [4.41, 0.26], [4.46, 0.38], [4.46, 0.6], [4.42, 1.0], [4.1, 1.42], [3.3, 1.4], [2.4, 1.46], [1.4, 1.42], [0.3, 1.38], [-0.36, 1.1]], true)
    paint(g, soil, p.ink, w)
    const dark = p.hollow ?? '#3b2417'
    // Down one shaft, along and up the other; and in the floor under that, the hole that somebody lives in.
    for (const [x0, x1] of [[MOUTHS[0], MOUTHS[1]], [MOUTHS[2], MOUTHS[3]]]) {
      const way = (on: boolean) => {
        g.beginPath()
        g.moveTo(x0 - 0.25, 0.21)
        g.lineTo(x0 - 0.25, 0.86)
        g.quadraticCurveTo(x0 - 0.25, FLOOR, x0 + 0.1, FLOOR)
        g.lineTo(x1 + 0.25, FLOOR)
        g.lineTo(x1 + 0.25, 0.21)
        on ? g.lineTo(x1 - 0.25, 0.21) : g.moveTo(x1 - 0.25, 0.21)
        g.lineTo(x1 - 0.25, 0.72)
        g.lineTo(x0 + 0.31, 0.72)
        g.quadraticCurveTo(x0 + 0.25, 0.72, x0 + 0.25, 0.66)
        g.lineTo(x0 + 0.25, 0.21)
      }
      // The ground's own line is let go of over the mouths.
      for (const x of [x0, x1]) rect(g, x - 0.23, 0.21 - w / 2, 0.46, w, dark)
      g.lineJoin = 'round'
      way(true)
      paint(g, dark)
      way(false)
      paint(g, null, p.ink, w * 0.8)
      oval(g, x1, FLOOR, 0.24, 0.07)
      paint(g, dark, p.ink, w * 0.8)
    }
    // What has come up out of the holes is heaped between them.
    for (const [i, y] of [0.07, 0.04, 0.1].entries()) {
      const [a, b] = [MOUTHS[i] + 0.25, MOUTHS[i + 1] - 0.25]
      g.beginPath()
      g.moveTo(a, 0.3)
      g.lineTo(a, 0.21)
      g.bezierCurveTo(lerp(a, b, 0.28), 0.18, lerp(a, b, 0.3), y, lerp(a, b, 0.5), y)
      g.bezierCurveTo(lerp(a, b, 0.7), y, lerp(a, b, 0.72), 0.18, b, 0.21)
      g.lineTo(b, 0.3)
      paint(g, soil, p.ink, w * 0.8)
    }
    // Stones, and a worm that keeps out of the way.
    for (const [x, y, r] of [[-0.1, 0.8, 0.07], [2.18, 1.16, 0.08], [2.1, 0.56, 0.05], [4.2, 0.74, 0.07], [0.9, 0.48, 0.05]]) { oval(g, x, y, r * 1.4, r); paint(g, p.e, p.ink, w * 0.6) }
    const wig = Math.sin(l.clock * 3) * 0.03
    curve(g, [[2.2, 0.8 + wig], [2.29, 0.84 - wig], [2.38, 0.8 + wig], [2.47, 0.85 - wig]])
    paint(g, null, p.ink, 0.1)
    curve(g, [[2.2, 0.8 + wig], [2.29, 0.84 - wig], [2.38, 0.8 + wig], [2.47, 0.85 - wig]])
    paint(g, null, p.d, 0.055)
    g.save()
    g.beginPath()
    g.rect(-0.6, -1.6, 5.4, 1.6 + FLOOR)
    for (const x of [MOUTHS[1], MOUTHS[3]]) { g.moveTo(x + 0.24, FLOOR); g.ellipse(x, FLOOR, 0.24, 0.07, 0, 0, Math.PI) }
    g.clip()
    for (const [k, x] of [MOUTHS[1], MOUTHS[3]].entries()) {
      // Up under the ball, a throw, and down again for the next. He ducks as it comes, until it is over him.
      const [t, soon] = [l.since(s.up[k]), l.until(s.up[k])]
      const rise = s.top[k] - s.up[k]
      const high = k ? -0.4 : -0.52
      const y = t < rise ? lerp(0.82, high, smooth(t / rise)) : lerp(high, 0.82, smooth(ramp01(t, rise + 0.1, rise + 0.77))) + 0.1 * (smooth(ramp01(soon, 0, 0.1)) - smooth(ramp01(soon, 0.2, 0.4)))
      const awake = 1 - smooth(Math.min(ramp01(soon, 0.02, 0.16), ramp01(t, rise + 0.2, rise + 0.34)))
      mole(g, p, x, y + BALL + 0.05, w, awake)
    }
    g.restore()
  },
})
/** A mole, from its nose down. */
function mole(g: G, p: Pal, x: number, y: number, w: number, awake: number): void {
  // Its hind feet are on the walls of the shaft, and it goes up and down that by one and then the other.
  for (const q of [-1, 1]) {
    const hold = (y + 0.8) / 0.32 + q * 0.25
    const to = (Math.floor(hold) + smooth(ramp01(hold % 1, 0.1, 0.6)) - q * 0.25) * 0.32
    line(g, p.ink, 0.13, [x + q * 0.08, y + 0.7], [x + q * 0.18, to - 0.02])
    oval(g, x + q * 0.19, to, 0.05, 0.1, q * -0.15)
    paint(g, p.skin ?? '#f0b7a4', p.ink, w * 0.7)
  }
  frame(g, x, y, 0, () => {
    round(g, -0.2, 0.05, 0.4, 0.76, 0.19)
    paint(g, p.ink, p.ink, w * 0.6)
    // Tuck the spades in until they clear the lip of the hole.
    const reach = 1 - smooth(ramp01(y, -0.28, -0.08))
    for (const q of [-1, 1]) {
      oval(g, q * (0.16 + 0.075 * reach), 0.44 - 0.08 * reach, 0.069, 0.11, q * (0.18 + 0.52 * reach))
      paint(g, p.skin ?? '#f0b7a4', p.ink, w * 0.7)
    }
    oval(g, 0, 0.27, 0.13, 0.1)
    paint(g, p.skin ?? '#f0b7a4')
    oval(g, 0, 0.235, 0.045, 0.035)
    paint(g, p.b)
    for (const q of [-1, 1]) {
      oval(g, q * 0.1, 0.15, 0.029, 0.009 + 0.018 * awake)
      paint(g, '#ffffff')
    }
    // The crown takes the ball. Keep the brim above the eyes.
    g.beginPath()
    g.ellipse(0, 0.078, 0.19, 0.108, 0, Math.PI, 0)
    g.closePath()
    paint(g, p.c, p.ink, w * 0.8)
    line(g, p.ink, w * 0.9, [-0.215, 0.078], [0.215, 0.078])
  })
}

/* ------------------------------------------------------------------ the garden: bees */

const OUT = even([[0.3, -0.02], [0.42, -0.42], [0.95, -0.74], [1.75, -0.62], [2.42, -0.92], [2.46, -1.5], [2.02, -1.76], [1.56, -1.46], [1.66, -0.92], [2.3, -0.58], [3.1, -0.78], [3.72, -0.5], [3.86, -0.02]])
const BACK = even([[3.86, -0.02], [4.1, -0.6], [3.8, -1.3], [3.0, -1.7], [2.2, -2.02], [1.2, -1.9], [0.4, -1.3], [0.1, -0.6], [0.3, -0.02]])
const [LIFT, FLY, SET, RETURN] = [0.3, 3.3, 0.3, 2.1]
const ROUND = LIFT + FLY + SET + RETURN
const gone = (f: number): number => smooth(f) * 0.35 + f * 0.65
const along = (f: number): Pt => OUT(gone(f))
/** How many dots there are along all of it. */
const DOTS = 53
/** When it is half way through turning round: where it stops going the one way and starts going the other. */
const ABOUT = (() => {
  const at = Array.from({ length: 200 }, (_, i) => i / 200).filter((f) => f > 0.05 && f < 0.95 && (along(f)[0] - along(f - 0.005)[0]) * (along(f + 0.005)[0] - along(f)[0]) <= 0)
  return [LIFT + at[0] * FLY, LIFT + at[at.length - 1] * FLY, LIFT + FLY + SET + 0.1, ROUND - 0.2]
})()
export const bees: Contraption = contraption<{ on: number }>({
  name: 'the bees',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(5, 1)],
  leans: () => [[2, -3]],
  make() {
    const p = new Path().to(0.3, -0.02)
    const on = p.t
    p.wait(LIFT).along(along, FLY, 60).wait(SET).to(4.5, 0)
    return { path: p, s: { on } }
  },
  draw(l, s) {
    const { g, pal: p } = l
    const w = LW(p)
    shelf(g, p, -0.5, 0)
    shelf(g, p, 4.16, 4.5)
    // Two flowers: one to go from and one to come to.
    for (const [x, c, lean] of [[0.3, p.b, -0.08], [3.86, p.d, 0.08]] as const) {
      const nod = kick(l.since(s.on + (x < 1 ? LIFT : LIFT + FLY)), 0.12, 0.9) * 0.05
      curve(g, [[x + lean * 2, 1.4], [x + lean, 0.9], [x, 0.34 + nod]])
      paint(g, null, p.ink, 0.13)
      curve(g, [[x + lean * 2, 1.4], [x + lean, 0.9], [x, 0.34 + nod]])
      paint(g, null, p.a, 0.13 - w * 1.5)
      curve(g, [[x + lean * 2 - 0.3, 1.47], [x + lean * 2 - 0.16, 1.37], [x + lean * 2 + 0.05, 1.34], [x + lean * 2 + 0.2, 1.39], [x + lean * 2 + 0.3, 1.47]])
      g.closePath()
      g.lineJoin = 'round'
      paint(g, p.soil ?? p.b, p.ink, w)
      for (const q of [-1, 1]) {
        g.beginPath()
        g.moveTo(x + lean, 1.0)
        g.quadraticCurveTo(x + q * 0.24, 0.72, x + q * 0.5, 0.92)
        g.quadraticCurveTo(x + q * 0.24, 1.08, x + lean, 1.0)
        paint(g, p.a, p.ink, w * 0.9)
      }
      for (const i of [0, 6, 1, 5, 2, 4, 3]) {
        const a = (i / 6) * Math.PI
        oval(g, x - Math.cos(a) * 0.34, 0.33 + nod + Math.sin(a) * 0.06, 0.17, 0.1, Math.cos(a) * 0.5)
        paint(g, c, p.ink, w * 0.9)
      }
      oval(g, x, 0.27 + nod, 0.27, 0.085)
      paint(g, p.c, p.ink, w * 0.9)
    }
    const out = Array.from({ length: Math.ceil(ROUND / l.T) }, (_, i) => l.since(s.on) + i * l.T)
    for (const t of out) {
      // Behind it, the way it has come: each dot stays where it is until it goes out.
      const [a, b] = [0.95, 0.15].map((ago) => gone(ramp01(t - LIFT - ago, 0, FLY)) * DOTS)
      g.save()
      g.globalAlpha *= 0.55
      for (let i = 1; i < DOTS; i++) {
        const r = Math.min(1, i - a, b - i)
        if (r > 0) { disc(g, ...OUT(i / DOTS), w * 0.55 * r); paint(g, p.ink) }
      }
      g.restore()
    }
    for (const t of out) bee(l, w, t)
  },
})
function bee(l: Live, w: number, t: number): void {
  const { g, pal: p } = l
  const at = (q: number): Pt => {
    if (q < LIFT) return OUT(0)
    if (q < LIFT + FLY) return along((q - LIFT) / FLY)
    if (q < LIFT + FLY + SET) return OUT(1)
    return BACK(Math.min(1, (q - LIFT - FLY - SET) / RETURN))
  }
  const [x, y] = at(t)
  const [bx] = at(Math.min(ROUND, t + 0.06))
  const [ax] = at(Math.max(0, t - 0.06))
  const grip = smooth(ramp01(t, 0, LIFT * 0.75)) * smooth(ramp01(t, LIFT + FLY + SET, LIFT + FLY))
  const face = ABOUT.reduce((f, at) => f * Math.cos(ramp01(t, at - 0.16, at + 0.16) * Math.PI), 1)
  const lean = Math.max(-0.4, Math.min(0.4, (bx - ax) * 0.4))
  const top = y - 0.42 + Math.sin(l.clock * 9 + TAU * t / ROUND) * 0.012
  // Keep the feet round the ball through a turn, and tuck them back under the body at the flower.
  if (grip > 0) for (const q of [-0.14, 0, 0.14]) {
    const u = q * 0.8
    const a = q * 7.5
    const hip: Pt = [x + u * Math.cos(lean) - 0.1 * Math.sin(lean), top + u * Math.sin(lean) + 0.1 * Math.cos(lean)]
    const toe: Pt = [lerp(hip[0], x + Math.sin(a) * BALL, grip), lerp(hip[1], y - Math.cos(a) * BALL, grip)]
    curve(g, [hip, [(hip[0] + toe[0]) / 2 + q * 0.5 * grip, (hip[1] + toe[1]) / 2 - 0.02], toe])
    paint(g, null, p.ink, w * 0.7)
  }
  frame(g, x, top, lean, () => bumble(g, p, w, l.clock, face))
}
/** The stripes and sting go round the back as the bee turns towards us. */
export function bumble(g: G, p: Pal, w: number, clock: number, face: number): void {
  const profile = Math.abs(face)
  const width = 0.18 + 0.11 * profile
  for (const s of [0, 1]) {
    const flap = Math.sin(clock * 47 + s) * 0.35
    g.save()
    g.globalAlpha *= 0.85
    oval(g, (s - 0.5) * (0.23 - profile * 0.15) - face * 0.02, -0.23, 0.1, 0.22, (s - 0.5) * (1 - 0.5 * profile) - face * 0.1 + flap)
    paint(g, p.e, p.ink, w * 0.6)
    g.restore()
  }
  poly(g, [[-0.28 * face, -0.03], [-0.38 * face, 0], [-0.28 * face, 0.04]])
  paint(g, p.ink)
  oval(g, 0, 0, width, 0.18)
  g.save()
  g.fillStyle = p.c
  g.fill()
  g.clip()
  for (const q of [-0.16, -0.02]) rect(g, (face < 0 ? -1 : 1) * lerp(-0.25, q, profile) - 0.0375, -0.3, 0.075, 0.6, p.ink)
  g.restore()
  oval(g, 0, 0, width, 0.18)
  paint(g, null, p.ink, w)
  for (const side of [-1, 1]) {
    const spread = side * (1 - profile)
    const seen = smooth(ramp01(side * face, -0.65, 0))
    disc(g, 0.18 * face + spread * 0.08, -0.05, 0.035 * seen)
    paint(g, p.ink)
    const q = side * (0.035 + 0.1 * (1 - profile))
    curve(g, [[0.21 * face + q * 0.5, -0.12], [0.295 * face + q, -0.26], [0.365 * face + q, -0.27]])
    paint(g, null, p.ink, w * 0.6)
  }
}

/* ------------------------------------------------------------------ the harbour: a whale */

const SPOUT: Pt = [1.52, -0.86]
/** It in one line: its face and its back, up its tail and round the flukes of that, and home along its belly. */
const SKIN: Pt[] = [
  [0.15, -0.1], [0.32, -0.5], [0.8, -0.78], [1.52, -0.88], [2.3, -0.74], [2.83, -0.45],
  [3.16, -0.36], [3.42, -0.5], [3.46, -0.71], [3.16, -0.97], [3.06, -1.15], [3.4, -1.15], [3.68, -0.93], [3.96, -1.15], [4.28, -1.13], [4.19, -0.95], [3.89, -0.72], [3.88, -0.4], [3.55, 0.18],
  [3, 0.64], [2.2, 0.9], [1.2, 0.92], [0.5, 0.74], [0.18, 0.36], [0.14, 0.13],
]
/** Where a point of it is when its tail is turned so far: that bends from the root. */
const bent = ([x, y]: Pt, turn: number): Pt => {
  const a = turn * smooth(ramp01((x - 3.1) * 0.75 - (y - 0.06) * 0.66, 0.15, 0.72))
  return [3.1 + (x - 3.1) * Math.cos(a) - (y - 0.06) * Math.sin(a), 0.06 + (x - 3.1) * Math.sin(a) + (y - 0.06) * Math.cos(a)]
}
/** How far its tail is turned, so long after a ball came down on it: it gives, heaves the ball up, and sinks again. */
const beat = (u: number): number => lerp(0.04 * smooth(ramp01(u, 0, 0.09)), -0.31, smooth(ramp01(u, 0.09, 0.38))) * (1 - smooth(ramp01(u, 0.55, 1.35)))
/** The way of a ball's middle over the far fluke, from where it sits between the two to the end of it. */
const fluke = even([[3.68, -1.17], [3.83, -1.31], [4.05, -1.365], [4.28, -1.345]])
/** A lip, from the front of its face to the corner of its smile: so much further up or down the nearer it is to the front. */
const lip = (open: number): Pt[] => {
  const x = 0.14 + open * open * (open < 0 ? 0.17 : 0.68)
  return Array.from({ length: 13 }, (_, i): Pt => [lerp(x, 1.02, i / 12), 0.11 + 0.115 * Math.sin(0.436 + i * 0.16) + open * 0.815 * (1 - i / 12)])
}
const lips = (gape: number): [Pt[], Pt[]] => [lip(gape * -0.42), lip(gape * 0.26)]
/** What of its face is not there when its mouth is open. */
const mouth = (gape: number): Pt[] => {
  const [up, low] = lips(gape)
  return [[-0.2, low[0][1]], [-0.2, up[0][1]], ...up, ...low.reverse()]
}
/** Open while a ball is on its way in. */
const gapes = (l: Live, at: number): number => Math.max(smooth(1 - ramp01(l.until(at), 0.6, 0.95)), 1 - smooth(ramp01(l.since(at), 0, 0.28)))
function whaleBody({ g, pal: p, clock }: Live, w: number, gape: number, turn: number): void {
  const [up, low] = lips(gape)
  // Its mouth opens in the front of its face, and shuts to a smile.
  g.beginPath()
  g.moveTo(...up[0])
  for (const q of [...up, ...low.reverse()]) g.lineTo(...q)
  g.quadraticCurveTo(0.34, 0.12, ...up[0])
  paint(g, p.gum ?? p.b)
  g.save()
  poly(g, mouth(gape))
  g.rect(-1, -3, 7, 5)
  g.clip('evenodd')
  const skin = () => curve(g, SKIN.map((q) => bent(q, turn)), true)
  skin()
  paint(g, p.a)
  // Its throat, and a pleat in it.
  g.save()
  g.clip()
  curve(g, [[-0.2, 0.5], [0.2, 0.47], [0.7, 0.42], [1.3, 0.4], [2, 0.47], [2.6, 0.68], [2.9, 1], [1.4, 1.3], [-0.2, 1.1]], true)
  paint(g, p.e, p.ink, w * 0.9)
  curve(g, [[0.44, 0.54], [1.2, 0.51], [1.7, 0.56]])
  paint(g, null, p.ink, w * 0.55)
  g.restore()
  skin()
  paint(g, null, p.ink, w)
  g.restore()
  for (const at of lips(gape)) line(g, p.ink, w, ...at)
  curve(g, [[1.02, 0.19], [1.1, 0.13], [1.14, 0.06]])
  paint(g, null, p.ink, w)
  const wink = Math.sin(clock * 0.9) > 0.985
  if (wink) line(g, p.ink, w, [1.16, -0.12], [1.32, -0.12])
  else { disc(g, 1.24, -0.12, 0.07); paint(g, '#ffffff', p.ink, w * 0.7); disc(g, 1.22, -0.12, 0.034); paint(g, '#12182a') }
  // A fin, sculling.
  frame(g, 1.72, 0.42, Math.sin(clock * Math.PI) * 0.14, () => {
    curve(g, [[-0.14, -0.06], [0.1, -0.06], [0.44, 0.24], [0.52, 0.48], [0.2, 0.4], [-0.08, 0.16]], true)
    paint(g, p.a, p.ink, w)
  })
}
export const whale: Contraption = contraption<{ in: number; up: number; top: number; off: number; flip: number }>({
  name: 'the whale',
  kind: 'whale',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(5, 1)],
  make() {
    const p = new Path().to(0.1, 0.02).to(0.62, 0.16, 1.9).to(0.95, 0.2, 1.9)
    const at = p.t
    p.hide(SPOUT[0], SPOUT[1] + 0.1, 0.545)
    const up = p.t
    p.in(SPOUT[0], -2.12, 0.34, 'out')
    const top = p.t
    // It dances on the water a while.
    p.along((f) => [SPOUT[0] + Math.sin(f * TAU * 1.5) * 0.05, -2.12 + (1 - Math.cos(f * TAU * 2)) * 0.05], 0.82, 16)
    const off = p.t
    // Off the side of it and down between the flukes: level to begin with, as anything is that rolls off something.
    p.hop(3.68, -1.17, 0.46, 0.2375)
    const flip = p.t
    // The tail gives, and throws it up and off over the end of the far one.
    p.along((f) => bent(fluke(f), beat(f * 0.21)), 0.21, 10)
    p.hop(4.26, 0, 0.41, 0.54).to(4.5, 0)
    return { path: p, s: { in: at, up, top, off, flip } }
  },
  draw(l, s) {
    const { g, pal: p } = l
    const w = LW(p)
    shelf(g, p, -0.5, 0.06)
    shelf(g, p, 4.04, 4.5)
    const bob = Math.sin(l.clock * Math.PI) * 0.025
    g.save()
    g.translate(0, bob)
    // The water it sends up, under the ball for as long as that is on it. It runs over all round the top.
    const t = l.since(s.up)
    const stay = s.off - s.up
    const b = l.at(s.up + Math.min(t, stay))
    const high = (SPOUT[1] - b.y - BALL) * (1 - ramp01(t, stay, stay + 0.34) ** 2)
    if (high > 0.15) {
      const c = Math.min(1, high / 0.8)
      const side = (q: number) => [[0.15, -0.06], [0.32, -0.05], [0.46, 0.08], [0.51, 0.32], [0.41, 0.2], [0.3, 0.18], [0.2, 0.32], [0.12, 0.64]].map(([x, y]): Pt => [b.x + q * x * (0.15 + 0.85 * c), SPOUT[1] - high + y * c])
      curve(g, [[b.x, SPOUT[1] - high], ...side(1), [SPOUT[0] + 0.075, SPOUT[1] + 0.1], [SPOUT[0] - 0.075, SPOUT[1] + 0.1], ...side(-1).reverse()], true)
      paint(g, p.shoal ?? mixHex(p.a, p.ground, 0.45), p.ink, w)
    }
    whaleBody(l, w, gapes(l, s.in), beat(l.since(s.flip)))
    g.restore()
  },
  over(l, s) {
    const { g, pal: p } = l
    const w = LW(p)
    // A ball in its mouth is behind its cheek, and one that it blows out comes from behind its back: the whale again, but for the mouth.
    if (s) l.each((b, age) => {
      const blown = age > s.up && age < s.top && b.y > SPOUT[1] - 0.25
      if (b.hidden || b.x < -0.2 || (age > s.in && !blown)) return
      const gape = gapes(l, s.in)
      g.save()
      g.translate(0, Math.sin(l.clock * Math.PI) * 0.025)
      g.save()
      if (blown) only(g, 1.2, -1, 1.84, -0.4)
      else only(g, 0, -0.6, 1.16, 0.4)
      poly(g, mouth(gape))
      g.rect(-1, -2, 4, 4)
      g.clip('evenodd')
      whaleBody(l, w, gape, 0)
      g.restore()
      if (!blown) for (const at of lips(gape)) line(g, p.ink, w, ...at)
      g.restore()
    })
    // The sea, in front of it.
    for (const [k, y] of [[0, s ? 0.66 : 0.86], [1, 1.1]] as const) {
      const pts: Pt[] = []
      for (let i = 0; i <= 60; i++) pts.push([-0.4 + (i / 60) * 4.8, y + Math.sin(i * 0.4167 + l.clock * (k ? 1.5 : -1.2) + k) * 0.045])
      g.beginPath()
      pts.forEach(([x, q], i) => (i ? g.lineTo(x, q) : g.moveTo(x, q)))
      g.lineTo(4.4, 1.14)
      g.quadraticCurveTo(4.38, 1.36, 4.1, 1.36)
      g.lineTo(-0.1, 1.36)
      g.quadraticCurveTo(-0.38, 1.36, -0.4, 1.14)
      g.closePath()
      paint(g, k ? p.sea ?? p.a : p.shoal ?? p.d, k ? p.ink : null, w * 0.9)
      if (!k) line(g, p.ink, w * 0.9, [-0.4, 1.14], ...pts, [4.4, 1.14])
    }
  },
})

/* ------------------------------------------------------------------ the harbour: the great light */

const TOWER = 1
const TURNS = 2.5
const CLIMB = 3.9
const girth = (y: number): number => 0.46 + ((y + 3) / 3.5) * 0.18
/** `f` of the way up the stair that goes round it: where, how far to the front, and how far round. */
const stair = (f: number): { x: number; y: number; z: number } => {
  const a = Math.PI - f * TURNS * TAU
  const y = -3 * f
  return { x: TOWER + Math.cos(a) * (girth(y) + 0.17), y: y + Math.sin(a) * 0.07, z: Math.sin(a) }
}
export const greatLight: Contraption = contraption<{ on: number; off: number }>({
  name: 'the great light',
  big: true,
  firm: true,
  on: ['RRUUURR'],
  clear: () => [[0, -1], [0, -2], [0, -3], [2, 0], [2, -1], [2, -2], [1, -4]],
  // What the lamp throws goes across these.
  leans: () => [[0, -4], [2, -4]],
  spills: () => [[0, 1]],
  make() {
    const s0 = stair(0)
    const p = new Path().to(s0.x, s0.y)
    const on = p.t
    p.along((f) => { const q = stair(f); return [q.x, q.y] }, CLIMB, 80)
    const off = p.t
    p.to(2.5, -3)
    return { path: p, s: { on, off } }
  },
  draw(l, s) {
    const { g, pal: p } = l
    const w = LW(p)
    shelf(g, p, -0.5, 0.2)
    shelf(g, p, 1.5, 2.5, -3)
    line(g, p.ink, w, [2.3, -2.78], [TOWER + girth(-1.9), -1.9])
    // What the lamp throws, going round.
    const a = l.clock * 1.1
    for (const q of [0, Math.PI]) {
      const c = Math.cos(a + q)
      const reach = 1.42 * c
      g.save()
      g.globalAlpha *= 0.4
      poly(g, [[TOWER, -3.34], [TOWER + reach, -3.34 - 0.3 * Math.abs(c) - 0.04], [TOWER + reach, -3.34 + 0.3 * Math.abs(c) + 0.04]])
      paint(g, p.glow)
      g.restore()
    }
    // The stair where it goes round the back, then the tower, then the stair where it comes round the front.
    for (let k = 1; k < TURNS * 2; k += 2) ledge(g, p, w, k / TURNS / 2, false)
    tower(g, p, w)
    rock(g, p, w)
    // It brightens for each one that gets to it.
    const lit = kick(l.since(s.off - 0.15), 0.12, 0.8)
    round(g, 0.68, -3.62, 0.64, 0.6, 0.05)
    paint(g, p.glow, p.ink, w)
    disc(g, TOWER, -3.34, 0.13 + lit * 0.1)
    paint(g, '#ffffff')
    for (const x of [0.88, 1.12]) line(g, p.ink, w * 0.7, [x, -3.62], [x, -3.02])
    rect(g, 0.44, -3.02, 1.12, 0.13, p.e, p.ink, w)
    g.beginPath()
    g.moveTo(0.56, -3.62)
    g.quadraticCurveTo(0.72, -3.98, 1, -4.02)
    g.quadraticCurveTo(1.28, -3.98, 1.44, -3.62)
    g.closePath()
    paint(g, p.b, p.ink, w)
    line(g, p.ink, w, [1, -4.02], [1, -4.2])
  },
  over(l, s) {
    const { g, pal: p } = l
    const w = LW(p)
    // A ball round the back is behind the tower: the tower again, over that much of it.
    l.each((b, age) => {
      const f = (age - s.on) / CLIMB
      if (f <= 0 || f >= 1 || stair(f).z >= 0) return
      g.save()
      only(g, -0.2, b.y - 0.32, 2.2, b.y + 0.32)
      tower(g, p, w)
      g.restore()
    })
  },
})
function ledge(g: G, p: Pal, w: number, from: number, front: boolean): void {
  const top: Pt[] = []
  for (let n = 0; n <= 40; n++) {
    const f = from + n / 40 / TURNS / 2
    if (f > 1.0001) break
    const q = stair(f)
    top.push([TOWER + (q.x - TOWER) * 1.16, q.y + BALL + 0.09])
  }
  if (top.length < 2) return
  line(g, p.ink, w * 3.4, ...top)
  line(g, front ? p.c : p.a, w * 1.6, ...top)
}
/** The tower, and as much of the stair as goes in front of it. */
function tower(g: G, p: Pal, w: number): void {
  const at = (y: number, q: number): Pt => [TOWER + q * girth(y), y]
  poly(g, [at(-2.94, -1), at(-2.94, 1), at(0.5, 1), at(0.5, -1)])
  g.save()
  g.clip()
  // Each band once and no more: this is drawn again through a hole, and what is under it would show at the edge.
  for (let k = 0; k < 7; k++) rect(g, 0, 0.5 - 0.58 * (k + 1), 2, 0.58, k & 1 ? p.e : p.b)
  for (let k = 1; k < 6; k++) line(g, p.ink, w * 0.7, [0, 0.5 - 0.58 * k], [2, 0.5 - 0.58 * k])
  g.restore()
  for (const [x, y] of [[0.94, -2.1], [1.08, -0.94]]) { round(g, x - 0.08, y - 0.13, 0.16, 0.26, 0.08); paint(g, p.ink) }
  poly(g, [at(-2.94, -1), at(-2.94, 1), at(0.5, 1), at(0.5, -1)])
  paint(g, null, p.ink, w)
  for (let k = 0; k < TURNS * 2; k += 2) ledge(g, p, w, k / TURNS / 2, true)
}
function rock(g: G, p: Pal, w: number): void {
  curve(g, [[0.16, 0.5], [0.44, 0.34], [0.8, 0.44], [1.2, 0.36], [1.62, 0.42], [1.94, 0.52], [1.7, 0.64], [1, 0.66], [0.4, 0.64]], true)
  paint(g, p.rock ?? p.d, p.ink, w)
}

/* ------------------------------------------------------------------ the harbour: a boat in a swell */

const pitch = (t: number): number => 0.17 * Math.sin(Math.PI * t)
const KEEL: Pt = [2, 0.9]
/** Along the deck and a little back, as she goes down by the bow and by the stern. */
const roll = (t: number): number => -1.5 + 0.75 * t + 0.27 * (Math.cos(0.4) - Math.cos(Math.PI * t + 0.4))
/** Where she turns about, which goes up and down with her. */
const heave = (t: number): number => KEEL[1] - 0.04 + 0.03 * Math.cos(Math.PI * t)
const DECK = -0.66
const onDeck = (t: number): Pt => {
  const a = pitch(t)
  const [u, v] = [roll(t), DECK - BALL]
  return [KEEL[0] + u * Math.cos(a) - v * Math.sin(a), heave(t) + u * Math.sin(a) + v * Math.cos(a)]
}
/** What the flags are strung on, from the masthead to the deck. */
const halyard = (f: number): Pt => [0.62 * (1 - f) ** 2 + 2.42 * f * (1 - f) + 1.6 * f * f, -2.86 * (1 - f) ** 2 - 3.9 * f * (1 - f) + DECK * f * f]
export const swell: Contraption = contraption<{ on: number }>({
  name: 'the boat in a swell',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(5, 1)],
  make() {
    const p = new Path().to(0.06, 0)
    p.hop(...onDeck(0), 0.3, 0.16)
    const on = p.t
    p.along((f) => onDeck(f * 4), 4, 60)
    p.hop(4.06, 0, 0.26, 0.12).to(4.5, 0)
    return { path: p, s: { on } }
  },
  draw(l, s) {
    const { g, pal: p } = l
    const w = LW(p)
    shelf(g, p, -0.5, 0.1)
    shelf(g, p, 3.98, 4.5)
    for (const x of [-0.16, 4.28]) { line(g, p.ink, w * 2.4, [x, 0.24], [x, 1.2]); line(g, p.c, w, [x, 0.26], [x, 1.2]) }
    const t = l.since(s.on)
    frame(g, KEEL[0], heave(t), pitch(t), () => {
      // The mast, with everything they have to say on it.
      line(g, p.ink, w * 1.5, [0.62, DECK], [0.62, -2.9])
      const flags = [p.b, p.c, p.d, p.e, p.b, p.c]
      line(g, p.ink, w * 0.7, ...Array.from({ length: 13 }, (_, i) => halyard(i / 12)))
      for (let i = 0; i < 6; i++) {
        const [a, b, c] = [-0.045, 0.045, 0].map((q) => halyard((i + 1.3) / 7.2 + q))
        poly(g, [a, b, [c[0] - 0.19, c[1] + 0.1 + Math.sin(l.clock * 5 + i) * 0.03]])
        paint(g, flags[i], p.ink, w * 0.6)
      }
      line(g, p.ink, w * 0.7, [0.62, -2.86], [-0.44, -1.9])
      // The house and the funnel, smoking.
      for (let i = 0; i < 3; i++) {
        const f = (l.clock * 0.55 + i / 3) % 1
        const r = 0.13 * Math.sin(Math.sqrt(f) * Math.PI)
        disc(g, -0.91 - f * f * 0.64, -1.96 - f * 0.83, r)
        paint(g, p.e, p.ink, w * Math.min(0.6, r * 8))
      }
      poly(g, [[-1.17, DECK], [-1.06, -1.96], [-0.76, -1.96], [-0.65, DECK]])
      paint(g, p.b, p.ink, w)
      poly(g, [[-1.09, -1.62], [-1.06, -1.96], [-0.76, -1.96], [-0.73, -1.62]])
      paint(g, p.ink)
      round(g, -0.64, -1.86, 1.02, DECK + 1.86, 0.03)
      paint(g, p.e, p.ink, w)
      rect(g, -0.76, -1.92, 1.26, 0.12, p.b, p.ink, w)
      for (const x of [-0.5, -0.02]) { round(g, x, -1.66, 0.3, 0.32, 0.04); paint(g, p.shoal ?? p.d, p.ink, w * 0.8) }
      // The hull.
      g.beginPath()
      g.moveTo(-1.86, DECK)
      g.lineTo(1.98, DECK)
      g.quadraticCurveTo(1.74, 0.12, 1.2, 0.22)
      g.lineTo(-1.3, 0.22)
      g.quadraticCurveTo(-1.76, 0.06, -1.86, DECK)
      g.closePath()
      paint(g, p.a, p.ink, w)
      line(g, p.e, w * 1.6, [-1.74, -0.42], [1.8, -0.42])
      for (let i = 0; i < 4; i++) { disc(g, -1.0 + i * 0.62, -0.16, 0.085); paint(g, p.e, p.ink, w * 0.8) }
    })
  },
  over(l) {
    whale.over?.(l, null)
  },
})

/* ------------------------------------------------------------------ the midway: a switchback railway */

const HILL = even([[-0.2, 0], [0.15, -0.02], [0.5, -0.28], [1.1, -1.5], [1.42, -1.94], [1.7, -1.98]])
const PLUNGE = even([[1.7, -1.98], [2.0, -1.76], [2.32, -0.9], [2.62, -0.18], [2.96, 0.02]])
const LOOP: [number, number, number] = [3.0, -0.78, 0.8]
export const dipper: Contraption = contraption<{ on: number; top: number }>({
  name: 'the loop the loop',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2)],
  make() {
    const p = new Path().to(-0.2, 0)
    const on = p.t
    p.along(HILL, 1.9, 24)
    const top = p.t
    p.coast(PLUNGE, 1.2, 1.1, 26, 7)
    // Round, as fast as the hill has made it.
    p.coast((f) => { const a = Math.PI / 2 - f * TAU; return [LOOP[0] + Math.cos(a) * LOOP[2], LOOP[1] + Math.sin(a) * LOOP[2]] }, 5.2, 1.6, 44, 6.6)
    p.ramp(4.5, 0, 5, 1.9)
    return { path: p, s: { on, top } }
  },
  draw(l, s) {
    const { g, pal: p } = l
    const w = LW(p)
    const under = (pts: Pt[]): Pt[] => pts.map(([x, y], i) => {
      const [a, b] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]]
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      return [x - ((b[1] - a[1]) / d) * (BALL + 0.03), y + ((b[0] - a[0]) / d) * (BALL + 0.03)]
    })
    const way = [...Array.from({ length: 25 }, (_, i) => HILL(i / 24)), ...Array.from({ length: 24 }, (_, i) => PLUNGE((i + 1) / 24))]
    const low = LOOP[1] + LOOP[2] + BALL + 0.03
    let rail: Pt[] = [...under(way).filter(([x]) => x < 2.68), [2.8, low - 0.02], [LOOP[0], low]]
    // It takes the top in an easy curve.
    for (let i = 0; i < 4; i++) rail = rail.map(([x, y], j): Pt => { const [a, b] = [rail[j - 1], rail[j + 1]]; return a && b ? [(a[0] + 2 * x + b[0]) / 4, (a[1] + 2 * y + b[1]) / 4] : [x, y] })
    // The trestle: a post every so often.
    const feet = 0.42
    for (let q = 0.1; q < 2.7; q += 0.5) {
      const [x, y] = rail.reduce((m, r) => (Math.abs(r[0] - q) < Math.abs(m[0] - q) ? r : m))
      line(g, p.ink, w * 0.7, [x, y], [x, feet])
    }
    line(g, p.ink, w, [-0.3, feet], [4.3, feet])
    const ring = (r: number) => { g.beginPath(); g.arc(LOOP[0], LOOP[1], r, 0, TAU) }
    for (const q of [-1, 1]) line(g, p.ink, w, [LOOP[0] + q * 0.96, LOOP[1] + 0.36], [LOOP[0] + q * 1.16, feet])
    // Either end of it comes down to the plain rail.
    const hill = (ink: string, lw: number) => { curve(g, [[-0.2, BALL + 0.03], ...rail]); paint(g, null, ink, lw) }
    const track = (ink: string, lw: number, end: number) => {
      hill(ink, lw)
      ring(LOOP[2] + BALL + 0.03)
      paint(g, null, ink, lw)
      line(g, ink, lw, [LOOP[0], low], [4.2, BALL + 0.03])
      for (const [x, to] of [[-0.2, -0.5], [4.2, 4.5]]) { poly(g, [[x, BALL + 0.03 - lw / 2], [to, BALL - end], [to, BALL + end], [x, BALL + 0.03 + lw / 2]]); paint(g, ink) }
    }
    track(p.ink, w * 3, w / 2)
    track(p.a, w * 1.3, 0)
    // Going down, it is in front of going round.
    g.save()
    only(g, 1.75, -1.9, 2.5, -0.72)
    hill(p.ink, w * 3)
    hill(p.a, w * 1.3)
    g.restore()
    // The chain, up the hill, as fast as what it pulls.
    for (let i = 0; i < 9; i++) {
      const f = ((i + l.since(s.on) * 5.5) % 9) / 9
      const [x, y] = under([HILL(f * 0.86), HILL(f * 0.86 + 0.02)])[0]
      disc(g, x, y, 0.035)
      paint(g, p.c)
    }
    // And a flag at the top.
    line(g, p.ink, w, [1.7, -1.79], [1.7, -2.42])
    const flap = Math.sin(l.clock * 6) * 0.05
    curve(g, [[1.7, -2.42], [1.9, -2.38 + flap], [2.12, -2.32 - flap], [1.92, -2.25], [1.7, -2.2]])
    paint(g, p.b, p.ink, w * 0.7)
  },
})

/* ------------------------------------------------------------------ the midway: a carousel */

const HORSES = 6
const MERRY: Pt = [2, 0.12]
const [MRX, MRY] = [1.62, 0.3]
const gallop = (a: number, t: number): number => Math.sin(a * 3 + t * Math.PI * 2) * 0.09
/** How far round all the rest of it is: it goes with the horses. */
const turnOf = (l: Live): number => -l.clock * (TAU / HORSES / 2)
export const merryGoRound: Contraption = contraption<{ on: number; ride: number }>({
  name: 'the merry-go-round',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(5, 1)],
  make() {
    const at = (f: number, ride: number): Pt => { const a = Math.PI - f * Math.PI; return [MERRY[0] + Math.cos(a) * MRX, MERRY[1] + Math.sin(a) * MRY - 0.36 + gallop(a, f * ride)] }
    const p = new Path().to(-0.06, 0)
    // Half way round is half the horses, a beat apiece.
    const ride = HORSES
    p.hop(...at(0, ride), 0.34, 0.2)
    const on = p.t
    p.along((f) => at(f, ride), ride, 60)
    p.hop(4.1, 0, 0.32, 0.14).to(4.5, 0)
    return { path: p, s: { on, ride } }
  },
  draw(l, s) {
    const { g, pal: p } = l
    const w = LW(p)
    shelf(g, p, -0.5, 0.04)
    shelf(g, p, 4.06, 4.5)
    const horses = Array.from({ length: HORSES }, (_, i) => {
      const t = l.since(s.on) + i * l.T
      const a = Math.PI - (t / (HORSES * l.T)) * TAU
      return { a, z: Math.sin(a), t, c: [p.b, p.e, p.c, p.d, p.e, p.c][(((i - l.count(s.on)) % HORSES) + HORSES) % HORSES] }
    }).sort((x, y) => x.z - y.z)
    // The floor, the back half of the horses, the drum in the middle, and the front half.
    oval(g, MERRY[0], 0.74, 2.02, 0.46)
    paint(g, p.e, p.ink, w)
    oval(g, MERRY[0], 0.62, 2.02, 0.46)
    paint(g, p.a, p.ink, w)
    oval(g, MERRY[0], 0.62, 1.2, 0.26)
    paint(g, null, p.ink, w * 0.6)
    const horse = ({ a, z, t, c }: (typeof horses)[number]) => {
      const size = 0.82 + z * 0.16
      const x = MERRY[0] + Math.cos(a) * MRX
      const y = MERRY[1] + z * MRY + gallop(a, t)
      line(g, p.ink, w * 1.6 * size, [x, -1.5], [x, 0.62 + z * 0.36])
      line(g, p.c, w * 0.7 * size, [x, -1.5], [x, 0.62 + z * 0.36])
      // It turns to where it is going, and comes round one side of it head first and the other tail last.
      const away = Math.cos(a) > 0
      const q = 2 * smooth(ramp01(z + (away ? -0.15 : 0.15), -0.36, 0.36)) - 1
      frame(g, x, y, 0, () => pony(g, p, c, w / size, q, away), size, size)
    }
    for (const h of horses) if (h.z < -0.02) horse(h)
    const drum = () => {
      g.beginPath()
      g.moveTo(MERRY[0] + 0.42, -1.4)
      g.ellipse(MERRY[0], 0.62, 0.42, 0.095, 0, 0, Math.PI)
      g.lineTo(MERRY[0] - 0.42, -1.4)
      g.closePath()
    }
    drum()
    paint(g, p.c)
    g.save()
    g.clip()
    const wide = TAU / 24
    for (let i = 0; i < 12; i++) {
      const a = ((((turnOf(l) + i * wide * 2 + wide) % TAU) + TAU) % TAU) - wide
      if (a > Math.PI) continue
      const [x0, x1] = [Math.min(Math.PI, a + wide), Math.max(0, a)].map((q) => MERRY[0] + Math.cos(q) * 0.42)
      rect(g, x0, -1.4, x1 - x0, 2.2, p.b)
    }
    g.restore()
    drum()
    paint(g, null, p.ink, w)
    for (const h of horses) if (h.z >= -0.02) horse(h)
  },
  over(l) {
    const { g, pal: p } = l
    const w = LW(p)
    // The top of it, going round: stripes that come up over one side and go down the other.
    const [cx, brim, tip] = [MERRY[0], -1.5, -2.22]
    const edge = (a: number): Pt => [cx + Math.cos(a) * 2.06, brim + Math.sin(a) * 0.2]
    const N = 14
    const turn = turnOf(l)
    const roof = () => {
      g.beginPath()
      g.moveTo(cx, tip)
      g.quadraticCurveTo(cx - 0.7, -1.78, cx - 2.06, brim)
      g.ellipse(cx, brim, 2.06, 0.2, 0, Math.PI, 0, true)
      g.quadraticCurveTo(cx + 0.7, -1.78, cx, tip)
      g.closePath()
    }
    roof()
    g.save()
    g.fillStyle = p.e
    g.fill()
    g.clip()
    for (let i = 0; i < N; i++) {
      const a = turn + (i / N) * TAU
      if (Math.sin(a) < -0.25 && Math.sin(a + TAU / N / 2) < -0.25) continue
      const [x0, y0] = edge(a)
      const [x1, y1] = edge(a + TAU / N / 2)
      g.beginPath()
      g.moveTo(cx, tip)
      g.quadraticCurveTo(lerp(cx, x0, 0.34), -1.78, x0, y0 + 0.02)
      g.lineTo(x1, y1 + 0.02)
      g.quadraticCurveTo(lerp(cx, x1, 0.34), -1.78, cx, tip)
      g.fillStyle = p.b
      g.fill()
    }
    g.restore()
    roof()
    paint(g, null, p.ink, w)
    // Scallops round the brim, narrower to either side, and a lamp on every one.
    for (let i = 0; i < 36; i++) {
      const a = turn + (i / 36) * TAU
      const wide = Math.sin(a)
      if (wide < 0.03) continue
      const near = Math.min(1, wide * 4)
      const [x, y] = edge(a)
      g.beginPath()
      g.ellipse(x, y + 0.03 * near, 0.14 * wide, 0.14 * near, 0, 0, Math.PI)
      paint(g, i & 1 ? p.a : p.c, p.ink, w * 0.7)
      const on = (i + Math.floor(l.clock * 6)) % 3 === 0
      disc(g, x, y + 0.02, (on ? 0.05 : 0.034) * near)
      paint(g, on ? '#ffffff' : p.e, p.ink, w * 0.4)
    }
    line(g, p.ink, w, [cx, tip], [cx, tip - 0.1])
    star(g, cx, tip - 0.14, 0.05, 0.12, 5, -Math.PI / 2)
    paint(g, p.c, p.ink, w * 0.6)
  },
})
/** A wooden horse, at the gallop, with its saddle under the ball. It faces right at 1 and left at -1, and in between it is coming at you or going away. */
function pony(g: G, p: Pal, coat: string, w: number, q: number, away: boolean): void {
  const is = (side: Pt[], front: Pt[]) => turned(q, side, front)
  const legs = [
    is([[0.24, 0.06], [0.46, 0.12], [0.42, 0.28]], [[0.08, 0.08], [0.11, 0.22], [0.11, 0.34]]),
    is([[0.16, 0.1], [0.28, 0.24], [0.22, 0.38]], [[-0.08, 0.08], [-0.11, 0.22], [-0.11, 0.34]]),
    is([[-0.24, 0.06], [-0.36, 0.2], [-0.52, 0.23]], [[-0.08, 0.08], [-0.1, 0.2], [-0.1, 0.28]]),
    is([[-0.15, 0.1], [-0.18, 0.28], [-0.32, 0.38]], [[0.08, 0.08], [0.1, 0.2], [0.1, 0.28]]),
  ]
  for (const leg of legs) line(g, p.ink, 0.11 + w * 1.2, ...leg)
  for (const leg of legs) line(g, coat, 0.11 - w * 0.4, ...leg)
  const tail = () => { curve(g, is([[-0.34, -0.08], [-0.52, -0.1], [-0.56, 0.12], [-0.48, 0.2]], [[0, -0.08], [0, 0], [0, 0.1], [0, 0.2]])); paint(g, null, p.ink, 0.09) }
  if (!away) tail()
  curve(g, is(
    [[-0.34, -0.12], [0.0, -0.13], [0.2, -0.16], [0.35, -0.44], [0.4, -0.62], [0.47, -0.5], [0.55, -0.45], [0.65, -0.37], [0.66, -0.25], [0.5, -0.24], [0.4, 0.02], [0.2, 0.14], [-0.16, 0.14], [-0.36, 0.08]],
    [[-0.16, -0.06], [-0.11, -0.18], [-0.1, -0.32], [-0.11, -0.46], [-0.09, -0.61], [0, -0.51], [0.09, -0.61], [0.11, -0.46], [0.1, -0.32], [0.11, -0.18], [0.16, -0.06], [0.14, 0.12], [0, 0.15], [-0.14, 0.12]],
  ), true)
  paint(g, coat, p.ink, w)
  // Only the near eye stays in view in profile. Both slip behind the mane on the far turn.
  const profile = Math.abs(q)
  for (const e of [-1, 1]) {
    const visible = e < 0 ? (away ? smooth(ramp01(profile, 0.42, 0.83)) : 1) : (away ? 0 : 1 - smooth(ramp01(profile, 0.04, 0.32)))
    if (!visible) continue
    const [eye] = is([[0.48, -0.39]], [[e * 0.044, -0.37]])
    disc(g, ...eye, 0.024 * visible)
    paint(g, coat === p.e ? p.ink : '#11141f')
  }
  curve(g, is([[0.36, -0.52], [0.26, -0.42], [0.2, -0.24], [0.12, -0.18], [0.24, -0.16], [0.34, -0.34]], away ? [[0, -0.55], [-0.05, -0.46], [-0.045, -0.28], [0, -0.17], [0.045, -0.28], [0.05, -0.46]] : [[0, -0.56], [-0.05, -0.53], [-0.04, -0.49], [0, -0.44], [0.04, -0.49], [0.05, -0.53]]), true)
  paint(g, p.ink)
  curve(g, is([[-0.18, -0.17], [0, -0.09], [0.16, -0.19], [0.14, 0.05], [-0.14, 0.05]], [[-0.15, -0.12], [0, -0.06], [0.15, -0.12], [0.15, 0.06], [-0.15, 0.06]]), true)
  paint(g, p.a, p.ink, w * 0.8)
  if (away) tail()
}
