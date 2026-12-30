import { makeRng } from '../../../../../src/core/rng'
import { contraption, curve, curveOn, disc, even, frame, kick, line, oval, paint, Path, poly, ramp01, rect, round, smooth, TAU, wobble, type Contraption, type G, type Pal, type Pt } from '../kit'
import { bone, curveTo, eye, FACE, figure, foot, whole } from '../canon'
import { person, shuttle, star, taper } from '../figures'

/**
 * The great works of the old world: one to a universe, the thing it is known for. Each is put down first and the track
 * is led to it, so it has the room to be a picture as well as a machine.
 */

/** Up one side, over, and down the other: the way over a beast's back, or the sky's. */
const ARCH = 'RUURRRDDR'
const UNDER: Pt[] = [[1, -1], [2, -1], [1, 0], [2, 0]]

/* ------------------------------------------------------------------ the cave: the mammoth */

/** Fingertips on the wall, in place of a rail: from here to there, as far apart as the track's are, and no steadier. */
export function fingers(g: G, pal: Pal, a: number, b: number, y = 0.29): void {
  const n = Math.max(1, Math.round((b - a) / 0.17))
  const rng = makeRng('fingers')
  const dim = g.globalAlpha
  for (let i = 0; i < n; i++) {
    g.globalAlpha = dim * rng.range(0.55, 0.95)
    disc(g, a + ((i + 0.5) * (b - a)) / n + rng.range(-0.02, 0.02), y + rng.range(-0.02, 0.02), rng.range(0.035, 0.055))
    paint(g, i % 5 === 2 ? pal.red : pal.ink)
  }
  g.globalAlpha = dim
}

/** The hanging hair: strokes down from a line, longer in the middle. */
function shag(g: G, ink: string, pts: Pt[], len: number, n: number, sway: number): void {
  for (let i = 0; i <= n; i++) {
    const f = (i / n) * (pts.length - 1)
    const k = Math.min(pts.length - 2, Math.floor(f))
    const x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * (f - k)
    const y = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * (f - k)
    const l = len * (0.72 + 0.28 * Math.sin(i * 2.7) ** 2)
    const lean = sway + Math.sin(i * 1.9) * 0.021
    curve(g, [[x, y], [x + 0.016, y + l * 0.5], [x + lean, y + l]])
    paint(g, null, ink, 0.032)
  }
}

export const mammoth: Contraption = contraption<{ up: number; top: number; off: number }>({
  name: 'the mammoth',
  big: true,
  on: [ARCH],
  clear: () => UNDER,
  leans: () => [[-1, -1]],
  make() {
    const p = new Path().to(-0.12, 0.06)
    const up = p.t
    // The trunk has it, and brings it up and over.
    p.along((f) => {
      const a = Math.PI * (0.74 + 0.75 * smooth(f))
      return [0.8 + Math.cos(a) * 1.24, -0.82 + Math.sin(a) * (1.24 + 0.05 * f)]
    }, 0.95, 26)
    const top = p.t
    p.through([[0.98, -2.14], [1.2, -2.13], [1.4, -2.03], [1.56, -1.9], [1.72, -1.9], [1.9, -1.97], [2.06, -1.95]], 1.56).through([[2.34, -1.76], [2.66, -1.44]], 2.1).through([[2.92, -1.04], [3.07, -0.62], [3.18, -0.24]], 2.9)
    const off = p.t
    p.through([[3.3, -0.03], [3.5, 0]], 2)
    return { path: p, s: { up, top, off } }
  },
  draw(l, s) {
    const { g, pal } = l
    const breath = Math.sin(l.clock * 1.5) * 0.014
    const ink = pal.ink
    const legs = [1.02, 1.62, 2.32, 2.8]
    // Far legs, then the bulk of it.
    for (const x of [legs[1], legs[2]]) {
      curve(g, [[x - 0.17, -0.56], [x + 0.17, -0.56], [x + 0.14, 0.06], [x + 0.13, 0.33], [x + 0.14, 0.46], [x - 0.18, 0.46], [x - 0.15, 0.33], [x - 0.16, 0.02]], true)
      paint(g, ink)
    }
    const f = g.createLinearGradient(0, -1.8, 0.28, 0.46)
    f.addColorStop(0, pal.dark)
    f.addColorStop(0.42, pal.red)
    f.addColorStop(0.68, pal.dark)
    f.addColorStop(0.83, ink)
    f.addColorStop(1, pal.dark)
    // One continuous contour over the shoulder, down the hind leg and back under the belly.
    const leg = (x: number): Pt[] => [[x - 0.17, -0.06], [x - 0.155, 0.29], [x - 0.2, 0.4], [x - 0.17, 0.466], [x + 0.13, 0.466], [x + 0.15, 0.38], [x + 0.14, 0.23], [x + 0.15, -0.06]]
    const body: Pt[] = [
      [1.36, -1.54], [1.62, -1.665], [1.92, -1.74 - breath], [2.18, -1.68 - breath], [2.5, -1.4], [2.78, -1.0], [2.94, -0.5],
      ...leg(legs[3]).reverse(), [2.58, -0.21], [2.1, -0.08 + breath], [1.5, -0.1 + breath], [1.24, -0.2],
      ...leg(legs[0]).reverse(), [0.84, -0.35], [1, -0.9],
    ]
    curve(g, body, true)
    paint(g, f, ink, 0.05)
    for (const x of [legs[0], legs[3]]) {
      for (const q of [-0.115, -0.03, 0.055]) {
        curve(g, [[x + q - 0.017, 0.451], [x + q - 0.012, 0.416], [x + q + 0.01, 0.414], [x + q + 0.019, 0.451]])
        paint(g, pal.white)
      }
    }
    const sway = Math.sin(l.clock * 1.5) * 0.025
    g.globalAlpha *= 0.75
    shag(g, ink, [[1.24, -0.31], [1.6, -0.19 + breath], [2.2, -0.18 + breath], [2.59, -0.31]], 0.29, 17, sway)
    shag(g, ink, [[1.44, -1.47], [1.9, -1.65 - breath], [2.27, -1.52], [2.62, -1.06]], 0.29, 16, sway * 0.5)
    g.globalAlpha /= 0.75
    const tail = wobble(l.since(s.off), 1.3, 2) * 0.14
    curve(g, [[2.76, -1.04], [2.96, -0.84], [3.055, -0.52], [3.09 + tail, -0.1]])
    paint(g, null, ink, 0.048)
    fingers(g, pal, -0.5, -0.16)
    fingers(g, pal, 3.16, 3.5)

    // The head, that goes up as the trunk does.
    const k = l.since(s.up)
    const rise = s.top - s.up
    const reach = k < rise ? k / rise : 1 - ramp01(k, rise, l.T - 0.15)
    const lift = smooth(reach)
    frame(g, 1.2, -1.2, -0.1 + lift * 0.12, () => {
      curve(g, [[-0.1, -0.72], [0.12, -0.63], [0.3, -0.2], [0.24, 0.26], [0.02, 0.5], [-0.28, 0.46], [-0.5, 0.2], [-0.48, -0.2], [-0.38, -0.64]], true)
      paint(g, pal.dark, ink, 0.05)
      g.globalAlpha *= 0.7
      shag(g, ink, [[-0.335, -0.585], [-0.1, -0.645], [0.15, -0.52]], 0.28, 7, sway)
      g.globalAlpha /= 0.7
      // The ear, and an eye that has seen it all before.
      curve(g, [[0.12, -0.22], [0.36, -0.2], [0.4, 0.1], [0.24, 0.24], [0.1, 0.06]], true)
      paint(g, pal.red, ink, 0.035)
      const shut = kick(l.clock % 4.6, 0.074, 0.21)
      oval(g, -0.21, -0.14, 0.055, 0.055 - shut * 0.043)
      paint(g, pal.white)
      oval(g, -0.225, -0.13 - 0.01 * shut, 0.028 * (1 - shut), 0.028 * (1 - shut))
      paint(g, ink)
    })
    // The trunk: from between the tusks to under the ball, or back down for the next.
    const a = Math.PI * (0.74 + 0.75 * lift)
    const tip = l.at(s.up + reach * rise)
    const from: Pt = [0.82, -0.92]
    const mid = a - 0.5
    const bend: Pt = [0.72 + Math.cos(mid) * 0.5, -0.86 + Math.sin(mid) * 0.52]
    // Open to receive it. The inside of the curl follows the ball all the way to the crown.
    const open = 1 - smooth(ramp01(reach, 0, 0.22))
    const around = (angle: number, r: number): Pt => [tip.x + Math.cos(a - angle) * r, tip.y + Math.sin(a - angle) * r]
    const all = [from, bend, around(1.68, 0.32), around(0.96 + open * 0.26, 0.307), around(0.24 + open * 0.53, 0.294)]
    const tusk = (d: number, w: number) => {
      const way = even([[0.92 + d, -0.74], [0.66 + d, -0.26 + d * 0.6], [0.2 + d, -0.14 + d * 0.94], [-0.07 + d, -0.42], [-0.02 + d, -0.7 + d * 0.58]])
      // Even the far point has a sliver of ivory inside the two edges.
      taper(g, way, (f) => w - (w - 0.063) * f * f, 22, true)
      paint(g, pal.white, ink, 0.04)
    }
    // The far one, then the trunk out of the middle of the face, then the near one.
    tusk(0.18, 0.11)
    const trunk = even([[1.0, -0.98], ...all])
    const thick = (f: number) => 0.36 - f * 0.2
    // Its edge, from a crease in the face to the end of it and back up to the lip.
    const side = (from: number, d: 1 | -1): Pt[] => Array.from({ length: 25 }, (_, i) => {
      const f = from + (i / 24) * (1 - from)
      const [[ax, ay], [x, y], [bx, by]] = [trunk(f - 0.02), trunk(f), trunk(f + 0.02)]
      const w = (thick(f) / 2) * d / Math.hypot(bx - ax, by - ay)
      return [x - (by - ay) * w, y + (bx - ax) * w]
    })
    const [x, y] = trunk(1)
    const [px, py] = trunk(0.98)
    const tangent = Math.atan2(y - py, x - px)
    const end: Pt = [x + 0.057 * Math.cos(tangent), y + 0.057 * Math.sin(tangent)]
    curve(g, [...side(0, 1), end, ...side(0, -1).reverse()])
    paint(g, pal.dark)
    curve(g, [...side(0.04 + lift * 0.08, 1), end, ...side(0.09, -1).reverse()])
    paint(g, null, ink, 0.045)
    tusk(0, 0.14)
    // The lip, over the roots of them.
    curve(g, [[0.76, -0.84], [0.94, -0.92], [1.18, -0.86], [1.16, -0.71], [0.98, -0.67], [0.8, -0.71]], true)
    paint(g, pal.dark)
    curve(g, [[0.74, -0.76], [0.84, -0.69], [0.98, -0.655], [1.18, -0.715]])
    paint(g, null, ink, 0.045)
  },
})

/* ------------------------------------------------------------------ the tomb: the sky, and the sun going over her */

/** The ground they are all on. */
const SOLE = 0.36
/** The night she has on. This is up the back of the nearer leg and along her back, a ball's width in from its way over her. */
const BACK: Pt[] = [[0.292, 0.09], [0.252, -0.12], [0.238, -0.34], [0.29, -0.68], [0.264, -0.98], [0.248, -1.32], [0.252, -1.6], [0.28, -1.727], [0.336, -1.814], [0.44, -1.85], [0.58, -1.866], [0.84, -1.866], [1.4, -1.866], [2.14, -1.866]]
/** And home again, by the breast, the waist, the belly and the knee. */
const FRONT: Pt[] = [[2.102, -1.486], [2.01, -1.446], [1.9, -1.472], [1.76, -1.55], [1.42, -1.612], [1.1, -1.588], [0.86, -1.495], [0.71, -1.33], [0.63, -1.04], [0.556, -0.79], [0.524, -0.67], [0.472, -0.42], [0.438, -0.16], [0.402, 0.09]]
/** Her shoulder, and her arm down from it, and her hand at the end of that: flat, along to the track, with the thumb on top. Then back up as far as her brow. */
const ARM: Pt[] = [
  [1.9, -1.866], [2.2, -1.866], [2.46, -1.866], [2.59, -1.844], [2.682, -1.8], [2.748, -1.72], [2.784, -1.62], [2.798, -1.4], [2.801, -1.14], [2.797, -0.93], [2.818, -0.68], [2.824, -0.3], [2.846, -0.17], [2.9, -0.055], [2.968, 0.052], [3.05, 0.13], [3.15, 0.172], [3.196, 0.206],
  [3.34, 0.216], [3.43, 0.224], [3.452, 0.242], [3.463, 0.268], [3.458, 0.296], [3.436, 0.322], [3.38, 0.346], [3.26, 0.358], [3.08, 0.342], [2.95, 0.286], [2.84, 0.19], [2.765, 0.06], [2.722, -0.1],
  [2.69, -0.36], [2.664, -0.66], [2.674, -0.92], [2.655, -1.14], [2.65, -1.3], [2.652, -1.47],
]
/**
 * Her head is on from the line of her back, with the crown of it to her arms and her face to the ground, as it is in the
 * Greenfield Papyrus. This is the middle of it, and how big it is.
 */
const [HEAD, SIZE] = [[2.482, -1.555] as Pt, 0.195]
/** Where a point of a head that is upright comes in hers. */
const lying = ([x, y]: Pt): Pt => [HEAD[0] - y * SIZE, HEAD[1] + x * SIZE]
/** From her brow to her chin, along her throat, and in under her dress. */
const FACING: Pt[] = [...FACE.slice(5, 13).map(lying), [2.288, -1.462], [2.262, -1.498], [2.205, -1.508], [2.145, -1.487], [2.09, -1.49], [1.9, -1.65]]
/** Her hair lies along her neck, and is cut straight across: the outside of it from her brow to there, and the inside of it back. */
const HAIR: Pt[] = [[2.65, -1.404], [2.688, -1.51], [2.672, -1.612], [2.604, -1.7], [2.505, -1.737], [2.4, -1.74], [2.256, -1.735]]
const HAIRLINE: Pt[] = [[2.241, -1.588], [2.38, -1.592], [2.46, -1.588], [2.53, -1.568], [2.588, -1.522], [2.614, -1.462], [2.606, -1.4]]
/** The other arm, from behind her face and straight down a little way in from it, so that its hand is there to be seen as well. */
const OTHER: Pt[] = [
  [2.5, -1.7], ...ARM.slice(6, 12).map(([x, y]): Pt => [x - 0.14, y]), [2.75, -0.1], [2.86, 0.06], [2.96, 0.17], [3.06, 0.22], [3.09, 0.28], [3.0, 0.345], [2.86, 0.358], [2.74, 0.34], [2.655, 0.28], [2.612, 0.18], [2.59, 0.04],
  [2.582, -0.1], [2.55, -0.36], [2.526, -0.66], [2.542, -0.92], [2.552, -1.14], [2.556, -1.34], [2.54, -1.55],
]
/** She is all stars: these are the ones that show. */
const STARS: Pt[] = [[0.36, -0.2], [0.33, -0.47], [0.44, -0.72], [0.35, -0.94], [0.5, -1.13], [0.36, -1.36], [0.54, -1.52], [0.44, -1.72], [0.72, -1.71], [0.9, -1.6], [1.07, -1.77], [1.25, -1.67], [1.43, -1.78], [1.61, -1.67], [1.79, -1.78], [1.95, -1.63]]

export const nut: Contraption = contraption<{ up: number; top: number }>({
  name: 'the sky, who swallows the sun',
  big: true,
  on: [ARCH],
  clear: () => UNDER,
  spills: () => [[0, 1]],
  make() {
    const p = new Path().to(0, 0)
    const up = p.t
    p.in(0.02, -1.7, 1.0, 'inout')
    const top = p.t
    p.through([[0.16, -2.02], [0.5, -2.1]], 1.7).to(2.5, -2.1, 1.6).through([[2.82, -2.02], [3.02, -1.72]], 2).to(3.06, -0.28, 3).through([[3.18, -0.05], [3.5, 0]], 2)
    return { path: p, s: { up, top } }
  },
  draw(l, s) {
    const { g, pal } = l
    const { ink, deep, pale, gold } = pal
    const UP = -Math.PI / 2
    line(g, ink, 0.05, [0.06, SOLE + 0.025], [3.48, SOLE + 0.025])
    const ring = (y: number, a: number, b: number) => { for (const [hue, d] of [[ink, 0.08], [gold, 0.038]] as const) line(g, hue, d, [a, y], [b, y - 0.006]) }
    const fingers = (x: number) => { for (const [y, a, b] of [[0.255, 3.13, 3.45], [0.288, 3.09, 3.455], [0.322, 3.1, 3.42]]) line(g, ink, 0.013, [x + a, y - 0.012], [x + b, y]) }
    const ankle: Pt = [0.346, SOLE - 0.127]
    const step = () => { bone(g, [ankle[0], 0.04], ankle, 0.052, 0.057); foot(g, ankle, 0.48) }
    // The arm and the leg on her far side, a little way in from the others.
    whole(g, pale, ink, 0.03, () => curveOn(g, OTHER, true))
    ring(-0.035, 2.6, 2.74)
    fingers(-0.36)
    frame(g, 0.145, 0, 0, () => {
      whole(g, pale, ink, 0.03, step)
      whole(g, deep, ink, 0.034, () => { curveOn(g, [...BACK.slice(0, 7), [0.42, -1.72], [0.7, -1.6], ...FRONT.slice(7)]); g.closePath() })
      // A lighter tone than the nearer one, as is done for whoever is behind somebody.
      g.globalAlpha = 0.2
      paint(g, pale)
      g.globalAlpha = 1
      ring(0.085, 0.295, 0.4)
    })
    // Shu, who has held her up since there was a morning.
    const push = kick(l.since(s.top + 0.5), 0.3, 1.2) * 0.03
    const x = 1.45
    figure(g, { h: 1.72, skin: pal.skin, ink, lw: 0.024, kilt: pal.white, sash: gold, collar: [pal.green, gold, pal.green], hair: 'long', band: gold, eye: pal.white }, {
      hip: [x, SOLE - 0.852 - push], hands: [[x - 0.45, -1.455 - push], [x + 0.42, -1.45 - push]], open: [Math.PI + 0.16, -0.12], thumbs: [-1, 1], elbows: [-1, 1], feet: [[x - 0.19, SOLE], [x + 0.17, SOLE]],
    }, (_up, [hx, hy], r) => {
      // The feather that is his name.
      curve(g, [[hx - r * 0.35, hy - r * 0.95], [hx - r * 0.75, hy - r * 1.9], [hx - r * 0.55, hy - r * 2.75], [hx + r * 0.1, hy - r * 2.95], [hx + r * 0.3, hy - r * 2.5], [hx, hy - r * 1.8], [hx - r * 0.1, hy - r * 1.0]], true)
      paint(g, pal.white, ink, 0.012)
    })
    // Two small ones, praising.
    for (const [x, d] of [[0.965, 1], [2.06, -1]] as const) {
      figure(g, { h: 0.8, skin: pale, ink, lw: 0.018, stout: 1.08, gown: pal.white, hair: 'long', band: pal.red }, {
        hip: [x, SOLE - 0.395], face: d, lean: 0.04, hands: [[x + d * 0.15, -0.37], [x + d * 0.225, -0.4]], open: [UP + d * 0.1, UP + d * 0.1], thumbs: [-1, -1], feet: [[x - d * 0.03, SOLE], [x + d * 0.05, SOLE]],
      })
    }
    whole(g, pale, ink, 0.03, step)
    // Her shoulder, her arm, her face and her throat are one piece, with a finer line to the face.
    curve(g, ARM)
    paint(g, null, ink, 0.068)
    curve(g, FACING)
    paint(g, null, ink, 0.054)
    curve(g, ARM)
    curveTo(g, [ARM[ARM.length - 1], ...FACING])
    paint(g, pale)
    ring(-0.035, 2.75, 2.886)
    fingers(0)
    line(g, ink, 0.016, [3.09, 0.198], [3.196, 0.214])
    frame(g, ...HEAD, Math.PI / 2, () => {
      eye(g, ink, pal.white)
      curve(g, [[0.14, -0.45], [0.42, -0.5], [0.68, -0.41]])
      paint(g, null, ink, 0.09)
      line(g, ink, 0.06, [0.72, 0.5], [0.95, 0.48])
    }, SIZE)
    curve(g, HAIR)
    g.lineTo(...HAIRLINE[0])
    curveTo(g, HAIRLINE)
    g.closePath()
    paint(g, ink)
    // Her dress is the night.
    whole(g, deep, ink, 0.034, () => {
      curveOn(g, BACK)
      g.quadraticCurveTo(2.2, -1.67, ...FRONT[0])
      curveTo(g, FRONT)
      g.closePath()
    })
    for (const [hue, d] of [[gold, 0.06], [ink, 0.016]] as const) {
      g.beginPath()
      g.moveTo(2.124, -1.836)
      g.quadraticCurveTo(2.176, -1.67, 2.092, -1.516)
      paint(g, null, hue, d)
    }
    ring(0.085, 0.295, 0.4)
    for (const [i, [x, y]] of STARS.entries()) {
      star(g, x, y, 0.02, 0.056, 5, -Math.PI / 2 + (i % 2 ? 0.16 : -0.1))
      paint(g, gold)
    }
    // The beetle, that pushes the sun up of a morning.
    const f = shuttle(l, s.up, s.top)
    const y = -1.72 * smooth(f) + 0.02
    const [k, rise] = [l.since(s.up), s.top - s.up]
    // Beating on the way up, and held out all the way down.
    const flap = Math.sin(l.clock * 22) * 0.2 * (k < rise ? Math.min(1, k / 0.14) : 1 - ramp01(k, rise, rise + 0.2))
    frame(g, 0, y + 0.36, 0, () => {
      for (const d of [-1, 1]) {
        for (const [a, b, c] of [[[0.1, 0.02], [0.2, 0.06], [0.18, 0.15]], [[0.08, 0.1], [0.15, 0.17], [0.11, 0.24]]] as Pt[][]) line(g, ink, 0.03, [d * a[0], a[1]], [d * b[0], b[1]], [d * c[0], c[1]])
        frame(g, d * 0.09, -0.05, d * (-0.3 - flap), () => {
          curve(g, [[-0.02, -0.04], [0.16, -0.09], [0.36, -0.07], [0.47, 0.0], [0.42, 0.06], [0.33, 0.1], [0.23, 0.12], [0.12, 0.11], [0, 0.05]], true)
          paint(g, gold, ink, 0.028)
          for (const [x0, y0, x1, y1] of [[0.15, 0.0, 0.17, 0.11], [0.25, -0.01, 0.28, 0.1], [0.35, -0.01, 0.375, 0.07]]) line(g, ink, 0.016, [x0, y0], [x1, y1])
          curve(g, [[0, -0.03], [0.16, -0.075], [0.34, -0.055], [0.42, -0.005], [0.24, -0.012], [0.02, 0.015]], true)
          paint(g, pal.red)
          line(g, ink, 0.016, [0.02, 0.018], [0.24, -0.01], [0.42, -0.003])
        }, d, 1)
        // It has hold of the sun with the two in front.
        line(g, ink, 0.034, [d * 0.07, -0.13], [d * 0.185, -0.2], [d * 0.17, -0.3])
      }
      // The two halves of its back, its shoulders, and its head, that has teeth to it.
      oval(g, 0, 0.05, 0.135, 0.165)
      paint(g, pal.green, ink, 0.028)
      line(g, ink, 0.02, [0, -0.04], [0, 0.2])
      curve(g, [[-0.128, -0.02], [-0.115, -0.1], [0, -0.135], [0.115, -0.1], [0.128, -0.02], [0, -0.045]], true)
      paint(g, pal.green, ink, 0.028)
      poly(g, [[-0.07, -0.125], [-0.075, -0.165], [-0.04, -0.158], [-0.022, -0.19], [0, -0.168], [0.022, -0.19], [0.04, -0.158], [0.075, -0.165], [0.07, -0.125]])
      paint(g, pal.green, ink, 0.022)
    })
  },
})

/* ------------------------------------------------------------------ the vase: the gift */

const HATCH: Pt = [0.72, -1.36]
const JAW: Pt = [2.96, -1.84]
/** The crest of a helmet, from the brow over the crown and down the back of it. */
export function crest(g: G, [x, y]: Pt, r: number, hue: string): void {
  curve(g, ([[0.95, -0.6], [0.5, -1.3], [-0.5, -1.5], [-1.5, -0.75], [-1.95, 0.6], [-1.75, 1.7], [-1.35, 0.9], [-1.0, 0], [-0.4, -0.85], [0.35, -0.9]] as Pt[]).map(([a, b]) => [x + a * r, y + b * r]), true)
  paint(g, hue)
}
/** It rocks on its wheels when it is boarded, and when it is sick: how long ago each was. */
function rocked(g: G, into: number, out: number, fn: () => void): void {
  frame(g, 1.7, 0.2, wobble(into, 1.1, 2) * 0.012 + wobble(out, 0.8, 2) * 0.02, () => {
    g.translate(-1.7, -0.2)
    fn()
  })
}
export const horse: Contraption = contraption<{ go: number; into: number; out: number; land: number }>({
  name: 'the wooden horse',
  big: true,
  on: [ARCH],
  clear: () => UNDER,
  make() {
    const p = new Path().to(-0.08, 0.04)
    const go = p.t
    p.wait(0.1).hop(...HATCH, 0.6, 0.55)
    const into = p.t
    p.hide(1.0, -1.02, 0.3)
    // Along inside, where it can be seen going past the portholes.
    p.in(2.2, -1.02, 0.95)
    p.hide(2.52, -1.6, 0.35)
    p.hide(2.7, -1.76, 0.13).in(...JAW, 0.17)
    const out = p.t
    p.hop(3.3, 0.02, 0.6, 0.42)
    const land = p.t
    p.hop(3.5, 0, 0.26, 0.1)
    return { path: p, s: { go, into, out, land } }
  },
  draw(l, s) {
    const { g, pal } = l
    rect(g, -0.6, 0.355, 4.2, 0.09, pal.ink)
    rect(g, 3.0, 0.21, 0.5, 0.16, pal.ink)
    // Whoever is outside, throwing.
    const k = l.since(s.go)
    // He crouches to take it in both hands, then straightens as it leaves.
    const ready = 0.45 * smooth(ramp01(l.until(s.go), 0.04, 0.34))
    const up = smooth(ramp01(k, 0.08, 0.24)) * (1 - (1 - ready) * smooth(ramp01(k, 0.75, 1.15)))
    const hand = (a: Pt, b: Pt): Pt => [a[0] + (b[0] - a[0]) * up, a[1] + (b[1] - a[1]) * up]
    person(g, { h: 1.08, skin: pal.ink, limb: 0.08, trunk: 0.18 }, { hip: [-0.32, 0.01 - up * 0.14], lean: 0.54 - up * 0.47, hands: [hand([0.08, 0.18], [0.12, -0.54]), hand([-0.24, 0.18], [-0.02, -0.65])], feet: [[-0.41, 0.335], [-0.05, 0.335]] }, (_n, h, r) => {
      crest(g, h, r, pal.red)
      line(g, pal.cream, 0.016, [h[0] - r, h[1] - r * 0.2], [h[0] + r, h[1] - r * 0.2])
    })
    // Inside is dark.
    for (const x of [1.22, 1.62, 2.02]) {
      disc(g, x, -1.02, 0.18)
      paint(g, pal.ground)
    }
    // Its jaw hangs behind the rest of its face, and stays down until the ball is out over it.
    const sick = l.since(s.out - 0.25)
    rocked(g, l.since(s.into), l.since(s.out), () => {
      frame(g, 2.84, -1.72, smooth(ramp01(sick, 0, 0.18)) * (1 - smooth(ramp01(sick, 0.55, 0.95))) * 1.15, () => {
        curve(g, [[-0.14, 0.02], [0.06, -0.1], [0.28, -0.08], [0.31, 0.0], [0.24, 0.08], [0.08, 0.14], [-0.02, 0.26], [-0.14, 0.24]], true)
        paint(g, pal.ink)
      })
      curve(g, [[2.95, -1.72], [3.03, -1.77], [3.19, -1.785]])
      paint(g, null, pal.ground, 0.018)
    })
  },
  over(l, s) {
    const { g, pal } = l
    const ink = pal.ink
    rocked(g, l.since(s.into), l.since(s.out), () => {
      // Legs on a truck.
      for (const x of [0.86, 1.12, 2.12, 2.38]) {
        // The inner two stop short of the portholes.
        const top = x > 1 && x < 2.3 ? -0.8 : -0.92
        curve(g, [[x - (x < 1 ? 0.16 : 0.12), top + 0.02], [x + (x > 2.3 ? 0.17 : 0.12), top - 0.02], [x + 0.11, -0.5], [x + 0.08, 0.04], [x - 0.08, 0.04], [x - 0.11, -0.5]], true)
        paint(g, ink)
        line(g, pal.ground, 0.02, [x - 0.06, -0.2], [x + 0.06, -0.2])
      }
      rect(g, 0.5, 0.02, 2.3, 0.12, ink)
      for (let i = 0; i < 9; i++) rect(g, 0.62 + i * 0.24, 0.05, 0.12, 0.05, pal.red)
      // The barrel of it, planked, with a hole for each man inside to be sick out of.
      g.beginPath()
      curveOn(g, [[0.52, -1.24], [0.62, -0.78], [0.98, -0.6], [1.7, -0.56], [2.3, -0.62], [2.62, -0.92], [2.84, -1.5], [2.96, -1.74], [3.17, -1.8], [3.23, -1.92], [3.16, -2.04], [2.78, -2.2], [2.5, -2.3], [2.32, -1.98], [2.08, -1.5], [1.6, -1.42], [1.0, -1.44], [0.66, -1.42]], true)
      for (const x of [1.22, 1.62, 2.02]) { g.moveTo(x + 0.17, -1.02); g.arc(x, -1.02, 0.17, 0, TAU) }
      g.fillStyle = ink
      g.fill('evenodd')
      for (const x of [1.22, 1.62, 2.02]) { disc(g, x, -1.02, 0.17); paint(g, null, pal.red, 0.04) }
      for (const y of [-1.3, -0.72]) line(g, pal.ground, 0.018, [0.7, y], [2.3, y])
      for (let x = 0.9; x < 2.4; x += 0.2) for (const y of [-1.24, -0.78]) { disc(g, x, y, 0.014); paint(g, pal.cream) }
      // Two eyes in the last porthole when the ball is not.
      const gap = l.since(s.into)
      if (gap > 1.3 || gap < 0.1) for (const d of [-0.05, 0.06]) { disc(g, 1.22 + d, -1.03, 0.03); paint(g, ink) }
      // Mane, bridle, eye.
      for (let i = 0; i < 8; i++) line(g, pal.red, 0.075, [2.5 - i * 0.055, -2.26 + i * 0.11], [2.36 - i * 0.055, -2.36 + i * 0.12])
      poly(g, [[2.5, -2.26], [2.52, -2.5], [2.66, -2.24]])
      paint(g, ink)
      line(g, pal.cream, 0.03, [2.74, -2.2], [2.86, -1.72])
      line(g, pal.cream, 0.03, [2.9, -2.14], [2.82, -1.94], [2.46, -1.7])
      disc(g, 2.72, -2.06, 0.05)
      paint(g, pal.cream)
      disc(g, 2.735, -2.06, 0.026)
      paint(g, ink)
      // The hatch.
      const lid = kick(l.since(s.into - 0.35), 0.16, 0.65)
      frame(g, 0.94, -1.4, lid * 1.9, () => { round(g, -0.38, -0.05, 0.38, 0.08, 0.02); paint(g, pal.red, ink, 0.02) })
      curve(g, [[0.54, -1.24], [0.34, -1.1], [0.38, -0.72], [0.28, -0.52]])
      paint(g, null, ink, 0.1)
      paint(g, null, pal.red, 0.03)
    })
    for (const x of [0.86, 2.42]) {
      disc(g, x, 0.15, 0.21)
      paint(g, ink)
      star(g, x, 0.15, 0.05, 0.15, 4)
      paint(g, pal.ground)
    }
  },
})
