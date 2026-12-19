import { mixHex } from '../../../../parts'
import { type Brush, silk } from './brush'
import { launch } from './flight'
import { ease, mix } from './motion'

export const water = 1040
const noise = (i: number) => {
  const n = Math.sin(0.77 + i * 452.334) * 8419.144
  return n - Math.floor(n)
}

function contour(x: number, layer: number) {
  const u = x + 290 * layer
  function hill(s: number) {
    const i = Math.floor(u / s), k = u / s - i
    return mix(noise(i), noise(i + 1), k)
  }
  return 0.072 + 0.83 * hill(layer === 2 ? 156 : 238) + 0.163 * hill(68) + 0.054 * hill(23) + 0.011 * hill(4)
}

function ridge(b: Brush, x: number, y: number, h: number, left: number, right: number, top: string, foot: string, layer: number) {
  const a = Math.floor((left - x) / 4) - 45, z = Math.ceil((right - x) / 4) + 45
  const edge: number[] = [], forest: number[] = []
  const height = (i: number) => h * contour(i * 4, layer)
  for (let i = a; i <= z; i++) {
    const sx = x + i * 4, sy = y - height(i)
    edge.push(sx, sy)
    if (layer !== 3) continue
    const tall = 1 + (3 + 9 * noise(Math.floor(i / 12))) * noise(i + 50) ** 1.8
    forest.push(sx - 2.5, sy + 1, sx, sy - tall, sx + 2.2, sy + 1)
  }
  const path = [...edge, x + z * 4, y, x + a * 4, y]
  b.path(b.grade(y - h, y, [top, foot]), path)
  if (layer <= 2) {
    b.g.save()
    b.g.clip()
    // Cut just one face per peak. These irregular ridges meet the silhouette
    // exactly, then fork and disappear into the same mist as the valley floor.
    for (let i = a + 1; i < z; i++) {
      const summit = height(i)
      if (summit < 0.44 * h || summit < height(i - 1) || summit < height(i + 1)) continue
      if (summit < height(i - 6) || summit < height(i + 6)) continue
      const sx = x + 4 * i, sy = y - summit
      const run = (0.28 + 0.5 * noise(i - 318)) * summit
      const lit = b.grade(sy, sy + run, [silk + (layer === 1 ? '87' : '44'), silk + '00'])
      const fall = 0.05 + noise(i) * 0.34
      b.path(lit, [sx, sy, sx - run * fall * 0.62, sy + run * 0.32, sx - run * fall * 0.38, sy + run * 0.29,
        sx - run * fall * 1.2, sy + run * 0.8, sx - run * 0.68, sy + run, sx - run * 0.37, sy + run * fall,
        sx - run * 0.55, sy + run * 0.38, sx - run * 0.27, sy + run * 0.16, sx - run * 0.47, sy + run * 0.13])
      if (summit > h * 0.78 && layer === 1) {
        b.path(lit, [sx, sy, sx + 44, sy + 9, sx + 84, sy + 59, sx + 31, sy + 34, sx + 50, sy + 72, sx + 8, sy + 19])
      }
    }
    b.g.restore()
  }
  if (forest.length) {
    b.path(b.grade(y - h, y, [top, foot]), [...forest, ...path.slice(-4)])
    b.group(0, y, 0, () => {
      b.g.scale(1, -0.34)
      b.g.translate(0, -y)
      b.wash(0.22, () => b.path(b.grade(y - h, y, [foot, top]), path))
    })
  }
}

/** Flat ribbons of mist, sheared by the wind. */
function veil(b: Brush, x: number, y: number, w: number, h: number, color: string) {
  b.group(x, y, 0, () => {
    b.g.scale(w / 300, h / 20)
    b.shape(color, 'M-170 0 Q-54 -4 -32 -9 Q12 -14 40 -7 Q61 -5 88 -4 L167 -2 L86 0 Q65 2 98 4 L124 6 L-94 7 L-34 4 Q-26 1 -50 1Z')
    b.path(color, [-147, 11, -62, 9, 7, 11])
  })
}

function islet(b: Brush, x: number, y: number, i: number, color: string) {
  function grove() {
    b.shape(color, 'M-109 0 Q-82 -4 -74 -8 L-25 -14 Q-11 -17 15 -13 L33 -15 L48 -8 Q70 -6 103 0Z')
    for (let n = 0; n < 13; n++) {
      const k = n + 26 * i
      const dx = noise(k) * 136 - 68
      const h = (0.49 + 0.75 * noise(k + 13)) * (57 - Math.abs(dx) * 0.71)
      b.path(color, [dx - 1, -5, dx, -h - 6, dx + 1, -5])
      for (let j = 1; j <= 4; j++) {
        const w = h * (j + 1) * 0.027
        const a = -h - 8 + (j - 1) * h * 0.175
        b.path(color, [dx - w, a + h * 0.3, dx, a - 2, dx + w, a + h * 0.26, dx, a + h * 0.24])
      }
    }
  }
  b.group(x, y, 0, () => {
    b.g.scale(noise(i) + 0.59, 0.96)
    grove()
    b.g.scale(1, -0.47)
    b.wash(0.29, grove)
    b.dot(silk, 10, -1, 125, 0.9)
  })
}

export function landscape(b: Brush, t: number, left: number, right: number, top: number, bottom: number) {
  const cam = { x: (left + right) / 2, y: (top + bottom) / 2 }
  const morning = ease(5, launch + 9, t)
  const high = ease(launch + 0.7, launch + 12, t)
  const color = (a: string, z: string) => mixHex(a, z, morning)
  const mist = color('#FCE9CB', '#FFE0AF')
  const horizon = Math.min(943, cam.y * 0.76 + 303)
  const sky = b.grade(horizon - 820, horizon, [color('#3F828D', '#477F91'), color('#7CB6BA', '#95B9B9'), color('#C9DDCD', '#F7D6AC'), color('#F7E4C0', '#FFA97F'), mist])
  b.rect(sky, left, top, right - left, bottom - top)
  const sunX = cam.x * 0.94 + 167 + 153 * morning - 217 * high
  const sunY = horizon - 219 - 115 * morning - 11 * high
  b.dot('#FFF3CC', sunX, sunY, 88 + 61 * morning)
  // Parallax is in world space. Changing the size of a still or using Zoom
  // exposes another part of the same bank of cloud.
  const drift = cam.x * 0.84 - t * 3
  for (let i = Math.floor((left - drift) / 350) - 1; i <= Math.ceil((right - drift) / 350) + 1; i++) {
    const x = drift + i * 350
    const y = horizon - 214 - noise(i + 100) * 441
    b.wash(0.53, () => veil(b, x, y, 160 + 374 * noise(i), 7 + 22 * noise(i - 3), silk))
  }
  const bank = horizon + high * 192
  const layer = (i: number, speed: number, y: number, h: number, a: string, z: string) =>
    ridge(b, cam.x * (1 - speed), y, h, left, right, a, z, i)
  layer(1, 0.17, bank, 348, color('#699DA4', '#C57868'), mist)
  b.wash(0.53, () => veil(b, cam.x * 0.74 + 300, bank - 121, 810, 29, silk))
  layer(2, 0.28, bank, 216, color('#59969C', '#836F71'), color('#D0D8BE', '#F9CA99'))
  for (let i = -1; i < 6; i++) {
    const x = cam.x * 0.62 + 824 * i + 37 - t * 3.5
    if (x < left - 450 || x > right + 450) continue
    b.wash(0.45, () => veil(b, x, bank - (73 + 43 * noise(i)), 649, 18, mist))
  }
  const waterline = bank - 2
  b.rect(b.grade(waterline, Math.max(waterline + 240, water + 136), [color('#E5DEC2', '#F6D4A3'), color('#75B1AE', '#82AC9F'), '#336875']), left, waterline, right - left, Math.max(0, bottom - waterline))
  layer(3, 0.42, bank, 98, color('#366875', '#375467'), color('#91B4A9', '#ADA68C'))
  for (const [i, at] of [186, 949, 1626, 2280, 3347, 3582, 4500].entries()) {
    const x = cam.x * 0.4 + at
    if (x < left - 210 || x > right + 210) continue
    islet(b, x, bank + 19 + noise(i) * 31, i, color('#457779', '#536A75'))
  }
  if (bottom <= bank) return
  b.rect(mist, left, bank, right - left, 0.9)
  for (let i = 0; i < 39; i++) {
    const d = noise(i) ** 2, w = 7 + noise(i + 5) * 89
    const x = sunX + (noise(i + 7) - 0.5) * (104 + 105 * d) + 17 * Math.sin(i + t)
    const y = bank + 3 + d * 340
    b.wash(0.65 - d / 2, () => b.dot(silk, x, y, w, 0.5 + noise(i) * 1.4))
  }
  for (let i = Math.floor(left / 83) - 1; i <= Math.ceil(right / 83) + 1; i++) {
    for (let j = 0; j < 7; j++) {
      const k = 17 * i + j
      const x = i * 83 + noise(k) * 81 + Math.sin(t * 0.8 + k) * 5
      const y = bank + noise(k + 4) ** 1.5 * 464
      b.wash(0.23, () => b.dot(k % 2 ? silk : '#407682', x, y, 7 + noise(k + 1) * 40, 0.35 + noise(k + 2) * 0.86))
    }
  }
}
