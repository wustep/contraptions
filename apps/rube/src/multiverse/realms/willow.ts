import { H, W } from '../atlas'
import { facing, person, stride, taper } from '../figures'
import { BALL, Path, TAU, contraption, corners, curve, even, exitOf, frame, glass, kick, line, oval, paint, poly, ramp01, rect, row, runOf, sliver, smooth, wobble, type G, type Pal, type Pt, type Realm } from '../kit'
import { ALONG, DOWN, FALL, LIFT, around, dot, hand, nooks, rail, shape, stage, stepAt, stripe, track, type Pen } from '../rides'
import { bucketWheel } from '../works'

// Underglaze. Bleeding cobalt, reserved whites and the bands of decoration round the foot of a bowl.
const brush: Pen = (g, p) => {
  stripe(g, p.ink, 0.42)
  stripe(g, p.pale, 0.376)
  stripe(g, p.a, 0.3, 0.026, 0.12)
  stripe(g, p.pale, 0.215)
}
function blossom(g: G, p: Pal, x: number, y: number, r: number, a: number): void {
  frame(g, x, y, a, () => {
    around(g, 0, 0, 5, 0, () => {
      oval(g, 0.5, 0, 0.47, 0.37)
      paint(g, p.pale, p.a, 0.1)
      line(g, p.b, 0.085, [0, 0], [0.65, 0])
    })
    dot(g, 0, 0, 0.26, p.ink)
  }, r)
}
function bowl(g: G, p: Pal, x: number, y: number, r: number): void {
  frame(g, x, y, 0, () => {
    g.beginPath()
    g.ellipse(0, 0, 1, 0.77, 0, 0, Math.PI)
    g.closePath()
    paint(g, p.pale, p.ink, 0.072)
    rect(g, -0.4, 0.68, 0.8, 0.15, p.a)
    for (let i = -3; i <= 3; i++) { oval(g, i * 0.214, 0.31, 0.064, 0.22, i * 0.14); paint(g, p.a) }
  }, r)
}
function pagoda(g: G, p: Pal, n: number): void {
  line(g, p.ink, 0.043, [0, 0], [0, -n * 0.5 - 0.24])
  for (let i = 0; i < n; i++) frame(g, 0, -i * 0.5, 0, () => {
    rect(g, -0.52, -0.36, 1.04, 0.36, p.pale, p.a)
    for (let k = -2; k <= 2; k++) rect(g, k * 0.19 - 0.05, -0.26, 0.1, 0.26, p.ink)
    curve(g, [[-0.94, -0.49], [-0.6, -0.45], [0, -0.77], [0.6, -0.45], [0.94, -0.49], [0.53, -0.29], [-0.53, -0.29]], true)
    paint(g, p.a, p.ink, 0.026)
    for (const d of [-1, 1]) dot(g, d * 0.78, -0.33, 0.054, p.ink)
  }, 1 - i * 0.1, 1)
}

// Tilt around the centre of the belly. The spout turns with the ball until it clears the lip.
const tilt = (t: number) => 0.43 * smooth(ramp01(t, 0, 0.88)) * (1 - smooth(ramp01(t, 1.04, 1.71)))
const spout = even([[0, 0.4], [0.74, 0.14], [1.41, -0.95], [1.72, -1.08]])

/** Clouds as they are painted: three curls, with one line round all of them. */
function curls(g: G, p: Pal, x: number, y: number, s: number): void {
  const at = [[-0.3, 0.02, 0.15], [0.3, 0.02, 0.15], [0, -0.05, 0.22], [-0.14, 0.09, 0.14], [0.15, 0.09, 0.14]]
  frame(g, x, y, 0, () => {
    for (const [a, b, r] of at) dot(g, a, b, r + 0.035, p.ink)
    for (const [a, b, r] of at) dot(g, a, b, r, p.pale)
    for (const [a, b, r] of at.slice(0, 3)) {
      g.beginPath()
      g.arc(a, b, r * 0.5, -0.4, Math.PI * 1.1)
      paint(g, null, p.c, 0.03)
    }
  }, s)
}
/** One of the children who are on every other jar: a round head and two knots of hair. */
function child(g: G, p: Pal, h: number, pose: Parameters<typeof person>[2]): void {
  person(g, { h, skin: p.ink, limb: 0.06, cloth: p.a, trunk: 0.2, head: h * 0.13 }, pose, (_neck, [x, y], r) => {
    dot(g, x, y, r, p.pale, p.ink, 0.026)
    for (const d of [-1, 1]) dot(g, x + d * r * 0.72, y - r * 0.86, r * 0.42, p.ink)
    dot(g, x + (pose.face ?? 1) * r * 0.42, y + r * 0.05, 0.015, p.ink)
  })
}
/** A ball in the air for `dur` seconds falls as fast as it would anywhere else in here. */
const toss = (path: Path, x: number, y: number, dur: number): Path => path.hop(x, y, dur, 1.12 * dur * dur)

/* ------------------------------------------------------------------ the great ones */

const deck = (x: number): number => 0.3 - 0.84 * (1 - ((x - 2) / 2) ** 2)
/** They have been running away over this bridge on every plate there is, and nobody has yet seen them get to the end of it. */
const elopers = contraption<{ on: number; v: number }>({
  name: 'the three on the bridge', on: ['RRRRRR'], big: true,
  clear: (on) => stage(on, -2, 0),
  make() {
    const v = 1.2
    const path = new Path().to(-0.24, 0).hide(0.3, deck(0.3) - 0.98, 0.5)
    const start = path.t
    path.along((f) => { const x = 0.3 + 3.4 * f; return [x, deck(x) - 0.98 - 0.018 * Math.abs(Math.sin(x * TAU))] }, 3.4 / v, 80)
    path.hide(4.24, 0, 0.5).to(4.5, 0)
    return { path, s: { on: start, v } }
  },
  draw(l, { on, v }) {
    const { g, pal: p } = l
    g.beginPath()
    for (let i = 0; i <= 40; i++) g.lineTo(i / 10, deck(i / 10))
    g.lineTo(4, 0.47)
    for (const [x, r] of [[3.1, 0.34], [2, 0.5], [0.9, 0.34]]) {
      g.lineTo(x + r, 0.47)
      g.ellipse(x, 0.47, r, 0.27 - deck(x), 0, 0, Math.PI, true)
    }
    g.lineTo(0, 0.47)
    g.closePath()
    paint(g, p.pale, p.ink, 0.04)
    line(g, p.a, 0.05, ...Array.from({ length: 37 }, (_, i): Pt => [0.2 + i / 10, deck(0.2 + i / 10) + 0.09]))
    for (const x of [0.9, 2, 3.1]) { curve(g, [[x - 0.2, 0.44], [x - 0.07, 0.38], [x + 0.07, 0.44], [x + 0.2, 0.38]]); paint(g, null, p.b, 0.034) }
    l.near(0.4, 0.4, (_p, age) => {
      const x = 0.3 + v * (age - on)
      for (const i of [-1, 1, 0]) {
        const a = x + i * 0.6
        if (a < 0 || a > 4) continue
        const y = deck(a) - 0.018 * Math.abs(Math.sin(a * TAU))
        for (const [fx, fy] of stride(a, deck(a), a, 0.24)) line(g, p.ink, 0.055, [fx - 0.02, fy - 0.02], [fx + 0.05, fy - 0.02])
        const sway = 0.03 * Math.sin(a * TAU)
        curve(g, [[a - 0.07, y - 0.54], [a + 0.07, y - 0.54], [a + 0.12, y - 0.3], [a + 0.16 + sway, y - 0.06], [a - 0.17 + sway, y - 0.06], [a - 0.11, y - 0.3]], true)
        paint(g, i ? p.a : p.pale, p.ink, 0.03)
        line(g, i ? p.pale : p.a, 0.034, [a - 0.1, y - 0.34], [a + 0.11, y - 0.34])
        dot(g, a + 0.01, y - 0.65, 0.085, p.pale, p.ink, 0.026)
        if (i) {
          shape(g, p.ink, [a - 0.17, y - 0.68], [a + 0.01, y - 0.86], [a + 0.19, y - 0.68])
          // A staff to go in front with, and a lantern to come behind.
          line(g, p.ink, 0.034, [a + 0.2, y - 0.02], [a + 0.2, y - 0.8])
          line(g, p.ink, 0.05, [a, y - 0.47], [a + 0.2, y - 0.4])
          if (i < 0) { line(g, p.ink, 0.034, [a + 0.2, y - 0.8], [a + 0.33, y - 0.8], [a + 0.33, y - 0.7]); oval(g, a + 0.33, y - 0.59, 0.085, 0.11); paint(g, p.b, p.ink, 0.028) }
        } else {
          g.beginPath()
          g.arc(a + 0.01, y - 0.66, 0.085, Math.PI, 0)
          paint(g, p.ink)
          for (const d of [-1, 1]) line(g, p.ink, 0.05, [a + d * 0.06, y - 0.5], [a + d * 0.2, y - 0.64], [a + d * 0.15, y - 0.84])
        }
      }
    })
  },
  over(l) {
    const { g, pal: p } = l
    rail(l, brush, [-0.5, 0], [-0.4, 0])
    rail(l, brush, [4.4, 0], [4.5, 0])
    for (const x of [-0.04, 4.04]) frame(g, x, 0, 0, () => {
      rect(g, -0.36, -1.12, 0.72, 1.59, p.pale, p.ink, 0.04)
      for (const d of [-1, 1]) rect(g, d * 0.27 - 0.045, -0.96, 0.09, 1.41, p.a)
      g.beginPath()
      g.moveTo(-0.15, 0.45)
      g.lineTo(-0.15, -0.42)
      g.arc(0, -0.42, 0.15, Math.PI, 0)
      g.lineTo(0.15, 0.45)
      paint(g, p.ink)
      curve(g, [[-0.47, -1.24], [-0.3, -1.21], [0, -1.52], [0.3, -1.21], [0.47, -1.24], [0.36, -1.02], [-0.36, -1.02]], true)
      paint(g, p.a, p.ink, 0.035)
      dot(g, 0, -1.54, 0.06, p.ink)
    })
  },
})

function plate(g: G, p: Pal, x: number, y: number, a: number, spin: number): void {
  frame(g, x, y, a, () => {
    shape(g, p.ink, [-0.12, 0.04], [0.12, 0.04], [0.07, 0.12], [-0.07, 0.12])
    oval(g, 0, 0, 0.42, 0.085)
    paint(g, p.pale, p.ink, 0.034)
    for (let i = 0; i < 9; i++) { const q = spin + (i * TAU) / 9; oval(g, 0.32 * Math.cos(q), 0.055 * Math.sin(q), 0.05, 0.016); paint(g, p.a) }
  })
}
/** A plate that is thrown a ball gives a little, and sends it on. */
const GIVE = 0.24
const dip = (t: number): number => (t < GIVE ? 0.12 * Math.sin((t / GIVE) * Math.PI) : -0.07 * wobble(t - GIVE, 0.9, 2))
/** Three plates on three sticks. The rule is that they are never to stop. */
const plates = contraption<number[]>({
  name: 'the spinning plates', on: ['RRDRRR'], big: true,
  clear: (on) => stage(on, -1, 1),
  make(_rng, on) {
    const path = new Path().to(0.5, 0)
    const at: number[] = []
    const rest = () => { const { x, y } = path; at.push(path.t); path.along((f) => [x + 0.1 * f, y + 0.12 * Math.sin(Math.PI * f)], GIVE, 10) }
    rest()
    toss(path, 1.35, -0.8, 0.6)
    rest()
    toss(path, 2.2, -0.18, 0.5)
    rest()
    toss(path, 2.92, 1, 0.5).hop(3.2, 1, 0.17, 0.04).to(...exitOf(on))
    return { path, s: at }
  },
  draw(l, at) {
    const { g, pal: p, clock } = l
    rail(l, brush, [-0.5, 0], [0.08, 0])
    rail(l, brush, [2.72, 1], [3.5, 1])
    const [a, b, c] = at.map((t) => l.since(t))
    const [da, db, dc] = [dip(a), dip(b), dip(c)]
    const lean = (t: number) => 0.16 * wobble(t, 1.1, 2)
    const hip: Pt = [1.4, 0.82 + db * 0.7]
    const [left, right]: Pt[] = [[0.92, 0.55 + da], [1.88, 0.52 + dc]]
    line(g, p.ink, 0.05, [0.95, 1.46], [1.85, 1.46])
    person(g, { h: 1.24, skin: p.ink, limb: 0.085, cloth: p.a, trunk: 0.25, head: 0.12 }, { hip, hands: [left, right], feet: [[1.14, 1.42], [1.62, 1.42]], face: 1, bend: -1 }, (_neck, [x, y], r) => {
      line(g, p.ink, 0.036, [x, y - r], [1.42, -0.5 + db])
      dot(g, x, y, r, p.pale, p.ink, 0.03)
      line(g, p.a, 0.05, [x - r, y - 0.04], [x + r, y - 0.04])
    })
    line(g, p.ink, 0.036, left, [0.55, 0.28 + da])
    line(g, p.ink, 0.036, right, [2.25, 0.1 + dc])
    plate(g, p, 0.55, 0.22 + da, lean(a), clock * 9)
    plate(g, p, 1.42, -0.58 + db, lean(b), clock * 9 + 2)
    plate(g, p, 2.25, 0.04 + dc, lean(c), clock * 9 + 4)
  },
})

/* ------------------------------------------------------------------ along */

/** One cup or two or three, and a ball. Keep an eye on the one that it is under. */
const conjuror = contraption<{ on: number; off: number }>({
  name: 'the cups and the ball', on: ALONG, weight: 1.6,
  clear: (on) => row(runOf(on), -1),
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path().to(-0.3, 0).to(0, 0, 0.85, 'out')
    const start = path.t
    path.wait(DOWNED)
    for (let i = 0; i < n - 1; i++) {
      for (let k = 1; k <= 12; k++) path.hide(i + smooth(k / 12), 0, SWAP / 12)
    }
    const off = path.t
    path.wait(0.1).to(n - 0.7, 0, 0.85, 'in').to(...exitOf(on))
    return { path, s: { on: start, off } }
  },
  draw(l) {
    const { g, pal: p, n } = l
    rail(l, brush, [-0.5, 0], [-0.44, 0])
    rail(l, brush, [n - 0.56, 0], [n - 0.5, 0])
    rect(g, -0.42, 0.21, n - 0.16, 0.09, p.a, p.ink, 0.034)
    for (const x of [-0.24, n - 0.76]) { curve(g, [[x - 0.08, 0.32], [x, 0.42], [x + 0.08, 0.32]]); paint(g, null, p.ink, 0.04) }
  },
  over(l, { on, off }) {
    const { g, pal: p, n } = l
    const t = l.since(on)
    const up = (i: number): number => {
      const first = i ? 0 : smooth(1 - ramp01(l.until(on), 0.42, 0.6)) + (1 - smooth(ramp01(t, 0.03, DOWNED)))
      const gone = l.since(off)
      const last = i < n - 1 ? 0 : smooth(ramp01(gone, 0, 0.12)) * (1 - smooth(ramp01(gone, 0.62, 0.78)))
      return Math.min(1, first) + last
    }
    const cup = (x: number, y: number, s: number) => frame(g, x, y, 0, () => {
      rect(g, -0.14, -0.62, 0.28, 0.1, p.a, p.ink, 0.032)
      g.beginPath()
      g.moveTo(-0.34, 0)
      g.bezierCurveTo(-0.34, -0.3, -0.27, -0.54, -0.12, -0.54)
      g.lineTo(0.12, -0.54)
      g.bezierCurveTo(0.27, -0.54, 0.34, -0.3, 0.34, 0)
      g.closePath()
      paint(g, p.pale, p.ink, 0.038)
      line(g, p.a, 0.045, [-0.32, -0.075], [0.32, -0.075])
      blossom(g, p, 0, -0.3, 0.14, 0)
    }, s)
    const k = Math.floor((t - DOWNED) / SWAP)
    const f = smooth(ramp01(t, DOWNED + k * SWAP, DOWNED + (k + 1) * SWAP))
    const going = k >= 0 && k < n - 1
    for (let i = 0; i < n; i++) if (!going || (i !== k && i !== k + 1)) cup(i, 0.2 - 0.46 * up(i), 1)
    // One goes round behind, and the one with the ball in it comes by in front.
    if (going) {
      const out = Math.sin(Math.PI * f)
      cup(k + 1 - f, 0.2 - 0.07 * out, 1 - 0.09 * out)
      cup(k + f, 0.2 + 0.05 * out, 1 + 0.09 * out)
    }
  },
})
const [DOWNED, SWAP] = [0.2, 0.38]

/** Any carp that gets over the gate is a dragon by the time it comes down. It has been trying for some while. */
const carp = contraption<{ on: number; dur: number; at(f: number): Pt }>({
  name: 'the leaping carp', on: ALONG, weight: 1.6,
  clear: (on) => row(runOf(on), -1),
  make(_rng, on) {
    const n = runOf(on)
    const [a, b, up] = [0, n - 1, n > 2 ? 0.98 : 0.8]
    const at = (f: number): Pt => [a + (b - a) * f, -4 * up * f * (1 - f)]
    const path = new Path().to(a, 0)
    const start = path.t
    const dur = Math.sqrt((8 * up) / 9)
    path.along((f) => at(f * 0.94), dur * 0.94, 40).to(b + 0.22, 0, 2.4).to(...exitOf(on))
    return { path, s: { on: start, dur, at } }
  },
  draw(l, { on, dur, at }) {
    const { g, pal: p, n } = l
    const t = l.since(on)
    rail(l, brush, [-0.5, 0], [-0.22, 0])
    rail(l, brush, [n - 0.84, 0], [n - 0.5, 0])
    g.save()
    g.beginPath()
    g.rect(-1, -1.5, n + 1, 1.86)
    g.clip()
    // It is up out of the water before it has the ball, and goes on down after it has let go of it.
    const f0 = (t > dur * 2 ? t - l.T : t) / dur
    const long = 0.92
    const [, up] = at(0.5)
    const step = (f: number) => Math.hypot(at(1)[0] - at(0)[0], -4 * -up * (1 - 2 * f))
    // Points back along the way it came, so much of its length at a time.
    const back: Pt[] = []
    let f = f0 - 0.22 / step(f0)
    for (let i = 0; i <= 20; i++) { back.push(at(f)); f -= long / 20 / step(f) }
    const spine = (q: number): Pt => { const i = Math.min(19, Math.floor(q * 20)); const s = q * 20 - i; return [back[i][0] + (back[i + 1][0] - back[i][0]) * s, back[i][1] + (back[i + 1][1] - back[i][1]) * s] }
    const wide = (q: number) => 0.33 * Math.sin(Math.PI * Math.min(1, 0.16 + q * 0.8)) ** 0.8
    const turn = (q: number) => { const [ax, ay] = spine(Math.max(0, q - 0.05)); const [bx, by] = spine(Math.min(1, q + 0.05)); return Math.atan2(ay - by, ax - bx) }
    if (f0 > -0.6 && f0 < 1.9) {
      const wag = 0.35 * Math.sin(t * 16)
      frame(g, ...spine(0.97), turn(0.97) + wag, () => { curve(g, [[0.04, 0], [-0.2, -0.2], [-0.3, -0.2], [-0.2, 0], [-0.3, 0.2], [-0.2, 0.2]], true); paint(g, p.a, p.ink, 0.032) })
      frame(g, ...spine(0.42), turn(0.42), () => { shape(g, p.a, [0.16, -0.12], [-0.02, -0.33], [-0.2, -0.27], [-0.22, -0.1]); paint(g, null, p.ink, 0.03) })
      taper(g, spine, wide, 20, true)
      paint(g, p.pale, p.ink, 0.038)
      for (const q of [0.36, 0.52, 0.68]) frame(g, ...spine(q), turn(q), () => { g.beginPath(); g.arc(0.06, 0, wide(q) * 0.36, Math.PI * 0.62, Math.PI * 1.38); paint(g, null, p.a, 0.045) })
      frame(g, ...spine(0.24), turn(0.24), () => { g.beginPath(); g.arc(0.08, 0, 0.15, Math.PI * 0.6, Math.PI * 1.4); paint(g, null, p.ink, 0.028) })
      dot(g, ...spine(0.11), 0.03, p.ink)
    }
    g.restore()
  },
  over(l) {
    const { g, pal: p, n } = l
    for (const [y, ink, s] of [[0.33, p.a, 1], [0.43, p.b, -1]] as const) {
      g.beginPath()
      for (let i = 0; i <= n * 10; i++) { const x = i / 10 - 0.5; g.lineTo(x, y + 0.03 * Math.sin(x * TAU * 1.5 + s * l.clock * 2)) }
      paint(g, null, ink, 0.05)
    }
  },
})

function duck(g: G, p: Pal, x: number, turn: number, drake: boolean, t: number): void {
  frame(g, x, 0.02 * Math.sin(t * 4), 0, () => {
    // The tail goes up, the back is hollow, and the head looks where it is going.
    line(g, p.ink, 0.17, [0.29, 0.26], [0.33, -0.02])
    curve(g, [[-0.5, 0.08], [-0.36, 0.2], [0, 0.23], [0.22, 0.17], [0.34, 0.22], [0.36, 0.36], [0.2, 0.46], [-0.24, 0.46], [-0.44, 0.32]], true)
    paint(g, drake ? p.a : p.pale, p.ink, 0.036)
    curve(g, [[-0.32, 0.3], [-0.06, 0.28], [0.14, 0.32], [-0.02, 0.41], [-0.22, 0.4]], true)
    paint(g, drake ? p.pale : p.b, p.ink, 0.026)
    line(g, drake ? p.a : p.pale, 0.105, [0.28, 0.29], [0.33, -0.02])
    shape(g, p.ink, [0.4, -0.13], [0.6, -0.05], [0.41, -0.01])
    dot(g, 0.35, -0.08, 0.12, drake ? p.a : p.pale, p.ink, 0.032)
    if (drake) { curve(g, [[0.4, -0.17], [0.26, -0.22], [0.12, -0.12], [0.24, -0.08]], true); paint(g, p.pale, p.ink, 0.026) }
    dot(g, 0.385, -0.095, 0.022, drake ? p.pale : p.ink)
  }, turn, 1)
}
/** Mandarin ducks: they are a pair, and never on the same side of the water. */
const ducks = contraption<{ on: number; off: number }>({
  name: 'the mandarin ducks', on: ALONG, weight: 1.4,
  make(_rng, on) {
    const far = runOf(on) - 1
    const path = new Path().to(0, 0, 1, 'out').wait(0.06)
    const start = path.t
    path.along((f) => [far * smooth(f), 0], 0.5 + 0.3 * far, 30)
    const off = path.t
    path.to(...exitOf(on), 1, 'in')
    return { path, s: { on: start, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p, n, clock } = l
    const d = off - on
    const t = l.since(on)
    const f = smooth(ramp01(t, 0, d))
    const turn = facing(Math.cos(Math.PI * smooth(ramp01(t, d, d + 0.4))))
    const drake = ((l.count(on) % 2) + 2) % 2 === 1
    rail(l, brush, [-0.5, 0], [-0.4, 0])
    rail(l, brush, [n - 0.6, 0], [n - 0.5, 0])
    // Whichever has no ball goes by behind.
    duck(g, p, (n - 1) * (1 - f), -turn, !drake, clock + 1)
    duck(g, p, (n - 1) * f, turn, drake, clock)
  },
  over(l) {
    const { g, pal: p, n } = l
    g.beginPath()
    for (let i = 0; i <= n * 10; i++) { const x = i / 10 - 0.5; g.lineTo(x, 0.43 + 0.025 * Math.sin(x * TAU * 1.5 + l.clock * 2)) }
    paint(g, null, p.b, 0.07)
  },
})

/* ------------------------------------------------------------------ up a step */

const PINCH = { dx: 0.62, dy: 0.5, dur: 0.62 }
/** He was told that there would be a dumpling. */
const chopsticks = contraption<{ x: number; on: number }>({
  name: 'the boy with the chopsticks', on: ['RRUR', 'RRURR'], weight: 2,
  clear: corners,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().to(x, 0, 1, 'out').wait(0.2)
    const start = path.t
    const [r, a] = [Math.hypot(PINCH.dx, PINCH.dy), Math.atan2(PINCH.dy, PINCH.dx)]
    path.along((f) => { const q = a - 2 * a * smooth(f); return [x - PINCH.dx + r * Math.cos(q), -PINCH.dy + r * Math.sin(q)] }, PINCH.dur, 24)
    path.wait(0.1).to(...exitOf(on), 1, 'in')
    return { path, s: { x, on: start } }
  },
  draw(l, { x }) {
    const { g, pal: p } = l
    rail(l, brush, [-0.5, 0], [x - 0.4, 0])
    rail(l, brush, [x + 0.24, -1], [l.at(1e9).x, -1])
    oval(g, x, 0.24, 0.36, 0.07)
    paint(g, p.pale, p.ink, 0.034)
    line(g, p.a, 0.07, [x - 0.12, 0.33], [x + 0.12, 0.33])
  },
  over(l, { x, on }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const f = t < PINCH.dur ? smooth(t / PINCH.dur) : 1 - smooth(ramp01(t, PINCH.dur + 0.28, l.T - 0.26))
    const shut = Math.max(smooth(1 - ramp01(l.until(on), 0.02, 0.14)), 1 - smooth(ramp01(t, PINCH.dur, PINCH.dur + 0.1)))
    const [r, a] = [Math.hypot(PINCH.dx, PINCH.dy), Math.atan2(PINCH.dy, PINCH.dx)]
    const q = a - 2 * a * f
    // He draws them back to come down with, and puts them out again round the next.
    const drawn = 0.36 * smooth(ramp01(t, PINCH.dur + 0.14, PINCH.dur + 0.34)) * smooth(ramp01(l.until(on), 0.06, 0.24))
    const grip: Pt = [x - PINCH.dx - drawn * Math.cos(q), -PINCH.dy - drawn * Math.sin(q)]
    child(g, p, 0.82, { hip: [x - 1.02, -0.6], lean: 0.12 + 0.12 * (1 - f), hands: [grip, [grip[0] - 0.04, grip[1] + 0.05]], feet: [[x - 1.14, -0.24], [x - 0.9, -0.24]] })
    frame(g, grip[0], grip[1], q, () => {
      const wide = BALL + 0.02 + 0.13 * (1 - shut)
      for (const s of [-1, 1]) { line(g, p.ink, 0.06, [-0.18, s * 0.02], [r + 0.08, s * wide]); line(g, p.b, 0.022, [-0.16, s * 0.02], [r + 0.06, s * wide]) }
      dot(g, 0, 0, 0.065, p.pale, p.ink, 0.028)
    })
  },
})

const THROW = 0.66
/** Every one of them comes up beautifully, and then somebody takes the ball off the top. */
const potter = contraption<{ x: number; on: number }>({
  name: 'the potter', on: ['RURR', 'RRURR'], weight: 2.2,
  clear: corners,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().to(x - 0.3, 0).to(x, 0, 0.85, 'out').wait(0.05)
    const start = path.t
    path.along((f) => [x + 0.012 * Math.sin(f * 26), -smooth(f)], THROW, 30).to(x + 0.34, -1, 0.9, 'in').to(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p, clock } = l
    const t = l.since(on)
    rail(l, brush, [-0.5, 0], [x - 0.42, 0])
    rail(l, brush, [x + 0.25, -1], [x + 1.5, -1])
    const f = t < THROW ? smooth(t / THROW) : 1 - smooth(ramp01(t, THROW + 0.14, THROW + 0.4))
    const slump = t < THROW ? 0 : wobble(Math.max(0, t - THROW - 0.12), 0.6, 1.5)
    frame(g, x, 0, 0, () => {
      const hold = 0.36 - 0.52 * f
      const width = (u: number) => {
        const pot = 0.15 + 0.17 * Math.exp(-(((u - 0.42) / 0.24) ** 2)) + 0.08 * u ** 8
        return 0.33 + (pot - 0.33) * f
      }
      const [foot, tall] = [0.4, 0.2 + f]
      // His stool, him, and then the pot between his hands.
      rect(g, 0.88, 0.2, 0.3, 0.27, p.b, p.ink, 0.034)
      const grasp = width((foot - hold) / tall) + 0.03
      person(g, { h: 0.98, skin: p.ink, limb: 0.075, cloth: p.a, trunk: 0.23, head: 0.11 }, { hip: [1.02, 0.12], lean: 0.24, face: -1, hands: [[grasp, hold], [grasp, hold + 0.07]], feet: [[0.66, 0.46], [0.74, 0.46]] }, (_neck, [hx, hy], r) => {
        dot(g, hx, hy, r, p.pale, p.ink, 0.028)
        g.beginPath()
        g.arc(hx, hy, r, Math.PI * 1.06, -0.1)
        paint(g, p.ink)
        dot(g, hx + 0.03, hy - r - 0.03, 0.045, p.ink)
      })
      const side = (s: number): Pt[] => Array.from({ length: 9 }, (_, i): Pt => { const u = i / 8; return [s * width(u) + slump * 0.12 * u, foot - tall * u] })
      curve(g, [...side(-1), ...side(1).reverse()], true)
      paint(g, p.pale, p.ink, 0.038)
      // What is painted on it goes round.
      for (let i = 0; i < 4; i++) {
        const q = clock * 7 + (i * TAU) / 4
        if (Math.cos(q) < 0.1) continue
        oval(g, Math.sin(q) * width(0.42) * 0.82 + slump * 0.05, foot - tall * 0.42, 0.055 * Math.cos(q), Math.min(0.1, tall * 0.2))
        paint(g, p.a)
      }
      rect(g, -0.42, 0.4, 0.84, 0.07, p.a, p.ink, 0.034)
    })
  },
})

/* ------------------------------------------------------------------ down a step */

/** The branch from the crown of the tree to its end, when it is bent by so much, from 0 to 1. */
const bough = (q: number) => (u: number): Pt => {
  const [a, b, c, d]: Pt[] = [[-0.86, 0.5], [-0.42, 0.12 + 0.02 * q], [0.1, 0.22 + 0.24 * q], [0.46 - 0.08 * q, 0.3 + 1.0 * q]]
  const v = 1 - u
  const mix = (i: 0 | 1) => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]
  return [mix(0), mix(1)]
}
const DROOP = 0.7
/** Lean on a willow and it lets you down gently. */
const willowTree = contraption<{ x: number; on: number }>({
  name: 'the willow', on: ['RRDR', 'RRDRR'], weight: 2.2,
  clear: nooks,
  make(_rng, on) {
    const x = stepAt(on)
    const seat = (f: number): Pt => {
      const [u, at] = [0.66 + 0.3 * smooth(f), bough(smooth(f))]
      const [[ax, ay], [bx, by]] = [at(u - 0.02), at(u + 0.02)]
      const d = Math.hypot(bx - ax, by - ay)
      const [px, py] = at(u)
      return [x + px + ((by - ay) / d) * 0.225, py - ((bx - ax) / d) * 0.225]
    }
    const path = new Path().to(...seat(0), 1, 'out')
    const start = path.t
    path.along(seat, DROOP, 30).to(path.x + 0.14, 1, 1.6).to(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p, clock } = l
    const t = l.since(on)
    const end = l.at(1e9).x
    rail(l, brush, [-0.5, 0], [x - 0.36, 0])
    const q = t < DROOP ? smooth(t / DROOP) : 1 - smooth(ramp01(t, DROOP + 0.08, DROOP + 0.34)) - 0.2 * wobble(Math.max(0, t - DROOP - 0.3), 0.8, 1.5)
    const at = bough(q)
    frame(g, x, 0, 0, () => {
      line(g, p.ink, 0.05, [-1.42, 1.46], [-0.76, 1.46])
      taper(g, (u) => [-1.12 + 0.3 * u + 0.09 * Math.sin(u * 6), 1.45 - 0.99 * u], (u) => 0.15 + 0.22 * (1 - u) ** 1.6, 12)
      paint(g, p.c, p.ink, 0.038)
      if (end > x + 1) rail(l, brush, [0.62, 1], [end - x, 1])
      // The leaves hang straight down off it, whichever way it goes, and are late.
      const late = t < DROOP ? 0.1 * Math.sin((t / DROOP) * Math.PI) : -0.13 * wobble(t - DROOP, 1.1, 2)
      for (const [u, long] of [[0.2, 0.55], [0.38, 0.62], [0.55, 0.5], [0.72, 0.36], [0.87, 0.26]]) {
        const [bx, by] = at(u)
        const sway = 0.04 * Math.sin(clock * 1.7 + u * 7) + late
        curve(g, [[bx, by], [bx + sway * 0.3, by + long * 0.5], [bx + sway, by + long]])
        paint(g, null, p.a, 0.026)
        for (let i = 1; i <= long * 9; i++) {
          const v = i / (long * 9)
          oval(g, bx + sway * v * v + (i % 2 ? 0.045 : -0.045), by + long * v, 0.03, 0.068, i % 2 ? -0.6 : 0.6)
          paint(g, p.a)
        }
      }
      taper(g, at, (u) => 0.13 - 0.09 * u, 18, true)
      paint(g, p.c, p.ink, 0.032)
    })
  },
})

const UNROLL = 0.64
/** A picture to be looked at a little at a time, from the top. */
const scroll = contraption<{ x: number; on: number }>({
  name: 'the hanging scroll', on: DOWN, weight: 1.6,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().to(x, 0, 1, 'out').wait(0.06)
    const start = path.t
    path.in(x, 1, UNROLL, 'inout').to(...exitOf(on), 1, 'in')
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p } = l
    const t = l.since(on)
    rail(l, brush, [-0.5, 0], [x - 0.42, 0])
    rail(l, brush, [x + 0.42, 1], [l.at(1e9).x, 1])
    const y = t < UNROLL ? l.at(on + t).y : 1 - smooth(ramp01(t, UNROLL + 0.2, UNROLL + 0.66))
    const [top, foot] = [-0.4, y + 0.28]
    frame(g, x, 0, 0, () => {
      rect(g, -0.3, top, 0.6, foot - top, p.pale, p.ink, 0.03)
      g.save()
      g.beginPath()
      g.rect(-0.24, top + 0.07, 0.48, foot - top - 0.07)
      g.clip()
      rect(g, -0.24, top, 0.48, 2, p.b)
      // A hill in cloud, a waterfall, and the bank that it is being looked at from.
      curve(g, [[-0.4, 0.62], [-0.22, 0.3], [-0.08, -0.12], [0.04, -0.2], [0.13, 0.12], [0.3, 0.4], [0.4, 0.62]], true)
      paint(g, p.c)
      rect(g, -0.4, 0.5, 0.8, 0.9, p.pale)
      curve(g, [[-0.4, 0.62], [-0.2, 0.5], [0, 0.6], [0.2, 0.48], [0.4, 0.6], [0.4, 0.72], [-0.4, 0.74]], true)
      paint(g, p.pale)
      line(g, p.pale, 0.07, [0.03, 0.02], [0.05, 0.6])
      shape(g, p.a, [-0.3, 1.3], [-0.3, 0.86], [-0.06, 1.0], [0.3, 1.16], [0.3, 1.3])
      g.restore()
      rect(g, -0.36, top - 0.04, 0.72, 0.09, p.a, p.ink, 0.03)
      // What is left of it is on the roller.
      const r = 0.11 - 0.035 * y
      rect(g, -0.42, foot - 0.03, 0.84, 0.06, p.ink)
      rect(g, -0.3, foot - r + 0.03, 0.6, 2 * r, p.pale, p.ink, 0.03)
      line(g, p.a, 0.03, [-0.24, foot + 0.03], [0.24, foot + 0.03])
    })
  },
})

/* ------------------------------------------------------------------ straight up */

const wind = (y: number, n: number): number => 0.17 * Math.sin((y - 0.5) * 3.4) * smooth(ramp01(y, 0.5, 0.1)) * smooth(ramp01(y, 0.5 - n, 0.9 - n))
/** It is after the pearl, and has been since the Tang. */
const dragon = contraption<{ v: number }>({
  name: 'the dragon and the pearl', on: LIFT, weight: 1.6,
  make(_rng, on) {
    const n = runOf(on)
    const v = 1.55
    return { path: new Path(0, 0.5).along((f) => [wind(0.5 - n * f, n), 0.5 - n * f], n / v, n * 18), s: { v } }
  },
  draw(l, { v }) {
    const { g, pal: p, n } = l
    g.save()
    g.beginPath()
    g.rect(-0.6, 0.62 - n, 1.2, n - 0.24)
    g.clip()
    l.near(0, 1.6, (_p, age) => {
      const y0 = 0.5 - v * age + 0.42
      const at = (q: number): Pt => { const y = y0 + 1.35 * q; return [wind(Math.max(0.5 - n, Math.min(0.5, y)), n) * (1 + 0.25 * q), y] }
      const turn = (q: number) => { const [a, b] = [at(q), at(q + 0.03)]; return Math.atan2(a[1] - b[1], a[0] - b[0]) }
      const wide = (q: number) => 0.25 * (1 - q) ** 0.6
      for (let i = 1; i < 11; i++) { const q = i / 11; frame(g, ...at(q), turn(q), () => shape(g, p.a, [0.06, -wide(q) * 0.42], [-0.09, -wide(q) * 0.5 - 0.1], [-0.07, -wide(q) * 0.36])) }
      for (const q of [0.3, 0.62]) frame(g, ...at(q), turn(q), () => { for (const s of [-1, 1]) line(g, p.ink, 0.055, [0, s * 0.08], [-0.1, s * 0.21], [0.02, s * 0.3]) })
      taper(g, at, wide, 26)
      paint(g, p.pale, p.ink, 0.036)
      for (let i = 1; i < 10; i++) { const q = 0.04 + i / 11.5; frame(g, ...at(q), turn(q), () => line(g, p.c, 0.034, [0, -wide(q) * 0.3], [-0.045, 0], [0, wide(q) * 0.3])) }
      frame(g, ...at(0), turn(0), () => {
        for (const y of [-0.06, 0.1]) shape(g, p.a, [-0.04, y - 0.08], [-0.27, y * 1.7], [-0.04, y + 0.08])
        curve(g, [[-0.04, -0.15], [-0.13, -0.24], [-0.27, -0.25]])
        paint(g, null, p.ink, 0.045)
        // Its jaws are open, for as soon as it gets there.
        curve(g, [[0, 0.03], [0.14, 0.11], [0.25, 0.12], [0.21, 0.19], [0.02, 0.19], [-0.13, 0.11], [-0.1, 0]], true)
        paint(g, p.a, p.ink, 0.032)
        curve(g, [[-0.12, 0.05], [-0.13, -0.12], [-0.03, -0.18], [0.06, -0.11], [0.19, -0.13], [0.28, -0.1], [0.28, -0.03], [0.12, 0], [0.02, 0.06]], true)
        paint(g, p.a, p.ink, 0.032)
        dot(g, 0, -0.085, 0.042, p.pale)
      }, 1.1)
    })
    g.restore()
  },
  over(l) {
    curls(l.g, l.pal, 0, 0.4, 1)
    curls(l.g, l.pal, 0, 0.58 - l.n, 1)
  },
})

/** There is a good wind today, and he has let out nearly all of his string. */
const kite = contraption<{ on: number; off: number }>({
  name: 'the kite', on: ['UUU'], weight: 1.4,
  clear: (on) => Array.from({ length: runOf(on) }, (_, i): Pt => [1, -i]),
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, 0.5).to(0, 0.06, 1, 'out')
    const start = path.t
    const up = n - 0.94
    path.along((f) => { const q = f + 0.05 * Math.sin(f * TAU * 1.5) * (1 - f); return [0.09 * Math.sin(f * TAU) * Math.sin(Math.PI * f), 0.06 - up * q] }, 0.74, 30)
    const off = path.t
    path.to(...exitOf(on), 1.7)
    return { path, s: { on: start, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p, clock } = l
    const t = l.since(on)
    const d = off - on
    const top = l.at(off).y
    const f = ramp01(t, d + 0.05, l.T - 0.04)
    const rising = t < d
    const [x, y] = rising ? [l.at(on + t).x, l.at(on + t).y] : [0.1 * Math.sin(f * TAU * 1.5) * Math.sin(Math.PI * f), top + (0.06 - top) * smooth(f)]
    const a = rising ? 0.12 * Math.sin((t / d) * TAU) : 0.3 * Math.sin(f * TAU * 1.5) * Math.sin(Math.PI * f)
    const grip: Pt = [0.72, -0.06]
    curve(g, [[x, y + 0.05], [(x + grip[0]) / 2 + 0.05, (y + grip[1]) / 2 + 0.14 + 0.1 * (rising ? 0 : Math.sin(Math.PI * f))], grip])
    paint(g, null, p.ink, 0.022)
    // The tail says which way the wind is.
    const tail = Array.from({ length: 9 }, (_, i): Pt => [x - 0.05 * i * a - 0.05 * Math.sin(i * 1.1 - clock * 7) * (i / 5), y + 0.36 + i * 0.065])
    curve(g, tail)
    paint(g, null, p.ink, 0.022)
    for (const i of [3, 5, 7]) frame(g, ...tail[i], 0.4 * Math.sin(clock * 6 - i), () => { for (const d of [-1, 1]) shape(g, p.a, [0, 0], [d * 0.1, -0.055], [d * 0.1, 0.055]) })
    frame(g, x, y, a, () => {
      poly(g, [[0, -0.42], [0.44, -0.06], [0, 0.4], [-0.44, -0.06]])
      paint(g, p.pale, p.ink, 0.036)
      shape(g, p.b, [0, -0.36], [0.37, -0.07], [0, -0.07])
      shape(g, p.b, [0, 0.33], [-0.37, -0.05], [0, -0.05])
      line(g, p.ink, 0.026, [0, -0.4], [0, 0.38])
      line(g, p.ink, 0.026, [-0.42, -0.06], [0.42, -0.06])
    })
    const pull = rising ? 0.1 * Math.sin((t / d) * TAU * 1.5) : 0
    child(g, p, 0.84, { hip: [1.08 + pull * 0.3, 0.12], lean: -0.16 - pull, face: -1, hands: [grip, [grip[0] + 0.05, grip[1] + 0.09]], feet: [[0.94, 0.45], [1.2, 0.45]] })
    line(g, p.a, 0.09, [grip[0] - 0.04, grip[1] + 0.02], [grip[0] + 0.06, grip[1] + 0.08])
  },
})

/* ------------------------------------------------------------------ straight down */

const [LAND, POUR] = [0.05, 0.3]
/** Each is emptied into the next one, to warm it. */
const cups = contraption<{ at: number[] }>({
  name: 'the pouring cups', on: FALL, weight: 1.4,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, -0.5)
    const at: number[] = []
    for (let i = 0; i < n; i++) {
      const s = i % 2 ? 1 : -1
      if (i) path.in(s * 0.12, i + 0.02, 0.22, 'in')
      else path.to(s * 0.12, 0.02, 1.9)
      at.push(path.t)
      path.wait(LAND)
      // Round with the cup, and out over the lip of it.
      path.along((f) => { const a = 1.35 * smooth(f); const out = 0.36 * f * f; return [s * (0.12 - out * Math.cos(a - 0.5)), i + 0.02 + out * Math.sin(a - 0.5) + 0.06 * f] }, POUR, 14)
    }
    path.to(0, n - 0.5, 2.2)
    return { path, s: { at } }
  },
  draw(l, { at }) {
    const { g, pal: p, n } = l
    for (const s of [-1, 1]) line(g, p.ink, 0.05, [s * 0.455, -0.48], [s * 0.455, n - 0.52])
    at.forEach((_, i) => { const s = i % 2 ? 1 : -1; line(g, p.ink, 0.05, [s * 0.455, i + 0.1], [s * 0.12, i + 0.1]) })
  },
  over(l, { at }) {
    const { g, pal: p } = l
    at.forEach((q, i) => {
      const s = i % 2 ? 1 : -1
      const t = l.since(q)
      const a = 1.35 * smooth(ramp01(t, LAND, LAND + POUR)) * (1 - smooth(ramp01(t, LAND + POUR + 0.08, LAND + POUR + 0.44))) - 0.16 * wobble(Math.max(0, t - LAND - POUR - 0.4), 0.5, 1.5)
      frame(g, s * 0.12, i + 0.1, -s * a, () => {
        oval(g, s * 0.3, 0.1, 0.1, 0.11)
        paint(g, null, p.ink, 0.085)
        oval(g, s * 0.3, 0.1, 0.1, 0.11)
        paint(g, null, p.pale, 0.03)
        g.beginPath()
        g.moveTo(-0.3, -0.04)
        g.bezierCurveTo(-0.29, 0.2, -0.17, 0.31, -0.1, 0.31)
        g.lineTo(0.1, 0.31)
        g.bezierCurveTo(0.17, 0.31, 0.29, 0.2, 0.3, -0.04)
        g.closePath()
        paint(g, p.pale, p.ink, 0.036)
        line(g, p.a, 0.04, [-0.28, 0.03], [0.28, 0.03])
        blossom(g, p, 0, 0.16, 0.09, 0)
      })
    })
  },
})

export const willow: Realm = {
  id: 'willow', school: 'Blue and white porcelain',
  names: [['Willow', 'Plum', 'Cloud', 'Heron', 'Peony'], ['Pavilion', 'Bridge', 'Porcelain', 'Bower', 'Kiln']],
  pals: [
    { ground: '#f6f4e8', ink: '#132e5b', a: '#224c88', b: '#8baecd', c: '#4f7caf', pale: '#fffefa' },
    { ground: '#dfeeee', ink: '#162e49', a: '#135b72', b: '#7fb0b9', c: '#367891', pale: '#f6fffa' },
    { ground: '#f1e7e0', ink: '#2b2651', a: '#424582', b: '#9d9ec8', c: '#6865ac', pale: '#fff7e8' },
  ],
  ring: { fill: '#fffcf0', ink: '#183975', bead: '#194f90', lw: 0.036, n: 28 },
  ball: (g, b, p) => glass(g, b, p.pale, 0.019, sliver('#e8f8ff', 0.21)),
  track: track(brush),
  ground(g, p, rng) {
    rect(g, 0, 0, W, H, p.ground)
    // Hills a long way off: a brush went over each of them twice.
    for (let i = 0; i < 9; i++) {
      const x = ((i % 3) + rng.range(0.15, 0.85)) * (W / 3)
      const y = (Math.floor(i / 3) + rng.range(0.25, 0.9)) * (H / 3)
      for (const j of [3, 1]) {
        curve(g, [[x - 0.64, y], [x - 0.27, y - j * 0.072], [x, y - 0.08 - j * 0.084], [x + 0.61, y]])
        paint(g, null, p.b + 'a0', 0.024)
      }
    }
    for (const y of [0.13, H - 0.13]) {
      for (let i = 0; i <= 40; i++) { oval(g, i * 0.23, y, 0.14, 0.05, i % 2 ? 0.67 : -0.67); paint(g, p.a) }
      for (const d of [-1, 1]) rect(g, 0, y + d * 0.12, W, 0.028, p.ink)
    }
  },
  kit: [
    contraption({
      name: 'the pouring pot', on: ['RRDRRRR'], big: true, firm: true,
      clear: (on) => stage(on, -2, 1),
      make() {
        const path = new Path().to(1.18, 0, 2)
        const tip = path.t
        path.along((f) => {
          const [x, y] = spout(f)
          const a = tilt(f * 0.88)
          return [1.18 + x * Math.cos(a) - y * Math.sin(a), -0.4 + x * Math.sin(a) + y * Math.cos(a)]
        }, 0.88, 36)
        const pour = path.t
        path.hop(3.96, 1, 0.61, 0.57)
        const catchAt = path.t
        path.hop(4.26, 1, 0.23, 0.1).to(4.5, 1)
        return { path, s: { tip, pour, catchAt } }
      },
      draw(l, { tip, pour, catchAt }) {
        const { g, pal: p } = l
        const t = l.since(tip)
        rail(l, brush, [-0.5, 0], [0.28, 0])
        frame(g, 1.18, -0.4, tilt(t), () => { oval(g, 1.72, -1.08, 0.07, 0.27, -0.37); paint(g, p.b, p.ink) })
        const s = l.since(pour)
        const [from, to] = [Math.max(0, s - 0.3), Math.min(0.61, s)]
        if (to > from) {
          const tea = Array.from({ length: 9 }, (_, i): Pt => { const { x, y } = l.at(pour + from + (to - from) * i / 8); return [x, y] })
          for (const [ink, w] of [[p.ink, 0.17], [p.b, 0.11]] as const) { curve(g, tea); paint(g, null, ink, w) }
        }
        rail(l, brush, [4.25, 1], [4.5, 1])
        frame(g, 3.96, 1, wobble(l.since(catchAt), 0.72, 1.7) * 0.32, () => bowl(g, p, 0, 0, 0.55))
      },
      // In under the handle, and it is not seen again until it is poured.
      over(l, { tip }) {
        const { g, pal: p } = l
        const t = l.since(tip)
        frame(g, 1.18, -0.4, tilt(t), () => {
          oval(g, -1.02, -0.03, 0.52, 0.63)
          stripe(g, p.a, 0.2)
          stripe(g, p.pale, 0.105)
          curve(g, [[0.74, 0.14], [1.41, -0.95], [1.72, -1.08]])
          g.lineCap = 'butt'
          stripe(g, p.ink, 0.51)
          stripe(g, p.pale, 0.44)
          oval(g, 0, 0, 1.12, 1.04)
          paint(g, p.pale, p.ink, 0.05)
          blossom(g, p, 0, 0, 0.56, 0)
          const lid = -1.04 - 0.11 * kick(t, 0.74, 1.25)
          oval(g, 0, lid, 0.76, 0.18)
          paint(g, p.b, p.ink)
          dot(g, 0, lid - 0.21, 0.117, p.a)
        })
      },
    }),
    bucketWheel(hand(0.037), { name: 'the porcelain wheel', hub(g, _h, _r, _t, l) {
      dot(g, 0, 0, 1.14, l.pal.pale, l.pal.a, 0.074)
      around(g, 0, 0, 14, 0, () => blossom(g, l.pal, 0.95, 0, 0.142, 0))
      blossom(g, l.pal, 0, 0, 0.62, 0)
    }, cup(g, _h, l) { bowl(g, l.pal, 0, 0, 0.31) } }),
    elopers,
    plates,
    conjuror,
    carp,
    ducks,
    chopsticks,
    potter,
    willowTree,
    scroll,
    dragon,
    kite,
    cups,
  ],
  props: [
    { w: 1, h: 2, max: 1, draw(g, p) {
      curve(g, [[0.27, 0.16], [0.4, 0.52], [0.09, 1.06], [0.29, 1.84], [0.71, 1.84], [0.91, 1.06], [0.6, 0.52], [0.73, 0.16]], true)
      paint(g, p.pale, p.ink, 0.033)
      for (const y of [0.17, 0.25, 1.63, 1.71]) line(g, p.a, 0.035, [0.29, y], [0.71, y])
      blossom(g, p, 0.5, 1.12, 0.33, 0.1)
    } },
    { w: 2, h: 2, max: 1, bare: true, draw(g, p) {
      curve(g, [[0.16, 1.91], [0.5, 1.61], [0.31, 0.77], [0.75, 0.31], [1.57, 0.22]])
      paint(g, null, p.ink, 0.093)
    }, live(g, p, t) {
      for (let i = 0; i < 6; i++) {
        const x = 0.65 + i * 0.19
        const h = 0.7 + 0.68 * Math.sin(i * 0.55)
        const a = 0.17 * Math.sin(t + i * 0.28)
        curve(g, [[x, 0.21], [x + 0.1, 0.53], [x + a, h]])
        paint(g, null, p.a, 0.022)
        for (let j = 0; j < 4; j++) { oval(g, x + a, h - j * 0.09, 0.082, 0.026, j % 2 ? 0.6 : -0.6); paint(g, p.a) }
      }
    } },
    { w: 1, h: 1, draw(g, p) { bowl(g, p, 0.5, 0.47, 0.41); line(g, p.ink, 0.037, [0.07, 0.83], [0.93, 0.83]) } },
    { w: 2, h: 2, max: 1, draw(g, p) { frame(g, 1, 1.86, 0, () => pagoda(g, p, 3)) } },
    { w: 2, h: 1, draw() {}, live(g, p, t) {
      for (let i = 0; i < 3; i++) frame(g, 0.38 + 0.61 * i, 0.35 + i % 2 * 0.3, 0, () => {
        const y = 0.2 * Math.sin(t * 3 + i)
        curve(g, [[-0.32, y], [-0.13, -0.07], [0, 0.04], [0.13, -0.07], [0.32, y]])
        paint(g, null, p.ink, 0.044)
      })
    } },
    { w: 1, h: 1, draw(g, p, rng) { blossom(g, p, 0.5, 0.5, 0.35, rng.next()) } },
  ],
}
