import { Atlas, type RealmId } from './atlas'
import { bake } from './bake'
import { makeUniverse, type Universe } from './plan'
import { groundOf, solo, type Box, type Which } from './solo'

/**
 * Paints grounds off the main thread. It is told a place, not a universe: it makes the same one from the seed. It says
 * which way it found to lay it out, so that nobody else has to look for it.
 *
 * Or it is told a contraption, and what of it is in the picture, and paints that: the Playground's (`../playground/painters.ts`).
 *
 * The page and its painters draw with the same worlds, so this is the page's own module as well as the worker's: `hand`
 * starts one of them on this very file, which is there by then, and nothing is fetched twice or carried about as text. It
 * is an entry of the build too (`vite.config.ts`), so that what is in a chunk with it is only what it draws with itself.
 */
export interface Order {
  id: number
  seed: string
  pin: RealmId | null
  i: number
  j: number
  scale: number
}

export interface Alone {
  id: number
  which: Which
  seed: string
  box: Box
}

export interface Done {
  id: number
  picture: ImageBitmap
  lay: number
}

/** One more to paint, off the main thread. */
export const hand = (): Worker => new Worker(import.meta.url, { type: 'module' })

let atlas: Atlas | null = null
const made = new Map<string, Universe>()

const give = (id: number, canvas: ReturnType<typeof bake>, lay: number): void => {
  const picture = (canvas as OffscreenCanvas).transferToImageBitmap()
  ;(self as unknown as { postMessage(m: unknown, t: Transferable[]): void }).postMessage({ id, picture, lay } satisfies Done, [picture])
}

if (typeof document === 'undefined') self.onmessage = (e: MessageEvent<Order | Alone>) => {
  const o = e.data
  if ('which' in o) return give(o.id, groundOf(solo(o.which, o.seed), o.box), 0)
  if (!atlas || atlas.seed !== o.seed || atlas.pin !== o.pin) {
    atlas = new Atlas(o.seed, o.pin)
    made.clear()
  }
  const key = `${o.i},${o.j}`
  let u = made.get(key)
  if (!u) {
    if (made.size > 400) made.clear()
    made.set(key, (u = makeUniverse(atlas, o.i, o.j)))
  }
  give(o.id, bake(atlas, u, o.scale), u.lay)
}
