import { crossing, ringShot } from './rings'
import { balance, balanceShot } from './balance'
import type { Pen, Shot } from './plate'

export function shot(t: number): Shot {
  if (t>=24 && t<54) return ringShot(t)
  return balanceShot(t)
}

export function draw(c: Pen,t: number,s: Shot) {
  if (t>=24 && t<54) return crossing(c,t,s)
  balance(c,t,s)
}
