import measured from '../../../../../../../scripts/shows/plans/define-dancing-onsets.json'
import type { Framing, TitleCard } from '../../../registry'

export const YOUTUBE = measured.youtube
export const DURATION = 161
export const PRESS = [14.085, 18.325, 22.42]
export const CALL = [108.94, 110.295, 112.26]
export const ANSWER = [117.565, 118.93, 120.755]
export const ROOF = -3200
export const CELL = 100
export const EDGE = 815
export const GLASS = -2040
export const PICKUP = 40.14
export const IMPACT = 28.02
export const REST = -3
export const TALL = 0.68

export const mix = (a: number, b: number, u: number) => a + (b - a) * u
export function ease(t: number, a: number, b: number) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}

export function pulse(t: number, peak: number, attack: number, release: number) {
  return ease(t, peak - attack, peak) - ease(t, peak, peak + release)
}

// Blend velocity up to cruise, then down to a stop. Integrate the ramps so
// wheel rotation, parallax and the trigger under the front axle all agree.
function travel(t: number, from: number, to: number, ramp: number) {
  const d = to - from
  const s = Math.max(0, Math.min(d, t - from))
  if (s < ramp) return s * s / (2 * ramp * (d - ramp))
  if (s > d - ramp) return 1 - (d - s) ** 2 / (2 * ramp * (d - ramp))
  return (s - ramp / 2) / (d - ramp)
}

export const wheelX = (t: number) =>
  -2260 - 152 * 27.02 + 152 * 27.02 * travel(t, -1, 29.02, 3)
  + 100 * ease(t, 28, 30.455) - 70 * ease(t, 31.665, 34.69)
  + 2230 * travel(t, 64.385, 75.9, 1.86) + 664 * travel(t, 95.59, 103.495, 2.1)

export const deck = (t: number) =>
  ROOF * travel(t, 77.11, 94.69, 2.2) - 4 * pulse(t, 94.69, 0.23, 0.48)

export const storm = (t: number) => ease(t, 58.315, 68.02) - ease(t, 82.525, 89.255)
export const night = (t: number) => ease(t, 102, 144)

export function signal(t: number, reply: boolean) {
  const [first, second, last] = reply ? ANSWER : CALL
  return pulse(t, first, 0.23, 0.46) + pulse(t, second, 0.23, 0.46)
    + pulse(t, last, 0.42, 1.56) + pulse(t, reply ? 134.53 : 130.895, 0.51, 2.6)
}

export function pose(t: number) {
  const x = wheelX(t)
  const y = deck(t)
  const speed = (wheelX(t + 0.02) - wheelX(t - 0.02)) / 6
  const jolt = PRESS.reduce((a, hit) => a + pulse(t, hit + 0.05, 0.1, 0.26), 0)
    + pulse(t, 77.415, 0.31, 0.8) + pulse(t, 94.69, 0.18, 0.45)
  const bob = speed * (1.3 * Math.sin(x / 28) + 0.6 * Math.cos(x / 13)) + 5 * jolt
  const brake = pulse(t, 29.24, 1.15, 1.2)
  const study = ease(t, 28.02, 31.36) - ease(t, 40.75, 44.695)
  const lean = study + 0.28 * brake + 0.16 * pulse(t, 38.325, 0.9, 1.16)
  const shelter = ease(t, 62.56, 65.295) - ease(t, 84.375, 89.535)
  const lift = ease(t, 45.635, 52.27) - ease(t, 58.315, 62.56)
  const send = ease(t, 105.91, 108.485) - ease(t, 113.48, 116.355)
  const call = signal(t, false)
  const reply = signal(t, true)
  const thrilled = ease(t, 117.565, 119.535) + 0.45 * pulse(t, 125.6, 1.7, 2.5)
  const light = pulse(t, 45.295, 0.6, 1) + pulse(t, 48.635, 0.6, 0.75)
    + pulse(t, 51.96, 0.8, 1.5) + pulse(t, 55.295, 0.65, 1.45)
  const nod = pulse(t, 44.385, 1.4, 2.1) + pulse(t, 104.24, 1.3, 1.6)
    + pulse(t, 115.6, 1.5, 2.3) + pulse(t, 129.835, 1.35, 1.5)
  const reach = ease(t, 36.51, 38.03) * 0.68 - 0.2 * pulse(t, 38.625, 0.59, 0.7) + 0.32 * ease(t, 38.93, 40.14)
  const up = ease(t, 40.445, 44.385)
  const turn = 0.32 * Math.sin((t - 45.295) * 1.93) * (up - ease(t, 56.805, 61.435))
  const handX = mix(mix(78, GLASS - wheelX(PICKUP), reach), 159, up) - 65 * shelter + 27 * send + 7 * lift
  const handY = mix(mix(-76 + 17 * study + bob, REST, reach), -128, up) - 74 * lift + 51 * shelter
    - 67 * send - 13 * Math.sin(t * 1.93) * lift - 24 * call - 29 * pulse(t, 130.895, 1.5, 2.7)
  const pitch = 0.15 + lean * 0.66 + nod * 0.28 - 0.32 * lift + 0.12 * shelter
    - 0.22 * send - 0.25 * thrilled - 0.39 * pulse(t, 60.145, 1.1, 2) - 0.23 * pulse(t, 88.795, 2.6, 3)
    + 0.028 * Math.sin(t * 2) - 0.15 * pulse(t, 124.685, 0.5, 1)
  const headX = 32 + 63 * lean + 9 * nod + 29 * shelter - 15 * thrilled + 5 * Math.sin(t * 1.5)
  const headY = -177 + bob + 57 * lean + 53 * shelter + 13 * nod - 22 * lift - 16 * thrilled
    - 16 * send + 2 * Math.sin(t * 2.3)
  const blink = [8.33, 17.41, 25.9, 30.89, 39.535, 45.635, 56.515, 64.99, 73.93, 86.59, 97.41, 115.895, 124.085, 135.8]
    .reduce((v, b) => v + pulse(t, b, 0.115, 0.18), 0)
  const angle = mix(0.88, -0.21, up) + turn + 0.37 * shelter - 0.22 * send + 0.5 * call
  // The chip tumbles ahead of the broom. Its resting point is exactly
  // where the tips meet it, so there is no switch of coordinate systems.
  const flight = Math.min(1, Math.max(0, (t - IMPACT) / (28.93 - IMPACT)))
  const bounce = Math.min(1, Math.max(0, (t - 28.93) / (29.24 - 28.93)))
  const start = wheelX(IMPACT) + 122
  const arc = 294 * flight * (1 - flight) + 31 * bounce * (1 - bounce)
  const glassAngle = t < PICKUP ? 0.88 + Math.PI * 2 * (flight - 1) + bounce * (1 - bounce) : angle
  // The tongs grip the short end, 23 units from the centre of rotation.
  const glassX = t < PICKUP ? mix(start, GLASS - 11, flight) + 11 * bounce - x
    + 23 * (Math.sin(0.88) - Math.sin(glassAngle)) : handX
  const glassY = t < PICKUP ? REST - arc + 23 * (Math.cos(glassAngle) - Math.cos(0.88)) : handY
  return { t, x, y, speed, bob, headX, headY, pitch, blink, lean, shelter, handX, handY,
    angle, glassX, glassY, glassAngle, call, reply, light, reach, up }
}

export type Pose = ReturnType<typeof pose>

// Each shot rides the wheel hubs, the ground, or the two together.
// [cut, height in, height out, lead in, lead out, rise in, rise out]
export const SHOTS = [
  [0, 2780, 2170, 680, 270, 786, 565],
  [11.66, 665, 565, 162, 74, 217, 168],
  [24.99, 347, 332, 95, 106, 110, 111],
  [36.51, 258, 286, 102, 94, 94, 127],
  [51.06, 428, 540, 120, 141, 151, 198],
  [58.315, 1720, 1390, 205, 350, 509, 402],
  [68.02, 474, 527, 115, 68, 142, 143],
  [78.93, 1340, 1650, -62, -82, 256, 189],
  [87.42, 521, 637, 65, 113, 190, 222],
  [94.69, 1090, 883, 300, 257, 267, 232],
  [105.91, 496, 549, 145, 167, 154, 172],
  [111.655, 839, 759, 306, 326, 206, 195],
  [123.625, 253, 295, 33, 51, 157, 153],
  [127.26, 768, 1770, 245, 425, 167, 439],
]

export function camera(t: number): Framing {
  let i = 0
  while (i + 1 < SHOTS.length && SHOTS[i + 1][0] <= t) i++
  const [at, a, b, l, r, u, v] = SHOTS[Math.max(0, i)]
  const f = ease(t, at, SHOTS[i + 1]?.[0] ?? 150)
  const x = wheelX(t), y = deck(t)
  return {
    x: (x + mix(l, r, f)) / CELL, y: (y - mix(u, v, f)) / CELL,
    cells: mix(a, b, f) / CELL, focus: [(x + 72) / CELL, (y - 107) / CELL],
    // Tight enough to see the tongs but still keep their tips, and
    // both ends of the exchange in the final two wide shots.
    zoomFull: i === 11 || i === 13 ? 0 : i === 3 ? 0.21 : 0.65,
  }
}

const cards = [
  { names: ['Borrowed Light'], title: true },
  { names: ['GPT-6.3 Astra'], role: 'Directed by', notes: ['Drawn with p5.js'] },
  { names: ['Thomas Newman'], role: 'Music', notes: ['“Define Dancing” · Walt Disney Records/Pixar'] },
  { names: ['WALL-E'], role: 'After', notes: ['Andrew Stanton · 2008'] },
]

export function titles(t: number): TitleCard[] {
  const elapsed = t - 143.374
  const i = Math.floor(elapsed / 4)
  const local = elapsed - 4 * i
  const light = ease(local, 0, 0.94) - ease(local, 3.12, 4)
  return cards[i] ? [{ ...cards[i], key: 'borrowed-' + i, at: [0.5, 0.13],
    least: 3.6, lift: 0.39, rise: 1.3 * (1 - light), light }] : []
}
