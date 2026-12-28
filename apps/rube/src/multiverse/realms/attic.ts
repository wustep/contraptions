import { H, W } from '../atlas'
import { clouds, contraption, crack, curve, curveOn, disc, ends, even, exitOf, flat, frame, kick, line, oval, paint, Path, poly, ramp01, rect, row, runMarks, runOf, runPath, say, sliver, smooth, TAU, wobble, type G, type Live, type Pt, type Realm } from '../kit'
import { facing, person, shuttle, star, stride } from '../figures'
import { horse } from '../great/old'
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
    rect(g, -0.5, 0.21, 0.62, 0.1, pal.ink)
    rect(g, 4.02, 0.21, 0.48, 0.1, pal.ink)
    rect(g, -0.4, 1.4, 4.8, 0.08, pal.ink)
    // The body of it, coiled up at the bottom, and the tail.
    curve(g, [[2.9, 1.2], [3.4, 1.3], [3.8, 1.12], [3.94, 0.8], [3.8, 0.62]])
    paint(g, null, pal.ink, 0.2)
    for (const [x, y, rx, ry] of [[2.2, 1.18, 0.86, 0.22], [2.16, 0.94, 0.66, 0.2], [2.14, 0.72, 0.46, 0.18]] as const) { oval(g, x, y, rx, ry); paint(g, pal.ink, pal.ground, 0.025) }
    for (let i = 0; i < 7; i++) line(g, pal.ground, 0.022, [1.6 + i * 0.2, 1.1], [1.56 + i * 0.2, 1.28])
    // Five necks, and five heads that take turns.
    const order = [2, 1, 3, 0, 4]
    for (const i of order) {
      const [hx, hy] = NECKS[i]
      const dip = kick(l.since(s.at[i]), 0.08, 0.42) * 0.14 - kick(l.since(s.at[i] - 0.22), 0.16, 0.24) * 0.05
      const sway = Math.sin(l.clock * Math.PI + i * 1.3) * 0.03
      const [x, y] = [hx + sway, hy + dip]
      const root: Pt = [1.86 + i * 0.14, 0.72]
      const side = i - 2
      const neck: Pt[] = [root, [root[0] + side * 0.16, 0.3], [x + side * 0.16 - 0.06, y + 0.62], [x + 0.12, y + 0.26], [x + 0.02, y + 0.06]]
      curve(g, neck)
      paint(g, null, pal.ground, 0.29)
      paint(g, null, pal.ink, 0.23)
      g.save()
      g.setLineDash([0.012, 0.1])
      paint(g, null, pal.ground, 0.07)
      g.restore()
      // It looks up at what is coming, and opens for it.
      const near = Math.max(0, 1 - l.until(s.at[i]) / 0.3)
      frame(g, x, y, -0.16 - near * 0.2, () => {
        curve(g, [[0.2, 0.02], [0.08, -0.12], [-0.14, -0.13], [-0.34, -0.05 - near * 0.05], [-0.33, 0.0 - near * 0.05], [-0.12, 0.02], [-0.3, 0.08 + near * 0.06], [-0.26, 0.13 + near * 0.06], [-0.04, 0.13], [0.18, 0.14]], true)
        paint(g, pal.ink, pal.ground, 0.022)
        disc(g, -0.06, -0.05, 0.035)
        paint(g, pal.cream, pal.red, 0.018)
        curve(g, [[-0.14, 0.13], [-0.18, 0.24], [-0.1, 0.3], [-0.02, 0.2]])
        paint(g, null, pal.red, 0.045)
        const lick = Math.sin(l.clock * 9 + i * 2) * 0.04
        line(g, pal.red, 0.028, [-0.16, 0.04], [-0.38, 0.05 + lick], [-0.48, 0.0 + lick])
        line(g, pal.red, 0.028, [-0.38, 0.05 + lick], [-0.47, 0.1 + lick])
      })
    }
    // Heracles, with the club, in the skin.
    const swing = kick(l.since(s.hit - 0.12), 0.13, 0.7)
    const hip: Pt = [0.02 + swing * 0.05, 0.78]
    const hand: Pt = [0.02 + swing * 0.26, 0.4 - swing * 0.02]
    const a = -2.4 + swing * 2.0
    frame(g, ...hand, a, () => {
      curve(g, [[-0.05, -0.035], [0.3, -0.07], [0.56, -0.11], [0.66, 0], [0.56, 0.11], [0.3, 0.07], [-0.05, 0.035]], true)
      paint(g, pal.ink, pal.ground, 0.022)
      for (const [x, y] of [[0.36, -0.03], [0.5, 0.03], [0.44, 0.05], [0.56, -0.04]]) { disc(g, x, y, 0.02); paint(g, pal.ground) }
    })
    curve(g, [[-0.16, 0.36], [-0.32, 0.62], [-0.36, 1.0], [-0.24, 1.02], [-0.14, 0.72], [0.0, 0.66]], true)
    paint(g, pal.red, pal.ink, 0.024)
    person(g, { ...blackFigure, h: 1.16, limb: 0.09, trunk: 0.22 }, { hip, hands: [hand, [hand[0] - 0.06, hand[1] + 0.05]], feet: [[0.28, 1.36], [-0.18, 1.36]], face: 1, lean: 0.05 + swing * 0.16 }, (neck, h, r) => {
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
const [GO, STEP1, STEP2] = [2.836, 7.94, 4.42]
const ring = (r: number, a: number): Pt => [EYE[0] + Math.cos(a) * r, EYE[1] + Math.sin(a) * r]
const THREAD: Pt[] = (() => {
  const pts: Pt[] = []
  for (let i = 0; i <= 30; i++) pts.push(ring(OUTER, GO + ((STEP1 - GO) * i) / 30))
  pts.push(ring((OUTER + INNER) / 2, STEP1 + 0.16))
  for (let i = 0; i <= 18; i++) pts.push(ring(INNER, STEP1 + ((STEP2 - STEP1) * i) / 18))
  pts.push(ring(R2 - 0.02, STEP2 - 0.14), ring(0.52, STEP2 + 0.1), [EYE[0] + 0.2, EYE[1] + 0.22], [EYE[0] + 0.32, EYE[1] + 0.4])
  return pts
})()
const LENGTH = THREAD.reduce((m, q, i) => (i ? m + Math.hypot(q[0] - THREAD[i - 1][0], q[1] - THREAD[i - 1][1]) : 0), 0)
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
    p.along(even(THREAD, 4), LENGTH / 4.4, 150)
    const boot = p.t
    p.hop(4.2, 0, 0.62, 1.25).to(4.5, 0)
    return { path: p, s: { in: in_, boot } }
  },
  draw(l, s) {
    const { g, pal } = l
    const [x, y] = EYE
    rect(g, -0.5, 0.21, 0.72, 0.1, pal.ink)
    rect(g, 4.0, 0.21, 0.5, 0.1, pal.ink)
    // Floor, and the thread that was let out along it.
    disc(g, x, y, R0)
    paint(g, pal.glow)
    const thread = THREAD.slice(0, -2)
    g.beginPath()
    curveOn(g, [[-0.3, 0.12], [0.2, 0.05], ...thread])
    paint(g, null, pal.red, 0.03)
    // Walls, with a line left in them, broken where there is a way through.
    const wall = (r: number, from: number, to: number, w: number) => {
      const arc = () => { g.beginPath(); g.arc(x, y, r, from, to) }
      g.save()
      g.lineCap = 'butt'
      arc()
      paint(g, null, pal.ink, w)
      arc()
      paint(g, null, pal.cream, 0.022)
      g.restore()
    }
    wall(R0, GO + 0.17, GO - 0.17 + TAU, 0.17)
    wall(R1, STEP1 + 0.16 + 0.22, STEP1 + 0.16 - 0.22 + TAU, 0.11)
    wall(R2, STEP2 - 0.14 + 0.36, STEP2 - 0.14 - 0.36 + TAU, 0.11)
    for (const [a, r0, r1] of [[STEP1 + 0.52, R1, R0], [STEP1 + 0.46, R2, R1], [STEP2 - 0.62, R2, R1], [0.42, R1, R1 + 0.16], [5.3, R0 - 0.16, R0], [0.1, R2, R2 + 0.14]] as const) { g.save(); g.lineCap = 'butt'; line(g, pal.ink, 0.11, ring(r0, a), ring(r1, a)); g.restore() }
    for (let i = 0; i < 44; i++) { const a = (i / 44) * TAU; if (Math.abs(((a - GO + Math.PI + TAU) % TAU) - Math.PI) < 0.2) continue; const q = ring(R0 + 0.14, a); disc(g, ...q, 0.03); paint(g, pal.ink) }
    // Him.
    const k = kick(l.since(s.boot - 0.1), 0.11, 0.6)
    const wait = Math.sin(l.clock * Math.PI) * 0.02
    const hip: Pt = [x - 0.14, y + 0.18 + wait]
    const paws: [Pt, Pt] = [[x + 0.16 - k * 0.3, y - 0.2 - k * 0.22], [x - 0.42 + k * 0.12, y - 0.02 - k * 0.3]]
    person(g, { ...blackFigure, h: 1.18, limb: 0.09, trunk: 0.23, head: 0.12 }, { hip, hands: paws, feet: [[x + 0.02 + k * 0.42, y + 0.74 - k * 0.24], [x - 0.24, y + 0.76]], face: 1, lean: 0.12 - k * 0.32 }, (neck, h, r) => {
      line(g, pal.ground, 0.018, [neck[0] - 0.06, neck[1] + 0.12], [neck[0] + 0.08, neck[1] + 0.13])
      line(g, pal.red, 0.05, [hip[0] - 0.1, hip[1] - 0.02], [hip[0] + 0.1, hip[1] - 0.02])
      curve(g, [[h[0] - r * 1.1, h[1] + r * 0.7], [h[0] - r * 0.7, h[1] - r * 0.8], [h[0] + r * 0.6, h[1] - r * 0.7], [h[0] + r * 1.9, h[1] + r * 0.4], [h[0] + r * 1.8, h[1] + r * 0.9], [h[0] + r * 0.6, h[1] + r * 0.9]], true)
      paint(g, pal.ink, pal.glow, 0.016)
      for (const [d, q] of [[-0.3, 0.1], [0.3, -0.1]]) { curve(g, [[h[0] + d * r, h[1] - r * 0.7], [h[0] + d * r + r * (0.9 + q), h[1] - r * 1.3], [h[0] + d * r + r * 1.0, h[1] - r * 2.3]]); paint(g, null, pal.ink, 0.06) }
      disc(g, h[0] + r * 0.5, h[1] - r * 0.05, r * 0.17)
      paint(g, pal.cream)
      line(g, pal.cream, 0.02, [h[0] + r * 1.5, h[1] + r * 0.5], [h[0] + r * 1.65, h[1] + r * 0.62])
    })
    curve(g, [[hip[0] - 0.08, hip[1] - 0.02], [hip[0] - 0.36, hip[1] + 0.06], [hip[0] - 0.42, hip[1] + 0.3]])
    paint(g, null, pal.ink, 0.035)
  },
})

/** Her threads: the odd ones are behind the ball and the even ones before it, and it is through them like a shuttle. */
function warp(l: Live, front: 0 | 1): void {
  const { g, pal, n } = l
  const m = Math.round((n - 0.3) / 0.115)
  const top = -0.27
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
  glaze: 'plaster',
  // A black line round it, and the sliver left in reserve.
  ball: (g, b) => flat(g, b, '#17110e', 0.032, sliver('#86a6f6', 0.13)),
  ground(g, pal, rng, { free }) {
    rect(g, 0, 0, W, H, pal.ground)
    clouds(g, rng, W, H, '#6b2410', '#f0a35e', 0.24)
    rect(g, 0, 0, W, 0.32, pal.ink)
    rect(g, 0, H - 0.32, W, 0.32, pal.ink)
    meander(g, 0.02, W, pal.ground)
    meander(g, H - 0.3, W, pal.ground)
    line(g, pal.ink, 0.04, [0, 0.42], [W, 0.42])
    line(g, pal.ink, 0.04, [0, H - 0.42], [W, H - 0.42])
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (free(x, y) && rng.bool(0.4)) rosette(g, x + rng.range(0.25, 0.75), y + rng.range(0.35, 0.65), rng.range(0.08, 0.13), pal.ink)
    for (let i = 0; i < 3; i++) crack(g, rng, rng.range(0, W), rng.range(0, H), rng.range(0, TAU), rng.range(1, 2.6), 'rgba(60,16,6,0.5)', 0.018)
  },
  track(g, pal, run) {
    runPath(g, run)
    g.lineCap = 'butt'
    paint(g, null, pal.ink, 0.6)
    paint(g, null, pal.ground, 0.48)
    runMarks(run, 0.25, (x, y, a) => frame(g, x, y, a, () => {
      line(g, pal.ink, 0.04, [-0.06, -0.24], [0.06, -0.12])
      line(g, pal.ink, 0.04, [-0.06, 0.24], [0.06, 0.12])
    }))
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
        poly(g, [[-0.5, 0.2], [x0, 0.2], [x1, y1 + 0.2], [x1 + 0.5, y1 + 0.2], [x1 + 0.5, y1 + 0.42], [x1 + 0.05, y1 + 0.44], [x0 + 0.05, 0.46], [-0.5, 0.42]])
        paint(g, pal.ink)
        const len = Math.hypot(x1 - x0, y1 - y0)
        frame(g, x0, y0 + off + 0.1, slope, () => {
          for (let i = 0.12; i < len; i += 0.22) {
            oval(g, i, 0.02, 0.07, 0.035, 0.6)
            paint(g, null, pal.ground, 0.022)
          }
        })
        // He goes up behind it, and is down again by the time the next is there.
        const f = shuttle(l, s.a, s.b)
        const up = l.since(s.a) < s.b - s.a
        const x = x0 + (x1 - x0) * f
        const y = y0 + (y1 - y0) * f
        const back = 0.42
        const fx = x - Math.cos(slope) * back
        const fy = y - Math.sin(slope) * back + off
        frame(g, fx, fy, 0, () => {
          const w = (l.clock * (up ? 1.5 : 3.2)) % 1
          const feet = stride(-0.12, 0, w, up ? 0.42 : 0.5).map(([a, b]) => [a, b + a * Math.tan(slope)]) as [Pt, Pt]
          const hip: Pt = [-0.12, -0.46]
          const hands: [Pt, Pt] = up ? [[0.24, -0.3], [0.26, -0.16]] : [[-0.3, -0.5], [0.12, -0.55]]
          person(g, { ...blackFigure, h: 0.98 }, { hip, lean: up ? 0.62 : -0.15, hands, feet, face: up ? 1 : -1 }, (neck, head, r) => {
            poly(g, [[hip[0] - 0.13, hip[1] - 0.06], [hip[0] + 0.13, hip[1] - 0.06], [hip[0] + 0.16, hip[1] + 0.17], [hip[0] - 0.16, hip[1] + 0.17]])
            paint(g, pal.red, pal.ink, 0.02)
            const d = up ? 1 : -1
            line(g, pal.ink, 0.07, [head[0], head[1] + r], [head[0] + d * 0.08, head[1] + r * 1.4])
            line(g, pal.cream, 0.018, [head[0] - r, head[1] - r * 0.4], [head[0] + r, head[1] - r * 0.4])
            line(g, pal.cream, 0.014, [neck[0] - 0.04, neck[1] + 0.12], [neck[0] + 0.05, neck[1] + 0.16])
          })
        })
        if (x1 - x0 > 1.2 && l.since(s.b) < 0.9) {
          const k = l.since(s.b)
          g.save()
          g.globalAlpha *= 1 - smooth(Math.min(1, k / 0.9))
          say(g, 'ΑΥΘΙΣ', x1 - 0.75, y1 - 0.5 - k * 0.15, 0.2, serif, pal.ink, l.flip)
          g.restore()
        }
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
        p.along((f) => {
          const a = Math.PI - f * f * (Math.PI + 0.75)
          return [0.06 + Math.cos(a) * 0.36, -0.06 + Math.sin(a) * 0.36]
        }, 0.62, 18)
        const go = p.t
        p.hop(n - 0.85, 0, 0.42 + n * 0.12, 0.45 + n * 0.12)
        const land = p.t
        p.to(n - 0.5, 0)
        return { path: p, s: { grab, go, land } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        line(g, pal.ink, 0.05, [-0.5, 0.2], [-0.32, 0.2])
        rect(g, -0.35, 0.44, 0.8, 0.07, pal.ink)
        // The far end is a column to come down on.
        const dip = kick(l.since(s.land), 0.06, 0.4) * 0.05
        rect(g, n - 1.12, 0.2 + dip, 0.66, 0.08, pal.ink)
        rect(g, n - 1.02, 0.28 + dip, 0.44, 0.05, pal.red)
        for (let i = 0; i < 4; i++) rect(g, n - 0.98 + i * 0.105, 0.33 + dip, 0.05, 0.18 - dip, pal.ink)
        const held = l.since(s.grab) < s.go - s.grab
        const age = s.grab + l.since(s.grab)
        const b = l.at(age)
        const after = l.since(s.go)
        // Followed through, and drawn back for the next.
        const back = smooth(ramp01(after, 0.4, 0.75))
        const hand: Pt = held ? [b.x, b.y] : after < 0.4 ? [0.36, -0.42 + after * 0.6] : [0.36 - back * 0.64, -0.18 + back * 0.2]
        const lean = held ? Math.max(-0.5, Math.min(0.5, (b.x - 0.06) * 1.3)) : after < 0.4 ? 0.5 - after : 0.1 - back * 0.54
        person(g, { ...blackFigure, h: 1.05 }, { hip: [0.05, 0.02], lean, hands: [hand, [0.05 - hand[0] * 0.8, 0.02]], feet: [[-0.16, 0.44], [0.24, 0.44]] }, (_neck, head, r) => {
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
        p.to(0, top, 2.4, 'in')
        const into = p.t
        p.hide(0, top + 1.2, 0.55)
        const out = p.t
        p.to(0, n - 0.5, 2.1)
        return { path: p, s: { into, out } }
      },
      draw(l) {
        const { g, pal, n } = l
        const y = n / 2 - 0.45
        for (const x of [-0.36, 0.36]) line(g, pal.ink, 0.05, [x, y + 0.75], [x * 1.1, n - 0.5])
        line(g, pal.ink, 0.06, [-0.46, y + 0.75], [0.46, y + 0.75])
      },
      over(l, s) {
        const { g, pal, n } = l
        const y = n / 2 - 0.45
        const a = wobble(l.since(s.into), 0.8, 2) * 0.12
        frame(g, 0, y + 0.7, a, () => {
          for (const d of [1, -1]) {
            curve(g, [[d * 0.12, -1.18], [d * 0.36, -1.08], [d * 0.34, -0.74]])
            paint(g, null, pal.ink, 0.055)
          }
          curve(g, [[-0.19, -1.3], [0.19, -1.3], [0.13, -1.12], [0.14, -0.96], [0.42, -0.66], [0.38, -0.32], [0.16, -0.06], [0.19, 0.04], [-0.19, 0.04], [-0.16, -0.06], [-0.38, -0.32], [-0.42, -0.66], [-0.14, -0.96], [-0.13, -1.12]], true)
          paint(g, pal.ink)
          g.save()
          g.clip()
          rect(g, -0.6, -0.78, 1.2, 0.34, pal.ground)
          for (let x = -0.45; x < 0.5; x += 0.15) line(g, pal.ink, 0.03, [x, -0.47], [x + 0.07, -0.75], [x + 0.15, -0.47])
          rect(g, -0.6, -0.36, 1.2, 0.04, pal.red)
          rect(g, -0.6, -0.27, 1.2, 0.02, pal.cream)
          g.restore()
        })
        const o = l.since(s.out)
        if (o < 0.35) for (const d of [-1, 0, 1]) line(g, pal.ink, 0.03, [d * 0.16, y + 0.85 + o * 0.3], [d * 0.24, y + 1 + o * 0.5])
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the owl',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0, 0.3)
        const a = p.t
        p.in(0, 1.35 - n, 0.42 * n + 0.2, 'inout')
        const b = p.t
        p.to(0, 0.5 - n)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const up = l.since(s.a) < s.b - s.a
        const f = shuttle(l, s.a, s.b)
        const y = 0.3 + (1.05 - n) * (up ? 0.5 - Math.cos(f * Math.PI) / 2 : f)
        const k = l.since(s.a)
        const flap = 0.9 + (Math.sin(l.clock * 15) - 0.9) * (up ? Math.min(1, k / 0.16) : 1 - ramp01(k, s.b - s.a, s.b - s.a + 0.2))
        const wing = (d: 1 | -1) => {
          frame(g, 0, y - 0.5, 0, () => {
            const tip: Pt = [d * 0.52, -0.02 - flap * 0.3]
            curve(g, [[d * 0.08, -0.12], [d * 0.32, -0.2 - flap * 0.12], tip, [d * 0.4, 0.12 - flap * 0.1], [d * 0.1, 0.14]], true)
            paint(g, pal.ink)
            for (let i = 0; i < 4; i++) line(g, pal.ground, 0.018, [d * (0.16 + i * 0.08), -0.08 - flap * 0.05 * i], [d * (0.18 + i * 0.09), 0.08 - flap * 0.07 * i])
          })
        }
        wing(1)
        wing(-1)
        oval(g, 0, y - 0.46, 0.13, 0.22)
        paint(g, pal.ink)
        for (let i = 0; i < 3; i++) for (let j = -1; j < 2; j++) {
          disc(g, j * 0.06, y - 0.46 + i * 0.06, 0.013)
          paint(g, pal.cream)
        }
        disc(g, 0, y - 0.68, 0.14)
        paint(g, pal.ink)
        for (const d of [-1, 1]) {
          disc(g, d * 0.06, y - 0.69, 0.05)
          paint(g, pal.cream)
          disc(g, d * 0.06, y - 0.69, 0.025)
          paint(g, pal.ink)
          line(g, pal.ink, 0.035, [d * 0.05, y - 0.28], [d * 0.1, y - 0.17])
        }
        poly(g, [[-0.02, y - 0.66], [0.02, y - 0.66], [0, y - 0.6]])
        paint(g, pal.red)
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the god from the machine',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0.1, 0.16)
        const a = p.t
        p.in(0.1, 1.24 - n, 0.42 * n + 0.2, 'inout')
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
        const top = 0.6 - n
        // The crane he is let down on: the audience is not to look at it.
        line(g, pal.ink, 0.055, [-0.44, 0.5], [-0.44, top - 0.04])
        line(g, pal.ink, 0.045, [-0.48, top], [0.24, top])
        line(g, pal.ink, 0.03, [-0.44, top + 0.26], [-0.2, top])
        for (const [x, r] of [[0.06, 0.07], [-0.32, 0.05]] as const) frame(g, x, top + 0.04, l.clock * 0.2 + y * 9, () => { disc(g, 0, 0, r); paint(g, pal.red, pal.ink, 0.024); line(g, pal.ink, 0.016, [-r, 0], [r, 0]) })
        const sack = top + 0.2 + (n - 0.86) * e
        line(g, pal.ink, 0.016, [-0.32, top], [-0.32, sack])
        curve(g, [[-0.34, sack], [-0.42, sack + 0.16], [-0.32, sack + 0.22], [-0.22, sack + 0.16], [-0.3, sack]], true)
        paint(g, pal.ink)
        line(g, pal.ink, 0.016, [0.06, top + 0.04], [0.02, y - 0.8])
        for (const d of [-0.3, 0.34]) line(g, pal.ink, 0.016, [0.02, y - 0.8], [d, y - 0.02])
        // He has come to settle everything. It is a ball.
        const proud = up ? ramp01(f, 0.75, 1) : 1 - ramp01(f, 0.7, 1)
        person(g, { ...blackFigure, h: 0.86, limb: 0.06, trunk: 0.16 }, { hip: [-0.12, y - 0.24], hands: [[0.04, y - 0.38], [-0.24 - proud * 0.04, y - 0.52 - proud * 0.22]], feet: [[-0.02, y], [-0.2, y]] }, (_neck, [hx, hy], r) => {
          curve(g, [[hx - r * 1.7, hy - r * 0.5], [hx, hy - r * 1.5], [hx + r * 1.7, hy - r * 0.5]], true)
          paint(g, pal.red)
          for (const d of [-1, 1]) { curve(g, [[hx + d * r * 0.9, hy - r], [hx + d * r * 2, hy - r * 2.3], [hx + d * r * 0.4, hy - r * 1.6]], true); paint(g, pal.cream) }
          line(g, pal.cream, 0.012, [hx + r * 0.3, hy], [hx + r * 0.62, hy])
        })
        line(g, pal.cream, 0.02, [-0.19, y - 0.46], [-0.08, y - 0.28])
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
        const tip = k < 0.24 ? (k / 0.24) ** 2 * 0.85 : 0.85 * (1 - smooth(ramp01(k, 0.24, 0.62))) + wobble(Math.max(0, k - 0.6), 1, 3) * 0.22
        const hit = l.since(s.off)
        const ring = hit < 1 ? Math.sin(hit * 34) * Math.exp(-hit * 4) * 0.1 : 0
        const ex = l.at(1e9).x
        if (s.cx) rect(g, -0.5, 0.21, s.cx - 0.02, 0.09, pal.ink)
        if (ex > s.cx + 0.6) rect(g, s.cx + 0.5, 1.21, ex - s.cx - 0.5, 0.09, pal.ink)
        frame(g, s.cx, 0, 0, () => {
          // A stand, a dish to hit, and on the very top a plate that will not stay there.
          poly(g, [[-0.32, 1.48], [-0.09, 1.36], [0.01, 1.36], [0.24, 1.48]])
          paint(g, pal.ink)
          line(g, pal.ink, 0.06, [-0.04, 1.4], [-0.04, 0.3])
          for (const y of [0.56, 0.86]) { oval(g, -0.04, y, 0.07, 0.04); paint(g, pal.red, pal.ink, 0.02) }
          frame(g, -0.04, 1.24, ring, () => {
            curve(g, [[-0.4, -0.05], [-0.2, 0.06], [0.2, 0.06], [0.42, -0.05], [0.2, 0.0], [-0.2, 0.0]], true)
            paint(g, pal.ink, pal.ink, 0.03)
            for (let i = 0; i < 6; i++) { disc(g, -0.25 + i * 0.1, 0.024, 0.016); paint(g, pal.ground) }
          })
          if (hit < 0.45) for (const [r, d] of [[0.5, 0], [0.62, 0.1]] as const) { const q = r + hit * 0.4; g.save(); g.globalAlpha *= Math.max(0, 1 - (hit + d) / 0.45); for (const a of [Math.PI * 0.94, Math.PI * 0.02]) { g.beginPath(); g.arc(-0.04, 1.2, q, a, a + 0.36); paint(g, null, pal.red, 0.035) } g.restore() }
          frame(g, -0.04, 0.28, tip, () => {
            curve(g, [[-0.27, -0.03], [-0.12, 0.03], [0.12, 0.03], [0.27, -0.03]])
            paint(g, null, pal.ink, 0.075)
            line(g, pal.red, 0.024, [-0.17, 0.0], [0.17, 0.0])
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
        rect(g, -0.5, 1.42, n, 0.07, pal.ink)
        const d = s.off - s.on
        const k = l.since(s.on)
        const far = n - 0.6
        // There are two of them. One runs with it, hands it on and walks back, and by then the other has set off.
        // `up` is how far the hands are up for it, and `turn` which way he faces, from -1 to 1.
        const man = (x: number, step: number, turn: number, up: number, hue: string) => {
          const mix = (p: number, q: number) => p + (q - p) * up
          const w = ((step % 1) + 1) % 1
          const bob = Math.abs(Math.sin(step * Math.PI)) * 0.05
          const swing = Math.sin(w * TAU) * 0.12
          frame(g, x, 0, 0, () => {
            const hip: Pt = [-0.14, 0.9 - bob * up]
            const feet = stride(-0.12, 1.42, w, mix(0.4, 0.62), mix(0.25, 0.5))
            person(g, { ...blackFigure, h: 1.2 }, { hip, lean: mix(0.06, 0.3), hands: [[mix(0.1 + swing, 0.06), mix(0.82, 0.28 - bob)], [mix(-0.24 - swing, -0.5), mix(0.84, 0.62 + swing * 0.8)]], feet, face: 1 }, (neck, head, r) => {
              line(g, hue, 0.032, [head[0] - r * 1.05, head[1] - 0.02], [head[0] + r * 1.05, head[1] - 0.05])
              line(g, pal.ground, 0.016, [hip[0] - 0.05, hip[1] - 0.1], [neck[0] - 0.02, neck[1] + 0.12])
            })
          }, facing(turn), 1)
        }
        const hues = l.count(s.on) % 2 ? [pal.red, pal.cream] : [pal.cream, pal.red]
        const ready = 1 - ramp01(l.until(s.on), 0, 0.2)
        if (k < d) man(-0.24 + (k / d) * far, (k / d) * n * 1.5, 1, 1, hues[0])
        // The next is on his mark, with his hands coming up.
        else man(-0.24, 0, 1, smooth(ready), hues[1])
        const v = k < d ? (k + l.T - d) / l.T : (k - d) / l.T
        const about = v < 0.08 ? Math.cos((v / 0.08) * Math.PI) : v > 0.92 ? -Math.cos(((v - 0.92) / 0.08) * Math.PI) : -1
        man(-0.24 + far * (1 - ramp01(v, 0.04, 0.96)), ramp01(v, 0.04, 0.96) * Math.round(n * 1.8), about, 1 - ramp01(v, 0, 0.1), k < d ? hues[1] : hues[0])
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
  props: [
    {
      w: 3, h: 2, max: 1,
      draw(g, pal) {
        // The dog, asleep on the job, all three of it.
        const y = 1.72
        line(g, pal.ink, 0.05, [0.05, y + 0.06], [2.95, y + 0.06])
        curve(g, [[0.7, y], [0.75, y - 0.5], [1.2, y - 0.72], [1.9, y - 0.66], [2.45, y - 0.62], [2.62, y - 0.2], [2.5, y]], true)
        paint(g, pal.ink)
        curve(g, [[2.5, y - 0.4], [2.85, y - 0.7], [2.7, y - 1.02], [2.5, y - 0.95]])
        paint(g, null, pal.ink, 0.07)
        for (const [hx, hy, a] of [[0.95, y - 0.86, -0.5], [0.62, y - 0.52, -0.15], [0.42, y - 0.14, 0.02]] as const) {
          line(g, pal.ink, 0.2, [1.1, y - 0.42], [hx, hy])
          frame(g, hx, hy, a, () => {
            curve(g, [[0.12, -0.13], [-0.1, -0.12], [-0.4, -0.02], [-0.42, 0.06], [-0.1, 0.12], [0.12, 0.1]], true)
            paint(g, pal.ink, pal.ground, 0.02)
            poly(g, [[0.02, -0.1], [0.16, -0.3], [0.16, -0.06]])
            paint(g, pal.ink)
            line(g, pal.cream, 0.02, [-0.14, -0.04], [-0.05, -0.03])
          })
        }
        for (const x of [1.0, 1.35, 1.7, 2.1]) line(g, pal.red, 0.03, [x, y - 0.1], [x + 0.14, y - 0.55])
        line(g, pal.ink, 0.14, [0.8, y - 0.05], [0.4, y])
        for (let i = 0; i < 3; i++) say(g, 'Ζ', 0.35 + i * 0.22, 0.62 - i * 0.16, 0.16 + i * 0.05, serif, pal.ink)
      },
    },
    {
      w: 2, h: 2, max: 1,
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
      w: 1, h: 2, max: 1,
      draw(g, pal, rng) {
        // A soldier of the line.
        const c = rng.pick(['star', 'eye', 'bird'])
        line(g, pal.ink, 0.035, [0.82, 0.1], [0.82, 1.86])
        poly(g, [[0.82, 0.02], [0.88, 0.2], [0.76, 0.2]])
        paint(g, pal.ink)
        person(g, { ...blackFigure, h: 1.5, limb: 0.1 }, { hip: [0.46, 1.1], hands: [[0.8, 0.9], [0.3, 0.9]], feet: [[0.3, 1.84], [0.62, 1.84]] }, (_n, h, r) => {
          curve(g, [[h[0] - r * 2.2, h[1] + r * 1.6], [h[0] - r * 1.5, h[1] - r * 1.2], [h[0], h[1] - r * 2], [h[0] + r * 1.1, h[1] - r]])
          paint(g, null, pal.red, 0.07)
        })
        disc(g, 0.4, 0.98, 0.34)
        paint(g, pal.red, pal.ink, 0.06)
        if (c === 'star') star(g, 0.4, 0.98, 0.08, 0.24, 8)
        else if (c === 'eye') oval(g, 0.4, 0.98, 0.22, 0.12)
        else curve(g, [[0.2, 1.08], [0.32, 0.9], [0.42, 1], [0.54, 0.82], [0.5, 1.08]], true)
        paint(g, pal.cream)
        if (c === 'eye') {
          disc(g, 0.4, 0.98, 0.08)
          paint(g, pal.ink)
        }
      },
    },
    {
      w: 2, h: 1, max: 1, bare: true,
      draw(g, pal, rng) {
        const words = rng.pick(['ΣΙΣΥΦΟΣ', 'ΚΑΛΟΣ', 'ΠΑΛΙΝ', 'ΣΦΑΙΡΑ'])
        say(g, words, 1, 0.5, 0.34, serif, pal.ink)
        line(g, pal.ink, 0.025, [0.2, 0.78], [1.8, 0.78])
      },
    },
    { w: 1, h: 1, max: 4, draw: (g, pal) => rosette(g, 0.5, 0.5, 0.3, pal.ink) },
    {
      w: 3, h: 2, max: 1,
      draw(g, pal, rng) {
        // The god at sea, lying down, with a vine up the mast; and what the pirates were turned into.
        const y = 1.36
        line(g, pal.ink, 0.05, [1.5, y], [1.5, 0.3])
        curve(g, [[1.5, 0.34], [1.1, 0.12], [0.62, 0.22], [0.4, 0.1]])
        paint(g, null, pal.ink, 0.03)
        curve(g, [[1.5, 0.34], [1.92, 0.1], [2.36, 0.2], [2.62, 0.1]])
        paint(g, null, pal.ink, 0.03)
        for (const x of [0.62, 1.02, 1.98, 2.42]) {
          for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - j; i++) { disc(g, x + (i - (3 - j) / 2) * 0.075, 0.3 + j * 0.066, 0.04); paint(g, pal.red, pal.ink, 0.012) }
        }
        for (const [x, q, a] of [[0.82, 0.14, 0.4], [1.24, 0.2, -0.3], [1.74, 0.2, 0.4], [2.2, 0.12, -0.2]] as const) { oval(g, x, q, 0.1, 0.055, a); paint(g, pal.ink) }
        curve(g, [[0.9, 0.56], [1.5, 0.48], [2.1, 0.56], [2.18, 0.96], [1.5, 0.86], [0.82, 0.96]], true)
        paint(g, pal.cream, pal.ink, 0.035)
        for (let i = 0; i < 5; i++) line(g, pal.ink, 0.014, [1.02 + i * 0.24, 0.54], [1.0 + i * 0.25, 0.92])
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
      w: 2, h: 1, max: 1,
      draw(g, pal) {
        dolphin(g, 0.54, 0.56, 0.86, 1, -0.38, pal.ink, pal.cream)
        dolphin(g, 1.46, 0.42, 0.86, 1, 0.3, pal.ink, pal.cream)
        for (let i = 0; i < 6; i++) { curve(g, [[0.06 + i * 0.32, 0.94], [0.16 + i * 0.32, 0.84], [0.28 + i * 0.32, 0.88], [0.24 + i * 0.32, 0.94]]); paint(g, null, pal.ink, 0.026) }
      },
    },
    {
      w: 3, h: 1, max: 1,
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
      w: 2, h: 1, max: 1,
      draw(g, pal) {
        // Two cocks, and a matter of honour.
        for (const d of [1, -1]) frame(g, 1 - d * 0.94, 0, 0, () => {
          for (let i = 0; i < 4; i++) { curve(g, [[0.3, 0.52], [0.14 - i * 0.01, 0.4 - i * 0.08], [0.02 + i * 0.05, 0.36 + i * 0.03 - 0.06], [0.0 + i * 0.03, 0.58 - i * 0.1]]); paint(g, null, i % 2 ? pal.red : pal.ink, 0.05) }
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
      w: 1, h: 2, max: 1,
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
      w: 1, h: 2, max: 1,
      draw(g, pal) {
        // One of the three who sing. Nobody has ever said what.
        rect(g, 0.36, 1.42, 0.28, 0.46, pal.ink)
        for (const x of [0.45, 0.55]) line(g, pal.ground, 0.018, [x, 1.46], [x, 1.86])
        rect(g, 0.26, 1.34, 0.48, 0.08, pal.ink)
        line(g, pal.ink, 0.05, [0.1, 1.92], [0.9, 1.92])
        for (const x of [0.46, 0.56]) line(g, pal.ink, 0.04, [x, 1.1], [x + 0.01, 1.33], [x + 0.11, 1.33])
        curve(g, [[0.02, 1.36], [0.14, 1.0], [0.34, 0.76], [0.58, 0.7], [0.7, 0.86], [0.64, 1.08], [0.44, 1.18], [0.24, 1.18]], true)
        paint(g, pal.ink)
        for (let i = 0; i < 4; i++) { curve(g, [[0.56 - i * 0.02, 0.86 + i * 0.05], [0.34 - i * 0.03, 0.92 + i * 0.07], [0.14 - i * 0.02, 1.14 + i * 0.06]]); paint(g, null, i % 2 ? pal.cream : pal.red, 0.024) }
        line(g, pal.cream, 0.11, [0.6, 0.76], [0.62, 0.52])
        oval(g, 0.63, 0.42, 0.13, 0.15)
        paint(g, pal.cream)
        curve(g, [[0.76, 0.3], [0.6, 0.2], [0.44, 0.3], [0.42, 0.52], [0.36, 0.66], [0.5, 0.66], [0.54, 0.46], [0.6, 0.34]], true)
        paint(g, pal.ink)
        line(g, pal.red, 0.03, [0.46, 0.33], [0.74, 0.3])
        disc(g, 0.7, 0.41, 0.017)
        paint(g, pal.ink)
        line(g, pal.ink, 0.018, [0.7, 0.5], [0.75, 0.5])
      },
    },
    {
      w: 1, h: 1, max: 1,
      draw(g, pal) {
        // A tortoise, with strings.
        for (const d of [-1, 1]) { curve(g, [[0.5 + d * 0.2, 0.6], [0.5 + d * 0.32, 0.34], [0.5 + d * 0.22, 0.06]]); paint(g, null, pal.ink, 0.06) }
        line(g, pal.ink, 0.05, [0.2, 0.17], [0.8, 0.17])
        curve(g, [[0.26, 0.62], [0.36, 0.52], [0.64, 0.52], [0.74, 0.62], [0.68, 0.86], [0.5, 0.94], [0.32, 0.86]], true)
        paint(g, pal.red, pal.ink, 0.045)
        for (const [x, y] of [[0.42, 0.68], [0.58, 0.68], [0.5, 0.82]]) { disc(g, x, y, 0.05); paint(g, null, pal.ink, 0.022) }
        for (let i = 0; i < 5; i++) line(g, pal.cream, 0.016, [0.42 + i * 0.04, 0.18], [0.44 + i * 0.03, 0.72])
      },
    },
    {
      w: 1, h: 1, max: 1,
      draw(g, pal) {
        // Somebody's hat. He is not in it.
        curve(g, [[0.14, 0.66], [0.06, 0.36], [0.24, 0.1], [0.54, 0.02], [0.76, 0.12], [0.7, 0.2], [0.44, 0.2], [0.28, 0.36], [0.28, 0.6]], true)
        paint(g, pal.red, pal.ink, 0.03)
        curve(g, [[0.3, 0.74], [0.26, 0.44], [0.42, 0.24], [0.64, 0.24], [0.78, 0.4], [0.78, 0.52], [0.66, 0.5], [0.7, 0.58], [0.8, 0.6], [0.78, 0.9], [0.62, 0.84], [0.58, 0.7], [0.5, 0.82], [0.38, 0.86]], true)
        paint(g, pal.ink)
        oval(g, 0.62, 0.52, 0.07, 0.03, 0.1)
        paint(g, pal.cream)
        curve(g, [[0.36, 0.5], [0.44, 0.36], [0.6, 0.34]])
        paint(g, null, pal.cream, 0.02)
      },
    },
  ],
}
