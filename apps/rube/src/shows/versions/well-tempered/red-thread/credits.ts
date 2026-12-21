import type { TitleCard } from '../../../registry'
import { DURATION } from './music'
import { ease } from './calc'
import { OPEN } from './machine'
import { DYE } from './palette'

/**
 * The end credits, in the daylight beside the hung cloth, one card at a time: set by the page (`Performance.titles`)
 * and painted into a saved video by the stage. The last is gone before the end, and the cloth hangs there without them.
 */

export interface Card {
  at: number
  hold: number
  role?: string
  names: (string | [string, string] | [string, string, string])[]
  notes?: string[]
}

const UP = 0.9
const GO = 0.8
const BETWEEN = 0.1

const script: Omit<Card, 'at'>[] = [
  { hold: 1.7, role: 'Directed by', names: ['Claude Opus 5.6'] },
  {
    hold: 3.1,
    role: 'With',
    names: [
      ['The subject', 'the red thread', DYE.madder],
      ['Soprano', 'indigo, dipped once', DYE.S],
      ['Alto', 'twice', DYE.A],
      ['Tenor', 'three times', DYE.T],
      ['Bass', 'and left overnight', DYE.B],
    ],
  },
  { hold: 2.7, role: 'Music', names: ['Johann Sebastian Bach'], notes: ['Prelude and Fugue in C major, BWV 846', 'The Well-Tempered Clavier, Book I (1722)'] },
]

export const CREDITS_AT = OPEN - 0.7
export const CARDS: Card[] = []
{
  let at = CREDITS_AT
  for (const c of script) {
    CARDS.push({ ...c, at })
    at += UP + c.hold + GO + BETWEEN
  }
}
export const LAST_GONE = (() => {
  const c = CARDS[CARDS.length - 1]
  return c.at + UP + c.hold + GO
})()
export const CREDITS_OK = LAST_GONE <= DURATION

/** Where a card's top middle sits, as shares of the 16:9 frame: right of the cloth. */
const AT: [number, number] = [0.79, 0.36]
/** On a phone held upright the cloth and the cards would meet: there they go up, clear of it, into the wall above the frame. */
const LIFT = 1
/** And no smaller than this, a hundredth of the frame: small enough there to stay beside the cloth, large enough to read. */
const LEAST = 3.1

export function creditsAt(t: number): TitleCard[] {
  if (t < CREDITS_AT) return []
  const out: TitleCard[] = []
  CARDS.forEach((c, i) => {
    const up = ease((t - c.at) / UP)
    const light = up * (1 - ease((t - c.at - UP - c.hold) / GO))
    if (light <= 0) return
    out.push({ key: `red-thread-${i}`, role: c.role, names: c.names, notes: c.notes, light, rise: (1 - up) * 0.8, at: [AT[0], AT[1] - (c.names.length > 1 ? 0.08 : 0)], lift: LIFT, scale: 0.84, least: LEAST, dark: true })
  })
  return out
}
