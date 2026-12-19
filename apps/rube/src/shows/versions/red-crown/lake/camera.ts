import type { Framing } from '../../../registry'
import { ballAt, duration, launch, travel } from './flight'
import { clamp, crown, ease, landing, mix } from './motion'

// Centre and height of the 16:9 frame. The eye can take in a whole sweep, or
// a whole sequence of rebounds, without having to bob up and down with it.
type Shot = [number, number, number, number]
const shots: Shot[] = [
  [0, -136, 226, 329], [1.24, 12, 221, 506], [2.2, 54, 196, 609],
  [4, -24, 180, 679], [4.7, -26, 191, 540], [5.75, 204, 303, 437],
  [6.92, 518, 491, 578], [8.2, 702, 576, 573], [9.55, 879, 515, 513],
  [10.5, 937, 450, 450], [11.95, 1154, 363, 553], [13.5, 1371, 481, 632],
  [14.97, 1564, 602, 535], [16.25, 1795, 704, 451],
  [19.9, 2370, 813, 552], [23.6, 2926, 855, 396], [25.95, 3260, 868, 498],
  [26.95, 3311, 807, 502], [29.5, 3699, 659, 627], [31.67, 4045, 519, 784],
  [33.54, 4389, 381, 570], [34.93, 4559, 716, 479], [35.5, 4634, 713, 510],
  [37.03, 5012, 771, 623], [39.45, 5495, 769, 686],
  [41.28, 5902, 761, 520], [42, 6004, 675, 613], [43, crown.x - 314, 540, 585],
  [landing, crown.x - 65, crown.y - 19, 428],
  [landing + 0.94, crown.x - 45, crown.y - 33, 305],
  [landing + 2.7, crown.x - 97, crown.y - 82, 515],
  [launch - 0.6, crown.x - 140, crown.y - 7, 834],
  [launch, crown.x - 127, crown.y - 10, 902],
]

/** Monotone cubic Hermite. Stop at a reversal, otherwise carry the pan across a mark. */
function track(t: number, j: number) {
  const slope = (i: number) => (shots[i + 1][j] - shots[i][j]) / (shots[i + 1][0] - shots[i][0])
  function tangent(i: number) {
    if (i <= 0 || i >= shots.length - 1) return 0
    const l = slope(i - 1), r = slope(i)
    return l * r <= 0 ? 0 : 2 * l * r / (l + r)
  }
  const i = Math.max(0, shots.findIndex(p => p[0] >= t) - 1)
  const a = shots[i], b = shots[i + 1]
  const dt = b[0] - a[0], u = clamp((t - a[0]) / dt)
  return mix(a[j], b[j], ease(0, 1, u)) + dt * u * (1 - u) * ((1 - u) * tangent(i) - u * tangent(i + 1))
}

export function frame(t: number) {
  if (t <= launch) return { x: track(t, 1), y: track(t, 2), h: track(t, 3) }
  const s = t - launch
  const pull = ease(7.8, duration - launch, s)
  const climb = 79 * s * ease(0, 0.6, s)
  return {
    x: crown.x - 127 + travel(s) + 51 * ease(0, 3, s) + 113 * pull,
    y: crown.y - 10 - climb - 48 * ease(0, 3, s) - 27 * pull,
    h: 902 - 51 * ease(0, 6.8, s) + 600 * pull,
  }
}

export function camera(t: number): Framing {
  const p = ballAt(t), f = frame(t)
  const zoomFull = 1 - 0.8 * ease(launch - 2.6, launch - 0.3, t) - 0.2 * ease(launch + 8, launch + 11, t)
  return { x: f.x / 100, y: f.y / 100, cells: f.h / 100, focus: [p.x / 100, p.y / 100], zoomFull }
}
