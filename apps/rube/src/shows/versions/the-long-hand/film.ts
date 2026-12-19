import { balance, balanceShot } from './balance'
import { home, homeShot } from './home'
import type { Pen, Shot } from './plate'
import { crossing, ringShot } from './rings'
import { plunge, well } from './well'
import { wires, wireShot } from './wires'

// Both the camera and the painter cut on the same frame, even on a seek.
const valley = { shot: balanceShot, draw: balance }
const rings = { shot: ringShot, draw: crossing }
const gravity = { shot: plunge, draw: well }
const strings = { shot: wireShot, draw: wires }
const reunion = { shot: homeShot, draw: home }

function scene(t: number) {
  if (t < 24) return valley
  if (t < 54) return rings
  if (t < 60) return valley
  if (t < 84) return gravity
  if (t < 105) return strings
  return reunion
}

export const shot = (t: number): Shot => scene(t).shot(t)
export const draw = (c: Pen, t: number, s: Shot) => scene(t).draw(c, t, s)
