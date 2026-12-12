import { mod } from '../../../../../../../src/core/ease'
import type { Framing } from '../../../registry'
import { curve } from '../../merry-go-round/howl/town/shop-kit'
import { BEAT, PERIOD } from './music'
import { quarter, where } from './path'

// Keys in quarter notes, positions in cells. Carry the speed through the seam.
// In the first phrase watch the forks at work. Hold still in x for the four
// balances so the eye can follow the zigzag without the camera rocking too.
const x = curve([
  [0, 0.7, 0.28], [8, 3.8, 0.49], [16, 8.5, 0.41], [20, 9.2],
  [27, 9.2], [32, 7.65, -0.49], [40, 3.6, -0.5], [47, 1.05],
  // The lift brings in the second voice. Back away to see both halves of
  // the circuit turning together, then come down beside the balances.
  [56, 4.1], [70, 4.1], [82, 9.6], [91, 9.6],
  [96, 8.1, -0.6], [104, 3.2, -0.63], [113, -1], [119, -1],
  [128, 0.7, 0.28],
])
const y = curve([
  [0, 0.66], [10, 0.66], [17, 1.52, 0.22], [24, 2.6, 0.16],
  [32, 4.67, 0.19], [37, 5.06], [42, 5.06], [56, 2.56],
  [70, 2.56], [79, 0.85], [87, 2.55, 0.31], [98, 5.12],
  [110, 5.12], [119, 2.25, -0.34], [126, 0.66], [128, 0.66],
])
const cells = curve([
  [0, 4.9], [8, 5.55], [15, 5.1], [23, 6.5], [39, 4.65],
  [56, 9.15], [70, 9.15], [82, 3.7], [91, 4.05], [98, 4.6],
  [104, 3.75], [118, 5.7], [126, 4.9], [128, 4.9],
])

export function camera(t: number): Framing {
  const q = mod(t, PERIOD) / BEAT
  // Zoom needs a focus near the edges of the wide shot. Give it the
  // neighbourhood of a catch, so it doesn't track the free fall itself.
  let fx = 0, fy = 0
  for (let i = -5; i <= 5; i++) {
    const [a, b] = where(quarter(t + i * 0.16))
    const weight = (6 - Math.abs(i)) / 36
    fx += a * weight
    fy += b * weight
  }
  return { x: x(q), y: y(q), cells: cells(q), focus: [fx, fy] }
}
