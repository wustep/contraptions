import { themeByName, type Theme } from '../../../../../src/core/themes'
import type { World } from '../../worlds'
import { portal } from '../portal'
import { plainRail } from './rail'

/**
 * Paper, brass and oil: the palettes the workshop is painted in. Two, and
 * both of them paper: the original's cool sheet with its five bright inks,
 * and a warm one in brass and oxblood. A world keeps only palettes that
 * differ in their paper and their mood rather than in a reshuffle of hues,
 * and that keep the house style — a bright flat fill inside heavy ink on a
 * ground. The inverted drafting-table sheet went for both reasons: its
 * fills were all pale, so nothing on it read as coloured, and a dark sheet
 * belongs to the arcade, the one world that is night.
 */
const THEMES: Theme[] = [
  themeByName('okazz'),
  {
    name: 'atelier',
    label: 'Atelier',
    bg: '#F1EBDD',
    ink: '#2B2620',
    colors: ['#D9A441', '#A63D2F', '#3F5F7A', '#5E7A4E', '#F6F1E6'],
    note: 'brass and oxblood on warm paper',
  },
]

/**
 * The atelier with nothing on the bench: its name, its palettes and papers,
 * its rail and the door. `index.ts` puts the pieces in. The Playground
 * borrows it as it is, for the pieces waiting to join them, and fetches
 * none of the rest.
 */
export const place: World = {
  name: 'workshop',
  label: 'Regular',
  note: 'the atelier: brass, oil, paper and gravity',
  themes: THEMES,
  backdrops: ['plain', 'dots', 'rules', 'plain'],
  tastes: {},
  pieces: [plainRail, portal],
}
