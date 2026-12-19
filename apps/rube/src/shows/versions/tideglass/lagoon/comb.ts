import { clamp, lerp } from '../../../../../../../src/core/ease'
import { course, type Bridge } from './motion'

/**
 * Three mallets on one comb of 49 glass tongues, coupled at the heel by a stretched cable.
 * The cable has fixed ends and a light restoring spring at each tongue. A blow behind one
 * tongue reaches the next mallet just before the stone does. The return wave interferes with
 * the second blow. Every fourth tongue carries a pick that sounds as it tips past a stop.
 */
const N = 48
const RATE = 360
const FRAMES = RATE * 6
const taps = [8, 24, 40]

function comb(mallets: Bridge[]) {
  const first = mallets[0]
  const step = (mallets[2].cx - first.cx) / (taps[2] - taps[0])
  const at = first.at
  const x0 = first.cx - taps[0] * step
  const speed = 1.6 / first.eighth
  const tension = (speed / step) ** 2
  const deflection = new Float32Array((N + 1) * (FRAMES + 1))
  const q = new Float64Array(N + 1)
  const v = new Float64Array(N + 1)
  const plucks: { at: number; pitch: number; pan: number; gain: number }[] = []
  const stopped = new Set<number>()
  for (let k = 1; k <= FRAMES; k++) {
    for (let i = 0; i < taps.length; i++) {
      const b = mallets[i]
      if (k !== Math.round((b.at - at + b.press) * RATE)) continue
      v[taps[i]] += 3.2 * b.impulse
      v[taps[i] - 1] += 1.6 * b.impulse
      v[taps[i] + 1] += 1.6 * b.impulse
    }
    for (let j = 1; j < N; j++) {
      const coupling = tension * (q[j - 1] - 2 * q[j] + q[j + 1])
      v[j] += (coupling - 3.4 * v[j] - 27 * q[j]) / RATE
    }
    for (let j = 1; j < N; j++) {
      q[j] += v[j] / RATE
      deflection[(N + 1) * k + j] = q[j]
      if (j % 4 === 0 && !stopped.has(j) && q[j] >= .195) {
        stopped.add(j)
        const pitch = first.chord[1 + (j / 4) % 4] + 12
        plucks.push({ at: at + k / RATE, pitch, pan: j / N - .5, gain: clamp(v[j] * .022, .08, .19) })
      }
    }
  }
  function tilt(j: number, t: number) {
    const f = clamp((t - at) * RATE, 0, FRAMES - 1)
    const k = Math.floor(f)
    const i = (N + 1) * k + j
    return lerp(deflection[i], deflection[i + N + 1], f - k)
  }
  return { mallets, step, x0, count: N + 1, tilt, plucks }
}

export const combs = course.flatMap((b, i) =>
  b.kind === 'comb' && course[i - 1].kind !== 'comb' ? [comb(course.slice(i, i + 3))] : [],
)
export type Comb = typeof combs[number]
