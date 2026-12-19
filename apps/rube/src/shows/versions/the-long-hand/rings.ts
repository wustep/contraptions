import {
  arc,
  BONE,
  BRASS,
  DARK,
  disc,
  ease,
  enamel,
  INK,
  line,
  mix,
  pivot,
  ramp,
  ring,
  shape,
  turn,
  type Pen,
  type Point,
  type Shot,
} from './plate'
import { A, B, orrery } from './sky'

const R = 22
const start = 2.61
const rate = 0.106

// The carriage starts with its mouth open. Its tangent is also the throw
// direction. The time of capture is shared by both the hinge and the lens.
function carriage(t: number) {
  const a = start - rate * (t - 30)
  const x = A * Math.cos(a),
    y = B * Math.sin(a)
  const pitch = Math.atan2(-B * Math.cos(a), A * Math.sin(a))
  const [hx, hy] = turn(0, -66 + 8 * ring(t - 30), pitch)
  return { x, y, pitch, cx: x + hx, cy: y + hy }
}

function flying(t: number): Point {
  if (t < 30) {
    const { cx, cy } = carriage(30)
    const dt = 30 - t
    return [cx - 49 * dt - 21 * dt * dt, cy - 188 * dt + 32 * dt * dt]
  }
  const { cx, cy } = carriage(Math.min(51, t))
  const dt = Math.max(0, t - 51)
  return [cx + 93 * dt + 53 * dt * dt, cy - 178 * dt - 9 * dt * dt]
}

export function ringShot(t: number): Shot {
  const red = flying(t)
  const drift = ease(t, 28, 32)
  const rise = ease(t, 31, 40)
  const crest = ease(t, 38, 47)
  const down = ease(t, 44, 50)
  const focus = ease(t, 50, 54)
  const wide = rise * (1 - down)
  return {
    red,
    x: mix(red[0], -104 + 256 * crest, wide),
    y: mix(red[1] - 36 * drift * (1 - focus), -12, wide),
    h: 480 - 167 * drift + 1165 * wide + 210 * focus,
    roll: -0.23 * ease(t, 25, 36) - 0.11 * crest + 0.34 * focus,
    zoom: 1 - 0.65 * wide,
  }
}

// Pleated brass wings. Each spar turns on the same pin and the triangular
// folds alternate between the side facing the sun and the side in shade.
function fan(c: Pen, open: number, side: number) {
  c.save()
  c.scale(side, 1)
  c.translate(22, 0)
  const point = (i: number): Point =>
    turn(100 + 37 * Math.sin((i / 10) * Math.PI) + i * 1.2, 0, -0.07 - open * (0.01 + i * 0.102))
  for (let i = 0; i < 10; i++) {
    shape(c, i % 2 ? '#bd753b' : '#f7d087', 0, 0, ...point(i), ...point(i + 1))
    line(c, DARK, 1.2, 0, 0, ...point(i), ...point(i + 1))
  }
  for (const a of [0.69, 0.89]) {
    for (let i = 0; i < 10; i++) {
      const [x, y] = point(i),
        [xx, yy] = point(i + 1)
      line(c, BONE, 1.2, x * a, y * a, xx * a, yy * a)
    }
  }
  line(c, INK, 5, ...point(0), 0, 0, ...point(10))
  line(c, BRASS, 2, ...point(0), 0, 0, ...point(10))
  pivot(c, 0, 0, 7)
  c.restore()
}

function boat(c: Pen, t: number) {
  const { x, y, pitch } = carriage(t)
  c.save()
  c.translate(x, y)
  c.rotate(pitch)
  const open = ease(t, 30.15, 33) - ease(t, 48, 50.75) + 0.06 * ring(t - 33)
  const jump = ease(t, 50.45, 51)
  for (const d of [-1, 1]) {
    pivot(c, d * 28, -14, 11, t * 5)
    line(c, INK, 8, d * 28, -14, -d * 16, -36)
  }
  c.translate(0, -66 + 8 * ring(t - 30))
  shape(c, ramp(c, 0, 6, 0, 54, BONE, BRASS, '#935030'), -49, 9, 49, 9, 30, 40, -30, 40)
  for (const d of [-1, 1]) fan(c, open, d)
  arc(c, 0, 0, 28, INK, 11, jump * 1.26, Math.PI)
  arc(c, 0, 0, 28, BONE, 2, jump * 1.26, Math.PI)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    c.translate(28, 0)
    c.rotate(1.25 * (1 - ease(t, 30, 30.6) + jump))
    line(c, INK, 5, 0, 0, -2, -17, -9, -24)
    disc(c, -9, -24, 3, BONE, 1.5)
    c.restore()
  }
  pivot(c, 0, 33, 8, -t)
  c.restore()
}

export function crossing(c: Pen, t: number, s: Shot) {
  orrery(c, t, s)
  boat(c, t)
  enamel(
    c,
    s.red!,
    R,
    Math.PI +
      13 +
      Math.PI * 2.5 -
      0.64 +
      6 +
      2 * (Math.min(30, t) - 24) +
      0.48 * (1 - Math.exp(-Math.max(0, t - 30) / 0.24)) +
      Math.max(0, t - 51) * 3.4,
  )
}
