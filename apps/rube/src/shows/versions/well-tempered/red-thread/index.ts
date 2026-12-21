import type p5 from 'p5'
import type { Performance as ShowPerformance } from '../../../registry'
import recording from '../bach-bwv846.mp3'
import { creditsAt } from './credits'
import { flat } from './flat'
import { Loom } from './loom'
import { DURATION } from './music'
import { BOX, FRAME, RedThreadShow } from './show'

/**
 * Red Thread, put together. The loom is drawn by one WebGL picture that every stage shares (the live one, a still, a
 * video being saved), made when the first frame is asked for, and made again if the browser takes it back. Where there
 * is no WebGL 2 the same loom is drawn flat (`flat.ts`).
 */
let loom: Loom | null = null
let refused = false

/** The most pixels a frame is drawn at on a dense screen. */
const MOST = 4.2e6

function take(): Loom | null {
  if (loom && !loom.lost) return loom
  loom = null
  if (refused) return null
  try {
    loom = new Loom()
  } catch (why) {
    refused = true
    console.warn('Red Thread: drawn flat,', why)
  }
  return loom
}

function draw(p: p5, t: number, k: number): void {
  const ctx = p.drawingContext as CanvasRenderingContext2D
  const { width, height } = ctx.canvas
  // Where the frame's middle is on the canvas, and how many of its pixels a cell is, whatever the stage has done to it.
  const m = ctx.getTransform()
  // On a dense screen the picture stops at MOST pixels and is laid over the rest: finer than the eye there, and a third
  // of the work. A still or a saved video is on a canvas of one density, and always whole.
  const q = p.pixelDensity() > 1 ? Math.min(1, Math.sqrt(MOST / (width * height))) : 1
  const view = { w: Math.round(width * q), h: Math.round(height * q), cx: m.e * q, cy: m.f * q, tall: m.a * k * FRAME.cells * q }
  const picture = take()
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  if (picture) {
    picture.draw(t, view)
    ctx.drawImage(picture.canvas, 0, 0, width, height)
  } else flat(ctx, t, { w: width, h: height, cx: m.e, cy: m.f, tall: m.a * k * FRAME.cells })
  ctx.restore()
}

export const show = new RedThreadShow(draw, DURATION)

export async function load(): Promise<ShowPerformance> {
  return {
    show,
    duration: DURATION,
    camera: () => FRAME,
    // One room, one take: nothing to iris.
    cuts: () => false,
    overview: () => BOX,
    titles: creditsAt,
    soundtrack: {
      src: recording,
      offset: 0,
      credit: 'J. S. Bach, Prelude and Fugue in C major, BWV 846, performed for this show from the Mutopia Project’s public-domain edition, on Alexander Holm’s Salamander Grand Piano (CC BY 3.0)',
      href: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=5',
    },
  }
}
