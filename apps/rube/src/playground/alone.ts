import { saveWebm } from '../../../../src/core/capture'
import { FPS } from '../../../../src/core/constants'
import { clamp } from '../../../../src/core/ease'
import { framed, whole } from '../../../../src/core/room'
import { el } from '../../../../src/ui/shell'
import { ctxOf } from '../multiverse/kit'
import { boxOf, drawSolo, type Box, type Solo } from '../multiverse/solo'
import { density } from '../multiverse/still'
import type { Painters, Picture } from './painters'
import { SETTLED } from './tile'

/** One contraption by itself on the whole of the stage: its ground painted once, and all that moves on every frame. */
export interface Alone {
  /** The one that is on, or none. */
  open(solo: Solo | null, seed: string): void
  frame(t: number): void
  /** As it is at `t`, supersampled by `scale`, with nothing standing over it; null if it was gone before it was painted. */
  still(scale: number, t: number): Promise<HTMLCanvasElement | null>
  size(scale: number): [number, number]
  /** Once round, from `t`, as a video of what is on the screen. */
  record(filename: string, t: number, progress: (done: number) => void): Promise<void>
  destroy(): void
}

/** Cells to the shorter side of the stage, at the least. */
const LEAST = 3.8
/** Seconds its ground takes to come up. */
const RISE = 0.25
/** How much smaller the first is painted, to have something there until it has been painted in full. */
const ROUGH = 4

export function createAlone(host: HTMLElement, card: HTMLElement, painters: Painters): Alone {
  const canvas = el('canvas', { class: 'whole', role: 'img' })
  canvas.hidden = true
  host.append(canvas)
  const g = ctxOf(canvas)

  let solo: Solo | null = null
  let seed = ''
  /** The ground there is, what of it that is, and when it came. */
  let ground: { picture: Picture; box: Box; born: number } | null = null
  let asked: Box | null = null
  /** The size the stage was on the last frame, and when it last changed. */
  let was = ''
  let since = 0
  /** All that the picture on it was made from: one that stands still, paused, is painted once. */
  let drawn = ''
  /** A file is of all of the stage, whatever stands over it. */
  let filing = false

  const box = (w: number, h: number): Box => boxOf(solo!, w, h, LEAST, (filing ? whole : framed)(w, h).w)

  /** All that is in sight of it with the card out or away, at the nearer of the two: so the one ground does for both. */
  function reach(px: number): Box {
    const { clientWidth: w, clientHeight: h } = document.documentElement
    const page = document.body.classList
    // As the shell has it (`aim`): a phone's stage ends where the card begins, and on a window it is what is beside it.
    const beside = card.offsetLeft - 14
    const ways = [
      boxOf(solo!, w, h, LEAST),
      page.contains('stacked') ? boxOf(solo!, w, Math.max(1, card.offsetTop - 4), LEAST) : page.contains('small') ? boxOf(solo!, beside, h, LEAST) : boxOf(solo!, w, h, LEAST, beside),
    ]
    const of = (pick: (b: Box) => number, most: typeof Math.max) => most(...ways.map(pick))
    return { k: of((b) => b.k, Math.max) * px, x0: of((b) => b.x0, Math.min), y0: of((b) => b.y0, Math.min), x1: of((b) => b.x1, Math.max), y1: of((b) => b.y1, Math.max) }
  }
  const inside = (a: Box, b: Box) => a.x0 >= b.x0 - 0.01 && a.y0 >= b.y0 - 0.01 && a.x1 <= b.x1 + 0.01 && a.y1 <= b.y1 + 0.01

  function drop(): void {
    ground?.picture.close?.()
    ground = asked = null
  }

  function paint(on: typeof g, at: Box, px: number, t: number, under: typeof ground, rise = 1): void {
    const k = at.k * px
    on.setTransform(1, 0, 0, 1, 0, 0)
    on.globalAlpha = 1
    if (!under || rise < 1 || !inside(at, under.box)) {
      on.fillStyle = solo!.u.pal.ground
      on.fillRect(0, 0, on.canvas.width, on.canvas.height)
    }
    if (under) {
      const { picture, box: b } = under
      on.globalAlpha = rise
      on.imageSmoothingQuality = 'high'
      // On whole pixels, and at its own size if it is the size that is wanted: as sharp as it was painted.
      const [w, h] = [(b.x1 - b.x0) * k, (b.y1 - b.y0) * k]
      const same = Math.abs(w - picture.width) < 1 && Math.abs(h - picture.height) < 1
      on.drawImage(picture, Math.round((b.x0 - at.x0) * k), Math.round((b.y0 - at.y0) * k), same ? picture.width : w, same ? picture.height : h)
      on.globalAlpha = 1
    }
    on.setTransform(k, 0, 0, k, -at.x0 * k, -at.y0 * k)
    drawSolo(on, solo!, at, t)
  }

  function frame(t: number): void {
    if (!solo) return
    const px = density()
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    const [across, down] = [Math.round(w * px), Math.round(h * px)]
    if (canvas.width !== across || canvas.height !== down) {
      canvas.width = across
      canvas.height = down
    }
    const now = performance.now()
    const at = box(w, h)
    const size = `${w},${h},${px},${at.k}`
    if (size !== was) {
      was = size
      since = now
    }
    const rise = ground ? clamp((now - ground.born) / 1000 / RISE) : 0
    const drawing = [t, across, down, at.k, at.x0, at.y0, ground?.picture.width, rise].join()
    if (drawing !== drawn) paint(g, at, px, t, ground, rise)
    drawn = drawing
    // The first is painted at once, and another when what is wanted of it has changed and stayed so.
    if (asked || (ground && (now - since < SETTLED || (inside(at, ground.box) && at.k * px <= ground.box.k * 1.02)))) return
    const [mine, want] = [solo, reach(px)]
    asked = want
    const ask = (box: Box, near: number) => painters.paint(mine, seed, box, () => (asked === want ? near : null)).then((picture) => {
      if (solo !== mine || asked !== want) return void picture?.close?.()
      if (box === want) asked = null
      if (!picture) return
      ground?.picture.close?.()
      ground = { picture, box, born: ground?.born ?? performance.now() }
    })
    if (!ground) void ask({ ...want, k: want.k / ROUGH }, 0)
    void ask(want, 1)
  }

  const size = (scale: number): [number, number] => {
    const { clientWidth: w, clientHeight: h } = canvas
    const k = density(scale, w, h)
    return [Math.round(w * k), Math.round(h * k)]
  }

  return {
    open(next, from) {
      drop()
      solo = next
      seed = from
      was = ''
      drawn = ''
      canvas.hidden = !next
      if (next) canvas.setAttribute('aria-label', `${next.c.name}, with a ball going through it`)
      else canvas.width = canvas.height = 0
    },
    frame,
    size,
    async still(scale, t) {
      const mine = solo
      const { clientWidth: w, clientHeight: h } = canvas
      if (!mine) return null
      const k = density(scale, w, h)
      const at = boxOf(mine, w, h, LEAST)
      const under = { ...at, k: at.k * k }
      const picture = await painters.paint(mine, seed, under)
      if (!picture || solo !== mine) return picture?.close?.(), null
      const file = el('canvas')
      ;[file.width, file.height] = size(scale)
      paint(ctxOf(file), at, k, t, { picture, box: under, born: 0 })
      picture.close?.()
      return file
    },
    async record(filename, t, progress) {
      if (!solo) return
      filing = true
      try {
        await saveWebm(canvas, filename, Math.round(solo.loop * FPS), (i) => frame(t + i / FPS), progress)
      } finally {
        filing = false
      }
    },
    destroy() {
      drop()
      solo = null
      canvas.remove()
    },
  }
}
