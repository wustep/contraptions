import { makeRng } from '../../../../src/core/rng'
import { PICTURE, type RealmId } from './atlas'
import { ctxOf, curve, disc, glass, line, makeCanvas, paint, poly, rect, type G, type Pal, type Pt, type Rng } from './kit'
import { REALMS } from './realms'

/**
 * The name of the place, one letter to a universe. There are eighteen letters in it and eighteen panels in the picture
 * it began as, so each letter is a small panel in that hand; and a ball goes through them, and is another ball in each.
 */

const LINES = ['BLUE BALL', 'MULTIVERSE']
const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 14): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as Pt })
const Q = Math.PI / 2
/** The bones of the letters, in a panel one across. */
export const BONES: Record<string, Pt[][]> = {
  B: [[[0.31, 0.82], [0.31, 0.18], [0.48, 0.18], ...arc(0.49, 0.335, 0.17, 0.155, -Q, Q), [0.31, 0.49]], [[0.49, 0.49], ...arc(0.51, 0.655, 0.2, 0.165, -Q, Q), [0.31, 0.82]]],
  L: [[[0.33, 0.18], [0.33, 0.82], [0.72, 0.82]]],
  U: [[[0.27, 0.18], [0.27, 0.58], ...arc(0.5, 0.59, 0.23, 0.23, Math.PI, 0), [0.73, 0.18]]],
  E: [[[0.71, 0.18], [0.31, 0.18], [0.31, 0.82], [0.71, 0.82]], [[0.31, 0.5], [0.64, 0.5]]],
  A: [[[0.22, 0.82], [0.5, 0.18], [0.78, 0.82]], [[0.33, 0.61], [0.67, 0.61]]],
  M: [[[0.2, 0.82], [0.2, 0.18], [0.5, 0.62], [0.8, 0.18], [0.8, 0.82]]],
  T: [[[0.22, 0.18], [0.78, 0.18]], [[0.5, 0.18], [0.5, 0.82]]],
  I: [[[0.5, 0.18], [0.5, 0.82]]],
  V: [[[0.22, 0.18], [0.5, 0.82], [0.78, 0.18]]],
  R: [[[0.3, 0.82], [0.3, 0.18], [0.49, 0.18], ...arc(0.5, 0.345, 0.19, 0.165, -Q, Q), [0.3, 0.51]], [[0.47, 0.51], [0.74, 0.82]]],
  S: [[...arc(0.5, 0.345, 0.2, 0.165, -0.35, -Q * 3, 18), ...arc(0.5, 0.655, 0.21, 0.165, -Q, Q * 1.75, 18)]],
}
/** Points along the bones, `step` apart, with the way they go. */
export function walk(bones: Pt[][], step: number, fn: (x: number, y: number, a: number, n: number) => void): void {
  let n = 0
  for (const b of bones) {
    let left = 0
    for (let i = 1; i < b.length; i++) {
      const [x0, y0] = b[i - 1]
      const [x1, y1] = b[i]
      const d = Math.hypot(x1 - x0, y1 - y0)
      const a = Math.atan2(y1 - y0, x1 - x0)
      for (; left <= d; left += step) fn(x0 + ((x1 - x0) * left) / d, y0 + ((y1 - y0) * left) / d, a, n++)
      left -= d
    }
  }
}
export function ink(g: G, bones: Pt[][], c: string, w: number, join: CanvasLineJoin = 'round', cap: CanvasLineCap = 'round'): void {
  g.lineJoin = join
  g.lineCap = cap
  for (const b of bones) line(g, c, w, ...b)
}
const shifted = (g: G, x: number, y: number, fn: () => void) => { g.save(); g.translate(x, y); fn(); g.restore() }

/** How each hand writes. The ground is there already. */
export const HANDS: Partial<Record<RealmId, (g: G, b: Pt[][], p: Pal, rng: Rng) => void>> = {
  cave(g, b, p, rng) {
    for (let i = 0; i < 3; i++) walk(b, 0.02, (x, y) => { disc(g, x + rng.range(-0.05, 0.05), y + rng.range(-0.05, 0.05), rng.range(0.02, 0.05)); paint(g, rng.pick([p.red, p.dark, p.red])) })
  },
  nile(g, b, p) {
    ink(g, b, p.ink, 0.25, 'miter', 'butt')
    ink(g, b, p.white, 0.19, 'miter', 'butt')
    walk(b, 0.11, (x, y, a, n) => shifted(g, x, y, () => { g.rotate(a); rect(g, -0.035, -0.095, 0.07, 0.19, [p.red, p.gold, p.green][n % 3]) }))
  },
  attic(g, b, p) {
    ink(g, b, p.ink, 0.23, 'miter', 'butt')
    walk(b, 0.1, (x, y, a) => shifted(g, x, y, () => { g.rotate(a); line(g, p.ground, 0.022, [-0.03, -0.06], [0.03, 0], [-0.03, 0.06]) }))
  },
  codex(g, b, p) {
    ink(g, b, p.ink, 0.17)
    ink(g, b, p.green, 0.12)
    walk(b, 0.13, (x, y, a, n) => shifted(g, x, y, () => { g.rotate(a + (n % 2 ? 1.1 : -1.1)); curve(g, [[0.05, 0], [0.11, -0.045], [0.19, 0], [0.11, 0.045]], true); paint(g, n % 3 ? p.green : p.red, p.ink, 0.018) }))
  },
  vinci(g, b, p) {
    ink(g, b, p.ink, 0.21)
    ink(g, b, p.ground, 0.17)
    walk(b, 0.034, (x, y) => line(g, p.ink, 0.011, [x - 0.02, y + 0.075], [x + 0.055, y - 0.04]))
  },
  ukiyo(g, b, p) {
    ink(g, b, p.ink, 0.25)
    ink(g, b, p.sea, 0.2)
    ink(g, b, p.foam, 0.1)
    ink(g, b, p.sea, 0.06)
    for (const s of b) for (const e of [s[0], s[s.length - 1]]) for (const [x, y] of [[-0.05, 0], [0.05, 0.01], [0, -0.05]]) { disc(g, e[0] + x, e[1] + y, 0.06); paint(g, p.foam, p.ink, 0.016) }
  },
  arcade(g, b, p) {
    const q = 1 / 11
    const on = new Set<string>()
    walk(b, 0.02, (x, y) => { on.add(`${Math.floor(x / q)},${Math.floor(y / q)}`); on.add(`${Math.floor(x / q) + 1},${Math.floor(y / q)}`) })
    for (const [d, c] of [[1, p.pink], [0, p.yellow]] as const) for (const k of on) { const [x, y] = k.split(',').map(Number); rect(g, x * q + d * q * 0.6, y * q + d * q * 0.6, q + 0.004, q + 0.004, c) }
  },
  pop(g, b, p) {
    for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { disc(g, (x + (y % 2) / 2) / 11, y / 11, 0.024); paint(g, p.red) }
    shifted(g, 0.05, 0.05, () => ink(g, b, p.ink, 0.27, 'miter', 'square'))
    ink(g, b, p.ink, 0.27, 'miter', 'square')
    ink(g, b, p.red, 0.17, 'miter', 'square')
  },
  mobile(g, b, p) {
    shifted(g, 0.06, 0.08, () => ink(g, b, 'rgba(40,50,46,0.24)', 0.05))
    ink(g, b, p.wire, 0.05)
    for (const [x, y, c] of [[0.2, 0.82, p.red], [0.5, 0.62, p.yellow], [0.8, 0.82, p.black]] as const) { curve(g, [[x, y - 0.07], [x - 0.09, y + 0.02], [x, y + 0.1], [x + 0.09, y]], true); paint(g, c) }
  },
  stijl(g, _b, p) {
    rect(g, 0.31, 0, 0.38, 0.62, p.yellow)
    rect(g, 0.76, 0.4, 0.24, 0.6, p.red)
    ink(g, [[[0.25, 0.1], [0.25, 0.75], [0.75, 0.75], [0.75, 0.1]]], p.line, 0.15, 'miter', 'butt')
  },
  bauhaus(g, _b, p) {
    rect(g, 0.26, 0.16, 0.2, 0.68, p.ink)
    g.beginPath()
    g.moveTo(0.46, 0.84)
    g.arc(0.46, 0.84, 0.3, -Q, 0)
    g.closePath()
    paint(g, p.red)
    disc(g, 0.68, 0.32, 0.1)
    paint(g, p.ochre)
  },
  seurat(g, b, p, rng) {
    for (let i = 0; i < 420; i++) { disc(g, rng.next(), rng.next(), rng.range(0.014, 0.026)); paint(g, rng.pick([p.sun, p.lawn, p.shade, p.sun])) }
    for (let i = 0; i < 3; i++) walk(b, 0.018, (x, y) => { disc(g, x + (rng.next() + rng.next() - 1) * 0.09, y + (rng.next() + rng.next() - 1) * 0.09, rng.range(0.016, 0.028)); paint(g, rng.pick(['#53294f', '#cf4a34', '#7a2f55', '#3b1d43', '#e2683f'])) })
  },
  haring(g, _b, p) {
    // Somebody standing up straight, for once.
    const body: Pt[][] = [[[0.5, 0.42], [0.5, 0.6]], [[0.43, 0.62], [0.41, 0.86]], [[0.57, 0.62], [0.59, 0.86]], [[0.42, 0.44], [0.38, 0.6]], [[0.58, 0.44], [0.62, 0.6]]]
    for (const [c, w] of [[p.ink, 0.21], [p.a, 0.12]] as const) { ink(g, body, c, w); disc(g, 0.5, 0.24, w * 0.5 + 0.045); paint(g, c) }
    for (const s of [-1, 1]) for (const y of [0.16, 0.34, 0.52]) line(g, p.ink, 0.045, [0.5 + s * 0.26, y], [0.5 + s * 0.38, y - 0.04])
  },
  op(g, b, p) {
    const q = 0.125
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) & 1) rect(g, x * q, y * q, q + 0.002, q + 0.002, p.black)
    ink(g, b, p.black, 0.3, 'miter', 'butt')
    ink(g, b, p.white, 0.24, 'miter', 'butt')
    walk(b, 0.075, (x, y) => rect(g, x - 0.12, y - 0.018, 0.24, 0.036, p.black))
  },
  matisse(g, b, p, rng) {
    rect(g, 0, 0, 1, 1, p.pink)
    poly(g, [[0.05, 0.04], [0.96, 0.08], [0.93, 0.95], [0.08, 0.97]])
    paint(g, p.yellow)
    shifted(g, 0.018, 0.024, () => ink(g, b, 'rgba(30,20,20,0.25)', 0.2, 'round', 'round'))
    ink(g, b, p.green, 0.19)
    walk(b, 0.17, (x, y) => { disc(g, x + rng.range(-0.05, 0.05), y + rng.range(-0.05, 0.05), 0.075); paint(g, p.green) })
  },
  agit(g, b, p) {
    poly(g, [[0, 1], [0, 0.6], [1, 0.12], [1, 1]])
    paint(g, p.red)
    shifted(g, 0.5, 0.5, () => { g.transform(1, 0, -0.16, 1, 0, 0); g.translate(-0.5, -0.5); ink(g, b, p.ink, 0.23, 'miter', 'butt') })
  },
  klimt(g, b, p, rng) {
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { g.globalAlpha = rng.range(0, 0.4); rect(g, x / 5, y / 5, 0.21, 0.21, rng.pick([p.lit, p.umber])) }
    g.globalAlpha = 1
    ink(g, b, p.umber, 0.21)
    ink(g, b, p.gold, 0.14)
    shifted(g, -0.02, -0.025, () => ink(g, b, p.lit, 0.035))
    for (const [x, y] of [[0.2, 0.62], [0.8, 0.42]]) { disc(g, x, y, 0.07); paint(g, p.rust, p.umber, 0.02); disc(g, x, y, 0.03); paint(g, p.lit) }
  },
  gogh(g, b, p, rng) {
    g.lineCap = 'round'
    for (let i = 0; i < 190; i++) { const x = rng.next(); const y = rng.next(); const a = Math.atan2(y - 0.5, x - 0.5) + Q; line(g, rng.pick([p.teal, p.mid, p.dark, p.green]), 0.045, [x, y], [x + Math.cos(a) * 0.14, y + Math.sin(a) * 0.14]) }
    for (let i = 0; i < 3; i++) walk(b, 0.03, (x, y, a) => { const o = rng.range(-0.06, 0.06); line(g, rng.pick([p.yellow, p.lemon, p.orange, p.yellow]), 0.045, [x - Math.sin(a) * o, y + Math.cos(a) * o], [x - Math.sin(a) * o + Math.cos(a) * 0.09, y + Math.cos(a) * o + Math.sin(a) * 0.09]) })
  },
}

interface Tile { id: RealmId; x: number; y: number; letter: string }
const TILES: Tile[] = LINES.flatMap((word, y) => [...word].map((letter, x) => ({ letter, x, y }))).filter((t) => t.letter !== ' ').map((t, n) => ({ ...t, id: PICTURE[n] }))
/** The gap between two panels, as a part of one. */
const GAP = 0.07
const ACROSS = LINES[1].length
export const RATIO = (ACROSS + (ACROSS - 1) * GAP) / (2 + GAP)

/** Seconds from one ball coming in to the next. */
const ROUND = 7
/** How large the ball is, in panels. */
const R = 0.25
/** How near the ball must be to a letter's middle, in panels, for the letter to answer it. */
const REACH = 1.05

export class Title {
  readonly canvas: HTMLCanvasElement
  private g: G
  private still: OffscreenCanvas | HTMLCanvasElement | null = null
  private at = 0
  /** Drawn at least this wide, while it is being shown larger than it is laid out. */
  least = 0
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.g = canvas.getContext('2d')!
  }

  /** Drawn at the size it is shown at; `t` is seconds since the first ball came in, or null for no ball. */
  draw(t: number | null): void {
    const dpr = Math.min(3, window.devicePixelRatio || 1)
    const w = Math.round(Math.max(this.canvas.clientWidth, this.least) * dpr)
    if (!this.canvas.clientWidth) return
    const h = Math.round(w / RATIO)
    const px = w / (ACROSS + (ACROSS - 1) * GAP)
    if (this.at !== w || !this.still) {
      this.at = w
      this.canvas.width = w
      this.canvas.height = h
      this.still = makeCanvas(w, h)
      const s = ctxOf(this.still)
      for (const tile of TILES) {
        s.save()
        this.enter(s, tile, px)
        const { pals } = REALMS[tile.id]
        rect(s, 0, 0, 1, 1, pals[0].ground)
        HANDS[tile.id]!(s, BONES[tile.letter], pals[0], makeRng(`title:${tile.id}`))
        s.restore()
      }
    }
    const { g } = this
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, w, h)
    g.drawImage(this.still as CanvasImageSource, 0, 0)
    if (t === null) return
    // Along the top line, off the end of it, and back along the other.
    const s = ((t % ROUND) + ROUND) % ROUND
    const v = 6.6
    const end = LINES[0].length + 0.3
    let x = -0.4 + s * v
    let y = 0.5
    let roll = (x + 0.4) / R
    // Over the space between the words, in a hop.
    const over = (x - 3.6) / 1.8
    if (over > 0 && over < 1) y -= Math.sin(over * Math.PI) * 0.16
    if (x > end) {
      const f = (x - end) / 0.95
      const drop = Math.min(1, f)
      if (f < 1) {
        x = end + f * 0.24
        y = 0.5 + (1 + GAP) * drop * drop
      } else {
        x = end + 0.24 - (f - 1) * 0.95
        y = 1.5 + GAP
      }
      roll = f < 1 ? roll : (x - 20) / R
    }
    if (x < -0.6) return
    const p = 1 + GAP
    // Each letter answers the ball as it goes by: it swells and hops, and a light comes over it and goes again.
    for (const tile of TILES) {
      const dx = x - (tile.x + 0.5)
      const dy = y - (tile.y * p + 0.5)
      const near = 1 - Math.min(1, Math.hypot(dx, dy) / REACH)
      if (near <= 0) continue
      const e = near * near * (3 - 2 * near)
      const sx = tile.x * p * px
      const sy = tile.y * p * px
      g.save()
      g.clearRect(sx, sy, px, px)
      g.translate(sx + px / 2, sy + px / 2 - e * px * 0.07)
      g.scale(1 + 0.14 * e, 1 + 0.14 * e)
      g.drawImage(this.still as CanvasImageSource, sx, sy, px, px, -px / 2, -px / 2, px, px)
      g.globalAlpha = 0.3 * e
      g.fillStyle = '#ffffff'
      g.fillRect(-px / 2, -px / 2, px, px)
      g.restore()
    }
    // The gaps are the walls: in each panel the ball is that panel's.
    glassInGap(g, px, x, y, roll)
    for (const tile of TILES) {
      const cx = x - tile.x
      const cy = y - tile.y * p
      if (cx < -R || cx > 1 + R || cy < -R || cy > 1 + R) continue
      const { ball, pals } = REALMS[tile.id]
      g.save()
      this.enter(g, tile, px)
      ball(g, { x: cx, y: cy, r: R, spin: roll, stretch: 1, angle: 0 }, pals[0])
      g.restore()
    }
  }

  private enter(g: G, tile: Tile, px: number): void {
    g.setTransform(px, 0, 0, px, tile.x * (1 + GAP) * px, tile.y * (1 + GAP) * px)
    g.beginPath()
    g.rect(0, 0, 1, 1)
    g.clip()
  }
}

/** Where there is no panel it is only a ball. */
function glassInGap(g: G, px: number, x: number, y: number, spin: number): void {
  for (const gap of [LINES[0].indexOf(' '), LINES[0].length]) {
    if (Math.abs(x - gap - 0.5) > 0.5 + R || y > 1 + GAP + R) continue
    g.save()
    g.setTransform(px, 0, 0, px, gap * (1 + GAP) * px, 0)
    g.beginPath()
    g.rect(0, 0, 1, 1 + GAP * 0.5)
    g.clip()
    glass(g, { x: x - gap, y, r: R, spin, stretch: 1, angle: 0 })
    g.restore()
  }
}

