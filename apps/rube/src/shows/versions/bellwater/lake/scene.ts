import { makeRng } from '../../../../../../../src/core/rng'
import { bells } from './bells'
import type { Canvas } from './ink'
import { falling, plum } from './plum'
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

// Keep the distant shoreline at the resolution of the print. On a Retina stage it is the
// glass and the foreground branches that benefit from drawing at full device resolution.
let distant: HTMLCanvasElement | undefined
function backdrop(g: Canvas, t: number, s: ReturnType<typeof skyAt>) {
  const m = g.getTransform()
  let layer = g
  if (m.a > 1.28) {
    const c = distant ??= document.createElement('canvas')
    const w = Math.ceil(g.canvas.width / m.a)
    const h = Math.ceil(g.canvas.height / m.d)
    if (w !== c.width || h !== c.height) {
      c.width = w
      c.height = h
    }
    layer = c.getContext('2d', { alpha: false })!
    layer.setTransform(1, 0, 0, 1, m.e / m.a, m.f / m.d)
  }
  sky(layer, t, s)
  shore(layer, s)
  water(layer, t, s)
  if (layer !== g) {
    g.drawImage(layer.canvas, -m.e / m.a, -m.f / m.d)
  }
}

export function paint(g: Canvas, t: number) {
  const s = skyAt(t)
  g.lineCap = 'round'
  g.lineJoin = 'round'
  backdrop(g, t, s)
  skiff(g, t, s)
  falling(g, t, s)
  bells(g, t, s)
  plum(g, t, s)
  paper ??= grain(g)
  if (paper) {
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.fillStyle = paper
    g.fillRect(0, 0, g.canvas.width, g.canvas.height)
  }
}
