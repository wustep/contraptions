import { H, W } from '../atlas'
import { taper } from '../figures'
import { BALL, Path, TAU, contraption, corners, curve, elbow, even, exitOf, frame, glass, kick, line, oval, paint, ramp01, rect, round, row, runOf, sliver, smooth, wobble, type G, type Live, type Pal, type Pt, type Realm } from '../kit'
import { ALONG, around, dot, DOWN, edge, FALL, LIFT, nooks, rail, shape, stage, stepAt, stripe, track, UP, type Pen } from '../rides'
import { mixHex } from '../../parts'

// Everything that lives here has something else growing on it.
const canopy = [
  { ground: '#054947', ink: '#071f26', a: '#ff5537', b: '#159e70', c: '#ffbb35', pale: '#cced8b' },
  { ground: '#243f35', ink: '#102621', a: '#ff8c58', b: '#819f36', c: '#ffe26e', pale: '#c9eaac' },
  { ground: '#20404f', ink: '#121a34', a: '#fa5893', b: '#069490', c: '#ffa642', pale: '#a2ecbe' },
]
const vine: Pen = (g, p) => {
  stripe(g, p.ink, 0.32)
  stripe(g, p.b, 0.255)
  stripe(g, p.pale, 0.064)
  edge(g, p.ink, 0.32, 0.034)
}
function leaf(g: G, p: Pal, x: number, y: number, a: number, h: number, fill: string, lw = 0.014, stem = 0.05, veins = 5): void {
  frame(g, x, y, a, () => {
    curve(g, [[0, 0], [-0.19, -0.21], [-0.22, -0.59], [0, -1], [0.22, -0.49], [0.13, -0.15]], true)
    paint(g, fill, p.ink, lw)
    line(g, p.ink, Math.max(lw, 0.018), [0, stem], [0, -0.9])
    for (let k = 0; k < veins; k++) for (const d of [-1, 1]) {
      const b = -0.15 - k * 0.13
      // There is less of a leaf to the right of its middle.
      line(g, p.ink, 0.023, [0, b], [d * (0.19 - k * k * 0.005) - (d > 0 ? 0.03 : 0), b - 0.17])
    }
  }, h)
}
function flower(g: G, p: Pal, x: number, y: number, a: number, r: number): void {
  frame(g, x, y, a, () => {
    around(g, 0, 0, 5, 0, () => { oval(g, 0.48, 0, 0.52, 0.32); paint(g, p.a, p.ink, 0.053) })
    dot(g, 0, 0, 0.34, p.c)
    dot(g, 0, 0, 0.17, p.ink)
  }, r)
}
function eye(g: G, p: Pal, x: number, y: number, angle: number): void {
  dot(g, x, y, 0.26, p.c, p.ink, 0.05)
  frame(g, x, y, angle, () => dot(g, 0.064, 0, 0.145, p.ink))
  dot(g, x - 0.01, y - 0.07, 0.041, '#fff')
}

// The lower mandible catches the ball, then tips it towards the far leaf.
const bill = (t: number) => -0.15 + 0.24 * smooth(ramp01(t, 0.2, 0.57)) + 0.16 * smooth(ramp01(t, 0.72, 1.16)) - 0.4 * smooth(ramp01(t, 1.32, 1.87))
const onBill = (x: number, t: number) => -1.36 + (x - 1.79) * Math.tan(bill(t)) - 0.2 / Math.cos(bill(t))

/** An arm, a leg, a tail: a line with an edge to it. */
function lank(g: G, p: Pal, fill: string, lw: number, pts: Pt[]): void {
  for (const [ink, w] of [[p.ink, lw + 0.07], [fill, lw]] as const) { curve(g, pts); paint(g, null, ink, w) }
}
/** Several shapes that are all one animal: one line round the lot, and none where they meet. */
function whole(g: G, p: Pal, fill: string, lw: number, ...shapes: (() => unknown)[]): void {
  for (const draw of shapes) { draw(); paint(g, null, p.ink, lw * 2) }
  for (const draw of shapes) { draw(); paint(g, fill) }
}
/** A point so far to the left of a way, for somebody who goes along it. */
function aside(at: (f: number) => Pt, f: number, by: number): Pt {
  const [[ax, ay], [x, y], [bx, by2]] = [at(f - 0.005), at(f), at(f + 0.005)]
  const d = Math.hypot(bx - ax, by2 - ay) || 1
  return [x + (by * (by2 - ay)) / d, y - (by * (bx - ax)) / d]
}
/** A branch, from where it comes out of the vine to the end of it, and thinner all the way: the whole of it, or from so far along on. */
function bough(g: G, p: Pal, way: Pt[], from = 0): void {
  const at = even(way)
  const fat = (f: number) => 0.23 - 0.1 * f ** 2
  const on = (f: number, end = 1) => from + (end - from) * f
  taper(g, (f) => at(on(f)), (f) => fat(on(f)), 60)
  paint(g, p.ink)
  dot(g, ...way[way.length - 1], 0.065, p.ink)
  line(g, p.b, 0.045, ...Array.from({ length: 41 }, (_, i) => { const f = on(i / 40, 0.92); return aside(at, f, 0.24 * fat(f)) }))
}

/* ------------------------------------------------------------------ the great ones */

/** It has swallowed one, and one before that, and it is not going to be hurried. */
const boa = contraption<{ on: number; out: number; long: number }>({
  name: 'the emerald boa', on: ['RRDRRR'], big: true,
  clear: (on) => stage(on, -2, 1),
  make(_rng, on) {
    const path = new Path().to(0.52, 0)
    const start = path.t
    const n = 80
    let long = 0
    for (let i = 1; i <= n; i++) {
      const [x, y] = COIL(i / n)
      const d = Math.hypot(x - path.x, y - path.y)
      long += d
      // It comes out from under the last of the tail, which is drawn in front of it.
      if (i / n < 0.93) path.hide(x, y, d / PACE)
      else path.in(x, y, d / PACE)
    }
    const out = path.t
    path.to(...exitOf(on))
    return { path, s: { on: start, out, long } }
  },
  draw(l) {
    const { g, pal: p } = l
    bough(g, p, BOUGH)
    rail(l, vine, [-0.5, 0], [-0.04, 0])
    rail(l, vine, [3.1, 1], [3.5, 1])
    leaf(g, p, 0.3, -1.74, -0.5, 0.8, p.b)
    leaf(g, p, 3, -1.57, 2.5, 0.8, p.b)
  },
  over(l, { on, out, long }) {
    const { g, pal: p } = l
    const inside: number[] = []
    for (let age = l.tau; age < out + 0.36; age += l.T) if (age > on - 0.24) inside.push((age - on) / (out - on))
    // The tail has a mind of its own once it is empty.
    const lash = 0.12 * wobble(l.since(out), 0.8, 2.5)
    const fat = (f: number) => (0.36 + 0.08 * Math.sin(Math.PI * f)) * (1 - 0.84 * smooth(ramp01(f, 0.6, 1)))
    // It gives as one goes out of it, and is shut again behind it.
    const tip = (f: number) => Math.sqrt(Math.min(1, ((1 - f) * long) / 0.22)) * smooth(Math.min(1, (f * long) / 0.3))
    // Where she turns into the tail there is less room for it, and it is longer and not so high.
    const tight = (f: number) => 0.06 * smooth(ramp01(f, 0.55, 0.75))
    const width = (f: number) => inside.reduce((w, u) => Math.max(w, fat(f) + (0.54 - tight(f) - fat(f)) * tip(f) * Math.exp(-((((f - u) * long) / (0.27 + 1.5 * tight(f))) ** 2))), fat(f))
    // There is no give in the bough, and what she has in her goes over it on the outside.
    const spine = (f: number): Pt => {
      const [x, y] = aside(COIL, f, ((width(f) - fat(f)) / 2) * smooth(ramp01(-COIL(f)[1], 1.5, 2)))
      return [x, y + lash * smooth(ramp01(f, 0.84, 1))]
    }
    taper(g, spine, width, 180)
    paint(g, p.b, p.ink, 0.055)
    for (let i = 1; i < 19; i++) {
      const f = i / 19.5
      const [[ax, ay], [bx, by]] = [spine(f - 0.01), spine(f + 0.01)]
      frame(g, ...spine(f), Math.atan2(by - ay, bx - ax), () => shape(g, p.pale, [-0.09, 0], [0, -width(f) * 0.27], [0.09, 0], [0, width(f) * 0.27]))
    }
    // Up this side of the bough and down the other.
    bough(g, p, BOUGH, 0.677)
    // Shut by the time that it is swallowed, or it would be gone out of an open mouth.
    const gape = 0.62 * smooth(1 - ramp01(l.until(on), 0.16, 0.58)) * smooth(ramp01(l.until(on), 0, 0.13))
    frame(g, 0.62, 0, 0, () => {
      // Out from between the two of them, and in again before there is a ball in front of it.
      const out = 0.34 * smooth(Math.max(0, Math.sin(l.clock * 2.4))) * smooth(ramp01(l.until(on), 0.68, 0.8)) * smooth(ramp01(l.since(on), 0.14, 0.3))
      if (out > 0.01) { line(g, p.a, 0.035, [-0.3, 0.03], [-0.38 - out, 0.03]); for (const s of [-1, 1]) line(g, p.a, 0.026, [-0.38 - out, 0.03], [-0.46 - out, 0.03 + s * 0.05]) }
      frame(g, 0, 0, -gape * 0.7, () => {
        curve(g, [[0.1, 0.02], [-0.3, 0], [-0.54, 0.02], [-0.44, 0.15], [-0.12, 0.23], [0.1, 0.2]], true)
        paint(g, p.b, p.ink, 0.05)
      })
      frame(g, 0, 0, gape, () => {
        curve(g, [[0.12, 0.02], [-0.3, 0.03], [-0.56, 0.02], [-0.54, -0.1], [-0.34, -0.22], [-0.06, -0.29], [0.12, -0.2]], true)
        paint(g, p.b, p.ink, 0.05)
        dot(g, -0.2, -0.14, 0.085, p.c, p.ink, 0.03)
        oval(g, -0.21, -0.14, 0.022, 0.06)
        paint(g, p.ink)
        dot(g, -0.46, -0.05, 0.018, p.ink)
      })
    })
  },
})
const COIL = even([[0.52, 0], [0.92, -0.06], [1.16, -0.42], [1.21, -1], [1.23, -1.55], [1.37, -1.9], [1.69, -2.05], [2.01, -1.9], [2.14, -1.55], [2.14, -1], [2.06, -0.28], [1.98, 0.42], [2.2, 0.88], [2.64, 0.98], [3.06, 1]])
const PACE = 2.627
const BOUGH: Pt[] = [[-0.26, 0], [-0.36, -0.6], [-0.34, -1.2], [-0.08, -1.64], [0.5, -1.76], [1.7, -1.73], [3.38, -1.56]]

/** It does not have to get up. */
const chameleon = contraption<{ go: number; off: number }>({
  name: 'the chameleon', on: ['RRURRR'], big: true,
  clear: (on) => stage(on, -2, 0),
  make(_rng, on) {
    const path = new Path().stop(0, 0).wait(0.18)
    const go = path.t
    path.along((f) => { const q = smooth(f) * (0.35 + 0.65 * f); return [1.62 * q, -q - 0.16 * Math.sin(Math.PI * q)] }, 0.5, 26)
    const off = path.t
    path.wait(0.05).start(...exitOf(on))
    return { path, s: { go, off } }
  },
  draw(l, { go, off }) {
    const { g, pal: p } = l
    const t = l.since(go)
    // The tail goes down behind the vine, and is rolled up under it.
    lank(g, p, p.b, 0.12, [[3.16, -1.72], [3.32, -1.36], [3.37, -0.96], [3.35, -0.64], [3.22, -0.42], [3, -0.38], [2.86, -0.53], [2.91, -0.7], [3.06, -0.73], [3.12, -0.6]])
    rail(l, vine, [-0.5, 0], [-0.1, 0])
    rail(l, vine, [1.5, -1], [3.5, -1])
    const breath = 0.02 * Math.sin((TAU * l.tau) / l.T)
    for (const [x, d] of [[2.98, 0.1], [2.34, -0.1]]) {
      const foot = x + d * 0.3
      // Two toes to a foot, one down either side.
      for (const s of [-1, 1]) lank(g, p, p.b, 0.055, [[foot, -1.17], [foot + s * 0.085, -1.04], [foot + s * 0.07, -0.9]])
      lank(g, p, p.b, 0.12, [[x, -1.66], [x + d * 1.4, -1.36], [foot, -1.14]])
    }
    curve(g, [[1.94, -1.62], [2.2, -2.08], [2.72, -2.26 - breath], [3.2, -2.02], [3.36, -1.66], [2.98, -1.42 + breath], [2.3, -1.4]], true)
    paint(g, p.b, p.ink, 0.055)
    for (let i = 0; i < 4; i++) { const x = 2.4 + i * 0.22; curve(g, [[x - 0.04, -2.02 + i * 0.02], [x + 0.04, -1.8], [x - 0.02, -1.6]]); paint(g, null, p.pale, 0.075) }
    // The helmet and the jaw.
    const helmet = () => { curve(g, [[1.4, -1.52], [1.5, -1.76], [1.84, -2], [2.3, -2.36], [2.32, -1.84], [2.14, -1.44], [1.74, -1.36]], true); paint(g, p.b, p.ink, 0.055) }
    helmet()
    const b = l.at(go + Math.min(t, off - go))
    const wide = smooth(1 - ramp01(l.until(go), 0.04, 0.2)) + (t < off - go + 0.12 ? 1 : 0)
    // Out in no time at all, and in again with the ball on the end of it.
    const reach = t < off - go ? 1 : l.until(go) < 0.13 ? smooth(1 - ramp01(l.until(go), 0.02, 0.13)) : 1 - smooth(ramp01(t, off - go, off - go + 0.1))
    if (reach > 0.02) {
      const lip: Pt = [1.62, -1.49]
      const far: Pt = t < off - go + 0.2 ? [b.x, b.y] : [0, 0]
      const d = Math.hypot(lip[0] - far[0], lip[1] - far[1])
      const tip: Pt = [lip[0] + (far[0] - lip[0]) * reach * (1 - 0.2 / d), lip[1] + (far[1] - lip[1]) * reach * (1 - 0.2 / d)]
      const mid: Pt = [(lip[0] + tip[0]) / 2, (lip[1] + tip[1]) / 2 + 0.05]
      lank(g, p, p.a, 0.085, [lip, mid, tip])
      dot(g, ...tip, 0.12, p.a, p.ink, 0.04)
      // The upper lip is over the root of it.
      g.save()
      g.beginPath()
      g.moveTo(1.3, -1.5)
      g.lineTo(1.92, -1.55 + 0.03 * wide)
      g.lineTo(1.92, -2.1)
      g.lineTo(1.3, -2.1)
      g.clip()
      helmet()
      g.restore()
    }
    line(g, p.ink, 0.045, [1.42, -1.5], [1.92, -1.55 + 0.03 * wide])
    // The eye goes from the one it has had to the one that is coming.
    const turn = smooth(ramp01(t, off - go + 0.45, off - go + 0.7))
    const [had, next] = [l.at(go + t), l.at(Math.max(0, go - l.until(go)))]
    dot(g, 1.86, -1.76, 0.19, p.pale, p.ink, 0.045)
    frame(g, 1.86, -1.76, Math.atan2(had.y + (next.y - had.y) * turn + 1.76, had.x + (next.x - had.x) * turn - 1.86), () => dot(g, 0.08, 0, 0.075, p.ink))
  },
})

/** One arm for the branch, and one for whatever he is taking across. */
const gibbon = contraption<number>({
  name: 'the gibbon', on: ['RRRRRR'], big: true, firm: true,
  clear: (on) => stage(on, -2, 0),
  make(_rng, on) {
    const path = new Path().stop(...grasp(0))
    const start = path.t
    path.along((f) => grasp((1 - Math.cos(Math.PI * f)) / 2), SWUNG, 40).to(...exitOf(on))
    return { path, s: start }
  },
  draw(l, start) {
    const { g, pal: p } = l
    const { s, seat, side, way, a, shoulder, bent, wrist } = swing(l, start)
    const fur = p.c
    // A rounded elbow between two tapered halves, and a narrow wrist.
    const arm = (from: Pt, e: Pt, to: Pt) => {
      const near = ([x, y]: Pt): Pt => [e[0] * 0.57 + x * 0.43, e[1] * 0.57 + y * 0.43]
      const at = even([from, near(from), e, near(to), to])
      taper(g, at, (q) => 0.19 - 0.08 * q + 0.014 * Math.sin(3 * Math.PI * q), 32, true)
    }
    // The legs trail, and are drawn up.
    for (const d of [-1, 1]) {
      const x = seat[0] + 0.09 * d
      const knee: Pt = [x + 0.22 * side + 0.055 * d - 0.025 * way, seat[1] + 0.08 + 0.03 * d * side]
      const heel: Pt = [x + 0.065 * side - 0.15 * way + 0.03 * d, seat[1] + 0.255 + 0.04 * d * side]
      lank(g, p, fur, 0.13, [[x, seat[1]], knee, heel, [heel[0] - 0.105 * side - 0.06 * way + 0.02 * d, heel[1] + 0.055]])
    }
    // His weight hangs from the far shoulder. The palm is behind the branch.
    const far: Pt = [s[0] - 0.06, s[1] + 0.064]
    const raised: Pt = [s[0] - 0.5 + 0.11 * side, s[1] - 0.59 - 0.11 * side]
    whole(g, p, fur, 0.022,
      () => arm(far, raised, [HANG.x, HANG.y - 0.044]),
      () => oval(g, HANG.x, HANG.y - 0.104, 0.107, 0.147),
      () => curve(g, [[s[0] - 0.17, s[1] + 0.02], [s[0] + 0.03, s[1] - 0.1], [s[0] + 0.2, s[1] + 0.04], [(s[0] + seat[0]) / 2 + 0.2, (s[1] + seat[1]) / 2], [seat[0] + 0.19, seat[1] + 0.04], [seat[0], seat[1] + 0.15], [seat[0] - 0.19, seat[1] + 0.04], [(s[0] + seat[0]) / 2 - 0.19, (s[1] + seat[1]) / 2]], true))
    bough(g, p, [[-0.2, 0], [-0.32, -0.8], [-0.3, -1.7], [0, -2.24], [0.6, -2.38], [2, -2.36], [3.5, -2.3]])
    rail(l, vine, [-0.5, 0], [0.3, 0])
    rail(l, vine, [3.7, 0], [4.5, 0])
    for (const [x, a] of [[0.9, -1.9], [3.3, 2.1], [2.7, 0.9 + Math.PI / 2]]) leaf(g, p, x, -2.3, a, 0.62, p.b)
    // The fingers hook over the top, the thumb locks under them.
    frame(g, HANG.x, HANG.y, 0.04, () => {
      curve(g, [[-0.127, -0.201], [-0.095, -0.256], [-0.054, -0.258], [-0.01, -0.277], [0.038, -0.26], [0.085, -0.258], [0.12, -0.215], [0.107, -0.134], [0.047, -0.124], [0, -0.105], [-0.05, -0.113], [-0.103, -0.118]], true)
      paint(g, fur, p.ink, 0.036)
      for (const x of [-0.041, 0.04]) line(g, p.ink, 0.021, [x, -0.199], [x, -0.117])
      curve(g, [[0.084, -0.014], [0.14, -0.052], [0.154, -0.106], [0.121, -0.14], [0.061, -0.141], [0.045, -0.11], [0.078, -0.08]])
      paint(g, fur, p.ink, 0.037)
    })
    arm(shoulder, bent, wrist)
    paint(g, fur, p.ink, 0.044)
    dot(g, ...shoulder, 0.098, fur)
    const face = 0.05 * way
    frame(g, s[0] + 0.068 + 0.03 * side + face, s[1] - 0.2, a * 0.3, () => {
      for (const d of [-1, 1]) dot(g, d * 0.2 - face, 0.01, 0.06, fur, p.ink, 0.035)
      dot(g, 0, 0, 0.215, fur, p.ink, 0.042)
      oval(g, face, 0.035, 0.145, 0.13)
      paint(g, p.pale)
      for (const d of [-1, 1]) dot(g, face * 1.4 + d * 0.06, 0.005, 0.026, p.ink)
      curve(g, [[face * 1.4 - 0.05, 0.09], [face * 1.4, 0.11], [face * 1.4 + 0.05, 0.09]])
      paint(g, null, p.ink, 0.025)
    })
  },
  over(l, start) {
    const { g, pal: p } = l
    const { wrist, angle, curl } = swing(l, start)
    // His thumb goes down one side. The other fingers close across the face of the ball.
    frame(g, ...wrist, angle, () => {
      const fingers: Pt[][] = [[[-0.043, 0.046], [-0.118 - 0.034 * curl, 0.068], [-0.147 - 0.058 * curl, 0.159], [-0.127 - 0.074 * curl, 0.183]]]
      for (const d of [-1, 0, 1]) {
        const x = 0.019 + d * 0.073
        const y = 0.25 - d * d * 0.025 - 0.083 * curl + d * 0.01 * curl
        fingers.push([[x * 0.79, 0.052], [x + 0.052 * curl, y * 0.57], [x + 0.057 * curl, y - 0.033], [x - 0.014 + 0.057 * curl, y]])
      }
      for (const [ink, width] of [[p.ink, 0.102], [p.c, 0.063]] as const) {
        for (const finger of fingers) { curve(g, finger); paint(g, null, ink, width) }
        line(g, ink, width + 0.039, [-0.025, 0.036], [0.045, 0.039])
      }
      for (const x of [-0.018, 0.055]) {
        const y = 0.23 - 0.083 * curl
        line(g, p.ink, 0.016, [x + 0.046 * curl, y - 0.063], [x + 0.057 * curl, y - 0.015], [x - 0.014 + 0.057 * curl, y + 0.015])
      }
      dot(g, 0, 0, 0.066, p.c)
    })
  },
})

/** The swinging shoulder carries the load. On the way back the hand opens and trails the wrist. */
function swing(l: Live, start: number) {
  const t = l.since(start)
  const q = Math.PI * (t < SWUNG ? t / SWUNG : 1 + (t - SWUNG) / (l.T - SWUNG))
  const side = Math.cos(q)
  const way = Math.sin(q)
  const f = (1 - side) / 2
  const [bx, by] = grasp(f)
  const a = -HANG.a * side * 0.92
  const up = 1.34 - 0.12 * Math.sin(Math.PI * f)
  const s: Pt = [HANG.x + 0.052 + up * Math.sin(a), HANG.y + up * Math.cos(a)]
  const seat: Pt = [s[0] + 0.4 * Math.sin(a * 0.5) - 0.12 * way, s[1] + 0.56]
  const shoulder: Pt = [s[0] + 0.067 - 0.069 * side, s[1] + 0.088]
  const curl = t < SWUNG ? 1 : 1 - smooth(ramp01(t, SWUNG, SWUNG + 0.15)) + smooth(ramp01(t, l.T - 0.18, l.T))
  const wrist: Pt = [bx + (s[0] - bx) * 0.153 + 0.134 * (1 - curl), by - 0.226 + 0.053 * (1 - curl)]
  const u = elbow(shoulder, wrist, 0.63, 0.621, 1)
  const v = elbow(shoulder, wrist, 0.63, 0.621, -1)
  const turn = smooth(ramp01(f, 0.18, 0.47))
  const bent: Pt = [u[0] + (v[0] - u[0]) * turn, u[1] + (v[1] - u[1]) * turn]
  const along = Math.atan2(bent[0] - wrist[0], wrist[1] - bent[1])
  const angle = 0.62 * along * (1 - curl) + curl * Math.atan2(wrist[0] - bx, by - wrist[1])
  return { s, seat, side, way, a, shoulder, bent, wrist, angle, curl }
}
const SWUNG = 0.98
const HANG = { x: 2, y: -2.2, a: Math.atan2(1.65, 2.2) }
/** Where his other hand has it: at arm's length on either side, and tucked up on the way by. */
const grasp = (f: number): Pt => {
  const a = HANG.a * (2 * f - 1)
  const r = 2.75 - 0.32 * Math.sin(Math.PI * f)
  return [HANG.x + r * Math.sin(a), HANG.y + r * Math.cos(a)]
}

/* ------------------------------------------------------------------ along */

/** Nobody is in charge of it, and it gets there. */
const ants = contraption<null>({
  name: 'the leafcutters', on: ALONG, weight: 1.6,
  clear: (on) => row(runOf(on), 1),
  make: (_rng, on) => ({ path: new Path().to(-0.34, 0).to(runOf(on) - 0.66, 0, MARCH).to(...exitOf(on)), s: null }),
  draw(l) {
    const { g, pal: p, n } = l
    const [x0, x1, y] = [-0.42, n - 0.58, 0.45]
    for (const [ink, w] of [[p.ink, 0.15], [p.b, 0.08]] as const) line(g, ink, w, [x0 + 0.12, y + 0.17], [x1 - 0.12, y + 0.17])
    // Out from behind one leaf and in behind another. They keep their distance from the ball, and from each other.
    const m = Math.round((MARCH * l.T) / 0.6)
    const gap = (MARCH * l.T) / m
    const ball = MARCH * (l.tau - 0.16 / 1.7) - 0.34
    g.save()
    g.beginPath()
    g.rect(x0, -0.5, x1 - x0, 2)
    g.clip()
    for (let k = Math.floor((x0 - ball) / gap) - 1; ball + (k + 0.5) * gap < x1 + 0.4; k++) {
      const x = ball + (k + 0.5) * gap
      const job = ((k % m) + m) % m
      // The one in front of a ball has its face to it, and goes backwards.
      const to = job === 0 ? -1 : 1
      frame(g, x, y, 0, () => ant(g, p, x * to, job === 0 || job === m - 1 ? gap / 2 : 0), to, 1)
    }
    g.restore()
    // They are cut off at the stem of the leaf, where it has them covered below, and the track above.
    rail(l, vine, [-0.5, 0], [-0.36, 0])
    rail(l, vine, [n - 0.64, 0], [n - 0.5, 0])
    leaf(g, p, x0, 0.17, 2.85, 1.2, p.b)
    leaf(g, p, x1, 0.17, -2.85, 1.2, p.b)
  },
})
const MARCH = 1.2
/** One of them, on its feet: with a piece of leaf, or with two of its hands to a ball that is so far in front of it. */
function ant(g: G, p: Pal, x: number, ball: number): void {
  // Six feet, and three of them are down at a time, where they were put.
  for (const far of [0, 1]) for (const i of ball ? [-1, 0] : [-1, 0, 1]) {
    const f = (((x / 0.2 + (i + far) / 2) % 1) + 1) % 1
    const q = f < 0.5 ? 0.05 - 0.2 * f : 0.1 * smooth(2 * f - 1) - 0.05
    const foot: Pt = [i * 0.11 + q, 0.1 - (f < 0.5 ? 0 : 0.045 * Math.sin(TAU * (f - 0.5)))]
    line(g, p.ink, 0.028, [0.015 + i * 0.03, 0.02], [i * 0.1 + q * 0.4, -0.005], foot)
  }
  if (!ball) {
    line(g, p.ink, 0.034, [0.12, -0.04], [0.1, -0.16])
    frame(g, 0.1, -0.1, -1.15, () => { curve(g, [[0, 0], [-0.1, -0.1], [-0.09, -0.28], [0.04, -0.34], [0.13, -0.2], [0.09, -0.04]], true); paint(g, p.pale, p.ink, 0.034); line(g, p.ink, 0.024, [0.02, -0.03], [0.02, -0.27]) })
  } else for (const d of [-0.3, 0.35]) {
    const a = Math.atan2(0.45, -ball) + d
    const palm: Pt = [ball + 0.21 * Math.cos(a), 0.21 * Math.sin(a) - 0.45]
    line(g, p.ink, 0.03, [0.03, -0.02], elbow([0.03, -0.02], palm, 0.19, 0.19, -1), palm)
  }
  oval(g, -0.13, -0.02, 0.105, 0.075, -0.15)
  paint(g, p.a, p.ink, 0.03)
  oval(g, 0.015, 0, 0.06, 0.045)
  paint(g, p.a, p.ink, 0.03)
  dot(g, 0.13, -0.02, 0.066, p.a, p.ink, 0.03)
}

/** It shuts on anything, and then has to think about what it has got. */
const flytrap = contraption<{ on: number; off: number }>({
  name: 'the flytrap', on: ALONG, firm: true, weight: 1.6,
  clear: (on) => row(runOf(on), -1),
  make(_rng, on) {
    const far = runOf(on) - 1
    const path = new Path().stop(0, 0).wait(0.26)
    const start = path.t
    path.along((f) => nod(smooth(f), far), 0.42 + 0.1 * far, 30)
    const off = path.t
    path.wait(0.07).start(...exitOf(on))
    return { path, s: { on: start, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p, n } = l
    const root: Pt = [(n - 1) / 2, 0.47]
    const { x, y, a } = trap(l, on, off)
    // It grows on a loop that hangs from the one end to the other.
    lank(g, p, p.b, 0.07, [[-0.4, 0.06], [-0.3, 0.32], [0, 0.46], ...(n > 2 ? [[1, 0.5] as Pt] : []), [n - 1, 0.46], [n - 0.7, 0.32], [n - 0.6, 0.06]])
    rail(l, vine, [-0.5, 0], [-0.3, 0])
    rail(l, vine, [n - 0.85, 0], [n - 0.5, 0])
    for (const s of [-1, 1]) leaf(g, p, root[0], root[1] - 0.02, s * 1.32, 0.62, p.b)
    const neck: Pt = [x - 0.33 * Math.cos(a), y - 0.33 * Math.sin(a)]
    lank(g, p, p.b, 0.1, [root, [root[0] + (neck[0] - root[0]) * 0.25, (root[1] + neck[1]) / 2 - 0.06], neck])
  },
  over(l, { on, off }) {
    const { g, pal: p } = l
    const { x, y, a, open, wide } = trap(l, on, off)
    const gape = (s: number) => s * (0.75 * open + 0.4 * wide(s))
    frame(g, x, y, a, () => {
      for (const s of [-1, 1]) frame(g, -0.31, 0, gape(s), () => {
        g.beginPath()
        g.moveTo(-0.03, 0)
        g.bezierCurveTo(0, s * 0.4, 0.62, s * 0.42, 0.68, 0)
        g.closePath()
        paint(g, p.b, p.ink, 0.045)
        // What is red is the inside, and there is none of it to be seen once it has shut.
        const deep = 0.2 * Math.min(1, open * 1.6)
        if (deep < 0.02) return
        g.beginPath()
        g.moveTo(0.06, s * 0.02)
        g.bezierCurveTo(0.1, s * deep, 0.54, s * deep, 0.6, s * 0.02)
        g.closePath()
        paint(g, p.a)
      })
      // Its teeth go between one another.
      for (const s of [-1, 1]) frame(g, -0.31, 0, gape(s), () => {
        for (let i = 0; i < 4; i++) { const at = 0.245 + s * 0.025 + i * 0.1; line(g, p.pale, 0.036, [at, 0], [at + 0.025, -s * 0.125]) }
      })
    })
  },
})
/** Where a ball in it is, from the one side to the other. */
const nod = (f: number, far: number): Pt => [(far / 2) * (1 - Math.cos(Math.PI * f)), -(0.42 + 0.14 * far) * Math.sin(Math.PI * f)]
function trap(l: Live, on: number, off: number): { x: number; y: number; a: number; open: number; wide: (s: number) => number } {
  const t = l.since(on)
  const d = off - on
  const back = smooth(ramp01(t, d + 0.1, Math.max(d + 0.5, l.T - 0.58)))
  const f = t < d ? smooth(t / d) : 1 - back
  const [x, y] = nod(f, l.n - 1)
  const shut = smooth(1 - ramp01(l.until(on), 0.16, 0.25)) * (l.until(on) < 0.26 ? 1 : 0) + (t < d ? 1 : 1 - smooth(ramp01(t, d, d + 0.1)))
  const chew = t < d ? 0.09 * Math.sin((t / d) * TAU * 2) ** 2 : 0
  // Going back it is up off the one ball before it turns, and has turned before it comes down round the next.
  const turn = t < d ? f : smooth(ramp01(f, 0.3, 0.7))
  // The lip that is under a ball hangs well down until it is away from it.
  const wide = (s: number) => (t < d ? 0 : smooth(Math.max(0, 1 - Math.abs(f - (s > 0 ? 0.8 : 0.2)) / 0.2)))
  return { x, y, a: Math.PI * (1 + turn), open: 1 - Math.min(1, shut) + chew, wide }
}

/** They will take the weight of a small child, for a moment at a time. */
const pads = contraption<number[]>({
  name: 'the lily pads', scraps: 'both', on: ALONG, weight: 1.4,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path().to(-0.3, 0)
    const at: number[] = []
    for (let i = 0; i < n; i++) {
      path.hop(i - (i ? 0 : 0.02), 0.03, i ? 0.42 : 0.2, i ? 0.36 : 0.05)
      at.push(path.t)
      path.in(i + 0.03, 0.12, 0.09, 'out').in(i + 0.06, 0.01, 0.1, 'in')
    }
    path.hop(...exitOf(on), 0.26, 0.06)
    return { path, s: at }
  },
  draw(l, at) {
    const { g, pal: p, n } = l
    // The water is slung between the two ends of the track.
    const [x0, x1] = [-0.51, n - 0.49]
    g.beginPath()
    g.moveTo(x0, 0.1)
    g.arcTo(x0, 0.49, x1, 0.49, 0.08)
    g.arcTo(x1, 0.49, x1, 0.1, 0.08)
    for (const [x, y] of [[x1, 0.1], [x1 - 0.1, 0.1], [x1 - 0.1, 0.32], [x0 + 0.1, 0.32], [x0 + 0.1, 0.1]]) g.lineTo(x, y)
    g.closePath()
    paint(g, p.b, p.ink, 0.045)
    curve(g, Array.from({ length: 6 * n - 1 }, (_, i): Pt => [-0.36 + (i * (n - 0.28)) / (6 * n - 2), i % 2 ? 0.42 : 0.45]))
    paint(g, null, p.pale, 0.03)
    rail(l, vine, [-0.5, 0], [-0.4, 0])
    rail(l, vine, [n - 0.6, 0], [n - 0.5, 0])
    at.forEach((when, i) => {
      const t = l.since(when)
      const down = t < 0.19 ? l.at(when + t).y - 0.03 : -0.05 * wobble(t - 0.19, 0.9, 2.5)
      const tilt = 0.1 * wobble(t, 1.1, 2.5)
      frame(g, i, 0.3 + Math.max(-0.02, down), tilt, () => {
        g.beginPath()
        g.moveTo(-0.44, -0.12)
        g.bezierCurveTo(-0.42, 0.06, -0.3, 0.08, -0.2, 0.08)
        g.lineTo(0.2, 0.08)
        g.bezierCurveTo(0.3, 0.08, 0.42, 0.06, 0.44, -0.12)
        g.bezierCurveTo(0.38, -0.06, 0.3, -0.055, 0.2, -0.055)
        g.lineTo(-0.2, -0.055)
        g.bezierCurveTo(-0.3, -0.055, -0.38, -0.06, -0.44, -0.12)
        g.closePath()
        paint(g, p.pale, p.ink, 0.04)
        for (const x of [-0.2, 0, 0.2]) line(g, p.ink, 0.026, [x, 0.0], [x * 0.8, 0.055])
      })
    })
  },
})

/** There is a plank in it that has been meaning to go for years. */
const bridge = contraption<{ on: number; off: number }>({
  name: 'the rope bridge', on: ALONG, weight: 1.5,
  clear: (on) => row(runOf(on), 1),
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path().to(-0.36, 0)
    const start = path.t
    const w = n - 0.28
    for (let i = 1; i <= 50; i++) { const u = i / 50; const [x, y] = [-0.36 + w * u, slack(u, n) + weigh(u, u, n) - BALL]; const v = 1.7 + 1.1 * Math.sin(Math.PI * u); path.in(x, y, Math.hypot(x - path.x, y - path.y) / v) }
    const off = path.t
    path.to(...exitOf(on))
    return { path, s: { on: start, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p, n } = l
    rail(l, vine, [-0.5, 0], [-0.4, 0])
    rail(l, vine, [n - 0.6, 0], [n - 0.5, 0])
    const w = n - 0.28
    const balls: number[] = []
    l.each(({ x }, age) => { if (age >= on && age <= off) balls.push((x + 0.36) / w) })
    const t = l.since(off)
    const deck = (u: number): number => slack(u, n) + Math.max(0, ...balls.map((b) => weigh(u, b, n))) - 0.13 * wobble(t, 1.1, 2.5) * Math.sin(Math.PI * u)
    const at = (u: number, up = 0): Pt => [-0.36 + w * u, deck(u) - up]
    const m = n * 5
    const fine = Array.from({ length: m * 2 + 1 }, (_, i) => i / (m * 2))
    // The hand rope, and what it hangs the rest by.
    line(g, p.pale, 0.034, ...fine.map((u): Pt => at(u, 0.5 - 0.1 * Math.sin(Math.PI * u))))
    const ties = Math.round(m / 2)
    for (let i = 1; i < ties; i++) line(g, p.pale, 0.024, at(i / ties, 0.5 - 0.1 * Math.sin((Math.PI * i) / ties)), at(i / ties))
    line(g, p.pale, 0.034, ...fine.map((u): Pt => at(u, -0.05)))
    const bad = Math.floor(m / 2) + 1
    for (let i = 0; i < m; i++) {
      const [a, b] = [at(i / m), at((i + 1) / m)]
      const turn = Math.atan2(b[1] - a[1], b[0] - a[0])
      // When the ball has gone over it.
      const f = (bad + 1.2) / m
      const s = l.since(on + (off - on) * f)
      const drop = i === bad ? 1.35 * (smooth(ramp01(s, 0, 0.16)) - smooth(ramp01(s, 0.6, 0.8))) + 0.25 * wobble(Math.max(0, s - 0.14), 0.45, 1.5) : 0
      frame(g, a[0], a[1], turn + drop, () => { rect(g, 0.012, 0.005, Math.hypot(b[0] - a[0], b[1] - a[1]) - 0.024, 0.085, p.c, p.ink, 0.03) })
    }
    // Each post is made fast to the end of the track that it is up against.
    for (const x of [-0.4, n - 0.6]) {
      rect(g, x - 0.05, -0.42, 0.1, 0.78, p.c, p.ink, 0.036)
      for (const y of [-0.47, 0.31]) { round(g, x - 0.08, y, 0.16, 0.09, 0.03); paint(g, p.c, p.ink, 0.036) }
      for (const y of [-0.06, 0, 0.06]) line(g, p.pale, 0.034, [x - 0.055, y + 0.015], [x + 0.055, y - 0.015])
    }
  },
})
/** How far down it hangs with nobody on it, and how much further with somebody at `b`. */
const slack = (u: number, n: number): number => BALL + 0.11 * n * 4 * u * (1 - u) * 0.5
const weigh = (u: number, b: number, n: number): number => {
  const v = Math.min(u / Math.max(b, 0.001), (1 - u) / Math.max(1 - b, 0.001), 1)
  // It goes round under the ball, and does not come to a point there.
  return ((0.13 * n + 0.1) * 4 * b * (1 - b) * (Math.hypot(1, 0.15) - Math.hypot(1 - v, 0.15))) / (Math.hypot(1, 0.15) - 0.15)
}

/* ------------------------------------------------------------------ up a step */

/** He is not very big yet, but he has the nose for it. */
const elephant = contraption<{ x: number; on: number }>({
  name: 'the little elephant', on: ['RURR', 'RRURR'], weight: 2.2,
  clear: corners,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().stop(x, 0).wait(0.1)
    const start = path.t
    path.along((f) => { const q = smooth(f); return [x - 0.12 * Math.sin(Math.PI * q), -q] }, 0.68, 24).to(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p } = l
    // What it stands on goes up to the end of the track.
    lank(g, p, p.b, 0.07, [[x - 0.4, 0.06], [x - 0.34, 0.38], [x - 0.08, 0.53], [x + 0.6, 0.535], [x + 1.46, 0.535]])
    rail(l, vine, [-0.5, 0], [x - 0.34, 0])
    rail(l, vine, [x + 0.3, -1], [l.at(1e9).x, -1])
    const t = l.since(on)
    const f = t < 0.68 ? smooth(t / 0.68) : 1 - smooth(ramp01(t, 0.92, 1.26))
    const flap = 0.3 * kick(t, 0.3, 0.9)
    frame(g, x, 0, 0, () => {
      const tail = 0.05 * Math.sin((TAU * l.tau) / l.T)
      lank(g, p, p.pale, 0.03, [[1.4, -0.02], [1.47, 0.12], [1.46 + tail, 0.26]])
      const leg = (lx: number) => round(g, lx - 0.085, 0.1, 0.17, 0.38, 0.05)
      for (const lx of [0.96, 1.32]) { leg(lx); paint(g, p.b, p.ink, 0.042) }
      whole(g, p, p.pale, 0.036, () => leg(0.86), () => leg(1.22), () => oval(g, 1.08, 0.02, 0.36, 0.27))
      // The trunk, under the ball all the way up.
      const at = (a: Pt, b: Pt): Pt => [a[0] + (b[0] - a[0]) * f - 0.12 * Math.sin(Math.PI * f) * (a[0] < 0.3 ? 1 : 0.4), a[1] + (b[1] - a[1]) * f]
      // Keep the tip low for the roll in, then curl it up behind the ball.
      const curl = t < 0.68 ? 1 : smooth(ramp01(l.until(on), 0.31, 0.08))
      const way = even([at([0.7, -0.06], [0.7, -0.14]), at([0.52, 0.2], [0.5, -0.38]), at([0.3, 0.34], [0.32, -0.6]), at([0.02, 0.285], [0.05, -0.715]), at([-0.19, 0.28 - 0.08 * curl], [-0.17, -0.79]), at([-0.27, 0.26 - 0.22 * curl], [-0.27, -0.94])])
      whole(g, p, p.pale, 0.036, () => taper(g, way, (q) => 0.26 - 0.17 * smooth(Math.min(1, q * 1.15)), 26, true), () => oval(g, 0.78, -0.13, 0.235, 0.235))
      // The tusk is let into the cheek, behind the trunk.
      const tip: Pt = [0.47, 0.17 - 0.1 * f]
      curve(g, [[0.69, -0.02], [0.59, 0.06], tip, [0.62, 0.16 - 0.02 * f], [0.75, 0.05]])
      paint(g, p.c, p.ink, 0.034)
      dot(g, 0.66, -0.17, 0.03, p.ink)
      frame(g, 0.92, -0.2, flap, () => {
        curve(g, [[-0.05, -0.12], [0.16, -0.16], [0.26, 0.04], [0.16, 0.26], [0, 0.2], [-0.07, 0.04]], true)
        paint(g, p.b, p.ink, 0.042)
      })
    })
  },
})

/** Touch it and it goes off. */
const balsam = contraption<{ x: number; on: number; off: number }>({
  name: 'the touch-me-not', scraps: 'both', on: UP, weight: 1.6,
  clear: corners,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().stop(x, 0)
    const start = path.t
    path.wait(0.52)
    const off = path.t
    path.hop(x + 0.46, -1, 0.46, 0.4).to(...exitOf(on))
    return { path, s: { x, on: start, off } }
  },
  draw(l, { x, on, off }) {
    const { g, pal: p } = l
    rail(l, vine, [x + 0.34, -1], [l.at(1e9).x, -1])
    lank(g, p, p.b, 0.055, [[x - 0.44, 0.1], [x - 0.42, 0.33], [x - 0.2, 0.43], [x - 0.04, 0.42], [x, seat(l, on, off).y + 0.03]])
    rail(l, vine, [-0.5, 0], [x - 0.4, 0])
    valves(l, x, on, off, [-1, 1], p.b)
  },
  over(l, { x, on, off }) { valves(l, x, on, off, [0], l.pal.pale) },
})
/** How far open it is, and where the foot of it is: up under a ball that is to come down on it. */
function seat(l: Live, on: number, off: number): { o: number; y: number } {
  const t = l.since(on)
  const d = off - on
  const o = t < d ? 1 - smooth(ramp01(t, 0.03, 0.17)) : smooth(ramp01(t, d, d + 0.06)) + 0.2 * wobble(Math.max(0, t - d - 0.05), 0.6, 2.5)
  return { o, y: 0.36 - 0.1 * o }
}
/** The pod is three pieces on one stalk. They are wound up when they are shut. */
function valves(l: Live, x: number, on: number, off: number, sides: number[], fill: string): void {
  const { g, pal: p } = l
  const t = l.since(on)
  const d = off - on
  const { o, y } = seat(l, on, off)
  const shake = t < d ? 0.035 * ramp01(t, 0.16, d) * Math.sin(t * 62) : 0
  frame(g, x, y, shake * 2.4, () => {
    // The near one comes up from hanging down in front, and is seen end on, on the way.
    const [half, mid] = [0.5 * o - 0.38, 0.47 * o - 0.36]
    const long = Math.hypot(half, 0.06) * Math.sign(half)
    const front = [mid - long, mid + long]
    for (const s of sides) {
      const mix = (a: Pt, b: Pt): Pt => [(a[0] + (b[0] - a[0]) * o) * (s || 1), a[1] + (b[1] - a[1]) * o]
      const way = s ? even([mix([0, 0.02], [0.03, 0.04]), mix([0.17, -0.12], [0.18, 0.09]), mix([0.24, -0.38], [0.33, 0.07]), mix([0.15, -0.62], [0.44, 0]), mix([0.02, -0.76], [0.47, -0.09])]) : (f: number): Pt => [0, front[0] + (front[1] - front[0]) * f]
      const fat = s ? 0.2 - 0.04 * o : 0.24 - 0.06 * o
      taper(g, way, (f) => 0.035 + fat * Math.sin(Math.PI * Math.min(1, f * 0.94 + 0.06)) ** 0.8, 20)
      paint(g, fill, p.ink, 0.04)
    }
  })
}

/* ------------------------------------------------------------------ down a step */

/** It was his river. He goes down, and what was on his head is left floating. */
const hippo = contraption<{ x: number; on: number; off: number }>({
  name: 'the hippopotamus', scraps: 'both', on: DOWN, weight: 2,
  clear: nooks,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().stop(x, 0).wait(0.12)
    const start = path.t
    path.in(x, 1.06, 0.62, 'inout').in(x + 0.04, 0.98, 0.12, 'inout').in(x + 0.12, 1, 0.1)
    const off = path.t
    path.to(...exitOf(on))
    return { path, s: { x, on: start, off } }
  },
  draw(l, { x, on, off }) {
    const { g, pal: p } = l
    rail(l, vine, [-0.5, 0], [x - 0.36, 0])
    rail(l, vine, [x + 0.36, 1], [l.at(1e9).x, 1])
    const t = l.since(on)
    const d = off - on
    const y = t < 0.62 ? l.at(on + t).y : 1.1 - 1.1 * smooth(ramp01(t, d + 0.16, d + 0.48)) - 0.06 * wobble(Math.max(0, t - d - 0.42), 0.4, 1.5)
    const ear = 0.5 * kick(l.since(on - 0.1), 0.06, 0.3)
    g.save()
    g.beginPath()
    g.rect(x - 0.5, -0.4, 1, 1.62)
    g.clip()
    frame(g, x, y + 0.2, 0, () => {
      for (const s of [-1, 1]) frame(g, s * 0.25, 0.08, s * (0.5 + ear), () => { oval(g, 0, -0.08, 0.065, 0.1); paint(g, p.a, p.ink, 0.042) })
      curve(g, [[-0.24, 0.02], [0, 0], [0.24, 0.02], [0.29, 0.2], [0.27, 0.44], [0.42, 0.62], [0.42, 0.9], [0.24, 1.04], [-0.24, 1.04], [-0.42, 0.9], [-0.42, 0.62], [-0.27, 0.44], [-0.29, 0.2]], true)
      paint(g, p.a, p.ink, 0.048)
      for (const s of [-1, 1]) {
        dot(g, s * 0.18, 0.22, 0.075, p.pale, p.ink, 0.036)
        dot(g, s * 0.18, 0.2, 0.034, p.ink)
        oval(g, s * 0.17, 0.64, 0.045, 0.062, s * 0.3)
        paint(g, p.ink)
      }
      curve(g, [[-0.33, 0.84], [0, 0.89], [0.33, 0.84]])
      paint(g, null, p.ink, 0.04)
    })
    g.restore()
  },
  over(l, { x, on, off }) {
    const { g, pal: p } = l
    const slop = 0.03 * wobble(l.since(on + 0.45), 1, 3) + 0.02 * wobble(l.since(off + 0.2), 0.6, 2)
    // It hangs by its rim from the track that goes on from it.
    curve(g, [[x - 0.5, 1.18], [x - 0.25, 1.2 + slop], [x, 1.2 - slop * 0.4], [x + 0.25, 1.2 + slop], [x + 0.5, 1.18]])
    g.lineTo(x + 0.44, 1.36)
    g.lineTo(x + 0.3, 1.47)
    g.lineTo(x - 0.3, 1.47)
    g.lineTo(x - 0.44, 1.36)
    g.closePath()
    paint(g, p.b, p.ink, 0.045)
    curve(g, [[x - 0.34, 1.29], [x - 0.17, 1.26], [x, 1.29], [x + 0.17, 1.26], [x + 0.34, 1.29]])
    paint(g, null, p.pale, 0.034)
  },
})

/** The tallest trees here drop these. They are in no hurry to be anywhere either. */
const seed = contraption<{ x: number; on: number; off: number }>({
  name: 'the winged seed', scraps: 'both', on: DOWN, weight: 1.6,
  clear: nooks,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().stop(x, 0).wait(0.06)
    const start = path.t
    path.along((f) => [x + 0.05 * Math.sin(TAU * f), f - 0.05 * Math.sin(TAU * f)], 0.7, 24)
    const off = path.t
    path.to(...exitOf(on))
    return { path, s: { x, on: start, off } }
  },
  draw(l, { x, on, off }) {
    const { g, pal: p } = l
    rail(l, vine, [-0.5, 0], [x - 0.25, 0])
    rail(l, vine, [x + 0.34, 1], [l.at(1e9).x, 1])
    const t = l.since(on)
    const d = off - on
    const b = l.at(on + Math.min(t, d))
    const back = smooth(ramp01(t, d + 0.03, d + 0.33))
    const [cx, cy] = [b.x + (x - b.x) * back, b.y * (1 - back)]
    // Whole turns to a ball, so that it is never caught out.
    const turn = (TAU * Math.round(l.T * 1.9) * l.tau) / l.T
    // Its arms are round the place before the ball is off the vine, and it rolls in between them.
    const hold = t < d ? 1 : 1 - smooth(ramp01(t, d, d + 0.08)) + smooth(1 - ramp01(l.until(on), 0.4, 0.66))
    frame(g, cx, cy, 0, () => {
      const blade = (o: number) => {
        const c = Math.cos(turn + o)
        const way = even([[0, -0.26], [0.18 * c, -0.33], [0.36 * c, -0.38], [0.5 * c, -0.39]])
        taper(g, way, (f) => 0.05 + 0.14 * Math.sin(Math.PI * Math.min(1, f * 0.9 + 0.05)) ** 0.7, 14)
        paint(g, o ? p.a : p.c, p.ink, 0.036)
      }
      const near = Math.sin(turn) > 0
      blade(near ? Math.PI : 0)
      blade(near ? 0 : Math.PI)
      for (const s of [-1, 1]) lank(g, p, p.pale, 0.03, [[0, -0.25], [s * (0.2 + 0.06 * (1 - hold)), -0.2 - 0.03 * (1 - hold)], [s * (0.225 + 0.1 * (1 - hold)), -0.04 - 0.14 * (1 - hold)]])
      oval(g, 0, -0.27, 0.115, 0.09)
      paint(g, p.pale, p.ink, 0.038)
    })
  },
})

/* ------------------------------------------------------------------ straight up */

/** They will get round to it. Then the one above will. */
const sloths = contraption<number[]>({
  name: 'the sloths', on: LIFT, weight: 1.5,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, 0.5)
    const at: number[] = []
    for (let i = 0; i < n; i++) {
      path.in(...palm(i, 0), i ? 0.16 : 0.1)
      at.push(path.t)
      path.along((f) => palm(i, smooth(f)), HEAVE, 18)
    }
    path.to(...exitOf(on))
    return { path, s: at }
  },
  draw(l, at) {
    const { g, pal: p, n } = l
    const fur = mixHex(p.pale, p.ink, 0.35)
    const claw = (...way: Pt[]) => { taper(g, even(way), (q) => 0.05 - 0.036 * q * q, 12); paint(g, null, p.ink, 0.06); paint(g, p.pale) }
    // Their post comes out of the one end of the track and goes in at the other.
    const start: Pt = l.first ? [0, 0.54] : [0.15, 0.53]
    const end: Pt = l.last ? [0, 0.46 - n] : [0.15, 0.47 - n]
    lank(g, p, p.b, 0.06, [start, [0.34, 0.5], [0.43, 0.38], ...Array.from({ length: 2 * n }, (_, i): Pt => [0.43, 0.2 - (i * (n - 0.6)) / (2 * n - 1)]), [0.43, 0.62 - n], [0.34, 0.5 - n], end])
    at.forEach((when, i) => {
      const t = l.since(when)
      const f = t < HEAVE ? smooth(t / HEAVE) : 1 - smooth(ramp01(t, HEAVE + 0.12, Math.min(l.T - 0.08, HEAVE + 1)))
      const [bx, by] = palm(i, f)
      frame(g, 0, -i, 0, () => {
        // The one arm is up past its head, and has the post by two hooks.
        for (const d of [0.08, 0]) claw([0.36, d - 0.37], [0.43, d - 0.4], [0.49, d - 0.38], [0.51, d - 0.32])
        lank(g, p, fur, 0.07, [[0.34, 0.04], [0.37, -0.16], [0.355, -0.33]])
        lank(g, p, fur, 0.075, [[0.32, 0.34], [0.45, 0.32], [0.46, 0.4]])
        oval(g, 0.31, 0.16, 0.14, 0.25, 0.1)
        paint(g, fur, p.ink, 0.042)
        // The other arm is long, and has another two, which go in under a ball.
        const s: Pt = [0.28, 0.04]
        const under = 0.6 + 0.75 * f
        const h: Pt = [bx + 0.245 * Math.cos(under), by + i + 0.245 * Math.sin(under)]
        const e = elbow(s, h, 0.24, 0.24, -1)
        const shut = (l.until(when) < 0.1 ? smooth(1 - l.until(when) / 0.1) : 0) + (t < HEAVE ? 1 : 1 - smooth(ramp01(t, HEAVE, HEAVE + 0.1)))
        // With nothing in them they are half open, and turned to where the ball is going to be.
        const w = Math.PI + 0.4 * Math.atan2(e[1] - h[1], e[0] - h[0]) + 0.6 * under
        for (const d of [1, 0]) {
          const hook = (k: number): Pt => {
            const [a, r] = [under + (0.75 + 0.35 * d) * k, 0.235 + 0.045 * d * k]
            const b = w - 0.35 - 0.6 * d + 0.6 * k
            const [x, y] = [h[0] + 0.18 * k * Math.cos(b), h[1] + 0.18 * k * Math.sin(b)]
            return [x + (bx + r * Math.cos(a) - x) * shut, y + (by + i + r * Math.sin(a) - y) * shut]
          }
          claw(h, hook(0.5), hook(1))
        }
        lank(g, p, fur, 0.08, [s, e, h])
        frame(g, 0.3 + 0.04 * f, -0.13 + 0.025 * f, -0.12 + 0.24 * f, () => {
          dot(g, 0, 0, 0.16, fur, p.ink, 0.04)
          oval(g, -0.03, 0.01, 0.118, 0.108)
          paint(g, p.pale)
          for (const d of [-1, 1]) { oval(g, -0.03 + d * 0.062, 0, 0.046, 0.027, d * 0.6); paint(g, p.ink) }
          oval(g, -0.03, 0.04, 0.024, 0.017)
          paint(g, p.ink)
        })
      })
    })
  },
})
const HEAVE = 0.46
const palm = (i: number, f: number): Pt => { const a = 0.68 * Math.PI + f * 0.64 * Math.PI; return [0.2 + 0.36 * Math.cos(a), 0.02 - i + 0.36 * Math.sin(a)] }

/** It feels about for something, and when it has got it, it winds itself up. */
const tendril = contraption<{ on: number; off: number }>({
  name: 'the tendril', on: ['UUU'], weight: 1.4,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, 0.5).stop(0, 0.08).wait(0.06)
    const start = path.t
    path.along((f) => [0.02 * Math.sin(TAU * 2 * f), 0.08 + (1.02 - n) * (1 - (1 - f) ** 2) * (0.4 + 0.6 * f)], 0.66, 30)
    const off = path.t
    path.to(...exitOf(on))
    return { path, s: { on: start, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p, n } = l
    const t = l.since(on)
    const d = off - on
    const top = 1.1 - n
    // It hangs down to the end of the track, has a ball as it comes off that, and goes up with it.
    const near = l.until(on)
    const down = Math.min(d + 0.4, l.T - 0.5)
    const y = t < d ? l.at(on + t).y : near < 0.36 ? l.at(on - near).y : top + (l.at(on - 0.36).y - top) * smooth(ramp01(t, d + 0.08, down)) + 0.05 * wobble(Math.max(0, t - down + 0.04), Math.min(0.4, l.T - 0.36 - down), 2)
    const curl = t < d ? 1 : 1 - smooth(ramp01(t, d + 0.02, d + 0.14)) + smooth(1 - ramp01(near, 0.34, 0.5))
    const root = 0.58 - n
    for (const [ink, w] of [[p.ink, 0.13], [p.b, 0.065]] as const) line(g, ink, w, [0.06, root - 0.02], [0.47, root - 0.02])
    leaf(g, p, 0.44, root, 2.1, 0.34, p.b)
    // As many turns as ever, closer and wider as it draws in.
    const foot = y - 0.08
    const long = foot - root
    const turns = 4
    const wide = 0.035 + 0.1 * Math.max(0, 1 - long / (n - 0.6))
    const coil: Pt[] = []
    for (let i = 0; i <= turns * 12; i++) { const f = i / (turns * 12); const ease = smooth(ramp01(f, 0, 0.08)) * smooth(ramp01(1 - f, 0, 0.22)); const a = f * turns * TAU; coil.push([0.3 + wide * ease * Math.sin(a), root + long * f + wide * 0.35 * ease * (1 - Math.cos(a))]) }
    const hook: Pt[] = [[0.3, y + 0.06], [0.27 + 0.03 * (1 - curl), y + 0.2], [0.13 + 0.16 * (1 - curl), y + 0.27 + 0.03 * (1 - curl)], [-0.05 + 0.32 * (1 - curl), y + 0.265 + 0.09 * (1 - curl)], [-0.21 + 0.44 * (1 - curl), y + 0.14 + 0.24 * (1 - curl)]]
    lank(g, p, p.pale, 0.045, [...coil, ...hook])
  },
})

/* ------------------------------------------------------------------ straight down */

/** Every leaf passes it on to the next. */
const cascade = contraption<number[]>({
  name: 'the cascade', on: FALL, weight: 1.4,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, -0.5)
    const hits: number[] = []
    for (let i = 0; i < n; i++) {
      const s = i % 2 ? -1 : 1
      path.hop(-s * 0.1, i - 0.03, i ? 0.27 : 0.24, 0.05)
      hits.push(path.t)
      path.in(-s * 0.04, i + 0.07, 0.08, 'out').in(s * 0.17, i + 0.32, 0.17, 'in')
    }
    path.to(0, n - 0.5, 1.8)
    return { path, s: hits }
  },
  draw(l, hits) {
    const { g, pal: p, n } = l
    // They grow on two stems, which leave the track above and come in to the one below.
    for (const s of [-1, 1]) lank(g, p, p.b, 0.05, [[s * 0.2, -0.48], [s * 0.38, -0.41], [s * 0.47, -0.2], ...Array.from({ length: 2 * n - 1 }, (_, i): Pt => [s * 0.47, i / 2]), [s * 0.47, n - 0.8], [s * 0.38, n - 0.59], [s * 0.2, n - 0.52]])
    hits.forEach((at, i) => {
      const s = i % 2 ? -1 : 1
      const t = l.since(at)
      const bend = t < 0.25 ? 0.62 * smooth(t / 0.25) : 0.62 * (1 - smooth(ramp01(t, 0.25, 0.42))) - 0.2 * wobble(Math.max(0, t - 0.36), 0.7, 2)
      frame(g, 0, i + 0.16, 0, () => leaf(g, p, -0.46, 0, 1.5 + bend, 0.88, i % 2 ? p.pale : p.c, 0.036), s, 1)
    })
  },
})

export const jungle: Realm = {
  id: 'jungle', school: 'Tropical screen prints',
  names: [['Orchid', 'Emerald', 'Cocoa', 'Mango', 'Kapok'], ['Canopy', 'Grove', 'Falls', 'Thicket', 'River']],
  pals: canopy,
  ring: { fill: '#ff6232', ink: '#071f26', lw: 0.054, bead: '#ffd55b', n: 7 },
  ball: (g, b, p) => glass(g, b, p.pale, 0.028, sliver('#a6e9fc')),
  track: track(vine),
  ground(g, p, rng) {
    // Cut out of three greens, one behind another, and none of it with veins in but the nearest. All of it is further
    // off than anything that a ball gets to, and has less of the green in it, and less of the ink.
    const back = { ...p, ink: mixHex(p.ground, p.ink, 0.5) }
    rect(g, 0, 0, W, H, mixHex(p.ground, p.b, 0.34))
    for (const [n, size, tint] of [[9, 3, 0.16], [8, 2.2, -0.24]] as const) for (let i = 0; i < n; i++) {
      frame(g, ((i + rng.range(0.2, 0.8)) * W) / n, H + rng.range(0.1, 0.5), rng.range(-0.45, 0.45), () => {
        curve(g, [[0, 0], [-0.19, -0.21], [-0.22, -0.59], [0, -1], [0.22, -0.49], [0.13, -0.15]], true)
        paint(g, mixHex(p.ground, tint > 0 ? p.b : p.ink, Math.abs(tint)))
      }, size * rng.range(0.85, 1.6))
    }
    for (let i = 0; i < 12; i++) {
      const x = rng.range(0, W)
      const d = rng.sign()
      leaf(g, back, x, d > 0 ? 7.18 : -0.2, (d < 0 ? Math.PI : 0) + rng.range(-0.88, 0.88), rng.range(0.7, 1.96), mixHex(p.ground, p.b, 0.55))
    }
  },
  kit: [
    contraption({
      name: 'the toucan', on: ['RRRRRR'], big: true, firm: true,
      clear: (on) => stage(on, -3, 0),
      make() {
        const path = new Path().to(0.11, 0)
        const toss = path.t
        path.hop(2.53, onBill(2.53, 0.67), 0.67, 0.72)
          .along((f) => {
            const x = 2.53 + 1.24 * f * (0.5 + f * 0.5)
            return [x, onBill(x, 0.67 + f * 0.58)]
          }, 0.58)
          .hop(4.25, 0, 0.4, 0.19).to(4.5, 0)
        return { path, s: toss }
      },
      draw(l, toss) {
        const { g, pal: p } = l
        const t = l.since(toss)
        const { x, y } = l.at(toss + Math.min(1.65, t) * (1 - smooth(ramp01(t, 1.65, 2))))
        const gape = smooth(ramp01(t, 0.07, 0.49)) - smooth(ramp01(t, 1.32, 1.85))
        // Its tail, what it sits on, which comes off the end of the track, and its toes over that.
        taper(g, (f) => [0.86 - 0.3 * f, -0.1 + 0.78 * f], (f) => 0.34 - 0.08 * f, 8)
        paint(g, p.ink)
        lank(g, p, p.b, 0.09, [[-0.06, 0.06], [0.06, 0.3], [0.3, 0.44], [0.9, 0.46], [1.5, 0.42]])
        for (const x of [0.8, 1.14]) for (const d of [-0.09, 0, 0.09]) lank(g, p, p.c, 0.045, [[x + d * 0.4, 0.22], [x + d, 0.36], [x + d * 1.1, 0.49]])
        oval(g, 1, -0.97, 0.98, 1.34, 0.28)
        paint(g, p.ink)
        // The bib tapers into the cheek behind the hinge, clear of the open bill.
        g.beginPath()
        g.moveTo(1.25, -1.66)
        g.bezierCurveTo(2.09, -1.19, 2.14, -0.63, 1.43, -0.63)
        g.bezierCurveTo(1.09, -0.63, 0.81, -1.03, 0.81, -1.51)
        g.closePath()
        paint(g, p.pale)
        dot(g, 1.18, -2.18, 1, p.ink)
        dot(g, 1.4, -2.11, 0.67, p.pale)
        frame(g, 1.79, -1.36, bill(t), () => {
          g.beginPath()
          g.moveTo(-0.06, 0)
          g.lineTo(2.04, 0)
          g.bezierCurveTo(1.87, 0.28, 0.52, 0.53, -0.06, 0.15)
          g.quadraticCurveTo(-0.18, 0.05, -0.06, 0)
          g.closePath()
          paint(g, p.a, p.ink, 0.051)
        })
        frame(g, 1.79, -1.49 - 0.4 * gape, -0.24 * gape, () => {
          curve(g, [[0, -0.95], [0.82, -1.21], [2.06, -1.05], [2.43, -0.54], [2.34, 0.16], [1.99, -0.19], [0, -0.04]], true)
          paint(g, p.c, p.ink, 0.057)
          curve(g, [[1.47, -1.12], [2.26, -0.91], [2.42, -0.27], [1.99, -0.19]], true)
          paint(g, p.a)
          for (let i = 0; i < 4; i++) line(g, p.a, 0.039, [0.27 + 0.17 * i, -0.26], [0.42 + 0.17 * i, -0.84])
        })
        eye(g, p, 1.29, -2.26, Math.atan2(y + 2.26, x - 1.29))
        for (let i = 0; i < 3; i++) leaf(g, p, 0.5 + i * 0.3, -1.27, -2.66 - i * 0.3 + 0.24 * kick(t, 0.28, 0.94), 1.36, p.b)
        rail(l, vine, [-0.5, 0], [0.11, 0])
        rail(l, vine, [4.18, 0], [4.5, 0])
        leaf(g, p, -0.42, 0.17, 2.05 - 0.91 * kick(l.since(toss - 0.06), 0.14, 0.59), 0.8, p.pale)
        leaf(g, p, 4.45, 0.17, -1.95 - 0.24 * wobble(l.since(toss + 1.65), 0.64, 1.6), 0.72, p.pale)
      },
    }),
    boa,
    chameleon,
    gibbon,
    ants,
    flytrap,
    pads,
    bridge,
    elephant,
    balsam,
    hippo,
    seed,
    sloths,
    tendril,
    cascade,
  ],
  props: [
    { w: 2, h: 1, max: 1, draw() {}, live(g, p, t) {
      for (const d of [-1, 1]) frame(g, 1, 0.5, 0, () => {
        for (const e of [-1, 1]) {
          oval(g, 0.42, e * 0.177, 0.45, 0.19, e * 0.32)
          paint(g, e < 0 ? p.a : p.c, p.ink, 0.052)
          dot(g, 0.61, e * 0.21, 0.081, p.ink)
        }
      }, d * (0.66 + 0.33 * Math.sin(t * 5)), 1)
      oval(g, 1, 0.52, 0.062, 0.32)
      paint(g, p.ink)
      dot(g, 1, 0.19, 0.075, p.ink)
      for (const d of [-1, 1]) { curve(g, [[1, 0.17], [1 + d * 0.06, 0.07], [1 + d * 0.15, 0.03]]); paint(g, null, p.ink, 0.024); dot(g, 1 + d * 0.15, 0.03, 0.022, p.ink) }
    } },
    { w: 1, h: 1, max: 1, draw() {}, live(g, p, t) {
      // No veins in it, or there is no telling which of them are legs.
      leaf(g, p, 0.19, 0.86, 0.71, 0.91, p.pale, 0.014, 0.05, 0)
      // Up the middle of it, round, and down again.
      const q = (t / 5) % 2
      const go = smooth(ramp01(q % 1, 0, 0.7))
      const turn = smooth(ramp01(q % 1, 0.7, 1))
      const up = 0.4 + 0.15 * (q < 1 ? go : 1 - go)
      frame(g, 0.19 + up * 0.652, 0.86 - up * 0.758, 0.71 + Math.PI * (Math.floor(q) + turn), () => {
        for (const d of [-1, 1]) for (const i of [-1, 0, 1]) { const step = 0.03 * Math.sin(20 * go * 0.9 + 12 * turn + (i + (d > 0 ? 1 : 0)) * Math.PI); line(g, p.ink, 0.024, [d * 0.08, i * 0.08], [d * 0.16, i * 0.11 + step], [d * 0.185, i * 0.13 + step * 1.5]) }
        dot(g, 0, -0.19, 0.068, p.ink)
        oval(g, 0, 0.01, 0.13, 0.19)
        paint(g, p.a, p.ink, 0.024)
        line(g, p.ink, 0.019, [0, 0.19], [0, -0.17])
        for (const d of [-1, 1]) dot(g, d * 0.066, 0.01, 0.034, p.ink)
      }, 0.86)
    } },
    { w: 1, h: 2, max: 1, draw(g, p) {
      for (let i = 0; i < 4; i++) leaf(g, p, 0.5, 0.8, (i - 1.5) * 0.34, 0.66, p.b)
      oval(g, 0.5, 1.25, 0.41, 0.66)
      paint(g, p.c, p.ink, 0.04)
      for (let i = 0; i < 5; i++) for (let j = -1; j <= 1; j++) dot(g, 0.48 + j * 0.19 + (i % 2) * 0.065, 0.89 + i * 0.18, 0.051, p.a)
    } },
    { w: 2, h: 2, max: 1, draw(g, p) {
      for (let i = 0; i < 5; i++) leaf(g, p, 1, 1.9, (i - 2) * 0.32, 1.82 - Math.abs(i - 2) * 0.18, i % 2 ? p.pale : p.b, 0.014, 0)
      line(g, p.ink, 0.045, [1, 1.9], [1, 1.96])
    } },
    { w: 1, h: 2, max: 1, draw(g, p) { leaf(g, p, 0.5, 1.96, 0, 1.71, p.b) }, live(g, p, t) { flower(g, p, 0.5, 0.54, Math.sin(t) * 0.21, 0.47) } },
    { w: 1, h: 1, max: 1, draw(g, p) { flower(g, p, 0.5, 0.5, 0, 0.39) } },
  ],
}
