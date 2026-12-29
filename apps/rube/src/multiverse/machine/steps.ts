import { BALL, TAU, contraption, curve, disc, elbow, exitOf, frame, kick, line, oval, paint, Path, poly, ramp01, rect, round, runOf, say, smooth, V, wobble, type Contraption, type G, type Live, type Pal, type Pt } from '../kit'
import { star } from '../figures'
import { LW, night, only, turned } from './great'

/**
 * One step up and one step down, for each of Machine's own worlds, whose pieces mostly want more room than that; and two
 * for a level bit of the arcade, which is a crowded place and should look it.
 */

const lerp = (a: number, b: number, f: number): number => a + (b - a) * f
const shelf = (g: G, p: Pal, x0: number, x1: number, y = 0) => line(g, p.ink, LW(p), [x0, y + BALL], [x1, y + BALL])
const UPS = ['RUR', 'RURR', 'RRUR', 'RRURR']
const DOWNS = ['RDR', 'RDRR', 'RRDR', 'RRDRR']
const at0 = (on: string): number => (on.startsWith('RR') ? 1 : 0)

/* ------------------------------------------------------------------ the workshop */

/** Where the bar of it is hinged, and how long that is; and where a mouse's nose is, from between its feet. */
const [HINGE, BAR, NOSE]: [Pt, number, Pt] = [[0.08, 0.17], 0.42, [0.31, -0.14]]
/** Set by the only one in the building who knows how, and has a use for it. */
export const mousetrap: Contraption = contraption<{ snap: number; cx: number }>({
  name: 'the mousetrap',
  weight: 4,
  on: UPS,
  clear: (on) => (at0(on) ? [[0, -1], [2, 0]] : [[1, 0]]),
  make(_rng, on) {
    const cx = at0(on)
    const p = new Path().to(cx - 0.22, -0.02).wait(0.08)
    const snap = p.t
    p.hop(cx + 0.38, -1, 0.42, 0.3).to(...exitOf(on))
    return { path: p, s: { snap, cx } }
  },
  draw(l, s) {
    const { g, pal } = l
    const w = LW(pal)
    // It is home before the next, however soon that is.
    const k = l.since(s.snap) * Math.max(1, 1.86 / l.T)
    const ex = l.at(1e9).x
    if (s.cx) shelf(g, pal, -0.5, s.cx - 0.46)
    shelf(g, pal, s.cx + 0.34, ex, -1)
    frame(g, s.cx, 0, 0, () => {
      // It comes out of the hole, gets its nose under the bar, walks that over the top, turns round and goes home.
      const [come, push, fall, go] = [0.29, 0.7, 1.1, 1.22]
      const about = go + 0.22
      // Start the nose and finish the tail beyond the far jamb of the hole.
      const nose = k < push ? lerp(1.4, HINGE[0] + BAR, smooth(ramp01(k, come, push))) : lerp(HINGE[0] + BAR, HINGE[0] - 0.01, smooth(ramp01(k, push, fall)))
      const x = lerp(nose + 0.32, 1.89, smooth(ramp01(k, about, 1.86)))
      // On the floor, or on the board, or with two feet on each. The bar lies on its nose, wherever that gets it to.
      const under = (q: number) => lerp(0.335, 0.175, smooth(ramp01(q, 0.68, 0.58)))
      const [left, right] = [under(x - 0.15), under(x + 0.15)]
      const [y, tilt] = [(left + right) / 2, Math.atan2(right - left, 0.3)]
      const tip: Pt = [x - NOSE[0] * Math.cos(tilt) - NOSE[1] * Math.sin(tilt), y - NOSE[0] * Math.sin(tilt) + NOSE[1] * Math.cos(tilt)]
      const lifted = Math.max(0, Math.atan2(HINGE[1] + 0.015 - tip[1], Math.max(0.001, tip[0] - HINGE[0])))
      const a = k < 0.07 ? Math.PI * (1 - (k / 0.07) ** 2) : k < push - 0.05 ? Math.max(0, wobble(k - 0.07, 0.25, 2) * 0.12) : k < fall ? lifted : k < go ? lerp(1.57, Math.PI, ((k - fall) / (go - fall)) ** 2) : Math.PI
      line(g, pal.ink, w, [-0.5, 0.36], [1.46, 0.36])
      // Skirting board, and a hole in it with nobody's name on it.
      rect(g, 0.84, -0.22, 0.62, 0.58, pal.c, pal.ink, w)
      line(g, pal.ink, w * 0.7, [0.84, -0.13], [1.46, -0.13])
      const hole = () => {
        g.moveTo(0.98, 0.36)
        g.lineTo(0.98, 0.09)
        g.arc(1.16, 0.09, 0.18, Math.PI, TAU)
        g.lineTo(1.34, 0.36)
      }
      g.beginPath()
      hole()
      paint(g, night(pal) ? pal.deep : pal.ink, pal.ink, w * 0.7)
      // The trap: a board, a spring, a bar, and what it is all in aid of.
      rect(g, -0.46, 0.2, 1.02, 0.13, pal.e, pal.ink, w)
      rect(g, -0.32, 0.235, 0.3, 0.06, pal.b)
      poly(g, [[0.2, 0.19], [0.44, 0.19], [0.44, 0.03]])
      g.lineJoin = 'round'
      paint(g, '#f2c14e', pal.ink, w * 0.8)
      for (const [q, v, r] of [[0.38, 0.13, 0.022], [0.32, 0.16, 0.016]] as const) { disc(g, q, v, r); paint(g, pal.ink) }
      frame(g, HINGE[0], HINGE[1], -a, () => {
        line(g, pal.ink, w * 1.5, [0, 0], [BAR, 0])
        line(g, pal.ink, w * 1.5, [BAR, -0.05], [BAR, 0.05])
      })
      for (let i = 0; i < 4; i++) { oval(g, HINGE[0] - 0.06 + i * 0.04, HINGE[1] - 0.01, 0.022, 0.065); paint(g, pal.a, pal.ink, w * 0.6) }
      if (k > come && k < 1.86) {
        // In the room, or in the hole.
        g.save()
        g.beginPath()
        g.rect(-0.7, -0.8, 1.86, 1.6)
        hole()
        g.clip()
        mouse(g, pal, x, y, tilt, -Math.cos(ramp01(k, go, about) * Math.PI), w)
        g.restore()
        g.beginPath()
        g.arc(1.16, 0.09, 0.18, -Math.PI / 2, 0)
        g.lineTo(1.34, 0.36)
        paint(g, null, pal.ink, w * 0.7)
      }
    })
  },
})
/** On its toes at (x, y), looking the way it faces, and leaning by `tilt`. Its feet go by how far it has gone. */
function mouse(g: G, p: Pal, x: number, y: number, tilt: number, face: number, w: number): void {
  frame(g, x, y, tilt, () => {
    curve(g, [[-0.18 * face, -0.12], [-0.32 * face, -0.07], [-0.38 * face, -0.2], [-0.5 * face, -0.16]])
    paint(g, null, p.ink, w * 0.9)
    for (const [q, o] of [[-0.14, 0], [-0.07, 0.5], [0.08, 0.6], [0.15, 0.1]] as const) {
      const f = (x / 0.2 + o) % 1
      const toe: Pt = [q + 0.2 * (Math.abs(f - 0.5) - 0.25), -Math.max(0, -Math.sin(f * TAU)) * 0.027]
      line(g, p.ink, w * 0.8, [q, -0.09], toe, [toe[0] + 0.025 * face, toe[1]])
    }
    // He comes round nose first, with both ears and both eyes in view on the way.
    curve(g, turned(face,
      [[-0.21, -0.11], [-0.2, -0.26], [-0.04, -0.33], [0.13, -0.3], [0.31, -0.16], [0.29, -0.11], [0.12, -0.07], [-0.12, -0.07]],
      [[-0.16, -0.12], [-0.16, -0.24], [-0.08, -0.32], [0.08, -0.32], [0.16, -0.24], [0.16, -0.12], [0.1, -0.07], [-0.1, -0.07]]), true)
    paint(g, p.e, p.ink, w * 0.9)
    for (const side of [-1, 1]) {
      const near = smooth(ramp01(side * face, -0.8, 0))
      if (!near) continue
      disc(g, 0.03 * face + side * 0.12 * (1 - Math.abs(face)), -0.335, 0.078 * near)
      paint(g, p.e, p.ink, w * 0.9 * near)
      disc(g, 0.17 * face + side * 0.07 * (1 - Math.abs(face)), -0.2, 0.021 * near)
      paint(g, p.ink)
    }
    disc(g, NOSE[0] * face, NOSE[1], 0.026)
    paint(g, p.b)
  })
}

/** A ruler held down at one end: where `q` along it is, and which way it is going there, when its end is bent by `bent`, with `held` of it flat. */
const RULE = 0.94
const ruled = (q: number, bent: number, held = 0): { p: Pt; a: number } => {
  const way = (at: number) => { const f = Math.max(0, (at - held) / (1 - held)); return bent * f * (2 - f) }
  let [x, y] = [-0.42, 0.24]
  const N = 14
  const m = Math.max(1, Math.round(N * q))
  let a = 0
  for (let i = 0; i < m; i++) {
    a = way(((i + 0.5) / m) * q)
    x += (Math.cos(a) * RULE * q) / m
    y += (Math.sin(a) * RULE * q) / m
  }
  return { p: [x, y], a: way(q) }
}
const riding = (f: number): Pt => { const { p: [x, y], a } = ruled(0.14 + 0.82 * f, 1.42 * f * f); const o = BALL + 0.03; return [x + Math.sin(a) * o, y - Math.cos(a) * o] }
/** What everybody has done with one. */
export const ruler: Contraption = contraption<{ on: number; off: number; cx: number }>({
  name: 'the ruler',
  weight: 2.2,
  on: DOWNS,
  clear: (on) => (at0(on) ? [[0, 1]] : []),
  make(_rng, on) {
    const cx = at0(on)
    const from = riding(0)
    const p = new Path().to(cx + from[0], 0)
    const at = p.t
    p.along((f) => { const [x, y] = riding(f * f * 0.5 + f * 0.5); return [cx + x, y] }, 0.62, 26)
    const off = p.t
    p.in(cx + 0.46, 1, 0.12, 'in').to(...exitOf(on))
    return { path: p, s: { on: at, off, cx } }
  },
  draw(l, s) {
    const { g, pal } = l
    const w = LW(pal)
    const ex = l.at(1e9).x
    shelf(g, pal, -0.5, s.cx - 0.4)
    if (ex > s.cx + 0.6) shelf(g, pal, s.cx + 0.4, ex, 1)
    const k = l.since(s.on)
    const d = s.off - s.on
    const q = k < d ? k / d : 0
    const free = k - d
    const bent = k < d ? 1.42 * (q * q * 0.5 + q * 0.5) ** 2 : 1.42 * Math.cos(free * 40) * Math.exp(-free * 4.2)
    // The ball bends the whole of it. Let go, and once it has been level, it springs only beyond the cramp.
    const held = free * 40 > Math.PI / 2 ? 0.39 : 0
    frame(g, s.cx, 0, 0, () => {
      const strip = (b: number) => {
        const up: Pt[] = []
        const low: Pt[] = []
        for (let i = 0; i <= 12; i++) { const { p: [x, y], a } = ruled(Math.max(0.001, i / 12), b, held); up.push([x + Math.sin(a) * 0.035, y - Math.cos(a) * 0.035]); low.unshift([x - Math.sin(a) * 0.075, y + Math.cos(a) * 0.075]) }
        poly(g, [...up, ...low])
      }
      strip(bent)
      g.lineJoin = 'round'
      paint(g, pal.a, pal.ink, w * 0.9)
      for (let i = 0; i < 9; i++) { const { p: [x, y], a } = ruled(0.36 + i * 0.07, bent, held); const long = i % 4 ? 0.04 : 0.075; line(g, pal.ink, w * 0.4, [x + Math.sin(a) * 0.03, y - Math.cos(a) * 0.03], [x + Math.sin(a) * (0.03 - long), y - Math.cos(a) * (0.03 - long)]) }
      // The desk, and a cramp that has hold of both of them.
      rect(g, -0.5, 0.285, 0.34, 0.1, pal.d, pal.ink, w)
      line(g, pal.ink, w, [-0.44, 0.385], [-0.44, 1.46])
      line(g, pal.ink, w, [-0.5, 1.46], [0.32, 1.46])
      // Its upper jaw lies as flat as the ruler does, and is rolled over with it.
      line(g, pal.ink, w * 0.9, [-0.25, 0.43], [-0.25, 0.9])
      line(g, pal.ink, w * 0.9, [-0.33, 0.9], [-0.17, 0.9])
      poly(g, [[-0.31, 0.2], [-0.05, 0.2], [-0.05, 0.74], [-0.32, 0.74], [-0.32, 0.62], [-0.15, 0.62], [-0.15, 0.27], [-0.31, 0.27]])
      paint(g, pal.b, pal.ink, w * 0.9)
      round(g, -0.31, 0.385, 0.12, 0.06, 0.015)
      paint(g, pal.e, pal.ink, w * 0.7)
      // Homework.
      frame(g, -0.33, 1.46, 0, () => { for (const [y, h, hue, o] of [[0, 0.11, pal.b, 0], [0.11, 0.08, pal.c, 0.03], [0.19, 0.1, pal.d, -0.02]] as const) rect(g, -0.15 + o + 0.3, -y - h, 0.44, h, hue, pal.ink, w * 0.8) })
    })
  },
})

/* ------------------------------------------------------------------ the garden */

/** Where he has hold of it, how far off the business end is, and how it goes: 0 is under the ball, 1 is over his shoulder. */
const [GRIP, REACH]: [Pt, number] = [[0.53, 0.1], 0.68]
const dug = (f: number): number => Math.PI - 0.24 + 1.06 * f
const heaped = (f: number): Pt => { const a = dug(f); const o = 0.2 * (1 - f * 0.6); return [GRIP[0] + Math.cos(a) * REACH - Math.sin(a) * -o * 0.3, GRIP[1] + Math.sin(a) * REACH - o] }
/** He was put there for good luck. He has other ideas. */
export const gnome: Contraption = contraption<{ on: number; off: number; cx: number }>({
  name: 'the gnome',
  weight: 4,
  on: UPS,
  clear: (on) => (at0(on) ? [[0, -1], [2, 0]] : [[1, 0]]),
  make(_rng, on) {
    const cx = at0(on)
    const from = heaped(0)
    const p = new Path().to(cx + from[0] - 0.16, 0).to(cx + from[0], from[1]).wait(0.12)
    const at = p.t
    p.along((f) => { const [x, y] = heaped(f * f); return [cx + x, y] }, 0.17, 10)
    const off = p.t
    p.hop(cx + 0.42, -1, 0.36, 0.24).to(...exitOf(on))
    return { path: p, s: { on: at, off, cx } }
  },
  draw(l, s) {
    const { g, pal } = l
    const w = LW(pal)
    const ex = l.at(1e9).x
    const k = l.since(s.on)
    const d = s.off - s.on
    const f = k < d ? (k / d) ** 2 : k < d + 0.2 ? 1 + 0.18 * Math.sin(((k - d) / 0.2) * Math.PI) : 1 - smooth(ramp01(k, d + 0.24, d + 0.85))
    const dig = kick(k - d - 0.85, 0.08, 0.4) * 0.05
    if (s.cx) shelf(g, pal, -0.5, s.cx - 0.42)
    shelf(g, pal, s.cx + 0.36, ex, -1)
    frame(g, s.cx, 0, 0, () => {
      // Turf, and a hole in it that he is getting on with.
      curve(g, [[-0.46, 0.36], [-0.34, 0.31], [-0.24, 0.4], [0.0, 0.44], [0.24, 0.38], [0.4, 0.33], [0.9, 0.35], [1.42, 0.34], [1.45, 0.47], [0.5, 0.49], [-0.46, 0.48]], true)
      paint(g, pal.soil ?? pal.b, pal.ink, w)
      for (const x of [-0.4, 0.34, 1.32]) for (const e of [-1, 0, 1]) line(g, pal.a, w, [x, 0.34], [x + e * 0.06, 0.24 - (e ? 0 : 0.03)])
      const a = dug(f)
      const lean = (f - 0.4) * 0.26
      // The spade.
      const tip: Pt = [GRIP[0] + Math.cos(a) * REACH, GRIP[1] + Math.sin(a) * REACH + dig]
      const back: Pt = [GRIP[0] - Math.cos(a) * 0.22, GRIP[1] - Math.sin(a) * 0.22]
      const body = () => {
        // Boots, coat, beard, and most of the rest of him is hat.
        for (const x of [0.83, 0.59]) { g.beginPath(); g.moveTo(x + 0.25, 0.14); g.lineTo(x + 0.25, 0.335); g.lineTo(x, 0.335); g.quadraticCurveTo(x - 0.02, 0.23, x + 0.1, 0.22); g.lineTo(x + 0.1, 0.14); g.lineJoin = 'round'; g.closePath(); paint(g, pal.c, pal.ink, w * 0.9) }
        frame(g, 0.88, 0.21, lean, () => {
          curve(g, [[-0.19, 0.0], [-0.21, -0.18], [-0.12, -0.34], [0.12, -0.34], [0.21, -0.18], [0.19, 0.0]], true)
          paint(g, pal.d, pal.ink, w)
          line(g, pal.ink, w * 1.4, [-0.2, -0.1], [0.2, -0.1])
          rect(g, -0.05, -0.135, 0.09, 0.07, pal.c, pal.ink, w * 0.7)
          curve(g, [[-0.15, -0.4], [-0.17, -0.26], [-0.06, -0.12], [0.06, -0.14], [0.15, -0.26], [0.15, -0.4]], true)
          paint(g, pal.e, pal.ink, w)
          oval(g, 0.0, -0.41, 0.13, 0.075)
          paint(g, '#eab694', pal.ink, w * 0.8)
          poly(g, [[-0.18, -0.43], [0.18, -0.43], [-0.18, -0.75]])
          g.lineJoin = 'round'
          paint(g, pal.b, pal.ink, w)
          disc(g, -0.05, -0.37, 0.045)
          paint(g, '#eab694', pal.ink, w * 0.7)
          for (const e of [-0.1, 0.02]) { disc(g, e, -0.415, 0.014); paint(g, pal.ink) }
        })
      }
      // Some of the garden goes with it, and comes down again.
      const up = k - d
      if (up > 0) for (const [vx, vy, r] of [[-0.42, -1.2, 0.022], [-0.2, -1.6, 0.032], [0.06, -1.35, 0.018], [0.24, -1.75, 0.026], [0.5, -1.3, 0.02]]) {
        const y = heaped(1)[1] + 0.12 + vy * up + 3.4 * up * up
        if (y < 0.34) { disc(g, heaped(1)[0] + vx * (up + 0.1), y, r); paint(g, pal.soil ?? pal.b, pal.ink, w * 0.5) }
      }
      const arm = (q: Pt, from: Pt) => { line(g, pal.ink, 0.085 + w, from, q); line(g, pal.d, 0.085, from, q) }
      const hand = (q: Pt) => { disc(g, q[0], q[1], 0.05); paint(g, '#eab694', pal.ink, w * 0.7) }
      const neck: Pt = [0.88 + Math.sin(lean) * 0.2, 0.21 - Math.cos(lean) * 0.2]
      const near: Pt = [lerp(GRIP[0], back[0], 0.8), lerp(GRIP[1], back[1], 0.8)]
      arm(GRIP, [neck[0] - 0.1, neck[1] + 0.06])
      body()
      line(g, pal.ink, 0.045 + w, tip, back)
      line(g, pal.c, 0.045, tip, back)
      line(g, pal.ink, w * 1.3, [back[0] - Math.sin(a) * 0.06, back[1] + Math.cos(a) * 0.06], [back[0] + Math.sin(a) * 0.06, back[1] - Math.cos(a) * 0.06])
      frame(g, tip[0], tip[1], a, () => { poly(g, [[-0.16, -0.05], [-0.13, -0.085], [0.12, -0.085], [0.2, 0], [0.12, 0.085], [-0.13, 0.085], [-0.16, 0.05]]); g.lineJoin = 'round'; paint(g, pal.e, pal.ink, w) })
      hand(GRIP)
      const from: Pt = [neck[0] + 0.06, neck[1] + 0.06]
      const bend = elbow(from, near, 0.17, 0.17, -1)
      for (const [ink, lw] of [[pal.ink, 0.085 + w], [pal.d, 0.085]] as const) line(g, ink, lw, from, bend, near)
      hand(near)
    })
  },
})

/** The earth that something has been planted in, on a line of ground at y. */
export function mound(g: G, p: Pal, x: number, y: number, w: number, half = 0.18): void {
  g.beginPath()
  g.moveTo(x - half, y)
  g.quadraticCurveTo(x - half + 0.06, y - 0.13, x - half + 0.18, y - 0.13)
  g.lineTo(x + half - 0.18, y - 0.13)
  g.quadraticCurveTo(x + half - 0.06, y - 0.13, x + half, y)
  g.closePath()
  g.lineJoin = 'round'
  paint(g, p.soil ?? p.b, p.ink, w)
}
/** Along the inside of the pod: where the middle of a pea is. */
const inPod = (f: number): Pt => [-0.3 + f * 0.62 + Math.sin(f * Math.PI) * -0.09, f * 0.96 + Math.sin(f * Math.PI) * 0.05]
/** One of these is not a pea. */
export const pod: Contraption = contraption<{ on: number; off: number; cx: number }>({
  name: 'the pea pod',
  weight: 2.2,
  on: DOWNS,
  clear: (on) => (at0(on) ? [[0, 1]] : []),
  make(_rng, on) {
    const cx = at0(on)
    const p = new Path().to(cx - 0.3, 0)
    const at = p.t
    p.along((f) => { const [x, y] = inPod(f * f * 0.55 + f * 0.45); return [cx + x, y] }, 0.62, 22)
    const off = p.t
    p.to(cx + 0.5, 1).to(...exitOf(on))
    return { path: p, s: { on: at, off, cx } }
  },
  draw(l, s) {
    const { g, pal } = l
    const w = LW(pal)
    const ex = l.at(1e9).x
    if (s.cx) shelf(g, pal, -0.5, s.cx - 0.5)
    if (ex > s.cx + 0.6) shelf(g, pal, s.cx + 0.42, ex, 1)
    frame(g, s.cx, 0, 0, () => {
      // The cane it goes up, and what it holds on with.
      line(g, pal.ink, 0.05 + w, [-0.34, 1.44], [-0.36, -0.46])
      line(g, pal.c, 0.05, [-0.34, 1.44], [-0.36, -0.46])
      const vine: Pt[] = Array.from({ length: 12 }, (_, i): Pt => [-0.34 - i * 0.0018 + Math.sin(i * 1.55) * 0.07, 1.42 - i * 0.16])
      curve(g, vine)
      paint(g, null, pal.ink, w)
      for (const [x, y, a, r] of [[-0.3, 1.22, 0.5, 0.2], [-0.36, 1.02, -2.2, 0.19]] as const) frame(g, x, y, a, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * 0.5, -r * 0.5, r, 0); g.quadraticCurveTo(r * 0.5, r * 0.5, 0, 0); paint(g, pal.a, pal.ink, w * 0.9) })
      curve(g, [[-0.38, -0.3], [-0.3, -0.36], [-0.24, -0.28], [-0.3, -0.24]])
      paint(g, null, pal.ink, w * 0.8)
      mound(g, pal, -0.32, 1.47, w)
      const wide = gaping(l, s)
      podHalf(g, -0.14, 1)
      paint(g, pal.e)
      podHalf(g, 0.2 + wide * 0.09, -1)
      paint(g, pal.a, pal.ink, w)
      // Those that are peas make room, and close up again.
      const [k, d] = [l.since(s.on), s.off - s.on]
      const f = k < d ? (k / d) ** 2 * 0.55 + (k / d) * 0.45 : k < d + 0.3 ? 1 + (k - d) * 1.1 : -l.until(s.on) * 1.1
      for (let i = 0; i < 5; i++) {
        const home = 0.1 + i * 0.2
        const near = Math.max(0, 1 - Math.abs(f - home) / 0.28)
        const [x, y] = inPod(home)
        const r = [0.085, 0.105, 0.115, 0.105, 0.085][i]
        disc(g, x - 0.02 + near * 0.15, y + 0.03 - near * 0.17 + Math.sin(l.clock * 2 + i) * 0.004, r)
        paint(g, pal.a, pal.ink, w * 0.9)
        disc(g, x - 0.05 + near * 0.15, y - 0.01 - near * 0.17, r * 0.24)
        paint(g, pal.e)
      }
    })
  },
  over(l, s) {
    const { g, pal } = l
    const w = LW(pal)
    frame(g, s.cx, 0, 0, () => {
      // Its end drops open to let the ball out.
      const [k, d] = [l.since(s.on), s.off - s.on]
      podHalf(g, 0.27 + gaping(l, s) * 0.03, 1, smooth(ramp01(k, d - 0.2, d - 0.05)) - smooth(ramp01(k, d + 0.16, d + 0.42)))
      paint(g, pal.a, pal.ink, w)
      for (let i = 0; i < 4; i++) { const [x, y] = inPod(0.2 + i * 0.2); curve(g, [[x - 0.13, y + 0.13], [x - 0.09, y + 0.19], [x - 0.02, y + 0.21]]); g.save(); g.globalAlpha *= 0.5; paint(g, null, pal.ink, w * 0.6); g.restore() }
    })
  },
})
const gaping = (l: Live, s: { on: number; off: number }): number => { const k = l.since(s.on); const d = s.off - s.on; return l.until(s.on) < 0.3 ? smooth(1 - l.until(s.on) / 0.3) : k < d + 0.1 ? 1 : 1 - smooth(ramp01(k, d + 0.1, d + 0.5)) }
/** One side of the pod, from its seam out to `out`: the side nearer the ground (1) or the other. And how far its lower end hangs open. */
function podHalf(g: G, out: number, side: 1 | -1, open = 0): void {
  const seam: Pt[] = []
  const edge: Pt[] = []
  for (let i = 0; i <= 14; i++) {
    const f = -0.1 + (i / 14) * 1.2
    const drop = open * Math.max(0, (f - 0.45) / 0.65) ** 2
    const [x, y] = inPod(f)
    const [u, v] = inPod(f + 0.02)
    const n = Math.hypot(u - x, v - y) || 1
    const o = Math.max(0, Math.sin((i / 14) * Math.PI)) ** 0.6
    seam.push([x - drop * 0.1 - ((v - y) / n) * 0.12 * o * side, y + drop * 0.18 + ((u - x) / n) * 0.12 * o * side])
    edge.unshift([x - drop * 0.1 - ((v - y) / n) * out * o * side, y + drop * 0.18 + ((u - x) / n) * out * o * side])
  }
  curve(g, [...seam, ...edge], true)
}

/* ------------------------------------------------------------------ the arcade */

/** He is always pleased to see you. */
export const jack: Contraption = contraption<{ pop: number; cx: number }>({
  name: 'the jack-in-the-box',
  weight: 3.6,
  on: UPS,
  clear: (on) => (at0(on) ? [[0, -1], [1, 1]] : [[0, 1]]),
  tips: (on) => [[at0(on) + 1, 0]],
  make(_rng, on) {
    const cx = at0(on)
    const p = new Path().to(cx - 0.02, 0).wait(0.24)
    const pop = p.t
    p.hop(cx + 0.42, -1, 0.46, 0.34).to(...exitOf(on))
    return { path: p, s: { pop, cx } }
  },
  draw(l, s) {
    const { g, pal } = l
    const w = LW(pal)
    const k = l.since(s.pop)
    const ex = l.at(1e9).x
    // The box hangs from the end of the rail.
    line(g, pal.ink, w, [-0.5, BALL], [s.cx - 0.38, BALL], [s.cx - 0.38, 0.36], [s.cx - 0.31, 0.36])
    shelf(g, pal, s.cx + 0.36, ex, -1)
    // Up like a shot, right behind the ball, a good deal of nodding about, and then somebody has to put him away, before the next.
    const q = Math.min(1, (l.T - 0.38) / 1.5)
    const up = k < 0.28 ? (k / 0.28) * lerp(1.41, 1, k / 0.28) : k < 1.05 * q ? 1 + 0.11 * Math.sin((k - 0.28) * 19) * Math.exp(-(k - 0.28) * 4) : 1 - smooth(ramp01(k, 1.05 * q, 1.42 * q))
    const sway = k < 1.3 ? Math.sin(k * 11) * 0.24 * Math.exp(-k * 1.7) * Math.min(1, up) : 0
    const lid = k < 0.24 ? k / 0.24 : k < 1.36 * q ? 1 : 1 - ramp01(k, 1.36 * q, 1.5 * q) ** 2
    const wind = l.until(s.pop) < 0.24 ? Math.sin((1 - l.until(s.pop) / 0.24) * Math.PI * 3) * 0.012 : 0
    frame(g, s.cx, 0, 0, () => {
      // The lid goes back behind him.
      frame(g, wind, 0, wind, () => frame(g, 0.31, 0.27, lid * 2.0, () => { rect(g, -0.65, -0.065, 0.68, 0.08, pal.a, pal.ink, w) }))
      if (up > 0.02) {
        const head: Pt = [sway * 0.8, 0.52 - up * 0.92]
        // Spring, ruff, grin.
        const N = 9
        const pts: Pt[] = Array.from({ length: N + 1 }, (_, i): Pt => { const f = i / N; return [sway * 0.8 * f * f + (i % 2 ? 0.12 : -0.12) * (i && i < N ? 1 : 0), 0.62 + (head[1] + 0.26 - 0.62) * f] })
        g.save()
        g.beginPath()
        g.rect(-0.7, -1.4, 1.4, 1.7)
        g.clip()
        g.lineJoin = 'round'
        line(g, pal.ink, 0.055 + w, ...pts)
        line(g, pal.c, 0.05, ...pts)
        frame(g, head[0], head[1], sway * 0.8, () => {
          for (const i of [0, 6, 1, 5, 2, 4, 3]) { const a = Math.PI * (0.08 + 0.14 * i); disc(g, Math.cos(a) * 0.15, 0.13 + Math.sin(a) * 0.05, 0.055); paint(g, i % 2 ? pal.b : pal.d, pal.ink, w * 0.7) }
          for (const e of [-1, 1]) { curve(g, [[e * 0.08, -0.1], [e * 0.2, -0.28], [e * 0.32, -0.12 - Math.abs(sway) * 0.1], [e * 0.14, -0.02]], true); paint(g, e < 0 ? pal.a : pal.b, pal.ink, w); disc(g, e * 0.32, -0.1, 0.035); paint(g, pal.c, pal.ink, w * 0.7) }
          disc(g, 0, 0, 0.165)
          paint(g, '#f3c7a6', pal.ink, w)
          curve(g, [[-0.16, -0.05], [-0.1, -0.17], [0, -0.2], [0.1, -0.17], [0.16, -0.05], [0, -0.09]], true)
          paint(g, pal.a, pal.ink, w * 0.8)
          for (const e of [-0.06, 0.06]) { disc(g, e, -0.02, 0.022); paint(g, '#15132a') }
          disc(g, 0, 0.03, 0.032)
          paint(g, pal.a)
          g.beginPath()
          g.arc(0, 0.03, 0.095, 0.25, Math.PI - 0.25)
          paint(g, null, '#15132a', w * 0.9)
        })
        g.restore()
      }
      // The box; and the handle, which plays the tune.
      frame(g, wind, 0, wind, () => {
        rect(g, -0.31, 0.29, 0.62, 0.68, pal.b, pal.ink, w)
        rect(g, -0.24, 0.36, 0.48, 0.54, pal.e, pal.ink, w * 0.8)
        star(g, 0, 0.63, 0.085, 0.2, 5, -Math.PI / 2)
        g.lineJoin = 'round'
        paint(g, pal.c, pal.ink, w * 0.8)
        rect(g, -0.36, 0.95, 0.72, 0.09, pal.a, pal.ink, w)
        // The crank is on the side, so it is seen going up and down.
        const turn = k < 1.5 * q ? -2 * smooth(ramp01(k, 0.9 * q, 1.5 * q)) : ramp01(k, Math.max(l.T - 0.5, 1.5 * q), l.T)
        const y = 0.62 - 0.15 * Math.cos(turn * TAU)
        line(g, pal.ink, w * 1.2, [-0.31, 0.62], [-0.385, 0.62], [-0.385, y], [-0.44, y])
        disc(g, -0.46, y, 0.036)
        paint(g, pal.c, pal.ink, w * 0.7)
      })
    })
  },
})

/** Put one in his mouth, and see where it comes out. Everybody wins a comb. */
export const clown: Contraption = contraption<{ in: number; out: number; cx: number }>({
  name: 'the laughing clown',
  weight: 2.6,
  on: DOWNS,
  clear: (on) => (at0(on) ? [[0, 1]] : []),
  make(_rng, on) {
    const cx = at0(on)
    // One fall, off the edge of the shelf and in behind his lip.
    const p = new Path().to(cx - 0.24, 0).along((f) => [cx - 0.24 * (1 - f) ** 2, 1.06 * f * f], 0.28)
    const at = p.t
    p.hide(cx + 0.22, 1, 0.42 - 0.14 / V)
    const out = p.t
    p.to(cx + 0.5, 1).to(...exitOf(on))
    return { path: p, s: { in: at, out, cx } }
  },
  draw(l, s) {
    const { g, pal } = l
    const w = LW(pal)
    const ex = l.at(1e9).x
    shelf(g, pal, -0.5, s.cx - 0.36)
    shelf(g, pal, s.cx + 0.44, ex, 1)
    clownFace(l, s, w)
  },
  over(l, s) {
    const { g, pal } = l
    const w = LW(pal)
    // One on its way out is still behind the hatch.
    l.near(0, 0.25, (b, age) => {
      if (age < s.out || b[0] > s.cx + 0.7) return
      g.save()
      only(g, s.cx - 0.1, 0.76, s.cx + 0.44 + w / 2, 1.24)
      clownFace(l, s, w)
      g.restore()
    })
    // And one on its way in goes down behind the lower lip.
    if (l.until(s.in) > 0.09 || l.until(s.in) <= 0) return
    g.save()
    g.beginPath()
    g.rect(s.cx - 0.5, 0.68, 0.97, 0.585)
    g.ellipse(s.cx, 0.68, 0.2, 0.175, 0, 0, Math.PI)
    g.clip('evenodd')
    clownFace(l, s, w)
    g.restore()
  },
})
function clownFace(l: Live, s: { in: number; cx: number }, w: number): void {
  const { g, pal } = l
  const k = l.since(s.in)
  // Left, and right, and left, and right; and in front of you exactly when it matters.
  const turn = Math.sin(((k + 0.08) / l.T) * TAU) * Math.min(1, Math.abs(k + 0.08 - (k > l.T / 2 ? l.T : 0)) * 4)
  const gulp = kick(k, 0.05, 0.3)
  frame(g, s.cx, 0, 0, () => {
    // Where it all ends up: a slot, some lamps, and a number that is never yours.
    rect(g, -0.42, 1.18, 0.84, 0.28, pal.a, pal.ink, w)
    for (let i = 0; i < 4; i++) { const lit = Math.floor(l.clock * 2) % 4 === i; disc(g, -0.27 + i * 0.18, 1.32, 0.05); g.save(); g.globalAlpha *= lit ? 1 : 0.4; paint(g, pal.c); g.restore(); paint(g, null, pal.ink, w * 0.6) }
    poly(g, [[-0.17, 0.92], [0.17, 0.92], [0.24, 1.18], [-0.24, 1.18]])
    paint(g, pal.b, pal.ink, w)
    round(g, 0.12, 0.8, 0.32, 0.42, 0.06)
    paint(g, pal.e, pal.ink, w)
    // The ruff.
    for (let i = 0; i < 7; i++) { const x = -0.27 + i * 0.09; oval(g, x, 0.98 + Math.sin((i / 6) * Math.PI) * 0.04, 0.075, 0.09, (i - 3) * -0.14); paint(g, i % 2 ? pal.c : pal.e, pal.ink, w * 0.7) }
    const o = turn * 0.1
    // Hair, ears, and the paint.
    for (const e of [-1, 1]) for (const [x, y, r] of [[0.33, 0.42, 0.12], [0.39, 0.56, 0.11], [0.35, 0.69, 0.09]] as const) { disc(g, e * x - turn * 0.08, y, r); paint(g, pal.b, pal.ink, w * 0.8) }
    oval(g, 0, 0.59, 0.34, 0.37)
    paint(g, '#f6efe4', pal.ink, w)
    for (const e of [-1, 1]) {
      // Round the side of his face, and narrower as they go.
      const x = 0.25 * Math.sin(turn * 0.45 + e * 0.5)
      const wide = Math.cos(turn * 0.45 + e * 0.5) / Math.cos(0.5)
      poly(g, [[x, 0.27], [x + 0.055 * wide, 0.4], [x, 0.51], [x - 0.055 * wide, 0.4]])
      paint(g, pal.d)
      oval(g, x + turn * 0.008, 0.395, 0.032 * wide, 0.032)
      paint(g, '#15132a')
    }
    oval(g, o, 0.68 + gulp * 0.01, 0.25 - gulp * 0.03 - Math.abs(turn) * 0.03, 0.225 - gulp * 0.07)
    paint(g, pal.a, pal.ink, w * 0.9)
    oval(g, o, 0.68 + gulp * 0.01, 0.2 - gulp * 0.03 - Math.abs(turn) * 0.03, 0.175 - gulp * 0.07)
    paint(g, '#2a0d16')
    disc(g, turn * 0.17, 0.475, 0.055)
    paint(g, pal.a, pal.ink, w * 0.8)
    // A hat, a long way off to one side.
    frame(g, 0.2 + turn * 0.064, 0.3, 0.62, () => { poly(g, [[-0.11, 0], [0.11, 0], [0, -0.3]]); g.lineJoin = 'round'; paint(g, pal.c, pal.ink, w); disc(g, 0, -0.31, 0.04); paint(g, pal.a, pal.ink, w * 0.7) })
  })
}

/** Where the two of them are to begin with, and where they get to. */
const lanes = (n: number): { a: [number, number]; b: [number, number] } => { const m = (n - 1) / 2; return { a: [-0.08, m - 0.27], b: [m + 0.27, n - 0.92] } }
/** You are not supposed to bump into each other. It says so, on a very large sign. */
export const dodgems: Contraption = contraption<{ go: number; hit: number; end: number }>({
  name: 'the dodgems',
  weight: 2.4,
  on: ['RRR', 'RRRR'],
  make(_rng, on) {
    const n = runOf(on)
    const { a, b } = lanes(n)
    const p = new Path().to(-0.3, 0).hop(a[0], -0.02, 0.14, 0.06).wait(0.06)
    const go = p.t
    p.along((f) => [a[0] + (a[1] - a[0]) * f * f, -0.02], 0.16 + 0.2 * (n - 1), 12)
    const hit = p.t
    p.hop(b[0] + 0.06, -0.02, 0.24, 0.16)
    p.along((f) => [b[0] + 0.06 + (b[1] - b[0] - 0.06) * smooth(f), -0.02], 0.14 + 0.18 * (n - 1), 12)
    const end = p.t
    p.hop(n - 0.5, 0, 0.26, 0.08)
    return { path: p, s: { go, hit, end } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    const { a, b } = lanes(n)
    const [ka, kb] = [l.since(s.go), l.since(s.hit)]
    const [da, db] = [s.hit - s.go, s.end - s.hit]
    // Mesh over them, that the poles run along, and what holds it up; floor under.
    for (const x of [-0.46, n - 0.54]) line(g, pal.ink, w, [x, -0.46], [x, 0.46])
    line(g, pal.ink, w * 0.8, [-0.46, -0.46], [n - 0.54, -0.46])
    const pitch = (n - 0.2) / (n * 8 - 1)
    for (let i = 0; i < n * 8 - 1; i++) {
      const x = -0.4 + i * pitch
      line(g, pal.ink, w * 0.4, [x, -0.46], [x + pitch / 2, -0.5], [x + pitch, -0.46])
    }
    line(g, pal.ink, w, [-0.46, 0.46], [n - 0.54, 0.46])
    const xa = ka < da ? lerp(a[0], a[1], (ka / da) ** 2) : lerp(a[1], a[0], smooth(ramp01(ka, da + 0.12, Math.min(da + 0.95, l.T - 0.04)))) - kick(ka - da, 0.05, 0.3) * 0.06
    const xb = kb < 0.24 ? b[0] + 0.06 + kick(kb, 0.05, 0.24) * 0.05 : kb < db ? lerp(b[0] + 0.06, b[1], smooth((kb - 0.24) / (db - 0.24))) : lerp(b[1], b[0] + 0.06, smooth(ramp01(kb, db + 0.14, Math.min(db + 0.95, l.T - 0.04))))
    dodgem(l, xb, pal.b, 7, -kick(kb, 0.04, 0.24) * 0.12, w)
    dodgem(l, xa, pal.a, 3, kick(ka - da, 0.04, 0.35) * 0.14, w)
  },
})
function dodgem(l: Live, x: number, hue: string, number: number, jolt: number, w: number): void {
  const { g, pal } = l
  // Rock on the end of the bumper that stays on the floor. The pole follows the seat.
  const y = 0.4 - 0.24 * Math.abs(Math.sin(jolt))
  const pole = x - 0.22 * Math.cos(jolt) + 0.2 * Math.sin(jolt)
  line(g, pal.ink, w, [pole, -0.46], [pole, y - 0.15])
  frame(g, x, y, jolt, () => {
    round(g, -0.29, -0.07, 0.6, 0.11, 0.055)
    paint(g, pal.ink)
    curve(g, [[-0.27, -0.06], [-0.27, -0.24], [-0.16, -0.27], [-0.12, -0.16], [0.08, -0.15], [0.14, -0.22], [0.26, -0.18], [0.3, -0.06]], true)
    paint(g, hue, pal.ink, w)
    disc(g, 0.0, -0.105, 0.052)
    paint(g, pal.e, pal.ink, w * 0.5)
    say(g, String(number), 0, -0.1, 0.085, '700 $ "Trebuchet MS", Inter, sans-serif', pal.ink, l.flip)
    line(g, pal.ink, w * 0.8, [0.15, -0.21], [0.09, -0.3])
    line(g, pal.ink, w * 1.1, [0.04, -0.267], [0.14, -0.333])
    disc(g, 0.27, -0.12, 0.028)
    paint(g, pal.c, pal.ink, w * 0.5)
  })
}

/** In at one door and out at the other, and some things in between that are only paint. */
export const ghosts: Contraption = contraption<{ go: number; end: number }>({
  name: 'the ghost train',
  weight: 2.4,
  on: ['RRR', 'RRRR'],
  make(_rng, on) {
    const n = runOf(on)
    const p = new Path().to(-0.34, 0).wait(0.05)
    const go = p.t
    p.along((f) => [-0.34 + (n - 0.32) * smooth(f), -0.02 * Math.min(1, f * 8, (1 - f) * 8)], 0.5 + 0.44 * (n - 1), 20)
    const end = p.t
    p.to(n - 0.5, 0)
    return { path: p, s: { go, end } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    line(g, pal.ink, w, [-0.5, BALL], [-0.5, 0.42], [n - 0.5, 0.42], [n - 0.5, BALL])
    for (let x = -0.44; x < n - 0.5; x += 0.14) line(g, pal.ink, w * 0.6, [x, 0.42], [x, 0.48])
    // Behind the front of it: dark, and eyes.
    rect(g, 0.0, -0.36, n - 1, 0.78, '#07060f')
    for (let i = 0; i < (n - 1) * 2; i++) { const x = 0.25 + i * 0.5; if (Math.sin(l.clock * 2.3 + i * 2.1) > 0.92) continue; for (const e of [-0.04, 0.04]) { oval(g, x + e, -0.06 + (i % 2) * 0.12, 0.022, 0.03); paint(g, pal.c) } }
    const x = cart(l, s)
    line(g, pal.ink, w, [x - 0.2, 0.28], [x - 0.35, 0.28], [x - 0.37, 0.24])
    for (const e of [-0.14, 0.14]) { disc(g, x + e, 0.36, 0.06); paint(g, pal.c, pal.ink, w * 0.8) }
    curve(g, [[x - 0.27, 0.1], [x - 0.2, 0.18], [x + 0.2, 0.18], [x + 0.29, 0.06], [x + 0.29, 0.3], [x + 0.2, 0.33], [x - 0.22, 0.33]], true)
    paint(g, pal.d, pal.ink, w)
  },
  over(l, s) {
    const { g, pal, n } = l
    const w = LW(pal)
    const x = cart(l, s)
    // The front of the car is in front of what is sitting in it.
    curve(g, [[x - 0.27, 0.12], [x - 0.1, 0.17], [x + 0.14, 0.15], [x + 0.29, 0.06], [x + 0.29, 0.3], [x + 0.2, 0.33], [x - 0.22, 0.33]], true)
    paint(g, pal.d, pal.ink, w)
    const [a, b] = [0.0, n - 1]
    // The front of the house, with holes in it to see how you are getting on.
    g.beginPath()
    g.moveTo(a, 0.42)
    g.lineTo(a, -0.3)
    for (let i = 0; i < (n - 1) * 4; i++) { const q = a + (i * (b - a)) / ((n - 1) * 4); const u = (b - a) / ((n - 1) * 4); g.lineTo(q + u * 0.25, -0.46); g.lineTo(q + u * 0.75, -0.46); g.lineTo(q + u, -0.3) }
    g.lineTo(b, 0.42)
    g.closePath()
    for (let i = 0; i < (n - 1) * 2; i++) { const q = a + 0.25 + i * 0.5; g.moveTo(q - 0.15, 0.24); g.lineTo(q - 0.15, -0.02); g.arc(q, -0.02, 0.15, Math.PI, TAU); g.lineTo(q + 0.15, 0.24); g.closePath() }
    g.fillStyle = pal.e
    g.fill('evenodd')
    paint(g, null, pal.ink, w)
    // Two doors, that only ever open the one way.
    for (const [q, o] of [[a, Math.max(0, 1 - Math.abs(x - a) / 0.42)], [b, Math.max(0, 1 - Math.abs(x - b) / 0.42)]] as const) { const v = 0.12 * (1 - o) + 0.02; rect(g, q - v / 2, -0.24, v, 0.66, pal.a, pal.ink, w * 0.9) }
    // And that, once it has got past.
    const k = l.since(s.go + (s.end - s.go) * 0.66)
    const boo = k < 0.7 ? Math.sin(Math.min(1, k / 0.7) * Math.PI) : 0
    if (boo > 0.02) frame(g, (a + b) / 2 + Math.sin(k * 9) * 0.03, 0.22 - boo * 0.34, Math.sin(k * 7) * 0.1, () => {
      curve(g, [[-0.16, 0.26], [-0.18, -0.02], [-0.1, -0.2], [0, -0.24], [0.1, -0.2], [0.18, -0.02], [0.16, 0.26], [0.08, 0.18], [0, 0.27], [-0.08, 0.18]], true)
      paint(g, '#f4f2ff', '#15132a', w * 0.8)
      for (const e of [-0.06, 0.06]) { oval(g, e, -0.08, 0.028, 0.04); paint(g, '#15132a') }
      oval(g, 0, 0.03, 0.04, 0.055)
      paint(g, '#15132a')
    }, Math.min(1, boo * 3) * (0.6 + boo * 0.5))
  },
})
function cart(l: Live, s: { go: number; end: number }): number {
  const k = l.since(s.go)
  const d = s.end - s.go
  if (k < d) return l.at(s.go + k).x
  // On a fast track the waits at the two doors used to take up the whole way back.
  const pause = Math.min(1, (l.T - d) / 0.6)
  return lerp(l.n - 0.66, -0.34, smooth(ramp01(k, d + 0.16 * pause, l.T - 0.14 * pause)))
}

/* ------------------------------------------------------------------ the harbour */

/** It does this for herring. Nobody has told it that it is good. */
export const seal: Contraption = contraption<{ on: number; off: number; cx: number }>({
  name: 'the seal',
  weight: 3,
  on: UPS,
  clear: (on) => (at0(on) ? [[0, -1], [1, 1]] : [[0, 1]]),
  make(_rng, on) {
    const cx = at0(on)
    const p = new Path().to(cx - 0.02, 0)
    const at = p.t
    // It has a feel of it first.
    p.along((f) => [cx - 0.02 + Math.sin(f * TAU) * 0.035, 0.05 * Math.sin(f * Math.PI)], 0.42, 14)
    const off = p.t
    p.hop(cx + 0.4, -1, 0.48, 0.36).to(...exitOf(on))
    return { path: p, s: { on: at, off, cx } }
  },
  draw(l, s) {
    const { g, pal } = l
    const w = LW(pal)
    const ex = l.at(1e9).x
    shelf(g, pal, -0.5, s.cx - 0.34)
    shelf(g, pal, s.cx + 0.36, ex, -1)
    const k = l.since(s.on)
    const d = s.off - s.on
    const has = k < d
    const f = has ? k / d : 0
    const [ox, oy] = has ? [Math.sin(f * TAU) * 0.035, 0.05 * Math.sin(f * Math.PI)] : [0, 0]
    const toss = kick(k - d, 0.06, 0.3)
    const proud = smooth(ramp01(k, d + 0.22, d + 0.36)) * (1 - smooth(ramp01(k, Math.min(d + 0.96, l.T - 0.2), Math.min(d + 1.12, l.T - 0.04))))
    const clap = proud * Math.abs(Math.sin((k - d) * 15))
    // Down off the tips of its toes in between.
    const nose: Pt = [-0.02 + ox + 0.05 * proud, 0.225 + oy - toss * 0.07 + (k > d + 0.2 ? 0.05 * smooth(ramp01(k, d + 0.2, d + 0.4)) * (1 - smooth(ramp01(k, l.T - 0.4, l.T - 0.1))) : 0)]
    frame(g, s.cx, 0, 0, () => {
      // Something to sit on, that is afloat.
      const bob = Math.sin(l.clock * 1.8) * 0.012
      frame(g, 0.02, 1.22 + bob, Math.sin(l.clock * 1.3) * 0.02, () => {
        const tub = () => poly(g, [[-0.42, 0], [0.42, 0], [0.35, 0.2], [-0.35, 0.2]])
        tub()
        paint(g, pal.b, pal.ink, w)
        for (const x of [-0.24, 0.08]) { poly(g, [[x, 0], [x + 0.16, 0], [x + 0.14, 0.2], [x + 0.02, 0.2]]); paint(g, pal.e) }
        tub()
        paint(g, null, pal.ink, w)
      })
      curve(g, Array.from({ length: 7 }, (_, i): Pt => [-0.52 + i * 0.18, 1.45 + (i % 2 ? 0.025 : -0.025)]))
      paint(g, null, pal.sea ?? pal.a, w * 1.2)
      frame(g, 0, bob, 0, () => {
        const n: Pt = [nose[0], nose[1] - bob]
        // Its tail, up behind it.
        frame(g, 0.27, 1.12, -0.95 - Math.sin(l.clock * 2.2) * 0.08 - clap * 0.14, () => { curve(g, [[-0.08, 0.06], [0.08, -0.07], [0.18, -0.09], [0.2, -0.01], [0.28, 0.1], [0.08, 0.09]], true); paint(g, pal.e, pal.ink, w) })
        // From the end of its nose to the end of the rest of it. It draws its neck in by the shoulders.
        const sy = 0.62 + (n[1] - 0.225) * 0.7
        const neck = (n[1] + 0.13 + sy) / 2
        curve(g, [[n[0] - 0.04, n[1]], [n[0] - 0.1, n[1] + 0.13], [(n[0] - 0.27) / 2, neck], [-0.165, sy], [-0.24, 0.82], [-0.3, 1.04], [-0.24, 1.2], [0.04, 1.22], [0.32, 1.2], [0.38, 1.06], [0.3, 0.84], [0.18, sy], [(n[0] + 0.3) / 2, neck], [n[0] + 0.12, n[1] + 0.13], [n[0] + 0.04, n[1]]], true)
        paint(g, pal.e, pal.ink, w)
        for (const [x, y, r] of [[0.2, 0.86, 0.034], [0.27, 1.0, 0.028], [0.12, 0.72, 0.024], [0.17, 1.02, 0.02], [0.08, 0.57, 0.018]] as const) { oval(g, x, y, r * 1.2, r); g.save(); g.globalAlpha *= 0.45; paint(g, pal.ink); g.restore() }
        const flip = (x: number, a: number, e: 1 | -1) => frame(g, x, 0.8, a, () => { curve(g, [[-0.055, -0.03], [-0.09, 0.16], [-0.17, 0.34], [-0.04, 0.35], [0.05, 0.2], [0.065, 0.0]], true); paint(g, pal.e, pal.ink, w) }, e, 1)
        flip(0.17, -0.12 + clap * 0.75, -1)
        flip(-0.14, 0.12 - clap * 0.75, 1)
        // Nose, whiskers, and an eye on it.
        oval(g, n[0], n[1] + 0.015, 0.045, 0.03)
        paint(g, pal.ink)
        for (const e of [-1, 1]) for (const q of [0, 1]) line(g, pal.ink, w * 0.4, [n[0] + e * 0.05, n[1] + 0.08 + q * 0.03], [n[0] + e * 0.17, n[1] + 0.06 + q * 0.07])
        if (proud > 0.5) line(g, pal.ink, w * 0.7, [n[0] + 0.04, n[1] + 0.225], [n[0] + 0.09, n[1] + 0.215])
        else { disc(g, n[0] + 0.06, n[1] + 0.21, 0.028); paint(g, pal.ink); disc(g, n[0] + 0.052, n[1] + 0.2, 0.009); paint(g, pal.e) }
      })
    })
  },
})
