/**
 * Offline recording for Bellwater. Run from the repository root with Node 22.18+ and FFmpeg.
 *   npx esbuild scripts/shows/render-bellwater.ts --bundle --platform=node --outfile=node_modules/.cache/bellwater.cjs
 *   node node_modules/.cache/bellwater.cjs
 */
import { execFileSync } from 'node:child_process'
import { HANDLE, PERIOD, SCORE, type Note } from '../../apps/rube/src/shows/versions/bellwater/lake/score'

const rate = 48000
const length = rate * PERIOD
const handle = rate * HANDLE
const left = new Float32Array(length)
const right = new Float32Array(length)
const tau = 2 * Math.PI

// Frequency ratio, level, decay time to 1/e. The two nearly coincident first modes of each bell beat slowly.
type Mode = [number, number, number]
const modes: Record<Note['voice'], Mode[]> = {
  bell: [[1, .31, 1.39], [1.0019, .137, 1.68], [2.71, .078, .51], [4.94, .039, .27], [7.67, .014, .11], [11.3, .01, .05]],
  pluck: [[1, .43, 1.02], [2.0007, .22, .66], [3.003, .094, .38], [4.008, .016, .22], [5.013, .033, .18], [6.022, .028, .08], [8.05, .032, .037]],
  bass: [[1, .63, 2.22], [2.0002, .33, 1.5], [3.001, .123, 1.04], [4.005, .052, .6], [6.012, .024, .23]],
  bow: [[.998, .124, 3], [1.002, .118, 3], [1.999, .061, 2.9], [3.002, .024, 2.7], [4.001, .01, 2.4]],
}

function sound({ t, voice, pitch, level }: Note): void {
  const start = Math.round(rate * t)
  const freq = 440 * 2 ** ((pitch - 69) / 12)
  const pan = voice === 'bell' ? (pitch === 69 ? -.35 : pitch === 74 ? .46 : -.61) : voice === 'bass' ? 0 : .22 * Math.sin(pitch)
  const volume = level * Math.min(1.12, (330 / freq) ** .37)
  const attack = { bow: 1.85, bass: .09, pluck: .008, bell: .004 }[voice]
  for (const [ratio, amp, decay] of modes[voice]) {
    const bowed = voice === 'bow'
    const end = Math.round(rate * (bowed ? 7.4 : Math.min(13, 8 * decay)))
    const step = tau * freq * ratio / rate
    const damp = Math.exp(-1 / (rate * decay))
    const pos = pan + (bowed ? .44 * Math.sign(ratio - 1) : 0)
    const l = Math.sqrt(1 - pos)
    const r = Math.sqrt(1 + pos)
    let gain = volume * amp
    for (let i = 0; i < end; i++) {
      const sec = i / rate
      const a = Math.min(1, sec / attack, (end - i) / (rate * (bowed ? 4.6 : .022)))
      const swell = a * a * (3 - 2 * a)
      const drift = bowed ? .36 * Math.sin(3.2 * sec + pitch) + .12 * Math.sin(26 * sec) : 0
      const sample = Math.sin(i * step + drift) * gain * swell
      const at = (start + i) % length
      left[at] += sample * l
      right[at] += sample * r
      if (!bowed) gain *= damp
    }
  }
}

for (const note of SCORE) sound(note)

// A diffuse return. Reflect the four taps about their mean and lose the top end on each trip.
// Run the last twelve seconds through it before zero, so the room is already ringing at the join.
function room(): void {
  const taps = [1871, 2539, 3469, 3931].map(n => new Float32Array(n))
  const state = new Float64Array(4)
  for (let i = -12 * rate; i < length; i++) {
    const at = (i + length) % length
    let sum = 0
    for (const [j, tap] of taps.entries()) {
      state[j] += .38 * (tap[(i + 12 * rate) % tap.length] - state[j])
      sum += state[j]
    }
    for (const [j, tap] of taps.entries()) {
      const input = j % 2 ? left[at] : right[at]
      tap[(i + 12 * rate) % tap.length] = .069 * input * (j === 1 ? -1 : 1) + .86 * (state[j] - .5 * sum)
    }
    if (i >= 0) {
      left[i] += state[0] - state[2] + state[3]
      right[i] += state[1] + state[2] - state[3]
    }
  }
}
room()

let peak = 0
for (let i = 0; i < length; i++) peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]))
const stereo = new Float32Array(2 * (length + handle * 2))
for (let i = -handle; i < length + handle; i++) {
  const at = (i + length) % length
  stereo[2 * (i + handle)] = .8 * left[at] / peak
  stereo[2 * (i + handle) + 1] = .8 * right[at] / peak
}
execFileSync('ffmpeg', [
  '-v', 'error', '-y', '-f', 'f32le', '-ar', String(rate), '-ac', '2', '-i', 'pipe:0',
  '-codec:a', 'libmp3lame', '-b:a', '128k', 'apps/rube/src/shows/versions/bellwater/bellwater.mp3',
], { input: Buffer.from(stereo.buffer) })
