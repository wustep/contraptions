import { BALL, Path, TAU, contraption, curve, disc, frame, kick, line, paint, poly, ramp01, rect, row, smooth, type Contraption, type G, type Pal, type Pt } from '../kit'
import { star } from '../figures'
import { bucketWheel, cannon, type Hand } from '../works'

/** The great works of the page, the notebook, the woodblock and the screen. */

/* ------------------------------------------------------------------ the margin: the dragon */

const CX = 1.72
const CR = 0.84
export const dragon: Contraption = contraption<{ fire: number }>({
  name: 'the dragon in the margin',
  firm: true,
  big: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(4, -2, 1)],
  make() {
    const p = new Path().to(0.6, 0, 2.6).to(CX, 0, 3.6)
    // Round the inside of its coils.
    p.coast((f) => [CX + Math.sin(f * TAU) * CR, -CR + Math.cos(f * TAU) * CR], 4.9, 1.7, 44, 6)
    p.to(3.1, 0, 3.6)
    const fire = p.t
    p.to(3.4, 0, 2).ramp(3.8, 0, 2, 4.6).ramp(4.5, 0, 4.6, 2.2)
    return { path: p, s: { fire } }
  },
  draw(l, s) {
    const { g, pal } = l
    const beat = Math.sin(l.clock * 2) * 0.02
    const wing = (x: number, y: number, a: number, k: number) => frame(g, x, y, a, () => {
      curve(g, [[0, 0], [-0.3, -0.5], [-0.12, -0.92], [0.16, -0.66], [0.3, -0.84], [0.44, -0.52], [0.66, -0.58], [0.6, -0.22], [0.3, 0.02]], true)
      paint(g, pal.red, pal.ink, 0.032 / k)
      for (const q of [[-0.12, -0.9], [0.3, -0.8], [0.64, -0.55]] as Pt[]) line(g, pal.ink, 0.022, [0.06, -0.06], q)
      for (let i = 0; i < 6; i++) { disc(g, 0.02 + (i % 3) * 0.16, -0.3 - (i > 2 ? 0.2 : 0) - (i % 3) * 0.02, 0.03); paint(g, pal.gold) }
    }, k)
    wing(3.0, -0.75, -0.35 + Math.sin(l.clock * 3) * 0.14, 0.95)
    // The tail, out along the page, and round, and under itself.
    const fat = (i: number) => 0.07 + 0.25 * smooth(ramp01(i, 0, 14)) - 0.06 * smooth(ramp01(i, 24, 33))
    // However thick it has got, its back is just under the ball.
    const under = (i: number) => BALL + fat(i) / 2 + 0.035
    const body: Pt[] = [[-0.5, 0.24], ...[0, 0.6, CX - 0.2].map((x, i): Pt => [x, under(i + 1)])]
    for (let i = 1; i <= 22; i++) { const a = (i / 22) * TAU; const r = CR + under(i + 3); body.push([CX + Math.sin(a) * r, -CR + Math.cos(a) * r]) }
    body.push([2.3, 0.38], [2.8, 0.36], [3.14, 0.1], [3.16, -0.4], [3.06, -0.86], [3.24, -1.24], [3.5, -1.34])
    for (const pass of [0, 1, 2]) {
      for (let i = 0; i < body.length - 1; i++) {
        const q = body.slice(Math.max(0, i - 1), i + 3)
        g.beginPath()
        const [a, b, c, d] = [q[i ? 0 : 0], body[i], body[i + 1], body[Math.min(body.length - 1, i + 2)]]
        g.moveTo(b[0], b[1])
        g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1])
        paint(g, null, pass === 0 ? pal.ink : pass === 1 ? pal.green : pal.gold, pass === 0 ? fat(i) + 0.07 : pass === 1 ? fat(i) : 0.03)
      }
    }
    for (let i = 5; i < body.length - 3; i++) {
      const [a, b] = [body[i], body[i + 1]]
      const t = Math.atan2(b[1] - a[1], b[0] - a[0])
      frame(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, t, () => { poly(g, [[-0.07, fat(i) * 0.5], [0, fat(i) * 0.5 + 0.13], [0.07, fat(i) * 0.5]]); paint(g, pal.red, pal.ink, 0.018) })
    }
    // The point of the tail is a leaf, because the monk was enjoying himself.
    for (const [x, d] of [[2.6, 0], [3.02, 0.06]] as const) {
      curve(g, [[x, 0.3], [x - 0.04, 0.5], [x + 0.18, 0.52 + d * 0.2]])
      paint(g, null, pal.ink, 0.13)
      paint(g, null, pal.green, 0.07)
    }
    wing(2.86, -0.6, -0.72 - Math.sin(l.clock * 3) * 0.16, 1.1)
    // The head, that looks down at it and lets go.
    const blow = kick(l.since(s.fire - 0.12), 0.14, 0.75)
    if (l.since(s.fire) < 0.75) {
      const f = l.since(s.fire) / 0.75
      frame(g, 3.72, -1.02, 0.96, () => {
        for (const [ink, w, len] of [[pal.red, 0.3, 1.3], [pal.gold, 0.19, 1.05], [pal.white, 0.08, 0.7]] as const) {
          const n = len * Math.min(1, f * 4) * (1 - smooth(ramp01(f, 0.6, 1)) * 0.7)
          const wag = Math.sin(l.clock * 24) * 0.05
          curve(g, [[0, -0.04], [n * 0.35, -w * 0.7], [n * 0.6, -w * 0.4 + wag], [n * 0.75, -w], [n * 0.88, -w * 0.2], [n * 1.05, wag], [n * 0.86, w * 0.3], [n * 0.74, w * 0.9], [n * 0.5, w * 0.4 - wag], [n * 0.3, w * 0.6], [0, 0.04]], true)
          paint(g, ink, ink === pal.white ? null : pal.ink, 0.022)
        }
      })
    }
    frame(g, 3.46, -1.32 + beat, 0.42 + blow * 0.16, () => {
      for (const d of [-0.16, 0]) { curve(g, [[-0.06 + d, -0.12], [-0.24 + d, -0.28], [-0.2 + d, -0.5]]); paint(g, null, pal.ink, 0.09); paint(g, null, pal.gold, 0.045) }
      frame(g, 0.02, 0.1, blow * 0.5, () => { curve(g, [[-0.1, -0.04], [0.2, -0.05], [0.42, 0.0], [0.36, 0.1], [0.06, 0.12]], true); paint(g, pal.green, pal.ink, 0.028); for (let i = 0; i < 4; i++) { poly(g, [[0.12 + i * 0.07, -0.03], [0.15 + i * 0.07, -0.1], [0.18 + i * 0.07, -0.02]]); paint(g, pal.white, pal.ink, 0.01) } })
      curve(g, [[-0.22, 0.14], [-0.24, -0.14], [0, -0.24], [0.26, -0.16], [0.46, -0.16], [0.54, -0.04], [0.42, 0.04], [0.14, 0.06], [-0.02, 0.16]], true)
      paint(g, pal.green, pal.ink, 0.034)
      disc(g, 0.06, -0.1, 0.065)
      paint(g, pal.white, pal.ink, 0.022)
      disc(g, 0.08, -0.09, 0.03)
      paint(g, pal.ink)
      disc(g, 0.45, -0.09, 0.018)
      paint(g, pal.ink)
      curve(g, [[-0.16, 0.1], [-0.26, 0.3], [-0.14, 0.42]])
      paint(g, null, pal.red, 0.05)
    })
  },
})

/* ------------------------------------------------------------------ the notebook: the wheel, and the bombard */

const brown = (p: Pal): Hand => ({ ink: p.ink, lw: 0.03, a: p.wood, b: p.wash, c: p.red, pale: p.wood })
export const perpetual = bucketWheel(brown, {
  name: 'the wheel that will not stop',
  hub(g, h, r) {
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; line(g, h.ink, 0.016, [Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a + 0.7) * 1.18, Math.sin(a + 0.7) * 1.18]) }
    star(g, 0, 0, r * 0.84, r, 12)
    paint(g, h.a, h.ink, 0.024)
    disc(g, 0, 0, r * 0.6)
    paint(g, h.pale, h.ink, 0.018)
    for (let i = 0; i < 3; i++) frame(g, 0, 0, (i * Math.PI) / 3, () => rect(g, -r * 0.6, -0.035, r * 1.2, 0.07, h.b, h.ink, 0.014))
    disc(g, 0, 0, 0.08)
    paint(g, h.ink)
  },
})
export const bombard = cannon(brown, { name: 'the bombard', weight: 0.8 })

/* ------------------------------------------------------------------ the print: the wave */

export const wave: Contraption = contraption<{ in: number; top: number; land: number }>({
  name: 'the wave off the far mountain',
  big: true,
  on: ['RUURRDDRR'],
  clear: () => [[1, -1], [1, 0], [3, -1], [0, 1], [1, 1], [2, 1], [3, 1]],
  leans: () => [[4, 0]],
  make() {
    const p = new Path()
    const at = p.t
    p.through([[-0.2, -0.02], [0.16, -0.18], [0.46, -0.5], [0.66, -0.92], [0.82, -1.4], [1.04, -1.8], [1.36, -2.06], [1.72, -2.1]], 2.1).through([[2.02, -1.94], [2.2, -1.66]], 2.2)
    const top = p.t
    p.in(2.5, 0.02, 0.62, 'in')
    const land = p.t
    p.in(3.02, 0.02, 0.5).to(3.5, 0, 1.6)
    return { path: p, s: { in: at, top, land } }
  },
  draw(l, s) {
    const { g, pal } = l
    const t = l.clock
    // The mountain, a long way off and not worried.
    curve(g, [[1.7, 0.2], [2.4, -0.36], [2.72, -0.72], [2.86, -0.74], [3.2, -0.34], [3.5, 0.0], [3.5, 0.2]])
    g.closePath()
    paint(g, pal.sea, pal.ink, 0.026)
    poly(g, [[2.52, -0.5], [2.72, -0.74], [2.87, -0.75], [3.04, -0.52], [2.94, -0.42], [2.84, -0.54], [2.74, -0.4], [2.64, -0.52]])
    paint(g, pal.foam, pal.ink, 0.018)
    const heave = Math.sin(t * Math.PI) * 0.03
    g.save()
    g.beginPath()
    g.moveTo(-0.5, 0.2)
    g.bezierCurveTo(0.1, 0.2, 0.46, -0.1, 0.72, -0.7)
    g.bezierCurveTo(0.92, -1.28, 1.02, -1.92, 1.76, -1.92 + heave)
    g.bezierCurveTo(2.14, -1.92 + heave, 2.42, -1.64, 2.38, -1.2 + heave)
    g.bezierCurveTo(2.2, -1.42, 1.96, -1.36, 1.8, -1.08)
    g.bezierCurveTo(1.52, -0.56, 1.7, 0.1, 2.3, 0.34)
    g.bezierCurveTo(2.8, 0.5, 3.1, 0.36, 3.5, 0.3)
    paint(g, null, pal.ink, 0.04)
    g.bezierCurveTo(3.3, 0.7, 2.6, 0.92, 1.5, 0.92)
    g.bezierCurveTo(0.4, 0.92, -0.3, 0.7, -0.5, 0.2)
    g.closePath()
    paint(g, pal.sea)
    g.clip()
    // The ribs of it, going up the back and over.
    for (let i = 0; i < 9; i++) {
      const o = i * 0.17
      g.globalAlpha = 1
      g.beginPath()
      g.moveTo(-0.5 + o * 1.9, 1.5)
      g.bezierCurveTo(0.2 + o * 1.5, 0.5, 0.56 + o * 0.95, -0.2, 0.86 + o * 0.62, -0.86)
      g.bezierCurveTo(1.04 + o * 0.45, -1.5, 1.3 + o * 0.3, -1.84 + o * 0.42, 1.86 + o * 0.1, -1.8 + o * 0.34)
      g.setLineDash(i % 2 ? [] : [0.5, 0.12])
      g.lineDashOffset = -t * 0.9
      paint(g, null, i % 2 ? pal.pale : pal.deepsea, i % 2 ? 0.05 : 0.085)
    }
    g.setLineDash([])
    for (let i = 0; i < 3; i++) {
      const pts: Pt[] = []
      for (let n = 0; n <= 20; n++) { const x = 1.6 + (n / 20) * 2; pts.push([x, 0.5 + i * 0.2 + Math.sin(x * 4 + t * 2 + i) * 0.045]) }
      curve(g, pts)
      paint(g, null, i % 2 ? pal.foam : pal.pale, 0.035)
    }
    g.restore()
    // The boat, waiting under it.
    const k = l.since(s.land)
    const go = k < 0.5 ? smooth(k / 0.5) : 1 - smooth(ramp01(k, 0.7, 1.7))
    const dip = kick(k, 0.08, 0.6) * 0.07
    frame(g, 2.5 + go * 0.5, 0.14 + dip, Math.sin(t * 2.2) * 0.04 + kick(k, 0.1, 0.5) * 0.06, () => {
      curve(g, [[-0.62, -0.14], [-0.4, 0.06], [0, 0.12], [0.44, 0.06], [0.76, -0.24], [0.6, 0.12], [0.3, 0.26], [-0.3, 0.26], [-0.54, 0.1]], true)
      paint(g, '#d9b27a', pal.ink, 0.03)
      for (const x of [-0.42, 0.38]) {
        curve(g, [[x - 0.1, 0.1], [x - 0.06, -0.1], [x + 0.06, -0.1], [x + 0.1, 0.1]], true)
        paint(g, pal.red, pal.ink, 0.022)
        disc(g, x, -0.16, 0.06)
        paint(g, pal.foam, pal.ink, 0.02)
        curve(g, [[x - 0.13, -0.17], [x, -0.29], [x + 0.13, -0.17]], true)
        paint(g, pal.ground, pal.ink, 0.02)
      }
    })
  },
  over(l, s) {
    const { g, pal } = l
    const heave = Math.sin(l.clock * Math.PI) * 0.03
    // The claws. They close a little as the ball leaves them.
    const grab = kick(l.since(s.top - 0.15), 0.2, 0.7) * 0.28
    const at: [number, number, number, number][] = [[1.18, -1.72, -0.5, 1.0], [1.44, -1.86, -0.2, 1.2], [1.72, -1.9, 0.05, 1.3], [1.98, -1.82, 0.35, 1.4], [2.2, -1.64, 0.7, 1.45], [2.36, -1.38, 1.1, 1.35], [2.36, -1.16, 1.6, 1.1], [2.1, -1.28, 2.2, 0.9], [1.92, -1.16, 2.4, 0.8]]
    for (const [x, y, a, k] of at) frame(g, x, y + heave, a + grab, () => {
      curve(g, [[-0.12, 0.05], [-0.13, -0.06], [-0.03, -0.12], [0.09, -0.1], [0.2, -0.05], [0.29, 0.05], [0.19, 0.03], [0.21, 0.13], [0.1, 0.06], [0.09, 0.16], [0.01, 0.07]], true)
      paint(g, pal.foam, pal.ink, 0.024 / k)
    }, k)
    // Spray, coming down.
    for (let i = 0; i < 16; i++) {
      const f = (l.clock * 0.42 + i * 0.137) % 1
      const x = 1.5 + ((i * 0.37) % 1) * 1.3 + f * 0.3
      disc(g, x, -2.1 + f * 1.5 + ((i * 0.71) % 1) * 0.3, 0.032 * (1 - f * 0.4))
      paint(g, pal.foam, pal.ink, 0.012)
    }
    // A lip of sea in front, for the boat to be in and not on.
    g.beginPath()
    g.moveTo(-0.5, 0.52)
    for (let n = 0; n <= 32; n++) { const x = -0.5 + (n / 32) * 4; g.lineTo(x, 0.44 - Math.abs(Math.sin(x * 3.1 + l.clock * 1.2)) * 0.09) }
    for (let n = 32; n >= 0; n--) { const f = n / 32; g.lineTo(-0.5 + f * 4, 0.52 + Math.sin(f * Math.PI) ** 0.5 * 0.42 + Math.abs(Math.sin(f * 13)) * 0.05) }
    g.closePath()
    paint(g, pal.deepsea, pal.ink, 0.028)
    const k = l.since(s.land)
    if (k < 0.5) for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.36
      disc(g, 2.5 + Math.cos(a) * (0.3 + k * 0.9), 0.36 + Math.sin(a) * k * 1.3 + k * k * 1.6, 0.045 * (1 - k))
      paint(g, pal.foam, pal.ink, 0.014)
    }
  },
})

/* ------------------------------------------------------------------ the screen: the ape */

const Q = 1 / 20
const snap = (v: number) => Math.round(v / Q) * Q
const px = (g: G, x: number, y: number, w: number, h: number, fill: string) => { g.fillStyle = fill; g.fillRect(snap(x), snap(y), Math.max(Q, snap(w)), Math.max(Q, snap(h))) }
const APE = [
  ['.....XXXXXX.....', '....XXSSSSXX....', '....XSWKKWSX....', '....XSSSSSSX....', '.XXXXSKKKKSXXXX.', 'XXXXXXSSSSXXXXXX', 'XXX.XXXXXXXX.XXX', 'XX..XSSXXSSX..XX', 'XX..XSSSSSSX..XX', 'SS..XXSSSSXX..SS', 'S....XXXXXX....S', '....XXX..XXX....', '...XXX....XXX...', '...SSS....SSS...'],
  ['.XX..XXXXXX..XX.', 'SXX.XXSSSSXX.XXS', 'SSX.XSWKKWSX.XSS', '.XX.XSSSSSSX.XX.', '.XXXXSKKKKSXXXX.', '..XXXXSWWSXXXX..', '....XXXXXXXX....', '....XSSXXSSX....', '....XSSSSSSX....', '....XXSSSSXX....', '.....XXXXXX.....', '....XXX..XXX....', '...XXX....XXX...', '...SSS....SSS...'],
]
const MAN = [
  ['..RRRR..', '.RRRRRR.', '.KSSKS..', '.KSSSSS.', '..SSSS..', '.RRWRR..', 'SRRWWRS.', '..WWWW..', '..WWWW..', '..K..K..', '.KK..KK.'],
  ['..RRRR..', '.RRRRRR.', '.KSSKS..', '.KSSSSS.', 'S.SSSS.S', '.RRWRRS.', '.RRWWR..', '..WWWW..', '.KWWWWK.', '.K....K.', '........'],
]
function sprite(g: G, rows: string[], inks: Record<string, string>, x: number, y: number, q: number, flip = false): void {
  x = snap(x)
  y = snap(y)
  rows.forEach((r, j) => {
    for (let i = 0; i < r.length; i++) {
      const c = inks[r[i]]
      if (!c) continue
      g.fillStyle = c
      g.fillRect(x + (flip ? r.length - 1 - i : i) * q, y + j * q, q + 0.002, q + 0.002)
    }
  })
}
/** The four floors, and how each one leans. */
const FLOOR: [Pt, Pt][] = [[[-0.5, 0], [3.0, 0.2]], [[3.2, 0.8], [0, 1.0]], [[-0.2, 1.8], [3.5, 2]]]
export const ape: Contraption = contraption<{ throw: number; jump: number; drops: number[] }>({
  name: 'the ape',
  big: true,
  on: ['RRRRDLLLDRRRR'],
  clear: () => [[0, -1], [1, -1], [2, -1]],
  make() {
    const p = new Path().to(0.2, 0)
    p.wait(0.12)
    const at = p.t
    p.to(2.95, 0.2, 2.6)
    const drops = [p.t]
    p.hop(3.12, 0.8, 0.36, 0.02).to(0.02, 1.0, 2.7)
    drops.push(p.t)
    p.hop(-0.14, 1.8, 0.42, 0.02)
    p.to(1.72, 1.9, 2.7)
    const jump = p.t
    p.to(3.5, 2, 2.4)
    return { path: p, s: { throw: at, jump, drops } }
  },
  draw(l, s) {
    const { g, pal } = l
    const ink = { X: pal.orange, S: pal.skin, W: pal.white, K: pal.dark }
    const mad = l.since(s.throw) < 0.5 || Math.floor(l.clock * 3) % 2 === 0
    sprite(g, APE[mad ? 1 : 0], ink, 0.66, -1.24 + (mad ? 0 : Q), 0.1)
    FLOOR.forEach(([a, b], i) => {
      const n = Math.round(Math.abs(b[0] - a[0]) / 0.25)
      for (let k = 0; k < n; k++) {
        const x = Math.min(a[0], b[0]) + k * 0.25
        const f = (x - a[0]) / (b[0] - a[0])
        const y = snap(a[1] + (b[1] - a[1]) * f + 0.2)
        px(g, x, y, 0.25, 0.2, pal.pink)
        px(g, x, y, 0.25, Q, pal.lit)
        px(g, x, y + 0.15, 0.25, Q, pal.lit)
        px(g, x + (k % 2 ? 0.05 : 0.15), y + 0.05, 0.05, 0.1, pal.dark)
        px(g, x + 0.1, y + 0.1 - (k % 2 ? 0.05 : 0), 0.05, 0.05, pal.dark)
      }
      // A ladder between this one and the next, for whoever is coming up.
      if (i === 2) return
      const x = [2.2, 1.05][i]
      for (let y = i + 0.4; y < i + 1.1; y += 0.15) px(g, x, y, 0.35, Q, pal.yellow)
      for (const d of [0, 0.35]) px(g, x + d, i + 0.35, Q, 0.8, pal.yellow)
    })
    // The man, who has done this before.
    const u = l.until(s.jump)
    const up = u < 0.36 ? 1 - u / 0.36 : l.since(s.jump) < 0.36 ? 1 - l.since(s.jump) / 0.36 : 0
    const y = 1.55 - 0.56 * (1 - (1 - up) ** 2)
    sprite(g, MAN[up > 0 ? 1 : 0], { R: pal.green, S: pal.skin, W: pal.white, K: pal.dark }, 1.52, y, Q * 1.05, true)
    if (l.since(s.jump) < 0.6) {
      const k = l.since(s.jump)
      const y1 = 0.92 - k * 0.3
      for (const [i, d] of [[0, '111'], [1, '757'], [2, '757']] as const) for (const [b, bits] of [...d].entries()) for (let c = 0; c < 3; c++) if (+bits & (4 >> c)) px(g, 1.55 + i * 0.2 + c * Q, y1 + b * Q * 1.4, Q, Q, pal.white)
    }
  },
})

