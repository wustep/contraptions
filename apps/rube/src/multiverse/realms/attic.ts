import { H, W } from '../atlas'
import { contraption, curve, curveOn, disc, elbow, ends, even, exitOf, flat, frame, kick, line, oval, paint, Path, poly, ramp01, rect, row, runMarks, runOf, runPath, say, sliver, smooth, TAU, wobble, type G, type Live, type Pt, type Realm } from '../kit'
import { about, person, posed, shuttle, star, stride, taper } from '../figures'
import { crest, horse } from '../great/old'
import { ixion } from '../great/second'
import { crooks } from '../small/old'
import { olives } from '../small/steps'

/** A black-figure vase: everything a silhouette on red clay, and nobody finished with what they were told to do. */

const serif = 'italic 600 $ Georgia, "Times New Roman", serif'
const blackFigure = { h: 1, skin: '#17110e', limb: 0.075, trunk: 0.17 }

function meander(g: G, y: number, w: number, ink: string): void {
  const s = 0.3
  for (let x = 0; x < w; x += s) {
    poly(g, [[x, y + 0.26], [x, y + 0.02], [x + s * 0.8, y + 0.02], [x + s * 0.8, y + 0.2], [x + s * 0.35, y + 0.2], [x + s * 0.35, y + 0.11], [x + s * 0.55, y + 0.11]], false)
    paint(g, null, ink, 0.035)
  }
  line(g, ink, 0.035, [0, y + 0.26], [w, y + 0.26])
}
function rosette(g: G, x: number, y: number, r: number, ink: string): void {
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU
    oval(g, x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.32, r * 0.16, a)
    paint(g, ink)
  }
  disc(g, x, y, r * 0.2)
  paint(g, ink)
}

/** One that was a sailor: `s` long, heading the way `d` says. */
function dolphin(g: G, x: number, y: number, s: number, d: number, a: number, ink: string, pale: string): void {
  frame(g, x, y, a * d, () => {
    curve(g, [[0.5, 0.08], [0.36, -0.04], [0.16, -0.16], [-0.14, -0.14], [-0.36, 0.02], [-0.54, -0.06], [-0.48, 0.1], [-0.56, 0.24], [-0.36, 0.14], [-0.1, 0.08], [0.2, 0.1], [0.36, 0.1]], true)
    paint(g, ink)
    curve(g, [[0.06, -0.14], [-0.06, -0.3], [-0.12, -0.13]], true)
    paint(g, ink)
    curve(g, [[0.14, 0.08], [0.06, 0.24], [0.02, 0.07]], true)
    paint(g, ink)
    disc(g, 0.3, -0.03, 0.024)
    paint(g, pale)
    curve(g, [[0.2, 0.05], [0, 0.0], [-0.24, 0.05]])
    paint(g, null, pale, 0.018)
  }, d * s, s)
}

/* ------------------------------------------------------------------ the hydra, and the maze */

const NECKS: Pt[] = [[0.92, -0.36], [1.5, -0.98], [2.16, -1.24], [2.82, -0.94], [3.38, -0.3]]
const PASS = 0.4
/** He was told to do something about the heads. They have found something to do. */
const hydra = contraption<{ hit: number; at: number[] }>({
  name: 'the hydra',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(5, 1)],
  make() {
    const p = new Path().to(0.24, 0)
    const hit = p.t
    const at: number[] = []
    NECKS.forEach(([x, y], i) => {
      p.hop(x, y - 0.3, i ? PASS : 0.36, i ? 0.42 : 0.22)
      at.push(p.t)
    })
    p.hop(4.16, 0, 0.46, 0.46).to(4.5, 0)
    return { path: p, s: { hit, at } }
  },
  draw(l, s) {
    const { g, pal } = l
    rect(g, 4.02, 0.21, 0.48, 0.1, pal.ink)
    rect(g, -0.4, 1.4, 4.8, 0.08, pal.ink)
    // The body of it, coiled up at the bottom, and the tail.
    taper(g, even([[2.5, 1.2], [3.4, 1.29], [3.8, 1.12], [3.92, 0.82], [3.76, 0.6], [3.6, 0.66]]), (f) => 0.22 - 0.2 * f ** 1.3, 26, true)
    paint(g, pal.ink)
    const coil = (x: number, y: number, rx: number, ry: number) => { oval(g, x, y, rx, ry); paint(g, pal.ink, pal.ground, 0.025) }
    coil(2.2, 1.18, 0.86, 0.22)
    for (let i = 0; i < 7; i++) line(g, pal.ground, 0.022, [1.6 + i * 0.2, 1.1], [1.56 + i * 0.2, 1.28])
    coil(2.16, 0.94, 0.66, 0.2)
    // Five necks, and five heads that take turns.
    const order = [2, 1, 3, 0, 4]
    for (const i of order) {
      const [hx, hy] = NECKS[i]
      const dip = kick(l.since(s.at[i]), 0.08, 0.42) * 0.14 - kick(l.since(s.at[i] - 0.22), 0.16, 0.24) * 0.05
      const sway = Math.sin(l.clock * Math.PI + i * 1.3) * 0.03
      const [x, y] = [hx + sway, hy + dip]
      const root: Pt = [1.86 + i * 0.14, 0.72]
      const side = i - 2
      const neck: Pt[] = [root, [root[0] + side * 0.16, 0.3], [Math.max(0.78, x + side * 0.16 - 0.06), y + 0.62], [x + 0.12, y + 0.26], [x + 0.06, y + 0.04]]
      // It looks up at what is coming, and opens for it.
      const near = Math.max(1 - smooth(ramp01(l.since(s.at[i]), 0, 0.1)), 1 - l.until(s.at[i]) / 0.3)
      const head = (paintIt: () => void) => frame(g, x, y, -0.16 - near * 0.2, () => {
        curve(g, [[0.2, 0.02], [0.08, -0.12], [-0.14, -0.13], [-0.34, -0.05 - near * 0.05], [-0.33, 0.0 - near * 0.05], [-0.12, 0.02], [-0.3, 0.08 + near * 0.06], [-0.26, 0.13 + near * 0.06], [-0.04, 0.13], [0.18, 0.14]], true)
        paintIt()
      })
      // A line round the whole of it, and then head and neck in one.
      curve(g, neck)
      paint(g, null, pal.ground, 0.29)
      head(() => paint(g, null, pal.ground, 0.05))
      curve(g, neck)
      paint(g, null, pal.ink, 0.23)
      g.save()
      g.setLineDash([0.012, 0.1])
      paint(g, null, pal.ground, 0.07)
      g.restore()
      head(() => {
        paint(g, pal.ink)
        disc(g, -0.06, -0.05, 0.035)
        paint(g, pal.cream, pal.red, 0.018)
        curve(g, [[-0.22, 0.12 + near * 0.06], [-0.08, 0.13 + near * 0.02], [-0.11, 0.2 + near * 0.04], [-0.2, 0.29 + near * 0.06]], true)
        paint(g, pal.red)
        const lick = Math.sin(l.clock * 9 + i * 2) * 0.04
        line(g, pal.red, 0.028, [-0.16, 0.04], [-0.38, 0.05 + lick], [-0.48, 0.0 + lick])
        line(g, pal.red, 0.028, [-0.38, 0.05 + lick], [-0.47, 0.1 + lick])
      })
    }
    coil(2.14, 0.72, 0.46, 0.18)
    // Heracles, with the club, in the skin.
    // It is over his shoulder until the ball is over his head, and then it goes with it a little way.
    const [swing] = posed(l.since(s.hit - 0.14), [[0, 0], [0.24, 1], [0.5, 1], [1.15, 0]])
    const hip: Pt = [0.24 + swing * 0.05, 0.89]
    const hand: Pt = [-0.02 + swing * 0.17, 0.46 - swing * 0.05]
    const a = -2.35 + swing * 0.95
    frame(g, ...hand, a, () => {
      curve(g, [[-0.16, -0.035], [0.3, -0.07], [0.56, -0.11], [0.66, 0], [0.56, 0.11], [0.3, 0.07], [-0.16, 0.035]], true)
      paint(g, pal.ink, pal.ground, 0.022)
      for (const [x, y] of [[0.36, -0.03], [0.5, 0.03], [0.44, 0.05], [0.56, -0.04]]) { disc(g, x, y, 0.02); paint(g, pal.ground) }
    })
    rect(g, -0.5, 0.21, 0.62, 0.1, pal.ink)
    curve(g, [[0.1, 0.5], [-0.05, 0.74], [-0.1, 1.1], [0.02, 1.13], [0.12, 0.86], [0.24, 0.8]], true)
    paint(g, pal.red, pal.ink, 0.024)
    person(g, { ...blackFigure, h: 1.16, limb: 0.09, trunk: 0.22 }, { hip, hands: [hand, [hand[0] - Math.cos(a) * 0.11, hand[1] - Math.sin(a) * 0.11]], feet: [[0.46, 1.36], [0.04, 1.36]], face: 1, bend: -1, lean: -0.04 + swing * 0.14 }, (neck, h, r) => {
      line(g, pal.ground, 0.018, [neck[0] - 0.06, neck[1] + 0.1], [neck[0] + 0.07, neck[1] + 0.12])
      line(g, pal.red, 0.05, [hip[0] - 0.1, hip[1] - 0.02], [hip[0] + 0.1, hip[1] - 0.02])
      // The lion's jaws, round his face.
      curve(g, [[h[0] - r * 1.5, h[1] + r * 1.1], [h[0] - r * 1.5, h[1] - r * 0.9], [h[0] - r * 0.2, h[1] - r * 1.8], [h[0] + r * 1.4, h[1] - r * 1.2], [h[0] + r * 0.5, h[1] - r * 0.7], [h[0] - r * 0.2, h[1] + r * 0.2]], true)
      paint(g, pal.red, pal.ink, 0.02)
      poly(g, [[h[0] + r * 0.3, h[1] + r * 0.3], [h[0] + r * 1.1, h[1] + r * 0.7], [h[0] + r * 0.5, h[1] + r * 1.6]])
      paint(g, pal.ink)
      disc(g, h[0] + r * 0.45, h[1] - r * 0.1, r * 0.2)
      paint(g, pal.cream)
    })
  },
})

const EYE: Pt = [2, -0.5]
const [R0, R1, R2] = [1.9, 1.42, 0.94]
const [OUTER, INNER] = [(R0 + R1) / 2, (R1 + R2) / 2]
const [GO, STEP1, STEP2] = [2.836, 7.94, 5.14]
const ring = (r: number, a: number): Pt => [EYE[0] + Math.cos(a) * r, EYE[1] + Math.sin(a) * r]
const THREAD: Pt[] = (() => {
  const pts: Pt[] = []
  for (let i = 0; i <= 30; i++) pts.push(ring(OUTER, GO + ((STEP1 - GO) * i) / 30))
  pts.push(ring((OUTER + INNER) / 2, STEP1 + 0.16))
  for (let i = 0; i <= 18; i++) pts.push(ring(INNER, STEP1 + ((STEP2 - STEP1) * i) / 18))
  pts.push(ring(R2 - 0.02, STEP2 - 0.14), [EYE[0] + 0.36, EYE[1] - 0.45], [EYE[0] + 0.37, EYE[1] + 0.1], [EYE[0] + 0.32, EYE[1] + 0.4])
  return pts
})()
/** How long it is on the way in. */
const WAYIN = 3.41
/** In by the thread. He throws everything out again, over the wall. */
const labyrinth = contraption<{ in: number; boot: number }>({
  name: 'the labyrinth',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(5, 1)],
  make() {
    const p = new Path().to(...THREAD[0])
    const in_ = p.t
    p.along(even(THREAD, 4), WAYIN, 150)
    const boot = p.t
    p.hop(4.2, 0, 0.62, 1.25).to(4.5, 0)
    return { path: p, s: { in: in_, boot } }
  },
  draw(l, s) {
    const { g, pal } = l
    const [x, y] = EYE
    rect(g, -0.5, 0.21, 0.72, 0.1, pal.ink)
    rect(g, 3.75, 0.21, 0.75, 0.1, pal.ink)
    // Floor, and the thread that was let out along it.
    disc(g, x, y, R0)
    paint(g, pal.glow)
    const thread = THREAD.slice(0, -2)
    g.beginPath()
    curveOn(g, [[-0.46, 0.195], [0.05, 0.195], [0.3, 0.06], ...thread])
    paint(g, null, pal.red, 0.03)
    // Walls, with a line left in them, broken where there is a way through; and at one side of the way through, a wall across.
    const [A, B] = [STEP1 + 0.38, STEP2 - 0.5]
    g.save()
    g.lineCap = 'butt'
    for (const cream of [false, true]) {
      const e = cream ? 0.035 : 0
      for (const [r, from, to, w] of [[R0, GO + 0.17 + e, GO - 0.1 - e + TAU, 0.17], [R1, A, A - 0.44 - e + TAU, 0.11], [R2, B + 0.72 + e, B + TAU + (cream ? 0 : 0.055), 0.11]]) {
        g.beginPath()
        g.arc(x, y, r, from, to)
        paint(g, null, cream ? pal.cream : pal.ink, cream ? 0.022 : w)
      }
      for (const [a, r] of [[A, R0], [B, R1]]) line(g, cream ? pal.cream : pal.ink, cream ? 0.022 : 0.11, ring(R2 - 0.01, a), ring(r, a))
    }
    g.restore()
    for (let i = 0; i < 44; i++) { const a = (i / 44) * TAU; if (Math.abs(((a - GO + Math.PI + TAU) % TAU) - Math.PI) < 0.2) continue; const q = ring(R0 + 0.14, a); disc(g, ...q, 0.03); paint(g, pal.ink) }
    // Him.
    const k = kick(l.since(s.boot - 0.1), 0.11, 0.6)
    const wait = Math.sin(l.clock * Math.PI) * 0.02
    const hip: Pt = [x - 0.34, y + 0.23 + wait]
    const at = (p: Pt, q: Pt): Pt => [x + p[0] + (q[0] - p[0]) * k, y + p[1] + (q[1] - p[1]) * k]
    curve(g, [[hip[0] - 0.04, hip[1] + 0.0], [hip[0] - 0.26, hip[1] + 0.02], [hip[0] - 0.35, hip[1] + 0.26]])
    paint(g, null, pal.ink, 0.035)
    person(g, { ...blackFigure, h: 1.18, limb: 0.09, trunk: 0.23, head: 0.12 }, { hip, hands: [at([-0.03, -0.02], [-0.76, 0.06]), at([-0.08, 0.07], [0.02, -0.22])], feet: [at([-0.24, 0.83], [0.1, 0.5]), [x - 0.54, y + 0.66]], face: 1, lean: 0.1 - k * 0.26 }, (neck, h, r) => {
      line(g, pal.red, 0.05, [hip[0] - 0.09, hip[1] - 0.02], [hip[0] + 0.09, hip[1] - 0.02])
      line(g, pal.ink, 0.19, neck, h)
      const on = (p: number, q: number): Pt => [h[0] + p * r, h[1] + q * r]
      for (const q of [-0.55, 0]) { taper(g, even([on(0.3 + q, -0.6), on(0.95 + q, -1.25), on(1.05 + q, -2.1)]), (f) => 0.08 - f * 0.068, 12, true); paint(g, pal.ink) }
      curve(g, [on(-1, 0.6), on(-0.8, -0.6), on(0.1, -0.95), on(1, -0.5), on(1.9, 0.3), on(2, 0.75), on(1.5, 1), on(0.6, 0.85), on(-0.2, 1.3)], true)
      paint(g, pal.ink)
      oval(g, ...on(-0.95, -0.55), r * 0.5, r * 0.2, 0.5)
      paint(g, pal.ink)
      disc(g, h[0] + r * 0.5, h[1] - r * 0.05, r * 0.17)
      paint(g, pal.cream)
      line(g, pal.cream, 0.02, on(1.55, 0.42), on(1.7, 0.54))
    })
  },
})

/** Her threads: the odd ones are behind the ball and the even ones before it, and it is through them like a shuttle. */
function warp(l: Live, front: 0 | 1): void {
  const { g, pal, n } = l
  const m = Math.round((n - 0.3) / 0.115)
  const top = -0.245
  if (!front) {
    // The cloth is as far on as it was yesterday, and the day before.
    rect(g, -0.4, -0.45, n - 0.2, 0.2, pal.cream, pal.ink, 0.03)
    for (let i = 0; i * 0.2 < n - 0.36; i++) { const x = -0.37 + i * 0.2; if (x + 0.16 < n - 0.58) line(g, pal.ink, 0.024, [x, -0.29], [x, -0.4], [x + 0.13, -0.4], [x + 0.13, -0.33], [x + 0.065, -0.33], [x + 0.065, -0.29]) }
    line(g, pal.red, 0.022, [-0.4, -0.262], [n - 0.6, -0.262])
  }
  for (let j = 0; j < m; j++) {
    if ((j & 1) === front) continue
    const x = -0.36 + j * ((n - 0.28) / (m - 1))
    // Taken along with it a little, let go, and a while about coming to rest.
    let pull = 0
    l.near(0.3, 0.6, ([bx]) => {
      const d = bx - x
      if (d > -0.2 && d < 0.02) pull = 0.13 * smooth((d + 0.2) / 0.22)
      else if (d >= 0.02 && d < 2.4) pull += Math.cos((d - 0.02) * 21) * 0.13 * Math.exp(-(d - 0.02) * 3.4)
    })
    const foot = x + pull * 0.35
    curve(g, [[x, top], [x + pull * 0.8, -0.1], [x + pull, 0.04], [x + pull * 0.8, 0.2], [foot, 0.36]])
    paint(g, null, front ? pal.cream : pal.red, front ? 0.03 : 0.024)
    curve(g, [[foot - 0.012, 0.34], [foot - 0.045, 0.45], [foot, 0.49], [foot + 0.045, 0.45], [foot + 0.012, 0.34]], true)
    paint(g, front ? pal.ink : pal.red)
  }
  if (!front) return
  // Two posts and a beam, and a peg each side to hang the beam on.
  for (const x of [-0.46, n - 0.54]) { rect(g, x - 0.035, -0.5, 0.07, 1.08, pal.ink); rect(g, x - 0.075, 0.54, 0.15, 0.05, pal.ink) }
  rect(g, -0.56, -0.52, n + 0.12, 0.085, pal.ink)
  for (const x of [-0.56, n - 0.44]) { disc(g, x, -0.478, 0.055); paint(g, pal.ink); disc(g, x, -0.478, 0.022); paint(g, pal.cream) }
}

/** Where the discus is, `a` of the way round him, and `r` out: not so far out below, or it would be in the ground. */
const swung = (a: number, r = 0.36): Pt => [0.06 + Math.cos(a) * r, -0.06 + Math.sin(a) * (a > 0 ? r - 0.08 : r)]

/** Where the owl is, how far over she leans, how high her wings are, and how far her claws are open and drawn up; `past` is while the ball goes by in front of the whole of her. */
interface Owl { y: number; a: number; flap: number; open: number; up: number; past: boolean }
/** Over the ball for as long as she has it. She lets go a little before the end, and it goes on up past her while she comes to a stop, with her head to one side; and then down for the next. */
function owl(l: Live, s: { a: number; b: number }): Owl {
  const k = l.since(s.a)
  const at = (q: number): number => l.at(s.a + q).y
  const go = s.b - s.a - 0.24
  const flap = 0.9 + (Math.sin(l.clock * 15) - 0.9) * smooth(ramp01(k, 0, 0.24)) * (1 - smooth(ramp01(k, go, go + 0.2)))
  if (k < go) return { y: at(k), a: 0, flap, open: 0, up: 0, past: false }
  const stop = Math.min(0.32, (l.T - go) * 0.3)
  const q = ramp01(k, go, go + stop)
  const top = at(go) + ((at(go) - at(go - 0.02)) / 0.02) * stop * q * (1 - q / 2)
  const down = smooth(ramp01(k, go + stop, l.T))
  return {
    y: top + (0.3 - top) * down,
    a: 0.3 * smooth(ramp01(k, go, go + 0.24)) * (1 - down),
    flap,
    open: smooth(ramp01(k, go, go + 0.06)) * (1 - ramp01(k, l.T - 0.14, l.T)),
    up: smooth(ramp01(k, go, go + 0.14)) * (1 - smooth(ramp01(k, l.T - 0.5, l.T - 0.2))),
    past: k > go + 0.14 && k < l.T - 0.3,
  }
}
/** Her claws, round the top of it. */
function claws({ g, pal }: Live, { y, a, open, up }: Owl): void {
  frame(g, 0, y, a, () => {
    for (const d of [-1, 1]) {
      const [fx, fy] = [d * 0.09, -0.2 - up * 0.17]
      line(g, pal.ink, 0.035, [d * 0.05, -0.29], [fx, fy])
      for (const q of [-1, 0, 1]) {
        const b = Math.PI / 2 - (d * 0.45 + q * (0.42 + open * 0.3)) * 1
        curve(g, [[fx, fy], [fx + Math.cos(b) * 0.05 + q * 0.012, fy + Math.sin(b) * 0.045], [fx + Math.cos(b) * 0.075, fy + Math.sin(b) * 0.1]])
        paint(g, null, pal.ink, 0.024)
      }
    }
  })
}

export const attic: Realm = {
  id: 'attic',
  school: 'Black-figure vase, Athens',
  names: [['The Hill of', 'The House of', 'The Krater of', 'The Labour of'], ['Again', 'the Long Errand', 'Small Punishments', 'Sleeping Dogs', 'the Second Attempt', 'Tired Heroes']],
  pals: [
    { ground: '#c9652f', ink: '#17110e', red: '#7b2417', cream: '#efcf9f', deep: '#17110e', glow: '#e9a05f' },
    { ground: '#d17a3a', ink: '#1b120c', red: '#8a2a17', cream: '#f3d9ad', deep: '#1b120c', glow: '#f0b070' },
    { ground: '#b9522a', ink: '#140e0d', red: '#6d1c14', cream: '#e8bf90', deep: '#140e0d', glow: '#dd8a55' },
  ],
  ring: { fill: '#17110e', ink: '#7b2417', lw: 0.03, bead: '#efcf9f', n: 16 },
  // A black line round it, and the sliver left in reserve.
  ball: (g, b) => flat(g, b, '#17110e', 0.032, sliver('#86a6f6', 0.13)),
  ground(g, pal, rng, { free }) {
    rect(g, 0, 0, W, H, pal.ground)
    meander(g, 0.02, W, pal.red)
    meander(g, H - 0.3, W, pal.red)
    for (let y = 1; y < H - 1; y++) for (let x = 0; x < W; x++) if (free(x, y) && rng.bool(0.4)) rosette(g, x + rng.range(0.25, 0.75), y + rng.range(0.35, 0.65), rng.range(0.08, 0.13), pal.ink)
  },
  track(g, pal, run) {
    runPath(g, run)
    g.lineCap = 'butt'
    paint(g, null, pal.ink, 0.6)
    paint(g, null, pal.ground, 0.48)
    // As many as go into it, clear of the ends, and fewer of them round the inside of a bend.
    const len = run.cells.reduce((sum, c) => sum + (c.half ? 0.5 : c.in === c.out ? 1 : Math.PI / 4), 0)
    const [from, to] = [run.head === 'stand' ? 0.1 : 0, len - (run.tail === 'stand' ? 0.1 : 0)]
    const n = Math.max(1, Math.round((to - from) / 0.25))
    const last: Record<number, Pt> = {}
    runMarks(run, (to - from) / n, (x, y, a, i) => {
      if (i < n) for (const d of [-1, 1]) {
        const q: Pt = [x - Math.sin(a) * d * 0.18, y + Math.cos(a) * d * 0.18]
        if (last[d] && Math.hypot(q[0] - last[d][0], q[1] - last[d][1]) < 0.19) continue
        last[d] = q
        frame(g, x, y, a, () => line(g, pal.ink, 0.04, [-0.06, d * 0.24], [0.06, d * 0.12]))
      }
    }, from + (to - from) / n / 2)
    ends(run, (x, y, a) => frame(g, x, y, a, () => {
      rect(g, -0.1, -0.36, 0.12, 0.72, pal.ink)
      rect(g, -0.055, -0.3, 0.03, 0.6, pal.red)
    }))
  },
  kit: [
    horse,
    hydra,
    labyrinth,
    ixion,
    contraption<{ a: number; b: number; from: Pt; to: Pt }>({
      name: 'Sisyphus',
      weight: 2.2,
      on: ['RRURR', 'RRUR', 'RURR'],
      clear: (on) => (on === 'RURR' ? [] : [[0, -1]]),
      leans: (on) => (on === 'RRURR' ? [[2, 0]] : [[on === 'RRUR' ? 2 : 1, 0], [-1, 0], [2, -1]]),
      spills: () => [[-1, 0]],
      make(_rng, on) {
        const [ex, ey] = exitOf(on)
        const p = new Path()
        const from: Pt = [on.startsWith('RR') ? -0.1 : -0.18, 0]
        const to: Pt = [ex - (on === 'RRURR' ? 0.4 : 0.08), ey]
        p.to(...from)
        const a = p.t
        p.to(...to, 1.55)
        const b = p.t
        p.to(ex, ey)
        return { path: p, s: { a, b, from, to } }
      },
      draw(l, s) {
        const { g, pal } = l
        const [x0, y0] = s.from
        const [x1, y1] = s.to
        const slope = Math.atan2(y1 - y0, x1 - x0)
        // The hill: a plaited band with the clay showing through.
        const off = 0.2 / Math.cos(slope)
        const end = l.at(1e9).x + 0.02
        poly(g, [[-0.5, 0.2], [x0, 0.2], [x1, y1 + 0.2], [end, y1 + 0.2], [end, y1 + 0.44], [Math.min(end, x1 + 0.05), y1 + 0.44], [x0 + 0.05, 0.44], [-0.5, 0.44]])
        paint(g, pal.ink)
        const len = Math.hypot(x1 - x0, y1 - y0)
        frame(g, x0, y0 + off + 0.1, slope, () => {
          for (let i = 0.12; i < len; i += 0.22) {
            oval(g, i, 0.02, 0.07, 0.035, 0.6)
            paint(g, null, pal.ground, 0.022)
          }
        })
        // He goes up behind it as far as he can and be back in time, which is never quite far enough; lets it go; and stands
        // out of the way at the bottom until the next is by.
        const all = s.b - s.a
        const d = Math.min(all, (l.T - 0.2) * 0.69)
        const k = l.since(s.a)
        const q = ramp01(k, d + 0.06, l.T - 0.22)
        const down = q * 0.6 + smooth(q) * 0.4
        const far = ((x1 - x0) * d) / all
        const turn = about(l, s.a - 0.2, s.a + d, 0.2)
        const bent = k < d ? 1 : Math.max(1 - smooth(ramp01(k, d + 0.04, d + 0.2)), 1 - smooth(ramp01(l.until(s.a), 0, 0.18)))
        const mix = (p: Pt, w: Pt): Pt => [p[0] + (w[0] - p[0]) * bent, p[1] + (w[1] - p[1]) * bent]
        const floor = (at: number) => 0.17 + ramp01(at, x0, x1) * (y1 - y0)
        const bx = x0 + far * (k < d ? k / d : 1 - down)
        const by = y0 + ((bx - x0) / (x1 - x0)) * (y1 - y0)
        // Start with his feet on the short level lip. The first push is from a crouch.
        const x = Math.max(-0.39, bx - 0.46)
        // Short steps up, and long ones down, and none of them slips.
        const [up, back] = [Math.max(1, Math.round(far / 0.34)), Math.ceil(far / 0.48)]
        const run = Math.min(1, 6 * q * (1 - q))
        const paces = k < d ? (up * k) / d / 2 : up / 2 + (back * down) / 2
        const step = k < d ? far / up : far / up + (far / back - far / up) * run
        const feet = stride(x, 0, paces, Math.min(step, 2 * (x + 0.44))).map(([a, b]) => [a, floor(x + (a - x) * turn) + b]) as [Pt, Pt]
        // Drop his weight onto the lower foot before the other one comes through.
        const low = 0.1 + 0.055 * (1 - smooth(ramp01(bx, x0, x0 + 0.3)))
        const hip: Pt = [x, Math.max(floor(x) - 0.47 + bent * low, ...feet.map(([a, b]) => b - Math.sqrt(0.5 ** 2 - (a - x) ** 2)))]
        const swing = Math.sin(paces * TAU) * 0.12 * run
        // Both hands flat on the back of it.
        const on = (a: number): Pt => [bx - Math.cos(a) * 0.235, by - Math.sin(a) * 0.235]
        const hands: [Pt, Pt] = [mix([x + 0.14 - swing, hip[1] - 0.06], on(0.18)), mix([x - 0.08 + swing, hip[1] - 0.02], on(0.75))]
        const round = (p: Pt): Pt => [x + (p[0] - x) * turn, p[1]]
        person(g, { ...blackFigure, h: 0.98 }, { hip, lean: 0.08 + bent * 0.5, hands, feet, turn }, (_neck, head, r) => {
          // His kilt goes with his hips and his thighs.
          const a = 0.04 + bent * 0.25
          const thighs = feet.map((f) => elbow(hip, f, 0.255, 0.255, -1)).sort((p, w) => p[0] - w[0])
          const hem = (p: Pt, w: number): Pt => [hip[0] + (p[0] - hip[0]) * 0.62 + w, hip[1] + (p[1] - hip[1]) * 0.62]
          poly(g, ([[hip[0] - 0.1 + a * 0.1, hip[1] - 0.06 - a * 0.1], [hip[0] + 0.1 + a * 0.1, hip[1] - 0.06 + a * 0.1], hem(thighs[1], 0.075), hem(thighs[0], -0.075)] as Pt[]).map(round))
          paint(g, pal.red, pal.ink, 0.02)
          poly(g, [[head[0] + r * 0.95 * turn, head[1] + r * 0.2], [head[0] + r * 0.85 * turn, head[1] + r * 1.7], [head[0], head[1] + r * 0.9]])
          paint(g, pal.ink)
          line(g, pal.cream, 0.018, [head[0] - r, head[1] - r * 0.4], [head[0] + r, head[1] - r * 0.4])
        })
      },
    }),
    contraption<{ grab: number; go: number; land: number }>({
      name: 'the discus',
      on: ['RRR', 'RRRR'],
      clear: (on) => row(runOf(on), -1),
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.to(-0.28, 0.02)
        const grab = p.t
        p.along((f) => swung(Math.PI - f * f * (Math.PI + 0.75)), 0.62, 18)
        const go = p.t
        p.hop(n - 0.85, 0, 0.42 + n * 0.12, 0.45 + n * 0.12)
        const land = p.t
        p.to(n - 0.5, 0)
        return { path: p, s: { grab, go, land } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        rect(g, -0.5, 0.21, 0.12, 0.1, pal.ink)
        rect(g, -0.35, 0.44, 0.8, 0.07, pal.ink)
        // The far end is a column to come down on.
        rect(g, n - 1.1, 0.2, 0.6, 0.08, pal.ink)
        rect(g, n - 1.02, 0.28, 0.44, 0.05, pal.red)
        for (let i = 0; i < 4; i++) rect(g, n - 0.98 + i * 0.105, 0.33, 0.05, 0.18, pal.ink)
        rect(g, n - 1.08, 0.44, 0.56, 0.07, pal.ink)
        // His arm swings from the shoulder, down past his knees and up; follows through; and goes back the way it came.
        const k = l.since(s.grab)
        const d = s.go - s.grab
        const done = Math.min(d + 1, l.T - 0.02)
        const a = k < d ? Math.PI - (k / d) ** 2 * (Math.PI + 0.75) : posed(k, [[d, -0.75], [d + 0.14, -1], [d + 0.24, -1], [done, Math.PI]])[0]
        const low = Math.max(0, Math.sin(a))
        // His weight follows the cast so his face stays clear.
        const over = kick(k - d, 0.22, done - d)
        const hip: Pt = [-0.03 + over * 0.1, 0.02 + low * 0.07]
        const lean = 0.03 + low * 0.16 + over * 0.18
        const from: Pt = [hip[0] + Math.sin(lean) * 0.312, hip[1] - Math.cos(lean) * 0.312]
        // At arm's length once it has gone, and drawn in again on the way back.
        const [hx, hy] = swung(a, 0.36 + 0.4 * smooth(ramp01(k, d, d + 0.08)) * (1 - smooth(ramp01(k, d + 0.24, done))))
        // His palm comes round underneath for the last part of the swing.
        const grip = Math.atan2(hy - from[1], hx - from[0]) - kick(k - d + 0.11, 0.11, 0.26) * 1.12
        const [dx, dy] = [hx - from[0] - 0.215 * Math.cos(grip), hy - from[1] - 0.215 * Math.sin(grip)]
        const reach = Math.min(1, 0.43 / Math.hypot(dx, dy))
        person(g, { ...blackFigure, h: 1.05 }, { hip, lean, hands: [[from[0] + dx * reach, from[1] + dy * reach], [from[0] - Math.cos(a) * 0.33, from[1] + 0.26]], feet: [[-0.16, 0.44], [0.24, 0.44]] }, (_neck, head, r) => {
          oval(g, head[0] - 0.02, head[1] - r * 0.5, r * 1.1, r * 0.7)
          paint(g, pal.red)
          line(g, pal.cream, 0.018, [head[0] - r, head[1] - r * 0.15], [head[0] + r, head[1] - r * 0.15])
        })
      },
    }),
    contraption<{ into: number; out: number }>({
      name: 'the amphora',
      on: ['DDD', 'DDDD'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, -0.5)
        const top = n / 2 - 1.05
        p.ramp(0, top, 1.7, 3.4)
        const into = p.t
        // In at the neck, and not seen again until it is out of the foot.
        p.to(0, top + 0.3, 3.4).hide(0, top + 1.1, 0.414)
        const out = p.t
        p.to(0, n - 0.5, 2.1)
        return { path: p, s: { into, out } }
      },
      draw(l) {
        const { g, pal, n } = l
        const y = n / 2 - 0.45
        for (const x of [-0.32, 0.32]) line(g, pal.ink, 0.05, [x * 1.1, y + 0.76], [x, n - 0.5])
        // Open in the middle, for what comes out.
        for (const d of [-1, 1]) line(g, pal.ink, 0.06, [d * 0.46, y + 0.76], [d * 0.26, y + 0.76])
      },
      over(l, s) {
        const { g, pal, n } = l
        const y = n / 2 - 0.45
        const a = wobble(Math.max(0, l.since(s.into) - 0.09), 0.8, 2) * 0.12
        frame(g, 0, y + 0.7, a, () => {
          for (const d of [1, -1]) {
            curve(g, [[d * 0.22, -1.16], [d * 0.44, -1.08], [d * 0.43, -0.76]])
            paint(g, null, pal.ink, 0.055)
          }
          const jar = () => curve(g, [[-0.28, -1.3], [0.28, -1.3], [0.235, -1.14], [0.24, -0.98], [0.47, -0.68], [0.43, -0.34], [0.24, -0.08], [0.28, 0.04], [-0.28, 0.04], [-0.24, -0.08], [-0.43, -0.34], [-0.47, -0.68], [-0.24, -0.98], [-0.235, -1.14]], true)
          jar()
          paint(g, pal.ink)
          g.save()
          g.clip()
          rect(g, -0.6, -0.78, 1.2, 0.34, pal.ground)
          for (let x = -0.45; x < 0.4; x += 0.15) line(g, pal.ink, 0.03, [x, -0.47], [x + 0.07, -0.75], [x + 0.15, -0.47])
          rect(g, -0.6, -0.36, 1.2, 0.04, pal.red)
          rect(g, -0.6, -0.27, 1.2, 0.02, pal.cream)
          g.restore()
          jar()
          paint(g, null, pal.ink, 0.05)
        })
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the owl',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        // It waits in the end of the track to be fetched: she has to be up there and back before the next.
        const ride = Math.min(1.15, 0.42 * n + 0.2)
        p.wait(0.42 * n + 0.2 - ride).to(0, 0.3)
        const a = p.t
        // From rest, and thrown: it leaves her at about the pace of the track.
        const over = 1.6 / n
        p.start(0, 1.35 - n, (n - 1.05 + over) / ride, over)
        const b = p.t
        p.to(0, 0.5 - n)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal } = l
        const she = owl(l, s)
        const { y, a, flap } = she
        if (she.past) claws(l, she)
        frame(g, 0, y, a, () => {
          for (const d of [1, -1] as const) frame(g, 0, -0.5, 0, () => {
            const tip: Pt = [d * 0.52, -0.02 - flap * 0.3]
            curve(g, [[d * 0.08, -0.12], [d * 0.32, -0.2 - flap * 0.12], tip, [d * 0.4, 0.12 - flap * 0.1], [d * 0.1, 0.14]], true)
            paint(g, pal.ink)
            for (let i = 0; i < 4; i++) line(g, pal.ground, 0.018, [d * (0.16 + i * 0.08), -0.08 - flap * 0.05 * i], [d * (0.18 + i * 0.09), 0.08 - flap * 0.07 * i])
          }, 0.9 - a * 1.05)
          oval(g, 0, -0.46, 0.13, 0.22)
          paint(g, pal.ink)
          for (let i = 0; i < 3; i++) for (let j = -1; j < 2; j++) {
            disc(g, j * 0.06, -0.46 + i * 0.06, 0.013)
            paint(g, pal.cream)
          }
          disc(g, 0, -0.68, 0.14)
          paint(g, pal.ink)
          for (const d of [-1, 1]) {
            disc(g, d * 0.06, -0.69, 0.05)
            paint(g, pal.cream)
            disc(g, d * 0.06, -0.69, 0.025)
            paint(g, pal.ink)
          }
          poly(g, [[-0.02, -0.66], [0.02, -0.66], [0, -0.6]])
          paint(g, pal.red)
        })
      },
      over(l, s) {
        const she = owl(l, s)
        if (!she.past) claws(l, she)
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the god from the machine',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        const ride = Math.min(1.15, 0.42 * n + 0.2)
        p.wait(0.42 * n + 0.2 - ride).to(0.1, 0.16)
        const a = p.t
        p.in(0.1, 1.24 - n, ride, 'inout')
        const b = p.t
        p.hop(0, 0.5 - n, 0.3, 0.06)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const k = l.since(s.a)
        const up = k < s.b - s.a
        const f = shuttle(l, s.a, s.b)
        const e = up ? smooth(f) : f
        const y = 0.36 + (1.08 - n) * e
        const top = 0.55 - n
        // The crane he is let down on: the audience is not to look at it. It leaves the middle open, for the way out.
        line(g, pal.ink, 0.055, [-0.44, 0.5], [-0.44, top])
        rect(g, -0.54, 0.49, 0.24, 0.08, pal.ink)
        line(g, pal.ink, 0.045, [-0.56, top], [-0.24, top])
        line(g, pal.ink, 0.045, [0.24, top], [0.42, top])
        // One rope for each end of the cloud, and what is on the other end of them goes down outside.
        const sack = top + 0.2 + (n - 0.86) * e
        line(g, pal.ink, 0.016, [-0.53, top], [-0.53, sack])
        for (const x of [-0.33, 0.36]) line(g, pal.ink, 0.016, [x, top], [x, y - 0.02])
        for (const x of [-0.53, -0.33, 0.36]) frame(g, x, top + 0.02, l.clock * 0.2 + y * 9, () => { disc(g, 0, 0, 0.05); paint(g, pal.red, pal.ink, 0.022); line(g, pal.ink, 0.016, [-0.05, 0], [0.05, 0]) })
        curve(g, [[-0.54, sack], [-0.585, sack + 0.12], [-0.57, sack + 0.22], [-0.49, sack + 0.22], [-0.475, sack + 0.12], [-0.52, sack]], true)
        paint(g, pal.ink)
        // He has come to settle everything. It is a ball. He has hold of a rope with the one hand.
        // The other is behind it all the way, and then under it, and puts it in at the end.
        const [px, py]: Pt = [-0.115, y - 0.5]
        const d = s.b - s.a
        const back = Math.min(0.6, l.T - d)
        const lift = smooth(ramp01(k, d - 0.06, d + 0.04)) * (1 - smooth(ramp01(k, d + back * 0.58, d + back)))
        const ball = l.at(s.a + Math.min(k, s.b - s.a + 0.3))
        const [tx, ty]: Pt = [-0.02 + (ball.x - 0.02 + 0.02) * lift, y - 0.26 + (Math.max(ball.y + 0.24, y - 0.86) - y + 0.26) * lift]
        const reach = Math.min(1, 0.355 / Math.hypot(tx - px, ty - py))
        person(g, { ...blackFigure, h: 0.86, limb: 0.06, trunk: 0.16 }, { hip: [-0.12, y - 0.24], hands: [[px + (tx - px) * reach, py + (ty - py) * reach], [-0.33, y - 0.24]], feet: [[-0.02, y], [-0.2, y]] }, (_neck, [hx, hy], r) => {
          curve(g, [[hx - r * 1.7, hy - r * 0.5], [hx, hy - r * 1.5], [hx + r * 1.7, hy - r * 0.5]], true)
          paint(g, pal.red)
          for (const d of [-1, 1]) { curve(g, [[hx + d * r * 0.9, hy - r], [hx + d * r * 2, hy - r * 2.3], [hx + d * r * 0.4, hy - r * 1.6]], true); paint(g, pal.cream) }
          line(g, pal.cream, 0.012, [hx + r * 0.3, hy], [hx + r * 0.62, hy])
        })
      },
      over(l, s) {
        const { g, pal, n } = l
        const k = l.since(s.a)
        const f = shuttle(l, s.a, s.b)
        const y = 0.36 + (1.08 - n) * (k < s.b - s.a ? smooth(f) : f)
        // A cloud, from close to.
        curve(g, [[-0.4, y - 0.06], [-0.32, y + 0.08], [-0.16, y + 0.05], [0, y + 0.13], [0.16, y + 0.06], [0.32, y + 0.1], [0.42, y - 0.06], [0.28, y - 0.03], [0.12, y - 0.07], [-0.06, y - 0.03], [-0.24, y - 0.07]], true)
        paint(g, pal.cream, pal.ink, 0.026)
      },
    }),
    olives,
    contraption<{ on: number; off: number; cx: number }>({
      name: 'the kottabos',
      weight: 2.2,
      on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      clear: (on) => (on.startsWith('RR') ? [[0, 1]] : []),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        p.to(cx - 0.14, 0.02)
        const at = p.t
        p.along((f) => { const a = f * f * 0.85; return [cx - 0.04 + Math.sin(a) * 0.3 - 0.1 * (1 - f), 0.26 - Math.cos(a) * 0.24] }, 0.24, 10)
        p.in(cx + 0.12, 1, 0.34, 'in')
        const off = p.t
        p.hop(cx + 0.5, 1, 0.24, 0.1)
        p.to(...exitOf(on))
        return { path: p, s: { on: at, off, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const k = l.since(s.on)
        const tip = k < 0.24 ? (k / 0.24) ** 2 * 0.85 : 0.85 * (1 - smooth(ramp01(k, 0.52, 0.84))) + wobble(Math.max(0, k - 0.82), 1, 3) * 0.22
        const hit = l.since(s.off)
        const ring = hit < 1 ? Math.sin(hit * 34) * Math.exp(-hit * 4) * 0.1 : 0
        const ex = l.at(1e9).x
        rect(g, -0.5, 0.21, s.cx + 0.16, 0.1, pal.ink)
        if (ex > s.cx + 0.6) rect(g, s.cx + 0.5, 1.21, ex - s.cx - 0.5, 0.1, pal.ink)
        frame(g, s.cx, 0, 0, () => {
          // A stand, a dish to hit, and on the very top a plate that will not stay there.
          poly(g, [[-0.32, 1.48], [-0.09, 1.36], [0.01, 1.36], [0.24, 1.48]])
          paint(g, pal.ink)
          line(g, pal.ink, 0.06, [-0.04, 1.4], [-0.04, 0.235])
          for (const y of [0.56, 0.86]) { oval(g, -0.04, y, 0.07, 0.04); paint(g, pal.red, pal.ink, 0.02) }
          frame(g, -0.04, 1.208, ring, () => {
            curve(g, [[-0.4, -0.05], [-0.2, 0.06], [0.2, 0.06], [0.42, -0.05], [0.2, 0.0], [-0.2, 0.0]], true)
            paint(g, pal.ink, pal.ink, 0.03)
            for (let i = 0; i < 6; i++) { disc(g, -0.25 + i * 0.1, 0.024, 0.016); paint(g, pal.ground) }
          })
          frame(g, -0.04, 0.23 - tip * 0.05, tip, () => {
            curve(g, [[-0.27, -0.03], [-0.12, 0.03], [0.12, 0.03], [0.27, -0.03]])
            paint(g, null, pal.ink, 0.075)
            line(g, pal.red, 0.024, [-0.12, 0.03], [0.12, 0.03])
          })
        })
      },
    }),
    crooks,
    contraption<{ on: number; off: number; n: number }>({
      name: 'the relay',
      weight: 1.8,
      on: ['RRR', 'RRRR'],
      clear: (on) => row(runOf(on), 1),
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.to(-0.24, 0.0)
        const a = p.t
        p.along((f) => [-0.24 + f * (n - 0.6), 0.02 + Math.abs(Math.sin(f * Math.PI * n * 1.5)) * -0.05], (n - 0.6) / 1.9, 30)
        const b = p.t
        p.to(n - 0.5, 0)
        return { path: p, s: { on: a, off: b, n } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const d = s.off - s.on
        const far = n - 0.6
        // There are two of them, turn about. One runs with it, a pace to every bounce, hands it on and walks back; and by then
        // the other has gone.
        const back = Math.round(n * 0.75 + far / 0.86) - n * 0.75
        const man = (k: number, hue: string) => {
          const left = l.T * 2 - k
          const on = k < d
          const q = ramp01(k, d + 0.12, l.T * 2 - 0.34)
          const home = q * 0.5 + smooth(q) * 0.5
          const x = -0.24 + far * (on ? k / d : 1 - home)
          const turn = on ? 1 : left < 0.46 ? Math.cos(ramp01(left, 0.2, 0.46) * Math.PI) : Math.cos(ramp01(k, d, d + 0.26) * Math.PI)
          const up = on ? 1 : Math.max(1 - smooth(ramp01(k, d, d + 0.2)), 1 - smooth(ramp01(left, 0, 0.24)))
          const mix = (p: number, w: number) => p + (w - p) * up
          // Off the mark, and to a stop, with short steps.
          const go = on ? smooth(ramp01(k, 0, 0.16)) * (1 - smooth(ramp01(k, d - 0.12, d))) : Math.min(1, 7 * q * (1 - q))
          const step = 0.34 + ((on ? far / n / 1.5 : far / back / 2) - 0.34) * go
          const paces = on ? (k / d) * n * 0.75 : n * 0.75 + home * back
          // On the longer run the handoff is halfway through a step. Finish it as he turns.
          const bob = Math.abs(Math.sin(paces * TAU)) * 0.05 * (1 - smooth(ramp01(k, d, d + 0.12)))
          const swing = Math.sin(paces * TAU) * 0.12 * go
          const hip: Pt = [x - mix(0.14, 0.2), mix(0.83, 0.9) - bob]
          const finish = (n % 2) * 0.25 * smooth(ramp01(k, d - 0.1, d + 0.1)) * (1 - home)
          const feet = stride(x - 0.12, 1.4, paces + finish, step, mix(0.25, 0.5) * go)
          const pose = { hip, lean: mix(0.06, 0.16), hands: [[x + 0.08 + swing * (1 - up), mix(0.82, 0.24 - bob)], [x + mix(-0.24 - swing, -0.44), mix(0.84, 0.66 + swing * 0.8)]] as [Pt, Pt], feet, turn, spread: 0.115 * (1 - turn * turn) }
          // Leave the same fine reserve round both of them as they change places.
          person(g, { h: 1.2, skin: pal.ground, limb: blackFigure.limb + 0.045, trunk: blackFigure.trunk + 0.045, head: 0.125 }, pose)
          person(g, { ...blackFigure, h: 1.2 }, pose, (neck, head, r) => {
            line(g, hue, 0.032, [head[0] - r * 1.05, head[1] - 0.02], [head[0] + r * 1.05, head[1] - 0.05])
            line(g, pal.ground, 0.016, [hip[0] - 0.05 * turn, hip[1] - 0.1], [neck[0] - 0.02 * turn, neck[1] + 0.12])
          })
        }
        const k = l.since(s.on)
        const odd = l.count(s.on) % 2
        man(k + l.T, odd ? pal.cream : pal.red)
        man(k, odd ? pal.red : pal.cream)
        rect(g, -0.6, 1.42, n + 0.12, 0.07, pal.ink)
      },
    }),
    contraption<{ on: number; v: number }>({
      name: 'Penelope’s loom',
      weight: 1.8,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const p = new Path()
        p.to(runOf(on) - 0.5, 0, 1.3)
        return { path: p, s: { on: 0, v: 1.3 } }
      },
      draw(l) { warp(l, 0) },
      over(l) { warp(l, 1) },
    }),
  ],
  frieze: true,
  props: [
    {
      w: 3, h: 2, max: 1, bare: true,
      draw(g, pal) {
        // The dog, asleep on the job, all three of it. Its forelegs are along the ground.
        for (const x of [0.3, 0.52]) for (const [ink, lw] of [[pal.ground, 0.17], [pal.ink, 0.12]] as const) line(g, ink, lw, [1.4, 1.715], [x, 1.72])
        // Each neck with its head, its ear and its collar, and a line left round it; the farthest first.
        for (const [x, y, a, nx, ny] of [[1.4, 0.43, -0.3, 1.64, 0.7], [0.9, 1.0, -0.12, 1.26, 1.0], [0.66, 1.51, 0.03, 1.06, 1.46]] as const) {
          const neck = even([[1.86, 1.3], [nx, ny], [x, y + 0.02]])
          const one = (fill: string | null, ink: string | null) => {
            taper(g, neck, (f) => 0.45 - 0.25 * f, 18, true)
            paint(g, fill, ink, 0.05)
            frame(g, x, y, a, () => {
              curve(g, [[0.12, 0.03], [0.07, -0.11], [-0.08, -0.125], [-0.2, -0.06], [-0.38, -0.03], [-0.44, 0.03], [-0.38, 0.09], [-0.14, 0.125], [0.08, 0.13]], true)
              paint(g, fill, ink, 0.05)
              poly(g, [[-0.04, -0.12], [0.2, -0.27], [0.1, 0]])
              paint(g, fill, ink, 0.05)
            })
          }
          one(null, pal.ground)
          one(pal.ink, null)
          frame(g, x, y, a, () => { curve(g, [[-0.17, -0.035], [-0.1, -0.008], [-0.03, -0.035]]); paint(g, null, pal.cream, 0.024) })
          const [p, q] = [neck(0.7), neck(0.76)]
          frame(g, ...p, Math.atan2(q[1] - p[1], q[0] - p[0]), () => line(g, pal.red, 0.05, [0, -0.11], [0, 0.11]))
        }
        // All of them out of the one pair of shoulders, and a hind leg folded under the other end.
        curve(g, [[1.24, 1.74], [1.28, 1.42], [1.42, 1.14], [1.72, 0.96], [2.06, 1.03], [2.4, 1.08], [2.66, 1.28], [2.72, 1.56], [2.6, 1.78], [1.9, 1.78]], true)
        paint(g, pal.ink)
        curve(g, [[2.46, 1.27], [2.26, 1.27], [2.12, 1.46], [2.2, 1.65], [1.94, 1.67], [1.86, 1.72], [1.88, 1.79]])
        paint(g, null, pal.ground, 0.024)
        curve(g, [[2.64, 1.6], [2.86, 1.42], [2.9, 1.14], [2.76, 0.94], [2.6, 1.0]])
        paint(g, null, pal.ink, 0.07)
        line(g, pal.ink, 0.05, [0.05, 1.8], [2.95, 1.8])
        for (let i = 0; i < 3; i++) say(g, 'Ζ', 0.35 + i * 0.22, 0.62 - i * 0.16, 0.16 + i * 0.05, serif, pal.ink)
      },
    },
    {
      w: 2, h: 2, max: 1, bare: true,
      draw(g, pal) {
        // A temple.
        poly(g, [[0.15, 0.62], [1, 0.16], [1.85, 0.62]])
        paint(g, pal.ink)
        poly(g, [[0.52, 0.56], [1, 0.31], [1.48, 0.56]])
        paint(g, pal.ground)
        disc(g, 1, 0.48, 0.06)
        paint(g, pal.red)
        rect(g, 0.15, 0.66, 1.7, 0.1, pal.ink)
        for (let i = 0; i < 4; i++) {
          const x = 0.24 + i * 0.44
          rect(g, x, 0.78, 0.2, 0.92, pal.ink)
          line(g, pal.ground, 0.02, [x + 0.07, 0.86], [x + 0.07, 1.66])
          line(g, pal.ground, 0.02, [x + 0.13, 0.86], [x + 0.13, 1.66])
        }
        rect(g, 0.1, 1.72, 1.8, 0.08, pal.ink)
        rect(g, 0.02, 1.82, 1.96, 0.08, pal.ink)
      },
    },
    {
      w: 1, h: 2, max: 1, bare: true,
      draw(g, pal, rng) {
        // A soldier of the line.
        const c = rng.pick(['star', 'eye'])
        line(g, pal.ink, 0.035, [0.82, 0.1], [0.82, 1.9])
        poly(g, [[0.82, 0.02], [0.88, 0.2], [0.76, 0.2]])
        paint(g, pal.ink)
        person(g, { ...blackFigure, h: 1.5, limb: 0.1, trunk: 0.26 }, { hip: [0.46, 1.1], hands: [[0.82, 0.9], [0.42, 1.04]], feet: [[0.3, 1.87], [0.62, 1.87]] }, (_n, h, r) => crest(g, h, r, pal.red))
        disc(g, 0.4, 0.98, 0.34)
        paint(g, pal.red, pal.ink, 0.06)
        if (c === 'star') star(g, 0.4, 0.98, 0.08, 0.24, 8)
        else oval(g, 0.4, 0.98, 0.22, 0.12)
        paint(g, pal.cream)
        if (c === 'eye') {
          disc(g, 0.4, 0.98, 0.08)
          paint(g, pal.ink)
        }
        line(g, pal.ink, 0.04, [0.06, 1.92], [0.94, 1.92])
      },
    },
    { w: 1, h: 1, max: 4, bare: true, draw: (g, pal) => rosette(g, 0.5, 0.5, 0.3, pal.ink) },
    {
      w: 3, h: 2, max: 1, bare: true,
      draw(g, pal, rng) {
        // The god at sea, lying down, with a vine up the mast; and what the pirates were turned into.
        const y = 1.36
        line(g, pal.ink, 0.05, [1.5, y], [1.5, 0.3])
        curve(g, [[1.5, 0.34], [1.1, 0.12], [0.62, 0.22], [0.4, 0.1]])
        paint(g, null, pal.ink, 0.03)
        curve(g, [[1.5, 0.34], [1.92, 0.1], [2.36, 0.2], [2.62, 0.1]])
        paint(g, null, pal.ink, 0.03)
        for (const [x, y] of [[0.62, 0.27], [1.02, 0.17], [1.98, 0.15], [2.42, 0.24]] as const) {
          for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - j; i++) { disc(g, x + (i - (3 - j) / 2) * 0.075, y + j * 0.066, 0.04); paint(g, pal.red, pal.ink, 0.012) }
        }
        for (const [x, q, a] of [[0.82, 0.14, 0.4], [1.24, 0.2, -0.3], [1.74, 0.2, 0.4], [2.2, 0.12, -0.2]] as const) { oval(g, x, q, 0.1, 0.055, a); paint(g, pal.ink) }
        curve(g, [[0.9, 0.56], [1.5, 0.48], [2.1, 0.56], [2.18, 0.96], [1.5, 0.86], [0.82, 0.96]], true)
        paint(g, pal.cream, pal.ink, 0.035)
        for (let i = 0; i < 5; i++) line(g, pal.ink, 0.014, [1.02 + i * 0.24, 0.485 + 0.012 * (i - 2) ** 2], [1.0 + i * 0.25, 0.87 + 0.02 * (i - 2) ** 2])
        curve(g, [[0.24, 0.78], [0.42, 1.24], [0.9, 1.44], [1.6, 1.46], [2.3, 1.38], [2.86, 1.12], [2.92, 1.24], [2.6, 1.56], [1.9, 1.7], [0.98, 1.68], [0.42, 1.5], [0.12, 1.0]], true)
        paint(g, pal.ink)
        disc(g, 2.6, 1.32, 0.055)
        paint(g, pal.cream)
        disc(g, 2.61, 1.32, 0.02)
        paint(g, pal.ink)
        line(g, pal.red, 0.03, [0.6, 1.5], [2.2, 1.54])
        // Lying along the deck, with a horn of it in one hand.
        line(g, pal.ink, 0.1, [1.52, 1.4], [1.84, 1.2], [2.12, 1.42])
        line(g, pal.ink, 0.17, [1.5, 1.4], [1.16, 1.2])
        line(g, pal.ink, 0.065, [1.16, 1.2], [0.94, 1.34], [0.78, 1.14])
        curve(g, [[0.8, 1.17], [0.7, 1.1], [0.68, 0.98], [0.82, 1.06]], true)
        paint(g, pal.cream, pal.ink, 0.02)
        disc(g, 1.08, 1.06, 0.085)
        paint(g, pal.ink)
        line(g, pal.red, 0.03, [1.0, 1.02], [1.16, 1.03])
        for (const [x, q, d] of [[0.3, 1.82, 1], [1.24, 1.86, 1], [2.3, 1.84, -1]] as const) dolphin(g, x, q, 0.5, d, rng.range(-0.15, 0.1), pal.ink, pal.cream)
      },
    },
    {
      w: 2, h: 1, max: 1, bare: true,
      draw(g, pal) {
        dolphin(g, 0.5, 0.52, 0.86, 1, -0.38, pal.ink, pal.cream)
        dolphin(g, 1.53, 0.42, 0.86, 1, 0.3, pal.ink, pal.cream)
        curve(g, Array.from({ length: 25 }, (_, i): Pt => [0.04 + i * 0.08, 0.9 + Math.cos((i / 4) * TAU) * 0.04]))
        paint(g, null, pal.ink, 0.026)
      },
    },
    {
      w: 3, h: 1, max: 1, bare: true,
      draw(g, pal) {
        // The hare is winning, and has been for two and a half thousand years.
        line(g, pal.ink, 0.035, [0.05, 0.93], [2.95, 0.93])
        curve(g, [[0.12, 0.5], [0.34, 0.42], [0.8, 0.4], [1.08, 0.36], [1.22, 0.24], [1.4, 0.26], [1.58, 0.36], [1.42, 0.42], [1.3, 0.5], [1.14, 0.62], [0.9, 0.56], [0.5, 0.62], [0.3, 0.6]], true)
        paint(g, pal.ink)
        line(g, pal.ink, 0.045, [0.18, 0.5], [0.04, 0.34], [0.02, 0.18])
        poly(g, [[1.2, 0.28], [1.1, 0.12], [1.3, 0.24]])
        paint(g, pal.ink)
        for (const q of [[[0.3, 0.54], [0.18, 0.72], [0.02, 0.8]], [[0.42, 0.56], [0.4, 0.74], [0.24, 0.88]], [[1.06, 0.56], [1.3, 0.66], [1.5, 0.62]], [[1.0, 0.56], [1.2, 0.76], [1.42, 0.8]]] as Pt[][]) line(g, pal.ink, 0.06, ...q)
        curve(g, [[1.08, 0.32], [1.12, 0.44], [1.06, 0.54]])
        paint(g, null, pal.red, 0.045)
        disc(g, 1.36, 0.31, 0.018)
        paint(g, pal.cream)
        curve(g, [[2.06, 0.52], [2.24, 0.44], [2.5, 0.42], [2.62, 0.34], [2.78, 0.38], [2.84, 0.46], [2.66, 0.52], [2.5, 0.62], [2.2, 0.66]], true)
        paint(g, pal.ink)
        for (const a of [-0.1, 0.02]) line(g, pal.ink, 0.05, [2.64, 0.36], [2.42 + a, 0.12 - a * 0.4])
        for (const q of [[[2.16, 0.6], [2.02, 0.72], [1.84, 0.7]], [[2.26, 0.62], [2.14, 0.8], [1.96, 0.86]], [[2.56, 0.56], [2.76, 0.66], [2.92, 0.62]], [[2.5, 0.58], [2.68, 0.76], [2.84, 0.8]]] as Pt[][]) line(g, pal.ink, 0.045, ...q)
        disc(g, 2.04, 0.5, 0.045)
        paint(g, pal.cream, pal.ink, 0.02)
        disc(g, 2.72, 0.41, 0.016)
        paint(g, pal.cream)
      },
    },
    {
      w: 2, h: 1, max: 1, bare: true,
      draw(g, pal) {
        // Two cocks, and a matter of honour.
        for (const d of [1, -1]) frame(g, 1 - d * 0.94, 0, 0, () => {
          // The tail: three plumes out of the one rump, each inside the last.
          const plumes: Pt[][] = [[[0.34, 0.56], [0.2, 0.24], [0.07, 0.2], [0.01, 0.36], [0.02, 0.5]], [[0.34, 0.56], [0.24, 0.34], [0.14, 0.31], [0.09, 0.43], [0.1, 0.55]], [[0.34, 0.57], [0.28, 0.44], [0.2, 0.42], [0.16, 0.5], [0.17, 0.59]]]
          plumes.forEach((pts, i) => { taper(g, even(pts), (f) => 0.08 * Math.sin((0.2 + 0.78 * f) * Math.PI), 20, true); paint(g, i % 2 ? pal.red : pal.ink) })
          curve(g, [[0.22, 0.52], [0.4, 0.44], [0.56, 0.4], [0.66, 0.2], [0.78, 0.18], [0.78, 0.36], [0.72, 0.56], [0.52, 0.7], [0.34, 0.66]], true)
          paint(g, pal.ink)
          curve(g, [[0.32, 0.52], [0.5, 0.48], [0.56, 0.56], [0.42, 0.62]], true)
          paint(g, pal.red)
          for (let i = 0; i < 3; i++) { disc(g, 0.66 + i * 0.055, 0.15 - (i === 1 ? 0.03 : 0), 0.04); paint(g, pal.red) }
          oval(g, 0.79, 0.34, 0.03, 0.055)
          paint(g, pal.red)
          poly(g, [[0.78, 0.2], [0.89, 0.25], [0.78, 0.28]])
          paint(g, pal.ink)
          disc(g, 0.73, 0.23, 0.018)
          paint(g, pal.cream)
          line(g, pal.ink, 0.035, [0.48, 0.66], [0.5, 0.92], [0.62, 0.92])
          line(g, pal.ink, 0.035, [0.54, 0.64], [0.74, 0.7], [0.82, 0.62])
        }, d, 1)
        line(g, pal.ink, 0.035, [0.05, 0.94], [1.95, 0.94])
      },
    },
    {
      w: 1, h: 2, max: 1, bare: true,
      draw(g, pal, rng) {
        // An olive: older than the vase.
        curve(g, [[0.34, 1.9], [0.42, 1.5], [0.36, 1.2], [0.5, 0.92], [0.62, 1.2], [0.58, 1.52], [0.72, 1.9]], true)
        paint(g, pal.ink)
        curve(g, [[0.48, 1.8], [0.5, 1.46], [0.46, 1.2]])
        paint(g, null, pal.ground, 0.025)
        const boughs: Pt[][] = [[[0.5, 1.0], [0.34, 0.7], [0.16, 0.5]], [[0.5, 1.0], [0.46, 0.6], [0.4, 0.2]], [[0.5, 1.0], [0.6, 0.62], [0.68, 0.24]], [[0.5, 1.02], [0.72, 0.8], [0.88, 0.56]], [[0.48, 1.08], [0.26, 0.98], [0.1, 0.86]]]
        for (const b of boughs) {
          curve(g, b)
          paint(g, null, pal.ink, 0.04)
          for (let i = 1; i < 6; i++) {
            const f = i / 5
            const [x, y] = [(1 - f) ** 2 * b[0][0] + 2 * f * (1 - f) * b[1][0] + f * f * b[2][0], (1 - f) ** 2 * b[0][1] + 2 * f * (1 - f) * b[1][1] + f * f * b[2][1]]
            const a = Math.atan2(b[2][1] - b[0][1], b[2][0] - b[0][0])
            for (const s of [-1, 1]) { oval(g, x + Math.cos(a + s * 0.9) * 0.075, y + Math.sin(a + s * 0.9) * 0.075, 0.08, 0.026, a + s * 0.9); paint(g, pal.ink) }
            if (rng.bool(0.4)) { disc(g, x + 0.03, y + 0.05, 0.028); paint(g, pal.red) }
          }
        }
        line(g, pal.ink, 0.04, [0.06, 1.92], [0.94, 1.92])
      },
    },
    {
      w: 1, h: 2, max: 1, bare: true,
      draw(g, pal) {
        // One of the three who sing. Nobody has ever said what.
        rect(g, 0.36, 1.42, 0.28, 0.5, pal.ink)
        for (const x of [0.45, 0.55]) line(g, pal.ground, 0.018, [x, 1.47], [x, 1.86])
        rect(g, 0.26, 1.34, 0.48, 0.08, pal.ink)
        line(g, pal.ink, 0.05, [0.1, 1.92], [0.9, 1.92])
        for (const x of [0.46, 0.56]) line(g, pal.ink, 0.04, [x, 1.1], [x + 0.01, 1.33], [x + 0.11, 1.33])
        curve(g, [[0.02, 1.36], [0.14, 1.04], [0.3, 0.83], [0.48, 0.74], [0.6, 0.72], [0.7, 0.76], [0.77, 0.9], [0.67, 1.1], [0.46, 1.18], [0.24, 1.18]], true)
        paint(g, pal.ink)
        for (let i = 0; i < 4; i++) { curve(g, [[0.64 - i * 0.02, 0.89 + i * 0.06], [0.42 - i * 0.02, 0.93 + i * 0.058], [0.21 - i * 0.02, 1.07 + i * 0.048]]); paint(g, null, i % 2 ? pal.cream : pal.red, 0.024) }
        // Her hair is down her back, and her face and her neck are in one.
        const hair = () => curve(g, [[0.73, 0.3], [0.62, 0.19], [0.47, 0.23], [0.41, 0.4], [0.4, 0.6], [0.34, 0.77], [0.48, 0.75], [0.55, 0.56], [0.57, 0.42], [0.64, 0.34]], true)
        hair()
        paint(g, null, pal.ground, 0.045)
        curve(g, [[0.67, 0.27], [0.735, 0.36], [0.775, 0.43], [0.745, 0.46], [0.75, 0.53], [0.66, 0.565], [0.655, 0.66], [0.69, 0.755], [0.59, 0.8], [0.48, 0.76], [0.51, 0.6], [0.5, 0.32]], true)
        paint(g, pal.cream)
        hair()
        paint(g, pal.ink)
        line(g, pal.red, 0.03, [0.44, 0.35], [0.69, 0.28])
        disc(g, 0.69, 0.4, 0.017)
        paint(g, pal.ink)
        line(g, pal.ink, 0.018, [0.7, 0.495], [0.745, 0.495])
      },
    },
    {
      w: 1, h: 1, max: 1, bare: true,
      draw(g, pal) {
        // A tortoise, with strings.
        for (const d of [-1, 1]) { curve(g, [[0.5 + d * 0.2, 0.6], [0.5 + d * 0.32, 0.34], [0.5 + d * 0.22, 0.06]]); paint(g, null, pal.ink, 0.06) }
        line(g, pal.ink, 0.05, [0.2, 0.17], [0.8, 0.17])
        curve(g, [[0.26, 0.62], [0.36, 0.52], [0.64, 0.52], [0.74, 0.62], [0.68, 0.86], [0.5, 0.94], [0.32, 0.86]], true)
        paint(g, pal.red, pal.ink, 0.045)
        for (let i = 0; i < 5; i++) line(g, pal.cream, 0.016, [0.42 + i * 0.04, 0.18], [0.44 + i * 0.03, 0.72])
        line(g, pal.ink, 0.04, [0.41, 0.725], [0.59, 0.725])
      },
    },
    {
      w: 1, h: 1, max: 1, bare: true,
      draw(g, pal) {
        // Somebody's hat. He is not in it.
        curve(g, [[0.14, 0.66], [0.06, 0.36], [0.24, 0.1], [0.54, 0.02], [0.76, 0.12], [0.7, 0.2], [0.44, 0.2], [0.28, 0.36], [0.28, 0.6]], true)
        paint(g, pal.red, pal.ink, 0.03)
        curve(g, [[0.3, 0.74], [0.26, 0.44], [0.42, 0.24], [0.64, 0.24], [0.78, 0.4], [0.78, 0.51], [0.66, 0.485], [0.555, 0.5], [0.57, 0.54], [0.69, 0.565], [0.8, 0.6], [0.78, 0.9], [0.62, 0.84], [0.58, 0.7], [0.5, 0.82], [0.38, 0.86]], true)
        paint(g, pal.ink)
        curve(g, [[0.36, 0.5], [0.44, 0.36], [0.6, 0.34]])
        paint(g, null, pal.cream, 0.02)
      },
    },
  ],
}
