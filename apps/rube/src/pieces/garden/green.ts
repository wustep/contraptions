import type p5 from 'p5'
import { outline, solid } from '../../../../../src/core/draw'
import type { Theme } from '../../../../../src/core/themes'
import { mixHex } from '../../parts'

/**
 * The garden's shared vocabulary: leaves, blooms, soil and pots, drawn the
 * way everything else in the show is — one ink outline, one flat fill —
 * so a vine and a hammer could stand in the same frame and agree.
 */

/** A leaf from (x, y), `len` long, pointing along `angle` (radians, y down), with a midrib. */
export function leaf(p: p5, k: number, ink: string, weight: number, color: string, x: number, y: number, len: number, angle: number, width = 0.42): void {
  p.push()
  p.translate(x * k, y * k)
  p.rotate(angle)
  solid(p, ink, weight, color)
  const w = len * width
  p.beginShape()
  p.vertex(0, 0)
  p.bezierVertex(len * 0.3 * k, -w * k, len * 0.8 * k, -w * 0.6 * k, len * k, 0)
  p.bezierVertex(len * 0.8 * k, w * 0.6 * k, len * 0.3 * k, w * k, 0, 0)
  p.endShape(p.CLOSE)
  outline(p, ink, weight * 0.8)
  p.line(0.08 * len * k, 0, len * 0.85 * k, 0)
  p.pop()
}

/**
 * A bloom at (x, y): `n` petals round a centre, the centre in `heart`, `open` from 0 (bud) to 1. The petals are one
 * shape in one line, and the line thins with a small bloom: with a full-weight line round every petal and the heart
 * as well, a flower on the path was all line, a black clover.
 */
export function bloom(p: p5, k: number, ink: string, weight: number, color: string, heart: string, x: number, y: number, r: number, n = 6, open = 1, phase = 0): void {
  const spread = 0.35 + 0.65 * open
  const w = Math.min(weight, r * spread * k * 0.3)
  const petals = (d: number) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      p.circle(Math.cos(a) * r * 0.62 * spread * k, Math.sin(a) * r * 0.62 * spread * k, d)
    }
  }
  const d = (n > 5 ? 0.76 : 0.86) * r * spread * k
  p.push()
  p.translate(x * k, y * k)
  p.rotate(phase)
  solid(p, ink, w, color)
  petals(d)
  p.noStroke()
  p.fill(color)
  petals(d - w)
  p.circle(0, 0, r * 0.9 * spread * k)
  p.fill(heart)
  p.circle(0, 0, r * 0.62 * spread * k)
  p.pop()
}

/** A stem: a line that bows with the wind, from (x0, y0) to (x1, y1), bulging `bow` cells sideways. */
export function stem(p: p5, k: number, ink: string, weight: number, x0: number, y0: number, x1: number, y1: number, bow = 0): void {
  outline(p, ink, weight)
  p.noFill()
  p.beginShape()
  p.vertex(x0 * k, y0 * k)
  p.quadraticVertex(((x0 + x1) / 2 + bow) * k, ((y0 + y1) / 2) * k, x1 * k, y1 * k)
  p.endShape()
}

/**
 * Grass: a tuft of three blades at (x, y), leaning `lean`. Drawn at a detail's weight, well under a rail's: the
 * garden has a tuft at the foot of nearly everything, and at the rail's own weight the ground read as hatching.
 */
export function tuft(p: p5, k: number, ink: string, weight: number, x: number, y: number, h = 0.1, lean = 0): void {
  outline(p, ink, weight * 0.6)
  for (const [dx, f] of [
    [-0.03, 0.8],
    [0, 1],
    [0.035, 0.75],
  ]) {
    p.line((x + dx) * k, y * k, (x + dx + lean * f + dx * 1.5) * k, (y - h * f) * k)
  }
}

/** A flower pot standing on `y`, its rim `w` wide and `h` tall, in the colour, with a lip. */
export function pot(p: p5, k: number, ink: string, weight: number, color: string, x: number, y: number, w: number, h: number): void {
  solid(p, ink, weight, color)
  p.quad((x - w / 2) * k, (y - h) * k, (x + w / 2) * k, (y - h) * k, (x + w * 0.38) * k, y * k, (x - w * 0.38) * k, y * k)
  p.rect(x * k, (y - h + 0.02) * k, (w + 0.05) * k, 0.06 * k)
}

/** The ground: a line at `y` from x0 to x1 with a tuft here and there along it, two to a cell rather than a fringe. */
export function soil(p: p5, k: number, ink: string, weight: number, x0: number, x1: number, y = 0.5): void {
  outline(p, ink, weight)
  p.line(x0 * k, y * k, x1 * k, y * k)
  for (let x = x0 + 0.21; x < x1 - 0.08; x += 0.53) tuft(p, k, ink, weight, x, y, 0.065, 0.02)
}

/** A drop of water: a teardrop at (x, y), `r` across, in the colour. */
export function drop(p: p5, k: number, color: string, x: number, y: number, r: number): void {
  p.push()
  p.noStroke()
  p.fill(color)
  p.circle(x * k, y * k, r * 2 * k)
  p.triangle((x - r * 0.9) * k, (y - r * 0.4) * k, (x + r * 0.9) * k, (y - r * 0.4) * k, x * k, (y - r * 2.2) * k)
  p.pop()
}

/** Water where the palette has no blue to give it: a pool blue, let down a little into the paper it lies on. */
const POOL = '#4F9FD0'

/**
 * The hue a palette's water is, whatever the ball is: its bluest colour
 * when that is a blue, from teal round to cobalt. A palette with no blue
 * in it (the greenhouse's bluest is a violet, and a violet pool is not
 * water) gets a blue of its own instead, the one colour in the garden
 * that is not the palette's.
 */
export function waterHue(theme: Theme): string {
  const blueness = (hex: string) => parseInt(hex.slice(5, 7), 16) - parseInt(hex.slice(1, 3), 16)
  const bluest = [...theme.colors].sort((a, b) => blueness(b) - blueness(a))[0]
  const { hue, chroma } = hueOf(bluest)
  return chroma >= 0.2 && hue >= 170 && hue <= 250 ? bluest : mixHex(POOL, theme.bg, 0.12)
}

/**
 * Water's colour in this palette: its blue, always, so a pool reads as
 * water on any paper. When the ball is that colour too, the water is a
 * deeper tone of the same hue, a quarter of the way to the ink, and the
 * ball is still seen against it.
 */
export function gardenWater(theme: Theme, ball: string): string {
  const hue = waterHue(theme)
  return ball === hue ? mixHex(hue, theme.ink, 0.25) : hue
}

/** A `#rrggbb` colour's hue in degrees, and how much colour it has at all (0 to 1). */
function hueOf(hex: string): { hue: number; chroma: number } {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const c = max - Math.min(r, g, b)
  if (c === 0) return { hue: 0, chroma: 0 }
  const h = max === r ? ((g - b) / c + 6) % 6 : max === g ? (b - r) / c + 2 : (r - g) / c + 4
  return { hue: h * 60, chroma: c }
}

/**
 * The palette's colour nearest `hue` (degrees): terracotta for soil, orange
 * for a pumpkin. Things that are a colour in the world are that colour here,
 * whatever the map hands them. It is not `avoid` (the ball's) while another
 * colour within `near` degrees of the hue is to be had.
 */
export function nearestHue(theme: Theme, hue: number, avoid?: string, near = 40): string {
  const off = (hex: string) => {
    const h = hueOf(hex)
    // A colour with hardly any colour in it, a cream or a grey, is nobody's hue.
    return h.chroma < 0.2 ? 360 : Math.abs(((h.hue - hue + 540) % 360) - 180)
  }
  const ranked = [...theme.colors].sort((a, b) => off(a) - off(b))
  return ranked[0] === avoid && ranked.length > 1 && off(ranked[1]) <= near ? ranked[1] : ranked[0]
}

/** The palette's greenest colour: lawn and leaf are green whatever a piece is handed. */
export function gardenGreen(theme: Theme): string {
  const greenness = (hex: string) => parseInt(hex.slice(3, 5), 16) - Math.max(parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(5, 7), 16))
  return [...theme.colors].sort((a, b) => greenness(b) - greenness(a))[0]
}
