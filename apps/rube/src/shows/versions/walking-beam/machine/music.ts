/** Walking Beam, in B flat. Two sixteen-bar circuits in 4/4, at 80 quarter notes a minute. */
export const BEAT = 60 / 80
export const LAP = 64
export const PERIOD = 2 * LAP * BEAT
export const MARGIN = 2

// Quarter notes from the start of each circuit. A fork sets down on each half note,
// a balance takes a bar, the hammers play across the beat, then the lift winds in four pulls.
export const SEATS = [0, 2, 4, 6, 8, 10, 12, 14]
export const CATCHES = [16, 20, 24, 28, 32]
export const HAMMERS = [34, 35.5, 37, 38, 39.5, 41, 42.5, 44, 45, 46.5]
export const PULLS = [48, 51, 54, 57, 60]

export const phrases = [
  [
    [74, 72, 69, 70, 65, 62, 67, 65],
    [63, 67, 70, 69, 65],
    [62, 65, 69, 70, 72, 67, 65, 62, 60, 58],
    [55, 62, 65, 69, 70],
  ],
  [
    [77, 74, 72, 74, 70, 69, 65, 67],
    [70, 74, 79, 77, 74],
    [72, 70, 69, 65, 62, 67, 70, 69, 65, 63],
    [62, 58, 60, 65, 69],
  ],
]

/** The melody's attacks are the machine's contacts. */
export const melody = phrases.flatMap((verse, lap) =>
  [SEATS, CATCHES, HAMMERS, PULLS].flatMap((times, part) =>
    times.map((q, i) => ({ beat: lap * LAP + q, pitch: verse[part][i], part, i }))))
