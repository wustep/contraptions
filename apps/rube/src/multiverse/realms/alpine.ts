import { H, W } from '../atlas'
import { person } from '../figures'
import { BALL, Path, TAU, contraption, corners, curve, even, exitOf, frame, glass, kick, line, oval, paint, poly, ramp01, rect, round, row, runOf, say, sliver, smooth, wobble, type G, type Pal, type Pt, type Realm } from '../kit'
import { ALONG, DOWN, LIFT, UP, around, bed, dot, ferry, hand, nooks, rail, rowOf, shape, stage, stepAt, stripe, track, wash, wayOf, type Pen } from '../rides'
import { cableway } from '../works'

// A railway poster. The light falls from the left on every summit, gable and red enamel carriage.
const rack: Pen = (g, p) => {
  stripe(g, p.ink, 0.48, 0.056, 0.17)
  stripe(g, p.ink, 0.38)
  stripe(g, p.pale, 0.28)
}

function fir(g: G, p: Pal, x: number, y: number, h: number): void {
  frame(g, x, y, 0, () => {
    rect(g, -0.04, -0.22, 0.08, 0.22, p.ink)
    for (let i = 0; i < 3; i++) {
      const w = 0.24 - 0.045 * i
      const a = -0.14 - 0.21 * i
      shape(g, p.ink, [-w, a], [0, a - 0.46], [w, a])
      shape(g, p.b, [0, a], [0, a - 0.46], [-w, a])
    }
  }, h)
}
function wheel(g: G, p: Pal, angle: number): void {
  dot(g, 0, 0, 0.115, p.ink)
  around(g, 0, 0, 6, angle, () => line(g, p.pale, 0.016, [0, 0], [0.083, 0]))
  dot(g, 0, 0, 0.032, p.a)
}
function coach(g: G, p: Pal, x: number, y: number, w: number): void {
  frame(g, x, y, 0, () => {
    round(g, -w, -0.36, 2 * w, 0.66, 0.11)
    paint(g, p.a, p.ink, 0.034)
    rect(g, -w + 0.045, -0.28, 2 * w - 0.09, 0.39, p.pale)
    for (const d of [-1, 1]) rect(g, d * (w - 0.12) - 0.05, -0.25, 0.1, 0.33, p.ink)
    rect(g, -w, 0.17, 2 * w, 0.038, p.c)
    line(g, p.ink, 0.066, [-w, -0.36], [w, -0.36])
  })
}

/* ------------------------------------------------------------------ the great one */

/** Down the tower, off the end of it, and a long way through the air. The judges have seen better. */
const skiJump = contraption<{ way: Pt[]; land: number; hill: Pt[] }>({
  name: 'the ski jump', on: ['RRDDRRR'], big: true,
  clear: (on) => stage(on, -1, 2),
  make(_rng, on) {
    const run = even([[-0.1, 0], [0.32, 0.2], [0.78, 0.62], [1.14, 0.84], [1.46, 0.84]])
    const out = even([[2.5, 1.48], [2.86, 1.8], [3.2, 1.98], [3.5, 2]])
    const path = new Path().to(-0.1, 0).coast(run, 1.5, 1.4, 28, 6)
    const way = wayOf(path)
    path.hop(2.5, 1.48, 0.44, 0.24)
    const land = path.t
    path.coast(out, 3.4, 1.7, 16, 0).to(...exitOf(on))
    return { path, s: { way, land, hill: bed([[1.74, 0.96], [2.12, 1.16], ...Array.from({ length: 9 }, (_, i) => out(i / 8))]) } }
  },
  draw(l, { way, land, hill }) {
    const { g, pal: p } = l
    rail(l, rack, [-0.5, 0], [-0.1, 0])
    // The tower: posts under the run, braced.
    const deck = bed(way)
    const top = (x: number) => {
      const i = Math.max(1, deck.findIndex((q) => q[0] >= x))
      const [a, b] = [deck[i - 1], deck[i]]
      return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1)
    }
    const posts = [0, 0.42, 0.84, 1.26]
    posts.forEach((x, i) => {
      line(g, p.ink, 0.05, [x, top(x)], [x, 2.44])
      if (!i) return
      const a = posts[i - 1]
      for (let y = 2.4; y - 0.4 > top(x) + 0.05; y -= 0.46) line(g, p.b, 0.03, [a, y], [x, y - 0.4])
    })
    // The hill, and the lines they measure by.
    poly(g, [...hill, [3.5, 2.5], [1.5, 2.5], [1.5, 0.98]])
    paint(g, p.pale)
    line(g, p.ink, 0.045, [1.5, 0.98], ...hill)
    for (const i of [2, 5, 8]) {
      const [x, y] = hill[i]
      line(g, p.a, 0.05, [x + 0.05, y + 0.14], [x - 0.05, y + 0.42])
    }
    line(g, p.ink, 0.13, ...deck.slice(2))
    line(g, p.pale, 0.07, ...deck.slice(2))
    // Three judges in a box, and what each of them thinks of it.
    rect(g, 2.98, 0.42, 0.06, 1.72, p.ink)
    rect(g, 2.42, 0.02, 1, 0.46, p.b, p.ink, 0.04)
    shape(g, p.a, [2.32, 0.04], [2.92, -0.2], [3.52, 0.04])
    const t = l.since(land)
    for (let i = 0; i < 3; i++) {
      const x = 2.6 + i * 0.32
      dot(g, x, 0.3, 0.085, p.pale, p.ink, 0.024)
      const up = smooth(ramp01(t, 0.12 + i * 0.13, 0.26 + i * 0.13)) - smooth(ramp01(t, 1.1, 1.3))
      if (up <= 0.01) continue
      frame(g, x, 0.28 - 0.42 * up, 0, () => {
        line(g, p.ink, 0.03, [0, 0.12], [0, 0.42 * up])
        rect(g, -0.12, -0.13, 0.24, 0.26, p.pale, p.ink, 0.026)
        say(g, ['8', '9', '6'][i], 0, 0.01, 0.23, 'bold $ sans-serif', p.ink, l.flip)
      })
    }
    rect(g, 2.4, 0.38, 1.04, 0.1, p.ink)
  },
})

/* ------------------------------------------------------------------ along */

/** An engine that wants to face the other way goes on this. So does a ball, which has no way to face. */
const turntable = contraption<{ on: number; x: number }>({
  name: 'the turntable', on: ALONG,
  make(_rng, on) {
    const x = (runOf(on) - 1) / 2
    const path = new Path().to(x - 0.26, 0, 1.7, 'out').wait(0.08)
    const start = path.t
    path.along((f) => { const a = Math.PI * (1 + smooth(f)); return [x + 0.26 * Math.cos(a), 0.26 * Math.sin(a)] }, 0.72, 24)
    path.wait(0.05).to(...exitOf(on))
    return { path, s: { on: start, x } }
  },
  draw(l, { on, x }) {
    const { g, pal: p } = l
    rail(l, rack, [-0.5, 0], [x - 0.5, 0])
    rail(l, rack, [x + 0.5, 0], [l.n - 0.5, 0])
    dot(g, x, 0, 0.485, p.b, p.ink, 0.045)
    dot(g, x, 0, 0.4, p.b, p.ink, 0.02)
    frame(g, x, 0, Math.PI * smooth(ramp01(l.since(on), 0, 0.72)), () => {
      g.lineCap = 'butt'
      poly(g, [[-0.47, 0], [0.47, 0]], false)
      rack(g, p)
      g.lineCap = 'round'
      dot(g, 0, 0, 0.05, p.ink)
    })
  },
})

/** Two men, one lever and no engine. */
const handcar = contraption<{ on: number; off: number }>({
  name: 'the handcar', on: ALONG, weight: 1.4,
  clear: (on) => row(runOf(on), -1),
  make(_rng, on) {
    const far = runOf(on) - 1
    const path = new Path().to(0, 0).wait(0.05)
    const start = path.t
    path.along((f) => [far * smooth(f), 0], 0.4 + 0.28 * far, 30)
    const off = path.t
    path.wait(0.04).to(...exitOf(on))
    return { path, s: { on: start, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p, n } = l
    const t = l.since(on)
    const d = off - on
    const f = t < d ? smooth(t / d) : 1 - smooth(ramp01(t, d + 0.06, l.T - 0.06))
    const x = f * (n - 1)
    rail(l, rack, [-0.5, 0], [-0.36, 0])
    rail(l, rack, [n - 0.64, 0], [n - 0.5, 0])
    for (let i = 0; i < n * 5; i++) rect(g, -0.46 + i * 0.2, 0.43, 0.09, 0.07, p.b)
    line(g, p.ink, 0.045, [-0.48, 0.42], [n - 0.52, 0.42])
    frame(g, x, 0, 0, () => {
      // It goes as they pump, a stroke to every so much of the road.
      const a = 0.42 * Math.sin(f * Math.round((n - 1) * 2.5) * Math.PI)
      const [pivot, arm] = [-0.42, 0.33]
      line(g, p.ink, 0.06, [-0.15, 0.24], [0, pivot], [0.15, 0.24])
      for (const s of [-1, 1] as const) {
        const grip: Pt = [s * arm * Math.cos(a), pivot + s * arm * Math.sin(a)]
        const dip = Math.max(0, s * Math.sin(a)) * 0.16
        person(g, { h: 0.92, skin: p.ink, limb: 0.066, cloth: s < 0 ? p.a : p.b, trunk: 0.17, head: 0.085 }, {
          hip: [s * 0.52, -0.16 + dip], lean: 0.12 + dip * 1.6, face: -s as 1 | -1, hands: [grip, grip], feet: [[s * 0.46, 0.2], [s * 0.58, 0.2]],
        }, (_neck, [hx, hy], r) => {
          dot(g, hx, hy, r, p.pale, p.ink, 0.024)
          line(g, p.ink, 0.06, [hx - 0.1, hy - 0.06], [hx + 0.1, hy - 0.06])
        })
      }
      line(g, p.c, 0.055, [-arm * Math.cos(a), pivot - arm * Math.sin(a)], [arm * Math.cos(a), pivot + arm * Math.sin(a)])
      dot(g, 0, pivot, 0.05, p.ink)
      rect(g, -0.68, 0.2, 1.36, 0.1, p.a, p.ink, 0.03)
      for (const s of [-1, 1]) frame(g, s * 0.42, 0.33, 0, () => wheel(g, p, x / 0.115), 0.8)
    })
  },
})

/** On its back. It is drawn out with the ball on the far end of it, and squeezed shut for the next. */
const accordion = contraption<{ on: number; off: number; at: number; far: number }>({
  name: 'the accordion', on: ALONG, weight: 1.4,
  make(_rng, on) {
    const [at, far] = [0.14, runOf(on) - 0.86]
    const path = new Path().to(at, 0, 1.7, 'out').wait(0.05)
    const start = path.t
    path.along((f) => [at + (far - at) * smooth(f), 0], 0.36 + 0.26 * far, 30)
    const off = path.t
    path.wait(0.03).to(...exitOf(on))
    return { path, s: { on: start, off, at, far } }
  },
  draw(l, { on, off, at, far }) {
    const { g, pal: p, n } = l
    const t = l.since(on)
    const d = off - on
    const x = at + (far - at) * (t < d ? smooth(t / d) : 1 - smooth(ramp01(t, d + 0.08, l.T - 0.16)))
    const [top, foot] = [BALL + 0.03, 0.62]
    rail(l, rack, [-0.5, 0], [-0.36, 0])
    rail(l, rack, [n - 0.64, 0], [n - 0.5, 0])
    // The folds: as many of them open as shut, and shallower the further they are drawn.
    const [a, b, folds] = [-0.08, x - 0.16, 9]
    const edge = (y: number, out: number): Pt[] => Array.from({ length: folds * 2 + 1 }, (_, i) => [a + ((b - a) * i) / (folds * 2), i % 2 ? y : y + out])
    poly(g, [...edge(top, 0.07), ...edge(foot, -0.07).reverse()])
    paint(g, p.a, p.ink, 0.03)
    for (let i = 1; i < folds; i++) line(g, p.ink, 0.022, [a + ((b - a) * i) / folds, top + 0.07], [a + ((b - a) * i) / folds, foot - 0.07])
    rect(g, -0.35, top, 0.29, foot - top, p.pale, p.ink, 0.034)
    for (let i = 0; i < 4; i++) rect(g, -0.35, top + 0.055 + i * 0.09, 0.15, 0.042, p.ink)
    rect(g, x - 0.18, top, 0.36, foot - top, p.b, p.ink, 0.034)
    for (let i = 0; i < 6; i++) dot(g, x - 0.075 + (i % 2) * 0.15, top + 0.1 + (i >> 1) * 0.105, 0.028, p.c)
  },
})

/* ------------------------------------------------------------------ up a step */

/** It is meant for calling cattle in from the next valley, and anything that is sitting in the end of it goes there. */
const alphorn = contraption<{ x: number; puff: number }>({
  name: 'the alphorn', on: ['RURR', 'RRURR'], weight: 2,
  clear: corners,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().to(x, 0, 1.7, 'out').wait(0.3)
    const puff = path.t
    path.hop(x + 0.52, -1, 0.5, 0.42).to(...exitOf(on))
    return { path, s: { x, puff } }
  },
  draw(l, { x, puff }) {
    const { g, pal: p } = l
    if (x) rail(l, rack, [-0.5, 0], [x - 0.42, 0])
    rail(l, rack, [x + 0.34, -1], [x + 1.5, -1])
    const breath = smooth(1 - ramp01(l.until(puff), 0, 0.42))
    const blow = 1 - ramp01(l.since(puff), 0, 0.3)
    const lean = blow > 0 ? 0.16 * blow : -0.2 * breath
    frame(g, x, 0, 0, () => {
      const hip: Pt = [1.02, 0.12]
      const neck: Pt = [hip[0] - Math.sin(lean) * 0.31, hip[1] - Math.cos(lean) * 0.31]
      const lip: Pt = [neck[0] - 0.14, neck[1] - 0.09]
      person(g, { h: 0.94, skin: p.ink, limb: 0.07, cloth: p.a, trunk: 0.2, head: 0.1 }, { hip, lean, face: -1, hands: [[0.72, 0.06], [0.8, 0]], feet: [[0.94, 0.47], [1.14, 0.47]] }, (_n, [hx, hy], r) => {
        dot(g, hx, hy, r, p.pale, p.ink, 0.026)
        dot(g, hx - 0.075, hy + 0.035, 0.03 + 0.035 * (blow > 0 ? blow : breath), p.pale, p.ink, 0.02)
        shape(g, p.b, [hx - 0.15, hy - 0.05], [hx - 0.02, hy - 0.24], [hx + 0.14, hy - 0.06])
      })
      // The horn: thin at his end, and turned up at the other, with a mouth as wide as a ball.
      const pipe = [lip, [0.52, 0.2], [0.2, 0.4], [0.02, 0.38], [0, 0.22]] as Pt[]
      for (const [ink, fat] of [[p.ink, 0.05], [p.c, 0]] as const) pipe.slice(1).forEach((q, i) => line(g, ink, 0.05 + i * 0.035 + fat, pipe[i], q))
      shape(g, p.ink, [-0.27, 0.15], [0.27, 0.15], [0.11, 0.38], [-0.09, 0.38])
      shape(g, p.c, [-0.21, 0.18], [0.21, 0.18], [0.08, 0.36], [-0.06, 0.36])
    })
  },
})

/** One wheel out of the rack railway, with room for a ball between any two of its teeth. */
const cog = contraption<{ x: number; on: number }>({
  name: 'the cog wheel', on: UP, weight: 1.6,
  clear: corners,
  make(_rng, on) {
    const x = stepAt(on) + 0.08
    const path = new Path().to(x - COG.r * Math.cos(COG.in), 0).wait(0.04)
    const start = path.t
    // It goes half round for each of them, and lets go a little past the top.
    let last = 0
    for (let i = 1; i <= 40; i++) {
      const a = Math.PI * smooth(i / 40)
      if (a > COG.off) break
      path.in(x - COG.r * Math.cos(COG.in - a), -0.5 + COG.r * Math.sin(COG.in - a), COG.dur / 40)
      last = i
    }
    path.hop(x + 0.47, -1, 0.13 + (40 - last) * 0.001, 0.02).to(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p } = l
    const n = 8
    rail(l, rack, [-0.5, 0], [x - 0.5, 0])
    rail(l, rack, [x + 0.42, -1], l.at(1e9).x > x + 1 ? [x + 1.42, -1] : [x + 0.42, -1])
    line(g, p.b, 0.12, [x, -0.5], [x, 0.44])
    line(g, p.ink, 0.06, [x - 0.3, 0.45], [x + 0.3, 0.45])
    frame(g, x, -0.5, Math.PI * smooth(ramp01(l.since(on), 0, COG.dur)) + Math.PI - COG.in, () => {
      g.beginPath()
      for (let i = 0; i < n; i++) {
        const a = (i * TAU) / n
        // A hollow a ball fits into, then a tooth.
        g.arc(Math.cos(a) * COG.r, Math.sin(a) * COG.r, BALL + 0.015, a + Math.PI + 1.25, a + Math.PI - 1.25, true)
      }
      g.closePath()
      paint(g, p.a, p.ink, 0.045)
      around(g, 0, 0, 4, 0, () => { oval(g, 0.2, 0, 0.08, 0.06); paint(g, p.pale, p.ink, 0.026) })
      dot(g, 0, 0, 0.09, p.c, p.ink, 0.03)
    })
  },
})
const COG = { r: 0.62, in: Math.asin(0.5 / 0.62), off: 2.62, dur: 1.02 }

/* ------------------------------------------------------------------ down a step */

/** She has been standing under the line all summer. Whatever stops on her head she sets down in the grass. */
const cow = contraption<{ x: number; on: number; down: number }>({
  name: 'the cow', on: ['RRDR', 'RRDRR'], weight: 2.4,
  clear: nooks,
  legs: true,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().to(x - 0.02, 0, 1.7, 'out').wait(0.12)
    const start = path.t
    // Her head goes down in an arc about her shoulder.
    const [cx, cy, r] = [x - 0.6, 0.78, 0.98]
    const [a, b] = [Math.atan2(-0.78, 0.58), 0.226]
    path.along((f) => { const q = a + (b - a) * smooth(f); return [cx + r * Math.cos(q), cy + r * Math.sin(q)] }, 0.62, 20)
    const down = path.t
    path.to(...exitOf(on), 1.7, on.endsWith('RR') ? 'in' : undefined)
    return { path, s: { x, on: start, down } }
  },
  draw(l, { x, on, down }) {
    const { g, pal: p } = l
    rail(l, rack, [-0.5, 0], [x - 0.3, 0])
    const end = l.at(1e9).x
    if (end > x + 1) rail(l, rack, [x + 0.62, 1], [end, 1])
    const t = l.since(on)
    const d = down - on
    const f = t < d ? smooth(t / d) : 1 - smooth(ramp01(t, d + 0.12, 1.5))
    const q = Math.atan2(-0.78, 0.58) + (0.226 - Math.atan2(-0.78, 0.58)) * f
    frame(g, x - 0.6, 0.78, 0, () => {
      line(g, p.b, 0.05, [-0.7, 0.74], [1.1, 0.74])
      const hide = (...pts: Pt[]) => { curve(g, pts, true); paint(g, p.pale, p.ink, 0.045) }
      const leg = (x0: number, back = false) => rect(g, x0 - 0.05, 0.2, 0.1, 0.52, back ? p.b : p.pale, p.ink, 0.04)
      leg(-0.32, true)
      leg(0.12, true)
      line(g, p.ink, 0.04, [-0.55, -0.12], [-0.64, 0.1], [-0.62 + 0.05 * Math.sin(l.clock * Math.PI), 0.36])
      dot(g, -0.62 + 0.05 * Math.sin(l.clock * Math.PI), 0.4, 0.05, p.ink)
      hide([-0.54, -0.18], [-0.2, -0.22], [0.16, -0.26], [0.3, -0.02], [0.18, 0.24], [-0.2, 0.32], [-0.5, 0.24])
      curve(g, [[-0.4, -0.18], [-0.16, -0.2], [-0.12, 0.04], [-0.3, 0.12], [-0.44, 0.02]], true)
      paint(g, p.ink)
      leg(-0.44)
      leg(0)
      // The head hangs square below the ball, and the neck goes to it.
      const [hx, hy] = [0.98 * Math.cos(q), 0.98 * Math.sin(q) + BALL]
      const nod = -0.5 + 0.62 * f
      const poll: Pt = [hx - 0.13, hy + 0.12]
      line(g, p.ink, 0.35, [0.1, -0.02], poll)
      line(g, p.pale, 0.27, [0.1, -0.02], poll)
      line(g, p.a, 0.07, [0.1 + (poll[0] - 0.1) * 0.62 - 0.1, -0.02 + (poll[1] + 0.02) * 0.62 - 0.1], [0.1 + (poll[0] - 0.1) * 0.62 + 0.12, -0.02 + (poll[1] + 0.02) * 0.62 + 0.1])
      frame(g, 0.1 + (poll[0] - 0.1) * 0.62 + 0.1, -0.02 + (poll[1] + 0.02) * 0.62 + 0.12, 0.5 * wobble(l.since(down), 0.9, 2), () => {
        shape(g, p.ink, [-0.09, 0], [0.09, 0], [0.13, 0.2], [-0.13, 0.2])
        shape(g, p.c, [-0.06, 0.03], [0.06, 0.03], [0.09, 0.17], [-0.09, 0.17])
      })
      frame(g, hx, hy, nod, () => {
        for (const s of [-1, 1]) { curve(g, [[s * 0.13, 0.03], [s * 0.27, -0.03], [s * 0.27, -0.18]]); paint(g, null, p.ink, 0.055) }
        curve(g, [[-0.17, 0.02], [0.17, 0.02], [0.16, 0.2], [0.2, 0.36], [0.05, 0.42], [-0.12, 0.36], [-0.13, 0.2]], true)
        paint(g, p.pale, p.ink, 0.042)
        curve(g, [[-0.11, 0.3], [0.05, 0.27], [0.2, 0.31], [0.18, 0.4], [0.04, 0.42], [-0.1, 0.38]], true)
        paint(g, p.a)
        for (const e of [-0.07, 0.1]) dot(g, e, 0.15, 0.024, p.ink)
      })
    })
  },
})

/** A ball will do for a weight, if it is wound up again after. */
const cuckoo = contraption<{ x: number; go: number }>({
  name: 'the cuckoo clock', on: DOWN, weight: 1.6,
  clear: nooks,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().to(x - 0.36, 0).hide(x, 0.08, 0.2).wait(0.1, true)
    const go = path.t
    path.hide(x, 0.3, 0.16).in(x, 1, 0.5, 'inout').to(...exitOf(on))
    return { path, s: { x, go } }
  },
  draw(l, { x, go }) {
    const { g, pal: p } = l
    rail(l, rack, [-0.5, 0], [x - 0.36, 0])
    rail(l, rack, [x + 0.26, 1], [l.at(1e9).x, 1])
    const t = l.since(go)
    const f = t < 0.66 ? l.at(go + t).y : 1 - 0.7 * smooth(ramp01(t, 0.8, 1.5))
    frame(g, x, 0, 0, () => {
      // One end of the chain goes down with the ball, and the other comes up.
      line(g, p.ink, 0.026, [0, 0.3], [0, f - 0.16])
      line(g, p.ink, 0.026, [-0.24, 0.3], [-0.24, 1.38 - f * 0.72])
      oval(g, -0.24, 1.46 - f * 0.72, 0.062, 0.11)
      paint(g, p.b, p.ink, 0.03)
      curve(g, [[-0.23, f + 0.02], [-0.17, f + 0.2], [0, f + 0.25], [0.17, f + 0.2], [0.23, f + 0.02]])
      paint(g, null, p.ink, 0.05)
      line(g, p.ink, 0.026, [-0.22, f + 0.02], [0, f - 0.2], [0.22, f + 0.02])
    })
  },
  over(l, { x, go }) {
    const { g, pal: p } = l
    const t = l.since(go)
    const out = smooth(ramp01(t, 0.1, 0.24)) - smooth(ramp01(t, 0.95, 1.12))
    frame(g, x, 0, 0, () => {
      rect(g, -0.36, -0.22, 0.72, 0.64, p.b, p.ink, 0.04)
      shape(g, p.ink, [-0.5, -0.1], [0, -0.52], [0.5, -0.1], [0.42, 0], [0, -0.35], [-0.42, 0])
      shape(g, p.a, [-0.43, -0.09], [0, -0.45], [0.43, -0.09], [0.41, -0.06], [0, -0.4], [-0.41, -0.06])
      dot(g, 0, 0.17, 0.2, p.pale, p.ink, 0.03)
      // An hour goes by for every ball.
      const turn = smooth(ramp01(t, 0, 0.5))
      frame(g, 0, 0.17, turn * TAU, () => line(g, p.ink, 0.03, [0, 0.02], [0, -0.15]))
      frame(g, 0, 0.17, ((l.count(go) + turn) * TAU) / 12, () => line(g, p.ink, 0.036, [0, 0.02], [0, -0.09]))
      dot(g, 0, -0.17, 0.09, p.ink)
      if (out > 0.02) frame(g, 0, -0.17, 0, () => {
        const bow = 0.35 * Math.sin(ramp01(t, 0.24, 0.95) * TAU * 2)
        frame(g, 0.05 * out, 0, bow, () => {
          oval(g, 0.05, 0, 0.12, 0.075)
          paint(g, p.c, p.ink, 0.024)
          dot(g, 0.17, -0.05, 0.055, p.c, p.ink, 0.02)
          shape(g, p.a, [0.21, -0.08], [0.32, -0.04], [0.21, -0.02])
        }, 0.6 + 0.4 * out)
      })
    })
  },
})

/* ------------------------------------------------------------------ straight up */

/** Hand over hand with it on his back, and down again on the rope. */
const climber = contraption<{ on: number; off: number }>({
  name: 'the climber', on: ['UUU'],
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, 0.5).to(0, 0.12, 1.7, 'out')
    const start = path.t
    // It is a pull and a rest, and a pull and a rest.
    const pulls = 3 * (n - 1)
    path.along((f) => { const q = f * pulls; const k = Math.floor(Math.min(q, pulls - 1e-6)); return [0, 0.12 - ((n - 0.9) * (k + smooth(ramp01(q - k, 0.15, 1)))) / pulls] }, 0.3 * pulls, pulls * 8)
    const off = path.t
    path.to(...exitOf(on))
    return { path, s: { on: start, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p, n } = l
    const t = l.since(on)
    const d = off - on
    const top = 0.12 - (n - 0.9)
    const back = ramp01(t, d + 0.08, l.T - 0.08)
    const up = t < d
    const y = up ? l.at(on + t).y : top + (0.12 - top) * smooth(back)
    line(g, p.ink, 0.06, [0.3, 0.48], [0.3, -n + 0.52])
    line(g, p.c, 0.028, [0.3, 0.48], [0.3, -n + 0.52])
    for (const e of [0.46, -n + 0.54]) line(g, p.ink, 0.07, [0.18, e], [0.44, e])
    frame(g, 0, y, 0, () => {
      const q = up ? ((t / d) * 3 * (n - 1)) % 2 : 0.5
      const reach = (o: number) => { const s = (q + o) % 2; return s < 1 ? -0.22 - 0.2 * smooth(ramp01(s, 0, 0.4)) + 0.14 * smooth(ramp01(s, 0.4, 1)) : -0.28 + 0.16 * smooth(s - 1) }
      const hands: [Pt, Pt] = up ? [[0.3, reach(0)], [0.3, reach(1)]] : [[0.3, -0.34], [0.3, 0.04]]
      const knee = up ? 0.05 * Math.sin(q * Math.PI) : 0
      person(g, { h: 0.92, skin: p.ink, limb: 0.072, cloth: p.a, trunk: 0.18, head: 0.09 }, { hip: [0.13, 0.24], lean: 0.08, hands, feet: [[0.28, 0.4 + knee], [0.28, 0.48 - knee]] }, (_neck, [hx, hy], r) => {
        dot(g, hx, hy, r, p.pale, p.ink, 0.024)
        g.beginPath()
        g.arc(hx, hy - 0.02, r + 0.01, Math.PI, 0)
        paint(g, p.c, p.ink, 0.024)
      })
    })
  },
  over(l, { on, off }) {
    const { g, pal: p, n } = l
    const t = l.since(on)
    const d = off - on
    const top = 0.12 - (n - 0.9)
    const y = t < d ? l.at(on + t).y : top + (0.12 - top) * smooth(ramp01(t, d + 0.08, l.T - 0.08))
    // The bag: the ball is in the top of it.
    round(g, -0.25, y + 0.02, 0.36, 0.36, 0.1)
    paint(g, p.b, p.ink, 0.036)
    line(g, p.ink, 0.028, [-0.25, y + 0.15], [0.11, y + 0.15])
    rect(g, -0.12, y + 0.12, 0.09, 0.09, p.c, p.ink, 0.02)
  },
})

/** The chairs do not stop for anybody. */
const chairlift = contraption<{ v: number; h: number }>({
  name: 'the chairlift', on: LIFT, firm: true, weight: 1.3,
  clear: (on) => Array.from({ length: runOf(on) }, (_, i): Pt => [1, -i]),
  make(_rng, on) {
    // As many chairs as it takes to have one at the foot whenever there is a ball there.
    const n = runOf(on)
    const h = n - 0.72
    const v = (2 * h + TAU * LIFTED) / (2 * n)
    const path = new Path(0, 0.5).to(0, 0.18, 1.7).in(0, 0.18 - h, h / v).to(...exitOf(on))
    return { path, s: { v, h } }
  },
  draw(l, { v, h }) {
    const { g, pal: p, n } = l
    const r = LIFTED
    const [xa, foot] = [0.36, 0.05]
    const cx = xa + r
    line(g, p.b, 0.1, [cx, 0.46], [cx, foot - h])
    line(g, p.ink, 0.06, [cx - 0.24, 0.47], [cx + 0.24, 0.47])
    for (const y of [foot, foot - h]) frame(g, cx, y, (l.clock * v) / r, () => {
      dot(g, 0, 0, r, p.pale, p.ink, 0.04)
      around(g, 0, 0, 5, 0, () => line(g, p.ink, 0.03, [0, 0], [r - 0.02, 0]))
      dot(g, 0, 0, 0.07, p.a, p.ink, 0.026)
    })
    for (const s of [-1, 1]) line(g, p.ink, 0.035, [cx + s * r, foot], [cx + s * r, foot - h])
    const long = 2 * h + TAU * r
    const lead = v * (l.tau - 0.32 / 1.7)
    for (let i = 0; i < n; i++) {
      const s = (((lead + (i * long) / n) % long) + long) % long
      let [x, y, side] = [cx - r, foot - s, -1]
      if (s > h && s < h + Math.PI * r) { const a = Math.PI + (s - h) / r; x = cx + r * Math.cos(a); y = foot - h + r * Math.sin(a); side = Math.cos(a) } else if (s >= h + Math.PI * r && s < 2 * h + Math.PI * r) { x = cx + r; y = foot - h + (s - h - Math.PI * r); side = 1 } else if (s >= 2 * h + Math.PI * r) { const a = (s - 2 * h - Math.PI * r) / r; x = cx + r * Math.cos(a); y = foot + r * Math.sin(a); side = Math.cos(a) }
      // It hangs from a hook on the outer side of the rope, and swings across as it comes round.
      const at = x + side * (xa - 0.02)
      line(g, p.ink, 0.034, [x, y - 0.12], [at + side * 0.23, y - 0.12], [at + side * 0.23, y + 0.34])
      rect(g, at - 0.25, y + 0.33, 0.5, 0.08, p.a, p.ink, 0.03)
    }
  },
})
const LIFTED = 0.25

/* ------------------------------------------------------------------ straight down */

/** Round every pole, or near enough round it. */
const slalom = contraption<{ way: Pt[]; at: number[] }>({
  name: 'the slalom', on: ['DDD', 'DDDD', 'DDDDD'],
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, -0.5).along((f) => {
      const y = f * n
      const ends = smooth(ramp01(y, 0, 0.5)) * smooth(ramp01(n - y, 0, 0.5))
      return [0.2 * Math.sin(y * Math.PI) * ends, y - 0.5]
    }, n * 0.56, n * 16)
    return { path, s: { way: wayOf(path), at: Array.from({ length: n }, (_, i) => (i + 0.56) * 0.56) } }
  },
  draw(l, { way, at }) {
    const { g, pal: p, n } = l
    const edge = (s: number) => Array.from({ length: n * 4 + 1 }, (_, i): Pt => [s * (i === 0 || i === n * 4 ? 0.2 : 0.42 + 0.03 * Math.sin(i * 2.3 + s)), i / 4 - 0.5])
    g.save()
    g.lineCap = 'butt'
    for (const [ink, lw] of [[p.ink, 0.09], [p.pale, 0]] as const) { curve(g, [...edge(-1), ...edge(1).reverse()], true); paint(g, p.pale, lw ? ink : null, lw) }
    g.restore()
    for (const d of [-0.06, 0.06]) { poly(g, way.map(([x, y]): Pt => [x + d, y]), false); paint(g, null, p.ground, 0.026) }
    for (let i = 0; i < n; i++) {
      const s = i % 2 ? 1 : -1
      const t = l.since(at[i])
      frame(g, s * 0.13, i + 0.2, s * (0.62 * kick(t, 0.06, 0.24) + 0.22 * wobble(Math.max(0, t - 0.2), 0.7, 2)), () => {
        line(g, p.ink, 0.045, [0, 0], [0, -0.46])
        shape(g, i % 2 ? p.b : p.a, [0, -0.47], [s * 0.27, -0.4], [0, -0.27])
      })
      dot(g, s * 0.13, i + 0.2, 0.035, p.ink)
    }
  },
})

/** It opens as he goes, and is wound up again folded. */
const parachute = contraption<{ n: number; off: number }>({
  name: 'the parachute', on: ['DDD'],
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, -0.5).in(0, -0.2, 0.17).along((f) => [0.16 * Math.sin(TAU * f) * Math.sin(Math.PI * f), -0.2 + (n - 0.55) * (f - 0.055 * Math.sin(TAU * f))], (n - 0.55) * 0.6, n * 16)
    const off = path.t
    path.to(0, n - 0.5)
    return { path, s: { n, off } }
  },
  draw(l, { n, off }) {
    const { g, pal: p } = l
    const t = l.tau
    const [low, high] = [n - 0.75, -0.2]
    const falling = t > 0.17 && t < off
    const pt = l.at(t)
    const [x, y] = falling ? [pt.x, pt.y] : [0, t >= off ? low + (high - low) * smooth(ramp01(t, off + 0.12, l.T - 0.02)) : high]
    const open = falling ? 0.24 + 0.76 * smooth(ramp01(t, 0.17, 0.45)) : t >= off ? 0.24 + 0.76 * (1 - smooth(ramp01(t, off, off + 0.2))) : 0.24
    frame(g, x, y, -x * 0.7, () => {
      for (const d of [-0.4, -0.14, 0.14, 0.4]) line(g, p.ink, 0.02, [d * open, -0.4], [d * 0.36, falling ? 0.02 : -0.12])
      g.beginPath()
      g.ellipse(0, -0.4, 0.42 * open, 0.4, 0, Math.PI, TAU)
      for (let i = 2; i >= 0; i--) g.quadraticCurveTo((-0.14 + (i - 1) * 0.28 + 0.14) * open, -0.48, (-0.42 + (2 - i) * 0 + i * 0.28) * open, -0.4)
      g.closePath()
      paint(g, p.a, p.ink, 0.034)
      g.beginPath()
      g.ellipse(0, -0.41, 0.15 * open, 0.38, 0, Math.PI, TAU)
      paint(g, p.pale)
    })
  },
})
export const alpine: Realm = {
  id: 'alpine', school: 'Mountain railway posters',
  names: [['Glacier', 'Summit', 'Edelweiss', 'High Pass', 'Snowcap'], ['Express', 'Railway', 'Terminus', 'Junction', 'Limited']],
  pals: [
    { ground: '#77c7d1', ink: '#173e44', a: '#e73924', b: '#467e83', c: '#ffce53', pale: '#fff6dc' },
    { ground: '#efa170', ink: '#372a45', a: '#e14334', b: '#776487', c: '#ffe363', pale: '#fff5e8' },
    { ground: '#a0becd', ink: '#193a36', a: '#ef8720', b: '#438473', c: '#ffef8b', pale: '#fffae9' },
  ],
  ring: { fill: '#eb4229', ink: '#173e44', lw: 0.05, bead: '#fff6dc', n: 10 },
  ball: (g, b) => glass(g, b, '#fff9e0', 0.027, sliver('#c3edff')),
  track: track(rack),
  ground(g, p, rng) {
    g.fillStyle = wash(g, 0, 4, p.ground, p.pale)
    g.fillRect(0, 0, W, H)
    dot(g, rng.range(2, 7), 1.38, 0.93, p.c)
    for (let i = -1; i < 6; i++) {
      const x = 1 + i * 1.9
      const y = rng.range(0.9, 2.9)
      shape(g, p.b, [x - 4, 6.5], [x, y], [x + 3.6, 6.5])
      shape(g, p.ground, [x - 4, 6.5], [x, y], [x - 0.2, y + 1.1], [x + 0.28, y + 1.8], [x + 0.015, 6.5])
      shape(g, p.pale, [x - 1.6, y + (6.5 - y) * 0.4], [x, y], [x + 1, y + (6.5 - y) / 3.6], [x, y + 0.82], [x + 0.07, y + 1.38], [x - 0.48, y + 0.99])
    }
    shape(g, p.pale, [0, 4.2], [4.5, 5.52], [9, 3.64], [9, H], [0, H])
    for (let i = 0; i < 72; i++) {
      const x = rng.range(0, W)
      fir(g, p, x, 6.7 - (x - 4) ** 2 * 0.046, rng.range(0.16, 1.03))
    }
    shape(g, p.ink, [0, 5.96], [4, 6.6], [9, 5.48], [9, 7], [0, 7])
  },
  kit: [
    contraption({
      name: 'the red express', on: ['RRRRRR'], big: true, firm: true,
      clear: (on) => stage(on, -1, 1),
      make: () => ({ path: new Path().in(4.5, 0, 2), s: null }),
      draw(l) {
        const { g, pal: p, clock } = l
        // Cut all five arches out of a single span. No joints down the piers.
        g.beginPath()
        g.moveTo(-0.48, 0.52)
        g.lineTo(4.48, 0.52)
        g.lineTo(4.48, 1.44)
        for (let i = 4; i >= 0; i--) {
          g.lineTo(i + 0.38, 1.44)
          g.arc(i, 1.21, 0.38, 0, Math.PI, true)
          g.lineTo(i - 0.38, 1.44)
        }
        g.lineTo(-0.48, 1.44)
        g.closePath()
        paint(g, p.pale, p.ink, 0.034)
        for (let i = 0; i < 5; i++) {
          rect(g, i - 0.47, 1.21, 0.072, 0.21, p.b)
          shape(g, p.b, [i - 0.074, 0.68], [i + 0.074, 0.68], [i + 0.05, 0.82], [i - 0.05, 0.82])
        }
        rect(g, -0.5, 0.485, 5, 0.12, p.ink)
        rect(g, -0.5, 0.52, 5, 0.03, p.c)

        // The signal comes off just before the engine reaches it.
        const f = l.since(0.48) / l.T
        rect(g, 2.7, -1.13, 0.059, 1.62, p.ink)
        frame(g, 2.73, -1.04, -0.87 * kick(f, 0.11, 0.52), () => {
          rect(g, 0, -0.07, 0.45, 0.14, p.a, p.ink, 0.028)
          rect(g, 0.31, -0.07, 0.07, 0.14, p.pale)
        })
        dot(g, 2.73, -1.04, 0.085, p.c, p.ink)
        // One train per beat. The next engine noses out while the last carriage disappears.
        for (const d of [-1, 1]) frame(g, 2 + 2.5 * d, 0, 0, () => {
          round(g, 0.025, -0.81, 0.46, 1.29, 0.14)
          paint(g, p.b, p.ink, 0.047)
          round(g, 0.05, -0.66, 0.37, 1.14, 0.1)
          paint(g, p.ink)
          rect(g, 0.035, -0.91, 0.43, 0.12, p.pale, p.ink, 0.035)
        }, -d, 1)
        rail(l, rack, [-0.5, 0], [-0.26, 0])
        rail(l, rack, [4.26, 0], [4.5, 0])
        g.save()
        g.beginPath()
        g.rect(-0.26, -1.5, 4.52, 2)
        g.clip()
        const cab = -0.5 + 5 * l.tau / l.T
        for (const x of [cab - 5, cab, cab + 5]) {
          if (x < -1.41 || x > 5.1) continue
          for (let i = 0; i < 5; i++) {
            const s = (clock * 1.8 + i / 5) % 1
            dot(g, x + 0.68 - 1.23 * s, -0.62 - 0.59 * s, 0.17 * Math.sin(Math.sqrt(s) * Math.PI), p.pale)
          }
          coach(g, p, x - 0.1, 0, 0.56)
          round(g, x + 0.39, -0.14, 0.64, 0.43, 0.08)
          paint(g, p.ink)
          rect(g, x + 0.59, -0.55, 0.17, 0.46, p.ink)
          rect(g, x + 0.52, -0.58, 0.31, 0.095, p.a)
          rect(g, x - 0.77, 0.24, 1.88, 0.09, p.a)
          dot(g, x + 1.01, -0.03, 0.091, p.c, p.ink)
          const turn = x / 0.115
          const pin = x + 0.064 * Math.cos(turn)
          const height = 0.37 + 0.064 * Math.sin(turn)
          for (let i = -2; i <= 3; i++) frame(g, x + i * 0.29, 0.37, 0, () => wheel(g, p, turn))
          line(g, p.c, 0.04, [pin - 0.29, height], [pin + 0.87, height])
        }
        g.restore()
      },
    }),
    cableway(hand(0.048), { name: 'the high cable', up: true, cup(g, h) {
      round(g, -0.34, 0.04, 0.68, 0.25, 0.1)
      paint(g, h.a, h.ink)
      rect(g, -0.3, 0.14, 0.6, 0.04, h.pale)
    } }),
    skiJump,
    ferry(rack, { name: 'the funicular', on: 'RRURURR', top: -2, bottom: 1, from: 0.15, to: 2.85,
      draw({ g, pal: p }, { x, y }) {
        const slope = 2 / 2.7
        for (let i = 0; i < 9; i++) rect(g, 0.16 + i * 0.32, 0.5 - i * 0.32 * slope, 0.12, 0.86 + i * 0.32 * slope, p.b)
        line(g, p.ink, 0.12, [-0.38, 0.71 + 0.38 * slope], [3.38, 0.71 - 3.38 * slope])
        shape(g, p.ink, [x - 0.42, y], [x + 0.42, y + 0.12], [x - 0.42, y + 0.78])
        coach(g, p, x, y, 0.55)
        for (const a of [-0.33, 0.33]) frame(g, x + a, y + 0.39 - a * slope, 0, () => wheel(g, p, x * 10))
      },
    }),
    turntable,
    handcar,
    accordion,
    rowOf(rack, 'the signals', (l, at) => {
      const { g, pal: p } = l
      for (let i = 0; i < l.n; i++) {
        rect(g, i - 0.04, -1.14, 0.08, 1.4, p.ink)
        frame(g, i, -0.9, -kick(l.since(at(i) - 0.17), 0.15, 1), () => rect(g, 0, -0.08, 0.42, 0.16, p.a, p.ink))
        dot(g, i, -0.9, 0.1, p.c, p.ink)
      }
    }, true),
    alphorn,
    cog,
    cow,
    cuckoo,
    climber,
    chairlift,
    slalom,
    parachute,
  ],
  props: [
    { w: 1, h: 2, max: 1, draw(g, p) {
      line(g, p.ink, 0.05, [0.23, 1.86], [0.23, 0.17])
      shape(g, p.pale, [0.03, 1.87], [0.36, 1.64], [0.93, 1.87])
    }, live(g, p, t) {
      const w = 0.61 + 0.065 * Math.sin(t * 5)
      shape(g, p.a, [0.23, 0.19], [0.23 + w, 0.37 + Math.sin(t * 6) * 0.08], [0.23, 0.69])
    } },
    { w: 2, h: 1, max: 1, bare: true, draw(g, p) {
      for (const [x, y] of [[0.39, 0.57], [1.08, 0.32], [1.54, 0.65]]) {
        curve(g, [[x - 0.26, y - 0.07], [x - 0.12, y - 0.08], [x, y], [x + 0.13, y - 0.14], [x + 0.26, y - 0.14]])
        paint(g, null, p.ink, 0.033)
      }
    } },
    { w: 1, h: 1, max: 1, draw(g, p) {
      dot(g, 0.5, 0.5, 0.36, p.pale, p.ink, 0.045)
      for (let i = 0; i < 12; i++) frame(g, 0.5, 0.5, i * Math.PI / 6, () => rect(g, -0.017, -0.32, 0.034, 0.067, p.ink))
      line(g, p.ink, 0.047, [0.37, 0.37], [0.5, 0.5], [0.69, 0.35])
    }, live(g, p, t) { frame(g, 0.5, 0.5, t * Math.PI / 30, () => line(g, p.a, 0.023, [0, 0.08], [0, -0.27])) } },
    { w: 2, h: 2, max: 1, draw(g, p) {
      fir(g, p, 1.62, 1.76, 1.6)
      rect(g, 0.24, 1.04, 1.25, 0.74, p.pale, p.ink)
      rect(g, 1.14, 0.5, 0.18, 0.49, p.ink)
      shape(g, p.a, [0.04, 1.06], [0.84, 0.39], [1.66, 1.06])
      for (let i = 0; i < 3; i++) rect(g, 0.4 + i * 0.38, 1.26, 0.19, i === 1 ? 0.52 : 0.22, p.ink)
      rect(g, 0.06, 1.75, 1.82, 0.08, p.ink)
    }, live(g, p, t) {
      for (let i = 0; i < 3; i++) { const f = (t + i / 3) % 1; dot(g, 1.24 + f * 0.31, 0.45 - f * 0.37, 0.071 * (1 - f), p.pale) }
    } },
    { w: 2, h: 1, draw(g, p) { shape(g, p.pale, [0.04, 1], [1.07, 0.81], [1.98, 1]); for (let i = 0; i < 4; i++) fir(g, p, 0.26 + i * 0.47, 0.98, 0.7 + (i % 2) * 0.24) } },
    { w: 1, h: 1, draw(g, p) {
      around(g, 0.5, 0.5, 8, 0, (i) => { oval(g, 0.2, 0, i % 2 ? 0.22 : 0.16, 0.07); paint(g, p.pale, p.ink, 0.02) })
      dot(g, 0.5, 0.5, 0.105, p.c, p.ink)
    } },
  ],
}
