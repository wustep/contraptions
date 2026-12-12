import recording from '../walking-beam.mp3'
import { mod } from '../../../../../../../src/core/ease'
import type { Pt } from '../../../../parts'
import type { Placed } from '../../../../plan'
import { Show, type ShowPoint } from '../../../../show'
import type { Universe } from '../../../../universe'
import { workshop } from '../../../../pieces/workshop'
import type { Framing, Performance } from '../../../registry'
import { draw, over, paper } from './machine'
import { BEAT, MARGIN, PERIOD } from './music'
import { quarter, where } from './path'

const bounds = { x0: -3, x1: 11, y0: -1, y1: 6 }
const cells: Pt[] = []
for (let x = bounds.x0; x <= bounds.x1; x++) {
  for (let y = bounds.y0; y <= bounds.y1; y++) cells.push([x, y])
}
const ball = { color: paper.colors[3], ghost: false, id: 0 }
const placed: Placed = {
  piece: { name: 'walking-beam', weight: 0, place: () => null, draw, over },
  state: null, col: 0, row: 0, mirror: 1, cells,
  lane: { segs: [{ from: [0, 0], to: [0, 0], dur: PERIOD }], fire: 0 },
  start: 0, span: PERIOD, ballIn: ball, changes: [], points: 0,
}
const universe: Universe = {
  index: 0, seed: 'walking-beam', world: workshop, theme: paper, taste: 'arranged',
  ballColor: ball.color, backdrop: 'dots', pieces: [placed], box: bounds, bounds, journey: PERIOD,
}

class WalkingBeam extends Show {
  override indexAt() { return 0 }
  override begin() { return 0 }
  override worldAt() { return workshop }
  override universe() { return universe }
  override trailOff() { return true }

  override at(t: number): ShowPoint {
    const [x, y] = where(quarter(t))
    return {
      universe, placed, ball, x, y, begin: 0, local: mod(t, PERIOD),
      hidden: false, scale: 1, stretch: 1, angle: 0, raw: 0, s: 0, seg: 0,
    }
  }
}

// Look a little way ahead. Let the ball cross the frame during each small lift and fall.
function camera(t: number): Framing {
  let x = 0, y = 0, sum = 0
  for (let i = -16; i <= 16; i++) {
    const w = 17 - Math.abs(i)
    const [a, b] = where(quarter(t + BEAT * (i / 5 + 0.35)))
    x += a * w
    y += b * w
    sum += w
  }
  return { x: x / sum, y: 0.8 * y / sum + 0.55, cells: 5.4, focus: where(quarter(t)) }
}

export const performance: Performance = {
  show: new WalkingBeam('walking-beam'),
  duration: PERIOD,
  loop: true,
  camera,
  cuts: () => false,
  soundtrack: {
    src: recording, offset: MARGIN, loop: PERIOD,
    credit: 'Walking Beam · original score and synthesis for Contraptions · MIT',
    href: 'https://github.com/wustep/contraptions/tree/main/apps/rube/src/shows/versions/walking-beam',
  },
}
