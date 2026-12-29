import { H, W } from '../atlas'
import { TAU, contraption, curve, disc, elbow, ends, even, exitOf, fit, frame, glass, kick, line, oval, paint, Path, poly, ramp01, rect, round, row, runMarks, runOf, runPath, say, sliver, smooth, wobble, type Contraption, type G, type Live, type Pal, type Pt, type Realm } from '../kit'
import { cubic, star, stride, taper } from '../figures'
import { jets } from '../small/middle'

/**
 * Out of al-Jazari's *Book of Knowledge of Ingenious Mechanical Devices* (1206), where a ball has been let go by a
 * falcon, caught by a serpent and dropped into a vase every half hour for eight hundred years. The figures keep to its
 * miniatures: flat colour, a brown line, gold, and a halo on everyone. They stand on star and cross tiles.
 */

const LW = 0.03

/** The star the tiles are cut to: two squares, one across the other. */
const khatam = (g: G, x: number, y: number, r: number, a = 0): G => star(g, x, y, r * 0.7654, r, 8, a)

/** A gold beam to roll on, its top at `y`, with a hem of little merlons. */
function beam(g: G, pal: Pal, a: number, b: number, y: number, hem = true): void {
  if (hem) {
    const n = Math.max(1, Math.round((b - a) / 0.2))
    const w = (b - a) / n
    for (let i = 0; i < n; i++) { poly(g, [[a + i * w + 0.02, y + 0.08], [a + (i + 1) * w - 0.02, y + 0.08], [a + (i + 0.5) * w, y + 0.23]]); paint(g, i % 2 ? pal.red : pal.green, pal.ink, 0.018) }
  }
  round(g, a, y, b - a, 0.11, 0.02)
  paint(g, pal.gold, pal.ink, LW)
  line(g, pal.white, 0.016, [a + 0.04, y + 0.035], [b - 0.04, y + 0.035])
}

/** A little arch: pointed, as they are. */
function arch(g: G, x: number, y: number, w: number, h: number): G {
  g.beginPath()
  g.moveTo(x - w / 2, y)
  g.lineTo(x - w / 2, y - h * 0.62)
  g.quadraticCurveTo(x - w / 2, y - h * 0.86, x, y - h)
  g.quadraticCurveTo(x + w / 2, y - h * 0.86, x + w / 2, y - h * 0.62)
  g.lineTo(x + w / 2, y)
  g.closePath()
  return g
}

interface Dress { robe: string; trim?: string; cap?: string; beard?: boolean; sit?: boolean; bow?: number }
/** A hand of theirs: drawn again over whatever it has hold of. */
const fist = (g: G, pal: Pal, [x, y]: Pt, h: number): void => { disc(g, x, y, h * 0.045); paint(g, pal.skin, pal.ink, LW * 0.6) }
/** Somebody out of the miniatures, `h` high, standing or sitting on (x, y), with the hands where they are wanted. */
function figure(g: G, pal: Pal, x: number, y: number, h: number, d: Dress, hands: [Pt, Pt], lean = 0, face: 1 | -1 = 1): void {
  const trim = d.trim ?? pal.gold
  const top = y - h * (d.sit ? 0.56 - (d.bow ?? 0) : 0.68)
  const neck: Pt = [x + lean * h, top]
  const head: Pt = [neck[0] + face * h * 0.02 + lean * h * 0.3, top - h * (d.sit ? 0.2 : 0.15)]
  const r = h * (d.sit ? 0.13 : 0.1)
  disc(g, head[0], head[1] - r * 0.25, r * 1.75)
  paint(g, pal.gold, pal.ink, LW * 0.7)
  // The far sleeve, the robe, the near one.
  const sleeve = (hand: Pt, side: number) => {
    const from: Pt = [neck[0] + side * h * 0.09, top + h * 0.06]
    const mid: Pt = [(from[0] + hand[0]) / 2 + side * h * 0.03, (from[1] + hand[1]) / 2 + h * 0.08]
    for (const [ink, w] of [[pal.ink, h * 0.12 + LW], [d.robe, h * 0.12]] as const) { curve(g, [from, mid, hand]); paint(g, null, ink, w) }
    // A band on the upper arm, with writing on it if one could get near enough. There is no seeing it on a folded one.
    const far = Math.hypot(mid[0] - from[0], mid[1] - from[1])
    const band = smooth(ramp01(far / h, 0.11, 0.16))
    if (band > 0) {
      const [ux, uy] = [(mid[0] - from[0]) / far, (mid[1] - from[1]) / far]
      const [ax, ay] = [from[0] + ux * far * 0.6, from[1] + uy * far * 0.6]
      g.lineCap = 'butt'
      line(g, pal.ink, (h * 0.05 + LW * 0.8) * band, [ax - uy * h * 0.06, ay + ux * h * 0.06], [ax + uy * h * 0.06, ay - ux * h * 0.06])
      line(g, trim, h * 0.05 * band, [ax - uy * h * 0.06, ay + ux * h * 0.06], [ax + uy * h * 0.06, ay - ux * h * 0.06])
      g.lineCap = 'round'
    }
    fist(g, pal, hand, h)
  }
  // With a hand out on either side of the body, both arms are in front of it.
  const wide = (hands[0][0] - neck[0]) * face > 0 && (hands[1][0] - neck[0]) * face < 0
  if (!wide) sleeve(hands[1], face)
  if (d.sit) curve(g, [[neck[0] - h * 0.1, top], [x - h * 0.17, y - h * 0.28], [x - h * 0.34, y - h * 0.08], [x - h * 0.2, y], [x + h * 0.2, y], [x + h * 0.34, y - h * 0.08], [x + h * 0.17, y - h * 0.28], [neck[0] + h * 0.1, top]], true)
  else curve(g, [[neck[0] - h * 0.09, top], [x - h * 0.13, y - h * 0.36], [x - h * 0.2, y - h * 0.02], [x, y + h * 0.01], [x + h * 0.2, y - h * 0.02], [x + h * 0.13, y - h * 0.36], [neck[0] + h * 0.09, top]], true)
  paint(g, d.robe, pal.ink, LW)
  line(g, trim, h * 0.035, [neck[0], top + h * 0.03], [x, y - h * (d.sit ? 0.12 : 0.05)])
  if (!d.sit) line(g, trim, h * 0.03, [x - h * 0.17, y - h * 0.06], [x + h * 0.17, y - h * 0.06])
  if (wide) sleeve(hands[1], -face)
  sleeve(hands[0], wide ? face : -face)
  // Face, hair, turban.
  oval(g, head[0], head[1] + r * 0.1, r * 0.86, r)
  paint(g, pal.skin, pal.ink, LW * 0.7)
  if (d.beard) { curve(g, [[head[0] - r * 0.8, head[1] + r * 0.3], [head[0], head[1] + r * 0.62], [head[0] + r * 0.8, head[1] + r * 0.3], [head[0] + r * 0.4, head[1] + r * 1.2], [head[0], head[1] + r * 1.4], [head[0] - r * 0.4, head[1] + r * 1.2]], true); paint(g, pal.ink) }
  for (const e of [-0.3, 0.42]) { disc(g, head[0] + face * e * r, head[1] + r * 0.08, r * 0.12); paint(g, pal.ink) }
  curve(g, [[head[0] - r * 1.05, head[1] - r * 0.2], [head[0] - r * 0.9, head[1] - r * 0.95], [head[0], head[1] - r * 1.25], [head[0] + r * 0.9, head[1] - r * 0.95], [head[0] + r * 1.05, head[1] - r * 0.2], [head[0], head[1] - r * 0.42]], true)
  paint(g, d.cap ?? pal.white, pal.ink, LW * 0.8)
  curve(g, [[head[0] - r * 0.8, head[1] - r * 0.4], [head[0], head[1] - r * 0.82], [head[0] + r * 0.82, head[1] - r * 0.62]])
  paint(g, null, pal.ink, LW * 0.45)
}

/** A falcon on its feet at (x, y), looking the way it faces; `nod` is how far it has bent, and `open` its beak. */
function falcon(g: G, pal: Pal, x: number, y: number, s: number, nod: number, open: number): void {
  frame(g, x, y, 0, () => {
    for (const d of [-0.05, 0.06]) { line(g, pal.ink, 0.075, [d, -0.02], [d, -0.14]); line(g, pal.gold, 0.045, [d, -0.02], [d, -0.14]) }
    frame(g, 0, -0.14, nod, () => {
      // Tail, breast, and a wing folded along the back of it.
      poly(g, [[-0.16, -0.02], [-0.36, 0.3], [-0.24, 0.36], [-0.03, 0.06]])
      paint(g, pal.umber, pal.ink, LW)
      line(g, pal.gold, 0.022, [-0.29, 0.25], [-0.2, 0.3])
      curve(g, [[0.03, -0.52], [0.2, -0.36], [0.2, -0.14], [0.08, 0.07], [-0.1, 0.08], [-0.17, -0.12], [-0.14, -0.38]], true)
      paint(g, pal.white, pal.ink, LW)
      for (let i = 0; i < 4; i++) line(g, pal.umber, 0.022, [0.05, -0.31 + i * 0.08], [0.1, -0.27 + i * 0.08], [0.15, -0.31 + i * 0.08])
      curve(g, [[-0.08, -0.47], [0.05, -0.34], [0.04, -0.1], [-0.12, 0.1], [-0.27, 0.24], [-0.24, 0.0], [-0.2, -0.3]], true)
      paint(g, pal.gold, pal.ink, LW)
      for (let i = 0; i < 4; i++) { curve(g, [[-0.19, -0.3 + i * 0.11], [-0.08, -0.24 + i * 0.1], [0.03, -0.3 + i * 0.08]]); paint(g, null, pal.umber, 0.022) }
      frame(g, 0.05, -0.55, nod * 0.3, () => {
        // A hook of a beak: the top of it hangs over the bottom.
        frame(g, 0.06, 0.03, open * 0.5, () => { curve(g, [[0, 0.0], [0.1, 0.02], [0.13, 0.06], [0.02, 0.07]], true); paint(g, pal.gold, pal.ink, LW * 0.7) })
        frame(g, 0.06, 0.0, -open * 0.3, () => { curve(g, [[0, -0.06], [0.13, -0.055], [0.21, 0.02], [0.19, 0.12], [0.13, 0.045], [0, 0.04]], true); paint(g, pal.gold, pal.ink, LW * 0.8) })
        curve(g, [[-0.13, 0.06], [-0.13, -0.07], [-0.02, -0.14], [0.1, -0.09], [0.13, 0.0], [0.08, 0.09], [-0.03, 0.12]], true)
        paint(g, pal.umber, pal.ink, LW)
        curve(g, [[0.02, 0.1], [0.05, 0.02], [0.12, 0.03], [0.08, 0.1]], true)
        paint(g, pal.white)
        disc(g, 0.055, -0.03, 0.036)
        paint(g, pal.saffron, pal.ink, LW * 0.6)
        disc(g, 0.062, -0.03, 0.016)
        paint(g, pal.ink)
        line(g, pal.ink, 0.026, [0.0, -0.085], [0.11, -0.055])
      })
    })
  }, s)
}

/* ------------------------------------------------------------------ the elephant clock */

const AXLE: Pt = [1.34, 1.0]
const REACHES = 0.62
const [RAISED, LOWERED] = [-0.8, 0.66]
const headAt = (a: number): Pt => [AXLE[0] + Math.cos(a) * REACHES, AXLE[1] + Math.sin(a) * REACHES]
const TRUNK = even([[2.52, 2.02], [2.78, 2.2], [2.9, 2.5], [2.98, 2.76], [3.16, 2.98]])

/** More than one shape of it, with one line round all of them. */
const whole = ({ pal }: Live, ...shapes: (() => G)[]): void => { for (const f of shapes) paint(f(), null, pal.ink, LW * 1.8); for (const f of shapes) paint(f(), pal.hide) }
/** What goes down it shows: how much wider it is at `f` of the way, `k` seconds after the ball went in at the vase. */
const swells = (k: number, f: number): number => {
  const at = ((k - 0.2) / 0.62) * 0.92
  return at < -0.5 || at > 1.5 ? 0 : 0.17 * Math.exp(-(((f - at) / 0.14) ** 2))
}
/** The end of it, as if it pointed along x: the mouth there opens for a ball. */
const mouth = (g: G, k: number, fn: (r: number) => void): void => frame(g, 3.165, 2.98, 0.78, () => fn(0.173 + swells(k, 1) / 2))

const elephant: Contraption = contraption<{ drop: number; bite: number; gone: number; gong: number }>({
  name: 'the elephant clock',
  big: true,
  firm: true,
  on: ['RRRDDDRR'],
  clear: () => [[0, 1], [1, 1], [0, 2], [1, 2], [0, 3], [1, 3], [3, 0], [3, 1], [3, 2]],
  make() {
    const p = new Path()
    p.to(0.56, 0)
    p.in(1.52, 0.02, 0.42)
    const drop = p.t
    p.in(...headAt(RAISED), 0.24, 'in')
    const bite = p.t
    p.wait(0.05)
    p.along((f) => headAt(RAISED + (LOWERED - RAISED) * smooth(f)), 0.5, 20)
    const gone = p.t
    p.in(1.98, 1.83, 0.2, 'in')
    const gong = p.t
    // In at the shoulder, under the skin, and down the inside of the trunk.
    p.hide(...TRUNK(0), 0.2)
    for (let i = 1; i <= 6; i++) p.hide(...TRUNK((i / 10) * 0.92), 0.062)
    for (let i = 7; i <= 10; i++) p.in(...TRUNK((i / 10) * 0.92), 0.062)
    p.to(3.5, 3, 2)
    return { path: p, s: { drop, bite, gone, gong } }
  },
  draw(l, s) {
    const { g, pal } = l
    beam(g, pal, 2.96, 3.5, 3.2)
    const hide = pal.hide
    const dark = pal.shade
    // Legs on the far side, then the rest of it.
    const shank = (x: number, w: number) => curve(g, [[x - w * 0.5, 2.5], [x - w * 0.46, 3.06], [x - w * 0.56, 3.38], [x + w * 0.56, 3.38], [x + w * 0.46, 3.06], [x + w * 0.5, 2.5]], true)
    const leg = (x: number, w: number, fill?: string) => {
      if (fill) paint(shank(x, w), fill, pal.ink, LW)
      for (const d of [-0.3, 0, 0.3]) { oval(g, x + d * w, 3.35, 0.05, 0.035); paint(g, pal.white, pal.ink, LW * 0.5) }
      rect(g, x - w * 0.5, 3.08, w, 0.075, pal.gold, pal.ink, LW * 0.7)
    }
    round(g, -0.08, 3.42, 2.32, 0.07, 0.02)
    paint(g, pal.gold, pal.ink, LW)
    leg(0.66, 0.34, dark)
    leg(1.54, 0.32, dark)
    const tail = Math.sin(l.clock * 1.7) * 0.07
    curve(g, [[0.06, 2.1], [-0.14, 2.3], [-0.16 + tail, 2.7]])
    paint(g, null, pal.ink, 0.075)
    paint(g, null, hide, 0.075 - LW * 1.4)
    curve(g, [[-0.16 + tail, 2.66], [-0.23 + tail * 1.4, 2.86], [-0.1 + tail * 1.4, 2.86]], true)
    paint(g, pal.ink)
    whole(l, () => curve(g, [[0.0, 2.24], [0.22, 1.86], [0.8, 1.74], [1.6, 1.74], [2.1, 1.82], [2.32, 2.2], [2.12, 2.7], [1.6, 2.88], [0.8, 2.9], [0.24, 2.86], [0.0, 2.6]], true), () => shank(0.3, 0.42), () => shank(1.88, 0.4))
    leg(0.3, 0.42)
    leg(1.88, 0.4)
    // The cloth.
    for (let i = 0; i < 9; i++) { const x = 0.44 + i * 0.148; line(g, pal.gold, 0.03, [x, 2.6], [x, 2.78 - x * 0.032]) }
    poly(g, [[0.36, 1.78], [1.62, 1.74], [1.66, 2.62], [0.4, 2.66]])
    paint(g, pal.red, pal.ink, LW)
    poly(g, [[0.45, 1.86], [1.54, 1.83], [1.57, 2.53], [0.49, 2.57]])
    paint(g, null, pal.gold, 0.035)
    for (let i = 0; i < 3; i++) { khatam(g, 0.68 + i * 0.33, 2.2, 0.17, 0.39); paint(g, i % 2 ? pal.green : pal.gold, pal.ink, LW * 0.6); disc(g, 0.68 + i * 0.33, 2.2, 0.05); paint(g, pal.white) }
    // The castle, and the man in it who keeps the minutes.
    const [L0, R0] = [0.16, AXLE[0]]
    rect(g, L0 + 0.04, 0.28, R0 - L0, 1.32, pal.plum, pal.ink, LW)
    g.save()
    g.beginPath()
    g.rect(L0 + 0.04, 0.42, R0 - L0, 1.18)
    g.clip()
    for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) { khatam(g, L0 + 0.2 + i * 0.31, 0.56 + k * 0.29, 0.07); paint(g, pal.gold) }
    g.restore()
    const pen = Math.sin((l.since(s.gong) / l.T) * TAU) * 0.16
    const nib: Pt = [0.98 + pen * 0.5, 1.3 + Math.abs(pen) * 0.2]
    disc(g, 0.7, 1.52, 0.4)
    g.save()
    g.beginPath()
    g.rect(0, 1.1, 1.4, 0.5)
    g.clip()
    disc(g, 0.7, 1.6, 0.4)
    paint(g, pal.white, pal.ink, LW * 0.7)
    for (let i = 0; i <= 10; i++) { const a = Math.PI + (i / 10) * Math.PI; line(g, pal.ink, 0.012, [0.7 + Math.cos(a) * 0.34, 1.6 + Math.sin(a) * 0.34], [0.7 + Math.cos(a) * 0.4, 1.6 + Math.sin(a) * 0.4]) }
    g.restore()
    figure(g, pal, 0.7, 1.58, 0.82, { robe: pal.green, sit: true, beard: true }, [nib, [0.52, 1.36]])
    frame(g, ...nib, 0.69 - pen * 1.2, () => line(g, pal.ink, 0.024, [-0.06, 0], [0.15, 0]))
    fist(g, pal, nib, 0.82)
    for (const x of [L0 + 0.04, R0 + 0.02]) { rect(g, x - 0.06, 0.28, 0.12, 1.32, pal.gold, pal.ink, LW); for (let i = 0; i < 5; i++) line(g, pal.red, 0.025, [x - 0.05, 0.62 + i * 0.2], [x + 0.05, 0.54 + i * 0.2]) }
    round(g, 0.04, 1.58, 1.62, 0.17, 0.03)
    paint(g, pal.gold, pal.ink, LW)
    for (let i = 0; i < 9; i++) { disc(g, 0.16 + i * 0.172, 1.665, 0.035); paint(g, i % 2 ? pal.red : pal.green, pal.ink, 0.012) }
    // Its roof, which is the road in.
    beam(g, pal, -0.5, 1.62, 0.2)
    const turn = Math.cos(l.clock * Math.PI)
    line(g, pal.ink, 0.04, [1.02, -0.2], [1.02, -0.34])
    frame(g, 1.02, -0.32, 0, () => {
      curve(g, [[-0.13 * turn, -0.06], [0.02 * turn, 0], [0.1 * turn, -0.06], [0.14 * turn, -0.13], [0.06 * turn, -0.11], [-0.02 * turn, -0.07]], true)
      paint(g, pal.red, pal.ink, LW * 0.7)
    })
    mouth(g, l.since(s.gong), (r) => { oval(g, 0, 0, 0.05, r); paint(g, pal.plum, pal.ink, LW) })
  },
  over(l, s) {
    const { g, pal } = l
    const clang = l.since(s.gong)
    // Head and trunk, as far as the near lip of its mouth: a ball comes out from behind that.
    g.save()
    g.beginPath()
    mouth(g, clang, (r) => { g.moveTo(0, 1); g.ellipse(0, 0, 0.05, r, 0, Math.PI / 2, Math.PI * 1.5); g.lineTo(0, -1); g.lineTo(-2, -1); g.lineTo(-2, 1) })
    g.clip()
    whole(l, () => curve(g, [[2.0, 1.86], [2.16, 1.62], [2.46, 1.54], [2.72, 1.72], [2.8, 2.06], [2.68, 2.38], [2.4, 2.5], [2.1, 2.36]], true), () => taper(g, TRUNK, (f) => 0.44 - 0.12 * f + swells(clang, f), 40))
    g.restore()
    mouth(g, clang, (r) => { g.beginPath(); g.ellipse(0, 0, 0.05, r, 0, Math.PI / 2, Math.PI * 1.5); paint(g, null, pal.ink, LW) })
    for (let i = 1; i < 9; i++) { const f = i / 9; const [x, y] = TRUNK(f); const [u, v] = TRUNK(f + 0.02); const d = Math.hypot(u - x, v - y) || 1; const w = 0.11 - f * 0.02; line(g, pal.shade, 0.02, [x - ((v - y) / d) * w, y + ((u - x) / d) * w], [x + ((v - y) / d) * w * 0.2, y - ((u - x) / d) * w * 0.2]) }
    // Ear, eye, tusk.
    curve(g, [[2.5, 2.4], [2.6, 2.3], [2.62, 2.16]])
    paint(g, null, pal.ink, LW * 0.8)
    curve(g, [[2.6, 2.3], [2.7, 2.52], [2.9, 2.58], [2.76, 2.44], [2.7, 2.28]], true)
    paint(g, pal.white, pal.ink, LW * 0.8)
    curve(g, [[2.42, 1.82], [2.52, 1.76], [2.62, 1.82], [2.52, 1.87]], true)
    paint(g, pal.white, pal.ink, LW * 0.7)
    disc(g, 2.53, 1.82, 0.035)
    paint(g, pal.ink)
    frame(g, 2.1, 1.96, 0, () => {
      curve(g, [[-0.04, -0.2], [0.18, -0.24], [0.28, 0.0], [0.2, 0.34], [0.04, 0.5], [-0.1, 0.3]], true)
      paint(g, pal.hide, pal.ink, LW)
      curve(g, [[0.0, -0.1], [0.14, -0.14], [0.2, 0.02], [0.13, 0.26], [0.02, 0.36]])
      paint(g, null, pal.shade, 0.03)
    }, 1 + Math.sin(l.clock * 2.2) * 0.06 + kick(clang, 0.08, 0.5) * 0.25, 1)
    // The dome the ball goes in under, and the falcon that has it next.
    arch(g, 1.02, 0.21, 0.86, 0.5)
    paint(g, pal.green, pal.ink, LW)
    for (const d of [-0.2, 0, 0.2]) { curve(g, [[1.02 + d * 0.3, -0.24], [1.02 + d * 1.5, -0.02], [1.02 + d * 1.7, 0.2]]); paint(g, null, pal.gold, 0.022) }
    const nod = kick(l.since(s.drop - 0.1), 0.1, 0.55)
    falcon(g, pal, 1.4, 0.2, 0.6, 0.12 + nod * 0.6, nod)
    // The serpent, with the ball in its mouth or on the way back for one.
    const k = l.since(s.bite)
    const d = s.gone - s.bite
    const a = k < d ? RAISED + (LOWERED - RAISED) * smooth(ramp01(k, 0.05, d)) : LOWERED + (RAISED - LOWERED) * smooth(ramp01(k, d + 0.14, d + 0.95)) - wobble(Math.max(0, k - d - 0.95), 0.4, 2) * 0.05
    const snap = 0.35 + 0.65 * Math.max(1 - smooth(ramp01(k, 0, 0.08)), smooth(ramp01(k, d - 0.08, d)))
    frame(g, ...AXLE, a, () => {
      const body = (f: number): Pt => { if (f < 0.62) { const q = ((f / 0.62) * 1.7 + 1.9) * Math.PI; const r = 0.05 + f * 0.242; return [Math.cos(q) * r, Math.sin(q) * r] } const u = (f - 0.62) / 0.38; const q = 3.6 * Math.PI; const r = 0.2; return cubic([Math.cos(q) * r, Math.sin(q) * r], [Math.cos(q) * r + 0.24, Math.sin(q) * r + 0.04], [0.3, 0.25], [REACHES - 0.02, 0.25])(u) }
      taper(g, body, (f) => 0.045 + 0.1 * Math.sin(Math.min(1, f * 1.5) * Math.PI * 0.5), 110)
      paint(g, pal.saffron, pal.ink, LW * 0.8)
      for (let i = 4; i < 15; i++) { const [x, y] = body(i / 15); disc(g, x, y, 0.018); paint(g, pal.red) }
      // Jaws, one each side of it.
      for (const e of [-1, 1]) frame(g, REACHES, 0.16, e * 0.32 * snap, () => {
        curve(g, [[e * 0.02, 0.09], [e * 0.2, 0.02], [e * 0.27, -0.16], [e * 0.24, -0.3], [e * 0.19, -0.14], [e * 0.1, 0.0]], true)
        paint(g, pal.saffron, pal.ink, LW * 0.8)
        poly(g, [[e * 0.2, -0.12], [e * 0.14, -0.15], [e * 0.22, -0.2]])
        paint(g, pal.white, pal.ink, 0.012)
      })
      disc(g, REACHES, 0.23, 0.095)
      paint(g, pal.saffron, pal.ink, LW * 0.8)
      disc(g, REACHES + 0.02, 0.23, 0.036)
      paint(g, pal.white, pal.ink, 0.014)
      disc(g, REACHES + 0.02, 0.22, 0.015)
      paint(g, pal.ink)
      disc(g, 0, 0, 0.075)
      paint(g, pal.gold, pal.ink, LW * 0.8)
    })
    // The vase, and the driver, who feels he should do something about it.
    frame(g, 1.98, 1.88, wobble(clang, 0.6, 3) * 0.12, () => {
      curve(g, [[-0.26, -0.25], [-0.25, -0.19], [-0.22, -0.13], [-0.27, 0.03], [-0.13, 0.15], [0.13, 0.15], [0.27, 0.03], [0.22, -0.13], [0.25, -0.19], [0.26, -0.25]])
      g.closePath()
      paint(g, pal.gold, pal.ink, LW)
      line(g, pal.red, 0.03, [-0.235, -0.02], [0.235, -0.02])
    })
    const hit = l.until(s.gong) < 0.3 ? smooth(1 - l.until(s.gong) / 0.3) : 1 - smooth(ramp01(clang, 0.06, 0.6))
    // Up over his shoulder, and down on its brow.
    const grip: Pt = [2.68 - 0.07 * hit + Math.sin(hit * Math.PI) * 0.1, 0.92 + hit * 0.56]
    figure(g, pal, 2.38, 1.62, 0.92, { robe: pal.white, trim: pal.red, cap: pal.red, sit: true }, [grip, [2.3, 1.38]], 0.03 * hit)
    frame(g, ...grip, -0.6 + hit * 3, () => { line(g, pal.ink, 0.06, [0, 0.05], [0, -0.28]); line(g, pal.umber, 0.034, [0, 0.05], [0, -0.28]); round(g, -0.09, -0.36, 0.18, 0.12, 0.02); paint(g, pal.gold, pal.ink, LW * 0.8) })
    fist(g, pal, grip, 0.92)
  },
})

/* ------------------------------------------------------------------ the castle clock */

const DOORS = 6
const doorAt = (i: number): number => 0.36 + i * 0.656
/** Where the towers stand. */
const GATES = [-0.225, 4.225]
/** A tint for each sign of the zodiac. */
const signs = (pal: Pal): string[] => [pal.red, pal.white, pal.green, pal.saffron, pal.plum, pal.white]

const castle: Contraption = contraption<{ at: number[]; on: number; off: number }>({
  name: 'the castle clock',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2)],
  make() {
    const p = new Path()
    p.to(-0.14, 0)
    const on = p.t
    // The moon has it as far as the other gate.
    const d = 2.5
    p.to(4.14, 0, 4.28 / d)
    const off = p.t
    p.to(4.5, 0)
    return { path: p, s: { on, off, at: Array.from({ length: DOORS }, (_, i) => on + ((doorAt(i) + 0.14) / 4.28) * d) } }
  },
  draw(l, s) {
    const { g, pal } = l
    const wall = pal.sand
    // The wall, and the great wheel of the sky that stands up over it.
    const [cx, cy, R] = [2, -1.62, 0.8]
    disc(g, cx, cy, R)
    paint(g, pal.gold, pal.ink, LW * 1.2)
    const hue = signs(pal)
    const turn = l.clock * 0.16
    for (let i = 0; i < 12; i++) {
      const a = turn + (i / 12) * TAU
      g.beginPath()
      g.arc(cx, cy, R - 0.06, a, a + TAU / 12)
      g.arc(cx, cy, R - 0.3, a + TAU / 12, a, true)
      g.closePath()
      paint(g, hue[i % 6], pal.ink, LW * 0.7)
      const m = a + TAU / 24
      const [x, y] = [cx + Math.cos(m) * (R - 0.18), cy + Math.sin(m) * (R - 0.18)]
      star(g, x, y, 0.028, 0.06, 4 + (i % 4), m)
      paint(g, i % 6 === 1 || i % 6 === 5 ? pal.red : pal.gold, pal.ink, 0.01)
    }
    disc(g, cx, cy, R - 0.32)
    paint(g, pal.deep, pal.ink, LW)
    // Sun and moon, each on a round of its own.
    const sun = l.clock * 0.42
    star(g, cx + Math.cos(sun) * 0.27, cy + Math.sin(sun) * 0.27, 0.08, 0.135, 10, sun)
    paint(g, pal.saffron, pal.ink, LW * 0.6)
    const moon = l.clock * 0.42 + Math.PI + Math.sin(l.clock * 0.11) * 1.6
    disc(g, cx + Math.cos(moon) * 0.27, cy + Math.sin(moon) * 0.27, 0.085)
    paint(g, pal.white, pal.ink, LW * 0.6)
    disc(g, cx, cy, 0.06)
    paint(g, pal.gold, pal.ink, LW * 0.6)

    rect(g, -0.06, -1.4, 4.12, 1.9, wall, pal.ink, LW * 1.2)
    for (let i = 1; i < 12; i++) { const x = -0.42 + i * 0.3725; if (Math.abs(x + 0.16 - cx) < 0.86) continue; poly(g, [[x + 0.03, -1.4], [x + 0.03, -1.55], [x + 0.1, -1.62], [x + 0.17, -1.72], [x + 0.24, -1.62], [x + 0.31, -1.55], [x + 0.31, -1.4]]); paint(g, wall, pal.ink, LW) }
    // Twelve lamps: one more of them every beat.
    const lit = Math.floor(l.clock / 2) % 13
    rect(g, -0.06, -1.38, 4.12, 0.22, pal.gold, pal.ink, LW * 0.7)
    for (let i = 0; i < 12; i++) {
      const x = 0.13 + i * 0.34
      const on = i < lit
      disc(g, x, -1.27, 0.066)
      paint(g, on ? pal.glow : pal.umber, pal.ink, LW * 0.7)
    }
    // The doors. Each has somebody behind it.
    for (let i = 0; i < DOORS; i++) {
      const x = doorAt(i)
      const k = l.since(s.at[i])
      const open = k < 0.18 ? smooth(k / 0.18) : 1 - smooth(ramp01(k, 0.95, 1.25))
      arch(g, x, -0.36, 0.58, 0.76)
      paint(g, i % 2 ? pal.green : pal.red, pal.ink, LW)
      arch(g, x, -0.36, 0.44, 0.65)
      paint(g, pal.plum, pal.ink, LW * 0.8)
      if (open > 0.02) {
        g.save()
        arch(g, x, -0.36, 0.44, 0.65)
        g.clip()
        const rise = (1 - open) * 0.3
        figure(g, pal, x, -0.3 + rise, 0.74, { robe: [pal.saffron, pal.green, pal.white][i % 3], trim: i % 3 === 2 ? pal.red : pal.gold, beard: i % 2 === 0, sit: true }, [[x - 0.13, -0.62 + rise - open * 0.05], [x + 0.13, -0.62 + rise - open * 0.05]])
        g.restore()
      }
      if (open < 0.98) for (const e of [-1, 1]) {
        g.save()
        arch(g, x, -0.36, 0.44, 0.65)
        g.clip()
        const w = 0.22 * (1 - open)
        rect(g, e < 0 ? x - 0.22 : x + 0.22 - w, -1.02, w, 0.7, pal.gold, pal.ink, LW * 0.8)
        for (const y of [-0.78, -0.54]) { frame(g, e < 0 ? x - 0.22 + w / 2 : x + 0.22 - w / 2, y, 0, () => { khatam(g, 0, 0, 0.06); paint(g, pal.red) }, Math.max(0.05, 1 - open), 1) }
        g.restore()
      }
    }
    // Under the ledge, a course of tile.
    for (let i = 0; i < 14; i++) { const x = 0.141 + i * 0.286; khatam(g, x, 0.405, 0.075, 0.39); paint(g, [pal.green, pal.red, pal.gold][i % 3], pal.ink, 0.014) }
    beam(g, pal, -0.5, 4.5, 0.2, false)
    l.each((b, age) => {
      if (age < s.on - 0.2 || age > s.off + 0.12) return
      frame(g, Math.max(GATES[0], Math.min(GATES[1], b.x)), 0, 0, () => {
        g.beginPath()
        g.arc(0, 0, 0.31, -0.5, Math.PI + 0.5)
        g.arc(0, -0.105, 0.255, Math.PI + 0.12, -0.12, true)
        g.closePath()
        paint(g, pal.gold, pal.ink, LW)
      }, 0.72 + 0.28 * smooth(ramp01(Math.min(b.x, 4 - b.x), -0.2, 0.15)))
    })
  },
  over(l, s) {
    const { g, pal } = l
    // A tower at either end, for the moon to come out from behind and go in behind.
    for (const x of GATES) {
      rect(g, x - 0.25, -0.86, 0.5, 1.36, pal.sand, pal.ink, LW * 1.2)
      rect(g, x - 0.28, 0.2, 0.56, 0.11, pal.gold, pal.ink, LW)
      rect(g, x - 0.28, -0.9, 0.56, 0.1, pal.gold, pal.ink, LW)
      arch(g, x, -0.89, 0.56, 0.44)
      paint(g, pal.green, pal.ink, LW)
      for (const d of [-0.09, 0.09]) { curve(g, [[x + d * 0.2, -1.29], [x + d * 1.3, -1.12], [x + d * 1.5, -0.9]]); paint(g, null, pal.gold, 0.02) }
      line(g, pal.ink, 0.03, [x, -1.33], [x, -1.42])
      disc(g, x, -1.45, 0.045)
      paint(g, pal.gold, pal.ink, LW * 0.7)
      arch(g, x, -0.1, 0.2, 0.42)
      paint(g, pal.plum, pal.ink, LW * 0.8)
      khatam(g, x, 0.04, 0.07, 0.39)
      paint(g, pal.red, pal.ink, 0.014)
    }
    void s
  },
})

/* ------------------------------------------------------------------ the peacock */

const HEART: Pt = [1.5, 0.02]
const FAN = 1.72
const PLUMES = 11
const PITCH = Math.PI / (PLUMES - 1)

const peacock: Contraption = contraption<{ on: number; off: number; each: number }>({
  name: 'the peacock',
  big: true,
  firm: true,
  on: ['RUURRRDDR'],
  clear: () => [[1, -1], [2, -1], [1, 0], [2, 0]],
  make() {
    const p = new Path()
    p.to(HEART[0] - FAN, 0)
    const on = p.t
    // Handed on from one eye to the next, all the way round the tail.
    const each = 0.26
    p.along((f) => [HEART[0] + Math.cos(Math.PI + f * Math.PI) * FAN, HEART[1] + Math.sin(Math.PI + f * Math.PI) * FAN], each * (PLUMES - 1), 64)
    const off = p.t
    p.to(3.5, 0)
    return { path: p, s: { on, off, each } }
  },
  draw(l, s) {
    const { g, pal } = l
    beam(g, pal, -0.5, 0.02, 0.24, false)
    beam(g, pal, 2.98, 3.5, 0.24, false)
    const lean = (i: number): number => {
      const t0 = s.on + (i - 0.5) * s.each
      const k = l.since(t0)
      const first = i === 0 ? s.each / 2 : 0
      if (k >= first && k < s.each) return PITCH * (k / s.each - 0.5)
      const u = l.until(t0 + first)
      if (u < 0.34) return -PITCH * 0.5 * smooth(1 - u / 0.34) * (i ? 1 : 0)
      return PITCH * 0.5 * Math.cos((k - s.each) * 5.2) * Math.max(0, 1 - (k - s.each) / 0.9) ** 1.5
    }
    // The last of them comes down on the floor.
    const low = (i: number): number => (i === PLUMES - 1 ? Math.min(0.09, lean(i)) : lean(i))
    const lit = (i: number): number => { const k = l.since(s.on + (i - 0.5) * s.each); return k < s.each ? 1 : Math.max(0, 1 - (k - s.each) / 0.6) }
    // The tail: the short plumes behind, then the long ones, each with an eye.
    for (let i = 0; i < PLUMES - 1; i++) frame(g, ...HEART, -Math.PI / 2 + (i + 0.5) * PITCH + (lean(i) + low(i + 1)) / 2, () => {
      curve(g, [[0, -0.2], [-0.13, -0.9], [-0.15, -1.36], [0, -1.6], [0.15, -1.36], [0.13, -0.9]], true)
      paint(g, pal.deep, pal.ink, LW * 0.8)
      oval(g, 0, -1.37, 0.085, 0.13)
      paint(g, pal.saffron, pal.ink, LW * 0.6)
      oval(g, 0, -1.34, 0.045, 0.07)
      paint(g, pal.plum)
    })
    for (let i = 0; i < PLUMES; i++) frame(g, ...HEART, -Math.PI / 2 + i * PITCH + low(i), () => {
      curve(g, [[0, -0.2], [-0.135, -0.8], [-0.225, -1.4], [-0.265, -1.72], [-0.15, -1.97], [0, -2.06], [0.15, -1.97], [0.265, -1.72], [0.225, -1.4], [0.135, -0.8]], true)
      paint(g, i % 2 ? pal.green : pal.leaf, pal.ink, LW)
      for (let q = 0; q < 7; q++) for (const e of [-1, 1]) line(g, pal.gold, 0.014, [0, -0.62 - q * 0.13], [e * (0.075 + q * 0.014), -0.74 - q * 0.13])
      line(g, pal.white, 0.022, [0, -0.3], [0, -1.44])
      const e = lit(i)
      oval(g, 0, -FAN, 0.205, 0.245)
      paint(g, e > 0.02 ? pal.glow : pal.gold, pal.ink, LW * 0.8)
      oval(g, 0, -FAN + 0.02, 0.145, 0.175)
      paint(g, pal.red, pal.ink, LW * 0.5)
      oval(g, 0, -FAN + 0.04, 0.08, 0.1)
      paint(g, pal.plum)
    })
    // The bird: legs, body, neck. It is looking at the basin, and what is happening behind it is nothing to do with it.
    const [bx, by] = [1.5, -0.12]
    round(g, -0.55, 0.455, 4.1, 0.05, 0.02)
    paint(g, pal.gold, pal.ink, LW)
    for (const d of [-0.1, 0.12]) for (const [ink, w] of [[pal.ink, 0.034], [pal.gold, 0]] as const) {
      line(g, ink, 0.04 + w, [bx + d, by + 0.24], [bx + d + 0.02, 0.41])
      for (const q of [-0.08, 0.05, 0.13]) line(g, ink, 0.026 + w * 0.8, [bx + d + 0.02, 0.41], [bx + d + 0.02 + q, 0.45])
    }
    const nod = Math.sin((l.since(s.on) / l.T) * TAU) * 0.05
    const neck = cubic([bx + 0.02, by - 0.02], [bx + 0.36, by - 0.2], [bx + 0.02, by - 0.72], [bx + 0.28 + nod * 0.4, by - 0.86 + nod])
    const breast = () => curve(g, [[bx - 0.36, by - 0.12], [bx - 0.1, by - 0.3], [bx + 0.24, by - 0.2], [bx + 0.36, by + 0.04], [bx + 0.18, by + 0.27], [bx - 0.14, by + 0.26], [bx - 0.4, by + 0.08]], true)
    const throat = () => taper(g, neck, (f) => 0.4 - 0.27 * f ** 0.7, 24)
    for (const f of [breast, throat]) paint(f(), null, pal.ink, LW * 1.8)
    for (const f of [breast, throat]) paint(f(), pal.teal)
    g.save()
    throat()
    g.clip()
    for (let r = 0; r < 4; r++) for (let q = 0; q < 4 - (r > 2 ? 1 : 0); q++) { const f = 0.1 + r * 0.17; const [x, y] = neck(f); g.beginPath(); g.arc(x - 0.13 + q * 0.085 * (1 - f * 0.4) + 0.02, y + 0.03, 0.045, 0.2, Math.PI - 0.2); paint(g, null, pal.gold, 0.016) }
    g.restore()
    curve(g, [[bx - 0.42, by + 0.12], [bx - 0.3, by - 0.12], [bx + 0.04, by - 0.13], [bx + 0.12, by + 0.05], [bx - 0.08, by + 0.17]], true)
    paint(g, pal.saffron, pal.ink, LW)
    for (let i = 0; i < 4; i++) { curve(g, [[bx - 0.3 + i * 0.1, by - 0.1 + i * 0.01], [bx - 0.26 + i * 0.1, by + 0.04], [bx - 0.32 + i * 0.1, by + 0.13]]); paint(g, null, pal.umber, 0.022) }
    const [hx, hy] = neck(1)
    for (const a of [-2.0, -1.65, -1.3]) { line(g, pal.ink, 0.018, [hx, hy - 0.06], [hx + Math.cos(a) * 0.24, hy + Math.sin(a) * 0.24]); disc(g, hx + Math.cos(a) * 0.25, hy + Math.sin(a) * 0.25, 0.034); paint(g, pal.gold, pal.ink, 0.014) }
    poly(g, [[hx + 0.05, hy - 0.04], [hx + 0.24, hy + 0.05], [hx + 0.05, hy + 0.06]])
    paint(g, pal.gold, pal.ink, LW * 0.8)
    disc(g, hx, hy, 0.1)
    paint(g, pal.teal, pal.ink, LW)
    oval(g, hx + 0.025, hy - 0.015, 0.045, 0.03)
    paint(g, pal.white, pal.ink, 0.012)
    disc(g, hx + 0.035, hy - 0.015, 0.017)
    paint(g, pal.ink)
    // Water, for the washing of hands.
    const [wx, wy] = [bx + 0.52, hy + 0.05]
    curve(g, [[hx + 0.24, wy], [wx + 0.16, wy + 0.1], [wx + 0.26, wy + 0.5], [wx + 0.28, 0.2]])
    paint(g, null, pal.white, 0.05)
    paint(g, null, pal.water, 0.03)
    for (let i = 0; i < 3; i++) { const f = (l.clock * 1.3 + i / 3) % 1; disc(g, wx + 0.16 + f * 0.12, wy + 0.1 + f * f * 0.72, 0.022); paint(g, pal.white) }
    curve(g, [[wx - 0.02, 0.14], [wx + 0.04, 0.38], [wx + 0.2, 0.45], [wx + 0.36, 0.45], [wx + 0.52, 0.38], [wx + 0.58, 0.14]])
    g.closePath()
    paint(g, pal.gold, pal.ink, LW)
    oval(g, wx + 0.28, 0.14, 0.3, 0.055)
    paint(g, pal.water, pal.ink, LW * 0.8)
  },
})

/* ------------------------------------------------------------------ the boat of musicians */

const boat: Contraption = contraption<{ drum: number; pipe: number; harp: number; tap: number }>({
  name: 'the boat of musicians',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, 1), ...row(5, -1)],
  make() {
    const p = new Path()
    p.to(-0.1, 0)
    p.hop(0.62, 0.1, 0.42, 0.42)
    const drum = p.t
    p.hop(1.72, -0.02, 0.5, 0.52)
    // It sits on what comes out of the pipe.
    const pipe = p.t
    p.along((f) => [1.72 + f * 0.1, -0.02 - 0.2 * Math.sin(f * Math.PI) - 0.05 * Math.sin(f * Math.PI * 4)], 0.44, 14)
    p.hop(2.62, 0.06, 0.4, 0.36)
    const harp = p.t
    p.hop(3.72, -0.06, 0.5, 0.56)
    const tap = p.t
    p.hop(4.2, 0, 0.32, 0.16).to(4.5, 0)
    return { path: p, s: { drum, pipe, harp, tap } }
  },
  draw(l, s) {
    const { g, pal } = l
    const rock = Math.sin(l.clock * Math.PI) * 0.012
    // The pond, behind.
    const wave = (y: number, o: number, ink: string, lw: number) => { const pts: Pt[] = []; for (let i = 0; i <= 24; i++) pts.push([-0.4 + i * 0.2, y + (i % 2 ? 0.035 : -0.035) * Math.sin(l.clock * 1.4 + o + i * 0.4)]); curve(g, pts); paint(g, null, ink, lw) }
    round(g, -0.44, 0.94, 4.88, 0.46, 0.05)
    paint(g, pal.water, pal.ink, LW)
    wave(1.03, 0, pal.white, 0.022)
    frame(g, 2, 1.0, rock, () => {
      g.translate(-2, -1.0)
      // A tent for whoever is paying.
      for (const x of [0.98, 3.04]) { line(g, pal.ink, 0.075, [x, 0.8], [x, -0.86]); line(g, pal.gold, 0.045, [x, 0.8], [x, -0.86]) }
      const billow = Math.sin(l.clock * 1.6) * 0.02
      for (let i = 0; i < 9; i++) { const x = 0.75 + i * 0.28; g.beginPath(); g.moveTo(x, -0.9); g.lineTo(x + 0.28, -0.9); g.quadraticCurveTo(x + 0.27, -0.7 + billow * (i % 2 ? 1 : -1), x + 0.14, -0.67 + billow * (i % 2 ? 1 : -1)); g.quadraticCurveTo(x + 0.01, -0.7, x, -0.9); g.closePath(); paint(g, i % 2 ? pal.white : pal.red, pal.ink, LW * 0.8) }
      curve(g, [[0.7, -0.88], [1.2, -1.14], [2.01, -1.3], [2.82, -1.14], [3.32, -0.88]])
      g.closePath()
      paint(g, pal.plum, pal.ink, LW)
      for (let i = 0; i < 5; i++) { khatam(g, 1.21 + i * 0.4, -1.0 - (i === 2 ? 0.1 : i % 4 ? 0.05 : 0), 0.075, 0.39); paint(g, pal.gold) }
      rect(g, 0.7, -0.93, 2.62, 0.07, pal.gold, pal.ink, LW * 0.8)
      disc(g, 2.01, -1.35, 0.05)
      paint(g, pal.gold, pal.ink, LW * 0.8)
      const H1 = 1.12
      const hit = (t: number, up = 0.1) => { const u = l.until(t); const k = l.since(t); return u < up ? smooth(1 - u / up) : Math.max(0, 1 - k / 0.3) }
      // Kettledrums.
      const d = hit(s.drum)
      const beat = Math.abs(Math.sin(l.clock * Math.PI * 2)) * 0.09
      // Duck under the incoming ball on the downstroke.
      const duck = kick(l.since(s.drum - 0.62), 0.29, 0.62)
      figure(g, pal, 0.11, 0.66, H1, { robe: pal.red, trim: pal.gold, sit: true, beard: true, bow: 0.18 * duck }, [[0.36, 0.12 + beat + d * 0.06], [0.5, 0.2 - beat]], 0.08 * duck - 0.06 * d)
      for (const [x, y, r] of [[0.62, 0.36, 0.25]] as const) {
        g.beginPath()
        g.moveTo(x - r, y - 0.05)
        g.bezierCurveTo(x - r, y + 0.42, x + r, y + 0.42, x + r, y - 0.05)
        g.closePath()
        paint(g, pal.gold, pal.ink, LW)
        for (let i = 0; i < 4; i++) line(g, pal.red, 0.02, [x - r + 0.06 + i * 0.13, y - 0.03], [x - 0.12 + i * 0.08, y + 0.2])
        oval(g, x, y - 0.05 + d * 0.02, r, 0.055)
        paint(g, pal.white, pal.ink, LW)
      }
      for (const [x, y, u, v] of [[0.36, 0.12 + beat + d * 0.06, 0.54, Math.min(0.3, 0.2 + beat * 1.1 + d * 0.06)], [0.5, 0.2 - beat, 0.71, 0.3 - beat * 1.1]] as const) { line(g, pal.ink, 0.03, [x, y], [u, v]); disc(g, u, v, 0.026); paint(g, pal.ink) }
      // The pipe.
      const holes: [Pt, Pt] = [[1.57, 0.08], [1.46, -0.006]]
      figure(g, pal, 1.33, 0.66, H1, { robe: pal.white, trim: pal.red, sit: true, cap: pal.green }, holes, -0.035)
      frame(g, 1.35, -0.09, 0.66, () => { round(g, 0, -0.03, 0.36, 0.06, 0.02); paint(g, pal.umber, pal.ink, LW * 0.8); poly(g, [[0.34, -0.035], [0.44, -0.07], [0.44, 0.07], [0.34, 0.035]]); paint(g, pal.gold, pal.ink, LW * 0.8) })
      for (const at of holes) fist(g, pal, at, H1)
      // The harp.
      const pluck = l.since(s.harp)
      const finger = Math.sin(l.clock * TAU * 1.5) * 0.03
      const hands: [Pt, Pt] = [[2.59, 0.22 + finger], [2.69, 0.34 - finger]]
      figure(g, pal, 2.28, 0.66, H1, { robe: pal.saffron, trim: pal.red, sit: true, beard: true }, hands, -0.015)
      curve(g, [[2.42, 0.5], [2.4, 0.2], [2.44, -0.1], [2.56, -0.24], [2.64, -0.2], [2.54, -0.06], [2.5, 0.2], [2.52, 0.48]], true)
      paint(g, pal.plum, pal.ink, LW)
      poly(g, [[2.42, 0.48], [3.02, 0.4], [3.04, 0.48], [2.44, 0.57]])
      paint(g, pal.gold, pal.ink, LW)
      for (let i = 0; i < 6; i++) {
        const a: Pt = [2.48 + 0.02 * Math.max(0, i - 2), 0.3 - i * 0.09]
        const b: Pt = [2.62 + i * 0.075, 0.45 - i * 0.01]
        const m: Pt = [(a[0] + b[0]) / 2 + wobble(pluck, 0.7, 7) * 0.05, (a[1] + b[1]) / 2 + wobble(pluck + 0.02 * i, 0.7, 7) * 0.05]
        curve(g, [a, m, b])
        paint(g, null, pal.white, 0.014)
      }
      fist(g, pal, hands[0], H1)
      // And the tambourine, which sees it off. Keep the near hand around the rim as it tilts.
      const t = hit(s.tap, 0.16)
      const grip: Pt = [3.45 + t * 0.02, 0.24 - t * 0.1]
      figure(g, pal, 3.31, 0.66, H1, { robe: pal.leaf, trim: pal.gold, sit: true, cap: pal.red }, [grip, [3.6, 0.3 - t * 0.06]], -0.05 * t)
      frame(g, 3.68 + t * 0.03, 0.2 - t * 0.04, -0.35 + t * 0.3, () => {
        oval(g, 0, 0, 0.27, 0.085)
        paint(g, pal.white, pal.ink, LW)
        oval(g, 0, 0, 0.27, 0.085)
        paint(g, null, pal.red, 0.035)
        for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + 0.2; disc(g, Math.cos(a) * 0.27, Math.sin(a) * 0.085, 0.026 + (l.since(s.tap) < 0.3 ? 0.008 * Math.sin(l.clock * 60 + i) : 0)); paint(g, pal.gold, pal.ink, 0.012) }
      })
      fist(g, pal, grip, H1)
      // The hull, with somebody's head on both ends of it.
      curve(g, [[-0.32, 0.34], [-0.2, 0.62], [0.3, 0.66], [2, 0.68], [3.8, 0.66], [4.16, 0.6], [4.24, 0.36], [4.32, 0.42], [4.24, 0.84], [3.7, 1.12], [2, 1.18], [0.4, 1.12], [-0.24, 0.86], [-0.38, 0.44]], true)
      paint(g, pal.red, pal.ink, LW * 1.1)
      curve(g, [[-0.31, 0.56], [-0.1, 0.72], [0.6, 0.77], [2, 0.79], [3.6, 0.77], [4.1, 0.72], [4.27, 0.56]])
      paint(g, null, pal.gold, 0.05)
      for (let i = 0; i < 12; i++) { khatam(g, 0.24 + i * 0.33, 0.93, 0.075, 0.39); paint(g, i % 2 ? pal.gold : pal.white, pal.ink, 0.014) }
      for (const [x, e] of [[-0.32, -1], [4.26, 1]] as const) frame(g, x, 0.34, 0, () => { curve(g, [[-0.06, 0.1], [-0.02, -0.12], [0.07, -0.15], [0.12, -0.07], [0.06, 0.0], [0.06, 0.1]], true); paint(g, pal.gold, pal.ink, LW * 0.8); disc(g, 0.05, -0.08, 0.014); paint(g, pal.ink) }, e * 0.9, 0.9)
    })
  },
  over(l) {
    const { g, pal } = l
    // The near side of the water, and the basin it is all in.
    g.save()
    round(g, -0.44, 0.94, 4.88, 0.46, 0.05)
    g.clip()
    const pts: Pt[] = [[-0.6, 1.6]]
    for (let i = 0; i <= 26; i++) pts.push([-0.5 + i * 0.2, 1.13 + (i % 2 ? 0.035 : -0.035) * Math.sin(l.clock * 1.7 + i * 0.5)])
    pts.push([4.8, 1.6])
    curve(g, pts, true)
    paint(g, pal.water, pal.ink, LW * 0.8)
    const q: Pt[] = []
    for (let i = 0; i <= 26; i++) q.push([-0.5 + i * 0.2, 1.22 + (i % 2 ? 0.022 : -0.022) * Math.sin(l.clock * 1.4 + i * 0.4)])
    curve(g, q)
    paint(g, null, pal.white, 0.02)
    for (let i = 0; i < 3; i++) { const x = ((l.clock * 0.22 + i * 1.9) % 5.6) - 0.8; frame(g, x, 1.225 + (i % 2) * 0.025, Math.sin(l.clock * 5 + i) * 0.08, () => { curve(g, [[-0.16, 0], [0.0, -0.05], [0.13, 0], [0.0, 0.05]], true); paint(g, pal.gold, pal.ink, 0.016); poly(g, [[-0.14, 0], [-0.24, -0.055], [-0.24, 0.055]]); paint(g, pal.gold, pal.ink, 0.014) }) }
    g.restore()
    g.save()
    g.beginPath()
    g.moveTo(-0.5, 0.96)
    g.lineTo(-0.38, 0.96)
    g.lineTo(-0.38, 1.34)
    g.lineTo(4.38, 1.34)
    g.lineTo(4.38, 0.96)
    g.lineTo(4.5, 0.96)
    g.lineTo(4.5, 1.47)
    g.lineTo(-0.5, 1.47)
    g.closePath()
    paint(g, pal.gold, pal.ink, LW)
    for (let i = 0; i < 20; i++) { disc(g, -0.3 + i * 0.242, 1.405, 0.03); paint(g, i % 2 ? pal.red : pal.green, pal.ink, 0.01) }
    g.restore()
  },
})

/* ------------------------------------------------------------------ and small ones */

/** The letters, in the order that they count in. */
const ABJAD = ['ا', 'ب', 'ج', 'د', 'ه', 'و', 'ز', 'ح']
const NASKH = '700 $ Amiri, "Scheherazade New", "Noto Naskh Arabic", "Geeza Pro", "Times New Roman", serif'

/** How far apart the two sides of the chain are, by half, and where its wheels are, in a stand of `n`. */
const REEL = 0.2
const reels = (n: number): [number, number] => [0.8 - n, 0.22]
/** The chain that goes round them: how many pots are on it, how many links there are to a pot, and how far each wheel has turned with it. Then, `i` pots on from the one that has the ball, where it is, which way up, how large a pot looks there, and whether that is on its way up. */
function chain({ n, T, since }: Live, s: { on: number; v: number }): { pots: number; links: number; turned: [number, number]; at(i: number): [number, number, number, number, boolean] } {
  const [top, foot] = reels(n)
  // Four pots to a ball, and a link for every tooth of the wheels, which have eight.
  const beat = T / 4
  const links = Math.round((s.v * beat * 4) / (Math.PI * REEL))
  const rise = (foot - top) / s.v
  const bend = (beat * 4) / links
  // Down again as fast as will make it a whole number of them all the way round.
  const pots = Math.round((2 * (rise + bend)) / beat)
  const fall = pots * beat - rise - 2 * bend
  const now = since(s.on) + 0.02 / s.v
  return {
    pots, links, turned: [((now - rise) / bend) * Math.PI, (now / bend) * Math.PI],
    at(i) {
      const t = (now + i * beat) % (pots * beat)
      const [f, d, h] = [(t - rise) / bend, (t - rise - bend) / fall, (t - rise - bend - fall) / bend]
      const up = f < 0.5 || h > 0.5
      if (f < 0) return [0.1 - REEL, foot - t * s.v, 0, 1, up]
      if (f < 1) return [0.1 - Math.cos(f * Math.PI) * REEL, top - Math.sin(f * Math.PI) * REEL, f * Math.PI, 1 - 0.38 * smooth(ramp01(f, 0, 0.6)), up]
      if (h < 0) return [0.1 + REEL, top + d * (foot - top), Math.PI, 0.62, up]
      return [0.1 + Math.cos(h * Math.PI) * REEL, foot + Math.sin(h * Math.PI) * REEL, (1 + h) * Math.PI, 0.62 + 0.38 * smooth(ramp01(h, 0.4, 1)), up]
    },
  }
}
/** The pots on it, from the bottom of one wheel round to the top of the other if they are on their way `up` and in front of what is in them, or else the rest. */
function pots(l: Live, s: { on: number; v: number }, up: boolean): void {
  const { g, pal } = l
  const c = chain(l, s)
  for (let i = 0; i < c.pots; i++) {
    const [x, y, a, k, rising] = c.at(i)
    if (rising === up) frame(g, x, y, a, () => {
      curve(g, [[-0.225, -0.02], [-0.205, 0.06], [-0.22, 0.17], [-0.11, 0.27], [0.11, 0.27], [0.22, 0.17], [0.205, 0.06], [0.225, -0.02]])
      g.closePath()
      paint(g, pal.red, pal.ink, LW)
      line(g, pal.gold, 0.026, [-0.19, 0.14], [0.19, 0.14])
    }, k)
  }
}

/** Where the swape is hung, how far out its spoon is, and the way it points, down for a ball and up with one. */
/** How high the water stands in the pipe. */
function level(l: Live, s: { on: number; m: number; step: number }): number {
  const k = (l.since(s.on) / l.T) * 6
  const up = k < s.m ? Math.floor(k) + smooth(Math.min(1, (k % 1) / 0.72)) : s.m * (1 - smooth(ramp01(k, s.m + 0.3, 5.9)))
  return 0.2 - up * s.step
}
const HINGE: Pt = [0.42, -0.72]
const SPOON = 0.98
const [DIPPED, POURED] = [2.18, 3.36]
const ladle = (a: number, cx: number): Pt => [cx + HINGE[0] + Math.cos(a) * SPOON - Math.sin(a) * -0.12, HINGE[1] + Math.sin(a) * SPOON + Math.cos(a) * -0.12 - 0.06]

/** Which way it points. */
function dips(l: Live, s: { at: number; top: number }): number {
  const [k, d] = [l.since(s.at), s.top - s.at]
  return k < d ? DIPPED + (POURED - DIPPED) * smooth(ramp01(k, 0.04, d)) : POURED + (DIPPED - POURED) * smooth(ramp01(k, d + 0.24, Math.min(l.T - 0.06, d + 0.95)))
}

/** Where the bowl is: it goes down with whatever is put in it, tips, and bobs up to be sunk again. */
function bowl(l: Live, s: { in: number; low: number }): [number, number, number] {
  const k = l.since(s.in)
  const d = s.low - s.in
  const tip = kick(k - d + 0.06, 0.12, 0.4) * 0.55
  if (k < d) return [0, 0.2 + 0.76 * smooth(k / d), Math.sin((k / d) * TAU * 1.5) * 0.05 + tip]
  const back = ramp01(k, d + 0.2, d + 0.6)
  const bob = k > d + 0.6 ? wobble(k - d - 0.6, 0.6, 2) * 0.05 : 0
  return [0, 0.96 - 0.76 * smooth(back) - bob, tip]
}

/* ------------------------------------------------------------------ the door */

/** What the two dragons hang from, how far down they hold a ball, and how far out they go for it. */
const RING = -0.44
const HANG = 0.735
const OUT = 0.925
const held = (c: number, a: number): Pt => [c + Math.sin(a) * HANG, RING + Math.cos(a) * HANG]

/** The knockers he made for the palace door at Diyar Bakr. */
const knockers = contraption<{ in: number; knock: number; out: number; c: number }>({
  name: 'the two dragons',
  weight: 1.8,
  on: ['RRR', 'RRRR'],
  leans: (on) => row(runOf(on), -1),
  make(_rng, on) {
    const n = runOf(on)
    const c = n / 2 - 0.5
    const p = new Path()
    p.to(...held(c, -OUT))
    const at = p.t
    p.wait(0.08)
    p.along((f) => held(c, -OUT * Math.cos((f * Math.PI) / 2)), 0.42, 16)
    const knock = p.t
    p.along((f) => held(c, OUT * Math.sin((f * Math.PI) / 2)), 0.42, 16)
    p.wait(0.05)
    const out = p.t
    p.to(n - 0.5, 0)
    return { path: p, s: { in: at, knock, out, c } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    // A leaf of the door, studded.
    round(g, s.c - 0.4, -0.5, 0.8, 0.98, 0.06)
    paint(g, pal.plum, pal.ink, LW)
    for (const x of [-0.31, 0.31]) for (const y of [-0.41, -0.01, 0.39]) { khatam(g, s.c + x, y, 0.055); paint(g, pal.gold, pal.ink, LW * 0.6) }
    khatam(g, s.c, 0.16, 0.24)
    paint(g, null, pal.gold, 0.024)
    beam(g, pal, -0.5, s.c - 0.62, 0.23, false)
    beam(g, pal, s.c + 0.62, n - 0.5, 0.23, false)
  },
  over(l, s) {
    const { g, pal } = l
    const [d, e] = [s.knock - s.in, s.out - s.knock]
    const k = l.since(s.in)
    const q = l.since(s.knock)
    // One goes out for it and brings it in; the other takes it from there.
    const one = k < 0.08 ? -OUT : k < d ? -OUT * Math.cos((((k - 0.08) / (d - 0.08)) * Math.PI) / 2) : -OUT * smooth(ramp01(k, d + 0.06, Math.min(l.T - 0.06, d + 0.7)))
    const two = q < 0.42 ? OUT * Math.sin(((q / 0.42) * Math.PI) / 2) : q < e ? OUT : OUT * (1 - smooth(ramp01(q, e + 0.16, Math.min(l.T - 0.06, e + 0.8))))
    // The under jaw drops right out of the way to let it in, and to let it go.
    dragonet(g, pal, s.c, two, 1, q < e ? 1 : Math.max(0, 1 - (q - e) / 0.08, 1 - l.until(s.knock) / 0.08), smooth(ramp01(q, e - 0.07, e)) * (1 - smooth(ramp01(q, e + 0.3, e + 0.54))))
    dragonet(g, pal, s.c, one, -1, k < d ? 1 : Math.max(0, 1 - (k - d) / 0.08, 1 - l.until(s.in) / 0.08), Math.max(1 - smooth(ramp01(k, 0, 0.08)), 1 - smooth(ramp01(l.until(s.in), 0.2, 0.44))))
    // The lion's head that they hang from, which has the pin in its mouth.
    star(g, s.c, RING + 0.02, 0.155, 0.215, 12)
    paint(g, pal.saffron, pal.ink, LW * 0.5)
    disc(g, s.c, RING + 0.02, 0.125)
    paint(g, pal.gold, pal.ink, LW * 0.8)
    for (const x of [-0.045, 0.045]) { disc(g, s.c + x, RING - 0.01, 0.018); paint(g, pal.ink); disc(g, s.c + x * 2.1, RING - 0.08, 0.035); paint(g, pal.gold, pal.ink, LW * 0.6) }
    poly(g, [[s.c - 0.025, RING + 0.035], [s.c + 0.025, RING + 0.035], [s.c, RING + 0.065]])
    paint(g, pal.ink)
    curve(g, [[s.c - 0.05, RING + 0.085], [s.c, RING + 0.07], [s.c + 0.05, RING + 0.085]])
    paint(g, null, pal.ink, 0.016)
  },
})
/** One of them, hung by the tail at `a` from the plumb, with its jaws round what is at the end of it, or the under one as far off that as it will go. */
function dragonet(g: G, pal: Pal, c: number, a: number, side: 1 | -1, bite: number, gape: number): void {
  const fill = side < 0 ? pal.green : pal.red
  frame(g, c, RING, -a, () => {
    // Tail, a coil of the body, a neck, a head.
    const spine = even([[0.02, 0.06], [0.2, 0.12], [0.25, 0.27], [0.1, 0.33], [0.04, 0.22], [0.16, 0.16], [0.31, 0.28], [0.32, 0.48], [0.25, 0.6]])
    taper(g, spine, (f) => 0.05 + 0.075 * Math.sin(Math.min(1, f * 1.2) * Math.PI * 0.62), 34, true)
    paint(g, fill, pal.ink, LW * 0.8)
    for (let i = 5; i < 17; i++) { const [x, y] = spine(i / 18); disc(g, x, y, 0.016); paint(g, pal.gold) }
    // A wing, for show.
    curve(g, [[0.29, 0.34], [0.44, 0.24], [0.5, 0.1], [0.42, 0.14], [0.38, 0.07], [0.33, 0.14], [0.27, 0.12], [0.24, 0.26]], true)
    paint(g, pal.gold, pal.ink, LW * 0.7)
    for (const [x, y] of [[0.44, 0.17], [0.38, 0.14], [0.32, 0.18]] as const) line(g, pal.ink, 0.013, [0.29, 0.29], [x, y])
    frame(g, 0.235, 0.6, 0.12, () => {
      const open = 0.5 - bite * 0.2
      // Jaws round the ball, with one line round the two of them; a crest, an ear, an eye.
      const jaws = [() => frame(g, 0, 0, open * 0.55, () => curve(g, [[0.07, -0.04], [-0.02, -0.07], [-0.16, -0.17], [-0.3, -0.14], [-0.36, -0.03], [-0.3, -0.06], [-0.2, -0.09], [-0.1, 0.0], [0.03, 0.06]], true)), () => frame(g, 0, 0, -open * 0.55 - gape * 0.95, () => curve(g, [[0.07, 0.03], [0.02, 0.12], [-0.1, 0.25], [-0.24, 0.28], [-0.28, 0.22], [-0.18, 0.2], [-0.08, 0.1], [-0.02, 0.0]], true))]
      for (const f of jaws) { f(); paint(g, null, pal.ink, LW * 1.6) }
      for (const f of jaws) { f(); paint(g, fill) }
      curve(g, [[0.02, -0.04], [0.12, -0.12], [0.18, -0.06], [0.1, 0.0]], true)
      paint(g, pal.gold, pal.ink, LW * 0.6)
      disc(g, -0.045, -0.045, 0.03)
      paint(g, pal.white, pal.ink, LW * 0.6)
      disc(g, -0.05, -0.042, 0.012)
      paint(g, pal.ink)
    })
  }, side, 1)
}

/** What the scoop of the flute turns on, how far it goes over, and where a ball in it is by then. */
const [HUB, TIPS]: [Pt, number] = [[0.04, 0.5], 1.12]
const scooped = (f: number): Pt => { const a = f * TIPS; const [x, y] = [-0.12 + f * 0.1, -0.29]; return [HUB[0] + x * Math.cos(a) - y * Math.sin(a), HUB[1] + x * Math.sin(a) + y * Math.cos(a)] }

export const jazari: Realm = {
  id: 'jazari',
  school: 'Ingenious devices, after al-Jazari, 1206',
  names: [['Second Hour at', 'A Lift for', 'The Court of', 'Tenth Shape of', 'A Vessel for', 'The Patience of'], ['the Falcon’s Gate', 'the Copper Basin', 'the Constant Ball', 'the Forty Balls', 'the Serpent’s Turn', 'the Star Tiles']],
  pals: [
    { ground: '#14493f', star: '#1b5a4d', line: '#d0a850', ink: '#17211c', gold: '#dfb04a', red: '#c4442f', white: '#f7eed8', green: '#3f9a82', saffron: '#ea9a34', plum: '#70334f', umber: '#8a5a34', skin: '#f0cba4', hide: '#bcb2a4', shade: '#958b7e', sand: '#e3c890', leaf: '#6fae5c', teal: '#1f8f7f', water: '#7cc4ae', deep: '#0c2f29', glow: '#fbe3a0' },
    { ground: '#6d2231', star: '#7f2d3a', line: '#dcb060', ink: '#26100f', gold: '#e2b455', red: '#d2573a', white: '#fbf0dc', green: '#2f8a78', saffron: '#ee9f3d', plum: '#3c2a4c', umber: '#8f5b38', skin: '#f3cfa9', hide: '#c3b6a8', shade: '#9a8c80', sand: '#ebd09a', leaf: '#7fae58', teal: '#1f8576', water: '#79bfae', deep: '#43131d', glow: '#fde3a6' },
    { ground: '#8cc3b1', star: '#a2d2c1', line: '#fbf5e2', ink: '#1d312b', gold: '#dba73c', red: '#c3432f', white: '#fdf6e6', green: '#1f7a68', saffron: '#e88f2e', plum: '#6a3350', umber: '#7f5230', skin: '#f0c9a2', hide: '#cfc6b8', shade: '#a59b8d', sand: '#f0d9a6', leaf: '#5d9c4a', teal: '#17705f', water: '#459f9c', deep: '#1f7a68', glow: '#fff3c6' },
  ],
  ring: { fill: '#dfb04a', ink: '#17211c', lw: 0.04, bead: '#c4442f', n: 16 },
  ball: (g, b, pal) => glass(g, b, pal.ink, 0.026, sliver(pal.gold, 0.1)),
  ground(g, pal, rng, { free }) {
    // Star and cross, each tile with a glaze of its own.
    rect(g, 0, 0, W, H, pal.ground)
    for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) { g.globalAlpha = rng.range(0, 0.13); rect(g, x - 0.5, y - 0.5, 1, 1, rng.bool() ? pal.star : pal.deep) }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const [a, b] = [x + 0.5, y + 0.5]
      g.globalAlpha = 1
      khatam(g, a, b, 0.5)
      paint(g, pal.star)
      g.globalAlpha = rng.range(0, 0.16)
      paint(g, rng.bool() ? pal.line : pal.deep)
      g.globalAlpha = 0.5
      khatam(g, a, b, 0.49)
      paint(g, null, pal.deep, 0.035)
      g.globalAlpha = 0.34
      khatam(g, a, b, 0.465)
      paint(g, null, pal.line, 0.016)
      g.globalAlpha = free(x, y) ? 0.5 : 0.2
      const k = rng.int(0, 3)
      if (k === 0) { khatam(g, a, b, 0.2, 0.39); paint(g, null, pal.line, 0.02); disc(g, a, b, 0.05); paint(g, pal.line) }
      else if (k === 1) for (let i = 0; i < 8; i++) { const q = (i / 8) * TAU; oval(g, a + Math.cos(q) * 0.15, b + Math.sin(q) * 0.15, 0.085, 0.034, q); paint(g, i % 2 ? pal.line : null, pal.line, 0.012) }
      else for (let i = 0; i < 4; i++) { const q = (i / 4) * TAU + 0.785; curve(g, [[a, b], [a + Math.cos(q - 0.5) * 0.16, b + Math.sin(q - 0.5) * 0.16], [a + Math.cos(q) * 0.28, b + Math.sin(q) * 0.28], [a + Math.cos(q + 0.5) * 0.16, b + Math.sin(q + 0.5) * 0.16]], true); paint(g, null, pal.line, 0.016) }
    }
    for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) { g.globalAlpha = 0.3; khatam(g, x, y, 0.1, 0.39); paint(g, null, pal.line, 0.016) }
    g.globalAlpha = 1
  },
  track(g, pal, run) {
    g.lineCap = 'butt'
    runPath(g, run)
    paint(g, null, pal.ink, 0.64)
    paint(g, null, pal.gold, 0.58)
    paint(g, null, pal.ink, 0.46)
    paint(g, null, pal.white, 0.42)
    runMarks(run, 0.25, (x, y, a, i) => { for (const e of [-1, 1]) { disc(g, x - Math.sin(a) * 0.26 * e, y + Math.cos(a) * 0.26 * e, 0.026); paint(g, i % 2 ? pal.red : pal.green) } })
    ends(run, (x, y, a) => frame(g, x, y, a, () => {
      round(g, -0.07, -0.37, 0.11, 0.74, 0.03)
      paint(g, pal.gold, pal.ink, LW)
      for (const e of [-1, 1]) { disc(g, -0.015, e * 0.4, 0.055); paint(g, pal.red, pal.ink, LW * 0.7) }
    }))
  },
  kit: [
    elephant,
    castle,
    peacock,
    boat,
    contraption<{ on: number; off: number }>({
      name: 'the cup-bearer',
      weight: 1.8,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.to(-0.02, 0)
        const at = p.t
        p.in(n - 0.98, 0, 0.62 * n - 0.1, 'inout')
        const off = p.t
        p.to(n - 0.5, 0)
        return { path: p, s: { on: at, off } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        round(g, -0.42, 0.4, n - 0.16, 0.09, 0.03)
        paint(g, pal.gold, pal.ink, LW)
        // A cupboard at either end. One of them comes out with every ball, and goes in to be sent round again.
        for (const x of [-0.3, n - 0.7]) { arch(g, x, 0.4, 0.4, 0.84); paint(g, pal.plum, pal.ink, LW) }
        g.save()
        g.beginPath()
        g.rect(-0.5, -1, n, 2)
        g.clip()
        l.near(0.3, 0.3, ([bx], age) => {
          const f = ramp01(age, s.on - 0.5, s.on)
          const out = ramp01(age, s.off + 0.04, s.off + 0.54)
          if (f <= 0 || out >= 1) return
          // All the way in, past the post, before he is gone.
          const x = (age < s.on ? -0.02 : age > s.off ? n - 0.98 : bx) - 0.9 * (1 - smooth(f)) + 0.9 * smooth(out)
          const bow = kick(age - s.off, 0.14, 0.4) * 0.03
          // Fit whole steps between the two stops. Both shoes are down when the ball comes and goes.
          const step = (n - 0.96) / Math.round((n - 0.96) / 0.2)
          const feet = stride(x - 0.23, 0.375, (x + 0.02) / (2 * step), step, 0.28)
          const rise = (0.375 - Math.min(feet[0][1], feet[1][1])) * 0.28
          for (const [k, [fx, fy]] of [[1, feet[1]], [0, feet[0]]] as const) {
            const hip: Pt = [x - 0.19 - k * 0.04, 0.16 - rise]
            const ankle: Pt = [fx, fy - 0.045]
            const shin = [hip, elbow(hip, ankle, 0.098, 0.098, -1), ankle] as Pt[]
            line(g, pal.ink, 0.075 + LW, ...shin)
            line(g, k ? pal.sand : pal.white, 0.075, ...shin)
            curve(g, [[fx - 0.05, fy - 0.035], [fx + 0.03, fy - 0.03], [fx + 0.13, fy - 0.035], [fx + 0.08, fy + 0.02], [fx - 0.045, fy + 0.02]], true)
            paint(g, pal.saffron, pal.ink, LW * 0.7)
          }
          const grip: Pt = [x - 0.125, 0.23 + bow]
          figure(g, pal, x - 0.21, 0.24 - rise, 0.66, { robe: pal.red, cap: pal.saffron }, [grip, [x + 0.07, 0.25 + bow]], bow * 2)
          oval(g, x + 0.02, 0.225 + bow, 0.2, 0.045)
          paint(g, pal.gold, pal.ink, LW * 0.8)
          fist(g, pal, grip, 0.66)
        })
        g.restore()
      },
      over(l) {
        const { g, pal, n } = l
        for (const [x, e] of [[-0.3, 1], [n - 0.7, -1]] as const) {
          rect(g, x - e * 0.215 - 0.08, -0.46, 0.16, 0.96, pal.green, pal.ink, LW)
          disc(g, x - e * 0.215, -0.5, 0.055)
          paint(g, pal.gold, pal.ink, LW * 0.8)
        }
      },
    }),
    jets,
    contraption<{ at: number[] }>({
      name: 'the lock with letters',
      weight: 1.6,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        const at: number[] = []
        for (let i = 0; i < n; i++) { p.to(i, 0); at.push(p.t) }
        p.to(n - 0.5, 0)
        return { path: p, s: { at } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        round(g, -0.47, -0.49, n - 0.06, 0.98, 0.1)
        paint(g, pal.umber, pal.ink, LW)
        round(g, -0.41, -0.43, n - 0.18, 0.86, 0.07)
        paint(g, null, pal.gold, 0.025)
        rect(g, -0.485, -0.215, n - 0.03, 0.43, pal.white)
        for (const y of [-0.215, 0.215]) line(g, pal.ink, LW * 0.8, [-0.47, y], [n - 0.53, y])
        // It opens for the one ball, and is spun shut behind it.
        for (let i = 0; i < n; i++) {
          const k = l.since(s.at[i] + 0.3)
          const free = l.T - 0.62
          const way = i % 2 ? -1 : 1
          const a = k < free ? way * Math.PI * smooth(k / free) : way * Math.PI
          frame(g, i, 0, a, () => {
            disc(g, 0, 0, 0.44)
            paint(g, pal.gold, pal.ink, LW)
            for (const e of [-1, 1]) {
              g.beginPath()
              g.arc(0, 0, 0.36, e > 0 ? 0.68 : Math.PI + 0.68, e > 0 ? Math.PI - 0.68 : TAU - 0.68)
              g.closePath()
              paint(g, [pal.red, pal.green, pal.plum][i % 3], pal.ink, LW * 0.8)
              for (let q = 0; q < 3; q++) { const b = e * Math.PI / 2 + (q - 1) * 0.42; frame(g, Math.cos(b) * 0.3, Math.sin(b) * 0.3, b + Math.PI / 2, () => say(g, ABJAD[(q + i * 2) % 8], 0, 0, 0.13, NASKH, pal.white, l.flip)) }
            }
            g.save()
            disc(g, 0, 0, 0.44)
            g.clip()
            rect(g, -0.5, -0.215, 1, 0.43, pal.white, pal.ink, LW * 0.8)
            g.restore()
            disc(g, 0, 0, 0.44)
            paint(g, null, pal.ink, LW)
          })
          for (let q = 0; q < 8; q++) { const b = a + (q / 8) * TAU + 0.39; frame(g, i + Math.cos(b) * 0.4, Math.sin(b) * 0.4, 0, () => { disc(g, 0, 0, 0.02); paint(g, pal.ink) }) }
        }
        for (let i = 0; i < n; i++) { poly(g, [[i - 0.05, -0.49], [i + 0.05, -0.49], [i, -0.4]]); paint(g, pal.white, pal.ink, LW * 0.6) }
      },
    }),
    contraption<{ on: number; v: number; rise: number }>({
      name: 'the chain of pots',
      weight: 1.5,
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(-0.1, 0.2)
        const at = p.t
        const rise = n - 0.62
        const v = 1.25
        p.to(-0.1, 0.2 - rise, v)
        p.hop(0, 0.5 - n, 0.14, 0.02)
        return { path: p, s: { on: at, v, rise } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const [top, foot] = reels(n)
        for (const x of [-0.42, 0.44]) { rect(g, x - 0.035, 0.53 - n, 0.07, n - 0.05, pal.umber, pal.ink, LW * 0.8) }
        for (const y of [top, foot]) rect(g, -0.46, y - 0.0375, 0.94, 0.075, pal.umber, pal.ink, LW * 0.8)
        const c = chain(l, s)
        for (const [i, y] of [top, foot].entries()) { star(g, 0.1, y, 0.145, 0.195, 8, c.turned[i] + TAU / 16); paint(g, pal.gold, pal.ink, LW * 0.8); disc(g, 0.1, y, 0.045); paint(g, pal.red, pal.ink, 0.014) }
        for (let i = 0; i < c.pots * c.links; i++) {
          const [[x, y, a], [u, v, b]] = [c.at(i / c.links), c.at((i + 1) / c.links)]
          for (const [ink, w] of [[pal.ink, 0.045], [pal.gold, 0.018]] as const) { line(g, ink, w, [x + Math.sin(a) * 0.05, y - Math.cos(a) * 0.05], [u - Math.sin(b) * 0.05, v + Math.cos(b) * 0.05]); oval(g, x, y, 0.032, 0.05, a); paint(g, null, ink, w) }
        }
        // Down again, upside down and empty.
        pots(l, s, false)
      },
      over(l, s) {
        pots(l, s, true)
      },
    }),
    contraption<{ on: number; m: number; step: number }>({
      name: 'the pump with two pistons',
      weight: 1.3,
      firm: true,
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const m = n * 2 - 1
        const step = (n - 0.72) / m
        const p = new Path(0, 0.5)
        p.to(0, 0.16, 1.3)
        const at = p.t
        // Six strokes to a ball, one side and then the other: no waiting for the water in between.
        for (let i = 0; i < m; i++) p.along((f) => [0, 0.16 - step * (i + smooth(Math.min(1, f / 0.72)))], 1 / 3, 10)
        p.to(0, 0.5 - n, 1.4)
        return { path: p, s: { on: at, m, step } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const go = Math.cos((l.since(s.on) / l.T) * 6 * Math.PI)
        const beamAt = -0.5
        // The beam, and what hangs from its ends.
        for (const e of [-1, 1]) {
          const d = e * go * 0.12
          line(g, pal.ink, 0.1, [e * 0.3, 0.27], [e * 0.2, 0.27])
          line(g, pal.gold, 0.055, [e * 0.3, 0.27], [e * 0.2, 0.27])
          rect(g, e * 0.37 - 0.1, -0.12, 0.2, 0.52, pal.water, pal.ink, LW)
          rect(g, e * 0.37 - 0.1, -0.12, 0.2, 0.17 + d, pal.deep)
          line(g, pal.ink, 0.045, [e * 0.37, beamAt + d], [e * 0.37, 0.06 + d])
          line(g, pal.sand, 0.02, [e * 0.37, beamAt + d], [e * 0.37, 0.06 + d])
          rect(g, e * 0.37 - 0.1, 0.03 + d, 0.2, 0.07, pal.red, pal.ink, LW * 0.7)
          rect(g, e * 0.37 - 0.1, -0.12, 0.2, 0.52, null, pal.ink, LW)
          for (const y of [-0.13, 0.36]) rect(g, e * 0.37 - 0.13, y, 0.26, 0.06, pal.gold, pal.ink, LW * 0.8)
        }
        poly(g, [[-0.44, beamAt - go * 0.12 * 1.15 - 0.035], [0.44, beamAt + go * 0.12 * 1.15 - 0.035], [0.44, beamAt + go * 0.12 * 1.15 + 0.035], [-0.44, beamAt - go * 0.12 * 1.15 + 0.035]])
        paint(g, pal.umber, pal.ink, LW)
        // The pipe, and the water in it, which goes up by a stroke at a time and all comes down at once.
        rect(g, -0.23, 0.56 - n, 0.46, n - 0.08, pal.deep, pal.ink, LW)
        const y = level(l, s)
        rect(g, -0.215, y, 0.43, 0.47 - y, pal.water)
      },
      over(l, s) {
        const { g, pal, n } = l
        const y = level(l, s)
        g.save()
        g.globalAlpha *= 0.45
        rect(g, -0.215, y, 0.43, Math.min(0.3, 0.47 - y), pal.water)
        g.restore()
        curve(g, [[-0.21, y], [-0.1, y - 0.025], [0, y + 0.01], [0.1, y - 0.025], [0.21, y]])
        paint(g, null, pal.white, 0.026)
        g.save()
        g.globalAlpha *= 0.5
        line(g, pal.white, 0.03, [-0.15, 0.7 - n], [-0.15, 0.3])
        g.restore()
        for (const q of [0.52 - n, 0.42]) rect(g, -0.29, q, 0.58, 0.075, pal.gold, pal.ink, LW)
        for (let i = 1; i < n; i++) rect(g, -0.25, 0.46 - i + 0.02, 0.5, 0.04, pal.red, pal.ink, LW * 0.7)
        // The pin that the beam rocks on.
        disc(g, 0, -0.5, 0.045)
        paint(g, pal.gold, pal.ink, LW * 0.8)
      },
    }),
    contraption<{ at: number[]; y: number[] }>({
      name: 'from beak to beak',
      weight: 1.7,
      on: ['DDD', 'DDDD'],
      make(_rng, on) {
        const n = runOf(on)
        const m = n === 2 ? 3 : 4
        const p = new Path(0, -0.5)
        const at: number[] = []
        const y: number[] = []
        for (let i = 0; i < m; i++) {
          const side = i % 2 ? 1 : -1
          const by = -0.2 + (i * (n - 0.42)) / m
          if (i) p.in(side * 0.03, by, 0.17, 'in')
          else p.fall(side * 0.03, by)
          at.push(p.t)
          y.push(by)
          p.wait(0.07)
          p.in(side * 0.02, by + 0.13, 0.13)
        }
        p.ramp(0, n - 0.5, 1, 2.6)
        return { path: p, s: { at, y } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        for (const x of [-0.46, 0.46]) { line(g, pal.ink, 0.07, [x, -0.5], [x, n - 0.5]); line(g, pal.gold, 0.04, [x, -0.5], [x, n - 0.5]) }
        s.y.forEach((y, i) => { for (const [ink, w] of [[pal.ink, 0.075], [pal.gold, 0.042]] as const) line(g, ink, w, [i % 2 ? 0.46 : -0.46, y + 0.31], [i % 2 ? 0.21 : -0.21, y + 0.31]) })
      },
      over(l, s) {
        const { g, pal } = l
        s.at.forEach((t, i) => {
          const side = i % 2 ? 1 : -1
          const k = l.since(t)
          const nod = k < 0.2 ? smooth(k / 0.2) : 1 - smooth(ramp01(k, 0.24, 0.7))
          const open = 1 - smooth(Math.min(ramp01(l.until(t), 0, 0.22), ramp01(k, 0.22, 0.36)))
          frame(g, side * 0.28, s.y[i] + 0.3, 0, () => falcon(g, pal, 0, 0, 0.48, -0.08 + nod * 0.26, open), -side, 1)
        })
      },
    }),
    contraption<{ at: number; top: number; cx: number }>({
      name: 'the swape',
      weight: 2.3,
      on: ['RUR', 'RURR', 'RRUR', 'RRURR'],
      clear: (on) => (on.startsWith('RR') ? [[0, -1]] : []),
      leans: (on) => (on.startsWith('RR') ? [[-1, -1]] : [[-1, -1], [-1, 0]]),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        p.to(...ladle(DIPPED, cx))
        const at = p.t
        p.wait(0.04)
        p.along((f) => ladle(DIPPED + (POURED - DIPPED) * smooth(f), cx), 0.56, 20)
        const top = p.t
        // Down the inside of the beam, which is a gutter.
        p.to(cx + 0.42, -1, 2.2, 'in')
        p.to(...exitOf(on))
        return { path: p, s: { at, top, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        beam(g, pal, -0.5, s.cx - 0.26, 0.2, !!s.cx)
        beam(g, pal, s.cx + 0.42, ex, -0.8, ex > s.cx + 0.6)
        frame(g, s.cx, 0, 0, () => {
          // The post, and water that it was meant for.
          round(g, -0.47, 0.44, 0.97, 0.06, 0.02)
          paint(g, pal.gold, pal.ink, LW)
          for (const x of [HINGE[0] - 0.07, HINGE[0] + 0.07]) { line(g, pal.ink, 0.085, [x, 0.44], [HINGE[0], HINGE[1]]); line(g, pal.umber, 0.05, [x, 0.44], [HINGE[0], HINGE[1]]) }
          curve(g, [[-0.42, 0.3], [-0.36, 0.47], [0.0, 0.49], [0.14, 0.47], [0.2, 0.3]])
          g.closePath()
          paint(g, pal.green, pal.ink, LW)
          oval(g, -0.11, 0.3, 0.31, 0.05)
          paint(g, pal.water, pal.ink, LW * 0.8)
          frame(g, ...HINGE, dips(l, s), () => {
            // From the hinge out: a gutter with a spoon on the end of it.
            curve(g, [[0.02, -0.06], [SPOON - 0.26, -0.09], [SPOON - 0.17, -0.25], [SPOON, -0.34], [SPOON + 0.17, -0.27], [SPOON + 0.25, -0.1], [SPOON + 0.2, 0.05], [SPOON - 0.08, 0.05], [SPOON - 0.2, 0.0], [0.02, 0.0]], true)
            paint(g, pal.gold, pal.ink, LW)
            line(g, pal.red, 0.022, [0.04, -0.038], [SPOON - 0.26, -0.045])
          })
          disc(g, ...HINGE, 0.07)
          paint(g, pal.red, pal.ink, LW)
        })
      },
      over(l, s) {
        const { g, pal } = l
        frame(g, s.cx + HINGE[0], HINGE[1], dips(l, s), () => {
          curve(g, [[SPOON - 0.25, -0.08], [SPOON - 0.02, -0.1], [SPOON + 0.25, -0.08], [SPOON + 0.17, -0.27], [SPOON, -0.34], [SPOON - 0.17, -0.25]], true)
          paint(g, pal.gold, pal.ink, LW * 0.9)
        })
      },
    }),
    contraption<{ in: number; out: number; cx: number }>({
      name: 'the perpetual flute',
      weight: 2.4,
      on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      clear: (on) => (on.startsWith('RR') ? [[0, 1]] : [[-1, 1]]),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path().to(cx - 0.34, 0).hop(cx + scooped(0)[0], scooped(0)[1], 0.16, 0.04)
        const at = p.t
        p.wait(0.1).along((f) => { const [x, y] = scooped(f * f); return [cx + x, y] }, 0.34, 12)
        const out = p.t
        p.hop(cx + 0.46, 1, 0.26, 0.02).to(...exitOf(on))
        return { path: p, s: { in: at, out, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        beam(g, pal, -0.5, s.cx - 0.34, 0.2, !!s.cx)
        beam(g, pal, s.cx + 0.42, ex, 1.2, ex > s.cx + 0.6)
        const k = l.since(s.in)
        const d = s.out - s.in
        const f = k < 0.1 ? 0 : k < d ? ((k - 0.1) / (d - 0.1)) ** 2 : k < d + 0.16 ? 1 : (1 - smooth(ramp01(k, d + 0.16, d + 0.62))) + wobble(Math.max(0, k - d - 0.6), 0.6, 2) * 0.06
        const played = smooth(ramp01(k, d, d + 0.08)) * (1 - smooth(ramp01(k, d + 0.7, Math.min(d + 0.95, l.T))))
        frame(g, s.cx, 0, 0, () => {
          round(g, -1.4, 1.44, 1.86, 0.06, 0.02)
          paint(g, pal.gold, pal.ink, LW)
          // The tank it is emptied into. The air has to go somewhere.
          line(g, pal.ink, 0.09, [-0.24, 1.3], [-0.5, 1.3], [-0.5, 1.02], [-0.66, 1.02])
          line(g, pal.gold, 0.05, [-0.24, 1.3], [-0.5, 1.3], [-0.5, 1.02], [-0.66, 1.02])
          round(g, -0.32, 0.92, 0.74, 0.54, 0.04)
          paint(g, pal.gold, pal.ink, LW)
          const full = k < d ? 0.35 : 0.35 + 0.5 * smooth(ramp01(k, d, d + 0.3)) * (1 - ramp01(k, d + 0.5, l.T))
          rect(g, -0.26, 0.98, 0.62, 0.42, pal.deep, pal.ink, LW * 0.7)
          rect(g, -0.25, 1.39 - full * 0.4, 0.6, full * 0.4, pal.water)
          for (let i = 0; i < 4; i++) { arch(g, -0.175 + i * 0.155, 1.4, 0.13, 0.36); paint(g, null, pal.gold, 0.026) }
          // The scoop, on a post, with a weight at the back of it to bring it round again.
          for (const e of [-0.06, 0.06]) line(g, pal.ink, 0.075, [HUB[0] + e * 0.4, HUB[1]], [HUB[0] + e * 2.2, 0.92])
          for (const e of [-0.06, 0.06]) line(g, pal.umber, 0.04, [HUB[0] + e * 0.4, HUB[1]], [HUB[0] + e * 2.2, 0.92])
          // Off the lip of it, and in by a hole in the lid: the last of it falls away from the lip.
          oval(g, 0.34, 0.935, 0.07, 0.02)
          paint(g, pal.deep, pal.ink, LW * 0.6)
          const [q0, q1] = [ramp01(k, d - 0.06, d + 0.06), ramp01(k, d + 0.16, d + 0.34)]
          if (q0 > 0 && q1 < 1) {
            const fall = (u: number): Pt => [0.325 + Math.sin(u * Math.PI) * 0.015, 0.68 + u * 0.25]
            curve(g, [0, 0.5, 1].map((u) => fall(q1 ** 2 + (q0 - q1 ** 2) * u)))
            paint(g, null, pal.ink, 0.03 + 0.045 * (1 - q1))
            paint(g, null, pal.water, 0.045 * (1 - q1))
          }
          frame(g, HUB[0], HUB[1], f * TIPS, () => {
            line(g, pal.ink, 0.08, [-0.04, -0.02], [-0.3, 0.2])
            line(g, pal.umber, 0.045, [-0.04, -0.02], [-0.3, 0.2])
            disc(g, -0.31, 0.21, 0.075)
            paint(g, pal.gold, pal.ink, LW)
            curve(g, [[-0.42, -0.24], [-0.36, -0.06], [-0.18, 0.03], [0.02, 0.02], [0.2, -0.1], [0.3, -0.18], [0.16, -0.16], [0.0, -0.09], [-0.16, -0.08], [-0.28, -0.14], [-0.34, -0.26]], true)
            paint(g, pal.red, pal.ink, LW)
          })
          khatam(g, HUB[0], HUB[1], 0.075, l.clock * 0.3)
          paint(g, pal.gold, pal.ink, LW * 0.7)
          // He has not stopped for breath in eight hundred years. He has not got any.
          const holes: [Pt, Pt] = [[-0.71, 1.0 + played * Math.sin(l.clock * 20) * 0.012], [-0.81, 0.93 + played * Math.cos(l.clock * 17) * 0.012]]
          figure(g, pal, -1.0, 1.46, 0.98, { robe: pal.saffron, trim: pal.red, cap: pal.white, sit: true }, holes, 0.02, 1)
          line(g, pal.ink, 0.07, [-0.945, 0.83], [-0.6, 1.08])
          line(g, pal.umber, 0.042, [-0.945, 0.83], [-0.6, 1.08])
          for (const at of holes) fist(g, pal, at, 0.98)
        })
      },
    }),
    contraption<{ in: number; low: number; cx: number }>({
      name: 'the bowl that sinks',
      weight: 2.3,
      on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      clear: (on) => (on.startsWith('RR') ? [[0, 1]] : []),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        p.to(cx - 0.3, 0)
        p.hop(cx - 0.02, 0.2, 0.2, 0.06)
        const at = p.t
        p.along((f) => [cx - 0.02 + Math.sin(f * 9) * 0.02 * (1 - f), 0.2 + 0.76 * smooth(f)], 0.6, 18)
        const low = p.t
        p.hop(cx + 0.44, 1, 0.24, 0.05)
        p.to(...exitOf(on))
        return { path: p, s: { in: at, low, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        beam(g, pal, -0.5, s.cx - 0.4, 0.2, !!s.cx)
        beam(g, pal, s.cx + 0.4, ex, 1.2, ex > s.cx + 0.6)
        frame(g, s.cx, 0, 0, () => {
          // A tank with a glass front, and a gate in the side of it that nothing seems to come out of but the ball.
          rect(g, -0.4, 0.24, 0.87, 1.2, pal.water)
          line(g, pal.white, 0.02, [-0.36, 0.24], [0.38, 0.24])
          line(g, pal.ink, LW * 0.6, [0.46, 0.76], [0.46, 1.22])
          poly(g, [[-0.44, 0.16], [-0.36, 0.16], [-0.36, 1.36], [0.38, 1.36], [0.38, 1.22], [0.46, 1.22], [0.46, 1.46], [-0.44, 1.46]])
          paint(g, pal.gold, pal.ink, LW)
          rect(g, 0.38, 0.16, 0.08, 0.6, pal.gold, pal.ink, LW)
          for (const y of [0.74, 1.2]) rect(g, 0.355, y, 0.13, 0.05, pal.gold, pal.ink, LW * 0.8)
          for (let i = 0; i < 5; i++) { const y = 0.46 + i * 0.18; line(g, pal.ink, 0.012, [-0.36, y], [i % 2 ? -0.24 : -0.29, y]) }
          const [x, y, a] = bowl(l, s)
          frame(g, x, y, a, () => { g.beginPath(); g.ellipse(0, 0.02, 0.25, 0.055, 0, 0, TAU); paint(g, pal.umber, pal.ink, LW * 0.8) })
          const k = l.since(s.in)
          for (let i = 0; i < 5; i++) { const f = (k - 0.12 - i * 0.13) / 0.7; if (f <= 0 || f >= 1) continue; disc(g, -0.2 + ((i * 0.37) % 0.4) + Math.sin(f * 9 + i) * 0.02, 0.9 - f * 0.66, 0.022 + (i % 2) * 0.012); paint(g, pal.white, pal.ink, 0.01) }
        })
      },
      over(l, s) {
        const { g, pal } = l
        frame(g, s.cx, 0, 0, () => {
          const [x, y, a] = bowl(l, s)
          frame(g, x, y, a, () => {
            g.beginPath()
            g.moveTo(-0.25, 0.01)
            g.quadraticCurveTo(-0.22, 0.27, 0, 0.27)
            g.quadraticCurveTo(0.22, 0.27, 0.25, 0.01)
            g.quadraticCurveTo(0, 0.09, -0.25, 0.01)
            g.closePath()
            paint(g, pal.red, pal.ink, LW)
            line(g, pal.gold, 0.022, [-0.19, 0.15], [0, 0.185], [0.19, 0.15])
          })
          // What is in front of it is water too.
          g.save()
          g.globalAlpha *= 0.3
          rect(g, -0.345, 0.24, 0.71, 1.105, pal.water)
          g.restore()
          line(g, pal.white, 0.03, [-0.3, 0.4], [-0.3, 1.16])
        })
      },
    }),
    knockers,
  ],
  props: [
    {
      // The works, as he drew them: every wheel lettered, and all of them going.
      w: 3, h: 2, max: 1,
      draw(g, pal) {
        round(g, 0.08, 0.08, 2.84, 1.84, 0.06)
        paint(g, pal.sand, pal.ink, LW)
        round(g, 0.15, 0.15, 2.7, 1.7, 0.03)
        paint(g, null, pal.red, 0.018)
        for (const [x, y] of [[0.92, 1.08], [1.93, 0.72], [2.42, 1.18]] as const) line(g, pal.umber, 0.07, [x, y], [x, 1.71])
        line(g, pal.ink, 0.03, [0.3, 1.74], [2.7, 1.74])
      },
      live(g, pal, clock) {
        const gear = (x: number, y: number, n: number, a: number, fill: string, c: string, u: number, v: number) => {
          const r = n * 0.038
          star(g, x, y, r - 0.045, r + 0.04, n, a)
          paint(g, fill, pal.ink, LW * 0.8)
          disc(g, x, y, r * 0.66)
          paint(g, pal.sand, pal.ink, LW * 0.6)
          line(g, pal.umber, 0.07, [x, y], [x, y + r * 0.66])
          for (let i = 0; i < 4; i++) line(g, fill, 0.045, [x, y], [x + Math.cos(a + (i / 4) * TAU) * r * 0.66, y + Math.sin(a + (i / 4) * TAU) * r * 0.66])
          disc(g, x, y, 0.055)
          paint(g, pal.ink)
          say(g, c, u, v, 0.15, NASKH, pal.red)
        }
        const a = clock * 0.35
        gear(0.92, 1.08, 16, a, pal.gold, 'ا', 1.4, 0.5)
        gear(1.93, 0.72, 12, -(a * 16) / 12 - 0.013, pal.red, 'ب', 2.36, 0.27)
        gear(2.42, 1.18, 6.0, (a * 16) / 6 + 0.72, pal.green, 'ج', 2.66, 0.9)
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal) {
        // A lamp on chains.
        for (const x of [-0.2, 0, 0.2]) line(g, pal.line, 0.018, [0.5, 0.05], [0.5 + x, 0.72])
        curve(g, [[0.22, 0.7], [0.36, 0.98], [0.2, 1.24], [0.34, 1.52], [0.42, 1.58], [0.36, 1.72], [0.64, 1.72], [0.58, 1.58], [0.66, 1.52], [0.8, 1.24], [0.64, 0.98], [0.78, 0.7]])
        g.closePath()
        paint(g, pal.white, pal.ink, LW)
        line(g, pal.gold, 0.06, [0.405, 0.98], [0.595, 0.98])
        line(g, pal.red, 0.05, [0.32, 0.78], [0.68, 0.78])
        for (let i = 0; i < 3; i++) { khatam(g, 0.33 + i * 0.17, 1.24, 0.07, 0.39); paint(g, i % 2 ? pal.red : pal.green, pal.ink, 0.014) }
        disc(g, 0.5, 0.06, 0.04)
        paint(g, pal.gold, pal.ink, 0.016)
      },
      live(g, pal, clock, rng) {
        const f = 1 + Math.sin(clock * 7 + rng.next() * 6) * 0.12 + Math.sin(clock * 11.3) * 0.08
        curve(g, [[0.42, 0.68], [0.43, 0.58], [0.5 + Math.sin(clock * 5) * 0.015, 0.4 - (f - 1) * 0.2], [0.57, 0.58], [0.58, 0.68]], true)
        paint(g, pal.saffron, pal.ink, 0.016)
      },
    },
    {
      w: 3, h: 1, max: 1,
      draw(g, pal, rng) {
        // The heading of a page.
        poly(g, [[0.05, 0.5], [0.3, 0.16], [2.7, 0.16], [2.95, 0.5], [2.7, 0.84], [0.3, 0.84]])
        paint(g, pal.gold, pal.ink, LW)
        poly(g, [[0.2, 0.5], [0.37, 0.25], [2.63, 0.25], [2.8, 0.5], [2.63, 0.75], [0.37, 0.75]])
        paint(g, pal.plum, pal.ink, LW * 0.7)
        for (const x of [0.42, 2.58]) { khatam(g, x, 0.5, 0.12, 0.39); paint(g, pal.red, pal.ink, 0.016); disc(g, x, 0.5, 0.04); paint(g, pal.gold) }
        const words = rng.pick(['الكرة الزرقاء', 'كتاب الحيل', 'حيلة بديعة'])
        say(g, words, 1.5, 0.5, fit(g, words, NASKH, 1.7, 0.36), NASKH, pal.glow)
      },
    },
    {
      w: 2, h: 2, max: 1,
      draw(g, pal) {
        // An astrolabe.
        disc(g, 1, 1.1, 0.8)
        paint(g, pal.gold, pal.ink, LW * 1.2)
        for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU; line(g, pal.ink, i % 6 ? 0.01 : 0.02, [1 + Math.cos(a) * 0.79, 1.1 + Math.sin(a) * 0.79], [1 + Math.cos(a) * (i % 6 ? 0.74 : 0.7), 1.1 + Math.sin(a) * (i % 6 ? 0.74 : 0.7)]) }
        disc(g, 1, 1.1, 0.68)
        paint(g, pal.deep, pal.ink, LW * 0.8)
        g.save()
        disc(g, 1, 1.1, 0.68)
        g.clip()
        for (let i = 0; i < 6; i++) { disc(g, 1, 1.1 - 0.12 - i * 0.05, 0.12 + i * 0.13); paint(g, null, pal.line, 0.012) }
        g.restore()
        curve(g, [[0.78, 0.34], [0.84, 0.18], [1, 0.12], [1.16, 0.18], [1.22, 0.34]])
        g.closePath()
        paint(g, pal.gold, pal.ink, LW)
        disc(g, 1, 0.12, 0.09)
        paint(g, null, pal.ink, 0.06)
        paint(g, null, pal.gold, 0.028)
      },
      live(g, pal, clock) {
        frame(g, 1, 1.1, clock * 0.12, () => {
          disc(g, 0, 0, 0.6)
          paint(g, null, pal.gold, 0.05)
          disc(g, 0.17, 0, 0.36)
          paint(g, null, pal.gold, 0.045)
          for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3; const r = 0.28 + (i % 3) * 0.07; curve(g, [[Math.cos(a) * 0.58, Math.sin(a) * 0.58], [Math.cos(a + 0.12) * (r + 0.1), Math.sin(a + 0.12) * (r + 0.1)], [Math.cos(a + 0.05) * r, Math.sin(a + 0.05) * r]]); paint(g, null, pal.gold, 0.026); disc(g, Math.cos(a + 0.05) * r, Math.sin(a + 0.05) * r, 0.025); paint(g, pal.red) }
        })
        frame(g, 1, 1.1, 0.5 + Math.sin(clock * 0.3) * 0.5, () => { poly(g, [[-0.7, 0], [0, -0.035], [0.7, 0], [0, 0.035]]); paint(g, pal.white, pal.ink, 0.016) })
        disc(g, 1, 1.1, 0.05)
        paint(g, pal.red, pal.ink, LW * 0.6)
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal, rng) {
        // A cypress, and a tree in flower leaning on it: there is one in the corner of every garden in every one of these.
        line(g, pal.umber, 0.09, [0.4, 1.88], [0.4, 1.6])
        curve(g, [[0.4, 0.1], [0.56, 0.7], [0.62, 1.3], [0.52, 1.68], [0.4, 1.74], [0.28, 1.68], [0.18, 1.3], [0.24, 0.7]], true)
        paint(g, pal.teal, pal.ink, LW)
        for (let i = 0; i < 7; i++) { curve(g, [[0.3 - i * 0.005, 0.62 + i * 0.15], [0.4, 0.7 + i * 0.15], [0.5 + i * 0.005, 0.62 + i * 0.15]]); paint(g, null, pal.gold, 0.016) }
        const bough: Pt[] = [[0.6, 1.92], [0.56, 1.5], [0.7, 1.1], [0.62, 0.72], [0.76, 0.4]]
        const along = even(bough)
        const flowers = Array.from({ length: 9 }, (_, i): Pt => [0.66 + rng.range(-0.18, 0.24), 0.32 + i * 0.12])
        for (const [ink, w] of [[pal.ink, 0.03], [pal.umber, 0]] as const) {
          for (const at of flowers) line(g, ink, w + 0.018, along(ramp01(1.82 - at[1], 0, 1.56)), at)
          curve(g, bough)
          paint(g, null, ink, w + 0.04)
        }
        for (const [i, [x, y]] of flowers.entries()) {
          for (let q = 0; q < 5; q++) { const a = (q / 5) * TAU + i; disc(g, x + Math.cos(a) * 0.05, y + Math.sin(a) * 0.05, 0.038); paint(g, i % 3 ? pal.white : pal.red, pal.ink, 0.012) }
          disc(g, x, y, 0.028)
          paint(g, pal.gold)
        }
        curve(g, [[0.04, 1.94], [0.3, 1.84], [0.5, 1.88], [0.72, 1.83], [0.96, 1.94]])
        g.closePath()
        paint(g, pal.leaf, pal.ink, LW)
      },
    },
    {
      w: 1, h: 1, max: 1,
      draw(g, pal) {
        // A ewer.
        curve(g, [[0.52, 0.32], [0.78, 0.29], [0.92, 0.42], [0.86, 0.62], [0.66, 0.7]])
        paint(g, null, pal.ink, 0.085)
        paint(g, null, pal.gold, 0.045)
        curve(g, [[0.32, 0.66], [0.16, 0.52], [0.16, 0.28], [0.06, 0.2]])
        paint(g, null, pal.ink, 0.1)
        paint(g, null, pal.gold, 0.06)
        curve(g, [[0.4, 0.2], [0.44, 0.36], [0.28, 0.56], [0.34, 0.8], [0.5, 0.86], [0.66, 0.8], [0.72, 0.56], [0.56, 0.36], [0.6, 0.2]])
        g.closePath()
        paint(g, pal.gold, pal.ink, LW)
        curve(g, [[0.38, 0.2], [0.5, 0.08], [0.62, 0.2]])
        g.closePath()
        paint(g, pal.red, pal.ink, LW)
        khatam(g, 0.5, 0.6, 0.12, 0.39)
        paint(g, pal.green, pal.ink, 0.016)
        rect(g, 0.36, 0.86, 0.28, 0.06, pal.gold, pal.ink, LW)
      },
    },
    {
      w: 1, h: 1, max: 1,
      draw(g, pal) {
        // One tile that they were pleased with.
        khatam(g, 0.5, 0.5, 0.44)
        paint(g, pal.white, pal.ink, LW)
        khatam(g, 0.5, 0.5, 0.38)
        paint(g, null, pal.green, 0.03)
        for (let i = 0; i < 8; i++) { const q = (i / 8) * TAU; frame(g, 0.5, 0.5, q, () => { curve(g, [[0.06, 0], [0.16, -0.06], [0.3, 0], [0.16, 0.06]], true); paint(g, i % 2 ? pal.red : pal.gold, pal.ink, 0.014) }) }
        disc(g, 0.5, 0.5, 0.07)
        paint(g, pal.green, pal.ink, 0.016)
      },
    },
    {
      w: 2, h: 2, max: 1,
      draw(g, pal) {
        // The man himself, getting it down on paper.
        round(g, 0.06, 1.72, 1.88, 0.2, 0.05)
        paint(g, pal.red, pal.ink, LW)
        for (let i = 0; i < 7; i++) { khatam(g, 0.22 + i * 0.26, 1.82, 0.06, 0.39); paint(g, pal.gold) }
        poly(g, [[1.06, 1.42], [1.84, 1.42], [1.72, 1.72], [1.18, 1.72]])
        paint(g, pal.umber, pal.ink, LW)
        frame(g, 1.44, 1.02, 0, () => {
          rect(g, -0.36, -0.42, 0.76, 0.8, pal.white, pal.ink, LW)
          disc(g, 0.02, -0.06, 0.2)
          paint(g, null, pal.red, 0.026)
          star(g, 0.02, -0.06, 0.08, 0.13, 8)
          paint(g, pal.gold, pal.ink, 0.014)
          for (let i = 0; i < 3; i++) line(g, pal.ink, 0.014, [-0.28, 0.2 + i * 0.055], [0.3 - i * 0.08, 0.2 + i * 0.055])
        })
        figure(g, pal, 0.62, 1.72, 1.6, { robe: pal.teal, trim: pal.gold, cap: pal.white, beard: true, sit: true }, [[1.24, 1.1], [1.1, 1.3]], 0.03, 1)
        line(g, pal.ink, 0.03, [1.24, 1.12], [1.34, 0.94])
      },
    },
    {
      w: 2, h: 2, max: 1,
      draw(g, pal) {
        // Two birds, one tree, and no disagreement.
        const crowns = [[0.74, 0.92, 0.2], [1.26, 0.92, 0.2], [0.66, 0.54, 0.22], [1.34, 0.54, 0.22], [1, 0.3, 0.24], [1, 0.72, 0.22]] as const
        for (const [ink, w] of [[pal.ink, 0.06], [pal.umber, 0.035]] as const) for (const [x, y] of crowns) line(g, ink, w, [1, y + 0.3], [x, y])
        curve(g, [[0.94, 1.86], [0.97, 1.2], [1, 0.5], [1.03, 1.2], [1.06, 1.86]], true)
        paint(g, pal.umber, pal.ink, 0.024)
        curve(g, [[0.1, 1.94], [0.5, 1.8], [1, 1.86], [1.5, 1.8], [1.9, 1.94]])
        g.closePath()
        paint(g, pal.leaf, pal.ink, LW)
        for (const [x, y, r] of crowns) {
          disc(g, x, y, r)
          paint(g, pal.green, pal.ink, 0.022)
          for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; oval(g, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.26, r * 0.12, a); paint(g, pal.leaf) }
          disc(g, x, y, r * 0.36)
          paint(g, pal.red, pal.ink, 0.018)
          poly(g, [[x - 0.03, y - r * 0.32], [x, y - r * 0.56], [x + 0.03, y - r * 0.32]])
          paint(g, pal.gold, pal.ink, 0.012)
        }
        for (const d of [-1, 1]) frame(g, 1 + d * 0.56, 1.44, 0, () => {
          for (const q of [-0.05, 0.06]) line(g, pal.red, 0.03, [q, 0.18], [q, 0.4], [q - 0.08, 0.4])
          curve(g, [[0.2, 0.06], [0.42, 0.3], [0.38, 0.4], [0.16, 0.2]], true)
          paint(g, pal.plum, pal.ink, 0.022)
          curve(g, [[-0.24, -0.02], [-0.12, -0.16], [0.12, -0.1], [0.26, 0.08], [0.1, 0.22], [-0.14, 0.18]], true)
          paint(g, pal.saffron, pal.ink, 0.026)
          curve(g, [[-0.06, -0.04], [0.1, -0.04], [0.26, 0.12], [0.06, 0.12]], true)
          paint(g, pal.teal, pal.ink, 0.02)
          disc(g, -0.2, -0.17, 0.095)
          paint(g, pal.saffron, pal.ink, 0.024)
          poly(g, [[-0.28, -0.2], [-0.4, -0.13], [-0.28, -0.12]])
          paint(g, pal.red, pal.ink, 0.016)
          disc(g, -0.22, -0.19, 0.018)
          paint(g, pal.ink)
          for (const a of [-0.3, 0, 0.3]) line(g, pal.ink, 0.016, [-0.18, -0.26], [-0.18 + a * 0.2, -0.36])
        }, d, 1)
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal) {
        // A candle that tells the time: an hour burned is a ball in the bowl.
        round(g, 0.12, 1.66, 0.76, 0.22, 0.06)
        paint(g, pal.gold, pal.ink, LW)
        curve(g, [[0.22, 1.66], [0.34, 1.52], [0.34, 1.44], [0.66, 1.44], [0.66, 1.52], [0.78, 1.66]])
        g.closePath()
        paint(g, pal.gold, pal.ink, LW)
        for (let i = 0; i < 4; i++) { khatam(g, 0.24 + i * 0.175, 1.77, 0.06, 0.39); paint(g, i % 2 ? pal.red : pal.green, pal.ink, 0.012) }
        rect(g, 0.38, 0.56, 0.24, 0.88, pal.white, pal.ink, LW)
        for (let i = 0; i < 6; i++) line(g, i % 2 ? pal.red : pal.ink, 0.018, [0.405, 0.68 + i * 0.13], [0.47, 0.68 + i * 0.13])
        // The falcon on the side of it, minding what it has in its beak.
        frame(g, 0.89, -0.041, 0, () => {
          line(g, pal.ink, 0.06, [0.64, 1.26], [0.86, 1.26])
          line(g, pal.gold, 0.03, [0.64, 1.26], [0.86, 1.26])
          for (const x of [0.765, 0.815]) { line(g, pal.ink, 0.046, [x, 1.15], [x, 1.235]); line(g, pal.gold, 0.02, [x, 1.15], [x, 1.235]) }
          curve(g, [[0.66, 1.2], [0.72, 0.94], [0.86, 0.88], [0.9, 0.98], [0.82, 1.18], [0.74, 1.34]], true)
          paint(g, pal.hide, pal.ink, 0.024)
          disc(g, 0.84, 0.86, 0.075)
          paint(g, pal.hide, pal.ink, 0.022)
          poly(g, [[0.9, 0.83], [0.98, 0.89], [0.89, 0.91]])
          paint(g, pal.gold, pal.ink, 0.014)
          disc(g, 0.85, 0.845, 0.014)
          paint(g, pal.ink)
          disc(g, 0.94, 0.97, 0.045)
          paint(g, pal.gold, pal.ink, 0.016)
        }, -0.83, 0.83)
        for (const y of [1.005, 1.265]) rect(g, 0.36, y - 0.03, 0.28, 0.06, pal.gold, pal.ink, LW * 0.7)
        curve(g, [[0.06, 1.24], [0.1, 1.36], [0.26, 1.36], [0.3, 1.24]])
        g.closePath()
        paint(g, pal.red, pal.ink, 0.024)
        for (const [ink, w] of [[pal.ink, 0.055], [pal.gold, 0.026]] as const) line(g, ink, w, [0.18, 1.37], [0.21, 1.47], [0.36, 1.49])
        line(g, pal.ink, 0.02, [0.5, 0.56], [0.5, 0.46])
      },
      live(g, pal, clock, rng) {
        const o = rng.next() * 6
        const f = 1 + Math.sin(clock * 6 + o) * 0.1 + Math.sin(clock * 10.7) * 0.07
        curve(g, [[0.43, 0.46], [0.44, 0.34], [0.5 + Math.sin(clock * 4 + o) * 0.02, 0.16 - (f - 1) * 0.24], [0.56, 0.34], [0.57, 0.46]], true)
        paint(g, pal.saffron, pal.ink, 0.018)
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal) {
        // A gazelle, and the hedge it is about to be over.
        for (let i = 0; i < 6; i++) { const x = 0.16 + i * 0.34; curve(g, [[x - 0.13, 0.96], [x - 0.1, 0.8], [x, 0.74], [x + 0.1, 0.8], [x + 0.13, 0.96]], true); paint(g, i % 2 ? pal.leaf : pal.green, pal.ink, 0.02); disc(g, x, 0.82, 0.03); paint(g, i % 2 ? pal.red : pal.white, pal.ink, 0.012) }
        frame(g, 0.08, 0.077, 0, () => {
          for (const q of [[[0.56, 0.44], [0.36, 0.56], [0.14, 0.56]], [[0.62, 0.48], [0.46, 0.66], [0.24, 0.7]], [[1.2, 0.42], [1.42, 0.52], [1.62, 0.42]], [[1.16, 0.46], [1.32, 0.62], [1.54, 0.58]]] as Pt[][]) { line(g, pal.ink, 0.075, ...q); line(g, pal.sand, 0.038, ...q) }
          for (const [ink, w] of [[pal.ink, 0.062], [pal.sand, 0.028]] as const) for (const q of [[[1.37, 0.09], [1.27, 0.03], [1.16, 0.09]], [[1.44, 0.06], [1.34, -0.04], [1.2, -0.02]], [[0.52, 0.38], [0.4, 0.28], [0.36, 0.36]]] as Pt[][]) { curve(g, q); paint(g, null, ink, w) }
          curve(g, [[0.48, 0.34], [0.8, 0.3], [1.14, 0.26], [1.34, 0.1], [1.44, 0.14], [1.32, 0.34], [1.24, 0.5], [0.9, 0.52], [0.6, 0.54]], true)
          paint(g, pal.sand, pal.ink, 0.026)
          curve(g, [[0.66, 0.5], [0.9, 0.44], [1.16, 0.46], [0.9, 0.51]], true)
          paint(g, pal.white)
          curve(g, [[1.34, 0.06], [1.46, 0.02], [1.62, 0.14], [1.58, 0.19], [1.42, 0.2]], true)
          paint(g, pal.sand, pal.ink, 0.024)
          disc(g, 1.47, 0.09, 0.014)
          paint(g, pal.ink)
        }, 0.92)
      },
    },
    {
      w: 1, h: 1, max: 1,
      draw(g, pal) {
        // The sun, when it had a face.
        for (let i = 0; i < 16; i++) frame(g, 0.5, 0.5, (i / 16) * TAU, () => { if (i % 2) { poly(g, [[0.26, -0.06], [0.46, 0], [0.26, 0.06]]) } else curve(g, [[0.26, -0.05], [0.34, -0.04], [0.42, 0.05], [0.48, 0.0], [0.42, 0.08], [0.33, 0.03], [0.26, 0.05]], true); paint(g, i % 2 ? pal.gold : pal.red, pal.ink, 0.016) })
        disc(g, 0.5, 0.5, 0.27)
        paint(g, pal.gold, pal.ink, 0.026)
        disc(g, 0.5, 0.5, 0.21)
        paint(g, pal.skin, pal.ink, 0.018)
        for (const d of [-1, 1]) { curve(g, [[0.5 + d * 0.03, 0.42], [0.5 + d * 0.09, 0.39], [0.5 + d * 0.15, 0.43]]); paint(g, null, pal.ink, 0.018); oval(g, 0.5 + d * 0.085, 0.47, 0.035, 0.02); paint(g, pal.ink) }
        line(g, pal.ink, 0.014, [0.5, 0.45], [0.48, 0.55], [0.52, 0.55])
        curve(g, [[0.44, 0.61], [0.5, 0.635], [0.56, 0.61]])
        paint(g, null, pal.red, 0.024)
      },
    },
  ],
}
