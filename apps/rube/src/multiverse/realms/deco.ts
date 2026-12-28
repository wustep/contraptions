import { H, W } from '../atlas'
import { person, stride, type Build } from '../figures'
import { BALL, Path, TAU, V, contraption, curve, elbow, even, exitOf, frame, glass, kick, line, oval, paint, poly, ramp01, rect, round, row, runOf, sliver, smooth, wobble, type G, type Live, type Pal, type Pt, type Realm } from '../kit'
import { DOWN, UP, dot, ferry, rail, shape, stage, stepAt, stripe, track, trip, wash, type Pen } from '../rides'

// Stepped setbacks, fluted brass and the light from the lobby at night.
const brass: Pen = (g, p) => {
  stripe(g, p.ink, 0.36)
  stripe(g, p.pale, 0.314)
  stripe(g, p.a, 0.028)
}
function fan(g: G, p: Pal, x: number, y: number, r: number, open: number): void {
  frame(g, x, y, 0, () => {
    for (let i = -6; i <= 6; i++) frame(g, 0, 0, i * open / 6, () => {
      const h = 1 - Math.abs(i) * 0.028
      shape(g, i % 2 ? p.a : p.b, [0, 0], [-0.12, -h], [0.12, -h])
      line(g, p.ink, 0.018, [0, 0], [-0.12, -h], [0.12, -h], [0, 0])
      line(g, p.ink, 0.016, [0, -0.48], [0, -h + 0.12])
    })
    dot(g, 0, 0, 0.13, p.c, p.ink, 0.028)
  }, r)
}
function cab(g: G, p: Pal, x: number, y: number, r: number): void {
  frame(g, x, y, 0, () => {
    for (let i = 0; i < 3; i++) rect(g, -0.44 + 0.087 * i, -0.34 - i * 0.092, 0.88 - i * 0.174, 0.68 + i * 0.184, p.pale, p.ink, 0.036)
    for (const d of [-1, 1]) rect(g, d * 0.28 - 0.034, -0.39, 0.068, 0.78, p.a)
    dot(g, 0, 0, 0.248, p.b, p.ink)
  }, r)
}
/** `lit` says who is still at the office. */
function tower(g: G, p: Pal, x: number, y: number, h: number, lit: number): void {
  for (let i = 0; i < 4; i++) {
    const a = y - h + i * 0.16
    const w = 0.12 + i * 0.095
    rect(g, x - w, a, 2 * w, y - a, p.pale, p.ink, 0.016)
    for (const d of [-1, 1]) rect(g, x + d * (w - 0.036), a + 0.07, 0.015, y - a - 0.1, p.a)
  }
  for (let j = 0; j < 3; j++) for (let i = 0; i < (h - 0.7) * 6; i++) rect(g, x + (j - 1) * 0.18 - 0.047, y - 0.21 - i / 6, 0.094, 0.097, Math.sin(i * 4 + j * 7 + lit) > 0.21 ? p.ink : p.b)
}

/* ------------------------------------------------------------------ the great one */

const BAR = { top: 0.4, man: 1.3, glass: 2.5, end: 3.5, drop: 1.36 }
/** The shaker's place, `t` seconds after there is a ball in it: x, y, how far it is tipped over and how open it is. */
function shaken(t: number): [number, number, number, number] {
  const keys: [number, number, number, number, number][] = [
    [0, 0.72, 0, -1.5, 1], [0.08, 0.74, 0, -1.4, 0.4], [0.3, 1.82, -0.7, 0.45, 0], [0.96, 1.82, -0.7, 0.45, 0], [1.16, 2.18, -0.86, 1.7, 0.3], [1.28, 2.22, -0.84, 2.1, 1], [1.46, 2.22, -0.84, 2.1, 1], [1.86, 0.72, 0, -1.5, 1], [2, 0.72, 0, -1.5, 1],
  ]
  let i = 0
  while (i < keys.length - 2 && t >= keys[i + 1][0]) i++
  const f = smooth(ramp01(t, keys[i][0], keys[i + 1][0]))
  const [x, y, a, open] = [1, 2, 3, 4].map((k) => keys[i][k] + (keys[i + 1][k] - keys[i][k]) * f)
  const s = t > 0.3 && t < 0.96 ? Math.sin(((t - 0.3) / 0.66) * TAU * 3.5) * Math.sin((Math.PI * (t - 0.3)) / 0.66) ** 0.5 : 0
  return [x + 0.09 * s, y - 0.15 * s, a, open]
}
/** Shaken. It goes down the bar in a coupe, and stops when the coupe does not. */
const cocktail = contraption<{ on: number; land: number; stop: number }>({
  name: 'the cocktail', on: ['RRRRRR'], big: true, firm: true,
  clear: () => [...row(3, -1, 1), ...row(4, 1, 1)],
  make(_rng, on) {
    const path = new Path().to(0.72, 0)
    const start = path.t
    for (let i = 1; i <= 60; i++) {
      const [x, y] = shaken((i / 60) * 1.28)
      path.hide(x, y, 1.28 / 60)
    }
    path.hide(BAR.glass - 0.08, -0.62, 0.05).in(BAR.glass, -0.24, 0.17, 'in')
    const land = path.t
    path.wait(0.06).in(BAR.end, -0.24, 0.62, 'inout')
    const stop = path.t
    path.hop(BAR.end + 0.52, 0, 0.3, 0.16).to(...exitOf(on))
    return { path, s: { on: start, land, stop } }
  },
  draw(l, { on, land, stop }) {
    const { g, pal: p } = l
    rail(l, brass, [-0.5, 0], [0.42, 0])
    rail(l, brass, [3.84, 0], [4.5, 0])
    const t = l.since(on)
    const [sx, sy, sa, open] = shaken(t)
    const busy = t > 0.3 && t < 0.96 ? Math.sin(((t - 0.3) / 0.66) * TAU * 3.5) : 0
    const lean = 0.09 * (sx - BAR.man)
    // He is behind the bar, and his hands are not.
    frame(g, BAR.man + lean, 0.012 * busy, 0, () => {
      poly(g, [[-0.32, 0.45], [-0.3, -0.42], [-0.19, -0.56], [0.19, -0.56], [0.3, -0.42], [0.32, 0.45]])
      paint(g, p.ink)
      shape(g, p.pale, [-0.09, -0.56], [0.09, -0.56], [0, -0.18])
      for (const s of [-1, 1]) shape(g, p.c, [0, -0.5], [s * 0.12, -0.57], [s * 0.12, -0.43])
      dot(g, 0, -0.8, 0.19, p.a, p.ink, 0.034)
      g.beginPath()
      g.arc(0, -0.8, 0.19, Math.PI * 1.04, -Math.PI * 0.04)
      g.quadraticCurveTo(0.02, -0.98, -0.186, -0.825)
      paint(g, p.pale, p.ink, 0.034)
      for (const s of [-1, 1]) line(g, p.pale, 0.036, [0, -0.72], [s * 0.08, -0.735])
    })
    rect(g, 0.98, BAR.top, 2.78, 1.05, p.pale, p.ink, 0.036)
    for (let i = 0; i < 9; i++) rect(g, 1.17 + i * 0.28, BAR.top + 0.24, 0.12, 0.66, i % 2 ? p.a : p.b)
    rect(g, 0.88, BAR.top, 2.98, 0.13, p.a, p.ink, 0.032)
    const s = l.since(land)
    const d = stop - land
    const x = s < d ? l.at(land + s).x : BAR.end - (BAR.end - BAR.glass) * smooth(ramp01(s, d + 0.34, 1.72))
    frame(g, x, BAR.top, 0.09 * wobble(Math.max(0, s - d), 0.4, 2), () => coupe(g, p, 0.6))
    const grip = (o: number, side: number): Pt => [sx - Math.sin(sa) * o + Math.cos(sa) * side, sy + Math.cos(sa) * o + Math.sin(sa) * side]
    // One hand is for the tin, and the other is for the lid.
    frame(g, sx, sy, sa, () => {
      poly(g, [[-0.23, -0.22], [0.23, -0.22], [0.16, 0.34], [-0.16, 0.34]])
      paint(g, p.a, p.ink, 0.036)
      line(g, p.ink, 0.03, [-0.21, -0.06], [0.21, -0.06])
      line(g, p.ink, 0.03, [-0.17, 0.24], [0.17, 0.24])
      frame(g, 0.4 * open, -0.22 + 0.16 * open, 0.5 * open, () => {
        poly(g, [[-0.23, 0], [0.23, 0], [0.12, -0.18], [0.06, -0.18], [0.06, -0.27], [-0.06, -0.27], [-0.06, -0.18], [-0.12, -0.18]])
        paint(g, p.a, p.ink, 0.036)
      })
    })
    for (const [h, a] of [[-1, grip(0.22, -0.02)], [1, grip(-0.36 + 0.16 * open, 0.46 * open)]] as [1 | -1, Pt][]) {
      const from: Pt = [BAR.man + lean + h * 0.25, -0.42]
      const mid = elbow(from, a, 0.42, 0.42, h)
      line(g, p.pale, 0.19, from, mid, a)
      line(g, p.ink, 0.13, from, mid, a)
      dot(g, ...a, 0.075, p.a, p.ink, 0.026)
    }
  },
})
/** A saucer on a stalk, standing on 0: so high, with a ball's worth of room in the top of it. */
function coupe(g: G, p: Pal, h: number, r = 0.3): void {
  line(g, p.ink, 0.04, [0, -0.02], [0, -h + 0.17])
  line(g, p.ink, 0.05, [-r * 0.55, -0.025], [r * 0.55, -0.025])
  curve(g, [[-r, -h], [-r * 0.78, -h + 0.1], [-r * 0.3, -h + 0.18], [r * 0.3, -h + 0.18], [r * 0.78, -h + 0.1], [r, -h]])
  g.closePath()
  paint(g, p.b, p.ink, 0.03)
}

/* ------------------------------------------------------------------ along */

const KEYS = { by: 0.13, n: 6 }
/** Dear Sir. We thank you for yours of the ninth. The ball goes along by a letter at a time, and comes back by the line. */
const typewriter = contraption<{ on: number; off: number }>({
  name: 'the typewriter', on: ['RRR', 'RRRR'], weight: 1.8, legs: true,
  clear: (on) => row(runOf(on), 1),
  make(_rng, on) {
    const far = runOf(on) - 1.24
    const path = new Path().to(-0.08, 0).in(0.12, 0, 0.4 / V, 'out')
    const start = path.t
    const n = KEYS.n
    for (let i = 0; i < n; i++) path.wait(KEYS.by * 0.35).in(0.12 + (far * (i + 1)) / n, 0, KEYS.by * 0.65, 'out')
    const off = path.t
    path.in(far + 0.32, 0, 0.4 / V, 'in').to(...exitOf(on))
    return { path, s: { on: start, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p, n } = l
    const t = l.since(on)
    const d = off - on
    const mid = (n - 1) / 2
    const x = t < d ? l.at(on + t).x : 0.12 + (n - 1.24) * (1 - smooth(ramp01(t, d + 0.14, Math.min(l.T - 0.12, d + 0.6))))
    const beat = t < d ? Math.floor(t / KEYS.by) : -1
    const hit = t < d ? 1 - smooth(ramp01(t - beat * KEYS.by, 0.045, 0.115)) : 0
    rail(l, brass, [-0.5, 0], [-0.3, 0])
    rail(l, brass, [n - 0.7, 0], [n - 0.5, 0])
    frame(g, mid, 0, 0, () => {
      // Stepped, as they all were, and as black as they all were.
      poly(g, [[-0.5, 0.56], [0.5, 0.56], [0.5, 0.7], [0.62, 0.7], [0.62, 0.86], [0.74, 0.86], [0.74, 1.45], [-0.74, 1.45], [-0.74, 0.86], [-0.62, 0.86], [-0.62, 0.7], [-0.5, 0.7]])
      paint(g, p.pale, p.ink, 0.036)
      g.beginPath()
      g.arc(0, 0.86, 0.26, Math.PI, 0)
      g.closePath()
      paint(g, p.b, p.ink, 0.028)
      // One of the hammers is up at any letter; not the same one twice.
      const lean = [-0.5, 0.3, -0.16, 0.56, 0.1, -0.36][Math.max(0, beat) % 6]
      for (let i = -2; i <= 2; i++) line(g, p.a, 0.026, [i * 0.03, 0.85], [i * 0.1, 0.65 + Math.abs(i) * 0.03])
      if (hit > 0.05) line(g, p.ink, 0.05, [lean * 0.12, 0.84], [lean * 0.4 * (1 - hit), 0.84 - 0.36 * hit])
      for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) {
        const k = (i + j * 6) % 7 === (beat * 3) % 7 && beat >= 0 ? hit : 0
        dot(g, (i - 2.5) * 0.21 + (j - 1) * 0.05, 1.0 + j * 0.16 + 0.035 * k, 0.062, p.a, p.ink, 0.022)
      }
    })
    frame(g, x, 0, 0, () => {
      // The page goes with the roller, and the ball sits against it.
      rect(g, -0.31, -0.45, 0.62, 0.72, p.ink)
      for (let i = 0; i < 2; i++) line(g, p.a, 0.034, [-0.22, -0.34 + i * 0.1], [i ? 0.06 : 0.22, -0.34 + i * 0.1])
      round(g, -0.44, 0.21, 0.88, 0.2, 0.05)
      paint(g, p.b, p.ink, 0.034)
      for (const s of [-1, 1]) rect(g, s * 0.49 - 0.05, 0.24, 0.1, 0.14, p.a, p.ink, 0.028)
      rect(g, -0.4, 0.43, 0.8, 0.08, p.a, p.ink, 0.026)
    })
  },
})

/** The dial over a run of so many cells: how far round it the hand has the ball, and for how long. */
const dial = (n: number) => { const half = n > 2 ? 1 : 0.62; return { x: (n - 1) / 2, half, y: 0.24, r: Math.hypot(half, 0.24), dur: n > 2 ? 0.84 : 0.66 } }
/** Where the hand points, from the ground floor to the top. */
const dialled = (half: number, f: number): number => { const a = Math.atan2(0.24, half); return Math.PI + a + (Math.PI - 2 * a) * f }
/** The hand over the lift door. It is the lift that goes to the fifth floor; this only says so. */
const indicator = contraption<{ on: number }>({
  name: 'the floor indicator', on: ['RRR', 'RRRR'], weight: 1.8,
  clear: (on) => row(runOf(on), -1),
  make(_rng, on) {
    const { x, y, r, half, dur } = dial(runOf(on))
    const path = new Path().to(x - half - 0.12, 0).in(x - half, 0, 0.24 / V, 'out')
    const start = path.t
    path.along((f) => { const a = dialled(half, smooth(f)); return [x + r * Math.cos(a), y + r * Math.sin(a)] }, dur, 44)
    path.in(x + half + 0.2, 0, 0.4 / V, 'in').to(...exitOf(on))
    return { path, s: { on: start } }
  },
  draw(l, { on }) {
    const { g, pal: p, n } = l
    const { x, y, r, half, dur } = dial(n)
    rail(l, brass, [-0.5, 0], [x - half - 0.24, 0])
    rail(l, brass, [x + half + 0.24, 0], [n - 0.5, 0])
    const t = l.since(on)
    const f = t < dur ? smooth(t / dur) : 1 - smooth(ramp01(t, dur + 0.1, Math.min(l.T - 0.04, dur + 0.75)))
    const face = r - 0.27
    frame(g, x, y, 0, () => {
      rect(g, -face - 0.1, 0, 2 * face + 0.2, 0.09, p.a, p.ink, 0.03)
      rect(g, -face + 0.14, 0.09, 2 * face - 0.28, 0.09, p.a, p.ink, 0.03)
      g.beginPath()
      g.arc(0, 0, face, Math.PI, 0)
      g.closePath()
      paint(g, p.pale, p.ink, 0.04)
      for (let i = 0; i < 9; i++) frame(g, 0, 0, (i - 4) * 0.35, () => shape(g, i % 2 ? p.b : p.a, [0, -face * 0.34], [-face * 0.1, -face + 0.1], [face * 0.1, -face + 0.1]))
      frame(g, 0, 0, dialled(half, f), () => {
        const tip = r - 0.32
        line(g, p.ink, 0.06, [0, 0], [r - 0.24, 0])
        poly(g, [[0.12, -0.075], [tip, -0.025], [tip, 0.025], [0.12, 0.075]])
        paint(g, p.c, p.ink, 0.024)
        // It holds what it is pointing at.
        g.beginPath()
        g.arc(r, 0, 0.235, Math.PI * 0.44, Math.PI * 1.56)
        paint(g, null, p.ink, 0.055)
      })
      g.beginPath()
      g.arc(0, 0, face * 0.24, Math.PI, 0)
      g.closePath()
      paint(g, p.c, p.ink, 0.034)
    })
  },
})

/** Rien ne va plus. */
const croupier = contraption<{ on: number; off: number }>({
  name: 'the croupier', on: ['RRR', 'RRRR'], weight: 1.8,
  clear: (on) => row(2, -1, runOf(on) - 2),
  make(_rng, on) {
    const path = new Path().to(0.02, 0)
    const start = path.t
    const far = runOf(on) - 1.05
    path.wait(0.1).in(far, 0, 0.3 + 0.18 * far, 'inout')
    const off = path.t
    path.in(far + 0.2, 0, 0.4 / V, 'in').to(...exitOf(on))
    return { path, s: { on: start, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const d = off - on
    const far = l.n - 1.05
    const x = t < d ? l.at(on + t).x : far
    // He draws it in, and reaches over it for the next.
    const f = t < d ? 0 : smooth(ramp01(t, d + 0.02, Math.min(l.T - 0.1, d + 0.62)))
    const rake: Pt = [x - 0.27 - far * f, 0.02 - 0.3 * Math.sin(Math.PI * f)]
    const reach = 1 - ramp01(rake[0], -0.25, far - 0.27)
    rail(l, brass, [-0.5, 0], [-0.36, 0])
    rail(l, brass, [far + 0.41, 0], [far + 0.55, 0])
    frame(g, far + 0.07 - 0.2 * reach, 0, -0.28 * reach, () => {
      poly(g, [[-0.27, 0.3], [-0.27, -0.42], [-0.17, -0.55], [0.17, -0.55], [0.27, -0.42], [0.27, 0.3]])
      paint(g, p.pale, p.ink, 0.036)
      shape(g, p.ink, [-0.11, -0.55], [0.11, -0.55], [0, -0.12])
      for (const s of [-1, 1]) shape(g, p.c, [0, -0.49], [s * 0.1, -0.55], [s * 0.1, -0.42])
      dot(g, 0, -0.76, 0.17, p.a, p.ink, 0.034)
      // An eyeshade, for the look of the thing.
      g.beginPath()
      g.arc(0, -0.78, 0.175, Math.PI, 0)
      paint(g, p.pale, p.ink, 0.034)
      shape(g, p.b, [0.16, -0.8], [-0.17, -0.82], [-0.34, -0.72], [-0.1, -0.74])
      line(g, p.ink, 0.024, [0.16, -0.8], [-0.17, -0.82], [-0.34, -0.72], [-0.1, -0.74], [0.16, -0.8])
    })
    rect(g, -0.26, 0.24, far + 0.57, 0.24, p.b, p.ink, 0.034)
    rect(g, -0.36, 0.2, far + 0.77, 0.1, p.a, p.ink, 0.034)
  },
  over(l, { on, off }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const d = off - on
    const far = l.n - 1.05
    const x = t < d ? l.at(on + t).x : far
    const f = t < d ? 0 : smooth(ramp01(t, d + 0.02, Math.min(l.T - 0.1, d + 0.62)))
    const rake: Pt = [x - 0.27 - far * f, 0.02 - 0.3 * Math.sin(Math.PI * f)]
    const reach = 1 - ramp01(rake[0], -0.25, far - 0.27)
    const from: Pt = [far - 0.05 - 0.32 * reach, -0.36]
    const long = 0.36 + 0.18 * far
    const grip: Pt = [rake[0] + long + 0.32 * reach * (far - 0.5), rake[1] - 0.24 - 0.06 * reach]
    line(g, p.ink, 0.06, [rake[0], rake[1] - 0.12], [grip[0] + 0.1, grip[1] - 0.02])
    line(g, p.ink, 0.12, [rake[0], rake[1] - 0.2], [rake[0], rake[1] + 0.14])
    line(g, p.a, 0.06, [rake[0], rake[1] - 0.18], [rake[0], rake[1] + 0.12])
    const mid = elbow(from, grip, 0.36, 0.36, far > 1 ? 1 : -1)
    line(g, p.ink, 0.18, from, mid, grip)
    line(g, p.pale, 0.115, from, mid, grip)
    dot(g, ...grip, 0.075, p.a, p.ink, 0.026)
  },
})

/** Say when. */
const syphon = contraption<{ x: number; on: number; go: number }>({
  name: 'the soda syphon', on: ['RRR', 'RRRR'], weight: 1.8,
  make(_rng, on) {
    // Where the nozzle is.
    const x = (runOf(on) - 2) / 2 + 0.32
    const path = new Path().to(x + 0.06, 0).in(x + 0.23, 0, 0.34 / V, 'out')
    const start = path.t
    path.wait(0.14)
    const go = path.t
    path.in(x + 0.63, 0, 0.36, 'in').to(...exitOf(on), 1.9)
    return { path, s: { x, on: start, go } }
  },
  draw(l, { x, on, go }) {
    const { g, pal: p, n } = l
    rail(l, brass, [-0.5, 0], [n - 0.5, 0])
    const t = l.since(go)
    const press = smooth(ramp01(l.since(on), 0.02, 0.14)) * (1 - smooth(ramp01(t, 0.44, 0.6)))
    frame(g, x - 0.42, 0, 0, () => {
      curve(g, [[-0.27, 0.46], [-0.27, 0.06], [-0.2, -0.09], [-0.09, -0.17], [0.09, -0.17], [0.2, -0.09], [0.27, 0.06], [0.27, 0.46]])
      g.closePath()
      paint(g, p.b, p.ink, 0.036)
      for (const s of [-1, 1]) for (const u of [-0.2, 0, 0.2]) line(g, p.a, 0.03, [u - s * 0.09, 0.09], [u + s * 0.09, 0.35])
      rect(g, -0.27, 0.35, 0.54, 0.11, p.a, p.ink, 0.03)
      rect(g, -0.27, 0.03, 0.54, 0.06, p.a, p.ink, 0.026)
      for (const [ink, w] of [[p.ink, 0.13], [p.a, 0.065]] as const) { curve(g, [[0.04, -0.25], [0.24, -0.24], [0.29, -0.06], [0.42, 0]]); paint(g, null, ink, w) }
      frame(g, 0.06, -0.34, -0.34 * press, () => line(g, p.ink, 0.07, [0, 0], [-0.4, -0.06]))
      rect(g, -0.11, -0.35, 0.22, 0.2, p.a, p.ink, 0.03)
    })
    // It is behind the ball for as long as the handle is down, and then it is only wet.
    if (t < 0 || t > 0.66) return
    const run = 0.46
    const reach = (at: number) => l.at(go + at).x - BALL - x
    const head = t < run ? reach(t) : reach(run) + 1.2 * (t - run)
    const tail = t < run ? 0 : (reach(run) + 0.24) * ramp01(t, run, 0.66)
    if (head - tail < 0.14) return
    const drop = (f: number) => (t < run ? 0 : 5 * (t - run) ** 2 * (0.4 + f))
    const near: Pt[] = []
    const far: Pt[] = []
    for (let i = 0; i <= 10; i++) {
      const u = tail + ((head - tail) * i) / 10
      const w = 0.035 + 0.07 * Math.min(1, u / 0.7) + 0.014 * Math.sin(u * 22 - l.clock * 40)
      near.push([x + u, drop(i / 10) - w])
      far.push([x + u, drop(i / 10) + w])
    }
    poly(g, [...near, ...far.reverse()])
    paint(g, p.ink)
  },
})

const TILL = { x: 0.22, out: 0.72, wait: 0.2, slide: 0.24 }
/** It is the bell that people come in for. */
const till = contraption<{ x: number; on: number }>({
  name: 'the cash register', on: ['RRR', 'RRRR'], weight: 2,
  clear: (on) => [[runOf(on) - 2, -1]],
  make(_rng, on) {
    const x = TILL.x + (runOf(on) - 2) * 0.8
    const path = new Path().to(x, 0)
    const start = path.t
    // Rung up; then the drawer stops, and what is in the drawer does not.
    path.wait(TILL.wait).in(x + TILL.out, 0, TILL.slide, 'inout').hop(x + TILL.out + 0.5, 0, 0.29, 0.13).to(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x }) {
    const { g, pal: p, n } = l
    rail(l, brass, [-0.5, 0], [x - 0.44, 0])
    rail(l, brass, [x + 1.1, 0], [n - 0.5, 0])
    rect(g, x - 0.5, 0.36, 1.0, 0.11, p.a, p.ink, 0.032)
  },
  over(l, { x, on }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const ring = smooth(ramp01(t, 0.1, 0.2)) * (1 - smooth(ramp01(t, 0.86, 1.02)))
    const out = drawer(l, on)
    rect(g, x - 0.3 + out, 0.05, 0.66, 0.27, p.a, p.ink, 0.032)
    dot(g, x + 0.28 + out, 0.18, 0.035, p.ink)
    frame(g, x, 0, 0, () => {
      // The price of it, which goes up.
      const y = -0.69 - 0.38 * ring
      rect(g, -0.17, y, 0.34, 0.3, p.ink, p.ink, 0.03)
      frame(g, 0, y + 0.14, 0, () => {
        line(g, p.pale, 0.04, [-0.07, -0.075], [-0.07, 0.075])
        oval(g, 0.05, 0, 0.05, 0.075)
        paint(g, null, p.pale, 0.04)
      })
      poly(g, [[-0.44, 0.36], [-0.44, -0.24], [-0.36, -0.24], [-0.36, -0.46], [-0.26, -0.46], [-0.26, -0.72], [0.26, -0.72], [0.26, -0.46], [0.36, -0.46], [0.36, -0.24], [0.44, -0.24], [0.44, -0.04], [0.3, -0.04], [0.3, 0.36]])
      paint(g, p.b, p.ink, 0.036)
      rect(g, -0.17, -0.63, 0.34, 0.09, p.a, p.ink, 0.024)
      const press = kick(t - 0.02, 0.06, 0.16)
      for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) dot(g, (i - 1.5) * 0.17, -0.34 + j * 0.15 + (j === 1 && i === 2 ? 0.05 * press : 0), 0.055, p.a, p.ink, 0.022)
    })
  },
})
/** How far out the drawer is: as far as the ball, until it stops. */
function drawer(l: Live, on: number): number {
  const t = l.since(on)
  const shut = TILL.wait + TILL.slide
  return t < shut ? l.at(on + t).x - l.at(on).x : TILL.out * (1 - smooth(ramp01(t, shut + 0.26, shut + 0.52))) + 0.03 * wobble(t - shut, 0.2, 2)
}

/* ------------------------------------------------------------------ up a step */

const SERVICE: (p: Pal) => Build = (p) => ({ h: 0.99, skin: p.ink, limb: 0.075, cloth: p.c, trunk: 0.21, head: 0.1 })
/** One hand, and never a glance at it. */
const waiter = contraption<{ x: number; on: number }>({
  name: 'the waiter', on: UP, weight: 2,
  clear: (on) => [[stepAt(on) + 1, 0]],
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().to(x - 0.16, 0).in(x, 0, 0.32 / V, 'out').wait(0.06)
    const start = path.t
    path.along((f) => tray(x, smooth(f)), 0.54, 26)
    path.wait(0.04).in(x + 0.3, -1, 0.6 / V, 'in').to(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p } = l
    rail(l, brass, [-0.5, 0], [x - 0.4, 0])
    rail(l, brass, [x + 0.38, -1], [l.at(1e9).x, -1])
    const t = l.since(on)
    const f = t < 0.54 ? smooth(t / 0.54) : 1 - smooth(ramp01(t, 0.84, Math.min(l.T - 0.36, 1.4)))
    // It comes back by way of his waistcoat, because by then there is another one coming.
    const [tx, ty] = t < 0.54 ? tray(x, f) : [x + 0.24 * Math.sin(Math.PI * f), -f]
    const tip = 0.16 * (smooth(ramp01(t, 0.5, 0.62)) - smooth(ramp01(t, 0.86, 1)))
    const lean = 0.62 * (1 - smooth(Math.min(1, f * 1.3)))
    const hip: Pt = [x + 0.7 + 0.1 * lean, -0.03 + 0.17 * lean]
    const palm: Pt = [tx + 0.12, ty + BALL + 0.08]
    line(g, p.ink, 0.06, [x + 0.34, 0.46], [x + 1.12, 0.46])
    person(g, SERVICE(p), { hip, lean, face: -1, hands: [palm, [hip[0] + 0.02, hip[1] - 0.14]], feet: [[x + 0.62, 0.42], [x + 0.86, 0.42]] }, ([nx, ny], [hx, hy], r) => {
      shape(g, p.a, [hip[0] - 0.12, hip[1] + 0.02], [hip[0] + 0.14, hip[1] - 0.02], [hip[0] + 0.24, hip[1] + 0.3], [hip[0] + 0.05, hip[1] + 0.16])
      dot(g, hx, hy, r, p.a, p.ink, 0.03)
      g.beginPath()
      g.arc(hx, hy, r, -Math.PI * 0.86, Math.PI * 0.12)
      paint(g, p.pale, p.ink, 0.03)
      for (const s of [-1, 1]) shape(g, p.ink, [nx - 0.05, ny + 0.02], [nx - 0.05 + s * 0.08, ny - 0.04], [nx - 0.05 + s * 0.08, ny + 0.08])
    })
    frame(g, tx, ty + BALL + 0.03, tip, () => {
      round(g, -0.36, -0.03, 0.72, 0.075, 0.03)
      paint(g, p.a, p.ink, 0.03)
    })
  },
})
/** From hip height out to one side, to over his head. */
const tray = (x: number, f: number): Pt => [x - 0.09 * Math.sin(Math.PI * f), -f]

/** It has been on ice since noon, and it was shaken on the way up. */
const champagne = contraption<{ x: number; on: number; pop: number }>({
  name: 'the champagne', on: UP, weight: 1.8, legs: true,
  clear: (on) => [[stepAt(on), 1]],
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().to(x - 0.16, 0).in(x, 0, 0.32 / V, 'out')
    const start = path.t
    path.wait(0.34)
    const pop = path.t
    path.hop(x + 0.44, -1, 0.5, 0.42).to(...exitOf(on))
    return { path, s: { x, on: start, pop } }
  },
  draw(l, { x, on, pop }) {
    const { g, pal: p } = l
    rail(l, brass, [-0.5, 0], [x - 0.34, 0])
    rail(l, brass, [x + 0.34, -1], [l.at(1e9).x, -1])
    const t = l.since(on)
    const d = pop - on
    const press = t < d ? ramp01(t, 0.04, d) : 0
    const s = l.since(pop)
    const jolt = 0.07 * kick(s, 0.04, 0.3)
    frame(g, x + 0.03 * press * Math.sin(t * 58), jolt, 0, () => {
      // It comes up after the ball, and thinks better of it.
      const head = smooth(ramp01(s, 0.02, 0.16)) * (1 - smooth(ramp01(s, 0.34, 0.8)))
      if (head > 0.02) {
        curve(g, [[-0.1, 0.26], [-0.2 * head - 0.04, 0.36], [-0.24 * head, 0.22], [-0.17 * head, 0.24 - 0.22 * head], [0, 0.24 - 0.38 * head], [0.17 * head, 0.24 - 0.2 * head], [0.25 * head, 0.24], [0.2 * head + 0.04, 0.42], [0.1, 0.26]], true)
        paint(g, p.ink)
      }
      poly(g, [[-0.1, 0.24], [0.1, 0.24], [0.11, 0.56], [0.28, 0.82], [0.29, 1.3], [-0.29, 1.3], [-0.28, 0.82], [-0.11, 0.56]])
      paint(g, p.b, p.ink, 0.034)
      rect(g, -0.13, 0.22, 0.26, 0.09, p.a, p.ink, 0.028)
      poly(g, [[-0.108, 0.31], [0.108, 0.31], [0.12, 0.58], [0, 0.66], [-0.12, 0.58]])
      paint(g, p.c, p.ink, 0.028)
      rect(g, -0.19, 0.86, 0.38, 0.16, p.ink)
    })
    // The bucket.
    poly(g, [[x - 0.4, 1.04], [x + 0.4, 1.04], [x + 0.32, 1.46], [x - 0.32, 1.46]])
    paint(g, p.pale, p.ink, 0.036)
    for (const u of [-0.2, 0, 0.2]) line(g, p.a, 0.05, [x + u, 1.17], [x + u * 0.86, 1.38])
    rect(g, x - 0.44, 1.0, 0.88, 0.09, p.a, p.ink, 0.03)
  },
})

/* ------------------------------------------------------------------ down a step */

const RIBS = 9
/** It opens as if it had just thought of something. */
const folding = contraption<{ px: number; on: number }>({
  name: 'the fan', on: ['RDRR', 'RRDR', 'RRDRR'], weight: 2,
  clear: (on) => (on.endsWith('RR') ? [[stepAt(on) + 1, 0]] : [[0, 1]]),
  make(_rng, on) {
    const end = exitOf(on)[0]
    const px = Math.min(stepAt(on) - 0.32, end - 1.16)
    const path = new Path().to(px, 0, 1.4)
    const start = path.t
    path.along((f) => { const a = spread(f); return [px + Math.sin(a), 1 - Math.cos(a)] }, 0.74, 34)
    path.in(px + 1.16, 1, 0.32 / V, 'in')
    if (px + 1.17 < end) path.to(end, 1)
    return { path, s: { px, on: start } }
  },
  draw(l, { px, on }) {
    const { g, pal: p } = l
    if (px - 0.24 > -0.5) rail(l, brass, [-0.5, 0], [px - 0.24, 0])
    const end = l.at(1e9).x
    if (px + 1.26 < end) rail(l, brass, [px + 1.26, 1], [end, 1])
    const t = l.since(on)
    const a = t < 0.74 ? spread(t / 0.74) : (Math.PI / 2) * (1 - smooth(ramp01(t, 0.86, Math.min(l.T - 0.1, 1.24))))
    frame(g, px, 1, 0, () => {
      const at = (i: number, r: number): Pt => { const q = (a * i) / RIBS + 0.03 * (i - RIBS); return [r * Math.sin(q), -r * Math.cos(q)] }
      for (let i = 0; i < RIBS; i++) {
        const m = (i + 0.5)
        poly(g, [at(i, 0.12), at(i, 0.72), at(m, 0.78), at(i + 1, 0.72), at(i + 1, 0.12)])
        paint(g, i % 2 ? p.a : p.b, p.ink, 0.022)
        shape(g, p.pale, at(i, 0.3), at(m, 0.4), at(i + 1, 0.3), at(m, 0.2))
      }
      // The last rib has a finger on the end of it.
      frame(g, 0, 0, a, () => {
        poly(g, [[-0.035, 0], [-0.075, -0.74], [0, -0.8], [0.075, -0.74], [0.035, 0]])
        paint(g, p.a, p.ink, 0.034)
        g.beginPath()
        g.arc(0, -1, 0.235, 0.35, Math.PI - 0.35)
        paint(g, null, p.ink, 0.055)
      })
      dot(g, 0, 0, 0.12, p.c, p.ink, 0.034)
    })
  },
})
/** How far round it is: it falls open, and is caught. */
const spread = (f: number): number => (Math.PI / 2) * (f < 0.62 ? 0.8 * (f / 0.62) ** 1.9 * 0.96 : 0.768 + 0.232 * (1 - (1 - (f - 0.62) / 0.38) ** 2))

const STACK = { h: 0.47, by: 0.27 }
/** Six glasses, and the trick is to go down the outside. */
const coupes = contraption<{ at: number[]; x: number }>({
  name: 'the coupe tower', on: DOWN, weight: 2, legs: true,
  clear: (on) => [[stepAt(on) - 1, 1]],
  make(_rng, on) {
    const { h, by } = STACK
    const x = stepAt(on) - 0.28
    const path = new Path().to(x - 0.1, 0).in(x, 0.02, 0.1, 'out')
    const at = [path.t]
    for (let i = 1; i < 3; i++) { path.hop(x + by * i, h * i + 0.02, 0.36, 0.2); at.push(path.t) }
    path.hop(x + 0.78, 1, 0.16, 0.05)
    if (on.endsWith('RR')) path.to(...exitOf(on))
    return { path, s: { at, x } }
  },
  draw(l, { at, x }) {
    const { g, pal: p } = l
    const { h, by } = STACK
    const end = l.at(1e9).x
    if (x > 0) rail(l, brass, [-0.5, 0], [x - 0.34, 0])
    if (x + 1 < end) rail(l, brass, [x + 0.86, 1], [end, 1])
    line(g, p.ink, 0.06, [x - 0.8, 1.46], [x + 0.8, 1.46])
    for (let i = 2; i >= 0; i--) for (let j = 0; j <= i; j++) {
      const mine = j === i
      const t = l.since(at[i])
      // Whichever is landed on rocks, and those it stands on feel it.
      const rock = mine ? 0.13 * wobble(t, 0.8, 3) : 0.05 * wobble(l.since(at[Math.max(0, i - 1)]), 0.6, 3)
      frame(g, x + by * (2 * j - i), 1.44 - h * (2 - i), rock, () => coupe(g, p, h - 0.02, 0.265))
    }
  },
})

/* ------------------------------------------------------------------ straight up */

const HAND: (p: Pal) => Build = (p) => ({ h: 0.87, skin: p.ink, limb: 0.07, cloth: p.b, trunk: 0.2, head: 0.092 })
function flatCap(g: G, p: Pal, [x, y]: Pt, r: number, face: number): void {
  dot(g, x, y, r, p.a, p.ink, 0.028)
  poly(g, [[x - r * 1.1, y - r * 0.2], [x - r, y - r * 1.1], [x + r * 0.9, y - r * 1.1], [x + r * 1.1, y - r * 0.2]])
  paint(g, p.c, p.ink, 0.026)
  line(g, p.ink, 0.045, [x, y - r * 0.24], [x + face * r * 1.7, y - r * 0.24])
}
/** One heats and one holds, and what goes between them is no business of anybody underneath. */
const riveters = contraption<{ toss: number; caught: number; go: number }>({
  name: 'the riveters', on: ['UUU', 'UUUU'], weight: 2,
  clear: (on) => Array.from({ length: runOf(on) }, (_, i): Pt => [1, -i]),
  make(_rng, on) {
    const n = runOf(on)
    const top = 1 - n + 0.02
    // It comes up through the floor, and there is a shovel under it before it can go back.
    const path = new Path(0, 0.5).to(0, 0.12).in(0, 0.02, 0.1, 'out').in(0, 0.14, 0.13, 'in')
    const toss = path.t + 0.06
    // Up past the pail's rim, and down into it.
    path.wait(0.02).in(0, 0.02, 0.07, 'in').in(0, top - 0.2, Math.sqrt((2 * (0.22 - top)) / 9.5), 'out').in(0, top, 0.2, 'in')
    const caught = path.t
    path.in(0, top + 0.05, 0.08, 'out').in(0, top - 0.12, 0.17, 'in')
    const go = path.t
    path.to(...exitOf(on))
    return { path, s: { toss, caught, go } }
  },
  draw(l, { toss, caught, go }) {
    const { g, pal: p, n } = l
    const top = 1 - n
    // The steel: a post, and a beam to stand on at either end of it.
    rect(g, 1.16, top - 0.42, 0.24, n - 0.13, p.pale, p.ink, 0.034)
    for (let y = 0.2; y > top - 0.3; y -= 0.5) line(g, p.a, 0.045, [1.2, y], [1.36, y - 0.24])
    for (const y of [0, top]) {
      rect(g, 0.36, y + 0.36, 1.1, 0.1, p.a, p.ink, 0.03)
    }
    const t = l.since(toss - 0.42)
    const low = l.at(Math.max(0, toss - 0.42 + t)).y
    // The shovel: aside for the ball to come up by, in under it, and through.
    const out = (1 - smooth(ramp01(t, 0.02, 0.18))) + smooth(ramp01(t, 0.75, 1.05))
    const flung = t < 0.3 ? 0 : kick(t - 0.42, 0.09, 0.42)
    const pan: Pt = [0.44 * out, Math.min(0.36, (t > 0.16 && t < 0.42 ? low : 0.14) + BALL + 0.03 - 0.34 * flung)]
    const grips: [Pt, Pt] = [[pan[0] + 0.42, pan[1] - 0.06], [pan[0] + 0.6, pan[1] - 0.1]]
    person(g, HAND(p), { hip: [0.86, 0.04], lean: 0.32 - 0.24 * flung, face: -1, hands: grips, feet: [[0.7, 0.32], [0.98, 0.32]] }, (_n, at, r) => flatCap(g, p, at, r, -1))
    line(g, p.a, 0.05, [pan[0] + 0.18, pan[1] + 0.02], [grips[1][0] + 0.05, grips[1][1] - 0.01])
    // And the pail: it is where the ball stops, and it goes up with it.
    const s = l.since(caught - 0.22)
    const away = 1 - smooth(ramp01(s, 0, 0.18)) + smooth(ramp01(s, go - caught + 0.26, go - caught + 0.48))
    const lift = s > 0.22 && s < go - caught + 0.22 ? l.at(caught - 0.22 + s).y - (top + 0.02) : s >= go - caught + 0.22 ? -0.14 : 0
    const pail: Pt = [0.46 * away, top + 0.02 + lift + 0.12 * away]
    const hold: Pt = [pail[0] + 0.26, pail[1] + 0.02]
    person(g, HAND(p), { hip: [0.8, top - 0.03], lean: 0.24, face: -1, hands: [hold, [pail[0] + 0.24, pail[1] + 0.14]], feet: [[0.62, top + 0.32], [0.92, top + 0.32]] }, (_n, at, r) => flatCap(g, p, at, r, -1))
    oval(g, pail[0], pail[1], 0.24, 0.05)
    paint(g, p.pale, p.ink, 0.034)
    curve(g, [[pan[0] - 0.24, pan[1] - 0.05], [pan[0] - 0.12, pan[1] + 0.02], [pan[0] + 0.1, pan[1] + 0.03], [pan[0] + 0.24, pan[1] - 0.02]])
    paint(g, null, p.ink, 0.075)
  },
  over(l, { caught, go }) {
    const { g, pal: p, n } = l
    const top = 1 - n
    const s = l.since(caught - 0.22)
    const away = 1 - smooth(ramp01(s, 0, 0.18)) + smooth(ramp01(s, go - caught + 0.26, go - caught + 0.48))
    const lift = s > 0.22 && s < go - caught + 0.22 ? l.at(caught - 0.22 + s).y - (top + 0.02) : s >= go - caught + 0.22 ? -0.14 : 0
    const pail: Pt = [0.46 * away, top + 0.02 + lift + 0.12 * away]
    poly(g, [[pail[0] - 0.24, pail[1]], [pail[0] + 0.24, pail[1]], [pail[0] + 0.15, pail[1] + 0.3], [pail[0] - 0.15, pail[1] + 0.3]])
    paint(g, p.c, p.ink, 0.034)
  },
})

/** Frozen, as they say of the ones in bronze. This is what they were of. */
const fountain = contraption<{ off: number }>({
  name: 'the tiered fountain', on: ['UUU'], weight: 1.8,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, 0.5).to(0, 0.2)
    const long = n - 0.7
    path.along((f) => [0, 0.2 - long * (f + 0.045 * Math.sin(f * TAU * 2))], long / V, 36).to(...exitOf(on))
    return { path, s: { off: path.t } }
  },
  draw(l, { off }) {
    const { g, pal: p, n } = l
    // It is as high as the ball it has, and falls when there is none, and there is a little of it always.
    const t = l.tau
    const over = t - off
    const y = Math.min(0.12, over < 0 ? l.at(t).y : 0.5 - n + 6.4 * over * over)
    const up = 0.37 - (y + BALL)
    rect(g, -0.3, 0.4, 0.6, 0.08, p.b, p.ink, 0.03)
    if (up > 0.07) [p.b, p.a, p.ink].forEach((ink, i) => {
      // Three to a side, each a little shorter than the one inside it, and all of them turned over at the top.
      const h = up * (0.4 + 0.3 * i)
      const x = 0.31 - 0.13 * i
      const c = Math.min(0.062, h * 0.4)
      for (const s of [-1, 1]) {
        g.beginPath()
        g.moveTo(s * x * 0.7, 0.37)
        g.lineTo(s * x, 0.37 - h + c)
        g.arc(s * (x + c), 0.37 - h + c, c, s > 0 ? Math.PI : 0, s > 0 ? TAU : Math.PI, s < 0)
        g.lineTo(s * (x + 2 * c), 0.37 - h + c * 2.2)
        paint(g, null, ink, 0.05)
      }
    })
    rect(g, -0.42, 0.34, 0.84, 0.08, p.a, p.ink, 0.03)
  },
})

/* ------------------------------------------------------------------ straight down */

const APE = { hold: 0.1, per: 0.26, open: 0.13 }
/** He came up for the view. */
const ape = contraption<{ on: number; go: number }>({
  name: 'the ape on the tower', on: ['DDD', 'DDDD'], weight: 2,
  clear: (on) => Array.from({ length: runOf(on) }, (_, i): Pt => [1, i]),
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, -0.5).to(0, -0.14).in(0, 0.02, 0.16, 'out')
    const start = path.t
    path.wait(APE.hold).in(0, n - 1, 0.14 + APE.per * (n - 1), 'inout')
    const go = path.t
    path.wait(0.05).in(0, n - 0.5, 0.52, 'in')
    return { path, s: { on: start, go } }
  },
  draw(l, { on, go }) {
    const { g, pal: p, n } = l
    const end = n - 0.5
    rect(g, 1.19, -0.48, 0.1, 0.2, p.a, p.ink, 0.03)
    rect(g, 1.11, -0.32, 0.26, 0.2, p.pale, p.ink, 0.034)
    rect(g, 1.02, -0.16, 0.44, end + 0.14, p.pale, p.ink, 0.036)
    for (let y = 0.02; y < end - 0.2; y += 0.25) for (const u of [1.15, 1.33]) rect(g, u - 0.045, y, 0.09, 0.13, p.b)

    const t = l.since(on)
    const d = go - on
    const back = ramp01(t, d + 0.2, Math.max(d + 0.5, Math.min(l.T - 0.05, d + 0.2 + 0.42 * (n - 1))))
    const steps = 2 * (n - 1)
    // Down is a slide. Up is hand over hand.
    const k = back * steps
    const up = back >= 1 ? 1 : (Math.floor(k) + smooth(k % 1)) / steps
    const y = t < d ? l.at(on + t).y : n - 1 - (n - 1.02) * up
    const reach = back > 0 && back < 1 ? Math.sin((k % 1) * Math.PI) : 0
    const open = smooth(ramp01(t, d, d + APE.open)) * (1 - smooth(ramp01(back, 0.66, 1)))
    const limb = (...pts: Pt[]) => { line(g, p.ink, 0.23, ...pts); line(g, p.a, 0.16, ...pts) }

    limb([0.84, y + 0.18], [0.6, y + 0.3 - 0.05 * reach], [1.14, y + 0.38 - 0.1 * reach])
    curve(g, [[0.5, y - 0.06], [0.6, y - 0.34], [0.84, y - 0.42], [1.02, y - 0.26], [1.05, y + 0.06], [0.95, y + 0.3], [0.72, y + 0.3], [0.56, y + 0.16]], true)
    paint(g, p.a, p.ink, 0.036)
    limb([0.94, y - 0.2], [1.1, y - 0.36 - 0.05 * reach], [1.3, y - 0.12 - 0.22 * reach])
    // His face, which is not as fierce as they made out.
    dot(g, 0.58, y - 0.26, 0.19, p.a, p.ink, 0.036)
    curve(g, [[0.44, y - 0.36], [0.6, y - 0.35], [0.6, y - 0.22], [0.57, y - 0.08], [0.42, y - 0.08], [0.38, y - 0.2]], true)
    paint(g, p.ink)
    for (const u of [0.45, 0.55]) dot(g, u, y - 0.28, 0.024, p.pale)
    line(g, p.pale, 0.028, [0.44, y - 0.14], [0.54, y - 0.14])
    // And the hand, with all the room in the world in it.
    const wrist: Pt = [0.27 + 0.16 * open, y + 0.26]
    limb([0.7, y - 0.02], [0.52, y + 0.3], wrist)
    frame(g, ...wrist, -1.6 * open, () => {
      g.beginPath()
      g.arc(-0.27, -0.26, 0.36, 0.5, 2.75)
      g.arc(-0.27, -0.26, 0.22, 2.75, 0.5, true)
      g.closePath()
      paint(g, p.a, p.ink, 0.036)
    })
  },
})

const POOL = 0.3
/** She does it every evening at nine, off the roof of the hotel. */
const diver = contraption<{ on: number; way(f: number): Pt; from: number; long: number; water: number; at(t: number): number }>({
  name: 'the high diver', on: ['DDDD'], weight: 2,
  clear: () => [[1, 0]],
  make(_rng, on) {
    const n = runOf(on)
    const water = n - 0.5 - POOL
    // From her feet on the board, up through her, over, and straight down.
    const pts: Pt[] = [[0.66, 0.36], [0.66, 0.02], [0.6, -0.26], [0.34, -0.36], [0.1, -0.18], [0.01, 0.14], [0, 0.6], [0, 1.2], [0, 2], [0, 3], [0, 4.2]]
    const way = even(pts, 12)
    let far = 0
    const fine: number[] = [0]
    for (let i = 1; i <= 400; i++) { const [a, b] = [way((i - 1) / 400), way(i / 400)]; far += Math.hypot(b[0] - a[0], b[1] - a[1]); fine.push(far) }
    // Her length, head to heel and arms: the ball is on the end of it.
    const long = 1.14
    const from = long / far
    const g = 6.2
    const v = 0.5
    const at = (t: number) => from + (v * t + (g * t * t) / 2) / far
    const path = new Path(0, -0.5)
    const [hx, hy] = way(from)
    path.in(hx, hy, 0.2)
    const start = path.t
    let t = 0
    const dt = 0.02
    while (way(at(t + dt))[1] < n - 0.56 && t < 2) { t += dt; const [x, y] = way(at(t)); path.in(x, y, dt) }
    path.to(...exitOf(on), 3)
    return { path, s: { on: start, way, from, long: from, water, at } }
  },
  draw(l, { on, way, long, water, at }) {
    const { g, pal: p } = l
    const t = l.since(on)
    // The board, and the hotel it is on.
    rect(g, 1.24, -0.44, 0.24, 0.9, p.pale, p.ink, 0.034)
    for (const y of [-0.3, 0.02]) rect(g, 1.31, y, 0.1, 0.18, p.b)
    const spring = 0.05 * wobble(t - 0.05 > 0 ? t - 0.05 : 0, 0.7, 4)
    line(g, p.ink, 0.075, [1.24, 0.42], [0.54, 0.42 + spring])
    line(g, p.a, 0.03, [1.24, 0.42], [0.55, 0.42 + spring])
    line(g, p.ink, 0.034, [1.24, 0.24], [0.96, 0.4])
    g.save()
    g.beginPath()
    g.rect(-0.5, -0.5, 1.74, water + 0.5)
    g.clip()
    const head = at(t)
    if (head - long < 1) body(g, p, (q) => way(Math.max(0, Math.min(1, head - q * long))))
    // And the next one is already on her way out along it.
    const next = l.T - t
    const wait = way(0)[0]
    if (next < 0.62 || head - long >= 1) {
      const x = wait + 0.9 * smooth(ramp01(next, 0.16, 0.62))
      const ready = 1 - smooth(ramp01(next, 0, 0.18))
      const feet = stride(x, 0.36, next * 3.2, next > 0.16 ? 0.26 : 0.02)
      standing(g, p, x, feet, ready, way, long)
    }
    g.restore()
  },
  over(l, { on, way, water, at }) {
    const { g, pal: p, n } = l
    // It closes over the pair of them, and gives one back.
    const t = l.since(on)
    const in_ = way(at(t))[1] - water
    const heave = 0.03 + 0.06 * ramp01(in_, -0.15, 0.2) * (1 - ramp01(t, 1.0, 1.6))
    g.beginPath()
    for (let i = 0; i <= 24; i++) { const x = -0.44 + (i * 0.88) / 24; g.lineTo(x, water + 0.05 + heave * Math.cos((x / 0.44) * Math.PI * 2) * Math.cos(l.clock * 5)) }
    g.lineTo(0.44, n - 0.52)
    g.lineTo(-0.44, n - 0.52)
    g.closePath()
    paint(g, p.b, p.ink, 0.036)
    rect(g, -0.48, n - 0.6, 0.96, 0.09, p.a, p.ink, 0.03)
  },
})
/** All of her along a line, from the hands at 0 to the toes at 1. */
function body(g: G, p: Pal, at: (q: number) => Pt): void {
  const span = (a: number, b: number, w0: number, w1: number, ink: string, edge = 0) => {
    const near: Pt[] = []
    const far: Pt[] = []
    for (let i = 0; i <= 8; i++) {
      const q = a + ((b - a) * i) / 8
      const [x, y] = at(q)
      const [ax, ay] = at(q - 0.02)
      const [bx, by] = at(q + 0.02)
      const d = Math.hypot(bx - ax, by - ay) || 1
      const h = (w0 + ((w1 - w0) * i) / 8) / 2 + edge
      near.push([x - ((by - ay) / d) * h, y + ((bx - ax) / d) * h])
      far.push([x + ((by - ay) / d) * h, y - ((bx - ax) / d) * h])
    }
    poly(g, [...near, ...far.reverse()])
    paint(g, ink)
  }
  span(0.17, 0.4, 0.07, 0.1, p.ink)
  span(0.62, 1, 0.13, 0.06, p.ink)
  span(0.36, 0.64, 0.16, 0.17, p.c)
  dot(g, ...at(0.3), 0.095, p.a, p.ink, 0.028)
}
function standing(g: G, p: Pal, x: number, feet: [Pt, Pt], ready: number, way: (f: number) => Pt, long: number): void {
  if (ready > 0.98) { body(g, p, (q) => way(Math.max(0, long - q * long))); return }
  const hip: Pt = [x, -0.02]
  for (const f of feet) line(g, p.ink, 0.07, hip, elbow(hip, f, 0.2, 0.2, 1), f)
  const neck: Pt = [x - 0.02, -0.28]
  line(g, p.c, 0.16, hip, neck)
  const reach: Pt = [x - 0.05 - 0.36 * ready, -0.06 - 0.24 * ready]
  line(g, p.ink, 0.07, neck, elbow(neck, reach, 0.18, 0.2, -1), reach)
  dot(g, x - 0.04, -0.4, 0.095, p.a, p.ink, 0.028)
}

export const deco: Realm = {
  id: 'deco', school: 'Art Deco',
  names: [['Grand', 'Imperial', 'Liberty', 'Plaza', 'Crown'], ['Lobby', 'Towers', 'Pavilion', 'Ballroom', 'Arcade']],
  pals: [
    { ground: '#082329', ink: '#ffe29d', a: '#b88647', b: '#21655e', c: '#e46f49', pale: '#10151c' },
    { ground: '#381a28', ink: '#ffdea8', a: '#ca8155', b: '#742944', c: '#f39976', pale: '#200d1f' },
    { ground: '#212339', ink: '#fff1c9', a: '#cea062', b: '#446984', c: '#efad46', pale: '#121326' },
  ],
  ring: { fill: '#10222a', ink: '#f6d491', lw: 0.036, bead: '#ffe598', n: 8, shape: 'square' },
  ball: (g, b, p) => glass(g, b, p.ink, 0.024, sliver('#fff2c7', 0.12)),
  track: track(brass),
  ground(g, p, rng) {
    g.fillStyle = wash(g, 0, 7, p.pale, p.ground, p.b)
    g.fillRect(0, 0, W, H)
    for (let i = -13; i <= 13; i++) frame(g, 4.5, 4.38, i * 0.121, () => shape(g, p.b + '58', [0, 0], [-0.12, -7], [0.12, -7]))
    dot(g, 4.5, 4.38, 1.66, p.a)
    for (let i = 0; i < 9; i++) rect(g, 2.73, 4.07 + 0.22 * i, 3.54, i * 0.014 + 0.018, p.ground)
    g.globalAlpha = 0.55
    for (let i = 0; i < 11; i++) tower(g, p, 0.4 + i * 0.82, H, rng.range(1.21, 2.83), rng.next() * 10)
  },
  kit: [
    contraption({
      name: 'the ballroom staircase', big: true, on: ['RRURURRR'],
      clear: () => [[0, -1], [0, -2], [1, -2], [2, 0], [3, 0], [3, -1], [4, 0], [4, -1], ...row(5, -3)],
      make() {
        const path = new Path().to(0, 0)
        const lifts = []
        for (let i = 0; i < 5; i++) {
          const top = -(i + 1) * 0.4
          lifts.push(path.t)
          path.in(i, top, 0.31, 'inout')
          if (i < 4) {
            // A long step, a short one, then repeat.
            if (i % 2) path.in(i + 1, top, 0.43)
            else path.hop(i + 1, top, 0.61, 0.28)
          }
        }
        path.to(4.5, -2)
        return { path, s: lifts }
      },
      draw(l, lifts) {
        const { g, pal: p } = l
        const flourish = kick(l.since(lifts[4]), 0.32, 1.37)
        fan(g, p, 1.96, -1.16, 2.15, 0.78 + 0.63 * flourish)
        rail(l, brass, [-0.5, 0], [0, 0])
        rail(l, brass, [4, -2], [4.5, -2])
        for (let i = 0; i < 5; i++) {
          const s = l.since(lifts[i])
          // Hold the landing until the ball has rolled the half-cell to the next step.
          const y = 0.2 + (s < 0.31 ? l.at(lifts[i] + s).y : (smooth(ramp01(s, 0.63, 1.08)) - 1 - i) * 0.4)
          rect(g, i - 0.48, y, 0.96, 0.45 - y, p.pale, p.ink, 0.032)
          rect(g, i - 0.48, y, 0.96, 0.09, p.a, p.ink, 0.021)
          for (let j = -1; j <= 1; j++) rect(g, i + j * 0.2 - 0.031, y + 0.13, 0.062, 0.29 - y, p.b)
        }
      },
    }),
    contraption({
      name: 'the observation lift', on: ['RRUURR'], big: true, firm: true,
      clear: (on) => stage(on, -3, 0),
      make() {
        const path = new Path().to(1, 0)
        const start = path.t
        path.in(1, -2, 1.06, 'inout').to(2.5, -2)
        return { path, s: start }
      },
      draw(l, start) {
        const { g, pal: p } = l
        for (const i of [0, 2]) tower(g, p, i, 0.42, 2.82, i)
        rail(l, brass, [-0.5, 0], [1, 0])
        rail(l, brass, [1, -2], [2.5, -2])
        const y = l.at(start + 1.06 * trip(l, start, 1.06)).y
        const weight = -2 - y
        line(g, p.ink, 0.031, [1, y], [1, -3.02], [1.64, -3.02], [1.64, weight])
        frame(g, 1.32, -3.02, -y / 0.32, () => {
          dot(g, 0, 0, 0.32, p.pale, p.ink)
          for (const a of [0, Math.PI / 2]) frame(g, 0, 0, a, () => line(g, p.a, 0.047, [-0.29, 0], [0.29, 0]))
          dot(g, 0, 0, 0.07, p.ink)
        })
        rect(g, 1.52, weight - 0.29, 0.24, 0.58, p.a, p.ink, 0.027)
        cab(g, p, 1, y, 0.89)
      },
    }),
    cocktail,
    ferry(brass, { name: 'the silver zephyr', on: 'RRRRRR', top: -2, bottom: 0, via: [[1.44, -1.39], [2.56, -1.39]], from: 0.92, to: 3.08,
      draw({ g, pal: p }, { x, y }) {
        oval(g, x, y - 0.39, 1.38, 0.58)
        paint(g, p.a, p.ink, 0.042)
        for (const h of [0.28, 0.14]) { oval(g, x, y - 0.39, 1.36, h); paint(g, p.pale, p.ink, 0.02) }
        cab(g, p, x, y, 0.81)
      },
    }),
    typewriter,
    indicator,
    croupier,
    syphon,
    till,
    waiter,
    champagne,
    folding,
    coupes,
    riveters,
    fountain,
    ape,
    diver,
  ],
  props: [
    { w: 1, h: 2, max: 1, draw(g, p) {
      line(g, p.ink, 0.063, [0.5, 1], [0.5, 1.88])
      line(g, p.ink, 0.071, [0.19, 1.89], [0.81, 1.89])
      oval(g, 0.5, 0.79, 0.37, 0.63)
      paint(g, p.pale, p.a, 0.064)
      for (let i = -3; i <= 3; i++) line(g, p.ink, 0.059, [0.28, 0.8 + i * 0.12], [0.72, 0.8 + i * 0.12])
    } },
    { w: 1, h: 1, max: 1, draw(g, p) {
      dot(g, 0.5, 0.5, 0.39, p.pale, p.a)
      dot(g, 0.5, 0.5, 0.31, p.pale, p.ink, 0.019)
      line(g, p.ink, 0.031, [0.39, 0.33], [0.5, 0.5], [0.72, 0.41])
    }, live(g, p, t) { frame(g, 0.5, 0.5, Math.PI * t / 30, () => line(g, p.c, 0.018, [0, 0.06], [0, -0.28])) } },
    { w: 2, h: 1, max: 1, draw(g, p) {
      for (const d of [-1, 1]) for (let i = 0; i < 4; i++) rect(g, 1 + d * (0.29 + i * 0.08), 0.26 + i * 0.12, d * (0.62 - i * 0.24), 0.06, p.a)
      dot(g, 1, 0.46, 0.26, p.b, p.ink)
      dot(g, 1, 0.46, 0.13, p.ink)
    } },
    { w: 2, h: 2, max: 1, draw(g, p) {
      dot(g, 1, 1, 0.94, p.pale, p.a, 0.05)
      for (let i = 0; i < 3; i++) frame(g, 0.5 + i * 0.5, 1.46, 0, () => tower(g, p, 0, 0, i === 1 ? 2.23 : 1.33, i), 0.57)
      line(g, p.ink, 0.038, [0.26, 1.46], [1.74, 1.46])
    } },
    { w: 2, h: 1, max: 1, of: 'ballroom staircase', draw(g, p) { fan(g, p, 1, 0.91, 0.88, 1.46) } },
    { w: 1, h: 1, draw(g, p) { frame(g, 0.5, 0.5, Math.PI / 4, () => { for (const r of [0.3, 0.22, 0.14]) rect(g, -r, -r, r * 2, r * 2, p.pale, p.ink, 0.027) }) } },
  ],
}
