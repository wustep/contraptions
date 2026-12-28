import { type G, type Pt } from '../../kit'

/**
 * The name in block capitals, cut from paper: one weight, flat ends, no curve that a pair of scissors would mind. Every
 * letter is a few solid shapes laid over one another, a capital's height high, so it can be filled, or cut out of a
 * sheet, or stood on, at any size.
 */

export const PAPER = '#f4ecdb'
export const INK = '#11142a'
export const NAME = ['BLUE BALL', 'MULTIVERSE'] as const

/** The weight of a stroke. */
const T = 0.245
const A = T / 2
/** Across the way it is a little less, so that it looks the same. */
const F = 0.21
const B = F / 2
const Q = Math.PI / 2

const box = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
/** A stroke that keeps its width across, from the top to the foot. */
const slant = (x0: number, x1: number, w: number, y0 = 0, y1 = 1): Pt[] => [[x0, y0], [x0 + w, y0], [x1 + w, y1], [x1, y1]]
/** A band along a smooth line. */
function band(line: Pt[], w = T): Pt[] {
  const side = (s: number) => line.map(([x, y], i): Pt => {
    const a = line[Math.max(0, i - 1)]
    const b = line[Math.min(line.length - 1, i + 1)]
    const d = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [x - ((b[1] - a[1]) / d) * s, y + ((b[0] - a[0]) / d) * s]
  })
  return [...side(-w / 2), ...side(w / 2).reverse()]
}
const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 28): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] })
/** A bowl on a stem: out along the top, round, and back. */
const bowl = (y0: number, y1: number, x: number): Pt[] => {
  const r = (y1 - y0) / 2 - B
  return band([[A, y0 + B], ...arc(x, (y0 + y1) / 2, 0.72 - A - 0.37, r, -Q, Q), [A, y1 - B]], F)
}

const GLYPHS: Record<string, { w: number; shapes: Pt[][] }> = {
  B: { w: 0.72, shapes: [box(0, 0, T, 1), bowl(0, 0.6, 0.35), bowl(0.4, 1, 0.37)] },
  L: { w: 0.56, shapes: [box(0, 0, T, 1), box(0, 1 - F, 0.56, F)] },
  U: { w: 0.76, shapes: [band([[A, 0], [A, 0.38], ...arc(0.38, 0.62, 0.38 - A, 0.38 - A, Math.PI, 0), [0.76 - A, 0.38], [0.76 - A, 0]])] },
  E: { w: 0.59, shapes: [box(0, 0, T, 1), box(0, 0, 0.59, F), box(0, 0.5 - F / 2, 0.53, F), box(0, 1 - F, 0.59, F)] },
  A: { w: 0.88, shapes: [slant(0.31, 0, 0.26), slant(0.31, 0.62, 0.26), box(0.18, 0.63, 0.52, 0.18)] },
  M: { w: 0.98, shapes: [box(0, 0, T, 1), box(0.98 - T, 0, T, 1), slant(0, 0.36, 0.26, 0, 0.76), slant(0.72, 0.36, 0.26, 0, 0.76)] },
  T: { w: 0.7, shapes: [box(0, 0, 0.7, F), box(0.35 - A, 0, T, 1)] },
  I: { w: T, shapes: [box(0, 0, T, 1)] },
  V: { w: 0.86, shapes: [slant(0, 0.3, 0.26), slant(0.6, 0.3, 0.26)] },
  R: { w: 0.75, shapes: [box(0, 0, T, 1), bowl(0, 0.64, 0.38), slant(0.27, 0.48, 0.27, 0.5, 1)] },
  S: { w: 0.68, shapes: [band([...arc(0.34, 0.25 + B / 2, 0.34 - A, 0.25 - B / 2, -0.3, -Q * 3, 40), ...arc(0.34, 0.75 - B / 2, 0.34 - A, 0.25 - B / 2, -Q, Q * 2 - 0.3, 40)], (T + F) / 2)] },
}
/** The space between letters, and between words. */
const GAP = 0.075
const SPACE = 0.34
/** Pairs that would look further apart than they are. */
const KERN: Record<string, number> = { AL: -0.01, LT: -0.13, IV: -0.02, VE: -0.05, RS: -0.02, LU: 0.01 }

export interface Letter { c: string; x: number; w: number; path: Path2D }

/** A line of the name, one high: its letters where they stand, and how long it is. */
export function set(text: string): { w: number; letters: Letter[] } {
  const letters: Letter[] = []
  let x = 0
  ;[...text].forEach((c, i) => {
    if (c === ' ') {
      x += SPACE - GAP
      return
    }
    const { w, shapes } = GLYPHS[c]
    const path = new Path2D()
    for (const s of shapes) {
      // All wound one way, so that where two overlap is still inside.
      const turn = s.reduce((a, [px, py], n) => { const [qx, qy] = s[(n + 1) % s.length]; return a + px * qy - qx * py }, 0)
      const way = turn > 0 ? s : [...s].reverse()
      way.forEach(([px, py], n) => (n ? path.lineTo(px + x, py) : path.moveTo(px + x, py)))
      path.closePath()
    }
    letters.push({ c, x, w, path })
    x += w + GAP + (KERN[c + (text[i + 1] ?? '')] ?? 0)
  })
  return { w: x - GAP, letters }
}

/** Draw a set line with its top left at a point, `h` high. */
export function write(g: G, letters: Letter[], x: number, y: number, h: number, fill: string): void {
  g.save()
  g.translate(x, y)
  g.scale(h, h)
  g.fillStyle = fill
  for (const l of letters) g.fill(l.path)
  g.restore()
}
