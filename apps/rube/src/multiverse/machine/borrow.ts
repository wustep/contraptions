import type { Rng } from '../../../../../src/core/rng'
import type { Theme } from '../../../../../src/core/themes'
import type { Piece, Placement, Pt, Seg } from '../../parts'
import { BLUE, Path, V, contraption, curve, paint, type Contraption, type G, type Live, type Pal } from '../kit'
import { Pen } from './pen'

/**
 * A piece of Machine, let into the multiverse as it is.
 *
 * Machine has one ball and a piece plays once for it; here there is a ball every two seconds, for good. So only the
 * pieces that have done with one ball before the next one comes can be borrowed (they were timed: forty-odd of the
 * hundred and fifty), and what is drawn is always the newest ball's pass. A piece is drawn half as large again as its
 * cell, which makes its ball the size of the ones here, and its rail is run on to the edge of the next cell.
 */
export const S = 1.5
/** What a piece is drawn at, in pixels a cell, before it is scaled: any number, so long as it is a sensible one. */
const K = 100

export interface Loan {
  /** Where its exit is, in its own cells, and which way the ball leaves. */
  exit: [number, number]
  dir?: 1 | -1
  /** When its first part moves, in its own seconds: the moment the last ball's pass is let go of. */
  from?: number
  /** How fast it is played. */
  rate?: number
  weight?: number
  /** What colour it is, where it matters: otherwise whichever comes. */
  hue?: (theme: Theme) => string
  /** Plain rail before it, in cells here; what is left over goes after. */
  lead?: number
  /** Cells wide it is made up to. */
  wide?: number
  /** Cells it draws in without saying so. */
  room?: Pt[]
  /** And those it only leans over. */
  leans?: Pt[]
  /** And those that just the tip of it reaches. */
  tips?: Pt[]
}

const pens = new WeakMap<object, Pen>()
export function penFor(g: G): Pen {
  let p = pens.get(g)
  if (!p) pens.set(g, (p = new Pen(g)))
  return p
}

export const themeOf = (pal: Pal): Theme => ({ name: 'here', label: 'Here', bg: pal.ground, ink: pal.ink, colors: [pal.a, pal.b, pal.c, pal.d, pal.e], weight: Number(pal.lw ?? 1) })

function placed(piece: Piece<any>, rng: Rng, theme: Theme, loan: Loan): Placement<any> {
  const any = rng.pick(theme.colors)
  const color = loan.hue?.(theme) ?? any
  for (let n = 0; n < 40; n++) {
    const p = piece.place({ rng, color, theme, taste: { weights: {} }, ball: { color: BLUE, ghost: false, id: 0 }, earned: 0, fits: (_, e) => e[0] === loan.exit[0] && e[1] === loan.exit[1] })
    if (p && p.exit.dir === (loan.dir ?? 1)) return p
  }
  throw new Error(`multiverse: ${piece.name} does not go to ${loan.exit}`)
}

interface Borrowed {
  p: Placement<any>
  /** Where its own origin is, in cells here. */
  ox: number
  /** The rail run on after it, from here to here. */
  tail: [Pt, Pt] | null
}

export function borrow(piece: Piece<any>, loan: Loan, dice: Rng, theme: Theme): Contraption {
  const { exit, dir = 1, from = 0.1, rate = 1, lead = 0 } = loan
  const first = placed(piece, dice, theme, loan)
  const across = Math.max(...first.cells.map((c) => c[0])) + 1
  const ox = lead + S / 2 - 0.5
  const wide = loan.wide ?? Math.ceil(across * S + lead - 0.01)
  const deep = Math.round(exit[1] * S + Math.sign(exit[1]) * 0.01)
  // Across, then all the climb or drop there is, at the side it leaves by.
  const turn = dir < 0 ? 0 : Math.min(wide - 1, Math.max(0, Math.round((across * S) / 2 + lead - 0.5)))
  const on = 'R' + 'R'.repeat(turn) + (deep < 0 ? 'U' : 'D').repeat(Math.abs(deep)) + (dir < 0 ? 'L' : 'R'.repeat(wide - turn))
  const own = new Set<string>()
  {
    let [x, y] = [0, 0]
    own.add('0,0')
    for (const m of on.slice(1, -1)) {
      x += m === 'R' ? 1 : 0
      y += m === 'U' ? -1 : m === 'D' ? 1 : 0
      own.add(`${x},${y}`)
    }
  }
  const beside: Pt[] = [...(loan.room ?? [])]
  for (let y = -6; y <= 6; y++) for (let x = 0; x < wide; x++) {
    if (own.has(`${x},${y}`)) continue
    const hit = first.cells.some(([cx, cy]) => {
      const x0 = ox + (cx - 0.5) * S
      const y0 = (cy - 0.5) * S
      return Math.min(x + 0.5, x0 + S) - Math.max(x - 0.5, x0) > 0.3 && Math.min(y + 0.5, y0 + S) - Math.max(y - 0.5, y0) > 0.3
    })
    if (hit) beside.push([x, y])
  }
  const draw = (l: Live, { p, ox: x, tail }: Borrowed, pass: 'draw' | 'over') => {
    const { g, pal } = l
    const pen = penFor(g)
    const own = l.tau * rate
    const T = l.T * rate
    const t = from + ((((own - from) % T) + T) % T)
    const lw = K * 0.037 * Number(pal.lw ?? 1)
    if (pass === 'draw') {
      const w = (lw / K) * S
      if (x > S / 2 - 0.5) curve(g, [[-0.5, 0.2], [x - S / 2, 0.2]])
      if (x > S / 2 - 0.5) paint(g, null, pal.ink, w)
      if (tail) {
        const [a, b] = tail
        curve(g, [[a[0], a[1] + 0.2], [a[0] + (b[0] - a[0]) * 0.3, a[1] + 0.2 + (b[1] - a[1]) * 0.12], [a[0] + (b[0] - a[0]) * 0.7, b[1] + 0.2 - (b[1] - a[1]) * 0.12], [b[0], b[1] + 0.2]])
        paint(g, null, pal.ink, w)
      }
    }
    g.save()
    g.translate(x, 0)
    g.scale(S / K, S / K)
    const c = { k: K, t, since: t - p.lane.fire, ink: pal.ink, bg: pal.ground, weight: lw, color: BLUE, theme: themeOf(pal), spin: (v: number) => (v * S) / 0.2 }
    if (pass === 'draw') piece.draw(pen as never, p.state, c)
    else piece.over?.(pen as never, p.state, c)
    g.restore()
  }
  return contraption<Borrowed>({
    name: `the ${piece.name}`,
    on: [on],
    weight: loan.weight ?? 1,
    clear: () => beside,
    leans: () => loan.leans ?? [],
    tips: () => loan.tips ?? [],
    legs: true,
    make(rng) {
      const p = placed(piece, rng, theme, loan)
      const path = new Path()
      if (lead) path.to(ox - S / 2, 0, V * 1.5)
      for (const s of p.lane.segs) {
        const seg: Seg = {
          ...s,
          from: [ox + s.from[0] * S, s.from[1] * S],
          to: [ox + s.to[0] * S, s.to[1] * S],
          dur: s.dur / rate,
          arc: s.arc ? s.arc * S : undefined,
          ramp: s.ramp ? [s.ramp[0] * S * rate, s.ramp[1] * S * rate] : undefined,
        }
        path.add(seg)
      }
      const [ex, ey]: Pt = dir < 0 ? [-0.5, deep] : [wide - 0.5, deep]
      let tail: [Pt, Pt] | null = null
      if (Math.hypot(path.x - ex, path.y - ey) > 1e-6) {
        const a: Pt = [path.x, path.y]
        tail = [a, [ex, ey]]
        path.along((f) => [a[0] + (ex - a[0]) * f, a[1] + (ey - a[1]) * f * f * (3 - 2 * f)], Math.hypot(ex - a[0], ey - a[1]) / (V * 1.4), 10)
      }
      return { path, s: { p, ox, tail } }
    },
    draw: (l, s) => draw(l, s, 'draw'),
    over: piece.over ? (l, s) => draw(l, s, 'over') : undefined,
  })
}
