import type { Pt } from '../../../../parts'
import { STAGE } from './geo'
import { curtain } from './drive'
import { tones } from './look'
import { box, curve, disc, lerp, line, mix, poly, wash, type Pen } from './pen'
import { onStage } from './sky'

/** The curtain: a painted drop with a roller in its foot, that winds itself up as it is hauled. */
export function drawCurtain(b: Pen, t: number): void {
  const up = curtain(t)
  if (up >= 0.999) return
  const c = tones(t)
  const ground = '#3E5C68'
  const deep = '#2F4853'
  onStage(b, () => {
    const foot = lerp(-0.75, STAGE.y0 - 1.5, up)
    b.g.save()
    b.g.beginPath()
    b.g.rect(STAGE.x0 - 1, STAGE.y0 - 1, 34, foot - STAGE.y0 + 1)
    b.g.clip()
    box(b, STAGE.x0 - 1, STAGE.y0 - 1, STAGE.x1 + 1, 0, ground)
    // Folds, painted.
    for (let x = STAGE.x0; x < STAGE.x1; x += 1.6) {
      poly(b, [[x, STAGE.y0], [x + 0.62, STAGE.y0], [x + 0.5, 0], [x + 0.12, 0]], deep)
      line(b, x + 1.1, STAGE.y0, x + 1.06, 0, mix(ground, '#FFFFFF', 0.12), 0.05)
    }
    // Swags along the top, with tassels, and a band along the foot.
    const n = 6
    const w = (STAGE.x1 - STAGE.x0) / n
    for (let i = 0; i < n; i++) {
      const x = STAGE.x0 + i * w
      const pts: Pt[] = [[x, STAGE.y0]]
      for (let k = 0; k <= 14; k++) pts.push([x + (k / 14) * w, STAGE.y0 + 1.1 + 2.5 * Math.sin((k / 14) * Math.PI)])
      pts.push([x + w, STAGE.y0])
      poly(b, pts, mix(ground, c.iron, 0.4), c.ink)
      for (const d of [0.62, 1.2]) curve(b, pts.slice(1, -1).map(([px, py]): Pt => [px, STAGE.y0 + (py - STAGE.y0) * (1 - d * 0.3) - 0.1]), mix(ground, c.ink, 0.35), 0.04)
      curve(b, pts.slice(1, -1), c.brass, 0.17)
    }
    for (let i = 1; i < n; i++) {
      const x = STAGE.x0 + i * w
      poly(b, [[x - 0.2, STAGE.y0 + 1.1], [x + 0.2, STAGE.y0 + 1.1], [x + 0.34, STAGE.y0 + 3.0], [x - 0.34, STAGE.y0 + 3.0]], c.brass, c.ink)
      disc(b, x, STAGE.y0 + 1.05, 0.3, c.brass, c.ink)
    }
    box(b, STAGE.x0, -2.7, STAGE.x1, -2.35, c.brass, c.ink)
    box(b, STAGE.x0, -2.15, STAGE.x1, -2.03, c.brass, null)
    // A crescent in the middle, lying on its back, and rays over it: what the evening will come to.
    b.g.beginPath()
    b.g.arc(0, -8.7, 2.5, -0.2, Math.PI + 0.2)
    b.g.arc(0, -10.4, 2.95, Math.PI - 0.42, 0.42, true)
    b.g.closePath()
    wash(b, c.brass, c.ink, 0.06)
    for (let i = -4; i <= 4; i++) {
      const q = -Math.PI / 2 + i * 0.27
      const r0 = 1.9
      const r1 = i % 2 ? 3.1 : 3.9
      poly(b, [[Math.cos(q - 0.07) * r0, -8.7 + Math.sin(q - 0.07) * r0], [Math.cos(q) * r1, -8.7 + Math.sin(q) * r1], [Math.cos(q + 0.07) * r0, -8.7 + Math.sin(q + 0.07) * r0]], c.brass, c.ink, 0.04)
    }
    b.g.restore()
    const r = 0.36 + 0.55 * Math.sqrt(up)
    box(b, STAGE.x0 - 1, foot - r, STAGE.x1 + 1, foot + r, mix(ground, c.cream, 0.24), c.ink)
    line(b, STAGE.x0 - 1, foot + r * 0.4, STAGE.x1 + 1, foot + r * 0.4, mix(ground, c.ink, 0.4), 0.04)
    line(b, STAGE.x0 - 1, foot - r * 0.45, STAGE.x1 + 1, foot - r * 0.45, mix(ground, c.cream, 0.6), 0.04)
  })
}
