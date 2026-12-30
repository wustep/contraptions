import type { Theme } from '../../../../../src/core/themes'
import type { World } from '../../worlds'
import { portal } from '../portal'
import { pierRail } from './rail'

/**
 * Sea and sky: the palettes the harbor is painted in. The pier by day and
 * the pier at the end of it, and no third: the harbor is a place above the
 * water in daylight, and night is the arcade's.
 */
const THEMES: Theme[] = [
  {
    name: 'harbor',
    label: 'Harbor',
    bg: '#E6F0F5',
    ink: '#14324A',
    colors: ['#1B6CA8', '#E8553F', '#F2C14E', '#2FA38A', '#F7F7F2'],
    note: 'navy, coral and sand on a sea-sky paper',
  },
  {
    name: 'sundown',
    label: 'Sundown',
    bg: '#F6E3D3',
    ink: '#3B2A3A',
    colors: ['#E0705A', '#F2B34C', '#3D6B8C', '#8C5B8A', '#FFF3E8'],
    note: 'the pier at the end of the day',
  },
]

/**
 * The pier with nothing at it: its name, its palettes and papers, its rail
 * and the door. `index.ts` puts the pieces in. The Playground borrows it as
 * it is, for the pieces waiting to join them, and fetches none of the rest.
 */
export const place: World = {
  name: 'harbor',
  label: 'Aqua',
  note: 'the pier: water, tide and salt',
  themes: THEMES,
  backdrops: ['waves', 'plain', 'waves'],
  tastes: {},
  pieces: [pierRail, portal],
}
