import { Show, type ShowPoint } from '../../../../show'
import type { Universe } from '../../../../universe'
import type { Placed } from '../../../../plan'
import type { Performance } from '../../../registry'
import { night, camera, CELL, DURATION, pose, TALL, titles, YOUTUBE } from './score'
import { sky, windowAcross, wind } from './air'
import { finish, type Ink } from './ink'
import { machines } from './yard'
import { nib } from './nib'

const enamel = { name: 'enamel', label: 'Enamel', colors: ['#1765a2', '#ffbf5e'], bg: '#271e30', ink: '#142031' }
const bounds = { x0: -84, x1: 24, y0: -42, y1: 5 }

// The stage fits the whole composition. Read its actual viewport back from
// the transform to extend the painting on a phone and on very wide screens.
const street: Placed = {
  piece: {
    name: 'baling-yard', weight: 0, place: () => null,
    draw(p, _, { t, k }) {
      const g: Ink = p.drawingContext
      const actor = pose(t)
      const scale = k / CELL
      g.scale(scale, scale)
      const m = g.getTransform()
      const w = g.canvas.width / m.a, h = g.canvas.height / m.d
      const left = -m.e / m.a, top = -m.f / m.d
      const size = Math.min(h, w * 9 / 16)
      const v = { left, top, w, h, size, cx: left + w / 2, cy: top + size / 2 + TALL * (h - size) }
      sky(g, v, actor)
      windowAcross(g, actor)
      machines(g, v, actor)
      nib(g, actor)
      if (night(t) > 0) {
        g.globalAlpha = night(t) * 0.28
        g.fillStyle = '#130f37'
        g.fillRect(left, top, w, h)
        g.globalAlpha = 1
      }
      wind(g, v, actor)
      finish(g, v)
    },
  },
  state: null, col: 0, row: 0, mirror: 1,
  // Cells along the street, up the shaft and over the roof for stage culling.
  cells: [
    ...Array.from({ length: 72 }, (_, i): [number, number] => [i - 67, -1]),
    ...Array.from({ length: 35 }, (_, i): [number, number] => [0, -i]),
    ...Array.from({ length: 14 }, (_, i): [number, number] => [i, -33]),
  ],
  lane: { segs: [{ from: [0, 0], to: [0, 0], dur: DURATION }], fire: 0 },
  start: 0, span: DURATION, ballIn: { id: 0, color: enamel.ink, ghost: true }, changes: [], points: 0,
}

const earth: Universe = {
  index: 0, seed: 'borrowed-light', theme: enamel, taste: 'arranged',
  world: { name: 'yard', label: 'Earth', note: 'A canyon of baled scrap', pieces: [street.piece],
    themes: [enamel], backdrops: ['plain'], tastes: {} },
  ballColor: enamel.ink, backdrop: 'plain', pieces: [street], bounds, box: bounds, journey: DURATION,
}

class Street extends Show {
  override worldAt() { return earth.world }
  override universe() { return earth }
  override indexAt() { return 0 }
  override begin() { return 0 }
  override at(time: number): ShowPoint {
    const local = Number.isFinite(time) ? Math.max(0, Math.min(time, DURATION)) : 0
    const { x, y } = pose(local)
    return {
      universe: earth, local, begin: 0, x: x / CELL, y: y / CELL, seg: 0, raw: 0, s: 0,
      placed: street, angle: 0, stretch: 1, scale: 0, hidden: true, ball: street.ballIn, balls: [],
    }
  }
}

export const performance: Performance = {
  show: new Street(earth.seed), duration: DURATION, camera, tall: TALL, titles, cuts: () => false,
  soundtrack: {
    offset: 0,
    credit: 'Thomas Newman · Define Dancing · WALL-E (2008)',
    href: `https://www.youtube.com/watch?v=${YOUTUBE}`,
    youtube: [{ id: YOUTUBE }],
  },
}
