import type { Pt } from '../../../../parts'
import { BR, DISH, FLAPS, GUTTER, HEAVEN, PIER, STEPS, TREAD, flapAt, stepAt } from './geo'
import { tones } from './look'
import { LINE, at as set, box, curve, hatch, lerp, line, mix, pin, poly, ring, rod, seen, wash, type Pen } from './pen'
import { FLAP_HITS, STEP_HITS, lean } from './route'

/** The right wing: thirty flaps for the long chromatic fall, nine great steps for the octaves, and the rocker at their foot. */

export function drawFlaps(b: Pen, t: number): void {
  if (!seen(b, 18, -21, 28, 0)) return
  const c = tones(t)
  // Two boards for them to hang on, leaning in toward the steps.
  const [ax, ay] = flapAt(0)
  const [bx, by] = flapAt(FLAPS - 1)
  for (const s of [-1, 1]) rod(b, ax + 0.5 + s * 1.3, ay - 0.6, bx - 0.5 + s * 1.3, by + 0.5, 0.2, c.woodDark, c.ink)
  for (let i = 0; i < FLAPS; i++) {
    const [x, y] = flapAt(i)
    const s = i % 2 ? 1 : -1
    // Each is hinged on its own side and slopes in; the ball knocks it down, and it springs up again.
    const hit = FLAP_HITS[i]
    const a = 0.42 + (t < hit ? 0 : 0.75 * Math.exp(-(t - hit) * 7) * Math.cos((t - hit) * 15))
    set(b, x + s * 0.72, y + BR - 0.12, 0, () => {
      set(b, 0, 0, s > 0 ? Math.PI - a : a, () => {
        box(b, 0, -0.07, 1.12, 0.07, i % 2 ? c.cream : c.brass, c.ink, 0.04)
      })
      pin(b, 0, 0, 0.1, c.iron, c.ink)
    })
  }
}

/** How far step `k` is knocked down. */
function give(k: number, t: number): number {
  let d = 0
  for (const o of STEP_HITS) d += ring(t, o[k] - 0.01, 0.5, 2.4, 5.5)
  return Math.max(-0.1, d)
}

/** The string the steps stand on: a board let into the pier, cut in a seat for each spring, on one leg at its foot. */
const SEAT = 1.1
const seat = (k: number): Pt => [stepAt(k)[0] - 0.22, stepAt(k)[1] + BR + SEAT]
const STRING: readonly Pt[] = (() => {
  const deep = 1.15
  const [hx, hy] = seat(0)
  const last = STEPS - 2
  const [fx, fy] = seat(last)
  const slope = (fy - hy) / (fx - hx)
  const out: Pt[] = [[PIER.out, hy]]
  for (let k = 0; k <= last; k++) {
    const [x, y] = seat(k)
    if (k) out.push([x - 0.45, y])
    if (k < last) out.push([seat(k + 1)[0] - 0.45, y])
  }
  // The end of it carries the last step, over the rocker.
  out.push([fx + 0.42, fy], [fx + 0.42, fy + 1.5], [fx - 0.45 + (1.5 - deep) / slope, fy + 1.5], [hx - 0.45, hy + deep], [PIER.out, hy + deep])
  return out
})()

export function drawSteps(b: Pen, t: number): void {
  if (!seen(b, 17, -3, 31, 15)) return
  const c = tones(t)
  const [fx, fy] = seat(STEPS - 2)
  box(b, fx - 0.62, fy + 1.2, fx - 0.2, 15, c.woodDark, c.ink)
  poly(b, STRING, c.woodDark, c.ink)
  for (let k = STEPS - 1; k >= 0; k--) {
    const [x, y] = stepAt(k)
    const top = y + BR
    const d = give(k, t)
    // The tread: a baulk of timber, its nosing shod with iron, that gives under the ball.
    const tread = () => {
      box(b, x - TREAD.back, top, x + TREAD.front - 0.14, top + 0.5, c.wood, c.ink, 0.06)
      if (b.k > 11) for (const f of [0.18, 0.33]) line(b, x - 0.8, top + f, x + 0.1, top + f, mix(c.wood, c.ink, 0.35), 0.025)
      box(b, x + TREAD.front - 0.18, top - 0.02, x + TREAD.front, top + TREAD.thick, c.iron, c.ink, 0.045)
    }
    if (k === STEPS - 1) {
      // The last has the rocker under it: it is hinged on the end of the string.
      const hx = fx + 0.42
      set(b, hx, top + 0.25, d * 0.45, () => {
        b.g.translate(-hx, -top - 0.25)
        box(b, hx - 0.1, top + 0.36, x + 0.1, top + 0.62, c.iron, c.ink, 0.045)
        tread()
      })
      pin(b, hx, top + 0.25, 0.16, c.brass, c.ink)
      continue
    }
    const [sx, sy] = seat(k)
    const y0 = top + 0.5 + d
    curve(b, Array.from({ length: 7 }, (_, i): Pt => [sx + (i === 0 || i === 6 ? 0 : i % 2 ? 0.26 : -0.26), lerp(y0, sy, i / 6)]), c.ink, 0.07)
    set(b, 0, d, 0, tread)
  }
}

/** The rocker: half a barrel on its own round bottom. */
export function drawDish(b: Pen, t: number): void {
  const { x, y, r } = DISH
  if (!seen(b, x - 3, y - 2, x + 2.5, 15.2)) return
  const c = tones(t)
  const a = lean(t)
  set(b, x, y + BR - r, a, () => {
    const { g } = b
    const h = 0.62
    g.beginPath()
    g.arc(0, 0, r + 0.02, Math.PI / 2 - h, Math.PI / 2 + h)
    g.arc(0, 0, r + 0.42, Math.PI / 2 + h, Math.PI / 2 - h, true)
    g.closePath()
    wash(b, c.brass, c.ink, 0.06)
    for (const s of [-1, 1]) {
      const q = Math.PI / 2 + s * h * 0.93
      pin(b, Math.cos(q) * (r + 0.22), Math.sin(q) * (r + 0.22), 0.12, c.iron, c.ink)
    }
  })
  box(b, x - 1.1, y + BR + 0.42, x + 1.1, 15, c.woodDark, c.ink)
  hatch(b, x - 1.1, y + BR + 0.42, x + 1.1, 15, 0.3, mix(c.woodDark, c.ink, 0.5), 0.025)
}

/** The gutter, from the rocker back along under everything to the middle of the house. */
export function drawGutter(b: Pen, t: number): void {
  const { from, to } = GUTTER
  if (!seen(b, HEAVEN.x, 12.5, from[0] + 1, 15.2)) return
  const c = tones(t)
  for (let x = to[0] + 1.6; x < from[0]; x += 4.05) box(b, x - 0.14, 14.2, x + 0.14, 15, c.woodDark, c.ink, LINE * 0.8)
  poly(b, [[from[0] + 0.55, from[1] + BR - 0.2], [from[0] + 0.55, from[1] + BR + 0.12], [to[0] - 0.1, to[1] + BR + 0.22], [to[0] - 0.1, to[1] + BR]], c.wood, c.ink)
}
export function drawGutterFront(b: Pen, t: number): void {
  const { from, to } = GUTTER
  if (!seen(b, HEAVEN.x, 12.5, from[0] + 1, 15.2)) return
  const c = tones(t)
  poly(b, [[from[0] + 0.4, from[1] + BR - 0.2], [from[0] + 0.4, from[1] + BR + 0.02], [to[0] + 0.3, to[1] + BR + 0.1], [to[0] + 0.3, to[1] + BR - 0.16]], mix(c.wood, c.cream, 0.22), c.ink)
}
