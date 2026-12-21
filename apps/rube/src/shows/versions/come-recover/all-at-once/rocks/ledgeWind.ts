import type p5 from 'p5'
import { mixHex, type Pt } from '../../../../../parts'
import { hash, type Frame } from '../kit'
import { ROCKS } from '../worlds'
import { rgba } from './ledgeLand'
import type { Light } from './ledgeLight'

/**
 * What the wind moves in the canyon, the one thing that is never still in the silence: a bank of cloud lower and
 * nearer than the high streaks, sliding across slower than they drift, as far things do; and the cloud's shadows going
 * over the far walls. Nothing else moves here: this is the universe where life never formed, so no bird crosses its sky and nothing grows at its rim.
 *
 * They are in the canyon's own perspective (`paintSlices`), so they keep their distance when the camera draws back.
 */

type Ctx2D = CanvasRenderingContext2D

/* ------------------------------------------------------------------ cloud banks */

/** How far behind the stage the banks are, in cells: nearer than the horizon, far beyond the canyon. */
export const BANK_D = 520
/** The banks, in their own cells at that depth: centre, length, height, and how lumpy. */
const BANKS: { x: number; y: number; l: number; h: number; seed: number }[] = [
  { x: -250, y: -110, l: 230, h: 20, seed: 1 },
  { x: -60, y: -70, l: 170, h: 15, seed: 2 },
  { x: 60, y: -185, l: 260, h: 22, seed: 3 },
  { x: 190, y: -95, l: 190, h: 16, seed: 4 },
  { x: 330, y: -150, l: 210, h: 18, seed: 5 },
  { x: -170, y: -215, l: 170, h: 14, seed: 6 },
  { x: 460, y: -80, l: 160, h: 13, seed: 7 },
]
/** How fast the banks slide on the wind, in their own cells a second. */
const BANK_DRIFT = 1.1

/**
 * A bank of cloud: a long, low lens, flat underneath, its top in two or three gentle swells; its underside a band
 * that goes warm as the sun goes down and lights it from below. Thin paint, no gradient, so the sky shows through it
 * as through the high streaks, and it is drawn as the rest of the canyon is.
 */
export function paintBanks(p: p5, k: number, f: Frame, t: number, light: Light): void {
  const ctx = p.drawingContext as Ctx2D
  const Z = f.y1 - f.y0
  const s = Z / (Z + BANK_D)
  const map = (x: number, y: number): Pt => [f.cx + (x - f.cx) * s, f.cy + (y - f.cy) * s]
  for (const b of BANKS) {
    const bx = b.x + BANK_DRIFT * (t - 200)
    const [cx, cy] = map(bx, b.y)
    const L = b.l * s
    const H = b.h * s
    if (cx + L < f.x0 || cx - L > f.x1 || cy + H < f.y0 || cy - 2 * H > f.y1) continue
    const n = 30
    const top = (u: number) => {
      // A lens, fuller toward its head (the left, upwind), with a couple of swells along it.
      const env = Math.pow(Math.sin(Math.PI * u), 0.7) * (1.15 - 0.4 * u)
      const swell = 1 + 0.22 * Math.sin(u * (5 + 3 * hash(b.seed, 9)) + b.seed) + 0.12 * Math.sin(u * 13 + b.seed * 2)
      return H * env * swell
    }
    ctx.beginPath()
    for (let j = 0; j <= n; j++) {
      const u = j / n
      const x = cx - L / 2 + L * u
      if (j === 0) ctx.moveTo(x * k, (cy - top(u)) * k)
      else ctx.lineTo(x * k, (cy - top(u)) * k)
    }
    for (let j = n; j >= 0; j--) {
      const u = j / n
      ctx.lineTo((cx - L / 2 + L * u) * k, (cy + H * 0.12 * Math.sin(Math.PI * u)) * k)
    }
    ctx.closePath()
    ctx.fillStyle = rgba(light.cloud, 0.42)
    ctx.fill()
    // Its underside: a band along the flat, lit from below as the sun goes down.
    ctx.beginPath()
    for (let j = 2; j <= n - 2; j++) {
      const u = j / n
      const x = cx - L / 2 + L * u
      const y = cy - Math.min(top(u), H * 0.3)
      if (j === 2) ctx.moveTo(x * k, y * k)
      else ctx.lineTo(x * k, y * k)
    }
    for (let j = n - 2; j >= 2; j--) {
      const u = j / n
      ctx.lineTo((cx - L / 2 + L * u) * k, (cy + H * 0.12 * Math.sin(Math.PI * u)) * k)
    }
    ctx.closePath()
    ctx.fillStyle = rgba(light.cloudUnder, 0.2 + 0.35 * light.gold + 0.25 * light.dusk)
    ctx.fill()
  }
}

/* ------------------------------------------------------------------ the cloud's shadows */

/** How far apart the shadows lie along a wall, in its own cells, before some are left out for the gaps in the cloud. */
const SHADE_PERIOD = 60
/** How fast they go over the land, in its cells a second: the wind down at the cloud that casts them, nearer than the banks. */
const SHADE_DRIFT = 3

/**
 * The shadows of the cloud going over the far walls on the same wind: wide patches of shade, drawn out to points, laid on each
 * slice in its own cells and sliding at the same speed over each, so a nearer wall's shadows cross the frame faster than
 * a farther one's and the canyon's depth shows in how they move. Thin shade, one flat lens each as the clouds
 * themselves are (paler rims round it were contour lines on the near mesa); under the haze, so the far ones are fainter. As the sun goes low the walls go into their
 * own shade and the shadows go with the light. `paintSlices` clips it to the slice (`map`, scale `s`).
 */
export function paintShade(p: p5, k: number, f: Frame, t: number, i: number, s: number, map: (q: Pt) => Pt, light: Light): void {
  const ctx = p.drawingContext as Ctx2D
  // How near the slice is (its depth, back from its scale): the nearer, the darker its shadows, as with its grade.
  const Z = f.y1 - f.y0
  const near = Math.min(1, (2.2 * 12) / (12 + Z / s - Z))
  const a = (0.1 + 0.22 * near) * (1 - light.dusk)
  if (a < 0.01) return
  const drift = SHADE_DRIFT * (t - 200)
  const lx0 = f.cx + (f.x0 - f.cx) / s
  const lx1 = f.cx + (f.x1 - f.cx) / s
  const ly0 = f.cy + (f.y0 - f.cy) / s
  const ly1 = f.cy + (f.y1 - f.cy) / s
  // Only the part of the slice that is rock: above its rim is sky.
  if (ly1 < 0) return
  const col = mixHex(ROCKS.canyonShade, light.haze, 0.2)
  for (let n = Math.floor((lx0 - drift - 40) / SHADE_PERIOD); n <= Math.floor((lx1 - drift + 40) / SHADE_PERIOD); n++) {
    // A gap in the cloud.
    if (hash(n, i, 85) < 0.3) continue
    const cx = drift + (n + 0.5 * hash(n, i, 81)) * SHADE_PERIOD
    const cy = 6 + 22 * hash(n, i, 83)
    const L = 26 + 22 * hash(n, i, 87)
    // Always several times as wide as it is deep: a round one on the near mesa reads as a stain, not a cloud.
    const H = 2.8 + 2.2 * hash(n, i, 89)
    if (cx + L < lx0 || cx - L > lx1 || cy + 2 * H < ly0 || cy - 2 * H > ly1) continue
    const p1 = 6.3 * hash(n, i, 91)
    const p2 = 6.3 * hash(n, i, 93)
    ctx.beginPath()
    const n2 = 48
    for (let j = 0; j < 2 * n2; j++) {
      // Along its top and back along its flatter foot, a slow swell or two in each, to a point at both ends.
      const u = j < n2 ? j / n2 : 2 - j / n2
      const swell = 1 + 0.2 * Math.sin(5 * u + (j < n2 ? p1 : p2))
      const [x, y] = map([cx + (u - 0.5) * 1.3 * L, cy + (j < n2 ? -1 : 0.6) * H * Math.sin(Math.PI * u) ** 1.2 * swell])
      if (j === 0) ctx.moveTo(x * k, y * k)
      else ctx.lineTo(x * k, y * k)
    }
    ctx.closePath()
    ctx.fillStyle = rgba(col, a)
    ctx.fill()
  }
}
