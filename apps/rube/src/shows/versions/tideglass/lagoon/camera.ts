import { lerp } from '../../../../../../../src/core/ease'
import type { Framing } from '../../../registry'
import { crossings, stone } from './motion'
import { smooth } from './paint'
import { LAST } from './score'

/** Dolly, lens and waterline for a single unbroken shot. Lead the stone into a new
 * instrument, then let it pass through centre while we stay for the glass opening.
 * Waterline is the share of the frame on the camera's side of the water. */
type Mark = [at: number, lead: number, height: number, waterline: number]
const [dive, emerge] = crossings
const marks: Mark[] = [
  [0, 1.17, 5.18, .718], [1.48, -.91, 6.87, .737],
  [3.97, .95, 5.36, .672], [5.98, -.35, 6.35, .7],
  [8.1, 1.03, 3.94, .636], [10.02, .34, 5.05, .711],
  [13.55, -.98, 6.7, .69], [15.78, .74, 6.26, .722],
  [17.65, 1.09, 4.43, .647], [20.72, -.66, 8.4, .681],
  [22.65, 1.1, 7.6, .72], [25.83, -.75, 6.54, .715],
  [28.1, .47, 5.32, .713], [31.1, -.46, 6.88, .726],
  [32.82, .7, 4.36, .669], [34.7, 1.32, 7.02, .741],
  [dive.t, -.67, 6.54, .74], [39.1, 1.08, 8.23, .713],
  [42.2, -.57, 8.05, .716], [45.2, 1.24, 5.67, .695],
  [49.03, .6, 7.9, .72], [51.6, -1.05, 8.67, .69],
  [54.2, .74, 6.53, .718], [56.85, -.37, 8.25, .728],
  [emerge.t, 1.21, 7, .748], [60.09, -.67, 7.29, .726],
  [62.45, .58, 5.94, .72], [64.69, -.19, 3.39, .627],
  [67.5, 1.19, 5.13, .715], [69, -.61, 5.76, .702],
  [71.22, -.94, 7.42, .702], [72.88, .87, 7.68, .704], [74.6, -.55, 6.13, .673],
  [78.71, 1.29, 9.28, .675], [81.44, -.81, 7.3, .696],
  [84.36, .82, 4.14, .679], [86.33, -.54, 7.16, .731],
  [88.06, 1.1, 5.05, .7], [LAST, 0, 6.04, .735],
  [LAST + 6.74, 0, 7.64, .791],
]

export function camera(t: number): Framing {
  const { x, y } = stone(t)
  let i = 1
  while (i < marks.length - 1 && t > marks[i][0]) i++
  const from = marks[i - 1], to = marks[i]
  const u = smooth(t, from[0], to[0])
  const lead = lerp(from[1], to[1], u)
  const cells = lerp(from[2], to[2], u)
  const line = lerp(from[3], to[3], u) - .5
  const sub = smooth(t, dive.t - .76, dive.t + .76) - smooth(t, emerge.t - .76, emerge.t + .76)
  // Keep the jolts on the bridge out of the lens. A symmetric window also brakes
  // the camera just before the catch, when the stone itself is still at speed.
  let centre = 0
  for (let j = -8; j <= 8; j++) centre += stone(t + .09 * j).x * (9 - Math.abs(j)) / 81
  return {
    x: centre + lead,
    y: (2 * sub - 1) * line * cells,
    cells, focus: [x, y], zoomFull: 1 - smooth(t, LAST - 1, LAST + 1),
  }
}

/** Overview keeps the neighbouring bars of this long, narrow world in sight together. */
export function overview(t: number) {
  const x = stone(t).x
  return { x0: x - 15, x1: x + 15, y0: -5.3, y1: 5.3 }
}
