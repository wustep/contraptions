import { H, W } from '../atlas'
import { BALL, contraption, curve, disc, ends, even, exitOf, fit, frame, glass, kick, line, oval, paint, Path, poly, ramp01, rect, round, row, runMarks, runOf, runPath, say, sliver, smooth, TAU, V, wobble, type Contraption, type G, type Live, type Pal, type Pt, type Realm } from '../kit'
import { cubic, taper } from '../figures'

/**
 * The plates of Ernst Haeckel's *Kunstformen der Natur* that are on black: one pale line, a little colour washed in
 * behind it, and more arms than anybody needs. The track is a glass sponge. Everything in it has hold of the ball for a
 * moment, looks it over, and hands it on.
 */

const LW = 0.026
/** A thin line of the pale ink, `a` of it. */
const faint = (g: G, ink: string, a: number, lw: number, ...pts: Pt[]) => { g.save(); g.globalAlpha *= a; line(g, ink, lw, ...pts); g.restore() }
const wash = (g: G, fill: string, a: number) => { g.save(); g.globalAlpha *= a; paint(g, fill); g.restore() }

/** One of the glass shells the plates are full of: `kind` is which. Drawn about its middle, `r` to the wall of it. */
function radiolarian(g: G, ink: string, r: number, kind: number, tint: string | null): void {
  g.lineCap = 'round'
  if (kind === 0) {
    // A ball of mesh, with a smaller one in it, and spines right through both.
    disc(g, 0, 0, r)
    if (tint) wash(g, tint, 0.22)
    for (let q = -6; q <= 6; q++) for (let p = -6; p <= 6; p++) {
      const x = (p + q / 2) * r * 0.2
      const y = q * r * 0.1735
      const d = Math.hypot(x, y) / r
      if (d > 0.93) continue
      const s = Math.sqrt(1 - d * d * 0.86)
      frame(g, x, y, Math.atan2(y, x), () => { oval(g, 0, 0, r * 0.082 * (0.35 + 0.65 * s), r * 0.082); paint(g, null, ink, r * 0.022) })
    }
    disc(g, 0, 0, r)
    paint(g, null, ink, r * 0.045)
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; const l = i % 2 ? 1.28 : 1.52; taper(g, (f) => [Math.cos(a) * r * (1 + f * (l - 1)), Math.sin(a) * r * (1 + f * (l - 1))], (f) => r * 0.1 * (1 - f) + 0.004, 4); paint(g, ink) }
  } else if (kind === 1) {
    // Rings of petals.
    for (const [q, n, w] of [[1, 24, 0.13], [0.72, 16, 0.15], [0.42, 8, 0.18]] as const) for (let i = 0; i < n; i++) frame(g, 0, 0, (i / n) * TAU + (n === 16 ? 0.196 : 0), () => { oval(g, q * r * 0.86, 0, r * 0.13, r * w * 0.8); if (tint && n === 16) wash(g, tint, 0.3); paint(g, null, ink, r * 0.026) })
    for (const q of [1, 0.6, 0.3]) { disc(g, 0, 0, r * q); paint(g, null, ink, r * 0.026) }
    for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; const l = i % 3 ? 1.12 : 1.42; line(g, ink, r * 0.03, [Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a) * r * l, Math.sin(a) * r * l]); disc(g, Math.cos(a) * r * l, Math.sin(a) * r * l, r * 0.032); paint(g, ink) }
    disc(g, 0, 0, r * 0.12)
    paint(g, tint ?? null, ink, r * 0.03)
  } else {
    // Four arms and a cross of them.
    for (let i = 0; i < 4; i++) frame(g, 0, 0, (i / 4) * TAU, () => {
      curve(g, [[r * 0.1, -r * 0.1], [r * 0.5, -r * 0.2], [r * 0.86, -r * 0.34], [r * 1.1, 0], [r * 0.86, r * 0.34], [r * 0.5, r * 0.2], [r * 0.1, r * 0.1]], true)
      if (tint) wash(g, tint, 0.22)
      paint(g, null, ink, r * 0.04)
      for (let k = 0; k < 5; k++) for (const e of k > 1 ? [-1, 0, 1] : [-0.5, 0.5]) { disc(g, r * (0.26 + k * 0.155), e * r * (0.08 + k * 0.03), r * 0.045); paint(g, null, ink, r * 0.02) }
      taper(g, (f) => [r * (1.1 + f * 0.34), 0], (f) => r * 0.07 * (1 - f) + 0.004, 4)
      paint(g, ink)
      frame(g, 0, 0, TAU / 8, () => { line(g, ink, r * 0.03, [r * 0.16, 0], [r * 0.7, 0]); disc(g, r * 0.7, 0, r * 0.05); paint(g, ink) })
    })
    disc(g, 0, 0, r * 0.2)
    paint(g, tint ?? null, ink, r * 0.04)
  }
}

/** A road of the same glass, its bed at `y`, for the ball to go on where there is no tube. */
function shelf(g: G, pal: Pal, a: number, b: number, y: number): void {
  line(g, pal.ink, 0.032, [a, y], [b, y])
  faint(g, pal.ink, 0.6, 0.014, [a, y + 0.075], [b, y + 0.075])
  const n = Math.max(1, Math.round((b - a) / 0.1))
  for (let i = 0; i < n; i++) { const x = a + ((b - a) * i) / n; faint(g, pal.ink, 0.45, 0.012, [x, y], [x + 0.04, y + 0.075]) }
  for (const x of [a, b]) faint(g, pal.ink, 0.6, 0.014, [x, y], [x, y + 0.075])
}

/** The balls' own look, for where a creature has one inside it and draws it itself. */
const lit = (g: G, pal: Pal, x: number, y: number, r: number, spin: number) => glass(g, { x, y, r, spin, stretch: 1, angle: 0 }, pal.ink, 0.024 * (r / BALL), sliver(pal.ink, 0.1))

/* ------------------------------------------------------------------ the octopus */

/** The way the ball goes, from arm to arm, and how far along it each arm has it to. */
const HANDS = even([[0, 0], [0.36, -0.5], [0.94, -0.72], [1.46, -0.2], [2, 0.34], [2.54, -0.2], [3.06, -0.72], [3.64, -0.5], [4, 0]])
const HELD = [0, 0.2275, 0.5, 0.7725, 1]
const ARMS: { base: Pt; out: Pt; side: 1 | -1 }[] = [
  { base: [1.66, -0.92], out: [-0.9, 0.1], side: 1 },
  { base: [1.86, -0.84], out: [-0.35, 0.9], side: 1 },
  { base: [2.14, -0.84], out: [0.35, 0.9], side: 1 },
  { base: [2.23, -1.02], out: [0.9, -0.1], side: 1 },
]

/** An arm from `base`, setting out along `out`, with its end wound round something at `c`: `r` is how tightly. */
function armTo(base: Pt, out: Pt, c: Pt, r: number, wrap: number, side: 1 | -1): (f: number) => Pt {
  const [dx, dy] = [c[0] - base[0], c[1] - base[1]]
  const far = Math.max(r + 0.05, Math.hypot(dx, dy))
  const a0 = Math.atan2(dy, dx) + Math.PI + side * Math.acos(r / far)
  const e: Pt = [c[0] + Math.cos(a0) * r, c[1] + Math.sin(a0) * r]
  const t: Pt = [-Math.sin(a0) * side, Math.cos(a0) * side]
  const q = far * 0.45
  const way = cubic(base, [base[0] + out[0] * q, base[1] + out[1] * q], [e[0] - t[0] * q, e[1] - t[1] * q], e)
  return (f) => {
    if (f < 0.6) return way(f / 0.6)
    const u = (f - 0.6) / 0.4
    const a = a0 + side * wrap * u
    const s = r * (1 - 0.3 * u * u)
    return [c[0] + Math.cos(a) * s, c[1] + Math.sin(a) * s]
  }
}
/** And drawn: flesh, suckers down the inside of it. */
function arm(g: G, pal: Pal, at: (f: number) => Pt, w: number, side: 1 | -1, fill: string, suckers = 12): void {
  const wide = (f: number) => w * (1 - f) ** 0.75 + 0.045
  taper(g, at, wide, 28, true)
  paint(g, fill, pal.ink, LW)
  for (let i = 0; i < suckers; i++) {
    const f = 0.2 + (i / suckers) * 0.78
    const [x, y] = at(f)
    const [u, v] = at(Math.min(1, f + 0.012))
    const d = Math.hypot(u - x, v - y) || 1
    const h = wide(f)
    disc(g, x - ((v - y) / d) * h * 0.22 * side, y + ((u - x) / d) * h * 0.22 * side, h * 0.19)
    paint(g, pal.peach, pal.ink, 0.01)
  }
}

const octopus: Contraption = contraption<{ at: number[]; off: number }>({
  name: 'the octopus',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(3, 1, 1)],
  make() {
    const p = new Path()
    p.to(0, 0)
    const on = p.t
    const d = 2.5
    p.along(HANDS, d, 72)
    const off = p.t
    p.to(4.5, 0)
    return { path: p, s: { at: HELD.map((f) => on + f * d), off } }
  },
  draw(l, s) {
    const { g, pal } = l
    shelf(g, pal, -0.5, -0.12, 0.2)
    shelf(g, pal, 4.12, 4.5, 0.2)
    const breath = Math.sin(l.clock * 1.5)
    // Four arms with nothing to do.
    const idle: [Pt, Pt, Pt, 1 | -1, number][] = [
      [[1.6, -1.04], [-0.8, -0.5], [0.34 + breath * 0.05, -1.72 + Math.sin(l.clock * 0.9) * 0.1], 1, 0.2],
      [[2.4, -1.04], [0.8, -0.5], [3.66 - breath * 0.05, -1.72 + Math.sin(l.clock * 0.9 + 1) * 0.1], -1, 0.2],
      [[1.78, -0.84], [-0.5, 0.9], [1.12 + Math.sin(l.clock * 0.8) * 0.08, 0.98], -1, 0.17],
      [[2.22, -0.84], [0.5, 0.9], [2.88 + Math.sin(l.clock * 0.8 + 2) * 0.08, 0.98], 1, 0.17],
    ]
    for (const [base, out, tip, side, r] of idle) arm(g, pal, armTo(base, out, tip, r, 5.6 + breath * 0.3, side), 0.22, side, pal.rust, 11)
    // And four with a ball every beat.
    ARMS.forEach(({ base, out, side }, i) => {
      const k = l.since(s.at[i])
      const d = s.at[i + 1] - s.at[i]
      const from = HANDS(HELD[i])
      const to = HANDS(HELD[i + 1])
      let c: Pt
      let r = 0.262
      let wrap = 4.4
      if (k < d) {
        c = HANDS(HELD[i] + (HELD[i + 1] - HELD[i]) * (k / d))
        const [a, b] = [smooth(ramp01(k, 0, 0.1)), smooth(ramp01(k, d - 0.1, d))]
        wrap = 2.4 + 2.2 * a - 2.2 * b
      } else {
        const f = smooth(ramp01(k, d, d + 0.72))
        const sway = Math.sin(l.clock * 2 + i * 1.7) * 0.03
        const dip = Math.sin(f * Math.PI) * (i % 3 ? -0.2 : 0.24)
        c = [to[0] + (from[0] - to[0]) * f + sway, to[1] + (from[1] - to[1]) * f + dip]
        const near = smooth(ramp01(l.until(s.at[i]), 0.26, 0))
        r = 0.262 - 0.1 * Math.sin(Math.min(1, f * 1.2) * Math.PI) * (1 - near)
        wrap = 2.4 + 1.5 * Math.sin(f * Math.PI)
      }
      arm(g, pal, armTo(base, out, c, r, wrap, side), 0.27, side, pal.coral, 13)
    })
    // The rest of it.
    const puff = 1 + breath * 0.022
    frame(g, 2, -0.86, 0, () => {
      curve(g, [[-0.42, 0.02], [-0.58, -0.34], [-0.72, -0.8], [-0.52, -1.24], [0, -1.46], [0.52, -1.24], [0.72, -0.8], [0.58, -0.34], [0.42, 0.02], [0, 0.14]], true)
      paint(g, pal.coral, pal.ink, LW * 1.1)
      for (let i = 0; i < 9; i++) { const y = -0.42 - i * 0.105; const w = 0.62 * Math.sqrt(Math.max(0, 1 - ((y + 0.72) / 0.78) ** 2)); g.save(); g.globalAlpha *= 0.4; curve(g, [[w * 0.34, y - 0.02], [w * 0.66, y + 0.02], [w * 0.98, y + 0.09]]); paint(g, null, pal.dark, 0.016); g.restore() }
      for (const [x, y, r] of [[-0.3, -1.05, 0.085], [-0.02, -1.22, 0.06], [-0.42, -0.72, 0.065], [-0.12, -0.86, 0.1], [0.22, -1.02, 0.07], [-0.24, -0.5, 0.05], [0.14, -0.66, 0.06]] as const) { disc(g, x, y, r); wash(g, pal.dark, 0.35); disc(g, x, y, r * 0.55); wash(g, pal.peach, 0.75) }
    }, puff, puff)
    // It watches the one that has just come in.
    let look: Pt = [0, 0.2]
    l.each((b) => { look = [b.x, b.y] })
    for (const e of [-1, 1]) {
      const [x, y] = [2 + e * 0.36, -1.12]
      disc(g, x, y, 0.2)
      paint(g, pal.coral, pal.ink, LW)
      disc(g, x, y, 0.135)
      paint(g, pal.ochre, pal.ink, 0.016)
      const a = Math.atan2(look[1] - y, look[0] - x)
      frame(g, x + Math.cos(a) * 0.045, y + Math.sin(a) * 0.045, 0, () => { round(g, -0.085, -0.032, 0.17, 0.064, 0.03); paint(g, pal.dark) })
      // A blink: the lid down to meet the other one, and up again.
      const q = l.clock % 5.3
      const lid = smooth(ramp01(q, 0, 0.1)) * (1 - smooth(ramp01(q, 0.15, 0.27)))
      g.save()
      disc(g, x, y, 0.137)
      g.clip()
      rect(g, x - 0.16, y - 0.2, 0.32, 0.088 + 0.157 * lid, pal.rust, pal.ink, 0.016)
      if (lid) rect(g, x - 0.16, y + 0.16 - 0.115 * lid, 0.32, 0.2, pal.rust, pal.ink, 0.016)
      g.restore()
    }
    curve(g, [[1.86, -0.83], [2, -0.78], [2.14, -0.83]])
    paint(g, null, pal.dark, 0.024)
  },
})

/* ------------------------------------------------------------------ the nautilus */

const COIL: Pt = [1.74, -1.1]
const MOUTH = 1.36
const GROW = 0.178
/** The outer wall of it, `a` round from the mouth and inwards. */
const wall = (a: number): number => 1.74 * Math.exp(-GROW * (a - MOUTH))
/** Somewhere across the whorl at `a`: 1 is the outer wall and 0 the inner. */
const across = (a: number, k: number): Pt => { const r = wall(a) * k + wall(a + TAU) * (1 - k); return [COIL[0] + Math.cos(a) * r, COIL[1] + Math.sin(a) * r] }
/** The way out from the middle, even in length. */
const FIRST = MOUTH + TAU * 1.62
const midway = (a: number): number => (wall(a) + wall(a + TAU)) / 2
const turnAt = (f: number): number => MOUTH - Math.log((midway(FIRST) + (midway(MOUTH) - midway(FIRST)) * f) / midway(MOUTH)) / GROW
const WALLS = Array.from({ length: 24 }, (_, i) => MOUTH + 1.75 + i * 0.36)
const chamber = WALLS.slice(0, -1).map((a, i): Pt[] => {
  const b = WALLS[i + 1]
  const set = (q: number): Pt[] => [across(q, 0), across(q + 0.2, 0.3), across(q + 0.22, 0.62), across(q + 0.06, 0.92), across(q, 1)]
  const out: Pt[] = []
  for (let n = 1; n < 4; n++) out.push(across(a + ((b - a) * n) / 4, 1))
  const inn: Pt[] = []
  for (let n = 3; n > 0; n--) inn.push(across(a + ((b - a) * n) / 4, 0))
  return [...set(a), ...out, ...set(b).reverse(), ...inn]
})
/** The lip of it, up to the animal, and round and in to the middle. */
const shellLine: Pt[] = [[2.36, 0.4], [2.27, 0.55], ...Array.from({ length: 127 }, (_, i) => across(MOUTH + (i / 126) * (TAU * 2.95), 1))]
/** A hole in the back of the shell where the road meets it, and which way the wall goes there. */
const HOLE: Pt = [0.77, 0]
const HOLE_AT = 0.84
/** The whole of the shell, then its chambers from the outside in, and whatever is growing up in there. */
function shell(l: Live, s: { seed: number; out: number }): void {
  const { g, pal } = l
  poly(g, [...shellLine.slice(0, 47), across(MOUTH, 0.4)])
  paint(g, pal.wall)
  chamber.forEach((c, i) => {
    curve(g, c, true)
    if (i % 2) wash(g, pal.sand, 0.2)
    paint(g, null, pal.ink, 0.018)
  })
  // Its stripes, on the outside, which is all of it that anybody sees.
  for (let i = 0; i < 30; i++) {
    const a = MOUTH + 0.16 + i * 0.155
    g.save()
    g.globalAlpha *= 0.85
    taper(g, cubic(across(a, 0.995), across(a + 0.03, 0.93), across(a + 0.1, 0.86), across(a + 0.17, 0.8)), (f) => 0.055 * (1 - f) * wall(a) + 0.006, 6)
    paint(g, pal.coral)
    g.restore()
  }
  curve(g, shellLine)
  paint(g, null, pal.ink, 0.04)
  frame(g, ...HOLE, HOLE_AT, () => { oval(g, 0, 0, 0.27, 0.12); paint(g, pal.dark, pal.ink, 0.032) })
  // The ball, for as long as it is not yet the size it was.
  l.each((b, age) => {
    if (age < s.seed || age > s.out) return
    const a = turnAt((age - s.seed) / (s.out - s.seed))
    lit(g, pal, b.x, b.y, Math.min(BALL, (wall(a) - wall(a + TAU)) * 0.3), -a * 3)
  })
}

const nautilus: Contraption = contraption<{ seed: number; out: number }>({
  name: 'the nautilus',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(4, -2)],
  leans: () => row(2, 1, 2),
  make() {
    const p = new Path()
    p.to(1.2, 0)
    p.hide(...across(FIRST, 0.5), 0.54 + 0.84 / V - p.t)
    const seed = p.t
    // It grows up in there: a chamber at a time, and each a bit bigger than the last.
    const d = 2.3
    for (let i = 1; i <= 64; i++) p.hide(...across(turnAt(i / 64), 0.5), d / 64)
    const out = p.t
    p.to(4.5, 0, 2)
    return { path: p, s: { seed, out } }
  },
  draw(l, s) {
    const { g, pal } = l
    shelf(g, pal, -0.5, 0.92, 0.2)
    shelf(g, pal, 3.5, 4.5, 0.2)
    shell(l, s)
  },
  over(l, s) {
    const { g, pal } = l
    // One on its way in is behind the wall as far as the hole.
    l.each((b, age) => {
      if (b.x < 0.5 || age > s.seed) return
      g.save()
      frame(g, ...HOLE, HOLE_AT, () => { g.beginPath(); g.ellipse(0, 0, 0.27, 0.12, 0, Math.PI, TAU); g.lineTo(0.5, 0); g.lineTo(0.5, -0.8); g.lineTo(-0.5, -0.8); g.lineTo(-0.5, 0); g.closePath() })
      g.clip()
      shell(l, s)
      g.restore()
    })
    // The tenant, who has it out between its arms: it goes behind the face, and shows again past the hood.
    const [ox, oy] = across(MOUTH, 0.5)
    const sway = Math.sin(l.clock * 1.3)
    const shy = kick(l.since(s.out + 0.18), 0.16, 0.8)
    for (let i = 0; i < 12; i++) {
      const f = i / 11
      const a = -0.55 + f * 1.15 + sway * 0.05 * (i % 2 ? 1 : -1) + (f - 0.45) * shy * 0.9
      const len = 0.62 + ((i * 5) % 7) * 0.05
      const from: Pt = [ox + 0.62, oy - 0.2 + f * 0.42]
      const tip: Pt = [from[0] + Math.cos(a) * len, from[1] + Math.sin(a) * len + Math.sin(l.clock * 1.8 + i) * 0.03]
      taper(g, cubic(from, [from[0] + 0.2, from[1]], [tip[0] - 0.2, tip[1] - 0.06 + Math.sin(l.clock * 2 + i * 2) * 0.05], tip), (q) => 0.075 * (1 - q) + 0.022, 10, true)
      paint(g, i % 2 ? pal.peach : pal.coral, pal.ink, 0.014)
    }
    curve(g, [across(MOUTH + 0.2, 0.06), [ox + 0.3, oy - 0.62], [ox + 0.74, oy - 0.42], [ox + 0.84, oy - 0.12], [ox + 0.72, oy + 0.2], [ox + 0.46, oy + 0.38], across(MOUTH + 0.16, 0.92), across(MOUTH + 0.75, 0.5)], true)
    paint(g, pal.peach, pal.ink, LW)
    curve(g, [across(MOUTH + 0.24, 0.04), [ox + 0.22, oy - 0.68], [ox + 0.66, oy - 0.56], [ox + 0.9, oy - 0.24], [ox + 0.5, oy - 0.24], across(MOUTH + 0.3, 0.3)], true)
    paint(g, pal.coral, pal.ink, LW)
    for (let i = 0; i < 7; i++) { disc(g, ox + 0.12 + (i % 4) * 0.17, oy - 0.5 + Math.floor(i / 4) * 0.13 + (i % 4) * 0.03, 0.034); wash(g, pal.dark, 0.4) }
    disc(g, ox + 0.4, oy - 0.06, 0.135)
    paint(g, pal.sand, pal.ink, LW)
    disc(g, ox + 0.42, oy - 0.06, 0.05)
    paint(g, pal.dark)
  },
})

/* ------------------------------------------------------------------ the anglerfish */

/** Where the lamp takes it: up off the road, over the top, and along the back of the fish it belongs to. */
const CAST = even([[0, 0], [-0.06, -0.66], [0.34, -1.4], [1.1, -1.92], [1.96, -2.04], [2.62, -1.78]])

const angler: Contraption = contraption<{ on: number; let: number; back: number; flick: number }>({
  name: 'the anglerfish',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(3, 1, 1)],
  make() {
    const p = new Path()
    p.to(0, 0)
    p.wait(0.06)
    const on = p.t
    p.along((f) => CAST(smooth(f)), 0.95, 34)
    const off = p.t
    p.in(...BACK(0), 0.12, 'in')
    const back = p.t
    p.along((f) => BACK(f * f * 0.4 + f * 0.6), 0.42, 14)
    const flick = p.t
    p.hop(4.32, 0, 0.34, 0.24)
    p.to(4.5, 0)
    return { path: p, s: { on, let: off, back, flick } }
  },
  draw(l, s) {
    const { g, pal } = l
    shelf(g, pal, -0.5, 0.2, 0.2)
    shelf(g, pal, 4.14, 4.5, 0.2)
    const k = l.since(s.on)
    const d = s.let - s.on
    // It is not the ball that it wants. It is whatever came to look at the ball.
    const gape = l.until(s.on) < 0.5 ? 0.42 + 0.58 * smooth(1 - l.until(s.on) / 0.5) : k < 0.2 ? 1 : k < 0.3 ? 1 - smooth((k - 0.2) / 0.1) : 0.42 * smooth(ramp01(k, 0.62, 1.3))
    const jar = k > 0.3 ? wobble(k - 0.3, 0.4, 3) * 0.03 : 0
    const flap = Math.sin(l.clock * 3)
    // The rod, out from behind its forehead.
    const f = k < d ? smooth(k / d) : 1 - smooth(ramp01(k, d + 0.05, l.T - 0.16))
    const lift = k > d ? Math.sin(f * Math.PI) * 0.34 : 0
    const [bx, by] = CAST(f)
    const [x, y] = [bx + Math.sin(l.clock * 2) * 0.02 * (k > d ? 1 : 0), by - 0.3 - lift]
    const root: Pt = [1.79, -1.22]
    taper(g, cubic(root, [root[0] - 0.26, root[1] - 0.62], [(root[0] + x) / 2 - 0.1, Math.min(y, root[1]) - 0.62], [x, y - 0.06]), (q) => 0.085 * (1 - q) + 0.022, 24, true)
    paint(g, pal.rust, pal.ink, 0.018)
    frame(g, 2.42 + jar, -0.42, jar * 0.6, () => {
      // Tail.
      const beat = Math.sin(l.clock * 2.4) * 0.12 + kick(l.since(s.flick - 0.08), 0.1, 0.45) * -0.55
      frame(g, 1.12, 0.02, beat, () => {
        curve(g, [[-0.1, -0.2], [0.24, -0.36], [0.62, -0.62], [0.54, -0.2], [0.6, 0.02], [0.52, 0.24], [0.56, 0.58], [0.22, 0.34], [-0.1, 0.2]], true)
        paint(g, pal.plum, pal.ink, LW)
        for (let i = 0; i < 6; i++) { const e = i / 5; faint(g, pal.ink, 0.65, 0.014, [0.05, -0.16 + e * 0.32], [0.54 - Math.abs(e - 0.5) * 0.02, -0.5 + e * 1.0]) }
      })
      // The mouth, which is most of it.
      curve(g, [[-1.02, -0.26], [-0.5, -0.5], [0.12, -0.3], [0.2, 0.2], [-0.4, 0.75], [-1.0, 0.6]], true)
      paint(g, pal.dark, pal.ink, LW)
      curve(g, [[-0.5, 0.0], [-0.1, -0.1], [0.1, 0.08], [-0.12, 0.26], [-0.44, 0.2]], true)
      wash(g, pal.rust, 0.55)
      // Lower jaw, on its hinge.
      frame(g, 0.12, 0.14, -gape * 0.5, () => {
        const teeth: [number, number][] = [[-1.18, 0.3], [-1.02, 0.4], [-0.85, 0.26], [-0.7, 0.36], [-0.54, 0.22]]
        for (const [x, h] of teeth) { curve(g, [[x - 0.045, 0.34], [x - 0.02, 0.12 - h * 0.6], [x + 0.05, 0.12 - h], [x + 0.06, 0.34]], true); paint(g, pal.sand, pal.ink, 0.014) }
        curve(g, [[-1.34, 0.02], [-1.18, 0.16], [-0.7, 0.24], [0, 0.06], [0.24, 0.3], [0.1, 0.72], [-0.44, 0.78], [-1.02, 0.56], [-1.34, 0.26]], true)
        paint(g, pal.plum, pal.ink, LW)
        for (let i = 0; i < 6; i++) { g.save(); g.globalAlpha *= 0.4; curve(g, [[-1.12 + i * 0.19, 0.36 + i * 0.012], [-1.0 + i * 0.19, 0.46 + i * 0.02], [-0.92 + i * 0.19, 0.6 + i * 0.012]]); paint(g, null, pal.ink, 0.013); g.restore() }
      })
      for (const [x, h] of [[-1.08, 0.3], [-0.92, 0.42], [-0.74, 0.3], [-0.56, 0.38], [-0.4, 0.24]] as const) { const y = -0.24 - Math.abs(x + 0.7) * 0.05; curve(g, [[x - 0.06, y - 0.12], [x - 0.03, y + h * 0.6], [x + 0.03, y + h], [x + 0.06, y - 0.12]], true); paint(g, pal.sand, pal.ink, 0.014) }
      for (let i = 0; i < 4; i++) { const x = 0.26 + i * 0.17; const y = -1.14 + i * i * 0.032; taper(g, (q) => [x - 0.02 + (0.09 + flap * 0.012) * q, y + 0.06 - (0.27 - i * 0.02) * q], (q) => 0.06 * (1 - q) + 0.01, 4, true); paint(g, pal.ink) }
      // All the rest: a bag, with a small eye in it.
      curve(g, [[-1.24, -0.32], [-1.0, -0.78], [-0.42, -1.12], [0.3, -1.16], [0.86, -0.84], [1.18, -0.24], [1.16, 0.24], [0.8, 0.66], [0.16, 0.86], [-0.24, 0.74], [-0.02, 0.42], [0.1, 0.1], [-0.12, -0.18], [-0.7, -0.3], [-1.14, -0.2]], true)
      paint(g, pal.plum, pal.ink, LW * 1.1)
      for (let r = 0; r < 4; r++) { g.save(); g.globalAlpha *= 0.34; curve(g, [[-0.36 + r * 0.3, -0.96 + r * r * 0.03], [-0.1 + r * 0.26, -0.42], [0.06 + r * 0.24, 0.1], [0.02 + r * 0.24, 0.62 - r * 0.05]]); paint(g, null, pal.ink, 0.014); g.restore() }
      for (const [x, y, r] of [[-0.1, -0.86, 0.045], [0.2, -0.72, 0.06], [0.5, -0.6, 0.045], [0.36, -0.36, 0.05], [0.7, -0.22, 0.05], [0.42, 0.42, 0.045], [0.66, 0.24, 0.035], [0.26, 0.6, 0.04]] as const) { disc(g, x, y, r); paint(g, pal.rust, pal.ink, 0.012) }
      frame(g, 0.5, 0.1, 0.24 + flap * 0.16, () => { curve(g, [[0, -0.12], [0.26, -0.16], [0.42, 0.04], [0.32, 0.22], [0.04, 0.14]], true); paint(g, pal.rust, pal.ink, LW * 0.9); for (let i = 0; i < 4; i++) faint(g, pal.ink, 0.7, 0.013, [0.05, -0.04 + i * 0.05], [0.36 - i * 0.012, -0.08 + i * 0.09]) })
      // It looks at the one on its lamp, and as that goes, round to the next.
      let look: Pt = [-2.92, 0.42]
      l.each((b) => { const q = 1 - smooth(ramp01(b.x, 2.1, 2.62)); look = [look[0] + (b.x - 2.42 - look[0]) * q, look[1] + (b.y + 0.42 - look[1]) * q] })
      disc(g, -0.62, -0.62, 0.135)
      paint(g, pal.sea, pal.ink, LW)
      const a = Math.atan2(look[1] + 0.62, look[0] + 0.62)
      disc(g, -0.62 + Math.cos(a) * 0.045, -0.62 + Math.sin(a) * 0.045, 0.062)
      paint(g, pal.dark)
      curve(g, [[-0.8, -0.72], [-0.64, -0.79], [-0.45, -0.68]])
      paint(g, null, pal.ink, 0.034)
    })
    // What is on the end of the rod.
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.55; line(g, pal.ink, 0.018, [x, y], [x + Math.cos(a) * 0.17, y + Math.sin(a) * 0.17]) }
    disc(g, x, y, 0.09)
    paint(g, pal.glow, pal.ink, 0.02)
    // Two feelers, one either side of what it has hold of.
    const hold = k < d ? 1 : 1 - smooth(ramp01(k, d, d + 0.12)) + smooth(ramp01(l.until(s.on), 0.14, 0))
    for (const e of [-1, 1]) { curve(g, [[x + e * 0.05, y + 0.05], [x + e * (0.2 + 0.05 * (1 - hold)), y + 0.16], [x + e * (0.235 + 0.02 * (1 - hold)), y + 0.32], [x + e * (0.15 * hold + 0.24 * (1 - hold)), y + 0.45]]); paint(g, null, pal.ink, 0.05); paint(g, null, pal.rust, 0.026) }
  },
})
/** Down its back, from the top fin to the root of the tail. */
const BACK = even([[2.92, -1.71], [3.24, -1.55], [3.5, -1.29], [3.71, -0.94]])

/* ------------------------------------------------------------------ the great medusa */

const BELL: Pt = [1, -2.52]
/** How far it is drawn in, on the beat: quickly, and out again slowly. */
const pulse = (l: Live, at: number, late = 0): number => { const k = l.since(at + late); return k < 0.24 ? smooth(k / 0.24) : 1 - smooth(ramp01(k, 0.24, 1.3)) }

const medusa: Contraption = contraption<{ in: number; up: number; out: number }>({
  name: 'the great medusa',
  big: true,
  firm: true,
  on: ['RRUUURR'],
  clear: () => [[0, -1], [0, -2], [0, -3], [2, -2], [2, -1], [0, 1], [1, 1], [2, 1], [2, 0]],
  leans: () => [[1, -4]],
  make() {
    const p = new Path()
    p.to(0.72, 0)
    const into = p.t
    p.along((f) => [0.72 + 0.28 * smooth(Math.min(1, f * 3)) + Math.sin(f * Math.PI * 3.2) * 0.1 * Math.min(1, f * 3), -2.42 * (f + Math.sin(f * TAU) * 0.055)], 1.7, 44)
    const up = p.t
    p.along((f) => [1 + Math.sin(f * Math.PI * 0.9) * -0.12 + 0.98 * f * f, -2.42 - 0.78 * Math.sin(f * Math.PI * 0.62) + 0.14 * f], 0.6, 18)
    const out = p.t
    p.to(2.5, -3)
    return { path: p, s: { in: into, up, out } }
  },
  draw(l, s) {
    const { g, pal } = l
    shelf(g, pal, -0.5, 0.5, 0.2)
    const c = pulse(l, s.in)
    const [bx, by] = [BELL[0], BELL[1] - c * 0.07]
    const rx = 1.2 - c * 0.2
    // Tentacles, thin ones, off the edge of it.
    for (let i = 0; i < 9; i++) {
      const f = i / 8
      const x0 = bx + (f - 0.5) * 2 * rx * 0.96
      const drag = pulse(l, s.in, 0.1 + (i % 3) * 0.05)
      const len = 1.7 + ((i * 7) % 5) * 0.24
      const at = cubic([x0, by + 0.16], [x0 + (f - 0.5) * 0.5 * (1 - drag), by + 0.6], [x0 - (f - 0.5) * 0.4 + Math.sin(l.clock * 1.4 + i) * 0.1, by + len * 0.6], [x0 + (f - 0.5) * 0.5 + Math.sin(l.clock * 1.1 + i * 1.3) * 0.12, by + len])
      curve(g, Array.from({ length: 13 }, (_, q) => at(q / 12)))
      paint(g, null, i % 2 ? pal.rose : pal.ink, 0.018)
    }
    // The inside of the bell, that the ball gets to at the end.
    g.beginPath()
    g.ellipse(bx, by, rx, 0.98 + c * 0.06, 0, Math.PI, TAU)
    g.quadraticCurveTo(bx, by + 0.34, bx - rx, by)
    g.closePath()
    paint(g, pal.wall)
    g.save()
    g.clip()
    for (let i = 1; i < 8; i++) { const a = Math.PI + (i / 8) * Math.PI; faint(g, pal.ink, 0.35, 0.014, [bx, by - 0.98], [bx + Math.cos(a) * rx * 1.1, by + 0.1 + Math.sin(a) * 0.02]) }
    for (let i = 0; i < 4; i++) { oval(g, bx + (i - 1.5) * 0.36, by - 0.3, 0.13, 0.17); wash(g, pal.rose, 0.7); oval(g, bx + (i - 1.5) * 0.36, by - 0.3, 0.13, 0.17); paint(g, null, pal.ink, 0.014) }
    g.restore()
    // The edge of it, which parts for one that is going out through it, and closes up behind.
    const gone = l.since(s.out + 0.1)
    const part = 0.24 * (l.until(s.out) < 0.1 ? smooth(1 - l.until(s.out) / 0.1) : l.since(s.out) < 0.1 ? 1 : 1 - smooth(ramp01(gone, 0, 0.22)))
    const at = -0.52
    g.beginPath()
    g.ellipse(bx, by, rx, 0.98 + c * 0.06, 0, -Math.PI, at - part)
    g.moveTo(bx + Math.cos(at + part) * rx, by + Math.sin(at + part) * (0.98 + c * 0.06))
    g.ellipse(bx, by, rx, 0.98 + c * 0.06, 0, at + part, 0)
    paint(g, null, pal.ink, LW)
    // Its arms, all frill.
    for (let i = 0; i < 4; i++) {
      const o = i - 1.5
      const lag = pulse(l, s.in, 0.16 + Math.abs(o) * 0.05)
      const at = cubic([bx + o * 0.22, by + 0.1], [bx + o * 0.46 * (1 - lag * 0.3), by + 0.8], [bx + o * 0.3 + Math.sin(l.clock * 1.2 + i) * 0.1, by + 1.6], [bx + o * 0.46 + Math.sin(l.clock * 0.9 + i * 2) * 0.1, by + 2.42 + (i % 2) * 0.2])
      ribbon(g, pal, at, 0.24, i % 2 ? pal.coral : pal.peach, l.clock * 1.6 + i)
    }
  },
  over(l, s) {
    const { g, pal } = l
    const c = pulse(l, s.in)
    const [bx, by] = [BELL[0], BELL[1] - c * 0.07]
    const rx = 1.2 - c * 0.2
    // Two more in front, so that it goes up among them.
    for (const o of [-0.8, 0.8]) {
      const lag = pulse(l, s.in, 0.2)
      const at = cubic([bx + o * 0.24, by + 0.12], [bx + o * 0.62 * (1 - lag * 0.3), by + 0.7], [bx + o * 0.36 + Math.sin(l.clock * 1.1 + o * 3) * 0.1, by + 1.4], [bx + o * 0.7 + Math.sin(l.clock * 0.8 + o * 2) * 0.1, by + 2.1])
      ribbon(g, pal, at, 0.2, pal.rose, l.clock * 1.8 + o)
    }
    // The skin of the bell, to be seen through, and its hem.
    g.beginPath()
    g.ellipse(bx, by, rx, 0.98 + c * 0.06, 0, Math.PI, TAU)
    g.quadraticCurveTo(bx, by + 0.28, bx - rx, by)
    g.closePath()
    wash(g, pal.coral, 0.26)
    const n = 12
    for (let i = 0; i < n; i++) {
      const x = bx - rx + ((i + 0.5) / n) * rx * 2
      const y = by + 0.13 * Math.sin(((i + 0.5) / n) * Math.PI) - 0.02
      curve(g, [[x - rx / n, y - 0.05], [x - (rx / n) * 0.9, y + 0.1], [x, y + 0.17], [x + (rx / n) * 0.9, y + 0.1], [x + rx / n, y - 0.05]])
      g.closePath()
      paint(g, i % 2 ? pal.coral : pal.peach, pal.ink, 0.018)
      disc(g, x, y + 0.075, 0.022)
      paint(g, pal.dark)
    }
  },
})
/** A frilled arm: a stem, and a hem to it three times as long as it is. */
function ribbon(g: G, pal: Pal, at: (f: number) => Pt, w: number, fill: string, t: number): void {
  const [near, far]: [Pt[], Pt[]] = [[], []]
  const n = 22
  for (let i = 0; i <= n; i++) {
    const f = i / n
    const [x, y] = at(f)
    const [u, v] = at(Math.min(1, f + 0.02))
    const d = Math.hypot(u - x, v - y) || 1
    const h = w * Math.sin(Math.min(1, f * 3.4) * Math.PI * 0.5) * (1 - f * 0.55) * 0.5
    const curl = Math.sin(i * 2.4 + t) * 0.4 + 0.8
    const curl2 = Math.sin(i * 2.4 + t + 2) * 0.4 + 0.8
    near.push([x - ((v - y) / d) * h * curl, y + ((u - x) / d) * h * curl])
    far.push([x + ((v - y) / d) * h * curl2, y - ((u - x) / d) * h * curl2])
  }
  curve(g, [...near, ...far.reverse()], true)
  paint(g, fill, pal.ink, 0.018)
  curve(g, Array.from({ length: 13 }, (_, i) => at((i / 12) * 0.9)))
  g.save()
  g.globalAlpha *= 0.5
  paint(g, null, pal.dark, 0.022)
  g.restore()
}

/* ------------------------------------------------------------------ and small ones */

/** How far open the clam is. */
function gape(l: Live, s: { in: number; out: number }): number {
  const k = l.since(s.in)
  if (k < 0.12) return 1 - smooth(k / 0.12)
  const d = s.out - s.in
  if (k < d - 0.08) return 0
  return Math.min(1, smooth(ramp01(k, d - 0.08, d + 0.05)) + wobble(Math.max(0, k - d), 0.5, 2) * 0.12)
}

/** The two halves of the clam, and the hinge of it. */
function clamShell(l: Live, s: { in: number; out: number }): void {
  const { g, pal, n } = l
  const o = gape(l, s)
  const k = l.since(s.in)
  // Thinking about it.
  const chew = k > 0.12 && k < 0.44 ? Math.sin(k * 52) * 0.02 : 0
  frame(g, (n - 1) / 2 + chew, 0.45, 0, () => {
    for (const e of [-1, 1]) frame(g, e * 0.025, 0, e * o * 0.72, () => {
      const rib = (q: number, r: number): Pt => [e * Math.sin(q) * r, -Math.cos(q) * r]
      const edge: Pt[] = [[0, 0.04]]
      for (let i = 0; i <= 10; i++) edge.push(rib((i / 10) * 1.18, i % 2 ? 0.86 : 0.75))
      edge.push([e * 0.2, 0.06])
      curve(g, edge, true)
      paint(g, pal.sand, pal.ink, LW)
      for (let i = 1; i < 10; i += 2) { const [x, y] = rib((i / 10) * 1.18, 0.8); g.save(); g.globalAlpha *= 0.55; line(g, pal.rust, 0.03, [e * 0.04, -0.04], [x, y]); g.restore() }
      for (const r of [0.36, 0.54, 0.68]) { const pts: Pt[] = []; for (let i = 0; i <= 10; i++) pts.push(rib((i / 10) * 1.16, r * (i % 2 ? 1.07 : 0.97))); g.save(); g.globalAlpha *= 0.6; curve(g, pts); paint(g, null, pal.rust, 0.014); g.restore() }
    })
    round(g, -0.16, -0.05, 0.32, 0.11, 0.05)
    paint(g, pal.rust, pal.ink, LW)
  })
}

/** Where he waits for one. */
const CRAB = -0.12
/** It is the right size, it is a nice colour, and it is going somewhere. He moves out of it at the other end, every time. */
function hermit(l: Live, s: { on: number; off: number }, front: 0 | 1): void {
  const { g, pal, n } = l
  const k = l.since(s.on)
  const go = s.off - s.on
  const home = smooth(ramp01(k, go + 0.14, l.T - 0.3))
  const f = k < go ? k / go : 1 - home
  const x = CRAB + (n - 1.02) * f
  const away = k >= go + 0.14 && home < 1
  const y = k < go ? -Math.abs(Math.sin(f * Math.PI * (n - 1) * 3)) * 0.035 : 0
  const stepping = f * (n - 1) * 3 * Math.PI
  // His tail, which he tucks up under it.
  const out = k < go ? 0 : smooth(ramp01(k, go, go + 0.14)) * smooth(ramp01(l.until(s.on), 0.02, 0.14))
  const dir = away ? -1 : 1
  // Into his stride and out of it; and which way he looks, which is round to where he is going before he goes.
  const pace = smooth(k < go ? Math.min(ramp01(k, 0, 0.1), ramp01(go - k, 0, 0.1)) : Math.min(ramp01(home, 0, 0.1), ramp01(1 - home, 0, 0.1)))
  const look = 1 - 2 * (smooth(ramp01(k, go + 0.02, go + 0.14)) - smooth(ramp01(k, l.T - 0.3, l.T - 0.16)))
  if (!front) {
    // The floor of it, which somebody has raked.
    line(g, pal.ink, 0.026, [-0.5, 0.47], [n - 0.5, 0.47])
    for (let i = 0; i < n * 5; i++) { const q = -0.42 + i * 0.2; oval(g, q, 0.44 - (i % 3) * 0.008, 0.045 + (i % 2) * 0.015, 0.02); paint(g, [pal.ochre, pal.rose, pal.sea, pal.sand][i % 4], pal.ink, 0.012) }
  }
  frame(g, x, y, 0, () => {
    const leg = (i: number, fill: string) => {
      const a = stepping * dir + i * 2.1
      const lift = Math.max(0, Math.sin(a)) * 0.07 * pace
      const foot: Pt = [0.05 + i * 0.13 + Math.cos(a) * 0.06 * pace, 0.44 - lift - y]
      const hip: Pt = [0.08 + i * 0.05, 0.25]
      const knee: Pt = [(hip[0] + foot[0]) / 2 + 0.1, 0.23 - lift * 0.6]
      for (const [ink, w] of [[pal.ink, 0.075], [fill, 0.042]] as const) line(g, ink, w, hip, knee, foot)
    }
    if (!front) {
      for (const i of [-0.4, 0.7, 1.8]) leg(i, pal.rust)
      if (out > 0.02) {
        // What he would rather nobody saw.
        const wag = Math.sin(l.clock * 11) * 0.03
        taper(g, (f) => { const q = f * out; const a = 0.5 + q * 3.6; const r = 0.17 - q * 0.075; return [-0.13 - Math.sin(a) * r * 1.15 + 0.06, 0.2 - Math.cos(a) * r + wag * q] }, (q) => 0.2 * (1 - q * 0.72) * Math.min(1, out * 2.5), 18, true)
        paint(g, pal.peach, pal.ink, LW)
        for (let i = 1; i < 6; i++) { const q = (i / 7) * out; const a = 0.5 + q * 3.6; const r = 0.17 - q * 0.075; faint(g, pal.rust, 0.7, 0.014, [-0.07 - Math.sin(a) * (r + 0.07 * (1 - q)) * 1.15, 0.2 - Math.cos(a) * (r + 0.07 * (1 - q))], [-0.07 - Math.sin(a) * (r - 0.06 * (1 - q)) * 1.15, 0.2 - Math.cos(a) * (r - 0.06 * (1 - q))]) }
      }
      return
    }
    for (const i of [0, 1, 2]) leg(i, pal.coral)
    // Head and shoulders of him, out of the front of it.
    curve(g, [[-0.06, 0.2], [0.06, 0.13], [0.2, 0.14], [0.3, 0.23], [0.24, 0.33], [0.06, 0.34], [-0.05, 0.3]], true)
    paint(g, pal.coral, pal.ink, LW)
    for (const [a, b] of [[0.08, 0.18], [0.14, 0.17], [0.2, 0.19]]) faint(g, pal.ink, 0.6, 0.013, [a, b], [a + 0.015, b + 0.12])
    // Two eyes on stalks, that look at what he has got; and feelers.
    const busy = Math.max(1 - smooth(ramp01(k, go - 0.1, go)), 1 - smooth(ramp01(l.until(s.on), 0, 0.1)))
    const peer = 0.03 * (look + (Math.sin(l.clock * 5) - look) * busy)
    for (const e of [0, 1]) {
      const [ex, ey] = [0.27 + e * 0.07 + peer, 0.03 - e * 0.015]
      line(g, pal.ink, 0.05, [0.2 + e * 0.05, 0.17], [ex, ey])
      line(g, pal.peach, 0.026, [0.2 + e * 0.05, 0.17], [ex, ey])
      disc(g, ex, ey - 0.012, 0.04)
      paint(g, pal.ochre, pal.ink, 0.018)
      disc(g, ex + 0.012 * look, ey - 0.012, 0.017)
      paint(g, pal.dark)
      curve(g, [[0.27, 0.19], [0.42, 0.06 - e * 0.05 + Math.sin(l.clock * 3 + e) * 0.02], [0.6, 0.1 - e * 0.13 + Math.sin(l.clock * 3 + e + 0.7) * 0.04]])
      paint(g, null, pal.rose, 0.016)
    }
    // The big claw, which is the door, and the small one.
    const snap = kick(l.since(s.off), 0.05, 0.3) + Math.max(0, Math.sin(l.clock * 6)) * 0.25
    for (const [cx, cy, z, a] of [[0.24, 0.34, 0.66, 0.35], [0.33, 0.27, 1, 0.02]] as const) {
      line(g, pal.ink, 0.085 * z, [0.17, 0.27], [cx, cy])
      line(g, pal.coral, 0.05 * z, [0.17, 0.27], [cx, cy])
      frame(g, cx, cy, a, () => {
        frame(g, 0.05, 0.02, snap * 0.35, () => { curve(g, [[0, -0.02], [0.13, 0.03], [0.22, -0.02], [0.13, 0.075], [0.01, 0.05]], true); paint(g, pal.coral, pal.ink, 0.022) })
        curve(g, [[-0.05, 0], [0.0, -0.09], [0.12, -0.1], [0.24, -0.03 - snap * 0.02], [0.12, -0.03], [0.07, 0.03], [0, 0.06]], true)
        paint(g, pal.coral, pal.ink, 0.024)
        for (const q of [0.02, 0.07, 0.12]) { disc(g, q, -0.058, 0.009); paint(g, pal.ink) }
      }, z)
    }
  })
}
/** A shoal going the same way as the ball, some of it behind and some of it in front. It comes out from behind the one tube and goes in behind the next. */
function school(l: Live, s: { on: number; off: number }, front: 0 | 1): void {
  const { g, pal } = l
  g.save()
  g.beginPath()
  g.rect(-2, -2, l.n + 3, 4)
  for (const x of [-2, l.n - 0.53]) g.rect(x, -0.29, 1.53, 0.58)
  g.clip('evenodd')
  l.near(0.35, 0.35, ([bx, by], age) => {
    const [come, go] = [smooth(ramp01(age, s.on - 0.2, s.on + 0.45)), smooth(ramp01(age, s.off - 0.5, s.off + 0.1))]
    if (come * (1 - go) < 0.001) return
    const [now, ahead] = [l.at(Math.max(0, age)), l.at(Math.max(0, age) + 0.08)]
    const way = come < 1 || go > 0 ? 0 : Math.atan2(ahead.y - now.y, ahead.x - now.x)
    for (let i = 0; i < 18; i++) {
      const a = i * 2.4 + age * (1.6 + (i % 3) * 0.3)
      const deepness = Math.sin(a)
      if ((deepness > 0) !== !!front) continue
      const r = 0.31 + ((i * 7) % 5) * 0.045
      // Round it, and not across the face of it.
      const o = Math.cos(i * 1.9) * 0.46
      const [at, up] = [bx + Math.sign(o) * Math.max(0.3, Math.abs(o)) + Math.cos(a) * 0.08, by + Math.cos(a) * r + Math.sin(i * 3.1) * 0.05]
      const hid = (i % 2 ? -1 : 1) * (0.1 + (i % 3) * 0.05)
      const [x0, y0] = [at + (l.n - 0.2 + (i % 3) * 0.1 - at) * go, up + (hid - up) * go]
      const [x, y] = [-0.9 - (i % 3) * 0.1 + (x0 + 0.9 + (i % 3) * 0.1) * come, hid + (y0 - hid) * come]
      const s1 = 0.8 + deepness * 0.22
      frame(g, x, y, way + Math.sin(a + 0.8) * 0.28, () => {
        const wag = Math.sin(age * 22 + i) * 0.03
        curve(g, [[0.1, 0], [0.03, -0.042], [-0.05, -0.02], [-0.12, -0.05 + wag], [-0.1, wag], [-0.12, 0.05 + wag], [-0.05, 0.02], [0.03, 0.042]], true)
        paint(g, [pal.sea, pal.peach, pal.sand][i % 3], pal.ink, 0.012)
        disc(g, 0.05, -0.008, 0.01)
        paint(g, pal.dark)
      }, s1)
    }
  })
  g.restore()
}

/** One of the seahorses, by a stem of weed, with its tail out for the ball. */
function seahorse(l: Live, at: number, y: number, far: number, side: 1 | -1, n: number): void {
  const { g, pal } = l
  const k = l.since(at)
  const down = k < 0.34 ? smooth(k / 0.34) : 1 - smooth(ramp01(k, 0.42, 1.05))
  const hold = l.until(at) < 0.3 ? smooth(1 - l.until(at) / 0.3) : k < 0.32 ? 1 : 1 - smooth(ramp01(k, 0.32, 0.5))
  const fill = n % 2 ? pal.ochre : pal.coral
  // The weed they stand by, grown on the lip of the tube below and up past every one on that side.
  if (n < 2) {
    const foot = l.n - 0.46
    taper(g, (f) => [side * (0.36 + 0.09 * smooth(ramp01(f, 0, 0.16))) + Math.sin(f * 5 + l.clock * 1.3 + n) * 0.03 * Math.min(1, f * 3), foot + (y - 0.34 - foot) * f], (f) => 0.045 * (1 - f ** 6 * 0.7), 24, true)
    paint(g, pal.moss)
  }
  frame(g, 0, y + down * far, 0, () => {
    // Chest, belly, tail; and the tail goes under the ball and up the other side of it.
    // It is all one length: curled up under it when there is nothing to hold.
    const tail: Pt[] = [[-0.245, 0.101]]
    for (let i = 0, a = 1.18; i < 20; i++) { const [x, v] = tail[i]; a -= (3.8 + (1 - hold) * (i / 20) * 15) * 0.014; tail.push([x + Math.cos(a) * 0.028, v + Math.sin(a) * 0.028]); a -= (3.8 + (1 - hold) * (i / 20) * 15) * 0.014 }
    const at2 = (f: number): Pt => {
      if (f < 0.6) return cubic([-0.29, -0.5], [-0.46, -0.3], [-0.12, -0.12], [-0.262 + 0.01, 0.1])(f / 0.6)
      const i = Math.min(19, Math.floor((f - 0.6) * 50))
      const q = (f - 0.6) * 50 - i
      return [tail[i][0] + (tail[i + 1][0] - tail[i][0]) * q, tail[i][1] + (tail[i + 1][1] - tail[i][1]) * q]
    }
    const thick = (f: number) => (f < 0.6 ? 0.1 + 0.15 * Math.sin((f / 0.6) * Math.PI * 0.94) : 0.105 * (1 - (f - 0.6) / 0.4) + 0.03)
    const fin = Math.sin(l.clock * 16) * 0.03
    curve(g, [[-0.4, -0.28], [-0.52 + fin, -0.3], [-0.54 - fin, -0.14], [-0.4, -0.08]], true)
    paint(g, pal.peach, pal.ink, 0.014)
    taper(g, at2, thick, 24, true)
    paint(g, fill, pal.ink, LW)
    for (let i = 1; i < 11; i++) { const f = i * 0.075; const [x, v] = at2(f); const [u, w] = at2(f + 0.02); const d = Math.hypot(u - x, w - v) || 1; const h = thick(f) * 0.42; faint(g, pal.dark, 0.55, 0.014, [x - ((w - v) / d) * h, v + ((u - x) / d) * h], [x + ((w - v) / d) * h, v - ((u - x) / d) * h]) }
    // Head, down over it.
    frame(g, -0.27, -0.52, 0.32 + hold * 0.12, () => {
      for (const a of [-2.3, -1.9, -1.5]) { taper(g, (f) => [Math.cos(a) * (0.07 + f * 0.1), Math.sin(a) * (0.07 + f * 0.1)], (f) => 0.034 * (1 - f) + 0.008, 3); paint(g, fill, pal.ink, 0.013) }
      curve(g, [[-0.1, 0.03], [-0.04, -0.1], [0.08, -0.07], [0.2, -0.025], [0.27, -0.045], [0.27, 0.04], [0.18, 0.035], [0.06, 0.09], [-0.05, 0.1]], true)
      paint(g, fill, pal.ink, LW)
      disc(g, 0.02, -0.01, 0.036)
      paint(g, pal.ink, pal.dark, 0.012)
      disc(g, 0.03, -0.005, 0.016)
      paint(g, pal.dark)
    })
  }, side < 0 ? 1 : -1, 1)
}

/** The middle of the starfish, the notch that it takes the ball in, and how far round it goes with it. */
const STAR: Pt = [-0.02, 0.555]
const NOTCH = -1.885
const FIFTHS = (TAU * 2) / 5
/** How long it is about letting go. */
const LET_GO = 0.25

export const deep: Realm = {
  id: 'deep',
  school: 'The deep, after Ernst Haeckel, 1904',
  names: [['Soundings at', 'Plate VIII:', 'Below', 'Fathoms of', 'The Far Side of', 'Nothing Stirs in'], ['the Glass Sponges', 'the Slow Light', 'the Abyssal Plain', 'the Midnight Zone', 'the Marine Snow', 'Eight Good Arms']],
  pals: [
    { ground: '#0d1f21', wall: '#17322f', ink: '#efe6cc', coral: '#cf6248', rust: '#9c4636', peach: '#f0b186', rose: '#c9687c', sea: '#6fb09c', moss: '#7f9a5c', ochre: '#ddb155', plum: '#5b3a52', sand: '#e6d3a8', dark: '#0a1416', deep: '#071315', glow: '#ffe6ad' },
    { ground: '#241529', wall: '#3a2440', ink: '#f6e8d8', coral: '#e07a55', rust: '#a84d43', peach: '#f7c193', rose: '#dc7a92', sea: '#86b9a4', moss: '#93a260', ochre: '#e7bd5d', plum: '#74406a', sand: '#ecd8b2', dark: '#150b19', deep: '#150b19', glow: '#ffe9b8' },
    { ground: '#1b2113', wall: '#2e3720', ink: '#f1ead0', coral: '#d8703f', rust: '#99502f', peach: '#f2b981', rose: '#c86f6c', sea: '#7fb391', moss: '#8fa552', ochre: '#e2b84e', plum: '#5c3f45', sand: '#e9d7a6', dark: '#0f130a', deep: '#0f130a', glow: '#fff0b6' },
  ],
  ring: { fill: '#0d1f21', ink: '#efe6cc', lw: 0.028, bead: '#cf6248', n: 24 },
  ball: (g, b, pal) => glass(g, b, pal.ink, 0.024, sliver(pal.ink, 0.1)),
  ground(g, pal, rng, { free }) {
    const sea = g.createLinearGradient(0, 0, 0, H)
    sea.addColorStop(0, pal.wall)
    sea.addColorStop(0.3, pal.ground)
    sea.addColorStop(1, pal.dark)
    rect(g, 0, 0, W, H, pal.ground)
    g.fillStyle = sea
    g.fillRect(0, 0, W, H)
    // Something else, a long way down on either side.
    for (const [x, y, r, k, a] of [[rng.range(0.6, 2), rng.range(0.6, 6.4), 0.7, rng.int(0, 3), 0.07], [rng.range(7, 8.4), rng.range(0.6, 6.4), 0.8, rng.int(0, 3), 0.07]] as const) frame(g, x, y, rng.next(), () => { g.globalAlpha = a; radiolarian(g, pal.ink, r, k, null) })
    g.globalAlpha = 1
    for (let i = 0; i < 70; i++) { g.globalAlpha = 0.4; disc(g, rng.next() * W, rng.next() * H, rng.range(0.006, 0.013)); paint(g, pal.ink) }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (free(x, y) && rng.bool(0.16)) frame(g, x + rng.range(0.25, 0.75), y + rng.range(0.25, 0.75), rng.next() * 3, () => { g.globalAlpha = 0.4; radiolarian(g, pal.ink, rng.range(0.06, 0.1), rng.int(0, 3), null) })
    g.globalAlpha = 1
  },
  track(g, pal, run) {
    // Venus's flower basket: a tube of glass wool, plaited.
    g.lineCap = 'butt'
    runPath(g, run)
    paint(g, null, pal.wall, 0.56)
    runMarks(run, 0.125, (x, y, a, i) => frame(g, x, y, a, () => {
      faint(g, pal.ink, 0.3, 0.011, [-0.0625, -0.27], [0.0625, 0.27])
      faint(g, pal.ink, 0.3, 0.011, [0.0625, -0.27], [-0.0625, 0.27])
      if (i % 2) return
      g.save()
      g.globalAlpha *= 0.42
      curve(g, [[-0.02, -0.27], [0.035, 0], [-0.02, 0.27]])
      paint(g, null, pal.ink, 0.016)
      g.restore()
    }))
    for (const e of [-1, 1]) { runPath(g, run, e * 0.275); paint(g, null, pal.ink, 0.03) }
    runMarks(run, 0.25, (x, y, a) => { for (const e of [-1, 1]) { disc(g, x - Math.sin(a) * 0.29 * e, y + Math.cos(a) * 0.29 * e, 0.03); paint(g, pal.ground, pal.ink, 0.014) } })
    ends(run, (x, y, a) => frame(g, x, y, a, () => {
      // The frill of it.
      const frill: Pt[] = [[-0.08, -0.28], [-0.02, -0.38], [0.05, -0.4], [0.02, -0.2], [0.05, 0], [0.02, 0.2], [0.05, 0.4], [-0.02, 0.38], [-0.08, 0.28]]
      curve(g, frill)
      paint(g, pal.wall)
      curve(g, [[-0.16, -0.275], ...frill, [-0.16, 0.275]])
      paint(g, null, pal.ink, 0.03)
      for (const d of [-0.3, -0.18, -0.06, 0.06, 0.18, 0.3]) faint(g, pal.ink, 0.6, 0.012, [-0.07, d * 0.9], [0.025, d * 1.15])
    }))
  },
  kit: [
    octopus,
    nautilus,
    angler,
    medusa,
    contraption<{ at: number[] }>({
      name: 'the anemones',
      weight: 1.7,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.to(-0.34, 0)
        const t0 = p.t
        // Over the top of them, from crowd to crowd.
        p.along((f) => [-0.34 + (n - 0.32) * f, 0.035 * Math.sin(f * n * TAU)], (n - 0.32) / 1.45, 30)
        p.to(n - 0.5, 0)
        return { path: p, s: { at: Array.from({ length: n }, (_, i) => t0 + (i + 0.34) / 1.45) } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const balls: Pt[] = []
        l.near(0.3, 0.3, (b) => { balls.push(b) })
        curve(g, [[-0.48, 0.5], [-0.4, 0.42], [0.2, 0.44], [n / 2 - 0.5, 0.4], [n - 1.2, 0.45], [n - 0.6, 0.41], [n - 0.52, 0.5]], true)
        paint(g, pal.wall, pal.ink, LW)
        for (let i = 0; i < n; i++) {
          const shut = kick(l.since(s.at[i] + 0.3), 0.14, 0.95)
          const fill = [pal.rose, pal.sea, pal.ochre][i % 3]
          curve(g, [[i - 0.17, 0.46], [i - 0.13, 0.36], [i - 0.2, 0.26], [i + 0.2, 0.26], [i + 0.13, 0.36], [i + 0.17, 0.46]], true)
          paint(g, fill, pal.ink, LW)
          for (const d of [-0.08, 0, 0.08]) faint(g, pal.dark, 0.6, 0.016, [i + d * 0.9, 0.44], [i + d * 1.2, 0.29])
          // It folds them up when it shuts: every other one goes in, and the rest come together over the middle.
          for (let q = 0; q < 13; q++) {
            const j = q < 6 ? q * 2 + 1 : (q - 6) * 2
            const o = (j / 12) * 2 - 1
            const from: Pt = [i + o * 0.17, 0.27 - (1 - Math.abs(o)) * 0.02]
            const wide: Pt = [i + o * 0.47 + Math.sin(l.clock * 1.8 + j * 1.1 + i) * 0.03, 0.12 + Math.abs(o) * 0.08 - (1 - Math.abs(o)) * 0.2 + (j % 2) * 0.05]
            const bud: Pt = j % 2 ? from : [i + o * 0.11, 0.1 + Math.abs(o) * 0.08]
            let tip: Pt = [wide[0] + (bud[0] - wide[0]) * shut, wide[1] + (bud[1] - wide[1]) * shut]
            const bend = 1 - shut * 0.6
            for (const [bx, by] of balls) {
              const [u, v] = [tip[0] - bx, tip[1] - by]
              const d = Math.hypot(u, v)
              if (d < 0.27) tip = v < 0.05 ? [bx + (u < 0 ? -0.262 : 0.262), by + 0.06] : [bx + (u / d) * 0.27, by + (v / d) * 0.27]
            }
            if (j % 2 && shut > 0.9) continue
            taper(g, cubic(from, [from[0] + o * 0.05 * bend, from[1] - 0.1 * bend], [tip[0] - o * 0.02 * bend, tip[1] + 0.12 * bend], tip), (f) => (0.05 * (1 - f) + 0.026) * (j % 2 ? bend : 1), 7, true)
            paint(g, j % 2 ? fill : pal.peach, pal.ink, 0.013)
          }
        }
      },
    }),
    contraption<{ in: number; out: number }>({
      name: 'the clam',
      weight: 1.6,
      on: ['RRR', 'RRRR'],
      leans: (on) => row(runOf(on), 1),
      make(_rng, on) {
        const c = (runOf(on) - 1) / 2
        const p = new Path()
        p.to(c - 0.62, 0)
        p.hop(c, 0.04, 0.3, 0.34)
        const at = p.t
        p.wait(0.12).hide(c, 0.1, 0.27).wait(0.08)
        const out = p.t
        p.hop(c + 0.66, 0, 0.32, 0.4)
        p.to(...exitOf(on))
        return { path: p, s: { in: at, out } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const c = (n - 1) / 2
        shelf(g, pal, -0.5, c - 0.44, 0.2)
        shelf(g, pal, c + 0.44, n - 0.5, 0.2)
        const o = gape(l, s)
        frame(g, c, 0.44, 0, () => {
          // What it is like in there.
          curve(g, [[-0.1, 0], [-0.52 * o - 0.06, -0.5], [0, -0.34 - 0.1 * (1 - o)], [0.52 * o + 0.06, -0.5], [0.1, 0]], true)
          paint(g, pal.dark)
          for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { const f = i / 5; const [a, q] = [o * 0.72 - 0.05, 0.2 + f * 0.46]; disc(g, e * (0.025 + Math.sin(a) * q), -Math.cos(a) * q, 0.055 * (0.5 + o * 0.5)); paint(g, i % 2 ? pal.rose : pal.sea, pal.ink, 0.013) }
        })
        clamShell(l, s)
      },
      over(l, s) {
        // In front of what it has hold of, and behind what is on its way in or out.
        if (l.since(s.in) < s.out - s.in + 0.05) clamShell(l, s)
      },
    }),
    contraption<{ on: number; off: number }>({
      name: 'the hermit crab',
      weight: 1.9,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path().stop(CRAB, -0.02).wait(0.1)
        const at = p.t
        p.along((f) => [CRAB + (n - 1.02) * f, -0.02 - Math.abs(Math.sin(f * Math.PI * (n - 1) * 3)) * 0.035], 0.3 + (n - 1) * 0.44, 12 * n)
        const off = p.t
        p.wait(0.05).to(n - 0.5, 0, 2)
        return { path: p, s: { on: at, off } }
      },
      draw(l, s) { hermit(l, s, 0) },
      over(l, s) { hermit(l, s, 1) },
    }),
    contraption<{ on: number; off: number }>({
      name: 'the shoal',
      weight: 1.8,
      on: ['RRRR', 'RRRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.to(-0.3, 0)
        const at = p.t
        p.along((f) => [-0.3 + (n - 0.4) * f, -0.17 * Math.sin(f * TAU * (n - 2))], (n - 0.4) / 1.6, 36)
        const off = p.t
        p.to(n - 0.5, 0)
        return { path: p, s: { on: at, off } }
      },
      draw(l, s) { school(l, s, 0) },
      over(l, s) { school(l, s, 1) },
    }),
    contraption<{ on: number; pop: number }>({
      name: 'the bubble',
      weight: 1.6,
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0, 0.16)
        const at = p.t
        p.wait(0.12)
        p.along((f) => [Math.sin(f * n * 4.4) * 0.07 * Math.sin(f * Math.PI), 0.16 - (n - 0.66) * (f * f * 0.35 + f * 0.65)], 0.5 * n, 28)
        const pop = p.t
        p.to(0, 0.5 - n, 1.9)
        return { path: p, s: { on: at, pop } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        // Whoever is blowing them: a pair of sea squirts, one each side.
        for (const e of [-1, 1]) {
          const puff = kick(l.since(s.on), 0.1, 0.5) * 0.06
          curve(g, [[e * 0.46, 0.5], [e * 0.48, 0.28], [e * (0.4 - puff), 0.14], [e * (0.27 - puff), 0.13], [e * (0.25 - puff), 0.24], [e * 0.31, 0.32], [e * 0.29, 0.5]], true)
          paint(g, pal.ochre, pal.ink, LW)
          oval(g, e * (0.3 - puff), 0.15, 0.055, 0.035, e * -0.6)
          paint(g, pal.dark, pal.ink, 0.016)
          for (const y of [0.3, 0.38, 0.46]) faint(g, pal.dark, 0.55, 0.016, [e * 0.34, y], [e * 0.45, y - 0.01])
        }
        for (let i = 0; i < 6; i++) { const f = (l.clock * 0.42 + i / 6 + (i % 2) * 0.21) % 1; g.save(); g.globalAlpha *= 0.7 * Math.sin(f * Math.PI); disc(g, (i % 2 ? 0.34 : -0.34) + Math.sin(f * 12 + i) * 0.04, 0.1 - f * (n - 0.5), 0.02 + (i % 3) * 0.012); paint(g, null, pal.ink, 0.013); g.restore() }
        // An urchin, which has an opinion.
        const jab = kick(l.since(s.pop - 0.06), 0.06, 0.3) * 0.05
        frame(g, 0.47 - jab * 0.83, 0.5 - n + jab * 0.56, 0, () => {
          for (let i = 0; i < 24; i++) { const a = 2.54 + (i / 24) * TAU; const r = i ? 0.1 + (i % 3) * 0.028 : 0.19; taper(g, (f) => [Math.cos(a) * (0.06 + f * r), Math.sin(a) * (0.06 + f * r)], (f) => 0.034 * (1 - f) + 0.006, 3); paint(g, pal.ink) }
          disc(g, 0, 0, 0.1)
          paint(g, pal.plum, pal.ink, LW)
        })
      },
      over(l, s) {
        const { g, pal } = l
        l.each((b, age) => {
          if (age < s.on || age > s.pop) return
          const f = smooth(ramp01(age, s.on, s.on + 0.2))
          const w = Math.sin(age * 15) * 0.03
          oval(g, b.x, b.y, 0.31 * f * (1 + w), 0.31 * f * (1 - w))
          wash(g, pal.ink, 0.08)
          oval(g, b.x, b.y, 0.31 * f * (1 + w), 0.31 * f * (1 - w))
          paint(g, null, pal.ink, 0.024)
          g.beginPath()
          g.arc(b.x, b.y, 0.255 * f, -2.6, -1.9)
          paint(g, null, pal.ink, 0.04)
        })
      },
    }),
    contraption<{ at: number[]; y: number[]; step: number }>({
      name: 'the string of bells',
      weight: 1.5,
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const m = n * 2 + 1
        const step = (n - 0.56) / m
        const p = new Path(0, 0.5)
        p.to(0, 0.22)
        const at: number[] = []
        const y: number[] = []
        for (let i = 0; i < m; i++) {
          at.push(p.t)
          y.push(0.22 - i * step)
          p.in(0, 0.22 - (i + 1) * step, (0.44 * n + 0.1) / m, 'out')
        }
        p.to(0, 0.5 - n, 1.9)
        return { path: p, s: { at, y, step } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const top = 0.56 - n
        const x = (y: number) => Math.sin(y * 3 + l.clock * 1.1) * 0.02
        // One animal, or a hundred: nobody has been able to say. Each of them does one thing.
        for (let i = 0; i < 5; i++) {
          const q = -0.28 + i * 0.14
          curve(g, [[x(0.4) + q * 0.3, 0.36], [q * 0.8 + Math.sin(l.clock * 2 + i) * 0.03, 0.46], [q + Math.sin(l.clock * 2 + i * 1.4) * 0.04, 0.62]])
          paint(g, null, [pal.rose, pal.peach, pal.coral][i % 3], 0.026)
        }
        curve(g, Array.from({ length: 8 }, (_, i): Pt => { const y = 0.42 + ((top + 0.02 - 0.42) * i) / 7; return [x(y), y] }))
        paint(g, null, pal.ink, 0.05)
        paint(g, null, pal.rose, 0.022)
        s.at.forEach((at, i) => {
          const k = kick(l.since(at - 0.05), 0.07, 0.5)
          const y = s.y[i] + 0.12
          for (const e of [-1, 1]) {
            frame(g, x(y) + e * 0.05, y, e * (0.24 - k * 0.18), () => {
              const w = 0.38 - k * 0.07
              const h = s.step * 0.41 * (1 - k * 0.3)
              curve(g, [[0, -0.05], [e * w * 0.5, -h], [e * w * 0.96, -h * 0.72], [e * w * 1.04, 0], [e * w * 0.92, h * 0.62], [e * w * 0.42, h * 0.86], [0, 0.06]], true)
              g.save()
              g.globalAlpha *= 0.55
              paint(g, i % 2 ? pal.rose : pal.peach)
              g.restore()
              paint(g, null, pal.ink, LW)
              // The sac in it, and its mouth, which is what does the pushing.
              curve(g, [[e * w * 0.3, -h * 0.4], [e * w * 0.8, -h * 0.36], [e * w * 0.8, h * 0.3], [e * w * 0.32, h * 0.36]], true)
              paint(g, i % 2 ? pal.coral : pal.rust, pal.ink, 0.014)
              oval(g, e * w * 1.0, h * 0.02, 0.022, h * 0.42)
              paint(g, pal.dark, pal.ink, 0.014)
              if (k > 0.1) for (const q of [-0.05, 0.03]) line(g, pal.ink, 0.014, [e * (w + 0.05), h * 0.3 + q], [e * (w + 0.05 + k * 0.07), h * 0.55 + q])
            })
          }
        })
        // A bladder of gas to hang it all from.
        curve(g, [[x(top), top + 0.16], [x(top) - 0.11, top + 0.04], [x(top) - 0.07, top - 0.05], [x(top) + 0.07, top - 0.05], [x(top) + 0.11, top + 0.04]], true)
        paint(g, pal.coral, pal.ink, LW)
        line(g, pal.ink, 0.014, [x(top) - 0.04, top], [x(top) - 0.05, top + 0.05])
      },
    }),
    contraption<{ at: number[]; y: number[] }>({
      name: 'the seahorses',
      weight: 1.8,
      on: ['DDD', 'DDDD'],
      make(_rng, on) {
        const n = runOf(on)
        const m = n
        const p = new Path(0, -0.5)
        const at: number[] = []
        const y: number[] = []
        const step = (n - 0.3) / m
        for (let i = 0; i < m; i++) {
          const by = 0.0 + i * step
          if (i) p.in(0, by, 0.2, 'in')
          else p.fall(0, by)
          at.push(p.t)
          y.push(by)
          p.in(0, by + step * 0.55, 0.34, 'inout')
        }
        p.ramp(0, n - 0.5, 0.4, 2.4)
        return { path: p, s: { at, y } }
      },
      draw(l, s) { s.at.forEach((t, i) => seahorse(l, t, s.y[i], ((l.n - 0.3) / l.n) * 0.55, i % 2 ? 1 : -1, i)) },
    }),
    contraption<{ on: number; off: number; cx: number }>({
      name: 'the squid',
      weight: 2.4,
      on: ['RUR', 'RURR', 'RRUR', 'RRURR'],
      clear: (on) => (on.startsWith('RR') ? [[0, -1], [1, 1]] : [[0, 1]]),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path().to(cx - 0.02, 0)
        const at = p.t
        p.wait(0.14)
        const go = p.t
        p.along((f) => { const q = f < 0.62 ? 1.08 * (1 - (1 - f / 0.62) ** 2.2) : 1.08 - 0.08 * smooth((f - 0.62) / 0.38); return [cx - 0.02, -q] }, 0.4, 20)
        const off = p.t
        p.to(...exitOf(on))
        return { path: p, s: { on: at, off, cx, go } as { on: number; off: number; cx: number } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        if (s.cx) shelf(g, pal, -0.5, s.cx - 0.36, 0.2)
        if (ex > s.cx + 0.6) shelf(g, pal, s.cx + 0.34, ex, -0.8)
        const k = l.since(s.on)
        const d = s.off - s.on
        const up = k < d ? -l.at(s.on + k).y : 1 - smooth(ramp01(k, d + 0.16, l.T - 0.2))
        // It takes a breath of water, and lets go of it all at once; and of the other thing.
        const full = l.until(s.on) < 0.2 ? smooth(1 - l.until(s.on) / 0.2) : k < 0.14 ? 1 : k < 0.26 ? 1 - smooth((k - 0.14) / 0.12) * 1.5 : -0.5 * (1 - smooth(ramp01(k, d + 0.1, d + 0.7)))
        const spread = Math.max(0, full * 0.5, Math.sin(ramp01(k, d + 0.1, l.T - 0.2) * Math.PI))
        const puff = (k - 0.16) / 1.15
        frame(g, s.cx - 0.02, 0, 0, () => {
          // One cloud of it, all of a colour, that thins from the edges in.
          if (puff > 0 && puff < 1) for (let i = 0; i < 9; i++) {
            const a = i * 2.4
            const wide = smooth(Math.min(1, puff * 1.6))
            const left = 1 - puff ** 3
            const r = i ? (0.06 + wide * (0.12 + (i % 4) * 0.055)) * left : 0
            disc(g, Math.cos(a) * r * 1.1, 1.2 + Math.sin(a) * r * 0.7 - puff * 0.12, i ? 0.15 * Math.min(1, puff * 5) * left : (0.05 + wide * 0.19) * Math.min(1, puff * 5) * left)
            paint(g, pal.plum)
          }
          const y = 0.22 - up
          const w = 0.165 + full * 0.045
          // Arms, and two that are longer than they need to be.
          for (let i = 0; i < 8; i++) {
            const e = (i - 3.5) / 3.5
            const long = i === 1 || i === 6 ? 0.54 : 0.36 - Math.abs(e) * 0.05
            const wave = Math.sin(l.clock * 3.4 + i * 0.8) * 0.025
            const at = cubic([e * 0.085, y + 0.82], [e * 0.12, y + 0.92], [e * (0.13 + spread * 0.3) + wave, y + 0.82 + long * 0.6], [e * (0.08 + spread * 0.24) - wave, y + 0.82 + long * (1 - spread * 0.24)])
            taper(g, at, (f) => (long > 0.5 ? (f > 0.78 ? 0.05 * Math.sin(((f - 0.78) / 0.22) * Math.PI) + 0.018 : 0.026) : 0.06 * (1 - f) + 0.012), 14, true)
            paint(g, i % 2 ? pal.coral : pal.peach, pal.ink, 0.016)
          }
          // Two fins to steer it with, right up by the point of it.
          const flap = Math.sin(l.clock * 5) * 0.03
          for (const e of [-1, 1]) {
            curve(g, [[e * 0.03, y + 0.02], [e * (0.2 + flap), y + 0.1], [e * (0.33 + flap), y + 0.24 + flap], [e * 0.2, y + 0.36], [e * 0.1, y + 0.4]])
            g.closePath()
            paint(g, pal.rose, pal.ink, 0.02)
            for (let i = 0; i < 4; i++) faint(g, pal.ink, 0.6, 0.011, [e * 0.1, y + 0.12 + i * 0.06], [e * (0.22 + i * 0.012), y + 0.14 + i * 0.05])
          }
          disc(g, 0, y + 0.79, 0.115)
          paint(g, pal.peach, pal.ink, 0.02)
          const mantle = () => curve(g, [[0, y - 0.02], [w * 0.62, y + 0.12], [w, y + 0.36], [w * 0.98, y + 0.58], [w * 0.8, y + 0.74], [0, y + 0.79], [-w * 0.8, y + 0.74], [-w * 0.98, y + 0.58], [-w, y + 0.36], [-w * 0.62, y + 0.12]], true)
          mantle()
          paint(g, pal.coral)
          g.save()
          g.clip()
          for (let i = 0; i < 34; i++) { const q = (i * 0.618) % 1; const v = i / 34; disc(g, (q - 0.5) * 2 * w, y + 0.06 + v * 0.7, 0.014 + ((i * 7) % 5) * 0.004); wash(g, i % 3 ? pal.rust : pal.plum, 0.75) }
          for (const e of [-0.4, 0, 0.4]) faint(g, pal.ink, 0.4, 0.012, [e * w * 0.4, y + 0.1], [e * w * 1.2, y + 0.7])
          g.restore()
          mantle()
          paint(g, null, pal.ink, LW)
          for (const e of [-1, 1]) { disc(g, e * 0.09, y + 0.82, 0.058); paint(g, pal.ink, pal.dark, 0.012); oval(g, e * 0.09, y + 0.82, 0.04, 0.018); paint(g, pal.dark) }
        })
      },
    }),
    contraption<{ at: number; top: number; cx: number }>({
      name: 'the puffer',
      weight: 2.4,
      on: ['RUR', 'RURR', 'RRUR', 'RRURR'],
      clear: (on) => (on.startsWith('RR') ? [[0, -1]] : []),
      leans: (on) => (on.startsWith('RR') ? [] : [[-1, 0]]),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        p.to(cx - 0.02, 0)
        const at = p.t
        p.wait(0.1)
        p.along((f) => { const q = f < 0.7 ? smooth(f / 0.7) * 1.06 : 1.06 - smooth((f - 0.7) / 0.3) * 0.06; return [cx - 0.02, -q] }, 0.46, 20)
        const top = p.t
        p.to(...exitOf(on))
        return { path: p, s: { at, top, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        if (s.cx) shelf(g, pal, -0.5, s.cx - 0.36, 0.2)
        if (ex > s.cx + 0.6) shelf(g, pal, s.cx + 0.3, ex, -0.8)
        const k = l.since(s.at)
        const d = s.top - s.at
        const y = k < d ? l.at(s.at + k).y : 0
        const up = k < d ? -y : 1 - smooth(ramp01(k, d + 0.14, Math.min(l.T - 0.12, d + 0.8)))
        const f = Math.max(0, up)
        const breath = f < 0.05 ? Math.sin(l.clock * 3) * 0.008 : 0
        const top = 0.2 - f + breath
        const ry = (0.47 - top) / 2
        const rx = 0.33 + 0.17 * Math.sqrt(f)
        frame(g, s.cx - 0.02, 0.47 - ry, 0, () => {
          const fan = Math.sin(l.clock * 9) * 0.2
          for (const e of [-1, 1]) frame(g, e * rx * 0.92, ry * 0.12, e * (0.2 + fan * 0.6), () => { curve(g, [[0, -0.08], [e * 0.17, -0.13], [e * 0.21, 0.0], [e * 0.15, 0.1], [0, 0.07]], true); paint(g, pal.coral, pal.ink, 0.02); for (const q of [-0.05, 0, 0.05]) faint(g, pal.ink, 0.7, 0.012, [e * 0.03, q * 0.6], [e * 0.17, q * 1.5]) })
          // Spines: flat along it until they are wanted.
          for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU + 0.14; if (Math.abs(a - Math.PI * 1.5) < 0.42 && f > 0.02) continue; const [cx, cy] = [Math.cos(a), Math.sin(a)]; const r = 0.03 + f * 0.1; taper(g, (q) => [cx * (rx + q * r), cy * (ry + q * r)], (q) => 0.05 * (1 - q) + 0.006, 3); paint(g, pal.ink) }
          oval(g, 0, 0, rx, ry)
          paint(g, pal.ochre)
          g.save()
          oval(g, 0, 0, rx, ry)
          g.clip()
          oval(g, 0, ry * 0.72, rx * 0.92, ry * 0.62)
          paint(g, pal.sand)
          for (const [x, v] of [[-0.62, -0.5], [-0.24, -0.76], [0.2, -0.72], [0.6, -0.46], [0, -0.42]] as const) { oval(g, x * rx, v * ry, 0.05 + f * 0.03, Math.min(0.05 + f * 0.03, ry * 0.17)); wash(g, pal.rust, 0.7) }
          g.restore()
          oval(g, 0, 0, rx, ry)
          paint(g, null, pal.ink, LW)
          // It would rather not.
          for (const e of [-1, 1]) { disc(g, e * rx * 0.5, -ry * 0.12, 0.075 + f * 0.03); paint(g, pal.ink, pal.dark, 0.014); disc(g, e * rx * 0.5 + (f > 0.4 ? 0 : -0.02), -ry * 0.12 - f * 0.03, 0.036); paint(g, pal.dark) }
          oval(g, 0, ry * 0.3, 0.045 + f * 0.012, 0.03 + f * 0.03)
          paint(g, pal.rust, pal.dark, 0.016)
        })
        if (k > d + 0.14 && k < d + 0.8) for (let i = 0; i < 3; i++) { const q = ((k - d - 0.14) / 0.66 + i / 3) % 1; disc(g, s.cx - 0.02 - 0.05 + i * 0.05, 0.34 - f * 0.4 - q * 0.36, 0.02 + i * 0.01); g.save(); g.globalAlpha *= 1 - q; paint(g, null, pal.ink, 0.013); g.restore() }
      },
    }),
    contraption<{ on: number; off: number; cx: number }>({
      name: 'the starfish',
      weight: 2.3,
      on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      clear: (on) => (on.startsWith('RR') ? [[0, 1]] : []),
      leans: (on) => (on.startsWith('RR') ? [[-1, 1]] : [[-1, 1], [-1, 0]]),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        const at = (f: number): Pt => { const a = NOTCH + f * FIFTHS; return [cx + STAR[0] + Math.cos(a) * 0.585, STAR[1] + Math.sin(a) * 0.585] }
        p.to(...at(0))
        const on0 = p.t
        p.wait(0.04)
        p.along((f) => at(smooth(f)), 0.66, 24)
        const off = p.t
        p.in(cx + 0.5, 1, 0.09)
        p.to(...exitOf(on))
        return { path: p, s: { on: on0, off, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        if (s.cx) shelf(g, pal, -0.5, s.cx - 0.54, 0.2)
        if (ex > s.cx + 0.6) shelf(g, pal, s.cx + 0.42, ex, 1.2)
        const k = l.since(s.on)
        const d = s.off - s.on
        // Two fifths of the way round, and it is as it was: but for which arms are which, once they have let go.
        const turns = l.count(s.off + LET_GO)
        const turn = k < d ? FIFTHS * smooth(ramp01(k, 0.04, d)) : (k < d + LET_GO ? FIFTHS : 0) + wobble(k - d, 0.7, 2) * 0.12
        const grip = l.until(s.on) < 0.2 ? smooth(1 - l.until(s.on) / 0.2) : k < d ? 1 : Math.max(0, 1 - (k - d) / LET_GO)
        frame(g, s.cx + STAR[0], STAR[1], NOTCH + TAU / 10 + turn, () => {
          const pts: Pt[] = []
          // The two arms with the ball between them lean in to it.
          const leans = [0, 1, 2, 3, 4].map((i) => (i === 0 ? -1 : i === 4 ? 1 : 0) * 0.13 * grip + Math.sin(l.clock * 1.4 + ((((i - 2 * turns) % 5) + 5) % 5) * 2) * 0.04 * (1 - grip))
          for (let i = 0; i < 5; i++) {
            const a = (i / 5) * TAU
            const lean = leans[i]
            pts.push([Math.cos(a - 0.36) * 0.36, Math.sin(a - 0.36) * 0.36], [Math.cos(a + lean - 0.07) * 0.72, Math.sin(a + lean - 0.07) * 0.72], [Math.cos(a + lean + 0.07) * 0.72, Math.sin(a + lean + 0.07) * 0.72], [Math.cos(a + 0.36) * 0.36, Math.sin(a + 0.36) * 0.36])
          }
          curve(g, pts, true)
          paint(g, pal.coral, pal.ink, LW)
          for (let i = 0; i < 5; i++) frame(g, 0, 0, (i / 5) * TAU, () => {
            const spot = (x: number, y: number, r: number) => { const a = leans[i] * ramp01(x, 0.25, 0.72); disc(g, Math.cos(a) * x - Math.sin(a) * y, Math.sin(a) * x + Math.cos(a) * y, r) }
            for (let q = 0; q < 7; q++) { spot(0.14 + q * 0.082, 0, 0.034 - q * 0.0025); paint(g, pal.peach, pal.ink, 0.011) }
            for (let q = 0; q < 5; q++) for (const e of [-1, 1]) { spot(0.22 + q * 0.09, e * (0.1 - q * 0.012), 0.014); paint(g, pal.ink) }
          })
          disc(g, 0, 0, 0.09)
          paint(g, pal.ochre, pal.ink, 0.018)
          disc(g, 0, 0, 0.035)
          paint(g, pal.rust)
        })
      },
    }),
  ],
  props: [
    {
      w: 2, h: 2, max: 1, bare: true,
      draw(g, pal, rng) { frame(g, 1, 1, rng.next(), () => radiolarian(g, pal.ink, 0.6, rng.int(0, 3), rng.pick([pal.coral, pal.ochre, pal.sea, pal.rose]))) },
    },
    {
      w: 1, h: 1, max: 2, bare: true,
      draw(g, pal, rng) { frame(g, 0.5, 0.5, rng.next(), () => radiolarian(g, pal.ink, 0.27, rng.int(0, 3), rng.pick([pal.coral, pal.ochre, pal.sea]))) },
    },
    {
      // What plate it is.
      w: 3, h: 1, max: 1, bare: true,
      draw(g, pal, rng) {
        const name = rng.pick(['Taf. 54. — Gamochonia.', 'Taf. 8. — Discomedusae.', 'Taf. 17. — Siphonophorae.', 'Taf. 49. — Actiniae.', 'Taf. 91. — Spumellaria.', 'Taf. 44. — Ammonitida.'])
        const font = 'italic 500 $ "Bodoni 72", "Didot", "Playfair Display", Georgia, serif'
        say(g, name, 1.5, 0.5, fit(g, name, font, 2.5, 0.3), font, pal.ink)
        for (const y of [0.24, 0.76]) { line(g, pal.ink, 0.014, [0.3, y], [2.7, y]); disc(g, 1.5, y, 0.035); paint(g, pal.ground, pal.ink, 0.014) }
      },
    },
    {
      // A sea fan.
      w: 2, h: 2, max: 1,
      draw(g, pal, rng) {
        const hue = rng.pick([pal.coral, pal.rose, pal.ochre])
        const twigs: [Pt[], number][] = []
        const grow = (x: number, y: number, a: number, len: number, lw: number) => {
          const [u, v] = [x + Math.cos(a) * len, y + Math.sin(a) * len]
          const m: Pt = [(x + u) / 2 + rng.range(-0.03, 0.03), (y + v) / 2]
          twigs.push([[[x, y], m, [u, v]], lw])
          if (lw < 0.012 || v < 0.1) return
          for (const d of [-1, 0, 1]) if (d || rng.bool(0.5)) grow(u, v, a + d * rng.range(0.3, 0.5), len * rng.range(0.72, 0.9), lw * 0.7)
        }
        grow(1, 1.95, -Math.PI / 2, 0.42, 0.09)
        for (const [at, lw] of twigs) { curve(g, at); paint(g, null, pal.ink, lw + 0.022) }
        for (const [at, lw] of twigs) { curve(g, at); paint(g, null, hue, lw) }
        curve(g, [[0.6, 1.98], [0.8, 1.86], [1.2, 1.86], [1.42, 1.98]], true)
        paint(g, pal.wall, pal.ink, LW)
      },
    },
    {
      // A sea pen, writing nothing down.
      w: 1, h: 2, max: 1,
      draw() {},
      live(g, pal, clock, rng) {
        const o = rng.next() * 6
        const lean = Math.sin(clock * 0.8 + o) * 0.1
        const stem = cubic([0.5, 1.92], [0.5, 1.4], [0.5 + lean * 0.5, 0.8], [0.5 + lean, 0.12])
        const hue = rng.pick([pal.rose, pal.ochre, pal.sea])
        for (let i = 13; i > 0; i--) for (const e of [-1, 1]) {
          const f = 0.22 + (i / 14) * 0.74
          const [x, y] = stem(f)
          const r = 0.34 * Math.sin((1 - f) * Math.PI * 0.8 + 0.42)
          const w = Math.sin(clock * 1.6 + o - i * 0.35) * 0.03
          curve(g, [[x, y], [x + e * r * 0.6, y - 0.1 + w], [x + e * r, y - 0.2 + w * 1.5], [x + e * r * 0.5, y + 0.0 + w]], true)
          paint(g, hue, pal.ink, 0.012)
        }
        taper(g, stem, (f) => 0.075 * (1 - f) + 0.02, 10)
        paint(g, pal.sand, pal.ink, 0.016)
        curve(g, [[0.2, 1.98], [0.36, 1.86], [0.64, 1.86], [0.8, 1.98]], true)
        paint(g, pal.wall, pal.ink, LW)
      },
    },
    {
      // One that is only passing.
      w: 1, h: 2, max: 1, of: 'medusa',
      draw() {},
      live(g, pal, clock, rng) {
        const o = rng.next() * 6
        const beat = (clock * 0.55 + rng.next()) % 1
        const c = beat < 0.2 ? smooth(beat / 0.2) : 1 - smooth((beat - 0.2) / 0.8)
        const [x, y] = [0.5 + Math.sin(clock * 0.3 + o) * 0.1, 0.7 + Math.sin(clock * 0.41 + o) * 0.14 - c * 0.05]
        const hue = rng.pick([pal.rose, pal.peach, pal.sea])
        const r = 0.31 - c * 0.06
        for (let i = 0; i < 9; i++) { const q = i / 8 - 0.5; const w = Math.sin(clock * 1.5 + i) * 0.05; curve(g, [[x + q * r * 1.7, y], [x + q * r * 1.3 + w, y + 0.35], [x + q * r * 1.9 - w, y + 0.62 + (i % 3) * 0.12]]); g.save(); g.globalAlpha *= 0.7; paint(g, null, i % 2 ? hue : pal.ink, 0.013); g.restore() }
        g.beginPath()
        g.ellipse(x, y, r, 0.28 + c * 0.05, 0, Math.PI, TAU)
        for (let i = 0; i < 5; i++) g.quadraticCurveTo(x + r - (i + 0.5) * r * 0.4, y + 0.09, x + r - (i + 1) * r * 0.4, y)
        g.closePath()
        wash(g, hue, 0.5)
        paint(g, null, pal.ink, 0.02)
        for (const d of [-0.5, 0, 0.5]) { g.beginPath(); g.ellipse(x, y, Math.abs(d) * r + 0.001, 0.26 + c * 0.05, 0, d < 0 ? Math.PI : Math.PI * 1.5, d < 0 ? Math.PI * 1.5 : TAU); g.save(); g.globalAlpha *= 0.5; paint(g, null, pal.ink, 0.012); g.restore() }
      },
    },
    {
      // An ammonite, which has been waiting longest.
      w: 1, h: 1, max: 1, of: 'nautilus', bare: true,
      draw(g, pal) {
        const at = (a: number, k: number): Pt => { const r = 0.4 * Math.exp(-0.13 * a) * k; return [0.48 + Math.cos(a) * r, 0.52 + Math.sin(a) * r] }
        for (let a = 0; a < 17; a += 0.17) line(g, pal.ink, 0.013, at(a, 1), at(a + 0.12, 0.62))
        const pts: Pt[] = []
        for (let a = 0; a < 18; a += 0.3) pts.push(at(a, 1))
        curve(g, pts)
        paint(g, null, pal.ink, 0.034)
        line(g, pal.ink, 0.03, at(0, 1), at(0, 0.44))
      },
    },
    {
      // And a trilobite, longer.
      w: 1, h: 1, max: 1,
      draw(g, pal) {
        frame(g, 0.5, 0.5, 0.5, () => {
          curve(g, [[-0.2, -0.16], [-0.17, -0.36], [0, -0.43], [0.17, -0.36], [0.2, -0.16], [0, -0.2]], true)
          paint(g, pal.wall, pal.ink, LW)
          for (const e of [-1, 1]) { oval(g, e * 0.1, -0.3, 0.035, 0.05, e * 0.4); paint(g, pal.ochre, pal.ink, 0.014) }
          for (let i = 0; i < 8; i++) { const y = -0.15 + i * 0.056; const w = 0.21 - i * 0.012; for (const e of [-1, 1]) { curve(g, [[e * 0.06, y], [e * w * 0.8, y + 0.01], [e * w * 1.08, y + 0.07]]); paint(g, null, pal.ink, 0.02) } round(g, -0.06, y - 0.02, 0.12, 0.045, 0.02); paint(g, pal.wall, pal.ink, 0.014) }
          curve(g, [[-0.14, 0.29], [-0.09, 0.39], [0, 0.44], [0.09, 0.39], [0.14, 0.29], [0, 0.27]], true)
          paint(g, pal.wall, pal.ink, 0.02)
        })
      },
    },
    {
      // A sea lily, which is an animal, and has been told so.
      w: 1, h: 2, max: 1,
      draw(g, pal) { for (const [a, b] of [[0.3, 1.97], [0.7, 1.97], [0.44, 1.98], [0.58, 1.98]]) { curve(g, [[0.5, 1.84], [(0.5 + a) / 2, 1.86], [a, b]]); paint(g, null, pal.ink, 0.024) } },
      live(g, pal, clock, rng) {
        const o = rng.next() * 6
        const lean = Math.sin(clock * 0.6 + o) * 0.08
        const hue = rng.pick([pal.coral, pal.peach, pal.ochre])
        const stem = cubic([0.5, 1.86], [0.5, 1.5], [0.5 + lean * 0.4, 1.2], [0.5 + lean, 0.92])
        for (let i = 0; i <= 15; i++) { const [x, y] = stem(i / 15); oval(g, x, y, 0.045, 0.033); paint(g, pal.wall, pal.ink, 0.014) }
        const [cx, cy] = stem(1)
        for (let i = 0; i < 9; i++) {
          const q = (i - 4) / 4
          const open = 0.78 + Math.sin(clock * 0.9 + o) * 0.1
          const arm = cubic([cx + q * 0.05, cy - 0.04], [cx + q * 0.34 * open, cy - 0.16], [cx + q * 0.44 * open, cy - 0.5], [cx + q * (0.3 + Math.sin(clock * 1.2 + i) * 0.03), cy - 0.8 + Math.abs(q) * 0.14])
          curve(g, Array.from({ length: 8 }, (_, k) => arm(k / 7)))
          paint(g, null, hue, 0.028)
          for (let k = 1; k < 9; k++) { const [x, y] = arm(k / 9); for (const d of [-1, 1]) line(g, k % 2 ? pal.ink : hue, 0.011, [x, y], [x + d * 0.055, y - 0.05]) }
        }
        curve(g, [[cx - 0.08, cy - 0.08], [cx + 0.08, cy - 0.08], [cx + 0.045, cy + 0.05], [cx - 0.045, cy + 0.05]], true)
        paint(g, hue, pal.ink, 0.02)
      },
    },
    {
      // A comb jelly: eight rows of hairs, and a light that runs down all of them.
      w: 1, h: 2, max: 1,
      draw() {},
      live(g, pal, clock, rng) {
        const o = rng.next() * 6
        const x = 0.5 + Math.sin(clock * 0.35 + o) * 0.08
        const y = 0.62 + Math.sin(clock * 0.5 + o) * 0.08
        for (const d of [-1, 1]) {
          const line2 = cubic([x + d * 0.16, y + 0.2], [x + d * 0.3, y + 0.6], [x + d * (0.1 + Math.sin(clock * 0.8 + o) * 0.1), y + 0.8], [x + d * (0.26 + Math.sin(clock * 0.6 + d) * 0.08), y + 1.2])
          curve(g, Array.from({ length: 9 }, (_, i) => line2(i / 8)))
          paint(g, null, pal.rose, 0.016)
          for (let i = 1; i < 9; i++) { const [u, v] = line2(i / 9); line(g, pal.rose, 0.01, [u, v], [u + 0.07, v + 0.07]) }
        }
        curve(g, [[x, y - 0.44], [x + 0.24, y - 0.3], [x + 0.3, y + 0.04], [x + 0.18, y + 0.36], [x, y + 0.42], [x - 0.18, y + 0.36], [x - 0.3, y + 0.04], [x - 0.24, y - 0.3]], true)
        wash(g, pal.sea, 0.3)
        paint(g, null, pal.ink, 0.02)
        for (let k = 0; k < 5; k++) {
          const q = Math.sin(((k - 2) / 2.4) * 1.2)
          for (let i = 0; i < 13; i++) {
            const f = (i + 0.5) / 13
            const w = Math.sin(f * Math.PI) ** 0.6 * 0.27 * q
            const lit = Math.max(0, Math.sin(clock * 3.4 - f * 9 + k * 0.7))
            line(g, lit > 0.72 ? pal.glow : lit > 0.3 ? pal.ochre : pal.ink, lit > 0.5 ? 0.024 : 0.013, [x + w - 0.03, y - 0.38 + f * 0.74], [x + w + 0.03, y - 0.38 + f * 0.74])
          }
        }
      },
    },
    {
      // Diatoms: each one a glass box with a glass lid.
      w: 2, h: 1, max: 1, bare: true,
      draw(g, pal, rng) {
        const hues = rng.shuffle([pal.sea, pal.ochre, pal.coral, pal.moss])
        frame(g, 0.36, 0.5, 0, () => {
          disc(g, 0, 0, 0.29)
          wash(g, hues[0], 0.3)
          paint(g, null, pal.ink, 0.022)
          for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; line(g, pal.ink, 0.01, [Math.cos(a) * 0.15, Math.sin(a) * 0.15], [Math.cos(a) * 0.27, Math.sin(a) * 0.27]) }
          disc(g, 0, 0, 0.13)
          paint(g, null, pal.ink, 0.016)
          for (let i = 0; i < 7; i++) { disc(g, i ? Math.cos(i * 1.047) * 0.07 : 0, i ? Math.sin(i * 1.047) * 0.07 : 0, 0.02); paint(g, pal.ink) }
        })
        frame(g, 1.0, 0.5, 0.5, () => {
          curve(g, [[0, -0.42], [0.11, -0.2], [0.12, 0], [0.11, 0.2], [0, 0.42], [-0.11, 0.2], [-0.12, 0], [-0.11, -0.2]], true)
          wash(g, hues[1], 0.34)
          paint(g, null, pal.ink, 0.022)
          line(g, pal.ink, 0.014, [0, -0.36], [0, 0.36])
          for (let i = -8; i < 9; i++) { const y = i * 0.04; const w = 0.1 * Math.sqrt(1 - (y / 0.42) ** 2); line(g, pal.ink, 0.009, [-w, y], [w, y]) }
        })
        frame(g, 1.6, 0.5, 0.2, () => {
          g.beginPath()
          for (let i = 0; i <= 60; i++) { const a = (i / 60) * TAU; const r = 0.27 + Math.cos(a * 3) * 0.075; g.lineTo(Math.cos(a) * r, Math.sin(a) * r) }
          g.closePath()
          wash(g, hues[2], 0.34)
          paint(g, null, pal.ink, 0.022)
          for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) { const a = (i / 3) * TAU; disc(g, Math.cos(a) * (0.06 + k * 0.065), Math.sin(a) * (0.06 + k * 0.065), 0.024 - k * 0.002); paint(g, null, pal.ink, 0.011) }
        })
      },
    },
    {
      // A squid, on its way somewhere backwards.
      w: 3, h: 1, max: 1,
      draw() {},
      live(g, pal, clock, rng) {
        const t = clock * 0.45 + rng.next()
        const f = t % 1
        const x = 1.5 + Math.sin(clock * 0.21) * 0.12 - 0.34 + (f < 0.25 ? smooth(f / 0.25) : 1 - smooth((f - 0.25) / 0.75)) * 0.5
        const c = f < 0.25 ? smooth(f / 0.25) : 1 - smooth((f - 0.25) / 0.75)
        const y = 0.5 + Math.sin(clock * 0.7) * 0.05
        const hue = pal.rose
        frame(g, x, y, Math.sin(clock * 0.4) * 0.05, () => {
          for (let i = 0; i < 8; i++) {
            const q = (i - 3.5) / 3.5
            const long = i === 1 || i === 6 ? 0.98 : 0.6
            curve(g, [[-0.4, q * 0.07], [-0.4 - long * 0.5, q * (0.2 - c * 0.12) + Math.sin(clock * 2 + i) * 0.03], [-0.4 - long, q * (0.24 - c * 0.16) + Math.sin(clock * 2 + i - 1) * 0.05]])
            paint(g, null, pal.ink, 0.034)
            paint(g, null, hue, 0.016)
          }
          for (const d of [-1, 1]) { curve(g, [[0.3, d * 0.08], [0.46, d * 0.3], [0.72, d * 0.06]], true); paint(g, hue, pal.ink, 0.02) }
          curve(g, [[0.8, 0], [0.5, -0.13 + c * 0.02], [0, -0.17 + c * 0.04], [-0.24, -0.12], [-0.24, 0.12], [0, 0.17 - c * 0.04], [0.5, 0.13 - c * 0.02]], true)
          paint(g, pal.peach, pal.ink, 0.024)
          for (let i = 0; i < 14; i++) { disc(g, -0.12 + (i % 7) * 0.12, (i > 6 ? 0.05 : -0.05) + Math.sin(i * 3) * 0.02, 0.013); paint(g, pal.rust) }
          curve(g, [[-0.2, -0.1], [-0.42, -0.12], [-0.48, 0], [-0.42, 0.12], [-0.2, 0.1]], true)
          paint(g, hue, pal.ink, 0.022)
          disc(g, -0.35, -0.02, 0.055)
          paint(g, pal.ink)
          disc(g, -0.35, -0.02, 0.026)
          paint(g, pal.dark)
        })
      },
    },
    {
      // An urchin.
      w: 1, h: 1, max: 1,
      draw(g, pal, rng) {
        const hue = rng.pick([pal.plum, pal.rust, pal.moss])
        for (let i = 0; i < 44; i++) { const a = (i / 44) * TAU; const l = 0.44 - (i % 3) * 0.05; line(g, i % 2 ? pal.ink : pal.rose, 0.014, [0.5 + Math.cos(a) * 0.2, 0.54 + Math.sin(a) * 0.18], [0.5 + Math.cos(a) * l, 0.54 + Math.sin(a) * l * 0.92]) }
        oval(g, 0.5, 0.54, 0.24, 0.21)
        paint(g, hue, pal.ink, 0.022)
        for (let k = 0; k < 5; k++) for (let i = 0; i < 5; i++) { const q = Math.sin(((k - 2) / 2.5) * 1.3); const f = (i + 0.5) / 5; disc(g, 0.5 + q * 0.2 * Math.sin(f * Math.PI) ** 0.7, 0.36 + f * 0.36, 0.017); paint(g, pal.ink) }
      },
    },
  ],
  weather(g, pal, clock, rng) {
    // Marine snow: it has been coming down since before there was anybody to say so.
    g.fillStyle = pal.ink
    for (let i = 0; i < 46; i++) {
      const v = rng.range(0.05, 0.16)
      const y = (rng.next() * H + clock * v) % H
      const x = rng.next() * W + Math.sin(clock * 0.35 + i) * 0.16
      const r = rng.range(0.008, 0.022)
      g.globalAlpha = 0.5 * Math.min(1, y * 2, (H - y) * 2) * rng.range(0.4, 1)
      g.beginPath()
      g.arc(x, y, r, 0, TAU)
      g.fill()
    }
    g.globalAlpha = 1
  },
}
