import { definePiece, wait } from '../../../../parts'
import { Show, type ShowPoint } from '../../../../show'
import { universeAt, type Universe } from '../../../../universe'
import type { Performance } from '../../../registry'
import recording from '../bellwater.mp3'
import { HANDLE, PERIOD, wrap } from './score'
import { paint } from './scene'

const theme = { name: 'lake', label: 'Bellwater', bg: '#10243c', ink: '#101728', colors: ['#ee6830'] }
const bounds = { x0: -8, y0: -4, x1: 8, y1: 4 }
const lake = definePiece({
  name: 'bellwater', weight: 0, place: () => null,
  draw(p, _state, { t, k }) {
    const g = p.drawingContext as CanvasRenderingContext2D
    g.scale(k / 100, k / 100)
    g.translate(-800, -450)
    paint(g, t)
  },
})

// One continuous scene. The wind drives the instrument, so the stage's lane is silent and hidden.
const scene: Universe = {
  seed: 'bellwater', index: 0, theme, bounds, box: bounds, journey: PERIOD,
  backdrop: 'plain', taste: 'arranged', ballColor: theme.ink,
  world: {
    name: 'bellwater', label: 'Bellwater', note: 'Wind bells over the lake',
    themes: [theme], backdrops: ['plain'], pieces: [lake], tastes: {},
  },
  pieces: [{
    piece: lake, state: null, col: 0, row: 0, mirror: 1, cells: [[0, 0]],
    start: 0, span: PERIOD, lane: { segs: [wait([0, 0], PERIOD, { hidden: true })], fire: 0 },
    ballIn: { id: 0, ghost: false, color: theme.ink }, changes: [], points: 0,
  }],
}

class Bellwater extends Show {
  override indexAt() { return 0 }
  override begin() { return 0 }
  override worldAt() { return scene.world }
  override universe() { return scene }
  override at(t: number): ShowPoint {
    const local = wrap(t)
    return { ...universeAt(scene, local), local, begin: 0, universe: scene }
  }
}

export const performance: Performance = {
  show: new Bellwater(scene.seed),
  camera: () => ({ x: 0, y: 0, cells: 9, zoomFull: .16, zoomSlide: -.014 }),
  duration: PERIOD,
  loop: true,
  cuts: () => false,
  soundtrack: {
    src: recording, offset: HANDLE, loop: PERIOD,
    credit: 'Bellwater · Original score for glass bells and strings · Astra 6.3 · MIT',
    href: 'https://github.com/wustep/contraptions/tree/main/apps/rube/src/shows/versions/bellwater',
  },
}
