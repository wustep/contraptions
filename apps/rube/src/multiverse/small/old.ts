import { clamp } from '../../../../../src/core/ease'
import { contraption, curve, disc, frame, kick, line, oval, paint, Path, poly, ramp01, rect, round, row, runOf, say, smooth, TAU, type G, type Pal, type Pt } from '../kit'
import { person, stride } from '../figures'

/** One more thing for a level track, for each of the oldest five. */

/** A colour with some of it taken out, for a gradient. */
const thin = (hex: string, a: number): string => `rgba(${[1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16)).join(',')},${a.toFixed(3)})`

/* ------------------------------------------------------------------ the cave */

/** How long before the ball he starts, when he has done, and when it all falls off the wall again. */
const [EARLY, DONE, GONE] = [0.36, 0.98, 1.36]
/** There is no road until somebody draws one; and what he draws, when it is done, turns out to have been a horse. */
export const drawn = contraption<null>({
  name: 'the horse that is being drawn',
  weight: 1.8,
  on: ['RRR'],
  clear: () => row(2, 1),
  make() {
    const p = new Path().to(-0.36, 0)
    p.through([[-0.26, -0.02], [0, 0.01], [0.45, 0.065], [0.95, 0.035], [1.3, 0]], 1.36).to(1.5, 0)
    return { path: p, s: null }
  },
  draw(l) {
    const { g, pal } = l
    const k = l.since(0)
    const u = k < l.T - EARLY ? k : k - l.T
    const at = -0.5 + 2 * ramp01(u, -EARLY, DONE)
    const old = smooth(ramp01(u, GONE, l.T - EARLY - 0.04))
    // As much of it as there is so far, thinning to nothing where the charcoal is.
    const some = (ink: string, a: number): CanvasGradient => {
      const f = g.createLinearGradient(-0.6, 0, 1.6, 0)
      const s = (x: number) => clamp((x + 0.6) / 2.2)
      f.addColorStop(0, thin(ink, a))
      const done = ramp01(u, DONE - 0.1, DONE + 0.06)
      f.addColorStop(s(at - 0.24 * (1 - done)), thin(ink, a))
      f.addColorStop(s(at + 0.02), thin(ink, a * done))
      return f
    }
    const sag = kick(l.since(0.62), 0.2, 0.8) * 0.02
    const back: Pt[] = [[-0.52, 0.22], [-0.26, 0.19], [0, 0.22 + sag], [0.45, 0.27 + sag], [0.95, 0.24 + sag], [1.3, 0.22], [1.52, 0.22]]
    if (old < 1) {
      g.save()
      g.globalAlpha *= 1 - old
      g.translate(0, old * 0.05)
      // It has its head down, and is nothing to do with any of this.
      const body: Pt[] = [
        [-0.26, 0.2], [0, 0.22], [0.45, 0.27], [0.95, 0.25], [1.26, 0.24], [1.38, 0.42], [1.34, 0.66], [1.1, 0.82], [0.8, 0.92], [0.4, 0.97], [0.05, 0.9], [-0.1, 0.84], [-0.2, 0.94],
        [-0.24, 1.14], [-0.28, 1.34], [-0.37, 1.38], [-0.43, 1.28], [-0.46, 1.06], [-0.5, 0.86], [-0.46, 0.6], [-0.38, 0.36],
      ]
      const legs = (d: number, lw: number) => { for (const [x, y, q] of [[0.02, 0.76, -0.03], [1.08, 0.62, 0.1]] as const) { curve(g, [[x + d, y], [x + d + 0.06, y + 0.3], [x + d + q, 1.16], [x + d + q - 0.03, 1.43]]); paint(g, null, some(pal.ink, 0.95), lw) } }
      legs(0.17, 0.08)
      curve(g, body, true)
      paint(g, some(pal.ochre, 0.92), some(pal.ink, 0.95), 0.05)
      legs(0, 0.11)
      // Its mane, its tail, an ear and an eye, and the spots that this kind has.
      for (let i = 0; i < 9; i++) { poly(g, [[-0.27 - i * 0.026, 0.2 + i * 0.075 - i * i * 0.0012], [-0.19 - i * 0.022, 0.3 + i * 0.075]], false); paint(g, null, some(pal.ink, 1), 0.045) }
      poly(g, [[-0.47, 0.88], [-0.4, 0.74]], false)
      paint(g, null, some(pal.ink, 1), 0.05)
      disc(g, -0.4, 1.04, 0.026)
      paint(g, some(pal.ink, 1))
      curve(g, [[1.34, 0.27], [1.47, 0.46], [1.42, 0.92]])
      paint(g, null, some(pal.ink, 0.95), 0.075)
      for (const [x, y] of [[0.24, 0.52], [0.5, 0.68], [0.7, 0.46], [0.96, 0.6], [0.1, 0.7]] as const) { disc(g, x, y, 0.045); paint(g, some(pal.dark, 0.8)) }
      // The line itself is heavier than the rest, since it has something to carry.
      curve(g, back)
      paint(g, null, some(pal.ink, 1), 0.085)
      g.restore()
    }
    // What comes off it when it goes.
    if (old > 0 && old < 1) for (let i = 0; i < 11; i++) { g.globalAlpha *= 1; disc(g, -0.36 + i * 0.17 + Math.sin(i * 5) * 0.05, 0.34 + ((i * 37) % 11) * 0.05 + old * old * 0.42, 0.026 * (1 - old * 0.6)); paint(g, i % 3 ? pal.ink : pal.ochre) }
    // There are two of them at it, turn about: one draws, and one is on the way back for more charcoal.
    const man = (x: number, f: number, face: 1 | -1, hand: Pt, hue: string) => {
      const y = 1.42
      const hip: Pt = [x, y - 0.33 - Math.abs(Math.sin(f * TAU)) * 0.02]
      const neck: Pt = [x + face * 0.05, y - 0.66]
      const [a, b] = stride(x, y, f * face, 0.3, 0.5)
      line(g, hue, 0.05, a, [(a[0] + hip[0]) / 2 + face * 0.05, (a[1] + hip[1]) / 2], hip, [(b[0] + hip[0]) / 2 + face * 0.05, (b[1] + hip[1]) / 2], b)
      line(g, hue, 0.075, hip, neck)
      line(g, hue, 0.04, neck, [neck[0] - face * 0.14, neck[1] + 0.16], [neck[0] - face * 0.08, neck[1] + 0.3])
      line(g, hue, 0.042, neck, hand)
      disc(g, neck[0] + face * 0.02, neck[1] - 0.11, 0.075)
      paint(g, hue)
    }
    const two = [pal.red, pal.dark]
    const turn = l.count(l.T - EARLY) & 1
    const w = ramp01(u, -EARLY, l.T - EARLY)
    const back1 = clamp(w * 1.05)
    // On the way back: the whole of the next one's turn to do it in.
    man(1.3 - 1.62 * smooth(back1), -back1 * 3.2, back1 < 1 ? -1 : 1, [1.3 - 1.62 * smooth(back1) - 0.12, 1.02], two[turn ^ 1])
    const x = at - 0.18
    const y = 0.25
    const spent = smooth(ramp01(u, DONE, DONE + 0.3))
    man(x, ramp01(u, -EARLY, DONE) * 3.4, 1, [at + spent * 0.02, y + 0.06 + spent * 0.6], two[turn])
    if (u < DONE) { line(g, pal.ink, 0.06, [at - 0.01, y + 0.1], [at + 0.035, y - 0.01]) }
  },
})

/* ------------------------------------------------------------------ the tomb */

const WING = ['green', 'gold', 'red', 'green'] as const
/** One wing, out to the right and `a` up from level, `s` across it. */
function wing(g: G, pal: Pal, d: 1 | -1, a: number, s: number): void {
  frame(g, d * 0.19, -0.05, 0, () => frame(g, 0, 0, -a, () => {
    const L = 0.84
    // Three rows of feathers, the longest last.
    for (let r = 2; r >= 0; r--) {
      const [x0, len, deep] = [[0.02, 0.36, 0.13], [0.04, 0.62, 0.21], [0.08, L, 0.29]][r]
      const n = [5, 7, 9][r]
      for (let i = n - 1; i >= 0; i--) {
        const x = x0 + ((len - x0) * i) / n
        const w = (len - x0) / n
        curve(g, [[x, 0], [x + w * 1.15, 0], [x + w * 1.6 + 0.02 * r, deep * (0.86 + 0.14 * Math.cos(i))], [x + w * 0.75 + 0.02 * r, deep * 1.06], [x + w * 0.1, deep * 0.7]], true)
        paint(g, r === 2 ? (i % 2 ? pal.green : pal.white) : r === 1 ? pal.gold : pal.red, pal.ink, 0.018)
      }
    }
    // The arm of it.
    curve(g, [[-0.03, -0.05], [0.4, -0.085], [L + 0.05, -0.02], [L, 0.045], [0.4, 0.03], [0, 0.05]], true)
    paint(g, pal[WING[0]], pal.ink, 0.024)
  }, s, 1), d, 1)
}
/** The sun has wings, on lintels. All that was ever missing from the middle of it was a sun. */
export const winged = contraption<{ on: number; off: number }>({
  name: 'the winged sun',
  weight: 1.8,
  on: ['RRR', 'RRRR'],
  clear: (on) => row(runOf(on), -1),
  make(_rng, on) {
    const n = runOf(on)
    const p = new Path().to(0, 0)
    p.wait(0.05)
    const a = p.t
    p.along((f) => [f * (n - 1), -0.42 * Math.sin(Math.PI * f) ** 0.9], 0.34 + 0.36 * (n - 1), 26)
    const b = p.t
    p.wait(0.04).to(n - 0.5, 0)
    return { path: p, s: { on: a, off: b } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    // Two papyrus columns, and the river that is in the way.
    for (const x of [0, n - 1]) {
      const d = x ? 1 : -1
      poly(g, [[x - 0.1, 0.5], [x - 0.07, 0.36], [x + 0.07, 0.36], [x + 0.1, 0.5]])
      paint(g, pal.gold, pal.ink, 0.024)
      curve(g, [[x - 0.07, 0.38], [x - 0.24, 0.27], [x - 0.27, 0.22], [x, 0.23], [x + 0.27, 0.22], [x + 0.24, 0.27], [x + 0.07, 0.38]], true)
      paint(g, pal.green, pal.ink, 0.028)
      for (const q of [-0.1, 0, 0.1]) line(g, pal.ink, 0.016, [x + q * 0.4, 0.37], [x + q * 1.4, 0.25])
      line(g, pal.ink, 0.05, [x + d * 0.24, 0.23], [x + d * 0.5, 0.23])
    }
    for (const y of [0.36, 0.45]) line(g, pal.green, 0.032, ...Array.from({ length: (n - 1) * 9 - 3 }, (_, i) => [0.3 + (i * (n - 1.6)) / ((n - 1) * 9 - 4), y + ((i + Math.floor(l.clock * 2)) % 2 ? -0.028 : 0.028)] as Pt))
    const d = s.off - s.on
    const k = l.since(s.on)
    let [x, y, a, tip] = [0, 0, 0, 0]
    // Up at each end, so as to be out of the way, and one good stroke down to get it over.
    const UP = 1.12
    if (k < d) {
      const f = k / d
      x = f * (n - 1)
      y = -0.42 * Math.sin(Math.PI * f) ** 0.9
      const beats = n - 1
      const q = (f * beats) % 1
      a = UP - 1.42 * Math.sin(Math.PI * q) ** 1.3
      tip = 0.1 * Math.sin(Math.PI * 2 * f)
    } else {
      // Home with nothing in it, higher, on a glide.
      const f = smooth(clamp((k - d - 0.16) / (l.T - d - 0.34)))
      x = (n - 1) * (1 - f)
      y = -0.52 * Math.sin(Math.PI * f) ** 0.8
      a = UP - 0.86 * Math.sin(Math.PI * f) ** 0.7
      tip = -0.12 * Math.sin(Math.PI * f)
    }
    frame(g, x, y, tip, () => {
      wing(g, pal, -1, a, 1)
      wing(g, pal, 1, a, 1)
      // The two that look after it.
      for (const q of [-1, 1] as const) {
        curve(g, [[q * 0.16, 0.18], [q * 0.3, 0.3], [q * 0.38, 0.16], [q * 0.35, 0.05]])
        paint(g, null, pal.ink, 0.075)
        paint(g, null, pal.gold, 0.04)
        oval(g, q * 0.365, 0.03, 0.05, 0.034, q * 0.5)
        paint(g, pal.gold, pal.ink, 0.018)
      }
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
    rect(g, -0.5, 0.21, n, 0.075, pal.ink)
    const held = l.since(s.met) < s.go - s.met
    const push = held ? Math.sin(l.since(s.met) * TAU * 2.5) * 0.045 : 0
    const back = 1 - ramp01(l.until(s.hit), 0, 0.34)
    const swing = back < 1 && l.since(s.hit) > 1 ? -Math.sin(back * Math.PI) * 0.3 : -0.16 * ramp01(l.since(s.go), 0.3, 0.7) * (1 - back)
    const beaten = kick(l.since(s.go), 0.14, 0.95)
    const man = (x: number, face: 1 | -1, lean: number, crook: Pt, hue: string, up = 0) => {
      const hip: Pt = [x - face * 0.16, -0.36 + up * -0.04]
      const hands: [Pt, Pt] = [[x + face * (0.13 - up * 0.02), -0.3 - up * 0.12], [x + face * 0.05, -0.42 - up * 0.1]]
      person(g, { h: 1.16, skin: pal.ink, limb: 0.075, trunk: 0.17 }, { hip, lean, hands, feet: [[x + face * 0.07, 0.19], [x - face * 0.36, 0.19]], face }, (neck, head, r) => {
        line(g, hue, 0.032, [head[0] - r, head[1] - 0.02], [head[0] + r, head[1] - 0.03])
        line(g, pal.ground, 0.016, [hip[0] + face * 0.02, hip[1] - 0.08], [neck[0] - face * 0.04, neck[1] + 0.08])
      })
      // The crook: down to the ground from both hands, and turned up at the end.
      const [cx, cy] = crook
      const grip: Pt = [hands[1][0] - face * 0.03, hands[1][1] - 0.05]
      curve(g, [grip, [(grip[0] + cx) / 2 - face * 0.02, (grip[1] + cy) / 2], [cx - face * 0.08, cy - 0.02], [cx + face * 0.02, cy + 0.02], [cx + face * 0.09, cy - 0.07]])
      paint(g, null, pal.ground, 0.085)
      paint(g, null, pal.ink, 0.052)
    }
    // The ones who are waiting for a turn, if there is room for them.
    if (n > 2) for (const q of [-1, 1] as const) man(s.c + q * 1.16, -q as 1 | -1, 0.02, [s.c + q * 0.88, 0.14], pal.cream, 1)
    man(s.c - 0.5, 1, 0.92 - swing * 0.5, [s.c - 0.24 + push + swing, 0.15 + Math.min(0, swing) * 0.34], pal.cream)
    man(s.c + 0.5, -1, 0.92 - beaten * 0.5, [s.c + 0.25 + push + beaten * 0.08, 0.15 - beaten * 0.3], pal.red)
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
    const th = k < m ? (1.5 * Math.PI * k) / m : 1.5 * Math.PI + (Math.PI / 2) * Math.sin((Math.min(1, (k - m) / 0.62) * Math.PI) / 2)
    const R = 0.52
    line(g, pal.ink, 0.05, [-0.5, 0.23], [n - 0.5, 0.23])
    for (let x = -0.4; x < n - 0.5; x += 0.22) line(g, pal.green, 0.022, [x, 0.24], [x + 0.03, 0.33], [x + 0.08, 0.24])
    const arm = -0.37
    const far = (z: number): void => {
      for (const [d, what] of [[-1, 'shield'], [1, 'sack']] as const) {
        const depth = -d * Math.sin(th)
        if (Math.sign(depth) !== z && !(z < 0 && Math.abs(depth) < 1e-6)) continue
        const x = s.c + d * R * Math.cos(th)
        const lag = k < m + 0.7 ? Math.min(1, k / 0.15) * (1 - ramp01(k, m, m + 0.7)) : 0
        line(g, pal.ink, 0.075, [s.c, arm], [x, arm + depth * 0.02])
        line(g, pal.brown, 0.042, [s.c, arm], [x, arm + depth * 0.02])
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
            curve(g, k < 0.5 ? [[-0.035, 0.24], [0, 0.215], [0.035, 0.24]] : [[-0.04, 0.215], [0, 0.24], [0.04, 0.215]])
            paint(g, null, pal.ink, 0.014)
          }, wide, 1)
        } else {
          frame(g, x, arm, -lag * 0.42 * Math.sign(Math.cos(th - Math.PI / 2) || 1), () => {
            line(g, pal.ink, 0.024, [0, 0], [0, 0.18])
            curve(g, [[-0.04, 0.16], [0.04, 0.16], [0.13, 0.3], [0.12, 0.47], [0, 0.51], [-0.12, 0.47], [-0.13, 0.3]], true)
            paint(g, pal.brown, pal.ink, 0.028)
            line(g, pal.red, 0.03, [-0.045, 0.2], [0.045, 0.2])
            rect(g, -0.02, 0.33, 0.09, 0.08, pal.gold, pal.ink, 0.013)
          }, 0.72 + 0.28 * Math.abs(Math.cos(th)), 1)
        }
      }
    }
    far(-1)
    // The post, and a jay on top of it that has the best seat.
    poly(g, [[s.c - 0.055, arm - 0.03], [s.c + 0.055, arm - 0.03], [s.c + 0.07, 0.5], [s.c - 0.07, 0.5]])
    paint(g, pal.gold, pal.ink, 0.028)
    for (let y = arm + 0.12; y < 0.46; y += 0.13) line(g, pal.red, 0.03, [s.c - 0.055, y + 0.05], [s.c + 0.055, y])
    round(g, s.c - 0.09, arm - 0.075, 0.18, 0.11, 0.03)
    paint(g, pal.red, pal.ink, 0.026)
    far(1)
    if (l.since(s.whack) < 0.24) for (let i = 0; i < 5; i++) { const a = -2.4 + i * 0.5; const r = 0.12 + l.since(s.whack) * 0.8; line(g, pal.red, 0.026, [s.c + 0.12 + Math.cos(a) * r, -0.06 + Math.sin(a) * r], [s.c + 0.12 + Math.cos(a) * (r + 0.08), -0.06 + Math.sin(a) * (r + 0.08)]) }
  },
})

/* ------------------------------------------------------------------ the notebook */

const RACE = 0.31
const HALF = 2 / 3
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
      const [a, b] = [i ? i - 1 + RACE + 0.13 : -0.5, i < n ? i - RACE - 0.13 : n - 0.5]
      if (b > a) for (const q of [0.21, 0.26]) line(g, pal.ink, 0.02, [a - (i ? 0.1 : 0), q], [b + (i < n ? 0.1 : 0), q])
    }
    s.at.forEach((at, i) => {
      const d = i % 2 ? -1 : 1
      const turn = Math.PI + (d * l.since(at) * Math.PI) / HALF
      // The box it runs in, cut through to show.
      disc(g, i, 0, RACE + 0.185)
      paint(g, pal.wood, pal.ink, 0.026)
      disc(g, i, 0, RACE + 0.135)
      paint(g, pal.wash, pal.ink, 0.016)
      g.save()
      g.globalAlpha *= 0.34
      for (let q = 0; q < 9; q++) line(g, pal.ink, 0.011, [i + 0.16 + q * 0.035, 0.42 - q * 0.045], [i + 0.22 + q * 0.03, 0.33 - q * 0.05])
      g.restore()
      frame(g, i, 0, turn, () => {
        // Six places, with a horn between each and the next; four of them have a ball of box wood in.
        const star: Pt[] = []
        for (let q = 0; q < 12; q++) { const a = ((q + 0.5) / 12) * TAU; const r = q % 2 ? 0.115 : 0.115; star.push([Math.cos(a) * r, Math.sin(a) * r]) }
        for (let q = 0; q < 6; q++) frame(g, 0, 0, ((q + 0.5) / 6) * TAU, () => { poly(g, [[0.08, -0.055], [RACE - 0.02, -0.012], [RACE + 0.05, -0.045], [RACE + 0.05, 0.045], [RACE - 0.02, 0.012], [0.08, 0.055]]); paint(g, pal.wood, pal.ink, 0.014) })
        poly(g, star)
        paint(g, pal.wood, pal.ink, 0.018)
        for (let q = 0; q < 6; q++) if (q % 3) {
          const a = (q / 6) * TAU
          disc(g, Math.cos(a) * RACE, Math.sin(a) * RACE, 0.128)
          paint(g, pal.wood, pal.ink, 0.02)
        }
        disc(g, 0, 0, 0.045)
        paint(g, pal.ink)
      })
      // The light does not go round with them.
      for (let q = 0; q < 6; q++) if (q % 3) { const a = turn + (q / 6) * TAU; oval(g, i + Math.cos(a) * RACE - 0.04, Math.sin(a) * RACE - 0.05, 0.035, 0.02, -0.7); paint(g, pal.ground) }
      say(g, 'abc'[i], i + d * 0.4, 0.42 * d, 0.13, 'italic $ Georgia, serif', pal.ink, (-l.flip) as 1 | -1)
    })
  },
})
