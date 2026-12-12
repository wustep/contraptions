import { BASS, CALLS, PERIOD, wrap } from './score'

export const TAU = 2 * Math.PI
export const wave = (t: number, turns: number, phase = 0) => Math.sin(t * TAU * turns / PERIOD + phase)
export function smooth(a: number, b: number, x: number): number {
  const s = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return s * s * (3 - 2 * s)
}

export const BELLS = [
  { x: 437, y: 297, radius: 154, length: 2.05 },
  { x: 1281, y: 212, radius: 106, length: 2.34 },
  { x: 129, y: 178, radius: 74, length: 2.56 },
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
  let tug = 0
  for (const [j, call] of CALLS[i].entries()) {
    const age = since(t, call.t)
    if (age < -.76 || age > 3.2) continue
    const side = j % 2 ? -1 : 1
    // A single free swing, a shorter recoil, then a damped return. Strike windows never overlap.
    const approach = smooth(-.76, 0, age)
    if (age < 1.12) {
      const arc = age < 0 ? approach : Math.cos(age * 4.6) * Math.exp(-1.7 * age) * smooth(1.12, .6, age)
      swing += (side - breeze) * arc
      tug = side * (age < 0 ? approach : smooth(1.12, 0, age))
    }
    if (age >= 0) {
      const decay = call.level * Math.exp(-1.5 * age) * smooth(3.2, 2.4, age)
      tilt -= .09 * side * Math.sin(5.6 * age) * decay
      light += decay * smooth(0, .064, age)
    }
  }
  const angle = limit * swing
  return {
    air, tilt, light, tug,
    tongueX: cord * Math.sin(angle),
    tongueY: pivot + cord * Math.cos(angle),
  }
}
