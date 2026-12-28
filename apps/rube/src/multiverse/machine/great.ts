import { BALL, Path, TAU, contraption, curve, disc, elbow, even, frame, kick, line, oval, paint, poly, ramp01, rect, round, row, smooth, wobble, type Contraption, type G, type Live, type Pal, type Pt } from '../kit'
import { star } from '../figures'

/**
 * The great works of Machine's own four worlds: what its hand would have built if it had had this much wall. Each is
 * something of its world's own, in one ink line and a few flat colours, and each keeps the beat itself.
 */

/** How thick Machine's line is. */
export const LW = (p: Pal): number => 0.055 * Number(p.lw ?? 1)
const lerp = (a: number, b: number, f: number): number => a + (b - a) * f
const shelf = (g: G, p: Pal, x0: number, x1: number, y = 0) => line(g, p.ink, LW(p), [x0, y + BALL], [x1, y + BALL])

/* ------------------------------------------------------------------ the workshop: a longcase clock */

/** Where a ball waits for each tick: one side of the case, then the other, and lower every time. */
const pallet = (k: number): Pt => [1 + (k & 1 ? 0.31 : -0.31), 0.45 + k * 0.425]
const TICKS = 6
/**
 * A seconds pendulum goes there and back in two seconds, which is a beat. So a clock can be let run on these: a ball
 * is an escapement's tooth, held on one side and then on the other, and comes down the case a tick at a time.
 */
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
    rect(g, 0.34, 2.66, 1.32, 0.6, p.e)
    rect(g, 1.6, 2.79, 0.24 + w * 0.7, 0.47, p.e)
    line(g, p.ink, w * 0.8, [1.84 + w * 0.1, 2.79], [1.66, 2.79], [1.66, 2.66], [0.34, 2.66], [0.34, 3.26], [1.84 + w * 0.1, 3.26])
    rect(g, 0.2, 2.44, 1.6, 0.14, p.b, p.ink, w)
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
    hand((tick / 60) * TAU, 0.36, w * 0.8, p.b)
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
    const { g, pal: p } = l
    const w = LW(p)
    // What holds each ball, and lets it go.
    for (let k = 0; k < TICKS; k++) {
      const [x, y] = pallet(k)
      const side = x < 1 ? 1 : -1
      const drop = kick(l.since(s.first + k + 0.68), 0.08, 0.5) * 0.7
      frame(g, side > 0 ? 0.42 : 1.58, y + 0.2, side * (0.1 + drop), () => {
        poly(g, [[0, -0.05], [side * 0.42, 0.0], [side * 0.42, 0.045], [0, 0.12]])
        paint(g, p.a, p.ink, w * 0.75)
      })
    }
    g.save()
    g.globalAlpha *= 0.5
    for (const x of [0.6, 0.76]) line(g, '#ffffff', w * 1.2, [x + 0.22, 0.0], [x - 0.06, 0.62])
    g.restore()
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
    line(g, p.ink, w, [3.1, -1.78], [3.1, 1.42])
    rect(g, -0.1, 1.36, 3.84, 0.12, p.a, p.ink, w)
    // The flywheel.
    disc(g, ...CRANK, 0.86)
    paint(g, p.c, p.ink, w)
    disc(g, ...CRANK, 0.68)
    paint(g, p.ground, p.ink, w)
    for (let i = 0; i < 6; i++) {
      const q = (f + i / 6) * TAU
      line(g, p.ink, w * 1.1, [CRANK[0], CRANK[1]], [CRANK[0] + Math.sin(q) * 0.68, CRANK[1] - Math.cos(q) * 0.68])
    }
    // The cylinder, and the rod that goes in and out of it.
    const k = 1 / FAR_ARM
    const joint: Pt = [PIVOT[0] - (tail[0] - PIVOT[0]) * k, PIVOT[1] - (tail[1] - PIVOT[1]) * k]
    for (const q of [0, 1]) {
      const puff = l.since(s.in + q)
      if (puff > 0.9) continue
      for (let i = 0; i < 3; i++) {
        g.globalAlpha = 0.7 * (1 - puff / 0.9)
        disc(g, 1.16 + puff * 0.3 + i * 0.1, 0.62 - puff * 0.5 - i * 0.09, 0.07 + puff * 0.12)
        paint(g, p.e, p.ink, w * 0.5)
      }
      g.globalAlpha = 1
    }
    line(g, p.ink, w * 1.5, joint, [0.8, 0.62])
    round(g, 0.56, 0.58, 0.5, 0.8, 0.06)
    paint(g, p.b, p.ink, w)
    for (const y of [0.58, 1.26]) rect(g, 0.48, y, 0.66, 0.12, p.a, p.ink, w)
    // What it rocks on.
    poly(g, [[PIVOT[0] - 0.12, PIVOT[1]], [PIVOT[0] + 0.12, PIVOT[1]], [PIVOT[0] + 0.42, 1.36], [PIVOT[0] - 0.42, 1.36]])
    paint(g, p.e, p.ink, w)
    for (const [y0, y1, r] of [[-0.3, 0.4, 0.2], [0.4, 1.1, 0.3]] as const) { line(g, p.ink, w * 0.7, [PIVOT[0] - r, y0 + 0.1], [PIVOT[0] + r + 0.04, y1]); line(g, p.ink, w * 0.7, [PIVOT[0] + r, y0 + 0.1], [PIVOT[0] - r - 0.04, y1]) }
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
    // The ground, cut through.
    curve(g, [[-0.46, 0.24], [0.02, 0.2], [0.36, 0.16], [0.72, 0.21], [1.1, 0.21], [1.56, 0.13], [2.02, 0.21], [2.4, 0.21], [2.78, 0.15], [3.2, 0.21], [3.74, 0.13], [4.1, 0.21], [4.46, 0.22], [4.42, 1.0], [4.1, 1.42], [3.3, 1.4], [2.4, 1.46], [1.4, 1.42], [0.3, 1.38], [-0.36, 1.1]], true)
    paint(g, soil, p.ink, w)
    const burrow = (x0: number, x1: number) => { g.beginPath(); g.moveTo(x0, 0.12); g.lineTo(x0, 0.7); g.quadraticCurveTo(x0, 0.98, x0 + 0.28, 0.98); g.lineTo(x1, 0.98); g.moveTo(x1, 0.12); g.lineTo(x1, 1.24) }
    const dark = p.hollow ?? '#3b2417'
    g.save()
    g.lineCap = 'butt'
    for (const [x0, x1] of [[MOUTHS[0], MOUTHS[1]], [MOUTHS[2], MOUTHS[3]]]) { burrow(x0, x1); paint(g, null, p.ink, 0.54); burrow(x0, x1); paint(g, null, dark, 0.54 - w * 1.6) }
    g.restore()
    // Stones, and a worm that keeps out of the way.
    for (const [x, y, r] of [[-0.1, 0.8, 0.07], [2.18, 1.16, 0.08], [2.1, 0.56, 0.05], [4.2, 0.74, 0.07], [0.9, 0.48, 0.05]]) { oval(g, x, y, r * 1.4, r); paint(g, p.e, p.ink, w * 0.6) }
    const wig = Math.sin(l.clock * 3) * 0.03
    curve(g, [[2.2, 0.8 + wig], [2.29, 0.84 - wig], [2.38, 0.8 + wig], [2.47, 0.85 - wig]])
    paint(g, null, p.ink, 0.1)
    curve(g, [[2.2, 0.8 + wig], [2.29, 0.84 - wig], [2.38, 0.8 + wig], [2.47, 0.85 - wig]])
    paint(g, null, p.d, 0.055)
    for (let i = 0; i < 17; i++) {
      const x = -0.36 + i * 0.29
      if (MOUTHS.some((m) => Math.abs(m - x) < 0.3)) continue
      const q = 0.08 + ((i * 7) % 5) * 0.018
      line(g, p.a, w, [x - 0.05, 0.2 - q], [x, 0.21], [x + 0.02, 0.18 - q * 1.3])
      line(g, p.a, w, [x, 0.21], [x + 0.08, 0.2 - q * 0.8])
    }
    g.save()
    g.beginPath()
    g.rect(-0.6, -1.6, 5.4, 2.82)
    g.clip()
    for (const [k, x] of [MOUTHS[1], MOUTHS[3]].entries()) {
      // Up under the ball, a throw, and down again for the next.
      const t = l.since(s.up[k])
      const rise = s.top[k] - s.up[k]
      const high = k ? -0.4 : -0.52
      const y = t < rise ? lerp(0.82, high, smooth(t / rise)) : lerp(high, 0.82, smooth(ramp01(t, rise + 0.28, rise + 0.95)))
      mole(g, p, x, y + BALL, w, t < rise + 0.3)
    }
    g.restore()
    // The heaps round the holes stand in front of what comes out of them.
    for (const x of MOUTHS) for (const q of [-1, 1]) {
      curve(g, [[x + q * 0.24, 0.12], [x + q * 0.34, 0.06], [x + q * 0.5, 0.14], [x + q * 0.6, 0.26], [x + q * 0.4, 0.3], [x + q * 0.24, 0.26]], true)
      paint(g, soil, p.ink, w * 0.8)
    }
  },
})
/** A mole, from its nose down. */
function mole(g: G, p: Pal, x: number, y: number, w: number, awake: boolean): void {
  frame(g, x, y, 0, () => {
    round(g, -0.2, 0.05, 0.4, 0.8, 0.19)
    paint(g, p.ink, p.ink, w * 0.6)
    // Hands like spades.
    for (const q of [-1, 1]) {
      oval(g, q * 0.21, 0.42, 0.075, 0.12, q * 0.5)
      paint(g, p.skin ?? '#f0b7a4', p.ink, w * 0.7)
    }
    oval(g, 0, 0.27, 0.13, 0.1)
    paint(g, p.skin ?? '#f0b7a4')
    oval(g, 0, 0.22, 0.045, 0.035)
    paint(g, p.b)
    for (const q of [-1, 1]) {
      if (awake) { disc(g, q * 0.09, 0.15, 0.028); paint(g, '#ffffff') } else line(g, '#ffffff', w * 0.45, [q * 0.06, 0.15], [q * 0.12, 0.15])
    }
    // A hat with a lamp on it, for the work.
    g.beginPath()
    g.arc(0, 0.12, 0.2, Math.PI, 0)
    g.closePath()
    paint(g, p.c, p.ink, w * 0.8)
    line(g, p.ink, w * 0.9, [-0.25, 0.12], [0.25, 0.12])
  })
}

/* ------------------------------------------------------------------ the garden: bees */

const OUT = even([[0.3, -0.02], [0.42, -0.42], [0.95, -0.74], [1.75, -0.62], [2.42, -0.92], [2.46, -1.5], [2.02, -1.76], [1.56, -1.46], [1.66, -0.92], [2.3, -0.58], [3.1, -0.78], [3.72, -0.5], [3.86, -0.02]])
const BACK = even([[3.86, -0.02], [4.1, -0.6], [3.8, -1.3], [3.0, -1.7], [2.2, -2.02], [1.2, -1.9], [0.4, -1.3], [0.1, -0.6], [0.3, -0.02]])
const [LIFT, FLY, SET, RETURN] = [0.3, 3.3, 0.3, 2.1]
const ROUND = LIFT + FLY + SET + RETURN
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
    p.wait(LIFT).along((f) => OUT(smooth(f) * 0.35 + f * 0.65), FLY, 60).wait(SET).to(4.5, 0)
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
      curve(g, [[x + lean * 2, 1.44], [x + lean, 0.9], [x, 0.34 + nod]])
      paint(g, null, p.ink, 0.13)
      curve(g, [[x + lean * 2, 1.44], [x + lean, 0.9], [x, 0.34 + nod]])
      paint(g, null, p.a, 0.13 - w * 1.5)
      for (const q of [-1, 1]) {
        g.beginPath()
        g.moveTo(x + lean, 1.0)
        g.quadraticCurveTo(x + q * 0.24, 0.72, x + q * 0.5, 0.92)
        g.quadraticCurveTo(x + q * 0.24, 1.08, x + lean, 1.0)
        paint(g, p.a, p.ink, w * 0.9)
      }
      for (let i = 0; i < 7; i++) {
        const a = (i / 6) * Math.PI
        oval(g, x - Math.cos(a) * 0.34, 0.33 + nod + Math.sin(a) * 0.06, 0.17, 0.1, Math.cos(a) * 0.5)
        paint(g, c, p.ink, w * 0.9)
      }
      oval(g, x, 0.27 + nod, 0.27, 0.085)
      paint(g, p.c, p.ink, w * 0.9)
    }
    for (let i = 0; i < ROUND / l.T; i++) {
      const t = l.since(s.on) + i * l.T
      // Behind it, the way it has come.
      const go = t - LIFT
      if (go > 0 && go < FLY + 0.5) {
        g.save()
        g.setLineDash([0.01, 0.13])
        g.globalAlpha *= 0.55
        g.beginPath()
        for (let n = 0; n <= 18; n++) {
          const q = Math.max(0, Math.min(FLY, go - 0.95 + (n / 18) * 0.8)) / FLY
          const [x, y] = OUT(smooth(q) * 0.35 + q * 0.65)
          n ? g.lineTo(x, y) : g.moveTo(x, y)
        }
        paint(g, null, p.ink, w * 1.1)
        g.restore()
      }
      bee(l, w, t)
    }
  },
})
function bee(l: Live, w: number, t: number): void {
  const { g, pal: p } = l
  const at = (q: number): Pt => {
    if (q < LIFT) return OUT(0)
    if (q < LIFT + FLY) { const f = (q - LIFT) / FLY; return OUT(smooth(f) * 0.35 + f * 0.65) }
    if (q < LIFT + FLY + SET) return OUT(1)
    return BACK(Math.min(1, (q - LIFT - FLY - SET) / RETURN))
  }
  const [x, y] = at(t)
  const [bx] = at(Math.min(ROUND, t + 0.06))
  const [ax] = at(Math.max(0, t - 0.06))
  const loaded = t < LIFT + FLY + SET * 0.6
  const face = loaded ? 1 : -1
  frame(g, x, y - 0.42 + Math.sin(l.clock * 9 + t) * 0.012, Math.max(-0.5, Math.min(0.5, (bx - ax) * 0.5 * face * face)) * (loaded ? 1 : -1) * 0.8, () => {
    g.scale(face, 1)
    // Legs, round the ball.
    if (loaded) for (const q of [-0.13, 0.02, 0.15]) { curve(g, [[q * 0.7, 0.08], [q * 1.5, 0.2], [q * 1.25, 0.34]]); paint(g, null, p.ink, w * 0.7) }
    for (const s of [0, 1]) {
      const flap = Math.sin(l.clock * 47 + s) * 0.35
      g.save()
      g.globalAlpha *= 0.85
      oval(g, -0.06 + s * 0.08, -0.23, 0.1, 0.22, -0.35 + s * 0.5 + flap)
      paint(g, p.e, p.ink, w * 0.6)
      g.restore()
    }
    oval(g, 0, 0, 0.29, 0.18)
    g.save()
    g.fillStyle = p.c
    g.fill()
    g.clip()
    for (const q of [-0.16, -0.02]) rect(g, q - 0.035, -0.3, 0.075, 0.6, p.ink)
    g.restore()
    oval(g, 0, 0, 0.29, 0.18)
    paint(g, null, p.ink, w)
    poly(g, [[-0.28, -0.03], [-0.38, 0.0], [-0.28, 0.04]])
    paint(g, p.ink)
    disc(g, 0.18, -0.05, 0.035)
    paint(g, p.ink)
    for (const q of [0, 0.07]) { curve(g, [[0.2 + q * 0.5, -0.14], [0.26 + q, -0.26], [0.33 + q, -0.27]]); paint(g, null, p.ink, w * 0.6) }
  })
}

/* ------------------------------------------------------------------ the harbour: a whale */

const SPOUT: Pt = [1.52, -0.86]
export const whale: Contraption = contraption<{ in: number; up: number; top: number; off: number; flip: number }>({
  name: 'the whale',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(5, 1)],
  make() {
    const p = new Path().to(0.1, 0.02).to(0.62, 0.16, 1.9)
    const at = p.t
    p.hide(SPOUT[0], SPOUT[1] + 0.1, 0.72)
    const up = p.t
    p.in(SPOUT[0], -2.12, 0.34, 'out')
    const top = p.t
    // It dances on the water a while.
    p.along((f) => [SPOUT[0] + Math.sin(f * TAU * 1.5) * 0.05, -2.12 + (1 - Math.cos(f * TAU * 2)) * 0.05], 0.92, 16)
    const off = p.t
    p.hop(3.98, -0.72, 0.62, 0.1)
    const flip = p.t
    p.hop(4.26, 0, 0.36, 0.42).to(4.5, 0)
    return { path: p, s: { in: at, up, top, off, flip } }
  },
  draw(l, s) {
    const { g, pal: p } = l
    const w = LW(p)
    shelf(g, p, -0.5, 0.06)
    shelf(g, p, 4.2, 4.5)
    const bob = Math.sin(l.clock * Math.PI) * 0.025
    g.save()
    g.translate(0, bob)
    // The water it sends up, as high as the ball is on it.
    const t = l.since(s.up)
    const rise = s.top - s.up
    const stay = s.off - s.up
    const high = t < rise ? 1.26 * (1 - (1 - t / rise) ** 2) : t < stay ? 1.26 : 1.26 * (1 - smooth(ramp01(t, stay, stay + 0.4)))
    if (high > 0.06) {
      const y = SPOUT[1] - high + 0.24
      const wide = 0.1 + Math.sin(l.clock * 22) * 0.012
      const jet = () => {
        g.beginPath()
        g.moveTo(SPOUT[0] - wide, SPOUT[1])
        g.lineTo(SPOUT[0] - wide * 0.8, y)
        g.bezierCurveTo(SPOUT[0] - 0.16, y - 0.22, SPOUT[0] - 0.62, y - 0.18, SPOUT[0] - 0.6, y + 0.2)
        g.bezierCurveTo(SPOUT[0] - 0.42, y + 0.0, SPOUT[0] - 0.3, y + 0.04, SPOUT[0], y + 0.16)
        g.bezierCurveTo(SPOUT[0] + 0.3, y + 0.04, SPOUT[0] + 0.42, y + 0.0, SPOUT[0] + 0.6, y + 0.2)
        g.bezierCurveTo(SPOUT[0] + 0.62, y - 0.18, SPOUT[0] + 0.16, y - 0.22, SPOUT[0] + wide * 0.8, y)
        g.lineTo(SPOUT[0] + wide, SPOUT[1])
        g.closePath()
      }
      jet()
      paint(g, p.foam ?? p.e, p.ink, w)
      for (let i = 0; i < 6; i++) {
        const f = (l.clock * 1.6 + i / 6) % 1
        const q = i & 1 ? 1 : -1
        disc(g, SPOUT[0] + q * (0.62 + f * 0.16 + (i % 3) * 0.06), y + 0.1 + f * f * 0.9, 0.035 * (1 - f * 0.5))
        paint(g, p.foam ?? p.e, p.ink, w * 0.5)
      }
    }
    // The tail goes down as the ball comes to it, and up under it.
    const slap = kick(l.since(s.flip - 0.12), 0.12, 0.3) * 0.16 - kick(l.since(s.flip + 0.02), 0.12, 0.7) * 0.22
    frame(g, 3.1, 0.06, slap, () => {
      curve(g, [[-0.5, -0.5], [0.2, -0.32], [0.62, -0.42], [0.66, -0.62], [0.3, -0.86], [0.24, -1.02], [0.62, -1.0], [0.9, -0.76], [1.2, -0.96], [1.56, -0.9], [1.44, -0.7], [1.06, -0.52], [0.98, -0.2], [0.6, 0.2], [-0.1, 0.56], [-0.6, 0.6]], true)
      paint(g, p.a, p.ink, w)
    })
    curve(g, [[0.16, -0.1], [0.32, -0.5], [0.8, -0.78], [1.52, -0.88], [2.3, -0.74], [3.0, -0.36], [3.3, 0.1], [3.0, 0.6], [2.2, 0.9], [1.2, 0.92], [0.5, 0.74], [0.18, 0.36]], true)
    paint(g, p.a, p.ink, w)
    // Its throat, in pleats.
    curve(g, [[0.22, 0.42], [0.7, 0.4], [1.3, 0.38], [2.0, 0.46], [2.7, 0.7], [2.2, 0.9], [1.2, 0.92], [0.5, 0.74]], true)
    paint(g, p.e, p.ink, w * 0.9)
    for (const y of [0.52, 0.64, 0.76]) { curve(g, [[0.44 + (y - 0.5), y], [1.2, y - 0.02], [2.1 - (y - 0.5), y + 0.05]]); paint(g, null, p.ink, w * 0.55) }
    // The mouth is open while a ball is on its way in.
    const gape = Math.max(smooth(1 - ramp01(l.until(s.in), 0.1, 0.55)), 1 - ramp01(l.since(s.in), 0.02, 0.3))
    if (gape > 0.02) {
      poly(g, [[0.14, 0.02 - gape * 0.26], [1.02, 0.18], [0.2, 0.2 + gape * 0.26]])
      paint(g, p.gum ?? p.b, p.ink, w)
    } else { curve(g, [[0.16, 0.14], [0.6, 0.22], [1.02, 0.18], [1.14, 0.06]]); paint(g, null, p.ink, w) }
    const wink = Math.sin(l.clock * 0.9) > 0.985
    if (wink) line(g, p.ink, w, [1.16, -0.12], [1.32, -0.12])
    else { disc(g, 1.24, -0.12, 0.07); paint(g, '#ffffff', p.ink, w * 0.7); disc(g, 1.22, -0.12, 0.034); paint(g, '#12182a') }
    // A fin, sculling.
    frame(g, 1.72, 0.42, Math.sin(l.clock * Math.PI) * 0.14, () => {
      curve(g, [[-0.14, -0.06], [0.1, -0.06], [0.44, 0.24], [0.52, 0.48], [0.2, 0.4], [-0.08, 0.16]], true)
      paint(g, p.a, p.ink, w)
    })
    g.restore()
  },
  over(l) {
    const { g, pal: p } = l
    const w = LW(p)
    // The sea, in front of it.
    for (const [k, y, alpha] of [[0, 0.86, 0.92], [1, 1.1, 1]] as const) {
      const pts: Pt[] = []
      for (let i = 0; i <= 20; i++) pts.push([-0.4 + (i / 20) * 4.8, y + Math.sin(i * 1.25 + l.clock * (k ? 1.5 : -1.2) + k) * 0.045])
      g.save()
      g.globalAlpha *= alpha
      g.beginPath()
      pts.forEach(([x, q], i) => (i ? g.lineTo(x, q) : g.moveTo(x, q)))
      g.lineTo(4.4, 1.2)
      g.quadraticCurveTo(4.38, 1.44, 4.1, 1.44)
      g.lineTo(-0.1, 1.44)
      g.quadraticCurveTo(-0.38, 1.44, -0.4, 1.2)
      g.closePath()
      paint(g, k ? p.sea ?? p.a : p.shoal ?? p.d, k ? p.ink : null, w * 0.9)
      g.restore()
      if (!k) line(g, p.ink, w * 0.9, [-0.4, 1.2], ...pts, [4.4, 1.2])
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
    line(g, p.ink, w, [2.3, -2.78], [1.58, -1.9])
    // What the lamp throws, going round.
    const a = l.clock * 1.1
    for (const q of [0, Math.PI]) {
      const c = Math.cos(a + q)
      const reach = 1.42 * c
      g.save()
      g.globalAlpha *= 0.12 + 0.34 * Math.abs(c)
      poly(g, [[TOWER, -3.34], [TOWER + reach, -3.34 - 0.3 * Math.abs(c) - 0.04], [TOWER + reach, -3.34 + 0.3 * Math.abs(c) + 0.04]])
      paint(g, p.c)
      g.restore()
    }
    // The stair where it goes round the back, then the tower, then the stair where it comes round the front.
    for (let k = 1; k < TURNS * 2; k += 2) ledge(g, p, w, k / TURNS / 2, false)
    tower(g, p, w)
    rock(g, p, w)
    // It brightens for each one that gets to it.
    const lit = kick(l.since(s.off - 0.15), 0.12, 0.8)
    round(g, 0.68, -3.62, 0.64, 0.6, 0.05)
    paint(g, p.c, p.ink, w)
    g.save()
    g.globalAlpha *= 0.35 + lit * 0.6
    disc(g, TOWER, -3.34, 0.16 + lit * 0.1)
    paint(g, '#ffffff')
    g.restore()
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
      disc(g, b.x, b.y, BALL + 0.12).clip()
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
    top.push([TOWER + (q.x - TOWER) * 1.16, q.y + BALL + 0.02])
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
  for (const [x, y] of [[0.92, -2.42], [1.1, -1.3], [0.94, -0.2]]) { round(g, x - 0.08, y - 0.13, 0.16, 0.26, 0.08); paint(g, p.ink) }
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
const onDeck = (t: number): Pt => {
  const a = pitch(t)
  const [u, v] = [roll(t), -0.86]
  return [KEEL[0] + u * Math.cos(a) - v * Math.sin(a), KEEL[1] + u * Math.sin(a) + v * Math.cos(a)]
}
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
    for (const x of [-0.16, 4.28]) { line(g, p.ink, w * 2.4, [x, 0.24], [x, 1.3]); line(g, p.c, w, [x, 0.26], [x, 1.3]) }
    const t = l.since(s.on)
    frame(g, KEEL[0], KEEL[1] - 0.04 + Math.cos(Math.PI * t) * 0.03, pitch(t), () => {
      // The mast, with everything they have to say on it.
      line(g, p.ink, w * 1.5, [0.62, -0.7], [0.62, -2.9])
      const flags = [p.b, p.c, p.d, p.e, p.b, p.c]
      for (let i = 0; i < 6; i++) {
        const f = (i + 0.5) / 6
        const x = lerp(0.62, 1.5, f)
        const y = lerp(-2.84, -0.9, f) + Math.sin(f * Math.PI) * 0.1
        const flap = Math.sin(l.clock * 5 + i) * 0.03
        poly(g, [[x - 0.09, y - 0.13], [x + 0.1, y + 0.08], [x - 0.12 + flap, y + 0.2]])
        paint(g, flags[i], p.ink, w * 0.6)
      }
      curve(g, [[0.62, -2.88], [1.16, -1.86], [1.58, -0.72]])
      paint(g, null, p.ink, w * 0.7)
      line(g, p.ink, w * 0.7, [0.62, -2.86], [-0.44, -1.72])
      // The house and the funnel, smoking.
      for (let i = 0; i < 4; i++) {
        const f = (l.clock * 0.55 + i / 4) % 1
        g.save()
        g.globalAlpha *= 0.8 * (1 - f)
        disc(g, -0.98 - f * 0.5, -2.06 - f * 0.55, 0.09 + f * 0.15)
        paint(g, p.e, p.ink, w * 0.6)
        g.restore()
      }
      poly(g, [[-1.12, -1.1], [-1.06, -1.96], [-0.76, -1.96], [-0.7, -1.1]])
      paint(g, p.b, p.ink, w)
      poly(g, [[-1.09, -1.62], [-1.06, -1.96], [-0.76, -1.96], [-0.73, -1.62]])
      paint(g, p.ink)
      round(g, -0.64, -1.86, 1.02, 1.1, 0.06)
      paint(g, p.e, p.ink, w)
      rect(g, -0.76, -1.92, 1.26, 0.12, p.b, p.ink, w)
      for (const x of [-0.5, -0.02]) { round(g, x, -1.66, 0.3, 0.32, 0.04); paint(g, p.shoal ?? p.d, p.ink, w * 0.8) }
      // The hull.
      g.beginPath()
      g.moveTo(-1.86, -0.66)
      g.lineTo(1.98, -0.66)
      g.quadraticCurveTo(1.74, 0.16, 1.2, 0.3)
      g.lineTo(-1.3, 0.3)
      g.quadraticCurveTo(-1.76, 0.1, -1.86, -0.66)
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
    p.to(4.5, 0, 3.4, 'out')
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
    const rail = under(way)
    // The trestle: a post every so often, and a brace between each and the next.
    const feet = 0.42
    const posts: Pt[] = []
    for (let x = 0.1; x < 2.7; x += 0.32) posts.push(rail.reduce((m, q) => (Math.abs(q[0] - x) < Math.abs(m[0] - x) ? q : m)))
    posts.forEach(([x, y], i) => {
      line(g, p.ink, w * 0.7, [x, y], [x, feet])
      const after = posts[i + 1]
      if (!after) return
      for (let q = feet; q > Math.min(y, after[1]) + 0.16; q -= 0.42) {
        const up = Math.max(q - 0.42, i & 1 ? y : after[1])
        line(g, p.e, w * 0.7, i & 1 ? [after[0], q] : [x, q], i & 1 ? [x, up] : [after[0], up])
        if (q < feet) line(g, p.e, w * 0.7, [x, q], [after[0], q])
      }
    })
    line(g, p.ink, w, [-0.3, feet], [4.3, feet])
    const ring = (r: number) => { g.beginPath(); g.arc(LOOP[0], LOOP[1], r, 0, TAU) }
    for (const q of [-1, 1]) line(g, p.ink, w, [LOOP[0] + q * 0.9, LOOP[1] - 0.52], [LOOP[0] + q * 1.16, feet])
    const track = (ink: string, lw: number) => {
      line(g, ink, lw, [-0.5, BALL + 0.03], ...rail)
      ring(LOOP[2] + BALL + 0.03)
      paint(g, null, ink, lw)
      line(g, ink, lw, [LOOP[0], BALL + 0.03], [4.5, BALL + 0.03])
    }
    track(p.ink, w * 3)
    track(p.a, w * 1.3)
    // The chain, up the hill.
    for (let i = 0; i < 9; i++) {
      const f = ((i + l.since(s.on) * 1.5) % 9) / 9
      const [x, y] = under([HILL(f * 0.86), HILL(f * 0.86 + 0.02)])[0]
      disc(g, x, y, 0.035)
      paint(g, p.c)
    }
    // Lamps round the loop, running with it.
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU
      const on = (((i + Math.floor(l.clock * 10)) % 5) + 5) % 5 < 2
      disc(g, LOOP[0] + Math.cos(a) * 1.18, LOOP[1] + Math.sin(a) * 1.18, on ? 0.055 : 0.04)
      if (Math.sin(a) * 1.18 + LOOP[1] < feet - 0.05) paint(g, on ? [p.c, p.b, p.d][i % 3] : p.e, p.ink, w * 0.4)
    }
    // And a flag at the top.
    line(g, p.ink, w, [1.7, -1.96], [1.7, -2.42])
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
      return { a, z: Math.sin(a), t, c: [p.b, p.e, p.c, p.d, p.e, p.a][(((i + Math.floor((40 + l.clock - s.on) / l.T) * -1) % HORSES) + HORSES) % HORSES] }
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
      line(g, p.ink, w * 1.6 * size, [x, -1.42 + z * 0.1], [x, 0.62 + z * 0.36])
      line(g, p.c, w * 0.7 * size, [x, -1.42 + z * 0.1], [x, 0.62 + z * 0.36])
      // End on, as it comes round either side.
      frame(g, x, y, 0, () => pony(g, p, c, w / size), size * Math.max(-1, Math.min(1, z / 0.3)), size)
    }
    for (const h of horses) if (h.z < -0.02) horse(h)
    rect(g, MERRY[0] - 0.42, -1.4, 0.84, 1.96, p.c, p.ink, w)
    for (let i = 0; i < 4; i++) {
      const x = MERRY[0] - 0.42 + ((((i / 4 + l.clock * 0.09) % 1) + 1) % 1) * 0.84
      rect(g, x - 0.01, -1.4, Math.min(0.1, MERRY[0] + 0.42 - x), 1.96, p.b)
    }
    rect(g, MERRY[0] - 0.42, -1.4, 0.84, 1.96, null, p.ink, w)
    for (const h of horses) if (h.z >= -0.02) horse(h)
  },
  over(l) {
    const { g, pal: p } = l
    const w = LW(p)
    // The top of it, going round: stripes that come up over one side and go down the other.
    const [cx, brim, tip] = [MERRY[0], -1.5, -2.42]
    const edge = (a: number): Pt => [cx + Math.cos(a) * 2.06, brim + Math.sin(a) * 0.2]
    const N = 14
    const turn = -l.clock * (TAU / HORSES / 2)
    g.beginPath()
    g.moveTo(cx, tip)
    g.quadraticCurveTo(cx - 0.7, -1.86, cx - 2.06, brim)
    g.ellipse(cx, brim, 2.06, 0.2, 0, Math.PI, 0, true)
    g.quadraticCurveTo(cx + 0.7, -1.86, cx, tip)
    g.closePath()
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
      g.quadraticCurveTo(lerp(cx, x0, 0.34), -1.86, x0, y0 + 0.02)
      g.lineTo(x1, y1 + 0.02)
      g.quadraticCurveTo(lerp(cx, x1, 0.34), -1.86, cx, tip)
      g.fillStyle = p.b
      g.fill()
    }
    g.restore()
    paint(g, null, p.ink, w)
    // Scallops round the brim, and a lamp on every one.
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI - (i / 16) * Math.PI
      const [x, y] = edge(a)
      g.beginPath()
      g.arc(x, y + 0.03, 0.14, 0, Math.PI)
      paint(g, i & 1 ? p.a : p.c, p.ink, w * 0.7)
      const on = (i + Math.floor(l.clock * 6)) % 3 === 0
      disc(g, x, y + 0.02, on ? 0.05 : 0.034)
      paint(g, on ? '#ffffff' : p.e, p.ink, w * 0.4)
    }
    line(g, p.ink, w, [cx, tip], [cx, tip - 0.1])
    star(g, cx, tip - 0.14, 0.05, 0.12, 5, -Math.PI / 2)
    paint(g, p.c, p.ink, w * 0.6)
  },
})
/** A wooden horse, at the gallop, with its saddle under the ball. */
function pony(g: G, p: Pal, coat: string, w: number): void {
  const legs: [Pt, Pt, Pt][] = [[[0.24, 0.06], [0.46, 0.12], [0.42, 0.3]], [[0.18, 0.1], [0.34, 0.24], [0.24, 0.38]], [[-0.24, 0.06], [-0.36, 0.22], [-0.5, 0.26]], [[-0.18, 0.1], [-0.2, 0.28], [-0.36, 0.38]]]
  for (const q of legs) line(g, p.ink, 0.11 + w * 1.2, ...q)
  for (const q of legs) line(g, coat, 0.11 - w * 0.4, ...q)
  curve(g, [[-0.34, -0.12], [0.0, -0.13], [0.2, -0.16], [0.36, -0.46], [0.46, -0.52], [0.66, -0.34], [0.62, -0.26], [0.48, -0.3], [0.4, 0.02], [0.2, 0.14], [-0.16, 0.14], [-0.36, 0.08]], true)
  paint(g, coat, p.ink, w)
  curve(g, [[0.36, -0.52], [0.26, -0.42], [0.2, -0.24], [0.12, -0.18], [0.24, -0.16], [0.34, -0.34]], true)
  paint(g, p.ink)
  const tail: Pt[] = [[-0.34, -0.08], [-0.52, -0.1], [-0.56, 0.12], [-0.48, 0.2]]
  curve(g, tail)
  paint(g, null, p.ink, 0.09)
  disc(g, 0.48, -0.4, 0.024)
  paint(g, '#11141f')
  curve(g, [[-0.18, -0.17], [0, -0.09], [0.16, -0.19], [0.14, 0.05], [-0.14, 0.05]], true)
  paint(g, p.a, p.ink, w * 0.8)
}
