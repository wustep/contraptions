import { lerp } from '../../../../../../../src/core/ease'
import { makeRng } from '../../../../../../../src/core/rng'
import { mixHex } from '../../../../parts'
import { LAST } from './score'
import { type Brush, alpha, fill, gradient, line, oval, shell, smooth } from './paint'

/** Sky, haze, horizon, distant islands, headlands, water, sun. */
const skies: [number, string[]][] = [
  [0, ['#17445d', '#7ab9be', '#ffdaa0', '#729aa4', '#32566b', '#08374e', '#fff1bc']],
  [17, ['#0b5476', '#68c5ce', '#ffefc0', '#66a3af', '#146177', '#073651', '#fffadb']],
  [35, ['#123757', '#4ca0af', '#badbc6', '#508895', '#0b485f', '#082d49', '#fff9d2']],
  [58, ['#54487e', '#e89182', '#ffcf80', '#ac6d75', '#513f62', '#282749', '#fff0c5']],
  [74, ['#323465', '#be6271', '#ffb969', '#964e68', '#472f59', '#251c43', '#ffcf73']],
  [86, ['#181e4a', '#645583', '#e18477', '#644366', '#30264d', '#171a3a', '#ff9257']],
  [91, ['#0d1836', '#25375a', '#dc9482', '#563d62', '#221f42', '#12162e', '#ffc180']],
]

export function colors(t: number) {
  let i = 1
  while (t > skies[i][0] && i < skies.length - 1) i++
  const u = smooth(t, skies[i - 1][0], skies[i][0])
  return skies[i][1].map((color, j) => mixHex(skies[i - 1][1][j], color, u))
}

/** Flat-topped wind-pruned pines on the nearest ledges. */
function pine(g: Brush, color: string, x: number, y: number, size: number) {
  g.save()
  g.translate(x, y)
  g.scale(size, size)
  g.beginPath()
  g.moveTo(-.07, .2)
  g.quadraticCurveTo(.14, -.32, -.08, -.66)
  g.lineTo(-.25, -.92)
  g.quadraticCurveTo(.08, -.72, .08, -.35)
  g.lineTo(.34, -.74)
  g.lineTo(.09, -.22)
  g.lineTo(.09, .2)
  fill(g, color)
  oval(g, -.23, -.98, .36, .094, color)
  oval(g, -.36, -.91, .53, .062, color)
  oval(g, .33, -.72, .38, .074, color)
  oval(g, -.064, -.52, .47, .055, color)
  g.restore()
}

function islands(g: Brush, x: number, width: number, layer: number, color: string, haze: string) {
  const step = [7, 6.1, 12.2][layer]
  const pan = x * [.055, .137, .28][layer]
  const left = Math.floor((pan - width / 2) / step)
  const right = Math.ceil((pan + width / 2) / step)
  for (let i = left - 1; i <= right + 1; i++) {
    const rnd = makeRng(`lagoon/${layer}/${i}`)
    const mid = x - pan + (i + rnd.range(.12, .88)) * step
    const w = step * (layer === 2 ? rnd.range(.19, .48) : rnd.range(.5, .93))
    const h = rnd.range(.48, 1) * [2.28, 1.54, 1.04][layer]
    const lean = rnd.sign()
    g.save()
    g.translate(mid, .006)
    g.scale(lean, 1)
    const face = gradient(g, 0, -h, 0, 0, color, mixHex(color, haze, layer === 2 ? .21 : .6))
    if (layer === 2) {
      // The near shore drops away on one side. Leave a long reach of clear water after it.
      g.beginPath()
      g.moveTo(-w, 0)
      g.lineTo(-w * .56, -h * .13)
      g.lineTo(-w * .12, -h * .25)
      g.lineTo(-w * .06, -h * .66)
      g.lineTo(0, -h * .75)
      g.lineTo(w * .23, -h * .57)
      g.lineTo(w * .25, -h * .41)
      g.lineTo(w * .35, -h * .39)
      g.lineTo(w * .38, -h * .31)
      g.lineTo(w * .54, -h * .28)
      g.lineTo(w * .68, -h * .09)
      g.lineTo(w, 0)
      fill(g, face)
      for (let j = 0; j < 12; j++) {
        const u = rnd.range(.005, .221)
        pine(g, mixHex(color, haze, .068 + u * .11), u * w, -h * (.736 - u * .79), h * rnd.range(.12, .4))
      }
      for (let j = 0; j < 5; j++) {
        const u = rnd.range(.38, .53)
        pine(g, mixHex(color, haze, .135), u * w, -h * .27, h * rnd.range(.1, .26))
      }
      g.restore()
      continue
    }
    // Slender fluted faces in three planes. Build the skyline and the light-catching facets
    // from the same ridge points, so the light always stops at the silhouette.
    const cols = layer === 0 ? 14 : 23
    const phase = rnd.range(0, 6)
    const ridge: [number, number][] = []
    for (let j = 0; j <= cols; j++) {
      const u = 2 * j / cols - 1
      const height = 1 - Math.abs(u)
      const ridgelet = .64 + .15 * Math.sin(u * 13 + phase) + .22 * rnd.next()
      const y = -h * ridgelet * height ** (layer === 0 ? .8 : .56)
      ridge.push([u * w, y])
    }
    g.beginPath()
    g.moveTo(-w, 0)
    for (const [u, v] of ridge) g.lineTo(u, v)
    fill(g, face)
    g.clip()
    for (let j = 0; j < cols; j++) {
      const [u, v] = ridge[j]
      const [r, s] = ridge[j + 1]
      g.beginPath()
      g.moveTo(u, v)
      g.lineTo(r, s)
      g.lineTo(r - w * .075, lerp(s, 0, rnd.range(.45, 1)))
      fill(g, alpha(s > v ? haze : color, .07 + .26 * Math.abs(s - v) / h))
    }
    g.restore()
  }
}

export const sunOffset = (t: number) => lerp(3.25, -4.05, smooth(t, 0, 87)) - .49 * smooth(t, 63, 71)

export function sky(g: Brush, x: number, width: number, top: number, t: number, c: string[]) {
  const [high, haze, low, far, near, , sun] = c
  const left = x - width / 2
  g.fillStyle = gradient(g, 0, -5.8, 0, 0, high, haze, low)
  g.fillRect(left, top, width, 1 - top)
  const dusk = smooth(t, 68, 91)
  const sx = x + sunOffset(t)
  const sy = -2.37 - 1.12 * Math.sin(t * .048) + dusk * 2.75
  const r = 1.03 + .24 * smooth(t, 54, 81)
  oval(g, sx, sy, r, r, sun)
  // Ribbons of vapour at fixed distances, passing in front of the disc.
  const rng = makeRng('salt')
  for (let j = 0; j < 24; j++) {
    const u = x + rng.range(-14, 15) - .012 * x + t * rng.range(.008, .046)
    const y = rng.range(-4, -.36)
    const w = rng.range(.32, 2.6)
    g.beginPath()
    g.moveTo(u - w, y)
    g.bezierCurveTo(u, y + .02, u + w * .26, y - .14, u + w, y)
    fill(g, alpha(low, rng.range(.18, .52) * (1 - smooth(t, LAST - 2.8, LAST + .75))))
  }
  islands(g, x, width, 0, mixHex(far, low, .49), low)
  islands(g, x, width, 1, far, low)
  for (let i = 0; i < 11; i++) {
    const u = x + rng.range(-12, 12) - x * .067 + .038 * t
    const y = rng.range(-.82, -.22)
    oval(g, u, y, rng.range(.4, 2.3), rng.range(.009, .036), alpha(low, .27))
  }
  islands(g, x, width, 2, near, far)
  line(g, left, 0, left + width, 0, alpha(shell, .76), .024)
}

/** The underside of the strait. Refracted light and a bed of kelp. */
export function deep(g: Brush, x: number, width: number, bottom: number, t: number) {
  const left = x - width / 2
  g.fillStyle = gradient(g, 0, 0, 0, 6, '#86ddc1', '#128093', '#0e4769', '#092249', '#061c39')
  g.fillRect(left, 0, width, bottom)
  const pan = x * .34
  // Refract a bundle of parallel rays. Each has the direction of its local surface
  // normal. A broad penumbra keeps the field continuous where their paths cross.
  for (let j = Math.floor((pan - width / 2 - 1) * 4); j < (pan + width / 2 + 4) * 4; j++) {
    const u = j * .25
    const slope = -.36 + .19 * Math.cos(2.1 * u - .83 * t) + .056 * Math.sin(6.3 * u + 1.4 * t)
    const d = .21 + .11 * Math.cos(u * 8.5 - t)
    g.save()
    g.transform(1, 0, slope, 1, x - pan + u, 0)
    g.fillStyle = gradient(g, -d, 0, d, 0, '#deffc500', '#deffc51c', '#deffc500')
    g.fillRect(-d, 0, 2 * d, 6)
    g.restore()
  }
  g.fillStyle = gradient(g, 0, 1, 0, 6, '#147c9000', '#0c3d6644', '#092249aa', '#061c39')
  g.fillRect(left, 0, width, 6)
  for (let layer = 0; layer < 3; layer++) {
    const k = .2 * (1 + layer)
    const s = Math.floor(x * k - width / 2)
    for (let j = s - 3; j < s + width + 3; j++) {
      const rnd = makeRng(`oarweed/${layer}/${j}`)
      const u = x - x * k + j
      const h = 4.87 + .82 * layer + .67 * Math.sin(j * .67) + rnd.range(-.6, .3)
      const face = ['#083b5b', '#07294b', '#061b39'][layer]
      g.beginPath()
      g.moveTo(u - 1.45, h + 2.25)
      g.quadraticCurveTo(u - .85, h - .36, u + .06, h)
      g.lineTo(u + .88, h + 2.25)
      g.lineTo(u + .88, Math.max(bottom, h + 2.25))
      g.lineTo(u - 1.45, Math.max(bottom, h + 2.25))
      fill(g, face)
      // Blades rooted in the rock. Long fronds lag their neighbours in the same current.
      for (let m = 0; m < 8; m++) {
        const bx = u + rnd.range(-.48, .12)
        const y = h + rnd.range(-.91, .24)
        const a = .18 * Math.sin(t * 1.13 + j * 1.6 + y)
        const d = rnd.range(.024, .09)
        const tip = bx + a + rnd.range(-.24, .24)
        g.beginPath()
        g.moveTo(bx, h + .64)
        g.bezierCurveTo(bx + a, h + .1, tip - .23 - a, y + .34, tip, y)
        g.bezierCurveTo(tip - .23 - a + d * 2, y + .35, bx + a + d, h + .2, bx + .02, h + .64)
        fill(g, face)
      }
    }
  }
}
