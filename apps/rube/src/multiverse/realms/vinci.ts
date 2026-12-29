import { H, W } from '../atlas'
import { BALL, BLUE, clouds, contraption, corners, curve, disc, ends, even, exitOf, frame, inBall, kick, line, oval, paint, Path, poly, ramp01, rect, rim, row, runMarks, runOf, runPath, sliver, smooth, TAU, turned, under, V, wobble, type G, type Live, type Pal, type Pt, type Realm, type Rng } from '../kit'
import { shuttle, star, taper } from '../figures'
import { beam, bombard, pen, perpetual } from '../great/middle'
import { races } from '../small/old'
import { hammer } from '../small/steps'

/** A notebook page: brown ink, a wash, writing that runs the wrong way, and engines nobody has built yet. */


function gear(g: G, pal: Pal, x: number, y: number, r: number, n: number, a: number): void {
  frame(g, x, y, a, () => {
    const pts: Pt[] = []
    for (let i = 0; i < n * 4; i++) {
      const th = (i / (n * 4)) * TAU
      const q = i % 4 < 2 ? r : r * 0.82
      pts.push([Math.cos(th) * q, Math.sin(th) * q])
    }
    poly(g, pts)
    paint(g, pal.wood, pal.ink, 0.024)
    disc(g, 0, 0, r * 0.62)
    paint(g, pal.ground, pal.ink, 0.018)
    for (let i = 0; i < 3; i++) frame(g, 0, 0, (i / 3) * Math.PI, () => line(g, pal.ink, 0.045, [0.022 - r * 0.62, 0], [r * 0.62 - 0.022, 0]))
    disc(g, 0, 0, r * 0.14)
    paint(g, pal.ink)
  })
}
/** Writing that has to be held up to a glass. */
function hand(g: G, pal: Pal, rng: Rng, w: number, rows: number, y0 = 0.24): void {
  g.save()
  g.translate(w, 0)
  g.scale(-1, 1)
  for (let r = 0; r < rows; r++) {
    const y = y0 + r * 0.17
    let x = 0.08 + rng.range(0, 0.06)
    const end = w - 0.1 - (r === rows - 1 ? rng.range(0.3, w * 0.5) : rng.range(0, 0.15))
    while (x < end) {
      const len = Math.min(rng.range(0.1, 0.34), end - x)
      const pts: Pt[] = []
      for (let s = 0; s <= len; s += 0.028) pts.push([x + s, y + rng.range(-0.035, 0.03) - (rng.bool(0.1) ? 0.06 : 0)])
      if (pts.length > 1) {
        curve(g, pts)
        paint(g, null, pal.ink, 0.016)
      }
      x += len + 0.07
    }
  }
  g.restore()
}

/* ------------------------------------------------------------------ the great works */

/* The Vitruvian man is drawn in his own measure: x out from the middle of him, y down from the crown of his head. He is as far across the arms as he is tall, so a square goes round him; and with his arms up to the height of his head and his legs apart a circle does, about his navel. */
const TALL = 2.7
const RIM = 1.63
/** How far up his arms turn, and how far out his legs, from the one stance to the other: straight, and all in one piece. */
const LIFT = (27.3 / 360) * TAU
const SPREAD = (30 / 360) * TAU
/** What they turn about. The shoulders come up a little with the arms. */
const HIP: Pt = [0.074, 1.35]
const shoulder = (f: number): Pt => [0.3 - f * 0.01, 0.489 - f * 0.03]
/** An arm, out from the shoulder: along the top to the thumb and the four fingers, and back underneath. */
const ARM: Pt[] = [
  [-0.08, -0.02], [0.02, -0.03], [0.1, -0.026], [0.18, -0.008], [0.27, -0.01], [0.34, -0.005], [0.39, 0.004], [0.46, -0.005], [0.55, -0.008], [0.66, 0], [0.765, 0.01],
  [0.8, 0], [0.85, -0.012], [0.91, -0.014], [0.955, -0.008], [0.95, 0.006], [0.905, 0.01], [0.95, 0.011], [1.012, 0.01], [1.028, 0.02], [1.014, 0.031], [1.04, 0.032], [1.05, 0.042], [1.036, 0.053], [1.028, 0.054], [1.035, 0.064], [1.02, 0.074], [0.985, 0.076], [0.99, 0.086], [0.97, 0.096],
  [0.9, 0.099], [0.85, 0.108], [0.8, 0.1], [0.765, 0.084], [0.7, 0.09], [0.6, 0.108], [0.5, 0.115], [0.43, 0.11], [0.385, 0.099], [0.3, 0.101], [0.2, 0.111], [0.12, 0.114], [0.06, 0.118], [-0.011, 0.142], [-0.069, 0.174], [-0.116, 0.211], [-0.158, 0.257], [-0.196, 0.271], [-0.15, 0.06],
]
/** His legs, down from the hip: the one with its foot to the front, and the one with it to the side. */
const LEGS: Record<-1 | 1, Pt[]> = {
  [-1]: [
    [0.12, -0.12], [0.176, -0.03], [0.186, 0.1], [0.178, 0.26], [0.158, 0.4], [0.146, 0.48], [0.15, 0.6], [0.178, 0.7], [0.19, 0.8], [0.178, 0.92], [0.138, 1.05], [0.09, 1.16], [0.084, 1.2],
    [0.1, 1.25], [0.1, 1.3], [0.09, 1.334], [0.06, 1.342], [0.03, 1.346], [0, 1.348], [-0.04, 1.348], [-0.078, 1.341], [-0.088, 1.318], [-0.075, 1.285], [-0.052, 1.24], [-0.032, 1.19],
    [-0.022, 1.15], [-0.004, 1.05], [0.016, 0.92], [0.018, 0.78], [0.008, 0.64], [-0.008, 0.55], [-0.018, 0.46], [-0.022, 0.37], [-0.042, 0.27], [-0.062, 0.17], [-0.066, 0.08], [-0.06, -0.02], [0, -0.12],
  ],
  [1]: [
    [0.12, -0.12], [0.176, -0.03], [0.182, 0.1], [0.16, 0.28], [0.122, 0.4], [0.094, 0.5], [0.082, 0.62], [0.07, 0.76], [0.058, 0.9], [0.052, 1.02], [0.056, 1.12], [0.07, 1.19],
    [0.1, 1.235], [0.16, 1.265], [0.22, 1.287], [0.28, 1.297], [0.325, 1.305], [0.334, 1.325], [0.32, 1.342], [0.24, 1.344], [0.18, 1.334], [0.1, 1.334], [0.03, 1.345], [-0.02, 1.348], [-0.044, 1.33], [-0.048, 1.29], [-0.036, 1.24], [-0.034, 1.19],
    [-0.044, 1.12], [-0.066, 1.02], [-0.092, 0.93], [-0.112, 0.84], [-0.118, 0.76], [-0.108, 0.66], [-0.09, 0.57], [-0.084, 0.48], [-0.084, 0.38], [-0.088, 0.28], [-0.078, 0.18], [-0.068, 0.08], [-0.06, -0.02], [0, -0.12],
  ],
}
/** Half of his trunk, from the neck to the fork. */
const TRUNK: Pt[] = [[0.09, 0.3], [0.094, 0.37], [0.12, 0.41], [0.17, 0.437], [0.24, 0.452], [0.32, 0.47], [0.335, 0.53], [0.318, 0.59], [0.29, 0.645], [0.272, 0.7], [0.258, 0.77], [0.238, 0.84], [0.212, 0.91], [0.206, 0.95], [0.216, 1], [0.224, 1.05], [0.218, 1.09], [0.23, 1.15], [0.248, 1.22], [0.254, 1.3], [0.23, 1.37], [0.14, 1.415], [0.05, 1.425]]
const SIDES = [-1, 1] as const
const flip = ([x, y]: Pt): Pt => [-x, y]
const both = (half: Pt[]): Pt[] => [...half, ...half.map(flip).reverse()]
const pairs = (...lines: Pt[][]): Pt[][] => lines.flatMap((pts) => [pts, pts.map(flip)])
/** On his arm or on his leg, as it is `f` of the way from the square to the circle. */
const onArm = (g: G, d: 1 | -1, f: number, fn: () => void): void => { const [x, y] = shoulder(f); frame(g, d * x, y, -d * f * LIFT, fn, d, 1) }
const onLeg = (g: G, d: 1 | -1, f: number, fn: () => void): void => frame(g, d * HIP[0], HIP[1], -d * f * SPREAD, fn, d, 1)
/** The outline of each limb. The inside of a thigh is drawn flat as they part. */
const limbs = (g: G, f: number): (() => void)[] => SIDES.flatMap((d) => [
  () => onLeg(g, d, f, () => curve(g, LEGS[d].map(([x, y]) => [x < 0 && y > 0 && y < 0.46 ? x + f * 0.035 * Math.sin((y / 0.46) * Math.PI) : x, y]), true)),
  () => onArm(g, d, f, () => curve(g, ARM, true)),
])
/** The lines inside of him, and the thinner ones that he is measured off with. */
const fine = (lw: number): number => 0.006 + lw * 0.22
const mark = (g: G, ink: string, lw: number, ...lines: Pt[][]): void => { for (const pts of lines) { curve(g, pts); paint(g, null, ink, lw) } }
const measure = (g: G, ink: string, lw: number, ...lines: [Pt, Pt][]): void => { g.globalAlpha *= 0.6; for (const [a, b] of lines) line(g, ink, lw * 0.8, a, b); g.globalAlpha /= 0.6 }

/** The man to the neck. All of him has one line round it. */
function body(g: G, pal: Pal, lw: number, f: number): void {
  const { ink, glow } = pal
  const w = fine(lw)
  const parts = [...limbs(g, f), () => curve(g, both(TRUNK), true)]
  for (const part of parts) { part(); paint(g, null, ink, lw * 2) }
  for (const part of parts) { part(); paint(g, glow) }
  for (const d of SIDES) {
    onArm(g, d, f, () => {
      // Measured off at the shoulder, the elbow and the wrist.
      measure(g, ink, w, [[0.05, -0.028], [0.05, 0.122]], [[0.389, 0.004], [0.389, 0.099]], [[0.77, 0.01], [0.77, 0.085]])
      mark(g, ink, w, [[0.35, 0.026], [0.3, 0.056], [0.22, 0.076], [0.13, 0.09]], [[0.385, 0.03], [0.35, 0.018], [0.3, 0.004]], [[0.7, 0.066], [0.62, 0.078], [0.55, 0.076]])
      mark(g, ink, w * 0.9, [[1.01, 0.031], [0.92, 0.036]], [[1.026, 0.053], [0.91, 0.056]], [[0.985, 0.075], [0.91, 0.077]], [[0.9, 0.012], [0.876, 0.04], [0.862, 0.072], [0.82, 0.084]])
    })
    onLeg(g, d, f, () => {
      // And under the knee. Then the knee, the shin and the calf, the ankle and the toes.
      if (d < 0) {
        measure(g, ink, w, [[0.014, 0.66], [0.164, 0.66]])
        mark(g, ink, w, [[0, 0.31], [0.016, 0.39], [0.044, 0.423]], [[0.085, 0.44], [0.092, 0.55], [0.068, 0.625]], [[-0.001, 0.56], [0.01, 0.6], [0.034, 0.622]], [[0.156, 0.86], [0.128, 1], [0.074, 1.14]], [[0.04, 0.72], [0.056, 0.9], [0.04, 1.08]])
        mark(g, ink, w * 0.9, [[0.05, 1.19], [0.054, 1.22]], [[0.02, 1.185], [0.02, 1.215]], ...[0.056, 0.024, -0.006, -0.036].map((x): Pt[] => [[x, 1.302], [x - 0.002, 1.34]]))
      } else {
        measure(g, ink, w, [[-0.108, 0.66], [0.079, 0.66]])
        mark(g, ink, w, [[0.028, 0.297], [-0.033, 0.407], [-0.03, 0.505], [-0.014, 0.556], [0.008, 0.57]], [[0.05, 0.47], [0.056, 0.55], [0.034, 0.61], [0.004, 0.612]], [[0.012, 0.72], [0.002, 0.94], [-0.008, 1.12]], [[-0.092, 0.78], [-0.074, 0.9], [-0.05, 1]])
        mark(g, ink, w * 0.9, [[-0.004, 1.2], [-0.014, 1.235], [0.002, 1.25]], [[0.03, 1.19], [0.036, 1.22]], [[0.31, 1.32], [0.27, 1.326]], [[0.28, 1.302], [0.272, 1.32]])
      }
    })
    disc(g, d * 0.15, 0.664, w * 0.9)
    paint(g, ink)
  }
  // The chest; the crease over the hip, and the belly; and down the middle to the navel.
  mark(g, ink, w * 1.5, ...pairs([[0.3, 0.57], [0.245, 0.632], [0.19, 0.69], [0.135, 0.708], [0.075, 0.695], [0.03, 0.672], [0.012, 0.625]]))
  mark(g, ink, w, ...pairs([[0.214, 1.086], [0.185, 1.096], [0.154, 1.09]], [[0.112, 1.04], [0.109, 1.08], [0.096, 1.114]], [[0.15, 1.11], [0.136, 1.17], [0.1, 1.208]], [[0.118, 0.936], [0.106, 0.956], [0.104, 0.98]]))
  mark(g, ink, w, [[0, 0.52], [0.004, 0.6]], [[-0.02, 0.728], [0, 0.744], [0.02, 0.728]], [[0, 0.744], [0, 0.79]], [[-0.014, 0.944], [0, 0.956], [0.014, 0.944]], [[0, 0.98], [0, 1.02]], [[-0.018, 1.056], [0, 1.048], [0.018, 1.056]])
  oval(g, 0, 1.07, 0.009, 0.016)
  paint(g, ink)
  measure(g, ink, w, [[-0.27, 0.672], [0.27, 0.672]], [[-0.25, 1.337], [0.25, 1.337]])
  // The fork, as it is in the book: two licks of hair on the line that halves him, and what hangs from it.
  curve(g, [[-0.03, 1.343], [-0.046, 1.38], [-0.052, 1.42], [-0.04, 1.45], [0, 1.455], [0.034, 1.457], [0.054, 1.444], [0.061, 1.415], [0.056, 1.375], [0.046, 1.343]], true)
  paint(g, glow, ink, w * 1.2)
  curve(g, [[-0.006, 1.34], [-0.01, 1.38], [-0.003, 1.4], [-0.009, 1.424], [0.006, 1.448], [0.022, 1.458], [0.039, 1.447], [0.045, 1.422], [0.038, 1.4], [0.042, 1.37], [0.037, 1.34]], true)
  paint(g, glow, ink, w * 1.2)
  mark(g, ink, w * 1.6, [[-0.092, 1.296], [-0.074, 1.326], [-0.04, 1.336], [-0.01, 1.332]], [[0.014, 1.332], [0.05, 1.338], [0.088, 1.326], [0.108, 1.292]])
  mark(g, ink, w, [[-0.094, 1.256], [-0.08, 1.276], [-0.088, 1.3], [-0.066, 1.326]], [[-0.07, 1.25], [-0.06, 1.274], [-0.066, 1.3], [-0.046, 1.328]], [[-0.036, 1.262], [-0.048, 1.28], [-0.036, 1.304], [-0.03, 1.328]], [[-0.022, 1.244], [-0.01, 1.27], [-0.02, 1.298], [-0.008, 1.326]])
  mark(g, ink, w, [[0.01, 1.316], [0.012, 1.276], [0.04, 1.252], [0.072, 1.264], [0.078, 1.296], [0.054, 1.316], [0.032, 1.3], [0.044, 1.28]], [[0.086, 1.25], [0.094, 1.276], [0.084, 1.3], [0.066, 1.328]], [[0.112, 1.262], [0.104, 1.284], [0.108, 1.3]])
}
/** His neck and his head, which are in front of what goes by behind them. He looks straight out, whatever does. */
function head(g: G, pal: Pal, lw: number): void {
  const { ink, glow } = pal
  const w = fine(lw)
  // The slope of the shoulders again, exactly over the body's own.
  g.lineCap = 'butt'
  mark(g, ink, lw * 2, ...pairs(TRUNK.slice(1, 5)))
  g.lineCap = 'round'
  curve(g, both([...TRUNK.slice(0, 5), [0.25, 0.5], [0.06, 0.53]]), true)
  paint(g, glow)
  mark(g, ink, w * 1.1, ...pairs([[0.085, 0.35], [0.05, 0.402], [0.012, 0.458]], [[0.026, 0.472], [0.1, 0.468], [0.19, 0.478]]))
  mark(g, ink, w, [[-0.024, 0.48], [0, 0.504], [0.024, 0.48]])
  measure(g, ink, w, [[-0.18, 0.45], [0.18, 0.45]])
  curve(g, both([[0.05, 0.05], [0.1, 0.1], [0.11, 0.16], [0.106, 0.22], [0.092, 0.276], [0.064, 0.32], [0.028, 0.341]]), true)
  paint(g, glow, ink, lw * 0.8)
  // Hair from a parting, in curls, down to the shoulder.
  for (const half of pairs([[0, 0.012], [0.06, 0.006], [0.12, 0.024], [0.158, 0.066], [0.2, 0.084], [0.222, 0.118], [0.214, 0.15], [0.244, 0.178], [0.251, 0.214], [0.234, 0.244], [0.244, 0.274], [0.228, 0.31], [0.204, 0.325], [0.206, 0.354], [0.182, 0.38], [0.172, 0.41], [0.136, 0.418], [0.108, 0.378], [0.1, 0.31], [0.108, 0.23], [0.1, 0.14], [0.074, 0.092], [0.034, 0.068], [0, 0.07]])) {
    curve(g, half, true)
    paint(g, pal.wash, ink, lw * 0.8)
  }
  mark(g, ink, w, ...pairs([[0.004, 0.03], [0.06, 0.028], [0.11, 0.056], [0.136, 0.1], [0.13, 0.14], [0.152, 0.18], [0.134, 0.22], [0.158, 0.262], [0.136, 0.3], [0.152, 0.34], [0.14, 0.38]], [[0.004, 0.05], [0.05, 0.05], [0.094, 0.08], [0.112, 0.13]], [[0.14, 0.08], [0.178, 0.112], [0.172, 0.15], [0.2, 0.182], [0.188, 0.22], [0.206, 0.252], [0.186, 0.288], [0.186, 0.32], [0.168, 0.35]]))
  // Brows, eyes and cheeks; the nose; and the mouth.
  mark(g, ink, w * 1.7, ...pairs([[0.018, 0.16], [0.05, 0.15], [0.088, 0.157]]))
  mark(g, ink, w * 0.9, ...pairs([[0.03, 0.172], [0.052, 0.164], [0.076, 0.173]], [[0.034, 0.238], [0.056, 0.262], [0.06, 0.292]]))
  for (const d of SIDES) { disc(g, d * 0.052, 0.174, w * 0.9); paint(g, ink) }
  mark(g, ink, w, [[0.012, 0.175], [0.018, 0.216], [0.027, 0.236], [0.009, 0.246], [-0.012, 0.246], [-0.028, 0.236]], [[-0.016, 0.302], [0.014, 0.302]])
  mark(g, ink, w * 1.3, [[-0.044, 0.289], [-0.02, 0.28], [0, 0.283], [0.02, 0.28], [0.042, 0.289]])
}

/** What he is drawn inside of, with the measure of it along the foot, and the page hatched in about him from side to side. */
function page(g: G, pal: Pal): void {
  g.globalAlpha *= 0.4
  disc(g, 0, TALL - RIM, RIM)
  paint(g, pal.glow)
  g.globalAlpha /= 0.4
  for (const [q, w] of [[0, 0.022], [0.02, 0.01]] as const) {
    disc(g, q, TALL - RIM - q, RIM)
    paint(g, null, pal.ink, w)
    rect(g, -TALL / 2 - q, q, TALL, TALL, null, pal.ink, w)
  }
  // Twenty-four palms to a man, six of them marked in from either side, and four fingers to a palm.
  for (const d of SIDES) for (const q of [0.25, 0.5, 0.75, 1, 2, 3, 4, 5, 6]) { const x = d * (TALL / 2 - (q * TALL) / 24); line(g, pal.ink, 0.011, [x, TALL], [x, TALL - (q < 1 ? 0.04 : 0.08)]) }
  // In rows, but for where his arms are level: out from his head, from under his arms, and wider as his legs go.
  g.beginPath()
  for (let i = 0; i < 74; i++) {
    const y = 0.05 + i * 0.033
    if (y > 0.44 && y < 0.6) continue
    const out = y < 0.5 ? 0.5 + y * 0.4 : 0.56 + Math.max(0, 0.8 - y) * 2.2 + Math.max(0, y - 1.3) * 0.5
    for (const d of SIDES) {
      g.moveTo(y < 1.35 ? 0 : d < 0 ? -0.2 : 0.13, y)
      g.lineTo(d * (out + 0.05 * Math.sin(i * 2.4 + d)), y + 0.008 * Math.sin(i * 1.7 + d))
    }
  }
  g.globalAlpha *= 0.4
  paint(g, null, pal.ink, 0.008)
  g.globalAlpha /= 0.4
}

/** Where the crown of his head is, for a ball that comes in on the track to roll on to his fingers. */
const CROWN = -0.264
/** How long a ball is on his arms, and how he stands so long after it has come on to them: in the square, up into the circle, and down again. */
const HELD = 2.1
const stance = (t: number): number => smooth(ramp01(t, 0.2, 0.8)) - smooth(ramp01(t, HELD - 0.8, HELD - 0.2))
/** Where along them it is, `f` of the way: in and out at the pace of the track, and held back by so much while it is lifted and let down. */
const along = (f: number): number => {
  const back = 0.65
  const c = TAU * (f - 0.5)
  return (TALL / TAU) * (c + (1 + back - (V * HELD) / TALL) * Math.sin(c) + (back / 2) * Math.sin(2 * c))
}
/** How high it is there. With the arms up they run down to the back of his neck, and it goes over that. */
const borne = (x: number, f: number): number => {
  const [px, py] = shoulder(f)
  const out = Math.abs(x)
  return CROWN + py + Math.tan(f * LIFT) * (px - (out < 0.25 ? 0.125 + 2 * out * out : out)) - 0.225 / Math.cos(f * LIFT)
}
/** The man in the circle and the square, who goes from the one to the other. The ball goes along his arms, and behind his head while they are up. */
const vitruvian = contraption<{ on: number }>({
  name: 'the Vitruvian man',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, 1), ...row(5, 2)],
  make() {
    const p = new Path().to(2 - TALL / 2, 0)
    const on = p.t
    p.along((f) => { const x = along(f); return [2 + x, borne(x, stance(f * HELD))] }, HELD, 56).to(4.5, 0)
    return { path: p, s: { on } }
  },
  draw(l, s) {
    const { g, pal } = l
    const f = stance(l.since(s.on))
    frame(g, 2, CROWN, 0, () => page(g, pal))
    beam(g, pal, [l.first ? -0.45 : -0.5, 0.25], [1.95 - TALL / 2, 0.25], 0.08)
    beam(g, pal, [2.05 + TALL / 2, 0.25], [l.last ? 4.45 : 4.5, 0.25], 0.08)
    frame(g, 2, CROWN, 0, () => {
      // Both ways he stands, in a thin line, and him on his way between them.
      for (const limb of [...limbs(g, 1), ...limbs(g, 0)]) {
        limb()
        g.globalAlpha *= 0.8
        paint(g, pal.glow)
        g.globalAlpha *= 0.65
        paint(g, null, pal.ink, 0.013)
        g.globalAlpha /= 0.8 * 0.65
      }
      body(g, pal, 0.022, f)
    })
  },
  over: ({ g, pal }) => frame(g, 2, CROWN, 0, () => head(g, pal, 0.022)),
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
      if (i % 3 === 0) { g.globalAlpha *= 0.5; line(g, pal.ink, 0.012, a.hub, a.rim); g.globalAlpha /= 0.5 }
      if (!edge.length) edge = i ? [a.rim] : [a.hub, a.rim]
      edge.push(b.rim)
      if (i < N - 1 && at(i + 1).z > 0 === near) continue
      // The hem of that much of it, in one line.
      if (i === N - 1) edge.push(b.hub)
      line(g, pal.ink, 0.026, ...edge)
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
    // A few blots, and the lines and the arc that the page was laid out with.
    g.globalAlpha = 0.24
    for (let i = 0; i < 2; i++) line(g, pal.ink, 0.01, [0, rng.range(0, H)], [W, rng.range(0, H)])
    disc(g, rng.range(0, W), rng.range(0, H), rng.range(1.4, 2.4))
    paint(g, null, pal.ink, 0.01)
    g.globalAlpha = 0.5
    for (let i = 0; i < 8; i++) {
      disc(g, rng.range(0, W), rng.range(0, H), rng.range(0.008, 0.028))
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
    runMarks(run, 0.2, (x, y, a) => frame(g, x, y, a, () => {
      line(g, pal.ink, 0.014, [0, -0.25], [0, 0.25])
    }))
    for (const d of [-0.25, 0.25]) { runPath(g, run, d); paint(g, null, pal.ink, 0.034) }
    // The shade is under it, whichever way it goes.
    for (const { run: part, side } of under(run)) {
      g.globalAlpha = 0.45
      for (const q of [0.12, 0.17, 0.22]) runMarks(part, 0.2, (x, y, a) => frame(g, x, y, a, () => line(g, pal.ink, 0.012, [0, 0.25 * side], [0.04 * side, 0.12 * side])), q)
      g.globalAlpha = 0.4
      runPath(g, part, 0.285 * side)
      paint(g, null, pal.ink, 0.018)
    }
    g.globalAlpha = 1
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
        beam(g, pal, mid, [feet[0], 0.38], 0.06)
        beam(g, pal, at(q - 0.2, 0.24), [feet[1], 0.38], 0.06)
        beam(g, pal, [feet[0] - 0.1, 0.45], [feet[1] + 0.1, 0.45], 0.06)
        // Where there is any floor to cross at an end of it, a plank does that.
        beam(g, pal, [-0.5, 0.25], [at(foot, 0.24)[0] - 0.05, 0.25], 0.06)
        if (q === len) beam(g, pal, [at(len, 0.24)[0] - 0.02, y1 + 0.25], [l.at(1e9).x, y1 + 0.25], 0.06)
        frame(g, ...at(0, -0.045), slope, () => {
          rect(g, p, -0.285, q - p, 0.57, pal.ground)
          g.globalAlpha *= 0.5
          rect(g, p, 0.045, q - p, 0.24, pal.wash)
          g.globalAlpha /= 0.5
          line(g, pal.ink, 0.07, [-0.2, 0], [q + 0.06, 0])
          line(g, pal.wood, 0.036, [-0.2, 0], [q + 0.06, 0])
          // The far half of the thread, and the hoop at each end, that the ball goes in front of.
          thread(g, pal, p, q, s.v, l.tau - s.a, l.T, 'far')
          for (const x of [p, q]) pen(g, pal, 0.03, [x, -0.285], [x, 0.285])
        })
        gear(g, pal, ...at(-0.09, -0.045), 0.27, 9, -l.tau * (TAU / l.T))
      },
      over(l, s) {
        const { g, pal } = l
        const [x0, y0] = s.from
        const [x1, y1] = s.to
        const [p, q, foot, head] = barrel(l, s)
        const slope = Math.atan2(y1 - y0, x1 - x0)
        frame(g, x0 + Math.sin(slope) * 0.045, y0 - Math.cos(slope) * 0.045, slope, () => {
          thread(g, pal, p, q, s.v, l.tau - s.a, l.T, 'near')
          beam(g, pal, [p - 0.02, -0.285], [q + 0.02, -0.285], 0.055)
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
        for (let h = y + pitch; h < 0.44; h += pitch) line(g, pal.ink, 0.03, [0.05, h], [0.11, h])
        beam(g, pal, [-0.44, 0.45], [0.44, 0.45], 0.07)
        gear(g, pal, 0.28, 0.25, 0.2, 8, turn)
        frame(g, 0.28, 0.25, turn, () => { line(g, pal.ink, 0.04, [0, 0], [0.2, 0.06]); disc(g, 0.2, 0.06, 0.035); paint(g, pal.ink) })
        curve(g, [[-0.26, y - 0.08], [-0.16, y + 0.05], [0.16, y + 0.05], [0.26, y - 0.08]])
        paint(g, pal.wood, pal.ink, 0.03)
        line(g, pal.ink, 0.03, [-0.26, y - 0.08], [0.26, y - 0.08])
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
        line(g, pal.ink, 0.05, [0.45, 0.44], [0.45, 0.68 - n])
        line(g, pal.wash, 0.022, [0.45, 0.44], [0.45, 0.68 - n])
        // A pile of skins with a pipe to them all: each fills as the one below it is full.
        const m = n * 2 + 1
        const tall = 0.42 - y
        const h = Array.from({ length: m }, (_, i) => 0.03 + smooth(ramp01((tall / (n - 0.58)) * m * 0.62 + 0.38 * m, i * 0.5, i * 0.5 + m * 0.5)))
        const sum = h.reduce((q, x) => q + x, 0)
        let foot = 0.42
        h.forEach((x, i) => {
          const d = (x / sum) * tall
          const full = Math.min(1, d / 0.26)
          const w = 0.4 - full * 0.08
          curve(g, [[-w, foot - d * 0.5], [-w * 0.72, foot - d * 0.96], [0, foot - d], [w * 0.72, foot - d * 0.96], [w, foot - d * 0.5], [w * 0.72, foot - d * 0.04], [0, foot], [-w * 0.72, foot - d * 0.04]], true)
          paint(g, i % 2 ? pal.wood : pal.wash, pal.ink, 0.024)
          // Slack, it is all creases.
          g.globalAlpha = 0.7
          for (const x0 of [-0.2, -0.05, 0.12]) { curve(g, [[x0, foot - d * 0.16], [x0 + 0.04 * (1 - full), foot - d * 0.5], [x0, foot - d * 0.84]]); paint(g, null, pal.ink, 0.012) }
          g.globalAlpha = 1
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
        const pull = k < 0.05 ? 1 - k / 0.05 : k < 0.38 ? wobble(k - 0.05, 0.33, 2) * 0.3 : wound
        const at = (f: number) => s.x - 0.02 - f * 0.66
        // The windlass, at the tail of the stock.
        frame(g, -0.35, 0.36, claw * 7, () => {
          for (let i = 0; i < 2; i++) frame(g, 0, 0, (i * Math.PI) / 2, () => line(g, pal.ink, 0.03, [-0.115, 0], [0.115, 0]))
          disc(g, 0, 0, 0.065)
          paint(g, pal.wash, pal.ink, 0.024)
        })
        beam(g, pal, [-0.5, 0.26], [n - 0.5, 0.26], 0.1)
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
        curve(g, [tip(-1), [s.x + 0.2, -0.22], [s.x + 0.22, 0], [s.x + 0.2, 0.22], tip(1)])
        paint(g, null, pal.ink, 0.085)
        paint(g, null, pal.wood, 0.045)
        for (const q of [-0.05, 0, 0.05]) line(g, pal.ink, 0.02, [s.x + 0.17, q], [s.x + 0.27, q])
        line(g, pal.ink, 0.018, tip(-1), [at(pull), 0], tip(1))
        // The rope to it, and the claw itself, that tips back to let go.
        line(g, pal.ink, 0.018, [-0.35, 0.3], [-0.41, 0.17], [-0.39, 0.155], [at(claw) - 0.02, 0.155])
        disc(g, -0.385, 0.185, 0.03)
        paint(g, pal.wash, pal.ink, 0.02)
        frame(g, at(claw), 0.17, -0.9 * (smooth(ramp01(k, 0, 0.04)) - smooth(ramp01(k, 0.3, 0.38))), () => {
          curve(g, [[-0.05, 0.04], [-0.035, -0.12], [0.0, -0.2], [0.05, -0.18], [0.02, -0.14], [0.03, 0.04]], true)
          paint(g, pal.wash, pal.ink, 0.022)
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
        for (const x of [-0.5, n - 1]) beam(g, pal, [x, 0.25], [x + 0.5, 0.25], 0.06)
        const f = shuttle(l, s.a, s.b)
        const [k, d] = [l.since(s.a), s.b - s.a]
        const x = s.x0 + (s.x1 - s.x0) * f
        // Three beats of the wings to every two cells: as they go down it goes up, and so does the ball. Back again it takes as many as there is time for.
        const beats = n * 1.5
        const odd = beats % 1
        const phase = (k < d ? f * beats : beats + ((k - d) / (l.T - d)) * (Math.max(0, Math.round((l.T - d) * 3.4 - odd)) + (odd ? 1 - odd : 0))) * TAU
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
          curve(g, hug.map(([hx, hy], i) => [q * (hx + (out[i][0] - hx) * open), hy + (out[i][1] - hy) * open] as Pt))
          paint(g, null, pal.ink, 0.018)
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
            for (const r of [0.3, 0.46, 0.62]) line(g, pal.ink, 0.016, [q * 0.03, -0.02], at(Math.min(r, 0.4), 0.02 + r * 0.05), at(r, 0.1))
          }
          oval(g, 0, 0.02, 0.15, 0.065)
          paint(g, pal.wash, pal.ink, 0.026)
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
        beam(g, pal, [-0.1, 1.25], [ex, 1.25], 0.07)
        frame(g, 0, 0.5, turn, () => {
          for (let i = 0; i < 8; i++) frame(g, 0, 0, ((i - 2.5) / 8) * TAU + 0.02, () => {
            line(g, pal.ink, 0.04, [0, 0], [0.38, 0])
            rect(g, 0.26, -0.035, 0.19, 0.07, pal.wood, pal.ink, 0.02)
          })
          for (const r of [0.29, 0.235]) { disc(g, 0, 0, r); paint(g, null, pal.ink, 0.026) }
          disc(g, 0, 0, 0.07)
          paint(g, pal.wood, pal.ink, 0.024)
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
        frame(g, 1, 0.36, 0, () => { for (const f of [1, 0]) body(g, pal, 0.036, f); head(g, pal, 0.036) }, 0.504)
      },
    },
    {
      w: 2, h: 2, max: 1, of: 'aerial screw',
      draw(g, pal, rng) {
        // The aerial screw.
        for (let i = 0; i < 3; i++) {
          const y = 1.25 - i * 0.3
          const r = 0.74 - i * 0.16
          curve(g, [[1 - r, y], [1 - r * 0.5, y + 0.17], [1 + r * 0.5, y + 0.13], [1 + r, y - 0.08], [1 + r * 0.4, y - 0.2], [1, y - 0.14]])
          g.closePath()
          paint(g, pal.wood, pal.ink, 0.022)
          g.save()
          g.clip()
          for (let k = 0; k < 9; k++) line(g, pal.ink, 0.01, [1, y - 0.16], [1 + (k / 4 - 1) * r * 1.5, y + 0.275 - Math.abs(k - 4) * 0.045])
          g.restore()
        }
        oval(g, 1, 1.64, 0.66, 0.13)
        paint(g, null, pal.ink, 0.024)
        line(g, pal.ink, 0.024, [0.34, 1.64], [1.66, 1.64])
        line(g, pal.ink, 0.05, [1, 0.22], [1, 1.64])
        for (const q of [-0.56, -0.24, 0.24, 0.56]) line(g, pal.ink, 0.02, [1 + q, 1.64 + 0.13 * Math.sqrt(1 - (q / 0.66) ** 2)], [1, 1.36])
        frame(g, 0.05, 0.02, 0, () => hand(g, pal, rng, 0.8, 2, 0.2))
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
        const at = (f: number, y: number): Pt => [0.16 + f * 2.68, y - Math.sin(f * Math.PI) * 0.56]
        for (const k of [0, 1]) for (let i = k; i < 11; i += 2) beam(g, pal, at(i * 0.077, 0.86 + k * 0.035), at(i * 0.077 + 0.23, 0.86 + k * 0.035), 0.055)
        for (let i = 1; i < 7; i++) { disc(g, ...at(i / 7, 0.905), 0.045); paint(g, pal.ground, pal.ink, 0.022) }
        for (const x of [0.16, 2.84]) line(g, pal.ink, 0.016, [x - 0.14, 0.92], [x + 0.14, 0.92])
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal) {
        // A very large hat with guns in it.
        for (let i = 0; i < 7; i++) { const x = 0.24 + i * 0.253; line(g, pal.ink, 0.075, [x, 0.72], [x + (i - 3) * 0.07, 0.93]); line(g, pal.wash, 0.035, [x, 0.72], [x + (i - 3) * 0.07, 0.93]) }
        curve(g, [[0.16, 0.7], [0.6, 0.38], [0.9, 0.12], [1, 0.08], [1.1, 0.12], [1.4, 0.38], [1.84, 0.7], [1.4, 0.8], [1, 0.83], [0.6, 0.8]], true)
        paint(g, pal.wood, pal.ink, 0.026)
        for (let i = -4; i < 5; i++) { curve(g, [[1 + i * 0.02, 0.1], [1 + i * 0.1, 0.42], [1 + i * 0.19, 0.8 - Math.abs(i) * 0.02]]); paint(g, null, pal.ink, 0.012) }
        curve(g, [[0.52, 0.45], [1, 0.52], [1.48, 0.45]])
        paint(g, null, pal.ink, 0.016)
      },
    },
    {
      w: 2, h: 1, max: 1, bare: true,
      draw(g, pal) {
        // Water, getting round a plank. He drew it as if it were hair, and hair as if it were this.
        for (let k = 0; k < 7; k++) {
          const y = 0.14 + k * 0.1
          curve(g, [[0.02, y], [0.34, y + 0.01], [0.56, 0.56 + k * 0.045], [0.9, 0.62 + k * 0.05], [1.3, 0.5 + k * 0.07], [1.98, 0.46 + k * 0.08]])
          paint(g, null, pal.ink, 0.014)
        }
        rect(g, 0.5, 0.1, 0.09, 0.44, pal.wood, pal.ink, 0.024)
        for (const [x, y, r, d] of [[0.86, 0.36, 0.22, 1], [1.32, 0.3, 0.17, -1], [1.68, 0.26, 0.12, 1]] as const) for (const o of [0, 2.1, 4.2]) {
          const pts: Pt[] = []
          for (let i = 0; i <= 16; i++) { const q = r * (1 - i / 17); pts.push([x + Math.cos(o + d * i * 0.38) * q, y + Math.sin(o + d * i * 0.38) * q * 0.86]) }
          curve(g, pts)
          paint(g, null, pal.ink, 0.013)
        }
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal, rng) {
        // The star of Bethlehem, from life.
        for (let i = 0; i < 6; i++) {
          // Every blade goes out, and over.
          const d = i % 2 ? 1 : -1
          const n = Math.floor(i / 2)
          const tip: Pt = [0.5 + d * (0.46 - n * 0.1), 1.64 - n * 0.24]
          const up: Pt = [0.5 + d * (0.3 - n * 0.07), 1.44 - n * 0.2]
          curve(g, [[0.5 - 0.02, 1.76], [up[0] - d * 0.02, up[1] + 0.02], tip, [up[0] - d * 0.02, up[1] + 0.11], [0.5 + 0.03, 1.77]], true)
          paint(g, i % 3 ? pal.wood : pal.wash, pal.ink, 0.017)
        }
        for (const [x, y, s] of [[0.3, 0.5, 1], [0.62, 0.26, 1.1], [0.8, 0.72, 0.9]] as const) {
          curve(g, [[0.5, 1.7], [0.48, 1.0], [x, y]])
          paint(g, null, pal.ink, 0.024)
          for (let i = 0; i < 6; i++) { oval(g, x + Math.cos((i / 6) * TAU) * 0.085 * s, y + Math.sin((i / 6) * TAU) * 0.085 * s, 0.075 * s, 0.03 * s, (i / 6) * TAU); paint(g, pal.ground, pal.ink, 0.016) }
          disc(g, x, y, 0.028 * s)
          paint(g, pal.ink)
        }
        frame(g, 0, 1.78, 0, () => hand(g, pal, rng, 1, 1, 0.14))
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal) {
        // Cats. He got as far as deciding that the smallest of them is a masterpiece.
        curve(g, [[0.08, 0.72], [0.14, 0.44], [0.4, 0.34], [0.66, 0.46], [0.72, 0.72], [0.5, 0.86], [0.22, 0.86]], true)
        paint(g, pal.wood, pal.ink, 0.024)
        curve(g, [[0.7, 0.7], [0.6, 0.84], [0.36, 0.84], [0.24, 0.74]])
        paint(g, null, pal.ink, 0.07)
        paint(g, null, pal.wood, 0.036)
        poly(g, [[0.12, 0.62], [0.13, 0.48], [0.22, 0.56], [0.32, 0.55], [0.4, 0.47], [0.42, 0.62], [0.36, 0.74], [0.26, 0.78], [0.16, 0.74]])
        paint(g, pal.wood, pal.ink, 0.022)
        for (const x of [0.2, 0.33]) line(g, pal.ink, 0.016, [x - 0.03, 0.66], [x + 0.03, 0.665])
        // And one who has seen something.
        curve(g, [[1.16, 0.58], [1.04, 0.52], [0.9, 0.4], [0.94, 0.14], [1.04, 0.1]])
        paint(g, null, pal.ink, 0.075)
        paint(g, null, pal.wood, 0.04)
        curve(g, [[1.02, 0.86], [1.06, 0.5], [1.3, 0.24], [1.54, 0.34], [1.6, 0.6], [1.62, 0.86], [1.52, 0.86], [1.44, 0.64], [1.24, 0.66], [1.16, 0.86]], true)
        paint(g, pal.wood, pal.ink, 0.024)
        poly(g, [[1.5, 0.3], [1.52, 0.12], [1.61, 0.22], [1.72, 0.22], [1.81, 0.13], [1.82, 0.32], [1.76, 0.46], [1.66, 0.5], [1.55, 0.45]])
        paint(g, pal.wood, pal.ink, 0.022)
        for (const x of [1.61, 1.73]) { disc(g, x, 0.31, 0.022); paint(g, pal.ink) }
        for (const d of [-1, 1]) for (const q of [0, 0.05]) line(g, pal.ink, 0.01, [1.67 + d * 0.04, 0.4], [1.67 + d * 0.2, 0.38 + q])
        for (let i = 0; i < 5; i++) line(g, pal.ink, 0.012, [1.18 + i * 0.07, 0.34 - i * 0.012], [1.16 + i * 0.07, 0.24 - i * 0.012])
        for (const [a, b] of [[0.02, 0.76], [0.94, 1.94]]) line(g, pal.ink, 0.016, [a, 0.9], [b, 0.9])
      },
    },
    {
      w: 1, h: 2, max: 1, bare: true,
      draw(g, pal) {
        // Compasses, and what they have just done.
        for (const r of [0.34, 0.24]) { disc(g, 0.5, 1.5, r); paint(g, null, pal.ink, 0.013) }
        for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(0.5 + Math.cos((i / 6) * TAU) * 0.34, 1.5 + Math.sin((i / 6) * TAU) * 0.34, 0.34, (i / 6) * TAU + Math.PI * 0.667, (i / 6) * TAU + Math.PI * 1.333); paint(g, null, pal.ink, 0.013) }
        for (const [x, y] of [[0.5, 1.5], [0.84, 1.5]] as const) { poly(g, [[0.6, 0.28], [0.7, 0.28], [x + 0.02, y - 0.14], [x, y], [x - 0.02, y - 0.14]]); paint(g, pal.wood, pal.ink, 0.022) }
        curve(g, [[0.5, 0.86], [0.66, 0.925], [0.82, 0.86]])
        paint(g, null, pal.ink, 0.03)
        disc(g, 0.65, 0.26, 0.1)
        paint(g, pal.wash, pal.ink, 0.024)
        disc(g, 0.65, 0.26, 0.03)
        paint(g, pal.ink)
        rect(g, 0.61, 0.06, 0.08, 0.11, pal.wood, pal.ink, 0.02)
      },
    },
    {
      w: 2, h: 2, max: 1,
      draw(g, pal, rng) {
        // A horse, that was to have been in bronze, and seven metres high.
        // Two legs on the ground and two off it, each to a fetlock and a hoof.
        for (const [w, tilt, ...at] of [
          [0.17, 0.1, [0.84, 1.1], [0.86, 1.34], [0.8, 1.5], [0.92, 1.69]], [0.17, 0.1, [0.64, 1.1], [0.6, 1.32], [0.5, 1.48], [0.6, 1.69]],
          [0.13, 0.5, [1.32, 0.9], [1.56, 0.86], [1.64, 0.98], [1.58, 1.2]], [0.13, 0.5, [1.22, 1.0], [1.44, 1.05], [1.49, 1.18], [1.4, 1.38]],
        ] as [number, number, ...Pt[]][]) {
          const way = even(at)
          const [x, y] = at[3]
          frame(g, x, y, tilt, () => { poly(g, [[-0.045, 0], [0.04, -0.01], [0.085, 0.1], [-0.05, 0.1]]); paint(g, pal.dark, pal.ink, 0.02) })
          taper(g, way, (f) => w * (f < 0.62 ? 1 - f * 1.02 : 0.37 + Math.max(0, f - 0.85) * 1.2), 20)
          paint(g, pal.wood, pal.ink, 0.022)
        }
        // A hank of hair, from the top of the rump.
        curve(g, [[0.52, 0.76], [0.36, 0.72], [0.22, 0.84], [0.2, 1.06], [0.1, 1.36], [0.24, 1.26], [0.31, 1.34], [0.35, 1.1], [0.38, 0.92], [0.5, 0.86]], true)
        paint(g, pal.wash, pal.ink, 0.022)
        for (const q of [0, 0.05]) { curve(g, [[0.44, 0.79 + q * 0.6], [0.3 + q, 0.84 + q * 0.6], [0.26 + q, 1.04], [0.2 + q * 1.4, 1.24]]); paint(g, null, pal.ink, 0.012) }
        curve(g, [[0.44, 1.02], [0.46, 0.74], [0.78, 0.7], [1.1, 0.6], [1.32, 0.36], [1.42, 0.22], [1.56, 0.26], [1.8, 0.5], [1.76, 0.6], [1.6, 0.56], [1.48, 0.62], [1.46, 0.9], [1.26, 1.12], [0.9, 1.2], [0.62, 1.26]], true)
        paint(g, pal.wood, pal.ink, 0.028)

        curve(g, [[1.45, 0.23], [1.32, 0.17], [1.19, 0.26], [1.08, 0.43], [0.9, 0.58], [1.03, 0.58], [1.02, 0.7], [1.2, 0.55], [1.34, 0.36]], true)
        paint(g, pal.wash, pal.ink, 0.022)
        for (const q of [0, 0.05]) { curve(g, [[1.37, 0.23 + q], [1.25 + q * 0.4, 0.29 + q], [1.15 + q, 0.43 + q], [1.04 + q, 0.54 + q]]); paint(g, null, pal.ink, 0.012) }
        curve(g, [[1.44, 0.25], [1.45, 0.14], [1.54, 0.25]])
        paint(g, pal.wood, pal.ink, 0.02)
        disc(g, 1.58, 0.36, 0.02)
        paint(g, pal.ink)
        line(g, pal.ink, 0.014, [0.3, 1.8], [1.4, 1.8])
        frame(g, 1.16, 1.42, 0, () => hand(g, pal, rng, 0.74, 2, 0.16))
      },
    },
  ],
}

/** How much of half a turn the ball has gone round with the mill wheel, `u` of the way through its ride: slowly at first, and then off, where the paddle under it is steep enough. */
const ride = (u: number): number => 0.62 * u * (0.6 + 0.4 * u)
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
  const [p, q] = [s.from[0] < -0.2 ? less : 0, len - (ex - s.to[0] < 0.2 ? less : 0)]
  return [p, q, p ? (0.25 * len - 0.24 * dx) / dy : -0.02, q < len ? ((ex - 0.03 - s.from[0]) * len + 0.27 * dy) / dx - 0.05 : q + 0.02]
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
