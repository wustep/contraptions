import { contraption, disc, frame, kick, line, paint, Path, poly, ramp01, rect, row, runOf, say, smooth, TAU, type Pt } from '../kit'

/** One more thing for a level track, for two that were done with a ruler. */

/* ------------------------------------------------------------------ the school */

/** Where the paper is, and how high its hinge is over that. */
const PAPER = 1.3
/** Set to a hand's breadth, and off it goes. It was meant for measuring with. */
export const dividers = contraption<{ on: number; off: number; one: number; a: number }>({
  name: 'the pair of compasses',
  weight: 1.8,
  on: ['RRR', 'RRRR'],
  clear: (on) => row(runOf(on), 1),
  make(_rng, on) {
    const n = runOf(on)
    // Half as far as it is from foot to foot; there and back is two steps each way.
    const a = (n - 1) / 4
    const one = n > 2 ? 0.46 : 0.36
    const p = new Path().to(0, 0).wait(0.03)
    const at = p.t
    for (const x of [0, 2 * a]) p.along((f) => [x + a * (1 - Math.cos(f * Math.PI)), 0], one, 12)
    const off = p.t
    p.wait(0.03).to(n - 0.5, 0)
    return { path: p, s: { on: at, off, one, a } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const { a, one } = s
    const k = l.since(s.on)
    const out = s.off - s.on
    const home = (l.T - out - 0.14) / 2
    // Which step it is in, of the four, and how far into it.
    const [i, f] = k < out ? [Math.min(1, Math.floor(k / one)), (k / one) % 1] : k < out + 0.04 ? [1, 1] : k < out + 0.04 + home * 2 ? [2 + Math.min(1, Math.floor((k - out - 0.04) / home)), ((k - out - 0.04) / home) % 1] : [3, 1]
    const q = i === 1 && k >= one * 2 ? 1 : f
    // The foot that stays, and where the other one comes from and goes to.
    const stay = [a, 3 * a, 3 * a, a][i]
    const [from, to] = [[-a, 3 * a], [a, 5 * a], [5 * a, a], [3 * a, -a]][i]
    const c = Math.cos(q * Math.PI)
    const swung = (from + to) / 2 + ((from - to) / 2) * c
    const x = (stay + swung) / 2
    const lift = Math.sin(q * Math.PI) * 0.09
    rect(g, -0.5, 0.21, 0.3, 0.05, pal.ink)
    rect(g, n - 0.8, 0.21, 0.3, 0.05, pal.ink)
    // A rule, for it to walk along.
    rect(g, -0.55, PAPER, n + 0.1, 0.16, pal.paper, pal.ink, 0.03)
    for (let m = 0; m <= n * 10; m++) line(g, pal.ink, 0.014, [-0.5 + m * 0.1, PAPER], [-0.5 + m * 0.1, PAPER + (m % 5 ? 0.045 : 0.085)])
    // What it has drawn on the way: half a turn round each foot, and the other half on the way back.
    const fade = 1 - ramp01(k, l.T - 0.5, l.T - 0.1)
    g.save()
    g.globalAlpha *= fade
    for (let m = 0; m <= i; m++) {
      const cx = [a, 3 * a, 3 * a, a][m]
      const [a0, a1] = [[Math.PI, 0], [Math.PI, 0], [0, -Math.PI], [0, -Math.PI]][m]
      const e = m < i ? 1 : q
      g.beginPath()
      g.ellipse(cx, PAPER, 2 * a, 0.1 + a * 0.12, 0, a0, a0 + (a1 - a0) * e, true)
      paint(g, null, pal.red, 0.034)
    }
    g.restore()
    // One leg has a point, and the other a lead.
    const lead = i % 3 === 0
    const leg = (foot: number, up: number, pencil: boolean) => {
      const [dx, dy] = [foot - x, PAPER - up - 0.36]
      const r = Math.hypot(dx, dy)
      frame(g, x, 0.36, Math.atan2(dy, dx) - Math.PI / 2, () => {
        poly(g, [[-0.055, 0], [0.055, 0], [0.034, r - 0.2], [-0.034, r - 0.2]])
        paint(g, pal.ink)
        line(g, pal.grey, 0.018, [-0.008, 0.14], [-0.006, r - 0.26])
        if (pencil) {
          rect(g, -0.045, r - 0.3, 0.09, 0.17, pal.ochre, pal.ink, 0.018)
          poly(g, [[-0.045, r - 0.13], [0.045, r - 0.13], [0, r]])
          paint(g, pal.red)
        } else { poly(g, [[-0.026, r - 0.22], [0.026, r - 0.22], [0, r]]); paint(g, pal.ink) }
      })
    }
    leg(stay, 0, !lead)
    leg(swung, lift, lead)
    disc(g, x, 0.36, 0.115)
    paint(g, pal.red, pal.ink, 0.035)
    disc(g, x, 0.36, 0.035)
    paint(g, pal.paper)
    // The knurled bit at the top, that a ball will just sit on.
    poly(g, [[x - 0.045, 0.27], [x + 0.045, 0.27], [x + 0.13, 0.17], [x, 0.215], [x - 0.13, 0.17]])
    paint(g, pal.ink)
  },
})

/* ------------------------------------------------------------------ the poster */

const type = '900 $ "Arial Narrow", Oswald, "Roboto Condensed", Impact, "Inter Black", Inter, sans-serif'
const [SPEED, WAVE] = [1.5, 1.5]
/** There is a wind behind it, and the ball has got on the front of a wave. The word is either Forward or Hurrah. */
export const banner = contraption<{ off: number }>({
  name: 'the flag',
  weight: 1.8,
  on: ['RRR', 'RRRR'],
  clear: (on) => row(runOf(on), 1),
  make(_rng, on) {
    const n = runOf(on)
    const p = new Path()
    const far = n - 0.76
    p.along((f) => { const x = -0.5 + f * (far + 0.5); return [x, heave(x, n) + 0.01] }, (far + 0.5) / SPEED, 22)
    const off = p.t
    p.hop(n - 0.5, 0, 0.17, 0.05)
    return { path: p, s: { off } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const red = pal.red === pal.paper
    const b = -0.5 + SPEED * l.since(0)
    // The top of it is lowest under the ball, wherever that has got to.
    const y = (x: number, lag = 0): number => 0.235 + heave(x, n) * Math.cos(((x - lag - b) / WAVE) * TAU)
    const [x0, x1] = [-0.4, n - 0.62]
    const m = n * 9
    const at = (i: number) => x0 + ((x1 - x0) * i) / m
    const deep = 0.84
    const sheet = (a: number, z: number): Pt[] => [...Array.from({ length: z - a + 1 }, (_, i): Pt => [at(a + i), y(at(a + i))]), ...Array.from({ length: z - a + 1 }, (_, i): Pt => [at(z - i), y(at(z - i), 0.12) + deep])]
    // Everybody who has turned out for it.
    for (const [r, dy, ink] of [[0.125, 1.33, pal.mid], [0.14, 1.45, pal.ink]] as const) for (let i = 0; i < n * 4; i++) { const x = -0.4 + i * 0.252 + (dy > 1.4 ? 0 : 0.12); if (x < n - 0.52) { disc(g, x, dy + Math.abs(Math.sin(l.clock * Math.PI + i * 2)) * -0.025, r * 0.8); paint(g, ink) } }
    rect(g, -0.5, 1.45, n, 0.05, pal.ink)
    // The pole, and the point on it.
    line(g, pal.ink, 0.06, [x0 - 0.02, -0.26], [x0 - 0.02, 1.47])
    poly(g, [[x0 - 0.09, -0.24], [x0 - 0.02, -0.47], [x0 + 0.05, -0.24]])
    paint(g, pal.ink)
    poly(g, sheet(0, m))
    paint(g, pal.red, red ? pal.ink : null, 0.03)
    // It is darker where it falls away.
    g.save()
    g.globalAlpha *= 0.2
    for (let i = 0; i < m; i++) { const down = Math.sin(((at(i + 0.5) - b) / WAVE) * TAU); if (down > 0.25) { poly(g, sheet(i, i + 1)); paint(g, pal.ink, pal.ink, 0.004) } }
    g.restore()
    const word = n > 2 ? 'ВПЕРЁД' : 'УРА!'
    const step = (x1 - x0 - 0.3) / word.length
    for (let i = 0; i < word.length; i++) {
      const x = x0 + 0.17 + step * (i + 0.5)
      const c = word[l.flip < 0 ? word.length - 1 - i : i]
      frame(g, x, y(x, 0.05) + deep * 0.52, Math.atan2(y(x + 0.1) - y(x - 0.1), 0.2) * 0.8, () => say(g, c, 0, 0, 0.6, type, red ? pal.ink : pal.paper, l.flip))
    }
    // And the end of it cracks as the ball goes.
    const crack = kick(l.since(s.off), 0.05, 0.3)
    if (crack > 0.05) for (let i = 0; i < 3; i++) line(g, pal.ink, 0.03, [x1 + 0.06 + i * 0.01, 0.42 + i * 0.2], [x1 + 0.06 + crack * 0.13, 0.36 + i * 0.22])
  },
})
/** How far it goes up and down there: not at all at the pole. */
function heave(x: number, n: number): number { return 0.105 * smooth(ramp01(x, -0.42, 0.1)) * (1 - 0.25 * ramp01(x, n - 1, n - 0.6)) }
