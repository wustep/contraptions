import { H, W } from '../atlas'
import { person, posed, star, type Pose } from '../figures'
import { BALL, Path, TAU, clouds, contraption, corners, curve, elbow, exitOf, frame, glass, kick, line, oval, paint, poly, ramp01, rect, round, row, runOf, sliver, smooth, specks, wobble, type G, type Live, type Pal, type Pt, type Realm } from '../kit'
import { ALONG, DOWN, FALL, LIFT, UP, around, dot, ferry, hand, nooks, rail, shape, stage, stepAt, stripe, track, wash, type Pen } from '../rides'
import { vortex } from '../works'

// Airbrushed planets, long exposure trails and the two halves of a ring.
const trail: Pen = (g, p) => {
  stripe(g, p.b + '30', 0.31)
  stripe(g, p.ink, 0.25)
  stripe(g, p.b, 0.033, 0.12, 0.12)
}
function planet(g: G, p: Pal, r: number, angle: number): void {
  frame(g, 0, 0, angle, () => {
    oval(g, 0, 0, 1.48, 0.32)
    paint(g, null, p.c, 0.11)
    const shade = g.createRadialGradient(-0.47, -0.54, 0.04, -0.23, -0.23, 1.25)
    for (const [i, c] of [p.pale, p.a, p.a, p.ink].entries()) shade.addColorStop(i / 3, c)
    dot(g, 0, 0, 1, p.a, p.pale, 0.025)
    paint(g, shade)
    g.save()
    g.clip()
    for (let i = 0; i < 7; i++) {
      oval(g, 0, -1.24 + i * 0.27, 1.2, 0.31)
      paint(g, null, i % 3 ? '#fff3ce49' : '#6607474d', i % 3 ? 0.023 : 0.097)
    }
    g.restore()
    for (const r of [1.48, 1.61]) {
      g.beginPath()
      g.ellipse(0, 0, r, r * 0.215, 0, 0, Math.PI)
      paint(g, null, p.c, r < 1.5 ? 0.11 : 0.021)
    }
  }, r)
}
function saucer(g: G, p: Pal, x: number, y: number, t: number): void {
  oval(g, x, y, 0.34, 0.36)
  paint(g, p.b + '90', p.pale, 0.024)
  oval(g, x, y + 0.24, 0.7, 0.16)
  paint(g, p.ink, p.b, 0.049)
  // The lamps go round with the rim, and out of sight behind it.
  for (let i = 0; i < 10; i++) {
    const a = t * 1.6 + (i * TAU) / 10
    if (Math.sin(a) > -0.1) dot(g, x + 0.6 * Math.cos(a), y + 0.24 + 0.1 * Math.sin(a), 0.046, i % 2 ? p.a : p.c)
  }
}
function satellite(g: G, p: Pal, x: number, y: number, a: number): void {
  frame(g, x, y, a, () => {
    for (let i = -3; i <= 3; i++) rect(g, i * 0.24 - 0.115, -0.18, 0.23, 0.36, p.ink, p.b, 0.024)
    dot(g, 0, 0, 0.29, p.a, p.pale)
    line(g, p.pale, 0.036, [0, -0.24], [0, -0.51])
    dot(g, 0, -0.53, 0.06, p.c)
  })
}

// The buggy pitches over the rim of the crater and its three wheels follow the ground independently.
function rim(x: number): number {
  const f = ramp01(x, 0.21, 2.79)
  return smooth(f) - 0.31 * Math.sin(Math.PI * f) ** 2
}
const terrain = Array.from({ length: 21 }, (_, i): Pt => {
  const x = 0.21 + 2.58 * i / 20
  return [x, rim(x)]
})
const surface: Pt[] = [[-0.45, 0.45], ...terrain.map(([x, y]): Pt => [x, y + 0.45]), [3.44, 1.45]]

/** Somebody in a suit. They all look alike. */
function spaceman(g: G, p: Pal, h: number, pose: Pose): void {
  const limb = h * 0.115
  person(g, { h, skin: p.ink, limb: limb + 0.05, trunk: h * 0.27 + 0.05 }, pose)
  const face = pose.face ?? 1
  const a = (pose.lean ?? 0) * face
  frame(g, pose.hip[0], pose.hip[1], a, () => {
    round(g, face * -h * 0.26 - h * 0.08, -h * 0.36, h * 0.17, h * 0.3, h * 0.04)
    paint(g, p.a, p.ink, 0.025)
  })
  person(g, { h, skin: p.pale, limb, trunk: h * 0.27 }, pose, (_neck, [x, y]) => {
    dot(g, x, y, h * 0.155, p.pale, p.ink, 0.025)
    oval(g, x + face * h * 0.045, y + h * 0.005, h * 0.095, h * 0.085, a)
    paint(g, p.c)
  })
}
/** Fire, as long as `f` of its full length. It flickers, and does nothing else. */
function flame(g: G, p: Pal, x: number, y: number, w: number, long: number, clock: number): void {
  if (long < 0.02) return
  const tip = long * (0.88 + 0.12 * Math.sin(clock * 47))
  shape(g, p.c, [x - w, y], [x - w * 0.8, y + tip * 0.4], [x, y + tip], [x + w * 0.8, y + tip * 0.4], [x + w, y])
  shape(g, p.a, [x - w * 0.5, y], [x, y + tip * 0.5], [x + w * 0.5, y])
}

/* ------------------------------------------------------------------ the great ones */

const gravityAssist = contraption({
  name: 'the gravity assist', big: true, firm: true, on: ['RRRRRR'],
  clear: (on) => stage(on, -3, 0),
  make() {
    // Two and a half beats around the planet. Arrivals and departures share a tangent,
    // so cross it on opposite halves of the beat, fastest at the near end of the orbit.
    const path = new Path().to(2, 0, 3)
    path.along((f) => {
      const a = TAU * f + 0.26 * Math.sin(TAU * f)
      return [2 + 1.94 * Math.sin(a), -1.58 * (1 - Math.cos(a))]
    }, 5, 96).to(4.5, 0, 3)
    return { path, s: null }
  },
  draw(l) {
    const { g, pal: p, clock } = l
    rail(l, trail, [-0.5, 0], [4.5, 0])
    oval(g, 2, -1.58, 1.94, 1.58)
    stripe(g, p.b, 0.033, 0.12, 0.12)
    frame(g, 2, -1.58, 0, () => planet(g, p, 1.08, -0.33))
    frame(g, 2, -1.58, clock * 0.62, () => dot(g, 1.31, 0, 0.089, p.pale, p.ink))
  },
})

const encounter = contraption<number>({
  name: 'the close encounter', big: true, firm: true, on: ['RRURURR'],
  clear: (on) => stage(on, -2, 0),
  make() {
    const path = new Path().to(0.28, 0, 2)
    const capture = path.t
    path.wait(0.1).in(0.28, -1.27, 0.39, 'inout').in(2.72, -2, 0.71, 'inout').to(3.5, -2, 2)
    return { path, s: capture }
  },
  draw(l, capture) {
    const { g, pal: p, clock } = l
    rail(l, trail, [-0.5, 0], [0.28, 0])
    rail(l, trail, [2.72, -2], [3.5, -2])
    const t = l.since(capture)
    const f = t < 1.2 ? ramp01(t, 0.49, 1.2) : ramp01(t, 2, 1.2)
    const { x, y } = l.at(capture + 0.49 + f * 0.71)
    const light = kick(t, 0.1, 0.58)
    if (light) {
      shape(g, p.c + '66', [x, y], [x - 0.65 * light, 0.21], [x + 0.65 * light, 0.21])
      oval(g, x, 0.21, 0.65 * light, 0.094 * light)
      paint(g, p.c)
    }
    saucer(g, p, x, y, clock)
  },
})

const buggy = ferry(trail, { name: 'the moon buggy', on: 'RRDRRR', top: -1, bottom: 1, via: terrain.slice(1, -1), from: 0.21, to: 2.79,
  draw({ g, pal: p }, { x, y }) {
    poly(g, surface, false)
    stripe(g, p.b, 0.059)
    const tilt = Math.atan2(rim(x + 0.36) - rim(x - 0.36), 0.72)
    frame(g, x, y, tilt, () => {
      round(g, -0.55, -0.28, 1.1, 0.53, 0.18)
      paint(g, p.pale, p.a, 0.038)
      line(g, p.a, 0.05, [-0.39, 0], [-0.53, -0.73])
      dot(g, -0.53, -0.73, 0.086, p.c)
    })
    for (const i of [-1, 0, 1]) {
      const u = x + i * 0.39 * Math.cos(tilt) - 0.12 * Math.sin(tilt)
      const v = rim(u) + 0.29
      line(g, p.pale, 0.094, [x, y], [u, v])
      dot(g, u, v, 0.158, p.ink, p.pale)
      around(g, u, v, 5, x * 6, () => dot(g, 0.09, 0, 0.021, p.b))
    }
  },
})

/* ------------------------------------------------------------------ along */

/** Whatever is thrown that way, whoever threw it goes this way. That is all there is to push on. */
const spacewalk = contraption<{ on: number; off: number; far: number }>({
  name: 'the spacewalk', on: ALONG, weight: 1.6,
  clear: (on) => row(runOf(on), -1),
  make(_rng, on) {
    const far = runOf(on) - 1.3
    const path = new Path().to(0.15, 0)
    const start = path.t
    path.along((f) => [0.15 + far * (0.72 * f + 0.28 * f * f), 0.07 * Math.sin(Math.PI * f)], far / 1.4, 30)
    const off = path.t
    return { path: path.to(...exitOf(on)), s: { on: start, off, far } }
  },
  draw(l, { on, off, far }) {
    const { g, pal: p, n } = l
    const t = l.since(on)
    const d = off - on
    rail(l, trail, [-0.5, 0], [-0.3, 0])
    rail(l, trail, [n - 0.7, 0], [n - 0.5, 0])
    // It is caught going, and let go of going: in between the two of them are one thing.
    const held = t < d
    const drift = ramp01(t, d, l.T - 0.05)
    const [bx, by] = held ? [l.at(on + t).x, l.at(on + t).y] : [0.15 + far * (1 - smooth(drift)), -0.16 * Math.sin(Math.PI * drift)]
    const lean = held ? -0.35 + 0.85 * smooth(t / d) : 0.5 - 0.85 * smooth(drift)
    const reach = held ? 0 : 0.16 * Math.sin(Math.PI * Math.min(1, drift * 1.6))
    const hip: Pt = [bx - 0.16 - 0.3 * lean, by - 0.5]
    // A length of truss to be tied to.
    const top = -1.36
    for (const y of [top - 0.07, top + 0.07]) line(g, p.b, 0.03, [-0.4, y], [n - 0.6, y])
    const bays = n * 5
    for (let i = 0; i < bays; i++) { const w = (n - 0.2) / bays; line(g, p.b, 0.022, [-0.4 + i * w, top + (i % 2 ? 0.07 : -0.07)], [-0.4 + (i + 1) * w, top + (i % 2 ? -0.07 : 0.07)]) }
    const tied: Pt = [(n - 1) / 2, top + 0.07]
    curve(g, [tied, [tied[0] + (hip[0] - tied[0]) * 0.2 - 0.16, top + 0.34], [hip[0] - 0.36, hip[1] - 0.24], [hip[0] - 0.12, hip[1] - 0.12]])
    paint(g, null, p.c, 0.035)
    const kickOut = 0.12 * Math.sin(l.clock * Math.PI)
    spaceman(g, p, 0.92, { hip, lean, hands: [[bx - 0.1 + reach, by - 0.2 - reach * 0.4], [bx + 0.14 + reach, by - 0.18 - reach]], feet: [[hip[0] - 0.34 - 0.1 * lean, hip[1] + 0.3 + kickOut * 0.4], [hip[0] - 0.2 - 0.22 * lean, hip[1] + 0.42 - kickOut * 0.4]] })
  },
})

/** It is a long way round for so short a gap, but it is very good at it. */
const robotArm = contraption<{ c: number; on: number; far: number }>({
  name: 'the robot arm', on: ALONG, weight: 1.6,
  clear: (on) => row(runOf(on), -1),
  make(_rng, on) {
    const far = runOf(on) - 1.24
    const path = new Path().to(0.12, 0, 1.7, 'out').wait(0.07)
    const start = path.t
    path.along((f) => swungOver(smooth(f), far), ARM, 36).wait(0.05).to(...exitOf(on), 1.7, 'in')
    return { path, s: { c: 0.12 + far / 2, on: start, far } }
  },
  draw(l, { c, on, far }) {
    const { g, pal: p, n } = l
    const t = l.since(on)
    const f = t < ARM ? smooth(t / ARM) : 1 - smooth(ramp01(t, ARM + 0.12, l.T - 0.16))
    const [x, y] = swungOver(f, far)
    rail(l, trail, [-0.5, 0], [-0.1, 0])
    rail(l, trail, [n - 0.9, 0], [n - 0.5, 0])
    const base: Pt = [c, 0.24]
    const wrist: Pt = [x, y - 0.34]
    // Straight up at the top of the swing, which is where the elbow changes sides.
    const joint = elbow(base, wrist, 0.692, 0.692, f < 0.5 ? 1 : -1)
    shape(g, p.b, [c - 0.26, 0.47], [c - 0.17, 0.3], [c + 0.17, 0.3], [c + 0.26, 0.47])
    for (const [a, b, w] of [[base, joint, 0.15], [joint, wrist, 0.11]] as const) { line(g, p.ink, w + 0.05, a, b); line(g, p.pale, w, a, b) }
    dot(g, base[0], base[1], 0.13, p.a, p.ink, 0.03)
    dot(g, joint[0], joint[1], 0.1, p.a, p.ink, 0.03)
    // Two fingers.
    const grip = t < ARM + 0.02 ? 0 : Math.min(smooth(ramp01(t, ARM + 0.02, ARM + 0.1)), smooth(ramp01(l.until(on), 0, 0.07)))
    for (const s of [-1, 1]) frame(g, wrist[0], wrist[1], -s * 0.42 * grip, () => {
      curve(g, [[s * 0.03, 0], [s * 0.21, 0.12], [s * 0.24, 0.32], [s * 0.15, 0.48]])
      paint(g, null, p.ink, 0.1)
      curve(g, [[s * 0.03, 0], [s * 0.21, 0.12], [s * 0.24, 0.32], [s * 0.15, 0.48]])
      paint(g, null, p.c, 0.055)
    })
    dot(g, wrist[0], wrist[1], 0.085, p.a, p.ink, 0.03)
  },
})
const ARM = 0.78
const swungOver = (f: number, far: number): Pt => [0.12 + far * f, -0.8 * Math.sin(Math.PI * f)]

/** They only open for company. */
const wings = contraption<{ c: number; at: (x: number) => number }>({
  name: 'the solar wings', on: ALONG, weight: 1.2,
  make(_rng, on) {
    return { path: new Path().to(...exitOf(on)), s: { c: (runOf(on) - 1) / 2, at: (x: number) => (x + 0.5) / 1.7 } }
  },
  draw(l, { c, at }) {
    const { g, pal: p, n } = l
    rail(l, trail, [-0.5, 0], [-0.4, 0])
    rail(l, trail, [n - 0.6, 0], [n - 0.5, 0])
    const span = c + 0.4 - 0.2
    const many = n * 2 - 1
    const w = span / many
    for (const s of [-1, 1]) {
      // Out before it gets there, and in again when it has gone.
      const [from, to] = s < 0 ? [at(-0.4), at(c - 0.2)] : [at(c + 0.2), at(n - 0.6)]
      const t = l.since(from - 0.24)
      const stay = to - from + 0.3
      const open = t < stay ? smooth(ramp01(t, 0, 0.22)) : 1 - smooth(ramp01(t, stay, stay + 0.26))
      const a = 1.36 * (1 - open)
      const [dx, dy] = [w * Math.cos(a), w * Math.sin(a)]
      let [x, y] = [c + s * 0.2, 0.24]
      for (let i = 0; i < many; i++) {
        const [u, v] = [x + s * dx, y + (i % 2 ? -dy : dy)]
        line(g, p.pale, 0.1, [x, y], [u, v])
        line(g, p.b, 0.055, [x, y], [u, v]);
        [x, y] = [u, v]
      }
    }
    rect(g, c - 0.2, 0.2, 0.4, 0.28, p.a, p.pale, 0.03)
    line(g, p.c, 0.05, [c - 0.12, 0.34], [c + 0.12, 0.34])
  },
})

/* ------------------------------------------------------------------ up a step */

/** Up on its tail, and then, which is the clever part, down on it. */
const booster = contraption<{ x: number; on: number }>({
  name: 'the booster', on: UP, weight: 2, legs: true,
  clear: (on) => [[stepAt(on), 1], ...corners(on)],
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().to(x, 0, 1.7, 'out').wait(0.12)
    const start = path.t
    path.in(x, -0.92, BURN, 'in').hop(x + 0.42, -1, 0.26, 0.14).to(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p } = l
    rail(l, trail, [-0.5, 0], [x - 0.3, 0])
    rail(l, trail, [x + 0.34, -1], [l.at(1e9).x, -1])
    const t = l.since(on)
    const down = l.T - 0.45
    const y = t < BURN ? -0.92 * (t / BURN) ** 2 : t < BURN + 0.14 ? -0.92 - 0.1 * Math.sin((Math.PI / 2) * (t - BURN) / 0.14) : -1.02 * (1 - (ramp01(t, BURN + 0.14, down) * (2 - ramp01(t, BURN + 0.14, down))) ** 1.4)
    const legs = 1 - smooth(ramp01(t, 0.02, 0.2)) + smooth(ramp01(t, down - 0.3, down - 0.1))
    line(g, p.b, 0.05, [x - 0.36, 1.4], [x + 0.36, 1.4])
    frame(g, x, y, 0, () => {
      const push = t < BURN ? smooth(ramp01(t, 0, 0.12)) : 1 - smooth(ramp01(t, BURN, BURN + 0.08)) + smooth(ramp01(t, down - 0.32, down - 0.2)) * (1 - ramp01(t, down - 0.06, down))
      flame(g, p, 0, 1.08, 0.11, Math.min(0.52 * push, 1.38 - y - 1.08), l.clock)
      for (const s of [-1, 1]) {
        frame(g, s * 0.14, 0.92, s * (0.18 - 0.86 * legs) * 1, () => { line(g, p.pale, 0.05, [0, 0], [0, legs > 0.5 ? 0.5 : 0.36]) })
        shape(g, p.a, [s * 0.15, 0.62], [s * 0.3, 0.98], [s * 0.15, 0.94])
      }
      rect(g, -0.1, 0.98, 0.2, 0.1, p.ink, p.pale, 0.024)
      round(g, -0.17, 0.3, 0.34, 0.7, 0.06)
      paint(g, p.pale, p.ink, 0.03)
      rect(g, -0.17, 0.72, 0.34, 0.09, p.a)
      dot(g, 0, 0.52, 0.075, p.b, p.ink, 0.03)
      // The nose of it is a cup.
      g.beginPath()
      g.arc(0, 0, 0.235, 0.72, Math.PI - 0.72)
      g.lineTo(-0.17, 0.33)
      g.lineTo(0.17, 0.33)
      g.closePath()
      paint(g, p.a, p.ink, 0.03)
    })
  },
})
const BURN = 0.44

/** It comes folded, and all it wants is air. */
const inflatable = contraption<{ x: number; on: number }>({
  name: 'the moon base', on: UP, weight: 1.6,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().to(x, 0, 1.7, 'out').wait(0.05)
    const start = path.t
    path.along((f) => [x, -1.04 * blown(f)], PUFF, 36)
    path.along((f) => [x + 0.36 * f * (0.5 + 0.5 * f), -1.04 + 0.04 * f], 0.26, 8).to(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p } = l
    rail(l, trail, [-0.5, 0], [x - 0.42, 0])
    rail(l, trail, [x + 0.4, -1], [l.at(1e9).x, -1])
    const t = l.since(on)
    const f = t < PUFF ? blown(t / PUFF) : 1 - smooth(ramp01(t, PUFF + 0.2, l.T - 0.46))
    const h = 0.25 + 1.04 * f + 0.02 * wobble(Math.max(0, t - PUFF), 0.4, 2)
    const [foot, w] = [0.45, 0.45 - 0.03 * Math.sin(Math.PI * f)]
    // Fuller above than below, and slack until it is full.
    const side = (k: number): Pt[] => Array.from({ length: 17 }, (_, i) => {
      const a = (i / 16) * Math.PI / 2
      return [x + k * w * Math.cos(a) ** (0.9 - 0.32 * f) * (1 + 0.1 * f * Math.sin(2 * a)), foot - h * Math.sin(a) ** (0.55 + 0.25 * f)]
    })
    const panel = (a: number, b: number, fill: string) => { poly(g, [...side(a), ...side(b).reverse()]); paint(g, fill, p.ink, 0.03) }
    panel(-1, -0.4, p.pale)
    panel(0.4, 1, p.pale)
    panel(-0.4, 0.4, p.a)
    poly(g, [...side(-1), ...side(1).reverse()], false)
    paint(g, null, p.pale, 0.03)
    if (f > 0.05) { round(g, x - 0.1, foot - 0.34 * f, 0.2, 0.34 * f + 0.02, 0.09 * f); paint(g, p.ink) }
    line(g, p.b, 0.06, [x - 0.46, foot + 0.01], [x + 0.46, foot + 0.01])
  },
})
const PUFF = 0.5
const blown = (f: number) => smooth(Math.min(1, f * 1.12)) * (1 + 0.05 * Math.sin(Math.PI * ramp01(f, 0.7, 1)))

/* ------------------------------------------------------------------ down a step */

/** Gently, on four legs, with somebody at the window. */
const lander = contraption<{ x: number; on: number }>({
  name: 'the lander', on: DOWN, firm: true, weight: 1.6,
  clear: nooks,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().to(x, 0, 1.7, 'out').wait(0.05)
    const start = path.t
    path.along((f) => [x, landed(f * TOUCH)], TOUCH, 40).wait(0.1).to(...exitOf(on), 1.7, on.endsWith('RR') ? 'in' : undefined)
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const up = ramp01(t, TOUCH + 0.36, l.T - 0.34)
    const y = t < TOUCH ? landed(t) : 1 - smooth(up)
    const squat = t < TOUCH ? Math.max(0, landed(t) - 0.985) : 0
    rail(l, trail, [-0.5, 0], [x - 0.36, 0])
    line(g, p.b, 0.05, [x - 0.46, 1.47], [x + 0.46, 1.47])
    rail(l, trail, [x + 0.4, 1], [l.at(1e9).x, 1])
    frame(g, x, y, 0, () => {
      const push = t < TOUCH ? 0.35 + 0.65 * smooth(ramp01(t, 0.3, 0.5)) * (1 - smooth(ramp01(t, 0.62, 0.7))) - 0.35 * smooth(ramp01(t, 0.62, 0.7)) : up > 0 ? 0.8 * (1 - ramp01(up, 0.6, 1)) + 0.35 * ramp01(up, 0.6, 1) : 0
      flame(g, p, 0, 0.36, 0.1, Math.min(0.44 * push, Math.max(0, 1.44 - y - 0.36)), l.clock)
      for (const s of [-1, 1]) {
        line(g, p.pale, 0.042, [s * 0.2, 0.2], [s * (0.42 + squat), 0.42 - squat])
        line(g, p.pale, 0.03, [s * 0.24, 0.34], [s * (0.36 + squat), 0.34 - squat])
        line(g, p.pale, 0.05, [s * (0.36 + squat), 0.44 - squat], [s * (0.49 + squat * 0.4), 0.44 - squat])
      }
      rect(g, -0.29, 0.2, 0.58, 0.17, p.c, p.ink, 0.03)
      poly(g, [[-0.17, -0.34], [0.17, -0.34], [0.33, -0.16], [0.33, 0.12], [0.24, 0.22], [-0.24, 0.22], [-0.33, 0.12], [-0.33, -0.16]])
      paint(g, p.pale, p.ink, 0.03)
      dot(g, 0, 0, 0.225, p.ink)
      line(g, p.pale, 0.026, [0.16, -0.32], [0.24, -0.44])
      dot(g, 0.25, -0.45, 0.04, p.a)
    })
  },
})
const TOUCH = 0.86
/** How far down it is: let fall, held up, and down on its legs. */
const landed = (t: number): number => t < 0.7 ? smooth(ramp01(t, 0, 0.7)) * 0.985 + 0.015 * ramp01(t, 0.6, 0.7) : 1 + 0.06 * Math.sin(Math.PI * ramp01(t, 0.7, TOUCH))

/** Hung from a star by both ends, and it would sooner be asleep. */
const HUNG = { y: -0.24, r: 0.66, in: 2.5, off: 1.02 }
const crescent = contraption<{ x: number; on: number; off: number }>({
  name: 'the crescent moon', on: ['RRDR', 'RRDRR'], weight: 1.8,
  clear: nooks,
  make(_rng, on) {
    const x = stepAt(on) + 0.02
    const at = (a: number): Pt => [x + HUNG.r * Math.cos(a), HUNG.y + HUNG.r * Math.sin(a)]
    const path = new Path().to(x - 0.86, 0).hop(...at(HUNG.in), 0.21, 0.03)
    const start = path.t
    path.coast((f) => at(HUNG.in + (HUNG.off - HUNG.in) * f), 1.5, 1.5, 26, 5)
    const off = path.t
    const [end] = exitOf(on)
    path.hop(Math.min(end - 0.06, x + 0.9), 1, 0.36, 0.1).to(end, 1)
    return { path, s: { x, on: start, off } }
  },
  draw(l, { x, on, off }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const d = off - on
    const end = l.at(1e9).x
    rail(l, trail, [-0.5, 0], [x - 0.88, 0])
    if (end > x + 0.7) rail(l, trail, [x + 0.76, 1], [end, 1])
    const a = t < d ? posed(t, [[0, 0], [d * 0.35, -0.12], [d, 0.5]])[0] : 0.5 * Math.cos((t - d) * 5.4) * Math.max(0, 1 - (t - d) / (l.T - d - 0.1)) ** 1.5
    line(g, p.b, 0.022, [x, HUNG.y - 0.24], [x, HUNG.y])
    frame(g, x, HUNG.y, a, () => {
      const [inner, wide] = [HUNG.r + BALL + 0.015, 1.02]
      const [hx, hy] = [inner * Math.sin(wide), inner * Math.cos(wide)]
      for (const s of [-1, 1]) line(g, p.b, 0.022, [0, 0], [s * hx, hy])
      // The far side of it is a smaller circle, lower down.
      const depth = inner + 0.3
      const cy = (depth * depth - hx * hx - hy * hy) / (2 * (depth - hy))
      const r = depth - cy
      const e = Math.atan2(hy - cy, hx)
      g.beginPath()
      g.arc(0, 0, inner, Math.PI / 2 - wide, Math.PI / 2 + wide)
      g.arc(0, cy, r, Math.PI - e, e, true)
      g.closePath()
      paint(g, p.c, p.ink, 0.03)
      for (const [u, v, q] of [[-0.42, 0.86, 0.05], [0.34, 0.94, 0.065], [0.52, 0.78, 0.035]]) dot(g, u, v, q, p.a)
      // Fast asleep.
      for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 0.1 - 0.05, inner + 0.09, 0.05, 0.2, Math.PI - 0.2); paint(g, null, p.ink, 0.026) }
      g.beginPath()
      g.arc(-0.05, inner + 0.17, 0.045, 0.3, Math.PI - 0.3)
      paint(g, null, p.ink, 0.026)
    })
    star(g, x, HUNG.y, 0.045, 0.13, 5, -Math.PI / 2 + a * 0.4)
    paint(g, p.pale, p.ink, 0.02)
  },
})

/* ------------------------------------------------------------------ straight up */

/** Every ring lifts it as far as the next one, and is dragged a little way after it for its trouble. */
const driver = contraption<{ hit: number[] }>({
  name: 'the mass driver', on: LIFT, weight: 1.4,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, 0.5).to(0, 0.3)
    const hit: number[] = []
    for (let i = 0; i < n * 2 - 1; i++) {
      hit.push(path.t)
      const y = 0.3 - i * 0.5
      path.along((f) => [0, y - 0.5 * (0.45 * f + 0.55 * f * (2 - f))], 0.25, 8)
    }
    return { path: path.to(...exitOf(on)), s: { hit } }
  },
  draw(l, { hit }) {
    const { g, pal: p, n } = l
    for (const s of [-1, 1]) line(g, p.b, 0.03, [s * 0.4, 0.46], [s * 0.4, 0.54 - n])
    hit.forEach((at, i) => ring(g, p, ringAt(l, at, i), i, false))
  },
  over(l, { hit }) {
    hit.forEach((at, i) => ring(l.g, l.pal, ringAt(l, at, i), i, true))
  },
})
function ringAt(l: Live, at: number, i: number): number {
  const t = l.since(at)
  const down = 0.07 * smooth(1 - ramp01(l.until(at), 0, 0.16))
  return 0.3 - i * 0.5 + down - 0.26 * kick(t, 0.13, 0.5)
}
function ring(g: G, p: Pal, y: number, i: number, near: boolean): void {
  const half = (ink: string, lw: number) => { g.beginPath(); g.ellipse(0, y, 0.36, 0.11, 0, near ? 0 : Math.PI, near ? Math.PI : TAU); paint(g, null, ink, lw) }
  half(p.ink, 0.13)
  half(i % 2 ? p.c : p.a, 0.08)
  if (near) for (const s of [-1, 1]) dot(g, s * 0.4, y, 0.055, p.pale, p.ink, 0.026)
}

/** One door at a time. */
const airlock = contraption<{ doors: [number, number][] }>({
  name: 'the airlock', on: LIFT, weight: 1.2,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, 0.5)
    const doors: [number, number][] = [[-0.16, 0.34]]
    const gap = (n - 0.32) / n
    for (let i = 1; i <= n; i++) {
      const y = 0.34 - i * gap
      // It drifts up to the next, and is kept waiting.
      path.to(0, y + 0.52 * gap + 0.1, 1.7).in(0, y + 0.3, 0.17, 'out')
      doors.push([path.t + 0.05, y])
      path.wait(0.12).in(0, y + 0.02, 0.17, 'in')
    }
    return { path: path.to(...exitOf(on)), s: { doors } }
  },
  draw(l, { doors }) {
    const { g, pal: p, n } = l
    for (const s of [-1, 1]) {
      line(g, p.pale, 0.045, [s * 0.44, 0.44], [s * 0.44, 0.56 - n])
    }
    for (const [at, y] of doors) {
      const t = l.since(at)
      const open = t < 0.7 ? smooth(ramp01(t, 0, 0.12)) - smooth(ramp01(t, 0.54, 0.68)) : 0
      for (const s of [-1, 1]) frame(g, s * 0.41, y, s * 1.42 * open, () => {
        poly(g, [[0, -0.05], [-s * 0.4, -0.05], [-s * 0.4, 0.05], [0, 0.05]])
        paint(g, p.a, p.ink, 0.025)
        line(g, p.c, 0.035, [-s * 0.1, 0], [-s * 0.31, 0])
        dot(g, 0, 0, 0.065, p.pale, p.ink, 0.025)
      })
    }
  },
})

/* ------------------------------------------------------------------ straight down */

/** They have been turning for a very long time, and it makes no odds to them. */
const belt = contraption<{ hit: number[]; rocks: Pt[][] }>({
  name: 'the asteroid belt', on: [...FALL, 'DDDDD'], weight: 1.3,
  make(rng, on) {
    const n = runOf(on)
    const path = new Path(0, -0.5)
    const hit: number[] = []
    const rocks: Pt[][] = []
    for (let i = 0; i < n; i++) {
      const s = i % 2 ? 1 : -1
      const y = 0.12 + i * BELT
      path.hop(-s * 0.13, y - 0.28, i ? 0.31 : 0.22, 0.03)
      hit.push(path.t)
      path.hop(-s * 0.18, y - 0.06, 0.15, 0.05)
      rocks.push(Array.from({ length: 9 }, (_, k): Pt => { const a = (k / 9) * TAU; const r = rng.range(0.23, 0.28); return [r * Math.cos(a), r * Math.sin(a)] }))
    }
    return { path: path.to(0, n - 0.5, 2.1), s: { hit, rocks } }
  },
  draw(l, { hit, rocks }) {
    const { g, pal: p, clock } = l
    hit.forEach((at, i) => {
      const s = i % 2 ? 1 : -1
      const t = l.since(at)
      const shove = kick(t, 0.09, 0.9)
      frame(g, s * (0.22 + 0.05 * shove), 0.12 + i * BELT + 0.05 * shove, s * clock * 0.5 + s * 0.4 * shove, () => {
        poly(g, rocks[i])
        paint(g, i % 2 ? p.c : p.a, p.ink, 0.03)
        for (const [u, v, r] of [[-0.09, -0.06, 0.06], [0.09, 0.05, 0.045], [-0.02, 0.13, 0.03]]) dot(g, u, v, r, p.ink)
      })
    })
  },
})
const BELT = 0.9

/** It stays well up, out of its own dust, and lets things down on a string. */
const crane = contraption<{ on: number; off: number }>({
  name: 'the sky crane', on: FALL, weight: 1.6,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, -0.5).to(0, 0.1, 1.8, 'out')
    const start = path.t
    path.in(0, n - 0.82, 0.3 + (n - 0.92) * 0.34, 'inout')
    const off = path.t
    return { path: path.wait(0.04).to(0, n - 0.5, 1.9, 'in'), s: { on: start, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const d = off - on
    const rise = 0.09 * kick(Math.max(0, t - d), 0.14, 0.6)
    const by = t < d ? l.at(on + t).y : l.at(off).y + (0.1 - l.at(off).y) * smooth(ramp01(t, d + 0.05, Math.min(l.T - 0.16, d + 0.75)))
    const deck = -0.22 - rise + 0.012 * Math.sin(l.clock * TAU)
    // The bridle has the ball by its two sides.
    const open = t < d ? 0 : Math.min(ramp01(t, d, d + 0.05), 1 - ramp01(t, l.T - 0.06, l.T))
    for (const s of [-1, 1]) {
      line(g, p.pale, 0.026, [s * 0.18, deck + 0.06], [s * (0.21 + 0.06 * open), by - 0.04])
      curve(g, [[s * (0.21 + 0.06 * open), by - 0.06], [s * (0.24 + 0.08 * open), by + 0.08], [s * (0.15 + 0.1 * open), by + 0.2]])
      paint(g, null, p.c, 0.05)
    }
    for (const s of [-1, 1]) frame(g, s * 0.36, deck + 0.05, -s * 0.5, () => {
      flame(g, p, 0, 0.1, 0.06, 0.24 - 0.08 * (rise / 0.09), l.clock + s)
      rect(g, -0.055, -0.03, 0.11, 0.13, p.b, p.ink, 0.025)
    })
    oval(g, 0, deck, 0.38, 0.1)
    paint(g, p.ink, p.pale, 0.07)
  },
  over(l, { on, off }) {
    const { g, pal: p } = l
    const rise = 0.09 * kick(Math.max(0, l.since(on) - (off - on)), 0.14, 0.6)
    const deck = -0.22 - rise + 0.012 * Math.sin(l.clock * TAU)
    // Things go down through the middle of it.
    for (const [ink, lw] of [[p.ink, 0.13], [p.pale, 0.08]] as const) { g.beginPath(); g.ellipse(0, deck, 0.38, 0.1, 0, 0, Math.PI); paint(g, null, ink, lw) }
    for (const s of [-1, 0, 1]) dot(g, s * 0.24, deck + 0.1 * Math.sqrt(1 - (s * 0.24 / 0.38) ** 2), 0.03, p.a)
  },
})

export const orbit: Realm = {
  id: 'orbit', school: 'Space age illustration',
  names: [['Kepler', 'Vega', 'Pioneer', 'Gemini', 'Lunar'], ['Flyby', 'Transit', 'Probe', 'Colony', 'Station']],
  pals: [
    { ground: '#171532', ink: '#11122b', a: '#ff6758', b: '#67e6ec', c: '#ffd282', pale: '#fff4dd' },
    { ground: '#331632', ink: '#230e2c', a: '#f09350', b: '#ffaad7', c: '#95ffdb', pale: '#ffffc7' },
    { ground: '#052537', ink: '#041930', a: '#bb8aef', b: '#80dcec', c: '#ffaa67', pale: '#fffbe4' },
  ],
  ring: { fill: '#291746', ink: '#a3fbfa', bead: '#ffad68', n: 6, lw: 0.031 },
  ball: (g, b, p) => glass(g, b, p.pale, 0.021, sliver('#98edff')),
  track: track(trail),
  ground(g, p, rng) {
    rect(g, 0, 0, W, H, p.ground)
    clouds(g, rng, W, H, p.ink, p.a, 0.28, [[4, 1], [10, 0.62], [38, 0.35]])
    specks(g, rng, W, H, 620, [0.003, 0.017], [p.b, p.pale, p.c], 0.86)
    for (let i = 0; i < 23; i++) { star(g, rng.next() * W, rng.next() * H, 0.016, rng.range(0.045, 0.118), 4); paint(g, p.pale) }
    frame(g, 6, 12.58, 0, () => {
      dot(g, 0, 0, 7, p.b, p.pale, 0.034)
      paint(g, wash(g, -7, -5.55, p.b, p.ground, p.ink))
      for (const r of [7.09, 7.2]) { oval(g, 0, 0, r, r); paint(g, null, p.b + '54', 0.026) }
    })
  },
  weather(g, p, t, rng) {
    for (let i = 0; i < 4; i++) {
      const f = (rng.next() + t * 0.11) % 1
      if (f > 0.27) continue
      const x = 2 + i * 2 - 7 * f
      const y = 1 + i + 4 * f
      line(g, p.pale + '77', 0.018, [x, y], [x + 0.41, y - 0.23])
      dot(g, x, y, 0.032, p.pale)
    }
  },
  kit: [
    gravityAssist, encounter,
    { ...vortex((p) => ({ ...hand(0.04)(p), ink: p.b, b: p.a, a: p.ink }), { name: 'the accretion disc' }), firm: true },
    buggy,
    spacewalk, robotArm, wings,
    booster, inflatable,
    lander, crescent,
    driver, airlock,
    belt, crane,
  ],
  props: [
    { w: 1, h: 2, max: 1, draw(g, p) {
      for (const d of [-1, 1]) shape(g, p.a, [0.5, 0.64], [0.5 + d * 0.41, 1.27], [0.5, 1.1])
      oval(g, 0.5, 0.74, 0.22, 0.61)
      paint(g, p.pale)
      dot(g, 0.5, 0.59, 0.135, p.ink, p.a)
      rect(g, 0.33, 1.21, 0.34, 0.13, p.a)
    }, live(g, p, t) {
      shape(g, p.c, [0.35, 1.38], [0.5, 1.81 + 0.12 * Math.sin(t * 16)], [0.65, 1.38])
    } },
    { w: 2, h: 1, max: 1, bare: true, draw(g, p) {
      const stars: [number, number][] = [[0.16, 0.24], [0.6, 0.69], [0.82, 0.18], [1.22, 0.81], [1.87, 0.32]]
      line(g, p.b, 0.018, ...stars)
      for (const [x, y] of stars) { star(g, x, y, 0.036, 0.133, 4); paint(g, p.pale) }
    } },
    { w: 1, h: 1, draw() {}, live(g, p, t) {
      frame(g, 0.5, 0.5, t * 0.55, () => {
        for (let i = 0; i < 3; i++) { oval(g, 0, 0, 0.42, 0.13, i * TAU / 6); paint(g, null, p.b, 0.018) }
        dot(g, 0, 0, 0.079, p.a)
      })
    } },
    { w: 2, h: 2, max: 1, of: 'gravity assist', draw(g, p) { frame(g, 1, 1, 0, () => planet(g, p, 0.64, 0.42)) } },
    { w: 2, h: 1, max: 1, draw() {}, live(g, p, t) { satellite(g, p, 1, 0.52, 0.27 * Math.sin(t)) } },
    { w: 1, h: 1, draw(g, p, rng) {
      dot(g, 0.5, 0.5, 0.32, p.b)
      for (let i = 0; i < 6; i++) dot(g, rng.range(0.32, 0.68), rng.range(0.34, 0.66), rng.range(0.035, 0.09), p.ink + '66')
    } },
  ],
}
