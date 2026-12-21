import type { Pen } from './pen'
import { CUE } from './music'
import { drawCurtain } from './curtain'
import { drawHouse, drawRooms, drawSetting, drawSheet } from './house'
import { drawLift, drawRays } from './lift'
import { drawDrum, drawDrumFront, drawLoft, drawTroughFront } from './loft'
import { drawRow, drawSpray } from './sea'
import { drawShip, drawShipFront } from './ship'
import { drawBarrel, drawBolts, drawCloudsBack, drawCloudsFront, drawRain, drawSkies, drawStars, drawStormCloth, onStage } from './sky'
import { drawDish, drawFlaps, drawGutter, drawGutterFront, drawSteps } from './stairs'
import { drawRail, drawTongs, drawWhale } from './whale'
import { drawBed, drawCranks, drawCupsBack, drawCupsFront, drawGreat, drawMiddleDisc, drawTreadle, drawWheels } from './works'
import { PEG_OUT } from './route'

/** Everything in the house, back to front. The ball goes between two of them, and which two changes as it goes. */
export type Layer = [name: string, draw: (b: Pen, t: number) => void]

export const LAYERS: readonly Layer[] = [
  ['sheet', drawSheet],
  ['setting', drawSetting],
  ['rooms', drawRooms],
  ['skies', drawSkies],
  ['stars', drawStars],
  ['rays', drawRays],
  ['bed', drawBed],
  ['rail', drawRail],
  ['middle disc', drawMiddleDisc],
  ['lift', drawLift],
  // The ball as the moon, and as the sun.
  ['storm cloth', drawStormCloth],
  ['clouds behind', drawCloudsBack],
  ['bolts', drawBolts],
  ['clouds', drawCloudsFront],
  ['row 0', (b, t) => onStage(b, () => drawRow(b, t, 0))],
  ['row 1', (b, t) => onStage(b, () => drawRow(b, t, 1))],
  ['whale', drawWhale],
  ['ship', (b, t) => onStage(b, () => drawShip(b, t))],
  // The ball on deck.
  ['ship front', (b, t) => onStage(b, () => drawShipFront(b, t))],
  ['row 2', (b, t) => onStage(b, () => drawRow(b, t, 2))],
  ['spray', (b, t) => onStage(b, () => drawSpray(b, t))],
  // The ball among the waves.
  ['row 3', (b, t) => onStage(b, () => drawRow(b, t, 3))],
  ['row 4', (b, t) => onStage(b, () => drawRow(b, t, 4))],
  ['rain', drawRain],
  ['curtain', drawCurtain],
  ['tongs', drawTongs],
  ['house', drawHouse],
  ['cranks', drawCranks],
  ['great', drawGreat],
  ['cups', drawCupsBack],
  ['wheels', drawWheels],
  ['treadle', drawTreadle],
  ['loft', drawLoft],
  ['barrel', drawBarrel],
  ['drum', drawDrum],
  ['steps', drawSteps],
  ['flaps', drawFlaps],
  ['gutter', drawGutter],
  // The ball in the works.
  ['cups front', drawCupsFront],
  ['trough fronts', drawTroughFront],
  ['drum front', drawDrumFront],
  ['gutter front', drawGutterFront],
  ['dish', drawDish],
]
const before = (name: string): number => LAYERS.findIndex(([n]) => n === name)
const SKY = before('storm cloth')
const DECK = before('ship front')
const WAVES = before('row 3')
const WORKS = before('cups front')

/** Which layer the ball is drawn just before, at `t`, given where it is. */
export function depth(t: number, x: number, y: number): number {
  if (t > CUE.song + 0.4 && t < CUE.presto - 0.28) return SKY
  if (t >= PEG_OUT && t < CUE.ship) return y > -17.1 ? DECK : WORKS
  if (t >= CUE.ship && t < CUE.overboard + 0.12) return DECK
  if (t >= CUE.overboard && t < CUE.stairs2) return x < 18.45 ? WAVES : WORKS
  if (t > CUE.sun - 8 + 0.0 && y < 12.6) return SKY
  return WORKS
}
