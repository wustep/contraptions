import { BALL, TAU, curve, disc, even, frame, line, makeCanvas, ctxOf, oval, paint, poly, rect, say, smooth, type Contraption, type G, type Live, type Pal, type Pt } from '../kit'
import { taper } from '../figures'
import { fingers } from './old'
import { CUPS, WR, WX, WY, bucketWheel, cableway, cannon, screwLift, swing, vortex } from '../works'
import { shelf, stem } from './middle'

/**
 * Second great works, for the worlds that had but one and so were always led by it. The mechanisms are the ones that
 * never stop; what each has been taken for is something that world made, or might have.
 */

/** A machine, and what goes behind it and in front of it. */
function dressed(c: Contraption<any>, more: { under?(l: Live, s: any): void; on?(l: Live, s: any): void }): Contraption<any> {
  return {
    ...c,
    draw(l, s) {
      more.under?.(l, s)
      c.draw(l, s)
      more.on?.(l, s)
    },
  }
}

/* ------------------------------------------------------------------ the cave */

/** Two leaning trunks, vines, and a hide to sit in. */
export const vine: Contraption<any> = swing((p) => ({ ink: p.ink, lw: 0.055, a: p.dark, b: p.red, c: p.ochre, pale: p.white }), {
  name: 'the long swing',
  rail: (l, a, b) => fingers(l.g, l.pal, a[0], b[0], a[1] + 0.29),
  hub(g, h) {
    g.save()
    g.beginPath()
    g.rect(-1, -4, 6, 4.5)
    g.clip()
    for (const s of [-1, 1]) {
      // One across the other at the top, and both cut off by the ground.
      const trunk: Pt[] = [[2 + s * 1.74, 0.62], [2 + s * 1.5, -0.5], [2 + s * 1.02, -1.5], [2 + s * 0.2, -2.24], [2 - s * 0.12, -2.48]]
      const along = even(trunk)
      const thick = (f: number) => 0.22 - f * 0.09
      taper(g, along, thick, 26, true)
      paint(g, h.a, h.ink, 0.04)
      // The grain of it, which comes together as the trunk does.
      for (const [o, w] of [[-0.2, 0.03], [0.16, 0.022]]) {
        poly(g, Array.from({ length: 21 }, (_, i) => {
          const [f, d] = [i / 24, 0.01]
          const [[ax, ay], [bx, by]] = [along(f), along(f + d)]
          const n = Math.hypot(bx - ax, by - ay)
          return [ax - ((by - ay) / n) * o * thick(f), ay + ((bx - ax) / n) * o * thick(f)] as Pt
        }), false)
        paint(g, null, h.ink, w)
      }
      for (const [x, y, a] of [[1.5, -0.6, 0.5], [1.05, -1.42, 0.2]] as const) line(g, h.ink, 0.05, [2 + s * x, y], [2 + s * (x + 0.3), y - 0.2 - a * 0.3], [2 + s * (x + 0.36), y - 0.46 - a * 0.3])
    }
    g.restore()
    // Lashed where they cross.
    for (let i = 0; i < 4; i++) { curve(g, [[1.87 - Math.abs(i - 1.5) * 0.01, -2.45 + i * 0.05], [2, -2.43 + i * 0.05], [2.13 + Math.abs(i - 1.5) * 0.01, -2.45 + i * 0.05]]); paint(g, null, i % 2 ? h.b : h.ink, 0.045) }
  },
  seat(g, h, l) {
    for (const s of [-1, 1]) {
      curve(g, [[0, 0], [s * 0.05, 0.8], [s * 0.15, 1.6], [s * 0.31, 2.28]])
      paint(g, null, h.ink, 0.045)
      for (let i = 0; i < 3; i++) line(g, h.a, 0.04, [s * (0.05 + i * 0.05), 0.7 + i * 0.5], [s * (0.05 + i * 0.05) + s * 0.12, 0.78 + i * 0.5 + Math.sin(l.clock * 2 + i) * 0.02])
    }
    curve(g, [[-0.33, 2.24], [-0.24, 2.44], [0, 2.54], [0.24, 2.44], [0.33, 2.24]])
    paint(g, null, h.ink, 0.13)
    curve(g, [[-0.33, 2.24], [-0.24, 2.44], [0, 2.54], [0.24, 2.44], [0.33, 2.24]])
    paint(g, null, h.b, 0.075)
  },
})

/* ------------------------------------------------------------------ the tomb */

/** They had these to lift the river: a screw in a painted barrel, and the water written the way water is written. */
export const riverScrew = dressed(
  screwLift((p) => ({ ink: p.ink, lw: 0.045, a: p.gold, b: p.red, c: p.green, pale: p.white }), { name: 'the screw that lifts the river' }),
  {
    under(l) {
      const { g, pal } = l
      for (let r = 0; r < 3; r++) {
        const pts: Pt[] = []
        for (let i = 0; i <= 15; i++) pts.push([-0.42 + i * 0.13 + Math.sin(l.clock * 1.6 + r) * 0.03, 1.06 + r * 0.15 + (i % 2) * 0.09])
        line(g, r % 2 ? pal.deep : pal.green, 0.045, ...pts)
      }
    },
    on(l) {
      const { g, pal } = l
      frame(g, 0, 0, Math.atan2(-2, 3.1), () => {
        for (let i = 0; i < 26; i++) for (const y of [-0.34, 0.24]) rect(g, -0.16 + i * 0.147, y, 0.1, 0.1, [pal.red, pal.gold, pal.green][i % 3])
      })
    },
  },
)

/* ------------------------------------------------------------------ the vase */

/** He was tied to it for all time. It has been put to use. */
export const ixion: Contraption<any> = bucketWheel((p) => ({ ink: p.ink, lw: 0.05, a: p.ink, b: p.ink, c: p.red, pale: p.cream }), {
  name: 'Ixion’s wheel',
  rail: (l, [x, y], [end]) => rect(l.g, x, y + 0.21, end - x, 0.1, l.pal.ink),
  hub(g, h) {
    // What the spokes go to.
    disc(g, 0, 0, 0.3)
    paint(g, null, h.ink, 0.075)
    // Hand and foot to the rim, and tied there.
    for (const [a, r, w] of [[-2.2, 1.2, 0.11], [-0.94, 1.2, 0.11], [2.35, 1.2, 0.15], [0.8, 1.2, 0.15]] as const) {
      const from: Pt = a < 0 ? [Math.cos(a) * 0.2, -0.34] : [Math.cos(a) * 0.14, 0.24]
      const to: Pt = [Math.cos(a) * r, Math.sin(a) * r]
      const mid: Pt = [(from[0] + to[0]) / 2 + Math.sign(to[0]) * 0.07, (from[1] + to[1]) / 2 + 0.04]
      curve(g, [from, mid, to])
      paint(g, null, h.ink, w)
      frame(g, ...to, Math.atan2(to[1] - mid[1], to[0] - mid[0]), () => {
        const d = Math.sign(to[0])
        if (a < 0) for (const q of [-0.5, -0.17, 0.17, 0.5]) line(g, h.ink, 0.034, [0.02, q * 0.07], [0.17 - Math.abs(q) * 0.05, q * 0.17])
        if (a < 0) line(g, h.ink, 0.038, [0.0, d * -0.02], [0.07, d * -0.11])
        else line(g, h.ink, w * 0.72, [0.02, 0], [0.05, d * -0.17])
        // The cord goes round the rim too.
        for (const q of [-0.115, -0.06]) line(g, h.c, 0.034, [q, -w * 0.5], [q + 0.01, w * 0.5])
      })
      line(g, h.pale, 0.022, [mid[0] - 0.05, mid[1] - 0.05], [mid[0] + 0.05, mid[1] + 0.05])
    }
    curve(g, [[-0.27, -0.42], [0.27, -0.42], [0.17, 0.02], [0.2, 0.3], [-0.2, 0.3], [-0.17, 0.02]], true)
    paint(g, h.ink)
    g.save()
    g.clip()
    rect(g, -0.3, 0.16, 0.6, 0.1, h.c)
    g.restore()
    curve(g, [[-0.16, -0.24], [-0.02, -0.18], [0, -0.3], [0.02, -0.18], [0.16, -0.24]])
    paint(g, null, h.pale, 0.022)
    line(g, h.pale, 0.02, [0, -0.12], [0, 0.12])
    disc(g, 0, -0.66, 0.19)
    paint(g, h.ink)
    g.save()
    g.clip()
    line(g, h.c, 0.045, [-0.25, -0.73], [0.25, -0.79])
    g.restore()
    poly(g, [[0.06, -0.62], [0.27, -0.56], [0.08, -0.48]])
    paint(g, h.ink)
    disc(g, 0.09, -0.69, 0.034)
    paint(g, h.pale)
  },
  cup(g, h) {
    // A drinking cup, by its two ears.
    g.beginPath()
    g.arc(0, 0, BALL + 0.09, 0.2, Math.PI - 0.2)
    g.closePath()
    paint(g, h.ink)
    for (const s of [-1, 1]) { curve(g, [[s * 0.26, 0.1], [s * 0.43, 0.02], [s * 0.36, 0.2], [s * 0.2, 0.22]]); paint(g, null, h.ink, 0.045) }
    poly(g, [[-0.15, 0.39], [0.15, 0.39], [0.03, 0.28], [-0.03, 0.28]])
    paint(g, h.ink)
    line(g, h.pale, 0.022, [-0.2, 0.13], [0.2, 0.13])
  },
})

/* ------------------------------------------------------------------ the page */

const FRAKTUR = '700 $ "UnifrakturCook", "Old English Text MT", "Luminari", Georgia, serif'
/** Fortune, who does not look, and what is said on the way round: I shall reign, I reign, I have reigned. */
export const fortune = dressed(
  bucketWheel((p) => ({ ink: p.ink, lw: 0.045, a: p.gold, b: p.red, c: p.green, pale: p.white }), {
    name: 'the wheel of Fortune',
    rail: ({ g, pal }, a, b) => stem(g, pal, [a[0], a[1] + 0.225], [b[0], b[1] + 0.225]),
    hub(g, h, _r, turn) {
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.39; curve(g, [[Math.cos(a) * 0.42, Math.sin(a) * 0.42], [Math.cos(a - 0.2) * 0.7, Math.sin(a - 0.2) * 0.7], [Math.cos(a) * 0.98, Math.sin(a) * 0.98], [Math.cos(a + 0.2) * 0.7, Math.sin(a + 0.2) * 0.7]], true); paint(g, i % 2 ? h.c : h.b, h.ink, 0.03) }
      frame(g, 0, 0, -turn, () => {
        disc(g, 0, 0, 0.5)
        paint(g, h.a, h.ink, 0.045)
        curve(g, [[-0.3, 0.3], [-0.34, -0.06], [0, -0.3], [0.34, -0.06], [0.3, 0.3]], true)
        paint(g, '#9a5a2a', h.ink, 0.03)
        oval(g, 0, 0.05, 0.21, 0.26)
        paint(g, '#f6dcc0', h.ink, 0.03)
        // Blindfold.
        rect(g, -0.23, -0.06, 0.46, 0.12, h.pale, h.ink, 0.025)
        curve(g, [[-0.08, 0.17], [0, 0.2], [0.09, 0.15]])
        paint(g, null, h.ink, 0.03)
        poly(g, [[-0.24, -0.2], [-0.27, -0.44], [-0.12, -0.31], [0, -0.48], [0.12, -0.31], [0.27, -0.44], [0.24, -0.2]])
        paint(g, h.a, h.ink, 0.03)
        for (const x of [-0.12, 0, 0.12]) { disc(g, x, -0.25, 0.026); paint(g, h.b) }
      })
    },
  }),
  {
    on(l) {
      const { g, pal } = l
      const w = 1.12
      curve(g, [[WX - w, 0.98], [WX - 0.5, 0.88], [WX, 0.92], [WX + 0.5, 0.96], [WX + w, 0.86], [WX + w, 1.16], [WX + 0.5, 1.26], [WX, 1.22], [WX - 0.5, 1.18], [WX - w, 1.28]], true)
      paint(g, pal.white, pal.ink, 0.035)
      say(g, 'regnabo · regno · regnavi', WX, 1.08, 0.2, FRAKTUR, pal.red, l.flip)
    },
  },
)

/* ------------------------------------------------------------------ the woodblock */

/** The watermill at Onden: the wheel, the race under it, and what the buckets spill. */
/** For how long a bucket pours, how long the water is in the air, and how fast it gathers way. */
const [POURS, FALLS, PULL] = [1.3, 1.05, 4.4]
/** The lip of the bucket that a ball rolled off the top in, `t` seconds after it did. */
const lip = (t: number): Pt => {
  const a = Math.PI * 1.5 + (TAU / CUPS) * (t / 2)
  const tip = 0.5 * smooth(Math.max(0, Math.cos(a - Math.PI * 1.5) - 0.86) / 0.14)
  return [WX + Math.cos(a) * WR + Math.cos(tip) * 0.27, WY + Math.sin(a) * WR + Math.sin(tip) * 0.27]
}
export const onden = dressed(
  bucketWheel((p) => ({ ink: p.ink, lw: 0.045, a: p.pale, b: p.pale, c: p.red, pale: p.foam }), {
    name: 'the watermill at Onden',
    rail: (l, a, b) => shelf(l, a[0], b[0], a[1]),
    hub(g, h) {
      disc(g, 0, 0, 0.3)
      paint(g, h.pale, h.ink, 0.045)
      for (let i = 0; i < 3; i++) { disc(g, 0, 0, 0.24 - i * 0.07); paint(g, null, h.ink, 0.02) }
      // The braces go from spoke to spoke.
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + Math.PI * (5 / 6); line(g, h.ink, 0.03, [Math.cos(a) * 0.92, Math.sin(a) * 0.92], [Math.cos(a + TAU / 8) * 0.92, Math.sin(a + TAU / 8) * 0.92]) }
    },
    cup(g, h) {
      poly(g, [[-0.32, -0.02], [0.32, -0.02], [0.25, 0.31], [-0.25, 0.31]])
      paint(g, '#c98d5a', h.ink, 0.04)
      line(g, h.ink, 0.025, [-0.3, 0.09], [0.3, 0.09])
      for (const x of [-0.12, 0.05, 0.16]) line(g, h.ink, 0.018, [x, 0.1], [x * 0.85, 0.3])
    },
  }),
  {
    under(l, s) {
      const { g, pal } = l
      // What comes over with them: out over the lip as each bucket tips, and down behind the wheel.
      for (let t = l.since(s.in + s.ride); t < POURS + FALLS; t += l.T) for (let i = 0; i < 4; i++) {
        const pts: Pt[] = []
        const [from, to] = [Math.max(0, t - FALLS) + i * 0.03, Math.min(POURS - i * 0.05, t)]
        for (let q = 0; q <= 16; q++) {
          const at = from + ((to - from) * q) / 16
          const air = t - at
          const [x, y] = lip(at)
          pts.push([x + (0.1 + i * 0.075) * air ** 0.7 + 0.05 * air, Math.min(1.2, y + 0.03 + (PULL / 2) * air * air)])
        }
        if (to - from > 0.02) { curve(g, pts); paint(g, null, i % 2 ? pal.foam : pal.sea, 0.055) }
      }
    },
    on(l) {
      const { g, pal } = l
      const t = l.clock
      // The race, which comes from nowhere much and is soon gone.
      const [x0, wide] = [WX - 1.62, 3.5]
      for (let r = 0; r < 2; r++) {
        const pts: Pt[] = []
        const deep = (i: number) => Math.sin((i / 24) * Math.PI) ** 0.7
        for (let i = 0; i <= 24; i++) pts.push([x0 + (i / 24) * wide, 1.42 - deep(i) * (0.3 - r * 0.15 - Math.sin(i * 0.8 - t * 3 + r * 2) * 0.04)])
        for (let i = 23; i > 0; i--) pts.push([x0 + (i / 24) * wide, 1.42 + deep(i) * 0.08])
        poly(g, pts)
        paint(g, r ? pal.sea : pal.pale, pal.ink, 0.03)
      }
      // Froth, where it comes down: each lot swells, drifts away on the race, and is gone.
      for (let i = 0; i < 7; i++) {
        const f = (t * (0.5 + (i % 3) * 0.11) + i * 0.37) % 1
        const size = 0.075 * Math.min(1, f * 5) * (1 - f) ** 0.6
        if (size < 0.012) continue
        disc(g, WX + 0.72 + ((i * 0.618) % 1) * 0.5 + f * (i % 2 ? 0.34 : -0.3), 1.18 + (i % 3) * 0.035 - Math.sin(f * Math.PI) * 0.03, size)
        paint(g, pal.foam, pal.ink, 0.02)
      }
    },
  },
)
/* ------------------------------------------------------------------ the cabinet */

const PX = 20
/** How much finer it is drawn than it is shown: a dot has the colour of what is in the middle of it, and nothing in between. */
const FINE = 8
let screen: ReturnType<typeof makeCanvas> | null = null
let sheet: ReturnType<typeof makeCanvas> | null = null
/** Anything, on a screen with twenty dots to a cell. */
function dots(l: Live, x: number, y: number, w: number, h: number, fn: (l: Live) => void): void {
  screen ??= makeCanvas(w * PX, h * PX)
  sheet ??= makeCanvas(w * PX * FINE, h * PX * FINE)
  const f = ctxOf(sheet) as G
  f.setTransform(1, 0, 0, 1, 0, 0)
  f.clearRect(0, 0, sheet.width, sheet.height)
  f.setTransform(PX * FINE, 0, 0, PX * FINE, -x * PX * FINE, -y * PX * FINE)
  f.lineCap = f.lineJoin = 'round'
  fn(Object.create(l, { g: { value: f } }) as Live)
  const s = ctxOf(screen) as G
  s.imageSmoothingEnabled = false
  s.clearRect(0, 0, screen.width, screen.height)
  s.drawImage(sheet as CanvasImageSource, 0, 0, screen.width, screen.height)
  const { g } = l
  g.save()
  g.imageSmoothingEnabled = false
  g.drawImage(screen as CanvasImageSource, 0, 0, w * PX, h * PX, x, y, w, h)
  g.restore()
}
/** On a dark screen it has a light edge. */
const barrel = cannon((p) => ({ ink: p.ground < '#8' ? p.lit : p.ink, lw: 0.07, a: p.orange, b: p.yellow, c: p.pink, pale: p.white }), {
  name: 'the barrel cannon',
  rail({ g, pal }, a, b) {
    for (const [h, ink] of [[0.1, pal.green], [0.05, pal.leaf]] as const) rect(g, a[0], a[1] + 0.2, b[0] - a[0], h, ink)
  },
})
export const barrels: Contraption<any> = {
  ...barrel,
  draw: (l, s) => dots(l, -1, -3, 6.5, 4, (q) => barrel.draw(q, s)),
  over: (l, s) => dots(l, -1, -3, 6.5, 4, (q) => barrel.over!(q, s)),
}

/* ------------------------------------------------------------------ the grid */

/** A step for a ball to roll on along the row at `y`, up on the line that the track has under it: from the one outside edge of it to the other. */
export const step = (g: G, pal: Pal, a: number, b: number, y: number): void => {
  rect(g, a + 0.035, y + 0.235, b - a - 0.07, 0.23, pal.grey, pal.line, 0.07)
  line(g, pal.line, 0.11, [a, y + 0.5], [b, y + 0.5])
}
/** One of them would not have a slope in a picture; the other put one in, and they did not speak again. */
const other = (p: Pal) => (p.yellow === p.line ? p.grey : p.yellow)
const slope = cableway((p) => ({ ink: p.line, lw: 0.06, a: p.red, b: other(p), c: p.red, pale: p.white }), {
  name: 'the diagonal they fell out over',
  rail({ g, pal }, a, b) {
    g.lineCap = 'butt'
    g.lineJoin = 'miter'
    step(g, pal, a[0] - (a[0] < 0 ? 0.055 : 0), b[0] + (a[0] < 0 ? 0 : 0.055), a[1])
  },
  cup(g, h) {
    g.lineJoin = 'miter'
    rect(g, -0.32, 0.02, 0.64, 0.26, h.b, h.ink, 0.07)
  },
  line({ g, pal, clock }, A, B) {
    const a = Math.atan2(B[1] - A[1], B[0] - A[0])
    const L = Math.hypot(B[0] - A[0], B[1] - A[1])
    frame(g, ...A, a, () => {
      for (const y of [-0.2, 0.2]) line(g, pal.line, 0.09, [0, y], [L, y])
      const f = ((clock * L) / 4 / 0.3) % 1
      for (let i = 0; i < 13; i++) for (const s of [-1, 1]) rect(g, ((i + (s < 0 ? 1 - f : f)) % 13) * 0.3 - 0.05, s * 0.2 - 0.045, 0.09, 0.09, i % 3 ? pal.white : pal.yellow)
    })
    // Each on a post of its own, down to the line under it.
    for (const [x, y, foot] of [[...A, 1.5], [...B, 2.5]]) {
      rect(g, x - 0.05, y, 0.1, foot - y, pal.line)
      line(g, pal.line, 0.11, [Math.round(x) - 0.5, foot], [Math.round(x) + 0.5, foot])
    }
  },
})
/** The two ends of it, in front of whatever is on its way round them. */
export const quarrel: Contraption = {
  ...slope,
  over(l, s) {
    slope.over!(l, s)
    const { g, pal } = l
    g.lineJoin = 'miter'
    for (const [x, y, c] of [[0.4, -0.72, other(pal)], [3.7, 1.28, pal.red]] as const) frame(g, x, y, Math.atan2(2, 3.3), () => rect(g, -0.21, -0.21, 0.42, 0.42, c, pal.line, 0.08))
  },
}

/* ------------------------------------------------------------------ the board */

const well = vortex((p) => ({ ink: p.black, lw: 0.035, a: p.black, b: p.white, c: p.white, pale: p.white }), {
  name: 'the well',
  // In black, with white either side of it to show on the black squares.
  rail(l, a, b) {
    l.g.lineCap = 'butt'
    for (const [ink, lw] of [[l.pal.white, 0.1], [l.pal.black, 0.05]] as const) line(l.g, ink, lw, [a[0], a[1] + 0.2], [b[0], b[1] + 0.2])
    l.g.lineCap = 'round'
  },
})
/** The board, going down it. */
export const theWell: Contraption<any> = {
  ...well,
  draw(l, s) {
    well.draw(l, s)
    const { g, pal } = l
    const depth = (r: number) => -0.32 + 1.3 * (1 - Math.min(1, r / 1.25)) ** 1.7
    const at = (r: number, a: number): Pt => [1.1 + Math.cos(a) * r, depth(r) + Math.sin(a) * r * 0.3]
    const N = 20
    const slice = (i: number, turn: number): [number, number] => [(i / N) * TAU + turn, ((i + 1) / N) * TAU + turn]
    const spin = l.clock * 0.35
    // The outside of it, in long stripes down to the spout.
    const fall = [0, 0.12, 0.26, 0.42, 0.6, 0.8, 1]
    const out = (f: number, a: number): Pt => { const r = 0.18 + 1.22 * (1 - f) ** 1.9; return [1.1 + Math.cos(a) * r, -0.32 + 1.62 * f + Math.sin(a) * r * 0.31 * (1 - f)] }
    poly(g, [...fall.map((f) => out(f, Math.PI)), ...[...fall].reverse().map((f) => out(f, 0))])
    paint(g, pal.white, pal.black, 0.05)
    for (let n = 0; n < N; n += 2) {
      const [a, b] = slice(n, spin).map((v) => ((v % TAU) + TAU) % TAU)
      const [u, v] = [Math.min(a, Math.PI), b < a ? 0 : Math.min(b, Math.PI)]
      if (u === v) continue
      poly(g, [...fall.map((f) => out(f, b < a ? 0 : u)), ...[...fall].reverse().map((f) => out(f, b < a ? Math.min(b, Math.PI) : v))])
      paint(g, pal.black)
    }
    // And down into it, as far as can be seen over the near side.
    oval(g, 1.1, depth(1.4), 1.4, 0.44)
    paint(g, pal.white)
    g.save()
    g.clip()
    const R = [1.42, 1.14, 0.92, 0.72, 0.55, 0.4, 0.28, 0.17]
    for (let i = R.length - 2; i >= 0; i--) for (let n = 0; n < N; n++) {
      const [a, b] = slice(n, spin + i * 0.05)
      poly(g, [at(R[i], a), at(R[i], (a + b) / 2), at(R[i], b), at(R[i + 1], b), at(R[i + 1], a)])
      paint(g, (n + i) % 2 ? pal.white : pal.black)
    }
    g.restore()
    oval(g, 1.1, depth(1.4), 1.4, 0.44)
    paint(g, null, pal.black, 0.05)
  },
}
