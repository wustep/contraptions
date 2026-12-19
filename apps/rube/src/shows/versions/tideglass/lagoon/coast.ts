import { lerp } from '../../../../../../../src/core/ease'
import { makeRng } from '../../../../../../../src/core/rng'
import { mixHex } from '../../../../parts'
import { type Brush, alpha, fill, gradient, line, oval, shell, smooth, stroke } from './paint'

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

function islands(g: Brush, x: number, width: number, layer: number, color: string, haze: string) {
  const step = [4.8, 7.2, 11][layer]
  const pan = x * [.042, .119, .26][layer]
  const left = Math.floor((pan - width / 2) / step)
  const right = Math.ceil((pan + width / 2) / step)
  for (let i = left - 1; i <= right + 1; i++) {
    const rnd = makeRng(`lagoon/${layer}/${i}`)
    const mid = x - pan + (i + rnd.range(.08, .92)) * step
    const w = step * rnd.range(.32, .82)
    const h = rnd.range(.33, 1.0) * [2.1, 1.6, 1.36][layer]
    const face = gradient(g, 0, -h, 0, 0, color, mixHex(color, haze, .35))
    // Thin, split basalt columns, with the ledges in shadow.
    g.save()
    g.translate(mid, 0)
    g.scale(rnd.sign() * w, -h)
    g.beginPath()
    g.moveTo(-1, 0)
    let v = 0
    for (let j = 0; j < 34; j++) {
      const u = j / 17 - 1
      const cut = .12 * Math.cos(11 * u) + .08 * Math.sin(19 * u)
      const y = Math.min(1, Math.pow(1 - Math.abs(u), .96) * (1 + cut + rnd.range(-.08, .08)))
      g.lineTo(u - .014, v)
      g.lineTo(u, y)
      v = y
    }
    g.lineTo(1, -.06)
    g.lineTo(-1, -.06)
    g.closePath()
    // Paint the vertical wash in the original coordinates.
    g.restore()
    fill(g, face)
  }
}

export function sky(g: Brush, x: number, width: number, top: number, t: number, c: string[]) {
  const [high, haze, low, far, near, , sun] = c
  const left = x - width / 2
  g.fillStyle = gradient(g, 0, -5.8, 0, 0, high, haze, low)
  g.fillRect(left, top, width, 1 - top)
  const dusk = smooth(t, 62, 92)
  const sx = x + lerp(3.25, -3.7, smooth(t, 0, 86))
  const sy = -2.4 - 1.24 * Math.sin(t * .048) + dusk * 2.1
  oval(g, sx, sy, .85, .85, sun)
  // Ribbons of vapour at fixed distances, passing in front of the disc.
  const rng = makeRng('salt')
  for (let j = 0; j < 24; j++) {
    const u = x + rng.range(-14, 15) - .012 * x + t * rng.range(.008, .046)
    const y = rng.range(-4, -.36)
    const w = rng.range(.32, 2.6)
    g.beginPath()
    g.moveTo(u - w, y)
    g.bezierCurveTo(u, y + .02, u + w * .26, y - .14, u + w, y)
    fill(g, alpha(low, rng.range(.18, .52)))
  }
  islands(g, x, width, 0, mixHex(far, low, .48), low)
  islands(g, x, width, 1, far, low)
  islands(g, x, width, 2, near, far)
  line(g, left, 0, left + width, 0, alpha(shell, .76), .024)
}

/** The underside of the strait. Refracted shafts labile at their mouths and broad in the deeps. */
export function deep(g: Brush, x: number, width: number, bottom: number, t: number) {
  const left = x - width / 2
  g.fillStyle = gradient(g, 0, 0, 0, 7, '#85d8bd', '#147c90', '#0c3d66', '#092249', '#06152e')
  g.fillRect(left, 0, width, bottom)
  const pan = x * .34
  const lit = gradient(g, 0, 0, 0, 7, '#e1ffcf3d', '#99ebde11', '#74d9eb00')
  for (let j = Math.floor(pan - width); j < pan + width + 6; j++) {
    const a = j * 7.64 + t
    const u = x - pan + j + .38 * Math.sin(a * .7)
    const w = .35 + .26 * Math.sin(a)
    g.beginPath()
    g.moveTo(u, 0)
    g.lineTo(u + w, 0)
    g.lineTo(u - 2.5 + w, 7)
    g.lineTo(u - 3.8, 7)
    fill(g, lit)
  }
  for (let layer = 0; layer < 3; layer++) {
    const k = .2 * (1 + layer)
    const s = Math.floor(x * k - width / 2)
    for (let j = s - 3; j < s + width + 3; j++) {
      const rnd = makeRng(`oarweed/${layer}/${j}`)
      const u = x - x * k + j
      const h = 4.32 + .76 * layer + .64 * Math.sin(j * .67) + rnd.range(-.6, .3)
      const face = ['#083b5b', '#07294b', '#061b39'][layer]
      g.beginPath()
      g.moveTo(u - 1.45, bottom)
      g.quadraticCurveTo(u - .35, h - .66, u + .06, h)
      g.lineTo(u + .68, bottom)
      fill(g, face)
      for (let m = 0; m < 9; m++) {
        const bx = u + rnd.range(-.6, .15)
        const y = h + rnd.range(-.45, .24)
        const a = .22 * Math.sin(t + j * 2 + y)
        g.beginPath()
        g.moveTo(bx, h + .64)
        g.bezierCurveTo(bx + a, h + .2, bx - .19, y + .18, bx + a, y)
        stroke(g, face, rnd.range(.012, .04))
      }
    }
  }
}
