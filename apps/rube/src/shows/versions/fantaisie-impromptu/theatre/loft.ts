import type { Pt } from '../../../../parts'
import { BR, CORDS, DRUM, GRID, HOUSE, PEG, RUN, boltX, cordX, runY } from './geo'
import { tones, type Tones } from './look'
import { turns } from './drive'
import { LINE, TAU, at as set, box, curve, disc, frame, glide, lerp, line, mix, pin, poly, ring, rod, seen, settle, smooth, wash, type Pen } from './pen'
import { CUE } from './music'
import { DRUM_OUT, INTO_DRUM, INTO_DRUM2, KNOCKS, PEG_HITS, PEG_OUT, STOPS, drumTurns, sag } from './route'
import { belt } from './works'

/**
 * The loft. The thunder run is a real one's: a cannonball let go down long wooden troughs over the stage. What is new
 * is what it does on the way: fourteen cords come down through the three troughs with a paddle in each, and the ball,
 * going by, knocks a bolt of lightning down into the sky below it.
 */

const T = 0.3

/** How far paddle `i` of trough `run` is knocked over, 0 up. */
function paddle(run: number, i: number, t: number): number {
  let a = 0
  for (const k of KNOCKS) {
    if (k.run !== run || k.i !== i) continue
    const u = t - k.t
    if (u < -0.03 || u > 2.2) continue
    a = Math.max(a, smooth(u, -0.03, 0.05) * (1 - settle(t, k.t + 0.32, 1.4, 5)))
  }
  return a
}

export function drawLoft(b: Pen, t: number): void {
  if (!seen(b, -23, -33.5, 31, GRID.y0)) return
  const c = tones(t)
  // The line shaft under the tie-beam, that carries the drive from the lift's head wheel to the drum.
  const y = -32.35
  rod(b, -22.6, y, DRUM.x, y, 0.2, c.iron, c.ink)
  if (b.k > 9) {
    const f = frame(b)
    b.g.beginPath()
    for (let x = Math.ceil(Math.max(-22, f.x0) / 1.4) * 1.4; x < Math.min(DRUM.x, f.x1); x += 1.4) {
      const q = ((turns(t) * 2 + x * 0.13) % 1 + 1) % 1
      if (q < 0.5) {
        b.g.moveTo(x, y - 0.1 + q * 0.4)
        b.g.lineTo(x + 0.5, y - 0.1 + q * 0.4)
      }
    }
    wash(b, null, c.ink, 0.035)
  }
  for (const x of [-14.5, -5, 5, 14.5]) {
    rod(b, x, HOUSE.eave, x, y, 0.28, c.woodDark, c.ink)
    pin(b, x, y, 0.24, c.brass, c.ink)
  }
  drawCords(b, c, t)
  RUN.forEach((_, run) => drawTrough(b, c, run, t))
  drawPeg(b, c, t)
}

/** The fourteen cords, from their springs down through the floor. */
function drawCords(b: Pen, c: Tones, t: number): void {
  const ink = mix(c.ink, c.room, 0.2)
  for (let i = 0; i < CORDS; i++) {
    const x = cordX(i)
    const to = boltX(i)
    if (!seen(b, Math.min(x, to) - 0.6, -32.4, Math.max(x, to) + 0.6, GRID.y1)) continue
    let pull = 0
    for (let run = 0; run < 3; run++) pull = Math.max(pull, paddle(run, i, t))
    const top = -31.35
    // A spring at the head, that takes the bolt back up.
    const pts: Pt[] = []
    const L = 0.75 + 0.32 * pull
    for (let k = 0; k <= 8; k++) pts.push([x + (k === 0 || k === 8 ? 0 : k % 2 ? 0.17 : -0.17), top + (k / 8) * L])
    curve(b, pts, c.ink, 0.05)
    line(b, x, -32.3, x, top, c.ink, 0.05)
    if (to === x) {
      line(b, x, top + L, x, GRID.y1, ink, 0.045)
      continue
    }
    // Down to a sheave on the cap of the pier, along, and down again inside the picture.
    const s = Math.sign(to - x)
    const y = GRID.y0 - 0.62
    curve(b, [[x, top + L], [x, y], [x + s * 0.24, y + 0.24], [to - s * 0.24, y - 0.24], [to, y], [to, GRID.y1]], ink, 0.045)
    pin(b, x + s * 0.24, y, 0.24, c.brass, c.ink)
    pin(b, to - s * 0.24, y, 0.24, c.brass, c.ink)
  }
}

function drawTrough(b: Pen, c: Tones, run: number, t: number): void {
  const { from, to } = RUN[run]
  const lo = Math.min(from[0], to[0]) - (run === 1 ? 0.55 : 0.7)
  const hi = Math.max(from[0], to[0]) + (run === 2 ? 0.7 : 0.55)
  if (!seen(b, lo - 1, Math.min(from[1], to[1]) - 1.2, hi + 1, Math.max(from[1], to[1]) + 1.2)) return
  const y = (x: number) => runY(run, x) + BR
  // The hangers, each between two cords, and none in the way of the lift.
  for (const x of [-16.2, -8.1, -2.75, 8.1, 16.2]) rod(b, x, y(x) + 0.1, x, run === 0 ? HOUSE.eave : runY(run - 1, x) + BR + T, 0.13, c.woodDark, c.ink, LINE * 0.8)
  // The paddles, on their pins under the floor of it: the ball lays them over the way it is going.
  for (let i = 0; i < CORDS; i++) {
    const x = cordX(i)
    if (run === 2 && Math.abs(x - PEG.x) < 1.2) continue
    const a = paddle(run, i, t) * (run === 1 ? -1 : 1) * 1.45
    set(b, x, y(x) + 0.05, a, () => poly(b, [[-0.07, 0], [-0.1, -0.62], [0.1, -0.62], [0.07, 0]], c.brass, c.ink, 0.04))
  }
  const board = (x0: number, x1: number) => {
    poly(b, [[x0, y(x0)], [x1, y(x1)], [x1, y(x1) + T], [x0, y(x0) + T]], c.wood, c.ink)
    line(b, x0, y(x0) + T * 0.55, x1, y(x1) + T * 0.55, mix(c.wood, c.ink, 0.35), 0.025)
  }
  if (run === 2) {
    board(lo, PEG.x0)
    board(PEG.x1, hi)
  } else board(lo, hi)
  // The board at its end, that it fetches up against.
  const stop = run === 1 ? lo : hi
  const jar = STOPS.reduce((a, s) => (s.run === run ? a + ring(t, s.t, 0.2, 5, 9) : a), 0) * (run === 1 ? -1 : 1)
  if (run !== 2) set(b, stop, y(stop) + T, jar, () => box(b, -0.14, -1.05 - T, 0.14, 0, c.woodDark, c.ink))
}
/** The near side of each trough: a low lip in front of the ball. */
export function drawTroughFront(b: Pen, t: number): void {
  if (!seen(b, -23, -32, 24, GRID.y0)) return
  const c = tones(t)
  RUN.forEach(({ from, to }, run) => {
    const lo = Math.min(from[0], to[0]) - (run === 1 ? 0.4 : 0.7)
    const hi = Math.max(from[0], to[0]) + (run === 2 ? 0.7 : 0.4)
    const y = (x: number) => runY(run, x) + BR
    const lip = (x0: number, x1: number) => poly(b, [[x0, y(x0) - 0.2], [x1, y(x1) - 0.2], [x1, y(x1) + 0.08], [x0, y(x0) + 0.08]], mix(c.wood, c.cream, 0.22), c.ink)
    if (run === 2) {
      lip(lo, PEG.x0)
      lip(PEG.x1, hi)
    } else lip(lo, hi)
  })
}

/** The board under the third trough's middle, and the peg that holds it: worked loose a little on every note, till it goes. */
function drawPeg(b: Pen, c: Tones, t: number): void {
  if (!seen(b, PEG.x - 3, -25, PEG.x + 3, GRID.y0)) return
  const y = runY(2, PEG.x) + BR
  const open = t < PEG_OUT ? 0 : 1.5 * settle(t, PEG_OUT - 0.02, 1.1, 3.2)
  const n = PEG_HITS.filter((h) => h <= t).length
  const last = n ? t - PEG_HITS[n - 1] : 9
  const out = t < CUE.presto ? 0 : (n / PEG_HITS.length) * 0.62 + 0.1 * Math.exp(-last * 16) * Math.sin(last * 60)
  const shake = t < CUE.presto ? 0 : 0.035 * Math.exp(-last * 9) * Math.sin(last * 50)
  // It is hinged at its left end, and lets down.
  set(b, PEG.x0, y + T / 2, open + shake, () => {
    box(b, 0, -T / 2, PEG.x1 - PEG.x0, T / 2, c.woodDark, c.ink)
    for (const x of [0.45, 1.65]) line(b, x, -T / 2, x, T / 2, c.ink, 0.05)
  })
  pin(b, PEG.x0, y + T / 2, 0.15, c.brass, c.ink)
  // The peg, in its bracket on the other side.
  box(b, PEG.x1, y + 0.02, PEG.x1 + 0.95, y + T + 0.42, c.iron, c.ink)
  const fall = t < PEG_OUT ? 0 : 0.5 * 26 * (t - PEG_OUT) ** 2
  if (fall < 12) set(b, PEG.x1 - 0.42 + out + (fall ? 0.5 : 0), y + T + 0.13 + fall, fall * 0.6, () => {
    box(b, 0, -0.11, 1.35, 0.11, c.brass, c.ink, 0.045)
    box(b, 1.35, -0.2, 1.58, 0.2, c.brass, c.ink, 0.045)
  })
}

/* ------------------------------------------------------------------ the wind */

/** How far out the drum's two hangers are, left and right. */
const YOKE = { [-1]: -4.15, 1: 4.55 } as const
/** Where the canvas begins, round from the right: a little short of the top. */
const CANVAS = { from: -Math.PI * 0.6 }
/** A place on the canvas, `q` round from the right, `out` further than it lies at rest. */
const canvasAt = (y: number, q: number, out = 0): Pt => [DRUM.x + Math.cos(q) * (DRUM.r + 0.31 + out), y + Math.sin(q) * (DRUM.r + 0.31 + out)]
const running = (t: number): number => Math.max(...[[INTO_DRUM, DRUM_OUT[0]], [INTO_DRUM2, DRUM_OUT[1]]].map(([a, e]) => smooth(t, a, a + 0.4) * (1 - glide(t, e, e + 3))))

/** The wind drum's far side: hoops, slats, and the pulley over it. The ball's weight tightens its belt. */
export function drawDrum(b: Pen, t: number): void {
  const { x, r } = DRUM
  const y = DRUM.y + sag(t)
  if (!seen(b, x - 6, -33.5, x + 6, -19)) return
  const c = tones(t)
  const a = -drumTurns(t) * TAU
  // It hangs in a yoke, on springs: the left one close in, clear of the end of the first trough.
  belt(b, x, -32.35, 0.55, x, y, 0.9, -drumTurns(t) * TAU * 0.9, c.woodDark, c.ink, false, 0.32 * (1 - running(t)))
  for (const s of [-1, 1] as const) {
    const px = x + YOKE[s]
    const pts: Pt[] = []
    const top = HOUSE.eave + 0.1
    pts.push([px, top])
    const L = 2.6
    for (let k = 0; k <= 12; k++) pts.push([px + (k === 0 || k === 12 ? 0 : k % 2 ? 0.24 : -0.24), top + 0.4 + (k / 12) * (L + sag(t))])
    curve(b, pts, c.ink, 0.07)
    rod(b, px, top + 0.4 + L + sag(t), px, y, 0.24, c.woodDark, c.ink)
    rod(b, px, y, x, y, 0.24, c.woodDark, c.ink)
  }
  // The cord that holds the canvas's near end to the yoke, over the mouth.
  const [tx, ty] = canvasAt(y, CANVAS.from)
  line(b, x + YOKE[-1], y - 5.1, tx, ty, c.ink, 0.06)
  disc(b, x, y, r - 0.12, mix(c.room, c.ink, 0.17), c.ink)
  for (let i = 0; i < 6; i++) {
    const q = a + (i * TAU) / 6
    rod(b, x, y, x + Math.cos(q) * (r - 0.2), y + Math.sin(q) * (r - 0.2), 0.24, c.woodDark, c.ink, LINE * 0.8)
  }
  pin(b, x, y, 0.42, c.brass, c.ink)
}
/** The slats and the near hoop, in front of nothing but the ball's edge; and the canvas that they beat. */
export function drawDrumFront(b: Pen, t: number): void {
  const { x, r, slats } = DRUM
  const y = DRUM.y + sag(t)
  if (!seen(b, x - 6, -33.5, x + 6, -19)) return
  const c = tones(t)
  const a = -drumTurns(t) * TAU
  // Slats, end on. One is hinged, and lets the ball out at the bottom.
  const open = Math.max(0, 1 - Math.abs(t - DRUM_OUT[0] - 0.12) / 0.3)
  for (let i = 0; i < slats; i++) {
    const q = a + (i * TAU) / slats
    set(b, x, y, q, () => box(b, r - 0.16, -0.26, r + 0.2, 0.26, i % 4 ? c.wood : c.brass, c.ink, 0.045))
  }
  b.g.beginPath()
  const gap = 0.24 * open
  b.g.arc(x, y, r - 0.08, Math.PI / 2 + gap, Math.PI / 2 - gap + TAU)
  wash(b, null, c.ink, 0.28)
  wash(b, null, mix(c.wood, c.cream, 0.15), 0.19)
  // The canvas: over the top and down the far side, tied at the near end, held down by a weight at the other, and lifted
  // by every slat that goes under it. The near side is the drum's mouth: the ball comes in there and goes out there.
  const w = running(t)
  const pts: Pt[] = []
  for (let k = 0; k <= 64; k++) {
    const q = lerp(CANVAS.from, 0.05, k / 64)
    pts.push(canvasAt(y, q, 0.07 * w * (0.5 + 0.5 * Math.cos((q - a) * slats))))
  }
  // The drum drags at it, and the weight is drawn up.
  const foot = y + 1.9 - 0.45 * w
  pts.push([x + r + 0.32, foot])
  curve(b, pts, c.ink, 0.24)
  curve(b, pts, c.cream, 0.15)
  const [tx, ty] = pts[0]
  set(b, tx, ty, CANVAS.from, () => box(b, -0.2, -0.13, 0.24, 0.13, c.woodDark, c.ink))
  box(b, x + r + 0.02, foot, x + r + 0.62, foot + 1.1, mix(c.iron, c.ink, 0.25), c.ink)
}
