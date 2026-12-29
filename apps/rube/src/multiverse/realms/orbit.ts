import { H, W } from '../atlas'
import { person, posed, star, type Pose } from '../figures'
import { BALL, Path, TAU, contraption, corners, curve, elbow, even, exitOf, frame, glass, kick, line, oval, paint, poly, ramp01, rect, round, row, runOf, sliver, smooth, specks, wobble, type G, type Live, type Pal, type Pt, type Realm } from '../kit'
import { ALONG, around, dot, DOWN, edge, FALL, ferry, hand, LIFT, nooks, rail, shape, stage, stepAt, stripe, track, UP, type Pen } from '../rides'
import { mixHex } from '../../parts'
import { vortex } from '../works'

// Planets cut out of flat colour, dashed trajectories, and the two halves of a ring.
const trail: Pen = (g, p) => {
  const side = mixHex(p.ground, p.b, 0.19)
  stripe(g, side, 0.31)
  stripe(g, p.ink, 0.25)
  stripe(g, p.b, 0.033, 0.12, 0.12)
  edge(g, side, 0.31, 0.03)
}
function planet(g: G, p: Pal, r: number, angle: number): void {
  frame(g, 0, 0, angle, () => {
    oval(g, 0, 0, 1.52, 0.33)
    paint(g, null, p.c, 0.13)
    dot(g, 0, 0, 1, p.a)
    g.save()
    g.clip()
    for (const [y, h] of [[-0.62, 0.16], [0.56, 0.16]]) rect(g, -1, y, 2, h, p.c)
    // The night side of it: everything out of reach of a sun somewhere up to the left.
    g.beginPath()
    g.rect(-1.2, -1.2, 2.4, 2.4)
    g.arc(-0.36, -0.3, 1.12, 0, TAU, true)
    paint(g, p.ink + 'b8')
    g.restore()
    g.beginPath()
    g.ellipse(0, 0, 1.52, 0.33, 0, 0, Math.PI)
    paint(g, null, p.c, 0.13)
  }, r)
}
/** The body of it, which whoever is under the dome sits down in. */
function saucer(g: G, p: Pal, x: number, y: number, t: number): void {
  oval(g, x, y + 0.24, 0.7, 0.16)
  paint(g, p.ink, p.b, 0.049)
  // The lamps go round with the rim, and out of sight behind it.
  for (let i = 0; i < 10; i++) {
    const a = t * 1.6 + (i * TAU) / 10
    if (Math.sin(a) > -0.1) dot(g, x + 0.6 * Math.cos(a), y + 0.24 + 0.1 * Math.sin(a), 0.046 * ramp01(Math.sin(a), -0.1, 0.1), i % 2 ? p.a : p.c)
  }
}
function satellite(g: G, p: Pal, x: number, y: number, a: number): void {
  frame(g, x, y, a, () => {
    for (let i = -3; i <= 3; i++) rect(g, i * 0.24 - 0.12, -0.18, 0.24, 0.36, p.ink, p.b, 0.024)
    line(g, p.pale, 0.036, [0, -0.24], [0, -0.41])
    dot(g, 0, 0, 0.29, p.a, p.pale)
    dot(g, 0, -0.42, 0.055, p.c)
  })
}

// The buggy pitches over the rim of the crater and its two wheels follow the ground independently.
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
  const face = pose.face ?? 1
  person(g, { h, skin: p.ink, limb: limb + 0.05, trunk: h * 0.27 + 0.05, legs: false }, pose)
  // The far leg and then the near one, each with an edge to it, and the toes trailing.
  for (const f of [pose.feet[1], pose.feet[0]]) {
    const knee = elbow(pose.hip, f, h * 0.26, h * 0.26, (-face) as 1 | -1)
    const back = Math.atan2(f[1] - knee[1], f[0] - knee[0]) - face * 0.7
    const toe: Pt = [f[0] + h * 0.085 * Math.cos(back), f[1] + h * 0.085 * Math.sin(back)]
    for (const [ink, more] of [[p.ink, 0.05], [p.pale, 0]] as const) {
      line(g, ink, limb * 1.25 + more, pose.hip, knee, f)
      line(g, ink, limb * 1.05 + more, f, toe)
    }
  }
  const a = (pose.lean ?? 0) * face
  frame(g, pose.hip[0], pose.hip[1], a, () => {
    round(g, face * -h * 0.21 - h * 0.085, -h * 0.35, h * 0.17, h * 0.3, h * 0.04)
    paint(g, p.a, p.ink, 0.025)
  })
  person(g, { h, skin: p.pale, limb, trunk: h * 0.27, legs: false }, pose, (neck, [x, y]) => {
    // The strap of it, over the shoulder and back under the arm.
    frame(g, pose.hip[0], pose.hip[1], a, () => { curve(g, [[-0.15, -0.29], [0.05, -0.28], [0.115, -0.21], [0.05, -0.14], [-0.15, -0.13]].map(([u, v]): Pt => [face * h * u, h * v])); paint(g, null, p.a, 0.035) })
    dot(g, x, y, h * 0.155, p.pale, p.ink, 0.025)
    oval(g, x + face * h * 0.045, y + h * 0.005, h * 0.095, h * 0.085, a)
    paint(g, p.c)
    // The near arm is as white as the rest of the suit, and has to be told from it.
    const from: Pt = [neck[0] - Math.sin(a) * h * 0.033, neck[1] + Math.cos(a) * h * 0.033]
    line(g, p.ink, limb + 0.05, from, elbow(from, pose.hands[0], h * 0.21, h * 0.21, face), pose.hands[0])
    dot(g, ...pose.hands[0], limb * 0.68 + 0.025, p.ink)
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
    // At the foot of it the orbit is the track.
    g.beginPath()
    g.ellipse(2, -1.58, 1.94, 1.58, 0, Math.PI / 2 + 0.46, Math.PI / 2 + TAU - 0.46)
    stripe(g, p.b, 0.033, 0.121, 0.121)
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
    const { g, pal: p } = l
    rail(l, trail, [-0.5, 0], [0.28, 0])
    rail(l, trail, [2.72, -2], [3.5, -2])
    const { x, y } = flown(l, capture)
    const light = kick(l.since(capture), 0.1, 0.58)
    if (light) {
      const [hatch, foot] = [0.2 * light, 0.65 * light]
      shape(g, p.c + '66', [x - hatch, y + 0.36], [x - foot, 0.21], [x + foot, 0.21], [x + hatch, y + 0.36])
      oval(g, x, 0.21, foot, 0.094 * light)
      paint(g, p.c)
    }
    oval(g, x, y, 0.34, 0.36)
    paint(g, p.b + '90', p.pale, 0.024)
  },
  over(l, capture) {
    const { x, y } = flown(l, capture)
    saucer(l.g, l.pal, x, y, l.clock)
  },
})
function flown(l: Live, capture: number): { x: number; y: number } {
  const t = l.since(capture)
  return l.at(capture + 0.49 + 0.71 * (t < 1.2 ? ramp01(t, 0.49, 1.2) : ramp01(t, 2, 1.2)))
}

const buggy = ferry(trail, { name: 'the moon buggy', on: 'RRDRRR', top: -1, bottom: 1, via: terrain.slice(1, -1), from: 0.21, to: 2.79,
  draw({ g, pal: p }, { x, y }) {
    curve(g, surface)
    stripe(g, p.b, 0.059)
    const tilt = Math.atan2(rim(x + 0.36) - rim(x - 0.36), 0.72)
    frame(g, x, y, tilt, () => {
      line(g, p.a, 0.05, [-0.4, -0.27], [-0.53, -0.73])
      rect(g, -0.47, -0.34, 0.14, 0.1, p.a)
      round(g, -0.55, -0.28, 1.1, 0.53, 0.18)
      paint(g, p.pale, p.a, 0.038)
      dot(g, -0.53, -0.73, 0.086, p.c)
      dot(g, 0, 0, 0.235, p.ink)
    })
    for (const i of [-1, 1]) {
      const u = x + i * 0.39 * Math.cos(tilt) - 0.12 * Math.sin(tilt)
      const v = rim(u) + 0.45 - 0.195 * Math.hypot(1, (rim(u + 0.05) - rim(u - 0.05)) / 0.1)
      dot(g, u, v, 0.158, p.ink, p.pale)
      // Each wheel rolls the distance along the slope, including what it travels as the buggy pitches.
      let rolled = u
      for (let j = 1; j < terrain.length && u > terrain[j - 1][0]; j++) {
        const [a, b] = terrain[j - 1]
        const [c, d] = terrain[j]
        rolled += (Math.hypot(c - a, d - b) - (c - a)) * ramp01(u, a, c)
      }
      around(g, u, v, 5, rolled / 0.173, () => dot(g, 0.09, 0, 0.021, p.b))
    }
  },
})

/* ------------------------------------------------------------------ along */

/** Whatever is thrown that way, whoever threw it goes this way. That is all there is to push on. */
const spacewalk = contraption<{ on: number; off: number; far: number }>({
  name: 'the spacewalk', scraps: 'both', on: ALONG, weight: 1.6,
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
    // Flat out over the top of it all the way, and brought up by letting it go.
    const lean = held ? 1.45 - 0.1 * smooth(t / d) : 1.35 + 0.1 * drift - 0.4 * Math.sin(Math.PI * drift)
    const [ux, uy] = [Math.sin(lean), -Math.cos(lean)]
    const shut = held ? smooth(ramp01(t, 0, 0.14)) * (1 - smooth(ramp01(t, d - 0.08, d))) : 0
    const push = held ? smooth(ramp01(t, 0, 0.14)) : 1 - smooth(ramp01(t, d + 0.04, d + 0.3))
    // Keep the boots up until the ball has gone under them.
    const hip: Pt = [bx - 0.05 - 0.273 * ux, by - 0.47 + 0.07 * push - 0.273 * uy]
    // It goes in under both hands. One stays before it, and the other drops down behind.
    const [ang, r] = [-2.35 - 0.5 * push, 0.45 - 0.225 * push]
    const hands: [Pt, Pt] = [[bx + r * Math.cos(ang), by + r * Math.sin(ang)], [bx + 0.26 - 0.11 * shut, by - 0.23 + 0.06 * shut]]
    // A length of truss to be tied to.
    const top = -1.36
    for (const y of [top - 0.07, top + 0.07]) line(g, p.b, 0.03, [-0.4, y], [n - 0.6, y])
    for (const x of [-0.4, n - 0.6]) line(g, p.b, 0.03, [x, top - 0.07], [x, top + 0.07])
    const bays = n * 5
    for (let i = 0; i < bays; i++) { const w = (n - 0.2) / bays; line(g, p.b, 0.022, [-0.4 + i * w, top + (i % 2 ? 0.07 : -0.07)], [-0.4 + (i + 1) * w, top + (i % 2 ? -0.07 : 0.07)]) }
    // The line is as long as it is, and what there is to spare of it hangs behind.
    const tied: Pt = [(n - 1) / 2, top + 0.07]
    const ring: Pt = [hip[0] + 0.2 * ux + 0.29 * uy, hip[1] + 0.2 * uy - 0.29 * ux]
    const [dx, dy] = [ring[0] - tied[0], ring[1] - tied[1]]
    const spare = Math.sqrt(Math.max(0, (0.62 + n * 0.16) ** 2 - dx * dx - dy * dy)) * 0.5
    curve(g, [tied, [tied[0] + dx * 0.3 - spare * 0.65, tied[1] + dy * 0.3 + spare * 0.1], [tied[0] + dx * 0.68 - spare * 0.55, tied[1] + dy * 0.68], ring])
    paint(g, null, p.c, 0.035)
    // Nothing to stand on, so the legs trail, and go over and back as slowly as you like.
    const foot = (o: number, long: number): Pt => { const a = lean + o; return [hip[0] - long * Math.sin(a), hip[1] + long * Math.cos(a)] }
    const swim = 0.08 * Math.sin(l.clock * 2.4)
    spaceman(g, p, 0.92, { hip, lean, hands, feet: [foot(0.47 + swim, 0.43), foot(0.08 - 0.18 * push - swim, 0.44 - 0.08 * push)] })
    dot(g, ...ring, 0.04, p.a, p.c, 0.025)
  },
})

/** It is a long way round for so short a gap, but it is very good at it. */
const robotArm = contraption<{ c: number; on: number; far: number }>({
  name: 'the robot arm', on: ALONG, weight: 1.6,
  clear: (on) => row(runOf(on), -1),
  make(_rng, on) {
    const far = runOf(on) - 1.24
    const path = new Path().stop(0.12, 0).wait(0.07)
    const start = path.t
    path.along((f) => swungOver(smooth(f), far), ARM, 36).wait(0.05).start(...exitOf(on))
    return { path, s: { c: 0.12 + far / 2, on: start, far } }
  },
  draw(l, { c, on, far }) {
    const { g, pal: p, n } = l
    const t = l.since(on)
    const f = t < ARM ? smooth(t / ARM) : 1 - smooth(ramp01(t, ARM + 0.16, l.T - 0.14))
    // It keeps well up, out of the way, until there is a ball standing under it, and goes up again before that rolls on.
    const up = t < ARM ? 0 : Math.min(smooth(ramp01(t, ARM + 0.05, ARM + 0.24)), smooth(ramp01(l.until(on), 0.05, 0.22)))
    const [x, held] = swungOver(f, far)
    const y = held - 0.4 * up * (1 - Math.sin(Math.PI * f))
    line(g, p.b, 0.04, [-0.2, 0.15], [-0.2, 0.47], [n - 0.8, 0.47], [n - 0.8, 0.15])
    rail(l, trail, [-0.5, 0], [0.22, 0])
    rail(l, trail, [n - 1.22, 0], [n - 0.5, 0])
    const base: Pt = [c, 0.24]
    const wrist: Pt = [x, y - 0.34]
    // Straight up at the top of the swing, which is where the elbow goes from one side to the other.
    const [dx, dy] = [wrist[0] - base[0], wrist[1] - base[1]]
    const long = Math.hypot(dx, dy)
    const out = Math.sqrt(Math.max(0, 0.69 ** 2 - long * long / 4)) * (f < 0.5 ? 1 : -1) / long
    const joint: Pt = [base[0] + dx / 2 - dy * out, base[1] + dy / 2 + dx * out]
    shape(g, p.b, [c - 0.26, 0.47], [c - 0.17, 0.3], [c + 0.17, 0.3], [c + 0.26, 0.47])
    for (const [a, b, w] of [[base, joint, 0.15], [joint, wrist, 0.11]] as const) { line(g, p.ink, w + 0.05, a, b); line(g, p.pale, w, a, b) }
    dot(g, base[0], base[1], 0.13, p.a, p.ink, 0.03)
    dot(g, joint[0], joint[1], 0.1, p.a, p.ink, 0.03)
    // Two fingers.
    const grip = t < ARM ? 0 : Math.min(smooth(ramp01(t, ARM, ARM + 0.08)), smooth(ramp01(l.until(on), 0, 0.07)))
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
  name: 'the solar wings', scraps: 'both', on: ALONG, weight: 1.2,
  make(_rng, on) {
    return { path: new Path().to(...exitOf(on)), s: { c: (runOf(on) - 1) / 2, at: (x: number) => (x + 0.5) / 1.7 } }
  },
  draw(l, { c, at }) {
    const { g, pal: p, n } = l
    rail(l, trail, [-0.5, 0], [-0.4, 0])
    rail(l, trail, [n - 0.6, 0], [n - 0.5, 0])
    const span = c + 0.4 - 0.2
    const many = n * 2
    const w = span / many
    for (const s of [-1, 1]) {
      // A stop at each rail catches the panel just below the running line.
      const stop = c + s * (span + 0.2)
      line(g, p.b, 0.05, [stop + s * 0.06, 0.14], [stop + s * 0.06, 0.24], [stop, 0.24])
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
  name: 'the booster', scraps: 'both', on: UP, weight: 2, legs: true,
  clear: (on) => [[stepAt(on), 1], ...corners(on)],
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().stop(x, 0).wait(0.12)
    const start = path.t
    path.in(x, -0.92, BURN, 'in').hop(x + 0.42, -1, 0.26, 0.14).to(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p } = l
    // The pad is hung from the rail.
    line(g, p.b, 0.05, [x - 0.47, 0.15], [x - 0.47, 1.4], [x + 0.47, 1.4])
    rail(l, trail, [-0.5, 0], [x - 0.3, 0])
    rail(l, trail, [x + 0.34, -1], [l.at(1e9).x, -1])
    const t = l.since(on)
    const down = l.T - 0.45
    // Let fall, and caught on its own fire at the last moment.
    const drop = down - BURN - 0.14
    const fell = 1.02 * (drop - 0.32) / drop
    const y = t < BURN ? -0.92 * (t / BURN) ** 2 : t < BURN + 0.14 ? -0.92 - 0.1 * Math.sin((Math.PI / 2) * (t - BURN) / 0.14) : fell * ramp01(t, BURN + 0.14, down - 0.32) ** 2 - 1.02 + (1.02 - fell) * (1 - (1 - ramp01(t, down - 0.32, down)) ** 2)
    const legs = 1 - smooth(ramp01(t, 0.02, 0.2)) + smooth(ramp01(t, down - 0.3, down - 0.1))
    frame(g, x, y, 0, () => {
      const push = t < BURN ? smooth(ramp01(t, 0, 0.12)) : 1 - smooth(ramp01(t, BURN, BURN + 0.08)) + smooth(ramp01(t, down - 0.32, down - 0.2)) * (1 - ramp01(t, down - 0.06, down))
      flame(g, p, 0, 1.08, 0.11, Math.min(0.52 * push, 1.38 - y - 1.08), l.clock)
      for (const s of [-1, 1]) {
        // Let down, and out as they go, to stand on the pad.
        const [a, long] = [0.2 + 0.255 * legs, 0.17 + 0.308 * legs]
        const foot: Pt = [s * (0.14 + long * Math.sin(a)), 0.92 + long * Math.cos(a)]
        line(g, p.pale, 0.05, [s * 0.14, 0.92], foot)
        line(g, p.pale, 0.05, [foot[0] - 0.045, foot[1]], [foot[0] + 0.045, foot[1]])
        shape(g, p.a, [s * 0.15, 0.62], [s * 0.3, 0.98], [s * 0.15, 0.94])
      }
      poly(g, [[-0.07, 0.97], [0.07, 0.97], [0.12, 1.1], [-0.12, 1.1]])
      paint(g, p.b, p.ink, 0.03)
      round(g, -0.17, 0.3, 0.34, 0.7, 0.06)
      paint(g, p.pale, p.ink, 0.03)
      rect(g, -0.155, 0.72, 0.31, 0.09, p.a)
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
  name: 'the moon base', scraps: 'both', on: UP, weight: 1.6,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().stop(x, 0).wait(0.05)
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
    poly(g, [...side(-1), ...side(1).reverse()])
    paint(g, p.pale, p.pale, 0.03)
    poly(g, [...side(-0.4), ...side(0.4).reverse()], false)
    paint(g, p.a, p.ink, 0.03)
    if (f > 0.05) { round(g, x - 0.1, foot - 0.34 * f, 0.2, 0.34 * f + 0.02, 0.09 * f); paint(g, p.ink) }
    line(g, p.b, 0.06, [x - 0.46, foot + 0.01], [x + 0.46, foot + 0.01])
  },
})
const PUFF = 0.5
const blown = (f: number) => smooth(Math.min(1, f * 1.12)) * (1 + 0.05 * Math.sin(Math.PI * ramp01(f, 0.7, 1)))

/* ------------------------------------------------------------------ down a step */

/** Gently, on four legs, with somebody at the window. */
const lander = contraption<{ x: number; on: number }>({
  name: 'the lander', scraps: 'both', on: DOWN, firm: true, weight: 1.6,
  clear: nooks,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().stop(x, 0).wait(0.05)
    const start = path.t
    path.along((f) => [x, landed(f * TOUCH)], TOUCH, 40).wait(0.1).start(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const up = ramp01(t, TOUCH + 0.4, l.T - 0.32)
    const y = t < TOUCH ? landed(t) : 1 - smooth(up)
    const squat = Math.max(0, y - 0.985)
    // The legs are drawn up out of the way of what it has let out, and let down again on the way down.
    const fold = t < TOUCH ? 1 - smooth(ramp01(t, 0.12, 0.5)) : smooth(ramp01(up, 0, 0.3))
    rail(l, trail, [-0.5, 0], [x - 0.36, 0])
    line(g, p.b, 0.05, [x - 0.47, 1.47], [x + 0.475, 1.47], [x + 0.475, 1.15])
    rail(l, trail, [x + 0.4, 1], [l.at(1e9).x, 1])
    frame(g, x, y, 0, () => {
      const push = t < TOUCH
        ? (0.35 + 0.65 * smooth(ramp01(t, 0.3, 0.5))) * (1 - smooth(ramp01(t, 0.62, 0.7)))
        : smooth(ramp01(up, 0, 0.2)) * (0.8 - 0.45 * smooth(ramp01(up, 0.6, 1)))
      flame(g, p, 0, 0.36, 0.1, Math.min(0.44 * push, Math.max(0, 1.44 - y - 0.36)), l.clock)
      for (const s of [-1, 1]) {
        const foot: Pt = [s * (0.375 + squat * 0.3 - 0.185 * fold), 0.435 - squat - 0.035 * fold]
        const hip: Pt = [s * (0.27 - 0.08 * fold), 0.22]
        line(g, p.pale, 0.045, hip, foot)
        line(g, p.pale, 0.05, [foot[0] - 0.045, foot[1]], [foot[0] + 0.045, foot[1]])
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
const HUNG = { y: -0.24, r: 0.875, in: 2.5, off: 1.02 }
const CLEAR = 0.2
const crescent = contraption<{ x: number; size: number; on: number; off: number }>({
  name: 'the crescent moon', scraps: 'out', on: ['RRDR', 'RRDRR'], weight: 1.8,
  clear: nooks,
  make(_rng, on) {
    // Where the way out is short it is a smaller one and hangs further back, to throw a ball clear of its own horn, and is the slower about it.
    const [x, size, k] = on === 'RRDR' ? [0.7, 0.85, 0.6799] : [stepAt(on) + 0.02, 1, 1]
    const r = HUNG.r * size - BALL - 0.015
    const at = (a: number): Pt => [x + r * Math.cos(a), HUNG.y + r * Math.sin(a)]
    const path = new Path().to(x - 0.86 * size, 0).hop(...at(HUNG.in), 0.21, 0.03)
    const start = path.t
    path.coast((f) => at(HUNG.in + (HUNG.off - HUNG.in) * f), 1.5 * k, 1.5 * k, 26, 5 * k * k)
    const off = path.t
    const [end] = exitOf(on)
    path.hop(Math.min(end - 0.06, x + 0.9), 1, 0.36, 0.1).to(end, 1)
    return { path, s: { x, size, on: start, off } }
  },
  draw(l, { x, size, on, off }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const d = off - on
    const end = l.at(1e9).x
    rail(l, trail, [-0.5, 0], [x - 0.88 * size, 0])
    rail(l, trail, [Math.min(x + 0.76, end - 0.2), 1], [end, 1])
    // It stays down until what rolled off it is out of the way of the horn.
    const back = Math.max(0, t - d - CLEAR)
    const a = t < d ? posed(t, [[0, 0], [d * 0.35, -0.12], [d, 0.5]])[0] : 0.5 * Math.cos(back * 5.4) * Math.max(0, 1 - back / (l.T - d - CLEAR - 0.08)) ** 1.5
    frame(g, x, HUNG.y, a, () => {
      const [inner, wide] = [HUNG.r, 1.02]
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
      for (const s of [-1, 1]) dot(g, s * hx, hy, 0.034, p.c, p.b, 0.022)
      for (const [u, v, q] of [[-0.42, 0.86, 0.05], [0.34, 0.94, 0.065], [0.52, 0.78, 0.035]]) dot(g, u, v, q, p.a)
      // Fast asleep.
      for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 0.1 - 0.05, inner + 0.09, 0.05, 0.2, Math.PI - 0.2); paint(g, null, p.ink, 0.026) }
      g.beginPath()
      g.arc(-0.05, inner + 0.17, 0.045, 0.3, Math.PI - 0.3)
      paint(g, null, p.ink, 0.026)
    }, size)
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
    poly(g, [[-0.4, 0.485], [0.4, 0.485], [0.4, 0.515 - n], [-0.4, 0.515 - n]])
    paint(g, null, p.b, 0.03)
    hit.forEach((at, i) => ring(g, p, ringAt(l, at, i), i, false))
  },
  over(l, { hit }) {
    hit.forEach((at, i) => ring(l.g, l.pal, ringAt(l, at, i), i, true))
  },
})
function ringAt(l: Live, at: number, i: number): number {
  const t = l.since(at)
  // Down to meet it; and up from there with it.
  const down = 0.07 * (smooth(1 - ramp01(l.until(at), 0, 0.16)) + 1 - smooth(ramp01(t, 0, 0.13)))
  return 0.3 - i * 0.5 + down - 0.26 * kick(t, 0.13, 0.5)
}
/** The far half of a ring, or the near, which goes on over the ends of it. */
function half(g: G, p: Pal, y: number, rx: number, ry: number, ink: string, near: boolean): void {
  for (const [c, lw, lap] of [[p.ink, 0.13, 0.01], [ink, 0.08, -0.01]] as const) {
    g.save()
    g.beginPath()
    g.rect(-1, near ? y + lap : y - 1, 2, near ? 1 : 1.02)
    g.clip()
    oval(g, 0, y, rx, ry)
    paint(g, null, c, lw)
    g.restore()
  }
}
function ring(g: G, p: Pal, y: number, i: number, near: boolean): void {
  half(g, p, y, 0.36, 0.11, i % 2 ? p.c : p.a, near)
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
    for (const s of [-1, 1]) line(g, p.pale, 0.045, [s * 0.42, 0.66 - n], [s * 0.42, 0.34])
    for (const [at, y] of doors) {
      const t = l.since(at)
      const open = t < 0.7 ? smooth(ramp01(t, 0, 0.12)) - smooth(ramp01(t, 0.54, 0.68)) : 0
      for (const s of [-1, 1]) frame(g, s * 0.42, y, s * (Math.PI / 2) * open, () => {
        poly(g, [[0, -0.05], [-s * 0.41, -0.05], [-s * 0.41, 0.05], [0, 0.05]])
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
      // Down past the last one before it goes over to the next.
      if (i) path.in(s * 0.2, y - BELT + 0.2, 0.11)
      path.hop(-s * 0.13, y - 0.28, i ? 0.2 : 0.22, 0.03)
      hit.push(path.t)
      path.hop(-s * 0.21, y - 0.06, 0.15, 0.05)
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
    const path = new Path(0, -0.5).stop(0, 0.1)
    const start = path.t
    path.in(0, n - 0.82, 0.3 + (n - 0.92) * 0.34, 'inout')
    const off = path.t
    return { path: path.wait(0.04).start(0, n - 0.5), s: { on: start, off } }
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
      flame(g, p, 0, 0.1, 0.06, 0.18 - 0.06 * (rise / 0.09), l.clock + s)
      rect(g, -0.055, -0.03, 0.11, 0.13, p.b, p.ink, 0.025)
    })
    oval(g, 0, deck, 0.38, 0.1)
    paint(g, p.ink)
    half(g, p, deck, 0.38, 0.1, p.pale, false)
  },
  over(l, { on, off }) {
    const { g, pal: p } = l
    const rise = 0.09 * kick(Math.max(0, l.since(on) - (off - on)), 0.14, 0.6)
    const deck = -0.22 - rise + 0.012 * Math.sin(l.clock * TAU)
    // Things go down through the middle of it.
    half(g, p, deck, 0.38, 0.1, p.pale, true)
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
    specks(g, rng, W, H, 240, [0.006, 0.017], [p.b, p.pale, p.c], 0.8)
    for (let i = 0; i < 14; i++) { star(g, rng.next() * W, rng.next() * H, 0.016, rng.range(0.045, 0.118), 4); paint(g, p.pale) }
    // Whatever it is that all of this is going round, and the lit edge of it.
    dot(g, 6, 12.58, 7, mixHex(p.ground, p.b, 0.62))
    dot(g, 6, 12.76, 7.02, mixHex(p.ground, p.b, 0.24))
  },
  kit: [
    gravityAssist, encounter,
    { ...vortex((p) => ({ ...hand(0.04)(p), ink: p.b, b: p.a, a: p.ink, pale: p.ink }), { name: 'the accretion disc', rail: (l, a, b) => rail(l, trail, a, b), climb: (l, way) => { const at = even(way); rail(l, trail, ...Array.from({ length: 17 }, (_, i) => at(i / 16))) } }), firm: true },
    buggy,
    spacewalk, robotArm, wings,
    booster, inflatable,
    lander, crescent,
    driver, airlock,
    belt, crane,
  ],
  props: [
    { w: 1, h: 2, max: 1, of: 'booster', draw(g, p) {
      for (const d of [-1, 1]) shape(g, p.a, [0.5, 0.64], [0.5 + d * 0.41, 1.27], [0.5, 1.1])
      oval(g, 0.5, 0.74, 0.22, 0.61)
      paint(g, p.pale)
      dot(g, 0.5, 0.59, 0.135, p.ink, p.a)
      rect(g, 0.33, 1.22, 0.34, 0.14, p.a)
    }, live(g, p, t) {
      shape(g, p.c, [0.35, 1.355], [0.5, 1.81 + 0.12 * Math.sin(t * 16)], [0.65, 1.355])
    } },
    { w: 2, h: 1, max: 1, rows: [0, 4], bare: true, draw(g, p) {
      const stars: [number, number][] = [[0.16, 0.24], [0.6, 0.69], [0.82, 0.18], [1.22, 0.81], [1.87, 0.32]]
      line(g, p.b, 0.018, ...stars)
      for (const [x, y] of stars) { star(g, x, y, 0.036, 0.133, 4); paint(g, p.pale) }
    } },
    { w: 1, h: 1, max: 1, draw() {}, live(g, p, t) {
      frame(g, 0.5, 0.5, t * 0.55, () => {
        for (let i = 0; i < 3; i++) { oval(g, 0, 0, 0.42, 0.13, i * TAU / 6); paint(g, null, p.b, 0.018) }
        dot(g, 0, 0, 0.079, p.a)
      })
    } },
    { w: 2, h: 2, max: 1, of: 'gravity assist', draw(g, p) { frame(g, 1, 1, 0, () => planet(g, p, 0.64, 0.42)) } },
    { w: 2, h: 1, max: 1, draw() {}, live(g, p, t) { satellite(g, p, 1, 0.52, 0.27 * Math.sin(t)) } },
    { w: 1, h: 1, max: 1, of: 'crescent moon', draw(g, p, rng) {
      dot(g, 0.5, 0.5, 0.32, p.b)
      frame(g, 0.5, 0.5, rng.range(0, TAU), () => {
        for (const [x, y, r] of [[-0.1, -0.13, 0.07], [0.1, -0.07, 0.045], [0.03, 0.11, 0.085], [-0.15, 0.06, 0.04], [0.18, 0.09, 0.035]]) dot(g, x, y, r, mixHex(p.b, p.ink, 0.4))
      })
    } },
  ],
}
