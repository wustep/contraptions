import { clamp } from '../../../../../../../src/core/ease'
import { combs } from './comb'
import { course, crossings, vane } from './motion'
import { END, type Kind } from './score'

/**
 * The narrow voice is always the stone. The fan and wheel play a little broken chord as
 * their leaves turn, backwards under water. Longer voices carry across the space between
 * impacts. All pitches are MIDI numbers. No audio files or sampled instruments.
 */
type Voice = Kind | 'bass' | 'bow' | 'tine' | 'wake'
interface Note {
  at: number
  pitch: number
  voice: Voice
  level: number
  pan: number
  under: boolean
}

export function arrange() {
  const notes: Note[] = []
  for (const b of course) {
    const { at, chord, measure, kind, eighth } = b
    const under = b.dir < 0
    const weight = clamp(Math.sqrt(b.impulse / 11), .64, 1.3)
    const dynamics = measure < 2 ? .84 : under ? .79 : measure >= 12 && measure <= 16 ? 1.1 : 1
    const level = weight * (b.downbeat ? 1 : .86) * dynamics
    const play = (delay: number, pitch: number, voice: Voice, gain: number, pan: number) =>
      notes.push({ at: at + delay, pitch, voice, level: level * gain, pan, under })
    play(0, b.pitch, kind, 1, -.08)
    if (b.downbeat) {
      // Low pizzicato, then two bowed tones slowly crossing it.
      play(0, chord[0], 'bass', .78, .06)
      if (measure !== 0) {
        play(.06, chord[1], 'bow', .32, -.42)
        play(.18, chord[3], 'bow', .21, .47)
      }
      if (measure >= 4 && measure < 18) {
        play(6 * eighth, chord[0] + (measure % 2 ? 12 : 7), 'bass', under ? .24 : .46, -.16)
        play(7 * eighth, chord[2], 'bow', .22, .23)
      }
    }
    if (kind === 'fan' || kind === 'wheel' || kind === 'nest') {
      const scale = under ? chord.slice(1).reverse() : chord.slice(1)
      // Read the arrival of the wave from the same torsion chain as the drawing.
      for (const [i, j] of [1, 4, 7, 10].entries()) {
        let k = 0
        while (k < 360 && vane(b, k / 360, j) < .44) k++
        play(k / 360, scale[i] + (kind === 'wheel' ? 12 : 0), 'tine', .26 - .023 * i, (i - 1.5) * .4)
      }
    }
    if (kind === 'wheel' || kind === 'nest') {
      // A slower answer across the rim. The last one spills into the tail.
      const steps = kind === 'nest' ? [2, 1, 3, 4, 2, 1] : [3, 2]
      steps.forEach((n, i) => play(eighth * (1.5 + i * (kind === 'nest' ? 1.62 : .67)), chord[n], 'lyre', .37 * .82 ** i, .31))
    }
  }
  for (const { plucks } of combs) {
    for (const { at, pitch, gain, pan } of plucks) {
      notes.push({ at, pitch, voice: 'tine', level: gain, pan, under: false })
    }
  }
  for (const { t, v } of crossings) {
    notes.push({ at: t, pitch: v > 0 ? 36 : 51, voice: 'wake', level: .78, pan: .08, under: v > 0 })
  }
  return notes.sort((a, b) => a.at - b.at)
}

// Frequency ratio, amplitude, exponential time constant. The long-lived doublets are the
// two slightly different principal axes of the glass. The zither has stiffer upper partials.
type Mode = [number, number, number]
const modes: Record<Voice, Mode[]> = {
  fan: [[1, .64, .9], [1.002, .31, .82], [2.01, .28, .46], [3.98, .15, .125], [6.19, .1, .054]],
  wheel: [[1, .64, 1.28], [.998, .35, .91], [2.003, .31, .54], [2.76, .12, .25], [5.4, .086, .14]],
  nest: [[1, .88, 2.1], [1.0025, .44, 1.85], [2.004, .37, .93], [3.96, .17, .21]],
  lyre: [[1, .84, .58], [2.001, .37, .28], [3.005, .21, .16], [4.013, .14, .11], [5.029, .06, .074], [7.08, .04, .034]],
  bell: [[1, .71, 1.03], [1.004, .31, .95], [2.71, .33, .62], [4.93, .21, .25], [8.13, .08, .1]],
  comb: [[1, .85, .55], [2.004, .19, .44], [3.98, .21, .17], [9.7, .045, .028]],
  skip: [[1, .93, .26], [2.02, .34, .092], [4.18, .13, .052]],
  bass: [[1, .86, 1.45], [2, .53, .87], [3, .22, .54], [4.01, .15, .21]],
  bow: [[1, .7, 1.36], [.996, .4, 1.34], [1.004, .46, 1.29], [2, .28, 1.19], [3, .14, 1.09]],
  tine: [[1, .76, .65], [2, .26, .41], [3.96, .2, .082]],
  wake: [[1, .9, 1.05], [1.005, .35, 1.33], [2, .39, .74], [3.01, .26, .68], [4.06, .14, .24]],
}

export const RATE = 32000

/** A damped sinusoid as a two-pole resonator. No trigonometry in the sample loop. */
function sound(l: Float32Array, r: Float32Array, n: Note) {
  const hz = 440 * 2 ** ((n.pitch - 69) / 12)
  const start = Math.round(n.at * RATE)
  const attack = { bow: .46, bass: .028, wake: .014, comb: .004, bell: .009, lyre: .002, skip: .003, tine: .008, fan: .005, wheel: .006, nest: .007 }[n.voice]
  const rise = Math.exp(-1 / (attack * RATE))
  const gainL = Math.sqrt(1 - n.pan)
  const gainR = Math.sqrt(1 + n.pan)
  for (const [ratio, amp, tau] of modes[n.voice]) {
    const f = hz * ratio
    const w = 2 * Math.PI * f / RATE
    const gain = n.level * amp * (n.under ? 1 / (1 + (f / 1150) ** 2) : 1) * Math.min(1, (720 / hz) ** .48)
    const d = Math.exp(-1 / (tau * RATE))
    const a = 2 * d * Math.cos(w)
    const count = Math.min(l.length - start, Math.round(7.5 * tau * RATE))
    let prev = -gain * Math.sin(w) / d
    let y = 0
    let onset = 1
    for (let i = start; i < start + count; i++) {
      const sample = y * (1 - onset)
      l[i] += sample * gainL
      r[i] += sample * gainR
      const z = a * y - d * d * prev
      prev = y
      y = z
      onset *= rise
    }
  }
}

/** Four unequal paths across the strait, diffused by a lossless Hadamard scattering
 * matrix. Each bounce loses high frequencies and part of its energy to the shore. */
function air(l: Float32Array, r: Float32Array) {
  const a = new Float32Array(1429)
  const b = new Float32Array(2081)
  const c = new Float32Array(2459)
  const d = new Float32Array(3011)
  let u = 0, v = 0, w = 0, z = 0
  for (let i = 0; i < l.length; i++) {
    const j = i % a.length, k = i % b.length, m = i % c.length, n = i % d.length
    u += .44 * (a[j] - u)
    v += .41 * (b[k] - v)
    w += .49 * (c[m] - w)
    z += .39 * (d[n] - z)
    a[j] = l[i] + .405 * (u + v + w + z)
    b[k] = r[i] + .405 * (u - v + w - z)
    c[m] = .405 * (u + v - w - z)
    d[n] = .405 * (u - v - w + z)
    l[i] += .19 * (v + w)
    r[i] += .19 * (u - z)
  }
}

/** Stereo PCM. Render once on selection. Playback and capture share the very same bytes. */
export function render(): ArrayBuffer {
  const samples = Math.round(RATE * END)
  const l = new Float32Array(samples)
  const r = new Float32Array(samples)
  for (const note of arrange()) sound(l, r, note)
  air(l, r)
  const bytes = new ArrayBuffer(44 + 4 * samples)
  const header = new DataView(bytes)
  function tag(i: number, s: string) {
    for (let j = 0; j < s.length; j++) header.setUint8(i + j, s.charCodeAt(j))
  }
  tag(0, 'RIFF')
  header.setUint32(4, bytes.byteLength - 8, true)
  tag(8, 'WAVEfmt ')
  header.setUint32(16, 16, true)
  header.setUint16(20, 1, true)
  header.setUint16(22, 2, true)
  header.setUint32(24, RATE, true)
  header.setUint32(28, RATE * 4, true)
  header.setUint16(32, 4, true)
  header.setUint16(34, 16, true)
  tag(36, 'data')
  header.setUint32(40, samples * 4, true)
  const pcm = new Int16Array(bytes, 44)
  for (let i = 0; i < samples; i++) {
    const gain = 29500 * Math.min(1, (samples - i) / RATE)
    pcm[2 * i] = Math.round(gain * Math.tanh(.36 * l[i]))
    pcm[2 * i + 1] = Math.round(gain * Math.tanh(.36 * r[i]))
  }
  return bytes
}
