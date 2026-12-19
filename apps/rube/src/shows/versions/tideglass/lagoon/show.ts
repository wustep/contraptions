import { clamp, lerp } from '../../../../../../../src/core/ease'
import type { Theme } from '../../../../../../../src/core/themes'
import type { Placed } from '../../../../plan'
import { Show, type ShowPoint } from '../../../../show'
import type { Universe } from '../../../../universe'
import type { World } from '../../../../worlds'
import type { Framing } from '../../../registry'
import { course, crossings, stone } from './motion'
import { ink, red, smooth } from './paint'
import { END, LAST } from './score'
import { draw } from './water'

const theme: Theme = { name: 'tideglass', label: 'Tideglass', bg: '#0d1836', ink, colors: [red] }
const world: World = {
  name: theme.name, label: theme.label, note: 'A strait of floating instruments.',
  themes: [theme], backdrops: ['plain'], pieces: [], tastes: { arranged: {} },
}

const endX = course.at(-1)!.cx
const bounds = { x0: -5, y0: -6, x1: endX + 5, y1: 6 }

/** One drawing for both sides of the water. The stone is drawn into the reflected scene,
 * so give the stage its position but no second rider or trail. */
class Tideglass extends Show {
  private readonly strait: Universe

  constructor() {
    super('tideglass')
    const scene: Placed = {
      piece: {
        name: 'lagoon', weight: 0, place: () => null,
        draw: (p, _, c) => draw(p.drawingContext, c.t, c.k),
      },
      state: null, col: 0, row: 0, mirror: 1,
      cells: Array.from({ length: Math.ceil(endX / 2) + 2 }, (_, i) => [2 * i - 2, 0]),
      lane: { segs: [{ from: [0, 0], to: [endX, 0], dur: END }], fire: 0 },
      start: 0, span: END, changes: [], points: 0,
      ballIn: { color: red, ghost: false, id: 0 },
    }
    this.strait = {
      index: 0, seed: this.seed, world, theme, taste: 'arranged', ballColor: red,
      backdrop: 'plain', pieces: [scene], box: bounds, bounds, journey: END,
    }
  }

  override indexAt() { return 0 }
  override begin() { return 0 }
  override worldAt() { return world }
  override universe() { return this.strait }

  override at(t: number): ShowPoint {
    const local = clamp(t, 0, END)
    const { x, y } = stone(local)
    const placed = this.strait.pieces[0]
    return {
      x, y, local, placed, ball: placed.ballIn, universe: this.strait, begin: 0,
      scale: 1, stretch: 1, angle: 0, hidden: false, seg: 0, s: local / END, raw: local / END, balls: [],
    }
  }
}

export const show = new Tideglass()

export function camera(t: number): Framing {
  const { x, y } = stone(t)
  const [inlet, outlet] = crossings
  const sub = smooth(t, inlet.t - .85, inlet.t + .85) - smooth(t, outlet.t - .85, outlet.t + .85)
  const settle = smooth(t, LAST - 1.5, LAST + 1.3)
  const pull = smooth(t, LAST + .1, LAST + 5.7)
  const wide = smooth(t, 14, 21) - smooth(t, 24, 29) + smooth(t, 65, 76) - smooth(t, 80, 86)
  const cells = 6.68 + .94 * wide + 1.1 * sub + pull * 1.57 - .86 * (1 - smooth(t, 0, 4))
  return {
    x: lerp(x + .38, endX, settle),
    y: (.424 * sub - .212 - .076 * pull) * cells,
    cells, focus: [x, y], zoomFull: 1 - pull,
  }
}

/** Overview keeps the neighbouring bars of this long, narrow world in sight together. */
export function overview(t: number) {
  const x = stone(t).x
  return { x0: x - 15, x1: x + 15, y0: -5.3, y1: 5.3 }
}
