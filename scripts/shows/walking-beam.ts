// Render Walking Beam from the score its mechanism reads (ffmpeg with libmp3lame).
// npx esbuild scripts/shows/walking-beam.ts --bundle --platform=node --outfile=node_modules/.cache/walk.cjs && node node_modules/.cache/walk.cjs
import { spawnSync } from 'node:child_process'
import { BEAT, LAP, MARGIN, PERIOD, melody } from '../../apps/rube/src/shows/versions/walking-beam/machine/music'

// Bass and the three inside voices. Keep common tones across the descending bass,
// then open into sixths above the walking line the second time around.
const chords = [
  [34, 53, 57, 62], [33, 53, 60, 65], [31, 50, 58, 65], [29, 48, 57, 62],
  [27, 46, 55, 62], [31, 50, 58, 65], [36, 51, 58, 62], [29, 51, 57, 60],
  [34, 50, 57, 65], [33, 53, 60, 65], [31, 50, 58, 62], [26, 48, 53, 58],
  [27, 46, 53, 62], [36, 51, 58, 62], [29, 48, 58, 63], [29, 48, 57, 65],
  [31, 50, 58, 65], [29, 53, 57, 62], [27, 50, 55, 58], [26, 48, 53, 58],
  [24, 51, 55, 62], [34, 50, 57, 65], [27, 50, 55, 58], [29, 48, 57, 63],
  [31, 50, 58, 65], [26, 48, 53, 57], [27, 46, 55, 62], [36, 51, 58, 62],
  [34, 53, 58, 62], [27, 46, 55, 62], [29, 48, 58, 63], [29, 48, 57, 60],
]

const rate = 48000
const N = PERIOD * rate
const left = new Float32Array(N)
const right = new Float32Array(N)
const tau = 2 * Math.PI

// A soft hammer. Slightly stiff upper partials die first, leaving two beating
// fundamentals. The bass has a slower attack and the soundboard rings longer.
function key(q: number, midi: number, strength: number, pan: number, bass = false): void {
  const start = Math.round(q * BEAT * rate)
  const omega = tau * 440 * 2 ** ((midi - 69) / 12)
  const decay = bass ? 1.48 : 0.92 * 2 ** ((65 - midi) / 40)
  const gain = strength * (bass ? 1.1 : 1) * 2 ** ((65 - midi) / 55)
  for (let i = 0; i < 8 * decay * rate; i++) {
    const t = i / rate
    const a = omega * t
    const e = Math.exp(-t / decay)
    const env = gain * e * (1 - Math.exp(-t * (bass ? 48 : 300)))
    const body = 0.68 * Math.sin(a) + 0.32 * Math.sin(a * 1.0013)
    const tine = 0.29 * Math.sin(a * 2.002) + 0.13 * Math.sin(a * 3.007) + 0.065 * Math.sin(a * 4.016)
    const knock = 0.18 * Math.sin(a * 5.32) + 0.12 * Math.sin(a * 7.14)
    const v = env * (body + e * e * tine + Math.exp(-t * 35) * knock)
    const j = (start + i) % N
    left[j] += v * (1 - pan)
    right[j] += v * (1 + pan)
  }
}

// Quiet, slowly beating sustained tones behind the answering phrase.
function breathe(q: number, midi: number, gain: number): void {
  const start = q * BEAT * rate
  const omega = tau * 440 * 2 ** ((midi - 69) / 12)
  for (let i = 0; i < 6 * rate; i++) {
    const t = i / rate
    const env = gain * Math.sin(Math.PI * t / 6) ** 2
    const j = (start + i) % N
    const a = omega * t + 0.07 * Math.sin(t * 3)
    left[j] += env * (Math.sin(a) + 0.33 * Math.sin(a * 2.003))
    right[j] += env * (Math.sin(a * 0.9987) + 0.33 * Math.sin(a * 2))
  }
}

for (const { beat, pitch, part, i } of melody) {
  const pan = [i * 0.05 - 0.18, 0.24, 0.17 - i * 0.04, -0.2][part]
  key(beat, pitch, (part === 2 ? 0.41 : 0.51) * (i % 2 ? 0.83 : 1), pan)
}
chords.forEach(([root, a, b, c], bar) => {
  const q = bar * 4
  const swell = Math.sin(Math.PI * bar / chords.length) ** 2
  key(q, root, 0.2 + 0.08 * swell, 0, true)
  key(q + 1, a, 0.19, -0.18)
  if (bar % 16 < 12) key(q + 3, b, 0.15, 0.17)
  if (bar % 16 >= 4 && bar % 16 < 8) key(q + 2, c, 0.31, 0.13)
  if (q >= LAP && bar < 28) {
    key(q + 0.5, c, 0.16, 0.12)
    key(q + 2.5, a + 12, 0.12, -0.24)
  }
  if (bar >= 4 && bar < 30) {
    breathe(q, b, 0.13 * swell)
    breathe(q, c, 0.11 * swell)
  }
})

// Four lengths of diffusing room, with a low pass in each return. Prime it
// from the last bars so the room is already sounding on the first downbeat.
const lines = [1789, 2141, 2663, 3089].map((n) => new Float32Array(n))
const v = [0, 0, 0, 0]
let peak = 0
for (let i = N - 8 * rate; i < 2 * N; i++) {
  const j = i % N
  for (const [k, line] of lines.entries()) v[k] += 0.27 * (line[i % line.length] - v[k])
  const half = (v[0] + v[1] + v[2] + v[3]) / 2
  for (const [k, line] of lines.entries()) {
    const input = k % 2 ? right[j] : left[j]
    line[i % line.length] = (k < 2 ? input : -input) * 0.16 + 0.82 * (v[k] - half)
  }
  if (i >= N) {
    left[j] += 0.35 * (v[0] + v[3])
    right[j] += 0.35 * (v[1] - v[2])
    peak = Math.max(peak, Math.abs(left[j]), Math.abs(right[j]))
  }
}

const pad = MARGIN * rate
const pcm = new Float32Array((N + 2 * pad) * 2)
for (let i = 0; i < N + 2 * pad; i++) {
  const j = (i - pad + N) % N
  pcm[2 * i] = left[j] * 0.82 / peak
  pcm[2 * i + 1] = right[j] * 0.82 / peak
}
const out = 'apps/rube/src/shows/versions/walking-beam/walking-beam.mp3'
const result = spawnSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'f32le', '-ar', String(rate), '-ac', '2', '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '160k', out], { input: pcm })
if (result.status !== 0) throw result.error ?? new Error(result.stderr.toString())
