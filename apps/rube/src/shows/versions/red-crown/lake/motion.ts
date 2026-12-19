/** Lake coordinates are hundredths of a cell, down positive. Time is always seconds of music. */
export interface Point { x: number; y: number }
export interface State extends Point { vx: number; vy: number }

export const R = 18
export const G = 760
export const TAU = 2 * Math.PI
export const clamp = (u: number) => Math.min(1, Math.max(0, u))
export const mix = (a: number, b: number, u: number) => a + (b - a) * u
export const ease = (a: number, b: number, t: number) => {
  const u = clamp((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}
export const polar = (p: Point, r: number, a: number): Point => ({ x: p.x + r * Math.cos(a), y: p.y + r * Math.sin(a) })

/** Free flight after a tangential release. */
export function fly(s: State, dt: number): State {
  return { x: s.x + s.vx * dt, y: s.y + s.vy * dt + G * dt * dt / 2, vx: s.vx, vy: s.vy + G * dt }
}

/** Ring-down of a part at its stop. Initial speed v, zero initial displacement. */
export function ring(t: number, v: number, w: number, loss: number): number {
  return t > 0 ? v / w * Math.sin(w * t) * Math.exp(-loss * t) : 0
}

interface Angle { a: number; w: number }

/** Integrate a single rotational degree of freedom once. The substep is short even compared
 * with the fastest throwing arm. Looking up two neighbouring samples also works backwards. */
export function rotor(seconds: number, a: number, w: number, acceleration: (t: number, a: number, w: number) => number) {
  const hz = 480
  const poses = [{ a, w }]
  for (let i = 0; i <= Math.ceil(seconds * hz); i++) {
    const t = i / hz
    const mid = w + acceleration(t, a, w) / (2 * hz)
    w += acceleration(t + 0.5 / hz, a + w / (2 * hz), mid) / hz
    a += mid / hz
    poses.push({ a, w })
  }
  const at = (t: number): Angle => {
    const frame = hz * Math.min(Math.max(0, t), seconds)
    const i = Math.floor(frame)
    const p = poses[i], q = poses[i + 1]
    return { a: mix(p.a, q.a, frame - i), w: mix(p.w, q.w, frame - i) }
  }
  const crossings = (angle: number) => {
    const times: number[] = []
    for (let i = 1; i < poses.length; i++) {
      const p = poses[i - 1].a - angle, q = poses[i].a - angle
      if ((p < 0) !== (q < 0)) times.push((i - 1 - p / (q - p)) / hz)
    }
    return times
  }
  return { at, crossings }
}

/** Tangential velocity includes the velocity of the pivot. */
function carried(p: State, r: number, a: number, w: number): State {
  const q = polar(p, r, a)
  return { ...q, vx: p.vx - w * (q.y - p.y), vy: p.vy + w * (q.x - p.x) }
}

// I. A pick on the bottom of the cage combs the reeds in both directions.
// The third pass of the lower arc opens the latch (out, back, out).
const origin = { x: 0, y: 0, vx: 0, vy: 0 }
export const rod = 312
const swing = rotor(14, -1.09, 0, (t, a, w) => -G / rod * Math.sin(a) - (0.075 + 0.9 * ease(6, 7, t)) * w)
export const unpin = swing.crossings(0.51)[2]
// A sprung section of the comb swings clear just before the pick retracts.
export const openGate = unpin - 0.085
export const gateStop = openGate + Math.PI / 7.6
export function gateAngle(t: number) {
  const dt = Math.max(0, t - openGate)
  return 1.73 * (1 - Math.exp(-6.8 * dt) * (Math.cos(7.6 * dt) + 6.8 / 7.6 * Math.sin(7.6 * dt)))
}
export const pendulum = (t: number): State => {
  const { a, w } = swing.at(t)
  return carried(origin, rod, Math.PI / 2 - a, -w)
}
export const comb = [-0.76, -0.51, -0.24, 0.11, 0.34, 0.6, 0.81].map((a, i) => ({
  a, pitch: [57, 64, 69, 71, 76, 78, 83][i],
  taps: swing.crossings(a).filter(t => t <= openGate).map(t => ({ t, speed: swing.at(t).w })),
}))

// II. A common pitch and pitch-line velocity. The two rim seats meet with identical
// velocities, even though the wheels turn in opposite directions and at different rpm.
const free = pendulum(unpin)
export const catchTime = unpin + 0.96
const catchPoint = fly(free, catchTime - unpin)
export const tooth = 0.125
export const pitchSpeed = 4 * TAU / tooth
export interface Wheel extends Point {
  r: number
  teeth: number
  start: number
  end: number
  direction: number
}
function train(): Wheel[] {
  let x = catchPoint.x, start = catchTime
  return [60, 48, 40].map((teeth, i) => {
    const r = 4 * teeth
    const end = start + tooth * teeth * (0.5 - (i === 2 ? 0.88 / TAU : 0))
    const wheel = { x: x + r, y: catchPoint.y, r, teeth, start, end, direction: i % 2 ? 1 : -1 }
    x += 2 * r
    start = end
    return wheel
  })
}
export const wheels = train()
export const wheelAngle = (wheel: Wheel, t: number) => Math.PI + (t - wheel.start) * wheel.direction * pitchSpeed / wheel.r
export const rim = (wheel: Wheel, t: number) => carried({ ...wheel, vx: 0, vy: 0 }, wheel.r, wheelAngle(wheel, t), wheel.direction * pitchSpeed / wheel.r)
const last = wheels.at(-1)!
export const cast = last.end

// III. On a bridge the mass loads an underdamped spring. y'' + 2b y' + k y = g,
// y(0) = 0, y'(0) = impact speed. It leaves on the first upward return to y = 0.
// Horizontal momentum carries the contact point along the taut cord during the stroke.
export interface Bridge {
  start: number
  end: number
  hit: State
  out: State
  span: number
  pitch: number
  loaded(dt: number): State
}
function bridge(hit: State, start: number, pitch: number, i: number): Bridge {
  const w = [20, 24, 22, 27, 19, 25, 24, 29][i]
  const b = 0.86
  const rest = G / (w * w + b * b)
  const amp = (hit.vy - b * rest) / w
  function loaded(dt: number): State {
    const c = Math.cos(w * dt), s = Math.sin(w * dt), d = Math.exp(-b * dt)
    const y = d * (amp * s - rest * c)
    return { x: hit.x + hit.vx * dt, y: hit.y + rest + y, vx: hit.vx, vy: w * d * (amp * c + rest * s) - b * y }
  }
  let lo = Math.PI / w, hi = 1.5 * lo
  for (let n = 0; n < 32; n++) {
    const mid = (lo + hi) / 2
    if (loaded(mid).y > hit.y) lo = mid
    else hi = mid
  }
  return { hit, start, end: start + hi, pitch, loaded, out: loaded(hi), span: 184 * 2 ** ((62 - pitch) / 12) }
}

function crossing() {
  let t = cast
  let state = rim(last, cast)
  const beds = [62, 69, 66, 71, 64, 69, 73, 76].map((pitch, i) => {
    // Successive changes in level replace only some of the energy lost to damping.
    const drop = [158, 30, 47, 11, 35, 15, 8, 14][i]
    const dt = (Math.sqrt(state.vy ** 2 + 2 * G * drop) - state.vy) / G
    const bed = bridge(fly(state, dt), t + dt, pitch, i)
    state = bed.out
    t = bed.end
    return bed
  })
  return beds
}
export const bridges = crossing()
const finalBed = bridges.at(-1)!

// IV. A ballast stack hauls a trolley up an incline. Its basket is a second, free pendulum.
// Braking the pivot at the far stop is what flings the basket out over the first arm.
export const boarding = finalBed.end + 0.92
const seat = fly(finalBed.out, boarding - finalBed.end)
export const sling = 108
export const rise = 488
export const run = 1120
const travel = 6.7, ramp = 1.36, brake = 0.46
const rate = 1 / (travel - (ramp + brake) / 2)
export const depart = boarding + 0.8
export const stop = depart + travel
export function car(t: number): State & { u: number; accel: number } {
  const s = t - depart
  let u = 0, v = 0, accel = 0
  if (s >= travel) u = 1
  else if (s > travel - brake) {
    accel = -rate / brake
    v = -accel * (travel - s)
    u = 1 - v * (travel - s) / 2
  } else if (s > ramp) {
    v = rate
    u = v * (s - ramp / 2)
  } else if (s > 0) {
    accel = rate / ramp
    v = accel * s
    u = v * s / 2
  }
  return { x: seat.x + run * u, y: seat.y - sling - rise * u, vx: run * v, vy: -rise * v, u, accel }
}
const basket = rotor(14, 0, seat.vx / sling * 0.56, (t, a, w) => {
  const { accel } = car(boarding + t)
  return -((G + rise * accel) * Math.sin(a) + run * accel * Math.cos(a)) / sling - 1.15 * w
})
export const gondola = (t: number) => {
  const { a, w } = basket.at(t - boarding)
  return carried(car(t), sling, Math.PI / 2 - a, -w)
}
export const spill = boarding + basket.crossings(0.38).find(t => t > stop - boarding)!
export const pipes = [57, 64, 69, 71, 76, 78, 76, 71, 69, 64, 66, 69, 71, 73, 78, 81].map((pitch, i) => {
  const t = depart + 0.92 + i * 0.345
  return { pitch, t, ...car(t) }
})

// V. Falling weights on short tails. A shallow give under impact releases the catch.
// On the power stroke gravity acts on the difference of moments, opposed by bearing loss.
export interface Arm extends Point {
  length: number
  tail: number
  mass: number
  start: number
  trip: number
  end: number
  pitch: number
  angle(t: number): Angle
  tip(t: number): State
}
export const first = spill + 0.96
function thrower(p: State, start: number, i: number): Arm {
  const length = [164, 156, 174, 260][i], tail = length * [0.46, 0.42, 0.44, 0.31][i]
  const mass = [14, 13, 17, 38][i]
  const cock = 0.12, give = 0.21
  const pivot = { ...polar(p, length, cock), vx: 0, vy: 0 }
  const trip = start + [0.5, 0.375, 0.28, 0.68][i]
  const torque = G * (mass * tail - length)
  const inertia = mass * tail * tail + length * length
  const drive = rotor(2, cock - give, 0, (_t, a, w) => torque / inertia * Math.cos(a) - 0.18 * w)
  const release = [0.76, 0.69, 0.78, 0.68][i]
  const end = trip + drive.crossings(release)[0]
  const impact = Math.min(0.19, 2 * give * length / p.vy)
  const angle = (t: number): Angle => {
    if (t < start) return { a: cock, w: 0 }
    if (t < trip) {
      const u = clamp((t - start) / impact)
      return { a: cock - give * u * (2 - u), w: -2 * give * (1 - u) / impact }
    }
    if (t <= end) return drive.at(t - trip)
    const dt = t - end, speed = drive.at(end - trip).w
    const deflection = ring(dt, speed, 23, 9)
    return { a: release + deflection, w: speed * Math.exp(-9 * dt) * Math.cos(23 * dt) - 9 * deflection }
  }
  const tip = (t: number): State => {
    const { a, w } = angle(t)
    return carried(pivot, length, Math.PI + a, w)
  }
  return { ...pivot, length, tail, mass, start, trip, end, angle, tip, pitch: [57, 62, 64, 69][i] }
}
function relays() {
  let p = fly(gondola(spill), first - spill), t = first
  const drops = [38, 15, 27]
  const row: Arm[] = []
  for (const [i, drop] of drops.entries()) {
    const arm = thrower(p, t, i)
    const s = arm.tip(arm.end)
    const dt = (Math.sqrt(s.vy ** 2 + 2 * G * (p.y + drop - s.y)) - s.vy) / G
    p = fly(s, dt)
    t = arm.end + dt
    row.push(arm)
  }
  return [...row, thrower(p, t, drops.length)]
}
export const arms = relays()
const launch = arms.at(-1)!
export const landing = launch.end + 1.59
export const crown = fly(launch.tip(launch.end), landing - launch.end)

export function approach(t: number): Point {
  if (t < unpin) return pendulum(t)
  if (t < catchTime) return fly(free, t - unpin)
  for (const wheel of wheels) if (t < wheel.end) return rim(wheel, t)
  let s = rim(last, cast), from = cast
  for (const bed of bridges) {
    if (t < bed.start) return fly(s, t - from)
    if (t < bed.end) return bed.loaded(t - bed.start)
    s = bed.out
    from = bed.end
  }
  if (t < boarding) return fly(s, t - from)
  if (t < spill) return gondola(t)
  s = gondola(spill)
  from = spill
  for (const arm of arms) {
    if (t < arm.start) return fly(s, t - from)
    if (t < arm.end) return arm.tip(t)
    s = arm.tip(arm.end)
    from = arm.end
  }
  return fly(s, t - from)
}
