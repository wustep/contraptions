/**
 * What the player takes of the stage, in CSS pixels: in from the right, the strip its card covers while it is out; and
 * up from the foot, as far as whatever of it is out, the card or the bar alone. The shell keeps both (`shell.ts`),
 * easing them as the card comes and goes, and says the first to the stylesheet too, as `--room-r`.
 *
 * The card floats over the stage, and the canvas runs on under it to the window's edge. So nothing is resized: a
 * canvas frames its picture in what the card leaves (`framed`), and the picture moves over as the card comes; and a
 * sheet scrolls on under it (`catalog.ts`). (On a small screen there is no room to float in, and the stage itself ends
 * where the card begins.)
 */
export const room = { right: 0, foot: 0 }

export interface Frame {
  /** The part of the canvas beside the card: what the picture is fitted to. */
  w: number
  h: number
  /**
   * What to paint, for a drawing that spreads evenly about its own middle: centred on the clear part, and wide enough
   * from there to reach the canvas's right edge. It runs off the left one, where the canvas cuts it.
   */
  view: { x: number; y: number; w: number; h: number }
}

/** A canvas `w` × `h` with the player over it. */
export const framed = (w: number, h: number): Frame => ({
  w: Math.max(1, w - room.right),
  h,
  view: { x: -room.right, y: 0, w: w + room.right, h },
})

/** The same with nothing over it: a file is the whole picture, whatever is on the screen. */
export const whole = (w: number, h: number): Frame => ({ w, h, view: { x: 0, y: 0, w, h } })
