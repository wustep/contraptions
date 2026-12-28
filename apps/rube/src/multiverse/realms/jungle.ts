import { H, W } from '../atlas'
import { taper } from '../figures'
import { BALL, Path, TAU, contraption, corners, curve, elbow, even, exitOf, frame, glass, kick, line, oval, paint, ramp01, rect, round, row, runOf, sliver, smooth, wobble, type G, type Live, type Pal, type Pt, type Realm } from '../kit'
import { ALONG, DOWN, FALL, LIFT, UP, around, dot, nooks, rail, shape, stage, stepAt, stripe, track, type Pen } from '../rides'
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
}
function leaf(g: G, p: Pal, x: number, y: number, a: number, h: number, fill: string): void {
  frame(g, x, y, a, () => {
    curve(g, [[0, 0], [-0.19, -0.21], [-0.22, -0.59], [0, -1], [0.22, -0.49], [0.13, -0.15]], true)
    paint(g, fill, p.ink, 0.014)
    line(g, p.ink, 0.018, [0, 0.05], [0, -0.9])
    for (let k = 0; k < 5; k++) for (const d of [-1, 1]) {
      const b = -0.15 - k * 0.13
      line(g, p.ink, 0.023, [0, b], [d * (0.19 - k * k * 0.005), b - 0.17])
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
      path.hide(x, y, d / 2.6)
    }
    const out = path.t
    path.to(...exitOf(on))
    return { path, s: { on: start, out, long } }
  },
  draw(l, { on, out, long }) {
    const { g, pal: p } = l
    rail(l, vine, [-0.5, 0], [-0.04, 0])
    rail(l, vine, [3.1, 1], [3.5, 1])
    const bough = (x: number) => { rect(g, x, -1.68, 3.5 - x, 0.24, p.ink); rect(g, x, -1.65, 3.5 - x, 0.05, p.b) }
    bough(-0.5)
    leaf(g, p, 0.2, -1.6, -0.5, 0.8, p.b)
    leaf(g, p, 3, -1.5, 2.5, 0.8, p.b)
    const inside: number[] = []
    for (let age = l.tau; age < out + 0.1; age += l.T) if (age > on - 0.1) inside.push((age - on) / (out - on))
    // The tail has a mind of its own once it is empty.
    const lash = 0.12 * wobble(l.since(out), 0.8, 2.5)
    const spine = (f: number): Pt => { const [x, y] = COIL(f); const e = smooth(ramp01(f, 0.84, 1)); return [x, y + lash * e] }
    const fat = (f: number) => (0.36 + 0.08 * Math.sin(Math.PI * f)) * (1 - 0.72 * smooth(ramp01(f, 0.6, 1)))
    const width = (f: number) => inside.reduce((w, u) => Math.max(w, fat(f) + (0.54 - fat(f)) * Math.exp(-((((f - u) * long) / 0.27) ** 2))), fat(f))
    taper(g, spine, width, 90)
    paint(g, p.b, p.ink, 0.055)
    for (let i = 1; i < 19; i++) {
      const f = i / 19.5
      const [[ax, ay], [bx, by]] = [spine(f - 0.01), spine(f + 0.01)]
      frame(g, ...spine(f), Math.atan2(by - ay, bx - ax), () => shape(g, p.pale, [-0.09, 0], [0, -width(f) * 0.27], [0.09, 0], [0, width(f) * 0.27]))
    }
    // Up this side of the bough and down the other.
    g.save()
    g.beginPath()
    g.rect(1.74, -1.8, 2, 0.5)
    g.clip()
    bough(1.7)
    g.restore()
  },
  over(l, { on }) {
    const { g, pal: p } = l
    const wide = smooth(1 - ramp01(l.until(on), 0.12, 0.56)) * (l.until(on) < 0.6 ? 1 : 0) + (l.since(on) < 0.12 ? 1 - smooth(l.since(on) / 0.12) : 0)
    const gape = 0.62 * Math.min(1, wide)
    frame(g, 0.62, 0, 0, () => {
      const out = 0.2 * smooth(Math.max(0, Math.sin(l.clock * 2.4))) * (1 - Math.min(1, wide))
      if (out > 0.01) { line(g, p.a, 0.035, [-0.5, 0.03], [-0.52 - out, 0.03]); for (const s of [-1, 1]) line(g, p.a, 0.026, [-0.52 - out, 0.03], [-0.6 - out, 0.03 + s * 0.05]) }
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
const COIL = even([[0.52, 0], [0.92, -0.06], [1.16, -0.42], [1.2, -1.1], [1.36, -1.78], [1.72, -2.06], [2.06, -1.76], [2.14, -1.06], [2.06, -0.28], [1.98, 0.42], [2.2, 0.88], [2.64, 0.96], [3.06, 1]])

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
    // The tail goes round behind the vine to hang on with.
    lank(g, p, p.b, 0.15, [[3.16, -1.72], [3.31, -1.34], [3.27, -0.8], [2.98, -0.56], [2.78, -0.78], [2.92, -0.94]])
    rail(l, vine, [-0.5, 0], [-0.1, 0])
    rail(l, vine, [1.5, -1], [3.5, -1])
    const breath = 0.02 * Math.sin((TAU * l.tau) / l.T)
    for (const [x, d] of [[2.98, 0.1], [2.34, -0.1]]) lank(g, p, p.b, 0.12, [[x, -1.66], [x + d * 1.4, -1.36], [x + d * 0.3, -1.12]])
    curve(g, [[1.94, -1.62], [2.2, -2.08], [2.72, -2.26 - breath], [3.2, -2.02], [3.36, -1.66], [2.98, -1.42 + breath], [2.3, -1.4]], true)
    paint(g, p.b, p.ink, 0.055)
    for (let i = 0; i < 4; i++) { const x = 2.4 + i * 0.22; curve(g, [[x - 0.04, -2.02 + i * 0.02], [x + 0.04, -1.8], [x - 0.02, -1.6]]); paint(g, null, p.pale, 0.075) }
    // The helmet and the jaw.
    curve(g, [[1.4, -1.52], [1.5, -1.76], [1.84, -2], [2.3, -2.36], [2.32, -1.84], [2.14, -1.44], [1.74, -1.36]], true)
    paint(g, p.b, p.ink, 0.055)
    const b = l.at(go + Math.min(t, off - go))
    const wide = smooth(1 - ramp01(l.until(go), 0.04, 0.2)) + (t < off - go + 0.12 ? 1 : 0)
    line(g, p.ink, 0.045, [1.42, -1.5], [1.92, -1.55 + 0.03 * wide])
    const look = t < off - go + 0.6 ? l.at(go + t) : l.at(Math.max(0, go - l.until(go)))
    dot(g, 1.86, -1.76, 0.19, p.pale, p.ink, 0.045)
    frame(g, 1.86, -1.76, Math.atan2(look.y + 1.76, look.x - 1.86), () => dot(g, 0.08, 0, 0.075, p.ink))
    // Out in no time at all, and in again with the ball on the end of it.
    const reach = t < off - go ? 1 : l.until(go) < 0.13 ? smooth(1 - ramp01(l.until(go), 0.02, 0.13)) : 1 - smooth(ramp01(t, off - go, off - go + 0.1))
    if (reach > 0.02) {
      const lip: Pt = [1.52, -1.48]
      const far: Pt = t < off - go + 0.2 ? [b.x, b.y] : [0, 0]
      const d = Math.hypot(lip[0] - far[0], lip[1] - far[1])
      const tip: Pt = [lip[0] + (far[0] - lip[0]) * reach * (1 - 0.2 / d), lip[1] + (far[1] - lip[1]) * reach * (1 - 0.2 / d)]
      const mid: Pt = [(lip[0] + tip[0]) / 2, (lip[1] + tip[1]) / 2 + 0.05]
      lank(g, p, p.a, 0.085, [lip, mid, tip])
      dot(g, ...tip, 0.12, p.a, p.ink, 0.04)
    }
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
    rail(l, vine, [-0.5, 0], [0.12, 0])
    rail(l, vine, [3.88, 0], [4.5, 0])
    rect(g, 0.5, -2.46, 3, 0.2, p.ink)
    rect(g, 0.5, -2.43, 3, 0.045, p.b)
    for (const [x, a] of [[0.62, -1.9], [3.3, 2.1], [2.7, 0.9 + Math.PI / 2]]) leaf(g, p, x, -2.34, a, 0.62, p.b)
    const t = l.since(start)
    const f = t < SWUNG ? (1 - Math.cos((Math.PI * t) / SWUNG)) / 2 : (1 + Math.cos(Math.PI * ramp01(t, SWUNG, l.T))) / 2
    const way = t < SWUNG ? Math.sin((Math.PI * t) / SWUNG) : -Math.sin(Math.PI * ramp01(t, SWUNG, l.T))
    const [bx, by] = grasp(f)
    const a = HANG.a * (2 * f - 1) * 0.92
    const up = 0.98 - 0.14 * Math.sin(Math.PI * f)
    const s: Pt = [HANG.x + up * Math.sin(a), HANG.y + up * Math.cos(a)]
    const hold: Pt = [HANG.x, HANG.y - 0.1]
    const fur = p.c
    const side = 1 - 2 * f
    const seat: Pt = [s[0] + 0.44 * Math.sin(a * 0.5) - 0.1 * way, s[1] + 0.48]
    // The legs trail, and are drawn up.
    for (const d of [-0.07, 0.09]) lank(g, p, fur, 0.1, [seat, [seat[0] + 0.24 * side + d, seat[1] + 0.04 + d], [seat[0] + 0.1 * side + d - 0.16 * way, seat[1] + 0.27 + d * 0.5]])
    lank(g, p, fur, 0.115, [s, [(s[0] + hold[0]) / 2 + 0.07 * Math.cos(a), (s[1] + hold[1]) / 2 - 0.07 * Math.sin(a)], hold])
    lank(g, p, fur, 0.4, [[s[0] + 0.02, s[1] + 0.08], [(s[0] + seat[0]) / 2 + 0.03, (s[1] + seat[1]) / 2 + 0.03], seat])
    const grip: Pt = [bx + (s[0] - bx) * 0.12, by - 0.16]
    const e = elbow(s, grip, 0.81, 0.81, 1)
    for (const [ink, w] of [[p.ink, 0.185], [fur, 0.115]] as const) line(g, ink, w, s, e, grip)
    const face = 0.05 * way
    frame(g, s[0] - 0.02 + face, s[1] - 0.15, a * 0.3, () => {
      for (const d of [-1, 1]) dot(g, d * 0.2 - face, 0.01, 0.06, fur, p.ink, 0.035)
      dot(g, 0, 0, 0.215, fur, p.ink, 0.042)
      oval(g, face, 0.035, 0.145, 0.13)
      paint(g, p.pale)
      for (const d of [-1, 1]) dot(g, face * 1.4 + d * 0.06, 0.005, 0.026, p.ink)
      curve(g, [[face * 1.4 - 0.05, 0.09], [face * 1.4, 0.11], [face * 1.4 + 0.05, 0.09]])
      paint(g, null, p.ink, 0.025)
    })
    for (const d of [-0.05, 0.05]) line(g, p.ink, 0.07, [hold[0] + d, hold[1] + 0.02], [hold[0] + d, hold[1] - 0.12])
    // Long fingers, either side of it.
    const q = Math.atan2(s[1] - by, s[0] - bx)
    for (const d of [-0.75, 0.75]) line(g, p.ink, 0.06, grip, [bx + 0.23 * Math.cos(q + d), by + 0.23 * Math.sin(q + d)])
  },
})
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
    rail(l, vine, [-0.5, 0], [-0.36, 0])
    rail(l, vine, [n - 0.64, 0], [n - 0.5, 0])
    const [x0, x1, y] = [-0.25, n - 0.75, 0.45]
    for (const [ink, w] of [[p.ink, 0.15], [p.b, 0.08]] as const) line(g, ink, w, [x0, y + 0.17], [x1, y + 0.17])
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
      frame(g, x, y, 0, () => ant(g, p, x * 9, job === 0 ? -1 : job === m - 1 ? 1 : 0))
    }
    g.restore()
    for (const x of [x0, x1]) leaf(g, p, x, 1.36, 0, 1.24, p.b)
  },
})
const MARCH = 1.2
/** One of them, on its feet: with a piece of leaf, or with a hand to a ball that is that way of it. */
function ant(g: G, p: Pal, step: number, to: -1 | 0 | 1): void {
  for (const i of [-1, 0, 1]) { const q = 0.05 * Math.sin(step + i * 2.1); line(g, p.ink, 0.028, [i * 0.05, 0.02], [i * 0.1 + q * 0.5, 0.0], [i * 0.11 + q, 0.1]) }
  if (!to) {
    line(g, p.ink, 0.034, [0.12, -0.04], [0.1, -0.16])
    frame(g, 0.1, -0.1, -1.15, () => { curve(g, [[0, 0], [-0.1, -0.1], [-0.09, -0.28], [0.04, -0.34], [0.13, -0.2], [0.09, -0.04]], true); paint(g, p.pale, p.ink, 0.034); line(g, p.ink, 0.024, [0.02, -0.03], [0.02, -0.27]) })
  } else line(g, p.ink, 0.036, [0.1 * to + 0.02, -0.03], [to * 0.17, -0.13], [to * 0.13, -0.22])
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
    rail(l, vine, [-0.5, 0], [-0.3, 0])
    rail(l, vine, [n - 0.7, 0], [n - 0.5, 0])
    const root: Pt = [(n - 1) / 2, 0.47]
    const { x, y, a } = trap(l, on, off)
    for (const s of [-1, 1]) leaf(g, p, root[0], root[1] - 0.02, s * 1.32, 0.62, p.b)
    const neck: Pt = [x - 0.33 * Math.cos(a), y - 0.33 * Math.sin(a)]
    lank(g, p, p.b, 0.1, [root, [root[0] + (neck[0] - root[0]) * 0.25, (root[1] + neck[1]) / 2 - 0.06], neck])
  },
  over(l, { on, off }) {
    const { g, pal: p } = l
    const { x, y, a, gape } = trap(l, on, off)
    frame(g, x, y, a, () => {
      for (const s of [-1, 1]) frame(g, -0.31, 0, s * gape, () => {
        // Teeth first, so that they go behind the lip they come out of.
        for (let i = 0; i < 5; i++) line(g, p.pale, 0.038, [0.14 + i * 0.12, s * 0.02], [0.17 + i * 0.125, -s * 0.13])
        g.beginPath()
        g.moveTo(-0.03, 0)
        g.bezierCurveTo(0, s * 0.4, 0.62, s * 0.42, 0.68, 0)
        g.closePath()
        paint(g, p.b, p.ink, 0.045)
        g.beginPath()
        g.moveTo(0.06, s * 0.02)
        g.bezierCurveTo(0.1, s * 0.2, 0.54, s * 0.2, 0.6, s * 0.02)
        g.closePath()
        paint(g, p.a)
      }, 1, 1)
    })
  },
})
/** Where a ball in it is, from the one side to the other. */
const nod = (f: number, far: number): Pt => [(far / 2) * (1 - Math.cos(Math.PI * f)), -(0.42 + 0.14 * far) * Math.sin(Math.PI * f)]
function trap(l: Live, on: number, off: number): { x: number; y: number; a: number; gape: number } {
  const t = l.since(on)
  const d = off - on
  const back = smooth(ramp01(t, d + 0.3, l.T - 0.58))
  const f = t < d ? smooth(t / d) : 1 - back
  const [x, y] = nod(f, l.n - 1)
  const shut = smooth(1 - ramp01(l.until(on), 0.16, 0.25)) * (l.until(on) < 0.26 ? 1 : 0) + (t < d ? 1 : 1 - smooth(ramp01(t, d, d + 0.1)))
  const chew = t < d ? 0.07 * Math.sin((t / d) * TAU * 2) ** 2 : 0
  return { x, y, a: Math.PI * (1 + f), gape: 0.75 * (1 - Math.min(1, shut)) + chew }
}

/** They will take the weight of a small child, for a moment at a time. */
const pads = contraption<number[]>({
  name: 'the lily pads', on: ALONG, weight: 1.4,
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
    round(g, -0.47, 0.3, n - 0.06, 0.2, 0.09)
    paint(g, p.ink)
    at.forEach((when, i) => {
      const t = l.since(when)
      const down = t < 0.19 ? l.at(when + t).y - 0.03 : -0.05 * wobble(t - 0.19, 0.9, 2.5)
      const tilt = 0.1 * wobble(t, 1.1, 2.5)
      const spread = ramp01(t, 0.02, 0.7)
      // What it does to the water.
      if (spread > 0 && spread < 1) for (const s of [-1, 1]) line(g, p.pale, 0.03 * (1 - spread), [i + s * (0.38 + 0.08 * spread), 0.4], [i + s * (0.42 + 0.12 * spread), 0.4])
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
        paint(g, i % 2 ? p.b : p.pale, p.ink, 0.04)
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
    for (let i = 1; i < m; i += 2) line(g, p.pale, 0.024, at((i + 0.5) / m, 0.5 - 0.1 * Math.sin(Math.PI * ((i + 0.5) / m))), at((i + 0.5) / m))
    line(g, p.pale, 0.034, ...fine.map((u): Pt => at(u, -0.05)))
    const bad = Math.floor(m / 2) + 1
    for (let i = 0; i < m; i++) {
      const [a, b] = [at(i / m), at((i + 1) / m)]
      const turn = Math.atan2(b[1] - a[1], b[0] - a[0])
      // When the ball has gone over it.
      const f = (bad + 1.2) / m
      const s = l.since(on + (off - on) * f)
      const drop = i === bad ? 1.35 * (smooth(ramp01(s, 0, 0.16)) - smooth(ramp01(s, 0.6, 0.8))) + 0.25 * wobble(Math.max(0, s - 0.14), 0.45, 1.5) : 0
      frame(g, a[0], a[1], turn + drop, () => { rect(g, 0.012, 0.005, w / m - 0.024, 0.085, p.c, p.ink, 0.03) })
    }
    for (const x of [-0.4, n - 0.6]) { rect(g, x - 0.05, -0.42, 0.1, 1.1, p.c, p.ink, 0.036); round(g, x - 0.08, -0.47, 0.16, 0.09, 0.03); paint(g, p.c, p.ink, 0.036) }
  },
})
/** How far down it hangs with nobody on it, and how much further with somebody at `b`. */
const slack = (u: number, n: number): number => BALL + 0.11 * n * 4 * u * (1 - u) * 0.5
const weigh = (u: number, b: number, n: number): number => (0.13 * n + 0.1) * 4 * b * (1 - b) * Math.min(u / Math.max(b, 0.001), (1 - u) / Math.max(1 - b, 0.001), 1)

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
    rail(l, vine, [-0.5, 0], [x - 0.34, 0])
    rail(l, vine, [x + 0.3, -1], [l.at(1e9).x, -1])
    const t = l.since(on)
    const f = t < 0.68 ? smooth(t / 0.68) : 1 - smooth(ramp01(t, 0.92, 1.26))
    const flap = 0.3 * kick(t, 0.3, 0.9)
    frame(g, x, 0, 0, () => {
      const tail = 0.05 * Math.sin((TAU * l.tau) / l.T)
      lank(g, p, p.pale, 0.03, [[1.4, -0.02], [1.47, 0.12], [1.46 + tail, 0.26]])
      for (const [lx, back] of [[0.96, true], [1.32, true], [0.86, false], [1.22, false]] as const) { round(g, lx - 0.085, 0.1, 0.17, 0.38, 0.05); paint(g, back ? p.b : p.pale, p.ink, 0.042) }
      oval(g, 1.08, 0.02, 0.37, 0.28)
      paint(g, p.pale, p.ink, 0.045)
      rect(g, 0.79, 0.12, 0.12, 0.16, p.pale)
      rect(g, 1.155, 0.12, 0.12, 0.16, p.pale)
      // The trunk, under the ball all the way up.
      const at = (a: Pt, b: Pt): Pt => [a[0] + (b[0] - a[0]) * f - 0.12 * Math.sin(Math.PI * f) * (a[0] < 0.3 ? 1 : 0.4), a[1] + (b[1] - a[1]) * f]
      const way = even([at([0.7, -0.06], [0.7, -0.14]), at([0.52, 0.2], [0.5, -0.38]), at([0.3, 0.34], [0.32, -0.6]), at([0.02, 0.285], [0.05, -0.715]), at([-0.19, 0.2], [-0.17, -0.79]), at([-0.27, 0.04], [-0.27, -0.94])])
      taper(g, way, (q) => 0.27 - 0.17 * smooth(Math.min(1, q * 1.15)), 26, true)
      paint(g, p.pale, p.ink, 0.045)
      dot(g, 0.78, -0.13, 0.245, p.pale, p.ink, 0.045)
      // No line where the one runs into the other.
      const [ax, ay] = way(0.14)
      line(g, p.pale, 0.2, [0.74, -0.1], [ax, ay])
      shape(g, p.c, [0.62, 0.05], [0.7, 0.09], [0.5, 0.2 - 0.12 * f])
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
  name: 'the touch-me-not', on: UP, weight: 1.6,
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
    rail(l, vine, [-0.5, 0], [x - 0.4, 0])
    rail(l, vine, [x + 0.34, -1], [l.at(1e9).x, -1])
    lank(g, p, p.b, 0.08, [[x + 0.02, 0.48], [x, 0.36]])
    valves(l, x, on, off, [-1, 1], p.b)
  },
  over(l, { x, on, off }) { valves(l, x, on, off, [0], l.pal.pale) },
})
/** The pod is three pieces on one stalk. They are wound up when they are shut. */
function valves(l: Live, x: number, on: number, off: number, sides: number[], fill: string): void {
  const { g, pal: p } = l
  const t = l.since(on)
  const d = off - on
  const o = t < d ? 1 - smooth(ramp01(t, 0.03, 0.17)) : smooth(ramp01(t, d, d + 0.06)) + 0.2 * wobble(Math.max(0, t - d - 0.05), 0.6, 2.5)
  const shake = t < d ? 0.035 * ramp01(t, 0.16, d) * Math.sin(t * 62) : 0
  frame(g, x, 0.36, shake * 2.4, () => {
    for (const s of sides) {
      const mix = (a: Pt, b: Pt): Pt => [(a[0] + (b[0] - a[0]) * o) * (s || 1), a[1] + (b[1] - a[1]) * o]
      const way = s ? even([[0, 0.02], mix([0.17, -0.12], [0.18, 0.09]), mix([0.24, -0.38], [0.36, 0.04]), mix([0.15, -0.62], [0.45, -0.09]), mix([0.02, -0.76], [0.38, -0.17])]) : even([[0, 0.02], [0, 0.02 - 0.2 * (1 - o) + 0.03 * o], [0, -0.4 * (1 - o) + 0.07 * o], [0, -0.74 * (1 - o) + 0.1 * o]])
      const fat = s ? 0.2 : 0.24
      taper(g, way, (f) => 0.035 + fat * Math.sin(Math.PI * Math.min(1, f * 0.94 + 0.06)) ** 0.8, 20)
      paint(g, fill, p.ink, 0.04)
    }
  })
}

/* ------------------------------------------------------------------ down a step */

/** It was his river. He goes down, and what was on his head is left floating. */
const hippo = contraption<{ x: number; on: number; off: number }>({
  name: 'the hippopotamus', on: DOWN, weight: 2,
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
    rail(l, vine, [x + 0.42, 1], [l.at(1e9).x, 1])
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
    curve(g, [[x - 0.5, 1.2], [x - 0.25, 1.2 + slop], [x, 1.2 - slop * 0.4], [x + 0.25, 1.2 + slop], [x + 0.5, 1.2]])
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
  name: 'the winged seed', on: DOWN, weight: 1.6,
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
    rail(l, vine, [-0.5, 0], [x - 0.3, 0])
    rail(l, vine, [x + 0.34, 1], [l.at(1e9).x, 1])
    const t = l.since(on)
    const d = off - on
    const b = l.at(on + Math.min(t, d))
    const back = smooth(ramp01(t, d + 0.03, d + 0.33))
    const [cx, cy] = [b.x + (x - b.x) * back, b.y * (1 - back)]
    // Whole turns to a ball, so that it is never caught out.
    const turn = (TAU * Math.round(l.T * 1.9) * l.tau) / l.T
    const hold = t < d ? 1 : 1 - smooth(ramp01(t, d, d + 0.08)) + smooth(ramp01(t, l.T - 0.05, l.T))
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
    for (const [ink, w] of [[p.ink, 0.13], [p.b, 0.065]] as const) { g.save(); g.lineCap = 'butt'; line(g, ink, w, [0.43, 0.5], [0.43, 0.5 - n]); g.restore() }
    at.forEach((when, i) => {
      const t = l.since(when)
      const f = t < HEAVE ? smooth(t / HEAVE) : 1 - smooth(ramp01(t, HEAVE + 0.12, Math.min(l.T - 0.08, HEAVE + 1)))
      const [bx, by] = palm(i, f)
      frame(g, 0, -i, 0, () => {
        lank(g, p, p.pale, 0.075, [[0.32, 0.34], [0.45, 0.32], [0.46, 0.4]])
        oval(g, 0.31, 0.16, 0.14, 0.25, 0.1)
        paint(g, p.pale, p.ink, 0.042)
        // A long arm, and three hooks to it.
        const s: Pt = [0.28, 0.04]
        const h: Pt = [bx + 0.16, by + i + 0.1 * (1 - 2 * f)]
        const e = elbow(s, h, 0.26, 0.26, -1)
        lank(g, p, p.pale, 0.08, [s, e, h])
        for (const d of [-0.05, 0.02, 0.09]) line(g, p.ink, 0.024, h, [bx + 0.03 + d, by + i + 0.215])
        frame(g, 0.3, -0.13, -0.12 + 0.24 * f, () => {
          dot(g, 0, 0, 0.16, p.pale, p.ink, 0.04)
          for (const d of [-1, 1]) { oval(g, -0.03 + d * 0.072, 0.01, 0.055, 0.036, d * 0.55); paint(g, p.ink) }
          oval(g, -0.03, 0.05, 0.028, 0.02)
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
    const y = t < d ? l.at(on + t).y : top + (0.08 - top) * smooth(ramp01(t, d + 0.1, d + 0.4)) + 0.06 * wobble(Math.max(0, t - d - 0.36), 0.4, 2)
    const curl = t < d ? 1 : 1 - smooth(ramp01(t, d + 0.02, d + 0.14)) + (l.until(on) < 0.14 ? smooth(1 - ramp01(l.until(on), 0.02, 0.14)) : 0)
    const root = 0.58 - n
    for (const [ink, w] of [[p.ink, 0.13], [p.b, 0.065]] as const) line(g, ink, w, [0.06, root - 0.02], [0.47, root - 0.02])
    leaf(g, p, 0.44, root, 2.1, 0.34, p.b)
    // As many turns as ever, closer and wider as it draws in.
    const foot = y - 0.08
    const long = foot - root
    const turns = 4
    const wide = 0.035 + 0.1 * (1 - long / (n - 0.6))
    const coil: Pt[] = []
    for (let i = 0; i <= turns * 12; i++) { const f = i / (turns * 12); const ease = smooth(ramp01(f, 0, 0.08)) * smooth(ramp01(1 - f, 0, 0.08)); const a = f * turns * TAU; coil.push([0.3 + wide * ease * Math.sin(a), root + long * f + wide * 0.35 * ease * (1 - Math.cos(a))]) }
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
    const { g, pal: p } = l
    hits.forEach((at, i) => {
      const s = i % 2 ? -1 : 1
      const t = l.since(at)
      const bend = t < 0.25 ? 0.62 * smooth(t / 0.25) : 0.62 * (1 - smooth(ramp01(t, 0.25, 0.42))) - 0.2 * wobble(Math.max(0, t - 0.36), 0.7, 2)
      frame(g, 0, i + 0.16, 0, () => leaf(g, p, -0.5, 0, 1.5 + bend, 0.92, i % 2 ? p.pale : p.c), s, 1)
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
    // Cut out of three greens, one behind another, and none of it with veins in but the nearest.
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
      leaf(g, p, x, d > 0 ? 7.18 : -0.2, (d < 0 ? Math.PI : 0) + rng.range(-0.88, 0.88), rng.range(0.7, 1.96), p.b)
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
        oval(g, 1, -0.97, 0.98, 1.34, 0.28)
        paint(g, p.ink)
        oval(g, 1.43, -1.51, 0.62, 0.88)
        paint(g, p.pale)
        dot(g, 1.18, -2.18, 1, p.ink)
        dot(g, 1.4, -2.11, 0.67, p.pale)
        frame(g, 1.79, -1.36, bill(t), () => {
          g.beginPath()
          g.moveTo(-0.08, 0)
          g.lineTo(2.04, 0)
          g.bezierCurveTo(1.87, 0.28, 0.52, 0.53, -0.08, 0)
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
        leaf(g, p, -0.42, 0.29, 1.54 - 0.91 * kick(t, 0.14, 0.59), 0.92, p.pale)
        leaf(g, p, 4.45, 0.29, -1.43 - 0.24 * wobble(l.since(toss + 1.65), 0.64, 1.6), 0.72, p.pale)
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
      oval(g, 1, 0.5, 0.062, 0.34)
      paint(g, p.ink)
    } },
    { w: 1, h: 1, max: 1, draw() {}, live(g, p, t) {
      leaf(g, p, 0.19, 0.86, 0.71, 0.91, p.pale)
      frame(g, 0.47, 0.51 + 0.19 * Math.sin(t), 0.69, () => {
        oval(g, 0, 0, 0.15, 0.23)
        paint(g, p.a, p.ink, 0.024)
        line(g, p.ink, 0.019, [0, 0.21], [0, -0.21])
        for (const d of [-1, 1]) dot(g, d * 0.073, 0, 0.036, p.ink)
      })
    } },
    { w: 1, h: 2, max: 1, draw(g, p) {
      for (let i = 0; i < 4; i++) leaf(g, p, 0.5, 0.8, (i - 1.5) * 0.34, 0.82, p.b)
      oval(g, 0.5, 1.25, 0.41, 0.66)
      paint(g, p.c, p.ink, 0.04)
      for (let i = 0; i < 5; i++) for (let j = -1; j <= 1; j++) dot(g, 0.48 + j * 0.19 + (i % 2) * 0.065, 0.89 + i * 0.18, 0.051, p.a)
    } },
    { w: 2, h: 2, max: 1, draw(g, p) { for (let i = 0; i < 5; i++) leaf(g, p, 1, 1.9, (i - 2) * 0.32, 1.82 - Math.abs(i - 2) * 0.18, i % 2 ? p.b : p.pale) } },
    { w: 1, h: 2, draw(g, p) { leaf(g, p, 0.5, 1.96, 0, 1.71, p.b) }, live(g, p, t) { flower(g, p, 0.5, 0.54, Math.sin(t) * 0.21, 0.47) } },
    { w: 1, h: 1, draw(g, p) { flower(g, p, 0.5, 0.5, 0, 0.39) } },
  ],
}
