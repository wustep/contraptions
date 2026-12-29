import { makeRng } from '../../../../src/core/rng'
import { H, W, type Atlas } from './atlas'
import { FRINGE } from './fringe'
import { ctxOf, makeCanvas, type G, type Hung, type Prop, type Pt, type Run } from './kit'
import { palOf, type Universe } from './plan'

/**
 * A universe's ground, painted once: its paper, the pictures on the clear ground, and the plain track. Done in a
 * worker, at the size it is wanted at. Nothing that moves is on it, at any size.
 */

/** What a ground is painted at, in pixels a cell. */
export const SIZES = [24, 46, 80, 130, 200]

export function bake(atlas: Atlas, u: Universe, scale: number, print?: Print): OffscreenCanvas | HTMLCanvasElement {
  const canvas = makeCanvas(W * scale, H * scale)
  const g = ctxOf(canvas)
  g.scale(canvas.width / W, canvas.height / H)
  g.lineCap = 'round'
  g.lineJoin = 'round'
  lay(g, atlas, u, scale, print)
  return canvas
}

/** Something printed along a stretch of track: it is given the stretch, and what would draw it as it is. */
export type Print = (g: G, run: Run, draw: () => void) => void

/** The same on a sheet of someone else's, in cells. */
export function lay(g: G, atlas: Atlas, u: Universe, scale: number, print?: Print): void {
  const { realm, pal } = u
  const rng = makeRng(`${u.seed}#ground`)
  g.save()
  const bare = [...u.free]
  for (const { p, x, y } of hung(u)) for (let b = 0; b < Math.ceil(p.h); b++) for (let a = 0; a < Math.ceil(p.w); a++) bare[(Math.floor(y) + b) * W + Math.floor(x) + a] = false
  realm.ground(g, pal, rng.fork('ground'), { free: (x, y) => !!bare[y * W + x], runs: u.runs, scale })
  g.restore()
  // Keep the paintings on bare rock, right up to the doorways.
  if (realm.id !== 'cave') fringes(g, atlas, u)
  for (const { p, x, y, seed } of hung(u)) {
    g.save()
    g.translate(x, y)
    g.save()
    p.draw(g, pal, makeRng(seed), p.w, p.h)
    g.restore()
    g.restore()
  }
  g.save()
  g.translate(0.5, 0.5)
  u.runs.forEach((run, i) => {
    const draw = () => {
      g.save()
      realm.track(g, pal, run, rng.fork(`run:${i}`))
      g.restore()
    }
    if (print) print(g, run, draw)
    else draw()
  })
  g.restore()
  fold(g)
}

/** Where the realm's pictures go on the clear ground: big ones first, and not on every inch of it. */
function hang(u: Universe): Hung[] {
  const rng = makeRng(`${u.seed}#hang`)
  const free = [...u.free]
  // A machine has legs, and what they stand on is not a place to hang a thing; nor is anywhere else that some of it gets to.
  for (const { placed: p } of u.stands) {
    const over = [p.c.leans, p.c.tips, p.c.spills].flatMap((f) => f?.(p.on) ?? []).map(([x, y]): Pt => [p.x + p.flip * x, p.y + y])
    for (const [x, y] of [...p.cells.map(([x, y]): Pt => [x, y + 1]), ...over]) if (x >= 0 && x < W && y >= 0 && y < H) free[y * W + x] = false
  }
  // Nor is a place at the corner of a window.
  if (u.hole) for (const a of [-1, 1]) for (const b of [-1, 1]) free[(u.hole.y + b) * W + u.hole.x + a] = false
  const count = new Map<Prop, number>()
  // What there is one of already, by its name.
  const has = u.stands.map((s) => s.placed.c.name)
  const out: Hung[] = []
  for (;;) {
    const spots: { p: Prop; x: number; y: number }[] = []
    for (const p of u.realm.props) {
      if ((count.get(p) ?? 0) >= (p.max ?? 2) || (p.of && has.some((name) => name.includes(p.of!)))) continue
      const cw = Math.ceil(p.w)
      const ch = Math.ceil(p.h)
      const [right, foot, left, head] = u.crossed.map((c, k) => (p.bare && (c || (k & 1 && u.realm.frieze)) ? 1 : 0))
      const [top, last] = p.rows ?? [0, H]
      for (let y = Math.max(head, top); y + ch <= H - foot && y <= last; y++) for (let x = left; x + cw <= W - right; x++) {
        let ok = true
        for (let b = 0; ok && b < ch; b++) for (let a = 0; ok && a < cw; a++) ok = free[(y + b) * W + x + a]
        if (ok) spots.push({ p, x, y })
      }
    }
    if (!spots.length) return out
    // By the picture and not by the spot, or the small ones, which fit anywhere, would crowd out the rest.
    const kinds = [...new Set(spots.map((s) => s.p))]
    const big = Math.max(...kinds.map((p) => p.w * p.h))
    const p = rng.weighted(kinds, (k) => ((k.weight ?? 1) * (k.w * k.h >= big * 0.6 ? 1 : 0.04)) / (1 + 5 * (count.get(k) ?? 0)))
    const s = rng.pick(spots.filter((k) => k.p === p))
    const cw = Math.ceil(p.w)
    const ch = Math.ceil(p.h)
    for (let b = 0; b < ch; b++) for (let a = 0; a < cw; a++) free[(s.y + b) * W + s.x + a] = false
    count.set(p, (count.get(p) ?? 0) + 1)
    const skip = p.skip ?? (p.w * p.h <= 1 ? 0.45 : 0)
    if (skip && rng.bool(skip)) continue
    if (p.of) has.push(p.of)
    out.push({ p, x: s.x + (cw - p.w) / 2, y: s.y + (ch - p.h) / 2, seed: `${u.seed}#hang:${s.x},${s.y}` })
  }
}
const known = new WeakMap<Universe, Hung[]>()
export function hung(u: Universe): Hung[] {
  let h = known.get(u)
  if (!h) known.set(u, (h = hang(u)))
  return h
}

/** The neighbours who have got over the border. */
function fringes(g: G, atlas: Atlas, { i, j, seed, crossed }: Universe): void {
  const sides: [number, number, () => void, number][] = [
    [i + 1, j, () => { g.translate(W, 0); g.rotate(Math.PI / 2) }, H],
    [i, j + 1, () => { g.translate(W, H); g.rotate(Math.PI) }, W],
    [i - 1, j, () => { g.translate(0, H); g.rotate(-Math.PI / 2) }, H],
    [i, j - 1, () => {}, W],
  ]
  sides.forEach(([a, b, turn, len], side) => {
    if (!crossed[side]) return
    g.save()
    turn()
    const id = atlas.realm(a, b)
    FRINGE[id](g, palOf(atlas, a, b), makeRng(`${seed}#fringe:${a},${b}`), len, id === atlas.realm(i, j))
    g.restore()
  })
}

/** The crease between two sheets. */
function fold(g: G): void {
  const e = 0.16
  const shade = (x0: number, y0: number, x1: number, y1: number, x: number, y: number, w: number, h: number) => {
    const s = g.createLinearGradient(x0, y0, x1, y1)
    s.addColorStop(0, 'rgba(0,0,0,0.12)')
    s.addColorStop(0.3, 'rgba(0,0,0,0.04)')
    s.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = s
    g.fillRect(x, y, w, h)
  }
  shade(0, 0, e, 0, 0, 0, e, H)
  shade(W, 0, W - e, 0, W - e, 0, e, H)
  shade(0, 0, 0, e, 0, 0, W, e)
  shade(0, H, 0, H - e, 0, H - e, W, e)
}
