import { arm, CHILD, cup, cupX, dial, flywheel, pins, R, TILT, tines } from './balance'
import {
  arc,
  BONE,
  BRASS,
  disc,
  ease,
  enamel,
  INK,
  line,
  mix,
  orbit,
  pivot,
  ring,
  shape,
  turn,
  u,
  type Pen,
  type Point,
  type Shot,
} from './plate'
import { valley } from './valley'

// The socket is the same size on both sides of the cut. As the weight
// comes back up the guide, its cord pays out the long hand.
const lift = (t: number) => ease(t, 108, 114)
const close = (t: number) => ease(t, 119.45, 121)
const left = (t: number) => TILT * (1 - close(t))
const right = (t: number) => left(t) * (1 - 2 * ease(t, 108, 113))
const seat = turn(392, -R, -TILT)
const reach = Math.hypot(seat[0], seat[1] - 32)
const target = Math.atan2(seat[1] - 32, seat[0])
const socket = (t: number) => {
  const angle = -1.67 + (1.67 + target) * ease(t, 110.4, 115) + 0.024 * ring(t - 115) + 1.89 * ease(t, 116, 122)
  const extension = reach * (ease(t, 108, 111.75) - ease(t, 116.5, 122))
  return { angle, extension }
}
const level = (t: number) => mix(320, cupX * Math.tan(TILT) - CHILD / Math.cos(TILT), lift(t))

const answer = [119.25, 118.5, 117]

// Turn the three original pins into the stops of a return run. Cubic
// Hermite segments share a velocity at each pin, in plate units per second.
function returnRun(t: number, start: number, end: number) {
  const times = [115, answer[2], answer[1], answer[0], 120]
  const stops = [start, pins[2], pins[1], pins[0], end]
  const speed = [0, 102, 145, 151, 88]
  const j = times.findIndex((at) => at > t)
  if (j < 0) return end
  const h = times[j] - times[j - 1]
  const f = (t - times[j - 1]) / h
  return mix(stops[j - 1], stops[j], ease(f)) + f * (1 - f) * h * ((1 - f) * speed[j - 1] - f * speed[j])
}

function roll(t: number, ivory: boolean): Point {
  const f = u(t, ivory ? 115 : 116, 120)
  const v = f * f * (2 - f)
  const angle = ivory ? left(t) : right(t)
  const start = ivory ? (cupX - CHILD * Math.sin(TILT)) / Math.cos(TILT) : 392
  // At contact the distance between centres is the sum of the radii.
  // At level each offset from the joint is their geometric mean.
  const sum = R + CHILD
  const span = Math.sqrt(sum ** 2 - ((R - CHILD) * Math.cos(angle)) ** 2)
  const contact = ((ivory ? -1 : 1) * (span + sum * Math.abs(Math.sin(angle)))) / (2 * Math.cos(angle))
  const travel = ivory ? returnRun(t, start, contact) : mix(start, contact, v)
  const x = travel + (ivory ? -1 : 1) * Math.max(0, 11 * ring(t - 120, 10, 4)) * (1 - ease(t, 120.74, 121))
  return turn(x, ivory ? -CHILD : -R, angle)
}

export function homeShot(t: number): Shot {
  const { angle, extension } = socket(t)
  const red: Point = t < 116 ? orbit(0, 32, extension, angle) : roll(t, false)
  const ivory: Point = t < 115 ? [cupX, level(t)] : roll(t, true)
  const call = ease(t, 105, 107.9)
  const wide = ease(t, 107.5, 111.6)
  const over = ease(t, 111.3, 114.6)
  const meetUp = ease(t, 116, 120.25)
  const stay = ease(t, 120, 125.5)
  const end = ease(t, 124.5, 134)
  return {
    red,
    ivory,
    x: -327 * call + 191 * wide + 94 * over + 42 * meetUp,
    y: 32 + 86 * call - 256 * wide + 68 * over + 30 * meetUp - 26 * stay - 226 * end,
    h: 529 + 146 * call + 345 * wide - 243 * over - 408 * meetUp - 82 * stay + 563 * end,
    zoom: 0.23 * (1 - end),
  }
}

function hand(c: Pen, t: number) {
  const { angle, extension: r } = socket(t)
  c.save()
  c.translate(0, 32)
  c.rotate(angle)
  shape(c, INK, -30, -20, r, -10, r, 10, -30, 20)
  line(c, BRASS, 3, 0, 0, r, 0)
  for (let i = 1; i < 4; i++) {
    const x = r * i * 0.25
    line(c, BONE, 3, x, -9, x, 9)
  }
  pivot(c, 0, 0, 35, angle)
  const fold = 1 - ease(t, 119.7, 122)
  line(c, INK, 11, r - 4, 0, r + 40 * fold, 0)
  line(c, BRASS, 2, r - 4, 0, r + 40 * fold, 0)
  c.translate(r, 0)
  c.scale(fold, fold)
  const open = 1.42 * ease(t, 115, 116)
  const radius = R + 7
  // Spring jaws move out of the way before the hand folds away into the dial.
  for (const d of [-1, 1]) {
    c.save()
    c.scale(1, d)
    c.translate(radius, 0)
    c.rotate(-open * 1.4)
    c.translate(-radius, 0)
    arc(c, 0, 0, radius, INK, 12, 0, Math.PI - 0.14)
    arc(c, 0, 0, radius, BRASS, 3, 0, Math.PI - 0.14)
    disc(c, -radius, 5, 4, BONE, 2)
    c.restore()
  }
  pivot(c, radius, 0, 9)
  c.restore()
}

export function home(c: Pen, t: number, s: Shot) {
  const morning = ease(t, 107, 121)
  const dusk = ease(t, 124, 133)
  const days = 0.5 + 0.5 * (morning + dusk)
  valley(c, s, t, 1 - morning + dusk, days)
  flywheel(c, t)
  dial(c, left(t), t)
  arm(c, false, right(t))
  arm(c, true, left(t))
  const open = ease(t, 114.5, 115)
  const rail = ease(t, 111.5, 114.5) - ease(t, 116.7, 119)
  c.save()
  c.rotate(left(t))
  line(c, INK, 12, -424, 6, -424 - 110 * rail, 6)
  line(c, BRASS, 3, -424, 2, -424 - 110 * rail, 2)
  c.restore()
  cup(c, level(t) + 170 * ease(t, 116.6, 121), open, ease(t, 114, 117.5))
  // The original call rings down the pins before the return stroke.
  if (t < 110) tines(c, left(t), t - 100.5)
  else tines(c, left(t), t, answer)
  if (t < 122) hand(c, t)
  pivot(c, 0, 32, 35, t)
  enamel(c, s.ivory!, CHILD, 0.12 + (s.ivory![0] + Math.sqrt(CHILD * R)) / CHILD, true)
  const position = t < 116 ? 392 : turn(...s.red!, -right(t))[0]
  enamel(c, s.red!, R, Math.PI + (position - Math.sqrt(CHILD * R)) / R)
}
