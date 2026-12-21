import type { TitleCard } from '../../../registry'
import { BALL } from './look'
import { CUE, RECORDING } from './music'
import { clamp, smooth } from './pen'

/**
 * The end credits: when the last chord is struck and the works have stopped, the cards come up one at a time on the
 * bare paper beside the house, in the ink the house is drawn in. The page sets them (`Performance.titles`), since a
 * show's canvas sets no type.
 */
export interface Card {
  at: number
  hold: number
  role?: string
  names: (string | [string, string] | [string, string, string])[]
  notes?: string[]
}
const UP = 0.8
const GO = 0.7
const OVERLAP = 0.25

export const CREDITS_AT = CUE.final + 2.2
const script: Omit<Card, 'at'>[] = [
  { hold: 1.8, role: 'Directed by', names: ['Claude Opus 5.6'] },
  { hold: 3.0, role: 'With', names: [['Thunder, moon and sun', 'the red ball', BALL], ['The weather', 'one falling weight'], ['The ship', 'paper'], ['The whale', 'paper']] },
  { hold: 3.0, role: 'Music', names: ['Frédéric Chopin'], notes: ['Fantaisie-Impromptu, Op. 66 (c. 1834)', 'engraved by Guy D. Lederfein for Mutopia', 'on Alexander Holm’s Salamander Grand · CC BY 3.0'] },
  { hold: 1.4, role: 'Drawn with', names: ['p5.js'] },
]
export const CARDS: readonly Card[] = (() => {
  const out: Card[] = []
  let at = CREDITS_AT
  for (const c of script) {
    out.push({ ...c, at })
    at += UP + c.hold + GO - OVERLAP
  }
  return out
})()
export const LAST_GONE = (() => {
  const last = CARDS[CARDS.length - 1]
  return last.at + UP + last.hold + GO
})()
/** The show's length: the recording, or the credits if they run past it. */
export const DURATION = Math.ceil(Math.max(RECORDING, LAST_GONE) + 0.8)

/** The bare paper to the left of the house, above the street. */
const AT: [number, number] = [0.172, 0.27]

export function creditsAt(t: number): TitleCard[] {
  if (t < CREDITS_AT) return []
  const out: TitleCard[] = []
  CARDS.forEach((card, i) => {
    const up = smooth(t, card.at, card.at + UP)
    const light = up * (1 - clamp(smooth(t, card.at + UP + card.hold, card.at + UP + card.hold + GO)))
    if (light <= 0) return
    out.push({ key: `fantaisie-${i}`, role: card.role, names: card.names, notes: card.notes, light, rise: (1 - up) * 0.7, at: AT, dark: true, scale: 0.86, least: 4, lift: 0.62 })
  })
  return out
}
