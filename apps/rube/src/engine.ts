import p5 from 'p5'
import { canvasOf, savePng, saveWebm } from '../../../src/core/capture'
import { FPS } from '../../../src/core/constants'
import { clamp, easeInOutSine } from '../../../src/core/ease'
import { framed, whole } from '../../../src/core/room'
import { FAST, R, ROLL, TRANSIT, ball, laneAt, type PieceCtx } from './parts'
import { score } from './pieces/arcade/neon'
import type { Placed } from './plan'
import type { Show, ShowBall, ShowPoint } from './show'
import { extentOf, type Universe } from './universe'
import { overviewCamera } from './overview'

/**
 * The stage. A fullscreen canvas, a camera that follows the ball, and the
 * one drawing of everything that moves, all as a function of the clock.
 *
 * The camera is a pure function of time too: it averages the ball's position
 * over a short window around `t` — a little ahead, a little behind — and
 * only over samples in the same world, so it glides through a beat and cuts
 * at a portal, which is what a portal is. A piece watched alone is the
 * exception: its world is three seconds long, too short for a camera to
 * open, settle and push in on, so a solo is held in one steady frame that
 * fits the whole of it, at no more than the show's own scale.
 *
 * The drawing itself, `drawWorld`, takes a viewport: the stage draws one
 * world into the whole canvas, and the catalog draws one small world into
 * each cell of a sheet, with the same pieces, ball and cut.
 */

/** Cells visible along the shorter screen edge. */
const VISIBLE = 4.4

export interface Clock {
  /** Show time in seconds. */
  time(): number
}

export interface Stage {
  /** Zoom out to the whole universe. Debug only. */
  setOverview(on: boolean): void
  /** The frame on the stage as a PNG, supersampled by `scale`. */
  savePng(filename: string, scale: number): void
  /**
   * The world the clock is in as a WebM, from the cut that opens it to the
   * cut that closes it. Both are the iris shut, and for the recording both
   * are shut in this world's own ink, so the file's end closes onto the
   * flat frame it begins on: one world is the show's loop.
   */
  saveLoop(filename: string, progress?: (done: number) => void): Promise<void>
  /** Pixel size of a PNG saved at `scale`. */
  exportSize(scale: number): [number, number]
  destroy(): void
}

/** The longest edge a PNG is supersampled to. Past this a browser hands back an empty canvas instead of a big one. */
const MAX_EDGE = 8192

/** `scale`, held to what a canvas of this sketch's size can actually be. */
export const exportScale = (p: p5, scale: number): number =>
  Math.max(1, Math.min(scale, MAX_EDGE / (Math.max(p.width, p.height) * p.pixelDensity())))

export const exportSize = (p: p5, scale: number): [number, number] => {
  const d = p.pixelDensity() * exportScale(p, scale)
  return [Math.round(p.width * d), Math.round(p.height * d)]
}

/** A rectangle of the canvas, in pixels, that a world is drawn into. */
export interface Viewport {
  x: number
  y: number
  w: number
  h: number
}

const strokeFor = (k: number, weight = 1): number => Math.max(0.75, k * 0.037) * weight

/** The disc trail: seconds between its samples; the speeds, cells a second, it starts at and is full at; its reach in cells. */
const TRAIL_DT = 0.022
const TRAIL_FROM = ROLL * 1.25
const TRAIL_FULL = FAST * 1.2
const TRAIL_MAX = 2.6 * R

/** The smallest star the backdrop draws, in pixels. */
const STAR_MIN = 1.8

/** A cheap stable hash to scatter stars by cell. */
const hash = (a: number, b: number, s: number): number => {
  let h = (a * 374761393 + b * 668265263 + s * 1013904223) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

interface Camera {
  x: number
  y: number
  /** Multiplier on the base cell size. */
  zoom: number
}

function cameraAt(show: Show, t: number, here: ShowPoint): Camera {
  // A window that leads the ball a little, filtered to its own world.
  const dt = 0.05
  let sx = 0
  let sy = 0
  let sw = 0
  for (let i = -5; i <= 7; i++) {
    const w = 1 - Math.abs(i - 1) / 8
    const sample = show.at(t + i * dt)
    if (sample.universe !== here.universe) continue
    sx += sample.x * w
    sy += sample.y * w
    sw += w
  }
  const x = sw ? sx / sw : here.x
  const y = sw ? sy / sw : here.y
  // A world opens wide and settles onto the ball; at its end the camera
  // pushes in on the portal as the ball is swallowed, so the cut goes from
  // tight on the eye to wide on the new world.
  const intro = easeInOutSine(clamp((here.local - 0.4) / 2.2))
  const left = here.universe.journey - here.local
  const push = easeInOutSine(clamp((1.1 - left) / 1.0))
  const zoom = 0.62 + 0.38 * intro + 0.24 * push
  return { x, y, zoom }
}

/**
 * The follow camera as a framing: the cell at the centre, and how many cells
 * the frame's shorter edge shows. What a show with no camera of its own is
 * framed by (`shows/stage.ts`).
 */
export function followCamera(show: Show, t: number, here: ShowPoint): { x: number; y: number; cells: number } {
  const cam = cameraAt(show, t, here)
  return { x: cam.x, y: cam.y, cells: VISIBLE / cam.zoom }
}

/**
 * p5 reads a colour out of its string each time it is given one, and a sheet of pieces gives it the same few some two
 * thousand times a frame. Here `fill` and `stroke` hand it the colour it made of that string the first time.
 */
function readOnce(p: p5): void {
  const known = new Map<string, p5.Color>()
  const read = (name: string): p5.Color => {
    let color = known.get(name)
    if (!color) {
      // A colour worked out afresh every frame would otherwise be kept for good.
      if (known.size > 500) known.clear()
      known.set(name, (color = p.color(name)))
    }
    return color
  }
  for (const set of ['fill', 'stroke'] as const) {
    const plain = p[set].bind(p) as (...args: unknown[]) => p5
    p[set] = (...args: unknown[]) => (args.length === 1 && typeof args[0] === 'string' ? plain(read(args[0])) : plain(...args))
  }
}

/** The drawing modes every piece here is drawn in. A canvas of any size sets them once. */
export function drawingModes(p: p5): void {
  readOnce(p)
  p.rectMode(p.CENTER)
  p.angleMode(p.RADIANS)
  p.strokeCap(p.ROUND)
  p.strokeJoin(p.ROUND)
}

/**
 * Whether a frame is to be drawn anew: told all that the picture is made from, it says if any of that is not as it was
 * when it last said yes. A paused view is then not painted over and over with what is already on it. Once in a while it
 * says yes all the same, so that a canvas the browser has wiped, as it may one that was out of sight, is not left so.
 */
export function anew(): (...from: unknown[]) => boolean {
  let last: unknown[] = []
  let at = -Infinity
  return (...from) => {
    const now = performance.now()
    if (now - at < 1000 && from.every((v, i) => v === last[i])) return false
    last = from
    at = now
    return true
  }
}

/**
 * The canvas set up the way every drawing here expects it, filling its host
 * edge to edge and following it: on a phone the stage gives up its foot to
 * the player, which changes it without a window resize. `release` stops
 * following; call it when the sketch is removed.
 */
export function setupCanvas(p: p5, host: HTMLElement): { canvas: p5.Renderer; release(): void } {
  const canvas = p.createCanvas(host.clientWidth, host.clientHeight)
  canvas.parent(host)
  p.pixelDensity(window.devicePixelRatio || 1)
  drawingModes(p)
  // The player slides, so a phone's stage changes size on every frame of it. Setting the density clears the canvas and
  // does not paint it again, so it is set first and only when it moved (a window dragged to another screen); the
  // resize after it paints the frame at the new size before the browser shows it, and no frame goes blank.
  const follow = new ResizeObserver(() => {
    const w = host.clientWidth
    const h = host.clientHeight
    if (!w || !h || (w === p.width && h === p.height)) return
    const density = window.devicePixelRatio || 1
    if (p.pixelDensity() !== density) p.pixelDensity(density)
    p.resizeCanvas(w, h)
  })
  follow.observe(host)
  return { canvas, release: () => follow.disconnect() }
}

export function createStage(host: HTMLElement, show: Show, clock: Clock): Stage {
  let overview = false
  let instance: p5 | null = null
  let release = () => {}
  // An export takes the clock for as long as it needs it.
  let held: number | null = null
  let looped = false
  // A solo world's extent is walked once, not every frame.
  const extents = new WeakMap<Universe, ReturnType<typeof extentOf>>()
  const extent = (u: Universe) => extents.get(u) ?? (extents.set(u, extentOf(u)), extents.get(u)!)
  const fresh = anew()

  const sketch = (p: p5) => {
    p.setup = () => {
      release = setupCanvas(p, host).release
    }

    p.draw = () => {
      const t = held ?? clock.time()
      // The picture sits in what the player leaves of the stage, and runs on under it. A file is the whole of it.
      const { w: W, h: H, view } = held === null ? framed(p.width, p.height) : whole(p.width, p.height)
      if (!fresh(t, p.width, p.height, p.pixelDensity(), W, view.x, overview, looped)) return
      const here = show.at(t)

      let cam = cameraAt(show, t, here)
      let k = (Math.min(W, H) / VISIBLE) * cam.zoom
      if (overview) {
        const full = overviewCamera(here.universe.bounds, W, H)
        k = full.scale
        cam = { ...full, zoom: 1 }
      } else if (show.solo) {
        const e = extent(here.universe)
        k = Math.min(W / (e.x1 - e.x0 + 1), H / (e.y1 - e.y0 + 1), Math.min(W, H) / VISIBLE)
        cam = { x: (e.x0 + e.x1) / 2, y: (e.y0 + e.y1) / 2, zoom: 1 }
      }
      drawWorld(p, show, t, here, cam, k, view, looped ? 'loop' : true)
    }
  }

  instance = new p5(sketch)

  return {
    setOverview(on) {
      overview = on
    },
    savePng(filename, scale) {
      if (!instance) return
      // Hold the clock so the frame redrawn at scale is the frame on screen.
      held = clock.time()
      savePng(instance, filename, exportScale(instance, scale))
      held = null
    },
    async saveLoop(filename, progress) {
      if (!instance) return
      const sketch = instance
      const here = show.at(clock.time())
      const frames = Math.round(here.universe.journey * FPS)
      // noLoop so p5's own tick cannot paint extra frames into the stream.
      sketch.noLoop()
      looped = true
      try {
        await saveWebm(canvasOf(sketch), filename, frames, (i) => {
          // A new seed or another view takes the stage away, and the recording with it.
          if (instance !== sketch) throw new Error('The stage changed while it was being recorded.')
          held = here.begin + i / FPS
          sketch.redraw()
        }, progress)
      } finally {
        held = null
        looped = false
        if (instance === sketch) sketch.loop()
      }
    },
    exportSize: (scale) => (instance ? exportSize(instance, scale) : [0, 0]),
    destroy() {
      release()
      instance?.remove()
      instance = null
    },
  }
}

/**
 * One frame of one world into a viewport: paper, backdrop, the pieces in
 * view in two passes around the ball, the ball with its trail, the scores
 * over all of it, the cut.
 * `cam` is the cell at the viewport's centre and `k` the cell size in
 * pixels. `cuts` draws the show's cuts too: the iris at the portals and
 * the fade up from ink at the very start. The catalog leaves them out — a
 * loop needs no door, and the ball is out of sight at both ends anyway.
 * `'loop'` draws them for one world on its own: the iris that opens it is
 * in its own ink, as the one that closes it is, so the two ends meet.
 */
export function drawWorld(
  p: p5,
  show: Show,
  t: number,
  here: ShowPoint,
  cam: { x: number; y: number; angle?: number },
  k: number,
  view: Viewport,
  cuts: boolean | 'loop',
): void {
  const u = here.universe
  const { theme } = u
  const { w: W, h: H } = view
  const cx = view.x + W / 2
  const cy = view.y + H / 2
  const weight = strokeFor(k, theme.weight)
  const sx = (x: number) => cx + (x - cam.x) * k
  const sy = (y: number) => cy + (y - cam.y) * k

  p.push()
  const ctx = p.drawingContext as CanvasRenderingContext2D
  ctx.beginPath()
  ctx.rect(view.x, view.y, W, H)
  ctx.clip()

  p.noStroke()
  p.fill(theme.bg)
  p.rect(cx, cy, W, H)
  drawBackdrop(p, u, cam, k, view, sx, sy)

  // A camera's roll turns everything from here on about the frame's middle; what is in view is then the frame's
  // turned rectangle, so the pieces are chosen from the box round it.
  const roll = cam.angle ?? 0
  const cos = Math.abs(Math.cos(roll))
  const sin = Math.abs(Math.sin(roll))
  if (roll) {
    p.translate(cx, cy)
    p.rotate(roll)
    p.translate(-cx, -cy)
  }

  // The pieces in view, in two passes around the ball.
  const halfW = (W * cos + H * sin) / 2 / k
  const halfH = (W * sin + H * cos) / 2 / k
  const x0 = cam.x - halfW - 1.5
  const x1 = cam.x + halfW + 1.5
  const y0 = cam.y - halfH - 1.5
  const y1 = cam.y + halfH + 1.5
  const visible: Placed[] = []
  for (const placed of u.pieces) {
    if (placed.cells.some(([c, r]) => c >= x0 && c <= x1 && r >= y0 && r <= y1)) visible.push(placed)
  }
  const ctxFor = (placed: Placed): PieceCtx => {
    const local = here.local - placed.start
    return {
      k,
      t: local,
      since: local - placed.lane.fire,
      ink: theme.ink,
      bg: theme.bg,
      weight,
      color: placed.ballIn.color,
      theme,
      spin: (x) => {
        const turned = (placed.col + placed.mirror * x - u.pieces[0].col) / R
        return placed.mirror > 0 ? turned : Math.PI - turned
      },
    }
  }
  const pass = (which: 'draw' | 'over' | 'scores') => {
    for (const placed of visible) {
      const fn = placed.piece[which]
      // A piece that scores and has no say of its own in where: its points, off the ball at the moment it fires.
      const pop = which === 'scores' && !fn && placed.points > 0
      if (!fn && !pop) continue
      p.push()
      p.translate(sx(placed.col), sy(placed.row))
      p.scale(placed.mirror, 1)
      const c = ctxFor(placed)
      if (fn) fn.call(placed.piece, p, placed.state, c)
      else {
        const at = laneAt(placed.lane, placed.lane.fire)
        const color = (placed.state as { color?: unknown } | null)?.color
        score(p, k, typeof color === 'string' ? color : theme.ink, theme.bg, at.x, at.y, `+${placed.points}`, c.since, 1)
      }
      p.pop()
    }
  }
  pass('draw')

  // One thread, unless this show brought its own riders. An empty list is
  // still that show: nothing has spawned, and the thread stays off stage.
  if (here.balls) paintRiders(p, show, t, here, sx, sy, k, weight)
  else if (!here.hidden && here.scale > 0) {
    const spin = (here.x - u.pieces[0].col) / R
    if (show.trailOff?.(t)) {
      // The show has asked for no trail here (Mountain King's geyser: a streak down the white column read as a stain).
    } else if (!here.ball.ghost && show.trail === 'smear') {
      const pts: { x: number; y: number; scale: number }[] = []
      for (let i = 4; i >= 1; i--) {
        const back = show.at(t - i * 0.022)
        if (back.universe !== u || back.ball.id !== here.ball.id || back.hidden) continue
        pts.push({ x: back.x, y: back.y, scale: back.scale })
      }
      pts.push({ x: here.x, y: here.y, scale: here.scale })
      smear(p, pts, here.ball.color, sx, sy, k)
    } else if (!here.ball.ghost) {
      // Only a fast ball leaves a trail: a ball rolling at the rail's pace is followed by the eye and needs none, and
      // the soft discs behind it read as a glow. It comes in with the speed, so it never pops on, and it is never
      // longer than TRAIL_MAX: at a fall the oldest discs stood clear of the ball, a string of fainter balls.
      const was = show.at(t - TRAIL_DT)
      const speed = was.universe === u && was.ball.id === here.ball.id ? Math.hypot(here.x - was.x, here.y - was.y) / TRAIL_DT : 0
      const fast = clamp((speed - TRAIL_FROM) / (TRAIL_FULL - TRAIL_FROM))
      for (let i = 4; i >= 1 && fast > 0; i--) {
        const back = show.at(t - i * TRAIL_DT)
        if (back.universe !== u || back.ball.id !== here.ball.id || back.hidden) continue
        const d = Math.hypot(back.x - here.x, back.y - here.y)
        if (d < 0.08 || d > TRAIL_MAX) continue
        p.push()
        p.noStroke()
        const c = p.color(here.ball.color)
        c.setAlpha((90 - i * 18) * fast)
        p.fill(c)
        p.circle(sx(back.x), sy(back.y), 2 * R * k * back.scale * (1 - i * 0.12))
        p.pop()
      }
    }
    // The streak's direction is the lane's, in the piece's hand.
    const angle = Math.atan2(Math.sin(here.angle), here.placed.mirror * Math.cos(here.angle))
    ball(p, k, theme.ink, weight, here.ball.color, sx(here.x), sy(here.y), spin, here.scale, here.stretch, angle, here.ball.ghost)
  }

  pass('over')
  // The scores last, over everything: a score behind a machine is not read.
  pass('scores')

  if (cuts) drawTransitions(p, show, t, here, sx, sy, view, cuts === 'loop')
  p.pop()
}

/**
 * Every rider in `here.balls`, each with a trail that only joins samples of
 * the same id. Positions are whatever `show.at` says — kinematic lanes
 * included — and nothing here makes two riders collide.
 */
function paintRiders(
  p: p5,
  show: Show,
  t: number,
  here: ShowPoint,
  sx: (x: number) => number,
  sy: (y: number) => number,
  k: number,
  weight: number,
): void {
  const riders: ShowBall[] = here.balls ?? []
  if (!riders.length) return
  const u = here.universe
  const backs: ShowPoint[] = []
  for (let i = 4; i >= 1; i--) backs.push(show.at(t - i * 0.022))
  for (const rider of riders) {
    const scale = rider.scale ?? 1
    if (scale <= 0.02) continue
    if (show.trailOff?.(t)) {
      // No trail while the show asks for none.
    } else if (!rider.ghost && show.trail === 'smear') {
      const pts: { x: number; y: number; scale: number }[] = []
      for (let n = 0; n < backs.length; n++) {
        const prev = backs[n].balls?.find((b) => b.id === rider.id)
        if (!prev || backs[n].universe !== u || (prev.scale ?? 1) <= 0.02) continue
        pts.push({ x: prev.x, y: prev.y, scale: prev.scale ?? 1 })
      }
      pts.push({ x: rider.x, y: rider.y, scale })
      smear(p, pts, rider.color, sx, sy, k)
    } else if (!rider.ghost) {
      for (let n = 0; n < backs.length; n++) {
        const i = 4 - n
        const prev = backs[n].balls?.find((b) => b.id === rider.id)
        if (!prev || backs[n].universe !== u) continue
        const ps = prev.scale ?? 1
        if (ps <= 0.02) continue
        const d = Math.hypot(prev.x - rider.x, prev.y - rider.y)
        if (d < 0.08) continue
        p.push()
        p.noStroke()
        const c = p.color(rider.color)
        c.setAlpha(90 - i * 18)
        p.fill(c)
        p.circle(sx(prev.x), sy(prev.y), 2 * R * k * ps * (1 - i * 0.12))
        p.pop()
      }
    }
    const angle = rider.angle ?? Math.atan2(rider.vy ?? 0, rider.vx ?? 1)
    const spin = rider.spin ?? (rider.x - u.pieces[0].col) / R
    ball(p, k, rider.rim ?? u.theme.ink, weight, rider.color, sx(rider.x), sy(rider.y), spin, scale, rider.stretch ?? 1, angle, !!rider.ghost, rider.spin !== null)
  }
}

/**
 * A ball's trail as one tapered streak (a show's `trail: 'smear'`): from the oldest sample, thin and clear, to the
 * ball, a little under its width, faded along its length so it never reads as a stain. It is never longer than
 * `SMEAR_MAX` (the oldest samples are trimmed to that arc length): at a fast drop four samples span a cell or more,
 * a streak of three or four ball widths. Nothing when it has barely moved.
 */
const SMEAR_MAX = 2.5 * R
function smear(
  p: p5,
  all: { x: number; y: number; scale: number }[],
  color: string,
  sx: (x: number) => number,
  sy: (y: number) => number,
  k: number,
): void {
  if (all.length < 2) return
  // Walk back from the ball, keeping at most SMEAR_MAX of arc; the last kept segment is cut to fit.
  const pts: { x: number; y: number; scale: number }[] = [all[all.length - 1]]
  let len = 0
  for (let i = all.length - 2; i >= 0; i--) {
    const a = pts[0]
    const b = all[i]
    const d = Math.hypot(b.x - a.x, b.y - a.y)
    if (len + d >= SMEAR_MAX) {
      const f = d > 1e-9 ? (SMEAR_MAX - len) / d : 0
      pts.unshift({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, scale: a.scale + (b.scale - a.scale) * f })
      len = SMEAR_MAX
      break
    }
    pts.unshift(b)
    len += d
  }
  if (pts.length < 2 || len < 0.12) return
  const n = pts.length - 1
  const left: [number, number][] = []
  const right: [number, number][] = []
  for (let i = 0; i <= n; i++) {
    const a = pts[Math.max(0, i - 1)]
    const b = pts[Math.min(n, i + 1)]
    const dx = sx(b.x) - sx(a.x)
    const dy = sy(b.y) - sy(a.y)
    const d = Math.hypot(dx, dy) || 1
    const r = R * k * pts[i].scale * (0.15 + 0.7 * (i / n))
    const nx = (-dy / d) * r
    const ny = (dx / d) * r
    left.push([sx(pts[i].x) + nx, sy(pts[i].y) + ny])
    right.push([sx(pts[i].x) - nx, sy(pts[i].y) - ny])
  }
  // Clear at the tail to about 0.3 at the ball, along the streak's own line. Straight onto the canvas, inside a
  // save and restore, so p5's note of the fill it last set stays true.
  const c = p.color(color)
  const rgb = `${Math.round(p.red(c))}, ${Math.round(p.green(c))}, ${Math.round(p.blue(c))}`
  const top = Math.min(0.3, 0.1 + 0.2 * (len / SMEAR_MAX))
  const ctx = p.drawingContext as CanvasRenderingContext2D
  const tail = pts[0]
  const head = pts[n]
  const g = ctx.createLinearGradient(sx(tail.x), sy(tail.y), sx(head.x), sy(head.y))
  g.addColorStop(0, `rgba(${rgb}, 0)`)
  g.addColorStop(0.55, `rgba(${rgb}, ${(top * 0.45).toFixed(3)})`)
  g.addColorStop(1, `rgba(${rgb}, ${top.toFixed(3)})`)
  ctx.save()
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.moveTo(left[0][0], left[0][1])
  for (let i = 1; i < left.length; i++) ctx.lineTo(left[i][0], left[i][1])
  for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1])
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function drawBackdrop(
  p: p5,
  u: Universe,
  cam: { x: number; y: number },
  k: number,
  view: Viewport,
  sx: (x: number) => number,
  sy: (y: number) => number,
): void {
  if (u.backdrop === 'plain') return
  const { w: W, h: H } = view
  // The cells the view has any of, and no more: every mark is in its own cell, or over its edge by less than `over`.
  const over = 0.05 + 4 / k
  const c0 = Math.floor(cam.x - W / 2 / k - over + 0.5)
  const c1 = Math.ceil(cam.x + W / 2 / k + over - 0.5)
  const r0 = Math.floor(cam.y - H / 2 / k - over + 0.5)
  const r1 = Math.ceil(cam.y + H / 2 / k + over - 0.5)
  const ink = p.color(u.theme.ink)
  p.push()
  if (u.backdrop === 'dots') {
    ink.setAlpha(46)
    p.noStroke()
    p.fill(ink)
    for (let c = c0; c <= c1; c++) {
      for (let r = r0; r <= r1; r++) {
        p.circle(sx(c - 0.5), sy(r - 0.5), Math.max(1.5, k * 0.012))
      }
    }
  } else if (u.backdrop === 'rules') {
    ink.setAlpha(26)
    p.stroke(ink)
    p.strokeWeight(1)
    for (let r = r0; r <= r1; r++) {
      const y = sy(r + 0.5)
      p.line(view.x, y, view.x + W, y)
    }
  } else if (u.backdrop === 'grid') {
    // The arcade's floor: a grid of faint lines, every cell.
    ink.setAlpha(22)
    p.stroke(ink)
    p.strokeWeight(1)
    for (let r = r0; r <= r1; r++) p.line(view.x, sy(r + 0.5), view.x + W, sy(r + 0.5))
    for (let c = c0; c <= c1; c++) p.line(sx(c + 0.5), view.y, sx(c + 0.5), view.y + H)
  } else if (u.backdrop === 'waves') {
    // The harbor's distance: a short wave-mark here and there, scattered, like a chart's. Sparse: every pier
    // already has its waterline, and marks in half the cells stood level with them.
    ink.setAlpha(34)
    p.stroke(ink)
    p.strokeWeight(Math.max(1, k * 0.012))
    p.noFill()
    for (let c = c0; c <= c1; c++) {
      for (let r = r0; r <= r1; r++) {
        if (hash(c, r, 3) > 0.3) continue
        const x = c - 0.5 + 0.15 + hash(c, r, 11) * 0.5
        const y = r - 0.5 + 0.15 + hash(c, r, 21) * 0.7
        const w = 0.16 + hash(c, r, 31) * 0.1
        p.beginShape()
        for (let i = 0; i <= 8; i++) {
          const f = i / 8
          p.vertex(sx(x + w * f), sy(y + 0.018 * Math.sin(f * Math.PI * 2)))
        }
        p.endShape()
      }
    }
  } else if (u.backdrop === 'flakes') {
    // Snow in the air: a flake or two a cell, scattered, small open rings of ink. No stock world asks for it yet.
    ink.setAlpha(60)
    p.stroke(ink)
    p.strokeWeight(1)
    p.noFill()
    for (let c = c0; c <= c1; c++) {
      for (let r = r0; r <= r1; r++) {
        const n = 1 + Math.floor(hash(c, r, 5) * 2)
        for (let i = 0; i < n; i++) p.circle(sx(c - 0.5 + hash(c, r, 13 + i)), sy(r - 0.5 + hash(c, r, 23 + i)), Math.max(2, k * (0.014 + hash(c, r, 33 + i) * 0.014)))
      }
    }
  } else if (u.backdrop === 'sprigs') {
    // The garden's paper: a sprig — two little leaves on a stalk — here and there. Sparse and faint: the ground
    // under the pieces has its own tufts, and a sprig in every other cell turned the paper to hatching.
    ink.setAlpha(36)
    p.stroke(ink)
    p.strokeWeight(Math.max(1, k * 0.012))
    for (let c = c0; c <= c1; c++) {
      for (let r = r0; r <= r1; r++) {
        if (hash(c, r, 4) > 0.28) continue
        const x = sx(c - 0.5 + 0.15 + hash(c, r, 12) * 0.7)
        const y = sy(r - 0.5 + 0.15 + hash(c, r, 22) * 0.7)
        const s = k * (0.05 + hash(c, r, 32) * 0.03)
        const lean = (hash(c, r, 42) - 0.5) * 0.6
        p.line(x, y, x + lean * s, y - s * 1.6)
        p.line(x + lean * s * 0.5, y - s * 0.8, x + lean * s * 0.5 - s * 0.7, y - s * 1.1)
        p.line(x + lean * s * 0.7, y - s * 1.15, x + lean * s * 0.7 + s * 0.7, y - s * 1.45)
      }
    }
  } else {
    // Stars: a dot or two a cell. None is smaller than STAR_MIN pixels across: a dot under a pixel lights or goes
    // out with where it falls between pixels, and as the camera glided the smallest stars blinked on and off.
    p.noStroke()
    for (let c = c0; c <= c1; c++) {
      for (let r = r0; r <= r1; r++) {
        const n = 1 + Math.floor(hash(c, r, 1) * 2)
        for (let i = 0; i < n; i++) {
          const fx = hash(c, r, 10 + i)
          const fy = hash(c, r, 20 + i)
          const size = STAR_MIN + hash(c, r, 30 + i) * 0.8
          const star = p.color(u.theme.ink)
          star.setAlpha(40 + hash(c, r, 40 + i) * 70)
          p.fill(star)
          p.circle(sx(c - 0.5 + fx), sy(r - 0.5 + fy), size)
        }
      }
    }
  }
  p.pop()
}

/**
 * The cut between worlds: an iris that closes on the portal the ball went
 * into, in the ink of the world being left, and opens on the portal it
 * comes out of. A door, not a glitch.
 */
function drawTransitions(
  p: p5,
  show: Show,
  t: number,
  here: ShowPoint,
  sx: (x: number) => number,
  sy: (y: number) => number,
  view: Viewport,
  alone: boolean,
): void {
  const u = here.universe
  const seg = here.placed.lane.segs[here.seg]
  const { w: W, h: H } = view

  if (here.placed.piece.name === 'portal' && seg.portal) {
    // How near the cut, by the clock rather than the eased path: 1 at the
    // cut, 0 where the transit starts going in or ends coming out.
    const f = seg.portal === 'out' ? here.raw : 1 - here.raw
    const shade = seg.portal === 'in' && u.index > 0 && !alone ? show.universe(u.index - 1).theme.ink : u.theme.ink
    // The iris closes over the whole way in and opens over the whole way
    // out, at an even pace: shut only at the cut, never held there.
    const radius = Math.hypot(W, H) * 0.6 * (1 - f)
    const rim = Math.hypot(W, H)
    p.push()
    p.noFill()
    p.stroke(shade)
    p.strokeWeight(rim)
    p.circle(sx(here.x), sy(here.y), radius * 2 + rim)
    p.pop()
  }
  // The very first frames of the show: fade up from ink.
  if (t < TRANSIT * 2 && u.index === 0 && here.local < TRANSIT * 2) {
    const c = p.color(u.theme.ink)
    c.setAlpha(255 * (1 - clamp(t / (TRANSIT * 2))))
    p.push()
    p.noStroke()
    p.fill(c)
    p.rect(view.x + W / 2, view.y + H / 2, W, H)
    p.pop()
  }
}
