import { makeRng } from '../../../../../../../src/core/rng'
import { fill, gradient, halo, line, mix, oval, type Canvas } from './ink'
import { TAU, wave } from './motion'
import type { Sky } from './sky'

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
  const ice = new Path2D('M770 258 H1220 V438 L1090 368 L1126 406 L1050 354 L1069 383 L1024 340 L1020 369 L996 344 L972 372 L983 341 L952 363 L962 346 L882 396 L921 363 L869 382 L770 427Z')
  const shadows = new Path2D()
  const snow = new Path2D()
  for (let i = 0; i < 170; i++) {
    const a = rng.range(-1, 1)
    const x = 997 + 34 * a
    const side = a * rng.range(105, 480)
    const y = rng.range(294, 386)
    const path = i % 3 ? shadows : snow
    path.moveTo(x + side * .18, y)
    path.lineTo(x + side * .4 + rng.range(-19, 13), y + 55)
    path.lineTo(x + side, y + 117)
    path.lineTo(x + side * .42, y + 52)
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
  g.globalAlpha = .31
  fill(g, shadows, s.shore)
  fill(g, snow, s.haze)
  g.globalAlpha = 1
  fill(g, ice, gradient(g, 932, 332, 1072, 374, s.haze, mix(s.haze, s.mid, .44), s.far))
  g.clip(ice)
  g.globalAlpha = .38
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
    for (let j = 0; j < 17; j++) {
      const u = j / 21
      const w = h * (.048 + u * .22)
      const cx = x + (1 - u) * lean + rng.range(-w, w)
      const cy = y - h * (1 - u)
      trees.moveTo(cx + w, cy)
      trees.ellipse(cx, cy, w, .062 * h, rng.range(-.39, .39), 0, TAU)
    }
  }
  for (let i = 0; i < 230; i++) {
    const x = rng.range(-200, 525)
    const h = (1 - x / 540) * 110
    tree(x, rng.range(5, h + 12), 581 - .62 * h)
  }
  for (let i = 0; i < 203; i++) {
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
  for (let i = 4; i >= 0; i--) {
    g.save()
    g.translate(0, -25 * i)
    g.scale(1 - i * .085, 1)
    fill(g, 'M-33 10 V-29 H33 V10Z', dark)
    fill(g, 'M-29 -17 H29 V-5 H-29Z', mix(s.shore, '#ffbb59', .17 + .82 * s.night))
    g.fillStyle = dark
    for (let x = -28; x < 29; x += 7) g.fillRect(x - 1.4, -17, 2.8, 12)
    fill(g, 'M-63 -35 Q-53 -23 -19 -40 L0 -52 L19 -40 Q53 -23 63 -35 Q53 -24 41 -22 L36 -17 H-36 L-41 -22 Q-53 -24 -63 -35Z', dark)
    line(g, 'M-57 -30 Q0 -23 57 -30', s.far, 1.3)
    g.restore()
  }
  g.restore()
}

export function shore(g: Canvas, s: Sky, t: number) {
  mountains(g, s)
  const land = mix(s.shore, '#071324', .3)
  g.fillStyle = gradient(g, 0, 535, 0, WATER, s.haze + '00', s.haze + 'bc')
  g.fillRect(-1200, 535, 4000, 56)
  pagoda(g, s)
  fill(g, forest ??= pines(), land)
  fill(g, 'M-1200 413 L-200 438 L124 515 L467 568 L595 583 L595 600 H-1200Z M985 588 L1099 576 L1208 554 L1400 509 L1642 475 L2800 385 V600 H985Z', land)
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
    g.globalAlpha = (.18 + .82 * s.night) * (.9 + .1 * wave(t, 35, i))
    g.fillStyle = '#ffcb75'
    g.fillRect(x - 6, y - 5, 4, 3)
    g.fillRect(x, y - 5, 2, 3)
    halo(g, x, y - 4, 12, '#ff853971')
    g.globalAlpha = 1
  }
  for (const [x, y, w] of [[974, 584, 84], [1071, 582, 115], [518, 582, 148], [323, 585, 213]]) {
    oval(g, x, y, w, 3, land)
  }
}
