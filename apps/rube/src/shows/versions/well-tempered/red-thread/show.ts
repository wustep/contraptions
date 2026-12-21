import type p5 from 'p5'
import type { Piece, PieceCtx, Pt } from '../../../../parts'
import type { Box, Placed } from '../../../../plan'
import { Show, type ShowPoint } from '../../../../show'
import type { Universe } from '../../../../universe'
import type { World } from '../../../../worlds'
import type { Theme } from '../../../../../../../src/core/themes'
import { DYE } from './palette'

/**
 * Red Thread as a `Show`: one place and one drawing that stands for the whole of it and is told show time. There is no
 * ball in it, so the stage is handed an empty list of riders.
 */

/** The composed frame, in the stage's cells. The camera never moves in them: the drawing has a camera of its own. */
export const FRAME = { x: 0, y: 0, cells: 9 }
const HALF: Pt = [8, 4.5]
export const BOX: Box = { x0: -HALF[0], y0: -HALF[1], x1: HALF[0], y1: HALF[1] }

const THEME: Theme = { name: 'red-thread', label: 'Red Thread', bg: '#1B2127', ink: DYE.steel, colors: [DYE.madder], weight: 0.5 }
const WORLD = {
  name: 'red-thread',
  label: 'The loom',
  note: 'A round loom in a plain room, from before dawn to daylight.',
  themes: [THEME],
  backdrops: ['plain'],
  pieces: [],
  tastes: { arranged: {} },
} as unknown as World

export class RedThreadShow extends Show {
  private readonly world: Universe
  private readonly placed: Placed

  constructor(draw: (p: p5, t: number, k: number) => void, readonly duration: number) {
    super('red-thread')
    const piece: Piece<null> = { name: 'loom', weight: 0, place: () => null, draw: (p: p5, _s, c: PieceCtx) => draw(p, c.t, c.k) }
    this.placed = {
      piece,
      state: null,
      col: 0,
      row: 0,
      mirror: 1,
      cells: [[0, 0]],
      lane: { segs: [{ from: [0, 0], to: [0, 0], dur: duration }], fire: 0 },
      start: 0,
      span: duration,
      ballIn: { color: DYE.madder, ghost: false, id: 0 },
      changes: [],
      points: 0,
    }
    this.world = { index: 0, seed: 'red-thread', world: WORLD, theme: THEME, taste: 'arranged', ballColor: DYE.madder, backdrop: 'plain', pieces: [this.placed], box: BOX, bounds: BOX, journey: duration }
  }

  override indexAt(): number {
    return 0
  }
  override universe(): Universe {
    return this.world
  }
  override begin(): number {
    return 0
  }
  override worldAt(): World {
    return this.world.world
  }

  override at(t: number): ShowPoint {
    const time = Math.max(0, Math.min(this.duration, Number.isFinite(t) ? t : 0))
    return {
      x: 0,
      y: 0,
      scale: 0,
      stretch: 1,
      angle: 0,
      hidden: true,
      seg: 0,
      s: 0,
      raw: 0,
      placed: this.placed,
      ball: { color: DYE.madder, ghost: false, id: 0 },
      universe: this.world,
      local: time,
      begin: 0,
      balls: [],
    }
  }
}
