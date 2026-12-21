import type p5 from 'p5'
import { R as BALL_R, type Piece, type Pt } from '../../../../parts'
import type { Box, Placed } from '../../../../plan'
import { Show, type ShowPoint } from '../../../../show'
import type { Universe } from '../../../../universe'
import { UNIT } from './geo'
import { BALL, THEME, WORLD } from './look'
import type { BallPath } from './path'
import { paint } from './pen'
import { LAYERS, depth } from './scene'

/**
 * The theatre as a `Show`: one house and one ball on one path. Every layer of the drawing is told show time. The stage
 * draws the ball between its `draw` pass and its `over` pass, so a layer behind the ball draws in the one and a layer
 * in front of it in the other, and which it is can change as the ball goes from the loft to the ship to the sky.
 */

/** Where the camera last looked, and at what: one or the other is in any frame, Zoom's too. Every layer claims both, so it is always asked, and does its own culling. */
export const LOOK: { cells: [number, number][] } = { cells: [[0, 0]] }

/** The stage turns a ball by how far it is along from the first piece's column: this puts that wherever the ball's own turning wants it. */
class Spin {
  x = 0
  turned = 0
  get col(): number {
    return this.x - this.turned * BALL_R
  }
}

export class TheatreShow extends Show {
  private readonly world: Universe
  private readonly spin = new Spin()

  constructor(
    readonly path: BallPath,
    readonly duration: number,
    bounds: Box,
  ) {
    super('fantaisie')
    const slot = (t: number) => {
      const [x, y] = path.at(this.clamp(t))
      return depth(t, x, y)
    }
    const placed = (piece: Piece<null>): Placed => ({
      piece,
      state: null,
      col: 0,
      row: 0,
      mirror: 1,
      cells: [],
      lane: { segs: [{ from: [0, 0], to: [0, 0], dur: duration }], fire: 0 },
      start: 0,
      span: duration,
      ballIn: { color: BALL, ghost: false, id: 0 },
      changes: [],
      points: 0,
    })
    const anchor = placed({ name: 'spin', weight: 0, place: () => null, draw: () => {} })
    const spin = this.spin
    Object.defineProperty(anchor, 'col', { get: () => spin.col })
    const layers = LAYERS.map(([name, draw], i) => {
      const it = placed({
        name,
        weight: 0,
        place: () => null,
        draw: (p: p5, _s, c) => {
          if (i < slot(c.t)) paint(p, c.k * UNIT, (b) => draw(b, c.t))
        },
        over: (p: p5, _s, c) => {
          if (i >= slot(c.t)) paint(p, c.k * UNIT, (b) => draw(b, c.t))
        },
      })
      Object.defineProperty(it, 'cells', { get: () => LOOK.cells })
      return it
    })
    this.world = { index: 0, seed: 'fantaisie', world: WORLD, theme: THEME, taste: 'arranged', ballColor: BALL, backdrop: 'plain', pieces: [anchor, ...layers], box: bounds, bounds, journey: duration }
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
  override worldAt() {
    return this.world.world
  }
  clamp(t: number): number {
    return Math.max(0, Math.min(this.duration, Number.isFinite(t) ? t : 0))
  }
  /** Where the ball is, in the house's units. */
  where(t: number): Pt {
    return this.path.at(this.clamp(t))
  }
  /** Nothing in the house leaves a trail: it is a drawing of things. */
  override trailOff(): boolean {
    return true
  }
  override at(t: number): ShowPoint {
    const time = this.clamp(t)
    const [x, y] = this.path.at(time)
    this.spin.x = x * UNIT
    this.spin.turned = this.path.turned(time)
    return {
      x: x * UNIT,
      y: y * UNIT,
      scale: 1,
      stretch: 1,
      angle: 0,
      hidden: false,
      seg: 0,
      s: 0,
      raw: 0,
      placed: this.world.pieces[0],
      ball: { color: BALL, ghost: false, id: 0 },
      universe: this.world,
      local: time,
      begin: 0,
    }
  }
}
