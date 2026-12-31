import type { Theme } from '../../../../../src/core/themes'
import type { World } from '../../worlds'
import { portal } from '../portal'
import { gardenRail } from './rail'

/**
 * Leaf, terracotta and marigold: the palettes the garden is painted in.
 * Cream under glass and kraft out on the plot; things grow in daylight,
 * and night is the arcade's.
 */
const THEMES: Theme[] = [
  {
    name: 'greenhouse',
    label: 'Greenhouse',
    bg: '#F3F1E4',
    ink: '#233A1F',
    colors: ['#5C9E4A', '#C9643B', '#F0B429', '#9A7BC4', '#E5647E'],
    note: 'leaf and terracotta under glass',
  },
  {
    name: 'allotment',
    label: 'Allotment',
    bg: '#E9DCC4',
    ink: '#3A2B1E',
    colors: ['#6B8E3D', '#B6452C', '#DDA63A', '#8FBBD9', '#F4EEE2'],
    note: 'kraft paper, soil and radish',
  },
]

/**
 * The greenhouse with nothing planted: its name, its palettes and papers,
 * its rail and the door. `index.ts` puts the pieces in. The Playground
 * borrows it as it is, for the pieces waiting to join them, and fetches
 * none of the rest.
 */
export const place: World = {
  name: 'garden',
  label: 'Forest',
  note: 'the greenhouse: soil, water and bloom',
  themes: THEMES,
  backdrops: ['sprigs', 'plain', 'dots'],
  tastes: {},
  pieces: [gardenRail, portal],
}
