import { BALL, contraption, curve, disc, frame, kick, line, oval, paint, Path, poly, ramp01, rect, row, smooth, TAU, type Contraption, type G, type Live, type Pt } from '../kit'
import { shuttle } from '../figures'

/**
 * The great works that came last, to the worlds that had one fewer than the others. Every one of them is something the
 * school it is in really did make, or as good as: Klee's birds on a crank, Calder's universe with a motor in it, and a
 * house in Utrecht where the walls go sideways.
 */

const lerp = (a: number, b: number, f: number): number => a + (b - a) * f

/* ------------------------------------------------------------------ the poster: the twittering machine */

const PERCH = [0.62, 1.54, 2.46, 3.38]
const [AXLE, THROW, BUTT] = [1.03, 0.2, -0.04]
/** Four birds on one wire, a quarter of a turn apart: whichever is up has the ball. */
const perched = (k: number, t: number): number => AXLE - THROW * Math.cos(Math.PI * (t - k * 0.5 - 0.05))
export const twitter: Contraption = contraption<{ on: number }>({
  name: 'the twittering machine',
  kind: 'crank',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, 1), ...row(5, -1)],
  make() {
    const p = new Path().to(0.12, 0).hop(PERCH[0], BUTT, 0.3, 0.1)
    const on = p.t
    for (let k = 1; k < 4; k++) p.hop(PERCH[k], BUTT, 0.5, 0.52)
    p.hop(4.2, 0, 0.42, 0.34).to(4.5, 0)
    return { path: p, s: { on } }
  },
  draw(l, s) {
    const { g, pal } = l
    const t = l.since(s.on)
    const ink = pal.ink
    // Washes, that have run a little.
    for (const [x, y, r, c, a] of [[1.2, 0.0, 1.5, pal.blush, 0.95], [3.1, 0.1, 1.5, pal.sand, 0.9], [2.1, 0.9, 1.2, pal.grey, 0.4]] as const) {
      const w = g.createRadialGradient(x, y, 0.1, x, y, r)
      w.addColorStop(0, c)
      w.addColorStop(0.62, `${c}b0`)
      w.addColorStop(1, `${c}00`)
      g.save()
      g.globalAlpha *= a
      g.fillStyle = w
      g.fillRect(x - r, Math.max(-1.45, y - r), r * 2, Math.min(1.46, y + r) - Math.max(-1.45, y - r))
      g.restore()
    }
    line(g, ink, 0.055, [-0.5, 0.23], [0.2, 0.23])
    line(g, ink, 0.055, [4.1, 0.23], [4.5, 0.23])
    // The pit, and the posts at either end of it.
    poly(g, [[0.32, 1.28], [3.7, 1.28], [3.98, 1.46], [0.04, 1.46]])
    paint(g, pal.red)
    poly(g, [[0.52, 1.32], [3.5, 1.32], [3.66, 1.42], [0.36, 1.42]])
    paint(g, ink)
    for (const x of [0.16, 3.86]) { line(g, ink, 0.045, [x, 0.7], [x, 1.44]); line(g, ink, 0.03, [x - 0.09, AXLE - 0.14], [x, AXLE], [x + 0.09, AXLE - 0.14]) }
    // One wire, bent four times, with a handle on the end.
    const turn = Math.PI * (t - 0.05)
    const wire: Pt[] = [[0.02, AXLE]]
    PERCH.forEach((x, k) => { const y = perched(k, t); wire.push([x - 0.26, AXLE], [x - 0.15, lerp(AXLE, y, 0.8)], [x - 0.06, y], [x + 0.06, y], [x + 0.15, lerp(AXLE, y, 0.8)], [x + 0.26, AXLE]) })
    wire.push([3.96, AXLE])
    curve(g, wire)
    paint(g, null, ink, 0.04)
    const grip = AXLE - Math.cos(turn) * 0.24
    line(g, ink, 0.045, [3.94, AXLE], [4.08, AXLE], [4.08, grip], [4.2, grip])
    rect(g, 4.18, grip - 0.055, 0.22, 0.11, pal.red)
    PERCH.forEach((x, k) => bird(l, x, perched(k, t), k, l.since(s.on + k * 0.5)))
  },
})
/** One of the four, by its feet: a shape, a round head, and a tongue of its own. `t` seconds since it had the ball. */
function bird({ g, pal, clock }: Live, x: number, y: number, k: number, t: number): void {
  const ink = pal.ink
  const hit = kick(t, 0.05, 0.34)
  const sing = Math.max(0.2, 1 - ramp01(t, 0.1, 0.75), Math.sin(clock * 9 + k * 2) * 0.3 + 0.2)
  const nod = hit * 0.05
  frame(g, x, y, 0, () => {
    // Two wires for legs, hooked over the other one.
    for (const q of [-0.05, 0.055]) { line(g, ink, 0.026, [q, 0.02], [q * 0.7, -0.24]); disc(g, q, 0.0, 0.035); paint(g, null, ink, 0.022) }
    // A tail, of whatever strokes were left.
    for (const q of [-0.12, 0, 0.12]) line(g, ink, 0.026, [-0.1, -0.3], [-0.31, -0.3 + q - nod])
    if (k === 0) { poly(g, [[-0.17, -0.2], [0.17, -0.2], [0.02, -0.5]]); paint(g, pal.red) }
    if (k === 1) { g.beginPath(); g.arc(0, -0.38, 0.18, 0, Math.PI); g.closePath(); paint(g, ink) }
    if (k === 2) { rect(g, -0.14, -0.47, 0.27, 0.27, pal.ochre) }
    if (k === 3) { g.beginPath(); g.moveTo(-0.16, -0.2); g.arc(-0.16, -0.2, 0.32, -Math.PI / 2, 0); g.closePath(); paint(g, pal.red) }
    line(g, ink, 0.04, [0.0, -0.34], [0.03, -0.54 + nod])
    // The head goes back to sing.
    frame(g, 0.03, -0.55 + nod, -0.16 - sing * 0.2, () => {
      const gape = 0.1 + sing * 0.26
      for (const q of [-1, 1]) { poly(g, [[0.06, q * 0.03], [0.09, q * 0.09], [0.1 + 0.18 * Math.cos(gape), q * (0.02 + 0.2 * Math.sin(gape))]]); paint(g, k % 2 ? pal.ochre : ink) }
      const out = 0.16 + sing * 0.2
      line(g, ink, 0.02, [0.08, 0], [out, 0])
      if (k === 0) line(g, ink, 0.024, [out - 0.07, -0.05], [out + 0.01, 0], [out - 0.07, 0.05])
      if (k === 1) { curve(g, [[out - 0.04, 0], [out + 0.04, -0.03], [out + 0.03, 0.05], [out - 0.02, 0.03]]); paint(g, null, ink, 0.02) }
      if (k === 2) { disc(g, out + 0.02, 0, 0.028); paint(g, pal.red) }
      if (k === 3) { line(g, ink, 0.022, [out, -0.055], [out, 0.055]); line(g, ink, 0.022, [out - 0.05, -0.04], [out - 0.05, 0.04]) }
      disc(g, 0, 0, 0.12)
      paint(g, k === 1 ? pal.red : pal.paper, ink, 0.028)
      disc(g, 0.025, -0.02, 0.05)
      paint(g, k === 1 ? pal.paper : ink)
      disc(g, 0.032, -0.022, 0.02)
      paint(g, k === 1 ? ink : pal.paper)
      for (const q of [-0.5, 0, 0.5]) line(g, ink, 0.022, [-0.12 * Math.cos(q), 0.12 * Math.sin(q)], [-0.2 * Math.cos(q * 1.3), 0.2 * Math.sin(q * 1.3)])
    })
  })
  // What it sings: the same three shapes, going up.
  if (t < 0.9) {
    const f = t / 0.9
    g.save()
    g.globalAlpha *= 1 - f * f
    frame(g, x + 0.4 + f * 0.1, y - 0.76 - f * 0.42, f * (k % 2 ? 0.8 : -0.8), () => {
      if (k % 3 === 0) { disc(g, 0, 0, 0.055); paint(g, pal.red) } else if (k % 3 === 1) { rect(g, -0.05, -0.05, 0.1, 0.1, ink) } else { poly(g, [[-0.06, 0.05], [0.06, 0.05], [0, -0.06]]); paint(g, pal.ochre) }
    })
    g.restore()
  }
}

/* ------------------------------------------------------------------ the white room: a universe */

const [SX, SY] = [0.13, 0.17]
const lit = (g: G, fn: (ink: (c: string) => string) => void): void => {
  g.save()
  g.translate(SX, SY)
  g.globalAlpha *= 0.16
  fn(() => '#1c2420')
  g.restore()
  fn((c) => c)
}
const SUN: Pt = [2, -0.74]
const GLOBE = 1.2
/** Once and a half round it, up to the waist of it and down again: across in front, back behind, across in front. */
const orbit = (f: number): Pt => {
  const a = f * 3 * Math.PI
  return [SUN[0] - Math.cos(a) * 1.52, -0.66 * Math.sin(f * Math.PI) + Math.sin(a) * 0.34]
}
const AROUND = 4
/** The going round of the wire it runs on, for drawing: a ball's height under it. */
const RAIL: Pt[] = Array.from({ length: 73 }, (_, i) => { const [x, y] = orbit(i / 72); return [x, y + BALL] })
const hoop = (g: G, turn: number, lean: number) => { oval(g, SUN[0], SUN[1], Math.max(0.02, Math.abs(Math.cos(turn)) * GLOBE), GLOBE, lean) }
export const universe: Contraption = contraption<{ on: number }>({
  name: 'a universe',
  kind: 'orbit',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2)],
  make() {
    const p = new Path().to(orbit(0)[0], 0)
    const on = p.t
    p.along(orbit, AROUND, 84).to(4.5, 0)
    return { path: p, s: { on } }
  },
  draw(l) {
    const { g, pal } = l
    lit(g, (ink) => {
      const wire = ink(pal.wire)
      line(g, wire, 0.02, [SUN[0], -2.5], [SUN[0], SUN[1] - GLOBE])
      line(g, wire, 0.034, [-0.5, BALL], [orbit(0)[0], BALL])
      line(g, wire, 0.034, [orbit(1)[0], BALL], [4.5, BALL])
      // Two arms out of the top, with a moon on each, that give a little as the balls go by under them.
      const nod = Math.sin(l.clock * 0.9) * 0.05
      for (const [d, y, c, r] of [[-1, -1.62, pal.yellow, 0.2], [1, -1.92, pal.black, 0.26]] as const) {
        const end: Pt = [SUN[0] + d * 1.62, y + d * nod]
        curve(g, [[SUN[0], SUN[1] - GLOBE], [SUN[0] + d * 0.7, -2.3], [SUN[0] + d * 1.36, lerp(-2.2, end[1], 0.4)], end])
        paint(g, null, wire, 0.026)
        disc(g, end[0], end[1] + r * 0.8, r)
        paint(g, ink(c))
      }
      // The back of it.
      curve(g, RAIL.slice(24, 49))
      paint(g, null, wire, 0.034)
      hoop(g, l.clock * 0.42, 0.16)
      paint(g, null, wire, 0.026)
      hoop(g, l.clock * 0.42 + 1.9, -0.32)
      paint(g, null, wire, 0.026)
      // What was in it already: a red one that goes up and over, and a white one that takes its time.
      const s = (f: number): Pt => [SUN[0] + Math.sin(f * TAU) * 0.62, SUN[1] - Math.cos(f * Math.PI) * 0.98]
      curve(g, Array.from({ length: 25 }, (_, i) => s(i / 24)))
      paint(g, null, wire, 0.024)
      const white = s(0.5 - Math.cos(l.clock * 0.55) * 0.46)
      disc(g, white[0], white[1], 0.1)
      paint(g, ink(pal.white))
      const b = l.clock * 1.15
      const tilt = (a: number): Pt => { const [u, v] = [Math.cos(a) * 0.86, Math.sin(a) * 0.2]; return [SUN[0] + u * 0.86 - v * 0.5, SUN[1] + u * 0.5 + v * 0.86] }
      curve(g, Array.from({ length: 28 }, (_, i) => tilt((i / 28) * TAU)), true)
      paint(g, null, wire, 0.022)
      const red = tilt(b)
      disc(g, red[0], red[1], 0.155 + Math.sin(b) * 0.012)
      paint(g, ink(pal.red))
      front(g, wire)
    })
  },
  over(l, s) {
    const { g, pal } = l
    // Behind, and so the wire of the globe goes across it.
    l.each((q, age) => {
      const f = (age - s.on) / AROUND
      if (f < 1 / 3 || f > 2 / 3) return
      g.save()
      disc(g, q.x, q.y, BALL)
      g.clip()
      disc(g, SUN[0], SUN[1], GLOBE)
      paint(g, null, pal.wire, 0.03)
      curve(g, RAIL.slice(0, 25))
      paint(g, null, pal.wire, 0.034)
      curve(g, RAIL.slice(48))
      paint(g, null, pal.wire, 0.034)
      g.restore()
    })
  },
})
function front(g: G, wire: string): void {
  disc(g, SUN[0], SUN[1], GLOBE)
  paint(g, null, wire, 0.03)
  curve(g, RAIL.slice(0, 25))
  paint(g, null, wire, 0.034)
  curve(g, RAIL.slice(48))
  paint(g, null, wire, 0.034)
}

/* ------------------------------------------------------------------ the grid: a house */

const LINE = 0.11
/** Which wall is where, downstairs, and the empty place that one of them moves into next: round and round, a place a time. */
const PLACES: Pt[] = [[0.5, -1.5], [1.5, -1.5], [1.5, -0.5], [0.5, -0.5]]
/** Seconds to a move. */
const SHIFT = 0.5
export const house: Contraption = contraption<{ up: number; top: number; rooms: number[]; drop: number[] }>({
  name: 'the house with moving walls',
  big: true,
  firm: true,
  on: ['RUURRRDDR'],
  clear: () => [[1, -1], [2, -1], [1, 0], [2, 0]],
  leans: () => [[-1, -1], [-1, -2], [4, -1], [4, -2]],
  make() {
    const p = new Path().to(0, 0).wait(0.06)
    const up = p.t
    p.in(0, -2, 1.1, 'inout')
    const top = p.t
    const rooms: number[] = []
    for (const x of [1, 2]) { p.to(x, -2, 1.9); rooms.push(p.t) }
    p.to(3, -2, 1.9).wait(0.12)
    const drop = [p.t]
    p.in(3, -1, 0.34, 'in').wait(0.14)
    drop.push(p.t)
    p.in(3, 0, 0.34, 'in').to(3.5, 0)
    return { path: p, s: { up, top, rooms, drop } }
  },
  draw(l, s) {
    const { g, pal } = l
    const second = pal.yellow === pal.line ? pal.grey : pal.yellow
    g.lineCap = 'butt'
    // Upstairs: two rooms, with a back wall each, and nothing much in them.
    rect(g, 0.5, -2.5, 1, 1, pal.white)
    rect(g, 1.5, -2.5, 1, 1, pal.grey)
    rect(g, 0.92, -2.5, 0.06, 0.34, pal.line)
    rect(g, 0.8, -2.2, 0.3, 0.12, second)
    rect(g, 1.72, -2.3, 0.36, 0.4, pal.white, pal.line, 0.05)
    line(g, pal.line, 0.05, [1.9, -2.3], [1.9, -1.9])
    // Downstairs three walls share four places.
    rect(g, 0.5, -1.5, 2, 2, pal.white)
    const n = Math.floor(l.clock / SHIFT)
    const f = smooth(ramp01(l.clock / SHIFT - n, 0.1, 0.8))
    const inks = [pal.red, second, pal.dark]
    for (let w = 0; w < 3; w++) {
      // The one to go is whichever is behind the gap, so the gap goes round the other way.
      const place = (k: number) => (w + Math.floor((k + w) / 3)) % 4
      const [a, b] = [place(n), place(n + 1)]
      const [x, y] = [lerp(PLACES[a][0], PLACES[b][0], f), lerp(PLACES[a][1], PLACES[b][1], f)]
      rect(g, x + 0.1, y + 0.1, 0.8, 0.8, inks[w])
    }
    // The floors, and the walls of the two shafts.
    for (const x of [0.5, 2.5]) line(g, pal.line, LINE, [x, -1.5], [x, 0.5])
    for (const y of [-2.5, -1.5]) line(g, pal.line, LINE, [y < -2 ? -0.72 : 0.44, y], [y < -2 ? 3.72 : 2.56, y])
    line(g, pal.line, LINE, [0.5, 0.5], [2.5, 0.5])
    line(g, pal.line, LINE, [-0.5, -2.5], [-0.5, -0.5])
    line(g, pal.line, LINE, [3.5, -2.5], [3.5, -0.5])
    line(g, pal.line, LINE, [-0.5, 0.5], [0.5, 0.5])
    line(g, pal.line, LINE, [2.5, 0.5], [3.5, 0.5])
    // The lift on one side, with what it weighs coming down as it goes up.
    const h = lift(l, s)
    line(g, pal.line, 0.04, [0, -2.5], [0, -2 * h + BALL])
    rect(g, -0.36, -2 * h + BALL + 0.01, 0.72, 0.15, pal.red, pal.line, 0.06)
    rect(g, -0.44, lerp(-2.24, -0.86, h), 0.12, 0.42, pal.dark)
    // And on the other, floors that are drawn out from under it.
    s.drop.forEach((at, i) => {
      const k = l.since(at)
      const out = l.until(at) < 0.08 ? smooth(1 - l.until(at) / 0.08) : 1 - smooth(ramp01(k, 0.34, 0.8))
      const y = -2 + i + BALL + 0.01
      rect(g, lerp(2.62, 3.32, out), y, lerp(0.76, 0.42, out), 0.14, i ? second : pal.red, pal.line, 0.06)
    })
    line(g, pal.line, 0.04, [2.72, 0.24], [3.5, 0.24])
  },
  over(l, s) {
    const { g, pal } = l
    const second = pal.yellow === pal.line ? pal.grey : pal.yellow
    g.save()
    g.lineCap = 'butt'
    // The front of each room upstairs goes sideways as a ball gets to it, and back when it has gone.
    s.rooms.forEach((at, i) => {
      const near = l.until(at)
      const k = l.since(at)
      const open = near < 0.7 ? smooth(ramp01(0.7 - near, 0, 0.3)) : 1 - smooth(ramp01(k, 0.42, 0.95))
      const shut = 0.9 * (1 - open)
      const x = i ? 2.5 - 0.05 - 0.1 : 0.55
      if (shut > 0.01) rect(g, i ? x - shut + 0.1 : x, -2.44, shut, 0.88, i ? pal.white : second)
      rect(g, i ? x - shut : x + shut, -2.44, 0.1, 0.88, pal.line)
    })
    line(g, pal.line, 0.06, [1.5, -2.5], [1.5, -2.24])
    g.restore()
  },
})
const lift = (l: Live, s: { up: number; top: number }): number => {
  const f = shuttle(l, s.up, s.top)
  return l.since(s.up) < s.top - s.up ? 0.5 - Math.cos(f * Math.PI) / 2 : f
}
