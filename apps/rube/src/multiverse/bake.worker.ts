import { Atlas, type RealmId } from './atlas'
import { bake } from './bake'
import { makeUniverse, type Universe } from './plan'

/** Paints grounds off the main thread. It is told a place, not a universe: it makes the same one from the seed. */
export interface Order {
  id: number
  seed: string
  pin: RealmId | null
  i: number
  j: number
  scale: number
}

let atlas: Atlas | null = null
const made = new Map<string, Universe>()

self.onmessage = (e: MessageEvent<Order>) => {
  const o = e.data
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
  const picture = (bake(atlas, u, o.scale) as OffscreenCanvas).transferToImageBitmap()
  ;(self as unknown as { postMessage(m: unknown, t: Transferable[]): void }).postMessage({ id: o.id, picture }, [picture])
}
