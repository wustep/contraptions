import { BALL, TAU, curve, disc, frame, line, makeCanvas, ctxOf, oval, paint, poly, rect, say, type Contraption, type G, type Live, type Pt } from '../kit'
import { WX, bucketWheel, cableway, cannon, screwLift, swing, vortex } from '../works'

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
  hub(g, h) {
    for (const s of [-1, 1]) {
      const trunk: Pt[] = [[2 + s * 1.72, 0.5], [2 + s * 1.5, -0.5], [2 + s * 1.02, -1.5], [2 + s * 0.2, -2.32]]
      g.globalAlpha = 0.85
      curve(g, trunk)
      paint(g, null, h.a, 0.21)
      g.globalAlpha = 1
      for (const [o, w] of [[-0.09, 0.05], [0.1, 0.035], [0.02, 0.025]]) {
        curve(g, trunk.map(([x, y]) => [x + o, y + o * 0.3] as Pt))
        paint(g, null, h.ink, w)
      }
      for (const [x, y, a] of [[1.5, -0.6, 0.5], [1.05, -1.42, 0.2]] as const) line(g, h.ink, 0.05, [2 + s * x, y], [2 + s * (x + 0.3), y - 0.2 - a * 0.3], [2 + s * (x + 0.36), y - 0.46 - a * 0.3])
    }
    for (let i = 0; i < 4; i++) line(g, h.ink, 0.045, [1.8 + i * 0.12, -2.46 + (i % 2) * 0.03], [1.86 + i * 0.12, -2.16])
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
  hub(g, h) {
    // Hand and foot to the rim.
    for (const [a, r, w] of [[-2.2, 1.2, 0.11], [-0.94, 1.2, 0.11], [2.35, 1.2, 0.15], [0.8, 1.2, 0.15]] as const) {
      const from: Pt = a < 0 ? [Math.cos(a) * 0.2, -0.34] : [Math.cos(a) * 0.14, 0.24]
      const to: Pt = [Math.cos(a) * r, Math.sin(a) * r]
      const mid: Pt = [(from[0] + to[0]) / 2 + Math.sign(to[0]) * 0.07, (from[1] + to[1]) / 2 + 0.04]
      curve(g, [from, mid, to])
      paint(g, null, h.ink, w)
      disc(g, ...to, w * 0.62)
      paint(g, h.ink)
      line(g, h.pale, 0.022, [mid[0] - 0.05, mid[1] - 0.05], [mid[0] + 0.05, mid[1] + 0.05])
    }
    curve(g, [[-0.27, -0.42], [0.27, -0.42], [0.17, 0.02], [0.2, 0.3], [-0.2, 0.3], [-0.17, 0.02]], true)
    paint(g, h.ink)
    curve(g, [[-0.16, -0.24], [-0.02, -0.18], [0, -0.3], [0.02, -0.18], [0.16, -0.24]])
    paint(g, null, h.pale, 0.022)
    line(g, h.pale, 0.02, [0, -0.12], [0, 0.12])
    rect(g, -0.21, 0.16, 0.42, 0.1, h.c)
    disc(g, 0, -0.66, 0.19)
    paint(g, h.ink)
    poly(g, [[0.06, -0.62], [0.27, -0.56], [0.08, -0.48]])
    paint(g, h.ink)
    disc(g, 0.09, -0.69, 0.034)
    paint(g, h.pale)
    line(g, h.c, 0.04, [-0.18, -0.74], [0.16, -0.78])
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
export const onden = dressed(
  bucketWheel((p) => ({ ink: p.ink, lw: 0.045, a: p.pale, b: p.pale, c: p.red, pale: p.foam }), {
    name: 'the watermill at Onden',
    hub(g, h) {
      disc(g, 0, 0, 0.3)
      paint(g, h.pale, h.ink, 0.045)
      for (let i = 0; i < 3; i++) { disc(g, 0, 0, 0.24 - i * 0.07); paint(g, null, h.ink, 0.02) }
      for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU; line(g, h.ink, 0.03, [Math.cos(a) * 0.92, Math.sin(a) * 0.92], [Math.cos(a + TAU / 8) * 0.92, Math.sin(a + TAU / 8) * 0.92]) }
    },
    cup(g, h) {
      poly(g, [[-0.32, -0.02], [0.32, -0.02], [0.25, 0.31], [-0.25, 0.31]])
      paint(g, '#c98d5a', h.ink, 0.04)
      line(g, h.ink, 0.025, [-0.3, 0.09], [0.3, 0.09])
      for (const x of [-0.12, 0.05, 0.16]) line(g, h.ink, 0.018, [x, 0.1], [x * 0.85, 0.3])
    },
  }),
  {
    on(l) {
      const { g, pal } = l
      const t = l.clock
      // What comes over with them.
      for (let i = 0; i < 4; i++) { curve(g, [[WX + 0.62 + i * 0.1, -1.56], [WX + 0.86 + i * 0.13, -0.9], [WX + 0.96 + i * 0.15, 0.2], [WX + 0.98 + i * 0.16, 1.2]]); paint(g, null, i % 2 ? pal.foam : pal.sea, 0.055) }
      for (let r = 0; r < 2; r++) {
        const pts: Pt[] = [[WX - 1.5, 1.5]]
        for (let i = 0; i <= 12; i++) pts.push([WX - 1.5 + i * 0.27, 1.12 + r * 0.16 + Math.sin(i * 1.5 - t * 3 + r * 2) * 0.05])
        pts.push([WX + 1.74, 1.5])
        poly(g, pts)
        paint(g, r ? pal.sea : pal.pale, pal.ink, 0.03)
      }
      for (let i = 0; i < 7; i++) { const a = i * 0.9 + t * 2.4; disc(g, WX + 1.1 + Math.cos(a) * 0.36, 1.14 - Math.abs(Math.sin(a)) * 0.2, 0.065); paint(g, pal.foam, pal.ink, 0.02) }
    },
  },
)

/* ------------------------------------------------------------------ the cabinet */

const PX = 20
let screen: ReturnType<typeof makeCanvas> | null = null
/** Anything, on a screen with twenty dots to a cell. */
function dots(l: Live, x: number, y: number, w: number, h: number, fn: (l: Live) => void): void {
  screen ??= makeCanvas(w * PX, h * PX)
  if (screen.width < w * PX || screen.height < h * PX) screen = makeCanvas(Math.max(screen.width, w * PX), Math.max(screen.height, h * PX))
  const s = ctxOf(screen) as G
  s.setTransform(1, 0, 0, 1, 0, 0)
  s.clearRect(0, 0, screen.width, screen.height)
  s.setTransform(PX, 0, 0, PX, -x * PX, -y * PX)
  s.lineCap = s.lineJoin = 'round'
  fn(Object.create(l, { g: { value: s } }) as Live)
  const { g } = l
  g.save()
  g.imageSmoothingEnabled = false
  g.drawImage(screen as CanvasImageSource, 0, 0, w * PX, h * PX, x, y, w, h)
  g.restore()
}
/** On a dark screen it has a light edge. */
const barrel = cannon((p) => ({ ink: p.ground < '#8' ? p.lit : p.ink, lw: 0.07, a: p.orange, b: p.yellow, c: p.pink, pale: p.white }), { name: 'the barrel cannon' })
export const barrels: Contraption<any> = {
  ...barrel,
  draw: (l, s) => dots(l, -1, -3, 6.5, 4, (q) => barrel.draw(q, s)),
  over: (l, s) => dots(l, -1, -3, 6.5, 4, (q) => barrel.over!(q, s)),
}

/* ------------------------------------------------------------------ the grid */

const slope = cableway((p) => ({ ink: p.line, lw: 0.06, a: p.red, b: p.yellow, c: p.red, pale: p.white }), {
  name: 'the diagonal they fell out over',
  cup(g, h) {
    rect(g, -0.32, 0.02, 0.64, 0.26, h.b, h.ink, 0.07)
  },
})
/** One of them would not have a slope in a picture; the other put one in, and they did not speak again. */
export const quarrel: Contraption<any> = {
  ...slope,
  draw(l) {
    const { g, pal } = l
    const A: Pt = [0.4, -0.72]
    const B: Pt = [3.7, 1.28]
    const a = Math.atan2(B[1] - A[1], B[0] - A[0])
    const L = Math.hypot(B[0] - A[0], B[1] - A[1])
    frame(g, ...A, a, () => {
      rect(g, 0.7, 0.28, 1.5, 0.5, pal.red, pal.line, 0.07)
      rect(g, 2.2, 0.28, 0.9, 0.24, pal.grey, pal.line, 0.07)
      rect(g, 1.5, -0.62, 1.2, 0.34, pal.yellow, pal.line, 0.07)
      for (const y of [-0.24, 0.24]) line(g, pal.line, 0.09, [-0.24, y], [L + 0.24, y])
      const f = ((l.clock * L) / 4 / 0.3) % 1
      for (let i = 0; i < 13; i++) for (const s of [-1, 1]) rect(g, ((i + (s < 0 ? f : 1 - f)) % 13) * 0.3 - 0.05, s * 0.24 - 0.045, 0.09, 0.09, i % 3 ? pal.white : pal.yellow)
    })
    for (const [x, y, c] of [[...A, pal.yellow], [...B, pal.red]] as const) {
      rect(g, x - 0.05, y, 0.1, 1.7, pal.line)
      frame(g, x, y, a, () => rect(g, -0.26, -0.26, 0.52, 0.52, c as string, pal.line, 0.08))
    }
    line(g, pal.line, 0.09, [-0.5, 0.26], [A[0] - 0.2, 0.26])
    line(g, pal.line, 0.09, [B[0] + 0.3, 2.26], [4.5, 2.26])
  },
}

/* ------------------------------------------------------------------ the board */

const well = vortex((p) => ({ ink: p.black, lw: 0.035, a: p.black, b: p.white, c: p.white, pale: p.white }), { name: 'the well' })
/** The board, going down it. */
export const theWell: Contraption<any> = {
  ...well,
  draw(l, s) {
    well.draw(l, s)
    const { g, pal } = l
    const depth = (r: number) => -0.32 + 1.3 * (1 - Math.min(1, r / 1.25)) ** 1.7
    const at = (r: number, a: number): Pt => [1.1 + Math.cos(a) * r, depth(r) + Math.sin(a) * r * 0.3]
    oval(g, 1.1, depth(1.4), 1.4, 0.44)
    paint(g, pal.white, pal.black, 0.05)
    const R = [1.38, 1.14, 0.92, 0.72, 0.55, 0.4, 0.28, 0.17]
    const N = 20
    g.beginPath()
    for (let i = 0; i < R.length - 1; i++) for (let n = i % 2; n < N; n += 2) {
      const a = (n / N) * TAU + l.clock * 0.35 + i * 0.05
      const b = a + TAU / N
      const q = [at(R[i], a), at(R[i], (a + b) / 2), at(R[i], b), at(R[i + 1], b), at(R[i + 1], a)]
      q.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)))
      g.closePath()
    }
    g.fillStyle = pal.black
    g.fill()
    oval(g, 1.1, depth(0.17), 0.2, 0.08)
    paint(g, pal.black)
  },
}
