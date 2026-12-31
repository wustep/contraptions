import type { Theme } from '../../../../../src/core/themes'
import type { World } from '../../worlds'
import { portal } from '../portal'
import { laneRail } from './rail'
import { ticket } from './ticket'

/**
 * Signs after rain: the palettes the arcade is painted in. The arcade is
 * the one world that is night, so the cut into it is the loop's one fall
 * of dark and the cut out of it the morning. Two grounds that cannot be
 * mistaken for each other — violet under neon, green under phosphor —
 * rather than two violets a shade apart. Both dark, but neither of them
 * pitch: the paper is a deep tint rather than black, the ink is an
 * off-white rather than white, and the colours sit a step down from full
 * neon, so the ball and the lit parts read without glare and the lines do
 * not buzz against the ground.
 */
const THEMES: Theme[] = [
  {
    name: 'neon',
    label: 'Neon',
    bg: '#15132A',
    ink: '#DCD6EE',
    colors: ['#EF5A86', '#3FC4D2', '#EBD457', '#8DD983', '#B48AEA'],
    note: 'signs after rain',
  },
  {
    name: 'crt',
    label: 'CRT',
    bg: '#0F1B15',
    ink: '#C4DCC8',
    colors: ['#63DB95', '#DEDD80', '#E88585', '#78C6E6', '#E8BC84'],
    note: 'phosphor green and a burnt-in score',
  },
]

/**
 * The hall with nothing plugged in: its name, its palettes and papers, its
 * rail, its finale and the door. `index.ts` puts the pieces in. The
 * Playground borrows it as it is, for the pieces waiting to join them, and
 * fetches none of the rest.
 */
export const place: World = {
  name: 'arcade',
  label: 'Arcade',
  note: 'neon night: lights, scores and payouts',
  themes: THEMES,
  backdrops: ['stars', 'grid', 'stars'],
  tastes: {},
  pieces: [laneRail, ticket, portal],
}
