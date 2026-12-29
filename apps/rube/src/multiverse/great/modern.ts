import { makeRng } from '../../../../../src/core/rng'
import { BALL, contraption, curve, disc, elbow, frame, line, oval, paint, Path, poly, ramp01, rect, round, row, said, say, smooth, TAU, V, wobble, type Contraption, type G, type Live, type Pal, type Pt } from '../kit'
import { cableway, cannon, swing, type Hand } from '../works'

/** The great works of the panel, the white room, the grid and the poster. */

/* ------------------------------------------------------------------ the panel: the gumball machine */

const LOUD = 'italic 900 $ Impact, "Arial Black", "Inter Black", Inter, sans-serif'
const GUM: { x: number; y: number; c: number; near: boolean }[] = (() => {
  const rng = makeRng('gum')
  const out: { x: number; y: number; c: number; near: boolean }[] = []
  // In rows, each lying in the dips of the one under it.
  for (let r = 0; r < 6; r++) for (let i = -4; i <= 4; i++) {
    const x = (i + (r % 2) / 2) * 0.23
    const y = 2.1 - r * 0.2
    if (Math.hypot(x, y - 1.25) < 0.9) out.push({ x: 1 + x, y, c: rng.int(0, 5), near: rng.bool(0.16) })
  }
  return out
})()
/** The panel's rail: black, with yellow down the middle of it. It is cut square against the black of a collar, and round where it stops by itself. */
export function ledge(l: Live, a: number, b: number, y = 0.24): void {
  const { g, pal } = l
  const loose = [a > -0.5 || l.first, b < l.at(1e9).x - 0.01 || l.last]
  g.save()
  g.lineCap = 'butt'
  for (const [ink, lw, short] of [[pal.ink, 0.085, 0], [pal.yellow, 0.03, 0.045]] as const) {
    const at = [loose[0] ? a : a + short, loose[1] ? b : b - short]
    line(g, ink, lw, [at[0], y], [at[1], y])
    at.forEach((x, i) => { if (loose[i]) { disc(g, x, y, lw / 2); paint(g, ink) } })
  }
  g.restore()
}
/** The works of it, with a slot and a hole for what comes out. */
function machine(l: Live, out: number): void {
  const { g, pal, flip } = l
  const ink = pal.ink
  poly(g, [[0.42, 2.16], [1.58, 2.16], [1.72, 3.24], [0.28, 3.24]])
  paint(g, pal.red, ink, 0.07)
  round(g, 0.26, 2.06, 1.48, 0.2, 0.06)
  paint(g, pal.yellow, ink, 0.055)
  poly(g, [[0.14, 3.24], [1.86, 3.24], [1.94, 3.46], [0.06, 3.46]])
  paint(g, pal.yellow, ink, 0.055)
  g.save()
  poly(g, [[0.45, 2.3], [0.75, 2.3], [0.62, 3.2], [0.33, 3.2]])
  g.clip()
  g.fillStyle = pal.white
  for (let r = 0; r < 10; r++) for (let c = 0; c < 4; c++) disc(g, 0.36 + c * 0.1 + (r % 2) * 0.05, 2.34 + r * 0.09, 0.03 * (1 - r / 13)).fill()
  g.restore()
  // Half a turn for each, and on round the same way for the next: it is the same either way up.
  const crank = smooth(ramp01(l.since(out - 0.62), 0, 0.6)) * Math.PI
  disc(g, 0.98, 2.58, 0.2)
  paint(g, pal.white, ink, 0.05)
  frame(g, 0.98, 2.58, crank, () => { round(g, -0.17, -0.05, 0.34, 0.1, 0.04); paint(g, pal.yellow, ink, 0.035) })
  say(g, '5¢', 0.66, 2.95, 0.3, LOUD, pal.white, flip, ink, 0.06)
  round(g, 1.1, 2.76, 0.5, 0.48, 0.06)
  paint(g, ink)
}
export const gumball: Contraption = contraption<{ in: number; land: number; out: number }>({
  name: 'the gumball machine',
  big: true,
  on: ['RRDDDRR'],
  clear: () => [[0, 1], [2, 1], [0, 2], [2, 2], [0, 3], [2, 0]],
  make() {
    const p = new Path().to(0.72, 0)
    const at = p.t
    p.through([[0.94, 0.06], [1, 0.2]], 1.8).in(1, 0.78, 0.26, 'in')
    const land = p.t
    p.hop(1.28, 0.88, 0.26, 0.14).hop(1.4, 1.1, 0.2, 0.05)
    p.through([[1.24, 1.34], [0.92, 1.42], [0.68, 1.6], [0.86, 1.86], [1.0, 2.05]], 1.15)
    p.hide(1, 2.6, 0.35).hide(1.35, 3, 0.28).wait(0.12)
    const out = p.t
    p.in(1.82, 3, 0.24).hop(2.14, 3, 0.2, 0.1).to(2.5, 3)
    return { path: p, s: { in: at, land, out } }
  },
  draw(l, s) {
    const { g, pal } = l
    const ink = pal.ink
    const hue = [pal.red, pal.yellow, pal.white, pal.green, pal.skin]
    ledge(l, -0.5, 0.7)
    // The glass, and all the other balls there are.
    disc(g, 1, 1.25, 1.06)
    paint(g, pal.white, ink, 0.07)
    const hit = l.since(s.land)
    for (const b of GUM) if (!b.near) {
      const d = Math.hypot(b.x - 1, b.y - 0.95)
      const j = wobble(Math.max(0, hit - d * 0.1), 0.7, 3) * 0.05 * Math.max(0, 1 - d)
      disc(g, b.x, b.y - Math.abs(j), 0.115)
      paint(g, hue[b.c], ink, 0.038)
    }
    ledge(l, 1.6, 2.5, 3.24)
    // What has come out of it is in front of it.
    if (l.since(s.out - 0.12) < 0.6) machine(l, s.out)
  },
  over(l, s) {
    const { g, pal, flip } = l
    const ink = pal.ink
    const hue = [pal.red, pal.yellow, pal.white, pal.green, pal.skin]
    for (const b of GUM) if (b.near) {
      disc(g, b.x, b.y, 0.115)
      paint(g, hue[b.c], ink, 0.038)
      disc(g, b.x - 0.035, b.y - 0.04, 0.025)
      paint(g, pal.white)
    }
    for (const [a, b] of [[1.13, 1.25], [1.29, 1.32]]) { g.beginPath(); g.arc(1, 1.25, 0.86, a * Math.PI, b * Math.PI); paint(g, null, ink, 0.036) }
    // The lid lifts for it, and is up until it is down past the rim.
    const lift = l.since(s.in - 0.12)
    const lid = lift < 0.14 ? smooth(lift / 0.14) : 1 - smooth(ramp01(lift, 0.53, 0.74))
    poly(g, [[0.6, 0.34], [0.7, 0.2], [1.3, 0.2], [1.4, 0.34]])
    paint(g, pal.red, ink, 0.055)
    frame(g, 1.32, 0.2, lid * 0.95, () => {
      g.beginPath()
      g.arc(-0.3, 0, 0.28, Math.PI, TAU)
      g.closePath()
      paint(g, pal.red, ink, 0.055)
      disc(g, -0.3, -0.31, 0.07)
      paint(g, pal.yellow, ink, 0.045)
    })
    if (l.since(s.out - 0.12) >= 0.6) machine(l, s.out)
    // The flap hangs from the top of the hole, and comes up at whoever is looking.
    const t = l.since(s.out - 0.12)
    const flap = t < 0.12 ? smooth(t / 0.12) : 1 - smooth(ramp01(t, 0.3, 0.6))
    const [w, h] = [0.2 + flap * 0.03, 0.39 * (1 - flap * 0.78)]
    poly(g, [[1.15, 2.8], [1.55, 2.8], [1.35 + w, 2.8 + h], [1.35 - w, 2.8 + h]])
    paint(g, pal.yellow, ink, 0.035)
    const k = l.since(s.out)
    if (k < 0.55) frame(g, 1.98, 2.44 - k * 0.2, -0.14 * flip, () => say(g, 'GLUNK', 0, 0, 0.34 * said(k, 0.55), LOUD, pal.yellow, flip, ink, 0.07))
  },
})
const inked = (p: Pal): Hand => ({ ink: p.ink, lw: 0.055, a: p.red, b: p.yellow, c: p.red, pale: p.white })
export const bang = cannon(inked, { name: 'the gun, going off', weight: 0.8, word: 'BANG!', rail: (l, a, b) => ledge(l, a[0], b[0], a[1] + 0.24) })

/* ------------------------------------------------------------------ the white room: the circus */

/** How far off the wall everything hangs, by where its shadow is. */
export const [SX, SY] = [0.13, 0.17]
/** Over to where the shadow falls. The light is the room's, and comes the same way to a thing that is turned round, or swinging. */
function aside(g: G): void {
  const { a, b, c, d } = g.getTransform()
  const k = Math.hypot(a, b) / (a * d - b * c)
  g.translate((d * SX - c * SY) * k, (a * SY - b * SX) * k)
}
/** Draw a thing, after its shadow on the wall behind it. */
export function lit(g: G, fn: (ink: (c: string) => string) => void): void {
  g.save()
  aside(g)
  g.globalAlpha *= 0.16
  fn(() => '#1c2420')
  g.restore()
  fn((c) => c)
}
/** The wire that a whole thing hangs by, straight down from a nail in the wall. */
export function nailed(g: G, ink: string, lw: number, x: number, y: number, to: number): void {
  line(g, ink, lw, [x, y], [x, to])
  disc(g, x, y, 0.026)
  paint(g, ink)
}
/** The same for a machine that was not made here: once in the one grey, over there, and then as it is. */
const cast = (c: Contraption): Contraption => ({
  ...c,
  draw(l, s) {
    const { g, pal } = l
    const dim = '#1c2420'
    const shade: Live = Object.create(l, { pal: { value: { ...pal, wire: dim, red: dim, black: dim, yellow: dim, white: dim } } })
    g.save()
    aside(g)
    g.globalAlpha *= 0.16
    c.draw(shade, s)
    c.over?.(shade, s)
    g.restore()
    c.draw(l, s)
  },
})
const wired = (p: Pal): Hand => ({ ink: p.wire, lw: 0.034, a: p.red, b: p.black, c: p.yellow, pale: p.white })
/** The track in the white room, for a bit of it on its own. */
const strung = (l: Live, a: Pt, b: Pt, ink = l.pal.wire): void => line(l.g, ink, 0.032, [a[0], a[1] + 0.22], [b[0], b[1] + 0.22])
/** The one on the swing has the ball for a second, and has it from this long after it came in. */
const CATCH = 0.56
const REACH = 2.3
/** Open on the empty swing. The arm and the fingers on the near side of the ball share a wrist. */
function grip(l: Live, side: number): { open: number; wrist: Pt } {
  const open = Math.min(smooth(ramp01(l.since(CATCH), 1, 1.16)), smooth(ramp01(l.until(CATCH), 0, 0.16)))
  return { open, wrist: [side * (0.202 + 0.14 * open), REACH - 0.034 - 0.088 * open] }
}
const flyer = swing(wired, {
  name: 'the wire circus',
  rail: (l, a, b) => lit(l.g, (ink) => strung(l, a, b, ink(l.pal.wire))),
  leans: [[0, -2], [4, -2], [4, -3]],
  hub(g, h, _R, _a, l) {
    const { pal } = l
    lit(g, (ink) => {
      // Two poles, a line between them, and a ring at the foot.
      for (const x of [0.12, 3.88]) { line(g, ink(h.ink), 0.045, [x, 0.42], [x, -2.48]); line(g, ink(h.ink), 0.04, [x - 0.12, 0.42], [x + 0.12, 0.42]); poly(g, [[x, -2.5], [x + 0.22, -2.43], [x, -2.36]]); paint(g, ink(x < 1 ? pal.red : pal.yellow)) }
      curve(g, [[0.12, -2.34], [1, -2.27], [2, -2.3], [3, -2.27], [3.88, -2.34]])
      paint(g, null, ink(h.ink), 0.026)
      oval(g, 2, 0.38, 1.15, 0.1)
      paint(g, null, ink(pal.red), 0.05)
    })
    // The other one, who has let go already, and waits up top.
    lit(g, (ink) => {
      const [x, y] = [3.5, -2.72]
      const nod = Math.sin(l.clock * 2) * 0.03
      line(g, ink(h.ink), 0.026, [x, y - 0.34], [x + nod, y - 0.02], [x - 0.12, y + 0.22], [x - 0.05, y + 0.42])
      line(g, ink(h.ink), 0.026, [x + nod, y - 0.02], [x + 0.13, y + 0.2], [x + 0.1, y + 0.4])
      // The spine goes up to the head, and the arms are out for balance, each a little after the other.
      line(g, ink(h.ink), 0.026, [x, y - 0.34], [x, y - 0.37])
      for (const e of [-1, 1] as const) {
        const hand: Pt = [x + e * 0.25, y - 0.36 + Math.sin(l.clock * 2 + 1.2 - e * 0.5) * 0.06 * e]
        line(g, ink(h.ink), 0.026, [x, y - 0.3], elbow([x, y - 0.3], hand, 0.15, 0.15, e), hand)
      }
      disc(g, x, y - 0.46, 0.085)
      paint(g, null, ink(h.ink), 0.026)
    })
  },
  seat(g, h, l, a) {
    const bar = REACH * 0.42
    const hip = bar + 0.33
    const shoulder = bar + 0.73
    const sides = [-1, 1] as const
    lit(g, (ink) => {
      const wire = ink(h.ink)
      disc(g, 0, 0, 0.045)
      paint(g, null, wire, 0.022)
      // The shins hang behind the bar. The thighs come over it on our side.
      for (const d of sides) {
        line(g, wire, 0.018, [d * 0.032, 0.032], [d * 0.214, bar])
        const ankle = d * 0.182 - Math.sin(a) * 0.044
        line(g, wire, 0.028, [d * 0.153, bar], [ankle, bar + 0.236], [ankle + d * 0.074, bar + 0.268])
      }
      line(g, ink(l.pal.red), 0.06, [-0.27, bar], [0.27, bar])
      for (const d of sides) {
        g.beginPath()
        g.moveTo(d * 0.153, bar)
        g.bezierCurveTo(d * 0.153, bar - 0.1, d * 0.053, bar - 0.1, d * 0.053, bar)
        g.lineTo(d * 0.069, hip)
        paint(g, null, wire, 0.029)
      }
      // One bent wire from hip to hip, widening over the rib cage.
      g.beginPath()
      g.moveTo(-0.069, hip)
      g.bezierCurveTo(-0.094, hip + 0.13, -0.068, shoulder - 0.2, -0.137, shoulder - 0.046)
      g.quadraticCurveTo(-0.167, shoulder + 0.01, 0, shoulder)
      g.quadraticCurveTo(0.167, shoulder + 0.01, 0.137, shoulder - 0.046)
      g.bezierCurveTo(0.068, shoulder - 0.2, 0.094, hip + 0.13, 0.069, hip)
      g.closePath()
      paint(g, null, wire, 0.027)
      line(g, wire, 0.027, [0, shoulder], [0, shoulder + 0.053])
      disc(g, 0, shoulder + 0.147, 0.094)
      paint(g, null, wire, 0.027)
      for (const d of sides) {
        const joint: Pt = [d * 0.139, shoulder - 0.024]
        const { wrist } = grip(l, d)
        line(g, wire, 0.028, joint, elbow(joint, wrist, 0.318, 0.292, d === 1 ? -1 : 1), wrist)
      }
    })
  },
})
/** The fingers curl around the near side of the ball. */
export const trapeze: Contraption = {
  ...flyer,
  over(l) {
    const { g, pal } = l
    frame(g, 2, -REACH, 0.72 * Math.cos(l.since(CATCH) * Math.PI), () => {
      for (const d of [-1, 1]) {
        const { open, wrist } = grip(l, d)
        g.beginPath()
        g.moveTo(...wrist)
        g.quadraticCurveTo(d * (0.207 + 0.165 * open), REACH + 0.056 - 0.116 * open, d * (0.14 + 0.196 * open), REACH + 0.123 - 0.122 * open)
        paint(g, null, pal.wire, 0.028)
      }
    })
  },
}
export const hangers = cast(cableway(wired, { name: 'the hanging line', weight: 0.6, up: true, rail: (l, a, b) => strung(l, a, b) }))

/* ------------------------------------------------------------------ the grid: the boogie */

const LINE = 0.11
/** From one little square of the traffic to the next. */
const GAP = 0.62
const STREETS: [Pt, Pt][] = [[[-0.5, -0.5], [1.5, -0.5]], [[2.5, -0.5], [4.5, -0.5]], [[-0.5, 0.5], [0.5, 0.5]], [[3.5, 0.5], [4.5, 0.5]], [[0.5, 0.5], [0.5, 2.5]], [[1.5, -0.5], [1.5, 1.5]], [[2.5, -0.5], [2.5, 1.5]], [[3.5, 0.5], [3.5, 2.5]], [[0.5, 2.5], [3.5, 2.5]], [[1.5, 1.5], [2.5, 1.5]], [[1.5, 0.5], [2.5, 0.5]], [[1.5, -0.5], [2.5, -0.5]], [[-0.5, 0.5], [-0.5, 2.5]], [[4.5, 0.5], [4.5, 2.5]], [[-0.5, 2.5], [0.5, 2.5]], [[3.5, 2.5], [4.5, 2.5]]]
/** Stop and go, from one push to the next: how long it takes to get there, and how long it waits when it has. */
const STEPS: [Pt, number, number][] = [[[1, 0], 0.5 / V + 0.5, 0], [[1, 2], 0.5, 0.25], [[2, 2], 0.25, 0.25], [[3, 2], 0.25, 0.25], [[3, 0], 0.5, 0.25]]
export const boogie: Contraption = contraption<{ at: { p: Pt; t: number; d: Pt }[] }>({
  name: 'the boogie-woogie',
  big: true,
  firm: true,
  on: ['RRDDRRUURR'],
  clear: () => [[2, 0], [2, 1], [0, 1], [0, 2], [4, 1], [4, 2]],
  make() {
    const p = new Path()
    const at: { p: Pt; t: number; d: Pt }[] = []
    STEPS.forEach(([q, go, wait], i) => {
      p.in(q[0], q[1], go, i ? 'out' : undefined)
      if (wait) p.wait(wait)
      const n = STEPS[i + 1]?.[0] ?? [4.5, 0]
      at.push({ p: q, t: p.t, d: [Math.sign(n[0] - q[0]), Math.sign(n[1] - q[1])] })
    })
    p.in(4, 0, 0.25).ramp(4.5, 0, 4, 1.8)
    return { path: p, s: { at } }
  },
  draw(l, s) {
    const { g, pal } = l
    const taxi = pal.yellow
    const block = (x: number, y: number, w: number, h: number, fill: string) => rect(g, x - 0.5, y - 0.5, w, h, fill)
    // The blocks between the avenues: they keep their colours, and what is in them slides over on the beat, `n` half seconds to a move.
    const slide = (n: number, off: number, a: number, b: number) => { const t = l.clock * 2 + off; const f = smooth(ramp01((t % n) / 2, 0, 0.3)); return Math.floor(t / n) % 2 ? b + (a - b) * f : a + (b - a) * f }
    block(2, 0, 1, 2, pal.red)
    block(2, slide(2, 0.5, 0, 1), 1, 1, pal.white)
    rect(g, 1.72, -0.22 + slide(2, 0.5, 0, 1), 0.56, 0.44, pal.line === taxi ? pal.red : pal.dark)
    block(0, 1, 1, 2, pal.grey)
    rect(g, -0.28, 0.9, 0.56, 1.2, pal.white)
    block(4, 1, 1, 2, pal.line === taxi ? pal.grey : taxi)
    rect(g, 3.72, slide(2, 1, 1.2, 1.6), 0.56, 0.4, pal.red)
    g.lineCap = 'butt'
    const square = (x: number, y: number, fill: string) => rect(g, x - LINE / 2, y - LINE / 2, LINE, LINE, fill)
    for (const [a, b] of STREETS) {
      line(g, pal.line, LINE, a, b)
      // The traffic, that never stops: it goes in under one corner and comes out from under another.
      const len = Math.hypot(b[0] - a[0], b[1] - a[1])
      const from = Math.round(a[0] * 10 + a[1] * 6)
      const n = Math.ceil(len / GAP) + 1
      for (let i = 0; i < n; i++) {
        const q = (i * GAP + l.clock * 0.5 + (from + 11) * 0.13) % (n * GAP)
        if (q > len) continue
        const f = from % 2 ? 1 - q / len : q / len
        square(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, i % 2 ? pal.red : pal.line === taxi ? pal.grey : taxi)
      }
    }
    for (const [x, y] of STREETS.flat()) square(x, y, (x * 2 + y * 6 + 40) % 5 < 2 ? pal.red : pal.grey)
    // What sends it on from every corner: it goes with the ball for as far as it reaches.
    for (const { p, t, d } of s.at) {
      const [k, u] = [l.since(t), l.until(t)]
      const b = l.at(t + Math.min(k, 0.12))
      const far = Math.max(-0.1, 0.28 - Math.hypot(b.x - p[0], b.y - p[1]))
      if (p[0] === 2) {
        // In the middle of the street there is no wall for one to come out of, so it gets up out of the road behind the ball.
        const up = 0.745 * (u < 0.2 ? smooth(ramp01(0.2 - u, 0, 0.12)) : 1 - smooth(ramp01(k, 0.12, 0.3)))
        rect(g, 2 - (u < 0.2 ? 0.28 + Math.min(u, 0.08) : far) - 0.08, 2.445 - up, 0.16, up, pal.dark)
        continue
      }
      const at = u < 0.08 ? 0.28 + u : far + (0.36 - far) * smooth(ramp01(k, 0.12, 0.5))
      const [w, h] = d[0] ? [0.16, 0.6] : [0.6, 0.16]
      line(g, pal.line, 0.06, [p[0] - d[0] * 0.46, p[1] - d[1] * 0.46], [p[0] - d[0] * at, p[1] - d[1] * at])
      rect(g, p[0] - d[0] * at - w / 2, p[1] - d[1] * at - h / 2, w, h, pal.dark)
    }
  },
})

/* ------------------------------------------------------------------ the poster: the two circles */

const RR = 1.1
const RX = 2
/** A rail in the school: cut square, and right up against the dot that a track stops in. */
export function ruled(l: Live, a: Pt, b: Pt): void {
  const { g, pal } = l
  // Reach into the peg, even for the sliver of rail between a rising bar and its exit.
  const x0 = Math.abs(a[0] + 0.5) < 0.01 && !l.first ? a[0] + 0.035 : a[0]
  const x1 = Math.abs(b[0] - l.at(1e9).x) < 0.01 && !l.last ? b[0] - 0.035 : b[0]
  if (x1 <= x0) return
  g.save()
  g.lineCap = 'butt'
  line(g, pal.ink, 0.06, [x0, a[1]], [x1, b[1]])
  g.restore()
}
export const rings: Contraption = contraption<{ in: number; out: number }>({
  name: 'circle in circle',
  big: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(3, -2, 1)],
  leans: () => [[RX, -3]],
  make() {
    const p = new Path().ramp(RX, 0, V, 6.4)
    const at = p.t
    p.coast((f) => [RX + Math.sin(f * TAU) * RR, -RR + Math.cos(f * TAU) * RR], 6.4, 2.6, 48, 6.4)
    const out = p.t
    p.ramp(4.5, 0, 6.4, 2)
    return { path: p, s: { in: at, out } }
  },
  draw(l) {
    const { g, pal } = l
    const c: Pt = [RX, -RR]
    // The stand: a triangle, naturally.
    poly(g, [[RX - 0.95, 0.5], [RX, -1.0], [RX + 0.95, 0.5]])
    paint(g, pal.red)
    ruled(l, [-0.5, 0.23], [4.5, 0.23])
    line(g, pal.ink, 0.05, [RX - 1.2, 0.5], [RX + 1.2, 0.5])
    disc(g, ...c, RR + BALL + 0.03)
    paint(g, null, pal.ink, 0.06)
    // A hair wider than what it is painted over, which would show round it.
    const half = (r: number, a: number, fill: string, span = Math.PI) => { g.beginPath(); g.arc(c[0], c[1], r + 0.008, a, a + span); g.lineTo(...c); paint(g, fill) }
    const t = l.clock * Math.PI
    disc(g, ...c, 0.86)
    paint(g, pal.paper)
    half(0.86, t * 0.5, pal.ink, Math.PI / 2)
    half(0.86, t * 0.5 + Math.PI, pal.ink, Math.PI / 2)
    disc(g, ...c, 0.68)
    paint(g, pal.ochre)
    half(0.68, -t, pal.paper)
    disc(g, ...c, 0.46)
    paint(g, pal.ink)
    half(0.46, t * 0.5, pal.red, Math.PI * 0.66)
    disc(g, ...c, 0.2)
    paint(g, pal.paper)
    disc(g, ...c, 0.1)
    paint(g, pal.ink)
  },
})
