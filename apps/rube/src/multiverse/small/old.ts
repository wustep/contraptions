import { clamp } from '../../../../../src/core/ease'
import { contraption, curve, disc, even, frame, kick, line, oval, paint, Path, poly, ramp01, rect, round, row, runOf, smooth, TAU, type G, type Pal, type Pt } from '../kit'
import { person, posed, taper } from '../figures'

/** One more thing for a level track, for each of the oldest five. */

/** A colour with some of it taken out, for a gradient. */
const thin = (hex: string, a: number): string => `rgba(${[1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16)).join(',')},${a.toFixed(3)})`

/* ------------------------------------------------------------------ the cave */

/** How long before the ball he starts, when he has done, and when it all falls off the wall again. */
const [EARLY, DONE, GONE] = [0.36, 0.98, 1.06]
/** There is no road until somebody draws one; and what he draws, when it is done, turns out to have been a horse. */
export const drawn = contraption<null>({
  name: 'the horse that is being drawn',
  weight: 1.8,
  on: ['RRR'],
  clear: () => row(2, 1),
  spills: () => [[-1, 1]],
  make() {
    const p = new Path().to(-0.36, 0)
    p.through([[-0.26, -0.02], [0, 0.01], [0.45, 0.065], [0.95, 0.035], [1.3, 0]], 1.36).to(1.5, 0)
    return { path: p, s: null }
  },
  draw(l) {
    const { g, pal } = l
    const k = l.since(0)
    const u = k < l.T - EARLY ? k : k - l.T
    const rubbed = Math.max(1.56, l.T - EARLY - 0.02)
    const at = -0.5 + 2 * ramp01(u, -EARLY, DONE)
    const back = (u: number): Pt[] => {
      const sag = kick(Math.max(0, u - 0.62), 0.2, 0.8) * 0.02
      return [[-0.52, 0.22], [-0.26, 0.19], [0, 0.22 + sag], [0.45, 0.27 + sag], [0.95, 0.24 + sag], [1.3, 0.22], [1.52, 0.22]]
    }
    // Where the balls come quickly the next one is begun while this one is still under the last of them.
    for (const u of [k + l.T, k, k - l.T]) if (u > -EARLY && u < rubbed) {
      const at = -0.5 + 2 * ramp01(u, -EARLY, DONE)
      // It goes again behind the ball, from the head of it on, the way that the next one is going to be drawn.
      const old = -1.35 + 3.1 * ramp01(u, GONE, rubbed)
      // As much of it as there is so far, thinning to nothing where the charcoal is, and where it is being rubbed out.
      const some = (ink: string, a: number): CanvasGradient => {
        const f = g.createLinearGradient(-0.6, 0, 1.6, 0)
        const s = (x: number) => clamp((x + 0.6) / 2.2)
        if (u > GONE) {
          f.addColorStop(s(old), thin(ink, 0))
          f.addColorStop(s(old + 0.75), thin(ink, a))
          return f
        }
        f.addColorStop(0, thin(ink, a))
        const done = ramp01(u, DONE - 0.1, DONE + 0.06)
        f.addColorStop(s(at - 0.08 * (1 - done)), thin(ink, a))
        f.addColorStop(s(at + 0.07), thin(ink, a * done))
        return f
      }
      const ridge = back(u)
      // It has its head down, and is nothing to do with any of this.
      const body: Pt[] = [
        [-0.08, 0.211], ...ridge.slice(2, 4), [0.83, 0.27], [0.963, 0.32], [1, 0.5], [0.94, 0.68], [0.788, 0.831], [0.47, 0.88], [0.207, 0.806], [0.069, 0.698], [-0.01, 0.864],
        [-0.081, 0.962], [-0.206, 1.142], [-0.314, 1.102], [-0.343, 1.016], [-0.291, 0.864], [-0.254, 0.651], [-0.218, 0.436], [-0.16, 0.285],
      ]
      // The legs in two pairs, open at the knees. A short turn for each hoof.
      for (const [x, y, knee, foot, width] of [[0.129, 0.74, 0.142, 0.046, 0.066], [0.261, 0.808, 0.265, 0.308, 0.051], [0.744, 0.8, 0.797, 0.685, 0.074], [0.881, 0.696, 0.968, 0.927, 0.052]]) {
        curve(g, [[x, y], [knee, 1.028], [foot, 1.271]])
        g.lineTo(foot - 0.035, 1.292)
        paint(g, null, some(pal.ink, 0.95), width)
      }
      curve(g, body, true)
      paint(g, some(pal.ochre, 0.92), some(pal.ink, 0.95), 0.05)
      // Its mane, its tail, an ear and an eye, and the spots that this kind has.
      g.beginPath()
      for (let i = 0; i < 5; i++) {
        g.moveTo(-0.11 - i * 0.02, 0.263 + i * 0.074)
        g.lineTo(-0.042 - i * 0.02, 0.341 + i * 0.069)
      }
      paint(g, null, some(pal.ink, 1), 0.036)
      poly(g, [[-0.277, 0.74], [-0.361, 0.566], [-0.237, 0.635]])
      paint(g, some(pal.ochre, 0.92), some(pal.ink, 1), 0.039)
      disc(g, -0.198, 0.801, 0.028)
      paint(g, some(pal.ink, 1))
      disc(g, -0.277, 1.04, 0.018)
      paint(g, some(pal.ink, 1))
      curve(g, [[0.947, 0.351], [1.069, 0.542], [1.031, 0.786], [1.086, 0.951]])
      paint(g, null, some(pal.ink, 0.95), 0.055)
      for (const [x, y] of [[0.143, 0.463], [0.358, 0.575], [0.562, 0.482], [0.766, 0.552]] as const) { disc(g, x, y, 0.035); paint(g, some(pal.dark, 0.8)) }
      // The line itself is heavier than the rest, since it has something to carry.
      curve(g, ridge)
      paint(g, null, some(pal.ink, 1), 0.085)
    }
    // Paint from either side. The reeds meet above the withers, leaving
    // the faces, the curve of the belly and all four legs clear.
    const painter = (side: number, reach: number, ink: string) => {
      const x = side > 0 ? -0.621 : 1.352
      const hip: Pt = [x + side * 0.035 * reach, 1.08 - 0.056 * reach]
      const shoulder: Pt = [x + side * (0.025 + 0.105 * reach), hip[1] - 0.286]
      const head: Pt = [shoulder[0] + side * 0.017, shoulder[1] - 0.086]
      for (const d of [-1, 1]) {
        const foot = x + d * 0.12
        line(g, ink, 0.045, hip, [(hip[0] + foot) / 2 + side * 0.04, 1.244], [foot, 1.408], [foot + 0.053 * side, 1.408])
      }
      line(g, ink, 0.065, hip, shoulder)
      line(g, ink, 0.04, shoulder, [x - side * 0.122, 0.981 - 0.064 * reach], hip)
      disc(g, ...head, 0.07)
      paint(g, ink)
      const to = side > 0 ? -0.5 + 0.9 * reach : 1.5 - 1.1 * reach
      const [, top] = even(back(u))((to + 0.52) / 2.04)
      const hand: Pt = [shoulder[0] + side * (0.109 + 0.341 * reach), shoulder[1] - 0.154 - 0.063 * reach]
      line(g, ink, 0.043, shoulder, [shoulder[0] + side * (0.141 + 0.148 * reach), shoulder[1] + 0.05 - 0.075 * reach], hand)
      line(g, pal.ink, 0.031, hand, [to, top])
      disc(g, ...hand, 0.035)
      paint(g, ink)
    }
    painter(1, ramp01(at, -0.5, 0.4) * (1 - smooth(ramp01(at, 0.4, 0.99))), pal.red)
    painter(-1, smooth(ramp01(at, -0.4, 0.4)) * (1 - ramp01(at, 0.4, 1.5)), pal.dark)
  },
})

/* ------------------------------------------------------------------ the tomb */

/** One of the snakes that look after the sun, up along `pts` and looking `d`. Its hood begins `from` of the way up. */
export function cobra(g: G, coat: string, ink: string, pts: Pt[], d: 1 | -1, from = 0.36): void {
  const up = even(pts)
  // Thin, and then the hood, which is as broad as it can make it and has bands down the front, and then the neck.
  const wide = (f: number) => 0.016 + 0.026 * ramp01(f, 0, 0.3) + 0.1 * Math.sin(Math.PI * ramp01(f, from, 1.06) ** 1.3) ** 1.2
  taper(g, up, wide, 24, true)
  paint(g, coat, ink, 0.022)
  for (const q of [0.41, 0.56, 0.72]) {
    const f = from + (1 - from) * q
    const [[x0, y0], [x1, y1]] = [up(f - 0.01), up(f + 0.01)]
    frame(g, (x0 + x1) / 2, (y0 + y1) / 2, Math.atan2(y1 - y0, x1 - x0), () => line(g, ink, 0.014, [0, wide(f) * -0.24], [0, wide(f) * 0.24]))
  }
  const [x, y] = up(1)
  curve(g, ([[-0.036, 0.022], [-0.04, -0.018], [-0.01, -0.044], [0.036, -0.036], [0.066, -0.006], [0.056, 0.018], [0.015, 0.03]] as Pt[]).map(([u, v]) => [x + d * u, y + v]), true)
  paint(g, coat, ink, 0.022)
  disc(g, x + d * 0.022, y - 0.011, 0.01)
  paint(g, ink)
}
/** One wing, out to the side `d`, and `a` up from level. The feathers close along the arm as it goes up. */
function wing(g: G, pal: Pal, d: 1 | -1, a: number): void {
  const shut = smooth(ramp01(a, 0.4, 1.2))
  frame(g, d * 0.19, -0.05, 0, () => frame(g, 0, 0, -a, () => {
    // Three rows of feathers, each the length of the wing and the longest at the bottom. They lean out more the further out they are.
    const n = 9
    for (const [hues, deep] of [[[pal.white, pal.green], 0.28], [[pal.gold], 0.165], [[pal.red], 0.08]] as const) {
      const row = Array.from({ length: n }, (_, i): [Pt, Pt] => {
        const [x, f] = [0.05 + i * 0.066, i / (n - 1)]
        const q = deep * (0.45 + 0.55 * f ** 0.6)
        return [[x, 0], [x + q * (0.05 + (0.32 + 0.14 * shut) * f + 0.18 * shut), q * (1 - 0.3 * shut)]]
      })
      for (const quill of row) line(g, pal.ink, 0.084, ...quill)
      row.forEach((quill, i) => line(g, hues[i % hues.length], 0.05, ...quill))
    }
    // The arm of it.
    curve(g, [[-0.03, -0.05], [0.32, -0.088], [0.64, -0.042], [0.715, 0.002], [0.64, 0.03], [0.32, 0.028], [0, 0.05]], true)
    paint(g, pal.green, pal.ink, 0.024)
  }), d, 1)
}
/** The sun has wings, on lintels. All that was ever missing from the middle of it was a sun. */
export const winged = contraption<{ on: number; off: number }>({
  name: 'the winged sun',
  weight: 1.8,
  on: ['RRR', 'RRRR'],
  clear: (on) => row(runOf(on), -1),
  spills: (on) => [[-1, 0], [runOf(on), 0]],
  make(_rng, on) {
    const n = runOf(on)
    const p = new Path().to(0, 0)
    // It waits for the sun to come, and the longer the way is the longer it waits: there is the next one to be back for.
    const over = Math.min(1, 0.34 + 0.36 * (n - 1))
    p.wait(0.39 + 0.36 * (n - 1) - over)
    const a = p.t
    p.along((f) => [f * (n - 1), -0.42 * Math.sin(Math.PI * f) ** 0.9], over, 26)
    const b = p.t
    p.wait(0.04).to(n - 0.5, 0)
    return { path: p, s: { on: a, off: b } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    // Two papyrus columns, and the ground they stand on.
    line(g, pal.ink, 0.04, [-0.44, 0.475], [n - 0.56, 0.475])
    for (const x of [0, n - 1]) {
      const d = x ? 1 : -1
      rect(g, x + d * 0.37 - 0.095, 0.21, 0.19, 0.08, pal.gold, pal.ink, 0.024)
      poly(g, [[x - 0.1, 0.465], [x - 0.07, 0.36], [x + 0.07, 0.36], [x + 0.1, 0.465]])
      paint(g, pal.gold, pal.ink, 0.024)
      curve(g, [[x - 0.07, 0.38], [x - 0.24, 0.27], [x - 0.27, 0.22], [x, 0.23], [x + 0.27, 0.22], [x + 0.24, 0.27], [x + 0.07, 0.38]], true)
      paint(g, pal.green, pal.ink, 0.028)
      for (const q of [-0.1, 0, 0.1]) line(g, pal.ink, 0.016, [x + q * 0.4, 0.37], [x + q * 1.4, 0.25])
    }
    const d = s.off - s.on
    const k = l.since(s.on)
    let [x, y, a, tip] = [0, 0, 0, 0]
    // Up at each end, so as to be out of the way, and one good stroke down to get it over.
    const UP = 1.28
    if (k < d) {
      const f = k / d
      x = f * (n - 1)
      y = -0.42 * Math.sin(Math.PI * f) ** 0.9
      const beats = n - 1
      const q = (f * beats) % 1
      a = UP - 1.58 * Math.sin(Math.PI * q) ** 1.3
      tip = 0.1 * Math.sin(Math.PI * 2 * f)
    } else {
      // Home with nothing in it, higher, on a glide.
      const f = smooth(clamp((k - d - 0.02) / Math.min(l.T - d - 0.06, 1)))
      x = (n - 1) * (1 - f)
      y = -0.52 * Math.sin(Math.PI * f) ** 0.8
      a = UP - 1.02 * Math.sin(Math.PI * f) ** 0.7
      tip = -0.12 * Math.sin(Math.PI * f)
    }
    frame(g, x, y, tip, () => {
      wing(g, pal, -1, a)
      wing(g, pal, 1, a)
      // The two that look after it.
      for (const q of [-1, 1] as const) cobra(g, pal.gold, pal.ink, [[q * 0.1, 0.21], [q * 0.19, 0.33], [q * 0.31, 0.33], [q * 0.335, 0.2], [q * 0.335, 0.03]], q)
      disc(g, 0, 0, 0.265)
      paint(g, pal.red, pal.ink, 0.032)
      disc(g, 0, 0, 0.2)
      paint(g, pal.ground, pal.ink, 0.02)
    })
  },
})

/* ------------------------------------------------------------------ the vase */

/** Two of them, bent double, with a ball between the crooks. It is on a wall in Athens, and nobody knows the rules. */
export const crooks = contraption<{ c: number; hit: number; met: number; go: number }>({
  name: 'the game with the crooks',
  weight: 1.8,
  on: ['RRR', 'RRRR'],
  clear: (on) => row(runOf(on), -1),
  make(_rng, on) {
    const n = runOf(on)
    const c = (n - 1) / 2
    const p = new Path().to(c - 0.42, 0, n > 2 ? 2.1 : V0)
    const hit = p.t
    p.in(c + 0.05, 0, 0.13)
    const met = p.t
    // Neither will give it up.
    for (const x of [-0.07, 0.05, -0.04, 0.03]) p.in(c + x, 0, 0.1, 'inout')
    p.wait(0.05)
    const go = p.t
    p.in(c + 0.52, -0.02, 0.15, 'in').to(n - 0.5, 0, n > 2 ? 2.4 : 2)
    return { path: p, s: { c, hit, met, go } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    rect(g, -0.5, 0.21, n, 0.1, pal.ink)
    // Both hooks follow the short tugs of the ball, including the pause before it goes.
    const k = l.since(s.met)
    const push = k < s.go - s.met ? l.at(s.met + k).x - s.c
      : 0.05 * (1 - smooth(ramp01(l.until(s.met), 0, 0.13))) + 0.03 * (1 - smooth(ramp01(l.since(s.go), 0, 0.15)))
    // How far each crook is from hanging straight down, toward the other. The first is lifted back to let the ball under it,
    // and comes down behind it; and the second is knocked back by it when it goes.
    const [swung] = posed(l.since(s.hit - 0.12), [[0, -1.2], [0.25, 0.09], [0.7, 0.09], [0.8, 0.45], [l.T - 0.52, 0.09], [l.T - 0.2, -1.2], [l.T, -1.2]])
    const [beaten] = posed(l.since(s.go), [[0, 0.09], [0.17, -1.2], [0.5, -1.2], [1, 0.09], [9, 0.09]])
    const man = (x: number, face: 1 | -1, a: number, hue: string, waits = false) => {
      const back = ramp01(0.09 - a, 0, 1.29)
      const hip: Pt = [x - face * (waits ? 0.05 : 0.16), waits ? -0.4 : -0.36]
      const top: Pt = waits ? [x + face * 0.17, -0.36] : [x + face * (0.13 + 0.1 * back) + push, -0.35 - 0.08 * back]
      const [ux, uy] = [Math.sin(a) * face, Math.cos(a)]
      const at = (q: number, w = 0): Pt => [top[0] + ux * q + uy * face * w, top[1] + uy * q - ux * face * w]
      const hands: [Pt, Pt] = [at(0.0), waits ? [x - face * 0.08, -0.32] : at(0.16)]
      person(g, { h: 1.16, skin: pal.ink, limb: 0.075, trunk: 0.17 }, { hip, lean: waits ? 0.03 : 0.9 - back * 0.1 + face * push, hands, feet: waits ? [[x, 0.19], [x - face * 0.17, 0.19]] : [[x + face * 0.07, 0.19], [x - face * 0.36, 0.19]], face, farBend: waits ? face : -face as 1 | -1 }, (_neck, head, r) => {
        line(g, hue, 0.032, [head[0] - r, head[1] - 0.02], [head[0] + r, head[1] - 0.03])
      })
      // The crook: down to the ground from his hands, and turned up at the end, toward the ball, with a line left round it below them.
      // One who waits leans on it the other way up.
      if (waits) curve(g, [at(0.55), at(0.3), at(0), at(-0.1, 0.045), at(-0.02, 0.11)])
      else {
        curve(g, [at(0.24), at(0.4), at(0.5, 0.045), at(0.42, 0.11)])
        paint(g, null, pal.ground, 0.085)
        curve(g, [at(-0.08), at(0.16), at(0.4), at(0.5, 0.045), at(0.42, 0.11)])
      }
      paint(g, null, pal.ink, 0.052)
      // And his fingers over it.
      for (const q of waits ? [hands[0]] : hands) { disc(g, ...q, 0.05); paint(g, pal.ink) }
    }
    // The ones who are waiting for a turn, if there is room for them.
    if (n > 2) for (const q of [-1, 1] as const) man(s.c + q * 1.1, -q as 1 | -1, -0.05, pal.cream, true)
    man(s.c - 0.5, 1, swung, pal.cream)
    man(s.c + 0.5, -1, beaten, pal.red)
  },
})
const V0 = 1.7

/* ------------------------------------------------------------------ the page */

/** A thing for knights to practise on: hit the shield, and be somewhere else by the time the sack comes round. */
export const quintain = contraption<{ c: number; hit: number; whack: number }>({
  name: 'the quintain',
  weight: 1.8,
  on: ['RRR', 'RRRR'],
  make(_rng, on) {
    const n = runOf(on)
    const c = (n - 1) / 2
    const p = new Path().to(c - 0.74, 0, n > 2 ? 2 : V0)
    const hit = p.t
    p.in(c - 0.62, 0, 0.12, 'out').in(c + 0.3, 0, 0.72)
    const whack = p.t
    p.hop(Math.min(n - 0.5, c + 0.98), 0, 0.26, 0.05)
    if (p.x < n - 0.5) p.to(n - 0.5, 0, 2.4)
    return { path: p, s: { c, hit, whack } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const k = l.since(s.hit)
    const m = s.whack - s.hit
    // Three quarters of the way round by when it gets him, and the last quarter spent slowing.
    const slow = Math.min(0.62, l.T - m - 0.02)
    const th = k < m ? (1.5 * Math.PI * k) / m : 1.5 * Math.PI + (Math.PI / 2) * Math.sin((Math.min(1, (k - m) / slow) * Math.PI) / 2)
    // It is only sorry to see it coming.
    const glad = smooth(ramp01(k, 0.35, 0.65)) * smooth(ramp01(l.until(s.hit), 0.02, 0.22))
    // The shield hangs where the ball comes to it, and the sack where it comes to the ball.
    const R = { shield: 0.34, sack: 0.52 }
    line(g, pal.ink, 0.05, [-0.42, 0.23], [n - 0.58, 0.23])
    const arm = -0.37
    const far = (z: number): void => {
      for (const [d, what] of [[-1, 'shield'], [1, 'sack']] as const) {
        const depth = -d * Math.sin(th)
        if (depth > 1e-6 !== z > 0) continue
        const x = s.c + d * R[what] * Math.cos(th)
        const lag = Math.min(1, k / 0.15) * (1 - smooth(ramp01(k, m, m + slow)))
        const wide = 0.42 + 0.58 * Math.abs(Math.cos(th))
        if (what === 'shield') {
          const jolt = kick(k, 0.05, 0.3) * 0.16
          line(g, pal.ink, 0.024, [x, arm], [x, arm + 0.12])
          frame(g, x, arm + 0.1, -jolt, () => {
            curve(g, [[-0.17, 0], [0, 0.03], [0.17, 0], [0.16, 0.24], [0, 0.47], [-0.16, 0.24]], true)
            paint(g, pal.red, pal.ink, 0.03)
            // A face on it that has seen this before.
            disc(g, 0, 0.19, 0.1)
            paint(g, pal.gold, pal.ink, 0.018)
            for (const q of [-1, 1]) { disc(g, q * 0.036, 0.17, 0.011); paint(g, pal.ink) }
            const mouth = 0.024 * (1 - glad)
            curve(g, [[-0.038, 0.215 + mouth], [0, 0.239 - mouth], [0.038, 0.215 + mouth]])
            paint(g, null, pal.ink, 0.014)
          }, wide, 1)
        } else {
          frame(g, x, arm, -lag * 0.42 * Math.sin(th), () => {
            line(g, pal.ink, 0.024, [0, 0], [0, 0.18])
            curve(g, [[-0.04, 0.16], [0.04, 0.16], [0.13, 0.3], [0.12, 0.47], [0, 0.51], [-0.12, 0.47], [-0.13, 0.3]], true)
            paint(g, pal.brown, pal.ink, 0.028)
            line(g, pal.red, 0.03, [-0.045, 0.2], [0.045, 0.2])
            rect(g, -0.02, 0.33, 0.09, 0.08, pal.gold, pal.ink, 0.013)
          }, 0.72 + 0.28 * Math.abs(Math.cos(th)), 1)
        }
      }
    }
    // Both arms go through the cap on the post, so it is in front of them whichever way round they are.
    const arms = (): void => { for (const [ink, lw] of [[pal.ink, 0.075], [pal.brown, 0.042]] as const) line(g, ink, lw, [s.c - R.shield * Math.cos(th), arm + Math.sin(th) * 0.02], [s.c + R.sack * Math.cos(th), arm - Math.sin(th) * 0.02]) }
    far(-1)
    arms()
    // The post, and a jay on top of it that has the best seat.
    poly(g, [[s.c - 0.055, arm - 0.03], [s.c + 0.055, arm - 0.03], [s.c + 0.065, 0.23], [s.c - 0.065, 0.23]])
    paint(g, pal.gold, pal.ink, 0.028)
    for (let y = arm + 0.12; y < 0.15; y += 0.13) line(g, pal.red, 0.03, [s.c - 0.055, y + 0.05], [s.c + 0.055, y])
    round(g, s.c - 0.09, arm - 0.075, 0.18, 0.11, 0.03)
    paint(g, pal.red, pal.ink, 0.026)
    far(1)
  },
})

/* ------------------------------------------------------------------ the notebook */

const RACE = 0.31
const HALF = 2 / 3
// The larger ball needs a wider pocket, and a moment to get clear of the next roller.
const rollers = [3, 5, 11, 13].map((q) => q * TAU / 16)
function revolved(k: number, T: number): number {
  if (k < HALF) return k / HALF
  // Ease down to half speed on either side of the transfer. Make up the remaining
  // part of the empty turns in between, with the same speed at both ends.
  const free = T - HALF
  const t = k - HALF
  const edge = 0.16
  const brake = (u: number) => Math.max(0, edge - u) ** 2 / (2 * edge)
  const roll = (t + edge / 2 - brake(t) + brake(free - t)) / (2 * HALF)
  const rest = Math.max(1, Math.round(free / HALF)) - (free + edge) / (2 * HALF)
  return 1 + roll + rest * smooth(ramp01(t, edge, free - edge))
}
/** What he drew to stop an axle wearing: a ring of balls, that carry each other round. One place in three is for ours. */
export const races = contraption<{ at: number[] }>({
  name: 'the rings of balls',
  weight: 1.6,
  on: ['RRR', 'RRRR'],
  make(_rng, on) {
    const n = runOf(on)
    const p = new Path()
    const at: number[] = []
    for (let i = 0; i < n; i++) {
      p.to(i - RACE, 0)
      at.push(p.t)
      // Over the first, under the second.
      const d = i % 2 ? -1 : 1
      p.round(i, 0, RACE, Math.PI, Math.PI + d * Math.PI, HALF)
    }
    p.to(n - 0.5, 0)
    return { path: p, s: { at } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    for (let i = 0; i <= n; i++) {
      const [a, b] = [i ? i - 1 + RACE + 0.13 : -0.466, i < n ? i - RACE - 0.13 : n - 0.534]
      if (b > a) for (const q of [0.21, 0.26]) line(g, pal.ink, 0.02, [a - (i ? 0.1 : 0), q], [b + (i < n ? 0.1 : 0), q])
    }
    s.at.forEach((at, i) => {
      const d = i % 2 ? -1 : 1
      // Half round with ours, and then on by itself, as many halves as there is time for, to be ready with a place.
      const k = l.since(at)
      const turn = Math.PI + d * Math.PI * revolved(k, l.T)
      // The box it runs in, cut through to show.
      disc(g, i, 0, RACE + 0.185)
      paint(g, pal.wood, pal.ink, 0.026)
      disc(g, i, 0, RACE + 0.135)
      paint(g, pal.wash, pal.ink, 0.016)
      frame(g, i, 0, turn, () => {
        // Six places, with a horn between each and the next; four of them have a ball of box wood in.
        for (const q of [1, 2, 3, 5, 6, 7]) frame(g, 0, 0, q * TAU / 8, () => {
          poly(g, [[0.07, -0.032], [0.25, -0.006], [0.36, -0.025], [0.36, 0.025], [0.25, 0.006], [0.07, 0.032]])
          paint(g, pal.wood, pal.ink, 0.014)
        })
        disc(g, 0, 0, 0.092)
        paint(g, pal.wood, pal.ink, 0.018)
        for (const a of rollers) {
          disc(g, Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0.107)
          paint(g, pal.wood, pal.ink, 0.02)
        }
        disc(g, 0, 0, 0.045)
        paint(g, pal.ink)
      })
      // The light does not go round with them.
      for (const a of rollers) { oval(g, i + Math.cos(turn + a) * 0.32 - 0.034, Math.sin(turn + a) * 0.32 - 0.04, 0.03, 0.018, -0.7); paint(g, pal.ground) }
    })
  },
})
