import type { Theme } from '../../../../../../../src/core/themes'
import type { World } from '../../../../worlds'
import { mix, track } from './pen'
import { CUE, at } from './music'

/**
 * The colours, by the old engineers' rule for a drawing: rose for cut masonry, ochre for timber, blue for iron, yellow
 * for brass, on a sheet of laid paper. The play has papers of its own. Four lights are worked out from one set of
 * names, and the sheet the house is drawn on turns with the stage: grey in the storm, blue at night, and warm when the
 * sun is up.
 */
export interface Tones {
  paper: string
  /** The house's insides, a tone down from the sheet. */
  room: string
  ink: string
  /** Hatching and construction lines. */
  faint: string
  rose: string
  wood: string
  woodDark: string
  iron: string
  brass: string
  rope: string
  cream: string
  /** The sky's papers, top to bottom. */
  sky: [string, string, string, string, string]
  cloud: string
  cloudBack: string
  /** The sea's papers, back to front, and the paper's cut edge. */
  sea: [string, string, string, string, string]
  foam: string
  moon: string
}

const DAY: Tones = {
  paper: '#EADFC9', room: '#DFD2B8', ink: '#26272E', faint: '#A8977C', rose: '#D9A093', wood: '#D2AC74', woodDark: '#A97F4E', iron: '#8CA0AE', brass: '#D9AC45', rope: '#E9D9B4', cream: '#F6EEDC',
  sky: ['#8FA3A6', '#9DAEAD', '#AEBAB3', '#C0C6B9', '#D0D0BF'], cloud: '#B9BFB8', cloudBack: '#A5AFAC',
  sea: ['#8FA7A3', '#789794', '#618583', '#4A7072', '#365A60'], foam: '#EEE7D6', moon: '#EFE6CB',
}
export const GALE: Tones = {
  paper: '#D3CDBD', room: '#C4BDAB', ink: '#1F232B', faint: '#948B7B', rose: '#C58E85', wood: '#BF9B69', woodDark: '#947047', iron: '#7D929F', brass: '#C99E40', rope: '#D9CBA9', cream: '#EFE7D4',
  sky: ['#333F4B', '#3D4B57', '#495A65', '#586B73', '#6B7E82'], cloud: '#5B6871', cloudBack: '#46535E',
  sea: ['#5F7F83', '#4A6C74', '#385A65', '#284755', '#1B3544'], foam: '#DFE2D6', moon: '#EFE6CB',
}
export const NIGHT: Tones = {
  paper: '#8095A2', room: '#6F8594', ink: '#131B27', faint: '#566C7C', rose: '#95808A', wood: '#8F8674', woodDark: '#6B665C', iron: '#6A8294', brass: '#B99C5A', rope: '#B9BDB0', cream: '#DCDCCF',
  sky: ['#162238', '#1A2942', '#20324D', '#283D5A', '#334A67'], cloud: '#3B506A', cloudBack: '#2B3D57',
  sea: ['#3A5671', '#2F4963', '#263D56', '#1D3148', '#15263A'], foam: '#B7C6CD', moon: '#EFE6CB',
}
export const DAWN: Tones = {
  paper: '#F1E3CB', room: '#E8D5B8', ink: '#2B2530', faint: '#BC9F80', rose: '#E3A292', wood: '#DDB37A', woodDark: '#B18551', iron: '#97A6AF', brass: '#E3B24A', rope: '#F0DFB8', cream: '#FBF2E0',
  sky: ['#8FA9B8', '#B9BDB9', '#E3CBAF', '#F1BD93', '#F2A57C'], cloud: '#F0D5BC', cloudBack: '#DDBBA8',
  sea: ['#D69A7F', '#A98583', '#7D7583', '#56637A', '#38506A'], foam: '#FBEEDB', moon: '#F6E3B6',
}

/** How much of each light there is, a run of them end to end: 0 day, 1 gale, 2 night, 3 gale, 4 dawn. */
const light = track([
  [CUE.strike, 0], [CUE.left, 0.08], [CUE.right, 0.3], [at(8), 1], [at(40), 1], [at(41, 2), 1.12], [at(47), 2], [at(81), 2], [at(85), 3], [at(124), 3], [at(128), 3.2], [at(131), 3.55], [at(134), 3.9], [CUE.chords, 4],
])
const RUN: Tones[] = [DAY, GALE, NIGHT, GALE, DAWN]

let memoT = NaN
let memo: Tones = DAY
export function tones(t: number): Tones {
  if (t === memoT) return memo
  const l = light(t)
  const i = Math.min(3, Math.floor(l))
  const f = l - i
  const a = RUN[i]
  const b = RUN[i + 1]
  const m = (x: string, y: string) => mix(x, y, f)
  const five = (x: Tones['sky'], y: Tones['sky']) => x.map((c, k) => m(c, y[k])) as Tones['sky']
  memo = {
    paper: m(a.paper, b.paper), room: m(a.room, b.room), ink: m(a.ink, b.ink), faint: m(a.faint, b.faint), rose: m(a.rose, b.rose), wood: m(a.wood, b.wood), woodDark: m(a.woodDark, b.woodDark),
    iron: m(a.iron, b.iron), brass: m(a.brass, b.brass), rope: m(a.rope, b.rope), cream: m(a.cream, b.cream), sky: five(a.sky, b.sky), cloud: m(a.cloud, b.cloud), cloudBack: m(a.cloudBack, b.cloudBack),
    sea: five(a.sea, b.sea), foam: m(a.foam, b.foam), moon: m(a.moon, b.moon),
  }
  memoT = t
  return memo
}

/** The one red thing in the house. */
export const BALL = '#D43C2B'

export const THEME: Theme = { name: 'theatre', label: 'The theatre', bg: DAY.paper, ink: DAY.ink, colors: [BALL], weight: 0.55 }
export const WORLD = {
  name: 'theatre',
  label: 'The theatre',
  note: 'A paper sea, a paper ship, and the works that move them.',
  themes: [THEME],
  backdrops: ['plain'],
  pieces: [],
  tastes: { arranged: {} },
} as unknown as World
