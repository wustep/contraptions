import { H, W } from '../atlas'
import { BALL, contraption, curve, disc, elbow, ends, even, exitOf, frame, glass, kick, line, oval, paint, Path, poly, ramp01, rect, row, runMarks, runOf, runPath, smooth, TAU, V, wobble, type G, type Live, type Pal, type Pt, type Realm, type Rng } from '../kit'
import { makeRng } from '../../../../../src/core/rng'
import { shuttle } from '../figures'
import { hangers, lit, nailed, SX, SY, trapeze } from '../great/modern'
import { universe } from '../great/third'

/** A white room with things hanging in it. Everything is balanced on something else, and all of it has a shadow. */

/** The track, for a bit of it on its own. */
const strung = (g: G, ink: string, a: Pt, b: Pt): void => line(g, ink, 0.032, [a[0], a[1] + 0.22], [b[0], b[1] + 0.22])
/** How high a wire bent through `pts` is at `x`, for whatever hangs from it. */
function bowed(pts: Pt[], x: number): number {
  let i = 0
  while (i < pts.length - 2 && x > pts[i + 1][0]) i++
  const [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]]
  const f = (x - b[0]) / (c[0] - b[0])
  const [m, n] = [(c[1] - a[1]) / 2, (d[1] - b[1]) / 2]
  return b[1] + f * m + f * f * (3 * (c[1] - b[1]) - 2 * m - n) + f * f * f * (2 * (b[1] - c[1]) + m + n)
}
const LEAVES = ['red', 'black', 'yellow', 'white', 'black', 'red'] as const
/** A sheet-metal leaf hung by its stem end. */
function vane(g: G, x: number, y: number, a: number, s: number, fill: string): void {
  frame(g, x, y, a, () => {
    curve(g, [[-0.02, 0], [-0.17, 0.12], [-0.2, 0.3], [-0.06, 0.46], [0.12, 0.4], [0.18, 0.2], [0.1, 0.03]], true)
    paint(g, fill)
  }, s)
}
/** A mobile: an arm, a leaf at the short end, and another arm at the long end, and so on down. */
function hang(g: G, pal: Pal, rng: Rng, x: number, y: number, w: number, depth: number, ink: (c: string) => string, side: 1 | -1, t = 0, from?: number): void {
  const drop = rng.range(0.14, 0.24)
  if (from === undefined) nailed(g, ink(pal.wire), 0.014, x, y - drop, y - 0.05)
  else line(g, ink(pal.wire), 0.014, [x, from], [x, y - 0.05])
  const a = side * rng.range(0.1, 0.26) + Math.sin(t * 0.7 + depth * 1.9 + x) * 0.05
  // Seen turning: the arm comes round toward you and is shorter for it.
  const round = 0.86 + 0.14 * Math.cos(t * 0.45 + depth * 2.3)
  const long = w * 0.62 * round
  const short = w * 0.38 * round
  const e1: Pt = [x + side * long * Math.cos(a), y + Math.abs(long * Math.sin(a)) + 0.06]
  const e0: Pt = [x - side * short, y - 0.02]
  curve(g, [e0, [x, y - 0.05], e1])
  paint(g, null, ink(pal.wire), 0.022)
  vane(g, e0[0], e0[1], rng.range(-0.5, 0.5) + Math.sin(t * 1.1 + depth) * 0.09, rng.range(0.7, 1.05), ink(pal[rng.pick(LEAVES)]))
  if (depth > 0) hang(g, pal, rng, e1[0], e1[1] + 0.2, w * 0.74, depth - 1, ink, (-side) as 1 | -1, t, e1[1])
  else vane(g, e1[0], e1[1], rng.range(-0.4, 0.4) + Math.sin(t * 1.3 + 2) * 0.1, 0.8, ink(pal[rng.pick(LEAVES)]))
}

/* ------------------------------------------------------------------ a mobile, big enough to walk under */

/** When a ball lands on each plate, how long it stays, and how long it is in the air between. */
const LAND = [0.5, 1.42, 2.34]
const STAY = 0.5
const swing = (x: number, y: number, a: number, dx: number, dy: number): Pt => [x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a)]
/** How the whole of it hangs, `t` seconds in: whatever one plate goes down by, something else goes up. */
function poise(t: number) {
  const dip = LAND.map((at) => { const s = (((t - at) % 2) + 2) % 2; return kick(s, 0.2, 1.15) + wobble(Math.max(0, s - 0.9), 1.1, 1.5) * 0.14 })
  const hub: Pt = [1.94, -2.22]
  const a = -0.03 - (dip[0] - dip[1] * 0.5 - dip[2] * 0.3) * 0.13
  const [l1, r1] = [swing(...hub, a, -1.16, 0.3), swing(...hub, a, 0.98, 0.2)]
  const b = 0.02 - (dip[1] - dip[2] * 0.7) * 0.15
  const mid: Pt = [r1[0], r1[1] + 0.22]
  const [l2, r2] = [swing(...mid, b, -0.92, 0.28), swing(...mid, b, 0.72, 0.16)]
  const c = -dip[2] * 0.22
  const low: Pt = [r2[0], r2[1] + 0.2]
  const [l3, r3] = [swing(...low, c, -0.46, 0.16), swing(...low, c, 0.52, 0.12)]
  const plate = ([x, y]: Pt, down: number, i: number): Pt => [x, y + down + dip[i] * 0.05]
  return { hub, l1, r1, mid, l2, r2, low, l3, r3, plates: [plate(l1, 2.14, 0), plate(l2, 1.94, 1), plate(l3, 1.62, 2)], dip }
}
const PLATE = ['red', 'black', 'yellow'] as const
const greatMobile = contraption<null>({
  name: 'the great mobile',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), [2, 1]],
  make() {
    const p = new Path()
    const seat = (i: number, u: number, t: number): Pt => { const [x, y] = poise(t).plates[i]; return [x + u, y - 0.21 - u * u * 0.3] }
    LAND.forEach((at, i) => {
      const [x, y] = seat(i, -0.2, at)
      if (i) p.hop(x, y, at - p.t, 0.34)
      else { p.to(0.1, 0); p.hop(x, y, at - p.t, 0.1) }
      p.along((f) => seat(i, -0.2 + 0.4 * f, at + STAY * f), STAY, 14)
    })
    p.hop(4.08, 0, 0.42, 0.3).to(4.5, 0)
    return { path: p, s: null }
  },
  draw(l) {
    const { g, pal } = l
    const m = poise(l.tau)
    lit(g, (ink) => {
      const wire = (w: number, ...pts: Pt[]) => { curve(g, pts); paint(g, null, ink(pal.wire), w) }
      strung(g, ink(pal.wire), [-0.5, 0], [0.16, 0])
      strung(g, ink(pal.wire), [4.0, 0], [4.5, 0])
      nailed(g, ink(pal.wire), 0.018, m.hub[0], -2.46, m.hub[1])
      const arm = (a: Pt, at: Pt, b: Pt): Pt[] => [a, [(a[0] + at[0]) / 2, at[1] + (a[1] - at[1]) / 4], at, [(b[0] + at[0]) / 2, at[1] + (b[1] - at[1]) / 4], b]
      for (const [a, at, b] of [[m.l1, m.hub, m.r1], [m.l2, m.mid, m.r2], [m.l3, m.low, m.r3]]) wire(0.03, ...arm(a, at, b))
      wire(0.016, m.r1, m.mid)
      wire(0.016, m.r2, m.low)
      // The plates, on their wires.
      for (const [i, [x, y]] of m.plates.entries()) {
        const top = [m.l1, m.l2, m.l3][i]
        line(g, ink(pal.wire), 0.016, top, [x, y - 0.62])
        line(g, ink(pal.wire), 0.016, [x - 0.44, y - 0.05], [x, y - 0.62], [x + 0.44, y - 0.05])
        curve(g, [[x - 0.56, y - 0.12], [x - 0.3, y - 0.01], [x, y + 0.02], [x + 0.3, y - 0.01], [x + 0.56, y - 0.12], [x + 0.34, y + 0.11], [x, y + 0.17], [x - 0.34, y + 0.11]], true)
        paint(g, ink(pal[PLATE[i]]))
      }
      // What they are balanced against.
      const [ex, ey] = m.r3
      line(g, ink(pal.wire), 0.014, [ex, ey], [ex, ey + 0.6])
      for (let i = 0; i < 3; i++) vane(g, ex, ey + 0.2 + i * 0.2, Math.sin(l.clock * 0.8 + i * 1.7) * 0.18 + (i % 2 ? 0.9 : -0.9), 0.5 - i * 0.05, ink(pal[['white', 'red', 'black'][i]]))
      for (const [i, [dx, c, s]] of ([[-0.42, 'black', 0.8], [-0.2, 'white', 0.55], [0.16, 'yellow', 0.5]] as const).entries()) {
        const x = m.hub[0] + dx
        const y = bowed(arm(m.l1, m.hub, m.r1), x)
        line(g, ink(pal.wire), 0.014, [x, y], [x, y + 0.16])
        vane(g, x, y + 0.16, Math.sin(l.clock * 0.7 + i * 2.1) * 0.24, s, ink(pal[c]))
      }
    })
  },
})

/** A wire going round and down: its radius, and where it is `f` of the way. */
const COIL = 0.34
const ROUNDS = 2.25
const spiral = (cx: number, f: number): Pt => [cx - Math.cos(f * ROUNDS * TAU) * COIL, f + Math.sin(f * ROUNDS * TAU) * 0.07]
/** The side of the wire that is behind the ball (-1), or in front of it (1), with a shiver where a ball has been. */
function half(g: G, l: Live, s: { a: number; b: number; cx: number }, side: 1 | -1, ink: string): void {
  const N = 90
  let on: Pt[] = []
  const end = () => { if (on.length > 1) { curve(g, on); paint(g, null, ink, 0.034) } on = [] }
  for (let i = 0; i <= N; i++) {
    const f = i / N
    // It is held at both ends.
    const shake = wobble(l.since(s.a + f * (s.b - s.a)), 0.6, 3) * 0.03 * Math.min(1, f * 6, (1 - f) * 6)
    const [x, y] = spiral(s.cx, f)
    if (Math.sin(f * ROUNDS * TAU) * side >= -0.02) on.push([x, y + 0.21 + shake])
    else end()
  }
  end()
}

/** Over the shoulder of it and down. */
const down = even([[-0.3, -0.02], [-0.1, 0.0], [0.09, 0.14], [0.2, 0.42], [0.27, 0.7], [0.38, 0.92], [0.5, 1]])
/** How low the wire is where he is on it. */
const slack = (x: number, n: number): number => 1.12 + 0.44 * ((x + 0.46) / (n - 0.08)) * ((n - 0.54 - x) / (n - 0.08))

/** The catcher's fingers and shoulders go up with the ball, down with the empty bar. */
const caught = (l: Live, s: { a: number; b: number }): number => {
  const k = l.since(s.a)
  return k < s.b - s.a ? l.at(s.a + k).y : 0.26 + (1.1 - l.n) * shuttle(l, s.a, s.b)
}
/** How far open the hands of the catcher are: shut from the ball's coming to its going. */
const letGo = (l: Live, s: { a: number; b: number }): number => Math.min(smooth(ramp01(l.since(s.a), s.b - s.a, s.b - s.a + 0.12)), smooth(ramp01(l.until(s.a), 0.02, 0.2)))

/** The gong: the peg it hangs from, how far down, how big, and how near a ball is when they touch. */
const [PEG, DROP, GONG] = [-0.56, 0.3, 0.17]
const TOUCH = Math.sqrt((GONG + BALL) ** 2 - (PEG + DROP) ** 2)
/** How far round a ball `d` cells past the middle has to have lifted it to get by. */
const lifted = (d: number): number => {
  let a = 0
  while (a < 1.4 && Math.hypot(Math.sin(a) * DROP - d, PEG + Math.cos(a) * DROP) < GONG + BALL) a += 0.01
  return a
}

export const mobile: Realm = {
  id: 'mobile',
  school: 'Painted sheet metal and wire, hanging',
  names: [['Untitled, with', 'Mobile for', 'Nine Leaves and', 'Small Wind under'], ['a Blue Ball', 'an Empty Room', 'the Red Paddle', 'a Brass Gong', 'Something Falling', 'the Afternoon']],
  pals: [
    { ground: '#c5cec8', ink: '#26282a', wire: '#2d2f2f', red: '#d8392b', black: '#232425', yellow: '#efb52b', white: '#f7f5ee', brass: '#c99b45', deep: '#d8392b', glow: '#f7f5ee' },
    { ground: '#d9d5c9', ink: '#26282a', wire: '#2d2a28', red: '#e04a2a', black: '#2a2624', yellow: '#f0c03e', white: '#fbf8f0', brass: '#c08f3c', deep: '#232425', glow: '#efb52b' },
    { ground: '#cfc4bf', ink: '#2a2528', wire: '#322c2c', red: '#c92f33', black: '#241f21', yellow: '#e8a93a', white: '#f7f0ea', brass: '#b98a45', deep: '#c92f33', glow: '#f7f0ea' },
  ],
  ring: { fill: '#232425', ink: '#d8392b', lw: 0.03 },
  ball: (g, b) => {
    g.save()
    g.globalAlpha *= 0.2
    disc(g, b.x + SX, b.y + SY, b.r)
    paint(g, '#1c2420')
    g.restore()
    glass(g, b)
  },
  ground(g, pal, rng) {
    rect(g, 0, 0, W, H, pal.ground)
    // The window, on the wall.
    const x = rng.range(0.6, 5.4)
    g.globalAlpha = 0.34
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) {
      const a = x + i * 1.15 + j * 0.42
      const b = 1.2 + j * 1.35
      poly(g, [[a, b], [a + 1.05, b + 0.2], [a + 1.45, b + 1.45], [a + 0.4, b + 1.22]])
      paint(g, '#fffbe6')
    }
    g.globalAlpha = 1
    const s = g.createLinearGradient(0, 0, 0, H)
    s.addColorStop(0, 'rgba(255,255,255,0.16)')
    s.addColorStop(1, 'rgba(30,40,40,0.2)')
    g.fillStyle = s
    g.fillRect(0, 0, W, H)
  },
  track(g, pal, run) {
    g.lineCap = 'butt'
    lit(g, (ink) => {
      for (const d of [-0.22, 0.22]) { runPath(g, run, d); paint(g, null, ink(pal.wire), 0.032) }
      runMarks(run, 0.5, (x, y, a) => frame(g, x, y, a, () => line(g, ink(pal.wire), 0.022, [0, -0.22], [0, 0.22])))
      ends(run, (x, y, a) => frame(g, x, y, a, () => { if (Math.abs(Math.sin(a)) < 0.5) for (const d of [-0.22, 0.22]) { curve(g, [[-0.02, d], [0.07, d * 1.2], [0.06, d * 1.6], [-0.02, d * 1.55]]); paint(g, null, ink(pal.wire), 0.032) } }))
    })
  },
  kit: [
    trapeze,
    greatMobile,
    universe,
    hangers,
    contraption<{ a: number; b: number; x: number; len: number }>({
      name: 'the red paddle',
      weight: 2,
      on: ['RRR', 'RRRR'],
      clear: (on) => [[(runOf(on) - 1) >> 1, -1]],
      leans: (on) => (on === 'RRR' ? [[1, -1]] : []),
      make(_rng, on) {
        const n = runOf(on)
        const x = n / 2 - 0.5
        const len = n / 2 - 0.12
        const p = new Path()
        p.to(-0.32, -0.02)
        const a = p.t
        const d = n * 0.52
        // Down the paddle as it goes over: slow while it is level, then away.
        p.along((f) => {
          const u = -len + 0.24 + (2 * len - 0.34) * (f * f * 0.75 + f * 0.25)
          const t = tilt(f)
          return [x + u * Math.cos(t), 0.12 + u * Math.sin(t) - 0.16 + u * u * -0.03]
        }, d, 26)
        const b = p.t
        p.to(n - 0.5, 0, 2)
        return { path: p, s: { a, b, x, len } }
      },
      draw(l, s) {
        const { g, pal } = l
        const k = l.since(s.a)
        const d = s.b - s.a
        // It is level again, and still, by the time the next one comes, however soon that is.
        const q = Math.min(d, l.T - 0.2)
        const rest = l.T - q
        const t = k < q ? tilt(k / d) : tilt(q / d) + (tilt(0) - tilt(q / d)) * smooth(Math.min(1, (k - q) / Math.min(0.5, rest))) + (rest > 0.4 ? wobble(Math.max(0, k - q - 0.2), Math.min(1, rest - 0.2), 2) * 0.08 : 0)
        lit(g, (ink) => {
          for (const [e, o] of [[-1, 0.7], [1, 0]] as const) {
            const y = -1.25
            line(g, ink(pal.wire), 0.016, [s.x, y - 0.1], [s.x + e * 0.3, y + 0.1])
            vane(g, s.x + e * 0.3, y + 0.1, Math.sin(l.clock * 0.9 + o) * 0.35 - e * 0.2, 0.55, ink(e < 0 ? pal.yellow : pal.black))
          }
          frame(g, s.x, 0.12, t, () => {
            const top = (f: number, lip = 0): Pt => [s.len * f, 0.04 - 0.03 * (s.len * f) ** 2 - lip]
            curve(g, [top(-1, 0.04), top(-0.6), top(-0.3), top(0), top(0.3), top(0.6), top(0.85), top(1, 0.02), [s.len * 0.92, 0.09], [s.len * 0.4, 0.17], [-s.len * 0.3, 0.19], [-s.len * 0.85, 0.12]], true)
            paint(g, ink(pal.red))
          })
          // It hangs by the middle.
          const [px, py] = swing(s.x, 0.12, t, 0, 0.11)
          line(g, ink(pal.wire), 0.02, [s.x, -1.45], [px, py])
          disc(g, s.x, -1.45, 0.026)
          paint(g, ink(pal.wire))
          disc(g, px, py, 0.035)
          paint(g, ink(pal.wire))
        })
      },
    }),
    contraption<{ on: number; off: number }>({
      name: 'the one on the wire',
      weight: 1.8,
      on: ['RRR', 'RRRR'],
      clear: (on) => row(runOf(on), 1),
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path().to(0, 0).wait(0.03)
        const a = p.t
        p.along((f) => { const x = (n - 1) * f; return [x, slack(x, n) - slack(0, n)] }, 0.42 + 0.33 * (n - 1), 16)
        const b = p.t
        p.wait(0.03).to(n - 0.5, 0)
        return { path: p, s: { on: a, off: b } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const k = l.since(s.on)
        const d = s.off - s.on
        const back = smooth(ramp01(k, d + 0.08, l.T - 0.1))
        const at = (n - 1) * (k < d ? k / d : 1 - back)
        // He leans the way he is going, once he is, and is upright again when he stops.
        const q = Math.min(0.16, (l.T - d - 0.18) / 3)
        const between = (a: number, b: number) => smooth(ramp01(k, a, a + q)) * (1 - smooth(ramp01(k, b - q, b)))
        const lean = between(0, d) - between(d + 0.08, l.T - 0.1)
        // A touch of a wobble, and more of one with nothing on his head. With something there, it is the wheel that gives and not the saucer.
        const load = Math.max(1 - smooth(ramp01(k, d, d + 0.2)), 1 - smooth(ramp01(l.until(s.on), 0, 0.2)))
        const tip = Math.sin(l.clock * 5.3) * (0.075 - 0.045 * load) + lean * 0.05
        const x = at - load * Math.sin(tip)
        const y = slack(x, n)
        const turn = x / 0.17 - tip
        lit(g, (ink) => {
          for (const e of [-0.46, n - 0.54]) { line(g, ink(pal.wire), 0.034, [e, 0.24], [e, 1.4]); line(g, ink(pal.wire), 0.03, [e - 0.1, 1.42], [e + 0.1, 1.42]) }
          strung(g, ink(pal.wire), [-0.5, 0], [-0.22, 0])
          strung(g, ink(pal.wire), [n - 0.78, 0], [n - 0.5, 0])
          line(g, ink(pal.wire), 0.022, [-0.46, 1.12], [x, y], [n - 0.54, 1.12])
          frame(g, x, y, tip, () => {
            // The wheel, and his feet going round with it.
            disc(g, 0, -0.17, 0.165)
            paint(g, null, ink(pal.black), 0.032)
            // Opposite pedals on opposite spokes.
            for (const a of [turn, turn + Math.PI / 2]) {
              const [dx, dy] = [Math.cos(a) * 0.155, Math.sin(a) * 0.155]
              line(g, ink(pal.wire), 0.011, [-dx, -0.17 - dy], [dx, -0.17 + dy])
            }
            line(g, ink(pal.wire), 0.024, [0, -0.17], [0, -0.54])
            for (const [o, w] of [[Math.PI, 0.026], [0, 0.034]] as const) {
              const foot: Pt = [Math.cos(turn + o) * 0.075, -0.17 + Math.sin(turn + o) * 0.075]
              const hip: Pt = [0, -0.54]
              line(g, ink(pal.black), w, hip, elbow(hip, foot, 0.23, 0.23, -1), foot, [foot[0] + 0.07, foot[1]])
            }
            line(g, ink(pal.black), 0.04, [-0.07, -0.54], [0.07, -0.54])
            // A tin coat, a wire head, and a pole with a leaf at either end of it.
            poly(g, [[-0.075, -0.55], [0.065, -0.55], [0.085, -0.84], [-0.085, -0.84]])
            paint(g, ink(pal.red))
            const rod = Math.sin(l.clock * 5.3 + 2.2) * 0.13
            for (const e of [-1, 1]) line(g, ink(pal.black), 0.028, [e * 0.08, -0.79], [e * 0.17, -0.68], [e * 0.2, -0.66 + e * rod * 0.2])
            curve(g, [[-0.5, -0.58 - rod * 0.5], [0, -0.67], [0.5, -0.58 + rod * 0.5]])
            paint(g, null, ink(pal.wire), 0.022)
            vane(g, -0.5, -0.59 - rod * 0.5, 0.2 + rod, 0.4, ink(pal.yellow))
            vane(g, 0.5, -0.59 + rod * 0.5, -0.2 + rod, 0.4, ink(pal.black))
            disc(g, 0, -0.905, 0.066)
            paint(g, ink(pal.white), ink(pal.black), 0.026)
            if (ink(pal.black) === pal.black) for (const e of [-0.022, 0.028]) { disc(g, e + 0.006, -0.91, 0.009); paint(g, pal.black) }
            // He has a saucer on his head for it.
            curve(g, [[-0.16, -1.0], [-0.16, -1.0], [-0.08, -0.965], [0, -0.955], [0.08, -0.965], [0.16, -1.0], [0.16, -1.0]], true)
            paint(g, ink(pal.black), ink(pal.black), 0.018)
          })
        })
      },
    }),
    contraption<{ gulp: number; tail: number; x: number }>({
      name: 'the wire fish',
      weight: 1.8,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const x = n / 2 - 0.5
        const p = new Path().to(x - 0.52, 0)
        const gulp = p.t
        p.to(x + 0.5, 0.02, 1.35)
        const tail = p.t
        p.to(n - 0.5, 0, 2.2)
        return { path: p, s: { gulp, tail, x } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const near = Math.max(0, 1 - l.until(s.gulp) / 0.35)
        const open = Math.max(near, 1 - ramp01(l.since(s.gulp), 0.1, 0.4))
        const flick = kick(l.since(s.tail - 0.1), 0.1, 0.8)
        const sway = Math.sin(l.clock * 1.1) * 0.03
        const BACK: Pt[] = [[-0.42, -0.27], [-0.06, -0.38], [0.3, -0.24], [0.52, -0.06], [0.73, -0.28 - flick * 0.1]]
        lit(g, (ink) => {
          curve(g, [[-0.5, 0.22], [n / 2 - 0.5, 0.25], [n - 0.5, 0.22]])
          paint(g, null, ink(pal.wire), 0.032)
          frame(g, s.x, 0, sway, () => {
            // One wire, all the way round, and it does not quite meet at the mouth.
            curve(g, [[-0.66, -0.05 - open * 0.17], [-0.42, -0.27], [-0.06, -0.38], [0.3, -0.24], [0.52, -0.06], [0.73, -0.28 - flick * 0.1], [0.79, -0.26 - flick * 0.1], [0.67, 0.0], [0.79, 0.26 + flick * 0.1], [0.73, 0.28 + flick * 0.1], [0.52, 0.08], [0.3, 0.27], [-0.06, 0.38], [-0.42, 0.27], [-0.66, 0.06 + open * 0.17]])
            paint(g, null, ink(pal.black), 0.045)
            curve(g, [[-0.34, -0.3], [-0.26, 0], [-0.34, 0.3]])
            paint(g, null, ink(pal.wire), 0.024)
            disc(g, -0.46, -0.13, 0.05)
            paint(g, ink(pal.white), ink(pal.wire), 0.022)
            // Bits of glass and tin, on threads.
            for (let i = 0; i < 5; i++) {
              const x = -0.16 + i * 0.125
              const top = bowed(BACK, x)
              const push = kick(l.since(s.gulp + 0.22 + i * 0.09), 0.08, 0.7) * 0.7
              frame(g, x, top, Math.sin(l.clock * 1.4 + i) * 0.12 - push, () => {
                const d = 0.12 + (i % 3) * 0.07
                line(g, ink(pal.wire), 0.012, [0, 0], [0, d + 0.02])
                if (i % 2) disc(g, 0, d + 0.05, 0.055)
                else poly(g, [[-0.05, d + 0.02], [0.06, d], [0.04, d + 0.13]])
                paint(g, ink([pal.yellow, pal.red, pal.white, pal.brass, pal.black][i]))
              })
            }
          })
        })
      },
    }),
    contraption<{ hit: number; cx: number }>({
      name: 'the teeterboard',
      weight: 2.2,
      on: ['RRURR', 'RRUR', 'RURR', 'RUR'],
      clear: (on) => (on.startsWith('RR') ? [[0, -1]] : []),
      leans: (on) => (on === 'RUR' ? [[1, 0], [1, -1]] : [[on.startsWith('RR') ? 2 : 1, 0]]),
      make(_rng, on) {
        const [ex, ey] = exitOf(on)
        const cx = on.startsWith('RR') ? 0.62 : 0.06
        const p = new Path().to(cx - 0.44, 0.06).wait(0.08)
        const hit = p.t
        p.hop(ex - 0.06, ey, 0.4 + (ex - cx) * 0.14, 0.42).to(ex, ey)
        return { path: p, s: { hit, cx } }
      },
      draw(l, s) {
        const { g, pal, T } = l
        const x = s.cx
        const k = l.since(s.hit)
        // He comes down on one end just as it comes to rest on the other, every time.
        const tip = k < 0.08 ? k / 0.08 : k < 0.5 ? 1 : 1 - smooth(ramp01(k, 0.5, 0.95))
        const a = -0.24 + tip * 0.44
        // With the way out right over his head he does not jump, and does it all from the knees.
        const low = l.n < 3
        // His feet lie along the board, which turns up a little at the far end.
        const [out, lie] = low ? [0.3, Math.sin(a)] : [0.48, Math.sin(a) - 0.17]
        const board: Pt = [x + out * Math.cos(a), 0.18 + out * Math.sin(a) - (low ? 0.008 : 0.03)]
        // Down into them as he lands, until the ball is over his hat, and up out of them as he goes.
        const go = Math.max(0.16 * T, 0.34)
        const up = low || k < go ? 0 : Math.sin(((k - go) / (T - go)) * Math.PI) * 0.66
        const crouch = low
          ? 0.13 * Math.max(1 - ramp01(k, 0, 0.08), smooth(ramp01(k, T - 0.36, T - 0.04))) + 0.05 * Math.sin(ramp01(k, 0.5, 1) * Math.PI)
          : 0.13 * smooth(ramp01(k, 0, 0.12)) * (1 - smooth(ramp01(k, go - 0.1, go)))
        lit(g, (ink) => {
          line(g, ink(pal.wire), 0.032, [-0.5, 0.22], [x - 0.49, 0.25])
          poly(g, [[x - 0.15, 0.5], [x, 0.2], [x + 0.15, 0.5]])
          paint(g, ink(pal.black))
          frame(g, x, 0.18, a, () => { curve(g, [[-0.5, -0.05], [-0.26, 0.0], [0.3, 0.0], [0.6, -0.05], [0.3, 0.06], [-0.26, 0.06]], true); paint(g, ink(pal.red)) })
          // A clown, of one wire and a bit of cloth.
          const [cx, cy] = [board[0] - 0.02, board[1] - up]
          const hip = cy - 0.3 + crouch
          const w = ink(pal.wire)
          const spread = 0.07 + 0.08 * smooth(ramp01(up, 0.05, 0.5))
          const lift = up * 1.1 - 0.25
          const slope = lie * (1 - smooth(ramp01(up, 0, 0.14)))
          for (const e of [-1, 1] as const) {
            const foot: Pt = [cx + e * spread, cy + e * spread * slope]
            line(g, w, 0.026, [cx, hip], elbow([cx, hip], foot, 0.17, 0.17, -e as 1 | -1), foot, [foot[0] + e * 0.06, foot[1] + e * 0.06 * slope])
            const [neck, hand]: Pt[] = [[cx, hip - 0.24], [cx + e * 0.25 * Math.cos(lift), hip - 0.24 - 0.25 * Math.sin(lift)]]
            line(g, w, 0.026, neck, elbow(neck, hand, 0.13, 0.13, e), hand)
          }
          line(g, w, 0.026, [cx, hip - 0.24], [cx, hip - 0.26])
          poly(g, [[cx - 0.09, hip - 0.24], [cx + 0.09, hip - 0.24], [cx + 0.13, hip + 0.02], [cx - 0.13, hip + 0.02]])
          paint(g, ink(pal.yellow))
          disc(g, cx, hip - 0.34, 0.075)
          paint(g, ink(pal.white), w, 0.022)
          if (w === pal.wire) for (const e of [-0.026, 0.026]) { disc(g, cx + e, hip - 0.345, 0.009); paint(g, w) }
          poly(g, [[cx - 0.075, hip - 0.38], [cx + 0.075, hip - 0.38], [cx + 0.02, hip - 0.56]])
          paint(g, ink(pal.red))
        })
      },
    }),
    contraption<{ on: number; off: number; cx: number }>({
      name: 'the red stabile',
      weight: 2,
      on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      clear: (on) => (on.startsWith('RR') ? [[0, 1]] : []),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path().to(cx - 0.3, -0.02)
        const at = p.t
        p.run((f) => { const [x, y] = down(f); return [x + cx, y] }, 1.7, 2.4)
        const off = p.t
        p.to(...exitOf(on))
        return { path: p, s: { on: at, off, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const k = l.since(s.on)
        const d = s.off - s.on
        const ex = l.at(1e9).x
        // It gives as it is gone over, being only made of plate; and then it says so for a while.
        const give = k < d ? Math.sin((k / d) * Math.PI) * 0.035 : wobble(k - d, Math.min(1.6, l.T - d), 1.6) * 0.03
        lit(g, (ink) => {
          // Both wires tuck under the plate, even at the furthest point of its swing.
          strung(g, ink(pal.wire), [-0.5, 0], [s.cx - 0.25, 0])
          strung(g, ink(pal.wire), [s.cx + 0.41, 1], [ex, 1])
          l.led = true
          frame(g, s.cx, 1.46, give, () => {
            g.translate(0, -1.46)
            const red = ink(pal.red)
            const back = (f: number, o: number): Pt => { const [x, y] = down(f); const [u, v] = down(Math.min(1, f + 0.02)); const [w, z] = down(Math.max(0, f - 0.02)); const q = Math.hypot(u - w, v - z) || 1; return [x - ((v - z) / q) * o, y + ((u - w) / q) * o] }
            const N = 16
            // One sheet, that is legs at one end and at the other the way down.
            poly(g, [...Array.from({ length: N + 1 }, (_, i) => back(i / N, 0.215)), [0.5, 1.29], [0.4, 1.3], ...Array.from({ length: 9 }, (_, i) => back(0.86 - i * 0.062, 0.32 + Math.sin((i / 8) * Math.PI) * 0.05)), [-0.06, 1.46], [-0.17, 1.46], [-0.18, 0.72], [-0.36, 1.46], [-0.49, 1.46], [-0.4, 0.5]])
            paint(g, red)
            if (red !== pal.red) return
            // The ribs that stop it folding up, and the bolts.
            poly(g, [[-0.29, 0.3], [-0.25, 0.3], [-0.2, 1.1], [-0.27, 0.92]])
            paint(g, '#a62a1f')
            for (let i = 0; i < 6; i++) { const [x, y] = back(0.1 + i * 0.13, 0.27); disc(g, x, y, 0.015); paint(g, pal.black) }
          })
        })
      },
    }),
    contraption<{ a: number; b: number; cx: number }>({
      name: 'the coil',
      weight: 1.8,
      on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      clear: (on) => (on.startsWith('RR') ? [[0, 1]] : []),
      leans: (on) => [[on.startsWith('RR') ? 1 : 0, -1]],
      make(_rng, on) {
        const [ex, ey] = exitOf(on)
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path().to(cx - COIL, 0)
        const a = p.t
        p.along((f) => spiral(cx, f), 1.05, 44)
        const b = p.t
        p.to(ex, ey, 2)
        return { path: p, s: { a, b, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        lit(g, (ink) => {
          const wire = ink(pal.wire)
          const ex = l.at(1e9).x
          if (!l.first || s.cx) line(g, wire, 0.032, [-0.5, 0.22], [s.cx - COIL, 0.21])
          // The wire goes on out of the last turn, and is the track again.
          curve(g, [[s.cx - 0.1, 1.255], [s.cx, 1.28], [s.cx + 0.16, 1.272], [s.cx + 0.34, 1.24], ...(ex > s.cx + 1 ? [[s.cx + 0.6, 1.222] as Pt] : []), [ex, 1.22]])
          paint(g, null, wire, 0.034)
          line(g, wire, 0.024, [s.cx, -0.42], [s.cx, 1.42])
          half(g, l, s, -1, wire)
          // The front of it is put on over the ball, but its shadow is on the wall with the rest.
          if (wire !== pal.wire) half(g, l, s, 1, wire)
          vane(g, s.cx, -0.42, Math.sin(l.clock * 0.9) * 0.4 + 2.4, 0.6, ink(pal.red))
          curve(g, [[s.cx - 0.34, 1.46], [s.cx, 1.36], [s.cx + 0.34, 1.46]], true)
          paint(g, ink(pal.black))
        })
      },
      over(l, s) {
        // For half of every turn it is behind the pole.
        l.each(({ y }, age) => { if (Math.sin(ramp01(age, s.a, s.b) * ROUNDS * TAU) < 0) line(l.g, l.pal.wire, 0.024, [s.cx, y - BALL], [s.cx, y + BALL]) })
        half(l.g, l, s, 1, l.pal.wire)
      },
    }),
    contraption<{ at: number[]; y: number[] }>({
      name: 'falling leaves',
      weight: 1.4,
      on: ['DDD', 'DDDD'],
      make(_rng, on) {
        const n = runOf(on)
        const m = n + 1
        const p = new Path(0, -0.5)
        const at: number[] = []
        const y: number[] = []
        for (let i = 0; i < m; i++) {
          const to = -0.2 + (i * (n - 0.72)) / (m - 1)
          p.hop((i % 2 ? 1 : -1) * 0.14, to, i ? 0.36 : 0.2, i ? 0.08 : 0)
          at.push(p.t)
          y.push(to)
        }
        p.in(0, n - 0.5, 0.16)
        return { path: p, s: { at, y } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        lit(g, (ink) => {
          // The two wires of the track, let out to go round it.
          for (const e of [-1, 1]) { curve(g, [[e * 0.22, -0.52], [e * 0.42, -0.32], [e * 0.46, n / 2 - 0.5], [e * 0.42, n - 0.68], [e * 0.22, n - 0.48]]); paint(g, null, ink(pal.wire), 0.024) }
          s.at.forEach((at, i) => {
            const d = i % 2 ? 1 : -1
            // The last is a shorter one, not to be in the way of the track, and is sooner rid of the ball.
            const [x, y, q, off] = i === s.at.length - 1 ? [0.43, s.y[i] + 0.24, 0.67, 0.16] : [0.45, s.y[i] + 0.244, 0.83, 0.26]
            // It goes down under the ball for as long as there is one lying on it, and when it is past the end of it, it swings.
            const under = (t: number): number => { const b = l.at(at + t); const [u, v] = [x - d * b.x, b.y - y]; return Math.atan2(v, u) + Math.asin((BALL + 0.028 * q) / Math.hypot(u, v)) }
            const k = l.since(at)
            const f = ramp01(k, off + 0.1, Math.min(off + 1.3, l.T - 0.1))
            const a = k < off ? under(k) : under(0) + (under(off) - under(0)) * Math.cos(f * 8) * (1 - f) ** 2
            frame(g, d * x, y, -d * a, () => {
              line(g, ink(pal.wire), 0.018, [0, 0], [-d * 0.12, 0])
              curve(g, ([[0.1, 0], [0.26, -0.028], [0.52, -0.02], [0.6, 0.04], [0.44, 0.1], [0.22, 0.09]] as Pt[]).map(([u, v]) => [-d * u * q, v * q] as Pt), true)
              paint(g, ink([pal.black, pal.yellow, pal.white, pal.red][i % 4]))
            })
          })
        })
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the counterpoise',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0, 0.2)
        const a = p.t
        // It has to be down again for the next, so it is never long about it: what is over goes on the way out.
        const ride = Math.min(1.16, 0.42 * n + 0.15)
        p.in(0, 1.25 - n, ride, 'inout')
        const b = p.t
        p.in(0, 0.5 - n, 0.75 / V + 0.42 * n + 0.15 - ride)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const up = l.since(s.a) < s.b - s.a
        const f0 = shuttle(l, s.a, s.b)
        const f = up ? 0.5 - Math.cos(f0 * Math.PI) / 2 : f0
        const y = 0.2 + (1.05 - n) * f
        const top = 0.56 - n
        // The bowl is in two halves: they hang open for a ball to come up between them, and shut under it.
        const early = Math.min(0.48, l.T - (s.b - s.a) - 0.07)
        const open = Math.max(1 - smooth(ramp01(l.since(s.a - 0.07), 0, 0.13)), smooth(ramp01(l.until(s.a - 0.07), early, early / 2)))
        lit(g, (ink) => {
          curve(g, [[-0.22, 0.52], [-0.4, 0.32], [-0.43, top + 0.2], [-0.3, top], [0, top - 0.04], [0.28, top], [0.38, top + 0.2]])
          paint(g, null, ink(pal.wire), 0.035)
          if (!l.last) for (const e of [-0.22, 0.22]) line(g, ink(pal.wire), 0.032, [e, 0.5 - n], [e, top - 0.01])
          const w = top + 0.34 + (n - 0.95) * f
          line(g, ink(pal.wire), 0.014, [0.38, top + 0.2], [0.38, w])
          disc(g, 0.38, w + 0.12, 0.13)
          paint(g, ink(pal.red))
          line(g, ink(pal.wire), 0.014, [0, top - 0.04], [0, y - 0.3])
          curve(g, [[-0.25, y + 0.08], [-0.24, y - 0.12], [0, y - 0.3], [0.24, y - 0.12], [0.25, y + 0.08]])
          paint(g, null, ink(pal.wire), 0.024)
          for (const e of [-1, 1]) frame(g, e * 0.25, y + 0.08, -e * open, () => {
            g.beginPath()
            g.moveTo(e * 0.01, -0.03)
            g.quadraticCurveTo(-e * 0.09, 0.12, -e * 0.252, 0.12)
            g.lineTo(-e * 0.252, 0.21)
            g.quadraticCurveTo(-e * 0.05, 0.21, e * 0.01, -0.03)
            paint(g, ink(pal.black))
          })
        })
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the catcher',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0, 0.26)
        const a = p.t
        const ride = Math.min(1.16, 0.42 * n + 0.12)
        p.in(0, 1.36 - n, ride, 'inout')
        const b = p.t
        p.hop(0, 0.5 - n, 0.38 + 0.42 * n - ride, 0.04)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const y = caught(l, s)
        const f = (y - 0.26) / (1.1 - n)
        const top = 0.55 - n
        const sway = Math.sin(l.clock * 2.1) * 0.035 * (1 - f)
        // Head down, with their knees over the bar, and both hands for the ball.
        const o = letGo(l, s)
        const bar: Pt = [sway * 0.5, y - 0.82]
        lit(g, (ink) => {
          line(g, ink(pal.wire), 0.035, [-0.34, top], [0.34, top])
          if (!l.last) for (const e of [-0.22, 0.22]) line(g, ink(pal.wire), 0.032, [e, 0.5 - n], [e, top])
          // Nothing takes on the two wires that come up from under it, and so they are turned over.
          if (!l.first) for (const e of [-1, 1]) { curve(g, [[e * 0.22, 0.52], [e * 0.264, 0.43], [e * 0.352, 0.44], [e * 0.341, 0.52]]); paint(g, null, ink(pal.wire), 0.032) }
          disc(g, 0, top, 0.07)
          paint(g, ink(pal.yellow))
          for (const e of [-1, 1]) line(g, ink(pal.wire), 0.016, [e * 0.05, top], [bar[0] + e * 0.24, bar[1]])
          line(g, ink(pal.wire), 0.036, [bar[0] - 0.27, bar[1]], [bar[0] + 0.27, bar[1]])
          for (const e of [-1, 1]) {
            curve(g, [[bar[0] + e * 0.07 + 0.13, bar[1] + 0.2], [bar[0] + e * 0.08, bar[1] - 0.03], [sway + e * 0.05, y - 0.54]])
            paint(g, null, ink(pal.wire), 0.03)
            curve(g, [[sway + e * 0.05, y - 0.4], [sway + e * (0.17 + o * 0.09), y - 0.29 + o * 0.09], [e * (0.225 + o * 0.08), y - 0.12 + o * 0.06], [e * (0.215 + o * 0.12), y + 0.01]])
            paint(g, null, ink(pal.wire), 0.028)
          }
          curve(g, [[sway - 0.08, y - 0.58], [sway - 0.09, y - 0.4], [sway + 0.09, y - 0.4], [sway + 0.08, y - 0.58]], true)
          paint(g, ink(pal.red))
          oval(g, sway * 1.2, y - 0.305, 0.066, 0.078)
          paint(g, ink(pal.white), ink(pal.wire), 0.022)
        })
        line(g, pal.wire, 0.014, [sway * 1.2 - 0.03, y - 0.32], [sway * 1.2 - 0.02, y - 0.32])
        line(g, pal.wire, 0.014, [sway * 1.2 + 0.02, y - 0.32], [sway * 1.2 + 0.03, y - 0.32])
      },
      over(l, s) {
        // The fingers come round it.
        const y = caught(l, s)
        const o = letGo(l, s)
        for (const e of [-1, 1]) line(l.g, l.pal.wire, 0.028, [e * (0.215 + o * 0.12), y + 0.01], [e * (0.15 + o * 0.15), y + 0.09])
      },
    }),
    contraption<{ hit: number; x: number }>({
      name: 'the brass gong',
      on: ['RRR', 'RRRR'],
      spills: (on) => row(runOf(on), -1),
      make(_rng, on) {
        const n = runOf(on)
        const x = n / 2 - 0.5
        const p = new Path()
        p.to(x - TOUCH, 0, 1.9)
        const hit = p.t
        p.to(n - 0.5, 0, 1.6)
        return { path: p, s: { hit, x } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        lit(g, (ink) => {
          curve(g, [[-0.5, 0.22], [n / 2 - 0.5, 0.225], [n - 0.5, 0.22]])
          paint(g, null, ink(pal.wire), 0.032)
          curve(g, [[s.x - 0.5, 0.5], [s.x - 0.5, -0.32], [s.x, -0.58], [s.x + 0.5, -0.32], [s.x + 0.5, 0.5]])
          paint(g, null, ink(pal.black), 0.05)
          for (const e of [-0.5, 0.5]) line(g, ink(pal.black), 0.04, [s.x + e - 0.1, 0.5], [s.x + e + 0.1, 0.5])
        })
        const k = l.since(s.hit)
        // The ball lifts it over itself, and it swings when it is let go of.
        const past = (2 * TOUCH) / 1.6
        const q = Math.min(1, (k - past) / 1.3)
        const a = k < past ? lifted(k * 1.6 - TOUCH) : lifted(TOUCH - 0.01) * Math.cos(q * 8) * (1 - q) ** 1.6
        lit(g, (ink) => {
          for (const d of [-0.05, 0.05]) line(g, ink(pal.wire), 0.014, [s.x + d * 0.5, PEG], swing(s.x, PEG, -a, d * 1.4, 0.16))
          frame(g, s.x, PEG, -a, () => {
            disc(g, 0, DROP, GONG)
            paint(g, ink(pal.brass))
            if (ink(pal.brass) !== pal.brass) return
            disc(g, 0, DROP, 0.115)
            paint(g, null, '#8a6426', 0.018)
            disc(g, 0, DROP, 0.042)
            paint(g, '#e6c37a')
          })
        })
      },
    }),
  ],
  props: [
    { w: 3, h: 3, max: 1, of: 'great mobile', weight: 1.5, draw() {}, live(g, pal, clock, rng) { const s = rng.sign() as 1 | -1; const f = `${rng.next()}`; lit(g, (ink) => hang(g, pal, rngAgain(f), 1.5 - s * 0.35, 0.4, 1.9, 3, ink, s, clock)) } },
    { w: 3, h: 2, max: 1, weight: 1.5, draw() {}, live(g, pal, clock, rng) { const s = rng.sign() as 1 | -1; const f = `${rng.next()}`; lit(g, (ink) => hang(g, pal, rngAgain(f), 1.5 - s * 0.35, 0.34, 1.9, 1, ink, s, clock)) } },
    { w: 2, h: 2, max: 1, draw() {}, live(g, pal, clock, rng) { const s = rng.sign() as 1 | -1; const f = `${rng.next()}`; lit(g, (ink) => hang(g, pal, rngAgain(f), 1 - s * 0.2, 0.36, 1.2, 1, ink, s, clock)) } },
    {
      w: 2, h: 2, max: 1,
      draw(g, pal) {
        // A stabile: it stands, for a change.
        lit(g, (ink) => {
          poly(g, [[0.12, 1.92], [0.82, 0.62], [0.92, 0.2], [1.06, 0.6], [1.9, 1.92], [1.64, 1.92], [1.04, 1.08], [0.98, 1.92], [0.82, 1.92], [0.86, 1.06], [0.32, 1.92]])
          paint(g, ink(pal.black))
          poly(g, [[0.84, 0.72], [0.2, 0.62], [0.88, 0.52]])
          paint(g, ink(pal.black))
        })
      },
    },
    { w: 1, h: 2, max: 1, draw(g, pal, rng) { const f = `${rng.next()}`; lit(g, (ink) => { const r = rngAgain(f); for (let i = 0; i < 3; i++) { vane(g, 0.5 + (i % 2 ? 0.05 : -0.05), 0.46 + i * 0.44, r.range(-0.5, 0.5), 0.85 - i * 0.1, ink(pal[LEAVES[(i + r.int(0, 3)) % 6]])) } nailed(g, ink(pal.wire), 0.014, 0.5, 0.04, 1.29); line(g, ink(pal.wire), 0.014, [0.5, 1.29], [0.45, 1.34]); for (let i = 0; i < 2; i++) line(g, ink(pal.wire), 0.014, [0.5, 0.41 + i * 0.44], [i ? 0.55 : 0.45, 0.46 + i * 0.44]) }) } },
    { w: 1, h: 1, max: 2, draw(g, pal, rng) { const c = rng.pick(LEAVES); const a = rng.range(-0.5, 0.5); lit(g, (ink) => { nailed(g, ink(pal.wire), 0.014, 0.5, 0.04, 0.26); vane(g, 0.5, 0.26, a, 1.1, ink(pal[c])) }) } },
    {
      w: 2, h: 2, max: 1,
      draw(g, pal) {
        // Bits of wood, a long way apart, that know about each other.
        const at: Pt[] = [[0.32, 0.56], [0.9, 0.22], [1.66, 0.46], [1.14, 0.98], [0.42, 1.44], [1.6, 1.58], [0.94, 1.76]]
        lit(g, (ink) => {
          for (const [a, b] of [[0, 1], [1, 3], [3, 2], [3, 4], [3, 5], [0, 3], [4, 6]]) line(g, ink(pal.wire), 0.018, at[a], at[b])
          oval(g, ...at[0], 0.21, 0.11, 0.5)
          paint(g, ink(pal.brass))
          disc(g, ...at[1], 0.085)
          paint(g, ink(pal.red))
          curve(g, [[1.42, 0.4], [1.56, 0.34], [1.68, 0.42], [1.82, 0.32], [1.92, 0.46], [1.82, 0.58], [1.66, 0.52], [1.54, 0.6], [1.42, 0.54]], true)
          paint(g, ink(pal.white))
          disc(g, ...at[3], 0.15)
          paint(g, ink(pal.black))
          poly(g, [[0.42, 1.24], [0.58, 1.46], [0.42, 1.66], [0.26, 1.42]])
          paint(g, ink(pal.yellow))
          oval(g, ...at[5], 0.13, 0.2, 0.4)
          paint(g, ink(pal.brass))
          disc(g, ...at[6], 0.065)
          paint(g, ink(pal.black))
        })
      },
    },
    {
      w: 2, h: 1, max: 1, weight: 0.2, bare: true,
      draw(g, pal, rng) {
        // A cow, in one go.
        const side = rng.sign()
        lit(g, (ink) => frame(g, 1 - side, 0, 0, () => {
          curve(g, [[1.9, 0.66], [1.84, 0.36], [1.7, 0.27], [1.3, 0.25], [0.94, 0.29], [0.7, 0.22], [0.72, 0.06], [0.6, 0.2], [0.48, 0.05], [0.46, 0.22], [0.28, 0.34], [0.18, 0.5], [0.3, 0.57], [0.52, 0.48], [0.66, 0.6], [0.64, 0.93], [0.76, 0.93], [0.82, 0.68], [1.12, 0.7], [1.18, 0.83], [1.3, 0.83], [1.36, 0.68], [1.5, 0.7], [1.5, 0.93], [1.62, 0.93], [1.68, 0.62], [1.7, 0.27]])
          paint(g, null, ink(pal.wire), 0.028)
          line(g, ink(pal.wire), 0.028, [0.42, 0.957], [1.84, 0.957])
          disc(g, 0.42, 0.34, 0.03)
          paint(g, ink(pal.wire))
          disc(g, 1.9, 0.7, 0.035)
          paint(g, ink(pal.red))
        }, side, 1))
      },
    },
    {
      w: 1, h: 2, max: 1, bare: true,
      draw(g, pal) {
        lit(g, (ink) => {
          poly(g, [[0.5, 0.74], [0.56, 1.3], [0.92, 1.92], [0.78, 1.92], [0.5, 1.46], [0.24, 1.92], [0.08, 1.92], [0.45, 1.3]])
          paint(g, ink(pal.red))
        })
      },
      live(g, pal, clock, rng) {
        // It stands on one point, and carries its own weather.
        const s = rng.sign()
        const turn = 0.8 + Math.cos(clock * 0.4) * 0.2
        const a = Math.sin(clock * 0.6) * 0.09
        lit(g, (ink) => frame(g, 0.5, 0.74, a * s, () => {
          curve(g, [[-0.42 * turn, 0.05], [0, -0.011], [0.36 * turn, -0.32]])
          paint(g, null, ink(pal.wire), 0.022)
          vane(g, 0.36 * turn, -0.3, Math.PI - 0.3 + Math.sin(clock * 0.9) * 0.1, 0.62, ink(pal.yellow))
          vane(g, -0.42 * turn, 0.05, -a * 2 + Math.sin(clock * 1.1) * 0.12, 0.5, ink(pal.black))
          vane(g, -0.2 * turn, 0.0, -a * 2 + Math.sin(clock * 1.3 + 1) * 0.12, 0.34, ink(pal.white))
        }, s, 1))
      },
    },
    {
      w: 1, h: 2, max: 1, weight: 0.5, bare: true,
      draw() {},
      live(g, pal, clock, rng) {
        // Somebody made of about two metres of wire, turning to see who came in.
        const turn = 0.8 + Math.cos(clock * 0.5 + rng.next() * 6) * 0.2
        const side = rng.sign()
        lit(g, (ink) => {
          nailed(g, ink(pal.wire), 0.012, 0.5, 0.04, 0.42)
          frame(g, 0.5, 0, 0, () => {
            const wire = (...pts: Pt[]) => { curve(g, pts.map(([x, y]) => [x - 0.5, y] as Pt)); paint(g, null, ink(pal.wire), 0.026) }
            wire([0.46, 1.86], [0.52, 1.62], [0.52, 1.5], [0.72, 1.53], [0.83, 1.44], [0.79, 1.33], [0.89, 1.28], [0.8, 1.23], [0.9, 1.18], [0.81, 1.12], [0.97, 1.08], [0.9, 0.94], [0.81, 0.76], [0.76, 0.54], [0.5, 0.42], [0.24, 0.5], [0.1, 0.78], [0.14, 1.12], [0.28, 1.36], [0.26, 1.62], [0.16, 1.86])
            wire([0.62, 0.93], [0.72, 0.87], [0.82, 0.92], [0.72, 0.97], [0.62, 0.93], [0.7, 0.9], [0.74, 0.93], [0.7, 0.94])
            wire([0.58, 0.8], [0.7, 0.75], [0.83, 0.81])
            wire([0.42, 0.92], [0.32, 0.92], [0.32, 1.1], [0.42, 1.12], [0.44, 1.02], [0.37, 1.0], [0.38, 1.05])
            wire([0.74, 0.55], [0.62, 0.66], [0.56, 0.54], [0.46, 0.68], [0.4, 0.54], [0.32, 0.72], [0.24, 0.6], [0.22, 0.8], [0.12, 0.76])
          }, turn * side, 1)
        })
      },
    },
    {
      w: 2, h: 2, max: 1,
      draw(g, pal) {
        // Another that stands: it has been told it looks like a bird.
        lit(g, (ink) => {
          curve(g, [[0.06, 1.92], [0.2, 1.2], [0.52, 0.5], [1.0, 0.18], [1.46, 0.26], [1.86, 0.66], [1.92, 1.02], [1.7, 0.78], [1.36, 0.58], [1.1, 0.72], [1.2, 1.2], [1.52, 1.92], [1.36, 1.92], [1.0, 1.3], [0.86, 0.94], [0.7, 1.24], [0.66, 1.92], [0.54, 1.92], [0.5, 1.34], [0.36, 1.4], [0.18, 1.92]], true)
          paint(g, ink(pal.black))
        })
        for (const [a, b] of [[[0.52, 0.62], [0.42, 1.2]], [[1.0, 0.3], [0.9, 0.84]], [[1.44, 0.34], [1.3, 0.54]]] as [Pt, Pt][]) for (let i = 0; i < 5; i++) { disc(g, a[0] + ((b[0] - a[0]) * i) / 4, a[1] + ((b[1] - a[1]) * i) / 4, 0.012); paint(g, pal.ground) }
      },
    },
    {
      w: 2, h: 2, max: 1, weight: 1.2,
      draw() {},
      live(g, pal, clock, rng) {
        // Snow, held up.
        const f = rng.next() * 6
        lit(g, (ink) => {
          nailed(g, ink(pal.wire), 0.012, 1.25, 0.04, 0.24)
          let [x, y] = [1.25, 0.26]
          for (let i = 0; i < 6; i++) {
            const d = i % 2 ? 1 : -1
            const turn = Math.cos(clock * (0.32 + i * 0.05) + f + i * 1.3)
            const long = (0.62 - i * 0.05) * (0.8 + 0.2 * turn)
            const short = (0.44 - i * 0.03) * (0.8 + 0.2 * turn)
            curve(g, [[x - d * short, y + 0.05], [x, y - 0.02], [x + d * long, y + 0.13]])
            paint(g, null, ink(pal.wire), 0.014)
            for (const [q, u, s] of [[-short, 0.05, 0.1], [-short * 0.55, 0.02, 0.055], [long * 0.6, 0.05, 0.06]] as const) { oval(g, x + d * q, y + u + 0.05, s * (0.7 + 0.3 * Math.abs(turn)), s); paint(g, ink(pal.white)) }
            x += d * long
            y += 0.13
            line(g, ink(pal.wire), 0.01, [x, y], [x, y + (i < 5 ? 0.1 : 0.12)])
            y += 0.12
          }
          disc(g, x, y + 0.06, 0.06)
          paint(g, ink(pal.white))
        })
      },
    },
  ],
}
const tilt = (f: number): number => -0.12 + 0.34 * f * f * (3 - 2 * f)
/** The same throw of the dice twice: once for the shadow and once for the thing. */
const rngAgain = (s: string): Rng => makeRng(s)
