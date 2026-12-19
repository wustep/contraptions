import { home, homeShot } from './home'
import { wires, wireShot } from './wires'
import { plunge, well } from './well'
import { crossing, ringShot } from './rings'
import { balance, balanceShot } from './balance'
import type { Pen, Shot } from './plate'

export function shot(t: number): Shot {
  if (t>=24 && t<54) return ringShot(t)
  if (t>=105) return homeShot(t)
  if (t>=84) return wireShot(t)
  if (t>=60) return plunge(t)
  return balanceShot(t)
}

export function draw(c: Pen,t: number,s: Shot) {
  if (t>=24 && t<54) return crossing(c,t,s)
  if (t>=105) return home(c,t,s)
  if (t>=84) return wires(c,t,s)
  if (t>=60) return well(c,t,s)
  balance(c,t,s)
}
