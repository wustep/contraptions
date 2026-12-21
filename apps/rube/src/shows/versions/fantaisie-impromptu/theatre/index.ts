import recording from '../chopin-fantaisie-impromptu.mp3'
import type { Performance } from '../../../registry'
import { makeCamera } from './camera'
import { DURATION, creditsAt } from './credits'
import { UNIT } from './geo'
import { route } from './route'
import { LOOK, TheatreShow } from './show'

export { DURATION }

const bounds = { x0: -34 * UNIT, y0: -44 * UNIT, x1: 34 * UNIT, y1: 18 * UNIT }
export const show = new TheatreShow(route(DURATION), DURATION, bounds)
export const camera = makeCamera((t) => show.where(t))

export const performance: Performance = {
  show,
  duration: DURATION,
  camera: (t) => {
    const f = camera.at(t)
    LOOK.cells = [[f.x, f.y], f.focus ?? [f.x, f.y]]
    return f
  },
  // One house and one ball: the camera cuts, but there is no portal, and no iris.
  cuts: () => false,
  titles: creditsAt,
  soundtrack: {
    src: recording,
    offset: 0,
    credit: 'Frédéric Chopin · Fantaisie-Impromptu, Op. 66 · engraved by Guy D. Lederfein, Mutopia Project, public domain · piano samples by Alexander Holm, CC BY 3.0',
    href: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1693',
  },
}
