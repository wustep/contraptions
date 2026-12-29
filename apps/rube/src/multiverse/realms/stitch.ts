import { H, W } from '../atlas'
import { posed } from '../figures'
import { BALL, Path, TAU, contraption, corners, curve, curveOn, disc, elbow, exitOf, flat, frame, line, oval, paint, poly, ramp01, rect, round, row, runOf, smooth, wobble, type G, type Live, type Pal, type Pt, type Realm } from '../kit'
import { ALONG, around, dot, DOWN, edge, FALL, ferry, LIFT, rail, shape, stage, stepAt, stripe, track, UP, type Pen } from '../rides'

const seam: Pen = (g, p) => {
  stripe(g, p.ink, 0.39)
  stripe(g, p.pale, 0.335)
  stripe(g, p.a, 0.15)
  stripe(g, p.pale, 0.055, 0.1, 0.1)
  edge(g, p.ink, 0.39, 0.03)
}
function button(g: G, p: Pal, x: number, y: number, r: number, a: number, fill = p.a): void {
  frame(g, x, y, a, () => {
    dot(g, 0, 0, 1, fill, p.ink, 0.075)
    dot(g, 0, 0, 0.79, fill, p.pale, 0.055)
    around(g, 0, 0, 4, 0, () => {
      dot(g, 0, 0.39, 0.132, p.ink)
      line(g, p.pale, 0.097, [0, 0.39], [0, 0])
    })
  }, r)
}
function cross(g: G, x: number, y: number, c: string, r = 0.06): void {
  for (const d of [-1, 1]) {
    line(g, c, r * 0.85, [x - r, y + d * r], [x + r, y - d * r])
    line(g, '#ffffff50', r * 0.19, [x - r, y + d * r], [x + r, y - d * r])
  }
}
function spool(g: G, p: Pal, x: number, y: number, c: string): void {
  rect(g, x - 0.33, y - 0.44, 0.66, 0.88, c, p.ink)
  for (let i = 0; i < 14; i++) line(g, p.pale, 0.015, [x - 0.32, y - 0.38 + i * 0.055], [x + 0.32, y - 0.32 + i * 0.055])
  for (const d of [-1, 1]) rect(g, x - 0.41, y + d * 0.43 - 0.04, 0.82, 0.08, p.c, p.ink, 0.027)
}

/** A running stitch along a line, set in from the edge of whatever it holds down. */
function run(g: G, ink: string, lw: number, ...pts: Pt[]): void {
  g.save()
  g.lineCap = 'butt'
  g.setLineDash([lw * 2.6, lw * 2])
  line(g, ink, lw, ...pts)
  g.restore()
}
/** Felt, or thread as thick as a finger: a line with an edge to it. */
function felt(g: G, p: Pal, fill: string, lw: number, ...pts: Pt[]): void {
  curve(g, pts)
  paint(g, null, p.ink, lw + 0.06)
  curve(g, pts)
  paint(g, null, fill, lw)
}

/* ------------------------------------------------------------------ the great ones */

const shuttle = ferry(seam, { name: 'the flying shuttle', on: 'RRRRR', top: -1, bottom: 1, from: 0.22, to: 2.78,
  draw(l, { x, back, f }) {
    const { g, pal: p } = l
    const pass = l.count(0.36)
    const thread = pass % 2 ? p.a : p.b
    const feed = back ? smooth(1 - f) : 0
    // The weft runs out behind the shuttle, and its end is drawn in after the turn.
    const t = l.since(0.36)
    const home = ramp01(t, 1.24, 1.46)
    const laid = back ? 2.6 + 0.69 * smooth(home) : x - 0.51 + 0.33 * f
    for (const u of [-0.46, 3.34]) for (const [y0, y1] of [[-1.2, -0.195], [0.195, 1.2]]) {
      rect(g, u, y0, 0.12, y1 - y0, p.c)
      for (const d of [0, 0.12]) line(g, p.ink, 0.04, [u + d, y0], [u + d, y1])
    }
    // One new row on the way across. The cloth advances on the empty return.
    for (let i = 0; i < 21; i++) {
      const u = i * 0.17 - 0.2
      const pull = Math.max(0, 1 - Math.abs(x - u)) * (i % 2 ? 1 : -1)
      line(g, i % 2 ? p.a : p.b, 0.04, [u, -1.16], [u + pull * 0.059, 0], [u, 0.47], [u, 1.16])
      for (let j = 0; j < 6; j++) {
        const wide = j ? 0.172 : Math.min(0.172, laid - u + 0.086)
        if (wide <= 0) continue
        const colour = (pass - j) % 2 ? p.a : p.b
        rect(g, u - 0.086, 0.46 + (j + feed) * 0.12, wide, 0.109, (i + j + pass) % 2 ? colour : p.pale)
      }
    }
    const [out, end] = [smooth(ramp01(t, 0, 0.08)), smooth(ramp01(t, 1.46, 1.62))]
    const [ex, ey] = [laid - 0.02, 0.5 + feed * 0.12]
    const [tx, ty] = [x + (ex - x) * end, 0.24 + (ey - 0.24) * end]
    if (end < 1) line(g, thread, 0.043, [tx, ty], [tx + (ex - tx) * out, ty + (ey - ty) * out])
    for (const y of [-1.31, 1.14]) rect(g, -0.46, y, 3.92, 0.18, p.c, p.ink)
    curve(g, [[x - 0.69, 0], [x, -0.32], [x + 0.69, 0], [x, 0.32]], true)
    paint(g, p.c, p.ink, 0.046)
    dot(g, x, 0, 0.23, p.ink)
  },
})

const skein = contraption<number[]>({
  name: 'the skein', on: ['RRRRRR'], big: true, firm: true,
  clear: (on) => stage(on, -2, 0),
  make() {
    // A turn takes a beat and a half. The ball winding off misses the next one winding on.
    const path = new Path()
    const spindles = [0.85, 3.15]
    const speed = TAU * 0.9 / 3
    for (const x of spindles) path.to(x, 0, speed).round(x, -0.9, 0.9, Math.PI / 2, -3 * Math.PI / 2, 3)
    return { path: path.to(4.5, 0, speed), s: spindles }
  },
  draw(l, spindles) {
    const { g, pal: p, clock } = l
    rail(l, seam, [-0.5, 0], [4.5, 0])
    for (const x of spindles) {
      oval(g, x, -0.9, 0.9, 0.9)
      stripe(g, p.ink, 0.2)
      stripe(g, p.pale, 0.15)
      stripe(g, p.a, 0.068)
      button(g, p, x, -0.9, 0.795, -clock * TAU / 3, x > 1 ? p.b : p.c)
    }
  },
})

/** Up with the foot, along the arm, and down by the hand wheel. It sews between customers. */
const SEW = { x: 0.2, arm: -1.5, wx: 2.5, wr: 0.75, lift: 0.5 }
const sewing = contraption<{ on: number; top: number }>({
  name: 'the sewing machine', on: ['RRRRR'], big: true, firm: true,
  clear: (on) => stage(on, -2, 0),
  make() {
    const path = new Path().stop(SEW.x, 0)
    const on = path.t
    path.in(SEW.x, SEW.arm, SEW.lift, 'inout').to(SEW.wx, SEW.arm, 2.3)
    const top = path.t
    path.round(SEW.wx, SEW.arm + SEW.wr, SEW.wr, -Math.PI / 2, Math.PI / 2, 1).to(3.5, 0, 2)
    return { path, s: { on, top } }
  },
  draw(l, { on, top }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const y = t < SEW.lift ? l.at(on + t).y : posed(t, [[SEW.lift, SEW.arm], [0.62, SEW.arm], [0.94, 0.06], [1.12, -0.5], [1.28, 0.06], [1.46, -0.5], [1.64, 0], [2, 0]])[0]
    // Head, arm and pillar are one casting.
    poly(g, [[-0.14, -1.28], [2.5, -1.28], [2.5, -0.74], [2.2, -0.6], [2.2, 0.24], [1.5, 0.24], [1.5, -0.6], [1.36, -0.74], [0.56, -0.74], [0.56, -0.56], [-0.14, -0.56]])
    paint(g, p.b, p.ink, 0.06)
    for (let i = 0; i < 6; i++) cross(g, 0.74 + i * 0.18, -1.01, p.c)
    spool(g, p, 1.3, -1.78, p.a)
    line(g, p.ink, 0.07, [1.3, -2.22], [1.3, -2.32])
    rail(l, seam, [-0.5, 0], [SEW.x - 0.26, 0])
    rail(l, seam, [SEW.wx - 0.3, 0], [3.5, 0])
    round(g, -0.38, 0.22, 3.76, 0.2, 0.06)
    paint(g, p.b, p.ink, 0.05)
    // Bar, needle and foot are one piece, and run up and down behind the plate on the head. The bar never leaves it.
    if (y < -0.02) line(g, p.ink, 0.04, [SEW.x, y + 0.25], [SEW.x, Math.min(0.22, y + 0.56)])
    line(g, p.a, 0.032, [SEW.x + 0.02, y + 0.24], [SEW.x, Math.max(y + 0.24, Math.min(0.2, y + 0.48))])
    line(g, p.ink, 0.12, [SEW.x, y - 0.92], [SEW.x, Math.max(y + 0.2, -0.9)])
    line(g, p.pale, 0.06, [SEW.x, y - 0.92], [SEW.x, Math.max(y + 0.2, -0.9)])
    // The thread goes through an eye on the top of the head and behind the foot to the needle, and there is always enough of it.
    line(g, p.ink, 0.05, [0.46, -1.28], [0.46, -1.38])
    dot(g, 0.46, -1.4, 0.055, p.c, p.ink, 0.034)
    line(g, p.a, 0.032, [1.02, -1.92], [0.46, -1.4], [SEW.x + 0.02, y + 0.24])
    round(g, SEW.x - 0.13, -1.12, 0.26, 0.42, 0.05)
    paint(g, p.b, p.ink, 0.045)
    curve(g, [[SEW.x - 0.3, y + 0.12], [SEW.x - 0.22, y + 0.24], [SEW.x + 0.22, y + 0.24], [SEW.x + 0.3, y + 0.12]])
    paint(g, null, p.ink, 0.11)
    curve(g, [[SEW.x - 0.3, y + 0.12], [SEW.x - 0.22, y + 0.24], [SEW.x + 0.22, y + 0.24], [SEW.x + 0.3, y + 0.12]])
    paint(g, null, p.c, 0.055)
    // The hand wheel is a button, with a place for a ball at every quarter.
    frame(g, SEW.wx, SEW.arm + SEW.wr, TAU * l.since(top) / l.T, () => {
      g.beginPath()
      for (let i = 0; i < 4; i++) {
        const a = i * TAU / 4 - Math.PI / 2
        g.arc(SEW.wr * Math.cos(a), SEW.wr * Math.sin(a), BALL + 0.02, a + Math.PI + 1.42, a + Math.PI - 1.42, true)
        g.arc(0, 0, SEW.wr - 0.02, a + 0.36, a + TAU / 4 - 0.36)
      }
      g.closePath()
      paint(g, p.a, p.ink, 0.055)
      g.setLineDash([0.09, 0.07])
      dot(g, 0, 0, 0.42, p.a, p.pale, 0.034)
      g.setLineDash([])
      for (let i = 0; i < 4; i++) frame(g, 0, 0, i * TAU / 4 + TAU / 8, () => { dot(g, 0, 0.19, 0.066, p.ink); line(g, p.pale, 0.05, [0, 0.19], [0, 0]) })
    })
  },
})

/** Everything behind it is done up. */
const ZIP = { a: Math.atan2(-1, 1.76), long: Math.hypot(1.76, 1), up: 1.1 }
const zip = contraption<number>({
  name: 'the zip', on: ['RRURR'], big: true, firm: true,
  clear: (on) => stage(on, -1, 0),
  make() {
    const path = new Path().stop(0.12, 0)
    const on = path.t
    path.along((f) => [0.12 + 1.76 * pulled(f), -pulled(f)], ZIP.up, 40).to(2.5, -1)
    return { path, s: on }
  },
  draw(l, on) {
    const { g, pal: p } = l
    const t = l.since(on)
    const f = t < ZIP.up ? pulled(t / ZIP.up) : 1 - smooth(ramp01(t, ZIP.up + 0.12, l.T - 0.12))
    const at = f * ZIP.long
    // Tuck the two seams under the ends of the zip, including when the two sides are apart.
    rail(l, seam, [-0.5, 0], [0.12, 0])
    rail(l, seam, [1.88, -1], [2.5, -1])
    frame(g, 0.12, 0, ZIP.a, () => {
      const [s0, s1] = [-0.2, 2.12]
      const gap = (s: number) => 0.21 * smooth(ramp01(s, at + 0.1, at + 0.85))
      for (const d of [-1, 1]) {
        const edge = (w: number, off = 0) => Array.from({ length: 26 }, (_, i): Pt => { const s = s0 + off + (s1 - s0 - 2 * off) * i / 25; return [s, d * (gap(s) + w)] })
        poly(g, [...edge(0.03), ...edge(0.28).reverse()])
        paint(g, p.b, p.ink, 0.04)
        run(g, p.pale, 0.03, ...edge(0.2, 0.083))
        for (let i = 0; i < 18; i++) {
          const s = s0 + 0.09 + i * 0.13 + (d > 0 ? 0.065 : 0)
          if (s > s1 - 0.03) continue
          rect(g, s - 0.036, d > 0 ? gap(s) - 0.05 : -gap(s) - 0.1, 0.072, 0.15, p.c, p.ink, 0.018)
        }
      }
      // The slide, and the tag swinging from it.
      frame(g, at, 0, 0, () => {
        poly(g, [[-0.33, -0.16], [0.02, -0.34], [0.3, -0.34], [0.3, 0.34], [0.02, 0.34], [-0.33, 0.16]])
        paint(g, p.a, p.ink, 0.05)
      })
    })
  },
  over(l, on) {
    const { g, pal: p } = l
    const t = l.since(on)
    const f = t < ZIP.up ? pulled(t / ZIP.up) : 1 - smooth(ramp01(t, ZIP.up + 0.12, l.T - 0.12))
    const s = f * ZIP.long - 0.24
    const swing = t < ZIP.up ? 0.5 * Math.sin(Math.PI * t / ZIP.up) : -0.7 * Math.sin(Math.PI * ramp01(t, ZIP.up + 0.12, l.T - 0.12))
    frame(g, 0.12 + s * Math.cos(ZIP.a), s * Math.sin(ZIP.a), swing, () => {
      round(g, -0.08, -0.04, 0.16, 0.38, 0.075)
      paint(g, p.c, p.ink, 0.04)
      round(g, -0.028, 0.14, 0.056, 0.12, 0.028)
      paint(g, p.ink)
    })
  },
})
const pulled = (f: number) => 0.3 * f + 0.7 * smooth(f)

/* ------------------------------------------------------------------ along */

/** As far as it goes, and home with a snap. */
const tape = contraption<{ on: number; off: number; far: number }>({
  name: 'the tape measure', scraps: 'both', on: ALONG, weight: 1.4, legs: true,
  clear: (on) => row(runOf(on), 1),
  make(_rng, on) {
    const far = runOf(on) - 1.14
    const path = new Path().stop(0.02, 0).wait(0.04)
    const start = path.t
    path.along((f) => [0.02 + far * (0.35 * f + 0.65 * smooth(f)), 0], 0.28 + 0.34 * far, 30)
    const off = path.t
    return { path: path.wait(0.05).to(...exitOf(on), 1.7), s: { on: start, off, far } }
  },
  draw(l, { on, off, far }) {
    const { g, pal: p, n } = l
    const t = l.since(on)
    const d = off - on
    // Leave the hook time to stand back up even on the shortest beat.
    const snap = d + Math.min(0.32, (l.T - d) * 0.43)
    const home = snap + Math.min(0.24, (l.T - d) * 0.32)
    const x = t < d ? l.at(on + t).x : 0.02 + far * (1 - ramp01(t, snap, home) ** 2)
    rail(l, seam, [-0.5, 0], [-0.3, 0])
    rail(l, seam, [n - 0.66, 0], [n - 0.5, 0])
    // The figures are on the tape, and go out with it.
    g.save()
    g.lineCap = 'butt'
    const tip = x + 0.27
    rect(g, 0, 0.22, tip, 0.16, p.c, p.ink, 0.036)
    for (let i = 0; i < 24; i++) { const u = tip - 0.13 - i * 0.1; if (u > 0.05) line(g, p.ink, 0.022, [u, 0.23], [u, i % 5 === 4 ? 0.36 : 0.29]) }
    g.restore()
    // Its hook stands in front of the ball, and lies down to let it by.
    const down = smooth(ramp01(t, d, d + 0.06)) - smooth(ramp01(t, home + 0.06, Math.min(l.T, home + 0.18)))
    frame(g, tip, 0.3, down * 1.6, () => { round(g, -0.045, -0.32, 0.09, 0.4, 0.04); paint(g, p.a, p.ink, 0.034) })
    const jolt = 0.05 * wobble(Math.max(0, t - home), Math.min(0.5, l.T - home), 2)
    frame(g, 0.02 - jolt, 0.72, 0, () => {
      // The case has a flat top as far as the mouth, which the ball rolls over and the tape comes out of.
      const mouth = () => { g.beginPath(); g.roundRect(-0.42, -0.5, 0.57, 0.5, [0.06, 0.03, 0.03, 0.06]) }
      round(g, -0.42, -0.32, 0.84, 0.74, 0.2)
      paint(g, p.b, p.ink, 0.05)
      mouth()
      paint(g, p.b, p.ink, 0.05)
      round(g, -0.4, -0.3, 0.8, 0.7, 0.18)
      paint(g, p.b)
      dot(g, 0, 0, 0.3, p.pale, p.ink, 0.034)
      frame(g, 0, 0, x * 3.3, () => { for (const a of [0, 1, 2]) frame(g, 0, 0, a * TAU / 3, () => line(g, p.a, 0.06, [0, 0.08], [0, 0.2])) })
      dot(g, 0, 0, 0.07, p.a, p.ink, 0.026)
    })
  },
})

/** A ball leaves its shape in them, and takes it away with it. */
const pins = contraption<(x: number) => number>({
  name: 'the pins', scraps: 'both', on: ALONG,
  make(_rng, on) {
    const path = new Path().to(...exitOf(on))
    return { path, s: (x: number) => (x + 0.5) / 1.7 }
  },
  draw(l, at) {
    const { g, pal: p, n } = l
    rail(l, seam, [-0.5, 0], [-0.38, 0])
    rail(l, seam, [n - 0.62, 0], [n - 0.5, 0])
    const on: number[] = []
    l.near(0.4, 0.4, ([x]) => { on.push(x) })
    const many = Math.round((n - 0.5) / 0.15)
    for (let i = 0; i <= many; i++) {
      const x = -0.25 + (n - 0.5) * i / many
      const rest = 0.05 + 0.1 * wobble(Math.max(0, l.since(at(x)) - 0.13), 0.5, 2)
      const y = Math.min(0.29, Math.max(rest, ...on.map((b) => { const d = Math.abs(b - x); return d < BALL + 0.06 ? Math.sqrt((BALL + 0.06) ** 2 - d * d) : -1 })))
      line(g, p.ink, 0.028, [x, y], [x, 0.4])
      dot(g, x, y, 0.06, [p.a, p.c, p.b][i % 3], p.ink, 0.022)
    }
    round(g, -0.38, 0.34, n - 0.24, 0.15, 0.07)
    paint(g, p.a, p.ink, 0.04)
    run(g, p.pale, 0.022, [-0.3, 0.42], [n - 0.7, 0.42])
  },
})

/** There is no way past, except by way of all four feet. */
const kitten = contraption<{ x: number; hit: number[] }>({
  name: 'the kitten', scraps: 'both', on: ALONG, weight: 2, legs: true,
  clear: (on) => row(runOf(on), 1),
  make(_rng, on) {
    const x = (runOf(on) - 1) / 2
    const path = new Path().to(x - 0.86, 0)
    const hit: number[] = []
    for (const [i, u] of [-0.38, 0.36].entries()) {
      path.hop(x + u, 0.04, i ? 0.46 : 0.26, i ? 0.5 : 0.12)
      hit.push(path.t)
      path.in(x + u + 0.02, 0.17, 0.09, 'out').in(x + u + 0.05, 0.02, 0.08, 'in')
    }
    path.hop(x + 0.86, 0, 0.26, 0.2).to(...exitOf(on))
    return { path, s: { x, hit } }
  },
  draw(l, { x, hit }) {
    const { g, pal: p, n } = l
    rail(l, seam, [-0.5, 0], [x - 0.86, 0])
    rail(l, seam, [x + 0.86, 0], [n - 0.5, 0])
    const push = (at: number): number => {
      const t = l.since(at)
      return t < 0.17 ? l.at(at + t).y + BALL + 0.05 : t < 0.27 ? 0.27 - 0.1 * smooth((t - 0.17) / 0.1) : 0.17 + 0.2 * smooth(ramp01(t, 0.27, 0.5)) - 0.08 * smooth(1 - ramp01(l.until(at), 0, 0.2))
    }
    frame(g, x, 0, 0, () => {
      // A cushion, a tail over the end of it, and a good deal of stomach.
      round(g, -0.84, 1.2, 1.68, 0.24, 0.11)
      paint(g, p.b, p.ink, 0.045)
      run(g, p.pale, 0.028, [-0.68, 1.32], [0.68, 1.32])
      const wag = 0.09 * Math.sin(l.clock * Math.PI * 1.5)
      felt(g, p, p.c, 0.12, [-0.5, 1.05], [-0.76, 1.06], [-0.86, 0.82 + wag], [-0.72, 0.62 + wag])
      const paws: [number, number, number][] = [[-0.4, push(hit[0]), -0.36], [0.34, push(hit[1]), 0.3]]
      for (const [u, y, root] of paws) {
        felt(g, p, p.c, 0.15, [root + 0.12, 0.92], [root + 0.18, (0.92 + y) / 2 + 0.02], [u + 0.14, y + 0.05])
        oval(g, u + 0.14, y + 0.045, 0.094, 0.08)
        paint(g, p.pale, p.ink, 0.034)
      }
      curve(g, [[-0.6, 1.0], [-0.44, 0.84], [0, 0.8], [0.4, 0.86], [0.56, 1.04], [0.34, 1.2], [-0.4, 1.21]], true)
      paint(g, p.c, p.ink, 0.045)
      curve(g, [[-0.4, 0.88], [0, 0.82], [0.34, 0.89], [0.02, 1.0]], true)
      paint(g, p.pale)
      for (const [u, y, root] of paws) {
        felt(g, p, p.c, 0.16, [root, 0.96], [root - 0.1 * Math.sign(root), (0.96 + y) / 2 + 0.06], [u, y + 0.05])
        dot(g, root, 1.03, 0.12, p.c)
        oval(g, u, y + 0.05, 0.1, 0.085)
        paint(g, p.pale, p.ink, 0.034)
      }
      // It lies with its chin up, and watches.
      let look = 0
      l.near(0.4, 0.4, ([bx]) => { const d = (bx - x) / 0.9; look += Math.max(-1, Math.min(1, d)) * (1 - smooth(ramp01(Math.abs(d), 0.9, 1.45))) })
      frame(g, 0.62, 0.98, 0.2 + 0.16 * look, () => {
        for (const s of [-1, 1]) { poly(g, [[0.02 + s * 0.23, -0.04], [0.02 + s * 0.225, -0.36], [0.02 + s * 0.05, -0.17]]); paint(g, p.c, p.ink, 0.04) }
        oval(g, 0.02, 0, 0.26, 0.225)
        paint(g, p.c, p.ink, 0.045)
        for (const u of [-0.06, 0.02, 0.1]) line(g, p.ink, 0.026, [u, -0.2], [u, -0.12])
        for (const u of [-0.09, 0.11]) { oval(g, u, -0.03, 0.045, 0.055); paint(g, p.pale, p.ink, 0.02); dot(g, u + 0.016 * look, -0.045, 0.024, p.ink) }
        shape(g, p.a, [-0.025, 0.04], [0.045, 0.04], [0.01, 0.075])
        for (const s of [-1, 1]) line(g, p.ink, 0.016, [0.01 + s * 0.13, 0.08], [0.01 + s * 0.37, 0.06 + 0.03 * s])
      })
    })
  },
})

/* ------------------------------------------------------------------ up a step */

/** Undone, it goes off. */
const FLICK = { r: 0.98, h: 0.35, go: 0.62, dur: 0.17 }
const safetyPin = contraption<{ x: number; on: number }>({
  name: 'the safety pin', scraps: 'in', on: ['RURR', 'RRURR'], weight: 1.4,
  clear: corners,
  make(_rng, on) {
    const x = stepAt(on)
    const at = (a: number): Pt => [x + 0.98 - FLICK.r * Math.cos(a) + FLICK.h * Math.sin(a), 0.35 - FLICK.r * Math.sin(a) - FLICK.h * Math.cos(a)]
    const path = new Path().stop(x, 0).wait(0.14)
    const start = path.t
    path.along((f) => at(FLICK.go * f * f), FLICK.dur, 14).hop(x + 0.84, -1, 0.3, 0.16).to(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p } = l
    rail(l, seam, [-0.5, 0], [x - 0.36, 0])
    rail(l, seam, [x + 0.72, -1], [x + 1.5, -1])
    const t = l.since(on)
    const back = smooth(ramp01(t, 0.56, l.T - 0.42))
    const a = t < FLICK.dur ? FLICK.go * (t / FLICK.dur) ** 2 : (0.8 - 0.18 * Math.max(0, 1 - (t - FLICK.dur) / 0.05) + 0.16 * wobble(t - FLICK.dur, 0.5, 3)) * (1 - back)
    // The spring is one whole turn of the wire, and the arm that comes off it has a point.
    const wire = (lw: number, ink: string, tip: number) => {
      disc(g, x + 0.98, 0.335, 0.108)
      paint(g, null, ink, lw)
      line(g, ink, lw, [x + 0.98, 0.443], [x - 0.12, 0.443])
      frame(g, x + 0.98, 0.35, a, () => shape(g, ink, [0, -0.12 - lw / 2], [-0.86, -0.12 - lw / 2], [tip, -0.12], [-0.86, -0.12 + lw / 2], [0, -0.12 + lw / 2]))
    }
    wire(0.105, p.ink, -1.2)
    wire(0.045, p.pale, -1.09)
    // The cap turns aside for as long as it is open.
    const open = smooth(ramp01(l.until(on), 0.1, 0)) + (t < l.T - 0.42 ? 1 : 1 - smooth(ramp01(t, l.T - 0.42, l.T - 0.32)))
    frame(g, x - 0.14, 0.44, -0.75 * open, () => {
      round(g, -0.13, -0.27, 0.24, 0.32, 0.1)
      paint(g, p.c, p.ink, 0.04)
    })
  },
})

/** She is always glad of a head, and will let anybody have it who asks. */
const dummy = contraption<{ x: number; on: number }>({
  name: 'the dressmaker’s dummy', scraps: 'both', on: UP, weight: 2, legs: true,
  clear: (on) => [[stepAt(on), 1]],
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().stop(x, 0).wait(0.08)
    const start = path.t
    path.in(x, -1.05, RISE, 'inout')
    // She bows, and off it comes.
    path.along((f) => { const a = 0.34 * f * f; return [x + 0.62 * Math.sin(a), -0.43 - 0.62 * Math.cos(a)] }, 0.2, 10)
    path.to(x + 0.46, -1, 1.5).to(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const f = t < RISE ? (1 - Math.cos(Math.PI * t / RISE)) / 2 : 1 - smooth(ramp01(t, Math.min(RISE + 0.36, l.T - 0.6), l.T - 0.44))
    const bow = 0.34 * (ramp01(t, RISE, RISE + 0.2) ** 2 - smooth(ramp01(t, RISE + 0.24, RISE + 0.44)))
    const y = -1.05 * f
    rail(l, seam, [-0.5, 0], [x - 0.3, 0])
    rail(l, seam, [x + 0.36, -1], [l.at(1e9).x, -1])
    line(g, p.ink, 0.11, [x, y + 0.9], [x, 1.1])
    line(g, p.c, 0.05, [x, y + 0.9], [x, 1.1])
    round(g, x - 0.44, 1.38, 0.88, 0.1, 0.045)
    paint(g, p.b, p.ink, 0.04)
    run(g, p.pale, 0.022, [x - 0.332, 1.43], [x + 0.332, 1.43])
    for (const d of [-1, 1]) felt(g, p, p.c, 0.05, [x + d * 0.04, 1.14], [x + d * 0.15, 1.21], [x + d * 0.3, 1.32])
    rect(g, x - 0.1, 1.02, 0.2, 0.17, p.c, p.ink, 0.035)
    frame(g, x, y + 0.62, bow, () => {
      curve(g, [[0, -0.42], [-0.1, -0.4], [-0.13, -0.32], [-0.26, -0.25], [-0.25, -0.04], [-0.15, 0.12], [-0.24, 0.36], [0, 0.39], [0.24, 0.36], [0.15, 0.12], [0.25, -0.04], [0.26, -0.25], [0.13, -0.32], [0.1, -0.4]], true)
      paint(g, p.a, p.ink, 0.048)
      run(g, p.pale, 0.028, [0, -0.3], [0, 0.36])
      for (const d of [-1, 1]) { curve(g, [[d * 0.13, -0.28], [d * 0.1, 0.1], [d * 0.13, 0.35]]); paint(g, null, p.ink, 0.022) }
      oval(g, 0, -0.4, 0.13, 0.045)
      paint(g, p.c, p.ink, 0.034)
    })
  },
})
const RISE = 0.6

/** It weighs less than a ball, but it means it more. */
const thimble = contraption<{ x: number; on: number }>({
  name: 'the thimble and the mouse', scraps: 'out', on: ['RRUR', 'RRURR'], weight: 2,
  clear: corners,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().stop(x, 0).wait(0.1)
    const start = path.t
    path.in(x, -1.02, WEIGH, 'inout').along((f) => [x + 0.2 * f * f, -1.02 - 0.03 * f], 0.14, 8).hop(x + 0.44, -1, 0.14, 0.02).to(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p } = l
    const y = thimbleAt(l, on)
    rail(l, seam, [-0.5, 0], [x - 0.34, 0])
    rail(l, seam, [x + 0.38, -1], [l.at(1e9).x, -1])
    // Two buttons for pulleys, and the rope goes over the top of both.
    const by = -1.35
    const paw = -1.11 - y * 0.445
    for (const d of [0.1, 0.64]) button(g, p, x - d, by, 0.095, y * 9, p.b)
    g.beginPath()
    g.moveTo(x, y - 0.24)
    g.arc(x - 0.1, by, 0.1, 0, -Math.PI / 2, true)
    g.arc(x - 0.64, by, 0.1, -Math.PI / 2, -Math.PI, true)
    g.lineTo(x - 0.74, paw + 0.06)
    paint(g, null, p.ink, 0.03)
    // The handle is hitched to the rim at both ends, whichever way the rim is tipped.
    const tip = tipped(l, on)
    const [u, v] = [0.25 * Math.cos(tip), 0.25 * Math.sin(tip)]
    const bow = ([ax, ay]: Pt, [cx, cy]: Pt): Pt => [(ax + cx) / 2 + 0.22 * (cy - ay), (ay + cy) / 2 - 0.22 * (cx - ax)]
    const [left, top, right]: Pt[] = [[x - u, y + 0.06 - v], [x, y - 0.25], [x + u, y + 0.06 + v]]
    curve(g, [left, bow(left, top), top, bow(top, right), right])
    paint(g, null, p.ink, 0.034)
    // It hangs on by its paws, feeling for the floor on the way down and with its feet up on the way back.
    const t = l.since(on)
    const up = Math.min(WEIGH + 0.45, l.T - 0.4)
    const [reach, trail] = posed(t, [[0, 0.35, 0], [0.2, 0.7, 1], [0.44, 1, 1], [WEIGH + 0.04, 0.95, 0], [WEIGH + 0.2, 1, 0], [up, 0, -0.5], [l.T - 0.3, 0.1, 0.2], [l.T, 0.35, 0]])
    frame(g, x - 0.74, paw, 0.2 * Math.sin(t * 9) * (1 - ramp01(t, 0, 1)), () => frame(g, 0, 0.25, 0, () => {
      const lag = (a: Pt, b: Pt): Pt => [a[0] + (b[0] - a[0]) * trail, a[1] + (b[1] - a[1]) * trail]
      felt(g, p, p.a, 0.02, [0.02, 0.2], lag([0.13, 0.33], [0.17, 0.29]), lag([0.08, 0.44], [0.25, 0.21]), lag([0.17, 0.51], [0.24, 0.08]))
      for (const d of [-1, 1]) {
        const foot: Pt = [d * (0.13 - 0.05 * reach), 0.28 + 0.13 * reach]
        const knee = elbow([d * 0.06, 0.22], foot, 0.1, 0.1, d > 0 ? -1 : 1)
        line(g, p.ink, 0.09, [d * 0.06, 0.22], knee, foot, [foot[0] + d * 0.035, foot[1]])
        line(g, p.pale, 0.032, [d * 0.06, 0.22], knee, foot, [foot[0] + d * 0.035, foot[1]])
      }
      oval(g, 0, 0.1, 0.13, 0.19)
      paint(g, p.pale, p.ink, 0.036)
      for (const [ink, lw] of [[p.ink, 0.09], [p.pale, 0.032]] as const) for (const d of [-1, 1]) line(g, ink, lw, [d * 0.09, 0.03], elbow([d * 0.09, 0.03], [d * 0.02, -0.25], 0.17, 0.17, d > 0 ? 1 : -1), [d * 0.02, -0.25])
      for (const d of [-1, 1]) dot(g, d * 0.1, -0.15, 0.065, p.a, p.ink, 0.026)
      oval(g, 0, -0.07, 0.1, 0.105)
      paint(g, p.pale, p.ink, 0.034)
      for (const d of [-1, 1]) dot(g, d * 0.04, -0.09, 0.017, p.ink)
      dot(g, 0, -0.03, 0.02, p.a)
      for (const d of [-1, 1]) dot(g, d * 0.022, -0.25 + d * 0.02, 0.034, p.pale, p.ink, 0.024)
    }))
  },
  over(l, { x, on }) {
    const { g, pal: p } = l
    frame(g, x, thimbleAt(l, on) + 0.06, tipped(l, on), () => {
      curve(g, [[-0.26, 0], [-0.21, 0.22], [-0.1, 0.31], [0.1, 0.31], [0.21, 0.22], [0.26, 0]])
      g.closePath()
      paint(g, p.c, p.ink, 0.044)
      for (let j = 0; j < 2; j++) for (let i = 0; i < 4 - j; i++) dot(g, (i - (3 - j) / 2) * 0.105, 0.12 + j * 0.095, 0.022, p.ink)
      rect(g, -0.28, -0.03, 0.56, 0.08, p.c, p.ink, 0.034)
    })
  },
})
const WEIGH = 0.62
const tipped = (l: Live, on: number): number => {
  const t = l.since(on)
  return 1.05 * (smooth(ramp01(t, WEIGH, WEIGH + 0.14)) - smooth(ramp01(t, WEIGH + 0.18, WEIGH + 0.36)))
}
/** Where what is in the thimble is: it waits a little under the line, and comes up under the ball. */
function thimbleAt(l: Live, on: number): number {
  const t = l.since(on)
  const u = l.until(on)
  if (t < WEIGH) return -1.02 * (1 - Math.cos(Math.PI * t / WEIGH)) / 2
  return u < 0.1 ? 0.13 * smooth(u / 0.1) : posed(t, [[WEIGH, -1.02], [WEIGH + 0.2, -1.02], [l.T - 0.34, 0.13], [l.T - 0.1, 0.13]])[0]
}

/* ------------------------------------------------------------------ down a step */

/** Whoever this belongs to has been wondering where it all goes. */
const pocket = contraption<{ x: number; in: number }>({
  name: 'the pocket with a hole in it', on: DOWN, weight: 1.6,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().to(x - 0.12, 0).hop(x, 0.5, 0.27, 0.06)
    const start = path.t
    path.in(x, 0.58, 0.1, 'out').wait(0.07).in(x, 1, 0.24, 'in').hop(x + 0.1, 1, 0.13, 0.06).to(...exitOf(on))
    return { path, s: { x, in: start } }
  },
  draw(l, { x, in: at }) {
    const { g, pal: p } = l
    rail(l, seam, [-0.5, 0], [x - 0.14, 0])
    rail(l, seam, [x - 0.2, 1], [l.at(1e9).x, 1])
    // The inside of it, from corner to corner, and down behind the hole.
    curve(g, [[x - 0.35, 0.28], [x, 0.18], [x + 0.35, 0.28]])
    g.lineTo(x + 0.24, 0.72)
    g.lineTo(x - 0.24, 0.72)
    g.closePath()
    paint(g, p.ink, p.ink, 0.045)
    cloth(l, x, at, false)
  },
  over(l, { x, in: at }) {
    cloth(l, x, at, true)
  },
})
/** The way round the hole, the other way about from the pocket, so that it is left out when that is filled. */
const HOLE: Pt[] = [[-1, 0.1], [-0.35, 0.9], [0.5, 0.95], [1, 0.15], [0.75, -0.7], [0.1, -1], [-0.55, -0.8]]
/** The front of it, or only what is over the hole: a ball comes out from behind that, and goes down in front of the rest. */
function cloth(l: Live, x: number, at: number, over: boolean): void {
  const { g, pal: p } = l
  const t = l.since(at)
  const u = l.until(at)
  const heavy = t < 0.36 ? 0.07 * smooth(ramp01(t, 0, 0.1)) * (1 - smooth(ramp01(t, 0.24, 0.36))) : -0.03 * wobble(t - 0.36, 0.5, 2)
  const sag = 0.34 + 0.06 * smooth(ramp01(u, 0.12, 0)) * (t > 1 ? 1 : 0) + heavy * 0.6
  const hole = 0.61 + heavy * 0.8
  // It gives as a ball goes through.
  const y = u < 0.2 ? l.at(at - u).y : t < 0.41 ? l.at(at + t).y : 2
  const wide = Math.max(0.17, Math.sqrt(Math.max(0, 0.05 - (y - hole) ** 2)))
  g.save()
  if (over) { g.beginPath(); g.rect(x - 0.5, 0, 1, hole); g.clip() }
  curve(g, [[x - 0.35, 0.28], [x, sag], [x + 0.35, 0.28]])
  for (const [a, b] of [[0.35, 0.7], [0.1, 0.84 + heavy], [-0.1, 0.84 + heavy], [-0.35, 0.7]]) g.lineTo(x + a, b)
  g.closePath()
  curveOn(g, HOLE.map(([a, b]): Pt => [x + a * wide, hole + b * 0.1]), true)
  paint(g, p.b, p.ink, 0.045)
  for (const d of [-1, 1]) {
    run(g, p.c, 0.028, [x + d * 0.27, 0.38], [x + d * 0.27, 0.66], [x + d * 0.11, 0.75 + heavy * 0.9])
    dot(g, x + d * 0.29, 0.33, 0.035, p.c, p.ink, 0.02)
  }
  g.restore()
}

/** It holds the strap up. It has been meaning to be seen to. */
const loose = contraption<{ x: number; on: number }>({
  name: 'the loose button', scraps: 'out', on: DOWN, weight: 1.4,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().stop(x + 0.02, 0).wait(0.16)
    const start = path.t
    path.along((f) => {
      const a = STRAP.a * f * f
      const d = 0.48 + 0.32 * f * f
      return [x - 0.46 + d * Math.cos(a) + 0.24 * Math.sin(a), 0.24 + d * Math.sin(a) - 0.24 * Math.cos(a)]
    }, STRAP.dur, 20)
    path.in(x + 0.3, 1, 0.09).to(...exitOf(on), 2)
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const u = l.until(on)
    // Up and done up again before anybody is on it.
    const back = smooth(ramp01(t, Math.min(0.6, l.T - 0.98), l.T - 0.74))
    const a = t < STRAP.dur ? STRAP.a * (t / STRAP.dur) ** 2 : (STRAP.a + 0.3 * wobble(t - STRAP.dur, 0.6, 2)) * (1 - back)
    rail(l, seam, [-0.5, 0], [x - 0.4, 0])
    rail(l, seam, [x + 0.24, 1], [l.at(1e9).x, 1])
    cross(g, x + 0.34, 0.2, p.ink, 0.036)
    // The fixed end stays sewn to the lower edge even when the strap hangs straight down.
    line(g, p.ink, 0.09, [x - 0.445, 0.21], [x - 0.445, 0.28])
    const give = 0.05 * (smooth(ramp01(u, 0.16, 0)) + 1 - smooth(ramp01(t, 0, 0.08)))
    frame(g, x - 0.46, 0.27, a + give, () => {
      g.save()
      g.lineCap = 'butt'
      round(g, -0.02, -0.07, 0.94, 0.14, 0.05)
      paint(g, p.a, p.ink, 0.038)
      run(g, p.pale, 0.026, [0.04, 0], [0.66, 0])
      line(g, p.ink, 0.034, [0.7, 0], [0.86, 0])
      g.restore()
    })
    cross(g, x - 0.445, 0.24, p.pale, 0.045)
    // Off it comes, as far as its thread will let it.
    const hang = t < 0.05 ? t / 0.05 : 1 - smooth(ramp01(t, l.T - 0.72, l.T - 0.58))
    const swing = 0.9 * wobble(Math.max(0, t - 0.05), 1.1, 3)
    const [bx, by] = [x + 0.33 + 0.06 * hang + 0.07 * swing * hang, 0.27 + 0.2 * hang + give]
    if (hang > 0.05) line(g, p.ink, 0.028, [x + 0.34, 0.2], [bx, by])
    button(g, p, bx, by, 0.15, swing + give * 6, p.c)
  },
})
const STRAP = { a: 1.08, dur: 0.26 }

/* ------------------------------------------------------------------ straight up */

/** Somebody is going to have a scarf. A row and it is a little higher, and another row. */
const ROW = 0.125
const CLICK = 0.058
const knitting = contraption<{ on: number; off: number; rows: number }>({
  name: 'the knitting', on: LIFT, weight: 1.6,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, 0.5).to(0, 0.25)
    const start = path.t
    const rows = Math.round((n - 0.75) / ROW)
    path.along((f) => { const q = f * rows; const k = Math.min(rows - 1, Math.floor(q)); return [0, 0.25 - ROW * (k + 0.35 * (q - k) + 0.65 * smooth(q - k))] }, rows * CLICK, rows * 5)
    const off = path.t
    return { path: path.to(...exitOf(on)), s: { on: start, off, rows } }
  },
  draw(l, { on, off, rows }) {
    const { g, pal: p, n } = l
    const t = l.since(on)
    const d = off - on
    const low = 0.45
    const top = t < d ? l.at(on + t).y + BALL : low - rows * ROW * (1 - ramp01(t, d + 0.08, l.T - 0.14))
    // It is all there from the start, and only uncovered.
    g.save()
    g.beginPath()
    g.rect(-0.5, top, 1, 0.5 - top)
    g.clip()
    for (let j = 0; j < n * 8; j++) {
      const y = 0.5 - (j + 1) * ROW
      const c = Math.floor(j / 3) % 2 ? p.pale : p.a
      rect(g, -0.29, y, 0.58, ROW + 0.01, c)
      for (let i = 0; i < 6; i++) { const u = -0.29 + (i + 0.5) * 0.0967; line(g, p.ink + '88', 0.018, [u - 0.036, y + 0.02], [u, y + 0.1], [u + 0.036, y + 0.02]) }
    }
    line(g, p.ink, 0.04, [-0.29, 0.5], [-0.29, -n])
    line(g, p.ink, 0.04, [0.29, 0.5], [0.29, -n])
    g.restore()
    // Cast off, and cast on.
    for (const y of [top + 0.014, 0.486]) line(g, p.ink, 0.028, [-0.296, y], [0.296, y])
    // Two needles, turn about.
    const rock = t < d ? Math.cos(t / CLICK * Math.PI)
      : Math.cos(rows * Math.PI) * (1 - smooth(ramp01(t, d, d + CLICK))) + smooth(ramp01(t, l.T - CLICK, l.T))
    for (const s of [-1, 1]) {
      const dig = 0.5 - s * 0.5 * rock
      const y = top + 0.02
      frame(g, s * (0.1 - 0.12 * dig), y, s * (-0.5 - 0.14 * dig), () => {
        line(g, p.ink, 0.07, [0, 0], [s * 0.38, 0])
        line(g, p.c, 0.034, [0, 0], [s * 0.38, 0])
        dot(g, s * 0.38, 0, 0.05, p.b, p.ink, 0.026)
      })
    }
    // Undone again, it comes out all crinkled, and slides off over the needle. The next rows take it up.
    const drop = Math.min(1, (0.46 - top) / 0.4)
    const loose = (0.26 + 0.34 * drop) * (t < d ? 1 - ramp01(t, 0, d * 0.6) : ramp01(t, d + 0.08, d + 0.4))
    if (loose > 0.02) {
      const pts = Array.from({ length: Math.ceil(loose / 0.04) + 1 }, (_, i): Pt => {
        const s = Math.min(loose, i * 0.04)
        const over = Math.min(1, s / 0.2)
        const crinkle = -0.03 * Math.cos(s / 0.04 * Math.PI) * ramp01(s, 0.2, 0.24)
        return [0.27 + 0.13 * over + crinkle, top + 0.03 - 0.17 * Math.sin(over * 2.4) + Math.max(0, s - 0.2) * 1.05 * drop]
      })
      curve(g, pts)
      paint(g, null, p.ink, 0.05)
      curve(g, pts)
      paint(g, null, p.a, 0.026)
    }
  },
})

/** Pulled down as far as it will go, which it does not like. */
const elastic = contraption<{ on: number; off: number }>({
  name: 'the elastic', on: LIFT, weight: 1.3,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, 0.5).stop(0, 0.16).in(0, 0.24, 0.12, 'inout')
    const start = path.t
    path.along((f) => [0, 0.24 - (n - 0.26) * (0.26 * f + 0.74 * smooth(f))], 0.2 + 0.12 * n, 30)
    return { path, s: { on: start, off: path.t } }
  },
  draw(l, { on, off }) {
    const { g, pal: p, n } = l
    const t = l.since(on)
    const u = l.until(on)
    const d = off - on
    const pegs = -n + 0.92
    const ball = t < d ? l.at(on + t).y : -n
    const [slack, low] = [pegs + 0.12, 0.24]
    // It goes with the ball as far as the pegs, and a little further, and shakes.
    let y = ball
    let gone = 9
    if (t >= d || ball < pegs - 0.1) {
      let a = 0
      while (a < d && l.at(on + a).y > pegs - 0.1) a += 0.01
      gone = t - a
      y = slack - (slack - pegs + 0.1) * Math.max(0, 1 - gone / 0.08) + 0.3 * wobble(Math.max(0, gone - 0.08), 0.5, 3)
    }
    const pull = smooth(ramp01(t, d + 0.2, l.T - 0.28))
    if (t >= d) y += (low - 0.08 - y) * pull
    if (u < 0.12) y = low - 0.08 * smooth(u / 0.12)
    const bite = y + BALL + 0.03
    // What draws it down is wound on this.
    line(g, p.ink, 0.024, [0, bite], [0.41, 0.41])
    frame(g, 0.41, 0.41, y * 5, () => { dot(g, 0, 0, 0.085, p.b, p.ink, 0.034); line(g, p.pale, 0.03, [-0.043, 0], [0.043, 0]) })
    const taut = ramp01(y, pegs, low)
    // Square about a ball, and round without one.
    const hang = Array.from({ length: 21 }, (_, i): Pt => { const u = i / 10 - 1; return [0.4 * u, pegs + (bite - pegs) * (1 - Math.abs(u) ** (2 + 5 * taut))] })
    const band = (ink: string, lw: number) => { curve(g, hang); paint(g, null, ink, lw) }
    band(p.ink, 0.15 - 0.05 * taut)
    band(p.a, 0.09 - 0.04 * taut)
    for (const s of [-1, 1]) button(g, p, s * 0.4, pegs, 0.09, 0, p.c)
  },
})

/* ------------------------------------------------------------------ straight down */

/** One to the next, all down the front. */
const buttons = contraption<{ hit: number[] }>({
  name: 'the button front', on: [...FALL, 'DDDDD'], weight: 1.3,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, -0.5)
    const hit: number[] = []
    for (let i = 0; i < n * 2 - 1; i++) {
      const s = i % 2 ? 1 : -1
      const y = 0.06 + i * 0.5
      path.hop(s * (0.27 - 0.36), y - 0.23, i ? 0.17 : 0.18, 0.012)
      hit.push(path.t)
      path.round(s * 0.27, y, 0.43, s < 0 ? -0.57 : Math.PI + 0.57, s < 0 ? -0.08 : Math.PI + 0.08, 0.12)
    }
    return { path: path.to(0, n - 0.5, 2.1), s: { hit } }
  },
  draw(l, { hit }) {
    const { g, pal: p } = l
    hit.forEach((at, i) => {
      const s = i % 2 ? 1 : -1
      const t = l.since(at)
      const spin = t < 0.12 ? smooth(t / 0.12) : Math.cos((t - 0.12) * 13) * Math.max(0, 1 - (t - 0.12) / 0.9) ** 2
      const [x, y] = [s * (0.27 + 0.02 * spin), 0.06 + i * 0.5 + 0.02 * spin]
      // Sewn on by the middle, it tips up to let a ball by. The far edge stays where it is.
      const b = l.at(at + Math.min(t, 0.4))
      const give = Math.max(0, 0.42 - Math.hypot(x - b.x, y - b.y)) / 2
      const way = Math.atan2(y - b.y, x - b.x)
      frame(g, x + give * Math.cos(way), y + give * Math.sin(way), way, () => button(g, p, 0, 0, 0.21, -s * 0.7 * spin - way, [p.a, p.b, p.c][i % 3]), 1 - give / 0.21, 1)
    })
  },
})

/** It turns as it goes down, and what it lets out is thread. */
const spindle = contraption<{ on: number; off: number }>({
  name: 'the drop spindle', on: ['DDD'], weight: 1.4,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, -0.5).to(0, -0.02)
    const start = path.t
    path.along((f) => [0, -0.02 + (n - 0.86) * (0.4 * f + 0.6 * smooth(f))], (n - 0.86) * 0.62, 30)
    const off = path.t
    return { path: path.to(0, n - 0.5, 1.9), s: { on: start, off } }
  },
  draw(l, s) {
    const { g, pal: p } = l
    const { y, a } = spun(l, s)
    // A stirrup of wood to hang it from, under the end of the track.
    felt(g, p, p.c, 0.05, [-0.2, -0.48], [-0.16, -0.38], [0, -0.35], [0.16, -0.38], [0.2, -0.48])
    line(g, p.a, 0.034, [0, -0.35], [0, y - 0.33])
    whorl(g, p, y, a, false)
    for (let i = 0; i < 3; i++) line(g, p.ink, 0.026, [0, y - 0.33], [0.29 * Math.cos(a + i * TAU / 3), y + 0.04 + 0.055 * Math.sin(a + i * TAU / 3)])
    dot(g, 0, y - 0.33, 0.045, p.c, p.ink, 0.024)
  },
  over(l, s) {
    const { y, a } = spun(l, s)
    whorl(l.g, l.pal, y, a, true)
  },
})
function spun(l: Live, { on, off }: { on: number; off: number }): { y: number; a: number } {
  const t = l.since(on)
  const d = off - on
  const [top, low] = [l.at(on).y, l.at(off).y]
  const y = t < d ? l.at(on + t).y : low + (top - low) * smooth(ramp01(t, d + 0.1, l.T - 0.24))
  return { y, a: (y - top) * 8 }
}
/** A ring with five blocks painted on it, all of it; and then the near half again, in front of the ball. */
function whorl(g: G, p: Pal, y: number, a: number, near: boolean): void {
  // Each coat of the near half goes on a hair higher up than the one under it, which would show across it where the halves meet.
  const coat = (ink: string, lw: number, top: number, from = 0, to = TAU) => {
    g.save()
    g.lineCap = 'butt'
    if (near) { g.beginPath(); g.rect(-0.5, y + top, 1, 0.3); g.clip() }
    g.beginPath()
    g.ellipse(0, y + 0.04, 0.37, 0.12, 0, from, to)
    paint(g, null, ink, lw)
    g.restore()
  }
  coat(p.ink, 0.15, 0.04)
  coat(p.c, 0.095, 0.03)
  for (let i = 0; i < 5; i++) coat(p.a, 0.095, 0.02, a + i * TAU / 5, a + i * TAU / 5 + 0.55)
}

export const stitch: Realm = {
  id: 'stitch', school: 'Counted thread',
  names: [['Scarlet', 'Linen', 'Silken', 'Sunday', 'Satin'], ['Sampler', 'Patchwork', 'Bobbin', 'Hem', 'Needle']],
  pals: [
    { ground: '#e5ccb1', ink: '#5e3234', a: '#b82640', b: '#226960', c: '#df9f34', pale: '#fff4da' },
    { ground: '#ccd3bc', ink: '#2b4447', a: '#cf5639', b: '#397674', c: '#f3be58', pale: '#fffaed' },
    { ground: '#e4bebe', ink: '#56293c', a: '#97395f', b: '#423f73', c: '#cb792c', pale: '#fffada' },
  ],
  ring: { fill: '#a4273c', ink: '#4f2f33', lw: 0.037, bead: '#fff1ce', n: 22 },
  ball(g, b, p) { flat(g, b, p.ink, 0.024, (h, r) => { for (let i = -1; i <= 1; i++) cross(h, r * 0.44 * i, 0.04, p.pale, r * 0.12) }) },
  track: track(seam),
  ground(g, p) {
    rect(g, 0, 0, W, H, p.ground)
    for (let x = 0; x < W; x += 0.052) rect(g, x, 0, 0.025, H, p.pale + '62')
    for (let y = 0; y < H; y += 0.052) rect(g, 0, y, W, 0.018, p.ink + '29')
  },
  kit: [
    shuttle, skein, sewing, zip,
    tape, pins, kitten,
    safetyPin, dummy, thimble,
    pocket, loose,
    knitting, elastic,
    buttons, spindle,
  ],
  props: [
    { w: 1, h: 2, max: 1, draw(g, p) {
      const thread = () => { curve(g, [[0.1, 0.3], [0.62, 0.42], [0.96, 0.7], [0.63, 1.13], [0.88, 1.61]]); paint(g, null, p.a, 0.031) }
      thread()
      frame(g, 0.45, 1, 0.28, () => {
        oval(g, 0, 0, 0.068, 0.86)
        paint(g, p.pale, p.ink, 0.024)
        oval(g, 0, -0.61, 0.02, 0.12)
        paint(g, p.ink)
      })
      // It comes through from behind.
      g.save()
      g.beginPath()
      g.rect(0.62, 0, 0.5, 2)
      g.clip()
      thread()
      g.restore()
    } },
    { w: 2, h: 1, max: 1, draw(g, p) {
      for (let i = 0; i < 10; i++) for (const d of [-1, 1]) cross(g, 0.19 + i * 0.18, 0.5 + d * (0.1 + (i % 3 === 1 ? 0.18 : 0)), d > 0 ? p.b : p.a)
    } },
    { w: 1, h: 1, max: 1, draw(g, p) {
      const heart = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000']
      heart.forEach((s, j) => [...s].forEach((c, i) => { if (c === '1') cross(g, 0.14 + i * 0.12, 0.2 + j * 0.12, p.a, 0.048) }))
    } },
    { w: 2, h: 2, max: 1, draw(g, p) {
      frame(g, 1, 1, 0.09, () => {
        rect(g, -0.8, -0.8, 1.6, 1.6, p.b)
        for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) rect(g, -0.8 + 0.2 * i, -0.8 + 0.2 * j, 0.2, 0.2, p.pale + '40')
        g.setLineDash([0.09, 0.07])
        rect(g, -0.72, -0.72, 1.44, 1.44, null, p.pale, 0.026)
      })
    }, live(g, p, t) { button(g, p, 1, 1, 0.54, Math.sin(t * 2) * 0.15) } },
    { w: 2, h: 2, max: 1, draw(g, p) {
      const owl = [' a      a ', ' aaaaaaaa ', ' accaacca ', ' accaacca ', ' aaaccaaa ', 'bbaaaaaabb', 'bbbaaaabbb', 'bbbaaaabbb', ' bbaaaabb ', '   c  c   ']
      owl.forEach((s, y) => [...s].forEach((c, x) => { if (c !== ' ') cross(g, 0.19 + x * 0.18, 0.19 + y * 0.18, p[c], 0.072) }))
    } },
    { w: 1, h: 1, max: 1, draw(g, p, rng) { button(g, p, 0.5, 0.5, 0.36, rng.next(), rng.pick([p.b, p.c])) } },
    { w: 1, h: 1, of: 'sewing machine', draw(g, p) { spool(g, p, 0.5, 0.5, p.a) } },
  ],
}
