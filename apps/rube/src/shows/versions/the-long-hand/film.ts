import { balance, balanceShot } from './balance'
import type { Pen, Shot } from './plate'

export function shot(t: number): Shot {
  return balanceShot(t)
}

export function draw(c: Pen,t: number,s: Shot) {
  balance(c,t,s)
}
