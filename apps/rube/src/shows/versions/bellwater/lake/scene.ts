import { makeRng } from '../../../../../../../src/core/rng'
import { bells } from './bells'
import type { Canvas } from './ink'
import { plum } from './plum'
import { shore } from './shore'
import { sky, skyAt } from './sky'
import { skiff, water } from './water'

let paper: CanvasPattern | null = null
function grain(g: Canvas) {
  const c = document.createElement('canvas')
  c.width = c.height = 251
  const rng = makeRng('bellwater/paper')
  const brush = c.getContext('2d')!
  const data = brush.createImageData(c.width, c.height)
  for (let i = 0; i < data.data.length; i += 4) {
    const v = rng.bool() ? 0 : 255
    data.data[i] = v
    data.data[i + 1] = v
    data.data[i + 2] = v
    data.data[i + 3] = Math.floor(15 * rng.next() ** 2)
  }
  brush.putImageData(data, 0, 0)
  return g.createPattern(c, 'repeat')
}

export function paint(g: Canvas, t: number) {
  const s = skyAt(t)
  g.lineCap = 'round'
  g.lineJoin = 'round'
  sky(g, t, s)
  shore(g, s)
  water(g, t, s)
  skiff(g, t, s)
  bells(g, t, s)
  plum(g, t, s)
  paper ??= grain(g)
  if (paper) {
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.fillStyle = paper
    g.fillRect(0, 0, g.canvas.width, g.canvas.height)
  }
}
