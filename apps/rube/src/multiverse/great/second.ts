import { BALL, TAU, curve, disc, even, frame, line, makeCanvas, ctxOf, oval, paint, poly, rect, say, V, type Contraption, type G, type Live, type Pal, type Pt } from '../kit'
import { taper } from '../figures'
import { fingers } from './old'
import { WX, bucketWheel, cableway, cannon, screwLift, swing, vortex } from '../works'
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
    for (const s of [-1, 1]) {
      // One across the other at the top.
      const trunk: Pt[] = [[2 + s * 1.72, 0.45], [2 + s * 1.5, -0.5], [2 + s * 1.02, -1.5], [2 + s * 0.2, -2.24], [2 - s * 0.12, -2.48]]
      const along = even(trunk)
      const thick = (f: number) => 0.22 - f * 0.09
      taper(g, along, thick, 26, true)
      paint(g, h.a, h.ink, 0.04)
      // The grain of it, which comes together as the trunk does.
      for (const [o, w] of [[-0.2, 0.03], [0.16, 0.022]]) {
        poly(g, Array.from({ length: 21 }, (_, i) => {
          const [f, d] = [i / 21.3, 0.01]
          const [[ax, ay], [bx, by]] = [along(f), along(f + d)]
          const n = Math.hypot(bx - ax, by - ay)
          return [ax - ((by - ay) / n) * o * thick(f), ay + ((bx - ax) / n) * o * thick(f)] as Pt
        }), false)
        paint(g, null, h.ink, w)
      }
      line(g, h.ink, 0.05, [2 + s * 1.135, -1.49], [2 + s * 1.35, -1.68], [2 + s * 1.41, -1.94])
    }
    // Lashed where they cross.
    for (let i = 0; i < 4; i++) { curve(g, [[1.87 - Math.abs(i - 1.5) * 0.01, -2.45 + i * 0.05], [2, -2.43 + i * 0.05], [2.13 + Math.abs(i - 1.5) * 0.01, -2.45 + i * 0.05]]); paint(g, null, i % 2 ? h.b : h.ink, 0.052) }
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

/** They had these to lift the river: a screw in a painted barrel. */
export const riverScrew = dressed(
  screwLift((p) => ({ ink: p.ink, lw: 0.045, a: p.gold, b: p.red, c: p.green, pale: p.white }), {
    name: 'the screw that lifts the river',
    still: true,
    rail(l, [a, y], [b]) {
      const [x0, x1] = [Math.max(a - 0.05, -0.465), Math.min(b + 0.05, 3.465)]
      rect(l.g, x0, y + 0.21, x1 - x0, 0.09, l.pal.gold, l.pal.ink, 0.03)
    },
    post(g, h, a, b, w) {
      // Gilt, like the rest, and a leg stops short enough to be inside the foot of it.
      for (const [hue, d] of [[h.ink, w * 1.3], [h.a, w * 1.3 - 0.052]] as const) line(g, hue, d, a, [b[0], b[1] - (a[1] === b[1] ? 0 : 0.012)])
    },
  }),
  {
    on(l) {
      const { g, pal } = l
      frame(g, 0, 0, Math.atan2(-2, 3.1), () => {
        for (let i = 0; i < 27; i++) for (const y of [-0.34, 0.24]) rect(g, -0.16 + i * 0.147, y, 0.1, 0.1, [pal.red, pal.gold, pal.green][i % 3])
      })
    },
  },
)

/* ------------------------------------------------------------------ the vase */

/** He was tied to it for all time. It has been put to use. */
export const ixion: Contraption<any> = bucketWheel((p) => ({ ink: p.ink, lw: 0.034, a: p.ink, b: p.ink, c: p.red, pale: p.cream }), {
  name: 'Ixion’s wheel',
  rail: (l, [x, y], [end]) => rect(l.g, x, y + 0.21, end - x, 0.1, l.pal.ink),
  hub(g, h, _r, _turn, l) {
    // What the spokes go to.
    disc(g, 0, 0, 0.3)
    paint(g, null, h.ink, 0.075)
    // Hand and foot to the rim, and tied there; and a line left round the whole of him, or he would be so many more spokes.
    for (const [ink, more] of [[l.pal.ground, 0.05], [h.ink, 0]] as const) {
      for (const [a, w] of [[-2.2, 0.11], [-0.94, 0.11], [2.35, 0.15], [0.8, 0.15]] as const) {
        const from: Pt = a < 0 ? [Math.cos(a) * 0.2, -0.34] : [Math.cos(a) * 0.14, 0.24]
        const to: Pt = [Math.cos(a) * 1.2, Math.sin(a) * 1.2]
        const mid: Pt = [(from[0] + to[0]) / 2 + Math.sign(to[0]) * 0.07, (from[1] + to[1]) / 2 + 0.04]
        curve(g, [from, mid, to])
        paint(g, null, ink, w + more)
        frame(g, ...to, Math.atan2(to[1] - mid[1], to[0] - mid[0]), () => {
          const d = Math.sign(to[0])
          if (a < 0) for (const q of [-0.5, -0.17, 0.17, 0.5]) line(g, ink, 0.034 + more, [0.02, q * 0.07], [0.17 - Math.abs(q) * 0.05, q * 0.17])
          if (a < 0) line(g, ink, 0.038 + more, [0.0, d * -0.02], [0.07, d * -0.11])
          else line(g, ink, w * 0.72 + more, [0.02, 0], [0.05, d * -0.17])
          // The cord goes round the rim too.
          if (!more) for (const q of [-0.115, -0.06]) line(g, h.c, 0.034, [q, -w * 0.5], [q + 0.01, w * 0.5])
        })
        if (!more) line(g, h.pale, 0.022, [mid[0] - 0.05, mid[1] - 0.05], [mid[0] + 0.05, mid[1] + 0.05])
      }
      line(g, ink, 0.15 + more, [0, -0.4], [0, -0.6])
      disc(g, 0, -0.66, 0.19 + more / 2)
      paint(g, ink)
      poly(g, [[0.06, -0.62], [0.27, -0.56], [0.08, -0.48]])
      paint(g, ink, more ? ink : null, more)
      curve(g, [[-0.27, -0.42], [0.27, -0.42], [0.17, 0.02], [0.2, 0.3], [-0.2, 0.3], [-0.17, 0.02]], true)
      paint(g, ink, more ? ink : null, more)
    }
    g.save()
    g.clip()
    rect(g, -0.3, 0.16, 0.6, 0.1, h.c)
    g.restore()
    curve(g, [[-0.16, -0.24], [-0.02, -0.18], [0, -0.3], [0.02, -0.18], [0.16, -0.24]])
    paint(g, null, h.pale, 0.022)
    line(g, h.pale, 0.02, [0, -0.12], [0, 0.12])
    disc(g, 0, -0.66, 0.19)
    g.save()
    g.clip()
    line(g, h.c, 0.045, [-0.25, -0.73], [0.25, -0.79])
    g.restore()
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
    rail: (l, a, b) => stem(l, [a[0], a[1] + 0.225], [b[0], b[1] + 0.225]),
    hub(g, h, _r, turn) {
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + Math.PI / 12; curve(g, [[Math.cos(a) * 0.42, Math.sin(a) * 0.42], [Math.cos(a - 0.2) * 0.7, Math.sin(a - 0.2) * 0.7], [Math.cos(a) * 0.98, Math.sin(a) * 0.98], [Math.cos(a + 0.2) * 0.7, Math.sin(a + 0.2) * 0.7]], true); paint(g, i % 2 ? h.c : h.b, h.ink, 0.03) }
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
      curve(g, [[WX - w, 1.06], [WX - 0.5, 0.96], [WX, 1], [WX + 0.5, 1.04], [WX + w, 0.94], [WX + w, 1.2], [WX + 0.5, 1.3], [WX, 1.26], [WX - 0.5, 1.22], [WX - w, 1.32]], true)
      paint(g, pal.white, pal.ink, 0.035)
      say(g, 'regnabo · regno · regnavi', WX, 1.13, 0.2, FRAKTUR, pal.red, l.flip)
    },
  },
)

/* ------------------------------------------------------------------ the woodblock */

/** The watermill at Onden: the wheel, and the race under it. */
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
    on(l) {
      const { g, pal } = l
      const t = l.clock
      // The race, which comes from nowhere much and is soon gone.
      const [x0, wide] = [WX - 1.44, 3.5]
      for (let r = 0; r < 2; r++) {
        const pts: Pt[] = []
        const deep = (i: number) => Math.sin((i / 24) * Math.PI) ** 0.7
        for (let i = 0; i <= 24; i++) pts.push([x0 + (i / 24) * wide, 1.42 - deep(i) * (0.3 - r * 0.15 - Math.sin(i * 0.8 - t * 3 + r * 2) * 0.04)])
        for (let i = 23; i > 0; i--) pts.push([x0 + (i / 24) * wide, 1.42 + deep(i) * 0.08])
        poly(g, pts)
        paint(g, r ? pal.sea : pal.pale, pal.ink, 0.03)
      }
      // The lines in it, as in the current that is the track there.
      for (const [y, ink, long, late] of [[1.36, pal.foam, 0.9, 0], [1.42, pal.pale, 0.6, 0.45]] as const) {
        const f = (t * 0.32 + late) % 1
        const pts: Pt[] = []
        for (let i = 0; i <= 12; i++) { const x = 0.5 + f * (wide - 1 - long) + (i / 12) * long; pts.push([x0 + x, y - Math.sin((x / wide) * Math.PI) * 0.02 + Math.sin(x * 5 - t * 3) * 0.015]) }
        curve(g, pts)
        paint(g, null, ink, 0.034 * Math.min(1, f * 6, (1 - f) * 6))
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
/** A canvas that is read back on every frame, and so is better kept off the graphics card. */
function slate(w: number, h: number): ReturnType<typeof makeCanvas> {
  const c = makeCanvas(w, h)
  c.getContext('2d', { willReadFrequently: true })
  return c
}
/** On a dark screen it has a light edge. */
const edge = (p: Pal) => (p.ground < '#8' ? p.lit : p.ink)
/** All of a dot is of one ink, or there is no dot. What is half one and half another is edge. */
function hard(s: G, w: number, h: number, p: Pal): void {
  const all = s.getImageData(0, 0, w, h)
  const d = all.data
  const inks = [edge(p), p.orange, p.yellow, p.pink, p.white, p.green, p.leaf].map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)))
  for (let i = 0; i < d.length; i += 4) {
    const on = d[i + 3] > 127
    if (on) d.set(inks.find((c) => c.every((v, j) => Math.abs(v - d[i + j]) < 4)) ?? inks[0], i)
    d[i + 3] = on ? 255 : 0
  }
  s.putImageData(all, 0, 0)
}
/** Anything, on a screen with twenty dots to a cell. */
function dots(l: Live, x: number, y: number, w: number, h: number, fn: (l: Live) => void): void {
  screen ??= slate(w * PX, h * PX)
  sheet ??= slate(w * PX * FINE, h * PX * FINE)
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
  hard(s, screen.width, screen.height, l.pal)
  const { g } = l
  g.save()
  g.imageSmoothingEnabled = false
  g.drawImage(screen as CanvasImageSource, 0, 0, w * PX, h * PX, x, y, w, h)
  g.restore()
}
const barrel = cannon((p) => ({ ink: edge(p), lw: 0.05, a: p.orange, b: p.yellow, c: p.pink, pale: p.white }), {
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
  line(l, A, B) {
    const { g, pal } = l
    const a = Math.atan2(B[1] - A[1], B[0] - A[0])
    const L = Math.hypot(B[0] - A[0], B[1] - A[1])
    // Two squares between one car and the next, which go with them: four seconds down with the full ones, and up again with the empty.
    const t = l.since((A[0] + 0.5) / V)
    frame(g, ...A, a, () => {
      for (const y of [-0.2, 0.2]) line(g, pal.line, 0.09, [0, y], [L, y])
      for (let i = -1; i < 5; i++) for (const [k, fill] of [[2 / 3, pal.red], [4 / 3, pal.yellow === pal.line ? pal.red : pal.yellow]] as const) {
        const s = t + i * 2 + k
        if (s >= 0 && s <= 4) rect(g, (s / 4) * L - 0.045, 0.155, 0.09, 0.09, fill)
        if (s >= 5 && s <= 9) rect(g, ((9 - s) / 4) * L - 0.045, -0.245, 0.09, 0.09, fill)
      }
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

/** In black, with white either side of it to show on the black squares, and cut off where the round end of the track is. */
function inked({ g, pal }: Live, ...pts: Pt[]): void {
  g.save()
  g.beginPath()
  g.rect(-0.5, -0.5, 3, 3)
  for (const [x, y] of [[-0.5, 0], [2.5, 2]]) {
    g.moveTo(x + 0.34, y)
    g.arc(x, y, 0.34, 0, TAU)
  }
  g.clip('evenodd')
  for (const [ink, lw] of [[pal.white, 0.1], [pal.black, 0.05]] as const) {
    curve(g, pts)
    paint(g, null, ink, lw)
  }
  g.restore()
}
const well = vortex((p) => ({ ink: p.black, lw: 0.035, a: p.black, b: p.white, c: p.white, pale: p.white }), {
  name: 'the well',
  rail: (l, a, b) => inked(l, [a[0], a[1] + BALL], [b[0] - 0.2, b[1] + BALL]),
  // Close under a ball all the way up to the rim.
  climb: (l) => inked(l, [-0.3, 0.2], [-0.2, 0.173], [-0.128, 0.101], [-0.05, -0.032], [0.02, -0.151]),
})
/** A point of the inside of it, but on the near side no further down than can be seen over the lip. */
function inside(far: number, a: number): Pt {
  const near = Math.sin(a)
  const r = Math.max(far, near > 0.17 ? 1.25 * (1 - (0.17 / near) ** (1 / 0.7)) : 0)
  return [1.1 + Math.cos(a) * r, -0.32 + 1.3 * (1 - Math.min(1, r / 1.25)) ** 1.7 + near * r * 0.3]
}
/** And of the outside, down to the spout. */
function outside(f: number, a: number): Pt {
  const r = 0.18 + 1.22 * (1 - f) ** 1.15
  return [1.1 + Math.cos(a) * r, -0.32 + 1.62 * f + Math.sin(a) * r * 0.314 * (1 - f)]
}
/** The board, going down it: the whole of it, or what of it is in front of a ball that has gone down into it. */
function funnel({ g, pal, clock }: Live, whole: boolean): void {
  const N = 20
  /** As much of a slice of it as there is between two angles. */
  const slice = (n: number, turn: number, from: number, to: number): [number, number] => {
    const a = ((((n + 1) / N) * TAU + clock * 0.35 + turn) % TAU) - TAU / N
    return [Math.max(from, a), Math.min(to, a + TAU / N)]
  }
  // The outside of it, in long stripes down to the spout.
  const fall = Array.from({ length: 19 }, (_, i) => i / 18)
  const side = (a: number, b: number) => [...fall.map((f) => outside(f, a)), ...fall.map((f) => outside(1 - f, b))]
  poly(g, [...side(Math.PI, 0), ...fall.map((f) => outside(0, f * Math.PI))])
  paint(g, pal.white, pal.black, 0.05)
  for (let n = 0; n < N; n += 2) {
    const [a, b] = slice(n, 0, 0, Math.PI)
    if (a >= b) continue
    poly(g, side(a, b))
    paint(g, pal.black)
  }
  // And down into it, as far as can be seen over the near side.
  g.save()
  oval(g, 1.1, -0.32, 1.4, 0.44)
  if (whole) paint(g, pal.white)
  g.clip()
  const edge = (r0: number, a0: number, r1: number, a1: number) => [0, 0.25, 0.5, 0.75].map((f) => inside(r0 + (r1 - r0) * f, a0 + (a1 - a0) * f))
  const R = [1.42, 1.14, 0.92, 0.72, 0.55, 0.4, 0.28, 0.17]
  for (let i = whole ? R.length - 2 : 1; i >= 0; i--) for (let n = 0; n < N; n++) {
    const [a, b] = whole ? slice(n, i * 0.05, -1, 7) : slice(n, i * 0.05, 0.9, Math.PI - 0.9)
    if (a >= b) continue
    poly(g, [...edge(R[i], a, R[i], b), ...edge(R[i], b, R[i + 1], b), ...edge(R[i + 1], b, R[i + 1], a), ...edge(R[i + 1], a, R[i], a)])
    paint(g, (n + i) % 2 ? pal.white : pal.black)
  }
  g.restore()
  g.beginPath()
  g.ellipse(1.1, -0.32, 1.4, 0.44, 0, 0, whole ? TAU : Math.PI)
  paint(g, null, pal.black, 0.05)
}
export const theWell: Contraption<any> = {
  ...well,
  draw(l, s) {
    const { g, pal } = l
    // White either side of the legs and the foot of it as well.
    for (const q of [-1, 1]) line(g, pal.white, 0.12, [1.1 + q * 1.22, -0.2], [1.1 + q * 0.8, 2.4])
    line(g, pal.white, 0.1, [0, 2.42], [2.2, 2.42])
    well.draw(l, s)
    funnel(l, true)
  },
  over(l, s) {
    const { g } = l
    // Not the left end of it: there they come in, over the rim. The cut is between two pixels, so as not to show.
    const { a, e } = g.getTransform()
    g.save()
    g.beginPath()
    g.rect((Math.round(a * 0.02 + e) - e) / a, -0.5, 2.6, 2)
    g.clip()
    funnel(l, false)
    g.restore()
    well.over!(l, s)
  },
}
