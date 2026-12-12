import { makeRng } from '../../../../../../../src/core/rng'
import { fill, gradient, halo, line, mix, oval, type Canvas } from './ink'
import { TAU } from './motion'
import { skyAt, type Sky } from './sky'

export const WATER = 588
const rng = makeRng('bellwater/hills')

// A broken edge, finer at each subdivision. Built once, in the browser, from the skyline's control points.
function ridge(points: number[], rough: number) {
  const path = new Path2D()
  function edge(x: number, y: number, u: number, v: number, grain: number) {
    if (u - x < 3) {
      path.lineTo(u, v)
      return
    }
    const a = (x + u) / 2
    const b = (y + v) / 2 + grain * rng.range(-1, 1)
    edge(x, y, a, b, grain * .63)
    edge(a, b, u, v, grain * .63)
  }
  path.moveTo(-1200, WATER)
  path.lineTo(-1200, points[1])
  for (let j = 2; j < points.length; j += 2) edge(points[j - 2], points[j - 1], points[j], points[j + 1], rough)
  path.lineTo(2800, WATER)
  path.closePath()
  return path
}

function slopes() {
  const summit = ridge([-1200, 530, 380, 520, 714, 435, 855, 376, 963, 304, 984, 309, 1004, 305, 1038, 309, 1113, 366, 1314, 463, 1895, 534, 2800, 512], 6)
  const ice = new Path2D('M851 301 H1132 L1150 381 L1097 360 L1149 403 L1083 364 L1097 381 L1064 360 L1067 377 L1027 342 L1039 374 L1024 362 L1017 370 L993 344 L960 395 L976 351 L950 367 L953 356 L929 373 L943 355 L866 407 L913 363 L888 380 L834 396 L863 371 L781 409Z')
  const shadows = new Path2D()
  const snow = new Path2D()
  for (let i = 0; i < 124; i++) {
    const a = rng.range(-1, 1)
    const x = 997 + 35 * a
    const side = a * rng.range(64, 212)
    const y = rng.range(289, 373)
    const path = i % 4 ? shadows : snow
    path.moveTo(x, y)
    const w = rng.range(2, 16)
    const distance = rng.range(76, 156)
    path.quadraticCurveTo(x + side * .22, y + 63, x + side, y + distance)
    path.lineTo(x + side * .69, y + distance * .81)
    path.lineTo(x + side * .52 - w, y + distance * .66)
    path.lineTo(x + side * .46, y + distance * .58)
    path.quadraticCurveTo(x + side * .33 - w, y + 54, x, y)
    path.closePath()
  }
  const ranges = [
    ridge([-1200, 330, 0, 393, 110, 314, 443, 450, 531, 429, 786, 510, 969, 478, 1127, 506, 1356, 420, 1510, 378, 1701, 319, 2800, 387], 23),
    ridge([-1200, 412, 0, 411, 284, 438, 552, 512, 684, 491, 915, 564, 1333, 459, 1444, 413, 1681, 452, 2800, 415], 15),
    ridge([-1200, 368, 0, 354, 148, 423, 290, 488, 751, 560, 852, 584, 1010, 551, 1090, 551, 1324, 488, 1650, 415, 2800, 399], 11),
  ]
  return { summit, ice, shadows, snow, ranges }
}

let hills: ReturnType<typeof slopes> | undefined
function mountains(g: Canvas, s: Sky) {
  const { summit, ice, shadows, snow, ranges } = hills ??= slopes()
  g.save()
  g.clip(summit)
  g.fillStyle = gradient(g, 970, 300, 1020, 502, mix(s.far, s.shore, .59), s.far, s.haze)
  g.fillRect(-1200, 285, 4000, 305)
  g.globalAlpha = .17
  fill(g, shadows, s.shore)
  fill(g, snow, s.haze)
  g.globalAlpha = 1
  fill(g, ice, gradient(g, 932, 332, 1072, 374, mix(s.haze, s.disc, .4), s.haze, s.far))
  g.clip(ice)
  g.globalAlpha = .25
  fill(g, shadows, s.far)
  g.restore()
  for (const [i, path] of ranges.entries()) {
    const base = mix(s.far, s.shore, .23 + .26 * i)
    fill(g, path, gradient(g, 0, 412 + i * 35, 0, 570 + i * 7, base, mix(base, s.haze, .59 - .13 * i)))
  }
}

// Several kinds of pines with irregular fans of needles, all in the same ink as the headland.
function pines() {
  const trees = new Path2D()
  function tree(x: number, h: number, y: number) {
    const lean = rng.range(-.18, .18) * h
    trees.moveTo(x - h * .023, y)
    trees.lineTo(x + lean, y - h)
    trees.lineTo(x + h * .023, y)
    for (let j = 0; j < 15; j++) {
      const u = j / 18
      const w = h * (.048 + u * .22)
      const cx = x + (1 - u) * lean + rng.range(-w, w)
      const cy = y - h * (1 - u)
      trees.moveTo(cx + w, cy)
      trees.ellipse(cx, cy, w, .062 * h, rng.range(-.39, .39), 0, TAU)
    }
  }
  for (let i = 0; i < 155; i++) {
    const x = rng.range(-200, 525)
    const h = (1 - x / 540) * 110
    tree(x, rng.range(5, h + 12), 581 - .62 * h)
  }
  for (let i = 0; i < 126; i++) {
    const x = rng.range(1053, 2050)
    const h = Math.min(140, (x - 1053) * .22)
    tree(x, rng.range(4, h * .68 + 6), 585 - .65 * h)
  }
  tree(1367, 98, 545)
  tree(1530, 134, 534)
  tree(1146, 60, 579)
  tree(1168, 47, 578)
  return trees
}

let forest: Path2D | undefined

function pagoda(g: Canvas, s: Sky) {
  g.save()
  g.translate(1449, 520)
  const dark = mix(s.shore, '#050e1d', .41)
  line(g, 'M0 -119 V-188', dark, 3)
  for (let i = 0; i < 8; i++) oval(g, 0, -150 - 3.6 * i, 6 - .36 * i, 1.4, dark)
  oval(g, 0, -186, 2.2, 4, dark)
  for (let i = 0; i <= 4; i++) {
    g.save()
    g.translate(0, -25 * i)
    g.scale(1 - i * .085, 1)
    fill(g, 'M-33 0 V-29 H33 V0Z', dark)
    fill(g, 'M-29 -17 H29 V-8 H-29Z', mix(s.shore, '#ffbb59', .17 + .82 * s.night))
    g.fillStyle = dark
    for (let x = -28; x < 29; x += 7) g.fillRect(x - 1.4, -17, 2.8, 12)
    fill(g, 'M-63 -35 Q-53 -23 -19 -40 L0 -52 L19 -40 Q53 -23 63 -35 Q53 -24 41 -22 L36 -17 H-36 L-41 -22 Q-53 -24 -63 -35Z', dark)
    line(g, 'M-57 -30 Q0 -23 57 -30', s.far, 1.3)
    g.restore()
  }
  g.restore()
}

function landscape(g: Canvas, s: Sky) {
  mountains(g, s)
  const land = mix(s.shore, '#071324', .3)
  g.fillStyle = gradient(g, 0, 535, 0, WATER, s.haze + '00', s.haze + 'bc')
  g.fillRect(-1200, 535, 4000, 56)
  pagoda(g, s)
  fill(g, forest ??= pines(), land)
  fill(g, 'M-1200 413 L-200 391 L124 514 L467 567 L597 583 L731 588 H-1200Z M910 588 L1099 576 L1208 554 L1400 509 L1642 475 L2800 385 V588Z', land)
  for (let i = 0; i < 28; i++) {
    const x = 1120 + 435 * (.5 + .5 * Math.cos(11.8 * i))
    const y = 579 - 17 * (1 + Math.sin(54 * i)) - .04 * (x - 1120)
    const h = 7 + 4 * Math.cos(i)
    g.fillStyle = land
    g.fillRect(x - h, y - h, h * 2, h + 3)
    g.beginPath()
    g.moveTo(x - h * 1.43, y - h)
    g.lineTo(x, y - h - 6)
    g.lineTo(x + h * 1.43, y - h)
    g.fill()
    g.globalAlpha = (.05 + .95 * s.night) * (.81 + .18 * Math.sin(i * 24))
    g.fillStyle = '#ffcb75'
    g.fillRect(x - 6, y - 5, 4, 3)
    g.fillRect(x, y - 5, 2, 3)
    halo(g, x, y - 4, 12, '#ff853971')
    g.globalAlpha = 1
  }
  for (const [x, y, w] of [[956, 587, 53], [1110, 584, 115], [546, 583, 94], [423, 585, 213]]) {
    oval(g, x, y, w, 3, land)
  }
}

// Crossfade the two neighbouring washes on their own paper. Painting one on top of
// the other directly on the sky would darken the antialiased skyline at every change.
const layers = new Map<number, HTMLCanvasElement>()
const height = WATER - 220
function wash(at: number): HTMLCanvasElement {
  const layer = layers.get(at)
  if (layer) return layer
  const canvas = document.createElement('canvas')
  canvas.width = 4000
  canvas.height = height
  const brush = canvas.getContext('2d')!
  brush.translate(1200, -220)
  landscape(brush, skyAt(at))
  layers.set(at, canvas)
  return canvas
}

let mixed: Canvas | undefined
let lastFrom = -1
let lastStep = -1
export function shore(g: Canvas, s: Sky) {
  if (!mixed) {
    mixed = document.createElement('canvas').getContext('2d')!
    mixed.canvas.width = 4000
    mixed.canvas.height = height
  }
  // The canvas has eight-bit alpha. Between changes, even the fine needles are one draw.
  const step = Math.round(s.u * 255)
  if (lastFrom !== s.from || lastStep !== step) {
    for (const at of layers.keys()) {
      if (at !== s.from && at !== s.until) layers.delete(at)
    }
    mixed.globalCompositeOperation = 'copy'
    mixed.globalAlpha = 1 - step / 255
    mixed.drawImage(wash(s.from), 0, 0)
    mixed.globalCompositeOperation = 'lighter'
    mixed.globalAlpha = step / 255
    mixed.drawImage(wash(s.until), 0, 0)
    lastFrom = s.from
    lastStep = step
  }
  g.drawImage(mixed.canvas, -1200, 220)
}
