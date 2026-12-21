import type { Pt } from '../../../../parts'
import { BR, CRADLE, HEAVEN } from './geo'
import { tones } from './look'
import { at as set, box, disc, glide, lerp, line, mix, pin, poly, rgba, rod, seen, wash, type Pen } from './pen'
import { CUE, notes } from './music'
import { cradleTip, heavenY } from './route'
import { onStage } from './sky'

/**
 * The lift in the middle of the house, for whatever is to be in the sky: a crescent of card, lying on its back, on a
 * carriage between two wires. With the ball in it it is the moon. The song comes back at the end in the bass, and so
 * does the cradle, with a fan of rays shut up behind it that opens a blade each way on every note.
 */

/** Every note of the song in the bass: a blade each. */
export const RAY_NOTES: readonly number[] = notes(129, 137, (n) => n.r === 'tune').map((n) => n.t).filter((t, i, all) => i === 0 || t - all[i - 1] > 0.02)
const BLADES = RAY_NOTES.length

/** The fan's spread, in blades each side of the middle one. */
function spread(t: number): number {
  let s = 0
  for (const n of RAY_NOTES) s += glide(t, n, n + 0.9)
  return s
}
/** The rays, behind the crescent and behind the sea. */
export function drawRays(b: Pen, t: number): void {
  if (t < CUE.sun - 8) return
  const c = tones(t)
  const y = heavenY(t)
  onStage(b, () => {
    const s = spread(t)
    // The fan is shut up small till the song comes in, and put out on its first note.
    const out = glide(t, CUE.sun - 0.12, CUE.sun + 0.95)
    if (out < 0.002 && -y < 2) return
    const pitch = (Math.PI * 0.56) / BLADES
    const L = 30
    set(b, HEAVEN.x, y + CRADLE.in - CRADLE.up - BR, 0, () => {
      // The outermost first: each lies on the one outside it.
      for (let i = BLADES; i >= 0; i--) for (const side of i ? [-1, 1] : [1]) {
        const a = side * Math.min(i, s) * pitch
        // A hair wider than its share, so that no two of them show the sky between.
        const w = pitch * 0.52
        const r0 = 0.9
        const far = lerp(1.3, L, out)
        const pts: Pt[] = [[-Math.sin(w) * r0, -r0], [-Math.sin(w) * far, -far], [Math.sin(w) * far, -far], [Math.sin(w) * r0, -r0]]
        set(b, 0, 0, a, () => poly(b, pts, i % 2 ? mix(c.cream, '#F2CE8E', 0.55) : mix(c.brass, '#F6DCA0', 0.5), rgba(mix(c.woodDark, c.ink, 0.2), 0.55), 0.035))
      }
      // The boss they turn on: the sun's own disc, with the ball for its heart.
      const rim = rgba(mix(c.woodDark, c.ink, 0.2), 0.7)
      disc(b, 0, 0, 1.62, mix(c.cream, '#F6D793', 0.5), rim, 0.045)
      disc(b, 0, 0, 1.38, null, rim, 0.025)
    })
  })
}

/** The two wires, the carriage, and the crescent. */
export function drawLift(b: Pen, t: number): void {
  const c = tones(t)
  const { x, gauge } = HEAVEN
  const y = heavenY(t)
  if (!seen(b, x - 3, -34, x + 3, 15)) return
  const wire = mix(c.iron, c.sky[2], 0.35)
  // Two cords, each over a sheave under the tie-beam: they guide it and haul it both.
  for (const s of [-1, 1]) {
    line(b, x + s * gauge, -31.9, x + s * gauge, 15, wire, 0.05)
    if (!seen(b, x + s * gauge - 1, -34, x + s * gauge + 1, -30)) continue
    rod(b, x + s * (gauge + 0.36), -31.9, x + s * (gauge + 0.36), -33.4, 0.2, c.woodDark, c.ink)
    pin(b, x + s * (gauge + 0.36), -31.9, 0.36, c.brass, c.ink)
  }
  // The carriage: a cross-bar with a shoe on either wire.
  rod(b, x - gauge, y + 1.72, x + gauge, y + 1.72, 0.16, c.wood, c.ink)
  for (const s of [-1, 1]) box(b, x + s * gauge - 0.16, y + 1.36, x + s * gauge + 0.16, y + 2.08, c.brass, c.ink, 0.04)
  crescent(b, t, x, y)
}
/** Where the two circles of a crescent cross, round each of them: its horns. */
function horns(r: number, inner: number, up: number): [number, number] {
  const hy = (r * r - inner * inner + up * up) / (-2 * up)
  const hx = Math.sqrt(r * r - hy * hy)
  return [Math.atan2(hy, hx), Math.atan2(hy + up, hx)]
}
/** A crescent on its back: the inside of a circle `up` above the middle, out of a circle of `r`. */
export function crescentPath(b: Pen, x: number, y: number, r: number, inner: number, up: number): void {
  const [a0, b0] = horns(r, inner, up)
  b.g.beginPath()
  b.g.arc(x, y, r, a0, Math.PI - a0)
  b.g.arc(x, y - up, inner, Math.PI - b0, b0, true)
  b.g.closePath()
}
function crescent(b: Pen, t: number, x: number, y: number): void {
  const c = tones(t)
  const { r, in: inner, up } = CRADLE
  const a0 = horns(r, inner, up)[0]
  const shape = () => crescentPath(b, 0, 0, r, inner, up)
  set(b, x + 0.13, y - 0.13, cradleTip(t), () => {
    shape()
    wash(b, rgba(c.ink, 0.25), null)
  })
  set(b, x, y, cradleTip(t), () => {
    shape()
    wash(b, c.moon, c.ink, 0.055)
    // A line inside the edge, and a few cuts of shading: card, engraved.
    b.g.beginPath()
    b.g.arc(0, 0, r - 0.16, a0 + 0.32, Math.PI - a0 - 0.32)
    wash(b, null, mix(c.moon, c.ink, 0.4), 0.028)
    if (b.k > 14) {
      b.g.beginPath()
      for (let i = -4; i <= 4; i++) {
        const q = Math.PI / 2 + i * 0.16
        b.g.moveTo(Math.cos(q) * (r - 0.26), Math.sin(q) * (r - 0.26))
        b.g.lineTo(Math.cos(q) * (r - 0.44 - 0.16 * (1 - Math.abs(i) / 5)), Math.sin(q) * (r - 0.44 - 0.16 * (1 - Math.abs(i) / 5)))
      }
      wash(b, null, mix(c.moon, c.ink, 0.4), 0.028)
    }
  })
}
