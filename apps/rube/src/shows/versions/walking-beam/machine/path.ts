import { easeInOutSine, lerp, mod, seg } from '../../../../../../../src/core/ease'
import { pendulum, swing } from '../../../../../../../src/core/physics'
import { FLOOR, R, fly, laneAt, type Pt } from '../../../../parts'
import { BEAT, CATCHES, HAMMERS, LAP, phrases, PULLS, SEATS } from './music'

export const quarter = (t: number) => mod(t / BEAT, LAP)
const ease = (q: number, from: number, to: number) => easeInOutSine(seg(q, from, to))

// The two cranks turn in phase. Each throw is half the distance between seats.
// The return travels below the seats while the ball stays where it was left.
export function crank(q: number) {
  const step = mod(q, 2)
  // Ease through both handoffs with the same angular speed on either side.
  const empty = step < 0.9
  const duration = empty ? 0.9 : 1.1
  const u = (empty ? step : step - 0.9) / duration
  const turn = u - (1 - 0.45 * duration) * Math.sin(2 * Math.PI * u) / (2 * Math.PI)
  const a = Math.PI * (empty ? turn : 1 + turn)
  return { a, x: 0.5 * Math.cos(a), y: 0.5 * Math.sin(a) }
}

// A balance pivots at the centre of the plank. The ball runs uphill almost
// to rest, tips the plank as it passes the pin, then gathers speed downhill.
export const CENTRE = 9.9
export const HALF = 1.21
const TILT = 0.18
const RISE = 1.25
export const LIP = 0.6 * HALF
export const PIN = 0.11
const TOP = 0.72
export const BASE = TOP + 4 * RISE
export const LEFT = -2
export const RIGHT = CENTRE - HALF
export const EDGE = RIGHT - (RIGHT - 7) * 0.4
export const direction = (i: number) => i % 2 ? -1 : 1
export const pivot = (i: number) => TOP + i * RISE - HALF * Math.tan(TILT) + (FLOOR + PIN) / Math.cos(TILT)
export function angle(u: number) {
  // The heavy end gives a little on landing. A second, smaller recoil on the stop.
  const ring = (s: number) => s < 0 ? 0 : Math.sin(13 * s) * Math.exp(-4 * s)
  return TILT * (2 * (ease(u, 1.75, 2.5) - ease(u, 4.25, 5.9)) - 1)
    - 0.055 * ring(u) + 0.028 * ring(u - 2.5)
}

export function onBalance(i: number, u: number): Pt {
  const d = direction(i)
  const a = angle(u)
  const x = u <= 2 ? -HALF * (1 - u / 2) ** 2 : LIP * ((u - 2) / 1.5) ** 2
  return [CENTRE + d * x, pivot(i) + x * Math.tan(a) - (FLOOR + PIN) / Math.cos(a)]
}

function drop(a: Pt, b: Pt, u: number, slope = 0): Pt {
  const arc = (b[1] - a[1] - slope * Math.abs(b[0] - a[0])) / 4
  const at = laneAt({ segs: [fly(a, b, 0.5, arc)], fire: 0 }, u)
  return [at.x, at.y]
}

export const homeX = (q: number) => lerp(RIGHT, LEFT, seg(q, 32, 48))

// The ball comes from the right. Set each pivot back just far enough for the
// rims to meet on the note. The hammer swings up and out of the ball's way.
export const HEAD = 0.09
const GAP = 0.19
const SETBACK = Math.sqrt((R + HEAD) ** 2 - GAP ** 2)
const table = pendulum(0.55)

export function hammer(t: number, i: number) {
  const q = quarter(t)
  const age = mod(q - HAMMERS[i], LAP) * BEAT
  // Telescoping stems retune for the other melody as the cage winds up.
  const lap = mod(t / BEAT, 2 * LAP) < LAP ? 0 : 1
  const pitch = lerp(phrases[lap][2][i], phrases[1 - lap][2][i], ease(q, 50, 60))
  const rod = 1.34 - (pitch - 58) * 0.045
  const x = homeX(HAMMERS[i]) - SETBACK
  const y = BASE - GAP - rod
  const phase = age / (1.6 * Math.sqrt(rod))
  const a = swing(table, phase - 0.25) * Math.exp(-age * 1.1) / Math.sqrt(rod)
  return { x, y, bx: x - rod * Math.sin(a), by: y + rod * Math.cos(a) }
}

// Only rolling turns the mark. The forks carry the ball seven cells without
// spin on each lap. Round the resulting turns per period to a whole number
// (a change under 1%) so the mark comes home as well as the ball.
const carried = SEATS.length - 1
const perCell = Math.PI * Math.round(carried / (Math.PI * R)) / carried
export function spin(t: number, x: number): number {
  const lap = Math.floor(t / (BEAT * LAP))
  const roll = quarter(t) < SEATS[carried] ? 0 : x - carried
  return (roll - lap * carried) * perCell
}

// Four equal pulls. The empty cage coasts down during the balances.
export function floorAt(q: number): number {
  if (q < PULLS[0]) return BASE * ease(q, 15, 31)
  const pulls = PULLS.slice(0, -1).reduce((sum, at) => sum + ease(q, at, at + 3), 0)
  return BASE * (1 - pulls / 4)
}

/** Centre of the one ball, in cells. q is in beats from the start of a lap. */
export function where(q: number): Pt {
  if (q < SEATS[7]) {
    const i = Math.floor(q / 2)
    const c = crank(q)
    return q - SEATS[i] < 0.9 ? [i, 0] : [i + 0.5 + c.x, c.y]
  }
  if (q < 15.5) return [lerp(7, EDGE, seg(q, 14, 15.5) ** 2), 0]
  if (q < 16) return drop([EDGE, 0], onBalance(0, 0), q - 15.5)
  if (q < 32) {
    const i = Math.floor((q - 16) / 4)
    const u = q - CATCHES[i]
    if (u < 3.5) return onBalance(i, u)
    const next: Pt = i === 3 ? [RIGHT, BASE] : onBalance(i + 1, 0)
    return drop(onBalance(i, 3.5), next, u - 3.5, Math.tan(TILT))
  }
  if (q < 48) return [homeX(q), BASE]
  return [lerp(LEFT, 0, ease(q, 60, 64)), floorAt(q)]
}
