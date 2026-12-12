import { BASS, CALLS, PERIOD, PITCHES, SCORE, wrap } from './score'

export const TAU = 2 * Math.PI
export const wave = (t: number, turns: number, phase = 0) => Math.sin(t * TAU * turns / PERIOD + phase)
export function smooth(a: number, b: number, x: number): number {
  const s = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return s * s * (3 - 2 * s)
}

export const BELLS = [
  { x: 437, y: 297, radius: 154, length: 2.05 },
  { x: 1268, y: 212, radius: 106, length: 2.34 },
  { x: 143, y: 178, radius: 74, length: 2.56 },
]

// Time from a note on the circle. Look ahead too, so the wind has time to bring the tongue to the lip.
const since = (t: number, at: number) => wrap(t - at + 2) - 2

export function wind(t: number): number {
  let breeze = .28 + .23 * wave(t, 5) + .29 * wave(t, 13, 1) + .19 * wave(t, 24)
  for (const note of BASS) {
    const age = since(t, note.t)
    if (age > 0 && age < 5) breeze += .35 * note.level * Math.sin(age * Math.PI / 5) ** 2
  }
  return breeze
}

export const LIP = .81
export const BEAD = .126
const reach = LIP - BEAD
const pivot = -.85
const cord = Math.hypot(reach, .64 - pivot)
const limit = Math.asin(reach / cord)

export function bellAt(i: number, t: number) {
  const air = wind(t - BELLS[i].x / 950)
  const breeze = .17 * air + .14 * wave(t, 42 + i * 5, i)
  let swing = breeze
  let tilt = -.06 * air + .041 * wave(t, 27 + 3 * i, i)
  let light = 0
  let follow = 0
  for (const [j, call] of CALLS[i].entries()) {
    const age = since(t, call.t)
    if (age < -.76 || age > 3.2) continue
    const side = j % 2 ? -1 : 1
    // A single free swing, a shorter recoil, then a damped return. Strike windows never overlap.
    const approach = smooth(-.76, 0, age)
    if (age < 1.12) {
      const arc = age < 0 ? approach : Math.cos(age * 4.6) * Math.exp(-1.7 * age) * smooth(1.12, .6, age)
      swing += (side - breeze) * arc
    }
    // The paper takes longer to change direction than the little striker. The short silk tie
    // takes up the difference, maintaining its length as it leans back under the bead.
    follow += side * smooth(-.74, .16, age) * smooth(1.68, .16, age)
    if (age >= 0) {
      const decay = call.level * Math.exp(-1.5 * age) * smooth(3.2, 2.4, age)
      tilt -= .09 * side * Math.sin(5.6 * age) * decay
      light += decay * smooth(0, .064, age)
    }
  }
  const angle = limit * swing
  const tongueX = cord * Math.sin(angle)
  const tongueY = pivot + cord * Math.cos(angle)
  const dx = .103 * air - .28 * swing + .205 * follow
  const dy = Math.sqrt(.56 ** 2 - dx ** 2)
  const lag = tongueX + dx - (tongueY + .94 + dy) * Math.sin(tilt) - .49 * follow
  const flutter = -.24 * air + .15 * wave(t, 31 + i, i) + .048 * wave(t, 59, 5 * i)
  const tag = {
    dx, dy,
    tilt: flutter + lag / BELLS[i].length - tilt,
    curl: .16 * wave(t, 33 + i, i) + .12 * air,
  }
  return { tilt, light, tongueX, tongueY, tag }
}

// Only the high A on the plucked string reaches the water. During the quiet third stanza
// that string rests, and the branches keep all their petals.
export const PETALS = SCORE.filter(note => note.voice === 'pluck' && note.pitch === PITCHES[0])

export function petalAt(index: number, t: number) {
  const age = wrap(t - PETALS[index].t + 12) - 12
  const fromLeft = index % 2 === 0
  const start = fromLeft ? 273 : 1506
  const waterX = fromLeft ? 634 + index * 38 : 1185 - index * 53
  const waterY = 752 + 67 * Math.sin(index * 1.6)
  const u = Math.min(1, 1 + age / 12)
  const drift = Math.sin(Math.PI * u) * (1 - u) * 130
  const x = start + (waterX - start) * smooth(0, 1, u) + drift * Math.sin(u * TAU * 2.5) + Math.max(0, age) * 8
  const y = 46 + (waterY - 46) * u + drift * .33 * Math.sin(u * TAU * 4)
  const turn = smooth(.38, -.17, age) * (1.1 * wave(t, 65, index) + .31)
  const alpha = smooth(-12, -11.5, age) * smooth(7, 2.5, age)
  return { age, x, y, waterX, waterY, turn, alpha }
}
