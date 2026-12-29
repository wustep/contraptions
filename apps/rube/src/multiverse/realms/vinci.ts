import { H, W } from '../atlas'
import { BALL, BLUE, clouds, contraption, corners, curve, disc, elbow, ends, even, exitOf, frame, inBall, kick, line, oval, paint, Path, poly, ramp01, rect, rim, row, runMarks, runOf, runPath, sliver, smooth, TAU, turned, under, V, wobble, type G, type Live, type Pal, type Pt, type Realm, type Rng } from '../kit'
import { posed, shuttle, star, taper } from '../figures'
import { beam, bombard, pen, perpetual } from '../great/middle'
import { races } from '../small/old'
import { hammer } from '../small/steps'

/** A notebook page: brown ink, a wash, writing that runs the wrong way, and engines nobody has built yet. */


function gear(g: G, pal: Pal, x: number, y: number, r: number, n: number, a: number): void {
  frame(g, x, y, a, () => {
    const pts: Pt[] = []
    for (let i = 0; i < n; i++) for (const f of [0, 0.25, 0.39, 0.86]) {
      const th = ((i + f) / n) * TAU
      const q = f < 0.3 ? r : r * 0.8
      pts.push([Math.cos(th) * q, Math.sin(th) * q])
    }
    poly(g, pts)
    paint(g, pal.wood, pal.ink, 0.02)
    disc(g, 0, 0, r * 0.62)
    paint(g, pal.ground, pal.ink, 0.018)
    for (let i = 0; i < 3; i++) frame(g, 0, 0, (i / 3) * Math.PI, () => line(g, pal.ink, r * 0.13, [-r * 0.59, 0], [r * 0.59, 0]))
    disc(g, 0, 0, r * 0.22)
    paint(g, pal.wash, pal.ink, 0.019)
  })
}
/** Writing that has to be held up to a glass. */
function hand(g: G, pal: Pal, rng: Rng, w: number, rows: number, y0 = 0.24): void {
  g.save()
  g.translate(w, 0)
  g.scale(-1, 1)
  for (let r = 0; r < rows; r++) {
    const y = y0 + r * 0.17 + 0.018
    let x = 0.08 + rng.range(0, 0.06)
    const end = w - 0.06 - (r === rows - 1 ? rng.range(0.18, 0.42) * w : rng.range(0, 0.1))
    while (x < end - 0.055) {
      // The pen leaves the paper between words. Joined bows, loops and tails, all at the same slant.
      const n = rng.int(2, 7)
      const base = y + rng.range(-0.012, 0.012)
      g.beginPath()
      g.moveTo(x - 0.025, base + 0.01)
      for (let i = 0; i < n && x < end - 0.055; i++) {
        const step = rng.range(0.047, 0.074)
        const h = rng.range(0.04, 0.062)
        g.save()
        g.transform(step, 0, -0.24 * h, h, x, base)
        const stroke = rng.int(0, 10)
        if (stroke < 2) {
          g.bezierCurveTo(0.9, -0.74, 0.52, -1.45, 0.12, -0.68)
          g.quadraticCurveTo(-0.17, 0.18, 1, -0.19)
        } else if (stroke === 2) {
          g.bezierCurveTo(1.15, -1.58, 0.34, -2.65, 0.18, -1.24)
          g.quadraticCurveTo(0.09, 0.33, 1, -0.19)
        } else if (stroke === 3) {
          g.quadraticCurveTo(0.9, -1.87, 0.55, 0.28)
          g.bezierCurveTo(0.35, 1.4, -0.63, 0.64, 1, -0.19)
        } else if (stroke < 6) {
          g.quadraticCurveTo(0.45, -1.45, 0.22, -0.47)
          g.quadraticCurveTo(0.24, 0.48, 1, -0.19)
        } else if (stroke === 6) {
          g.lineTo(0.53, -1.32)
          g.quadraticCurveTo(0.13, 0.28, 1, -0.19)
          g.moveTo(0.06, -0.87)
          g.lineTo(0.83, -1)
          g.moveTo(1, -0.19)
        } else {
          g.bezierCurveTo(0.32, -1.6, 0.83, -0.9, 0.76, -0.28)
          g.quadraticCurveTo(0.76, 0.1, 1, -0.19)
        }
        g.restore()
        x += step
      }
      g.lineTo(x + 0.02, base - rng.range(0.013, 0.04))
      paint(g, null, pal.ink, rng.range(0.01, 0.014))
      x += rng.range(0.078, 0.116)
    }
  }
  g.restore()
}

/* ------------------------------------------------------------------ the great works */

const SHOULDER = -0.72
const ARM = 1.14
const NAVEL: Pt = [2, -0.14]
const [LOW, RAISED] = [-0.94, 0.75]
/** Where the palm of his hand is, with the arm `a` up from level. */
const palm = (a: number, d: 1 | -1): Pt => [2 + d * (0.22 + Math.cos(a) * ARM), SHOULDER - Math.sin(a) * ARM]
const inPalm = (a: number, d: 1 | -1): Pt => { const [x, y] = palm(a, d); return [x + d * 0.02, y - 0.2] }
const heave = (f: number) => LOW + (RAISED - LOW) * (0.5 - Math.cos(f * Math.PI) / 2)
/** The man, about his navel: his legs, each with how far out it is and how far off the ground, and his arms, with how far up. Each limb and what is at the end of it has one line all round. */
function man(g: G, pal: Pal, lw: number, sink: number, legs: [1 | -1, number, number][], arms: [1 | -1, number][], look: number, up: boolean): void {
  const flesh = (pts: Pt[], w: Pt[], end: () => void): (() => void) => {
    const way = even(pts)
    const thick = (f: number): number => { const i = Math.max(1, w.findIndex(([q]) => q >= f)); const [p, q] = [w[i - 1], w[i]]; return p[1] + (q[1] - p[1]) * smooth(ramp01(f, p[0], q[0])) }
    for (const pass of [0, 1]) for (const part of [0, 1]) {
      if (part) end()
      else taper(g, way, thick, 26)
      if (pass) paint(g, pal.wood)
      else paint(g, null, pal.ink, 0.002 + lw * 2)
    }
    return () => { taper(g, (f) => way(f * 0.25), (f) => thick(f * 0.25), 8); paint(g, pal.wood) }
  }
  for (const [d, apart, off] of legs) {
    const hip: Pt = [2 + d * 0.13, 0.22 + sink]
    const heel: Pt = [2 + d * (0.13 + apart * 0.77), 1.42 - apart * 0.28 - off * 0.13]
    const foot = (fn: () => void) => frame(g, heel[0], heel[1], d * (off * 0.4 - apart * 0.56), fn, d, 1)
    flesh([hip, elbow(hip, heel, 0.605, 0.605, d < 0 ? 1 : -1), heel], [[0, 0.27], [0.22, 0.26], [0.48, 0.17], [0.66, 0.19], [0.92, 0.1], [1, 0.11]], () => foot(() => curve(g, [[-0.055, -0.03], [0.035, -0.04], [0.13, 0.015], [0.19, 0.035], [0.19, 0.063], [0.06, 0.063], [-0.055, 0.06]], true)))
    foot(() => { for (const q of [0.13, 0.16]) line(g, pal.ink, 0.012, [q, 0.035], [q, 0.06]) })
  }
  const joins = arms.map(([d, a]) => {
    const from: Pt = [2 + d * 0.2, SHOULDER + sink]
    const [x, y] = palm(a, d)
    const wrist: Pt = [x - d * 0.12, y + 0.075]
    // The palm is turned up, whatever the arm does, with the fingers and the thumb come up round what is in it.
    const hand = (fn: () => void) => frame(g, x, y, 0, fn, d, 1)
    const join = flesh([from, elbow(from, wrist, 0.565, 0.595, d), wrist], [[0, 0.17], [0.24, 0.18], [0.48, 0.12], [0.62, 0.135], [1, 0.078]], () => hand(() => curve(g, [[-0.15, 0.03], [-0.14, -0.05], [-0.115, -0.075], [-0.095, -0.03], [0, 0.015], [0.12, -0.04], [0.19, -0.105], [0.215, -0.08], [0.15, 0.03], [0.05, 0.085], [-0.13, 0.11]], true)))
    hand(() => { for (const q of [0, 0.045]) line(g, pal.ink, 0.012, [0.1 - q * 0.3, 0.02 + q * 0.5], [0.165 - q * 0.6, -0.03 + q * 0.7]) })
    return join
  })
  // Trunk: chest, waist, hips, and what he has been doing for it. There is no line where the arms come out of it.
  curve(g, ([[1.8, -0.86], [2.2, -0.86], [2.32, -0.72], [2.26, -0.36], [2.2, -0.04], [2.27, 0.26], [2.0, 0.36], [1.73, 0.26], [1.8, -0.04], [1.74, -0.36], [1.68, -0.72]] as Pt[]).map(([x, y]) => [x, y + sink] as Pt), true)
  paint(g, pal.wood, pal.ink, lw)
  for (const join of joins) join()
  frame(g, 0, sink, 0, () => {
    g.globalAlpha *= 0.6
    curve(g, [[1.76, -0.52], [1.88, -0.46], [2.0, -0.52], [2.12, -0.46], [2.24, -0.52]])
    paint(g, null, pal.ink, 0.016)
    line(g, pal.ink, 0.014, [2, -0.8], [2, -0.06])
    for (const q of [-0.32, -0.18]) line(g, pal.ink, 0.012, [1.88, q], [2.12, q])
    for (let i = 0; i < 6; i++) line(g, pal.ink, 0.012, [2.27 - i * 0.012, -0.62 + i * 0.09], [2.14, -0.56 + i * 0.09])
    g.globalAlpha /= 0.6
    disc(g, 2, -0.14, 0.018)
    paint(g, pal.ink)
    curve(g, [[1.78, 0.2], [2, 0.3], [2.22, 0.2], [2.2, 0.36], [2, 0.44], [1.8, 0.36]], true)
    paint(g, pal.ground, pal.ink, 0.018)
    // The head: he watches it go over.
    line(g, pal.ink, 0.17, [2, -0.86], [2, -0.98])
    line(g, pal.wood, 0.13, [2, -0.84], [2, -0.98])
    oval(g, 2, -1.1, 0.135, 0.18)
    paint(g, pal.wood, pal.ink, lw)
    for (const d of [-1, 1]) {
      // Hair from a parting, to the shoulder.
      curve(g, [[2, -1.29], [2 + d * 0.1, -1.295], [2 + d * 0.18, -1.2], [2 + d * 0.175, -1.06], [2 + d * 0.23, -0.9], [2 + d * 0.16, -0.865], [2 + d * 0.115, -0.95], [2 + d * 0.125, -1.08], [2 + d * 0.095, -1.19], [2 + d * 0.015, -1.255]], true)
      paint(g, pal.wash, pal.ink, lw * 0.92)
      for (const q of [0, 0.028]) { curve(g, [[2 + d * 0.06, -1.27 + q * 0.6], [2 + d * (0.155 - q), -1.18], [2 + d * (0.155 - q * 0.8), -1.04], [2 + d * (0.2 - q), -0.905]]); paint(g, null, pal.ink, 0.012) }
      line(g, pal.ink, 0.016, [2 + d * 0.03, -1.17], [2 + d * 0.085, -1.175])
      disc(g, 2 + d * 0.055 + look * 0.018, -1.13 - (up ? 0.012 : 0), 0.014)
      paint(g, pal.ink)
    }
    line(g, pal.ink, 0.014, [2 + look * 0.01, -1.14], [2.02 + look * 0.01, -1.06], [1.99, -1.055])
    line(g, pal.ink, 0.016, [1.96, -1.01], [2.04, -1.01])
  })
}
/** The man in the circle and the square, who turns out to have been exercising. */
const vitruvian = contraption<{ take: number; catch: number }>({
  name: 'the Vitruvian man',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(5, 1)],
  make() {
    const p = new Path().to(...inPalm(LOW, -1))
    const take = p.t
    p.along((f) => inPalm(heave(f), -1), 0.92, 24)
    p.hop(...inPalm(RAISED, 1), 0.64, 0.46)
    const caught = p.t
    p.along((f) => inPalm(heave(1 - f), 1), 0.92, 24).to(4.5, 0)
    return { path: p, s: { take, catch: caught } }
  },
  draw(l, s) {
    const { g, pal } = l
    const [x, y] = NAVEL
    const R = 1.63
    // What it is all drawn inside of, and the measure of it along the foot.
    g.globalAlpha *= 0.4
    disc(g, x, y, R)
    paint(g, pal.glow)
    g.globalAlpha /= 0.4
    for (const [q, w] of [[0, 0.022], [0.02, 0.01]] as const) {
      disc(g, x + q, y - q, R)
      paint(g, null, pal.ink, w)
      rect(g, 0.65 - q, -1.21 + q, 2.7, 2.7, null, pal.ink, w)
    }
    for (let i = 0; i <= 12; i++) line(g, pal.ink, 0.012, [0.65 + i * 0.225, 1.49], [0.65 + i * 0.225, i % 3 ? 1.45 : 1.41])
    beam(g, pal, [-0.5, 0.25], [0.86, 0.25], 0.08)
    beam(g, pal, [3.14, 0.25], [4.5, 0.25], 0.08)
    // Up with the ball in one hand and down with it in the other, and each goes back while it is empty.
    const k = l.since(s.take)
    const lift = (t: number) => (t < 0.92 ? 0.5 - Math.cos((t / 0.92) * Math.PI) / 2 : 1 - smooth(ramp01(t, 1.02, 1.96)))
    const [left, right] = [lift(k), 1 - lift(l.since(s.catch))]
    // A hop out while they rise, and one back in: he gives at the knee before it and after it.
    const [out, back] = [ramp01(k, 0.46, 0.76), ramp01(k, 1.62, 1.92)]
    const apart = smooth(out) - smooth(back)
    const off = Math.sin(out * Math.PI) + Math.sin(back * Math.PI)
    const [sink] = posed(k, [[0, 0], [0.3, 0], [0.45, 0.08], [0.6, -0.02], [0.78, 0.07], [0.96, 0], [1.46, 0], [1.61, 0.08], [1.76, -0.02], [1.9, 0.05], [2, 0]])
    const over = l.since(s.take + 0.92)
    man(g, pal, 0.024, sink, [[-1, apart, off], [1, apart, off]], [[-1, LOW + (RAISED - LOW) * left], [1, LOW + (RAISED - LOW) * right]], over < 0.64 ? (over / 0.64) * 2 - 1 : 1 - 2 * smooth(ramp01(over, 1.1, 1.7)), over < 0.64)
  },
})

const HULL = 1
const lid = (l: Live, s: { up: number; top: number }): number => {
  const k = l.since(s.up)
  const d = s.top - s.up
  // Down again as soon as the ball is off it, to be there before the next is at its edge.
  return k < d ? -3 * (0.5 - Math.cos((k / d) * Math.PI) / 2) : -3 * (1 - smooth(ramp01(k, d + 0.2, d + 0.55)))
}
/** The aerial screw: linen, starched, and turned quickly. It would not have flown. */
const aerial = contraption<{ up: number; top: number }>({
  name: 'the aerial screw',
  big: true,
  firm: true,
  on: ['RRUUURR'],
  clear: () => [[0, -1], [0, -2], [0, -3], [2, 0], [2, -1], [2, -2], [0, -4], [1, -4], [2, -4]],
  make() {
    const p = new Path().to(0.68, 0)
    const up = p.t
    // Across the deck on the way up, slowest at the mast, so as to be off it before it goes down.
    p.along((f) => [1.01 + 2.64 * (f - 0.5) ** 3, -3 * (0.5 - Math.cos(f * Math.PI) / 2)], 1.12, 24)
    const top = p.t
    p.in(2.5, -3, 0.7)
    return { path: p, s: { up, top } }
  },
  draw(l, s) {
    const { g, pal } = l
    beam(g, pal, [-0.5, 0.25], [0.3, 0.25], 0.08)
    beam(g, pal, [2.3, -2.7], [1.98, 0.42], 0.07)
    beam(g, pal, [1.98, -2.7], [2.3, 0.42], 0.07)
    beam(g, pal, [1.72, -2.75], [2.5, -2.75], 0.08)
    beam(g, pal, [0.1, 0.46], [2.42, 0.46], 0.09)
    const y = lid(l, s) + 0.24
    const spin = l.clock * 7.5
    frame(g, HULL, y, 0, () => {
      // The deck, a ring with spokes to it and stays up to the mast.
      oval(g, 0, 0.05, 0.66, 0.13)
      paint(g, pal.wood, pal.ink, 0.028)
      oval(g, 0, 0.0, 0.66, 0.13)
      paint(g, pal.glow, pal.ink, 0.028)
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2; line(g, pal.ink, 0.014, [0, 0], [Math.cos(a) * 0.64, Math.sin(a) * 0.126]) }
      for (const x of [-0.54, 0.54]) line(g, pal.ink, 0.016, [x, 0.02], [0, -0.62])

      sail(g, pal, spin)
    })
  },
  over(l, s) {
    const { g, pal } = l
    // The near side of the deck has a lip, so that nothing rolls off it.
    frame(g, HULL, lid(l, s) + 0.24, 0, () => {
      g.beginPath()
      g.ellipse(0, -0.02, 0.66, 0.13, 0, 0.12, Math.PI - 0.12)
      paint(g, null, pal.ink, 0.075)
      paint(g, null, pal.wood, 0.036)
    })
  },
})
/** A spiral of linen on its mast, as it looks `turn` round: the far side of every turn, then the mast, then the near side. */
function sail(g: G, pal: Pal, turn: number): void {
  const N = 48
  const turns = 2.2
  const at = (i: number): { rim: Pt; hub: Pt; z: number } => {
    const f = i / N
    const a = f * turns * TAU + turn
    const r = 0.72 - f * 0.4
    const y = -0.6 - f * 0.98
    return { rim: [Math.cos(a) * r, y + Math.sin(a) * r * 0.26], hub: [0, y - 0.03], z: Math.sin(a + (turns * TAU) / N / 2) }
  }
  for (const near of [false, true]) {
    let edge: Pt[] = []
    for (let i = 0; i < N; i++) {
      const [a, b] = [at(i), at(i + 1)]
      if (a.z > 0 !== near) continue
      poly(g, [a.hub, a.rim, b.rim, b.hub])
      const lit = 0.5 + 0.5 * Math.cos((i / N) * turns * TAU + turn - 2.2)
      const cloth = lit > 0.55 ? pal.glow : lit > 0.2 ? pal.wood : pal.wash
      paint(g, cloth, cloth, 0.012)
      if (i === 0) line(g, pal.ink, 0.026, a.hub, a.rim)
      else if (i % 3 === 0) { g.globalAlpha *= 0.5; line(g, pal.ink, 0.012, a.hub, a.rim); g.globalAlpha /= 0.5 }
      if (!edge.length) edge.push(a.rim)
      edge.push(b.rim)
      if (i < N - 1 && at(i + 1).z > 0 === near) continue
      // A curved hem between the two straight cuts out from the mast.
      curve(g, edge)
      if (i === N - 1) g.lineTo(...b.hub)
      paint(g, null, pal.ink, 0.026)
      edge = []
    }
    if (near) continue
    line(g, pal.ink, 0.075, [0, 0], [0, -1.72])
    line(g, pal.wood, 0.036, [0, 0], [0, -1.72])
  }
}
/** A tent of linen, twelve arms across and twelve high, says the note next to it. */
const parachute = contraption<{ open: number; shut: number }>({
  name: 'the tent of linen',
  on: ['DDD', 'DDDD'],
  weight: 1.4,
  make(_rng, on) {
    const n = runOf(on)
    const p = new Path(0, -0.5).in(0, 0.02, 0.2)
    const open = p.t
    p.along((f) => [Math.sin(f * TAU) * 0.09, 0.02 + (n - 0.86) * f], (n - 0.8) * 0.72, 30)
    const shut = p.t
    p.in(0, n - 0.5, 0.18)
    return { path: p, s: { open, shut } }
  },
  draw(l, s) {
    const { g, pal } = l
    const d = s.shut - s.open
    const n = l.n
    // One to a ball: folded on top of it as it leaves the trough, pulled open by the air, and folded again to follow it in.
    g.save()
    g.beginPath()
    g.rect(-1, -0.477, 2, n - 0.046)
    g.clip()
    for (let age = l.since(0) - s.open; age < d + 0.8; age += l.T) {
      const f = ramp01(age, 0, d)
      const x = Math.sin(f * TAU) * 0.09
      const y = age < 0 ? -0.5 + 0.52 * (1 + age / s.open) : 0.02 + (n - 0.86) * f + 0.34 * ramp01(age, d, d + 0.18) + 1.9 * Math.max(0, age - d - 0.18)
      const wide = smooth(ramp01(age, 0.05, 0.5)) * (1 - smooth(ramp01(age, d - 0.04, d + 0.36)))
      frame(g, x, y, Math.cos(f * TAU) * 0.09, () => {
        const w = 0.13 + wide * 0.37
        const hem = -0.18 - smooth(ramp01(age, 0, 0.42)) * 0.28
        const top = hem - 0.13 - (hem + 0.18) * -0.6 - wide * 0.22
        for (const [q, u] of [[-1, 0], [-0.34, 0.034], [0.36, 0.07], [1, 0]]) line(g, pal.ink, 0.014, [q * w, hem + u], [q * 0.09, -0.17])
        poly(g, [[0, top], [w, hem], [w * 0.36, hem + 0.07], [-w, hem]])
        paint(g, pal.glow, pal.ink, 0.026)
        poly(g, [[0, top], [w, hem], [w * 0.36, hem + 0.07]])
        paint(g, pal.wash, pal.ink, 0.02)
        g.globalAlpha *= 0.55
        for (const q of [-0.62, -0.2]) line(g, pal.ink, 0.012, [0, top], [q * w, hem + 0.03])
      })
    }
    g.restore()
  },
})
/** The lion that walked by itself to the king, and opened, and was full of lilies. `n` is how much road it has. */
const lion = contraption<{ in: number; open: number; out: number; c: number }>({
  name: 'the mechanical lion',
  weight: 1.5,
  on: ['RRR', 'RRRR'],
  clear: (on) => [[runOf(on) - 1, -1]],
  make(_rng, on) {
    const n = runOf(on)
    const c = n - 1.52
    const p = new Path()
    p.to(c - 0.48, 0)
    const at = p.t
    // As far in as there is enough of the lion to hide it.
    p.to(c - 0.24, 0)
    p.hide(c + 0.62, 0.02, 0.72 - 0.24 / V)
    const open = p.t
    p.wait(0.1, true)
    p.in(c + 0.94, 0, 0.16, 'in')
    const out = p.t
    p.to(n - 0.5, 0)
    return { path: p, s: { in: at, open, out, c } }
  },
  draw(l, s) { creature(l, s, 0) },
  over(l, s) { creature(l, s, 1) },
})
function creature(l: Live, s: { in: number; open: number; out: number; c: number }, front: 0 | 1): void {
  const { g, pal, n } = l
  const k = l.since(s.in)
  const d = s.open - s.in
  // Three paces on the spot while the works go round, each paw put down where it was taken up; then it stands, and the breast lets down.
  const walk = k < d ? k / d : 0
  const step = (o: number): number => Math.max(0, Math.sin((walk * 1.5 + o) * TAU))
  const ajar = smooth(ramp01(l.since(s.open), 0, 0.12)) * (1 - smooth(ramp01(l.since(s.open), 0.62, 0.86)))
  const nod = Math.sin(walk * 3 * TAU) ** 2 * 0.02
  const joint = (x: number, y: number, r = 0.03) => { disc(g, x, y, r); paint(g, pal.ground, pal.ink, 0.014) }
  const leg = (x: number, y: number, up: number, fill: string) => {
    // Bent forward at the top and back below by so much that the paw comes straight up.
    const a = up * 0.8
    const b = Math.asin(Math.sin(a) * 0.89)
    frame(g, x, y, -a, () => {
      curve(g, [[-0.1, -0.08], [0.1, -0.08], [0.075, 0.12], [0.045, 0.17], [-0.045, 0.17], [-0.085, 0.1]], true)
      paint(g, fill, pal.ink, 0.022)
      frame(g, 0, 0.16, a + b, () => {
        poly(g, [[-0.045, -0.02], [0.045, -0.02], [0.038, 0.14], [-0.042, 0.14]])
        paint(g, fill, pal.ink, 0.022)
        frame(g, 0, 0.13, -b * 0.8, () => {
          curve(g, [[-0.048, -0.01], [-0.01, -0.025], [0.04, -0.015], [0.1, 0.005], [0.12, 0.05], [-0.05, 0.05]], true)
          paint(g, fill, pal.ink, 0.022)
          for (const e of [0.04, 0.08]) line(g, pal.ink, 0.012, [e, 0.02], [e + 0.01, 0.05])
        })
      })
      joint(0, 0.155, 0.022)
      joint(0, 0, 0.032)
    })
  }
  frame(g, s.c, 0.02, 0, () => {
    if (!front) {
      // The way in, and a floor hung from that and from the trough at the other end for it to stand on.
      const [i, o] = [-0.5 - s.c, n - 0.45 - s.c]
      beam(g, pal, [i + 0.03, 0.23], [-0.505, 0.23], 0.05)
      beam(g, pal, [-0.48, 0.27], [-0.48, 0.39], 0.05)
      beam(g, pal, [o, 0.36], [o, 0.42], 0.05)
      beam(g, pal, [-0.52, 0.45], [o + 0.02, 0.45], 0.05)
      leg(-0.24, 0.07, step(0.5), pal.wash)
      leg(0.42, 0.07, step(0), pal.wash)
      // The tail, which is a chain, and winds it up.
      const swing = Math.sin(walk * 1.5 * TAU) * 0.04
      curve(g, [[-0.46, -0.1], [-0.66, -0.12 + swing], [-0.66, -0.26], [-0.52, -0.33 - swing]])
      paint(g, null, pal.ink, 0.06)
      paint(g, null, pal.wood, 0.03)
      curve(g, [[-0.54, -0.29], [-0.6, -0.39], [-0.5, -0.49], [-0.42, -0.37], [-0.46, -0.29]], true)
      paint(g, pal.red, pal.ink, 0.02)
      // What it has in it.
      rect(g, 0.44, -0.24, 0.24, 0.44, pal.dark, pal.ink, 0.024)
      return
    }
    // The body, planked, with a window in it to see the reason.
    curve(g, [[-0.46, 0.06], [-0.48, -0.16], [-0.32, -0.27], [0.1, -0.24], [0.4, -0.3], [0.52, -0.24], [0.52, 0.18], [0.36, 0.22], [0.02, 0.17], [-0.26, 0.23]], true)
    paint(g, pal.wood, pal.ink, 0.032)
    for (const y of [-0.13, 0.02, 0.13]) { curve(g, [[-0.44, y - 0.01], [-0.1, y + 0.015], [0.46, y - 0.015]]); g.save(); g.globalAlpha *= 0.4; paint(g, null, pal.ink, 0.012); g.restore() }
    disc(g, -0.02, -0.03, 0.18)
    paint(g, pal.ground, pal.ink, 0.024)
    g.save()
    disc(g, -0.02, -0.03, 0.168)
    g.clip()
    // The six-tooth wheel takes three visits to bring its spoke round to the same place.
    const turn = (l.count(s.in) % 3 + smooth(Math.min(1, k / d))) * TAU
    const axis = Math.atan2(0.1, 0.175)
    const pinion = axis - Math.PI / 6 - (turn - axis) * 4 / 3
    for (const [x, y, r, m, a] of [[-0.07, -0.05, 0.12, 8, turn], [0.105, 0.05, 0.09, 6, pinion]] as const) frame(g, x, y, a, () => {
      star(g, 0, 0, r * 0.74, r * 1.08, m)
      paint(g, pal.wood, pal.ink, 0.018)
      disc(g, 0, 0, r * 0.62)
      paint(g, pal.wood)
      line(g, pal.ink, 0.022, [-r * 0.5, 0], [r * 0.5, 0])
      disc(g, 0, 0, 0.022)
      paint(g, pal.ink)
    })
    g.restore()
    leg(-0.32, 0.07, step(0), pal.wood)
    leg(0.32, 0.07, step(0.5), pal.wood)
    // The breast, on its hinge, and the flowers.
    const grown = smooth(ramp01(l.since(s.out), -0.02, 0.14)) * (l.since(s.out) < 0.9 ? 1 - smooth(ramp01(l.since(s.out), 0.42, 0.6)) : 0)
    if (grown > 0.02) for (const [e, h] of [[0.1, 0.02], [0.24, 0.12], [0.34, -0.04]] as const) {
      const [x, y] = [0.58 + e * grown, 0.06 - (0.06 + h) * grown]
      line(g, pal.ink, 0.018, [0.58, 0.12], [x, y])
      frame(g, x, y, 0.5 + e * 2.2, () => { for (const a of [-0.7, 0, 0.7]) { frame(g, 0, 0, a, () => { curve(g, [[0, 0.02], [-0.035, -0.06], [0, -0.13], [0.035, -0.06]], true); paint(g, a ? pal.glow : pal.ground, pal.ink, 0.014) }) } }, 0.4 + grown * 0.8)
    }
    frame(g, 0.62, 0.17, ajar * 1.5, () => { curve(g, [[-0.1, 0.03], [-0.1, -0.36], [0.02, -0.38], [0.09, -0.2], [0.07, 0.01]], true); paint(g, pal.wood, pal.ink, 0.028); joint(-0.02, -0.01, 0.026) })
    // Mane and face.
    frame(g, 0.52, -0.42 + nod * 0.6, -0.05 + kick(l.since(s.open), 0.1, 0.5) * -0.16, () => {
      for (let i = 0; i < 13; i++) { const a = 0.5 + (i / 12) * 5.1; const w = Math.sin(l.clock * 2 + i) * 0.012; frame(g, Math.cos(a) * 0.2, Math.sin(a) * 0.2, a, () => { curve(g, [[-0.06, -0.06], [0.08, -0.07], [0.15 + w, 0.0], [0.09, 0.05], [0.03, 0.02], [-0.05, 0.06]], true); paint(g, i % 2 ? pal.wash : pal.red, pal.ink, 0.018) }) }
      // The jaw is hung at the cheek, behind the muzzle, and shut there is no more of it than a chin.
      frame(g, 0.03, 0.07, kick(l.since(s.open), 0.08, 0.6) * 0.42, () => { curve(g, [[-0.03, -0.02], [0.1, 0], [0.215, 0.0], [0.225, 0.045], [0.18, 0.085], [0.08, 0.1], [-0.02, 0.08]], true); paint(g, pal.wood, pal.ink, 0.022) })
      curve(g, [[-0.15, -0.1], [-0.02, -0.17], [0.13, -0.13], [0.2, -0.04], [0.29, 0.0], [0.29, 0.07], [0.2, 0.09], [0.09, 0.1], [0.03, 0.15], [-0.08, 0.14], [-0.16, 0.04]], true)
      paint(g, pal.wood, pal.ink, 0.028)
      disc(g, 0.27, 0.01, 0.025)
      paint(g, pal.ink)
      disc(g, 0.1, -0.05, 0.026)
      paint(g, pal.ground, pal.ink, 0.013)
      disc(g, 0.107, -0.05, 0.011)
      paint(g, pal.ink)
      line(g, pal.ink, 0.02, [0.04, -0.1], [0.14, -0.095])
      curve(g, [[-0.1, -0.12], [-0.13, -0.21], [-0.04, -0.18]], true)
      paint(g, pal.wood, pal.ink, 0.02)
    })
  })
  void n
}

export const vinci: Realm = {
  id: 'vinci',
  school: 'Notebook sheet, brown ink and wash',
  names: [['A Study of', 'An Engine for', 'Notes upon', 'A Device for'], ['the Perpetual Fall', 'the Rising of Balls', 'Water and Will', 'the Flight of Stones', 'the Impossible Wheel', 'Moving Spheres']],
  pals: [
    { ground: '#e6d0a2', ink: '#5a3418', wood: '#d3ad72', dark: '#3d220f', wash: '#b58a50', red: '#a24a2c', deep: '#4a2b13', glow: '#edd3a0' },
    { ground: '#ddc79c', ink: '#4c2c1a', wood: '#c69f6a', dark: '#33190d', wash: '#a67c4c', red: '#934127', deep: '#3b2114', glow: '#e4c48c' },
    { ground: '#ecdab2', ink: '#6b3e1c', wood: '#dcb87e', dark: '#4a2a12', wash: '#c0955a', red: '#ad5230', deep: '#56320f', glow: '#f5dfb0' },
  ],
  ring: { fill: '#d3ad72', ink: '#5a3418', lw: 0.028, bead: '#5a3418', n: 10 },
  // A globe, being studied.
  // A wash, and the shade hatched in with the left hand.
  ball: (g, b, pal) => {
    inBall(g, b, BLUE, (h, r) => {
      turned(h, b, sliver('rgba(196,212,255,0.55)', 0.13))
      h.strokeStyle = 'rgba(8,20,96,0.5)'
      h.lineWidth = r * 0.055
      h.beginPath()
      for (let i = 0; i < 7; i++) {
        const q = r * (0.16 + i * 0.13)
        h.moveTo(q - r * 0.1, r)
        h.lineTo(r, q - r * 0.1)
      }
      h.stroke()
    })
    rim(g, b, pal.dark, 0.02)
  },
  ground(g, pal, rng) {
    rect(g, 0, 0, W, H, pal.ground)
    clouds(g, rng, W, H, '#8a5a26', '#fff3d2', 0.18, [[4, 1], [10, 0.6]])
    // A faint construction circle, with a diameter and the prick of the compasses.
    g.globalAlpha = 0.18
    const r = rng.range(1.4, 2.4)
    frame(g, rng.range(1, W - 1), rng.range(1, H - 1), rng.range(-0.4, 0.4), () => {
      disc(g, 0, 0, r)
      paint(g, null, pal.ink, 0.01)
      line(g, pal.ink, 0.01, [-r - 0.28, 0], [r + 0.22, 0])
      line(g, pal.ink, 0.01, [0, -0.14], [0, 0.14])
      disc(g, 0, 0, 0.024)
      paint(g, pal.ink)
    })
    g.globalAlpha = 0.38
    for (let i = 0; i < 5; i++) {
      disc(g, rng.range(0, W), rng.range(0, H), rng.range(0.008, 0.024))
      paint(g, pal.ink)
    }
    g.globalAlpha = 1
    const s = g.createRadialGradient(W / 2, H / 2, 2.6, W / 2, H / 2, 6.2)
    s.addColorStop(0, 'rgba(90,50,10,0)')
    s.addColorStop(1, 'rgba(90,50,10,0.16)')
    g.fillStyle = s
    g.fillRect(0, 0, W, H)
  },
  track(g, pal, run) {
    // A trough of planks.
    g.lineCap = 'butt'
    runPath(g, run)
    paint(g, null, pal.wood, 0.5)
    // Fit whole planks even around a return. Space the hatching within
    // each plank, so it never straddles a seam or runs past the end.
    for (const { run: part, side } of under(run)) {
      const length = part.cells.reduce((sum, c) => sum + (c.half ? 0.5 : c.in === c.out ? 1 : Math.PI / 4), 0)
      const gap = length / Math.max(1, Math.round(length / 0.2))
      runMarks(part, gap, (x, y, a, i) => {
        if (i || part.cells[0] !== run.cells[0]) frame(g, x, y, a, () => line(g, pal.ink, 0.014, [0, -0.25], [0, 0.25]))
      }, 0)
      g.globalAlpha = 0.43
      for (const f of [0.27, 0.5, 0.73]) runMarks(part, gap, (x, y, a) => frame(g, x, y, a, () => {
        line(g, pal.ink, 0.012, [-0.013 * side, 0.25 * side], [0.013 * side, 0.12 * side])
      }), f * gap)
      g.globalAlpha = 1
    }
    for (const d of [-0.25, 0.25]) { runPath(g, run, d); paint(g, null, pal.ink, 0.034) }
    ends(run, (x, y, a) => frame(g, x, y, a, () => {
      rect(g, -0.09, -0.33, 0.1, 0.66, pal.wood, pal.ink, 0.026)
      for (const d of [-0.24, 0.24]) { disc(g, -0.04, d, 0.02); paint(g, pal.ink) }
    }))
  },
  kit: [
    vitruvian,
    aerial,
    perpetual,
    bombard,
    parachute,
    contraption<{ a: number; b: number; from: Pt; to: Pt; v: number }>({
      name: 'the water screw',
      weight: 2.4,
      on: ['RRURR', 'RRUR', 'RURR', 'RUR'],
      clear: corners,
      leans: (on) => (on.startsWith('RR') ? [] : [[-1, 0]]),
      make(_rng, on) {
        const [ex, ey] = exitOf(on)
        const p = new Path()
        const from: Pt = [on.startsWith('RR') ? -0.12 : -0.38, 0]
        const to: Pt = [ex - (on.endsWith('RR') ? 0.42 : 0.12), ey]
        p.to(...from)
        const a = p.t
        p.to(...to, 1.2)
        const b = p.t
        p.to(ex, ey)
        return { path: p, s: { a, b, from, to, v: 1.2 } }
      },
      draw(l, s) {
        const { g, pal } = l
        const [x0, y0] = s.from
        const [x1, y1] = s.to
        const len = Math.hypot(x1 - x0, y1 - y0)
        const slope = Math.atan2(y1 - y0, x1 - x0)
        // Legs, to the foot of the cell the low end stands in.
        const mid: Pt = [(x0 + x1) / 2, (y0 + y1) / 2]
        const [p, q, foot] = barrel(l, s)
        const feet = [mid[0] - 0.12, Math.min(x1, 1.42)]
        const at = (u: number, v: number): Pt => [x0 + Math.cos(slope) * u - Math.sin(slope) * v, y0 + Math.sin(slope) * u + Math.cos(slope) * v]
        beam(g, pal, mid, [feet[0], 0.4], 0.06)
        beam(g, pal, at(q - 0.2, 0.24), [feet[1], 0.4], 0.06)
        beam(g, pal, [feet[0] - 0.1, 0.45], [feet[1] + 0.1, 0.45], 0.06)
        // Where there is any floor to cross at an end of it, a plank does that.
        floorboard(l, -0.5, at(foot, 0.24)[0] - 0.05, 0.25, 0.06)
        if (q === len) floorboard(l, at(len, 0.24)[0], l.at(1e9).x, y1 + 0.25, 0.06)
        frame(g, ...at(0, -0.045), slope, () => {
          rect(g, p, -0.285, q - p, 0.57, pal.ground)
          g.globalAlpha *= 0.5
          rect(g, p, 0.045, q - p, 0.24, pal.wash)
          g.globalAlpha /= 0.5
          line(g, pal.ink, 0.07, [-0.03, 0], [q, 0])
          line(g, pal.wood, 0.036, [-0.03, 0], [q, 0])
          // The far half of the thread, and the hoop at each end, that the ball goes in front of.
          thread(g, pal, p, q, s.v, l.tau - s.a, l.T, 'far')
          for (const x of [p, q]) {
            rect(g, x - 0.028, -0.285, 0.056, 0.57, pal.wash, pal.ink, 0.019)
            disc(g, x, 0, 0.052)
            paint(g, pal.wood, pal.ink, 0.02)
          }
        })
        gear(g, pal, ...at(-0.03, -0.045), 0.216, 9, -l.tau * (TAU / l.T))
      },
      over(l, s) {
        const { g, pal } = l
        const [x0, y0] = s.from
        const [x1, y1] = s.to
        const [p, q, foot, head] = barrel(l, s)
        const slope = Math.atan2(y1 - y0, x1 - x0)
        frame(g, x0 + Math.sin(slope) * 0.045, y0 - Math.cos(slope) * 0.045, slope, () => {
          thread(g, pal, p, q, s.v, l.tau - s.a, l.T, 'near')
          beam(g, pal, [p, -0.285], [q, -0.285], 0.055)
          beam(g, pal, [foot, 0.285], [head, 0.285], 0.055)
        })
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the rack and pinion',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0, 0.24)
        const a = p.t
        p.in(0, 0.62 - n, Math.min(1.15, 0.42 * n + 0.2))
        const b = p.t
        p.to(0, 0.5 - n)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const f = shuttle(l, s.a, s.b)
        const y = 0.24 + (0.38 - n) * f + BALL
        for (const x of [-0.42, 0.42]) beam(g, pal, [x, 0.4], [x, 0.61 - n], 0.07)
        beam(g, pal, [-0.44, 0.565 - n], [0.44, 0.565 - n], 0.07)
        // The rack goes up through the frame with the ball on its head, and there is as much of it as there is to go.
        beam(g, pal, [0, Math.min(0.36, y + 0.06)], [0, 0.39], 0.1)
        // A rack tooth meets a gap in the pinion at axle height, both ways.
        const pitch = 0.14
        const turn = ((0.25 - y) / pitch - 0.625) * TAU / 8
        for (let h = y + pitch; h < 0.44; h += pitch) {
          poly(g, [[0.05, h - 0.029], [0.102, h - 0.015], [0.102, h + 0.015], [0.05, h + 0.029]])
          paint(g, pal.wood, pal.ink, 0.017)
        }
        beam(g, pal, [-0.44, 0.45], [0.44, 0.45], 0.07)
        gear(g, pal, 0.28, 0.25, 0.2, 8, turn)
        frame(g, 0.28, 0.25, turn, () => {
          line(g, pal.ink, 0.032, [0.03, 0.01], [0.16, 0.06])
          disc(g, 0.16, 0.06, 0.031)
          paint(g, pal.wash, pal.ink, 0.02)
        })
        curve(g, [[-0.26, y - 0.08], [-0.16, y + 0.05], [0.16, y + 0.05], [0.26, y - 0.08]])
        paint(g, pal.wood, pal.ink, 0.03)
        line(g, pal.ink, 0.03, [-0.26, y - 0.08], [0.26, y - 0.08])
        line(g, pal.ink, 0.016, [-0.23, y - 0.034], [0.23, y - 0.034])
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the bags of wind',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0, 0.1)
        const a = p.t
        p.in(0, 0.62 - n, Math.min(1.15, 0.42 * n + 0.2))
        const b = p.t
        p.to(0, 0.5 - n)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const y = 0.1 + (0.52 - n) * shuttle(l, s.a, s.b) + BALL
        for (const x of [-0.45, 0.45]) beam(g, pal, [x, 0.41], [x, 0.61 - n], 0.05)
        beam(g, pal, [-0.46, 0.555 - n], [0.46, 0.555 - n], 0.06)
        // The pipe goes up the post on the right.
        line(g, pal.ink, 0.05, [0.45, 0.44], [0.45, 0.615 - n])
        line(g, pal.wash, 0.022, [0.45, 0.44], [0.45, 0.615 - n])
        // A pile of skins with a pipe to them all: each fills as the one below it is full.
        const m = n * 2 + 1
        const tall = 0.42 - y
        const h = Array.from({ length: m }, (_, i) => 0.03 + smooth(ramp01((tall / (n - 0.58)) * m * 0.62 + 0.38 * m, i * 0.5, i * 0.5 + m * 0.5)))
        const sum = h.reduce((q, x) => q + x, 0)
        let foot = 0.42
        h.forEach((x, i) => {
          const d = (x / sum) * tall
          const full = Math.min(1, d / 0.26)
          const w = 0.36 + 0.04 * smooth(ramp01(d, 0, 0.06)) - full * 0.08
          curve(g, [[-w, foot - d * 0.5], [-w * 0.72, foot - d * 0.96], [0, foot - d], [w * 0.72, foot - d * 0.96], [w, foot - d * 0.5], [w * 0.72, foot - d * 0.04], [0, foot], [-w * 0.72, foot - d * 0.04]], true)
          paint(g, i % 2 ? pal.wood : pal.wash, pal.ink, Math.min(0.024, d * 0.55))
          // The ribs bow out with the leather. The shade gathers under each fold.
          if (d > 0.04) {
            g.save()
            g.globalAlpha *= 0.65 * smooth(ramp01(d, 0.04, 0.11))
            for (const u of [-0.54, 0, 0.54]) {
              const x0 = w * u * 0.84
              curve(g, [[x0, foot - d * 0.07], [x0 + u * d * 0.2 + 0.045 * (1 - full), foot - d * 0.5], [x0, foot - d * 0.93]])
              paint(g, null, pal.ink, 0.014)
            }
            for (const u of [-0.72, -0.61, -0.5]) line(g, pal.ink, 0.012, [w * u, foot - d * 0.08], [w * (u - 0.14), foot - d * 0.34])
            g.restore()
          }
          const [ny, r] = [foot - d * 0.5, Math.min(1, d / 0.12)]
          curve(g, [[w - 0.01, ny], [(w + 0.45) / 2, ny + 0.035 * r], [0.45, ny - 0.01 * r]])
          paint(g, null, pal.ink, 0.024 * r)
          disc(g, w - 0.01, ny, 0.026 * r)
          paint(g, pal.dark)
          foot -= d
        })
        beam(g, pal, [-0.32, y + 0.02], [0.32, y + 0.02], 0.06)
        beam(g, pal, [-0.46, 0.46], [0.46, 0.46], 0.07)
      },
    }),
    races,
    contraption<{ hold: number; go: number; x: number }>({
      name: 'the giant crossbow',
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        const x = n / 2 - 0.62
        p.stop(x - 0.34, 0)
        const hold = p.t
        p.in(x - 0.44, 0, 0.42 - 0.3 / V, 'inout')
        p.wait(0.1)
        const go = p.t
        p.ramp(n - 0.5, 0, 6.2, 2.2)
        return { path: p, s: { hold, go, x } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const k = l.since(s.go)
        // Shot; and then the claw goes up for the string, and is wound back with it before the next ball rolls over the two of them.
        const wound = smooth(ramp01(k, 0.38, l.T - 0.6))
        const claw = Math.max(1 - smooth(ramp01(k, 0.1, 0.36)), wound)
        // The string stays against the back of the ball until it has run straight.
        const pull = k < 0.13 ? Math.max(0, (s.x - 0.02 + BALL - l.at(s.go + k).x) / (0.42 + BALL)) : k < 0.38 ? wobble(k - 0.13, 0.25, 2) * 0.19 : wound
        const at = (f: number) => s.x - 0.02 - f * (0.42 + BALL)
        // The windlass, at the tail of the stock.
        frame(g, -0.35, 0.36, claw * 7, () => {
          for (let i = 0; i < 2; i++) frame(g, 0, 0, (i * Math.PI) / 2, () => line(g, pal.ink, 0.03, [-0.115, 0], [0.115, 0]))
          disc(g, 0, 0, 0.065)
          paint(g, pal.wash, pal.ink, 0.024)
        })
        floorboard(l, -0.5, n - 0.5, 0.26, 0.1)
        // Wheels to go to the war on.
        for (const x of [n > 2 ? 0.08 : -0.1, n - 0.84]) {
          disc(g, x, 0.36, 0.125)
          paint(g, pal.wood, pal.ink, 0.028)
          for (let i = 0; i < 2; i++) frame(g, x, 0.36, (i * Math.PI) / 2 + 0.4, () => line(g, pal.ink, 0.022, [-0.11, 0], [0.11, 0]))
          disc(g, x, 0.36, 0.035)
          paint(g, pal.wash, pal.ink, 0.02)
        }
        // The block that the bow is lashed to.
        poly(g, [[s.x + 0.1, 0.21], [s.x + 0.16, -0.05], [s.x + 0.28, -0.05], [s.x + 0.34, 0.21]])
        paint(g, pal.wash, pal.ink, 0.024)
        const tip = (d: 1 | -1): Pt => [s.x - 0.02 - pull * 0.16, d * (0.46 - pull * 0.04)]
        const bow = even([tip(-1), [s.x + 0.15 - pull * 0.035, -0.28], [s.x + 0.22, 0], [s.x + 0.15 - pull * 0.035, 0.28], tip(1)])
        taper(g, bow, (u) => 0.027 + 0.034 * Math.sin(Math.PI * u), 24, true)
        paint(g, pal.wood, pal.ink, 0.022)
        for (const q of [-0.05, 0, 0.05]) line(g, pal.ink, 0.02, [s.x + 0.17, q], [s.x + 0.27, q])
        line(g, pal.ink, 0.018, tip(-1), [at(pull), 0], tip(1))
        for (const d of [-1, 1] as const) {
          disc(g, ...tip(d), 0.024)
          paint(g, pal.wash, pal.ink, 0.017)
        }
        // The rope to it, and the claw itself, that tips back to let go.
        line(g, pal.ink, 0.018, [-0.35, 0.3], [-0.41, 0.17], [-0.39, 0.155], [at(claw) - 0.02, 0.155])
        disc(g, -0.385, 0.185, 0.03)
        paint(g, pal.wash, pal.ink, 0.02)
        frame(g, at(claw), 0.17, -0.9 * (smooth(ramp01(k, 0, 0.04)) - smooth(ramp01(k, 0.3, 0.38))), () => {
          curve(g, [[-0.05, 0.04], [-0.035, -0.12], [0.0, -0.2], [0.05, -0.18], [0.02, -0.14], [0.03, 0.04]], true)
          paint(g, pal.wash, pal.ink, 0.022)
          disc(g, -0.01, -0.01, 0.017)
          paint(g, pal.ink)
        })
      },
    }),
    contraption<{ a: number; b: number; x0: number; x1: number }>({
      name: 'the flying machine',
      weight: 1.4,
      on: ['RRRR', 'RRR'],
      clear: (on) => row(runOf(on), -1),
      leans: (on) => [[runOf(on), -1], [-1, 0], ...(on === 'RRR' ? row(1, 0, 2) : [])],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.to(-0.24, 0)
        const a = p.t
        const x0 = p.x
        p.along((f) => [x0 + (n - 0.76 - x0) * f, -Math.sin(f * Math.PI) * 0.26 - Math.abs(Math.sin(f * n * Math.PI * 1.5)) * 0.05], (n - 0.5) / 2.15, 30)
        const b = p.t
        p.to(n - 0.5, 0)
        return { path: p, s: { a, b, x0, x1: n - 0.76 } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        for (const x of [-0.5, n - 1]) floorboard(l, x, x + 0.5, 0.25, 0.06)
        const f = shuttle(l, s.a, s.b)
        const [k, d] = [l.since(s.a), s.b - s.a]
        const x = s.x0 + (s.x1 - s.x0) * f
        // Three beats of the wings to every two cells: as they go down it goes up, and so does the ball. Back again it takes as many as there is time for.
        const beats = n * 1.5
        const odd = beats % 1
        const back = l.T - d
        const home = Math.max(0, Math.round(back * 3.4 - odd)) + (odd ? 1 - odd : 0)
        const u = (k - d) / back
        // Keep the speed of the wings on both sides of each turn.
        const phase = (k < d ? f * beats : beats + home * u + (back * beats / d - home) * u * (1 - u) * (1 - 2 * u)) * TAU
        const y = -Math.sin(f * Math.PI) * (k < d ? 0.26 : 0.4) - 0.3 - Math.abs(Math.sin(phase / 2)) * 0.05
        // It tips forward to go and back to return, and comes round from one to the other at each end.
        const tilt = 0.1 - 0.16 * (1 - smooth(ramp01(k, d - 0.04, d + 0.12)) + smooth(ramp01(k, l.T - 0.12, l.T)))
        // The sling: a wire from either side that meet under the ball. The front one swings up to let it go, and the back one to let the next in.
        const loose = smooth(ramp01(k, d, d + 0.16)) * 0.3
        const near = ramp01(k, l.T - 0.2, l.T - 0.08)
        const taken = smooth(ramp01(k, l.T - 0.06, l.T))
        const wire = (q: 1 | -1, open: number) => {
          const hug: Pt[] = [[0.12, 0.05], [0.2, 0.18], [0.218, 0.3], [0.155, 0.455], [0, 0.515]]
          const out: Pt[] = [[0.12, 0.05], [0.24, 0.13], [0.36, 0.2], [0.49, 0.26], [0.61, 0.29]]
          const sling = hug.map(([hx, hy], i): Pt => [q * (hx + (out[i][0] - hx) * open), hy + (out[i][1] - hy) * open])
          curve(g, sling)
          paint(g, null, pal.ink, 0.021)
          disc(g, ...sling[4], 0.024)
          paint(g, pal.ink)
        }
        frame(g, x, y, 0, () => {
          wire(1, Math.max(loose, smooth(ramp01(k, d - 0.03, d + 0.05)) * (1 - 0.7 * smooth(ramp01(k, d + 0.1, d + 0.24)))) * (1 - taken))
          wire(-1, (loose + (1 - loose) * smooth(near)) * (1 - taken))
        })
        frame(g, x, y, tilt, () => {
          for (const q of [-1, 1]) {
            // Each is in two, and the tip comes after the rest.
            const [root, end] = [0.1 + 0.42 * Math.cos(phase), 0.16 + 0.62 * Math.cos(phase - 0.9)]
            const at = (r: number, h: number): Pt => [q * r, -0.02 - (Math.min(r, 0.4) * root + Math.max(0, r - 0.4) * end) * 0.8 + h]
            curve(g, [[0, -0.04], at(0.34, -0.12), at(0.55, -0.075), at(0.74, 0.02), at(0.6, 0.16), at(0.46, 0.1), at(0.32, 0.18), at(0.18, 0.1), [0, 0.06]], true)
            paint(g, pal.wood, pal.ink, 0.024)
            // The battens fan out from the wrist to the back edge of the cloth.
            const wrist = at(0.32, -0.068)
            curve(g, [[0, 0.01], wrist, at(0.55, -0.034), at(0.718, 0.016)])
            paint(g, null, pal.ink, 0.022)
            for (const [r, h] of [[0.18, 0.1], [0.32, 0.18], [0.46, 0.1], [0.6, 0.16]]) {
              curve(g, [wrist, at(0.16 + r / 2, -0.016), at(r, h)])
              paint(g, null, pal.ink, 0.014)
            }
            disc(g, ...wrist, 0.023)
            paint(g, pal.ink)
          }
          oval(g, 0, 0.02, 0.15, 0.065)
          paint(g, pal.wash, pal.ink, 0.026)
          for (const s of [-1, 1]) {
            disc(g, s * 0.095, 0.023, 0.016)
            paint(g, pal.ink)
          }
        })
      },
    }),
    hammer,
    contraption<{ a: number; b: number }>({
      name: 'the mill wheel',
      on: ['RDR', 'RDRR'],
      make(_rng, on) {
        const p = new Path()
        p.to(-0.02, -0.02)
        const a = p.t
        p.along((u) => { const f = ride(u); return [0.02 + Math.sin(f * Math.PI) * 0.42, 0.5 - Math.cos(f * Math.PI) * 0.51] }, 1.07, 20)
        const b = p.t
        p.fall(0.47, 1, 1.2).to(on.endsWith('RR') ? 1.5 : 0.5, 1)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        const k = l.since(s.a)
        const d = s.b - s.a
        // It is pushed off by the ball, goes round as the ball does until that rolls off it, runs on to the next paddle, and rocks there.
        const go = (f: number) => Math.atan2(-0.51 * Math.cos(f * Math.PI), 0.02 + Math.sin(f * Math.PI) * 0.42) + 1.53
        const ease = (u: number, by: number, v0: number, v1: number) => by * u * u * (3 - 2 * u) + v0 * u * (1 - u) ** 2 - v1 * u * u * (1 - u)
        const q = k > l.T - 0.08 ? k - l.T : k
        const off = Math.min(0.4, l.T - d - 0.08)
        const last = go(ride(1))
        const turn = q < 0.1 ? ease((q + 0.08) / 0.18, go(ride(0.1 / d)), 0, 0.18) : k < d ? go(ride(k / d)) : last + ease(ramp01(k, d, d + off), 0.75 * Math.PI - last, 2.8 * off, 0) + (k <= d + off ? 0 : wobble(k - d - off, l.T - d - off - 0.08, 1.5) * 0.05)
        // Legs, and a sill under them.
        beam(g, pal, [0, 0.5], [-0.24, 1.4], 0.07)
        beam(g, pal, [0, 0.5], [0.3, 1.4], 0.07)
        if (ex > 1) for (const q of [-0.12, 0.12]) beam(g, pal, [1, 1.3], [1 + q, 1.41], 0.05)
        beam(g, pal, [-0.34, 1.45], [ex > 1 ? 1.22 : 0.4, 1.45], 0.06)
        // Bevel the short lip to clear the sweep of the paddles.
        const start = l.first ? -0.5 : -0.489
        poly(g, [[start, 0.181], [-0.36, 0.181], [-0.411, 0.255], [start, 0.255]])
        paint(g, pal.wood, pal.ink, 0.022)
        floorboard(l, -0.1, ex, 1.25, 0.07)
        frame(g, 0, 0.5, turn, () => {
          for (let i = 0; i < 8; i++) frame(g, 0, 0, ((i - 2.5) / 8) * TAU + 0.02, () => {
            line(g, pal.ink, 0.056, [0, 0], [0.365, 0])
            line(g, pal.wood, 0.021, [0, 0], [0.365, 0])
            rect(g, 0.305, -0.043, 0.139, 0.086, pal.wood, pal.ink, 0.02)
            line(g, pal.ink, 0.015, [0.406, -0.043], [0.406, 0.043])
          })
          disc(g, 0, 0, 0.275)
          paint(g, null, pal.ink, 0.069)
          paint(g, null, pal.wash, 0.032)
          disc(g, 0, 0, 0.077)
          paint(g, pal.wood, pal.ink, 0.024)
          disc(g, 0, 0, 0.026)
          paint(g, pal.ink)
        })
      },
    }),
    lion,
  ],
  props: [
    {
      w: 2, h: 2, max: 1, of: 'Vitruvian',
      draw(g, pal) {
        // A man, or a clock.
        rect(g, 0.32, 0.36, 1.36, 1.36, null, pal.ink, 0.016)
        disc(g, 1, 0.9, 0.82)
        paint(g, null, pal.ink, 0.018)
        frame(g, 1 - 2 * 0.504, 0.97, 0, () => man(g, pal, 0.036, 0, [[-1, 1, 0], [1, 1, 0], [-1, 0, 0], [1, 0, 0]], [[-1, RAISED * 0.55], [1, RAISED * 0.55], [-1, 0], [1, 0]], 0, false), 0.504)
      },
    },
    {
      w: 2, h: 2, max: 1, of: 'aerial screw',
      draw(g, pal, rng) {
        // The same winding sheet of linen as on the working model.
        oval(g, 1, 1.63, 0.66, 0.13)
        paint(g, null, pal.ink, 0.022)
        line(g, pal.ink, 0.018, [0.34, 1.63], [1.66, 1.63])
        for (const q of [-0.56, -0.24, 0.24, 0.56]) line(g, pal.ink, 0.016, [1 + q, 1.63 + 0.13 * Math.sqrt(1 - (q / 0.66) ** 2)], [1, 1.33])
        frame(g, 1, 1.63, 0, () => sail(g, pal, Math.PI / 2), 1, 0.85)
        hand(g, pal, rng, 0.615, 2, 0.143)
      },
    },
    {
      w: 3, h: 1, max: 1, bare: true, of: 'writing',
      draw: (g, pal, rng, w) => hand(g, pal, rng, w, 4),
    },
    {
      w: 2, h: 1, max: 1, bare: true, of: 'writing',
      draw: (g, pal, rng, w) => hand(g, pal, rng, w, 4),
    },
    {
      w: 1, h: 1, max: 1,
      draw(g, pal) {
        const pts: Pt[] = Array.from({ length: 6 }, (_, i) => [0.5 + Math.cos((i / 6) * TAU + 0.3) * 0.36, 0.5 + Math.sin((i / 6) * TAU + 0.3) * 0.36])
        poly(g, pts)
        paint(g, pal.wood, pal.ink, 0.024)
        const inner: Pt[] = pts.filter((_, i) => i % 2).map(([x, y]) => [0.5 + (x - 0.5) * 0.55, 0.5 + (y - 0.5) * 0.55])
        poly(g, inner)
        paint(g, pal.ground, pal.ink, 0.018)
        inner.forEach((q, i) => { line(g, pal.ink, 0.014, q, pts[i * 2 + 1]); line(g, pal.ink, 0.014, q, pts[i * 2]); line(g, pal.ink, 0.014, q, pts[(i * 2 + 2) % 6]) })
      },
    },
    { w: 1, h: 1, max: 1, draw(g, pal) { gear(g, pal, 0.38, 0.42, 0.27, 9, 0.574); gear(g, pal, 0.707, 0.674, 0.18, 6, 3.148) } },
    { w: 1, h: 2, max: 1, bare: true, of: 'writing', draw: (g, pal, rng, w) => hand(g, pal, rng, w, 10) },
    {
      w: 3, h: 1, max: 1,
      draw(g, pal) {
        // A bridge with nothing in it to come undone: every beam is held down by the next.
        const at = (i: number): Pt => [0.18 + 0.33 * i, 0.793 - i * (8 - i) * 0.0345]
        // Take the end of each timber back to the centre of its peg.
        const end = (i: number, j: number): Pt => {
          const [x, y] = at(i), [a, b] = at(j)
          const k = i && i < 8 ? 0.05 / Math.hypot(a - x, b - y) : 0
          return [x + k * (a - x), y + k * (b - y)]
        }
        for (const k of [0, 1]) for (let i = k; i < 7; i += 2) beam(g, pal, end(i, i + 2), end(i + 2, i), 0.066)
        for (let i = 1; i < 8; i++) {
          const [x, y] = at(i)
          disc(g, x, y + 0.017, 0.048)
          paint(g, pal.ground, pal.ink, 0.02)
        }
        for (const x of [0.18, 2.82]) pen(g, pal, 0.016, [x - 0.12, 0.85], [x + 0.12, 0.85])
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal) {
        // A very large hat with guns in it. The ribs end on the same curve as the hem.
        for (let i = -3; i <= 3; i++) {
          const a: Pt = [1 + i * 0.216, 0.612]
          const b: Pt = [1 + i * 0.292, 0.865 - Math.abs(i) * 0.025]
          line(g, pal.ink, 0.082, a, b)
          line(g, pal.wash, 0.04, a, b)
        }
        const hem = (i: number): Pt => [1 + i * 0.205, 0.747 - 0.11 * (i / 4) ** 2]
        g.beginPath()
        g.moveTo(...hem(-4))
        g.quadraticCurveTo(0.58, 0.378, 0.925, 0.115)
        g.quadraticCurveTo(1, 0.077, 1.075, 0.115)
        g.quadraticCurveTo(1.42, 0.378, ...hem(4))
        g.quadraticCurveTo(1, 0.857, ...hem(-4))
        g.closePath()
        paint(g, pal.wood, pal.ink, 0.023)
        const band: Pt[] = []
        for (let i = -3; i <= 3; i++) {
          const middle: Pt = [1 + i * 0.108, 0.457 - (i / 4) ** 2 * 0.08]
          band.push(middle)
          curve(g, [[1 + i * 0.023, 0.099 + i * i * 0.002], middle, hem(i)])
          paint(g, null, pal.ink, 0.013)
        }
        curve(g, [[0.566, 0.377], ...band, [1.434, 0.377]])
        paint(g, null, pal.ink, 0.015)
      },
    },
    {
      w: 2, h: 1, max: 1, bare: true,
      draw(g, pal) {
        // Water, getting round a plank. The first three threads curl back on themselves.
        for (let k = 0; k < 7; k++) {
          const y = 0.145 + k * 0.085
          const bend = 0.575 + k * 0.049
          g.beginPath()
          g.moveTo(0.058, y)
          g.bezierCurveTo(0.325, y, 0.291, bend, 0.656, bend)
          if (k < 3) {
            const x = 0.847 + k * 0.415
            const r = 0.217 - k * 0.039
            const cy = 0.35 - 0.045 * k
            g.bezierCurveTo(0.73 + 0.23 * k, bend, x - 0.069 - 0.085 * k, cy + r + 0.006, x, cy + r)
            for (let i = 1; i <= 68; i++) {
              const a = i * TAU / 34
              const q = r * (1 - i / 75)
              g.lineTo(x + Math.sin(a) * q, cy + Math.cos(a) * q)
            }
          } else {
            const out = 0.252 + k * 0.104
            g.bezierCurveTo(1.268, bend, 1.38, out, 1.945, out)
          }
          paint(g, null, pal.ink, 0.014)
        }
        rect(g, 0.484, 0.095, 0.088, 0.4, pal.wood, pal.ink, 0.023)
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal, rng) {
        // The star of Bethlehem, from life.
        const root: Pt = [0.484, 1.685]
        for (const [x, y, s, a] of [[0.267, 0.528, 1, 0.31], [0.59, 0.282, 1.14, 0.18], [0.785, 0.758, 0.896, -0.2]]) {
          curve(g, [root, [0.501, 1.096], [x, y]])
          paint(g, null, pal.ink, 0.018)
          frame(g, x, y, a, () => {
            for (let i = 0; i < 6; i++) frame(g, 0, 0, (i / 6) * TAU, () => {
              const len = i % 2 ? 0.144 : 0.166
              curve(g, [[0.012, 0], [0.097, -0.035], [len, -0.006], [0.106, 0.028]], true)
              paint(g, pal.ground, pal.ink, 0.014)
            })
            disc(g, 0, 0, 0.031)
            paint(g, pal.wash, pal.ink, 0.014)
          }, s)
        }
        // Each blade leaves the root, then turns at the tip.
        for (const d of [-1, 1]) for (let i = 0; i < 3; i++) {
          const x = 0.484 + d * (0.42 - 0.098 * i)
          const y = 1.558 - 0.233 * i + 0.052 * d
          g.beginPath()
          g.moveTo(...root)
          g.bezierCurveTo(x - d * 0.202, y - 0.025, x - d * 0.147, y - 0.354, x, y)
          g.bezierCurveTo(x - d * 0.139, y - 0.222, x - d * 0.207, y + 0.117, ...root)
          paint(g, i ? pal.wood : pal.wash, pal.ink, 0.017)
        }
        frame(g, 0.02, 1.68, 0, () => hand(g, pal, rng, 0.91, 1, 0.144))
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal) {
        // Cats. One asleep on its tail and one who has seen something.
        const face = (x: number, y: number, a: number, awake: boolean) => frame(g, x, y, a, () => {
          g.beginPath()
          g.moveTo(-0.16, -0.18)
          g.lineTo(-0.055, -0.09)
          g.quadraticCurveTo(0, -0.1, 0.055, -0.09)
          g.lineTo(0.16, -0.18)
          g.bezierCurveTo(0.15, -0.06, 0.22, 0.065, 0.04, 0.13)
          g.quadraticCurveTo(0, 0.15, -0.04, 0.13)
          g.bezierCurveTo(-0.22, 0.065, -0.15, -0.06, -0.16, -0.18)
          paint(g, pal.wood, pal.ink, 0.021)
          for (const d of [-1, 1]) {
            if (awake) {
              oval(g, d * 0.067 + 0.011, 0, 0.018, 0.025)
              paint(g, pal.ink)
              for (const q of [-0.025, 0.043]) line(g, pal.ink, 0.01, [d * 0.078, 0.065], [d * 0.213, 0.065 + q])
            } else {
              curve(g, [[d * 0.035, 0.01], [d * 0.068, 0.022], [d * 0.097, 0.008]])
              paint(g, null, pal.ink, 0.015)
            }
          }
          poly(g, [[-0.027, 0.045], [0.027, 0.045], [0, 0.078]])
          paint(g, pal.ink)
        })
        for (const [a, b] of [[0.04, 0.81], [0.93, 1.87]]) line(g, pal.ink, 0.014, [a, 0.855], [b, 0.855])
        curve(g, [[0.11, 0.68], [0.14, 0.46], [0.39, 0.3], [0.68, 0.42], [0.75, 0.66], [0.6, 0.82], [0.28, 0.83]], true)
        paint(g, pal.wood, pal.ink, 0.023)
        curve(g, [[0.63, 0.51], [0.53, 0.55], [0.495, 0.675]])
        paint(g, null, pal.ink, 0.015)
        curve(g, [[0.73, 0.65], [0.62, 0.78], [0.37, 0.81], [0.19, 0.78]])
        paint(g, null, pal.ink, 0.097)
        paint(g, null, pal.wood, 0.058)
        face(0.247, 0.621, 0.16, false)
        curve(g, [[1.13, 0.415], [0.974, 0.386], [0.921, 0.27], [0.963, 0.17], [1.06, 0.179], [1.074, 0.145], [0.954, 0.12], [0.866, 0.26], [0.931, 0.44], [1.13, 0.49]], true)
        paint(g, pal.wood, pal.ink, 0.021)
        // The far paws are a little further on.
        for (const x of [1.13, 1.593]) {
          curve(g, [[x, 0.49], [x + 0.07, 0.47], [x + 0.195, 0.74], [x + 0.254, 0.78], [x + 0.24, 0.822], [x + 0.138, 0.817], [x + 0.085, 0.7]], true)
          paint(g, pal.wash, pal.ink, 0.021)
        }
        curve(g, [[1.015, 0.83], [1.045, 0.66], [1.045, 0.45], [1.18, 0.28], [1.39, 0.23], [1.62, 0.35], [1.665, 0.48], [1.595, 0.64], [1.598, 0.76], [1.654, 0.8], [1.64, 0.845], [1.55, 0.84], [1.52, 0.71], [1.47, 0.58], [1.3, 0.56], [1.205, 0.65], [1.13, 0.765], [1.16, 0.81], [1.14, 0.846]], true)
        paint(g, pal.wood, pal.ink, 0.023)
        curve(g, [[1.23, 0.45], [1.26, 0.55], [1.21, 0.64]])
        paint(g, null, pal.ink, 0.016)
        for (let i = 0; i < 4; i++) line(g, pal.ink, 0.012, [1.197 + i * 0.052, 0.31 - i * 0.014], [1.215 + i * 0.052, 0.39 - i * 0.022])
        face(1.701, 0.305, 0.1, true)
      },
    },
    {
      w: 1, h: 2, max: 1, bare: true,
      draw(g, pal) {
        // Compasses. A foot at the centre, the other on the first division of the circle.
        const x = 0.48, y = 1.47, r = 0.34
        for (const q of [r, 0.24]) { disc(g, x, y, q); paint(g, null, pal.ink, 0.013) }
        for (let i = 0; i < 6; i++) {
          const a = i * TAU / 6
          g.beginPath()
          g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r, a + TAU / 3, a + 2 * TAU / 3)
          paint(g, null, pal.ink, 0.013)
        }
        const hub = x + r / 2
        rect(g, hub - 0.034, 0.1, 0.068, 0.16, pal.wood, pal.ink, 0.02)
        for (const d of [-1, 1]) {
          const tip = hub + d * r / 2
          poly(g, [[hub + d * 0.066, 0.29], [hub, 0.29], [tip - d * 0.038, y - 0.15], [tip, y], [tip + d * 0.009, y - 0.15]])
          paint(g, pal.wood, pal.ink, 0.021)
          line(g, pal.ink, 0.018, [tip - d * 0.038, y - 0.15], [tip + d * 0.009, y - 0.15])
        }
        curve(g, [[hub - 0.137, 0.86], [hub, 0.886], [hub + 0.137, 0.86]])
        paint(g, null, pal.ink, 0.025)
        disc(g, hub, 0.3, 0.09)
        paint(g, pal.wash, pal.ink, 0.022)
        disc(g, hub, 0.3, 0.028)
        paint(g, pal.ink)
      },
    },
    {
      w: 2, h: 2, max: 1,
      draw(g, pal, rng) {
        // A horse, that was to have been in bronze, and seven metres high.
        // The far legs in wash. The two near ones carry the outline on from the flank and chest.
        const hoof = (x: number, y: number, a: number) => frame(g, x, y, a, () => {
          poly(g, [[-0.044, 0], [0.033, -0.009], [0.092, 0.08], [-0.057, 0.08]])
          paint(g, pal.dark, pal.ink, 0.018)
        })
        curve(g, [[0.73, 1.1], [0.955, 1.08], [0.951, 1.24], [0.86, 1.43], [0.946, 1.683], [0.878, 1.7], [0.766, 1.45], [0.815, 1.314]], true)
        paint(g, pal.wash, pal.ink, 0.022)
        hoof(0.914, 1.68, 0)
        curve(g, [[1.34, 0.81], [1.596, 0.785], [1.794, 0.883], [1.818, 0.984], [1.68, 1.195], [1.612, 1.167], [1.699, 0.952], [1.39, 0.948]], true)
        paint(g, pal.wash, pal.ink, 0.022)
        hoof(1.648, 1.18, 0.665)
        // A hank of hair, from the top of the rump.
        curve(g, [[0.545, 0.76], [0.377, 0.702], [0.217, 0.837], [0.177, 1.119], [0.067, 1.316], [0.211, 1.266], [0.224, 1.358], [0.339, 1.148], [0.369, 0.938], [0.5, 0.86]], true)
        paint(g, pal.wash, pal.ink, 0.022)
        for (const q of [0, 0.056]) {
          curve(g, [[0.446, 0.767 + q], [0.291 + q, 0.825 + q], [0.24 + q, 1.04], [0.157 + q * 1.55, 1.218]])
          paint(g, null, pal.ink, 0.012)
        }
        curve(g, [
          [0.458, 1.072], [0.441, 0.805], [0.643, 0.663], [0.93, 0.665], [1.123, 0.547],
          [1.265, 0.344], [1.424, 0.225], [1.574, 0.252], [1.66, 0.37], [1.829, 0.513],
          [1.805, 0.611], [1.734, 0.621], [1.596, 0.54], [1.491, 0.551], [1.422, 0.662],
          [1.437, 0.819], [1.394, 0.915], [1.534, 1.046], [1.533, 1.157], [1.369, 1.341],
          [1.319, 1.302], [1.415, 1.134], [1.27, 1.12], [1.151, 1.074], [0.979, 1.14],
          [0.804, 1.166], [0.742, 1.314], [0.555, 1.455], [0.595, 1.675], [0.523, 1.701],
          [0.45, 1.445], [0.52, 1.273],
        ], true)
        paint(g, pal.wood, pal.ink, 0.025)
        hoof(0.56, 1.68, 0)
        hoof(1.346, 1.325, 0.745)
        curve(g, [[0.8, 1.192], [0.789, 1.082], [0.728, 1.017]])
        paint(g, null, pal.ink, 0.015)
        curve(g, [[1.153, 1.074], [1.138, 0.964], [1.211, 0.842]])
        paint(g, null, pal.ink, 0.015)
        curve(g, [[1.446, 0.233], [1.318, 0.184], [1.163, 0.278], [1.045, 0.448], [0.856, 0.55], [1.013, 0.538], [0.965, 0.61], [1.155, 0.567], [1.313, 0.358]], true)
        paint(g, pal.wash, pal.ink, 0.022)
        for (const q of [0, 0.055]) {
          curve(g, [[1.366, 0.237 + q], [1.234 + q, 0.312 + q], [1.13 + q, 0.449 + q], [1.026 + q, 0.504 + q]])
          paint(g, null, pal.ink, 0.012)
        }
        curve(g, [[1.44, 0.248], [1.427, 0.102], [1.528, 0.245]])
        paint(g, pal.wood, pal.ink, 0.02)
        oval(g, 1.574, 0.362, 0.023, 0.018, 0.24)
        paint(g, pal.ink)
        disc(g, 1.785, 0.539, 0.015)
        paint(g, pal.ink)
        line(g, pal.ink, 0.012, [1.716, 0.559], [1.807, 0.602])
        pen(g, pal, 0.014, [0.28, 1.77], [1.137, 1.77])
        frame(g, 1.104, 1.453, 0, () => hand(g, pal, rng, 0.86, 2, 0.16))
      },
    },
  ],
}

/** How much of half a turn the ball has gone round with the mill wheel, `u` of the way through its ride: slowly at first, and then off, where the paddle under it is steep enough. */
const ride = (u: number): number => 0.62 * u * (0.6 + 0.4 * u)
/** Sawn ends meet the cap of a trough, or sit flush where two machines stand together. */
function floorboard(l: Live, start: number, end: number, y: number, width: number): void {
  const x0 = start === -0.5 ? start + (l.first ? 0.05 : 0.061) : start
  const x1 = end % 1 === 0.5 ? end - (l.last ? 0.05 : 0.061) : end
  beam(l.g, l.pal, [x0, y], [x1, y], width)
}
/**
 * From where to where the barrel of the screw goes along the ball's way: less than all of it where the next cell is a trough already.
 * And then the board that the ball goes up on, which does not stop there, but runs on from the floor of the one trough and up against the other.
 * The axle is a little over the way of the ball, which rolls on that board and is not hung in the middle of the barrel.
 */
const barrel = (l: Live, s: { from: Pt; to: Pt }): [number, number, number, number] => {
  const [dx, dy] = [s.to[0] - s.from[0], s.to[1] - s.from[1]]
  const len = Math.hypot(dx, dy)
  const less = (0.33 * Math.abs(dy) - 0.08 * len) / dx
  const ex = l.at(1e9).x
  // Leave the width of the drive wheel clear of the nearest flight of the screw.
  const short = s.from[0] < -0.2
  const [p, q] = [short ? less : 0.27, len - (ex - s.to[0] < 0.2 ? less : 0)]
  return [p, q, short ? (0.25 * len - 0.24 * dx) / dy : -0.02, q < len ? ((ex - s.from[0]) * len + 0.255 * dy) / dx - 0.05 : q]
}
/** The thread of the screw, half of it before the ball and half behind, moving up with it, as much as shows between `p` and `q`. */
function thread(g: G, pal: Pal, p: number, q: number, v: number, t: number, T: number, half: 'near' | 'far'): void {
  const pitch = (v * T) / Math.max(1, Math.round((v * T) / 0.62))
  const shift = (((v * t + pitch / 2) % pitch) + pitch) % pitch
  g.save()
  g.beginPath()
  g.rect(p, -0.285, q - p, 0.57)
  g.clip()
  for (let u = shift - pitch; u < q + pitch; u += pitch) {
    const a: Pt = [u - 0.07, 0.265]
    const b: Pt = [u + 0.07, -0.265]
    if (half === 'far') {
      g.globalAlpha *= 0.55
      curve(g, [b, [u + pitch * 0.32, -0.19], [u + pitch * 0.68, 0.19], [a[0] + pitch, a[1]]])
      paint(g, null, pal.ink, 0.022)
      g.globalAlpha /= 0.55
    } else {
      curve(g, [a, [u + 0.05, 0.1], [u + 0.09, -0.1], b])
      paint(g, null, pal.ink, 0.075)
      paint(g, null, pal.wood, 0.04)
    }
  }
  g.restore()
}
