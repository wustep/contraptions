import { makeRng } from '../../../../../../../src/core/rng'
import { fill, line, mix, oval, type Canvas } from './ink'
import { TAU, wave, wind } from './motion'
import type { Sky } from './sky'

// A spray bows at its root. The last twig catches up after it, with a little torsion in the petals.
const sprays = [
  [192, -27, .42, .79], [269, -10, .8, .53], [233, 16, 1.26, .71],
  [78, 5, .75, .56], [-13, 29, 1.24, 1.21], [-32, 167, 1.08, .49],
  [1590, 52, 2.44, .94], [1552, 86, 1.7, .78], [1518, 47, 2.9, .98],
  [1459, 3, 3.22, .61], [1655, 92, 1.93, 1.2], [1761, 65, 2.1, .83],
  [-147, 115, .06, 1], [-246, 4, .61, .76], [1690, -56, 3.55, .92],
  [57, -142, .52, 1], [289, -95, .34, .9], [467, -80, .6, .68], [1360, -103, 2.9, 1.1],
]

const rng = makeRng('bellwater/plum')
const buds = sprays.map(() => Array.from({ length: 21 }, (_, j) => ({
  x: j * 6.2, y: rng.range(-17, 18) - 19 * Math.sin(j * .24),
  size: rng.range(3, 13) * (1 - .022 * j), color: rng.int(0, 4), turn: rng.range(0, TAU),
})))

let flower: Path2D | undefined
function petals() {
  const shape = new Path2D()
  for (let j = 0; j < 5; j++) {
    const a = j * TAU / 5
    const x = .6 * Math.cos(a)
    const y = .6 * Math.sin(a)
    shape.moveTo(0, 0)
    shape.ellipse(x, y, .66, .48, a, 0, TAU)
  }
  return shape
}

export function plum(g: Canvas, t: number, s: Sky) {
  const air = wind(t)
  const wood = mix('#351e2b', '#080f24', s.night)
  const inks = ['#9e2440', '#d83a48', '#ff695b', '#ffae87', '#ffe6be'].map(c => mix(c, '#1d2452', s.night * .65))
  const center = mix('#ffdf81', '#b88468', s.night)
  fill(g, 'M-1500 177 Q-334 204 -106 55 Q-3 -48 206 -31 L349 -17 Q-29 -19 -231 268 L-1500 329Z M-142 -114 Q-19 43 56 6 L179 -14 Q9 66 -68 4Z M-174 48 L48 -154 Q211 -96 340 -114 L536 -57 Q86 -118 63 -121 L-49 45Z', wood)
  fill(g, 'M2800 -290 L1721 -46 Q1551 69 1463 -22 L1400 -18 Q1482 14 1549 65 L1467 108 Q1551 79 1613 82 Q1707 177 1724 297 L1780 100 L2800 25 Z M1695 -2 L1469 -105 L1320 -142 L1469 -127 L1736 -54 Z', wood)
  line(g, 'M-99 97 Q-15 63 -4 120 T-3 236 M-10 1 Q140 -48 260 -8 M1471 39 Q1551 73 1593 46 M1553 56 L1507 149 M1698 89 Q1614 100 1595 240', wood, 7)
  const m = g.getTransform()
  for (const [i, [x, y, a, size]] of sprays.entries()) {
    if (m.f + (y + 158 * size) * m.d < 0 ||
        m.e + (x + 158 * size) * m.a < 0 || m.e + (x - 158 * size) * m.a > g.canvas.width) continue
    g.save()
    g.translate(x, y)
    g.rotate(a + .057 * wave(t, 23, i) - .09 * air)
    g.scale(size, size)
    fill(g, 'M-20 -7 Q48 -26 82 -2 L146 20 L82 2 Q41 -15 -20 7Z M28 -14 L88 -48 L38 -12Z', wood)
    for (const bud of buds[i]) {
      const cy = bud.y + .07 * bud.x * wave(t, 31, i)
      const root = -18 * Math.sin(bud.x / 24)
      g.strokeStyle = wood
      g.lineWidth = 1.6
      g.beginPath()
      g.moveTo(bud.x - 12, root)
      g.lineTo(bud.x, cy)
      g.stroke()
      if (bud.size < 5) {
        oval(g, bud.x, cy, bud.size * 1.22, bud.size * .75, inks[bud.color], bud.turn)
      } else {
        g.save()
        g.translate(bud.x, cy)
        g.rotate(bud.turn + .16 * wave(t, 35, bud.turn))
        g.scale(bud.size, bud.size * .94)
        fill(g, flower ??= petals(), inks[bud.color])
        oval(g, 0, 0, .41, .39, inks[0])
        oval(g, -.09, -.05, .18, .18, center)
        g.restore()
      }
    }
    g.restore()
  }
}
