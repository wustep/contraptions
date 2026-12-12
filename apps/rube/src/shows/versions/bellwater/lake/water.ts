import { makeRng } from '../../../../../../../src/core/rng'
import { fill, gradient, halo, line, mix, oval, type Canvas } from './ink'
import { smooth, wave, wind } from './motion'
import { WATER } from './shore'
import type { Sky } from './sky'

const rng = makeRng('bellwater/lake')
const ripples = Array.from({ length: 1180 }, (_, i) => ({
  x: rng.range(-450, 2050), depth: rng.next() ** 1.76 * 480, w: rng.range(3, 39),
  k: 31 + i % 42, phase: rng.range(0, 6.28),
}))

let reflection: HTMLCanvasElement | undefined

// Reflect the actual shore, including the lit windows. One copy before the foreground goes on.
// Each strip of water drifts sideways with its neighbours, and stretches a little nearer the foot.
function mirror(g: Canvas, t: number, rough: number) {
  const m = g.getTransform()
  const horizon = Math.round(m.f + m.d * WATER)
  const w = g.canvas.width
  const h = Math.min(horizon, g.canvas.height - horizon)
  if (h <= 0) return
  const image = reflection ??= document.createElement('canvas')
  if (image.width !== w || image.height !== h) {
    image.width = w
    image.height = h
  }
  const ctx = image.getContext('2d')!
  ctx.drawImage(g.canvas, 0, horizon - h, w, h, 0, 0, w, h)
  g.save()
  g.setTransform(1, 0, 0, -1, 0, horizon)
  for (let y = 0; y < h && y < 370 * m.d;) {
    const d = y / m.d
    const band = Math.max(1, Math.floor(m.d * (1.5 + .013 * d)))
    const dx = m.a * (2 + .061 * d) * (1 + .43 * rough) * (wave(t, 42, d * 1.47) + .65 * wave(t, 61, d * .34))
    g.globalAlpha = .56 * smooth(370, 0, d)
    g.drawImage(image, 0, h - y - band, w, band, dx, -y - band, w, band)
    // Extend the outermost pixel rather than leave a moving fringe of bare water.
    const edge = dx > 0 ? 0 : w - 1
    g.drawImage(image, edge, h - y - band, 1, band, dx > 0 ? 0 : w + dx, -y - band, Math.abs(dx) + 1, band)
    y += band
  }
  g.restore()
}

export function water(g: Canvas, t: number, s: Sky) {
  const breeze = wind(t)
  const base = mix(s.pale, s.deep, .34)
  g.fillStyle = gradient(g, 0, WATER, 0, 963, s.pale, base, s.deep)
  g.fillRect(-3600, WATER, 8800, 4400)
  mirror(g, t, breeze)
  for (const [i, p] of ripples.entries()) {
    const d = p.depth
    const swell = wave(t, p.k, p.phase)
    const x = p.x + 10 * wave(t, 12 + i % 8, p.phase) + breeze * 5
    const y = WATER + d + (1 + .006 * d) * swell
    const w = p.w * (.37 + d * .0026) * (1 + .41 * swell)
    g.globalAlpha = .06 + .14 * (.5 + .5 * swell)
    oval(g, x, y, w, .43 + d * .0025, i % 3 ? s.disc : s.shore)
  }
  for (let i = 0; i < 104; i++) {
    const d = i ** 1.26
    const light = wave(t, 42 + i % 13, 8 * i)
    const x = s.x + Math.cos(i * 13.8) * (17 + .19 * d) + (10 + d * .08) * light
    g.globalAlpha = s.power * smooth(369, 42, d) * (.42 + .37 * light)
    oval(g, x, WATER + 3 + d + 1.1 * light, (12 + .11 * d) * (.68 + .55 * light), .62 + .004 * d, s.disc)
  }
  g.globalAlpha = 1
}

export function skiff(g: Canvas, t: number, s: Sky) {
  const x = 879 + 110 * wave(t, 1, .6)
  const y = 700 + 23 * wave(t, 1, -1) + 1.7 * wave(t, 47)
  const ink = mix(s.shore, '#081224', .74)
  g.save()
  g.translate(x, y)
  for (let i = 0; i < 34; i++) {
    const right = wave(t, 50, i)
    const cy = i * 1.86 + 2
    g.globalAlpha = .8 * (1 - i / 34)
    if (i < 8) oval(g, 4 * right, cy, 54 - i * 3, 1.3, ink)
    oval(g, 42 + (6 + i * .17) * right, cy, 6 + 4 * right, 1, '#ffce6f')
  }
  g.globalAlpha = 1
  g.rotate(.019 * wave(t, 47, 1.27))
  fill(g, 'M-71 -18 Q-52 -7 -23 -9 L46 -10 Q61 -11 78 -19 L56 -4 Q49 3 27 3 H-45 Q-61 0 -71 -18Z', ink)
  line(g, 'M-68 -16 Q-47 -7 32 -10 Q57 -10 71 -15', '#f8c08c', 1.4)
  fill(g, 'M-51 -9 L-42 -25 Q-40 -28 -32 -28 H-3 Q3 -28 8 -23 L16 -9Z', ink)
  fill(g, 'M-47 -12 L-40 -25 H-10 L-18 -12Z', mix(ink, s.far, .51))
  for (let i = -42; i < -14; i += 6) line(g, `M${i} -13 l6 -12`, ink, 1.1)
  fill(g, 'M21 -9 Q19 -21 26 -27 L25 -35 H32 L32 -26 L42 -11Z M15 -32 L28 -40 L42 -33Z', ink)
  line(g, 'M51 -10 L49 -39 L40 -38 V-32', ink, 2)
  halo(g, 41, -26, 27, '#ff9738b5')
  oval(g, 41, -26, 4.5, 6.3, '#ffad36')
  oval(g, 41, -26, 3, 5, '#fff6bc')
  g.restore()
}
