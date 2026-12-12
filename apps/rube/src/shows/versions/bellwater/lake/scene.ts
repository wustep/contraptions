import { bells } from './bells'
import type { Canvas } from './ink'
import { shore } from './shore'
import { sky, skyAt } from './sky'
import { skiff, water } from './water'

export function paint(g: Canvas, t: number) {
  const s = skyAt(t)
  g.lineCap = 'round'
  g.lineJoin = 'round'
  sky(g, t, s)
  shore(g, s, t)
  water(g, t, s)
  skiff(g, t, s)
  bells(g, t, s)
}
