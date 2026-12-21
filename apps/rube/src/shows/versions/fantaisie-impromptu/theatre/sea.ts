import { HEAVEN, STAGE, rowY } from './geo'
import { storm, surge } from './drive'
import { tones } from './look'
import { box, clamp, frame, hash, lerp, mix, rgba, smooth, wash, type Pen } from './pen'
import { rowAt } from './voyage'
import { CUE } from './music'
import { TOSSES, heavenY } from './route'

/**
 * The sea: five boards of cut paper, one behind the other, each a run of scrolls. The boards never change their shape;
 * the crests are leaves of their own, let down behind the boards in a calm and pushed up in a storm.
 */

/** One row's crests: how long, how high in a storm, and where they begin. */
const ROWS = [
  { L: 3.3, h: 1.0, off: 0.4 },
  { L: 3.9, h: 1.25, off: 1.9 },
  { L: 4.5, h: 1.5, off: 0.2 },
  { L: 5.2, h: 1.8, off: 2.9 },
  { L: 6.0, h: 2.05, off: 1.1 },
] as const

/** How far up the crests are, 0.2 to 1. */
export const crests = (t: number): number => lerp(0.2, 1, smooth(storm(t), 0.02, 0.95))

/** One scroll, from trough to trough: up the back, over at the top, and in under the lip. */
function scroll(g: CanvasRenderingContext2D, x: number, y: number, L: number, h: number, curl: number): void {
  // `curl` lays the lip over: none in a calm, when it is only a swell.
  const tip = lerp(0.6, 0.83, curl)
  g.bezierCurveTo(x + 0.2 * L, y - 0.02 * h, x + 0.3 * L, y - h, x + 0.56 * L, y - h)
  g.bezierCurveTo(x + lerp(0.62, 0.72, curl) * L, y - h, x + lerp(0.68, 0.82, curl) * L, y - lerp(0.93, 0.86, curl) * h, x + tip * L, y - lerp(0.86, 0.55, curl) * h)
  g.bezierCurveTo(x + lerp(0.7, 0.75, curl) * L, y - lerp(0.6, 0.78, curl) * h, x + lerp(0.78, 0.6, curl) * L, y - lerp(0.2, 0.42, curl) * h, x + lerp(0.82, 0.72, curl) * L, y - lerp(0.1, 0.16, curl) * h)
  g.quadraticCurveTo(x + 0.84 * L, y, x + L, y)
}

function outline(b: Pen, row: number, ox: number, oy: number, up: number, lift: number): void {
  const { L, h, off } = ROWS[row]
  const { g } = b
  const f = frame(b)
  const y = rowY(row) + oy
  const from = Math.max(STAGE.x0 - 2.5, f.x0 - 1)
  const to = Math.min(STAGE.x1 + 2.5, f.x1 + 1)
  const n0 = Math.floor((from - ox - off) / L)
  const n1 = Math.ceil((to - ox - off) / L)
  g.beginPath()
  g.moveTo(n0 * L + ox + off, y - lift)
  for (let n = n0; n < n1; n++) scroll(g, n * L + ox + off, y - lift, L, h * up * (0.9 + 0.2 * hash(n + 40, row)), up)
  g.lineTo(n1 * L + ox + off, 1)
  g.lineTo(n0 * L + ox + off, 1)
  g.closePath()
}

/** Row `row` of the sea: its shadow on the row behind, the white edge of the paper, its own colour, and the scroll cut in it. */
export function drawRow(b: Pen, t: number, row: number): void {
  const c = tones(t)
  const [ox, oy] = rowAt(row, t)
  const up = crests(t)
  const { L, h, off } = ROWS[row]
  const { g } = b
  g.save()
  g.beginPath()
  g.rect(STAGE.x0 - 0.5, STAGE.y0, STAGE.x1 - STAGE.x0 + 1, STAGE.y1 - STAGE.y0 + 0.3)
  g.clip()
  g.save()
  g.translate(0.16, -0.16)
  outline(b, row, ox, oy, up, 0.13)
  wash(b, rgba(c.ink, 0.16), null)
  g.restore()
  outline(b, row, ox, oy, up, 0.13)
  wash(b, c.foam, mix(c.sea[row], c.ink, 0.5), 0.035)
  outline(b, row, ox, oy, up, 0)
  wash(b, c.sea[row], null)
  // The scroll inside each crest, and a second line of the paper below.
  const f = frame(b)
  const y = rowY(row) + oy
  g.beginPath()
  for (let n = Math.floor((Math.max(STAGE.x0, f.x0) - ox - off) / L) - 1; n * L + ox + off < Math.min(STAGE.x1, f.x1) + 1; n++) {
    const x = n * L + ox + off
    const hh = h * up * (0.9 + 0.2 * hash(n + 40, row))
    g.moveTo(x + 0.3 * L, y - 0.12 * hh)
    g.bezierCurveTo(x + 0.36 * L, y - 0.74 * hh, x + 0.56 * L, y - 0.92 * hh, x + 0.66 * L, y - 0.6 * hh)
    g.moveTo(x - 0.1 * L, y + 0.42)
    g.bezierCurveTo(x + 0.14 * L, y + 0.5, x + 0.3 * L, y + 0.42 - 0.34 * hh, x + 0.46 * L, y + 0.4 - 0.3 * hh)
  }
  wash(b, null, mix(c.sea[row], c.foam, 0.42), 0.045)
  drawGlade(b, t, row, ox, oy)
  g.restore()
}

/** Spray: where the ball strikes the water, four leaves of paper spring up out of the board, curling over, and drop back. */
export function drawSpray(b: Pen, t: number): void {
  const c = tones(t)
  for (const { t: t0, p } of TOSSES) {
    const u = t - t0
    if (u < 0 || u > 0.62) continue
    const up = u < 0.1 ? Math.sin((u / 0.1) * (Math.PI / 2)) : 1 - smooth(u, 0.16, 0.62)
    for (const [side, far, high] of [[-1, 1.15, 0.95], [1, 1.3, 1.05], [-1, 0.5, 1.45], [1, 0.42, 1.6]] as const) {
      const x = p[0] + side * 0.12
      const y = p[1] + 1.05
      const w = side * far
      const h = (high + 0.5) * up
      b.g.beginPath()
      b.g.moveTo(x - side * 0.16, y)
      b.g.bezierCurveTo(x + w * 0.1, y - h * 0.7, x + w * 0.35, y - h * 1.12, x + w, y - h * 0.82)
      b.g.bezierCurveTo(x + w * 0.62, y - h * 0.86, x + w * 0.42, y - h * 0.5, x + side * 0.2, y)
      b.g.closePath()
      wash(b, mix(c.foam, c.sea[1], 0.22), mix(c.sea[2], c.ink, 0.5), 0.04)
    }
  }
}

/** The moon's road on the water: pale slats let into each board under it, open as far as the light is up. */
function drawGlade(b: Pen, t: number, row: number, ox: number, oy: number): void {
  const y = heavenY(t)
  const open = smooth(-y, 6.2, 11) * (1 - smooth(t, CUE.presto - 6, CUE.presto - 2.5)) * (t > CUE.song && t < CUE.presto ? 1 : t > CUE.sun ? 1 : 0)
  if (open <= 0.01) return
  const c = tones(t)
  const { g } = b
  g.fillStyle = rgba(c.moon, t > CUE.sun ? 0.85 : 0.72)
  const s = surge(t)
  for (let i = 0; i < 2; i++) {
    const w = (0.8 + row * 0.5) * (i ? 0.66 : 1) * open
    const x = HEAVEN.x + ox * 0.7 + (hash(row, i, 3) - 0.5) * (1.1 + row * 0.35)
    const yy = rowY(row) + oy + 0.34 + i * 0.44
    const thick = 0.075 * clamp(1.2 - s * 0.3, 0.4, 1)
    box(b, x - w, yy - thick, x + w, yy + thick, rgba(c.moon, 0.8 - 0.16 * i))
  }
}
