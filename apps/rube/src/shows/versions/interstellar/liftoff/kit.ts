import type p5 from 'p5'
import { ballAt, laneAt, laneTime, type BallChange, type BallState, type Lane, type Piece, type PieceCtx, type Pt, type Seg } from '../../../../parts'
import type { Placed } from '../../../../plan'
import type { ShowBall } from '../../../../show'

/**
 * The kit every part of Liftoff is built from.
 *
 * A part is a stock-shaped piece (it draws from `t`, the seconds since the
 * ball came in, and never draws the ball) that is not placed by the planner.
 * The score hands it a slot instead: the show time the ball arrives, the show
 * time it must leave, and the measured onsets it has to strike in between.
 * The part answers with a lane whose segments add up to exactly that slot,
 * so a strike is where the music is by construction and not by nudging.
 */

/** When a part has the ball, and what it has to hit. Show seconds. */
export interface Slot {
  begin: number
  end: number
  hits: number[]
}

/** What a part answers a slot with: canonical cells from its entry cell, the next entry cell, its lane and its drawing state. */
export interface Built<S> {
  cells: Pt[]
  exit: Pt
  lane: Lane
  state: S
  changes?: BallChange[]
  /**
   * Balls besides the thread, while this part has it. Given show time and the
   * thread's ball (in world cells), return every ball the stage is to draw —
   * the thread's own included, as it is or changed — or null for the thread
   * alone. Positions here are in the part's own frame; the score moves them.
   */
  riders?: Riders
  /**
   * The hero's company: Brand (`worlds.ts`, BRAND) or, on Cooper Station, old
   * Murph (MURPH), wherever this part shows her. Each span is in show seconds
   * and may run past the part's own slot (a truck parked at the dam still has
   * her in its cab while the hero is down in the field); at any time at most
   * one part in the show has each of them. Positions are in the part's frame;
   * null while she is out of sight (and only when she is out of shot).
   */
  company?: Company[]
}

/** See `Built.riders`. */
export type Riders = (t: number, hero: ShowBall) => ShowBall[] | null

/** Where she is: the ball's own fields but its id and, unless she has changed, its colour. */
export type Companion = Omit<ShowBall, 'id' | 'color'> & { color?: string }

/** Who keeps the hero company: Brand (the default), or Murph. */
export type Who = 'brand' | 'murph'

/** A stretch of show time in which a part has one of them. */
export interface Company {
  from: number
  to: number
  at: (t: number) => Companion | null
  who?: Who
}

/**
 * A camera key a part asks for, in its own cells: `hold` is a point of the
 * part's frame (the entry cell's centre is 0,0), which the score moves to
 * the world. `off` and `cells` need no moving.
 */
export interface PartShot {
  t: number
  cells: number
  hold?: Pt
  w?: number
  off?: Pt
}

export interface Part<S = any> {
  piece: Piece<S>
  build(slot: Slot): Built<S>
  /** The camera keys this part wants while it has the ball (show times inside its slot). */
  shots?(slot: Slot, built: Built<S>): PartShot[]
}

type Drawing<S> = Pick<Piece<S>, 'name' | 'draw' | 'over' | 'flight' | 'dynamic'>

type Styled = { drawingContext: CanvasRenderingContext2D; _cachedFillStyle?: unknown; _cachedStrokeStyle?: unknown; _setFill?: (f: unknown) => void; _setStroke?: (s: unknown) => void; liftoffHonest?: boolean }
/**
 * p5 keeps a note of the fill and stroke it last set, and does not set the same again. The parts here also paint
 * gradients straight onto the canvas, which p5 never hears of, so a later `fill` of the noted colour would be skipped
 * and paint with the gradient instead (a dark that came out beige). So the renderer Liftoff draws with always sets
 * the style it is given.
 */
function honest(p: p5): void {
  const r = (p as unknown as { _renderer?: Styled })._renderer
  if (!r || r.liftoffHonest || !r._setFill || !r._setStroke) return
  r.liftoffHonest = true
  r._setFill = function (this: Styled, f: unknown) {
    this.drawingContext.fillStyle = f as string
    this._cachedFillStyle = f
  }
  r._setStroke = function (this: Styled, v: unknown) {
    this.drawingContext.strokeStyle = v as string
    this._cachedStrokeStyle = v
  }
}
const honestly = <S>(drawing: Drawing<S>): Drawing<S> => ({
  ...drawing,
  draw: (p, s, c) => {
    honest(p)
    drawing.draw(p, s, c)
  },
  over: drawing.over
    ? (p, s, c) => {
        honest(p)
        drawing.over!(p, s, c)
      }
    : undefined,
})

/** A part: a drawing and the lane it builds for a slot. The planner never draws it (weight 0, no placement). */
export const part = <S>(drawing: Drawing<S>, build: (slot: Slot) => Built<S>, shots?: (slot: Slot, built: Built<S>) => PartShot[]): Part<S> => ({
  piece: { weight: 0, place: () => null, ...honestly(drawing) },
  build,
  shots,
})

/** A drawing with no ball of its own: a sky, a house front, a drone. It is handed show time as `t`. */
export const scenery = <S>(drawing: Drawing<S>): Piece<S> => ({ weight: 0, place: () => null, ...honestly(drawing) })

/** A waypoint: where the ball is at `at` (seconds into the slot), and how it got there from the one before. */
export interface Way {
  at: number
  p: Pt
  arc?: number
  ease?: Seg['ease']
  ramp?: [number, number]
  hidden?: boolean
}

/** Straight runs, pauses and flights through timed waypoints. The time a segment takes is the gap between its ends, exactly. */
export function route(ways: Way[]): Seg[] {
  const segs: Seg[] = []
  for (let i = 1; i < ways.length; i++) {
    const a = ways[i - 1]
    const b = ways[i]
    const seg: Seg = { from: a.p, to: b.p, dur: Math.max(0, b.at - a.at) }
    if (b.arc) seg.arc = b.arc
    if (b.ease) seg.ease = b.ease
    if (b.ramp) seg.ramp = b.ramp
    if (b.hidden) seg.hidden = true
    segs.push(seg)
  }
  return segs
}

/**
 * The ball carried by something that moves on its own clock: sampled from
 * `at(t)` between `t0` and `t1`, `n` straight pieces of equal time. The lane
 * and the drawing then read the same function, so the ball never slides off
 * what carries it.
 */
export function carried(at: (t: number) => Pt, t0: number, t1: number, n: number, hidden = false): Seg[] {
  const out: Seg[] = []
  if (t1 <= t0) return out
  const dt = (t1 - t0) / n
  for (let i = 0; i < n; i++) {
    const seg: Seg = { from: at(t0 + i * dt), to: at(t0 + (i + 1) * dt), dur: dt }
    if (hidden) seg.hidden = true
    out.push(seg)
  }
  return out
}

/** Every cell of a box, inclusive: what a large drawing claims so the stage draws it whenever any of it is in view. */
export function box(x0: number, y0: number, x1: number, y1: number, step = 1): Pt[] {
  const out: Pt[] = []
  for (let x = Math.floor(x0); x <= Math.ceil(x1); x += step) for (let y = Math.floor(y0); y <= Math.ceil(y1); y += step) out.push([x, y])
  return out
}

/** One link of a chain: the part, the show time the ball leaves it, the onsets it strikes. */
export interface Link {
  part: Part
  end: number
  hits?: number[]
}

export interface Chain {
  placed: Placed[]
  /** The camera keys the parts asked for, moved into the world. */
  shots: { t: number; cells: number; hold?: Pt; w?: number; off?: Pt }[]
  /** The parts' riders, each over its own slot, in world cells. */
  riders: { from: number; to: number; fn: Riders }[]
  /** The parts' spans of Brand, in world cells. */
  company: Company[]
  /** Where the next link would enter, and when: for a chain carried on in another universe. */
  next: { col: number; row: number; begin: number; ball: BallState }
}

/**
 * Lay the links end to end from an entry cell. Each part is told its slot,
 * builds its lane, and is placed where the one before it said the ball
 * would be. The seams are checked: a lane that does not end where the next
 * begins, or that does not last its slot, is said at once.
 */
export function lay(start: { col: number; row: number; begin: number; ball: BallState }, links: Link[]): Chain {
  let { col, row, begin, ball } = start
  const placed: Placed[] = []
  const shots: Chain['shots'] = []
  const riders: Chain['riders'] = []
  const company: Company[] = []
  for (const link of links) {
    const slot: Slot = { begin, end: link.end, hits: link.hits ?? [] }
    const built = link.part.build(slot)
    const span = link.end - begin
    const time = laneTime(built.lane)
    if (Math.abs(time - span) > 1e-6) console.warn(`liftoff: ${link.part.piece.name} lasts ${time.toFixed(4)}s of a ${span.toFixed(4)}s slot`)
    const end = laneAt(built.lane, time)
    if (Math.hypot(end.x - (built.exit[0] - 0.5), end.y - built.exit[1]) > 1e-6) console.warn(`liftoff: ${link.part.piece.name} ends at ${end.x.toFixed(3)},${end.y.toFixed(3)}, not at its exit`)
    const changes = [...(built.changes ?? [])].sort((a, b) => a.at - b.at)
    placed.push({
      piece: link.part.piece,
      state: built.state,
      col,
      row,
      mirror: 1,
      cells: built.cells.map(([dx, dy]) => [col + dx, row + dy] as Pt),
      lane: built.lane,
      start: begin,
      span,
      ballIn: ball,
      changes,
      points: 0,
    })
    if (built.riders) {
      const fn = built.riders
      const ox = col
      const oy = row
      // The part thinks in its own frame: the hero goes in moved there, and every ball comes out moved back.
      riders.push({
        from: begin,
        to: link.end,
        fn: (t, hero) => fn(t, { ...hero, x: hero.x - ox, y: hero.y - oy })?.map((b) => ({ ...b, x: b.x + ox, y: b.y + oy })) ?? null,
      })
    }
    for (const span of built.company ?? []) {
      const ox = col
      const oy = row
      company.push({ from: span.from, to: span.to, who: span.who, at: (t) => { const b = span.at(t); return b ? { ...b, x: b.x + ox, y: b.y + oy } : null } })
    }
    for (const k of link.part.shots?.(slot, built) ?? []) shots.push({ ...k, hold: k.hold ? [col + k.hold[0], row + k.hold[1]] : undefined })
    ball = ballAt(ball, changes, span)
    col += built.exit[0]
    row += built.exit[1]
    begin = link.end
  }
  return { placed, shots, riders, company, next: { col, row, begin, ball } }
}

/** A drawing that stands for the whole show at `col, row`, claiming `cells` (absolute). It is told show time. */
export function standing<S>(piece: Piece<S>, col: number, row: number, cells: Pt[], state: S, duration: number): Placed {
  return {
    piece,
    state,
    col,
    row,
    mirror: 1,
    cells,
    lane: { segs: [{ from: [0, 0], to: [0, 0], dur: duration }], fire: 0 },
    start: 0,
    span: duration,
    ballIn: { color: '#000000', ghost: false, id: 0 },
    changes: [],
    points: 0,
  }
}

/* ------------------------------------------------------------------ drawing */

/**
 * Where the stage's frame is, in this drawing's own cell units: the camera
 * the stage is using, read back from the canvas transform. What lets a sky
 * fill the frame, or a far hill move slower than the near ones, without the
 * part being told about the camera.
 */
export function frame(p: p5, k: number): { x0: number; y0: number; x1: number; y1: number; cx: number; cy: number } {
  // The canvas's corners taken back through the transform (which may be turned, when the camera rolls): the box
  // round them, in cells.
  const m = (p.drawingContext as CanvasRenderingContext2D).getTransform().inverse()
  const d = p.pixelDensity()
  let x0 = Infinity
  let y0 = Infinity
  let x1 = -Infinity
  let y1 = -Infinity
  for (const [px, py] of [[0, 0], [p.width * d, 0], [0, p.height * d], [p.width * d, p.height * d]]) {
    const x = (m.a * px + m.c * py + m.e) / k
    const y = (m.b * px + m.d * py + m.f) / k
    x0 = Math.min(x0, x)
    x1 = Math.max(x1, x)
    y0 = Math.min(y0, y)
    y1 = Math.max(y1, y)
  }
  return { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }
}

/** A colour with an alpha, 0..1. */
export function alpha(p: p5, hex: string, a: number): p5.Color {
  const c = p.color(hex)
  c.setAlpha(Math.max(0, Math.min(255, a * 255)))
  return c
}

/**
 * A star smeared round the rim of a wormhole's glass by its lensing: an arc of light, not a dash. It is brightest and
 * widest at its middle and runs out to nothing at both ends, so many of them round the rim read as light bent round
 * the glass, not as a ring hatched in short strokes. In pixels: `cx`, `cy`, `r` are the arc's, `a` where it starts, `len`
 * its sweep (radians), `w` its width at the middle; `hex` and `peak` its colour and alpha at the middle.
 */
export function lensedArc(p: p5, cx: number, cy: number, r: number, a: number, len: number, hex: string, peak: number, w: number): void {
  const N = 9
  p.noFill()
  p.strokeCap(p.ROUND)
  for (let i = 0; i < N; i++) {
    const m = Math.sin((Math.PI * (i + 0.5)) / N)
    p.stroke(alpha(p, hex, peak * m ** 1.4))
    p.strokeWeight(Math.max(0.6, w * (0.35 + 0.65 * m)))
    p.arc(cx, cy, 2 * r, 2 * r, a + (len * i) / N, a + (len * (i + 1)) / N)
  }
}

/**
 * The far side as a wormhole's glass shows it: another galaxy's sky, bent round a ball. Its band is bowed by the lens
 * and has a warm core, its stars are squeezed toward the rim and drawn out along it, and this side's light piles up at
 * the limb, so the glass reads as a ball of light rather than a dark plate. In pixels: `cx`, `cy`, `r`. `turn` turns the
 * far sky (radians), `shift` slides it with the camera (in radii), `seed` and `n` scatter its stars. The rim is the
 * caller's.
 */
export function farSide(p: p5, cx: number, cy: number, r: number, turn: number, shift: number, seed: number, n: number, ink: string): void {
  const ctx = p.drawingContext as CanvasRenderingContext2D
  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.clip()
  const paint = (g: CanvasGradient) => {
    ctx.fillStyle = g
    ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r)
  }
  // The glass: the far sky's dark, lighter toward the middle where its galaxy is.
  const body = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
  body.addColorStop(0, '#2A2F5C')
  body.addColorStop(0.6, '#161C34')
  body.addColorStop(1, '#141A2E')
  paint(body)
  // Its galaxy: a band round a centre well off the glass, so the lens bows it.
  const ax = Math.cos(turn), ay = Math.sin(turn)
  const bow = r * 2.6
  const ox = cx - ay * (bow + shift * r * 0.3), oy = cy + ax * (bow + shift * r * 0.3)
  const band = ctx.createRadialGradient(ox, oy, bow - r * 0.55, ox, oy, bow + r * 0.55)
  for (const [at, a] of [[0, 0], [0.2, 0.07], [0.35, 0.25], [0.5, 0.4], [0.65, 0.25], [0.8, 0.07], [1, 0]]) band.addColorStop(at, `rgba(130, 118, 214, ${a})`)
  paint(band)
  // Its core, warm, on the band a little off the middle.
  const kx = cx + ax * r * 0.22 - ay * shift * r * 0.3, ky = cy + ay * r * 0.22 + ax * shift * r * 0.3
  ctx.save()
  ctx.translate(kx, ky)
  ctx.rotate(turn)
  ctx.scale(1, 0.42)
  const core = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.62)
  core.addColorStop(0, 'rgba(255, 240, 214, 0.85)')
  core.addColorStop(0.18, 'rgba(246, 206, 148, 0.5)')
  core.addColorStop(0.5, 'rgba(214, 150, 120, 0.16)')
  core.addColorStop(1, 'rgba(214, 150, 120, 0)')
  ctx.fillStyle = core
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  // Its stars: squeezed toward the rim, and drawn out along it there.
  for (let j = 0; j < n; j++) {
    const rho = hash(j, seed) ** 0.38
    const a = hash(j, seed + 1) * Math.PI * 2 + turn + shift * (1 - rho) * 0.6
    const rr = r * rho * 0.98
    const bright = 0.35 + 0.65 * hash(j, seed + 2)
    const len = 0.02 + 0.45 * rho ** 8
    if (len < 0.06) {
      p.noStroke()
      p.fill(alpha(p, ink, bright * 0.85))
      p.circle(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, Math.max(1.2, r * 0.009 * (0.6 + bright)))
    } else {
      lensedArc(p, cx, cy, rr, a, len, ink, bright * 0.8, Math.max(1, r * 0.0075))
    }
  }
  glassLimb(ctx, cx, cy, r)
  ctx.restore()
}

/**
 * A wormhole's limb: the light of the sky behind it, bent round and piled up at its edge (the Einstein ring), which
 * gives the glass a body. Either mouth. In pixels; it fills the square round the glass, so the caller clips to it.
 */
export function glassLimb(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  const limb = ctx.createRadialGradient(cx, cy, r * 0.78, cx, cy, r)
  limb.addColorStop(0, 'rgba(143, 198, 230, 0)')
  limb.addColorStop(0.75, 'rgba(143, 198, 230, 0.12)')
  limb.addColorStop(1, 'rgba(206, 230, 244, 0.55)')
  ctx.fillStyle = limb
  ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r)
}

/** A stable hash in [0, 1) for scattering stars and stalks by index. */
export const hash = (a: number, b = 0, s = 0): number => {
  let h = (a * 374761393 + b * 668265263 + s * 1013904223) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

/** 0 until `a`, 1 from `b`, smooth between. */
export const smooth = (t: number, a: number, b: number): number => {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}

/** A knock: 1 at the moment `since` crosses zero, decaying. 0 before. */
export const knock = (since: number, decay = 0.18): number => (since < 0 ? 0 : Math.exp(-since / decay))

/** The most recent of `times` at or before `t`, and how long ago; -1 and Infinity when none has come. */
export function lastOf(times: readonly number[], t: number): { i: number; ago: number } {
  let i = -1
  for (let j = 0; j < times.length; j++) if (times[j] <= t) i = j
  return { i, ago: i < 0 ? Infinity : t - times[i] }
}

export type Ctx = PieceCtx

/** One round of a cloud or a billow, in cells. */
export interface Dome {
  x: number
  y: number
  r: number
}
/** The three flat tones a cloud is drawn in. */
export type Tones = [light: string, body: string, shade: string]

/**
 * A mass of smoke out of many rounds, solid: one line round the outside of the lot, the light along the top of it, the body,
 * and the shade low in it. (Puff over puff, each with its own line and each half see-through, it was a stack of scales.)
 */
export function mass(p: p5, k: number, ink: string, weight: number, all: Dome[], [light, body, shade]: Tones): void {
  p.noStroke()
  p.fill(ink)
  for (const q of all) p.circle(q.x * k, q.y * k, 2 * q.r * k + 1.6 * weight)
  p.fill(light)
  for (const q of all) p.circle(q.x * k, q.y * k, 2 * q.r * k)
  p.fill(body)
  for (const q of all) p.circle((q.x + 0.04 * q.r) * k, (q.y + 0.1 * q.r) * k, 2 * q.r * 0.9 * k)
  p.fill(shade)
  for (const q of all) p.circle((q.x + 0.06 * q.r) * k, (q.y + 0.37 * q.r) * k, 2 * q.r * 0.62 * k)
}

/**
 * A puff of dust or smoke, as `parts`' puff draws it (the same four lobes), but as one shape: the lobes filled as one
 * union and inked only along the outside. Faded with a global alpha, `parts`' puff showed each lobe's ink ring through
 * the others' fills, a cluster of ghost circles; this one fades whole.
 */
export function puff(p: p5, k: number, ink: string, weight: number, bg: string, x: number, y: number, r: number): void {
  if (!(r > 0)) return
  const lobes: [number, number, number][] = [
    [x * k, y * k, r * k],
    [(x + r * 0.72) * k, (y + r * 0.22) * k, r * 0.72 * k],
    [(x - r * 0.66) * k, (y + r * 0.26) * k, r * 0.66 * k],
    [(x + r * 0.1) * k, (y - r * 0.5) * k, r * 0.6 * k],
  ]
  const ctx = p.drawingContext as CanvasRenderingContext2D
  ctx.save()
  ctx.beginPath()
  for (const [cx, cy, cr] of lobes) {
    ctx.moveTo(cx + cr, cy)
    ctx.arc(cx, cy, cr, 0, Math.PI * 2)
  }
  ctx.fillStyle = bg
  ctx.fill()
  // Each lobe's rim, less the arcs inside another lobe.
  ctx.beginPath()
  for (const [i, [cx, cy, cr]] of lobes.entries()) {
    const covered: [number, number][] = []
    let hidden = false
    for (const [j, [ox, oy, or]] of lobes.entries()) {
      if (i === j) continue
      const d = Math.hypot(ox - cx, oy - cy)
      if (d >= cr + or) continue
      if (d + cr <= or) {
        hidden = true
        break
      }
      if (d + or <= cr) continue
      const half = Math.acos(Math.max(-1, Math.min(1, (cr * cr + d * d - or * or) / (2 * cr * d))))
      const mid = Math.atan2(oy - cy, ox - cx)
      covered.push([mid - half, mid + half])
    }
    if (hidden) continue
    // The open arcs, walked round from 0 to a full turn.
    const N = 96
    let open = false
    for (let s = 0; s <= N; s++) {
      const a = (s / N) * Math.PI * 2
      const inside = covered.some(([a0, a1]) => {
        const u = (((a - a0) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
        return u <= a1 - a0
      })
      const px = cx + cr * Math.cos(a)
      const py = cy + cr * Math.sin(a)
      if (!inside) {
        if (open) ctx.lineTo(px, py)
        else ctx.moveTo(px, py)
        open = true
      } else open = false
    }
  }
  ctx.strokeStyle = ink
  ctx.lineWidth = weight
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.stroke()
  ctx.restore()
}
