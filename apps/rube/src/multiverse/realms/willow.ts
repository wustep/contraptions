import { H, W } from '../atlas'
import { person, posed, stride, taper } from '../figures'
import { BALL, Path, TAU, V, contraption, corners, curve, elbow, even, exitOf, frame, glass, kick, limb, line, oval, paint, poly, ramp01, rect, row, runOf, sliver, smooth, wobble, type G, type Live, type Pal, type Pt, type Realm } from '../kit'
import { ALONG, around, dot, DOWN, edge, FALL, hand, LIFT, nooks, rail, shape, stage, stepAt, stripe, track, type Pen } from '../rides'
import { bucketWheel } from '../works'

// Underglaze. Bleeding cobalt, reserved whites and the bands of decoration round the foot of a bowl.
const brush: Pen = (g, p) => {
  stripe(g, p.ink, 0.42)
  stripe(g, p.pale, 0.376)
  stripe(g, p.a, 0.3, 0.026, 0.12)
  stripe(g, p.pale, 0.215)
  edge(g, p.ink, 0.42, 0.026)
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
/** With a `lip`, it is only the near wall: the edge dips by that much, for the far one to be seen over it. */
function bowl(g: G, p: Pal, x: number, y: number, r: number, lip = 0): void {
  frame(g, x, y, 0, () => {
    g.beginPath()
    g.ellipse(0, 0, 1, 0.77, 0, 0, Math.PI)
    if (lip) g.ellipse(0, 0, 1, lip, 0, Math.PI, 0, true)
    g.closePath()
    paint(g, p.pale, p.ink, 0.072)
    rect(g, -0.4, 0.68, 0.8, 0.15, p.a)
    for (let i = -3; i <= 3; i++) { oval(g, i * 0.214, 0.31 + lip * 0.4, 0.064, 0.22 - lip * 0.2, i * 0.14); paint(g, p.a) }
  }, r)
}
function pagoda(g: G, p: Pal, n: number): void {
  line(g, p.ink, 0.043, [0, -n * 0.5], [0, -n * 0.5 - 0.24])
  for (let i = 0; i < n; i++) frame(g, 0, -i * 0.5, 0, () => {
    rect(g, -0.52, -0.36, 1.04, 0.36, p.pale, p.a)
    for (let k = -2; k <= 2; k++) rect(g, k * 0.19 - 0.05, -0.26, 0.1, 0.24, p.ink)
    curve(g, [[-0.94, -0.49], [-0.6, -0.45], [0, -0.77], [0.6, -0.45], [0.94, -0.49], [0.53, -0.29], [-0.53, -0.29]], true)
    paint(g, p.a, p.ink, 0.026)
    for (const d of [-1, 1]) dot(g, d * 0.78, -0.33, 0.054, p.ink)
  }, 1 - i * 0.1, 1)
}

// Tilt around the centre of the belly. The spout turns with the ball until it clears the lip.
const tilt = (t: number) => 0.43 * smooth(ramp01(t, 0, 0.88)) * (1 - smooth(ramp01(t, 1.04, 1.71)))
const spout = even([[0, 0.4], [0.74, 0.14], [1.41, -0.95], [1.72, -1.08]])
const LIP = [1.72, -1.085, 0.07, 0.262, -0.39] as const
/** The bowl that it is poured into goes over on the edge of its foot with the ball, and lets it out by the side. */
const tipped = (t: number) => 0.5 * smooth(ramp01(t, 0, 0.2)) * (1 - smooth(ramp01(t, 0.4, 0.78))) - 0.06 * wobble(Math.max(0, t - 0.74), 0.5, 1.5)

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
/** One of the children who are on every other jar: a round head and a cap of hair. */
function child(g: G, p: Pal, h: number, pose: Parameters<typeof person>[2]): void {
  person(g, { h, skin: p.ink, limb: 0.06, cloth: p.a, trunk: 0.2, head: h * 0.13 }, pose, (_neck, [x, y], r) => {
    dot(g, x, y, r, p.pale, p.ink, 0.026)
    g.beginPath()
    g.arc(x, y - r * 0.12, r, Math.PI, 0)
    paint(g, p.ink)
    dot(g, x + (pose.face ?? 1) * r * 0.42, y + r * 0.18, 0.015, p.ink)
  })
}
/** A ball in the air for `dur` seconds falls as fast as it would anywhere else in here. */
const toss = (path: Path, x: number, y: number, dur: number): Path => path.hop(x, y, dur, 1.12 * dur * dur)

/* ------------------------------------------------------------------ the great ones */

const deck = (x: number): number => 0.3 - 0.84 * (1 - ((x - 2) / 2) ** 2)
/** They have been running away over this bridge on every plate there is, and nobody has yet seen them get to the end of it. */
const elopers = contraption<{ on: number; v: number }>({
  name: 'the three on the bridge', scraps: 'both', on: ['RRRRRR'], big: true,
  clear: (on) => stage(on, -2, 0),
  make() {
    const v = 1.2
    // It is over her head before she is out of the one gate, and until she is in at the other.
    const path = new Path().to(-0.18, 0).hide(0.04, deck(0.04) - 0.98, 0.24804)
    const start = path.t
    path.along((f) => { const x = 0.04 + 3.92 * f; return [x, deck(x) - 0.98 - 0.018 * Math.abs(Math.sin(x * TAU))] }, 3.92 / v, 92)
    path.hide(4.18, 0, 0.24804).to(4.5, 0)
    return { path, s: { on: start, v } }
  },
  draw(l, { on, v }) {
    const { g, pal: p } = l
    if (!l.first) rail(l, brush, [-0.5, 0], [-0.4, 0])
    if (!l.last) rail(l, brush, [4.4, 0], [4.5, 0])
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
      const x = 0.04 + v * (age - on)
      for (const i of [-1, 1, 0]) {
        const a = x + (i < 0 ? -0.78 : i * 0.6)
        if (a < 0 || a > 4) continue
        const y = deck(a) - 0.018 * Math.abs(Math.sin(a * TAU))
        // Every foot is put down on the arch where it is, and stays there until it is taken up.
        for (const [fx, fy] of stride(a, 0, a / (2 * PACE), PACE)) {
          line(g, p.ink, 0.055, [a, y - 0.17], [fx, deck(fx) + fy - 0.02], [fx + 0.05, deck(fx + 0.05) + fy - 0.02])
        }
        const [foot, hold, top] = staff(a, y, i < 0 ? PACE : 2 * PACE)
        if (i) line(g, p.ink, 0.034, foot, top)
        const sway = 0.03 * Math.sin(a * TAU)
        // Lift the hem on the uphill side so their steps show on the steeper parts of the bridge too.
        const hem = (dx: number): Pt => [a + dx + sway, y - 0.1 + Math.min(0, deck(a + dx + sway) - deck(a))]
        curve(g, [[a - 0.07, y - 0.54], [a + 0.07, y - 0.54], [a + 0.12, y - 0.3], hem(0.16), hem(-0.17), [a - 0.11, y - 0.3]], true)
        paint(g, i ? p.a : p.pale, p.ink, 0.03)
        line(g, i ? p.pale : p.a, 0.034, [a - 0.075, y - 0.34], [a + 0.085, y - 0.34])
        dot(g, a + 0.01, y - 0.65, 0.085, p.pale, p.ink, 0.026)
        dot(g, a + 0.05, y - 0.635, 0.014, p.ink)
        if (i) {
          shape(g, p.ink, [a - 0.17, y - 0.68], [a + 0.01, y - 0.86], [a + 0.19, y - 0.68])
          line(g, p.ink, 0.05, [a, y - 0.47], hold)
          if (i < 0) { const [tx, ty] = top; line(g, p.ink, 0.034, top, [tx + 0.13, ty], [tx + 0.13, ty + 0.1]); oval(g, tx + 0.13, ty + 0.21, 0.085, 0.11); paint(g, p.b, p.ink, 0.028) }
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

const PACE = 0.26
/** A staff to go in front with, or to come behind with a lantern on it. It is planted every `far` cells, walked up to, and swung on: its foot, his hand, and its top. */
function staff(a: number, y: number, far: number): [Pt, Pt, Pt] {
  const u = (((a / far) % 1) + 1) % 1
  const swing = ramp01(u, 0.62, 1)
  const sx = a + 0.2 + far * (0.31 - Math.min(u, 0.62) + 0.62 * smooth(swing))
  const [bx, by]: Pt = [sx, deck(sx) - 0.02 - 0.07 * Math.sin(Math.PI * swing)]
  const [hx, hy]: Pt = [a + 0.2, y - 0.4]
  const k = 0.78 / Math.hypot(hx - bx, hy - by)
  return [[bx, by], [hx, hy], [bx + (hx - bx) * k, by + (hy - by) * k]]
}

function plate(g: G, p: Pal, x: number, y: number, a: number, spin: number, r = 1): void {
  frame(g, x, y, a, () => {
    shape(g, p.ink, [-0.12, 0.04], [0.12, 0.04], [0.07, 0.12], [-0.07, 0.12])
    oval(g, 0, 0, 0.42, 0.085)
    paint(g, p.pale, p.ink, 0.034)
    for (let i = 0; i < 9; i++) { const q = spin + (i * TAU) / 9; oval(g, 0.32 * Math.cos(q), 0.055 * Math.sin(q), 0.05, 0.016); paint(g, p.a) }
  }, r)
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
    // The one on his head goes down on the side that a ball comes up by, and then on the side that it goes off by. The last is drawn in from under it.
    const u = l.until(at[1])
    const over = 0.28 * smooth(ramp01(b, 0.18, 0.4)) * (1 - smooth(ramp01(b, 0.62, 0.86))) - 0.22 * smooth(ramp01(u, 0.62, 0.48)) * smooth(ramp01(u, 0.04, 0.2))
    const off = smooth(ramp01(c, 0.22, 0.42)) * (1 - smooth(ramp01(c, 0.56, 0.86)))
    const hip: Pt = [1.4, 0.82 + db * 0.7]
    const [left, right]: Pt[] = [[0.92, 0.55 + da], [1.88 - 0.1 * off, 0.52 + dc]]
    const [ex, ey] = posed(a, [[0, -0.5, 0.2], [0.3, -0.5, 0], [0.75, 0, -0.1], [1, 0.5, 0], [Math.max(1.05, l.T - 0.5), 0.5, 0.3], [l.T - 0.04, -0.5, 0.2]])
    line(g, p.ink, 0.05, [0.95, 1.46], [1.85, 1.46])
    // Both his elbows hang, so each arm has to bend its own way.
    limb(g, [1.4, hip[1] - 0.368], right, 0.26, 0.26, 1, p.ink, 0.085)
    dot(g, ...right, 0.058, p.ink)
    person(g, { h: 1.24, skin: p.ink, limb: 0.085, cloth: p.a, trunk: 0.25, head: 0.12 }, { hip, hands: [left, left], feet: [[1.14, 1.42], [1.62, 1.42]], face: 1, bend: -1 }, (_neck, [x, y], r) => {
      line(g, p.ink, 0.036, [x, y - r], [1.42, -0.5 + db])
      dot(g, x, y, r, p.pale, p.ink, 0.03)
      line(g, p.a, 0.05, [x - r, y - 0.04], [x + r, y - 0.04])
      dot(g, x + ex * r, y + 0.03 + ey * r, 0.018, p.ink)
    })
    line(g, p.ink, 0.036, left, [0.55, 0.28 + da])
    line(g, p.ink, 0.036, right, [2.25 - 0.2 * off, 0.1 + dc])
    plate(g, p, 0.55, 0.22 + da, lean(a), clock * 9)
    plate(g, p, 1.42, -0.58 + db, over, clock * 9 + 2, 0.9)
    plate(g, p, 2.25 - 0.2 * off, 0.04 + dc, lean(c) * (1 - off) + 0.5 * off, clock * 9 + 4)
  },
})

/* ------------------------------------------------------------------ along */

/** One cup or two or three, and a ball. Keep an eye on the one that it is under. */
const conjuror = contraption<{ on: number; off: number }>({
  name: 'the cups and the ball', scraps: 'both', on: ALONG, weight: 1.6,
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
    if (!l.first) rail(l, brush, [-0.5, 0], [-0.44, 0])
    if (!l.last) rail(l, brush, [n - 0.56, 0], [n - 0.5, 0])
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

/** The top of the water, all along `n` cells of it. */
const waves = (n: number, y: number, high: number, at: number): Pt[] => Array.from({ length: n * 30 + 1 }, (_, i): Pt => { const x = i / 30 - 0.5; return [x, y + high * Math.sin(x * TAU * 1.5 + at)] })
/** Any carp that gets over the gate is a dragon by the time it comes down. It has been trying for some while. */
const carp = contraption<{ on: number; dur: number; at(f: number): Pt }>({
  name: 'the leaping carp', scraps: 'both', on: ALONG, weight: 1.6,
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
    poly(g, [[-0.5, -1.5], ...waves(n, 0.33, 0.03, l.clock * 2), [n - 0.5, -1.5]])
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
    // Round at the nose.
    const wide = (q: number) => 0.33 * Math.sin(Math.PI * Math.min(1, 0.16 + q * 0.8)) ** 0.8 * Math.sqrt(1 - Math.max(0, 1 - q / 0.17) ** 2)
    const turn = (q: number) => { const [ax, ay] = spine(Math.max(0, q - 0.05)); const [bx, by] = spine(Math.min(1, q + 0.05)); return Math.atan2(ay - by, ax - bx) }
    if (f0 > -0.6 && f0 < 1.9) {
      const wag = 0.35 * Math.sin(t * 16)
      frame(g, ...spine(0.97), turn(0.97) + wag, () => { curve(g, [[0.04, 0], [-0.2, -0.2], [-0.3, -0.2], [-0.2, 0], [-0.3, 0.2], [-0.2, 0.2]], true); paint(g, p.a, p.ink, 0.032) })
      frame(g, ...spine(0.42), turn(0.42), () => { shape(g, p.a, [0.16, -0.12], [-0.02, -0.33], [-0.2, -0.27], [-0.22, -0.1]); paint(g, null, p.ink, 0.03) })
      taper(g, spine, wide, 30, true)
      paint(g, p.pale, p.ink, 0.038)
      for (const q of [0.36, 0.52, 0.68]) frame(g, ...spine(q), turn(q), () => { g.beginPath(); g.arc(0.06, 0, wide(q) * 0.36, Math.PI * 0.62, Math.PI * 1.38); paint(g, null, p.a, 0.045) })
      frame(g, ...spine(0.24), turn(0.24), () => { g.beginPath(); g.arc(0.08, 0, 0.15, Math.PI * 0.6, Math.PI * 1.4); paint(g, null, p.ink, 0.028) })
      frame(g, ...spine(0.12), turn(0.12), () => { dot(g, 0, -0.04, 0.03, p.ink); curve(g, [[0.085, 0.045], [0.04, 0.065], [0, 0.055]]); paint(g, null, p.ink, 0.026) })
    }
    g.restore()
  },
  over(l) {
    const { g, pal: p, n } = l
    for (const [y, ink, s] of [[0.33, p.a, 1], [0.43, p.b, -1]] as const) line(g, ink, 0.05, ...waves(n, y, 0.03, s * l.clock * 2))
  },
})

/** `turn` is which way the body points and `look` the head, each from 1 to -1: it is seen from in front on the way round, when its two sides are alike. */
function duck(g: G, p: Pal, x: number, turn: number, look: number, drake: boolean, t: number): void {
  const side = smooth(Math.min(1, Math.abs(turn) * 1.2))
  const mix = (front: Pt[], end: Pt[]): Pt[] => front.map(([u, v], i): Pt => [(u + (end[i][0] - u) * side) * (turn < 0 ? -1 : 1) * (0.55 + 0.45 * Math.abs(turn)), v + (end[i][1] - v) * side])
  const w = 1 - Math.abs(look)
  const s = look < 0 ? -w : w
  frame(g, x, 0.02 * Math.sin(t * 4 + (drake ? 4 : 0)) + 0.042, 0, () => {
    // The tail goes up, the back is hollow, and the head looks where it is going.
    const [foot, top]: Pt[] = [[0.29 * turn, 0.26], [0.29 * turn + 0.04 * look, -0.02]]
    line(g, p.ink, 0.17, foot, top)
    curve(g, mix([[-0.44, 0.17], [-0.28, 0.22], [0, 0.23], [0.28, 0.22], [0.44, 0.17], [0.4, 0.34], [0.22, 0.46], [-0.22, 0.46], [-0.4, 0.34]], [[-0.5, 0.08], [-0.36, 0.2], [0, 0.23], [0.22, 0.17], [0.34, 0.22], [0.36, 0.36], [0.2, 0.46], [-0.24, 0.46], [-0.44, 0.32]]), true)
    paint(g, drake ? p.a : p.pale, p.ink, 0.036)
    line(g, drake ? p.a : p.pale, 0.105, [foot[0], 0.29], top)
    curve(g, mix([[-0.24, 0.32], [0, 0.29], [0.24, 0.32], [0.12, 0.41], [-0.12, 0.41]], [[-0.32, 0.3], [-0.06, 0.28], [0.14, 0.32], [-0.02, 0.41], [-0.22, 0.4]]), true)
    paint(g, drake ? p.pale : p.b, p.ink, 0.026)
    frame(g, top[0] + 0.02 * look, -0.08, 0, () => {
      dot(g, 0, 0, 0.12, drake ? p.a : p.pale, p.ink, 0.032)
      if (drake) { curve(g, [[0.05 * look + 0.08 * s, -0.09], [-0.09 * look, -0.14], [-0.23 * look - 0.08 * s, -0.04 - 0.05 * w], [-0.11 * look, -0.07 * w]], true); paint(g, p.pale, p.ink, 0.026) }
      // The bill comes round below the eyes, widening as it turns towards us.
      shape(g, p.ink, [0.1 * look + 0.055 * s, -0.04 + 0.06 * w], [0.25 * look, 0.03 + 0.07 * w], [0.1 * look - 0.055 * s, 0.07 - 0.05 * w])
      for (const d of [-1, 1]) dot(g, 0.035 * look + d * 0.055 * w, -0.015, 0.022, drake ? p.pale : p.ink)
    })
  }, 0.82)
}
/** Whichever has no ball goes by behind, and has waited a little way off. A ball is behind the neck of the one that it is on, or is coming to. */
function swim(l: Live, { on, off }: { on: number; off: number }, near: boolean): void {
  const { g, pal: p, n, clock } = l
  const d = off - on
  const t = l.since(on)
  const f = smooth(ramp01(t, 0, d))
  // The head goes round first, and the rest of it after.
  const q = Math.min(0.55, l.T - d - 0.04)
  const [look, turn] = [[0, 0.6], [0.3, 1]].map(([u, v]) => Math.cos(Math.PI * smooth(ramp01(t, d + q * u, d + q * v))))
  const drake = ((l.count(on) % 2) + 2) % 2 === 1
  g.save()
  poly(g, [[-0.6, -1], [-0.6, 0.43], ...waves(n, 0.43, 0.025, clock * 2), [n - 0.4, 0.43], [n - 0.4, -1]])
  g.clip()
  if (near === (t > d * 0.9)) duck(g, p, (n - 0.9) * (1 - f), -turn, -look, !drake, clock)
  if (near) duck(g, p, (n - 1) * f + 0.1 * smooth(ramp01(t, d + 0.05, l.T)), turn, look, drake, clock)
  g.restore()
}
/** Mandarin ducks: they are a pair, and never on the same side of the water. */
const ducks = contraption<{ on: number; off: number }>({
  name: 'the mandarin ducks', scraps: 'both', on: ALONG, weight: 1.4,
  make(_rng, on) {
    const far = runOf(on) - 1
    const path = new Path().to(0, 0, 1, 'out').wait(0.06)
    const start = path.t
    path.along((f) => [far * smooth(f), 0], 0.5 + 0.3 * far, 30)
    const off = path.t
    path.to(...exitOf(on), 1, 'in')
    return { path, s: { on: start, off } }
  },
  draw(l, s) {
    if (!l.first) rail(l, brush, [-0.5, 0], [-0.4, 0])
    if (!l.last) rail(l, brush, [l.n - 0.6, 0], [l.n - 0.5, 0])
    swim(l, s, false)
  },
  over(l, s) {
    swim(l, s, true)
    line(l.g, l.pal.b, 0.07, ...waves(l.n, 0.43, 0.025, l.clock * 2))
  },
})

/* ------------------------------------------------------------------ up a step */

const [LIFTING, STICK] = [0.78, Math.hypot(0.62, 0.5)]
/** Straight up out of the dish first, and then over on to the rail: where the ball is from the middle of the dish, and which way the sticks point, `f` of the way through. */
const lifted = (f: number): [number, number, number] => {
  const up = smooth(ramp01(f, 0, 0.68))
  return [0.28 * smooth(ramp01(f, 0.58, 1)), -up, 0.679 - 1.093 * up]
}
/** He was told that there would be a dumpling. */
const chopsticks = contraption<{ x: number; on: number }>({
  name: 'the boy with the chopsticks', scraps: 'out', on: ['RRUR', 'RRURR'], weight: 2,
  clear: corners,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().to(x, 0, 1, 'out').wait(exitOf(on)[0] > x + 1 ? 0.83412 : 0.42235)
    const start = path.t
    path.along((f) => { const [a, b] = lifted(f); return [x + a, b] }, LIFTING, 30).start(...exitOf(on), V, 0.15)
    return { path, s: { x, on: start } }
  },
  draw(l, { x }) {
    const { g, pal: p } = l
    rail(l, brush, [-0.5, 0], [x - 0.4, 0])
    rail(l, brush, [x + 0.24, -1], [l.at(1e9).x, -1])
    oval(g, x, 0.24, 0.36, 0.07)
    paint(g, p.pale, p.ink, 0.034)
    line(g, p.a, 0.07, [x - 0.12, 0.33], [x + 0.12, 0.33])
    // A low table for it.
    line(g, p.ink, 0.05, [x - 0.27, 0.39], [x + 0.27, 0.39])
    for (const d of [-1, 1]) line(g, p.ink, 0.045, [x + d * 0.2, 0.39], [x + d * 0.23, 0.47])
  },
  over(l, { x, on }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const held = (f: number): [number, number, number] => { const [a, b, q] = lifted(f); return [a - STICK * Math.cos(q), b - STICK * Math.sin(q), q] }
    // The rail has it before he opens them. He draws them back to his side to come down with, opens them, and puts them out round the next.
    const [gx, gy, q, wide] = t < LIFTING ? [...held(t / LIFTING), BALL + 0.02] : posed(t, [
      [LIFTING, ...held(1), BALL + 0.02], [LIFTING + 0.14, ...held(1), 0.33],
      [l.T - 0.38, -0.91, -0.71, 0.38, 0.14], [l.T - 0.22, -0.9, -0.68, 0.679, 0.36], [l.T - 0.08, ...held(0), 0.34], [l.T, ...held(0), BALL + 0.02],
    ])
    const grip: Pt = [x + gx, gy]
    // He shifts his weight onto his back foot to keep both hands out in front.
    const back = smooth(ramp01(gx, -0.62, -0.9))
    child(g, p, 0.82, { hip: [x - 0.93 - 0.18 * back, -0.56 + 0.03 * back], lean: 0.98 + gx, hands: [grip, [grip[0] - 0.04, grip[1] + 0.05]], feet: [[x - 1.2, -0.24], [x - 0.82, -0.24]] })
    frame(g, grip[0], grip[1], q, () => {
      for (const s of [-1, 1]) { line(g, p.ink, 0.06, [-0.1, s * 0.02], [STICK + 0.08, s * wide]); line(g, p.b, 0.022, [-0.08, s * 0.02], [STICK + 0.06, s * wide]) }
      dot(g, 0, 0, 0.065, p.ink)
    })
  },
})

const THROW = 0.66
/** Every one of them comes up beautifully, and then somebody takes the ball off the top. */
const potter = contraption<{ x: number; on: number }>({
  name: 'the potter', scraps: 'in', on: ['RURR', 'RRURR'], weight: 2.2,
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
    if (x || !l.first) rail(l, brush, [-0.5, 0], [x - 0.42, 0])
    rail(l, brush, [x + 0.25, -1], [x + 1.5, -1])
    const f = t < THROW ? smooth(t / THROW) : 1 - smooth(ramp01(t, THROW + 0.3, Math.min(THROW + 0.56, l.T - 0.41)))
    const slump = t < THROW ? 0 : wobble(Math.max(0, t - THROW - 0.28), 0.6, 1.5)
    frame(g, x, 0, 0, () => {
      const width = (u: number) => {
        const pot = 0.15 + 0.17 * Math.exp(-(((u - 0.42) / 0.24) ** 2)) + 0.08 * u ** 8
        return 0.33 + (pot - 0.33) * f
      }
      const [foot, tall] = [0.4, 0.2 + f]
      // His stool, him, and then the pot between his hands.
      rect(g, 0.73, 0.2, 0.3, 0.27, p.b, p.ink, 0.034)
      const surface = (s: number, u: number): Pt => [s * width(u) + slump * 0.12 * u, foot - tall * u]
      // One hand braces the shoulder of the pot while the other draws up the neck.
      const near = surface(1, 0.35 + 0.05 * f)
      const far = surface(1, 0.81 - 0.2 * f)
      const hip: Pt = [0.86, 0.1]
      const feet: [Pt, Pt] = [[0.54, 0.44], [0.67, 0.44]]
      for (const [ax, ay] of feet) {
        line(g, p.ink, 0.085, hip, [0.58, 0.18], [ax, ay])
        line(g, p.ink, 0.06, [ax, ay], [ax - 0.04, ay])
      }
      person(g, { h: 1.08, skin: p.ink, limb: 0.075, cloth: p.a, trunk: 0.23, head: 0.11, legs: false }, { hip, lean: 1 - 0.62 * f, face: -1, hands: [near, far], feet }, (_neck, [hx, hy], r) => {
        dot(g, hx, hy, r, p.pale, p.ink, 0.028)
        g.beginPath()
        g.arc(hx, hy, r, Math.PI * 1.06, -0.1)
        paint(g, p.ink)
        dot(g, hx + 0.03, hy - r - 0.03, 0.045, p.ink)
        dot(g, hx - 0.055, hy + 0.025, 0.016, p.ink)
      })
      const side = (s: number): Pt[] => Array.from({ length: 25 }, (_, i) => surface(s, i / 24))
      poly(g, [...side(-1), ...side(1).reverse()])
      paint(g, p.pale, p.ink, 0.038)
      dot(g, ...near, 0.052, p.ink)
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
  const [a, b, c, d]: Pt[] = [[-0.86, 0.5], [-0.42, 0.12 + 0.02 * q], [0.1, 0.22 + 0.24 * q], [0.46 - 0.1 * q, 0.3 + 1.0 * q]]
  const v = 1 - u
  const mix = (i: 0 | 1) => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]
  return [mix(0), mix(1)]
}
/** One of its strands, straight down from where it is, with the leaves on one side of it and the other. */
function strand(g: G, p: Pal, x: number, y: number, long: number, sway: number): void {
  curve(g, [[x, y], [x + sway * 0.3, y + long * 0.5], [x + sway, y + long]])
  paint(g, null, p.a, 0.026)
  for (let i = 1; i <= long * 9; i++) {
    const v = i / (long * 9)
    oval(g, x + sway * v * v + (i % 2 ? 0.045 : -0.045), y + long * v, 0.03, 0.068, i % 2 ? -0.6 : 0.6)
    paint(g, p.a)
  }
}
const DROOP = 0.7
/** Lean on a willow and it lets you down gently. */
const willowTree = contraption<{ x: number; on: number }>({
  name: 'the willow', scraps: 'out', on: ['RRDR', 'RRDRR'], weight: 2.2,
  clear: nooks,
  make(_rng, on) {
    const x = stepAt(on)
    const seat = (f: number): Pt => {
      const [u, at] = [0.66 + 0.2496 * smooth(f), bough(smooth(f))]
      const [[ax, ay], [bx, by]] = [at(u - 0.02), at(u + 0.02)]
      const d = Math.hypot(bx - ax, by - ay)
      const [px, py] = at(u)
      return [x + px + ((by - ay) / d) * 0.225, py - ((bx - ax) / d) * 0.225]
    }
    // It does not come on to the branch until that is up again from the last one, and is let down right at the mouth of the way out.
    const [v, rest] = exitOf(on)[0] > x + 1 ? [1.16, 0.0511] : [0.98, 0.05321]
    const path = new Path().ramp(0.1, 0, V, v).stop(...seat(0), v).wait(rest)
    const start = path.t
    path.along(seat, DROOP, 30).to(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p, clock } = l
    const t = l.since(on)
    const end = l.at(1e9).x
    rail(l, brush, [-0.5, 0], [x - 0.36, 0])
    if (end > x + 1) rail(l, brush, [x + 0.5, 1], [end, 1])
    // It comes up to where it was and no higher, with one more dip, and is still when the next is let down on it.
    const up = Math.min(DROOP + 0.46, Math.max(DROOP + 0.2, l.T - 0.8))
    const q = t < DROOP ? smooth(t / DROOP) : 1 - smooth(ramp01(t, DROOP + 0.06, up)) + 0.1 * wobble(Math.max(0, t - up + 0.06), 0.5, 0.5) * smooth(ramp01(l.until(on), 0.1, 0.4))
    const at = bough(q)
    frame(g, x, 0, 0, () => {
      line(g, p.ink, 0.05, [-1.42, 1.46], [-0.76, 1.46])
      // Trunk and branch are all one, with the one line round it, and the foot goes into the ground.
      const stem = (u: number): Pt => [-1.12 + 0.3 * u + 0.09 * Math.sin(u * 6), 1.45 - 0.97 * u]
      const tree = (f: number): Pt => (f < 0.5 ? stem(2.4 * f - 0.26) : at(2 * f - 1))
      const thick = (f: number) => (f < 0.5 ? 0.13 + 0.26 * (1 - 2 * f) ** 1.8 : 0.13 - 0.09 * (2 * f - 1))
      // The leaves hang straight down off it, whichever way it goes, and are late.
      const late = t < DROOP ? 0.1 * Math.sin((t / DROOP) * Math.PI) : -0.13 * wobble(t - DROOP, 1.1, 2)
      for (const [u, long] of [[0.2, 0.55], [0.38, 0.62], [0.55, 0.5], [0.72, 0.36], [0.87, 0.26]]) {
        const [bx, by] = at(u)
        strand(g, p, bx, by, long, 0.04 * Math.sin(clock * 1.7 + u * 7) + late)
      }
      g.save()
      g.beginPath()
      g.rect(-1.7, -0.6, 3.6, 2.06)
      g.clip()
      taper(g, tree, thick, 40, true)
      paint(g, p.c, p.ink, 0.032)
      g.restore()
    })
  },
})

const UNROLL = 0.64
/** A picture to be looked at a little at a time, from the top. */
const scroll = contraption<{ x: number; on: number }>({
  name: 'the hanging scroll', scraps: 'both', on: DOWN, weight: 1.6,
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
    if (x || !l.first) rail(l, brush, [-0.5, 0], [x - 0.42, 0])
    // From in behind the paper, so that the ball is on it by the time that the scroll goes up again.
    rail(l, brush, [x - 0.25, 1], [l.at(1e9).x, 1])
    const y = t < UNROLL ? l.at(on + t).y : 1 - smooth(ramp01(t, UNROLL + 0.2, Math.min(UNROLL + 0.66, l.T - 0.5)))
    const [top, foot] = [-0.24, y + 0.28]
    frame(g, x, 0, 0, () => {
      line(g, p.ink, 0.024, [-0.31, top], [0, -0.46], [0.31, top])
      dot(g, 0, -0.455, 0.035, p.ink)
      rect(g, -0.3, top, 0.6, foot - top, p.pale, p.ink, 0.03)
      g.save()
      g.beginPath()
      g.rect(-0.24, top + 0.07, 0.48, foot - top - 0.07)
      g.clip()
      rect(g, -0.24, top, 0.48, 0.6 - top, p.b)
      // A hill in cloud, and the bank that it is being looked at from.
      curve(g, [[-0.4, 0.66], [-0.22, 0.36], [-0.08, 0], [0.04, -0.08], [0.13, 0.2], [0.3, 0.44], [0.4, 0.66]], true)
      paint(g, p.c)
      const mist: Pt[] = [[-0.4, 0.58], [-0.27, 0.51], [-0.14, 0.59], [0, 0.5], [0.13, 0.58], [0.27, 0.49], [0.4, 0.57]]
      curve(g, mist)
      g.lineTo(0.4, 1.4)
      g.lineTo(-0.4, 1.4)
      paint(g, p.pale)
      curve(g, mist)
      paint(g, null, p.c, 0.022)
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
      // It paddles, one leg and then the other, and has them in against its sides wherever it is in cloud.
      for (const q of [0.3, 0.62]) {
        const y = at(q)[1]
        const out = smooth(ramp01(y, 0.82 - n, 1.15 - n)) * smooth(ramp01(y, 0.4, 0.12))
        if (out > 0.02) frame(g, ...at(q), turn(q), () => {
          for (const s of [-1, 1] as const) {
            const w = age * 8 + q * 9 + (s > 0 ? Math.PI : 0)
            const foot: Pt = [-0.1 + (0.14 + 0.11 * Math.sin(w)) * out, s * (0.05 + (0.24 + 0.03 * Math.cos(w)) * out)]
            line(g, p.ink, 0.062, [0, s * 0.05], elbow([0, s * 0.05], foot, 0.06 + 0.1 * out, 0.06 + 0.1 * out, s), foot)
            for (const c of [-0.6, 0, 0.6]) line(g, p.ink, 0.03, foot, [foot[0] + 0.075 * Math.cos(s * 0.7 + c), foot[1] + 0.075 * Math.sin(s * 0.7 + c)])
          }
        })
      }
      taper(g, at, wide, 26)
      paint(g, p.pale, p.ink, 0.036)
      for (let i = 1; i < 10; i++) { const q = 0.04 + i / 11.5; frame(g, ...at(q), turn(q), () => line(g, p.c, 0.034, [0, -wide(q) * 0.3], [-0.045, 0], [0, wide(q) * 0.3])) }
      const free = smooth(ramp01(at(0)[1], 0.82 - n, 1.1 - n))
      frame(g, ...at(0), turn(0), () => {
        for (const y of [-0.06, 0.1]) shape(g, p.a, [-0.04, y - 0.08], [-0.27, y * 1.7], [-0.04, y + 0.08])
        curve(g, [[-0.04, -0.15], [-0.13, -0.13 - 0.11 * free], [-0.14 - 0.13 * free, -0.1 - 0.15 * free]])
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
    const pull = rising ? 0.1 * Math.sin((t / d) * TAU * 1.5) : 0
    const grip: Pt = [0.72 + pull * 0.45, -0.06]
    curve(g, [[x, y + 0.05], [(x + grip[0]) / 2 + 0.05, (y + grip[1]) / 2 + 0.14 + 0.1 * (rising ? 0 : Math.sin(Math.PI * f))], grip])
    paint(g, null, p.ink, 0.022)
    // The tail says which way the wind is.
    const tail = Array.from({ length: 9 }, (_, i): Pt => [x - 0.39 * Math.sin(a) - 0.05 * i * a - 0.05 * Math.sin(i * 1.1 - clock * 7) * (i / 5), y + 0.39 * Math.cos(a) + i * 0.065])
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
    line(g, p.ink, 0.05, [0.76, 0.475], [1.38, 0.475])
    child(g, p, 0.84, { hip: [1.03 + pull * 0.3, 0.12], lean: -0.16 - pull, face: -1, hands: [grip, [grip[0] + 0.05, grip[1] + 0.09]], feet: [[0.94, 0.45], [1.2, 0.45]] })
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
    for (const s of [-1, 1]) line(g, p.ink, 0.05, [s * 0.2, -0.475], [s * 0.455, -0.475], [s * 0.455, n - 0.525], [s * 0.2, n - 0.525])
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
      }, 0.84)
    })
  },
})

/** A smaller one, for where there is only room for a picture of it. */
const LIMB: Pt[] = [[0.4, 1.95], [0.49, 1.5], [0.33, 0.84], [0.75, 0.31], [1.57, 0.22]]
const along = even(LIMB)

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
  ground(g, p) {
    rect(g, 0, 0, W, H, p.ground)
    for (const y of [0.13, H - 0.13]) {
      for (let i = 0; i <= 40; i++) { oval(g, i * 0.23, y, 0.14, 0.05, i % 2 ? 0.67 : -0.67); paint(g, p.b) }
      for (const d of [-1, 1]) rect(g, 0, y + d * 0.12, W, 0.028, p.ink)
    }
  },
  kit: [
    contraption({
      name: 'the pouring pot', scraps: 'out', on: ['RRDRRRR'], big: true, firm: true,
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
        frame(g, 1.18, -0.4, tilt(t), () => { oval(g, ...LIP); paint(g, p.b, p.ink) })
        if (!l.last) rail(l, brush, [4.36, 1], [4.5, 1])
        line(g, p.ink, 0.05, [3.5, 1.407], [4.3, 1.407])
        frame(g, 4.03, 1.4, tipped(l.since(catchAt)), () => { oval(g, -0.17, -0.4, 0.46, 0.09); paint(g, p.b, p.ink, 0.036) })
        // The tea comes after the ball and goes on down into the bowl. The last of it runs out to a point.
        const s = l.since(pour)
        const [from, to] = [Math.max(0, s - 0.3), Math.min(0.64, s)]
        if (to <= from) return
        const tea = (f: number): Pt => {
          const q = from + (to - from) * f
          const { x, y } = l.at(pour + Math.min(q, 1.22 - q))
          return q < 0.61 ? [x, y] : [7.92 - x, 2 - y]
        }
        const thin = (f: number) => 1 - ramp01(s, 0.2, 0.3) * Math.max(0, 1 - (to - from) * f / 0.2) ** 1.5
        for (const [ink, w] of [[p.ink, 0.17], [p.b, 0.11]] as const) { taper(g, tea, (f) => w * thin(f), 16, true); paint(g, ink) }
        // It is all one with what is in the mouth of the spout.
        frame(g, 1.18, -0.4, tilt(t), () => { oval(g, LIP[0], LIP[1], LIP[2] - 0.018, LIP[3] - 0.018, LIP[4]); paint(g, p.b) })
      },
      // In under the handle, and it is not seen again until it is poured.
      over(l, { tip, catchAt }) {
        const { g, pal: p } = l
        const t = l.since(tip)
        frame(g, 4.03, 1.4, tipped(l.since(catchAt)), () => bowl(g, p, -0.17, -0.4, 0.46, 0.196))
        // The stand that it rocks on.
        line(g, p.ink, 0.05, [0.12, 0.92], [2.24, 0.92])
        frame(g, 1.18, -0.4, 0, () => {
          poly(g, [[-0.82, 0.6], [0.82, 0.6], [0.7, 1.12], [0.8, 1.29], [0.5, 1.29], [0.38, 1.17], [-0.38, 1.17], [-0.5, 1.29], [-0.8, 1.29], [-0.7, 1.12]])
          paint(g, p.a, p.ink, 0.044)
        })
        frame(g, 1.18, -0.4, tilt(t), () => {
          oval(g, -1.02, -0.03, 0.52, 0.63)
          stripe(g, p.a, 0.2)
          stripe(g, p.pale, 0.105)
          // The spout, as far as the near side of its mouth.
          g.save()
          g.beginPath()
          g.ellipse(...LIP, Math.PI / 2, Math.PI * 1.5)
          for (const [x, y] of [[0.58, -3.86], [-4.05, -1.96], [-1.77, 3.59], [2.86, 1.69]]) g.lineTo(x, y)
          g.clip()
          curve(g, [[0.74, 0.14], [1.41, -0.95], [1.72, -1.08]])
          g.lineCap = 'butt'
          stripe(g, p.ink, 0.51)
          stripe(g, p.pale, 0.44)
          g.restore()
          g.beginPath()
          g.ellipse(...LIP, Math.PI / 2, Math.PI * 1.5)
          paint(g, null, p.ink)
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
    }, cup(g, _h, l) { bowl(g, l.pal, 0, 0, 0.31) },
    // Clear of the bowls, which go by either end of it.
    rail: (l, [ax, ay], [bx, by]) => rail(l, brush, [ax > 1 ? 2.42 : ax, ay], [bx < 1 ? 0.04 : bx, by]) }),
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
  frieze: true,
  props: [
    { w: 1, h: 2, max: 1, bare: true, draw(g, p) {
      const pot = () => curve(g, [[0.27, 0.16], [0.4, 0.52], [0.09, 1.06], [0.29, 1.84], [0.71, 1.84], [0.91, 1.06], [0.6, 0.52], [0.73, 0.16]], true)
      pot()
      paint(g, p.pale)
      // The bands go right round it.
      g.save()
      g.clip()
      for (const y of [0.17, 0.25, 1.63, 1.71]) line(g, p.a, 0.035, [0, y], [1, y])
      g.restore()
      pot()
      paint(g, null, p.ink, 0.033)
      blossom(g, p, 0.5, 1.12, 0.33, 0.1)
    } },
    { w: 2, h: 2, max: 1, bare: true, draw(g, p) {
      line(g, p.ink, 0.05, [0.1, 1.86], [0.8, 1.86])
      g.save()
      g.beginPath()
      g.rect(0, 0, 2, 1.86)
      g.clip()
      taper(g, along, (f) => 0.12 - 0.08 * f + 0.2 * Math.max(0, 1 - f / 0.24) ** 2, 40, true)
      paint(g, p.c, p.ink, 0.032)
      g.restore()
    }, live(g, p, t) {
      for (let i = 0; i < 6; i++) {
        const q = 0.67 + i * 0.064
        const [[ax, ay], [bx, by]] = [along(q - 0.02), along(q)]
        // From the underside of it.
        const h = (0.07 - 0.04 * q) / Math.hypot(bx - ax, by - ay)
        const y = by + (bx - ax) * h
        strand(g, p, bx - (by - ay) * h, y, 0.7 + 0.68 * Math.sin(i * 0.55) - y, 0.17 * Math.sin(t + i * 0.28))
      }
    } },
    { w: 1, h: 1, max: 1, bare: true, draw(g, p) { bowl(g, p, 0.5, 0.47, 0.41); line(g, p.ink, 0.037, [0.07, 0.83], [0.93, 0.83]) } },
    { w: 2, h: 2, max: 1, bare: true, draw(g, p) { frame(g, 1, 1.86, 0, () => pagoda(g, p, 3)) } },
    { w: 2, h: 1, max: 1, bare: true, draw() {}, live(g, p, t) {
      for (let i = 0; i < 3; i++) frame(g, 0.47 + 0.53 * i, 0.43 + i % 2 * 0.14, 0, () => {
        const y = 0.2 * Math.sin(t * 3 + i)
        curve(g, [[-0.32, y], [-0.13, -0.07], [0, 0.04], [0.13, -0.07], [0.32, y]])
        paint(g, null, p.ink, 0.044)
      }, 0.7)
    } },
    { w: 1, h: 1, max: 1, bare: true, draw(g, p, rng) { blossom(g, p, 0.5, 0.5, 0.35, rng.next()) } },
  ],
}
