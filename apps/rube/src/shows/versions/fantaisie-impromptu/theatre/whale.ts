import { FLOOR, rowY } from './geo'
import { turns } from './drive'
import { tones } from './look'
import { TAU, at as set, box, curve, disc, glide, lerp, line, mix, pin, rgba, ring, rod, seen, track, wash, type Pen } from './pen'
import { CUE, at, struck } from './music'

/**
 * The whale: the song from its heart (bars 63 to 70). A whale cut from one sheet stands folded in the cellar on a pair
 * of lazy tongs; a cart brings it in under the stage while the turn plays, the tongs open on the song, and it comes up
 * between two rows of the sea. On the top note a paper plume goes up from it.
 */

/** Where the cart stands. */
export const cartX = track([[CUE.stars, 24.5], [CUE.turn - 0.6, 24.5], [at(61, 3), 6.6], [CUE.whale, 6.6], [at(65), 6.4], [at(69), 5.4], [CUE.turn2, 5.0], [at(72, 1), 5.0], [at(74, 3), 12.5], [at(77), 24.5]])
/** How far out the tongs are, 0 shut. */
export const reach = track([[CUE.whale - 0.6, 0], [CUE.whale, 0.04], [at(64), 0.6], [at(65), 0.88], [at(66), 0.82], [at(67, 2), 0.9], [at(68), 1], [at(69), 0.97], [at(70), 0.84], [CUE.turn2, 0.52], [at(71, 3), 0.2], [at(72, 2), 0]])
/** Nose up as it comes, and down as it goes. */
const tilt = track([[CUE.whale, -0.3], [at(65), -0.1], [at(67), -0.08], [at(68), -0.16], [at(69), 0.02], [at(70, 2), 0.24], [at(71, 2), 0.3], [at(72, 2), 0]])
/** The breath: on the top note of the whole song. */
export const BREATH = struck(68, 0, 'R')
const plume = (t: number): number => (t < BREATH ? 0 : (1 - Math.exp(-7 * (t - BREATH)) * Math.cos((t - BREATH) * 7)) * (1 - glide(t, at(69), at(70))))

const BASE = 11.6
/** The whale's middle. */
export const whaleY = (t: number): number => lerp(8.6, rowY(1) - 1.35, reach(t))

/** The body, its middle at the origin. It is drawn nose to the right and set down the other way about: it comes in from the right wing nose first. */
function body(g: CanvasRenderingContext2D): void {
  g.beginPath()
  g.moveTo(5.1, 0.35)
  g.bezierCurveTo(5.3, -0.9, 4.4, -1.75, 2.9, -2.0)
  g.bezierCurveTo(0.6, -2.35, -2.2, -1.7, -3.9, -0.65)
  g.bezierCurveTo(-4.7, -0.15, -5.4, -0.2, -6.0, -0.75)
  g.quadraticCurveTo(-6.5, -0.4, -6.1, 0.1)
  g.bezierCurveTo(-5.4, 0.75, -4.6, 1.0, -3.6, 1.15)
  g.bezierCurveTo(-1.4, 1.9, 1.6, 2.1, 3.4, 1.6)
  g.bezierCurveTo(4.4, 1.35, 5.0, 1.0, 5.1, 0.35)
  g.closePath()
}

export function drawWhale(b: Pen, t: number): void {
  if (t < CUE.stars || t > at(80)) return
  const x = cartX(t)
  if (!seen(b, x - 8, -14, x + 8, 15)) return
  const y = whaleY(t)
  if (y > FLOOR.y1 - 1) return
  // On the stage it is between the second row and the third: the cellar's part is drawn with the cellar.
  b.g.save()
  b.g.beginPath()
  b.g.rect(-16, -18, 32, 18.2)
  b.g.clip()
  drawPlume(b, t, x, y)
  paper(b, t, x, y)
  b.g.restore()
}
function paper(b: Pen, t: number, x: number, y: number): void {
  const c = tones(t)
  const skin = mix(c.sea[2], c.iron, 0.42)
  const belly = mix(c.cream, c.iron, 0.25)
  const a = tilt(t)
  const { g } = b
  set(b, x + 0.18, y - 0.18, -a, () => {
    g.scale(-1, 1)
    body(g)
    wash(b, rgba(c.ink, 0.2), null)
  })
  set(b, x, y, -a, () => {
    g.scale(-1, 1)
    // The flukes, on a hinge of their own.
    const beat = 0.22 * Math.sin(turns(t) * TAU * 0.5 + 0.8)
    set(b, -5.8, -0.35, beat, () => {
      g.beginPath()
      g.moveTo(0.35, 0)
      g.bezierCurveTo(-0.7, -0.2, -1.5, -1.5, -2.6, -1.55)
      g.bezierCurveTo(-2.1, -0.9, -1.7, -0.4, -1.55, 0.05)
      g.bezierCurveTo(-1.9, 0.5, -2.2, 0.9, -2.7, 1.25)
      g.bezierCurveTo(-1.5, 1.4, -0.6, 0.7, 0.35, 0.35)
      g.closePath()
      wash(b, skin, c.ink, 0.06)
    })
    body(g)
    wash(b, skin, c.ink, 0.07)
    // The belly, pleated.
    g.save()
    body(g)
    g.clip()
    g.beginPath()
    g.moveTo(5.4, 0.42)
    g.bezierCurveTo(3.6, 0.62, 1.8, 0.5, 0.4, 0.95)
    g.bezierCurveTo(-1.2, 1.35, -2.8, 1.2, -4.4, 1.3)
    g.lineTo(-4, 3)
    g.lineTo(5.4, 3)
    g.closePath()
    wash(b, belly, c.ink, 0.045)
    g.beginPath()
    for (let i = 0; i < 5; i++) {
      g.moveTo(5.0 - i * 0.3, 0.72 + i * 0.22)
      g.bezierCurveTo(3.4, 0.9 + i * 0.22, 1.8, 0.86 + i * 0.22, 0.2 + i * 0.3, 1.24 + i * 0.16)
    }
    wash(b, null, mix(belly, c.ink, 0.5), 0.035)
    g.restore()
    // The mouth, the eye, and the fin.
    curve(b, [[5.08, 0.42], [4.3, 0.36], [3.5, 0.12]], c.ink, 0.06)
    disc(b, 3.0, 0.02, 0.17, belly, c.ink, 0.04)
    disc(b, 3.04, 0.03, 0.08, c.ink)
    set(b, 1.5, 0.95, 0.5 + 0.2 * Math.sin(turns(t) * TAU * 0.5), () => {
      g.beginPath()
      g.moveTo(0.4, -0.15)
      g.bezierCurveTo(-0.2, 0.7, -0.9, 1.3, -1.7, 1.5)
      g.bezierCurveTo(-1.5, 0.8, -1.0, 0.1, -0.5, -0.25)
      g.closePath()
      wash(b, skin, c.ink, 0.055)
      pin(b, -0.12, 0.08, 0.15, c.brass, c.ink)
    })
    // The flukes and the fin are jointed: a split pin through each.
    pin(b, -5.62, -0.2, 0.17, c.brass, c.ink)
    // The back, scored.
    g.beginPath()
    for (let i = 0; i < 3; i++) {
      g.moveTo(3.4 - i * 0.7, -1.55 + i * 0.32)
      g.bezierCurveTo(1.2, -1.85 + i * 0.34, -1.6, -1.35 + i * 0.32, -3.2 + i * 0.4, -0.5 + i * 0.14)
    }
    wash(b, null, mix(skin, c.cream, 0.3), 0.04)
  })
}
/** The plume: seven strips of paper, shut up in the blowhole, let out like a fountain. */
function drawPlume(b: Pen, t: number, x: number, y: number): void {
  const f = plume(t)
  if (f <= 0.02) return
  const c = tones(t)
  const a = tilt(t)
  const px = x - 2.5 * Math.cos(a) - 1.9 * Math.sin(a)
  const py = y + 2.5 * Math.sin(a) - 1.9 * Math.cos(a)
  const { g } = b
  rod(b, px, py + 0.3, px, py - 1.9 * f, 0.18, c.foam, c.ink, 0.035)
  for (let i = 0; i < 7; i++) {
    const s = (i - 3) / 3
    const w = s * 1.75 * f
    const h = (2.9 - 0.9 * s * s) * f
    g.beginPath()
    g.moveTo(px, py - 0.9 * f)
    g.bezierCurveTo(px + w * 0.15, py - h * 1.05, px + w * 0.75, py - h * 1.12, px + w, py - h + Math.abs(s) * 0.9 * f)
    wash(b, null, c.ink, 0.2)
    wash(b, null, c.foam, 0.13)
    const tx = px + w
    const ty = py - h + Math.abs(s) * 0.9 * f
    disc(b, tx, ty, 0.13, c.foam, c.ink, 0.035)
  }
}

/** The cart on its rail in the cellar, and the tongs that lift the whale. */
export function drawTongs(b: Pen, t: number): void {
  if (t < CUE.stars || t > at(80)) return
  const x = cartX(t) + ring(t, at(61, 2), 0.05, 2, 3)
  if (!seen(b, x - 8, -2, x + 8, 15)) return
  const c = tones(t)
  const r = reach(t)
  const top = whaleY(t) + 1.35
  const base = BASE
  b.g.save()
  b.g.beginPath()
  b.g.rect(-31, FLOOR.y0 + 0.3, 62, 16)
  b.g.clip()
  // The crossed arms: as they come together they go up.
  const n = 5
  const h = (base - top) / n
  const arm = 3.3
  const half = Math.sqrt(Math.max(0.2, arm * arm - h * h)) / 2
  for (let i = 0; i < n; i++) {
    const y0 = base - i * h
    const y1 = y0 - h
    rod(b, x - half, y0, x + half, y1, 0.22, c.iron, c.ink)
    rod(b, x + half, y0, x - half, y1, 0.22, c.brass, c.ink)
    pin(b, x, (y0 + y1) / 2, 0.15, c.brass, c.ink)
    for (const s of [-1, 1]) pin(b, x + s * half, y0, 0.13, c.iron, c.ink)
  }
  b.g.restore()
  // The cart.
  box(b, x - 2.5, base, x + 2.5, base + 0.6, c.wood, c.ink)
  for (const s of [-1, 1]) {
    disc(b, x + s * 1.75, base + 0.95, 0.42, c.iron, c.ink)
    line(b, x + s * 1.75 - Math.cos(x / 0.42) * 0.36, base + 0.95 - Math.sin(x / 0.42) * 0.36, x + s * 1.75 + Math.cos(x / 0.42) * 0.36, base + 0.95 + Math.sin(x / 0.42) * 0.36, c.ink, 0.04)
  }
  if (r < 0.62 && whaleY(t) > FLOOR.y1 - 1) {
    b.g.save()
    b.g.beginPath()
    b.g.rect(-31, FLOOR.y1, 62, 14)
    b.g.clip()
    paper(b, t, x, whaleY(t))
    b.g.restore()
  }
}
/** The rail it runs on, right across the cellar. */
export function drawRail(b: Pen, t: number): void {
  if (!seen(b, 3, 12, 31, 14)) return
  const c = tones(t)
  box(b, 3.6, BASE + 1.38, 27.1, BASE + 1.56, c.iron, c.ink)
}
