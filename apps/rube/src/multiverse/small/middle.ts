import { clamp } from '../../../../../src/core/ease'
import { contraption, curve, disc, frame, line, oval, paint, Path, poly, rect, round, runOf, smooth, TAU, type G, type Pal, type Pt } from '../kit'
import { about, facing, person, stride, taper } from '../figures'

/** One more thing for a level track, for the ones in the middle. */

/* ------------------------------------------------------------------ the print */

/** Whole steps, two and a half to a cell or as near as it comes, so that it sets down level. */
const paces = (cells: number): number => Math.round(cells * 2.5)
/** Fifty-three stations to the capital, and there are people who will carry you between them at a run. */
export const litter = contraption<{ on: number; off: number }>({
  name: 'the litter',
  weight: 1.8,
  on: ['RRR', 'RRRR'],
  make(_rng, on) {
    const n = runOf(on)
    const p = new Path().to(0, 0.02).wait(0.04)
    const a = p.t
    p.along((f) => [f * (n - 1), 0.02 - Math.abs(Math.sin(f * Math.PI * paces(n - 1))) * 0.035], 0.42 + 0.36 * (n - 1), 14 * (n - 1))
    const b = p.t
    p.wait(0.04).to(n - 0.5, 0)
    return { path: p, s: { on: a, off: b } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const far = n - 1
    const d = s.off - s.on
    const k = l.since(s.on)
    // There at a run with somebody, and back at a run without.
    const rest = l.T - d
    const v = clamp((k - d - 0.12) / (rest - 0.24))
    const x = k < d ? (k / d) * far : far * (1 - v)
    const went = k < d ? x : 2 * far - x
    const moving = k < d || (v > 0 && v < 1)
    const bob = moving ? Math.abs(Math.sin((went / far) * Math.PI * paces(far))) * 0.035 : 0
    const turn = about(l, s.on, s.off)
    // The road, with a mark on it at every few paces.
    curve(g, [[-0.5, 0.47], [0, 0.455], [n / 2 - 0.5, 0.475], [n - 1, 0.455], [n - 0.5, 0.47]])
    paint(g, null, pal.ink, 0.035)
    for (let i = 0; i < n * 3; i++) line(g, pal.ink, 0.02, [-0.38 + i * 0.33, 0.51], [-0.28 + i * 0.33, 0.505])
    const man = (at: number, hue: string) => frame(g, x + at, -bob, 0, () => {
      const f = went * 1.25 + (at > 0 ? 0.25 : 0)
      const feet: [Pt, Pt] = moving ? stride(0, 0.45 + bob, f, 0.34, 0.6) : [[-0.08, 0.45], [0.09, 0.45]]
      const lean = moving ? 0.2 : 0.06
      const pose = { hip: [-0.03, 0.04] as Pt, lean, hands: [[0.12, -0.24], [-0.1, -0.02 + (moving ? Math.sin(f * TAU) * 0.05 : 0)]] as [Pt, Pt], feet }
      // The line round him first, and then him.
      person(g, { h: 0.86, skin: pal.ink, limb: 0.094, trunk: 0.19, head: 0.085 }, pose)
      person(g, { h: 0.86, skin: pal.foam, limb: 0.052, trunk: 0.15, cloth: hue, head: 0.068 }, pose, (neck, head, r) => {
        // A short coat, a knot of hair, and a cloth round the brow.
        poly(g, [[-0.13, 0.1], [0.09, 0.1], [neck[0] + 0.07, neck[1] + 0.02], [neck[0] - 0.08, neck[1] + 0.02]])
        paint(g, hue, pal.ink, 0.024)
        line(g, pal.foam, 0.03, [neck[0] - 0.01, neck[1] + 0.03], [0.0, 0.08])
        curve(g, [[head[0] - r * 1.1, head[1]], [head[0] - r * 0.7, head[1] - r * 1.05], [head[0] + r * 0.5, head[1] - r * 1.05], [head[0] + r * 0.7, head[1] - r * 0.4]])
        paint(g, pal.ink, pal.ink, 0.02)
        disc(g, head[0] - r * 0.5, head[1] - r * 1.35, r * 0.4)
        paint(g, pal.ink)
        line(g, pal.red, 0.03, [head[0] - r, head[1] - r * 0.25], [head[0] + r * 0.95, head[1] - r * 0.35])
      })
    }, facing(turn), 1)
    man(-0.45, pal.sea)
    // What hangs from the pole: a seat of split bamboo, and a bit of a roof.
    frame(g, x, -bob, 0, () => {
      line(g, pal.ink, 0.085, [-0.62, -0.25], [0.62, -0.25])
      line(g, pal.sky, 0.045, [-0.61, -0.25], [0.61, -0.25])
      for (const q of [-1, 1]) { curve(g, [[q * 0.13, -0.25], [q * 0.27, -0.06], [q * 0.25, 0.22]]); paint(g, null, pal.ink, 0.034) }
      curve(g, [[-0.27, 0.13], [-0.22, 0.27], [0, 0.31], [0.22, 0.27], [0.27, 0.13], [0.2, 0.22], [0, 0.245], [-0.2, 0.22]], true)
      paint(g, pal.ground, pal.ink, 0.028)
      for (let i = -2; i <= 2; i++) line(g, pal.ink, 0.013, [i * 0.08, 0.235], [i * 0.075, 0.3])
      curve(g, [[-0.32, -0.27], [-0.18, -0.36], [0, -0.385], [0.18, -0.36], [0.32, -0.27]], true)
      paint(g, pal.red, pal.ink, 0.028)
    })
    man(0.45, pal.green)
  },
})

/* ------------------------------------------------------------------ the gold */

/** One of them, standing at (0, 0) and looking right: `peck` is from 0, with its head up, to 1, with it on the ball. */
function hen(g: G, pal: Pal, peck: number, pale: boolean, t: number): void {
  const [coat, spot] = pale ? [pal.ivory, pal.dark] : [pal.dark, pal.ivory]
  for (const x of [-0.13, -0.02]) { line(g, pal.umber, 0.036, [x, -0.14], [x + 0.03, 0]); line(g, pal.umber, 0.026, [x - 0.04, 0], [x + 0.1, 0]) }
  const tip = peck * 0.3
  frame(g, -0.08, -0.2, tip, () => {
    // Tail, body.
    for (let i = 0; i < 4; i++) { curve(g, [[-0.12, -0.08], [-0.27 - i * 0.015, -0.2 + i * 0.045], [-0.33 - i * 0.012, -0.34 + i * 0.075], [-0.22, -0.12 + i * 0.03]], true); paint(g, i % 2 ? pal.rust : coat, pal.umber, 0.016) }
    curve(g, [[-0.23, -0.1], [-0.05, -0.12], [0.13, -0.18], [0.2, -0.06], [0.13, 0.08], [-0.04, 0.13], [-0.2, 0.06]], true)
    paint(g, coat, pal.umber, 0.022)
    for (const [x, y, r] of [[-0.12, -0.03, 0.03], [-0.03, -0.06, 0.026], [0.06, -0.08, 0.026], [-0.06, 0.05, 0.028], [0.04, 0.03, 0.026], [0.12, -0.01, 0.022], [-0.16, 0.04, 0.02]] as const) { disc(g, x, y, r); paint(g, null, spot, 0.018) }
    // The wing, that is a whorl, as everything is here.
    const w: Pt[] = []
    for (let i = 0; i <= 16; i++) { const a = i * 0.55; const r = 0.085 * (1 - i / 19); w.push([-0.03 + Math.cos(a) * r * 1.35, -0.01 + Math.sin(a) * r]) }
    curve(g, w)
    paint(g, null, pal.gold, 0.022)
  })
  const hx = 0.13 + peck * 0.15
  const hy = -0.5 + peck * 0.33 + Math.sin(t) * 0.01
  taper(g, (f) => [0.06 + (hx - 0.06) * f + Math.sin(f * Math.PI) * 0.03, -0.26 + (hy + 0.26) * f], (f) => 0.1 - f * 0.045, 8)
  paint(g, coat, pal.umber, 0.02)
  frame(g, hx, hy, peck * 0.7, () => {
    for (const [x, y] of [[-0.05, -0.06], [0.0, -0.08], [0.05, -0.06]]) { disc(g, x, y, 0.034); paint(g, pal.rust) }
    disc(g, 0, 0, 0.066)
    paint(g, coat, pal.umber, 0.018)
    poly(g, [[0.05, -0.025], [0.15, 0.01], [0.05, 0.03]])
    paint(g, pal.gold, pal.umber, 0.012)
    oval(g, 0.045, 0.062, 0.02, 0.036)
    paint(g, pal.rust)
    disc(g, 0.02, -0.012, 0.018)
    paint(g, pal.gold)
    disc(g, 0.022, -0.012, 0.009)
    paint(g, pal.dark)
  })
}
/** He did paint them, on a garden path, among more flowers than there is path. */
export const hens = contraption<{ at: number[]; x: number[] }>({
  name: 'the hens on the path',
  weight: 1.5,
  on: ['RRR', 'RRRR'],
  make(_rng, on) {
    const n = runOf(on)
    const x = Array.from({ length: n }, (_, i) => -0.02 + i * 0.96)
    const p = new Path()
    const at: number[] = []
    for (const [i, q] of x.entries()) {
      // It has nearly stopped by the time that somebody thinks it is something to eat.
      p.in(q, 0, i ? 0.56 : 0.34, 'out')
      at.push(p.t)
    }
    p.in(n - 0.5, 0, 0.24)
    return { path: p, s: { at, x } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    rect(g, -0.5, 0.2, n, 0.075, pal.amber, pal.umber, 0.022)
    // The bed along the bottom of it.
    const hues = [pal.rust, pal.ivory, pal.violet, pal.gold, pal.green]
    for (let i = 0; i < n * 9; i++) {
      const x = -0.45 + ((i + 0.5) * (n - 0.1)) / (n * 9)
      const y = 0.38 + Math.sin(i * 2.6) * 0.055
      line(g, pal.green, 0.024, [x, 0.5], [x + 0.01, y])
      disc(g, x, y, 0.046 + ((i * 7) % 3) * 0.008)
      paint(g, hues[(i * 3) % 5], pal.umber, 0.012)
      disc(g, x, y, 0.016)
      paint(g, i % 2 ? pal.lit : pal.dark)
    }
    s.at.forEach((at, i) => {
      const u = l.until(at)
      const k = l.since(at)
      // It looks up, sees it, thinks, and has a go at it.
      const peck = Math.max(k < 0.34 ? 1 - smooth(k / 0.34) : 0, u < 0.1 ? 1 - u / 0.1 : 0)
      const wary = u > 0.1 && u < 0.34 ? -0.16 * Math.sin(((u - 0.1) / 0.24) * Math.PI) : 0
      frame(g, s.x[i] - 0.4, 0.2, 0, () => hen(g, pal, peck + wary, i % 2 === 0, l.clock * 3 + i))
    })
  },
})

/* ------------------------------------------------------------------ the book of devices */

/** He has six fountains in it that change their shape by themselves. This is a seventh, that changes its place. */
export const jets = contraption<{ x: number[] }>({
  name: 'the fountain that walks',
  weight: 1.7,
  on: ['RRR', 'RRRR'],
  make(_rng, on) {
    const n = runOf(on)
    const m = n * 3 - 1
    const x = Array.from({ length: m }, (_, i) => -0.22 + (i * (n - 0.56)) / (m - 1))
    const p = new Path()
    p.along((f) => [-0.5 + f * n, -0.15 * smooth(clamp(f * n * 2.4)) * smooth(clamp((1 - f) * n * 2.4)) - Math.abs(Math.sin(f * Math.PI * m)) * 0.02], n / 1.35, n * 14)
    return { path: p, s: { x } }
  },
  draw(l, s) {
    const { g, pal, n } = l
    const over: Pt[] = []
    l.near(0.5, 0.5, (p) => over.push(p))
    // A jet goes up as it is wanted, and is down again directly it is not.
    for (const [i, x] of s.x.entries()) {
      let [h, lean] = [0.085 + Math.abs(Math.sin(l.clock * 5 + i * 1.7)) * 0.03, 0]
      for (const [bx, by] of over) {
        const d = (x - bx) / 0.31
        const w = Math.exp(-d * d)
        const up = (0.33 - (by + 0.2)) * w
        if (up > h) [h, lean] = [up, (bx - x) * 0.25]
      }
      const y = 0.33 - h
      const top: Pt = [x + lean, y]
      curve(g, [[x, 0.36], [x + lean * 0.3, 0.34 - h * 0.5], top])
      paint(g, null, pal.ink, 0.1)
      paint(g, null, pal.white, 0.064)
      paint(g, null, pal.green, 0.018)
      // It opens at the top, like a lily.
      const w = Math.min(0.17, h * 0.62)
      for (const q of [-1, 1]) {
        curve(g, [[top[0], y + 0.02], [top[0] + q * w * 0.55, y - 0.015], [top[0] + q * w, y + h * 0.34], [x + q * w * 1.08, y + h * 0.62]])
        paint(g, null, pal.ink, 0.058)
        paint(g, null, pal.white, 0.03)
      }
      for (const q of [-1, 1]) if (h > 0.12) { const f = (l.clock * 2.6 + i * 0.37 + (q > 0 ? 0.5 : 0)) % 1; disc(g, x + q * w * 1.1, y + h * 0.6 + f * h * 0.4, 0.016); paint(g, pal.white) }
    }
    // The basin, and the row of tiles along it.
    poly(g, [[-0.46, 0.35], [n - 0.54, 0.35], [n - 0.62, 0.5], [-0.38, 0.5]])
    paint(g, pal.gold, pal.ink, 0.03)
    for (let i = 0; i < n * 5; i++) { const x = -0.33 + (i * (n - 0.34)) / (n * 5 - 1); poly(g, [[x - 0.06, 0.435], [x, 0.385], [x + 0.06, 0.435], [x, 0.485]]); paint(g, i % 2 ? pal.red : pal.green, pal.ink, 0.014) }
    round(g, -0.49, 0.315, n - 0.02, 0.055, 0.02)
    paint(g, pal.gold, pal.ink, 0.026)
    line(g, pal.white, 0.014, [-0.45, 0.333], [n - 0.55, 0.333])
  },
})
