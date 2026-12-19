import { launch, period } from './flight'
import { arms, boarding, bridges, cast, catchTime, comb, gateStop, landing, pipes, spill, tooth, unpin, wheels } from './motion'

type Voice = 'bell' | 'pluck' | 'block' | 'drum' | 'bow' | 'flute' | 'air'
export interface Note { t: number; voice: Voice; pitch: number; gain: number; pan: number; hold: number }

/** A, E, A, B, E, F♯, B. The first phrase is the comb itself. The long notes
 * underneath carry it across the rests and the parts that turn at constant speed. */
function write(): Note[] {
  const notes: Note[] = []
  const play = (t: number, voice: Voice, pitch: number, gain: number, pan = 0, hold = 0) =>
    notes.push({ t, voice, pitch, gain, pan, hold })
  function chord(t: number, pitches: number[], hold: number, level: number) {
    pitches.forEach((p, i) => play(t + i * 0.062, 'bow', p, level * [1, 0.69, 0.56, 0.39][i], [0, -0.35, 0.4, -0.19][i], hold))
  }
  chord(0, [33, 52, 59], 3.3, 0.27)
  for (const reed of comb) for (const hit of reed.taps) {
    play(hit.t, 'bell', reed.pitch, 0.28 * Math.abs(hit.speed), reed.a * 0.7)
  }
  play(2.04, 'flute', 64, 0.23, -0.15, 1.45)
  chord(3.86, [30, 49, 57], 2.3, 0.28)
  play(unpin, 'block', 79, 0.27)
  play(gateStop, 'block', 61, 0.23)
  play(unpin, 'air', 57, 0.14, 0.35, 0.8)

  // Pinned accents on the three rims, one tooth every eighth of a second.
  const patterns = [
    [[0, 45], [3, 52], [6, 59], [8, 61], [12, 69], [15, 64], [18, 59], [22, 57], [24, 64], [27, 66]],
    [[0, 42], [3, 49], [6, 56], [8, 57], [12, 64], [15, 61], [18, 59], [21, 56]],
    [[0, 38], [3, 45], [6, 52], [8, 54], [10, 57], [12, 61], [13, 64]],
  ]
  wheels.forEach(({ start, end }, i) => {
    play(start, 'drum', [45, 42, 38][i], 0.55)
    chord(start, [[33, 52, 61], [30, 49, 57], [38, 45, 54]][i], end - start - 0.35, 0.27)
    for (const [n, p] of patterns[i]) {
      const t = start + n * tooth
      play(t, 'pluck', p, n % 6 ? 0.41 : 0.55, i === 1 ? 0.27 : -0.27)
      play(t, 'block', 75 - i * 5, 0.17, -0.16)
    }
  })
  play(catchTime + 1.5, 'flute', 71, 0.24, 0.17, 0.75)
  play(catchTime + 2.29, 'flute', 69, 0.3, 0.17, 1.3)
  play(wheels[1].start + 0.75, 'flute', 68, 0.25, 0.12, 1.2)
  play(wheels[1].start + 2.24, 'flute', 66, 0.31, 0.12, 1.85)
  play(cast, 'bell', 76, 0.4)

  const harmony = [[38, 45, 54], [35, 50, 57], [33, 52, 59], [40, 47, 56]]
  bridges.forEach(({ start, hit, pitch }, i) => {
    const next = bridges[i + 1]?.start ?? boarding
    play(start, 'pluck', pitch, hit.vy / 700, -0.18)
    play(start, 'block', pitch - 20, 0.25)
    play(start + (next - start) * 0.5, 'pluck', [57, 64, 62, 66, 59, 61, 59, 68][i], 0.31, 0.38)
    if (!(i % 2)) chord(start, harmony[i / 2], next - start + 0.9, 0.3)
    if (i >= 4) play(start + (next - start) * 0.75, 'bell', [76, 78, 76, 83][i - 4], 0.23, 0.16)
  })
  play(boarding, 'drum', 45, 0.46)
  play(boarding, 'block', 64, 0.37)
  chord(boarding, [33, 52, 59], 3.62, 0.31)
  for (const { t, pitch } of pipes) play(t, 'bell', pitch, 0.41, 0.23)
  play(pipes[0].t, 'flute', 64, 0.29, -0.3, 2.1)
  chord(pipes[7].t, [35, 50, 57], 1.8, 0.32)
  play(pipes[8].t, 'flute', 66, 0.36, -0.3, 1.17)
  chord(pipes[13].t, [37, 52, 59], 1.4, 0.29)
  play(pipes[12].t, 'flute', 68, 0.3, -0.3, 0.98)
  play(spill, 'block', 73, 0.33)

  // Each weight has three sounds. Leather catch, ratchet, then the wooden stop.
  arms.forEach(({ start, trip, end, pitch }, i) => {
    play(start, 'drum', pitch - 12, 0.56 + i * 0.04)
    play(start, 'pluck', pitch - 12, 0.52)
    play(trip, 'block', 69, 0.29, -0.28)
    play(trip, 'air', 57, 0.26, 0.28, end - trip + 0.2)
    play(end, 'block', 56, 0.41)
    play(end, 'bell', pitch, 0.59)
    chord(start, [[30, 49, 57], [38, 45, 54], [40, 47, 56], [33, 52, 59]][i], end - start + 0.67, 0.34)
    for (let j = 1; j <= i + 1; j++) play(end + j * 0.223, 'pluck', [[64], [69, 76], [68, 71, 76], [71, 76, 78, 83]][i][j - 1], 0.37, 0.3)
  })

  // A single exposed strike. As the wing opens the pitches of the comb return
  // in augmentation, in the flute, one beat to each turn of the crank.
  play(landing, 'bell', 81, 0.74)
  play(landing, 'block', 57, 0.35)
  play(landing + 1.2, 'flute', 64, 0.24, -0.25, 1.72)
  chord(landing + 1.5, [33, 52, 59], 3.5, 0.31)
  play(landing + 2.35, 'pluck', 57, 0.44)
  play(landing + 3.1, 'pluck', 64, 0.43)
  play(landing + 3.85, 'pluck', 71, 0.44)
  play(landing + 4.62, 'drum', 40, 0.46)
  const flight = [[38, 45, 54, 64], [37, 52, 57, 64], [35, 50, 57, 61], [40, 47, 56, 62], [33, 52, 57, 59]]
  flight.forEach((ch, i) => {
    const t = launch + 2 * i * period
    chord(t, ch, i === 4 ? 2.15 : 2.8, i === 4 ? 0.31 : 0.4)
    play(t, 'drum', ch[0], 0.46)
    if (i < 4) {
      const tune = [[69, 71], [76, 73], [71, 78], [76, 68]][i]
      tune.forEach((pitch, j) => {
        const at = t + j * period
        play(at, 'flute', pitch, 0.4, 0.15, j ? 1.08 : 1.39)
        play(at, 'air', 55, 0.4, -0.16, 0.72)
        play(at + 0.38, 'pluck', ch[j + 1] + 12, 0.42, -0.29)
        play(at + 0.75, 'pluck', ch[3] + 12, 0.32, 0.2)
        play(at + 1.125, 'pluck', ch[2] + 12, 0.26, 0.18)
      })
    }
  })
  play(launch + 12, 'flute', 69, 0.36, 0.11, 1.86)
  play(launch + 12, 'bell', 69, 0.59)
  return notes.sort((a, b) => a.t - b.t)
}

export const score = write()
