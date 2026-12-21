import type { Pt } from '../../../../parts'
import { CRADLE, GUTTER, HEAVEN, STAGE } from './geo'
import { tones } from './look'
import { TAU, at as set, box, clamp, glide, line, mix, pin, poly, rgba, rod, rope, seen, wash, type Pen } from './pen'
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
    const pitch = (Math.PI * 0.56) / BLADES
    const L = 30
    set(b, HEAVEN.x, y + 0.3, 0, () => {
      // The outermost first: each lies on the one outside it.
      for (let i = BLADES; i >= 0; i--) for (const side of i ? [-1, 1] : [1]) {
        const a = side * Math.min(i, s) * pitch
        const w = pitch * 0.5
        const r0 = 1.6
        const far = i % 2 ? L : L * 0.92
        const pts: Pt[] = [[-Math.sin(w * 0.5) * r0, -r0], [-Math.sin(w * 0.98) * far, -far], [Math.sin(w * 0.98) * far, -far], [Math.sin(w * 0.5) * r0, -r0]]
        set(b, 0, 0, a, () => poly(b, pts, i % 2 ? mix(c.cream, '#F2CE8E', 0.55) : mix(c.brass, '#F6DCA0', 0.5), rgba(mix(c.woodDark, c.ink, 0.2), 0.55), 0.035))
      }
    })
  })
}

/** The two wires, the carriage, and the crescent. */
export function drawLift(b: Pen, t: number): void {
  const c = tones(t)
  const { x, foot, gauge } = HEAVEN
  const y = heavenY(t)
  if (!seen(b, x - 3, -34, x + 3, 15)) return
  const wire = mix(c.iron, c.sky[2], 0.35)
  for (const s of [-1, 1]) line(b, x + s * gauge, -31.6, x + s * gauge, 15, wire, 0.045)
  // What hauls it: a cord to a sheave under the tie-beam.
  rope(b, [[x, -31.9], [x, y + 1.6]], mix(c.rope, c.sky[1], 0.3), rgba(c.ink, 0.7), 0.05)
  if (seen(b, x - 2, -34, x + 2, -30)) {
    pin(b, x, -31.9, 0.5, c.brass, c.ink)
    rod(b, x, -31.9, x, -33.4, 0.24, c.woodDark, c.ink)
  }
  // The carriage: a cross-bar with a shoe on either wire.
  rod(b, x - gauge, y + 1.72, x + gauge, y + 1.72, 0.16, c.wood, c.ink)
  for (const s of [-1, 1]) box(b, x + s * gauge - 0.16, y + 1.36, x + s * gauge + 0.16, y + 2.08, c.brass, c.ink, 0.04)
  crescent(b, t, x, y)
  void [foot, STAGE, GUTTER, clamp, TAU]
}
function crescent(b: Pen, t: number, x: number, y: number): void {
  const c = tones(t)
  const { r, in: inner, up } = CRADLE
  // Where the two circles cross: the horns.
  const hy = (r * r - inner * inner + up * up) / (-2 * up)
  const hx = Math.sqrt(r * r - hy * hy)
  const a0 = Math.atan2(hy, hx)
  const b0 = Math.atan2(hy + up, hx)
  const shape = () => {
    const { g } = b
    g.beginPath()
    g.arc(0, 0, r, a0, Math.PI - a0)
    g.arc(0, -up, inner, Math.PI - b0, b0, true)
    g.closePath()
  }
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
