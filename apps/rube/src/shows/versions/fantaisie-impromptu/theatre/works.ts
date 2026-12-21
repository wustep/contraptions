import type { Pt } from '../../../../parts'
import { BR, BRAKE, CRANK, CUPS, FLOOR, GREAT, HOUSE, PERCH, SECOND, SHAFT, SHEAVE, TREADLE, WEIGHT, crankX } from './geo'
import { STOP, pawl12, pawl16, spent, surge, turns, weightY } from './drive'
import { tones, type Tones } from './look'
import { LINE, TAU, at as set, box, clamp, curve, disc, frame, gear, lerp, line, mix, pin, poly, ring, rod, rope, seen, settle, shade, smooth, wash, type Pen } from './pen'
import { CUE } from './music'
import { crankAngle, rowAt } from './voyage'
import { LETGO, LOOP, chain, onChain, treadleAngle } from './route'

/** The works: what the great weight turns. Everything here goes round with the one shaft, a turn a bar. */

/* ------------------------------------------------------------------ angles */

const FALL = WEIGHT.floor - WEIGHT.h / 2 - WEIGHT.top
/** The great wheel's angle: the rope that has come off its drum. */
export const greatA = (t: number): number => (spent(t) * FALL) / GREAT.drum
export const secondA = (t: number): number => (-greatA(t) * GREAT.r) / SECOND.pinion
/** The shaft goes the way the second wheel does. */
export const shaftA = (t: number): number => -turns(t) * TAU

/* ------------------------------------------------------------------ parts */

/** A spoked wheel: a rim you can see between the spokes of. */
export function wheel(b: Pen, x: number, y: number, r: number, a: number, spokes: number, fill: string, ink: string, rim = 0.28, hub = 0.34): void {
  for (let i = 0; i < spokes; i++) {
    const q = a + (i * TAU) / spokes
    rod(b, x + Math.cos(q) * hub * 0.6, y + Math.sin(q) * hub * 0.6, x + Math.cos(q) * (r - rim * 0.6), y + Math.sin(q) * (r - rim * 0.6), Math.min(0.2, r * 0.1), fill, ink, LINE * 0.8)
  }
  b.g.beginPath()
  b.g.arc(x, y, r, 0, TAU)
  b.g.moveTo(x + r - rim, y)
  b.g.arc(x, y, r - rim, 0, TAU, true)
  wash(b, fill, ink)
  pin(b, x, y, hub, fill, ink)
}
/** A toothed wheel with spokes. */
export function cog(b: Pen, x: number, y: number, r: number, n: number, a: number, spokes: number, fill: string, ink: string, rim = 0.4, hub = 0.36): void {
  const d = Math.min(0.24, (TAU * r) / n * 0.55)
  for (let i = 0; i < spokes; i++) {
    const q = a + (i * TAU) / spokes
    rod(b, x + Math.cos(q) * hub * 0.6, y + Math.sin(q) * hub * 0.6, x + Math.cos(q) * (r - rim * 0.6), y + Math.sin(q) * (r - rim * 0.6), 0.22, fill, ink, LINE * 0.8)
  }
  const pts = gear(x, y, r - d * 0.5, n, d, a)
  b.g.beginPath()
  pts.forEach((p, i) => (i ? b.g.lineTo(p[0], p[1]) : b.g.moveTo(p[0], p[1])))
  b.g.closePath()
  b.g.moveTo(x + r - rim, y)
  b.g.arc(x, y, r - rim, 0, TAU, true)
  wash(b, fill, ink)
  pin(b, x, y, hub, fill, ink)
}
/** A belt round two pulleys, crossed or not, with its stitches going by (`run`, units along it). */
export function belt(b: Pen, x0: number, y0: number, r0: number, x1: number, y1: number, r1: number, run: number, color: string, ink: string, crossed = false, slack = 0): void {
  // Where it lies on the pulleys.
  for (const [x, y, r] of [[x0, y0, r0], [x1, y1, r1]] as const) {
    disc(b, x, y, r, null, ink, 0.17)
    disc(b, x, y, r, null, color, 0.09)
  }
  const d = Math.hypot(x1 - x0, y1 - y0)
  const a = Math.atan2(y1 - y0, x1 - x0)
  const g = Math.acos(clamp((r0 + (crossed ? r1 : -r1)) / d, -1, 1))
  const side = (s: 1 | -1): [Pt, Pt] => {
    const q = a + s * g
    const e = crossed ? q + Math.PI : q
    return [[x0 + r0 * Math.cos(q), y0 + r0 * Math.sin(q)], [x1 + r1 * Math.cos(e), y1 + r1 * Math.sin(e)]]
  }
  for (const s of [1, -1] as const) {
    const [p, q] = side(s)
    const pts: Pt[] = []
    const n = slack > 0.01 ? 10 : 1
    for (let i = 0; i <= n; i++) {
      const f = i / n
      const bow = slack * s * 4 * f * (1 - f)
      pts.push([lerp(p[0], q[0], f) - Math.sin(a) * bow, lerp(p[1], q[1], f) + Math.cos(a) * bow])
    }
    curve(b, pts, ink, 0.17)
    curve(b, pts, color, 0.09)
    const L = Math.hypot(q[0] - p[0], q[1] - p[1])
    if (b.k > 14 && slack < 0.01) for (let u = (((run * s) % 1.6) + 1.6) % 1.6; u < L; u += 1.6) {
      const f = u / L
      const nx = -(q[1] - p[1]) / L
      const ny = (q[0] - p[0]) / L
      const cx = lerp(p[0], q[0], f)
      const cy = lerp(p[1], q[1], f)
      line(b, cx - nx * 0.12, cy - ny * 0.12, cx + nx * 0.12, cy + ny * 0.12, ink, 0.05)
    }
  }
}

/* ------------------------------------------------------------------ the great weight */

/** How slack the weight's rope is, 0 to 1: the weight stands on the floor, and the rope goes out of true and settles. */
const slack = (t: number): number => settle(t, STOP, 1.1, 2.6)
/** A rope between two points, bowed out by `bow` at the middle. */
const hang = (p: Pt, q: Pt, bow: number): Pt[] => (Math.abs(bow) < 0.004 ? [p, q] : Array.from({ length: 25 }, (_, i): Pt => {
  const f = i / 24
  return [lerp(p[0], q[0], f) + bow * Math.sin(f * Math.PI), lerp(p[1], q[1], f)]
}))

/** The weight, its rope, the great wheel and the second, and the brake that holds them until the ball lands. */
export function drawGreat(b: Pen, t: number): void {
  if (!seen(b, -31, -33, -20, 15.2)) return
  const c = tones(t)
  const y = weightY(t)
  const { x, h, w } = WEIGHT
  // The guides it slides between, all the way down.
  for (const s of [-1, 1]) line(b, x + s * (w / 2 + 0.16), -29.6, x + s * (w / 2 + 0.16), WEIGHT.floor, mix(c.room, c.ink, 0.55), 0.06)
  // The rope: up from the weight, over the sheave, down to the drum. It is bar-tight all the way, until there is nothing on it.
  const loose = slack(t)
  const left = SHEAVE.x - SHEAVE.r
  const right = SHEAVE.x + SHEAVE.r
  rope(b, hang([left, y - h / 2 - 0.5], [left, SHEAVE.y], 0.5 * loose), c.rope, c.ink, 0.14)
  rope(b, [...hang([right, SHEAVE.y], [right, 1], 1.1 * loose), [GREAT.x - GREAT.drum, GREAT.y]], c.rope, c.ink, 0.14)
  wheel(b, SHEAVE.x, SHEAVE.y, SHEAVE.r + 0.12, greatA(t) * (GREAT.drum / SHEAVE.r), 5, c.wood, c.ink, 0.26, 0.24)
  rod(b, SHEAVE.x, SHEAVE.y, SHEAVE.x, HOUSE.eave, 0.3, c.woodDark, c.ink)
  // The weight itself: iron, in courses, with a ring. Nothing else in the house is as dark, or as heavy.
  const iron = mix(c.iron, c.ink, 0.52)
  poly(b, [[x - w / 2, y - h / 2 + 0.4], [x - w / 2 + 0.4, y - h / 2], [x + w / 2 - 0.4, y - h / 2], [x + w / 2, y - h / 2 + 0.4], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], iron, c.ink, 0.08)
  for (let i = 1; i < 4; i++) line(b, x - w / 2, y - h / 2 + (h * i) / 4, x + w / 2, y - h / 2 + (h * i) / 4, mix(c.iron, c.ink, 0.12), 0.05)
  disc(b, left, y - h / 2 - 0.28, 0.26, null, c.ink, 0.1)
  // The bed it will stand on.
  box(b, x - w / 2 - 0.2, WEIGHT.floor - 0.12, x + w / 2 + 0.2, WEIGHT.floor, c.woodDark, c.ink)

  // The great wheel drives the second by a pinion behind it.
  const ga = greatA(t)
  const sa = secondA(t)
  rod(b, GREAT.x, GREAT.y, GREAT.x - 0.9, 15, 0.42, c.woodDark, c.ink)
  rod(b, GREAT.x, GREAT.y, GREAT.x + 0.9, 15, 0.42, c.woodDark, c.ink)
  wheel(b, SECOND.x, SECOND.y, SECOND.r, sa, 6, c.iron, c.ink, 0.36, 0.3)
  disc(b, SECOND.x, SECOND.y, 0.7, c.wood, c.ink)
  cog(b, GREAT.x, GREAT.y, GREAT.r, 40, ga, 6, c.brass, c.ink, 0.42, 0.3)
  disc(b, GREAT.x, GREAT.y, GREAT.drum, c.wood, c.ink)
  if (b.k > 12) for (let i = 1; i < 4; i++) disc(b, GREAT.x, GREAT.y, GREAT.drum - i * 0.17, null, mix(c.wood, c.ink, 0.5), 0.03)
  pin(b, GREAT.x, GREAT.y, 0.24, c.iron, c.ink)
  poly(b, gear(SECOND.x, SECOND.y, SECOND.pinion - 0.1, 8, 0.18, sa), c.brass, c.ink, 0.04)
  // The brake: a beam with a shoe on the rim, lifted by the treadle's cord.
  const up = brakeUp(t)
  const [px, py] = BRAKE.pivot
  const by = (qx: number) => lerp(py, BRAKE.tip[1] - up, (qx - px) / (BRAKE.tip[0] - px))
  poly(b, [[BRAKE.shoe - 0.75, by(BRAKE.shoe) + 0.15], [BRAKE.shoe + 0.75, by(BRAKE.shoe) + 0.15], [BRAKE.shoe + 0.85, by(BRAKE.shoe) + 0.92], [BRAKE.shoe, by(BRAKE.shoe) + 0.74], [BRAKE.shoe - 0.85, by(BRAKE.shoe) + 0.92]], c.woodDark, c.ink)
  // Its bracket, off the outer wall.
  poly(b, [[HOUSE.x0, py - 0.2], [px + 0.3, py - 0.2], [px + 0.3, py + 0.2], [HOUSE.x0, py + 1.3]], c.woodDark, c.ink)
  rod(b, px, py, BRAKE.tip[0], BRAKE.tip[1] - up, 0.32, c.wood, c.ink)
  pin(b, px, py, 0.22, c.iron, c.ink)
}
/** How far the brake's free end is lifted. */
const brakeUp = (t: number): number => 0.75 * smooth(t, CUE.strike + 0.02, CUE.strike + 0.15) + ring(t, CUE.strike + 0.15, 0.1, 5, 6)

/* ------------------------------------------------------------------ the treadle */

export function drawTreadle(b: Pen, t: number): void {
  // The trapdoor it waits on, at the top of the house.
  if (seen(b, -23, -32, -17, -28)) {
    const c = tones(t)
    const [x, y] = PERCH
    const f = y + BR
    const open = t < LETGO ? 0 : 1.35 * (1 - Math.exp(-(t - LETGO) * 9) * Math.cos((t - LETGO) * 13)) * (1 - smooth(t, CUE.right, CUE.right + 2))
    rod(b, x + 0.95, f + 0.12, x + 0.95 - 1.75 * Math.cos(open), f + 0.12 + 1.75 * Math.sin(open), 0.2, c.wood, c.ink)
    box(b, x + 0.75, f, x + 1.9, f + 0.3, c.woodDark, c.ink)
    pin(b, x + 0.95, f + 0.13, 0.13, c.brass, c.ink)
    rod(b, x + 1.6, f, x + 1.6, HOUSE.eave, 0.22, c.woodDark, c.ink)
  }
  if (!seen(b, -25, 1, -16, 15.2)) return
  const c = tones(t)
  const a = treadleAngle(t)
  const [px, py] = TREADLE.pivot
  const end: Pt = [px + TREADLE.len * Math.cos(a), py - TREADLE.len * Math.sin(a)]
  // The cord from its end, up, along under the floor, and down to the brake.
  const top = 1.75
  rope(b, [end, [end[0], top], [BRAKE.tip[0], top], [BRAKE.tip[0], BRAKE.tip[1] - brakeUp(t)]], c.rope, c.ink, 0.08)
  for (const x of [end[0], BRAKE.tip[0]]) disc(b, x + (x === end[0] ? -0.2 : 0.2), top + 0.2, 0.26, c.brass, c.ink)
  // The stand, the stop, and the board.
  poly(b, [[px - 0.5, 15], [px - 0.16, py], [px + 0.16, py], [px + 0.5, 15]], c.woodDark, c.ink)
  const sx = px + 2.75
  box(b, sx - 0.22, py - 2.75 * Math.sin(TREADLE.down) + 0.3, sx + 0.22, 15, c.woodDark, c.ink)
  set(b, px, py, -a, () => {
    box(b, -0.35, -0.12, TREADLE.len + 0.1, 0.14, c.wood, c.ink)
    box(b, TREADLE.len - 0.05, -0.42, TREADLE.len + 0.14, 0.14, c.woodDark, c.ink)
  })
  pin(b, px, py, 0.2, c.brass, c.ink)
  // The boot: a curved iron floor under the foot wheel, where the lift's cups come through.
  b.g.beginPath()
  b.g.arc(CUPS.x, CUPS.foot, CUPS.reach + BR + 0.08, Math.PI * 0.3, Math.PI * 0.86)
  wash(b, null, c.ink, 0.22)
  wash(b, null, c.iron, 0.12)
}

/* ------------------------------------------------------------------ the lift of cups */

/** The chain and its wheels, and the backs of the cups. */
export function drawCupsBack(b: Pen, t: number): void {
  if (!seen(b, CUPS.x - 3, CUPS.top - 3, CUPS.x + 3, CUPS.foot + 3)) return
  const c = tones(t)
  const { x, r, top, foot } = CUPS
  const run = chain(t)
  // It is turned by a crossed belt from the second wheel.
  belt(b, SECOND.x, SECOND.y, 0.7, x, foot, 0.62, run, c.woodDark, c.ink, true)
  // A frame to hold the wheels apart.
  box(b, x - 0.16, top, x + 0.16, foot, mix(c.wood, c.room, 0.2), c.ink)
  for (const y of [top, foot]) wheel(b, x, y, r - 0.06, run / r, 6, c.iron, c.ink, 0.24, 0.26)
  // The chain, link by link.
  const f = frame(b)
  const chainInk = mix(c.iron, c.ink, 0.6)
  for (const s of [-1, 1]) {
    const cx = x + s * r
    line(b, cx, top, cx, foot, chainInk, 0.09)
    // Each link is a place on the chain, whatever the frame shows of it.
    const phase = top + ((((-s * run) % 0.6) + 0.6) % 0.6)
    if (b.k > 12) for (let y = phase + 0.6 * Math.max(0, Math.floor((f.y0 - phase) / 0.6)); y < Math.min(foot, f.y1); y += 0.6) box(b, cx - 0.09, y, cx + 0.09, y + 0.3, c.iron, c.ink, 0.03)
  }
  for (const [y, a0] of [[top, Math.PI], [foot, 0]] as const) {
    b.g.beginPath()
    b.g.arc(x, y, r, a0, a0 + Math.PI)
    wash(b, null, chainInk, 0.09)
  }
}
/** The cups: the ball lies in one, and its lip comes up in front. */
export function drawCupsFront(b: Pen, t: number): void {
  if (!seen(b, CUPS.x - 3, CUPS.top - 3, CUPS.x + 3, CUPS.foot + 3)) return
  const c = tones(t)
  for (let i = 0; i < CUPS.n; i++) {
    const s = chain(t) + (i * LOOP) / CUPS.n
    const at0 = onChain(s, CUPS.reach)
    // A cup stands out from the chain with its mouth the way it is going.
    set(b, at0.p[0], at0.p[1], at0.a - Math.PI, () => {
      const w = 0.6
      poly(b, [[w - 0.02, -0.34], [w - 0.02, 0.6], [-0.3, 0.6], [-w, 0.28], [-w, -0.12], [-0.42, 0.02], [0.2, -0.02]], c.brass, c.ink)
      line(b, w - 0.02, 0.36, -0.42, 0.36, mix(c.brass, c.ink, 0.5), 0.03)
    })
  }
}

/* ------------------------------------------------------------------ the two wheels */

/** A ratchet's outline: `n` teeth. The wheel goes round to the left, so a tooth climbs to its step from the left: a pawl lying on it is lifted, and dropped. */
function ratchet(x: number, y: number, r: number, n: number, d: number, a: number): Pt[] {
  const out: Pt[] = []
  const s = TAU / n
  for (let i = n; i > 0; i--) {
    for (const [f, rr] of [[0, r], [0, r + d], [-0.34, r + d * 0.66], [-0.67, r + d * 0.33]] as const) {
      const q = a + (i + f) * s
      out.push([x + Math.cos(q) * rr, y + Math.sin(q) * rr])
    }
  }
  return out
}
/** How high the pawl's toe rides over a wheel's root at `u` of a tooth: up the slope, and off the step in a blink. */
const toe = (u: number): number => (u < 0.2 ? 1 - (u / 0.2) ** 2 : 0) + u

/** Four against three: twelve teeth of brass for the left hand, sixteen of iron for the right, on the one shaft. */
export function drawWheels(b: Pen, t: number): void {
  const { x, y, r12, r16 } = SHAFT
  const c = tones(t)
  const run = turns(t)
  // Its belt is long: right across from the second wheel. The one that goes on from it to the sea is behind the lift, with the middle disc.
  if (seen(b, SECOND.x - 2, 3, x + 2, 15)) belt(b, SECOND.x, SECOND.y, SECOND.pulley, x, y, SHAFT.small, -run * TAU * SHAFT.small, c.woodDark, c.ink)
  if (!seen(b, x - 6, y - 6, x + 6, y + 6)) return
  const a = shaftA(t)
  // The bearers.
  for (const s of [-1, 1]) rod(b, x, y, x + s * 2.3, 15, 0.42, c.woodDark, c.ink)
  box(b, x - 3.1, 14.7, x + 3.1, 15, c.woodDark, c.ink)

  // The twelve.
  const d12 = 0.62
  const teeth12 = ratchet(x, y, r12 - d12, 12, d12, a)
  poly(b, teeth12, c.brass, c.ink, 0.07)
  disc(b, x, y, r12 - d12 - 0.38, mix(c.brass, c.ink, 0.12), c.ink)
  for (let i = 0; i < 6; i++) {
    const q = a + ((i + 0.5) * TAU) / 6
    disc(b, x + Math.cos(q) * 2.12, y + Math.sin(q) * 2.12, 0.2, c.room, c.ink, 0.04)
  }
  // One tooth is marked: where the bar begins.
  disc(b, x + Math.cos(a - Math.PI / 2 - 0.1) * (r12 - 0.55), y + Math.sin(a - Math.PI / 2 - 0.1) * (r12 - 0.55), 0.13, c.ink)
  shade(b, x, y, r12 - d12, mix(c.brass, c.ink, 0.6), 2, 0.14, 0.03)

  // The sixteen, in front of it.
  const d16 = 0.34
  poly(b, ratchet(x, y, r16 - d16, 16, d16, a), c.iron, c.ink, 0.06)
  disc(b, x, y, r16 - d16 - 0.24, mix(c.iron, c.cream, 0.18), c.ink, 0.04)
  for (let i = 0; i < 4; i++) {
    const q = a + (i * TAU) / 4
    rod(b, x + Math.cos(q) * 0.3, y + Math.sin(q) * 0.3, x + Math.cos(q) * 1.28, y + Math.sin(q) * 1.28, 0.24, c.iron, c.ink, 0.035)
  }
  pin(b, x, y, 0.42, c.brass, c.ink)

  // The pawls. Each lies on its wheel, goes up every tooth, and drops off it on a note.
  const u12 = (((run * 12) % 1) + 1) % 1
  const on12 = pawl12(t)
  drawPawl(b, c, x, y, -Math.PI / 2, r12 - d12 + d12 * toe(u12) * on12 + (1 - on12) * 1.5, 2.9, c.cream)
  const u16 = (((run * 16) % 1) + 1) % 1
  const on16 = pawl16(t)
  drawPawl(b, c, x, y, -Math.PI / 4, r16 - d16 + d16 * toe(u16) * on16 + (1 - on16) * 0.95, 2.2, mix(c.iron, c.cream, 0.45))
}
/** A pawl: an arm on a pivot to the left as it lies, its toe `r` out from the wheel's middle at angle `q`, and a tail with a weight on. */
function drawPawl(b: Pen, c: Tones, x: number, y: number, q: number, r: number, len: number, fill: string): void {
  set(b, x, y, q + Math.PI / 2, () => {
    // Its axes: the toe straight up at -r; the pivot stands to the right, a little higher, fixed.
    const py = -(len === 2.9 ? 3.55 : 2.28)
    const a = Math.atan2(-r - py, -len)
    set(b, len, py, a, () => {
      const L = Math.hypot(len, r + py)
      poly(b, [[L, 0], [L - 0.26, 0.24], [L - 0.62, 0.17], [0, 0.17], [-0.85, 0.12], [-0.85, -0.12], [0, -0.17], [L - 0.5, -0.17]], fill, c.ink, 0.06)
      disc(b, -1.0, 0, 0.3, fill, c.ink, 0.05)
    })
    pin(b, len, py, 0.2, c.brass, c.ink)
  })
}

/* ------------------------------------------------------------------ the sea's cranks */

/** The middle disc, and the belt that turns it, set back: the lift goes up in front of them. */
export function drawMiddleDisc(b: Pen, t: number): void {
  if (!seen(b, SHAFT.x - 1, 2, 2, SHAFT.y + 1)) return
  const c = tones(t)
  belt(b, SHAFT.x, SHAFT.y, SHAFT.pulley, 0, CRANK.y, SHAFT.pulley, -turns(t) * TAU * SHAFT.pulley, c.woodDark, c.ink)
  crankDisc(b, c, 0, shaftA(t), null, 0)
}
function crankDisc(b: Pen, c: Tones, x: number, a: number, throwAt: number | null, phase: number): void {
  const { y, r } = CRANK
  poly(b, gear(x, y, r - 0.09, 30, 0.18, a), c.iron, c.ink, 0.045)
  disc(b, x, y, r - 0.3, mix(c.iron, c.room, 0.35), c.ink, 0.04)
  if (throwAt === null) {
    pin(b, x, y, 0.3, c.brass, c.ink)
    return
  }
  // The slot the pin rides in, and the pin thrown out along it.
  set(b, x, y, phase, () => {
    box(b, -0.1, -0.17, r - 0.36, 0.17, mix(c.ink, c.iron, 0.25), c.ink, 0.035)
    // A spring that pulls it home.
    if (b.k > 13) {
      const n = 7
      const pts: Pt[] = []
      for (let i = 0; i <= n; i++) pts.push([(i / n) * throwAt, i % 2 ? 0.1 : -0.1])
      curve(b, pts, c.cream, 0.04)
    }
  })
  pin(b, x, y, 0.17, c.brass, c.ink)
}
/** The ten discs that carry the five rows, each in mesh with the next, and the rods that go up through the floor. */
export function drawCranks(b: Pen, t: number): void {
  if (!seen(b, -17, -1, 17, 7)) return
  const c = tones(t)
  const s = surge(t)
  for (let row = CRANK.rows - 1; row >= 0; row--) for (const side of [-1, 1] as const) {
    const x = crankX(row, side)
    if (!seen(b, x - 2.7, FLOOR.y0, x + 2.7, CRANK.y + 2)) continue
    crankDisc(b, c, x, crankAngle(row, t), Math.min(s, 1.12), crankAngle(row, t))
  }
  for (let row = 0; row < CRANK.rows; row++) for (const side of [-1, 1] as const) {
    const x = crankX(row, side)
    if (!seen(b, x - 2.7, FLOOR.y0, x + 2.7, CRANK.y + 2)) continue
    const [dx, dy] = rowAt(row, t)
    rod(b, x + dx, CRANK.y + dy, x + dx, FLOOR.y0 + 0.04, 0.26, c.wood, c.ink)
    pin(b, x + dx, CRANK.y + dy, 0.24, c.brass, c.ink)
  }
}

/** The rail the discs' bearings stand on, and what holds it. */
export function drawBed(b: Pen, t: number): void {
  if (!seen(b, -17, 2, 17, 8)) return
  const c = tones(t)
  for (let i = -5; i <= 5; i++) {
    const x = i * 3
    if (i === 0) continue
    rod(b, x, CRANK.y, x, 6.5, 0.34, c.woodDark, c.ink)
  }
  box(b, -16, 6.35, 16, 6.8, c.wood, c.ink)
  for (const x of [-13.5, 7.5, 13.5]) rod(b, x, 6.8, x, 13.0, 0.4, c.woodDark, c.ink)
}
