import { BALL, Path, TAU, contraption, curve, disc, frame, kick, line, oval, paint, poly, ramp01, rect, round, row, smooth, type Contraption, type G, type Live, type Pal, type Pt } from '../kit'
import { mixHex } from '../../parts'
import { waterHue } from '../../pieces/garden/green'
import { themeOf } from './borrow'
import { LW, turned } from './great'

/**
 * A fourth great work for each of Machine's worlds, so that two of a kind in sight of each other have something
 * different to show: a crankshaft, a pond of frogs, a claw and a flight of locks.
 */

const lerp = (a: number, b: number, f: number): number => a + (b - a) * f
const shelf = (g: G, p: Pal, x0: number, x1: number, y = 0) => line(g, p.ink, LW(p), [x0, y + BALL], [x1, y + BALL])

/* ------------------------------------------------------------------ the workshop: a crankshaft */

const THROWS = 10
const PITCH = 3.9 / (THROWS - 1)
const [FROM, AMP, SHAFT, GUIDE] = [0.05, 0.35, 0.98, 0.5]
/** How far round the crank at `x` is, `t` seconds after a ball came to the first of them: a turn to every two cells. */
const crank = (x: number, t: number): number => (x - FROM - t) * Math.PI
const top = (x: number, t: number): number => BALL - AMP * (1 - Math.cos(crank(x, t)))
/** Where a ball rests on them: on a plate, or on the edges of the two it is between. */
const rests = (x: number, t: number): number => {
  let y = Infinity
  for (let i = 0; i < THROWS; i++) {
    const at = FROM + i * PITCH
    const past = Math.abs(x - at) - PITCH * 0.43
    if (past < BALL) y = Math.min(y, top(at, t) - (past > 0 ? Math.sqrt(BALL * BALL - past * past) : BALL))
  }
  return y
}
/**
 * One shaft with a crank in it for every rod, each a little behind the last. Every rod goes straight up and straight
 * down, and between them they go along: the ball sits in the hollow and is carried to the other end.
 */
export const crankshaft: Contraption = contraption<{ on: number }>({
  name: 'the crankshaft',
  kind: 'crank',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, 1)],
  leans: () => row(5, -1),
  make() {
    const p = new Path().to(FROM, 0)
    const on = p.t
    const long = (THROWS - 1) * PITCH
    p.along((f) => [FROM + f * long, rests(FROM + f * long, f * long)], long, 78).to(4.5, 0)
    return { path: p, s: { on } }
  },
  draw(l, s) {
    const { g, pal: p } = l
    const w = LW(p)
    const t = l.since(s.on)
    shelf(g, p, -0.5, FROM - 0.17)
    shelf(g, p, 4.14, 4.5)
    // What it stands on, and the two bearings.
    line(g, p.ink, w * 1.4, [-0.46, 1.46], [4.46, 1.46])
    for (const x of [-0.26, 4.26]) {
      poly(g, [[x - 0.1, GUIDE], [x + 0.1, GUIDE], [x + 0.16, 1.45], [x - 0.16, 1.45]])
      paint(g, p.b, p.ink, w)
    }
    const xs = Array.from({ length: THROWS }, (_, i) => FROM + i * PITCH)
    // The shaft, end to end, and its cranks: over the shaft as they come this way, and behind it as they go.
    const pin = (x: number) => SHAFT + AMP * Math.cos(crank(x, t))
    const web = (x: number, near: boolean) => {
      if (Math.sin(crank(x, t)) > 0 !== near) return
      const y = pin(x)
      for (const q of [-0.085, 0.085]) { line(g, p.ink, w * 1.9, [x + q, SHAFT], [x + q, y]); line(g, near ? p.a : p.e, w * 0.7, [x + q, SHAFT], [x + q, y]) }
      line(g, p.ink, w * 1.9, [x - 0.085, y], [x + 0.085, y])
    }
    for (const x of xs) web(x, false)
    line(g, p.ink, w * 2.3, [-0.42, SHAFT], [4.42, SHAFT])
    line(g, p.c, w * 0.9, [-0.42, SHAFT], [4.42, SHAFT])
    // The rods, through a guide that keeps them upright.
    for (const x of xs) { line(g, p.ink, w * 1.9, [x, top(x, t) + 0.06], [x, pin(x)]); line(g, p.e, w * 0.7, [x, top(x, t) + 0.06], [x, pin(x)]) }
    for (const x of xs) web(x, true)
    for (const x of xs) { disc(g, x, pin(x), 0.06); paint(g, p.a, p.ink, w * 0.7) }
    round(g, -0.4, GUIDE - 0.05, 4.8, 0.14, 0.05)
    paint(g, p.b, p.ink, w)
    for (const x of [-0.26, ...xs.filter((_, i) => i % 3 === 2).map((x) => x - PITCH / 2), 4.26]) { disc(g, x, GUIDE + 0.02, 0.026); paint(g, p.ink) }
    // A flywheel at either end, edge on, with a mark that comes round on it.
    for (const [x, d] of [[-0.42, 0], [4.42, Math.PI / 2]]) {
      round(g, x - 0.07, SHAFT - 0.33, 0.14, 0.66, 0.05)
      paint(g, p.a, p.ink, w)
      for (let i = 0; i < 3; i++) { const a = crank(0, t) + d + (i / 3) * TAU; if (Math.sin(a) > 0) line(g, p.ink, w * 0.7, [x - 0.06, SHAFT + Math.cos(a) * 0.3], [x + 0.06, SHAFT + Math.cos(a) * 0.3]) }
    }
    for (const [i, x] of xs.entries()) {
      round(g, x - PITCH * 0.43, top(x, t), PITCH * 0.86, 0.11, 0.03)
      paint(g, i % 2 ? p.a : p.e, p.ink, w * 0.8)
    }
  },
})

/* ------------------------------------------------------------------ the garden: frogs */

/** Three mouths, and where each of them gets the ball from. */
const FROGS: { at: Pt; from: Pt }[] = [{ at: [0.76, 0.34], from: [-0.06, 0] }, { at: [2.06, 0.34], from: [1.76, -0.84] }, { at: [3.36, 0.34], from: [3.06, -0.84] }]
const WATER = 0.94
const [DART, REEL, SWALLOW, SPIT] = [0.1, 0.17, 0.58, 0.46]
export const frogs: Contraption = contraption<{ lick: number[]; spit: number[] }>({
  name: 'the frogs',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, 1), ...row(5, -1)],
  make() {
    const p = new Path().to(...FROGS[0].from)
    const lick: number[] = []
    const spit: number[] = []
    FROGS.forEach(({ at, from }, i) => {
      // Straight up and over, and it has all but stopped when the tongue gets there.
      if (i) { const [x, y] = [p.x, p.y]; p.along((f) => [lerp(x, from[0], f), y + (from[1] - y) * (2 * f - f * f)], SPIT, 14) }
      lick.push(p.t)
      p.in(...at, REEL, 'in').wait(SWALLOW, true)
      spit.push(p.t)
    })
    p.hop(4.14, 0, 0.36, 0.34).to(4.5, 0)
    return { path: p, s: { lick, spit } }
  },
  draw(l, s) {
    const { g, pal: p } = l
    const w = LW(p)
    const wet = waterHue(themeOf(p))
    shelf(g, p, -0.5, 0.02)
    shelf(g, p, 4.02, 4.5)
    const wave = (x: number, a = 1) => WATER + 0.02 * a * Math.sin(x * 5 + l.clock * 2.2)
    // The pond, cut through, with the banks it is between.
    const bank = (x0: number, x1: number, dir: number) => {
      curve(g, [[x0, 0.62], [lerp(x0, x1, 0.5), 0.66], [x1, 0.9], [x1 + dir * 0.06, 1.2], [x1 + dir * 0.34, 1.47], [x0, 1.47]], true)
      paint(g, p.soil ?? p.b, p.ink, w)
      for (const [i, y] of [0.6, 0.62, 0.66, 0.74].entries()) { const x = lerp(x0, x1, 0.1 + i * 0.2); line(g, p.a, w, [x - 0.05, y - 0.14], [x, y], [x + 0.02, y - 0.18]); line(g, p.a, w, [x, y], [x + 0.08, y - 0.12]) }
    }
    g.beginPath()
    g.moveTo(0, 1.46)
    for (let x = 0; x <= 4.01; x += 0.1) g.lineTo(x, wave(x))
    g.lineTo(4, 1.46)
    g.closePath()
    paint(g, wet, p.ink, w)
    // Tadpoles: one follows the other about.
    for (const o of [0, 0.34, 1.9]) {
      const a = l.clock * 0.5 + o
      const x = 2 + Math.sin(a) * 1.36
      const face = Math.max(-1, Math.min(1, Math.cos(a) * 7))
      const y = 1.24 + Math.sin(a * 2.3) * 0.07
      curve(g, [[x - face * 0.05, y], [x - face * 0.14, y + Math.sin(l.clock * 13 + o) * 0.03], [x - face * 0.24, y - Math.sin(l.clock * 13 + o) * 0.04]])
      paint(g, null, p.ink, w * 0.8)
      oval(g, x, y, 0.075, 0.055)
      paint(g, p.ink)
    }
    bank(-0.44, 0.1, 1)
    bank(4.44, 3.9, -1)
    FROGS.forEach(({ at: [x, y], from }, i) => {
      const [a, b] = [l.since(s.lick[i]), l.since(s.spit[i])]
      // It goes down as the ball comes to it, and a little again as it is let go.
      const dip = kick(a - REEL, 0.1, 0.5) * 0.045 + kick(b, 0.06, 0.4) * 0.03
      const pad = WATER - 0.03 + dip
      g.save()
      g.lineCap = 'butt'
      curve(g, [[x + 0.02, pad], [x - 0.05, 1.2], [x + 0.03, 1.44]])
      paint(g, null, p.ink, w * 2.3)
      curve(g, [[x + 0.02, pad], [x - 0.05, 1.2], [x + 0.03, 1.44]])
      paint(g, null, p.a, w * 0.9)
      g.restore()
      g.beginPath()
      g.ellipse(x, pad, 0.56, 0.1, 0, 0.42, TAU - 0.1)
      g.lineTo(x + 0.1, pad)
      g.closePath()
      paint(g, p.a, p.ink, w)
      if (i < 2) { const fx = x + 0.67; for (const q of [-0.6, 0.6, -0.25, 0.25, 0]) { oval(g, fx + q * 0.13, WATER - 0.09 + Math.abs(q) * 0.03, 0.05, 0.12, q * 1.5); paint(g, i ? p.c : p.e, p.ink, w * 0.7) } }
      // Open for the ball a tenth of a second before it is there; shut round it; and open again to let it out.
      const reach = l.until(s.lick[i])
      const open = Math.max(reach < DART + 0.06 ? 1 - ramp01(reach, DART, DART + 0.06) : 0, a < REEL ? 1 : 1 - ramp01(a, REEL, REEL + 0.07), b < 0.16 ? 1 - ramp01(b, 0.08, 0.16) : 0, 1 - ramp01(l.until(s.spit[i]), 0, 0.08))
      const full = a > REEL && a < REEL + SWALLOW ? Math.sin(((a - REEL) / SWALLOW) * Math.PI) ** 0.6 : 0
      const croak = Math.max(0, Math.sin(l.clock * 2.1 + i * 2.2)) ** 6 * 0.7 * (1 - open) * (1 - full)
      const blink = kick((l.clock + i * 1.3) % 4.1, 0.07, 0.19)
      frog(l, x, y + dip, w, { open, full, croak, look: watch(l, x, y), coat: i === 1 ? p.c : p.a, blink })
      const tip = reach < DART ? [lerp(from[0], x, reach / DART), lerp(from[1], y, reach / DART)] : a < REEL ? [lerp(from[0], x, (a / REEL) ** 2), lerp(from[1], y, (a / REEL) ** 2)] : null
      if (tip) {
        const mouth: Pt = [x, y + dip + 0.02]
        const show = smooth(ramp01(Math.hypot(x - tip[0], y - tip[1]), 0, 0.23))
        const sag: Pt = [(mouth[0] + tip[0]) / 2, (mouth[1] + tip[1]) / 2 + 0.06 * show]
        curve(g, [mouth, sag, tip as Pt])
        paint(g, null, p.ink, (0.085 + w) * show)
        paint(g, null, '#e8788f', (0.085 - w * 0.3) * show)
        disc(g, tip[0], tip[1], 0.1 * show)
        paint(g, '#e8788f', p.ink, w * 0.7 * show)
      }
    })
  },
  over(l) {
    const { g, pal: p } = l
    // The pond comes up in front of the pads a little.
    g.save()
    g.globalAlpha *= 0.5
    const top = (x: number): Pt => [x, WATER + 0.075 + 0.02 * Math.sin(x * 5 + l.clock * 2.2 + 1)]
    g.beginPath()
    g.moveTo(0.52, 1.433)
    g.bezierCurveTo(0.44, 1.41, 0.24, 1.29, 0.19, 1.2)
    g.lineTo(...top(0.145))
    for (let x = 0.2; x <= 3.81; x += 0.1) g.lineTo(...top(x))
    g.lineTo(...top(3.855))
    g.lineTo(3.81, 1.2)
    g.bezierCurveTo(3.76, 1.29, 3.56, 1.41, 3.48, 1.433)
    g.closePath()
    paint(g, waterHue(themeOf(p)))
    g.restore()
  },
})
/** Pass the gaze between balls as they come and go. */
function watch(l: Live, x: number, y: number): Pt {
  let u = 0, v = 0, weight = 0
  l.near(0.6, 0.6, ([bx, by]) => {
    const [dx, dy] = [bx - x, by - y + 0.24]
    const d = Math.hypot(dx, dy)
    const pull = (1 - smooth(ramp01(d, 0.9, 2.1))) / (0.12 + d * d)
    u += dx * pull
    v += dy * pull
    weight += Math.max(d, 0.2) * pull
  })
  return [u / Math.max(weight, 0.5), v / Math.max(weight, 0.5)]
}
interface Mood { open: number; full: number; croak: number; look: Pt; coat: string; blink: number }
/** A frog, from in front, by the middle of its mouth. */
function frog({ g, pal: p }: Live, x: number, y: number, w: number, m: Mood): void {
  const { open, full, croak } = m
  frame(g, x, y, 0, () => {
    // Knees, and what it sits on.
    for (const q of [-1, 1]) {
      oval(g, q * 0.36, 0.33, 0.13, 0.2, q * 0.42)
      paint(g, m.coat, p.ink, w)
      curve(g, [[q * 0.24, 0.52], [q * 0.38, 0.5], [q * 0.52, 0.55]])
      paint(g, null, p.ink, w * 2)
      curve(g, [[q * 0.25, 0.52], [q * 0.38, 0.5], [q * 0.51, 0.55]])
      paint(g, null, m.coat, w * 0.8)
    }
    // All one shape: a wide head on a wide body, wider still with something in it.
    const fat = 1 + full * 0.34
    g.beginPath()
    g.moveTo(0, -0.21 - open * 0.05)
    g.bezierCurveTo(0.24 * fat, -0.24 - open * 0.05, 0.42 * fat, -0.08, 0.38 * fat, 0.06)
    g.bezierCurveTo(0.36 * fat, 0.16, 0.34, 0.18, 0.34, 0.3)
    g.bezierCurveTo(0.34, 0.52, 0.2, 0.57, 0, 0.57)
    g.bezierCurveTo(-0.2, 0.57, -0.34, 0.52, -0.34, 0.3)
    g.bezierCurveTo(-0.34, 0.18, -0.36 * fat, 0.16, -0.38 * fat, 0.06)
    g.bezierCurveTo(-0.42 * fat, -0.08, -0.24 * fat, -0.24 - open * 0.05, 0, -0.21 - open * 0.05)
    g.closePath()
    paint(g, m.coat, p.ink, w)
    // Keep the pale patch inside the belly, even at the fullest part of a swallow.
    const bag = 0.17 + croak * 0.05 + full * 0.04
    oval(g, 0, 0.24 + bag * 0.35, 0.2 + croak * 0.08 + full * 0.065, bag)
    paint(g, p.e)
    for (const q of [-1, 1]) {
      // Hands in front of it.
      curve(g, [[q * 0.24, 0.26], [q * 0.2, 0.42], [q * 0.17, 0.55]])
      paint(g, null, p.ink, w * 2.6)
      curve(g, [[q * 0.24, 0.26], [q * 0.2, 0.42], [q * 0.17, 0.545]])
      paint(g, null, m.coat, w * 1.2)
      for (const d of [-0.07, 0, 0.07]) line(g, p.ink, w * 0.9, [q * 0.17, 0.55], [q * 0.17 + d, 0.59])
      const up = -0.25 - open * 0.05
      disc(g, q * 0.21, up, 0.125)
      paint(g, m.coat, p.ink, w)
      const lid = 1 - m.blink
      oval(g, q * 0.21, up, 0.085, 0.085 * lid)
      paint(g, '#ffffff', p.ink, w * (0.5 + 0.3 * m.blink))
      oval(g, q * 0.21 + m.look[0] * 0.023, up + m.look[1] * 0.03 * lid, 0.046, 0.036 * lid)
      paint(g, '#15161c')
    }
    const half = lerp(0.27 * fat, 0.23, open)
    const corner = lerp(-0.01, 0.02, open)
    const lip = lerp(0.1, 0.23, open)
    g.beginPath()
    g.moveTo(-half, corner)
    g.bezierCurveTo(-lip, lerp(0.09, 0.24, open), lip, lerp(0.09, 0.24, open), half, corner)
    g.bezierCurveTo(lip, lerp(0.09, -0.2, open), -lip, lerp(0.09, -0.2, open), -half, corner)
    g.closePath()
    paint(g, '#7c2438', p.ink, w * 0.9)
    for (const q of [-0.045, 0.045]) { disc(g, q, -0.12 - open * 0.08, 0.012); paint(g, p.ink) }
  })
}

/* ------------------------------------------------------------------ the midway: the claw */

const RAIL = -1.92
/** Down for one and away with it, and back empty: one claw does the first half of the way, and one the second, which waits for the first to be out of its way. */
const CLAWS = [{ from: 0.72, to: 1.72, wait: 0.16 }, { from: 2.2, to: 3.36, wait: 0.36 }]
const [GRIP, HAUL, CARRY, HOME] = [0.14, 0.36, 0.44, 0.46]
const HELD = -1.02
const LAP: Pt[] = [[0.72, 0.3], [2.06, 0.3]]
export const claw: Contraption = contraption<{ grab: number[]; land: number }>({
  name: 'the claw',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, 1), ...row(5, -1), ...row(5, -2)],
  make() {
    const p = new Path().to(0.12, 0).hop(...LAP[0], 0.3, 0.14)
    const grab: number[] = []
    CLAWS.forEach((c, i) => {
      p.wait(0.12)
      grab.push(p.t)
      const swing = (f: number): Pt => { const [x, y] = hangs(c, GRIP + HAUL + f * CARRY); return [x, y] }
      p.wait(GRIP).in(c.from, HELD, HAUL, 'inout').along(swing, CARRY, 18)
      // Let go of on the move: it lands a little further on, and bounces.
      if (i) p.hop(3.46, 0, 0.3, 0.02).hop(3.8, 0, 0.18, 0.05)
      else p.hop(1.96, LAP[1][1], 0.32, 0.02).hop(CLAWS[1].from, LAP[1][1], 0.24, 0.16)
    })
    const land = p.t
    p.to(4.5, 0)
    return { path: p, s: { grab, land } }
  },
  draw(l, s) {
    const { g, pal: p } = l
    const w = LW(p)
    // The case: glass, a floor full of prizes, and a hole to drop things down.
    rect(g, 0.06, -2.06, 3.88, 2.94, p.e, p.ink, w)
    g.save()
    g.beginPath()
    g.rect(0.06, -2.06, 3.88, 2.94)
    g.clip()
    // Behind, what nobody has ever won.
    plush(g, p, 'bear', 1.3, 0.93, 0.82, p.d, w)
    plush(g, p, 'star', 0.33, 0.88, 0.7, p.c, w)
    plush(g, p, 'duck', 2.52, 0.88, 0.8, p.c, w)
    plush(g, p, 'bun', 0.98, 0.93, 0.56, p.b, w)
    plush(g, p, 'star', 2.36, 0.88, 0.5, p.a, w)
    g.restore()
    // The two that the balls come down on, who get used to it.
    LAP.forEach(([x, y], i) => {
      const rest = i ? 0.36 : 0.12
      const land = s.grab[i] - rest
      const give = kick(l.since(land), 0.07, 0.42) * 0.075
      // The ears fold out of the way of the ball and come up as the claw lifts it.
      const duck = 1 - smooth(Math.min(ramp01(l.until(land), 0, 0.24), ramp01(l.since(land) - rest, GRIP, GRIP + HAUL)))
      frame(g, x, y + BALL + 0.49 + duck * 0.07, 0, () => plush(g, p, i ? 'bun' : 'bear', 0, 0, 0.86, i ? p.d : p.a, w, duck), 1 + give, 1 - give)
    })
    // The chute, with a flap at the foot of it.
    rect(g, 2.98, 0.2, 0.96, 0.68, p.ground, p.ink, w)
    for (let i = 0; i < 3; i++) { const f = (l.clock * 1.2 + i / 3) % 1; g.save(); g.globalAlpha *= Math.sin(f * Math.PI); line(g, p.c, w * 1.2, [3.22 + f * 0.3, 0.42], [3.34 + f * 0.3, 0.54], [3.22 + f * 0.3, 0.66]); g.restore() }
    rect(g, 2.9, -0.3, 0.16, 1.18, p.b, p.ink, w)
    // Below it, the works: a slot, a stick, and a button that everybody hits.
    rect(g, -0.02, 0.84, 4.04, 0.62, p.b, p.ink, w)
    for (const x of [0.32, 0.44]) line(g, p.ink, w * 0.8, [x, 1.0], [x, 1.26])
    round(g, 0.62, 1.0, 0.3, 0.26, 0.04)
    paint(g, p.e, p.ink, w * 0.8)
    const lean = Math.sin(Math.PI * l.since(s.grab[0])) * 0.3
    line(g, p.ink, w * 1.6, [2.0, 1.2], [2.0 + lean * 0.3, 0.98])
    disc(g, 2.0 + lean * 0.3, 0.96, 0.085)
    paint(g, p.a, p.ink, w * 0.8)
    oval(g, 2.0, 1.22, 0.17, 0.05)
    paint(g, p.ink)
    const press = kick(l.since(s.grab[0]), 0.05, 0.3)
    oval(g, 2.6, 1.2 - 0.03 * (1 - press), 0.14, 0.08)
    paint(g, p.c, p.ink, w * 0.8)
    // The rail they run on, and the lamps along the top.
    line(g, p.ink, w * 2.6, [0.1, RAIL], [3.9, RAIL])
    line(g, p.e, w * 0.9, [0.1, RAIL], [3.9, RAIL])
    // The way in and the way out are through the frame: the balls go over the lower half of it, and under the upper.
    for (const x of [0.02, 3.98]) {
      rect(g, x - 0.075, -0.26, 0.15, 0.46, p.e)
      rect(g, x - 0.06, 0.2, 0.12, 0.66, p.b, p.ink, w)
    }
    shelf(g, p, -0.5, 0.11)
    shelf(g, p, 3.89, 4.5)
  },
  over(l, s) {
    const { g, pal: p } = l
    const w = LW(p)
    CLAWS.forEach((c, i) => {
      const t = l.since(s.grab[i])
      const [x, y, open, a] = hangs(c, t)
      const cart = cartAt(c, t)
      // A cart, a cable, and two fingers with a will of their own.
      line(g, p.ink, w * 0.8, [cart, RAIL], [x - Math.sin(a) * 0.4, y - Math.cos(a) * 0.4])
      round(g, cart - 0.2, RAIL - 0.09, 0.4, 0.2, 0.05)
      paint(g, p.a, p.ink, w)
      frame(g, x, y, -a, () => {
        for (const q of [-1, 1]) {
          const [kx, tx] = [0.2 + open * 0.13, 0.1 + open * 0.24]
          for (const [ink, lw] of [[p.ink, 0.075 + w], [p.c, 0.075 - w * 0.4]] as const) line(g, ink, lw, [q * 0.06, -0.3], [q * kx, -0.13], [q * (kx + 0.035), 0.04], [q * tx, 0.21 - open * 0.03])
        }
        round(g, -0.14, -0.42, 0.28, 0.17, 0.05)
        paint(g, p.c, p.ink, w)
      })
    })
    // The chute's lip.
    line(g, p.ink, w, [2.94, 0.86], [3.96, 0.86])
    rect(g, -0.02, -2.42, 4.04, 0.42, p.b, p.ink, w)
    for (let i = 0; i < 13; i++) {
      const on = (((i - Math.floor(l.clock * 5)) % 3) + 3) % 3 === 0
      disc(g, 0.17 + i * 0.305, -2.21, on ? 0.075 : 0.055)
      paint(g, on ? '#ffffff' : [p.a, p.c, p.d][i % 3], p.ink, w * 0.6)
    }
    for (const x of [0.02, 3.98]) { rect(g, x - 0.06, -2.02, 0.12, 1.76, p.b, p.ink, w); line(g, p.ink, w, [x - 0.09, -0.26], [x + 0.09, -0.26]) }
  },
})
type Rig = (typeof CLAWS)[number]
/** Where a claw's cart is `t` seconds after it shut. */
function cartAt(c: Rig, t: number): number {
  const go = GRIP + HAUL
  const back = go + CARRY + c.wait
  return t < back ? lerp(c.from, c.to, smooth(ramp01(t, go, go + CARRY))) : lerp(c.to, c.from, smooth(ramp01(t, back, back + HOME)))
}
/** The claw on the end of its cable: where a ball in it is, how far open it is, and how it swings. */
function hangs(c: Rig, t: number): [number, number, number, number] {
  const go = GRIP + HAUL
  const off = go + CARRY
  const down = Math.min(1.64, off + c.wait + HOME)
  // It lags behind the cart as that starts, and goes on past as it stops.
  const lag = (cartAt(c, t - 0.07) - cartAt(c, t)) * 0.9
  const open = t < GRIP ? 1 - smooth(t / GRIP) : t < off ? 0 : smooth(ramp01(t, off, off + 0.09))
  const low = 0.3
  const y = t < GRIP ? low : t < go ? lerp(low, HELD, smooth((t - GRIP) / HAUL)) : t < down ? HELD : lerp(HELD, low, smooth(ramp01(t, down, 2)))
  return [cartAt(c, t) + lag, y, open, lag * 0.8]
}
/** Something stuffed, sitting on its own foot. */
function plush(g: G, p: Pal, kind: 'bear' | 'bun' | 'duck' | 'star', x: number, y: number, k: number, coat: string, w: number, duck = 0): void {
  const eyes = (d: number, up: number) => { for (const q of [-d, d]) { disc(g, q, up, 0.026); paint(g, '#15131f') } }
  frame(g, x, y, 0, () => {
    const lw = w / k
    if (kind === 'star') {
      const pts: Pt[] = []
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * TAU; const r = i % 2 ? 0.17 : 0.36; pts.push([Math.cos(a) * r, -0.32 + Math.sin(a) * r]) }
      curve(g, pts, true)
      paint(g, coat, p.ink, lw)
      eyes(0.07, -0.34)
      return
    }
    if (kind === 'duck') {
      curve(g, [[-0.36, -0.2], [-0.22, -0.02], [0.18, 0], [0.36, -0.14], [0.26, -0.3], [0, -0.28], [-0.2, -0.24]], true)
      paint(g, coat, p.ink, lw)
      disc(g, 0.16, -0.42, 0.19)
      paint(g, coat, p.ink, lw)
      poly(g, [[0.32, -0.44], [0.5, -0.38], [0.32, -0.33]])
      paint(g, p.a, p.ink, lw * 0.8)
      disc(g, 0.2, -0.46, 0.028)
      paint(g, '#15131f')
      return
    }
    // Sat down, with its feet out in front.
    oval(g, 0, -0.19, 0.25, 0.22)
    paint(g, coat, p.ink, lw)
    for (const q of [-1, 1]) {
      if (kind === 'bun') {
        const a = 0.16 + duck * 1.12
        oval(g, q * (0.09 + 0.17 * Math.sin(a)), -0.54 - 0.17 * Math.cos(a), 0.062, 0.2, q * a)
      } else disc(g, q * (0.17 + 0.026 * duck), -0.6 + 0.05 * duck, 0.085)
      paint(g, coat, p.ink, lw)
      oval(g, q * 0.24, -0.05, 0.1, 0.085)
      paint(g, coat, p.ink, lw)
    }
    disc(g, 0, -0.45, 0.21)
    paint(g, coat, p.ink, lw)
    oval(g, 0, -0.39, 0.09, 0.065)
    paint(g, '#fff6e6')
    disc(g, 0, -0.415, 0.024)
    paint(g, '#15131f')
    eyes(0.09, -0.48)
  }, k, k)
}

/* ------------------------------------------------------------------ the harbour: a flight of locks */

const RISE = 2 / 3
/** How high a ball floats: the water comes this far below the middle of it. */
const FLOAT = 0.07
const [FILL, PASS, DRAIN] = [0.65, 0.55, 0.4]
/** From the middle of one chamber to the middle of the next. */
const STEP_UP = 0.03 + FILL + PASS
/** How full the `k`th chamber is, from 0 to 1, `t` seconds after a ball got to the middle of it. */
const fill = (t: number): number => (t < 1 ? smooth(ramp01(t, 0.03, 0.03 + FILL)) : 1 - smooth(ramp01(t, 1.13, 1.13 + DRAIN)))
/** How far up the gate it came in by is, on the same clock. */
const lifted = (t: number): number => smooth(ramp01(t, 1.5, 1.62)) * (1 - smooth(ramp01(t, 1.8, 1.94)))
const CHAMBERS = 3
/** What a chamber has under a ball at the foot of it, and how high a gate has to go to let one by. */
const [DEEP, UP] = [0.37, 0.58]
/**
 * Up two storeys by water and nothing else. A ball floats into a chamber at the foot of it, the gate comes down behind,
 * the water is let in, and the gate goes up on the next one, which has just been let down to meet it.
 */
export const locks: Contraption = contraption<{ in: number[] }>({
  name: 'the flight of locks',
  big: true,
  firm: true,
  on: ['RRURURR'],
  clear: () => [...row(4, 1), [2, 0], [3, 0], [3, -1], [0, -1], [1, -2]],
  make() {
    const p = new Path().in(-0.26, 0, 0.3, 'out')
    const at: number[] = []
    for (let k = 0; k < CHAMBERS; k++) {
      const [x, y] = [p.x, p.y]
      p.along((f) => [lerp(x, k + 0.5, smooth(f)), y], PASS, 14)
      at.push(p.t)
      p.wait(0.03).along((f) => [k + 0.5, y - RISE * smooth(f)], FILL, 16)
    }
    p.in(2.72, -2, 0.2, 'in').to(3.5, -2, 2.2)
    return { path: p, s: { in: at } }
  },
  draw(l, s) {
    const { g, pal: p } = l
    const w = LW(p)
    const floor = (k: number) => DEEP - k * RISE
    // The hill it is built up, of stone.
    g.beginPath()
    g.moveTo(-0.46, DEEP)
    g.lineTo(1.06, floor(0))
    for (let k = 1; k <= CHAMBERS; k++) { g.lineTo(k - 0.06, floor(k - 1)); g.lineTo(k - 0.06, floor(k)); g.lineTo(k + 1, floor(k)) }
    g.lineTo(3.46, floor(3))
    g.lineTo(3.46, 1.44)
    g.lineTo(-0.46, 1.44)
    g.closePath()
    g.save()
    g.fillStyle = p.e
    g.fill()
    g.clip()
    for (let r = 0; r < 16; r++) {
      const y = 1.44 - r * 0.24
      line(g, p.ink, w * 0.35, [-0.5, y], [3.5, y])
      for (let x = -0.4 + (r % 2) * 0.25; x < 3.5; x += 0.5) if ((r * 7 + Math.round(x * 4) * 3) % 5 < 3) line(g, p.ink, w * 0.35, [x, y], [x, y - 0.24])
    }
    g.restore()
    // The culverts, running whenever the chamber over one is.
    for (let k = 0; k < CHAMBERS; k++) {
      const t = l.since(s.in[k])
      const [x, y] = [k + 0.5, floor(k) + 0.5]
      const mouth = () => { g.beginPath(); g.arc(x, y, 0.2, Math.PI, 0); g.lineTo(x + 0.2, y + 0.2); g.lineTo(x - 0.2, y + 0.2); g.closePath() }
      mouth()
      paint(g, p.deep, p.ink, w)
      const runs = Math.max(kick(t, 0.12, FILL + 0.1), kick(t - 1.13, 0.1, DRAIN + 0.15))
      if (runs > 0.03) {
        g.save()
        mouth()
        g.clip()
        rect(g, x - 0.2, y + 0.2 - 0.3 * runs, 0.4, 0.32, wet(p))
        for (let i = 0; i < 3; i++) { const f = (l.clock * 2.4 + i / 3) % 1; line(g, p.e, w * 0.7, [x - 0.2 + f * 0.4, y + 0.16 - 0.2 * runs * (i / 3)], [x - 0.08 + f * 0.4, y + 0.16 - 0.2 * runs * (i / 3)]) }
        g.restore()
      }
      for (let i = 0; i < 5; i++) { const a = Math.PI + ((i + 0.5) / 5) * Math.PI; line(g, p.ink, w * 0.6, [x + Math.cos(a) * 0.2, y + Math.sin(a) * 0.2], [x + Math.cos(a) * 0.3, y + Math.sin(a) * 0.3]) }
      g.beginPath()
      g.arc(x, y, 0.31, Math.PI, 0)
      paint(g, null, p.ink, w * 0.7)
    }
    // What the gates run in, and the water in front of that.
    const heads = Array.from({ length: CHAMBERS + 1 }, (_, k) => floor(k) - gate(l, s, k)[1] - (k === 1 ? 0 : 0.2))
    heads.forEach((head, k) => {
      line(g, p.ink, w * 2.6, [k, floor(k) - w * 0.9], [k, head])
      line(g, p.e, w * 0.9, [k, floor(k) - w * 0.9], [k, head])
    })
    water(l, s)
    paint(g, wet(p))
    for (let k = -1; k <= CHAMBERS; k++) { g.beginPath(); surface(l, s, k); paint(g, null, p.ink, w * 0.8) }
    // The outline over it: steps, and the coping along every one.
    line(g, p.ink, w, [-0.46, FLOAT + 0.014], [-0.46, DEEP], [0.94, floor(0)], [0.94, floor(1)], [1.94, floor(1)], [1.94, floor(2)], [2.94, floor(2)], [2.94, floor(3)], [3.46, floor(3)])
    line(g, p.ink, w, [-0.46, DEEP], [-0.46, 1.44], [3.46, 1.44], [3.46, floor(3) - DEEP + FLOAT + 0.014])
    shelf(g, p, -0.5, -0.47)
    // The gates, and the wheels that lift them.
    for (let k = 0; k <= CHAMBERS; k++) {
      const [up, deep] = gate(l, s, k)
      const [y, head] = [floor(k), heads[k]]
      rect(g, k - 0.075, y - deep - up * UP, 0.15, deep, p.b, p.ink, w)
      for (let q = 0.14; q < deep - 0.06; q += 0.2) line(g, p.ink, w * 0.6, [k - 0.075, y - q - up * UP], [k + 0.075, y - q - up * UP])
      if (k === 1) { gull(g, p, k, y - deep - up * UP, w, l.clock, kick(l.since(s.in[1] + 1.44), 0.14, 0.62)); continue }
      frame(g, k, head, up * 2.6, () => {
        for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; line(g, p.ink, w * 1.6, [Math.cos(a) * 0.14, Math.sin(a) * 0.14], [Math.cos(a) * 0.19, Math.sin(a) * 0.19]) }
        disc(g, 0, 0, 0.15)
        paint(g, p.c, p.ink, w)
        for (let i = 0; i < 2; i++) { const a = (i / 2) * Math.PI; line(g, p.ink, w * 0.7, [Math.cos(a) * -0.11, Math.sin(a) * -0.11], [Math.cos(a) * 0.11, Math.sin(a) * 0.11]) }
      })
    }
  },
  over(l, s) {
    const { g, pal: p } = l
    // As much of a ball as is under water.
    l.near(0.2, 0.2, (b) => {
      g.save()
      disc(g, ...b, BALL + 0.017)
      g.clip()
      water(l, s)
      g.globalAlpha *= 0.62
      paint(g, wet(p))
      g.restore()
    })
  },
})
/** How far up the gate before the `k`th chamber is, and how much of it there is. */
function gate(l: Live, s: { in: number[] }, k: number): [number, number] {
  return [lifted(k < CHAMBERS ? l.since(s.in[k]) : l.since(s.in[k - 1] + STEP_UP)), k < CHAMBERS ? RISE + DEEP + 0.03 : DEEP + 0.03]
}
const wet = (p: Pal): string => mixHex(p.shoal ?? p.a, p.d, 0.62)
const sill = (k: number): number => DEEP - Math.max(0, Math.min(CHAMBERS, k)) * RISE
/** The top of the water in the `k`th chamber, and whether it is over the sill of the next. There is a little before the first and after the last. */
function surface({ g, clock, since }: Live, s: { in: number[] }, k: number): boolean {
  const y = FLOAT - RISE * (k < 0 ? 0 : k < CHAMBERS ? k + fill(since(s.in[k])) : CHAMBERS)
  const over = y < sill(k + 1)
  const [x0, x1] = [Math.max(-0.46, k - 0.02), Math.min(3.46, over ? k + 1.02 : k + 0.94)]
  for (let i = 0; i <= 14; i++) { const x = lerp(x0, x1, i / 14); g.lineTo(x, y + Math.sin(x * 9 + clock * 2.6) * 0.014) }
  return over
}
/** All of it at once, so that it is one water where a gate is up. */
function water(l: Live, s: { in: number[] }): void {
  const { g } = l
  g.beginPath()
  for (let k = -1; k <= CHAMBERS; k++) {
    g.moveTo(Math.max(-0.46, k - 0.02), sill(k))
    if (surface(l, s, k)) for (const x of [1.02, 0.94]) g.lineTo(Math.min(3.46, k + x), sill(k + 1))
    g.lineTo(Math.min(3.46, k + 0.94), sill(k))
    g.closePath()
  }
}
/** It has the best seat in the place, and has to put its wings out whenever that goes up or down. It looks the other way first, and then turns. */
function gull(g: G, p: Pal, x: number, y: number, w: number, clock: number, out: number): void {
  const about = (t: number) => Math.max(-1, Math.min(1, (0.3 - Math.sin(t * 0.7)) / 0.14))
  const [a, look] = [about(clock), about(clock + 0.22)]
  const near = a < 0 ? -1 : 1
  const spread: Pt[] = [[0.34, -0.5], [0.24, -0.26], [0.05, -0.18], [0.1, -0.34]]
  const wing = (s: 1 | -1) => {
    // Shut, along its back. Out, to either side of it when it faces us, and one behind the other from the side.
    const shut = turned(a, [[0.3, -0.17], [0.12, -0.12], [0.0, -0.17], [0.08, -0.24]], [[0.12, -0.12], [0.07, -0.11], [0.05, -0.2], [0.09, -0.24]]).map(([u, v]): Pt => [s < 0 ? u * (1 - 2 * (1 - Math.abs(a))) : u, v])
    const open = s === near ? turned(a, spread, spread) : turned(a, [[0.2, -0.52], [0.1, -0.3], [-0.02, -0.2], [0, -0.36]], spread.map(([u, v]): Pt => [-u, v]))
    // The far one is shut while it goes round from the one place to the other.
    const f = s === near ? out : out * smooth(Math.min(1, Math.abs(Math.abs(a) - 0.6) / 0.4))
    curve(g, shut.map(([u, v], i): Pt => [lerp(u, open[i][0], f), lerp(v, open[i][1], f)]), true)
    paint(g, p.d, p.ink, w * 0.7)
  }
  frame(g, x, y, 0, () => {
    for (const q of [-0.035, 0.035]) line(g, p.c, w * 0.8, [q, -0.1], [q, 0])
    wing(near < 0 ? 1 : -1)
    const side: Pt[] = [[0.24, -0.16], [0.08, -0.08], [-0.1, -0.1], [-0.17, -0.2], [-0.15, -0.34], [-0.06, -0.38], [0.0, -0.27], [0.1, -0.24]]
    const front: Pt[] = [[0.1, -0.2], [0.05, -0.08], [-0.05, -0.08], [-0.1, -0.2], [-0.075, -0.3], [-0.035, -0.385], [0.035, -0.385], [0.075, -0.3]]
    curve(g, turned(a, side, front), true)
    paint(g, '#ffffff', p.ink, w * 0.8)
    // Its face goes round its head.
    const face = (at: Pt[], ahead: Pt[]) => turned(look, at, ahead).map(([u, v]): Pt => [u - a * 0.1, v])
    for (const [u, v] of [...face([[-0.005, -0.315]], [[-0.035, -0.325]]), ...(Math.abs(look) < 0.6 ? face([[0.05, -0.315]], [[0.035, -0.325]]) : [])]) { disc(g, u, v, 0.017); paint(g, '#15161c') }
    poly(g, face([[-0.06, -0.33], [-0.17, -0.29], [-0.05, -0.28]], [[-0.03, -0.3], [0, -0.24], [0.03, -0.3]]))
    paint(g, p.c, p.ink, w * 0.5)
    wing(near)
  })
}
