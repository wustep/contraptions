import { ctxOf } from '../multiverse/kit'
import { boxOf, coloursOf, drawSolo, solo, type Box, type Solo, type Which } from '../multiverse/solo'
import type { Painters, Picture } from './painters'

/** Cells to the shorter side of a tile, at the least. */
const LEAST = 3
/** The longest edge a file is painted to. Past this a browser hands back an empty canvas instead of a big one. */
const EDGE = 8192
/** Milliseconds a thing has kept its size for before it is painted anew at it: until then it is only drawn larger or smaller. */
export const SETTLED = 160

/** Pixels to a pixel of the page: on the screen, or for a file of a picture `w` by `h` that is supersampled by `scale`. */
export function density(scale = 1, w = 0, h = 0): number {
  const px = Math.min(2, window.devicePixelRatio || 1)
  return w && h ? Math.max(px, Math.min(px * scale, EDGE / Math.max(w, h))) : px
}

/** One contraption running by itself on a small canvas: a tile of the sheet, or a picture in a list. */
export class Tile {
  /** Whether there is anything on it yet. */
  bare = true
  /** The time it was last painted at, so that one that stands still is painted once. */
  private at: number | null = null
  private seed = ''
  private solo: Solo | null = null
  private box: Box | null = null
  private ground: Picture | null = null
  /** The size it is on the way at, if it is; and that it is of. */
  private asked = 0
  private wide = 0
  readonly which: Which
  readonly canvas: HTMLCanvasElement
  private painters: Painters
  /** Seconds it is ahead of the time it is given, so that no two side by side are in step. */
  private ahead: number

  constructor(which: Which, canvas: HTMLCanvasElement, painters: Painters, ahead = 0) {
    this.which = which
    this.canvas = canvas
    this.painters = painters
    this.ahead = ahead
    canvas.width = canvas.height = 0
  }

  /** Have its ground painted, if it has not been, for a picture `w` by `h` pixels. `near` is the painters'. */
  ready(seed: string, w: number, h: number, near: () => number | null): void {
    if (seed !== this.seed) {
      this.rest(true)
      this.seed = seed
      this.solo = null
      // Until there is a picture there is the colour of one.
      this.canvas.style.backgroundColor = coloursOf(this.which.realm, seed).ground
    }
    if (this.wide === w || this.asked === w) return
    const s = (this.solo ??= solo(this.which, seed))
    const box = boxOf(s, w, h, LEAST)
    this.asked = w
    void this.painters.paint(s, seed, box, near).then((picture) => {
      // Of another seed, or another size, by now.
      if (this.solo !== s || this.asked !== w) return void picture?.close?.()
      this.asked = 0
      if (!picture) return
      this.ground?.close?.()
      this.ground = picture
      this.box = box
      this.wide = w
      this.at = null
    })
  }

  /** Paint it as it is at `t`; false if there was nothing to paint, or nothing had changed. */
  paint(t: number): boolean {
    const { canvas, ground, box, solo: s } = this
    if (!ground || !box || !s || t === this.at) return false
    if (canvas.width !== ground.width || canvas.height !== ground.height) {
      canvas.width = ground.width
      canvas.height = ground.height
    }
    this.draw(ctxOf(canvas), ground, box, s, t)
    this.at = t
    this.bare = false
    return true
  }

  private draw(g: ReturnType<typeof ctxOf>, ground: Picture, box: Box, s: Solo, t: number): void {
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.globalAlpha = 1
    g.drawImage(ground, 0, 0)
    g.setTransform(box.k, 0, 0, box.k, -box.x0 * box.k, -box.y0 * box.k)
    drawSolo(g, s, box, t + this.ahead)
  }

  /** The same picture `w` by `h`, for a file; null if it was no longer wanted. */
  async still(seed: string, w: number, h: number, t: number): Promise<HTMLCanvasElement | null> {
    const s = this.seed === seed && this.solo ? this.solo : solo(this.which, seed)
    const box = boxOf(s, w, h, LEAST)
    const ground = await this.painters.paint(s, seed, box)
    if (!ground) return null
    const canvas = document.createElement('canvas')
    canvas.width = ground.width
    canvas.height = ground.height
    this.draw(ctxOf(canvas), ground, box, s, t)
    ground.close?.()
    return canvas
  }

  /** Out of sight, it lets go of its canvas; and, a long way out of it, of its ground. */
  rest(far: boolean): void {
    if (!this.bare) {
      this.canvas.width = this.canvas.height = 0
      this.bare = true
      this.at = null
    }
    if (!far) return
    this.ground?.close?.()
    this.ground = null
    this.wide = this.asked = 0
  }
}
