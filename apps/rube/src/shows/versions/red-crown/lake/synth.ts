import { duration } from './flight'
import { ease, TAU } from './motion'
import { score, type Note } from './score'

const rate = 32000
const frames = Math.ceil(rate * duration)
const hz = (pitch: number) => 440 * 2 ** ((pitch - 69) / 12)
type Stereo = [Float32Array, Float32Array]

// Frequency ratio, amplitude and time to decay by a factor of e. The bell has
// two close modes that beat against one another after the upper modes die away.
const modes = {
  bell: [[1, 0.71, 0.76], [1.0034, 0.28, 0.82], [2.02, 0.18, 0.32], [2.71, 0.31, 0.19], [5.42, 0.08, 0.09]],
  pluck: [[1, 0.79, 0.48], [2.001, 0.38, 0.26], [3.004, 0.23, 0.18], [4.011, 0.14, 0.09], [6.03, 0.13, 0.045]],
  block: [[1, 0.85, 0.04], [1.51, 0.36, 0.027], [3.9, 0.38, 0.018], [6.5, 0.26, 0.011]],
}

function sound([left, right]: Stereo, { voice, pitch, gain, t, pan, hold }: Note) {
  const start = Math.round(t * rate)
  const f = hz(pitch)
  const attack = voice === 'bell' ? 0.005 : 0.002
  const l = gain * Math.sqrt((1 - pan) / 2), r = gain * Math.sqrt((1 + pan) / 2)
  const step = TAU * f / rate
  if (voice === 'bell' || voice === 'pluck' || voice === 'block') {
    for (const [ratio, amp, tail] of modes[voice]) {
      const end = Math.min(frames - start, Math.ceil(7 * tail * rate))
      const loss = Math.exp(-1 / (rate * tail))
      const w = step * ratio
      // Complex oscillator with a lossy rotation at each sample.
      const c = Math.cos(w) * loss, s = Math.sin(w) * loss
      let x = amp, y = 0
      for (let i = 0; i < end; i++) {
        const v = Math.min(1, i / (rate * attack)) * y
        left[start + i] += v * l
        right[start + i] += v * r
        const next = c * x - s * y
        y = s * x + c * y
        x = next
      }
    }
    return
  }
  const release = voice === 'bow' ? 0.69 : voice === 'drum' ? 1.3 : 0.25
  const end = Math.min(frames - start, Math.ceil(rate * (hold + release)))
  let seed = start + 33 * pitch
  let air = 0, previous = 0, phase = 0
  for (let i = 0; i < end; i++) {
    const a = i / rate
    seed = Math.imul(seed, 1664525) + 1013904223 | 0
    air += 0.32 * (seed / 2147483648 - air)
    previous += 0.07 * (air - previous)
    const wind = air - previous
    let v: number
    if (voice === 'drum') {
      phase += step * (1 + 1.4 * Math.exp(-52 * a))
      v = (Math.sin(phase) + 0.33 * Math.sin(phase * 1.62) + 0.36 * wind * Math.exp(-27 * a)) * Math.exp(-5.6 * a) * ease(0, 0.003, a)
    } else if (voice === 'air') {
      v = previous * 1.65 * ease(0, hold * 0.62, a)
    } else if (voice === 'flute') {
      const vibrato = Math.sin(32 * a + 1.7 * a * a) * ease(0.07, 0.55, a)
      phase += step * (1 - 0.038 * Math.exp(-31 * a) + 0.0037 * vibrato + 0.002 * wind)
      v = (0.8 * Math.sin(phase) + 0.14 * Math.sin(phase * 2) + 0.08 * Math.sin(phase * 3) + 0.15 * wind)
        * (0.96 + 0.052 * vibrato) * ease(0, 0.136, a)
    } else {
      // Two strings drawing slightly apart. Less bow pressure on the ends of a phrase.
      phase += step * (1 + 0.0026 * Math.sin(29 * a + pitch))
      const swell = ease(0, 0.49, a) * (0.88 + 0.12 * Math.sin(a * 4.7))
      v = (0.59 * Math.sin(phase) + 0.36 * Math.sin(phase * 0.995) + 0.25 * Math.sin(2 * phase)
        + swell * (0.14 * Math.sin(3 * phase) + 0.09 * Math.sin(4 * phase) + 0.041 * previous)) * swell
    }
    v *= 1 - ease(hold, hold + release, a)
    left[start + i] += v * l
    right[start + i] += v * r
  }
}

/** Decorrelated early reflections and low-passed feedback. Leave the attacks dry in front. */
function lake([left, right]: Stereo) {
  const delays = [1153, 1499, 2029, 2593].map(n => new Float32Array(n))
  const [a, b, c, d] = delays
  let x = 0, y = 0, z = 0, w = 0
  for (let i = 0; i < frames; i++) {
    const j = i % a.length, k = i % b.length, m = i % c.length, n = i % d.length
    x += 0.57 * (a[j] - x)
    y += 0.61 * (b[k] - y)
    z += 0.49 * (c[m] - z)
    w += 0.53 * (d[n] - w)
    // Orthogonal mixing preserves energy before the loss at each reflection.
    a[j] = left[i] + 0.4 * (x + y + z + w)
    b[k] = right[i] + 0.4 * (x - y + z - w)
    c[m] = 0.4 * (x + y - z - w)
    d[n] = 0.4 * (x - y - z + w)
    const fade = ease(frames, frames - rate, i)
    left[i] = fade * Math.tanh(0.68 * (left[i] + 0.19 * (x + w)))
    right[i] = fade * Math.tanh(0.68 * (right[i] + 0.19 * (y + z)))
  }
}

/** PCM, made once on first load. The same element supplies the clock at every
 * playback speed, after seeks and during recording. No audio device is required. */
export async function render(): Promise<Blob> {
  const pair: Stereo = [new Float32Array(frames), new Float32Array(frames)]
  let next = performance.now() + 14
  for (const n of score) {
    sound(pair, n)
    if (performance.now() > next) {
      await new Promise<void>(resolve => setTimeout(resolve, 0))
      next = performance.now() + 14
    }
  }
  lake(pair)
  const data = new ArrayBuffer(44 + frames * 4)
  const header = new DataView(data)
  const tag = (i: number, text: string) => new Uint8Array(data, i, text.length).set(new TextEncoder().encode(text))
  tag(0, 'RIFF')
  header.setUint32(4, 36 + frames * 4, true)
  tag(8, 'WAVEfmt ')
  header.setUint32(16, 16, true)
  header.setUint16(20, 1, true)
  header.setUint16(22, 2, true)
  header.setUint32(24, rate, true)
  header.setUint32(28, rate * 4, true)
  header.setUint16(32, 4, true)
  header.setUint16(34, 16, true)
  tag(36, 'data')
  header.setUint32(40, frames * 4, true)
  for (let i = 0; i < frames; i++) {
    header.setInt16(44 + i * 4, Math.round(pair[0][i] * 30500), true)
    header.setInt16(46 + i * 4, Math.round(pair[1][i] * 30500), true)
  }
  return new Blob([data], { type: 'audio/wav' })
}

let source: Promise<string> | undefined
export function soundtrack() {
  return source ??= render().then(blob => URL.createObjectURL(blob))
}
