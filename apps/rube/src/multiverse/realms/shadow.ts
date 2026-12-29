import { H, W } from '../atlas'
import { about, person, posed, star, stride, taper } from '../figures'
import { BALL, Path, TAU, contraption, corners, curve, elbow, even, exitOf, flat, frame, kick, limb, line, oval, paint, poly, ramp01, rect, row, runOf, sliver, smooth, wobble, type G, type Live, type Pal, type Pt, type Realm } from '../kit'
import { ALONG, dot, edge, rail, shape, stage, stepAt, stripe, track, UP, wash, type Pen } from '../rides'

// Cut from one sheet of black paper. Every eye, rib and light is a hole in it.
const wire: Pen = (g, p) => {
  stripe(g, p.ink, 0.36)
  stripe(g, p.a, 0.21)
  edge(g, p.ink, 0.36, 0.075)
}
function bat(g: G, p: Pal, x: number, y: number, phase: number): void {
  frame(g, x, y, 0, () => {
    for (const d of [-1, 1]) frame(g, 0, 0, 0, () => {
      const w = -0.43 + 0.38 * Math.sin(phase)
      g.beginPath()
      g.moveTo(0.14, 0)
      g.quadraticCurveTo(0.6, w - 0.53, 1.36, w)
      g.quadraticCurveTo(0.98, w - 0.01, 0.93, w + 0.31)
      g.quadraticCurveTo(0.66, w + 0.21, 0.57, w + 0.57)
      g.quadraticCurveTo(0.33, w + 0.41, 0.08, 0.33)
      paint(g, p.ink)
      shape(g, p.ink, [0.04, -0.22], [0.24, -0.62], [0.31, -0.05])
    }, d, 1)
    oval(g, 0, 0, 0.33, 0.42)
    paint(g, p.ink)
    for (const d of [-1, 1]) dot(g, d * 0.15, -0.245, 0.043, p.pale)
  })
}
function turret(g: G, p: Pal, x: number, y: number, w: number, h: number, t: number): void {
  rect(g, x - w / 2, y - h, w, h, p.ink)
  shape(g, p.ink, [x - w * 0.68, y - h + 0.02], [x, y - h - w], [x + w * 0.68, y - h + 0.02])
  for (let i = 0; i < 3; i++) rect(g, x - 0.055, y - h + h * (0.12 + 0.28 * i), 0.11, h * 0.16, Math.sin(i + t) > 0 ? p.c : p.a)
}

/** Somebody cut out of the same paper as everything else. */
function cutout(g: G, p: Pal, h: number, pose: Parameters<typeof person>[2], hat?: (x: number, y: number, r: number) => void): void {
  person(g, { h, skin: p.ink, limb: h * 0.068, trunk: h * 0.17, head: h * 0.095 }, pose, (neck, [x, y], r) => {
    line(g, p.ink, h * 0.075, neck, [x, y])
    hat?.(x, y, r)
    dot(g, x + (pose.face ?? 1) * r * 0.4, y, r * 0.2, p.c)
  })
}
/** What they stand on, who are not on the track. */
const floor = (g: G, p: Pal, from: number, to: number, y = 0.47): void => line(g, p.ink, 0.06, [from, y], [to, y])
const toss = (path: Path, x: number, y: number, dur: number): Path => path.hop(x, y, dur, 1.12 * dur * dur)

/* ------------------------------------------------------------------ the great ones */

/** A waiter, and not one to stoop. The tray hangs off his hands on two strings. */
const stilts = contraption<{ on: number; off: number }>({
  name: 'the stilt walker', on: ['RRRRRR'], big: true, firm: true,
  clear: (on) => stage(on, -2, 0),
  make(_rng, on) {
    const path = new Path().to(0.7, 0, 1.2, 'out')
    const start = path.t
    path.along((f) => [0.7 + 2.6 * smooth(f), 0], 1.12, 44)
    const off = path.t
    path.to(...exitOf(on), 1.2, 'in')
    return { path, s: { on: start, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const d = off - on
    const f = t < d ? smooth(t / d) : 1 - smooth(ramp01(t, d + 0.1, l.T - 0.06))
    const x = 0.7 + 2.6 * f
    rail(l, wire, [-0.5, 0], [0.74, 0])
    rail(l, wire, [3.26, 0], [4.5, 0])
    floor(g, p, -0.4, 3.2)
    // Four strides there and four back, and never as far as the tray. A stilt is as long as it is.
    const at = x - 0.72
    const step = 0.65
    const steps = 4 * f
    const part = step * (0.5 - steps % 1)
    const hip: Pt = [at, 0.44 - Math.sqrt(1.44 - part * part)]
    for (const [fx, fy] of stride(at, 0.44, steps / 2, step, 0.3)) {
      // Bend the knee to lift the stilt. Its footrest stays the same distance from the tip.
      const k = 0.65 / Math.hypot(fx - hip[0], fy - hip[1])
      const foot: Pt = [fx + (hip[0] - fx) * k, fy + (hip[1] - fy) * k]
      line(g, p.ink, 0.05, foot, [fx, fy])
      limb(g, hip, foot, 0.275, 0.275, -1, p.ink, 0.15)
      line(g, p.ink, 0.06, [foot[0] - 0.09, foot[1]], [foot[0] + 0.1, foot[1]])
    }
    frame(g, hip[0], hip[1], 0, () => {
      shape(g, p.ink, [-0.12, 0.04], [0.12, 0.04], [0.15, -0.5], [-0.13, -0.5])
      // Tails, which go on after him.
      shape(g, p.ink, [-0.12, -0.2], [0, 0.02], [-0.3 - 0.06 * Math.sin((at / step) * TAU), 0.34], [-0.2, 0])
      line(g, p.ink, 0.1, [0.02, -0.46], [0.04, -0.62])
    }, 1, 1)
    // He goes back backwards, looking where he is going.
    const face = about(l, on, off, 0.2)
    const wide = Math.sqrt(Math.max(0, 1 - face * face))
    frame(g, hip[0] + 0.03, hip[1], 0, () => {
      dot(g, 0.02 * face, -0.68, 0.15, p.ink)
      rect(g, -0.145 + 0.015 * face, -1.18, 0.29, 0.42, p.ink)
      rect(g, -0.225 + 0.015 * face, -0.81, 0.45, 0.06, p.ink)
      rect(g, -0.145 + 0.015 * face, -0.88, 0.29, 0.05, p.c)
      shape(g, p.ink, [0.14 * face, -0.73], [0.26 * face, -0.63], [0.12 * face, -0.6])
      for (const s of [-1, 1]) dot(g, 0.09 * face + s * 0.055 * wide, -0.69, 0.028, p.c)
    })
    // Both arms out, and the tray off the ends of them.
    const bar = -0.98
    for (const s of [-1, 1]) {
      const grip: Pt = [x + s * 0.12, bar]
      limb(g, [hip[0] + 0.04 + s * 0.045, hip[1] - 0.44], grip, 0.4, 0.4, 1, p.ink, 0.07)
      dot(g, ...grip, 0.052, p.ink)
    }
    line(g, p.ink, 0.045, [x - 0.24, bar], [x + 0.24, bar])
    const lag = t < d ? 0 : 0.06 * Math.sin(ramp01(t, d + 0.1, l.T) * TAU)
    for (const s of [-1, 1]) line(g, p.ink, 0.022, [x + s * 0.24, bar], [x + s * 0.27 + lag, 0.2])
    line(g, p.ink, 0.075, [x - 0.3 + lag, 0.24], [x + 0.3 + lag, 0.24])
  },
})

/** Where his shin is: about his knee, and how high it has jerked. */
const KNEE: Pt = [2.88, 0.67]
const shin = (a: number, [x, y]: Pt): Pt => [KNEE[0] + (x - KNEE[0]) * Math.cos(a) + (y - KNEE[1]) * Math.sin(a), KNEE[1] - (x - KNEE[0]) * Math.sin(a) + (y - KNEE[1]) * Math.cos(a)]
const belly = (b: number): number => 0.02 - 0.24 * b
const GIANT = { nose: [0.17, 0] as Pt, ankle: [3.52, 0.73] as Pt }
/** The show has to go on over him. He has not been awake for any of it. */
const giant = contraption<{ snore: number; land: number; jerk: number }>({
  name: 'the sleeping giant', on: ['RRRRRR'], big: true,
  clear: (on) => stage(on, -1, 1),
  make(_rng, on) {
    const path = new Path().to(-0.14, 0).to(...GIANT.nose, 0.85, 'out').wait(0.3)
    const snore = path.t
    toss(path, 1.92, belly(0.2) - BALL, 0.78)
    const land = path.t
    path.along((f) => [1.92 + 0.12 * f, belly(0.2) - BALL + 0.16 * Math.sin(Math.PI * f)], 0.28, 12)
    toss(path, 3.08, 0.36, 0.46).to(...GIANT.ankle, 1.7)
    path.wait(0.12)
    const jerk = path.t
    path.along((f) => shin(0.5 * f * f, GIANT.ankle), 0.1, 6)
    toss(path, 4.26, 0, 0.42).to(...exitOf(on))
    return { path, s: { snore, land, jerk } }
  },
  draw(l, { snore, land, jerk }) {
    const { g, pal: p } = l
    rail(l, wire, [-0.5, 0], [0.1, 0])
    rail(l, wire, [4.12, 0], [4.5, 0])
    const out = l.since(snore)
    // In, for as long as there is; and out all at once.
    const full = Math.max(0.2, smooth(1 - ramp01(l.until(snore), 0.05, 0.62)), 1 - 0.8 * smooth(ramp01(out, 0, 0.3)))
    const hit = l.since(land)
    const dent = hit < 0.28 ? 0.16 * Math.sin((hit / 0.28) * Math.PI) : -0.06 * wobble(hit - 0.28, 0.8, 2)
    const top = belly(full) + dent
    const kicked = l.since(jerk)
    const a = kicked < 0.1 ? 0.5 * (kicked / 0.1) ** 2 : 0.5 * (1 - smooth(ramp01(kicked, 0.1, 0.45))) + 0.05 * Math.abs(wobble(Math.max(0, kicked - 0.45), 0.4, 1))
    floor(g, p, -0.45, 4.45, 1.44)
    // He is on the floor, and none of him is under it.
    g.save()
    g.beginPath()
    g.rect(-1, -2, 6, 3.47)
    g.clip()
    const gape = Math.max(0.12, 0.8 * smooth(1 - ramp01(l.until(snore), 0, 0.5)), 1 - ramp01(out, 0.12, 0.42))
    // Head, body and thigh are one piece, but for the end of his beard, which goes with his chin.
    curve(g, [[-0.3, 1.42], [-0.4, 0.94], [-0.24, 0.42], [0.02, 0.22], [0.3, 0.21], [0.42, 0.34], [0.64, 0.33], [0.74, 0.6], [1, 0.72], [1.24, 0.5], [1.5, top + 0.18], [1.95, top], [2.36, top + 0.22], [2.56, 0.8], [2.74, 1.42]], true)
    paint(g, p.ink)
    curve(g, [[0.3, 0.64], [0.38, 0.22], [0.42, 0.06], [0.54, -0.02], [0.66, 0.06], [0.67, 0.22], [0.76, 0.5], [0.8, 0.8]], true)
    paint(g, p.ink)
    // The thigh runs into his knee, and the shin out of it.
    taper(g, (f) => [2.3 + (KNEE[0] - 2.3) * f, 1.16 + (KNEE[1] - 1.16) * f], (f) => 0.9 - 0.56 * f)
    paint(g, p.ink)
    dot(g, ...KNEE, 0.17, p.ink)
    frame(g, 0.84, 0.72, 0.34 * gape, () => { curve(g, [[-0.2, 0.1], [-0.07, -0.34], [0.06, -0.4], [0.1, -0.56], [0.2, -0.4], [0.24, 0.1]], true); paint(g, p.ink) })
    taper(g, (f) => { const h = 0.17 - 0.03 * f; return shin(a, [2.951 + 0.74 * f - 0.643 * h, 0.513 + 0.622 * f + 0.765 * h]) }, (f) => 0.34 - 0.06 * f)
    paint(g, p.ink)
    dot(g, ...shin(a, [3.6, 1.24]), 0.14, p.ink)
    curve(g, [shin(a, [3.56, 1.4]), shin(a, [3.68, 0.9]), shin(a, [3.88, 0.34]), shin(a, [4.02, 0.28]), shin(a, [4.08, 0.42]), shin(a, [3.98, 0.9]), shin(a, [3.98, 1.4])], true)
    paint(g, p.ink)
    g.restore()
    // The nightcap is behind him, and his mouth is a hole.
    curve(g, [[-0.42, 1.02], [-0.42, 0.62], [-0.24, 0.32], [-0.02, 0.24], [0.02, 0.36], [-0.16, 0.6], [-0.2, 1.06]], true)
    paint(g, p.a, p.ink, 0.045)
    dot(g, -0.34, 1.18, 0.1, p.c)
    g.beginPath()
    g.arc(0.24, 0.42, 0.09, 0.4, Math.PI - 0.3)
    paint(g, null, p.c, 0.04)
  },
})

const SHOWER = { left: [0.76, 0] as Pt, right: [1.84, -0.08] as Pt }
/** Three clubs, and whatever else is thrown up to him out of the house. */
const juggler = contraption<{ take: number; give: number }>({
  name: 'the juggler', on: ['RRURRR'], big: true,
  clear: (on) => stage(on, -2, 0),
  make(_rng, on) {
    const [[lx, ly], [rx, ry]] = [SHOWER.left, SHOWER.right]
    const path = new Path().to(0.3, 0).hop(lx, ly - 0.06, 0.26, 0.05)
    const take = path.t
    path.along((f) => [lx - 0.08 * Math.sin(Math.PI * f), ly - 0.06 + 0.13 * Math.sin(Math.PI * f)], 0.22, 10)
    toss(path, rx, ry - 0.06, 1.34)
    const give = path.t
    path.along((f) => [rx + 0.06 * Math.sin(Math.PI * f), ry - 0.06 + 0.16 * Math.sin(Math.PI * f)], 0.22, 10)
    toss(path, 2.86, -1, 0.58).hop(3.12, -1, 0.16, 0.03).to(...exitOf(on))
    return { path, s: { take, give } }
  },
  draw(l, { take, give }) {
    const { g, pal: p } = l
    rail(l, wire, [-0.5, 0], [0.36, 0])
    rail(l, wire, [2.64, -1], [3.5, -1])
    floor(g, p, 0.9, 1.7)
    // The clubs go round once in a beat and a half, high from left to right and low from right to left. A hand has
    // one every half a beat, and the ball comes to it half way between two of them, whatever the beat is.
    const b = l.count(take) + l.since(take) / l.T
    const [a, c] = [SHOWER.left, SHOWER.right]
    const [inLeft, inRight] = [0.18, 0.15]
    const due = (give - take) / l.T
    const high = due + 0.5 * Math.round((0.915 - due) / 0.5) - (inLeft + inRight) / 2
    const clubs = [0, 1, 2].map((i) => {
      const u = (((b - 0.11 / l.T - 0.25 + inLeft / 2 - i / 2) % 1.5) + 1.5) % 1.5
      if (u < inLeft) { const q = u / inLeft; return { x: a[0] - 0.09 * Math.sin(q * Math.PI), y: a[1] + 0.14 * Math.sin(q * Math.PI), spin: 0, left: Math.sin(q * Math.PI), right: 0 } }
      if (u < inLeft + high) {
        // Keep the spinning ends clear of the bells on his hat.
        const q = (u - inLeft) / high
        return { x: a[0] + (c[0] - a[0]) * q - 0.28 * Math.sin(q * TAU), y: a[1] + (c[1] - a[1]) * q - 4.9 * q * (1 - q), spin: q * TAU * 2, left: 0, right: 0 }
      }
      if (u < inLeft + high + inRight) { const q = (u - inLeft - high) / inRight; return { x: c[0] + 0.07 * Math.sin(q * Math.PI), y: c[1] + 0.14 * Math.sin(q * Math.PI), spin: 0, left: 0, right: Math.sin(q * Math.PI) } }
      const q = (u - inLeft - high - inRight) / (1.5 - inLeft - high - inRight)
      return { x: c[0] + (a[0] - c[0]) * q, y: c[1] + (a[1] - c[1]) * q - 0.5 * q * (1 - q), spin: -q * TAU, left: 0, right: 0 }
    })
    // His hands are always under something.
    const held = (at: number) => { const t = l.since(at); return t < 0.22 ? Math.sin((t / 0.22) * Math.PI) : 0 }
    const dl = Math.max(held(take), ...clubs.map((q) => q.left))
    const dr = Math.max(held(give), ...clubs.map((q) => q.right))
    // He goes down with whatever he catches, and a little over to it.
    const hip: Pt = [1.3 + 0.05 * (dr - dl), -0.1 + 0.09 * Math.max(dl, dr)]
    for (const [[x, y], q, s] of [[a, dl, -1], [c, dr, 1]] as const) {
      const palm: Pt = [x + s * 0.07 * q, y + 0.2 + 0.13 * q]
      limb(g, [hip[0] + s * 0.12, hip[1] - 0.34], palm, 0.37, 0.38, s < 0 ? -1 : 1, p.ink, 0.085)
      dot(g, ...palm, 0.06, p.ink)
    }
    line(g, p.ink, 0.13, [hip[0] - 0.1, hip[1] - 0.33], [hip[0] + 0.1, hip[1] - 0.33])
    // The arms that he is cut out with are folded up inside him.
    const folded: Pt = [hip[0] + 0.01, hip[1] - 0.356]
    cutout(g, p, 1.2, { hip, hands: [folded, folded], feet: [[1.06, 0.42], [1.5, 0.42]] }, (x, y, r) => {
      // Two horns with a bell on each, and they are late for everything.
      const lag = 0.032 * Math.sin(b * TAU * 2)
      for (const s of [-1, 1]) {
        const tip = x + s * (r * 2 + lag)
        curve(g, [[x - s * r * 0.8, y - r * 0.5], [x + s * r * 0.4, y - r * 1.9], [tip - s * r * 0.1, y - r * 1.5 + lag], [tip, y - r * 0.6], [x + s * r * 1.3, y - r * 1.1], [x + s * r * 0.8, y - r * 0.2]], true)
        paint(g, p.ink)
        dot(g, tip, y - r * 0.4, 0.05, p.c)
      }
    })
    for (const { x, y, spin } of clubs) frame(g, x, y, spin, () => {
      curve(g, [[-0.03, 0.24], [0.03, 0.24], [0.04, 0.02], [0.095, -0.12], [0.05, -0.24], [-0.05, -0.24], [-0.095, -0.12], [-0.04, 0.02]], true)
      paint(g, p.c, p.ink, 0.045)
    })
  },
})

/* ------------------------------------------------------------------ along */

const SEA = { long: 0.8, v: 1.2 }
/** Painted waves on a loop of canvas, and two stagehands under the floor to turn it. */
const sea = contraption({
  name: 'the stage sea', scraps: 'both', on: ALONG, firm: true, weight: 1.4,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path().to(-0.3, 0).in(0, 0.04, 0.3 / SEA.v)
    path.to(n - 1, 0.04, SEA.v).in(n - 0.7, 0, 0.3 / SEA.v).to(...exitOf(on))
    return { path, s: null }
  },
  draw(l) {
    const { pal: p, n } = l
    rail(l, wire, [-0.5, 0], [-0.3, 0])
    rail(l, wire, [n - 0.7, 0], [n - 0.5, 0])
    waves(l, p.a, 0.08, -l.clock * 0.5)
    for (const x of [-0.3, n - 0.7]) line(l.g, p.ink, 0.06, [x, 0.1], [x, 0.47])
  },
  over(l) {
    const { g, pal: p, n } = l
    waves(l, p.ink, 0.2, SEA.v * (l.tau - 0.2 / 1.7) - 0.3)
    line(g, p.ink, 0.06, [-0.3, 0.47], [n - 0.7, 0.47])
  },
})
/** A row of curling crests, with a hollow at `x` and at every wave's length from it. */
function waves({ g, n }: Live, ink: string, y: number, x: number): void {
  g.save()
  g.beginPath()
  g.rect(-0.3, -0.4, n - 0.4, 0.88)
  g.clip()
  const w = SEA.long
  g.beginPath()
  let at = (((x % w) + w) % w) - 2 * w
  g.moveTo(at, 0.6)
  g.lineTo(at, y + 0.1)
  for (; at < n; at += w) {
    // Up the long back of it, over, and in under the lip.
    g.bezierCurveTo(at + 0.24 * w, y + 0.1, at + 0.36 * w, y - 0.14, at + 0.6 * w, y - 0.14)
    g.bezierCurveTo(at + 0.74 * w, y - 0.14, at + 0.8 * w, y - 0.04, at + 0.76 * w, y + 0.02)
    g.bezierCurveTo(at + 0.68 * w, y - 0.06, at + 0.62 * w, y + 0.1, at + w, y + 0.1)
  }
  g.lineTo(at, 0.6)
  g.closePath()
  paint(g, ink)
  g.restore()
}

const SAW = { cut: 0.56, part: 0.72, shut: 0.94, end: 1.02 }
/** Nobody has ever been hurt. Nobody has ever been able to say how it is done, either. */
const sawn = contraption<{ in: number; off: number }>({
  name: 'the box that is sawn in half', on: ALONG, weight: 1.8,
  clear: (on) => row(runOf(on), -1),
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path().to(-0.12, 0)
    const start = path.t
    path.hide(n - 0.8, 0, SAW.end)
    const off = path.t
    path.to(...exitOf(on))
    return { path, s: { in: start, off } }
  },
  draw(l, s) {
    const { g, pal: p, n } = l
    const m = (n - 1) / 2
    const t = l.since(s.in)
    rail(l, wire, [-0.5, 0], [-0.3, 0])
    rail(l, wire, [n - 0.7, 0], [n - 0.5, 0])
    floor(g, p, -0.42, n - 0.58)
    // He leans on it as he goes.
    const work = smooth(ramp01(t, 0, 0.08)) * (1 - smooth(ramp01(t, SAW.cut, SAW.cut + 0.2)))
    const push = work * Math.sin((t / SAW.cut) * TAU * 3)
    cutout(g, p, 1.24, { hip: [m - 0.12, -0.14], lean: 0.1 + 0.08 * push, hands: [[m + 0.22 + 0.14 * push, -0.55 + 0.18 * drop(t)], [m - 0.44, -0.36]], feet: [[m - 0.43, 0.42], [m - 0.26, 0.42]] }, (x, y, r) => {
      rect(g, x - r * 0.95, y - r * 2.9, r * 1.9, r * 2.2, p.ink)
      rect(g, x - r * 1.6, y - r * 0.95, r * 3.2, 0.05, p.ink)
      rect(g, x - r * 0.95, y - r * 1.4, r * 1.9, 0.045, p.c)
    })
  },
  over(l, s) {
    const { g, pal: p, n } = l
    const m = (n - 1) / 2
    const t = l.since(s.in)
    const wide = m + 0.32
    const gap = 0.13 * (smooth(ramp01(t, SAW.cut + 0.04, SAW.part)) - smooth(ramp01(t, SAW.part + 0.08, SAW.shut)))
    const down = drop(t)
    const work = smooth(ramp01(t, 0, 0.08)) * (1 - smooth(ramp01(t, SAW.cut, SAW.cut + 0.2)))
    const push = work * Math.sin((t / SAW.cut) * TAU * 3)
    // The saw goes down into the lid, and the front of the box is in front of it.
    frame(g, m + 0.14 * push, -0.54 + 0.18 * down, -0.12, () => {
      poly(g, [[0.2, -0.05], [-0.62, 0.05], [-0.62, 0.12], ...Array.from({ length: 17 }, (_, i): Pt => [-0.62 + i * 0.05, (i % 2 ? 0.17 : 0.12) + i * 0.002]), [0.2, 0.16]])
      paint(g, p.pale, p.ink, 0.034)
      round(g, p, 0.3, 0.05)
    })
    for (const d of [-1, 1]) frame(g, m + d * (gap + wide / 2), 0, 0, () => {
      for (const x of [wide / 2 - 0.12, 0.06 - wide / 2]) line(g, p.ink, 0.06, [d * x, 0.3], [d * x, 0.47])
      // Lap the two halves at rest so there is no hairline before the first cut.
      rect(g, -wide / 2 - (d > 0 ? 0.01 : 0), -0.33, wide + 0.01, 0.66, p.ink)
      star(g, 0, 0, 0.09, 0.21, 5, -Math.PI / 2)
      paint(g, p.c)
    })
    if (down > 0 && t < SAW.cut + 0.04) line(g, p.c, 0.02, [m, -0.33], [m, -0.33 + 0.66 * down])
  },
})
/** How far down the saw has got. */
const drop = (t: number): number => ramp01(t, 0.02, SAW.cut) * (1 - smooth(ramp01(t, SAW.cut + 0.06, SAW.cut + 0.4)))
/** Its handle. */
function round(g: G, p: Pal, x: number, y: number): void {
  oval(g, x, y, 0.12, 0.15)
  paint(g, null, p.ink, 0.075)
}

/** One side always wins, until the ball is off the rope; and then the other does. */
const tug = contraption<{ on: number; off: number; a: number; b: number }>({
  name: 'the tug of war', on: ['RRRR', 'RRRRR'], weight: 1.8,
  clear: (on) => row(runOf(on), -1),
  make(_rng, on) {
    const n = runOf(on)
    const [a, b] = [0.52, n - 1.52]
    const path = new Path().to(0.2, 0).to(a, 0, 0.9, 'out').wait(0.06)
    const start = path.t
    path.along((f) => [a + (b - a) * heave(f), 0], 0.5 + 0.22 * (b - a), 40)
    const off = path.t
    path.wait(0.05).to(b + 0.32, 0, 0.9, 'in').to(...exitOf(on))
    return { path, s: { on: start, off, a, b } }
  },
  draw(l, { on, off, a, b }) {
    const { g, pal: p, n } = l
    const t = l.since(on)
    const d = off - on
    const back = ramp01(t, d + 0.28, l.T - 0.04)
    const x = t < d ? a + (b - a) * heave(t / d) : b - (b - a) * heave(back)
    rail(l, wire, [-0.5, 0], [a - 0.05, 0])
    rail(l, wire, [b + 0.05, 0], [n - 0.5, 0])
    // Who is leaning on it, and who is being had.
    const pull = t < d ? Math.sin(Math.PI * Math.min(1, t / d)) : -Math.sin(Math.PI * back)
    const jerk = 0.12 * Math.abs(Math.sin((t < d ? t / d : back) * TAU))
    for (const s of [-1, 1] as const) {
      const own = s * pull
      const foot = s < 0 ? 0.04 : n - 1.04
      const lean = -0.3 - 0.32 * Math.max(0, own) + 0.2 * Math.max(0, -own) - jerk * Math.max(0, own)
      const hip: Pt = [foot + s * (0.07 + 0.07 * own), -0.52 + 0.06 * Math.max(0, own)]
      // Pull the rope in to the chest as the shoulders go back.
      const hand = hip[0] - s * (0.31 + 0.25 * Math.sin(lean))
      line(g, p.ink, 0.036, [hand + s * 0.18, -0.64], [hand, -0.66], [x, -0.6])
      cutout(g, p, 0.84, { hip, lean, face: -s as 1 | -1, hands: [[hand, -0.66], [hand + s * 0.13, -0.65]], feet: [[foot - s * 0.12, -0.2], [foot + s * 0.12, -0.2]] }, (hx, hy, r) => {
        if (s < 0) shape(g, p.ink, [hx - r * 1.2, hy - r * 0.5], [hx - r * 0.2, hy - r * 2.6], [hx + r * 1.2, hy - r * 0.5])
        else rect(g, hx - r, hy - r * 1.7, r * 2, r * 1.1, p.ink)
      })
    }
    const swing = t < d ? 0 : 0.06 * Math.sin((t - d) * 14) * (1 - back)
    for (const s of [-1, 1]) line(g, p.ink, 0.024, [x, -0.6], [x + s * 0.207 + swing, 0.1])
    shape(g, p.c, [x - 0.07, -0.6], [x + 0.07, -0.6], [x, -0.42])
    dot(g, x, -0.6, 0.055, p.ink)
    g.beginPath()
    g.arc(x + swing, 0, 0.23, 0.45, Math.PI - 0.45)
    paint(g, null, p.ink, 0.06)
  },
})
/** Two heaves and what is between them. */
const heave = (f: number): number => (f < 0.5 ? 0.45 * smooth(f * 2) : 0.45 + 0.55 * smooth(f * 2 - 1))

const BEATS = 0.62
/** He has counted a hundred and four bars' rest, and it is now. */
const drums = contraption<{ hits: number[] }>({
  name: 'the kettledrums', scraps: 'both', on: ALONG, weight: 1.6,
  clear: (on) => row(runOf(on), -1),
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path().to(-0.14, 0).to(0, 0, 1.4)
    const hits: number[] = []
    for (let i = 0; i < n; i++) {
      hits.push(path.t)
      path.in(i, 0.07, 0.05, 'out').in(i, 0, 0.05, 'in')
      if (i < n - 1) toss(path, i + 1, 0, BEATS - 0.1)
    }
    path.hop(n - 0.7, 0, 0.26, 0.09).to(...exitOf(on))
    return { path, s: { hits } }
  },
  draw(l, { hits }) {
    const { g, pal: p, n } = l
    rail(l, wire, [-0.5, 0], [-0.4, 0])
    rail(l, wire, [n - 0.6, 0], [n - 0.5, 0])
    // The left has the drums as far as the middle, and the right the rest. Each is over the next one before the ball is.
    const m = (n - 1) / 2
    const arm = (s: 1 | -1): { at: number; near: number; lift: number } => {
      const mine = hits.map((h, i) => ({ h, i })).filter(({ i }) => (s < 0 ? i <= m : i > m))
      const was = mine.reduce((a, b) => (l.since(b.h) < l.since(a.h) ? b : a))
      const next = mine.reduce((a, b) => (l.until(b.h) < l.until(a.h) ? b : a))
      const [q, u] = [l.since(was.h), l.until(next.h)]
      // It comes down beside the ball, on his side of it; and on the drum that is straight in front of him, on its own.
      const spot = (i: number) => (i === m ? 1 : -1)
      const f = smooth(ramp01(q, 0.14, q + u - 0.14))
      return { at: was.i + (next.i - was.i) * f, near: spot(was.i) + (spot(next.i) - spot(was.i)) * f, lift: q < 0.16 ? smooth(q / 0.16) : (Math.min(1, u / 0.14)) ** 0.7 }
    }
    const [left, right] = [arm(-1), arm(1)]
    const sway = 0.03 * (left.lift - right.lift)
    floor(g, p, -0.42, n - 0.58)
    // A tailcoat, and under the tails of it his legs.
    for (const s of [-1, 1]) line(g, p.ink, 0.08, [m + s * 0.05, 0.05], [m + s * 0.075, 0.42], [m + s * 0.12, 0.42])
    curve(g, [[m - 0.15 + sway, -0.39], [m + sway, -0.44], [m + 0.15 + sway, -0.39], [m + 0.13 + sway * 0.6, -0.2], [m + 0.09, -0.06], [m + 0.17, 0.2], [m, 0.1], [m - 0.17, 0.2], [m - 0.09, -0.06], [m - 0.13 + sway * 0.6, -0.2]], true)
    paint(g, p.ink)
    // He has to reach for the outer two of three. Of two, each is at his elbow, and he comes down on it over the ball.
    const [by, slant, long] = n > 2 ? [0.42, -0.33, 0.27] : [0.16, 0.37, 0.18]
    for (const [a, s] of [[left, -1], [right, 1]] as const) {
      const turn = slant * a.near + 0.9 * a.lift
      const hold: Pt = [a.at + s * a.near * by, -0.18 - 0.24 * a.lift]
      const tip: Pt = [hold[0] + s * 0.36 * Math.sin(turn), hold[1] + 0.36 * Math.cos(turn)]
      limb(g, [m + s * 0.13 + sway, -0.35], hold, long, long, s < 0 ? 1 : -1, p.ink, 0.08)
      line(g, p.ink, 0.034, hold, tip)
      dot(g, ...tip, 0.075, p.c, p.ink, 0.03)
    }
    const [x, y, r] = [m + 1.6 * sway, -0.58, 0.12]
    line(g, p.ink, 0.09, [m + sway, -0.4], [x, y])
    dot(g, x, y, r, p.ink)
    // His hair is what one watches.
    const up = 0.5 * (1 - Math.min(left.lift, right.lift))
    for (let i = 0; i < 7; i++) { const a = -Math.PI + 0.1 + i * 0.49; shape(g, p.ink, [x + Math.cos(a - 0.3) * r * 0.8, y + Math.sin(a - 0.3) * r * 0.8], [x + Math.cos(a) * r * (1.8 + up), y + Math.sin(a) * r * (1.8 + up)], [x + Math.cos(a + 0.3) * r * 0.8, y + Math.sin(a + 0.3) * r * 0.8]) }
  },
  over(l, { hits }) {
    const { g, pal: p } = l
    hits.forEach((h, i) => {
      const q = l.since(h)
      const dent = q < 0.1 ? 0.07 * Math.sin((q / 0.1) * Math.PI) : 0.03 * wobble(q - 0.1, 0.5, 4)
      frame(g, i, 0, 0, () => {
        for (const s of [-1, 1]) line(g, p.ink, 0.045, [s * 0.16, 0.34], [s * 0.24, 0.46])
        g.beginPath()
        g.moveTo(-0.38, 0.22)
        g.quadraticCurveTo(0, 0.22 + 2 * dent, 0.38, 0.22)
        g.bezierCurveTo(0.36, 0.34, 0.16, 0.39, 0, 0.39)
        g.bezierCurveTo(-0.16, 0.39, -0.36, 0.34, -0.38, 0.22)
        paint(g, p.ink, p.ink, 0.04)
        line(g, p.c, 0.034, [-0.32, 0.3], [0.32, 0.3])
      })
    })
  },
})

/* ------------------------------------------------------------------ up a step */

/** All knees and elbows, and the best left foot in the company. */
const marionette = contraption<{ kick: number }>({
  name: 'the marionette', on: ['RRUR', 'RRURR'], weight: 2,
  clear: corners,
  make(_rng, on) {
    const path = new Path().to(0.7, 0)
    const at = path.t
    toss(path, 1.24, -1, 0.56).hop(1.42, -1, 0.12, 0.02).to(...exitOf(on))
    return { path, s: { kick: at } }
  },
  draw(l, s) {
    const { g, pal: p } = l
    const end = l.at(1e9).x
    line(g, p.ink, 0.06, [-0.5, 0.16], [-0.5, 0.22], [0.86, 0.22])
    rail(l, wire, [1.04, -1], [end, -1])
    const t = l.since(s.kick)
    // What is wound up goes into the kick.
    const wind = t < 0.1 ? 1 - smooth(t / 0.1) : smooth(1 - ramp01(l.until(s.kick), 0.05, 0.36))
    const strike = l.until(s.kick) < 0.05 ? 1 - l.until(s.kick) / 0.05 : 0
    // The foot goes back, through the ball and up, and hangs about after.
    const foot = t < l.T / 2 ? posed(t, [[0, 0.44, 0.06], [0.1, 0.62, -0.18], [0.34, 0.5, -0.02], [0.6, 0.3, 0.17]]) : [0.3 - 0.36 * wind + 0.5 * strike, 0.17 - 0.12 * wind + 0.01 * strike]
    const swing = wobble(t, 1.2, 2.5)
    const up = 0.07 * kick(t, 0.1, 0.5)
    const hip: Pt = [0.22 + 0.03 * swing, -0.3 - up]
    const hands: [Pt, Pt] = [[0.46 + 0.08 * swing, -0.5 - 0.12 * wind], [-0.04 + 0.1 * swing, -0.46 + 0.1 * swing]]
    const bar = (x: number): Pt => [0.22 + x, -1.36 - 0.5 * up + x * (0.24 * swing - 0.16 * wind)]
    const knee = elbow(hip, foot as Pt, 0.94 * 0.26, 0.94 * 0.26, -1)
    line(g, p.ink, 0.02, bar(0), [0.22, -0.8 - up])
    line(g, p.ink, 0.02, bar(0.32), hands[0])
    line(g, p.ink, 0.02, bar(-0.32), hands[1])
    line(g, p.ink, 0.02, bar(0.2), knee)
    line(g, p.ink, 0.06, bar(-0.36), bar(0.36))
    cutout(g, p, 0.94, { hip, lean: 0.08 - 0.12 * wind, hands, feet: [foot as Pt, [0.2, 0.17 - up]] }, (x, y, r) => {
      shape(g, p.ink, [x - r * 1.1, y - r * 0.4], [x - r * 1.5, y - r * 2.4], [x + r * 1.1, y - r * 0.5])
      shape(g, p.ink, [x + r * 0.7, y - r * 0.3], [x + r * 2.1, y + r * 0.1], [x + r * 0.7, y + r * 0.4])
    })
    dot(g, hip[0] + 0.01, hip[1] - 0.14, 0.03, p.c)
  },
})

const HAT = { in: 0.24, wait: 0.12, rise: 0.4 }
/** It was expecting somebody's rabbit. So was the rabbit. */
const hat = contraption<{ x: number; on: number; up: number; off: number }>({
  name: 'the rabbit out of the hat', scraps: 'both', on: UP, weight: 1.6,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().to(x - 0.4, 0)
    const start = path.t
    path.hop(x, 0.26, HAT.in, 0.34).wait(HAT.wait)
    const up = path.t
    path.along((f) => [x, 0.26 - 1.26 * spring(f)], HAT.rise, 26)
    const off = path.t
    path.to(x + 0.34, -1, 1.1, 'in').to(...exitOf(on))
    return { path, s: { x, on: start, up, off } }
  },
  draw(l, { x, on, up, off }) {
    const { g, pal: p } = l
    rail(l, wire, [-0.5, 0], [x - 0.42, 0])
    rail(l, wire, [x + 0.42, -1], [l.at(1e9).x, -1])
    // It stands on a shelf off the end of the track.
    line(g, p.ink, 0.06, [x - 0.47, 0.15], [x - 0.47, 0.49], [x + 0.34, 0.49])
    if (coming(l, on)) topper(l, x, on)
    const t = l.since(up)
    const y = rabbitAt(l, up, off)
    const d = off - up
    if (y >= 0.26) return
    g.save()
    g.beginPath()
    g.rect(x - 0.5, -1.5, 1, 1.5)
    g.clip()
    frame(g, x, y, 0, () => {
      // One ear goes down to let it by.
      const flop = smooth(ramp01(t, d - 0.04, d + 0.1)) * (1 - smooth(ramp01(t, d + 0.36, d + 0.5)))
      for (const s of [-1, 1]) frame(g, s * 0.14, 0.26, s * (0.34 + (s > 0 ? 1.25 * flop : 0)), () => {
        if (s > 0) g.scale(1, 1 - 0.59 * Math.sin(flop * Math.PI / 2))
        oval(g, 0, -0.24, 0.085, 0.28)
        paint(g, p.ink)
        oval(g, 0, -0.24, 0.035, 0.19)
        paint(g, p.a)
      })
      curve(g, [[-0.2, 0.24], [0.2, 0.24], [0.25, 0.4], [0.18, 0.56], [0.24, 0.8], [0.27, 1.3], [-0.27, 1.3], [-0.24, 0.8], [-0.18, 0.56], [-0.25, 0.4]], true)
      paint(g, p.ink)
      for (const s of [-1, 1]) dot(g, s * 0.1, 0.38, 0.036, p.c)
      shape(g, p.c, [-0.035, 0.46], [0.035, 0.46], [0, 0.5])
      const [px, py] = paw(y)
      for (const s of [-1, 1]) line(g, p.ink, 0.1, [s * 0.16, 0.66], [s * px, py - y])
    })
    g.restore()
  },
  over(l, { x, on, up, off }) {
    const { g, pal: p } = l
    if (coming(l, on)) return
    topper(l, x, on)
    const [px, py] = paw(rabbitAt(l, up, off))
    if (py < 0.1) for (const s of [-1, 1]) {
      oval(g, x + s * px, py, 0.075, 0.06)
      paint(g, p.ink)
      for (const e of [-0.022, 0.022]) line(g, p.c, 0.014, [x + s * px + e, py + 0.015], [x + s * px + e, py + 0.045])
    }
  },
})
/** Where the top of the rabbit is; and where its paws are, which come up after it and get a hold of the brim. */
function rabbitAt(l: Live, up: number, off: number): number {
  const [t, d] = [l.since(up), off - up]
  return t < d ? 0.26 - 1.26 * spring(t / d) : -1 + 1.26 * smooth(ramp01(t, d + 0.28, d + 0.56))
}
const paw = (y: number): Pt => { const k = smooth(ramp01(-y, 0.35, 0.8)); return [0.2 + 0.11 * k, 0.25 - 0.23 * k] }
/** The ball comes to the hat in front of it, and goes down inside. */
const coming = (l: Live, on: number): boolean => l.until(on) < 0.2 || l.since(on) < HAT.in * 0.36
function topper(l: Live, x: number, on: number): void {
  const { g, pal: p } = l
  frame(g, x, 0.48, 0.05 * wobble(l.since(on + HAT.in), 0.5, 3), () => {
    shape(g, p.ink, [-0.29, 0], [0.29, 0], [0.34, -0.42], [-0.34, -0.42])
    shape(g, p.c, [-0.325, -0.3], [0.325, -0.3], [0.334, -0.36], [-0.334, -0.36])
    oval(g, 0, -0.43, 0.41, 0.06)
    paint(g, p.ink)
  })
}
/** Up, a little past, and back. */
const spring = (f: number): number => smooth(Math.min(1, f / 0.72)) * (1 + 0.07 * Math.sin(Math.PI * ramp01(f, 0.55, 1)))

/* ------------------------------------------------------------------ down a step */

const LOOK = { first: 0.3, second: 0.52 }
/** It has looked at the ball, and at you, and at the ball. */
const cat = contraption<{ on: number; off: number }>({
  name: 'the black cat', on: ['RRDR', 'RRDRR'], weight: 2,
  clear: corners,
  make(_rng, on) {
    const path = new Path().to(0.3, 0).to(0.56, 0, 0.85, 'out')
    const start = path.t
    path.wait(LOOK.first).in(0.62, 0, 0.08, 'out').wait(LOOK.second - LOOK.first - 0.08)
    const off = path.t
    path.hop(1.08, 1, 0.5, 0.2).hop(1.3, 1, 0.16, 0.04).to(...exitOf(on))
    return { path, s: { on: start, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p, clock } = l
    rail(l, wire, [-0.5, 0], [0.68, 0])
    rail(l, wire, [0.9, 1], [l.at(1e9).x, 1])
    const t = l.since(on)
    const d = off - on
    const down = smooth(ramp01(t, -0.1, 0.12)) * (1 - smooth(ramp01(t, d + 0.5, d + 0.85)))
    frame(g, -0.02, -0.2, 0, () => {
      // Its tail is over the edge, and has a mind of its own.
      const w = 0.09 * Math.sin(clock * 2.4)
      curve(g, [[-0.16, -0.06], [-0.34, 0], [-0.36, 0.24], [-0.3 + w, 0.42], [-0.18 + w * 1.6, 0.5]])
      paint(g, null, p.ink, 0.085)
      const [lx, ly] = leaning(t, d)
      curve(g, [[-0.3, 0.02], [-0.32, -0.22], [-0.12 + lx * 0.5, -0.44 + ly * 0.5], [0.08 + lx, -0.54 + ly], [0.2 + lx, -0.4 + ly], [0.2 + lx * 0.4, -0.1], [0.28, 0.02]], true)
      paint(g, p.ink)
      const nod = 0.2 + 0.42 * down
      frame(g, 0.16 + lx, -0.58 + ly, nod, () => {
        oval(g, 0.03, 0, 0.17, 0.145)
        paint(g, p.ink)
        for (const s of [-1, 1]) shape(g, p.ink, [0.03 + s * 0.15, -0.03], [0.03 + s * 0.12, -0.25], [0.03 + s * 0.02, -0.12])
        for (const s of [-1, 1]) { oval(g, 0.055 + s * 0.065, -0.01, 0.032, 0.042); paint(g, p.c); line(g, p.ink, 0.016, [0.06 + s * 0.065, -0.045], [0.06 + s * 0.065, 0.025]) }
      })
    })
  },
  over(l, { on, off }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const d = off - on
    const [x, y] = posed(t < d + 0.7 ? t : 9, [[0.04, 0.16, -0.2], [0.2, 0.3, -0.42], [LOOK.first + 0.02, 0.36, -0.04], [LOOK.first + 0.12, 0.34, -0.36], [d - 0.02, 0.4, -0.04], [d + 0.09, 0.66, -0.02], [d + 0.34, 0.4, -0.3], [d + 0.6, 0.16, -0.2], [9, 0.16, -0.2]])
    const [lx, ly] = leaning(t, d)
    const from: Pt = [0.1 + lx, -0.52 + ly]
    curve(g, [from, elbow(from, [x, y], 0.22, 0.36, 1), [x, y]])
    paint(g, null, p.ink, 0.11)
    dot(g, x + 0.01, y, 0.068, p.ink)
  },
})

/** How far out over the edge her shoulders are: a little for a pat, and as far as they go for the last one. */
function leaning(t: number, d: number): Pt {
  const [k] = posed(t < d + 0.7 ? t : 9, [[0.04, 0], [LOOK.first + 0.02, 0.45], [d - 0.12, 0.3], [d - 0.02, 0.5], [d + 0.09, 1], [d + 0.6, 0], [9, 0]])
  return [0.17 * k, 0.09 * k]
}

/* ------------------------------------------------------------------ straight up */

const CHARM = { rise: 0.74 }
/** It is only a rope. It does it for him and for nobody else. */
const rope = contraption<{ on: number; off: number; top: number }>({
  name: 'the rope trick', on: ['UUU'], weight: 1.6,
  clear: (on) => Array.from({ length: runOf(on) }, (_, i): Pt => [1, -i]),
  make(_rng, on) {
    const n = runOf(on)
    const top = 0.72 - n
    const path = new Path(0, 0.5).to(0, 0.24, 1.2, 'out').wait(0.1)
    const start = path.t
    path.along((f) => [ropeAt(1, f, 0.24 + (top - 0.24) * f), 0.24 + (top - 0.24) * smooth(f)], CHARM.rise, 30)
    const off = path.t
    path.to(...exitOf(on))
    return { path, s: { on: start, off, top } }
  },
  draw(l, { on, off, top }) {
    const { g, pal: p, clock } = l
    const t = l.since(on)
    const d = off - on
    const f = t < d ? smooth(t / d) : 1 - smooth(ramp01(t, d + 0.06, d + 0.44))
    const y = 0.24 + (top - 0.24) * f + BALL
    if (f > 0.02) {
      const loose = t < d ? 1 : 1 + 2.4 * Math.sin(Math.PI * ramp01(t, d + 0.06, d + 0.44))
      const pts = Array.from({ length: 15 }, (_, i): Pt => { const q = i / 14; return [q === 0 ? ropeAt(1, t < d ? t / d : 1, 0) : loose * ropeAt(1 - q, t < d ? t / d : 1, 0) + 0.05 * loose * Math.sin(q * 9 - clock * 8) * q * (1 - q) * 4, y + 0.05 + (0.3 - y) * q] })
      curve(g, pts)
      paint(g, null, p.ink, 0.12)
      curve(g, pts)
      g.save()
      stripe(g, p.c, 0.06, 0.09, 0.07)
      g.restore()
      // A turn of it at the end, for something to sit on.
      oval(g, pts[0][0], y + 0.02, 0.15, 0.05)
      paint(g, p.c, p.ink, 0.045)
    }
    const nod = 0.05 * Math.sin(clock * 5)
    // He sits on his heels and blows at it.
    floor(g, p, -0.42, 1.42)
    curve(g, [[0.78, 0.47], [0.76, 0.38], [0.96, 0.28], [1.2, 0.28], [1.38, 0.4], [1.36, 0.47]], true)
    paint(g, p.ink)
    frame(g, 1.1, 0.36, -0.1 + nod, () => {
      shape(g, p.ink, [-0.12, 0], [0.12, 0], [0.08, -0.34], [-0.1, -0.34])
      line(g, p.ink, 0.075, [-0.02, -0.32], [-0.05, -0.46])
      dot(g, -0.06, -0.48, 0.09, p.ink)
      oval(g, -0.04, -0.56, 0.135, 0.075, 0.12)
      paint(g, p.ink)
      dot(g, -0.11, -0.565, 0.03, p.c)
      dot(g, -0.1, -0.475, 0.017, p.c)
      line(g, p.ink, 0.045, [-0.12, -0.44], [-0.52, -0.2])
      dot(g, -0.3, -0.33, 0.062, p.ink)
      shape(g, p.ink, [-0.46, -0.27], [-0.6, -0.2], [-0.53, -0.1])
      line(g, p.ink, 0.06, [-0.04, -0.28], [-0.14, -0.12], [-0.28, -0.32])
      line(g, p.ink, 0.06, [-0.04, -0.28], [-0.22, -0.1], [-0.4, -0.26])
    })
  },
  over(l) {
    const { g, pal: p } = l
    curve(g, [[-0.27, 0.12], [-0.35, 0.3], [-0.25, 0.48], [0.25, 0.48], [0.35, 0.3], [0.27, 0.12]], true)
    paint(g, p.ink)
    for (const y of [0.22, 0.34]) line(g, p.c, 0.026, [-0.24, y], [0.24, y])
    line(g, p.ink, 0.08, [-0.3, 0.12], [0.3, 0.12])
  },
})
/** How far off straight the rope is, `q` of the way up it. */
const ropeAt = (q: number, f: number, _y: number): number => 0.1 * Math.sin(f * TAU * 1.5) * Math.sin(Math.PI * f) * q

/** That is his three wishes. He is starting to think that nobody has read the lamp. */
const genie = contraption<{ on: number; off: number; top: number }>({
  name: 'the genie', on: ['UUU'], weight: 1.4,
  clear: (on) => Array.from({ length: runOf(on) }, (_, i): Pt => [1, -i]),
  make(_rng, on) {
    const n = runOf(on)
    const top = 0.7 - n
    const path = new Path(0, 0.5).to(0, 0.1, 1.3, 'out')
    const start = path.t
    path.along((f) => [0.1 * Math.sin(f * TAU) * Math.sin(Math.PI * f), 0.1 + (top - 0.1) * smooth(f)], 0.74, 34)
    const off = path.t
    path.to(...exitOf(on), 1.5)
    return { path, s: { on: start, off, top } }
  },
  draw(l, { on, off, top }) {
    const { g, pal: p, clock } = l
    const t = l.since(on)
    const d = off - on
    const f = t < d ? smooth(t / d) : 1 - smooth(ramp01(t, d + 0.04, Math.min(l.T - 0.32, d + 0.6)))
    // He goes back in by the side, out of the way of the next one.
    const x = t < d ? l.at(on + t).x : 0.32 * Math.sin(Math.PI * f) * (1 - f)
    const y = 0.1 + (top - 0.1) * f + BALL
    const s = Math.min(1, 0.26 + 1.1 * (0.3 - y))
    const chest: Pt = [x, y + 0.64 * s]
    // Out of the spout, round, and up into him, as far as his shoulders: he is all one piece.
    const by = (q: number): Pt => {
      const [a, b, c, e]: Pt[] = [[0.56, 0.2], [0.24, 0.46], [chest[0], Math.min(0.46, chest[1] + 0.5)], chest]
      const u = 1 - q
      const mix = (i: 0 | 1) => u * u * u * a[i] + 3 * u * u * q * b[i] + 3 * u * q * q * c[i] + q * q * q * e[i]
      return [mix(0) + 0.05 * Math.sin(q * 8 - clock * 6) * q * u * u * 6 * s, mix(1)]
    }
    taper(g, by, (q) => 0.05 + (0.2 * q + 0.15 * smooth(ramp01(q, 0.6, 1))) * s, 30)
    paint(g, p.ink)
    dot(g, ...by(0), 0.025, p.ink)
    dot(g, ...chest, 0.025 + 0.175 * s, p.ink)
    frame(g, x, y, 0, () => {
      curve(g, [[-0.27, 0.46], [0, 0.43], [0.27, 0.46], [0.21, 0.6], [0, 0.72], [-0.21, 0.6]], true)
      paint(g, p.ink)
      // Both hands flat under it, over his head.
      for (const d of [-1, 1]) { line(g, p.ink, 0.1, [d * 0.23, 0.48], [d * 0.36, 0.24], [d * 0.15, 0.06]); line(g, p.ink, 0.07, [d * 0.22, 0.05], [d * 0.05, 0.05]) }
      dot(g, 0, 0.32, 0.115, p.ink)
      oval(g, 0, 0.22, 0.15, 0.075)
      paint(g, p.c, p.ink, 0.03)
      for (const d of [-1, 1]) dot(g, d * 0.045, 0.325, 0.02, p.c)
      shape(g, p.ink, [-0.05, 0.4], [0.05, 0.4], [0, 0.54])
    }, s)
    floor(g, p, 0.18, 1.42)
    frame(g, 1, 0.3, 0, () => {
      curve(g, [[-0.44, -0.12], [-0.3, 0.06], [-0.12, -0.07], [0.12, -0.07], [0.26, 0], [0.14, 0.12], [-0.16, 0.12], [-0.34, 0.09]], true)
      paint(g, p.ink)
      shape(g, p.ink, [-0.12, 0.1], [0.12, 0.1], [0.17, 0.18], [-0.17, 0.18])
      shape(g, p.ink, [-0.1, -0.06], [0.1, -0.06], [0, -0.17])
      dot(g, 0, -0.17, 0.035, p.c)
      oval(g, 0.28, 0.02, 0.1, 0.09)
      paint(g, null, p.ink, 0.045)
    })
  },
})

/* ------------------------------------------------------------------ straight down */

const COIL = { r: 0.36, pitch: 0.66, v: 1.35 }
const wound = (y: number, t: number): number => (TAU * (y + 0.5)) / COIL.pitch - (TAU * t) / 2
/** Cut round and round from the outside of a sheet to the middle, and hung up where it is warm. */
const spiral = contraption<{ n: number }>({
  name: 'the paper spiral', on: ['DDD', 'DDDD'], firm: true, weight: 1.4,
  make(_rng, on) {
    const n = runOf(on)
    const dur = n / COIL.v
    const path = new Path(0, -0.5).along((f) => {
      const y = n * f - 0.5
      return [0.22 * Math.cos(wound(y + BALL, f * dur)) * smooth(ramp01(y, -0.5, -0.12)) * smooth(ramp01(n - 0.5 - y, 0, 0.38)), y]
    }, dur, n * 22)
    return { path, s: { n } }
  },
  draw(l, { n }) {
    const { g, pal: p } = l
    // With no track over it, it hangs from a bar.
    if (l.first) line(g, p.ink, 0.07, [-0.2, -0.46], [0.2, -0.46])
    // The back of the strip has an edge to it, as the track has: half of what it goes past is the colour of it.
    ribbon(l, n, -1, p.ink, 0.085)
    ribbon(l, n, -1, p.a, 0.04)
    line(g, p.ink, 0.024, [0, -0.47], [0, n - 0.53])
  },
  over(l, { n }) { ribbon(l, n, 1, l.pal.ink, 0.085) },
})
/** The half of the turns that are on one side of the string. The strip is wound in to the string at both ends. */
function ribbon(l: Live, n: number, side: 1 | -1, ink: string, lw: number): void {
  const { g } = l
  const [top, foot] = [-0.4, n - 0.6]
  let on: Pt[] = []
  const lay = () => { if (on.length > 1) line(g, ink, lw, ...on); on = [] }
  const steps = n * 60
  for (let i = 0; i <= steps; i++) {
    const y = top + ((foot - top) * i) / steps
    const a = wound(y, l.tau)
    // A little of each half goes on round behind the other.
    if (Math.sin(a) * side >= -0.12) on.push([COIL.r * Math.cos(a) * smooth(ramp01(Math.min(y - top, foot - y), 0, COIL.pitch * 0.3)), y + 0.06 * Math.sin(a)])
    else lay()
  }
  lay()
}

/** Let down on two cords out of the flies, and hauled up again before anybody sees the cords. */
const moon = contraption<{ on: number; off: number; foot: number }>({
  name: 'the paper moon', on: ['DDD'], weight: 1.4,
  spills: () => [[-1, 0], [0, 2]],
  make(_rng, on) {
    const n = runOf(on)
    const foot = n - 0.72
    const path = new Path(0, -0.5).to(0, -0.12, 1.7).in(0, -0.06, 0.06)
    const start = path.t
    path.along((f) => [0.07 * Math.sin(f * TAU) * Math.sin(Math.PI * f), -0.06 + (foot + 0.06) * smooth(f)], 0.86, 30)
    const off = path.t
    path.to(0, n - 0.5, 1.5)
    return { path, s: { on: start, off, foot } }
  },
  draw(l, { on, off, foot }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const d = off - on
    const y = t < d ? l.at(on + t).y : foot - (foot + 0.06) * smooth(ramp01(t, d + 0.12, l.T - 0.2))
    const x = t < d ? l.at(on + t).x : 0.05 * wobble(t - d, 0.8, 1.5)
    line(g, p.ink, 0.07, [-0.45, -0.46], [0.45, -0.46])
    // One cord is let go, and it turns right over on the other, and is drawn up level again on its way.
    const tip = 1.5 * (smooth(ramp01(t, d - 0.05, d + 0.12)) - smooth(ramp01(t, d + 0.2, Math.min(d + 0.55, l.T - 0.1))))
    const [hang, slack]: Pt[] = [[x - 0.39, y - 0.06], [x - 0.39 + 0.78 * Math.cos(tip), y - 0.06 + 0.78 * Math.sin(tip)]]
    line(g, p.ink, 0.022, [-0.39, -0.46], hang)
    line(g, p.ink, 0.022, [0.39, -0.46], slack)
    frame(g, ...hang, tip, () => {
      g.translate(0.39, 0.06)
      g.beginPath()
      g.arc(0, -0.03, 0.41, -0.05, Math.PI + 0.05)
      g.arc(0, -0.17, 0.386, Math.PI - 0.26, 0.26, true)
      g.closePath()
      paint(g, p.pale, p.ink, 0.045)
      // Asleep.
      for (const [ex, ey, r] of [[-0.09, 0.245, 0.03], [0.09, 0.245, 0.03], [0, 0.285, 0.036]]) {
        g.beginPath()
        g.arc(ex, ey, r, 0.2, Math.PI - 0.2)
        paint(g, null, p.ink, 0.02)
      }
    })
  },
})

/** Where the bat is. She lets go over the far ledge, and the puppeteer draws her back high. */
function courier(l: Live, catchAt: number): { t: number; x: number; y: number } {
  const t = l.since(catchAt)
  const f = ramp01(t, 1.04, 2)
  const { x, y } = t < 1.04 ? l.at(catchAt + t) : {
    x: 2.94 + 0.16 * Math.sin(Math.PI * f) - 2.06 * smooth(f),
    y: -1.04 * (1 - smooth(f)) - 0.65 * Math.sin(Math.PI * f) ** 2,
  }
  return { t, x, y }
}

export const shadow: Realm = {
  id: 'shadow', school: 'Paper shadow theatre',
  names: [['Lantern', 'Moonlit', 'Velvet', 'Lone', 'Scarlet'], ['Pageant', 'Castle', 'Theatre', 'Flight', 'Parade']],
  pals: [
    { ground: '#bd3633', ink: '#23121e', a: '#8d2430', b: '#ee5835', c: '#ffad55', d: '#5a1c28', pale: '#fff1b6' },
    { ground: '#903851', ink: '#200e21', a: '#692041', b: '#ce3b57', c: '#ff8b69', d: '#521c3a', pale: '#fff1df' },
    { ground: '#d96928', ink: '#291320', a: '#963725', b: '#ea762a', c: '#ffbf48', d: '#632623', pale: '#fff4b9' },
  ],
  ring: { fill: '#23121e', ink: '#ffb34e', lw: 0.028, bead: '#ffb34e', n: 9 },
  ball: (g, b, p) => flat(g, b, p.pale, 0.03, sliver('#fff2b2')),
  track: track(wire),
  ground(g, p, rng) {
    g.fillStyle = wash(g, 0, 6, p.a, p.b, p.c, p.pale)
    g.fillRect(0, 0, W, H)
    dot(g, 5.9, 2.7, 1.68, p.pale)
    for (let i = 0; i < 3; i++) {
      const y = 4 + i * 1.08
      curve(g, [[-1, y], [1, y - rng.next()], [4, y + rng.next()], [7, y - rng.next()], [10, y], [10, 8], [-1, 8]], true)
      paint(g, [p.b, p.a, p.d][i])
    }
    for (const d of [-1, 1]) frame(g, d > 0 ? 0 : W, 0, 0, () => {
      for (let i = 0; i < 5; i++) {
        const w = 2.6 - i * 0.54
        g.beginPath()
        g.moveTo(0, 0)
        g.lineTo(w, 0)
        g.bezierCurveTo(w, 1.8, 0.31, 2.9, 0.24, 3.85)
        g.lineTo(0.73, 7)
        g.lineTo(0, 7)
        paint(g, i % 2 ? p.a : p.d)
      }
    }, d, 1)
  },
  kit: [
    contraption({
      name: 'the night courier', big: true, firm: true, on: ['RRRRRR'],
      clear: (on) => stage(on, -2, 0),
      make() {
        const path = new Path().to(0.88, 0, 2)
        const catchAt = path.t
        const flight = even([[0.88, 0], [1.38, -1.06], [2.16, -1.26], [2.94, -1.04]])
        path.along((f) => flight(f * f * (2 - f)), 1.04, 40)
        path.hop(3.91, 0, 0.47, 0.21).hop(4.24, 0, 0.21, 0.11).to(4.5, 0)
        return { path, s: catchAt }
      },
      draw(l, catchAt) {
        const { g, pal: p } = l
        rail(l, wire, [-0.5, 0], [0.88, 0])
        rail(l, wire, [3.72, 0], [4.5, 0])
        const { t, x, y } = courier(l, catchAt)
        line(g, p.ink, 0.067, [0.1, -2.39], [3.9, -2.39])
        for (const d of [-1, 1]) {
          const hook = x + d * 0.52
          line(g, p.ink, 0.025, [x + d * 0.21, y], [hook, -2.39])
          dot(g, hook, -2.39, 0.068, p.c, p.ink)
        }
        bat(g, p, x, y, TAU * 2 * t + 0.4)
      },
      over(l, catchAt) {
        const { g, pal: p } = l
        const { t, x, y } = courier(l, catchAt)
        // A foot on each side of it, till she lets go.
        if (t > 1.04) return
        const open = 1 - smooth(ramp01(t, 0, 0.08)) + smooth(ramp01(t, 0.96, 1.04))
        for (const d of [-1, 1]) frame(g, x + d * 0.08 * open, y, d * -(0.95 + 0.5 * open), () => {
          const r = 0.12 + 0.13 * open
          for (const e of [-1, 0, 1]) line(g, p.ink, 0.042, [e * 0.02, 0.27], [e * 0.085, 0.19 + (r - 0.12)], [e * 0.07, r])
        })
      },
    }),
    stilts,
    giant,
    juggler,
    sea,
    sawn,
    tug,
    drums,
    marionette,
    hat,
    contraption({
      name: 'the trapdoor', scraps: 'in', on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      make(_rng, on) {
        const x = on.indexOf('D') - 1
        const path = new Path().stop(x, 0)
        const open = path.t
        path.wait(0.09).in(x, 1, 0.43, 'in').hop(x + 0.31, 1, 0.21, 0.11).to(...exitOf(on))
        return { path, s: { x, open, end: exitOf(on)[0] } }
      },
      draw(l, { x, open, end }) {
        const { g, pal: p } = l
        rail(l, wire, [-0.5, 0], [x - 0.37, 0])
        rail(l, wire, [x - 0.17, 1], [end, 1])
        const t = l.since(open)
        const turn = smooth(ramp01(t, 0, 0.22)) - smooth(ramp01(t, 0.58, 1.09))
        frame(g, x - 0.37, 0.19, turn * 1.54, () => rect(g, 0, 0, 0.72, 0.072, p.ink))
        dot(g, x - 0.37, 0.19, 0.079, p.c, p.ink)
        // The floor goes on across the way, on a post, with a catch for it to shut on.
        line(g, p.ink, 0.06, [x + 0.45, 0.22], [x + 0.45, 0.83])
        rect(g, x + 0.34, 0.19, 0.16, 0.072, p.ink)
        dot(g, x + 0.4, 0.19, 0.045, p.c, p.ink)
      },
    }),
    cat,
    rope,
    genie,
    spiral,
    moon,
  ],
  props: [
    { w: 1, h: 2, max: 1, rows: [3, 5], draw(g, p) {
      for (let i = 0; i < 6; i++) shape(g, p.ink, [0.18, 1.82 - i * 0.162], [0.5, 1.06 - i * 0.153], [0.82, 1.82 - i * 0.162])
      rect(g, 0.446, 1.75, 0.108, 0.22, p.ink)
    }, live(g, p, t) {
      if (Math.sin(t * 1.46) < 0.95) for (const d of [-1, 1]) dot(g, 0.5 + d * 0.105, 1.46, 0.04, p.c)
    } },
    { w: 2, h: 1, max: 1, rows: [4, 6], draw(g, p) {
      for (let i = 0; i < 10; i++) { rect(g, 0.29 + i * 0.153, 0.53, 0.036, 0.44, p.ink); dot(g, 0.308 + i * 0.153, 0.49, 0.057, p.ink) }
      rect(g, 0.19, 0.655, 1.62, 0.054, p.ink)
    } },
    { w: 1, h: 1, max: 1, draw(g, p) {
      for (const d of [-1, 1]) shape(g, p.ink, [0.5, 0.51], [0.5 + d * 0.312, 0.27], [0.5 + d * 0.248, 0.68])
      dot(g, 0.5, 0.674, 0.296, p.ink)
      for (const d of [-1, 1]) { oval(g, 0.5 + d * 0.12, 0.626, 0.075, 0.035, -0.36 * d); paint(g, p.c) }
    } },
    { w: 2, h: 2, max: 1, rows: [3, 5], draw(g, p) { for (let i = 0; i < 3; i++) turret(g, p, 0.514 + i * 0.486, 1.97, 0.495, 0.7 + 0.44 * (i % 2), i) } },
    { w: 2, h: 1, rows: [0, 3], of: 'night courier', draw() {}, live(g, p, t) { frame(g, 1, 0.65, 0, () => bat(g, p, 0, 0, t * 6), 0.44) } },
  ],
}
