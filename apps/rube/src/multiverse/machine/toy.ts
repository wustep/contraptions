import type { Contraption as Toy } from '../../../../../src/core/types'
import type { Prop } from '../kit'
import { penFor, themeOf } from './borrow'
import type { Patch } from './mend'

/**
 * One of the Explorations' toys, as something to look at: they loop by themselves and take no ball, so they stand about
 * on the clear ground and go on.
 */
export function toy(t: Toy<any>, loop: number, { patch, ...more }: Partial<Prop> & { size?: number; patch?: Patch } = {}): Prop {
  const [sw, sh] = t.span ?? [1, 1]
  const size = more.size ?? 1.5
  const K = 100
  return {
    w: sw * size,
    h: sh * size,
    ...more,
    draw() {},
    live(g, pal, clock, rng, w, h) {
      const theme = themeOf(pal)
      const color = rng.pick(theme.colors)
      const cell = { x: 0, y: 0, size: K, w: sw * K, h: sh * K, col: 0, row: 0, index: 0, depth: 0 }
      const s = t.setup({ rng, size: K, w: sw * K, h: sh * K, theme, cell, color })
      const u = (((clock / loop + rng.next()) % 1) + 1) % 1
      const fire = (((u - (t.fireAt ?? 0)) % 1) + 1) % 1
      g.translate(w / 2, h / 2)
      const k = (w / sw / K) * 0.94
      g.scale(k, k)
      const c = { size: K, theme, t: u * 100, u, weight: K * 0.028 * Number(pal.lw ?? 1), ink: pal.ink, w: sw * K, h: sh * K, fired: Math.max(0, 1 - fire * 6) }
      const pen = penFor(g)
      const patched = (fn?: Patch['under']) => {
        if (!fn) return
        g.save()
        g.scale(K, K)
        fn(g, pal, c.weight / K)
        g.restore()
      }
      patched(patch?.under)
      t.draw(pen as never, s, c)
      patched(patch?.after)
      t.over?.(pen as never, s, c)
    },
  }
}
