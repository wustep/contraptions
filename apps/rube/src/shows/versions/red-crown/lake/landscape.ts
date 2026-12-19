import { mixHex } from '../../../../parts'
import { type Brush, silk } from './brush'
import { frame } from './camera'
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
  return 0.12 + 0.73 * hill(238) + 0.23 * hill(65) + 0.086 * hill(19) + 0.014 * hill(4)
}

function ridge(b: Brush, x: number, y: number, h: number, left: number, right: number, top: string, foot: string, layer: number) {
  const a = Math.floor((left - x) / 4), z = Math.ceil((right - x) / 4)
  const edge: number[] = []
  const forest: number[] = []
  const face: number[] = []
  for (let i = a; i <= z; i++) {
    const sx = x + i * 4
    const sy = y - h * contour(i * 4, layer)
    if (layer === 1 && edge.length && sy < edge.at(-1)!) {
      face.push(sx - 4, edge.at(-1)!, sx, sy, sx - 0.14 * h, sy + 0.47 * h, sx - 4, edge.at(-1)!)
    }
    edge.push(sx, sy)
    if (layer !== 3) continue
    const tall = noise(i + 50) * 11 + 1
    forest.push(sx - 2.5, sy + 1, sx, sy - tall, sx + 2.2, sy + 1)
  }
  const path = [...edge, x + z * 4, y, x + a * 4, y]
  b.path(b.grade(y - h, y, [top, foot]), path)
  if (face.length) b.wash(0.135, () => {
    b.g.save()
    b.g.clip()
    for (let i = 0; i < face.length; i += 8) b.path(silk, face.slice(i, i + 8))
    b.g.restore()
  })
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

export function landscape(b: Brush, t: number, left: number, right: number, top: number, bottom: number) {
  const cam = frame(t)
  const morning = ease(5, launch + 9, t)
  const high = ease(launch + 0.7, launch + 12, t)
  const color = (a: string, z: string) => mixHex(a, z, morning)
  const mist = color('#FCE9CB', '#FFE0AF')
  const horizon = Math.min(943, cam.y * 0.76 + 303)
  const sky = b.grade(horizon - 718, horizon, [color('#54979E', '#5797A3'), color('#AAD1C9', '#E8D5B6'), color('#F1E1C2', '#FFB881'), mist])
  b.rect(sky, left, top, right - left, bottom - top)
  const sunX = cam.x * 0.94 + 210 + 110 * morning
  const sunY = horizon - 218 - 137 * morning - 38 * high
  b.dot('#FFF3CC', sunX, sunY, 88 + 61 * morning)
  // Parallax is in world space. Changing the size of a still or using Zoom
  // exposes another part of the same bank of cloud.
  const drift = cam.x * 0.84 - t * 3
  for (let i = Math.floor((left - drift) / 350) - 1; i <= Math.ceil((right - drift) / 350) + 1; i++) {
    const x = drift + i * 350
    const y = horizon - 260 - noise(i + 100) * 370
    b.wash(0.34, () => veil(b, x, y, 160 + 374 * noise(i), 7 + 22 * noise(i - 3), silk))
  }
  const bank = horizon + high * 216
  const layer = (i: number, speed: number, y: number, h: number, a: string, z: string) =>
    ridge(b, cam.x * (1 - speed), y, h, left, right, a, z, i)
  layer(1, 0.17, bank, 354, color('#86B5B5', '#CE856B'), mist)
  b.wash(0.53, () => veil(b, cam.x * 0.74 + 300, bank - 121, 810, 29, silk))
  layer(2, 0.28, bank, 216, color('#59969C', '#836F71'), color('#D0D8BE', '#F9CA99'))
  const waterline = bank - 2
  b.rect(b.grade(waterline, Math.max(waterline + 240, water + 136), [color('#E5DEC2', '#F6D4A3'), color('#75B1AE', '#82AC9F'), '#336875']), left, waterline, right - left, Math.max(0, bottom - waterline))
  layer(3, 0.42, bank, 98, color('#366875', '#375467'), color('#91B4A9', '#ADA68C'))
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
