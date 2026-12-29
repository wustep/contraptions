import { H, W } from '../atlas'
import { person, stride, taper, type Build } from '../figures'
import { BALL, Path, TAU, V, contraption, curve, elbow, even, exitOf, frame, glass, kick, line, oval, paint, poly, ramp01, rect, round, row, runOf, sliver, smooth, wobble, type G, type Live, type Pal, type Pt, type Realm } from '../kit'
import { dot, DOWN, edge, ferry, rail, shape, stage, stepAt, stripe, track, trip, UP, type Pen } from '../rides'
import { mixHex } from '../../parts'

// Stepped setbacks, fluted brass and the light from the lobby at night.
const brass: Pen = (g, p) => {
  stripe(g, p.ink, 0.36)
  stripe(g, p.pale, 0.308)
  stripe(g, p.a, 0.028)
  edge(g, p.ink, 0.36, 0.026)
}
function fan(g: G, p: Pal, x: number, y: number, r: number, open: number): void {
  frame(g, x, y, 0, () => {
    for (let i = -4; i <= 4; i++) frame(g, 0, 0, i * open / 4, () => {
      const h = 1 - Math.abs(i) * 0.04
      const half = h * Math.tan(open / 8)
      poly(g, [[0, 0], [-half, -h], [half, -h]])
      paint(g, i % 2 ? p.a : p.b, p.ink, 0.018)
    })
    dot(g, 0, 0, 0.13, p.c, p.ink, 0.028)
  }, r)
}
function cab(g: G, p: Pal, x: number, y: number, r: number): void {
  frame(g, x, y, 0, () => {
    // One stepped surround, so the side lights and the porthole have room between them.
    const edge = (d: number): Pt[] => [[0.28, -0.52], [0.28, -0.427], [0.43, -0.427], [0.43, 0.427], [0.28, 0.427], [0.28, 0.52]].map(([u, v]) => [d * u, v])
    poly(g, [...edge(-1), ...edge(1).reverse()])
    paint(g, p.pale, p.ink, 0.036)
    for (const d of [-1, 1]) rect(g, d * 0.352 - 0.022, -0.33, 0.044, 0.66, p.a)
    dot(g, 0, 0, 0.254, p.b, p.ink)
  }, r)
}
/** One outline, with three setbacks in it. */
function tower(g: G, x: number, y: number, h: number): void {
  const side = (d: number): Pt[] => [[0.12, 0], [0.12, 0.16], [0.215, 0.16], [0.215, 0.32], [0.31, 0.32], [0.31, 0.48], [0.405, 0.48], [0.405, h]].map(([u, v]) => [x + d * u, y - h + v])
  poly(g, [...side(-1), ...side(1).reverse()])
}
/** `lit` says who is still at the office. */
function office(g: G, p: Pal, x: number, y: number, h: number, lit: number): void {
  tower(g, x, y, h)
  paint(g, p.pale, p.ink, 0.03)
  for (let j = 0; j < 3; j++) for (let i = 0; i < (h - 0.75) * 4; i++) rect(g, x + (j - 1) * 0.22 - 0.055, y - 0.25 - i / 4, 0.11, 0.13, Math.sin(i * 4 + j * 7 + lit) > 0.21 ? p.ink : p.b)
}

/* ------------------------------------------------------------------ the great one */

const BAR = { top: 0.4, glass: 2.5, end: 3.5, drop: 1.36 }
/** The shaker's place, `t` seconds after there is a ball in it: x, y, how far it is tipped over, how open it is, and where he stands to hold it. */
function shaken(t: number): [number, number, number, number, number] {
  const keys: [number, number, number, number, number, number][] = [
    [0, 0.72, 0, -1.5, 1, 1.18], [0.08, 0.74, 0, -1.4, 0.4, 1.19], [0.3, 1.82, -0.7, 0.45, 0, 1.43], [0.96, 1.82, -0.7, 0.45, 0, 1.43], [1.16, 2.1, -0.76, 1.7, 0.3, 1.24], [1.28, 2.12, -0.72, 2.1, 1, 1.31], [1.46, 2.12, -0.72, 2.1, 1, 1.31], [1.86, 0.72, 0, TAU - 1.5, 1, 1.18], [2, 0.72, 0, TAU - 1.5, 1, 1.18],
  ]
  let i = 0
  while (i < keys.length - 2 && t >= keys[i + 1][0]) i++
  const f = smooth(ramp01(t, keys[i][0], keys[i + 1][0]))
  const [x, y, a, open, man] = [1, 2, 3, 4, 5].map((k) => keys[i][k] + (keys[i + 1][k] - keys[i][k]) * f)
  const s = t > 0.3 && t < 0.96 ? Math.sin(((t - 0.3) / 0.66) * TAU * 3.5) * Math.sin((Math.PI * (t - 0.3)) / 0.66) ** 0.5 : 0
  return [x + 0.09 * s, y - 0.15 * s, a, open, man + 0.018 * s]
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
    path.in(BAR.glass - 0.08, -0.62, 0.05).in(BAR.glass, -0.24, 0.17, 'in')
    const land = path.t
    path.wait(0.06).in(BAR.end, -0.24, 0.62, 'inout')
    const stop = path.t
    path.hop(BAR.end + 0.52, 0, 0.3, 0.3).to(...exitOf(on))
    return { path, s: { on: start, land, stop } }
  },
  draw(l, { on, land, stop }) {
    const { g, pal: p } = l
    rail(l, brass, [-0.5, 0], [0.42, 0])
    rail(l, brass, [3.84, 0], [4.5, 0])
    const t = l.since(on)
    const busy = t > 0.3 && t < 0.96 ? Math.sin(((t - 0.3) / 0.66) * TAU * 3.5) : 0
    // He is behind the bar, and his hands are not.
    frame(g, shaken(t)[4], 0.012 * busy, 0, () => {
      poly(g, [[-0.32, 0.45], [-0.3, -0.42], [-0.19, -0.56], [0.19, -0.56], [0.3, -0.42], [0.32, 0.45]])
      paint(g, p.ink)
      rect(g, -0.065, -0.68, 0.13, 0.16, p.a)
      shape(g, p.pale, [-0.09, -0.56], [0.09, -0.56], [0, -0.18])
      for (const s of [-1, 1]) shape(g, p.c, [0, -0.5], [s * 0.12, -0.57], [s * 0.12, -0.43])
      dot(g, 0, -0.8, 0.19, p.a, p.ink, 0.034)
      g.beginPath()
      g.arc(0, -0.8, 0.19, Math.PI * 1.04, -Math.PI * 0.04)
      g.quadraticCurveTo(0.02, -0.98, -0.186, -0.825)
      paint(g, p.pale, p.ink, 0.034)
      for (const s of [-1, 1]) {
        dot(g, s * 0.07, -0.814, 0.018, p.pale)
        line(g, p.pale, 0.029, [0, -0.725], [s * 0.071, -0.738])
      }
    })
    rect(g, 0.98, BAR.top, 2.78, 1.05, p.pale, p.ink, 0.036)
    for (let i = 0; i < 9; i++) rect(g, 1.17 + i * 0.28, BAR.top + 0.24, 0.12, 0.66, i % 2 ? p.a : p.b)
    rect(g, 0.88, BAR.top, 2.98, 0.13, p.a, p.ink, 0.032)
    frame(g, slid(l, land, stop), BAR.top, 0.09 * wobble(Math.max(0, l.since(land) - stop + land), 0.4, 2), () => coupe(g, p, 0.6))
  },
  over(l, { on, land, stop }) {
    const { g, pal: p } = l
    const s = l.since(land)
    if (s < stop - land + 0.07 || l.until(land) < 0.17) frame(g, slid(l, land, stop), BAR.top, 0.09 * wobble(Math.max(0, s - stop + land), 0.4, 2), () => bowl(g, p, 0.6, 0.3, p.b + '88'))
    const t = l.since(on)
    const [sx, sy, sa, open, man] = shaken(t)
    const grip = (o: number, side: number): Pt => [sx - Math.sin(sa) * o + Math.cos(sa) * side, sy + Math.cos(sa) * o + Math.sin(sa) * side]
    const arm = (from: Pt, ...to: Pt[]) => {
      g.lineCap = 'butt'
      line(g, p.pale, 0.19, [from[0] + (to[0][0] - from[0]) * 0.2, from[1] + (to[0][1] - from[1]) * 0.2], ...to)
      g.lineCap = 'round'
      line(g, p.ink, 0.13, from, ...to)
    }
    // One hand is for the tin, and the other is for the lid, and that arm is at full stretch whenever its elbow goes over to the other side.
    const [tin, lid] = [grip(0.3, -0.02), grip(-0.29 + 0.09 * open, 0.15 + 0.31 * open)]
    const [near, far]: Pt[] = [[man - 0.225, -0.41], [man + 0.225, -0.41]]
    const [u, v] = [elbow(far, lid, 0.46, 0.46, -1), elbow(far, lid, 0.46, 0.46, 1)]
    const k = smooth(ramp01(t, 0.05, 0.12)) - smooth(ramp01(t, 1.08, 1.17))
    const bend: Pt = [u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k]
    arm(far, bend, lid)
    arm(near, elbow(near, tin, 0.46, 0.46, 1), tin)
    frame(g, sx, sy, sa, () => frame(g, 0.4 * open, -0.22 + 0.16 * open, 0.5 * open, () => {
      poly(g, [[-0.23, 0], [0.23, 0], [0.12, -0.18], [0.06, -0.18], [0.06, -0.27], [-0.06, -0.27], [-0.06, -0.18], [-0.12, -0.18]])
      paint(g, p.a, p.ink, 0.036)
    }))
    arm([(far[0] + bend[0]) / 2, (far[1] + bend[1]) / 2], bend, lid)
    frame(g, sx, sy, sa, () => {
      poly(g, [[-0.23, -0.22], [0.23, -0.22], [0.16, 0.34], [-0.16, 0.34]])
      paint(g, p.a, p.ink, 0.036)
      line(g, p.ink, 0.03, [-0.21, -0.06], [0.21, -0.06])
      line(g, p.ink, 0.03, [-0.17, 0.24], [0.17, 0.24])
    })
    for (const at of [tin, lid]) dot(g, ...at, 0.075, p.a, p.ink, 0.026)
  },
})
/** Where the glass is: along the bar with what is in it, and back for more. */
function slid(l: Live, land: number, stop: number): number {
  const s = l.since(land)
  const d = stop - land
  return s < d ? l.at(land + s).x : BAR.end - (BAR.end - BAR.glass) * smooth(ramp01(s, d + 0.34, 1.72))
}
/** A saucer on a stalk, standing on 0: so high, with a ball's worth of room in the top of it. */
function coupe(g: G, p: Pal, h: number, r = 0.3): void {
  line(g, p.ink, 0.04, [0, -0.02], [0, -h + 0.17])
  line(g, p.ink, 0.05, [-r * 0.55, -0.025], [r * 0.55, -0.025])
  bowl(g, p, h, r, p.b)
}
/** The top of it, which is only glass where there is a ball behind it. */
function bowl(g: G, p: Pal, h: number, r: number, fill: string): void {
  g.beginPath()
  g.moveTo(-r, -h)
  g.bezierCurveTo(-r * 0.83, -h + 0.248, r * 0.83, -h + 0.248, r, -h)
  g.closePath()
  paint(g, fill, p.ink, 0.03)
  line(g, p.a, 0.017, [-r * 0.82, -h + 0.041], [r * 0.82, -h + 0.041])
}

/* ------------------------------------------------------------------ along */

const KEYS = { by: 0.13, n: 6 }
/** Dear Sir. We thank you for yours of the ninth. The ball goes along by a letter at a time, and comes back by the line. */
const typewriter = contraption<{ on: number; off: number }>({
  name: 'the typewriter', scraps: 'both', on: ['RRR', 'RRRR'], weight: 1.8, legs: true,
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
    const hit = t < d ? kick(t - beat * KEYS.by, KEYS.by * 0.35, KEYS.by * 0.95) : 0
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
      const active = [-2, 1, -1, 2, 0, -1][beat]
      for (let i = -2; i <= 2; i++) {
        const lift = i === active ? hit : 0
        const y = 0.646 + Math.abs(i) * 0.041
        line(g, mixHex(p.a, p.ink, lift), 0.026 + 0.023 * lift, [i * 0.03, 0.85], [i * 0.095 * (1 - lift), y + (0.46 - y) * lift])
      }
      for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) {
        const k = i + j * 6 === (beat * 7 + 3) % 18 ? hit : 0
        dot(g, (i - 2.5) * 0.21 + (j - 1) * 0.05, 1.0 + j * 0.16 + 0.022 * k, 0.062, p.a, p.ink, 0.022)
      }
    })
    // As long as it has to go.
    rect(g, -0.34, 0.5, n - 0.32, 0.06, p.a, p.ink, 0.026)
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
  name: 'the floor indicator', scraps: 'both', on: ['RRR', 'RRRR'], weight: 1.8,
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
    rail(l, brass, [-0.5, 0], [x - half - BALL, 0])
    rail(l, brass, [x + half + BALL, 0], [n - 0.5, 0])
    const t = l.since(on)
    const f = t < dur ? smooth(t / dur) : 1 - smooth(ramp01(t, dur + 0.1, Math.min(l.T - 0.04, dur + 0.75)))
    const face = r - 0.27
    frame(g, x, y, 0, () => {
      g.beginPath()
      g.arc(0, 0, face, Math.PI, 0)
      g.closePath()
      paint(g, p.pale, p.ink, 0.04)
      for (let i = 0; i < 9; i++) frame(g, 0, 0, (i - 4) * 0.35, () => shape(g, i % 2 ? p.b : p.a, [0, -face * 0.34], [-face * 0.1, -face + 0.1], [face * 0.1, -face + 0.1]))
      frame(g, 0, 0, dialled(half, f), () => {
        const tip = r - 0.32
        line(g, p.ink, 0.06, [0, 0], [r - 0.24, 0])
        poly(g, [[0.04, -0.057], [tip, -0.025], [tip, 0.025], [0.04, 0.057]])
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
      rect(g, -face - 0.1, 0, 2 * face + 0.2, 0.09, p.a, p.ink, 0.03)
      rect(g, -face + 0.14, 0.09, 2 * face - 0.28, 0.09, p.a, p.ink, 0.03)
    })
  },
})

/** Rien ne va plus. */
/** The rake, by the hand on it: up while a ball comes in under it, down behind that, and up again to go back for the next. */
function raking(l: Live, on: number, off: number) {
  const t = l.since(on)
  const d = off - on
  const far = l.n - 1.05
  const x = t < d ? l.at(on + t).x : far
  const f = t < d ? 0 : smooth(ramp01(t, d + 0.06, Math.min(l.T - 0.08, d + 0.66)))
  const up = t < d ? 1 - smooth(ramp01(t, 0, 0.13)) : smooth(ramp01(t, d + 0.02, d + 0.22))
  const head = x - 0.27 - (far - 0.02) * f
  const reach = 1 - ramp01(head, -0.25, far - 0.27)
  // Some of the way he does with his arms, letting it run through his hands, and the rest he walks.
  const arms = Math.min(far - 0.89, 0.28)
  const walk = far - 0.89 - arms
  const long = 0.39 + arms * reach
  const man = far + 0.07 - (0.2 + walk) * reach
  const bob = 0.025 * Math.abs(Math.sin(Math.PI * Math.round(walk / 0.26) * reach))
  return { far, reach, long, butt: 0.49 + arms - long, man, bob, up, grip: [head + long, -0.36 - 0.01 * up] as Pt }
}
const croupier = contraption<{ on: number; off: number }>({
  name: 'the croupier', scraps: 'both', on: ['RRR', 'RRRR'], weight: 1.8,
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
    const { far, reach, long, butt, man, bob, up, grip } = raking(l, on, off)
    rail(l, brass, [-0.5, 0], [-0.36, 0])
    rail(l, brass, [far + 0.41, 0], [far + 0.55, 0])
    const a = -0.28 * reach
    const tilt = up * Math.atan2(0.1, long)
    // From the shoulder of his coat, and drawing in, his elbow goes back behind him.
    const arm = (u: number, hand: Pt) => {
      const from: Pt = [man + u * Math.cos(a) + 0.42 * Math.sin(a), u * Math.sin(a) - 0.42 * Math.cos(a) - bob]
      const mid = elbow(from, hand, 0.36, 0.36, -1)
      g.lineCap = 'butt'
      line(g, p.ink, 0.18, [from[0] + (mid[0] - from[0]) * 0.25, from[1] + (mid[1] - from[1]) * 0.25], mid, hand)
      g.lineCap = 'round'
      line(g, p.pale, 0.115, from, mid, hand)
    }
    const slope = 0.1 / long
    const ahead = 0.32 - 0.1 * reach
    const fore: Pt = [grip[0] - ahead * (Math.cos(tilt) + slope * Math.sin(tilt)), grip[1] - ahead * (Math.sin(tilt) - slope * Math.cos(tilt))]
    arm(-0.1, fore)
    frame(g, man, -bob, a, () => {
      rect(g, -0.06, -0.64, 0.12, 0.12, p.a)
      poly(g, [[-0.27, 0.3], [-0.27, -0.42], [-0.17, -0.55], [0.17, -0.55], [0.27, -0.42], [0.27, 0.3]])
      paint(g, p.pale, p.ink, 0.036)
      shape(g, p.ink, [-0.11, -0.55], [0.11, -0.55], [0, -0.12])
      for (const s of [-1, 1]) shape(g, p.c, [0, -0.49], [s * 0.1, -0.55], [s * 0.1, -0.42])
      dot(g, 0, -0.76, 0.17, p.a, p.ink, 0.034)
      // An eyeshade, for the look of the thing.
      g.beginPath()
      g.arc(0, -0.78, 0.175, Math.PI, 0)
      paint(g, p.pale, p.ink, 0.034)
      poly(g, [[0.16, -0.8], [-0.17, -0.82], [-0.337, -0.72], [-0.1, -0.74]])
      paint(g, p.b, p.ink, 0.024)
      dot(g, -0.068, -0.703, 0.018, p.pale)
    })
    // Lifted, it is turned flat, and goes back over the next one with nothing to spare.
    const [high, deep] = [0.12 - 0.09 * up, 0.5 - 0.32 * up]
    frame(g, ...grip, tilt, () => {
      line(g, p.ink, 0.06, [-long, 0.1], [butt, -slope * butt])
      line(g, p.ink, 0.12, [-long, high], [-long, deep])
      line(g, p.a, 0.06, [-long, high + 0.02], [-long, deep - 0.02])
    })
    arm(0.12, grip)
    for (const hand of [fore, grip]) dot(g, ...hand, 0.075, p.a, p.ink, 0.026)
    rect(g, -0.26, 0.24, far + 0.57, 0.24, p.b, p.ink, 0.034)
    rect(g, -0.36, 0.2, far + 0.77, 0.1, p.a, p.ink, 0.034)
  },
})

/** Say when. */
const syphon = contraption<{ x: number; on: number; go: number }>({
  name: 'the soda syphon', on: ['RRR', 'RRRR'], weight: 1.8,
  make(_rng, on) {
    // Where the nozzle is.
    const x = (runOf(on) - 2) * 0.15 + 0.67
    const path = new Path().to(x + 0.06, 0).in(x + 0.23, 0, 0.34 / V, 'out')
    const start = path.t
    path.wait(on === 'RRR' ? 0.118 : 0.14)
    const go = path.t
    path.in(x + 0.63, 0, 0.36, 'in').to(...exitOf(on), 1.9)
    return { path, s: { x, on: start, go } }
  },
  draw(l, { x, go }) {
    const { g, pal: p, n } = l
    rail(l, brass, [-0.5, 0], [n - 0.5, 0])
    const t = l.since(go)
    // It is behind the ball for as long as the handle is down, and then it is only wet.
    if (t < 0 || t > 0.66) return
    const run = 0.46
    const reach = (at: number) => l.at(go + at).x - BALL * 0.5 - x
    const head = t < run ? reach(t) : reach(run) + 1.2 * (t - run)
    const tail = t < run ? 0 : (reach(run) + 0.24) * ramp01(t, run, 0.66)
    if (head - tail < (t < run ? 0.14 : 0.1)) return
    // The last of it draws in to a drop.
    const end = ramp01(t, run, run + 0.06)
    const left = Math.min(1, (head - tail) / 0.36)
    const drop = t < run ? 0 : 4.5 * (t - run) ** 2
    const near: Pt[] = []
    const far: Pt[] = []
    for (let i = 0; i <= 10; i++) {
      const u = tail + ((head - tail) * i) / 10
      const w = 0.035 + 0.07 * Math.min(1, u / 0.7) + 0.014 * Math.sin(u * 22 - l.clock * 40)
      const draws = 1 - end + end * left * Math.sin(((i + 0.5) / 11) * Math.PI) ** 0.7
      near.push([x + u, drop - w * draws])
      far.push([x + u, drop + w * draws])
    }
    curve(g, [...near, ...far.reverse()], true)
    paint(g, p.ink)
  },
  over(l, { x, on, go }) {
    const { g, pal: p } = l
    const held = l.since(on)
    const press = smooth(ramp01(held, 0.02, 0.14)) * (1 - smooth(ramp01(held, go - on + 0.44, go - on + 0.6)))
    frame(g, x - 0.42, 0, 0, () => {
      line(g, p.ink, 0.06, [-0.34, 0.47], [0.34, 0.47])
      const bottle = () => { curve(g, [[-0.27, 0.46], [-0.27, 0.06], [-0.2, -0.09], [-0.09, -0.17], [0.09, -0.17], [0.2, -0.09], [0.27, 0.06], [0.27, 0.46]]); g.closePath() }
      bottle()
      paint(g, p.b)
      g.save()
      g.clip()
      for (const s of [-1, 1]) for (const u of [-0.36, -0.18, 0, 0.18, 0.36]) line(g, p.a, 0.03, [u - s * 0.09, 0.09], [u + s * 0.09, 0.35])
      g.restore()
      bottle()
      paint(g, null, p.ink, 0.036)
      rect(g, -0.27, 0.35, 0.54, 0.11, p.a, p.ink, 0.03)
      rect(g, -0.27, 0.03, 0.54, 0.06, p.a, p.ink, 0.026)
      // The bend straightens into the spout, level with the centre of the ball.
      for (const [ink, w] of [[p.ink, 0.112], [p.a, 0.058]] as const) {
        g.beginPath()
        g.moveTo(0.1, -0.278)
        g.bezierCurveTo(0.359, -0.278, 0.2, 0, 0.395, 0)
        paint(g, null, ink, w)
      }
      rect(g, 0.382, -0.061, 0.063, 0.122, p.a, p.ink, 0.022)
      rect(g, -0.106, -0.352, 0.212, 0.19, p.a, p.ink, 0.028)
      frame(g, 0.05, -0.366, -0.34 * press, () => line(g, p.ink, 0.057, [0, 0], [-0.383, -0.06]))
      dot(g, 0.05, -0.366, 0.048, p.a, p.ink, 0.022)
    })
  },
})

const TILL = { x: 0.22, out: 0.72, wait: 0.2, slide: 0.24 }
/** It is the bell that people come in for. */
const till = contraption<{ x: number; on: number }>({
  name: 'the cash register', scraps: 'both', on: ['RRR', 'RRRR'], weight: 2,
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
    rect(g, x - 0.42 + out, 0.054, 0.81, 0.28, p.a, p.ink, 0.032)
    rect(g, x - 0.38 + out, 0.111, 0.699, 0.163, p.pale, p.ink, 0.022)
    line(g, p.ink, 0.048, [x + 0.049 + out, 0.19], [x + 0.209 + out, 0.19])
    frame(g, x, 0, 0, () => {
      // The price of it, which goes up.
      const y = -0.69 - 0.38 * ring
      rect(g, -0.04, y + 0.29, 0.08, 0.4, p.a, p.ink, 0.026)
      rect(g, -0.17, y, 0.34, 0.3, p.ink, p.ink, 0.03)
      frame(g, 0, y + 0.14, 0, () => {
        line(g, p.pale, 0.04, [-0.07, -0.075], [-0.07, 0.075])
        oval(g, 0.05, 0, 0.05, 0.075)
        paint(g, null, p.pale, 0.04)
      }, l.flip, 1)
      poly(g, [[-0.44, 0.36], [-0.44, -0.24], [-0.36, -0.24], [-0.36, -0.46], [-0.26, -0.46], [-0.26, -0.72], [0.26, -0.72], [0.26, -0.46], [0.36, -0.46], [0.36, -0.24], [0.44, -0.24], [0.44, -0.04], [0.3, -0.04], [0.3, 0.36]])
      paint(g, p.b, p.ink, 0.036)
      rect(g, -0.17, -0.63, 0.34, 0.09, p.a, p.ink, 0.024)
      const press = kick(t - 0.02, 0.06, 0.16)
      for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) dot(g, (i - 1.5) * 0.14, -0.35 + j * 0.145 + (j === 1 && i === 2 ? 0.025 * press : 0), 0.05, p.a, p.ink, 0.022)
    })
  },
})
/** How far out the drawer is: as far as the ball, until it stops. */
function drawer(l: Live, on: number): number {
  const t = l.since(on)
  const shut = TILL.wait + TILL.slide
  return t < shut ? l.at(on + t).x - l.at(on).x : TILL.out * (1 - smooth(ramp01(t, shut + 0.26, shut + 0.52))) + 0.02 * wobble(t - shut, 0.2, 2)
}

/* ------------------------------------------------------------------ up a step */

const SERVICE: (p: Pal) => Build = (p) => ({ h: 1.08, skin: p.ink, limb: 0.075, cloth: p.c, trunk: 0.21, head: 0.1 })
/** An edge for the near sleeve to have when it is drawn, or it is lost on whatever is behind it. */
function sleeve(g: G, p: Pal, b: Build, hip: Pt, neck: Pt, hand: Pt): void {
  const from: Pt = [neck[0] + (hip[0] - neck[0]) * 0.1, neck[1] + (hip[1] - neck[1]) * 0.1]
  line(g, p.pale, (b.limb ?? 0) + 0.045, from, elbow(from, hand, b.h * 0.21, b.h * 0.21, -1), hand)
}
/** One hand, and never a glance at it. */
const waiter = contraption<{ x: number; on: number }>({
  name: 'the waiter', scraps: 'both', on: UP, weight: 2,
  clear: (on) => [[stepAt(on) + 1, 0]],
  tips: (on) => [[stepAt(on) + 1, -1]],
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
    const [tx, ty] = tray(x, f)
    const tip = 0.16 * (smooth(ramp01(t, 0.5, 0.62)) - smooth(ramp01(t, 0.86, 1)))
    // Bend the knees at the catch. He straightens under the tray, palm just in from the rim.
    const lean = 0.15 + 0.58 * (1 - f)
    const hip: Pt = [x + 0.65 - 0.07 * f, 0.19 - 0.29 * f]
    const palm: Pt = [tx + 0.235 * Math.cos(tip), ty + BALL + 0.08 + 0.235 * Math.sin(tip)]
    line(g, p.ink, 0.06, [x + 0.34, 0.46], [x + 1.12, 0.46])
    person(g, SERVICE(p), { hip, lean, face: -1, hands: [palm, [hip[0] + 0.02, hip[1] - 0.14]], feet: [[x + 0.56, 0.42], [x + 0.76, 0.42]] }, ([nx, ny], [hx, hy], r) => {
      // His tails swing out behind him as he bends, clear of his heels.
      const [ux, uy] = [-Math.sin(lean), -Math.cos(lean)]
      const back = (up: number, out: number): Pt => [hip[0] + ux * up - uy * out, hip[1] + uy * up + ux * out]
      const [q, w] = [back(0.1, 0.1), back(-0.05, 0)]
      const swing = 0.1 * (1 - f)
      shape(g, p.c, w, q, [q[0] + 0.1 + swing, q[1] + 0.4 - swing], [q[0] + 0.02 + swing, q[1] + 0.43 - swing])
      // A shirt front.
      shape(g, p.ink, back(0.41, -0.08), back(0.39, 0.01), back(0.12, -0.104), back(0.327, -0.124))
      dot(g, hx, hy, r, p.a, p.ink, 0.03)
      g.beginPath()
      g.arc(hx, hy, r, -Math.PI * 0.86, Math.PI * 0.12)
      paint(g, p.pale, p.ink, 0.03)
      dot(g, hx - 0.048, hy + 0.013, 0.012, p.pale)
      sleeve(g, p, SERVICE(p), hip, [nx, ny], palm)
    })
    frame(g, tx, ty + BALL + 0.03, tip, () => {
      line(g, p.ink, 0.047, [0.137, 0.073], [0.264, 0.064])
      round(g, -0.36, -0.03, 0.72, 0.075, 0.03)
      paint(g, p.a, p.ink, 0.03)
    })
  },
})
/** From hip height out to one side, to over his head. */
const tray = (x: number, f: number): Pt => [x - 0.09 * Math.sin(Math.PI * f), -f]

/** It has been on ice since noon, and it was shaken on the way up. */
const champagne = contraption<{ x: number; on: number; pop: number }>({
  name: 'the champagne', scraps: 'both', on: UP, weight: 1.8, legs: true,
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
    const press = ramp01(t, 0.04, d) * (1 - smooth(ramp01(t, d, d + 0.05)))
    const s = l.since(pop)
    const jolt = 0.07 * kick(s, 0.04, 0.3)
    frame(g, x + 0.03 * press * Math.sin(t * 58), jolt, 0, () => {
      // It comes up after the ball, and thinks better of it.
      const head = smooth(ramp01(s, 0.02, 0.16)) * (1 - smooth(ramp01(s, 0.34, 0.8)))
      if (head > 0) frame(g, 0, 0.242, 0, () => {
        // The head rolls over the lip in two smaller lobes.
        curve(g, [[-0.1, 0], [-0.206, 0.112], [-0.217, -0.023], [-0.164, -0.19], [-0.107, -0.207], [-0.071, -0.322], [0, -0.363], [0.112, -0.296], [0.138, -0.172], [0.212, -0.107], [0.217, 0.139], [0.113, 0]], true)
        paint(g, p.ink)
      }, head)
      poly(g, [[-0.1, 0.24], [0.1, 0.24], [0.11, 0.56], [0.28, 0.82], [0.29, 1.3], [-0.29, 1.3], [-0.28, 0.82], [-0.11, 0.56]])
      paint(g, p.b, p.ink, 0.034)
      rect(g, -0.13, 0.22, 0.26, 0.09, p.a, p.ink, 0.028)
      poly(g, [[-0.108, 0.31], [0.108, 0.31], [0.12, 0.58], [0, 0.66], [-0.12, 0.58]])
      paint(g, p.c, p.ink, 0.028)
      rect(g, -0.19, 0.811, 0.38, 0.223, p.ink)
      shape(g, p.a, [0, 0.836], [0.069, 0.901], [0, 0.966], [-0.069, 0.901])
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
  name: 'the fan', scraps: 'in', on: ['RDRR', 'RRDR', 'RRDRR'], weight: 2,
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
    if (px - 0.221 > -0.5) rail(l, brass, [-0.5, 0], [px - 0.221, 0])
    const end = l.at(1e9).x
    if (px + 1.16 < end - 0.01) rail(l, brass, [px + 1.16, 1], [end, 1])
    const t = l.since(on)
    const a = t < 0.74 ? spread(t / 0.74) : (Math.PI / 2) * (1 - smooth(ramp01(t, 0.86, Math.min(l.T - 0.1, 1.24))))
    frame(g, px, 1, 0, () => {
      // Shut, all but the last few lie one on another.
      const at = (i: number, r: number): Pt => {
        const q = a - (a + 0.224) * (1 - i / RIBS)
        return [r * Math.sin(q), -r * Math.cos(q)]
      }
      const pleat = smooth(ramp01(a, 0, 0.52))
      const hem = (i: number) => at(i, 0.713 + 0.045 * pleat)
      for (let i = 0; i < RIBS; i++) {
        poly(g, [at(i, 0.1), at(i, 0.713), hem(i + 0.5), at(i + 1, 0.713), at(i + 1, 0.1)])
        paint(g, i % 2 ? p.a : p.b, p.ink, 0.004 + 0.016 * pleat)
      }
      line(g, p.ink, 0.025, at(0, 0.1), at(0, 0.713))
      for (let i = 0; i < RIBS; i++) {
        line(g, p.ink, 0.023, at(i, 0.713), hem(i + 0.5), at(i + 1, 0.713))
        shape(g, p.pale, at(i + 0.16, 0.32), at(i + 0.5, 0.32 + 0.08 * pleat), at(i + 0.84, 0.32), at(i + 0.5, 0.32 - 0.08 * pleat))
      }
      // The last rib has a finger on the end of it.
      frame(g, 0, 0, a, () => {
        poly(g, [[-0.035, 0], [-0.075, -0.72], [0, -0.765], [0.075, -0.72], [0.035, 0]])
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
  name: 'the coupe tower', scraps: 'both', on: DOWN, weight: 2, legs: true,
  clear: (on) => [[stepAt(on) - 1, 1]],
  make(_rng, on) {
    const { h, by } = STACK
    const x = stepAt(on) - 0.28
    const path = new Path().to(x - 0.1, 0).in(x, 0.02, 0.1, 'out')
    const at = [path.t]
    for (let i = 1; i < 3; i++) { path.hop(x + by * i, h * i + 0.02, 0.36, 0.42); at.push(path.t) }
    path.hop(x + 0.78, 1, 0.16, 0.05)
    if (on.endsWith('RR')) path.to(...exitOf(on))
    return { path, s: { at, x } }
  },
  draw(l, { at, x }) {
    const { g, pal: p } = l
    const { h, by } = STACK
    const end = l.at(1e9).x
    if (x > 0) rail(l, brass, [-0.5, 0], [x - 0.267, 0])
    if (x + 1 < end) rail(l, brass, [x + 0.804, 1], [end, 1])
    line(g, p.ink, 0.06, [x - 0.8, 1.46], [x + 0.8, 1.46])
    for (let i = 2; i >= 0; i--) for (let j = 0; j <= i; j++) {
      const mine = j === i
      const t = l.since(at[i])
      // Whichever is landed on rocks, and those it stands on feel it.
      const rock = mine ? 0.13 * wobble(t, 0.8, 3) : 0.05 * wobble(l.since(at[Math.max(0, i - 1)]), 0.6, 3)
      frame(g, x + by * (2 * j - i), 1.44 - h * (2 - i), rock, () => coupe(g, p, h, 0.265))
    }
  },
  over(l, { at, x }) {
    const { h, by } = STACK
    for (let i = 0; i < 3; i++) {
      const t = l.since(at[i])
      // Keep the front glass in place as the ball goes over its rim.
      frame(l.g, x + by * i, 1.44 - h * (2 - i), 0.13 * wobble(t, 0.8, 3), () => bowl(l.g, l.pal, h, 0.265, l.pal.b + '88'))
    }
  },
})

/* ------------------------------------------------------------------ straight up */

const HAND: (p: Pal) => Build = (p) => ({ h: 0.94, skin: p.ink, limb: 0.07, cloth: p.b, trunk: 0.2, head: 0.082, legs: false })
function flatCap(g: G, p: Pal, [x, y]: Pt, r: number, face: number): void {
  dot(g, x, y, r, p.a, p.ink, 0.028)
  poly(g, [[x - r * 1.1, y - r * 0.2], [x - r, y - r * 1.1], [x + r * 0.9, y - r * 1.1], [x + r * 1.1, y - r * 0.2]])
  paint(g, p.c, p.ink, 0.026)
  line(g, p.ink, 0.037, [x, y - r * 0.24], [x + face * r * 1.7, y - r * 0.24])
  dot(g, x + face * r * 0.45, y + r * 0.195, 0.012, p.pale)
}
/** Dark trousers, and an edge to the near sleeve, or he is all one piece with what he is holding. */
function working(g: G, p: Pal, hip: Pt, lean: number, hands: [Pt, Pt], level: number): void {
  const b = HAND(p)
  // One knee and the opposite boot stay planted on the girder.
  const feet: [Pt, Pt] = [[0.73, level + 0.3], [1.1, level + 0.3]]
  person(g, b, { hip, lean, face: -1, hands, feet }, (neck, at, r) => {
    const legs: Pt[][] = [[hip, [0.87, level + 0.3], feet[1]], [hip, elbow(hip, feet[0], 0.21, 0.2, 1), feet[0]]]
    for (const leg of legs) { line(g, p.ink, 0.125, ...leg); line(g, p.pale, 0.07, ...leg) }
    line(g, p.b, 0.2, [hip[0] + (neck[0] - hip[0]) * 0.2, hip[1] + (neck[1] - hip[1]) * 0.2], neck)
    flatCap(g, p, at, r, -1)
    sleeve(g, p, b, hip, neck, hands[0])
  })
}
/** The pail is where the ball stops, and it goes up with it, and comes down again on its own. */
function pailed(l: Live, caught: number, go: number): Pt {
  const top = 1 - l.n
  const s = l.since(caught - 0.22)
  const d = go - caught + 0.22
  const away = 1 - smooth(ramp01(s, 0, 0.18)) + smooth(ramp01(s, d + 0.04, d + 0.26))
  const lift = s > 0.22 && s < d ? l.at(caught - 0.22 + s).y - (top + 0.02) : s >= d ? -0.12 * (1 - smooth(ramp01(s, d + 0.1, d + 0.5))) : 0
  return [0.46 * away, top + 0.02 + lift + 0.01 * away]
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
      rect(g, 0.28, y + 0.36, 1.18, 0.1, p.a, p.ink, 0.03)
    }
    const t = l.since(toss - 0.42)
    const low = l.at(Math.max(0, toss - 0.42 + t)).y
    // The shovel: aside for the ball to come up by, in under it, and through.
    const out = (1 - smooth(ramp01(t, 0.08, 0.24))) + smooth(ramp01(t, 0.75, 1.05))
    const flung = t < 0.3 ? 0 : kick(t - 0.42, 0.09, 0.42)
    const pan: Pt = [0.44 * out, Math.min(0.37 - 0.1 * smooth(ramp01(out, 0, 0.5)), (t > 0.16 && t < 0.42 ? low : 0.14) + BALL + 0.03 - 0.34 * flung)]
    const grips = [0.42 - 0.14 * out, 0.6 - 0.2 * out].map((u): Pt => [pan[0] + u, pan[1] + 0.02 - 0.13 * (u - 0.18) / 0.47]) as [Pt, Pt]
    // Both men stoop over the beam and straighten with the load.
    working(g, p, [0.76 + 0.2 * out, 0.18 - 0.16 * flung], 0.82 - 0.37 * out - 0.45 * flung, grips, 0)
    line(g, p.a, 0.046, [pan[0] + 0.18, pan[1] + 0.02], [pan[0] + 0.65, pan[1] - 0.11])
    for (const hand of grips) dot(g, ...hand, 0.039, p.ink, p.pale, 0.013)
    const pail = pailed(l, caught, go)
    const hold: Pt = [pail[0] + 0.24, pail[1] + 0.02]
    working(g, p, [0.83 + 0.59 * pail[0], top + 0.18 + 0.09 * pail[0]], 1.17 - 1.22 * pail[0], [[pail[0] + 0.215, pail[1] + 0.16], hold], top)
    oval(g, pail[0], pail[1], 0.24, 0.05)
    paint(g, p.pale, p.ink, 0.034)
    curve(g, [[pan[0] - 0.24, pan[1] - 0.05], [pan[0] - 0.12, pan[1] + 0.02], [pan[0] + 0.1, pan[1] + 0.03], [pan[0] + 0.24, pan[1] - 0.02]])
    paint(g, null, p.ink, 0.075)
  },
  over(l, { caught, go }) {
    const { g, pal: p } = l
    const pail = pailed(l, caught, go)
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
    // At a brisk tempo the water still needs to get all the way back into the basin before the next lift.
    const fall = Math.max(6.4, (n - 0.33) / (l.T - off) ** 2)
    const y = Math.min(0.17, over < 0 ? l.at(t).y : 0.5 - n + fall * over * over)
    const up = 0.37 - (y + BALL)
    if (up > 0) [p.b, p.a, p.ink].forEach((ink, i) => {
      // Three to a side, each a little shorter than the one inside it, and all of them turned over at the top.
      const h = up * (0.4 + 0.3 * i)
      const x = 0.27 - 0.11 * i
      const c = Math.min(0.062, h * 0.4)
      for (const s of [-1, 1]) {
        g.beginPath()
        g.moveTo(s * x * 0.7, 0.37)
        g.lineTo(s * x, 0.37 - h + c)
        g.arc(s * (x + c), 0.37 - h + c, c, s > 0 ? Math.PI : 0, s > 0 ? TAU : Math.PI, s < 0)
        g.lineTo(s * (x + 2 * c), 0.37 - h + c * (2.25 + 0.37 * (2 - i)))
        paint(g, null, ink, 0.05)
      }
    })
  },
  // It comes up from behind the lip of the basin.
  over({ g, pal: p }) {
    rect(g, -0.298, 0.4, 0.596, 0.096, p.b, p.ink, 0.029)
    rect(g, -0.42, 0.34, 0.84, 0.076, p.a, p.ink, 0.029)
  },
})

/* ------------------------------------------------------------------ straight down */

const APE = { hold: 0.1, per: 0.26, drop: 0.25, open: 0.13 }
/** He came up for the view. */
const ape = contraption<{ on: number; go: number }>({
  name: 'the ape on the tower', on: ['DDD', 'DDDD'], weight: 2,
  clear: (on) => Array.from({ length: runOf(on) }, (_, i): Pt => [1, i]),
  spills: (on) => [[0, runOf(on)]],
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, -0.5).to(0, -0.14).in(0, 0.02, 0.16, 'out')
    const start = path.t
    path.wait(APE.hold).in(0, n - 1, 0.14 + APE.per * (n - 1), 'inout')
    const go = path.t
    path.wait(APE.drop).in(0, n - 0.5, 0.57 - APE.drop, 'in')
    return { path, s: { on: start, go } }
  },
  draw(l, { on, go }) {
    const { g, pal: p, n } = l
    const end = n - 0.5
    rect(g, 1.19, -0.48, 0.1, 0.2, p.a, p.ink, 0.03)
    rect(g, 1.11, -0.32, 0.26, 0.2, p.pale, p.ink, 0.034)
    rect(g, 1.02, -0.16, 0.44, end + 0.08, p.pale, p.ink, 0.036)
    rect(g, 1.07, end - 0.05, 0.34, 0.05, p.a, p.ink, 0.026)
    rect(g, 0.99, end - 0.12, 0.5, 0.08, p.a, p.ink, 0.026)
    for (let y = 0.02; y < end - 0.3; y += 0.25) for (const u of [1.15, 1.33]) rect(g, u - 0.045, y, 0.09, 0.13, p.b)

    const t = l.since(on)
    const d = go - on
    const home = Math.min(l.T - 0.04, d + APE.drop + 0.12 + 0.42 * (n - 1))
    const back = ramp01(t, d + APE.drop, home)
    // Down is a slide. Up, his hand goes ahead and holds, and one foot, and he pulls up to them, and the other comes after.
    const steps = Math.max(2, Math.min(2 * (n - 1), Math.round((home - d - APE.drop) / 0.12)))
    const k = back * steps
    const u = back < 1 ? k % 1 : 0
    const pull = smooth(ramp01(u, 0.3, 0.95))
    const y = t < d ? l.at(on + t).y : n - 1 - (n - 1.02) * (back < 1 ? (Math.floor(k) + pull) / steps : 1)
    const each = Math.min(0.5, (n - 1.02) / steps)
    // Lift the palm just clear of the masonry on its way to the next grip.
    const reach = smooth(ramp01(u, 0, 0.3))
    const hand: Pt = [1.292 - 0.064 * Math.sin(reach * Math.PI), y - 0.05 - each * (reach - pull)]
    const release = d + APE.drop - 0.025
    const open = smooth(ramp01(t, release, release + APE.open)) * (1 - smooth(ramp01(back, 0.66, 1)))
    const leg = (hip: Pt, foot: Pt) => {
      const toes: Pt = [foot[0] + 0.117, foot[1] - 0.014]
      const pts = [hip, elbow(hip, foot, 0.28, 0.27, -1), foot, toes]
      line(g, p.ink, 0.184, ...pts)
      line(g, p.a, 0.122, ...pts)
    }
    leg([0.88, y + 0.2], [1.25, y + 0.2 + each * (pull - smooth(ramp01(u, 0.05, 0.5)))])
    curve(g, [[0.5, y - 0.06], [0.6, y - 0.34], [0.84, y - 0.42], [1.02, y - 0.26], [1.05, y + 0.06], [0.95, y + 0.3], [0.72, y + 0.3], [0.56, y + 0.16]], true)
    paint(g, p.a, p.ink, 0.036)
    leg([0.74, y + 0.17], [1.07, y + 0.37 + each * (pull - smooth(ramp01(u, 0.45, 1)))])
    const arm: Pt = [0.94, y - 0.2]
    // The far fingers curl together over the edge and travel with the wrist.
    const bend = elbow(arm, hand, 0.25, 0.3, -1)
    for (const [ink, more] of [[p.ink, 0.049], [p.a, 0]] as const) {
      line(g, ink, 0.154 + more, arm, bend, hand)
      for (const i of [-1, 0, 1]) {
        const [x, v] = hand
        curve(g, [[x, v + i * 0.039], [x + 0.105, v - 0.015 + i * 0.057], [x + 0.16, v + 0.02 + i * 0.064]])
        paint(g, null, ink, 0.034 + more * 0.7)
      }
    }
    // His face, which is not as fierce as they made out.
    frame(g, 0.576, y - 0.259, 0.07 - 0.21 * open, () => {
      dot(g, 0, 0, 0.192, p.a, p.ink, 0.032)
      dot(g, 0.168, 0.009, 0.055, p.a, p.ink, 0.022)
      curve(g, [[-0.164, -0.082], [-0.029, -0.109], [0.042, -0.073], [0.038, 0.031], [0.016, 0.134], [-0.081, 0.181], [-0.207, 0.142], [-0.227, 0.062]], true)
      paint(g, p.ink)
      for (const u of [-0.142, -0.048]) dot(g, u, -0.013 + open * 0.016, 0.022, p.pale)
      for (const u of [-0.151, -0.112]) dot(g, u, 0.058, 0.011, p.pale)
      curve(g, [[-0.171, 0.108], [-0.122, 0.117], [-0.071, 0.112]])
      paint(g, null, p.pale, 0.019)
    })
    // And the hand, with all the room in the world in it.
    const wrist: Pt = [0.27 + 0.161 * open + 0.046 * Math.sin(Math.PI * open), y + 0.26 + 0.014 * open]
    const near: Pt = [0.7, y - 0.02]
    const crook = elbow(near, wrist, 0.356, 0.248, -1)
    // Round the ball it is a cup. Open, his fingers are straight, and apart, and it hangs from the wrist.
    const [turn, curl] = [2.17 - 1.006 * open, 3.45 * (1 - 0.75 * open)]
    const heel: Pt = [wrist[0] - 0.03 * (1 - open), wrist[1] - 0.096 + 0.08 * open]
    const at = (s: number, out: number): Pt => {
      const h = turn + curl * s
      return [heel[0] + (Math.sin(h) - Math.sin(turn)) / curl + out * Math.sin(h), heel[1] - (Math.cos(h) - Math.cos(turn)) / curl - out * Math.cos(h)]
    }
    const along = (from: number, to: number, out: number, wide: number) => Array.from({ length: 9 }, (_, i) => at(from + ((to - from) * i) / 8, out * (1 + (wide * i) / 8)))
    const root = at(0.04 * open, 0.02 - 0.05 * open)
    const point = 5.15 - 2.217 * open
    const thumb = [0, 0.09, 0.18].map((s): Pt => [root[0] + s * Math.cos(point - 2 * s), root[1] + s * Math.sin(point - 2 * s)])
    for (const [ink, more] of [[p.ink, 0.043], [p.a, 0]] as const) {
      line(g, ink, 0.156 + more, near, crook, wrist)
      curve(g, [wrist, ...along(0, 0.34, 0, 0)])
      paint(g, null, ink, 0.145 + more)
      for (const i of [-1, 0, 1]) { curve(g, along(0.3, 0.593 - 0.035 * Math.abs(i), 0.054 * i, 0.7 * open)); paint(g, null, ink, 0.036 + more * 0.8) }
      curve(g, thumb)
      paint(g, null, ink, 0.06 + more)
    }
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
    // The board, and then the hotel it is on, which she comes out from behind.
    const spring = 0.05 * wobble(t - 0.05 > 0 ? t - 0.05 : 0, 0.7, 4)
    line(g, p.ink, 0.075, [1.24, 0.42], [0.54, 0.42 + spring])
    line(g, p.a, 0.03, [1.24, 0.42], [0.55, 0.42 + spring])
    line(g, p.ink, 0.034, [1.24, 0.24], [0.96, 0.402 + spring * 0.4])
    g.save()
    g.beginPath()
    g.rect(-0.5, -1, 1.72, water + 1.2)
    g.clip()
    const over = (head: number) => (q: number) => way(Math.max(0, Math.min(1, head - q * long)))
    if (over(at(t))(1)[1] < water + 0.16) swimmer(g, p, over(at(t)))
    // And the next one is already on her way out along it: she stops at the end, and goes up on her toes for the ball.
    const next = l.T - t
    if (next < 0.62) swimmer(g, p, over(long), way(0)[0] + 0.9 * smooth(ramp01(next, 0.2, 0.62)), smooth(ramp01(next, 0, 0.22)), smooth(ramp01(next, 0.2, 0.34)))
    g.restore()
    rect(g, 1.24, -0.49, 0.24, 0.91, p.pale, p.ink, 0.034)
    for (const y of [-0.32, 0.02]) rect(g, 1.31, y, 0.1, 0.18, p.b)
    rect(g, 1.21, -0.53, 0.3, 0.07, p.a, p.ink, 0.026)
    rect(g, 1.27, 0.45, 0.18, 0.05, p.a, p.ink, 0.026)
    rect(g, 1.21, 0.38, 0.3, 0.08, p.a, p.ink, 0.026)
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
/** All of her, from her hands at 0 to her toes at 1 along a dive; or so far `up` out of it, standing at x on the board, or on her way there. */
function swimmer(g: G, p: Pal, dive: (q: number) => Pt, x = 0, up = 0, walk = 0): void {
  const mix = (a: Pt, b: Pt): Pt => [a[0] + (b[0] - a[0]) * up, a[1] + (b[1] - a[1]) * up]
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  // Beside the line of the dive: there are two of most things.
  const by = (q: number, o: number): Pt => {
    const [[ax, ay], [bx, by], [mx, my]] = [dive(q - 0.02), dive(q + 0.02), dive(q)]
    const d = Math.hypot(bx - ax, by - ay) || 1
    return [mx - ((by - ay) / d) * o, my + ((bx - ax) / d) * o]
  }
  const hip: Pt = [x, 0]
  const neck: Pt = [x - 0.02, -0.3]
  const feet = stride(x, 0.36, 0.25 + (x - 0.66) / 0.52, 0.26).map(([u, v]): Pt => [u, 0.36 + (v - 0.36) * walk])
  const limb = (near: boolean, lw: number, ...pts: Pt[]) => {
    if (near) line(g, p.pale, lw + 0.036, ...pts)
    line(g, p.ink, lw, ...pts)
  }
  const arm = (s: 1 | -1) => {
    const hand: Pt = [x - 0.03 + (feet[s > 0 ? 1 : 0][0] - x) * 0.6, -0.02]
    limb(s > 0, 0.058, mix(by(0.38, 0.055 * s), [neck[0], neck[1] + 0.03]), mix(by(0.28, 0.1 * s), elbow(neck, hand, 0.16, 0.16, -1)), mix(by(0.165, 0.05 * s), hand))
  }
  arm(-1)
  for (const s of [-1, 1] as const) {
    const foot = feet[s > 0 ? 0 : 1]
    const knee = elbow(hip, foot, 0.2, 0.205, 1)
    const at = (q: number, to: Pt) => mix(by(q, 0.034 * s * (1.5 - q)), to)
    limb(s > 0, 0.066, at(0.64, hip), at(0.73, mid(hip, knee)), at(0.82, knee), at(0.88, mid(knee, foot)), at(0.94, foot))
    line(g, p.ink, 0.045, at(0.94, foot), at(1, [foot[0] - 0.07, foot[1]]))
  }
  taper(g, (f) => mix(dive(0.36 + 0.3 * f), [neck[0] + (hip[0] - neck[0]) * f, neck[1] + (hip[1] - neck[1]) * f + 0.03 * f]), (f) => 0.12 + 0.01 * f - 0.05 * Math.sin(Math.PI * f))
  paint(g, p.c, p.c, 0.035)
  const head = mix(dive(0.285), [x - 0.04, -0.42])
  const [nx, ny] = mix(dive(0.37), neck)
  frame(g, ...head, Math.atan2(head[0] - nx, ny - head[1]), () => {
    dot(g, 0, 0, 0.095, p.a, p.ink, 0.023)
    g.beginPath()
    g.arc(0, 0, 0.095, -Math.PI * 0.89, Math.PI * 0.19)
    paint(g, p.c, p.ink, 0.023)
    dot(g, -0.053, 0.018, 0.012, p.pale)
  })
  arm(1)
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
    rect(g, 0, 0, W, H, p.ground)
    for (let i = -6; i <= 6; i++) frame(g, 4.5, 4.38, i * 0.262, () => shape(g, mixHex(p.ground, p.b, 0.2), [0, 0], [-0.62, -9.5], [0.62, -9.5]))
    // A quieter brass than anything that goes by in front of it.
    dot(g, 4.5, 4.38, 1.66, mixHex(p.ground, p.a, 0.5))
    g.save()
    oval(g, 4.5, 4.38, 1.666, 1.666)
    g.clip()
    for (let i = 0; i < 8; i++) rect(g, 2.73, 4.07 + 0.22 * i, 3.54, i < 7 ? i * 0.014 + 0.018 : 0.5, p.ground)
    g.restore()
    // The rest of the town, with nobody in, and low where the sun is going down.
    const dark = mixHex(p.ground, p.pale, 0.62)
    rect(g, 0, H - 0.67, W, 0.67, dark)
    for (let i = 0; i < 11; i++) {
      const x = 0.4 + i * 0.82
      const h = rng.range(1.1, i > 2 && i < 8 ? 1.5 : 2.5)
      tower(g, x, H + 0.1, h)
      paint(g, dark, dark, 0.024)
      if (h > 1.62) line(g, dark, 0.042, [x, H + 0.1 - h], [x, H - 0.08 - h])
    }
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
        fan(g, p, 1.96, -1.16, 2.15, 1.36)
        rail(l, brass, [-0.5, 0], [0, 0])
        rail(l, brass, [4, -2], [4.5, -2])
        for (let i = 0; i < 5; i++) {
          const s = l.since(lifts[i])
          // Hold the landing until the ball has rolled the half-cell to the next step.
          const y = 0.189 + (s < 0.31 ? l.at(lifts[i] + s).y : (smooth(ramp01(s, 0.63, 1.08)) - 1 - i) * 0.4)
          rect(g, i - 0.5, y, 1, 0.45 - y, p.pale, p.ink, 0.026)
          rect(g, i - 0.5, y, 1, 0.09, p.a, p.ink, 0.021)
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
        office(g, p, 2.08, 0.42, 2.26, 2)
        rect(g, 1.78, 0.45, 0.6, 0.05, p.a, p.ink, 0.026)
        rect(g, 1.66, 0.38, 0.84, 0.08, p.a, p.ink, 0.026)
        // The wheel is held out from the top of the tower.
        line(g, p.ink, 0.06, [2.08, -2], [2.08, -3.02], [1.27, -3.02])
        line(g, p.ink, 0.04, [2.08, -2.62], [1.76, -3.02])
        rail(l, brass, [-0.5, 0], [1, 0])
        rail(l, brass, [1, -2], [2.5, -2])
        const y = l.at(start + 1.06 * trip(l, start, 1.06)).y
        const weight = -2 - y
        line(g, p.ink, 0.031, [1, y], [1, -3.02], [1.54, -3.02], [1.54, weight])
        frame(g, 1.27, -3.02, -y / 0.27, () => {
          dot(g, 0, 0, 0.27, p.pale, p.ink)
          for (const a of [0, Math.PI / 2]) frame(g, 0, 0, a, () => line(g, p.a, 0.047, [-0.24, 0], [0.24, 0]))
          dot(g, 0, 0, 0.07, p.ink)
        })
        rect(g, 1.465, weight - 0.29, 0.15, 0.58, p.a, p.ink, 0.027)
        for (const d of [-1, 1]) line(g, p.ink, 0.024, [1.475, weight + d * 0.195], [1.605, weight + d * 0.195])
        cab(g, p, 1, y, 0.89)
      },
    }),
    cocktail,
    ferry(brass, { name: 'the silver zephyr', on: 'RRRRRR', top: -2, bottom: 0, via: [[1.44, -1.39], [2.56, -1.39]], from: 0.92, to: 3.08,
      draw({ g, pal: p }, { x, y }) {
        // It goes nose first, and comes home tail first.
        frame(g, x, y - 0.39, 0, () => {
          for (const d of [-1, 1]) {
            poly(g, [[-0.83, d * 0.33], [-1.39, d * 0.59], [-1.345, d * 0.26], [-1.07, d * 0.12]])
            paint(g, p.b, p.ink, 0.036)
          }
          // The envelope swells at the nose and tapers to the root of the fins.
          const strake = (h: number) => {
            g.beginPath()
            g.moveTo(-1.377, 0)
            g.bezierCurveTo(-1.173, -h, 1.38, -1.59 * h, 1.38, 0)
            g.bezierCurveTo(1.38, 1.59 * h, -1.173, h, -1.377, 0)
            g.closePath()
          }
          strake(0.59)
          paint(g, p.a, p.ink, 0.042)
          strake(0.294)
          paint(g, p.pale, p.ink, 0.025)
          strake(0.132)
          paint(g, p.b, p.ink, 0.022)
        })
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
      // A ribbon microphone, suspended in a yoke clear of the grille.
      line(g, p.ink, 0.055, [0.5, 1.365], [0.5, 1.83])
      round(g, 0.19, 1.814, 0.62, 0.086, 0.03)
      paint(g, p.a, p.ink, 0.028)
      rect(g, 0.416, 1.728, 0.168, 0.084, p.pale, p.ink, 0.027)
      g.beginPath()
      g.arc(0.5, 0.973, 0.392, 0, Math.PI)
      paint(g, null, p.a, 0.049)
      for (const d of [-1, 1]) {
        const x = 0.5 + d * 0.392
        line(g, p.a, 0.049, [x, 0.777], [x, 0.976])
        line(g, p.ink, 0.06, [x, 0.777], [0.5 + d * 0.3, 0.777])
        dot(g, x, 0.777, 0.052, p.a, p.ink, 0.019)
      }
      round(g, 0.194, 0.128, 0.612, 1.115, 0.294)
      paint(g, p.pale, p.ink, 0.035)
      for (let i = -3; i <= 3; i++) {
        const w = 0.215 - (Math.abs(i) === 3 ? 0.061 : 0)
        for (const d of [-1, 1]) line(g, p.a, 0.053, [0.5 + d * 0.056, 0.682 + i * 0.11], [0.5 + d * w, 0.682 + i * 0.11])
      }
    } },
    { w: 1, h: 1, max: 1, draw(g, p) {
      dot(g, 0.5, 0.5, 0.39, p.pale, p.a)
      dot(g, 0.5, 0.5, 0.31, p.pale, p.ink, 0.019)
      for (let i = 0; i < 4; i++) frame(g, 0.5, 0.5, i * Math.PI / 2, () => rect(g, -0.014, -0.31, 0.028, 0.055, p.ink))
      line(g, p.ink, 0.031, [0.39, 0.33], [0.5, 0.5], [0.72, 0.41])
    }, live(g, p, t) { frame(g, 0.5, 0.5, Math.PI * t / 30, () => line(g, p.c, 0.018, [0, 0.06], [0, -0.28])) } },
    { w: 2, h: 1, max: 1, draw(g, p) {
      for (let i = 0; i < 4; i++) {
        const w = 0.91 - i * 0.16
        rect(g, 1 - w, 0.26 + i * 0.12, 2 * w, 0.06, p.a)
      }
      dot(g, 1, 0.46, 0.26, p.b, p.ink)
      dot(g, 1, 0.46, 0.13, p.ink)
    } },
    { w: 2, h: 1, max: 1, of: 'ballroom staircase', draw(g, p) { fan(g, p, 1, 0.86, 0.82, 1.46) } },
    { w: 1, h: 1, draw(g, p) { frame(g, 0.5, 0.5, Math.PI / 4, () => { for (const r of [0.3, 0.22, 0.14]) rect(g, -r, -r, r * 2, r * 2, p.pale, p.ink, 0.027) }) } },
  ],
}
