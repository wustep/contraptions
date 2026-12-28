import { H, W } from '../atlas'
import { clouds, contraption, crack, curve, disc, elbow, even, exitOf, flat, frame, kick, limb, line, oval, paint, Path, poly, ramp01, rect, row, runMarks, runOf, sliver, smooth, TAU, V, wobble, type G, type Pal, type Pt, type Realm, type Rng } from '../kit'
import { stride, taper } from '../figures'
import { fingers, mammoth } from '../great/old'
import { vine } from '../great/second'
import { drawn } from '../small/old'
import { rhino } from '../small/steps'

/** A painted cave: charcoal and ochre on rock, by firelight, and the beasts do the carrying. */

/** A hand held to the wall and blown round with ochre. */
function stencil(g: G, pal: Pal, rng: Rng, x: number, y: number, s: number, a: number, spray = true): void {
  frame(g, x, y, a, () => {
    if (spray) {
      for (let i = 0; i < 150; i++) {
        const th = rng.next() * TAU
        const r = 0.2 + rng.next() * 0.34
        g.globalAlpha = 0.16 * (1.2 - r)
        disc(g, Math.cos(th) * r, Math.sin(th) * r - 0.06, rng.range(0.03, 0.09))
        paint(g, pal.red)
      }
      g.globalAlpha = 1
    }
    const ink = spray ? pal.white : pal.red
    curve(g, [[-0.14, 0.02], [-0.1, 0.24], [0.1, 0.24], [0.14, 0.02], [0, -0.06]], true)
    paint(g, ink)
    for (const [fx, fy, l] of [[-0.11, -0.02, 0.24], [-0.04, -0.05, 0.31], [0.04, -0.05, 0.3], [0.11, -0.02, 0.23]] as const) line(g, ink, 0.065, [fx, fy + 0.05], [fx * 1.5, fy - l])
    line(g, ink, 0.07, [0.1, 0.14], [0.27, -0.02])
  }, s)
}
/** Charcoal: a line gone over three times by a hand that is not steady. */
function coal(g: G, rng: Rng, ink: string, lw: number, pts: Pt[], close = false): void {
  g.save()
  for (let i = 0; i < 3; i++) {
    g.globalAlpha = [0.9, 0.35, 0.25][i]
    curve(g, pts.map(([x, y]) => [x + rng.range(-1, 1) * lw * 0.35 * i, y + rng.range(-1, 1) * lw * 0.35 * i] as Pt), close)
    paint(g, null, ink, lw * (1 + i * 0.6))
  }
  g.restore()
}
function beast(g: G, pal: Pal, rng: Rng, kind: 'horse' | 'deer'): void {
  const fill = rng.pick([pal.ochre, pal.red, pal.dark])
  const body: Pt[] = kind === 'horse'
    ? [[0.32, 0.5], [0.52, 0.42], [0.8, 0.5], [1.2, 0.56], [1.6, 0.5], [1.78, 0.62], [1.72, 0.9], [1.4, 0.98], [0.95, 1.0], [0.7, 0.9], [0.55, 0.72], [0.38, 0.78], [0.16, 0.84], [0.14, 0.72]]
    : [[0.36, 0.52], [0.5, 0.5], [0.66, 0.66], [0.95, 0.72], [1.35, 0.68], [1.6, 0.74], [1.62, 0.96], [1.3, 1.02], [0.9, 1.04], [0.72, 0.96], [0.56, 0.78], [0.4, 0.68], [0.2, 0.7], [0.2, 0.6]]
  curve(g, body, true)
  g.globalAlpha = 0.8
  paint(g, fill)
  g.globalAlpha = 1
  coal(g, rng, pal.ink, 0.035, body, true)
  for (const [x, d] of [[0.82, -0.12], [0.98, 0.1], [1.45, -0.1], [1.6, 0.14]] as const) coal(g, rng, pal.ink, 0.045, [[x, 0.92], [x + d * 0.3, 1.14], [x + d, 1.4]])
  if (kind === 'horse') {
    for (let i = 0; i < 7; i++) coal(g, rng, pal.ink, 0.04, [[0.46 + i * 0.06, 0.45 + i * 0.012], [0.5 + i * 0.07, 0.6 + i * 0.02]])
    coal(g, rng, pal.ink, 0.05, [[1.76, 0.64], [1.94, 0.8], [1.9, 1.12]])
  } else {
    coal(g, rng, pal.ink, 0.03, [[0.38, 0.52], [0.3, 0.28], [0.44, 0.06]])
    coal(g, rng, pal.ink, 0.03, [[0.44, 0.5], [0.6, 0.3], [0.62, 0.08]])
    for (const [x, y] of [[0.32, 0.32], [0.38, 0.17], [0.57, 0.33], [0.62, 0.2]]) coal(g, rng, pal.ink, 0.025, [[x, y], [x + 0.13, y - 0.06]])
  }
}
const hunter = (g: G, ink: string, x: number, y: number, h: number, hand: [Pt, Pt], f: number, step = 0) => {
  const hip: Pt = [x, y - h * 0.42]
  const neck: Pt = [x, y - h * 0.82]
  const [a, b] = step ? stride(x, y, f, step) : [[x - 0.1, y], [x + 0.1, y]] as [Pt, Pt]
  line(g, ink, 0.045, a, hip, b)
  line(g, ink, 0.06, hip, neck)
  line(g, ink, 0.04, neck, hand[0])
  line(g, ink, 0.04, neck, hand[1])
  disc(g, x, y - h * 0.94, 0.07)
  paint(g, ink)
}

/* ------------------------------------------------------------------ the four horses */

/** An ibex's horn, from the brow of it back over the shoulder, kept under whatever comes next. */
const HORN: Pt[] = [[-0.16, -0.26], [-0.17, -0.4], [0, -0.53], [0.26, -0.52], [0.48, -0.36]]
const HORNED = even(HORN)

/** A horse's head and neck, looking left, with the end of its nose at nothing. */
const HEAD: Pt[] = [[-0.05, 0.05], [0.02, -0.08], [0.2, -0.3], [0.36, -0.54], [0.45, -0.68], [0.53, -0.86], [0.6, -0.64], [0.86, -0.54], [1.14, -0.24], [1.32, 0.24], [1.4, 0.86], [0.72, 0.92], [0.7, 0.5], [0.62, 0.18], [0.48, 0.12], [0.3, 0.06], [0.17, 0.17], [0.04, 0.17]]
const NOSE = [0.24, 1.16, 2.08, 3.0]
const horses = contraption<{ at: number[] }>({
  name: 'the four horses',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, 1)],
  make() {
    const p = new Path().to(NOSE[0] + 0.03, 0)
    const at: number[] = []
    // Nose to nose to nose to nose.
    NOSE.forEach((x, i) => {
      p.in(x + 0.03, 0.05, 0.09, 'out')
      at.push(p.t)
      p.hop(i < 3 ? NOSE[i + 1] + 0.03 : 4.02, 0, 0.46, 0.42 + i * 0.05)
    })
    p.to(4.5, 0)
    return { path: p, s: { at } }
  },
  draw(l, s) {
    const { g, pal } = l
    fingers(g, pal, -0.5, 0.18)
    // Each has its nose over the neck of the one in front.
    for (let i = 0; i < 4; i++) {
      const k = l.since(s.at[i])
      const dip = l.until(s.at[i]) < 0.14 ? smooth(1 - l.until(s.at[i]) / 0.14) : 0
      const toss = kick(k, 0.12, 0.62)
      const a = -dip * 0.07 + (k < 0.12 ? -0.07 * (1 - k / 0.12) : 0) + toss * 0.16
      const x = NOSE[i]
      frame(g, x + 1.1, 0.24 + 0.6, a, () => {
        g.translate(-1.1, -0.6)
        const f = g.createLinearGradient(0.1, -0.6, 0.9, 0.95)
        const ink = [pal.dark, pal.ink, pal.red, pal.ink][i]
        f.addColorStop(0, ink)
        f.addColorStop(0.42, [pal.ochre, pal.dark, pal.ochre, pal.dark][i])
        f.addColorStop(1, 'rgba(60,30,14,0)')
        curve(g, HEAD, true)
        paint(g, f)
        // One long line, gone over, and left open at the bottom.
        const edge = [...HEAD.slice(11), ...HEAD.slice(0, 11)]
        curve(g, edge)
        paint(g, null, pal.ink, 0.05)
        // The mane stands straight up, as it did on those.
        for (let n = 0; n < 12; n++) {
          const q = n / 14
          const [mx, my] = [0.44 + q * 0.92, -0.68 + q * q * 0.94 + Math.sin(q * Math.PI) * -0.02]
          line(g, pal.ink, 0.052, [mx, my + 0.05], [mx + 0.1 + q * 0.04, my - 0.13 + (n % 3) * 0.02])
        }
        for (const [u, v, r] of [[0.34, -0.36, 0.032]] as const) { disc(g, u, v, r + 0.02); paint(g, pal.ink); disc(g, u - 0.006, v - 0.006, r * 0.6); paint(g, pal.white) }
        disc(g, 0.03, 0.02, 0.022)
        paint(g, pal.ink)
        // The third of them has something to say about it.
        const open = i === 2 ? 0.05 + toss * 0.05 : toss * 0.03
        poly(g, [[-0.02, 0.1], [0.17, 0.1 - 0.02], [0.02, 0.12 + open]])
        paint(g, pal.ink)
        g.globalAlpha *= 0.5
        for (let n = 0; n < 5; n++) line(g, pal.ink, 0.03, [0.5 + n * 0.13, -0.18 + n * 0.06], [0.62 + n * 0.13, 0.16 + n * 0.09])
      })
    }
  },
})

/* ------------------------------------------------------------------ the slinger */

/** The hand it goes round, and how long the cord is. */
const [FIST, CORD]: [Pt, number] = [[2, -1.14], 1.14]
/** How far round it is, in turns, `t` seconds after it has picked one up: once with it, faster and faster, and once without. */
const whirled = (t: number): number => {
  if (t < 1) return 0.4 * t + 0.6 * t * t
  // It comes down along with the next one, and is under it all the last of the way.
  const u = 2 - t
  if (u < MEET) return 2 - along(u)
  const f = (t - 1) / (1 - MEET)
  const [m0, m1] = [1.6 * (1 - MEET), 0.24 * (1 - MEET)]
  return 1 + m0 * (f ** 3 - 2 * f * f + f) + (1 - along(MEET)) * (3 * f * f - 2 * f ** 3) + m1 * (f ** 3 - f * f)
}
const MEET = 0.14
const along = (u: number): number => Math.asin((1.7 * u) / CORD) / TAU
const slinger = contraption<{ on: number }>({
  name: 'the slinger',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(5, 1)],
  make() {
    const p = new Path().to(FIST[0], 0)
    const on = p.t
    p.along((f) => { const a = Math.PI / 2 - whirled(f) * TAU; return [FIST[0] + Math.cos(a) * CORD, FIST[1] + Math.sin(a) * CORD] }, 1, 60)
    p.in(4.2, 0, 0.4, 'out').to(4.5, 0)
    return { path: p, s: { on } }
  },
  draw(l, s) {
    const { g, pal } = l
    const t = l.since(s.on)
    const a = Math.PI / 2 - whirled(t) * TAU
    const [cx, sy] = [Math.cos(a), Math.sin(a)]
    // Leaning away from wherever it is.
    const lean = -cx * 0.13
    const hip: Pt = [2 - cx * 0.05, 0.42]
    const neck: Pt = [hip[0] + lean * 0.8, -0.44]
    const skin = pal.dark
    const taper = (p0: Pt, p1: Pt, w0: number, w1: number) => {
      const d = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) + Math.PI / 2
      const [u, v] = [Math.cos(d), Math.sin(d)]
      poly(g, [[p0[0] + u * w0, p0[1] + v * w0], [p1[0] + u * w1, p1[1] + v * w1], [p1[0] - u * w1, p1[1] - v * w1], [p0[0] - u * w0, p0[1] - v * w0]])
      paint(g, skin, skin, 0.03)
      for (const [p, w] of [[p0, w0], [p1, w1]] as const) { disc(g, ...p, w + 0.012); paint(g, skin) }
    }
    for (let i = 0; i < 24; i++) { disc(g, 0.9 + i * 0.098, 1.48 + Math.sin(i * 2.1) * 0.012, 0.034); paint(g, i % 4 ? pal.ink : pal.red) }
    fingers(g, pal, -0.5, 1.54)
    fingers(g, pal, 2.8, 4.5)
    // Big in the leg and no waist to speak of: that is how they saw themselves.
    for (const [knee, foot] of [[[1.66, 0.86], [1.52, 1.4]], [[2.38, 0.82], [2.42, 1.4]]] as [Pt, Pt][]) {
      taper(hip, knee, 0.13, 0.11)
      taper(knee, foot, 0.11, 0.035)
      line(g, skin, 0.055, foot, [foot[0] + 0.15, foot[1] + 0.01])
    }
    taper(hip, neck, 0.055, 0.17)
    // Something with a tail on, for luck.
    const swish = Math.sin(l.clock * Math.PI) * 0.06
    curve(g, [[hip[0] - 0.08, hip[1] - 0.02], [hip[0] - 0.24, hip[1] + 0.2], [hip[0] - 0.3 + swish, hip[1] + 0.52]])
    paint(g, null, pal.red, 0.05)
    poly(g, [[hip[0] - 0.13, hip[1] - 0.06], [hip[0] + 0.13, hip[1] - 0.06], [hip[0] + 0.2, hip[1] + 0.2], [hip[0] + 0.02, hip[1] + 0.12], [hip[0] - 0.18, hip[1] + 0.22]])
    paint(g, pal.red, pal.ink, 0.025)
    const left: Pt = [neck[0] - 0.52 + cx * 0.1, neck[1] + 0.42 + sy * 0.08]
    const [ls, rs]: [Pt, Pt] = [[neck[0] - 0.12, neck[1] + 0.03], [neck[0] + 0.12, neck[1] + 0.03]]
    taper(ls, elbow(ls, left, 0.34, 0.34, 1), 0.07, 0.05)
    taper(elbow(ls, left, 0.34, 0.34, 1), left, 0.05, 0.03)
    disc(g, left[0] - 0.01, left[1] + 0.03, 0.055)
    paint(g, skin)
    const fist: Pt = [FIST[0] + cx * 0.05, FIST[1] + sy * 0.05]
    taper(rs, elbow(rs, fist, 0.38, 0.38, 1), 0.07, 0.05)
    taper(elbow(rs, fist, 0.38, 0.38, 1), fist, 0.05, 0.035)
    disc(g, ...fist, 0.066)
    paint(g, skin)
    oval(g, neck[0] + lean * 0.3 - 0.05, neck[1] - 0.24, 0.13, 0.17)
    paint(g, skin)
    for (const d of [-0.5, -0.1, 0.3]) { curve(g, [[neck[0] - 0.05, neck[1] - 0.36], [neck[0] - 0.05 + d * 0.3, neck[1] - 0.56], [neck[0] - 0.05 + d * 0.62 - cx * 0.05, neck[1] - 0.64]]); paint(g, null, d ? pal.red : pal.ochre, 0.045) }
    // Two cords and a scrap of hide.
    const at = (r: number, o: number): Pt => [FIST[0] + Math.cos(a + o) * r, FIST[1] + Math.sin(a + o) * r]
    const slack = t < 1 ? 0 : 0.05
    for (const e of [-1, 1]) { curve(g, [fist, at(CORD * 0.55, e * (0.11 - slack)), at(CORD - 0.06, e * (0.21 - slack))]); paint(g, null, pal.ink, 0.032) }
    curve(g, [at(CORD - 0.08, -0.22 + slack), at(CORD + 0.17, -0.14 + slack), at(CORD + 0.23, 0), at(CORD + 0.17, 0.14 - slack), at(CORD - 0.08, 0.22 - slack)])
    paint(g, null, pal.ink, 0.1)
    paint(g, null, pal.ochre, 0.05)
  },
})

export const cave: Realm = {
  id: 'cave',
  school: 'Painted cave, by firelight',
  names: [['The Gallery of', 'The Hall of', 'The Far Wall of', 'The Shaft of'], ['the Patient Bison', 'Cold Hands', 'the First Ball', 'the Long Winter', 'Every Hand', 'the Herd Going By']],
  pals: [
    { ground: '#c4955a', ink: '#24130c', dark: '#5e3418', red: '#8f3a1b', ochre: '#b8691f', white: '#ecd3a0', deep: '#24130c', glow: '#f0a04a' },
    { ground: '#b98f66', ink: '#1f1512', dark: '#4e3526', red: '#7e3322', ochre: '#a5672c', white: '#e6d2ae', deep: '#1f1512', glow: '#e08a3f' },
    { ground: '#cfa96c', ink: '#2b170b', dark: '#6d3f1a', red: '#9c4420', ochre: '#c47a25', white: '#f3deb0', deep: '#2b170b', glow: '#ffb85c' },
  ],
  ring: { fill: '#8f3a1b', ink: '#24130c', lw: 0.045, bead: '#ecd3a0', n: 11 },
  ball: (g, b) => {
    // Powder blue, rubbed on with a thumb.
    g.globalAlpha *= 0.94
    flat(g, b, 'rgba(16,24,80,0.42)', 0.026, sliver('rgba(190,210,255,0.32)', 0.2))
  },
  ground(g, pal, rng) {
    rect(g, 0, 0, W, H, pal.ground)
    clouds(g, rng, W, H, pal.dark, '#ffe0a0', 0.44, [[4, 1], [9, 0.7]])
    // The rock's own shape, picked out where the light catches it.
    for (let i = 0; i < 12; i++) {
      const x = rng.range(-0.5, W)
      const y = rng.range(0, H)
      const pts: Pt[] = [[x, y]]
      for (let n = 1; n < 6; n++) pts.push([x + n * rng.range(0.3, 0.45), y + rng.range(-0.3, 0.3)])
      g.globalAlpha = 0.16
      curve(g, pts)
      paint(g, null, pal.ink, rng.range(0.05, 0.16))
      curve(g, pts.map(([a, b]) => [a, b + 0.09] as Pt))
      paint(g, null, '#ffe6b0', 0.05)
    }
    g.globalAlpha = 1
    for (let i = 0; i < 6; i++) crack(g, rng, rng.range(0, W), rng.range(0, H), rng.range(0, TAU), rng.range(1, 3), 'rgba(30,14,6,0.55)', 0.02)
    const s = g.createRadialGradient(W / 2, H / 2, 1.8, W / 2, H / 2, 6.2)
    s.addColorStop(0, 'rgba(255,190,90,0.16)')
    s.addColorStop(1, 'rgba(30,12,4,0.42)')
    g.fillStyle = s
    g.fillRect(0, 0, W, H)
  },
  // The fire is somewhere behind you, and it moves.
  weather(g, _pal, clock) {
    const f = 0.5 + 0.22 * Math.sin(clock * 3.1) + 0.16 * Math.sin(clock * 7.7 + 1) + 0.12 * Math.sin(clock * 13.3 + 2)
    const s = g.createRadialGradient(W * 0.4, H * 0.8, 0.5, W * 0.4, H * 0.8, 6.4)
    s.addColorStop(0, `rgba(255,170,70,${(0.2 * f).toFixed(3)})`)
    s.addColorStop(1, 'rgba(255,150,40,0)')
    g.fillStyle = s
    g.fillRect(0, 0, W, H)
  },
  track(g, pal, run, rng) {
    // Fingertips, one after another, down both sides: as many as go into it, and fewer round the inside of a bend.
    const len = run.cells.reduce((sum, c) => sum + (c.half ? 0.5 : c.in === c.out ? 1 : Math.PI / 4), 0)
    const gap = len / Math.ceil((len - 0.085) / 0.17)
    const last: Record<number, Pt> = {}
    runMarks(run, gap, (x, y, a, i) => {
      for (const d of [-0.29, 0.29]) {
        g.globalAlpha = rng.range(0.55, 0.95)
        const at: Pt = [x - Math.sin(a) * d, y + Math.cos(a) * d]
        disc(g, at[0] + rng.range(-0.02, 0.02), at[1] + rng.range(-0.02, 0.02), rng.range(0.035, 0.055))
        if (last[d] && Math.hypot(at[0] - last[d][0], at[1] - last[d][1]) < 0.12) continue
        last[d] = at
        paint(g, i % 5 ? pal.ink : pal.red)
      }
    })
  },
  kit: [
    mammoth,
    vine,
    horses,
    slinger,
    contraption<{ top: number; off: number; pts: Pt[] }>({
      name: 'the bison',
      weight: 2.4,
      on: ['RRRR'],
      clear: () => row(3, 1),
      make() {
        const p = new Path()
        const pts: Pt[] = [[-0.1, 0], [0.12, -0.08], [0.36, -0.25], [0.6, -0.38], [0.85, -0.42], [1.1, -0.35], [1.4, -0.22], [1.75, -0.1], [2.15, -0.02], [2.5, 0]]
        p.through(pts.slice(0, 5), 1.45)
        const top = p.t
        p.through(pts.slice(5), 1.95)
        return { path: p, s: { top, off: p.t, pts } }
      },
      draw(l, s) {
        const { g, pal } = l
        const breath = Math.sin(l.clock * 1.6) * 0.012
        const nod = kick(l.since(s.top), 0.18, 0.9) * 0.07
        fingers(g, pal, -0.5, -0.24)
        g.save()
        const body: Pt[] = [[0.02, 0.3], [0.35, -0.04], [0.82, -0.21 - breath], [1.3, -0.05], [1.8, 0.1], [2.22, 0.2], [2.38, 0.5], [2.3, 0.9], [2.4, 1.46], [2.22, 1.46], [2.08, 1.02], [1.72, 0.98], [1.18, 1.05 + breath], [1.02, 1.12], [1.05, 1.46], [0.86, 1.46], [0.78, 1.1], [0.5, 1.0]]
        curve(g, body, true)
        const f = g.createLinearGradient(0, -0.3, 0.4, 1.4)
        f.addColorStop(0, pal.dark)
        f.addColorStop(0.5, pal.ochre)
        f.addColorStop(1, pal.ink)
        paint(g, f, pal.ink, 0.05)
        // The near legs, darker, and the shag of the hump.
        for (const [x, y] of [[1.9, 0.95], [0.68, 1.0]] as const) {
          // Out of the dark under the belly.
          const down = g.createLinearGradient(0, y - 0.2, 0, y + 0.06)
          down.addColorStop(0, pal.ink + '00')
          down.addColorStop(1, pal.ink)
          curve(g, [[x - 0.17, y - 0.24], [x + 0.2, y - 0.24], [x + 0.14, y + 0.02], [x + 0.055, y + 0.22], [x + 0.07, 1.46], [x - 0.08, 1.46], [x - 0.085, y + 0.2], [x - 0.13, y + 0.02]], true)
          paint(g, down)
        }
        g.globalAlpha *= 0.55
        for (let i = 0; i < 17; i++) line(g, pal.ink, 0.03, [0.22 + i * 0.09, 0.14 - Math.sin(i / 5.2) * 0.26], [0.2 + i * 0.085, 0.42 - Math.sin(i / 5.2) * 0.2])
        g.restore()
        frame(g, 0.3, 0.55, nod, () => {
          curve(g, [[0.05, -0.36], [-0.28, -0.24], [-0.4, 0.06], [-0.56, 0.36], [-0.42, 0.5], [-0.22, 0.42], [-0.1, 0.72], [0.12, 0.46], [0.3, 0.1]], true)
          paint(g, pal.ink)
          // Down out of the way of what goes over, like everything else about him.
          for (const h of [[[-0.12, -0.24], [-0.3, -0.25], [-0.42, -0.21], [-0.47, -0.3]], [[0.0, -0.21], [-0.12, -0.33], [-0.27, -0.33], [-0.34, -0.41]]] as Pt[][]) {
            taper(g, even(h), (f) => 0.09 * (1 - f * 0.85), 14, true)
            paint(g, pal.white, pal.ink, 0.026)
          }
          disc(g, -0.3, 0.06, 0.03)
          paint(g, pal.white)
        })
        const tail = wobble(l.since(s.off - 0.35), 1.2, 2)
        curve(g, [[2.3, 0.24], [2.5, 0.42], [2.46 + tail * 0.3, 0.85]])
        paint(g, null, pal.ink, 0.045)
        disc(g, 2.46 + tail * 0.3, 0.9, 0.06)
        paint(g, pal.ink)
      },
    }),
    contraption<{ at: number[]; y: number[] }>({
      name: 'hand to hand',
      weight: 1.2,
      on: ['UUU', 'UUUU'],
      leans: (on) => [-1, 1].flatMap((x) => Array.from({ length: runOf(on) }, (_, i): Pt => [x, -i])),
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        const at: number[] = []
        const y: number[] = []
        for (let i = 0; i < n * 2 - 1; i++) {
          const to = 0.24 - i * 0.5
          p.in(i % 2 ? 0.12 : -0.12, to, 0.29, 'out')
          at.push(p.t)
          y.push(to)
          p.wait(0.05)
        }
        p.to(0, 0.5 - n, 2.2)
        return { path: p, s: { at, y } }
      },
      draw(l, s) {
        const { g, pal } = l
        // Held to the wall and blown round with ochre, all of them, so long ago; and each gives it a push.
        s.at.forEach((at, i) => {
          const d = i % 2 ? 1 : -1
          const k = kick(l.since(at - 0.05), 0.08, 0.5)
          const [x, y] = [d * (0.33 - k * 0.05), s.y[i] + 0.16 - k * 0.1]
          const halo = g.createRadialGradient(x, y - 0.03, 0.08, x, y - 0.03, 0.44 + k * 0.05)
          halo.addColorStop(0, pal.red)
          halo.addColorStop(0.5, pal.red + 'cc')
          halo.addColorStop(1, pal.red + '00')
          disc(g, x, y - 0.03, 0.5)
          paint(g, halo)
          frame(g, x, y, d * -0.62, () => {
            curve(g, [[-0.13, 0], [-0.11, 0.18], [-0.05, 0.36], [0.07, 0.36], [0.11, 0.18], [0.13, 0], [0, -0.06]], true)
            paint(g, pal.white)
            for (const [fx, len] of [[-0.1, 0.2], [-0.035, 0.27], [0.035, 0.26], [0.1, 0.19]] as const) line(g, pal.white, 0.06, [fx, 0.02], [fx * (1.5 + k * 0.7), -len])
            line(g, pal.white, 0.064, [d * -0.07, 0.14], [d * -0.24, 0.0])
          }, 0.92 + k * 0.08)
        })
      },
    }),
    contraption<{ at: number[]; p: Pt[] }>({
      name: 'the great stag',
      weight: 1.6,
      on: ['UUU', 'UUUU'],
      clear: () => [[-1, 0]],
      leans: (on) => [[0, -runOf(on)]],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        const at: number[] = []
        const pts: Pt[] = []
        const m = n * 2 - 1
        for (let i = 0; i < m; i++) {
          p.hop(i % 2 ? -0.1 : 0.13, -0.02 - (i * (n - 0.84)) / (m - 1), i ? 0.3 : 0.26, i ? 0.14 : 0.02)
          at.push(p.t)
          pts.push([p.x, p.y])
        }
        p.hop(0, 0.5 - n, 0.2, 0.03)
        return { path: p, s: { at, p: pts } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const tall = n - 0.2
        const shake = s.at.reduce((m, at) => m + kick(l.since(at), 0.06, 0.3), 0)
        frame(g, -0.72, 0.44, -shake * 0.02, () => {
          // Antlers first: two beams, and a tine off them for every step of the way.
          const beams: Pt[][] = [
            [[0.2, -0.44], [0.24, -0.62], [0.32, -0.9], [0.3, -0.5 - tall * 0.55], [0.4, 0.14 - n]],
            [[0.28, -0.46], [0.52, -0.5], [0.92, -0.42], [1.14, -0.72], [1.16, -0.5 - tall * 0.55], [1.02, 0.14 - n]],
          ]
          const antler: [Pt[], number, number][] = beams.map((b, i) => [b, i ? 0.105 : 0.09, i ? 0.065 : 0.05])
          s.p.forEach(([x, y], i) => {
            const d = i % 2 ? -1 : 1
            const k = kick(l.since(s.at[i]), 0.05, 0.4)
            const [tx, ty] = [x + 0.72, y - 0.44 + 0.23 + k * 0.07]
            // From wherever the beam is at that height, in under the ball, and up at the end.
            const on = even(beams[i % 2 ? 0 : 1])
            let base: Pt = on(0.5)
            for (let q = i % 2 ? 0 : 0.42; q <= 1; q += 0.02) { const c = on(q); if (Math.abs(c[1] - (y - 0.36)) < Math.abs(base[1] - (y - 0.36))) base = c }
            // The first is short, and keeps clear of his lips.
            antler.push([[base, [(base[0] + tx) / 2 + d * 0.04, ty + 0.05], [tx - d * 0.04, ty + 0.015], i ? [tx - d * 0.24, ty - 0.13] : [tx - 0.17, ty - 0.05]], 0.085, 0.046])
          })
          // All the edges and then all the insides, so that it forks.
          for (const [b, w] of antler) { curve(g, b); paint(g, null, pal.ink, w) }
          for (const [b, , w] of antler) { curve(g, b); paint(g, null, pal.dark, w) }
          // Lascaux: the neck of it, the muzzle, and the rest left to the wall.
          const f = g.createLinearGradient(-0.2, -0.4, 0.2, 0.2)
          f.addColorStop(0, pal.ink)
          f.addColorStop(0.7, pal.dark)
          f.addColorStop(1, 'rgba(60,30,14,0)')
          const hide: Pt[] = [[0.6, -0.16], [0.56, -0.24], [0.36, -0.42], [0.22, -0.5], [0.04, -0.46], [-0.16, -0.3], [-0.26, 0.04], [0.1, 0.06], [0.16, -0.14], [0.32, -0.16], [0.5, -0.09]]
          curve(g, hide, true)
          paint(g, f)
          curve(g, [...hide.slice(7), ...hide.slice(0, 7)])
          paint(g, null, pal.ink, 0.042)
          curve(g, [[0.08, -0.46], [-0.1, -0.6], [0.0, -0.4]], true)
          paint(g, pal.dark, pal.ink, 0.025)
          disc(g, 0.3, -0.32, 0.03)
          paint(g, pal.white)
          disc(g, 0.306, -0.32, 0.016)
          paint(g, pal.ink)
          line(g, pal.ink, 0.02, [0.5, -0.12], [0.57, -0.14])
        })
      },
    }),
    contraption<{ at: number; top: number; cx: number }>({
      name: 'the ibex',
      weight: 2.4,
      on: ['RUR', 'RURR', 'RRUR', 'RRURR'],
      clear: (on) => (on.startsWith('RR') ? [[0, -1], [2, 0]] : [[1, 0]]),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        p.to(cx - 0.12, 0)
        const at = p.t
        p.hop(cx + 0.36, -1, 0.5, 0.36)
        const top = p.t
        p.to(...exitOf(on))
        return { path: p, s: { at, top, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const k = l.since(s.at)
        const u = l.until(s.at)
        // Down for it, up with it, and a good shake after.
        const nod = u < 0.4 ? smooth(1 - u / 0.4) : k < 0.12 ? 1 - smooth(k / 0.12) * 1.24 : -0.24 * (1 - smooth(ramp01(k, 0.12, 0.7)))
        frame(g, s.cx - 0.27, 0, 0, () => {
          // It goes down at the front for it, and comes up under it.
          const y = nod > 0 ? 0.07 * nod : 0.2 * nod
          for (const [x, d] of [[0.72, -0.05], [0.88, 0.04], [1.24, -0.03], [1.38, 0.05]] as const) { const low = x < 1 ? y : 0; curve(g, [[x, 0.12 + low], [x + d - low * 0.8, 0.3 + low * 0.5], [x + d * 0.6, 0.48]]); paint(g, null, pal.ink, 0.06) }
          const body: Pt[] = [[0.58, -0.02 + y], [0.74, -0.2 + y], [1.02, -0.2], [1.32, -0.22], [1.47, -0.08], [1.44, 0.14], [1.2, 0.2], [0.9, 0.22 + y * 0.8], [0.66, 0.18 + y]]
          curve(g, body, true)
          paint(g, pal.ochre, pal.ink, 0.042)
          g.globalAlpha *= 0.45
          for (let i = 0; i < 7; i++) line(g, pal.ink, 0.024, [0.78 + i * 0.1, -0.18], [0.76 + i * 0.1, -0.05 + (i % 2) * 0.05])
          g.globalAlpha /= 0.45
          curve(g, [[1.46, -0.1], [1.56, -0.18], [1.54, -0.04]])
          paint(g, null, pal.ink, 0.04)
          frame(g, 0.66, 0.0 + y, -nod * 0.62, () => {
            // It has more horn than anything else.
            for (const [o, ink] of [[0.09, pal.dark], [0, pal.ink]] as const) {
              curve(g, HORN.map(([x, y]) => [x + o, y] as Pt))
              paint(g, null, pal.ink, 0.085)
              paint(g, null, ink === pal.ink ? pal.red : pal.dark, 0.045)
              for (let i = 0; i < 6; i++) { const [x, y] = HORNED(0.14 + i * 0.14); disc(g, x + o, y, 0.018); paint(g, pal.ink) }
            }
            curve(g, [[0.12, -0.02], [0.02, -0.2], [-0.14, -0.3], [-0.28, -0.18], [-0.44, 0.02], [-0.4, 0.09], [-0.24, 0.05], [-0.08, 0.06], [0.02, 0.18]], true)
            paint(g, pal.ochre, pal.ink, 0.038)
            disc(g, -0.2, -0.12, 0.026)
            paint(g, pal.ink)
            curve(g, [[-0.36, 0.07], [-0.34, 0.2], [-0.28, 0.06]], true)
            paint(g, pal.ink)
            curve(g, [[-0.08, -0.24], [0.1, -0.28], [0.0, -0.17]], true)
            paint(g, pal.dark, pal.ink, 0.02)
          })
        })
        fingers(g, pal, s.cx + 0.3, l.at(1e9).x, -0.71)
        fingers(g, pal, -0.5, s.cx - 0.16)
      },
    }),
    contraption<{ on: number; off: number; cx: number }>({
      name: 'the rocking stone',
      weight: 2,
      on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      clear: (on) => (on.startsWith('RR') ? [[0, 1]] : []),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        p.to(cx - 0.3, 0)
        const at = p.t
        p.along((f) => { const a = tip(f); const q = -0.3 + 0.68 * f; return [cx + STONE[0] + Math.cos(a) * q + Math.sin(a) * 0.33, STONE[1] + Math.sin(a) * q - Math.cos(a) * 0.33] }, 0.56, 24)
        const off = p.t
        p.hop(cx + 0.5, 1, 0.22, 0.0)
        p.to(...exitOf(on))
        return { path: p, s: { on: at, off, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const k = l.since(s.on)
        const d = s.off - s.on
        const a = k < d ? tip(k / d) : tip(1 - smooth(ramp01(k, d, d + 0.4))) - wobble(Math.max(0, k - d - 0.3), 1, 3) * 0.13
        const ex = l.at(1e9).x
        if (ex > s.cx + 0.5) fingers(g, pal, s.cx + 0.42, ex, 1.29)
        if (s.cx) fingers(g, pal, -0.5, s.cx - 0.44)
        frame(g, s.cx, 0, 0, () => {
          const f = g.createLinearGradient(-0.4, 0.5, 0.3, 1.5)
          f.addColorStop(0, pal.ochre)
          f.addColorStop(0.5, pal.dark)
          f.addColorStop(1, pal.ink)
          // Its far shoulder is what the slab comes down on.
          curve(g, [[-0.44, 1.46], [-0.46, 0.98], [-0.32, 0.64], [-0.12, 0.5], [0.0, 0.64], [0.14, 0.88], [0.24, 1.12], [0.22, 1.46]], true)
          paint(g, f, pal.ink, 0.045)
          // Somebody has been here and counted something.
          for (let i = 0; i < 9; i++) { const b = 2.6 * Math.sqrt(i + 0.6); const r = 0.05 + b * 0.0125; disc(g, -0.13 + Math.cos(b) * r, 1.02 + Math.sin(b) * r, 0.022); paint(g, pal.white) }
          for (let i = 0; i < 4; i++) line(g, pal.red, 0.03, [-0.3 + i * 0.07, 1.26], [-0.29 + i * 0.07, 1.38])
          frame(g, ...STONE, a, () => {
            curve(g, [[-0.5, -0.05], [-0.36, -0.12], [0.1, -0.13], [0.42, -0.08], [0.5, 0.03], [0.3, 0.11], [-0.14, 0.13], [-0.42, 0.08]], true)
            paint(g, pal.dark, pal.ink, 0.042)
            curve(g, [[-0.4, -0.07], [0, -0.09], [0.36, -0.05]])
            paint(g, null, pal.ochre, 0.03)
            for (const x of [-0.24, -0.08, 0.08]) line(g, pal.red, 0.028, [x, 0.0], [x + 0.05, 0.06])
          })
        })
      },
    }),
    drawn,
    rhino,
    contraption<{ hit: number; x: number }>({
      name: 'the stretched hide',
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const x = n / 2 - 0.5
        const p = new Path()
        p.hop(x, 0.14, 0.34 + n * 0.1, 0.24)
        p.in(x, 0.24, 0.06)
        const hit = p.t
        p.in(x, 0.1, 0.07)
        p.hop(n - 0.56, 0, 0.34 + n * 0.1 + 0.3 / V, 0.3).to(n - 0.5, 0)
        return { path: p, s: { hit, x } }
      },
      draw(l, s) {
        const { g, pal } = l
        const [k, u] = [l.since(s.hit), l.until(s.hit)]
        // As far down as the ball has it, while it has it; and then it shivers.
        const sag = u < 0.06 ? l.at(s.hit - u).y - 0.14 : k < 0.07 ? l.at(s.hit + k).y - 0.14 : -0.04 * Math.cos((k - 0.07) * 22) * Math.exp((0.07 - k) * 6)
        const give = kick(u < 0.12 ? 0.12 - u : k + 0.12, 0.14, 0.42)
        const edge = 0.24 + give * 0.03
        for (const d of [-1, 1]) {
          // Down in the knees for it, and up again with it.
          const x = s.x + d * 0.7
          const hip: Pt = [x + d * give * 0.05, 0.37 + give * 0.06]
          const neck: Pt = [hip[0] - d * 0.01 + d * give * 0.03, hip[1] - 0.19]
          for (const q of [-0.1, 0.1]) limb(g, hip, [x + q, 0.59], 0.13, 0.13, d as 1 | -1, pal.ink, 0.045)
          line(g, pal.ink, 0.06, hip, neck)
          for (const q of [0, 0.05]) limb(g, neck, [s.x + d * (0.44 + q), edge + q * 0.4], 0.15, 0.15, -d as 1 | -1, pal.ink, 0.04)
          disc(g, neck[0] + d * give * 0.01, neck[1] - 0.08, 0.066)
          paint(g, pal.ink)
        }
        curve(g, [[s.x - 0.46, edge], [s.x - 0.2, 0.352 + sag * 0.9], [s.x, 0.393 + sag], [s.x + 0.2, 0.352 + sag * 0.9], [s.x + 0.46, edge]])
        paint(g, null, pal.ink, 0.11)
        paint(g, null, pal.ochre, 0.06)
      },
    }),
    contraption<{ y: number; at: number }>({
      name: 'the fire',
      on: ['DDD', 'DDDD'],
      make(_rng, on) {
        const n = runOf(on)
        const y = n / 2 - 0.35
        const p = new Path(0, -0.5)
        p.ramp(0, y - 0.1, 1.7, 3.2)
        const at = p.t
        p.ramp(0, n - 0.5, 3.2, 1.9)
        return { path: p, s: { y, at } }
      },
      draw(l, s) {
        const { g, pal } = l
        const flare = 1 + 0.55 * kick(l.since(s.at), 0.12, 0.8)
        log(g, pal, [-0.44, s.y + 0.26], [0.3, s.y + 0.36])
        log(g, pal, [0.44, s.y + 0.24], [-0.32, s.y + 0.38])
        flames(g, pal, l.clock, s.y, flare, [pal.red, '#d8621a', '#f3a531'])
      },
      over(l, s) {
        const { g, pal } = l
        const flare = 1 + 0.55 * kick(l.since(s.at), 0.12, 0.8)
        g.globalAlpha *= 0.85
        flames(g, pal, l.clock + 3, s.y + 0.04, flare * 0.62, ['#f3a531', '#ffd98a'])
        g.globalAlpha = 1
        log(g, pal, [-0.42, s.y + 0.4], [0.24, s.y + 0.27])
        log(g, pal, [0.4, s.y + 0.41], [-0.2, s.y + 0.29])
      },
    }),
    contraption<{ at: number[]; x: number[] }>({
      name: 'the bone flute',
      weight: 1.6,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.to(-0.36, 0)
        const t0 = p.t
        p.in(n - 0.64, 0, (n - 0.28) / 1.5)
        const x = Array.from({ length: n * 2 }, (_, i) => -0.12 + i * ((n - 0.76) / (n * 2 - 1)))
        p.to(n - 0.5, 0)
        return { path: p, s: { x, at: x.map((q) => t0 + (q + 0.36) / 1.5) } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        // The wing bone of something that has no more use for it.
        const lift = l.since(s.at[0]) < 1.2 ? Math.sin(l.clock * 9) * 0.004 : 0
        curve(g, [[-0.37, 0.19], [-0.2, 0.22 + lift], [n / 2 - 0.5, 0.21], [n - 0.8, 0.22], [n - 0.63, 0.18], [n - 0.53, 0.25], [n - 0.58, 0.32], [n - 0.53, 0.39], [n - 0.63, 0.45], [n - 0.8, 0.39], [n / 2 - 0.5, 0.37], [-0.2, 0.39], [-0.37, 0.45], [-0.47, 0.4], [-0.42, 0.32], [-0.47, 0.24]], true)
        paint(g, pal.white, pal.ink, 0.042)
        for (let i = 0; i < n * 9; i++) { const x = -0.26 + i * 0.105; if (x < n - 0.78) line(g, pal.ochre, 0.012, [x, 0.355], [x + 0.03, 0.33]) }
        // Every hole it goes over lets out a breath of red earth: the same that they do hands with.
        s.at.forEach((at, i) => {
          const x = s.x[i]
          const k = l.since(at + 0.05)
          oval(g, x, 0.285, 0.05, 0.035)
          paint(g, k < 0.3 ? pal.red : pal.ink)
          if (k > 0.85) return
          for (let q = 0; q < 12; q++) {
            const a = -Math.PI / 2 + Math.sin(q * 12.9 + i * 3.1) * 0.62
            const v = 0.22 + ((q * 37 + i * 11) % 17) / 17 * 0.5
            const f = 1 - (1 - k / 0.85) ** 2.4
            disc(g, x + Math.cos(a) * v * f, 0.2 + Math.sin(a) * v * f, (0.016 + (q % 4) * 0.008) * (1 - (k / 0.85) ** 2))
            paint(g, q % 3 ? pal.red : pal.ochre)
          }
        })
      },
    }),
  ],
  props: [
    { w: 2, h: 2, max: 1, of: 'horses', draw(g, pal, rng) { g.translate(0, 0.3); beast(g, pal, rng, 'horse') } },
    { w: 2, h: 2, max: 1, of: 'stag', draw(g, pal, rng) { g.translate(0, 0.3); beast(g, pal, rng, 'deer') } },
    {
      w: 3, h: 2, max: 1, of: 'stag',
      draw(g, pal, rng) {
        g.translate(0.1, 0.35)
        beast(g, pal, rng, 'deer')
        for (let i = 0; i < 2; i++) {
          const x = 2.15 + i * 0.45
          const [near, far]: [Pt, Pt] = [[x - 0.18, 0.87 - i * 0.12], [x + 0.13, 0.95 - i * 0.12]]
          hunter(g, pal.ink, x, 1.4 - i * 0.12, 0.72, [near, far], 0.3 + i * 0.2, 0.3)
          line(g, pal.ink, 0.03, [x - 0.46, 0.8 - i * 0.12], [x + 0.34, 1.0 - i * 0.12])
          for (const q of [near, far]) { disc(g, ...q, 0.034); paint(g, pal.ink) }
        }
      },
    },
    { w: 1, h: 1, max: 3, draw: (g, pal, rng) => stencil(g, pal, rng, 0.5, 0.54, 1.15, rng.range(-0.5, 0.5)) },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal, rng) {
        for (let i = 0; i < 3; i++) stencil(g, pal, rng, 0.4 + i * 0.6, 0.55 + rng.range(-0.06, 0.06), rng.range(0.8, 1), rng.range(-0.4, 0.4), rng.bool(0.7))
      },
    },
    {
      w: 1, h: 1, max: 1, weight: 0.5,
      draw(g, pal, rng) {
        // A tally, or a map, or neither.
        for (let i = 0; i < 26; i++) {
          const a = i * 0.62
          disc(g, 0.5 + Math.cos(a) * (0.05 + i * 0.014), 0.5 + Math.sin(a) * (0.05 + i * 0.014), 0.032)
          paint(g, rng.bool(0.8) ? pal.red : pal.ink)
        }
      },
    },
    {
      w: 3, h: 2, max: 1,
      draw(g, pal, rng) {
        // The great bull, whose horns were done by somebody else.
        const hide: Pt[] = [[0.12, 1.02], [0.24, 0.8], [0.46, 0.6], [0.66, 0.52], [1.0, 0.36], [1.5, 0.44], [2.2, 0.44], [2.66, 0.56], [2.8, 0.9], [2.62, 1.16], [2.0, 1.22], [1.4, 1.32], [0.98, 1.3], [0.68, 1.12], [0.42, 1.14], [0.18, 1.16]]
        curve(g, hide, true)
        g.globalAlpha = 0.55
        paint(g, pal.white)
        g.globalAlpha = 1
        coal(g, rng, pal.ink, 0.05, hide, true)
        for (const h of [[[0.5, 0.58], [0.62, 0.34], [0.42, 0.2], [0.34, 0.06]], [[0.42, 0.62], [0.36, 0.4], [0.14, 0.34], [0.1, 0.16]]] as Pt[][]) coal(g, rng, pal.ink, 0.055, h)
        coal(g, rng, pal.ink, 0.045, [[0.66, 0.56], [0.82, 0.6], [0.72, 0.7]])
        for (const [x, d] of [[0.98, -0.1], [1.26, 0.08], [2.3, -0.04], [2.62, 0.1]] as const) coal(g, rng, pal.ink, 0.06, [[x, 1.24], [x + d * 0.6, 1.52], [x + d, 1.86]])
        coal(g, rng, pal.ink, 0.045, [[2.78, 0.66], [2.93, 0.98], [2.88, 1.4]])
        disc(g, 0.44, 0.78, 0.035)
        paint(g, pal.ink)
        for (let i = 0; i < 16; i++) { disc(g, 0.26 + rng.next() * 0.62, 0.86 + rng.next() * 0.22, 0.02 + rng.next() * 0.018); paint(g, pal.ink) }
      },
    },
    {
      w: 3, h: 1, max: 1, of: 'bison',
      draw(g, pal, rng) {
        // Two of them, not getting on.
        for (const d of [1, -1]) frame(g, 1.5 - d * 1.42, 0.02, 0, () => {
          const hide: Pt[] = [[0.06, 0.74], [0.02, 0.46], [0.2, 0.24], [0.52, 0.2], [0.8, 0.26], [0.98, 0.24], [1.12, 0.4], [1.24, 0.56], [1.18, 0.68], [0.98, 0.66], [0.8, 0.74], [0.4, 0.8]]
          curve(g, hide, true)
          g.globalAlpha = 0.75
          paint(g, d > 0 ? pal.dark : pal.ochre)
          g.globalAlpha = 1
          coal(g, rng, pal.ink, 0.035, hide, true)
          coal(g, rng, pal.ink, 0.05, [[1.09, 0.34], [1.24, 0.27], [1.27, 0.06]])
          coal(g, rng, pal.ink, 0.045, [[1.01, 0.27], [1.12, 0.19], [1.13, 0.04]])
          coal(g, rng, pal.ink, 0.035, [[0.94, 0.25], [0.83, 0.15], [0.86, 0.25]], true)
          for (const x of [0.18, 0.4, 0.74, 0.92]) coal(g, rng, pal.ink, 0.055, [[x, 0.72], [x + 0.01, 0.94]])
        }, d, 1)
      },
    },
    {
      w: 3, h: 1, max: 1, of: 'stag',
      draw(g, pal, rng) {
        // Five stags, up to the neck in a river that nobody painted.
        for (let i = 0; i < 5; i++) {
          const x = 0.46 + i * 0.56
          const y = [0.06, 0, 0.05, -0.03, 0.03][i]
          const neck: Pt[] = [[x + 0.16, 0.96], [x + 0.06, 0.74 + y], [x - 0.06, 0.6 + y], [x - 0.3, 0.66 + y], [x - 0.3, 0.73 + y], [x - 0.08, 0.76 + y], [x - 0.1, 0.96]]
          curve(g, neck, true)
          g.globalAlpha = 0.8
          paint(g, [pal.dark, pal.ochre, pal.red, pal.dark, pal.ochre][i])
          g.globalAlpha = 1
          coal(g, rng, pal.ink, 0.028, neck)
          coal(g, rng, pal.ink, 0.028, [[x - 0.02, 0.62 + y], [x + 0.06, 0.4 + y], [x - 0.08, 0.16 + y]])
          coal(g, rng, pal.ink, 0.028, [[x + 0.03, 0.62 + y], [x + 0.2, 0.44 + y], [x + 0.16, 0.16 + y]])
          for (const [a, b] of [[0.03, 0.44], [0, 0.3], [0.19, 0.4], [0.2, 0.28]]) coal(g, rng, pal.ink, 0.022, [[x + a, b + y], [x + a - 0.11, b - 0.06 + y]])
        }
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal, rng) {
        // A salmon, going home.
        const skin: Pt[] = [[0.14, 0.5], [0.3, 0.36], [0.72, 0.24], [1.2, 0.3], [1.6, 0.46], [1.86, 0.26], [1.8, 0.52], [1.88, 0.78], [1.6, 0.6], [1.18, 0.74], [0.7, 0.78], [0.3, 0.64], [0.16, 0.6], [0.26, 0.54]]
        curve(g, skin, true)
        g.globalAlpha = 0.8
        paint(g, pal.red)
        g.globalAlpha = 1
        coal(g, rng, pal.ink, 0.035, skin, true)
        coal(g, rng, pal.ink, 0.03, [[0.5, 0.32], [0.58, 0.5], [0.5, 0.7]])
        coal(g, rng, pal.ink, 0.03, [[0.8, 0.26], [0.92, 0.1], [1.12, 0.26]])
        disc(g, 0.34, 0.46, 0.028)
        paint(g, pal.ink)
        for (let i = 0; i < 9; i++) { disc(g, 0.72 + (i % 5) * 0.17, 0.42 + (i > 4 ? 0.16 : 0) + rng.range(-0.02, 0.02), 0.022); paint(g, pal.white) }
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal, rng) {
        // Somebody's sign, and nobody knows whose: squares, in three colours, on a stalk.
        for (const [x, n] of [[0.18, 3], [1.18, 2]] as const) {
          for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { rect(g, x + i * 0.23, 0.1 + j * 0.23, 0.21, 0.21, [pal.red, pal.ochre, pal.dark, pal.white][(i * 2 + j * 3 + n) % 4]); coal(g, rng, pal.ink, 0.018, [[x + i * 0.23, 0.1 + j * 0.23], [x + i * 0.23 + 0.21, 0.1 + j * 0.23], [x + i * 0.23 + 0.21, 0.31 + j * 0.23]]) }
          coal(g, rng, pal.ink, 0.04, [[x + n * 0.115, 0.8], [x + n * 0.115 + 0.02, 0.96]])
        }
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal, rng) {
        // A bird on a stick, and the man it belongs to, who is falling over.
        coal(g, rng, pal.ink, 0.045, [[0.22, 1.92], [0.24, 1.4], [0.22, 0.98]])
        const bird: Pt[] = [[-0.02, 0.7], [0.08, 0.6], [0.18, 0.62], [0.24, 0.74], [0.38, 0.8], [0.5, 0.98], [0.32, 0.98], [0.14, 0.96], [0.08, 0.8]]
        curve(g, bird, true)
        paint(g, pal.ochre)
        coal(g, rng, pal.ink, 0.03, bird, true)
        const hip: Pt = [0.74, 1.42]
        const neck: Pt = [0.52, 0.62]
        coal(g, rng, pal.ink, 0.055, [hip, neck])
        for (const [a, b] of [[[0.6, 1.66], [0.72, 1.92]], [[0.84, 1.66], [0.94, 1.88]]] as [Pt, Pt][]) coal(g, rng, pal.ink, 0.045, [hip, a, b])
        for (const [a, b] of [[[0.74, 0.62], [0.95, 0.7]], [[0.62, 0.9], [0.84, 0.96]]] as [Pt, Pt][]) { coal(g, rng, pal.ink, 0.04, [neck, a, b]); for (const d of [-0.05, 0.05]) coal(g, rng, pal.ink, 0.02, [b, [b[0] + 0.05, b[1] + d]]) }
        curve(g, [[0.5, 0.62], [0.4, 0.5], [0.44, 0.36], [0.56, 0.36], [0.72, 0.3], [0.6, 0.48], [0.58, 0.6]], true)
        paint(g, pal.ink)
      },
    },
    {
      w: 1, h: 1, max: 1,
      draw(g, pal, rng) {
        // An owl, done with one finger while the wall was soft.
        curve(g, [[0.3, 0.26], [0.3, 0.06], [0.42, 0.16], [0.58, 0.16], [0.7, 0.06], [0.7, 0.26], [0.78, 0.56], [0.68, 0.88], [0.5, 0.94], [0.32, 0.88], [0.22, 0.56]], true)
        g.globalAlpha = 0.3
        paint(g, pal.dark)
        g.globalAlpha = 1
        paint(g, null, pal.white, 0.045)
        for (const x of [0.41, 0.59]) { disc(g, x, 0.31, 0.055); paint(g, null, pal.white, 0.03) }
        line(g, pal.white, 0.03, [0.5, 0.34], [0.5, 0.42])
        for (let i = 0; i < 5; i++) line(g, pal.white, 0.03, [0.34 + i * 0.08, 0.52 + rng.next() * 0.04], [0.34 + i * 0.08, 0.78 + rng.next() * 0.06])
      },
    },
  ],
}

/** Where the stone is balanced, and how far over it has gone. */
const STONE: Pt = [-0.06, 0.38]
const tip = (f: number): number => -0.04 + 0.98 * smooth(ramp01(f, 0.18, 1))
/** A log, sawn off at the end that is nearer. */
function log(g: G, pal: Pal, a: Pt, b: Pt): void {
  line(g, pal.ink, 0.085, a, b)
  disc(g, ...a, 0.03)
  paint(g, pal.ochre)
}
function flames(g: G, _pal: Pal, t: number, y: number, s: number, inks: string[]): void {
  inks.forEach((ink, n) => {
    const w = (0.38 - n * 0.09) * (0.8 + s * 0.2)
    const h = (0.85 - n * 0.2) * s
    const pts: Pt[] = [[0, y + 0.36], [-w * 0.8, y + 0.31]]
    for (let i = 1; i < 8; i++) {
      const f = i / 8
      const tall = i % 2 ? 1 : 0.5
      pts.push([-w + 2 * w * f + Math.sin(t * 7 + i * 1.7 + n) * 0.04, y + 0.3 - h * tall * Math.sin(f * Math.PI) * (0.85 + 0.2 * Math.sin(t * 11 + i * 2.3 + n * 2))])
    }
    pts.push([w * 0.8, y + 0.31])
    curve(g, pts, true)
    paint(g, ink)
  })
}
