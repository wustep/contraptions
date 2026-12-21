import { R } from '../../../../parts'
import { frame, hash, scenery } from './kit'
import type { WorldKey } from './worlds'

/**
 * Every life is its own picture.
 *
 * At home the show is the plain full frame. The lives she jumps into are pictures of other kinds, so a jump changes
 * not only the world but the film it is in:
 *
 * - **The movie star's life** (the premiere, and the alley behind the theatre) is in widescreen: the frame closes to
 *   2.39:1 between black bars, with a soft vignette and a fine grain, a picture made for a cinema.
 * - **The kung fu picture** (the dojo) is an old print in scope: faded warm, its blacks lifted, heavy grain that
 *   dances a frame at a time, a scratch or two down the emulsion, dust, and a darker edge.
 *
 * - **The hot dog life** is a soft-focus romance: the full frame, its edges gone to a soft pink haze as if the
 *   lens were gauzed. It ends as an old romance does, the picture closing on her in a heart.
 * - **Raccacoonie** is a cartoon, drawn clean; it opens on her the way a cartoon does, in a round iris that blooms
 *   out to the frame, and ends with the iris closing on her.
 *
 * The rest are left as they are: the surf and everywhere at once a storm of pictures
 * of their own, Jobu's dark and the rocks plain. Back home, the picture is the plain full frame again.
 *
 * Drawn over everything in its world (after the eyes), against the frame as it is on the stage. The bars keep a band
 * 2.39 times as wide as it is tall, or the whole frame where the stage is wider than that already. A flicker before a
 * jump shows the next world in its own picture, as a jump in the film would. The grain and scratches are worked out
 * from the show's clock, at 24 a second, so a scrubbed frame is the frame that played. Nothing in them flashes: the
 * print's grain is fine and dim, and its brightness does not flicker. With reduced motion the grain holds still and
 * the scratches and dust are left out.
 */

export type Look = 'scope' | 'print' | 'dream' | 'tape' | 'tube' | 'cartoon'

/** The worlds that are pictures of their own, and which. */
export const LOOKS: Partial<Record<WorldKey, Look>> = { premiere: 'scope', dojo: 'print', hotdog: 'dream', hibachi: 'cartoon' }

const SCOPE = 2.39
/** Grain changes 24 times a second, as a film's frames do. */
const FPS = 24

/** A tile of grain, made once: grey noise about mid-grey, for an overlay. */
let grainTile: HTMLCanvasElement | null = null
function grain(): HTMLCanvasElement | null {
  if (grainTile || typeof document === 'undefined') return grainTile
  const n = 192
  const c = document.createElement('canvas')
  c.width = n
  c.height = n
  const g = c.getContext('2d')
  if (!g) return null
  const img = g.createImageData(n, n)
  for (let i = 0; i < n * n; i++) {
    // Two octaves, so it is grain and not pixels.
    const v = 128 + (hash(i, 3) - 0.5) * 150 + (hash(Math.floor(i / 2), 9) - 0.5) * 60
    img.data[i * 4] = v
    img.data[i * 4 + 1] = v
    img.data[i * 4 + 2] = v
    img.data[i * 4 + 3] = 255
  }
  g.putImageData(img, 0, 0)
  grainTile = c
  return c
}

/** The bars' band in pixels, top and bottom, for a frame `w` × `h` pixels, keeping at least `least` of its height. */
export const band = (w: number, h: number, least = 0): { top: number; bottom: number } => {
  const keep = Math.min(h, Math.max(least * h, w / SCOPE))
  const bar = (h - keep) / 2
  return { top: bar, bottom: h - bar }
}

/** The share of a 16:9 frame's height the scope band keeps: for the checks, and for framing what must be seen. */
export const SCOPE_KEEP = 16 / 9 / SCOPE
/** How much of a 16:9 frame's height is picture in `world`. */
export const keepOf = (look: Look | undefined): number => (look === 'scope' || look === 'print' ? SCOPE_KEEP : 1)
export const keepIn = (world: WorldKey): number => keepOf(LOOKS[world])

function paintGrain(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number, strength: number, scale: number): void {
  const tile = grain()
  if (!tile) return
  const f = Math.floor(t * FPS)
  ctx.save()
  ctx.globalCompositeOperation = 'overlay'
  ctx.globalAlpha = strength
  const pattern = ctx.createPattern(tile, 'repeat')
  if (pattern) {
    // A new offset each film frame, so it dances; scaled so its grain is a few pixels whatever the stage.
    const ox = hash(f, 1) * tile.width
    const oy = hash(f, 2) * tile.height
    pattern.setTransform(new DOMMatrix([scale, 0, 0, scale, x - ox * scale, y - oy * scale]))
    ctx.fillStyle = pattern
    ctx.fillRect(x, y, w, h)
  }
  ctx.restore()
}

function paintVignette(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, a: number, warm = false): void {
  // An ellipse the frame's shape: a circle in a space squashed to it, clear in the middle, darkest in the corners.
  ctx.save()
  ctx.translate(x + w / 2, y + h / 2)
  ctx.scale(1, h / w)
  const g = ctx.createRadialGradient(0, 0, 0.36 * w, 0, 0, 0.72 * w)
  const c = warm ? '30, 16, 6' : '0, 0, 0'
  g.addColorStop(0, `rgba(${c}, 0)`)
  g.addColorStop(1, `rgba(${c}, ${a})`)
  ctx.fillStyle = g
  ctx.fillRect(-w / 2, -w / 2, w, w)
  ctx.restore()
}

/** The old print's wear: a scratch or two, and dust, each lasting a frame or a few. */
function paintWear(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number, px: number): void {
  const f = Math.floor(t * FPS)
  // The thinnest a scratch goes: a pixel of the canvas, in the drawing's own units. (Not 1: in a panel of everywhere at
  // once the units are scene cells, and a scratch a cell wide was a broad grey bar across the dojo's panel.)
  const hair = pixelOf(ctx)
  ctx.save()
  // Scratches: a long one that stays a while and wanders, and short ones now and then.
  const run = Math.floor(f / 30)
  if (hash(run, 21) < 0.7) {
    const sx = x + w * (0.12 + 0.76 * hash(run, 22)) + Math.sin(f * 0.7) * px * 1.5
    ctx.strokeStyle = `rgba(250, 240, 220, ${0.16 + 0.08 * hash(f, 23)})`
    ctx.lineWidth = Math.max(hair, px * 0.9)
    ctx.beginPath()
    ctx.moveTo(sx, y)
    ctx.lineTo(sx + px * 2 * (hash(run, 24) - 0.5), y + h)
    ctx.stroke()
  }
  if (hash(f, 25) < 0.3) {
    const sx = x + w * hash(f, 26)
    const y0 = y + h * hash(f, 27) * 0.6
    ctx.strokeStyle = `rgba(20, 12, 6, ${0.22 + 0.15 * hash(f, 28)})`
    ctx.lineWidth = Math.max(hair, px * 0.7)
    ctx.beginPath()
    ctx.moveTo(sx, y0)
    ctx.lineTo(sx, y0 + h * (0.15 + 0.3 * hash(f, 29)))
    ctx.stroke()
  }
  // Dust: a few dark flecks and hairs, new each frame.
  const nDust = Math.floor(hash(f, 30) * 4)
  for (let i = 0; i < nDust; i++) {
    const dx = x + w * hash(f, 31 + i)
    const dy = y + h * hash(f, 41 + i)
    const r = px * (0.8 + 2.2 * hash(f, 51 + i))
    ctx.fillStyle = `rgba(16, 10, 6, ${0.35 + 0.3 * hash(f, 61 + i)})`
    ctx.beginPath()
    if (hash(f, 71 + i) < 0.3) {
      ctx.ellipse(dx, dy, r * 3.5, r * 0.35, hash(f, 81 + i) * Math.PI, 0, Math.PI * 2)
    } else {
      ctx.ellipse(dx, dy, r, r * 0.8, 0, 0, Math.PI * 2)
    }
    ctx.fill()
  }
  ctx.restore()
}

/** Scanlines: a tile one line dark in three, made once. */
let linesTile: HTMLCanvasElement | null = null
function scanlines(): HTMLCanvasElement | null {
  if (linesTile || typeof document === 'undefined') return linesTile
  const c = document.createElement('canvas')
  c.width = 1
  c.height = 3
  const g = c.getContext('2d')
  if (!g) return null
  g.fillStyle = 'rgba(0, 0, 0, 0.22)'
  g.fillRect(0, 2, 1, 1)
  linesTile = c
  return c
}

/** A VHS tape's wear: scanlines, a soft bloom, and the tracking band rolling slowly down it. */
function paintTape(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, t: number, calm: boolean, px: number, lite: boolean): void {
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  ctx.fillStyle = 'rgba(46, 24, 70, 0.16)'
  ctx.fillRect(x, y, w, h)
  ctx.restore()
  const tile = scanlines()
  if (tile) {
    const pattern = ctx.createPattern(tile, 'repeat')
    if (pattern) {
      pattern.setTransform(new DOMMatrix([px, 0, 0, px, x, y]))
      ctx.fillStyle = pattern
      ctx.fillRect(x, y, w, h)
    }
  }
  if (lite) return
  paintGrain(ctx, x, y, w, h, t, 0.14, px)
  if (!calm) {
    // The tracking band: a soft lighter streak of noise a twentieth of the picture tall, rolling down every 8 s.
    const u = ((t / 8) % 1) * 1.3 - 0.15
    const by = y + u * h
    const bh = h * 0.05
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, by, w, bh)
    ctx.clip()
    paintGrain(ctx, x, by, w, bh, t + 0.5, 0.5, px * 0.8)
    const g = ctx.createLinearGradient(0, by, 0, by + bh)
    g.addColorStop(0, 'rgba(255, 255, 255, 0)')
    g.addColorStop(0.5, 'rgba(255, 255, 255, 0.12)')
    g.addColorStop(1, 'rgba(255, 255, 255, 0)')
    ctx.fillStyle = g
    ctx.fillRect(x, by, w, bh)
    ctx.restore()
  }
  paintVignette(ctx, x, y, w, h, 0.38)
}

/**
 * Where a look's picture is in a frame `h` high, between its bars: null when it has none. A panel cuts its world to
 * this first, so no hairline of a bright world shows round the bars, where the panel's own edge is softened.
 */
export function pictureOf(look: Look, w: number, h: number, least = 0): { top: number; bottom: number } | null {
  return look === 'scope' || look === 'print' ? band(w, h, least) : null
}

/**
 * A look painted into the rectangle (x, y, w, h), in the drawing's current units, over what is already there: the
 * whole frame of a world, or one panel of everywhere at once. `px` is one pixel of the stage in those units; `t` is
 * the show's clock, held still when `calm`. A panel narrower than widescreen keeps at least `least` of its height
 * between its bars, so a tall one is not all bars. A `lite` picture, for the many small panels of everywhere at once,
 * is only its grade and its bars (and the tape's scanlines): no grain, wear or vignette, which cost too much a panel.
 */
export function paintPicture(ctx: CanvasRenderingContext2D, look: Look, x: number, y: number, w: number, h: number, t: number, calm: boolean, px: number, least = 0, lite = false): void {
  const { top, bottom } = pictureOf(look, w, h, least) ?? { top: 0, bottom: h }
  if (calm) t = 0
  // A cartoon is drawn clean: its picture is only its irises (`IRISES`).
  if (look === 'cartoon') return
  if (look === 'print') {
    // Faded and warm: the blacks lifted toward a brown, the whole a little yellowed.
    ctx.save()
    ctx.globalCompositeOperation = 'multiply'
    ctx.fillStyle = 'rgba(236, 214, 178, 0.55)'
    ctx.fillRect(x, y, w, h)
    ctx.globalCompositeOperation = 'screen'
    ctx.fillStyle = 'rgba(52, 32, 18, 0.5)'
    ctx.fillRect(x, y, w, h)
    ctx.restore()
    if (!lite) {
      paintGrain(ctx, x, y + top, w, bottom - top, t, 0.3, px * 1.4)
      if (!calm) paintWear(ctx, x, y + top, w, bottom - top, t, px)
      paintVignette(ctx, x, y + top, w, bottom - top, 0.5, true)
    }
  } else if (look === 'dream') {
    // The edges gone soft into a pink haze, as through a gauzed lens; the room still there under it.
    ctx.save()
    ctx.translate(x + w / 2, y + h / 2)
    ctx.scale(1, h / w)
    const g = ctx.createRadialGradient(0, 0, 0.34 * w, 0, 0, 0.68 * w)
    g.addColorStop(0, 'rgba(255, 236, 238, 0)')
    g.addColorStop(0.6, 'rgba(255, 236, 238, 0.2)')
    g.addColorStop(1, 'rgba(255, 240, 242, 0.5)')
    ctx.fillStyle = g
    ctx.fillRect(-w / 2, -w / 2, w, w)
    ctx.restore()
  } else if (look === 'tape') {
    paintTape(ctx, x, y, w, h, t, calm, px, lite)
  } else if (look === 'tube') {
    // Under office tubes: everything gone a little green and flat.
    ctx.save()
    ctx.globalCompositeOperation = 'multiply'
    ctx.fillStyle = 'rgba(208, 236, 214, 0.6)'
    ctx.fillRect(x, y, w, h)
    ctx.globalCompositeOperation = 'screen'
    ctx.fillStyle = 'rgba(24, 38, 30, 0.35)'
    ctx.fillRect(x, y, w, h)
    ctx.restore()
    if (!lite) paintVignette(ctx, x, y, w, h, 0.22)
  } else if (!lite) {
    paintGrain(ctx, x, y + top, w, bottom - top, t, 0.12, px * 1.1)
    paintVignette(ctx, x, y + top, w, bottom - top, 0.32)
  }
  if (top > 0.5 * px) {
    ctx.fillStyle = '#000000'
    ctx.fillRect(x - px, y - px, w + 2 * px, top + px)
    ctx.fillRect(x - px, y + bottom, w + 2 * px, h - bottom + px)
  }
}

/** One pixel of the stage in the drawing's current units: from the canvas's transform. */
export function pixelOf(ctx: CanvasRenderingContext2D): number {
  const m = ctx.getTransform()
  return 1 / Math.max(1e-6, Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)))
}

/** Whether the viewer asks for reduced motion, now: for the pictures drawn inside other parts (the panels). */
const MOTION = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null
export const prefersCalm = (): boolean => !!MOTION?.matches

/** The look of each world as a panel of everywhere at once (by its skin's key), and as the surf flies through it. */
export const PANEL_LOOKS: Record<string, Look> = {
  premiere: 'scope',
  alley: 'scope',
  dojo: 'print',
  hotdog: 'dream',
  karaoke: 'tape',
  irs: 'tube',
  // The film's other lives: the movie star's in scope, the IRS building's under its tubes, the old photograph in print,
  // and the thumbnail and the anime city on tape.
  spotlight: 'scope',
  set: 'scope',
  riot: 'tube',
  maid: 'tube',
  sepia: 'print',
  conspiracy: 'tape',
  cyberpunk: 'tape',
}

/* ------------------------------------------------------------------ irises */

/** An iris: the picture closing on her, or opening from her, through a hole in the black. */
export interface Iris {
  /** Show seconds it starts and has finished. */
  from: number
  to: number
  open: boolean
  shape: 'round' | 'heart'
  /** Its radius when shut on her, cells. */
  small: number
}

/** The lives' irises: the romance closes on her in a heart; the cartoon opens on her and closes on her, round. */
export const IRISES: Partial<Record<WorldKey, Iris[]>> = {
  hotdog: [{ from: 105.85, to: 106.731, open: false, shape: 'heart', small: 1.35 }],
  hibachi: [
    { from: 106.731, to: 107.4, open: true, shape: 'round', small: 1.35 },
    { from: 120.3, to: 120.953, open: false, shape: 'round', small: 1.1 },
  ],
}

/** How far open an iris is at `t`, 0 shut on her to 1 the whole frame; null outside it. */
export function irisAt(iris: Iris, t: number): number | null {
  if (t < iris.from || t > iris.to) return null
  const u = (t - iris.from) / (iris.to - iris.from)
  // Opening: quick from her and slowing to the frame. Closing: slow from the frame, quickening onto her. The heart is
  // scaled, not grown (`paintIris`), so it closes at an even pace.
  if (iris.shape === 'heart') return 1 - u
  return iris.open ? 1 - (1 - u) ** 3 : 1 - u * u * u
}

/**
 * Where an iris's hole is at `t`: on her, a little smoothed, so it rides with her and does not shake with every bounce.
 * One that closes ends on the jump, where she is already in the next world's cells, so it looks no further than just
 * before it, or its last frames slide off her.
 */
export function irisOn(iris: Iris, where: (t: number) => [number, number], t: number): [number, number] {
  const last = iris.open ? iris.to : iris.to - 1e-6
  let x = 0
  let y = 0
  for (let j = -3; j <= 3; j++) {
    const [wx, wy] = where(Math.max(iris.from, Math.min(last, t + j * 0.03)))
    x += wx / 7
    y += wy / 7
  }
  return [x, y]
}

/** A heart about (0, 0), `r` across its widest half, its middle where the ball is. */
function heartPath(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  // (Enough of them that the lobes are round with the whole frame in it.)
  const n = 200
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2
    const hx = 16 * Math.sin(a) ** 3
    const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))
    const px = x + (hx / 16) * r
    const py = y + ((hy + 2.5) / 16) * r
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
}

/** The black round an iris's hole, over the whole frame (x, y, w, h), the hole at (cx, cy), all in pixels. */
function paintIris(ctx: CanvasRenderingContext2D, iris: Iris, open: number, x: number, y: number, w: number, h: number, cx: number, cy: number, k: number): void {
  // Wide open is past the frame's far corner from her.
  const far = Math.max(Math.hypot(cx - x, cy - y), Math.hypot(cx - x - w, cy - y), Math.hypot(cx - x, cy - y - h), Math.hypot(cx - x - w, cy - y - h))
  const small = iris.small * k
  // A heart's cleft dips to a sixth of it above her: wide open, that is over the frame's top too, so nothing of it is
  // in the frame until it starts to close; and it shrinks by the same ratio each moment, or the cleft hangs in the
  // frame alone and the rest of it comes in all at once.
  const r = iris.shape === 'heart' ? small * (Math.max(far * 1.5, (cy - y) / 0.15) / small) ** open : small + (far * 1.05 - small) * open
  ctx.save()
  ctx.beginPath()
  ctx.rect(x - 2, y - 2, w + 4, h + 4)
  if (iris.shape === 'heart') heartPath(ctx, cx, cy, r)
  else ctx.arc(cx, cy, r, 0, Math.PI * 2, true)
  ctx.fillStyle = '#000000'
  ctx.fill('evenodd')
  ctx.restore()
}

/** The picture a world is in, over everything in it. */
export interface Picture {
  look: Look
  /** With reduced motion asked for, the grain holds still and the print shows no scratches or dust coming and going. */
  calm: () => boolean
  /** Its irises, and where she is (its own cells), for them to close on. */
  irises?: Iris[]
  where?: (t: number) => [number, number]
  /**
   * Step-printing (the movie star's alley): how much of it there is at `t`, its steps a second, and who is
   * smeared (their places at a moment, in the world's cells, and their colours).
   */
  steps?: { at: (t: number) => number; rate: number; who: (t: number) => { x: number; y: number; color: string }[] }
}

/** How many points a step-print smear is laid through, and how much there is of it at the ball. */
const SMEAR_N = 18
const SMEAR_A = 0.42
/**
 * The step-print's smear: one tapered streak down the way each of them has come since a few steps ago, its tail held
 * on a step while they go on, so what moves goes in a stuttering streak while the ball itself, and everything it
 * strikes, keeps real time. (One shape each. Discs held at the steps behind her were three more balls in the picture.)
 */
function paintSmears(ctx: CanvasRenderingContext2D, steps: NonNullable<Picture['steps']>, t: number, k: number): void {
  const amount = steps.at(t)
  if (amount <= 0.001) return
  const tail = (Math.floor(t * steps.rate) - 2.5) / steps.rate
  const ways = Array.from({ length: SMEAR_N + 1 }, (_, i) => steps.who(t + ((tail - t) * i) / SMEAR_N))
  ctx.save()
  ways[0].forEach((now, who) => {
    const way = ways.map((w) => w[who]).filter((g) => g !== undefined)
    // How far down it each point is; one that has hardly moved (him waiting) has none, and a short one is fainter.
    const along = [0]
    for (let i = 1; i < way.length; i++) along.push(along[i - 1] + Math.hypot(way[i].x - way[i - 1].x, way[i].y - way[i - 1].y))
    const len = along[along.length - 1]
    const shown = Math.min(1, Math.max(0, (len - 0.5 * R) / (3 * R)))
    if (shown <= 0.01) return
    const left: [number, number][] = []
    const right: [number, number][] = []
    way.forEach((g, i) => {
      const a = way[Math.max(0, i - 1)]
      const b = way[Math.min(way.length - 1, i + 1)]
      const d = Math.hypot(b.x - a.x, b.y - a.y)
      if (d < 1e-6) return
      const half = 0.92 * R * (1 - along[i] / len)
      const nx = (-(b.y - a.y) / d) * half
      const ny = ((b.x - a.x) / d) * half
      left.push([(g.x + nx) * k, (g.y + ny) * k])
      right.push([(g.x - nx) * k, (g.y - ny) * k])
    })
    // Under them, not over: their own disc is left out of it.
    ctx.save()
    ctx.beginPath()
    ctx.rect((now.x - len - 1) * k, (now.y - len - 1) * k, 2 * (len + 1) * k, 2 * (len + 1) * k)
    ctx.arc(now.x * k, now.y * k, R * k * 1.02, 0, Math.PI * 2, true)
    ctx.clip('evenodd')
    const c = parseInt(now.color.slice(1), 16)
    ctx.fillStyle = `rgba(${(c >> 16) & 255}, ${(c >> 8) & 255}, ${c & 255}, ${SMEAR_A * amount * shown})`
    ctx.beginPath()
    ;[...left, ...right.reverse()].forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)))
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  })
  ctx.restore()
}

export const film = scenery<Picture>({
  name: 'film',
  draw: () => {},
  over: (p, pic, c) => {
    const ctx = p.drawingContext as CanvasRenderingContext2D
    const f = frame(p, c.k)
    const k = c.k
    // One pixel of the stage, in this drawing's units (the canvas may be drawn at a scale).
    const px = Math.max(0.5, ((f.y1 - f.y0) * k) / 540)
    if (pic.steps && !pic.calm()) paintSmears(ctx, pic.steps, c.t, k)
    paintPicture(ctx, pic.look, f.x0 * k, f.y0 * k, (f.x1 - f.x0) * k, (f.y1 - f.y0) * k, c.t, pic.calm(), px)
    for (const iris of pic.irises ?? []) {
      const open = irisAt(iris, c.t)
      if (open === null || !pic.where) continue
      const [x, y] = irisOn(iris, pic.where, c.t)
      paintIris(ctx, iris, open, f.x0 * k, f.y0 * k, (f.x1 - f.x0) * k, (f.y1 - f.y0) * k, x * k, y * k, k)
    }
  },
})
