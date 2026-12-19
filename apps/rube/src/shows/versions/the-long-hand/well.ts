import { arc, disc, ease, enamel, far, line, mix, orbit, rng, TAU, u, type Pen, type Shot } from './plate'
import { sky } from './sky'

const BLACK = '#030509'
const HORIZON = 304

export function plunge(t: number): Shot {
  const dt = t - 60
  const close = ease(t, 60, 69)
  const fall = ease(t, 76, 84)
  // The same seconds buy more and more of a turn. The camera gradually
  // takes up the spin, until it and the traveller are falling together.
  const a = -2.94 + 0.024 * dt + 0.00048 * dt ** 3 + 3.5 * fall ** 3
  const r = 405 + 1020 * (1 - u(dt / 17)) ** 2 + 24 * Math.sin(a) - 425 * fall ** 3
  const red = orbit(0, 0, r, a)
  const pan = ease(t, 60, 69)
  const push = ease(t, 72, 80)
  const follow = ease(t, 78, 83.5)
  return {
    x: mix(red[0] * (1 - pan) - 164 * Math.sin(Math.PI * pan), red[0], follow),
    y: mix(red[1] * (1 - pan) - 40 * close, red[1], follow),
    h: 472 + 1118 * close - 542 * push - 670 * follow,
    roll: 0.095 - 0.35 * close - 0.5 * push - 1.65 * follow,
    red,
    zoom: 0.35,
  }
}

// These are bent images of a single edge-on band. Above and below the
// shadow its far bank is seen at two different magnifications. The inner
// strands stay near the light orbit while the outside slowly fans open.
function warp(c: Pen, t: number, upper: boolean) {
  const rand = rng(302)
  const tilt = Math.sin((t - 64) * 0.22)
  const width = (upper ? 210 : 74) * (1 + 0.24 * tilt)
  const count = upper ? 138 : 58
  c.save()
  if (!upper) c.scale(1, -1)
  for (let i = count; i >= 0; i--) {
    const f = i / count
    const phase = rand() * TAU + (t - 60) * (0.3 + rand() * 0.28)
    const r = HORIZON + 6 + width * f * f + 3 * f * Math.sin(phase)
    const slope = (r - HORIZON) * 0.29
    const gap = -34 + f * 72 + (upper ? 1 : -1) * tilt * 30
    c.beginPath()
    c.moveTo(-3700, -gap)
    c.bezierCurveTo(-r * 1.39, -gap, -r * 1.23, -gap * 0.7, -r * 0.819, -r * 0.56)
    c.bezierCurveTo(-r * 0.38, -r * 1.18 - slope, r * 0.44, -r * 1.12 + slope, r * 0.854, -r * 0.54)
    c.bezierCurveTo(r * 1.26, -gap, r * 2.15, -gap, 3700, -gap)
    const color = f < 0.18 ? '#fff6d0' : f < 0.4 ? '#ffdc86' : f < 0.64 ? '#f79649' : f < 0.83 ? '#c54e2c' : '#b64325'
    c.globalAlpha = (1 - 0.84 * f) * (0.48 + 0.44 * rand()) * (upper ? 1 : 0.6)
    line(c, color, 0.9 + rand() ** 3 * 6)
  }
  c.restore()
}

function filament(c: Pen, t: number) {
  const rand = rng(16)
  const tilt = Math.sin((t - 64) * 0.22)
  for (let i = 0; i < 97; i++) {
    const f = rand() * 2 - 1
    const y = f * (14 + rand() ** 5 * 86)
    const drift = 65 * tilt - 25 + Math.sin(7 * f + t * 0.65) * 3
    c.beginPath()
    c.moveTo(-3700, y * 0.8)
    c.bezierCurveTo(-738, y, -570, y + drift, 0, y + drift * 1.31)
    c.bezierCurveTo(643, y + drift, 842, y, 3700, y * 0.8)
    const k = Math.abs(y)
    line(c, k < 5 ? '#fffbdc' : k < 16 ? '#ffc66ecc' : k < 32 ? '#fc893588' : '#ed632342', rand() * 3.6 + 0.5)
  }
  // Fast individual strokes in the current, on the same bent surface.
  for (let i = 0; i < 236; i++) {
    const x = ((rand() * 3600 + (t - 60) * (156 + rand() * 350)) % 3600) - 1800
    const y = (rand() - 0.5) * 113 + (65 * tilt - 25) * 1.31 * Math.exp(-((x * x) / 760000))
    line(c, i % 2 ? '#fff1c5c0' : '#cd4b29aa', rand() * 1.7 + 0.45, x, y, x + 1 + rand() ** 3 * 56, y)
  }
}

export function well(c: Pen, t: number, s: Shot) {
  sky(c, s, 170)
  c.save()
  // The fixed stars are drawn into short arcs near the shadow.
  const rand = rng(109)
  for (let i = 0; i < 550; i++) {
    const r = 318 + rand() ** 2 * 580
    const a = rand() * TAU + ((t - 60) * 120) / r
    arc(c, 0, 0, r, i % 6 === 0 ? '#f2b87870' : '#a7c7cc57', 0.5 + rand(), a, a + (rand() ** 4 * 10) / (r - 280))
  }
  warp(c, t, true)
  warp(c, t, false)
  disc(c, 0, 0, HORIZON, BLACK)
  arc(c, 0, 0, HORIZON - 4, '#ffcf81', 2)
  arc(c, 0, 0, HORIZON - 12, '#c46d36', 1.35, 0.4, 4.9)
  filament(c, t)
  c.restore()
  enamel(c, s.red!, 20, t * 3.4)
  const end = ease(t, 82.9, 84)
  if (end) {
    c.save()
    far(c, s)
    c.globalAlpha = end
    c.fillStyle = BLACK
    c.fillRect(-5000, -5000, 10000, 10000)
    c.restore()
  }
}
