import { clamp, lerp } from '../../../../../../../src/core/ease'
import { landings, LAST, type Landing } from './score'

export const R = .158
export const G = 10.8
export const LIFT = 7.4
const accel = (y: number) => y > 0 ? -LIFT : G
const height = (b: Landing) => -b.height - (b.height < 0 ? -R : R)
const travel = (v: number, g: number, t: number) => (v + g * t / 2) * t

/** Connect two bridges in free flight. Solve for the meniscus crossing, if any, in air time.
 * The stone is hollow. The water's displaced mass is 1 + LIFT/G times its mass. */
function shoot(y0: number, y1: number, span: number) {
  if (y0 * y1 > 0) return { vy: (y1 - y0) / span - accel(y0) * span / 2, wet: 0, cross: Infinity }
  const air = Math.min(y0, y1)
  const sea = Math.max(y0, y1)
  let lo = Math.sqrt(-2 * air / G)
  let hi = span - Math.sqrt(2 * sea / LIFT)
  for (let i = 0; i < 48; i++) {
    const a = (lo + hi) / 2
    const atWater = -air / a + G * a / 2
    if (travel(atWater, -LIFT, span - a) < sea) lo = a
    else hi = a
  }
  const cross = y0 < 0 ? lo : span - lo
  const vy = -y0 / cross - accel(y0) * cross / 2
  return { vy, wet: vy + accel(y0) * cross, cross }
}

function flight(b: Landing, i: number) {
  const next = landings[i + 1]
  const dir = b.height < 0 ? -1 : 1
  const hold = { lyre: .143, comb: .143, skip: .056, bell: .18, wheel: .18, fan: .18, nest: .18 }[b.kind]
  const span = next ? next.at - b.at - hold : 0
  // On the short pickup to a wheel give the last mallet extra horizontal throw, to
  // clear the comb with room for the whole rim to turn.
  const stride = b.kind === 'comb' && next?.kind === 'wheel' ? 2.32 : dir < 0 ? 1.19 : 1.32
  const vx = stride / b.eighth
  const y = height(b)
  const launch = next ? shoot(y, height(next), span) : { vy: 0, cross: Infinity, wet: 0 }
  const { vy, wet, cross } = launch
  const arrive = span > cross ? wet + accel(-y) * (span - cross) : vy + accel(y) * span
  return { ...b, dir, hold, span, y, vx, ...launch, arrive }
}

const flights = landings.map(flight)

/**
 * Each trampoline takes the load on one spring, and returns it on another (the bow is pre-tensioned).
 * Two quarter periods meet at zero velocity at the same depth. Solve their lengths from the speeds.
 * The stone rolls across the bridge with a constant horizontal acceleration during this exchange.
 */
export const course = (() => {
  let x = 0
  return flights.map((f, i) => {
    const prev = flights[i - 1]
    const u = prev?.vx ?? 2.55
    const down = prev?.arrive ?? 5.7
    const entry = f.dir * down
    const exit = -f.dir * f.vy
    const press = f.hold * exit / (entry + exit)
    const depth = 2 * press * entry / Math.PI
    const start = x
    const cx = x + (u + f.vx) * f.hold / 4
    x += (u + f.vx) * f.hold / 2
    const leave = x
    x += f.vx * f.span
    return { ...f, start, cx, leave, u, down, press, depth, impulse: entry + exit }
  })
})()

export type Bridge = typeof course[number]
/** Half the span that can support the stone, in cells. */
export function halfSpan(b: Bridge, age: number) {
  if (b.kind === 'lyre') return clamp(.96 * 2 ** ((69 - b.pitch) / 36), .65, 1.14)
  if (b.kind === 'bell') return bellSize(b, age).r * .71
  if (b.kind === 'skip') return Infinity
  return b.kind === 'wheel' ? .71 : b.kind === 'comb' ? .43 : .56
}

/** The two short strings in the coda lose their air once played. The flooded
 * floats sink against viscous resistance, leaving the catch on its own. */
export function sinking(b: Bridge, t: number) {
  if (b.kind !== 'lyre' || b.at < LAST - 2.3) return 0
  const a = Math.max(0, t - b.at - .62)
  return .98 * (a - .32 * (1 - Math.exp(-a / .32)))
}

export const crossings = course.filter(b => isFinite(b.cross)).map(b => ({
  t: b.at + b.hold + b.cross, x: b.leave + b.vx * b.cross, v: b.wet,
}))

/** The bridge and the stone share this displacement, right to separation. The last bowl
 * catches it on a critically damped spring which comes to rest a little below the unloaded line. */
export function compression(b: Bridge, age: number): number {
  if (age < 0) return 0
  if (b.kind === 'nest') return .095 + ((b.down - .95) * age - .095) * Math.exp(-10 * age)
  if (age >= b.hold) return 0
  const q = age < b.press ? age / b.press : (b.hold - age) / (b.hold - b.press)
  return b.depth * Math.sin(q * Math.PI / 2)
}

export function stone(t: number) {
  let i = 0
  while (i + 1 < course.length && course[i + 1].at <= t) i++
  const b = course[i]
  const age = t - b.at
  if (age < 0) return { x: b.start + b.u * age, y: b.y + travel(b.down, G, age), b }
  if (b.kind === 'nest') {
    const dx = b.cx - b.start
    return { x: b.cx - dx * Math.exp(-b.u * age / dx), y: b.y + compression(b, age), b }
  }
  if (age < b.hold) return {
    x: b.start + age * lerp(b.u, b.vx, age / (2 * b.hold)),
    y: b.y + b.dir * compression(b, age), b,
  }
  const dt = age - b.hold
  return {
    x: b.leave + b.vx * dt,
    y: dt > b.cross ? travel(b.wet, accel(-b.y), dt - b.cross) : b.y + travel(b.vy, accel(b.y), dt),
    b,
  }
}

/**
 * The fan's two wings each have a chain of torsion springs. Drive the first joint with the
 * plunger, transmit torque to the neighbours, leave the last end free. A wheel has two such
 * paths meeting opposite the plunger. Integrate once and read the wave back at any show time.
 */
const RATE = 360
const COUNT = 10
function transmission(b: Bridge) {
  const q = new Float64Array(COUNT + 1)
  const v = new Float64Array(COUNT + 1)
  const trace = Array.from(q, () => new Float32Array(5 * RATE + 1))
  for (let k = 1; k <= 5 * RATE; k++) {
    const t = k / RATE
    // A one-way clutch follows the compression stroke. Its return is critically
    // damped and much slower than the plunger's. On the last fan it stays latched.
    if (b.kind === 'nest') q[0] = 1 - Math.exp(-20 * t) * (1 + 20 * t)
    else {
      const u = Math.max(0, t - b.press) * 3.9
      const turn = compression(b, Math.min(b.press, t))
      q[0] = (1 - Math.exp(-7.8 * turn)) * (1 + u) * Math.exp(-u)
    }
    for (let j = 1; j <= COUNT; j++) {
      const torque = 1600 * (q[j - 1] - q[j] + (q[j + 1] ?? q[j]) - q[j])
      v[j] += (torque - 6.4 * v[j]) / RATE
    }
    for (let j = 1; j <= COUNT; j++) {
      q[j] += v[j] / RATE
      trace[j][k] = q[j]
    }
  }
  return trace
}

const banks = new Map<Bridge, Float32Array[]>()
for (const b of course) {
  if (b.kind === 'fan' || b.kind === 'wheel' || b.kind === 'nest') banks.set(b, transmission(b))
}
export function vane(b: Bridge, age: number, j: number): number {
  const a = banks.get(b)![j]
  const k = clamp(age * RATE, 0, a.length - 1)
  const n = Math.floor(k)
  return lerp(a[n], a[n + 1] ?? a[n], k - n)
}

/** The bell is a sealed flexible bladder between the float and the strike plate.
 * Its meridians keep the same profile, so at constant volume the width scales
 * inversely with the square root of the remaining height. */
export function bellSize(b: Bridge, age: number) {
  const length = Math.abs(b.height) - .14
  const h = length - compression(b, age) - ring(age - b.hold, 16, 4.1, b.dir * b.vy)
  const r = .84 * 2 ** ((63 - b.pitch) / 18) * Math.sqrt(length / h)
  return { h, r }
}

/** Natural ring-down after separation, with prescribed initial velocity. */
export const ring = (age: number, omega: number, loss: number, v: number) =>
  age <= 0 ? 0 : v * Math.exp(-loss * age) * Math.sin(omega * age) / omega

/** Displacement of a plucked string at u between fixed ends. A tent during contact.
 * After release, the first eight normal modes of that same tent as an initial velocity. */
export function stringAt(b: Bridge, age: number, u: number, point: number) {
  if (age < 0 || age > 3) return 0
  if (age < b.hold) return compression(b, age) * Math.min(u / point, (1 - u) / (1 - point))
  const omega = 19 * 2 ** ((b.pitch - 67) / 36)
  let d = 0
  for (let n = 1; n <= 8; n++) {
    const k = Math.PI * n
    const a = 2 * Math.sin(k * point) / (k * k * point * (1 - point))
    d += a * Math.sin(k * u) * ring(age - b.hold, n * omega, 2.8 + n * .6, b.vy * b.dir)
  }
  return d
}
