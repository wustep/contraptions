import { makeRng, type Rng } from '../../../../../src/core/rng'
import type { Theme } from '../../../../../src/core/themes'
import { R, laneAt, type Piece, type Placement, type Pt, type Seg } from '../../parts'
import { BALL, BLUE, Path, V, cellsOf, contraption, curve, line, paint, smooth, type Contraption, type G, type Live, type Pal } from '../kit'
import { Pen } from './pen'
import type { Mend, Sheet } from './mend'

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
/** Its rail lies this much higher than the track here, for its ball being so much smaller: it is let down by it. */
const DOWN = 0.2 - R * S

export interface Loan {
  /** Where its exit is, in its own cells, and which way the ball leaves. */
  exit: [number, number]
  dir?: 1 | -1
  /** When its first part moves, in its own seconds: the moment the last ball's pass is let go of. */
  from?: number
  /** If it takes its time going back to how it was: from when it is done with the ball, to when it is at rest. It is
   *  hurried through that, as much as it needs to be to have finished before `from` comes round again. */
  back?: [number, number]
  /** How fast it is played. */
  rate?: number
  weight?: number
  /** What colour it is, where it matters: otherwise whichever comes. */
  hue?: (theme: Theme) => string
  /** Plain rail before it, in cells here; what is left over goes after. */
  lead?: number
  /** The mechanism, where the same world has a great one of it. */
  kind?: string
  /** Cells wide it is made up to. */
  wide?: number
  /** Cells it draws in without saying so. */
  room?: Pt[]
  /** And those it only leans over. */
  leans?: Pt[]
  /** And those that just the tip of it reaches. */
  tips?: Pt[]
  /** Whether more of it than its legs is under its cells: the border is not to cut through that. */
  deep?: true
  /** What it wants besides, seen this large. */
  mend?: Mend
}

const pens = new WeakMap<object, Pen>()
export function penFor(g: G): Pen {
  let p = pens.get(g)
  if (!p) pens.set(g, (p = new Pen(g)))
  return p
}

export const themeOf = (pal: Pal): Theme => ({ name: 'here', label: 'Here', bg: pal.ground, ink: pal.ink, colors: [pal.a, pal.b, pal.c, pal.d, pal.e], weight: Number(pal.lw ?? 1) })

function placed(piece: Piece<any>, rng: Rng, theme: Theme, loan: Loan, like?: string): Placement<any> {
  const any = rng.pick(theme.colors)
  const color = loan.hue?.(theme) ?? like ?? any
  for (let n = 0; n < 40; n++) {
    const p = piece.place({ rng, color, theme, taste: { weights: {} }, ball: { color: BLUE, ghost: false, id: 0 }, earned: 0, fits: (_, e) => e[0] === loan.exit[0] && e[1] === loan.exit[1] })
    if (p && p.exit.dir === (loan.dir ?? 1)) return p
  }
  throw new Error(`multiverse: ${piece.name} does not go to ${loan.exit}`)
}

/**
 * Machine's ball is a good deal faster than the ones here, and comes in off the track at over twice their speed. So a
 * piece is started slowly: its clock comes up to its own rate over the first `EASE` seconds, and the ball with it.
 * `k` is how fast it goes to begin with; this gives its own time, `q` seconds after the ball got to it.
 */
const EASE = 0.3
const eased = (k: number, q: number) => (q <= 0 ? q : q < EASE ? k * q + ((1 - k) * q * q) / (2 * EASE) : q - (EASE * (1 - k)) / 2)
/** And back: when it was that much. */
const uneased = (k: number, t: number) => (t <= 0 ? t : t < eased(k, EASE) ? (EASE * (Math.sqrt(k * k + (2 * (1 - k) * t) / EASE) - k)) / (1 - k) : t + (EASE * (1 - k)) / 2)

interface Borrowed {
  p: Placement<any>
  /** What part of its own speed it starts at. */
  k: number
  /** Where its own origin is, in cells here. */
  ox: number
  /** Time on the lead rail before the ball reaches the piece. */
  approach: number
  /** What the ball is run on after it, to the edge of the next cell. */
  tail: Pt[] | null
  /** What it is like in each palette it has been seen in, by the ground of that. */
  worn: Map<string, any>
}

export function borrow(piece: Piece<any>, loan: Loan, dice: Rng, theme: Theme): Contraption {
  const { exit, dir = 1, from = 0.1, rate = 1, lead = 0, back } = loan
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
  /**
   * It is placed in the colours of the first palette of its world. In another it has the same ones of that, by their
   * number: so it is placed once more, and of what comes of it only the colours are taken.
   */
  const wearing = ({ p, worn }: Borrowed, pal: Pal) => {
    if (!worn.has(pal.ground)) {
      const here = themeOf(pal)
      const again = placed(piece, makeRng(piece.name), here, loan, here.colors[theme.colors.indexOf(p.state.color)])
      worn.set(pal.ground, { ...p.state, ...Object.fromEntries(Object.entries(again.state).filter(([, v]) => typeof v === 'string')) })
    }
    return worn.get(pal.ground)
  }
  const draw = (l: Live, s: Borrowed, pass: 'draw' | 'over') => {
    const { p, k, ox: x, tail } = s
    const { g, pal } = l
    const state = wearing(s, pal)
    const pen = penFor(g)
    const own = (l.tau - s.approach) * rate
    const T = l.T * rate
    const start = uneased(k, from)
    let t = eased(k, start + ((((own - start) % T) + T) % T))
    const end = eased(k, start + T)
    if (back && t > back[0] && end < back[1]) t += (back[1] - end) * smooth((t - back[0]) / (end - back[0]))
    const lw = (K / S) * 0.055 * Number(pal.lw ?? 1)
    if (pass === 'draw') {
      const w = (lw / K) * S
      if (x > S / 2 - 0.5) curve(g, [[-0.5, 0.2], [x - S / 2, 0.2]])
      if (x > S / 2 - 0.5) paint(g, null, pal.ink, w)
      if (tail) line(g, pal.ink, w, ...tail)
    }
    g.save()
    g.translate(x, DOWN)
    g.scale(S / K, S / K)
    const c = { k: K, t, since: t - p.lane.fire, ink: pal.ink, bg: pal.ground, weight: lw, color: BLUE, theme: themeOf(pal), spin: (v: number) => (v * S) / 0.2 }
    if (pass === 'draw') {
      const mended = (fn?: (m: Sheet) => void) => {
        if (!fn) return
        g.save()
        g.scale(K, K)
        fn({ g, pal, w: lw / K, t, since: c.since, state, pen, k: 1 })
        g.restore()
      }
      mended(loan.mend?.under)
      piece.draw(pen as never, state, c)
      mended(loan.mend?.after)
    } else piece.over?.(pen as never, state, c)
    g.restore()
  }
  return contraption<Borrowed>({
    name: `the ${piece.name}`,
    on: [on],
    weight: loan.weight ?? 1,
    kind: loan.kind,
    clear: () => beside,
    leans: () => loan.leans ?? [],
    tips: () => loan.tips ?? [],
    spills: (on) => (loan.deep ? cellsOf(on).map(([x, y]): Pt => [x, y + 1]) : []),
    legs: true,
    make(rng) {
      const p = placed(piece, rng, theme, loan)
      const path = new Path()
      if (lead) path.to(ox - S / 2, 0, V * 1.5)
      const approach = path.t
      const [one] = p.lane.segs
      const k = Math.min(0.999, (V / S / rate) * (one.dur / Math.max(1e-6, Math.hypot(one.to[0] - one.from[0], one.to[1] - one.from[1]))))
      // The first of it, a frame at a time, and what is left of the leg that this comes out in the middle of.
      const slow = eased(k, EASE)
      const segs: Seg[] = []
      let past = 0
      for (const s of p.lane.segs) {
        const [t0, t1] = [past, (past += s.dur)]
        if (t0 >= slow - 1e-9) { segs.push(s); continue }
        for (let q = uneased(k, t0), end = Math.min(EASE, uneased(k, t1)); q < end - 1e-6; ) {
          const next = Math.min(end, q + 0.02)
          const [a, b] = [laneAt(p.lane, eased(k, q)), laneAt(p.lane, eased(k, next))]
          segs.push({ from: [a.x, a.y], to: [b.x, b.y], dur: next - q, hidden: s.hidden })
          q = next
        }
        for (let t = slow; t < t1 - 1e-6; ) {
          const next = Math.min(t1, s.ease || s.arc || s.ramp ? t + 0.02 : t1)
          const [a, b] = [laneAt(p.lane, t), laneAt(p.lane, next)]
          segs.push({ from: [a.x, a.y], to: [b.x, b.y], dur: next - t, hidden: s.hidden })
          t = next
        }
      }
      for (const s of segs) {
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
      let tail: Pt[] | null = null
      if (Math.hypot(path.x - ex, path.y - ey) > 1e-6) {
        const a: Pt = [path.x, path.y]
        const on = (f: number): Pt => [a[0] + (ex - a[0]) * f, a[1] + (ey - a[1]) * f * f * (3 - 2 * f)]
        // A ball's radius under that, square to it; and from the end of the rail itself, where it goes over that and down.
        tail = Array.from({ length: 25 }, (_, i): Pt => {
          const [x, y] = on(i / 24)
          const [dx, dy] = [ex - a[0], ((ey - a[1]) * i * (24 - i)) / 96]
          const d = Math.hypot(dx, dy)
          return [x - (Math.sign(dx) * dy * BALL) / d, y + (Math.abs(dx) * BALL) / d]
        }).filter(([x], i) => !i || (x - a[0]) * (ex - a[0]) > 0)
        path.along(on, Math.hypot(ex - a[0], ey - a[1]) / (V * 1.4), 10)
      }
      // With no rail of its own after it, it brakes on the last of what there is.
      const last = path.segs[path.segs.length - 1]
      const [dx, dy] = [last.to[0] - last.from[0], last.to[1] - last.from[1]]
      const [far, fast] = [Math.hypot(dx, dy), Math.hypot(dx, dy) / last.dur]
      if (!tail && Math.abs(dy) < 1e-6 && !last.ease && !last.arc && (last.ramp?.[1] ?? fast) > 2.6) {
        const f = last.ramp ? 1 : Math.min(1, 0.6 / far)
        const v = last.ramp?.[0] ?? fast
        path.segs.pop()
        path.t -= last.dur
        const mid: Pt = [last.to[0] - dx * f, last.to[1]]
        if (f < 1) path.add({ from: last.from, to: mid, dur: last.dur * (1 - f) })
        path.add({ from: mid, to: last.to, dur: (2 * far * f) / (v + 2.1), ramp: [v, 2.1] })
      }
      return { path, s: { p, k, ox, approach, tail, worn: new Map([[theme.bg, p.state]]) } }
    },
    draw: (l, s) => draw(l, s, 'draw'),
    over: piece.over ? (l, s) => draw(l, s, 'over') : undefined,
  })
}
