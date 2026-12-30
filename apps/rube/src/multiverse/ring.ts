import { lerp } from '../../../../src/core/ease'
import { disc, paint, type G } from './kit'

/**
 * The ring round the ball you are on, in several hands to choose from: `?ring=1` is the one it has, 2 to 5 are the
 * others, and 0 is the one it had.
 *
 * That was a white line with a dark one showing on either side of it, and on a light world, where white is not seen, it
 * was two grey rings. The others have the dark line on the outside only. On a dark world the light one is seen and on a
 * light world the dark one, so it is one thin line wherever the ball goes.
 */

/** The ball you are on as it was drawn, in pixels. */
export interface Sight {
  x: number
  y: number
  r: number
  /** Pixels to a CSS pixel. */
  px: number
  /** How far off the camera is: 0 on a ride, and 1 where the ball is one of a wall of them. */
  far: number
  /** How far the ring has come out from behind the ball, from 0 to 1. */
  out: number
}

/** A light line `gap` from the ball, and a dark one right outside it. */
function line(g: G, { x, y, r, out }: Sight, gap: number, lw: number, light: string, dark: string): void {
  const at = r + (gap + lw / 2) * out
  disc(g, x, y, at + lw)
  paint(g, null, dark, lw)
  disc(g, x, y, at)
  paint(g, null, light, lw)
}
const white = (a: number) => `rgba(255,255,255,${a})`
const night = (a: number) => `rgba(14,18,40,${a})`

export const RINGS: ((g: G, at: Sight) => void)[] = [
  // As it was.
  (g, { x, y, r, px, out }) => {
    const lw = Math.max(1.5 * px, r * 0.075)
    disc(g, x, y, r * (1 + 0.52 * out) + lw * out)
    paint(g, null, night(0.3), lw * 2.4)
    paint(g, null, white(0.92), lw)
  },
  // The nearer the camera, the fainter: on a ride the ball is in the middle of the screen anyway.
  (g, at) => {
    const { r, px, far } = at
    const lw = Math.max(px * lerp(1.1, 1.3, far), r * 0.034)
    line(g, at, r * lerp(0.28, 0.44, far) + px * 0.7, lw, white(lerp(0.5, 0.82, far)), night(lerp(0.3, 0.44, far)))
  },
  // Where it was, and a hairline.
  (g, at) => {
    const { r, px } = at
    line(g, at, r * 0.52 + px, Math.max(px, r * 0.034), white(0.7), night(0.3))
  },
  // Close in, like a collar.
  (g, at) => {
    const { r, px } = at
    line(g, at, Math.max(2.2 * px, r * 0.14), Math.max(1.2 * px, r * 0.045), white(0.8), night(0.36))
  },
  // The ball's blue, pale and deep.
  (g, at) => {
    const { r, px } = at
    line(g, at, r * 0.34 + px, Math.max(1.15 * px, r * 0.04), 'rgba(196,209,255,0.85)', 'rgba(18,40,135,0.46)')
  },
  // None on a ride. It comes as the camera goes back.
  (g, at) => {
    const { r, px, far } = at
    line(g, at, r * 0.44 + px * 0.7, Math.max(1.3 * px, r * 0.034), white(0.82 * far), night(0.44 * far))
  },
]
