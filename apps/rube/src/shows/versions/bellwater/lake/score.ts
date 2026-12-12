/** Bellwater. Six stanzas of eight bars in 6/4. The renderer and the drawing read the same performance. */
export const PERIOD = 240
export const HANDLE = 2.4
export const PITCHES = [69, 74, 76] as const // A, D, E from largest bell to smallest
export const wrap = (t: number) => t - PERIOD * Math.floor(t / PERIOD)

// Bass, the three open strings under the right hand, and the singing string.
const voicings = {
  D: [38, 50, 57, 64, 66], A: [37, 52, 57, 61, 64], B: [35, 50, 54, 61, 69],
  G: [31, 50, 55, 59, 66], E: [40, 47, 55, 62, 66], F: [42, 49, 57, 61, 64],
  S: [33, 52, 55, 59, 62], C: [36, 48, 55, 62, 64], H: [42, 50, 57, 62, 69],
}
type Chord = keyof typeof voicings

// Bell part. Dots are rests, one place per eighth. Let the first call (A ... D E D) wait for its answer.
const stanzas: [string, string[]][] = [
  ['DABGHEGS', ['..a.....d.e.', '..d.........', '......a.....', '....d....a..', '.........e..', 'd.......a...', '.....d......', '...........a']],
  ['DAGFBEGA', ['....d..e....', 'e.......a...', '..a.....d...', '............', '...d..e.d...', '....a.....e.', 'd...........', '......a.....']],
  ['BCGFBEGS', ['........a...', '...e........', '......d.....', '............', '.....a......', '........e...', '..d.........', '......a..d..']],
  ['GHDACGES', ['e......d....', '...a.....d..', '..a.....d.e.', '....e.......', 'e....d......', '....a..d....', 'e.....d...a.', '.......e....']],
  ['DEHGBFGA', ['..d.....a...', '.....e..d...', '....d.....a.', '......d.e...', '..d..a......', '...e........', 'd.....a..d..', '....e.......']],
  ['GBEADGSA', ['....a.......', '..d.....e.d.', '......a.....', '............', '....a.....d.', '......d.....', '..a.........', '............']],
]

// Pairs of eighth and string. The hand turns the figure over, plays only its ends, then fills the gaps at dawn.
const figures = [
  [2, 1, 4, 2, 7, 4, 9, 3], [1, 2, 5, 4, 6, 3, 10, 2], [3, 1, 6, 2, 8, 3],
  [2, 2, 3, 3, 5, 4, 8, 2, 11, 1], [0, 1, 2, 3, 6, 4, 9, 2], [2, 1, 4, 2, 5, 3, 7, 4, 10, 3],
  [2, 2, 7, 3], [3, 3, 9, 2], [0, 1, 5, 2, 6, 4, 8, 3, 10, 2], [4, 2],
]
const hands = ['01204217', '35408152', '76729762', '50358531', '84315042', '21720969']
const strength = [0.83, 0.91, 0.66, 1, 0.93, 0.74]

// A slight push over the third bar, space before each return. Exactly forty seconds between stanza downbeats.
function time(bar: number, eighth: number): number {
  const b = bar + eighth / 12
  return 0.24 + b * 5 + 0.23 * Math.sin(b * Math.PI / 4) + 0.038 * Math.sin(b * Math.PI * 2)
}

export interface Note {
  t: number
  pitch: number
  level: number
  voice: 'bell' | 'pluck' | 'bow' | 'bass'
}

function perform(): Note[] {
  const notes: Note[] = []
  stanzas.forEach(([progression, calls], s) => {
    for (let i = 0; i < 8; i++) {
      const bar = s * 8 + i
      const chord = voicings[progression[i] as Chord]
      const level = strength[s] * (1 + 0.09 * Math.cos(i * 2.7))
      const down = time(bar, 0)
      notes.push({ t: down, voice: 'bass', pitch: chord[0], level })
      // Bow a pair of common tones up through the plucks. Leave the last turn open.
      if (bar !== 47) {
        notes.push({ t: down, voice: 'bow', pitch: chord[2], level })
        notes.push({ t: down + 0.26, voice: 'bow', pitch: chord[3], level: level * 0.71 })
      }
      const figure = figures[Number(hands[s][i])]
      for (let n = 0; n < figure.length; n += 2) {
        const [beat, string] = [figure[n], figure[n + 1]]
        const t = time(bar, beat) + 0.026 * Math.cos(3 * i + n) + 0.037
        notes.push({ t, voice: 'pluck', pitch: chord[string], level: level * (string === 4 ? 1.1 : 0.81 + 0.12 * Math.sin(bar + n)) })
      }
      for (const [beat, letter] of [...calls[i]].entries()) {
        const bell = 'ade'.indexOf(letter)
        if (bell < 0) continue
        const t = time(bar, beat) + 0.043 * Math.sin(beat + bar * 7)
        notes.push({ t, voice: 'bell', pitch: PITCHES[bell], level: level * (beat % 2 ? 0.8 : 1) })
      }
    }
  })
  return notes.sort((a, b) => a.t - b.t)
}

export const SCORE = perform()
export const BASS = SCORE.filter(n => n.voice === 'bass')
export const CALLS = PITCHES.map(p => SCORE.filter(n => n.voice === 'bell' && n.pitch === p))
