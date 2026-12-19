import { TAU, approach, crown, ease, landing, mix, polar, ring, type Point } from './motion'

export const launch = landing + 5.25
export const period = 1.5
export const duration = launch + 16.5
export const foot = crown.y + 312
export const shoulder = { x: 14, y: -24 }

// A small crank drives the wing spar through a connecting rod. The wrist lags
// the shoulder through each reversal. Coordinates here are local to the body.
export const axle = { x: shoulder.x - 50, y: shoulder.y + 20 }
export function linkage(turns: number) {
  const pin = polar(axle, 30, turns * TAU)
  const dx = pin.x - shoulder.x, dy = pin.y - shoulder.y, d = Math.hypot(dx, dy)
  const angle = Math.atan2(-dx, dy) + Math.PI / 2 - Math.acos((42 * 42 + d * d - 54 * 54) / (84 * d))
  return { pin, rocker: polar(shoulder, 42, angle), sweep: angle - 1.14 }
}

// The drive winds up on the pier, takes its first downstroke and coasts on
// the ninth. Integrating the ramps keeps both phase and speed continuous.
function turns(t: number) {
  const s = (t - launch) / period
  if (s < -0.5) return mix(0.17, 0.36, ease(landing + 2.3, launch - period / 2, t))
  if (s < 0) return 0.36 + (s + 0.5) ** 2
  if (s < 8) return 0.61 + s
  const u = Math.min(1.58, s - 8)
  return 8.61 + u - u * u / 3.16
}

export const travel = (air: number) => {
  const t = Math.max(0, air)
  return 270 * (t < 1.6 ? t * t / 3.2 : t - 0.8)
}

export function pose(t: number) {
  const s = t - landing, air = t - launch
  const wake = ease(0.44, 2.92, s)
  const open = ease(2.12, 4.95, s)
  const crouch = ease(-1.25, -0.46, air) - ease(-0.46, 0.14, air)
  const stretch = ease(-0.32, 1.95, air)
  const glide = ease(7.8, 9.64, air / period)
  const phase = turns(t)
  const beat = Math.sin(TAU * (phase - 0.22))
  const off = ease(-0.12, 0.18, air)
  const body = {
    x: crown.x - 168 + 16 * crouch + travel(air),
    y: crown.y + 69 - 20 * wake + 39 * crouch - off * (79 * air - 22 * Math.sin(air * 0.75))
      + 21 * beat * ease(0, 0.5, air) * (1 - glide) + ring(s, 52, 8, 2.1),
  }
  const nod = ring(s, 345, 12, 3.6) + 10 * Math.sin(s * 2.9) * wake * (1 - stretch)
  const ball = {
    x: body.x + mix(168 - 36 * wake, 343, stretch) + ring(s, 210, 11, 4.2),
    y: body.y + mix(-69 - 185 * wake + 24 * crouch, -80 - 12 * glide, stretch) + nod - 14 * beat * stretch * (1 - glide),
  }
  const tilt = 0.24 - 0.35 * wake + 0.19 * stretch + ring(s, 1.9, 12, 3.6)
  return { body, ball, tilt, phase, wake, open, stretch, glide }
}

export const ballAt = (t: number): Point => t < landing ? approach(t) : pose(t).ball
