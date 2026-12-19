import type { Placed } from '../../../../plan'
import { Show, type ShowPoint } from '../../../../show'
import type { Universe } from '../../../../universe'
import type { World } from '../../../../worlds'
import type { Performance } from '../../../registry'
import { Brush, ink, red } from './brush'
import { camera } from './camera'
import { crane } from './crane'
import { crossing } from './crossing'
import { ballAt, duration, pose } from './flight'
import { landscape } from './landscape'
import { crown, ease } from './motion'
import { soundtrack } from './synth'
import { clockwork, pearl } from './works'

const name = 'red-crown'
const label = 'Red Crown'
const theme = { name, label, bg: '#C5D9CB', ink, colors: [red] }
const world: World = {
  name, label, note: 'A lakeside clock that wakes a crane.', themes: [theme],
  backdrops: ['plain'], pieces: [], tastes: { arranged: {} },
}
const ball = { color: red, ghost: false, id: 0 }
const box = { x0: -5, y0: -9, x1: 111, y1: 11 }

/** One continuous set. The drawing carries the ball as well so its socket,
 * radius and brass parts all stay in the same coordinate system. */
const set: Placed = {
  piece: {
    name, weight: 0, place: () => null,
    draw(p, _s, { t, k }) {
      const g = p.drawingContext as CanvasRenderingContext2D
      g.scale(k / 100, k / 100)
      const m = g.getTransform()
      const lo = -m.e / m.a - 1, hi = (g.canvas.width - m.e) / m.a + 1
      const b = new Brush(g)
      landscape(b, t, lo, hi, -m.f / m.d - 1, (g.canvas.height - m.f) / m.d + 1)
      clockwork(b, t, lo, hi)
      crossing(b, t, lo, hi)
      if (hi >= crown.x - 540 && lo <= pose(t).body.x + 512) crane(b, t)
      pearl(b, ballAt(t))
    },
  },
  col: 0, row: 0, mirror: 1, state: null, cells: [],
  lane: { segs: [{ from: [0, 0], to: [0, 0], dur: duration }], fire: 0 },
  start: 0, span: duration, ballIn: ball, changes: [], points: 0,
}
for (let x = box.x0; x <= box.x1; x += 2) for (let y = box.y0; y <= box.y1; y += 2) set.cells.push([x, y])

const lake: Universe = {
  index: 0, seed: name, world, theme, taste: 'arranged', ballColor: red,
  backdrop: 'plain', pieces: [set], box, bounds: box, journey: duration,
}

class RedCrown extends Show {
  override worldAt() { return world }
  override universe() { return lake }
  override indexAt() { return 0 }
  override begin() { return 0 }
  override at(t: number): ShowPoint {
    const local = Number.isFinite(t) ? Math.max(0, Math.min(duration, t)) : 0
    const p = ballAt(local)
    return {
      x: p.x / 100, y: p.y / 100, ball, balls: [], scale: 1, stretch: 1, angle: 0,
      seg: 0, s: 0, raw: 0, hidden: false, placed: set, universe: lake, local, begin: 0,
    }
  }
}

const show = new RedCrown(name)
export async function load(): Promise<Performance> {
  return {
    show, duration, camera, cuts: () => false,
    overview: t => ({ ...box, x1: Math.max(70, (pose(t).body.x + 512) / 100), y0: Math.min(-2, (pose(t).body.y - 480) / 100) }),
    soundtrack: { src: await soundtrack() },
    titles(t) {
      const light = ease(duration - 4.9, duration - 3.4, t)
      return light > 0 ? [{ key: name, names: [label], at: [0.778, 0.413], dark: true, title: true, light }] : []
    },
  }
}
