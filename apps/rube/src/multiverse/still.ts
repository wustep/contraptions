import type { Atlas } from './atlas'
import { Stage } from './stage'

/** The longest edge a file is painted to. Past this a browser hands back an empty canvas instead of a big one. */
const EDGE = 8192
/** Milliseconds a file waits for more of what is in it to be painted, before it goes without. */
export const PATIENCE = 4000

/** Pixels to a pixel of the page: on the screen, or for a file of a picture `w` by `h` that is supersampled by `scale`. */
export function density(scale = 1, w = 0, h = 0): number {
  const px = Math.min(2, window.devicePixelRatio || 1)
  return w && h ? Math.max(px, Math.min(px * scale, EDGE / Math.max(w, h))) : px
}

/**
 * The picture that is on a stage `w` by `h`, for a file: `times` the size, and with nothing in it still to come. Another
 * stage paints it, that nobody sees, and takes as long as it takes, while the one on the screen goes on. `draw` is asked
 * to paint it there until it is done, and `progress` told how much of it is, from 0 to 1. Null if, as `wanted` has it, it
 * is no longer asked for.
 */
export async function still(
  host: HTMLElement,
  atlas: Atlas,
  [w, h]: [number, number],
  times: number,
  draw: (on: Stage) => void,
  wanted: () => boolean,
  progress?: (done: number) => void,
): Promise<HTMLCanvasElement | null> {
  const file = document.createElement('canvas')
  file.style.width = `${w * times}px`
  file.style.height = `${h * times}px`
  const wings = document.createElement('div')
  wings.className = 'wings'
  wings.setAttribute('aria-hidden', 'true')
  wings.append(file)
  host.append(wings)
  const other = new Stage(file, atlas)
  other.exact = true
  try {
    // One world is soon there, and a wall of them is a long time coming: for as long as more of it comes, it is waited for.
    let [most, left, since, done] = [0, Infinity, 0, 0]
    do {
      await new Promise<void>((go) => requestAnimationFrame(() => go()))
      if (!wanted()) return null
      draw(other)
      if (other.rough < left) since = performance.now()
      left = other.rough
      most = Math.max(most, left)
      // Through a window that has just been painted there is more to paint; but what is done is done.
      done = Math.max(done, most ? 1 - left / most : 1)
      progress?.(done)
    } while (left && performance.now() - since < PATIENCE)
    return file
  } finally {
    other.close()
    wings.remove()
  }
}
