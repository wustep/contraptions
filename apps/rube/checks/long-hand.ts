import { sectionOf, zoomed, type Performance, type Version } from '../src/shows/registry'
import { CHILD, R, TILT, cupX, notes } from '../src/shows/versions/the-long-hand/balance'
import { shot } from '../src/shows/versions/the-long-hand/film'
import { turn } from '../src/shows/versions/the-long-hand/plate'

type Check = (name: string, ok: boolean, detail?: string) => void

export function checkLongHand(perf: Performance, v: Version, check: Check) {
  const near = (a: number, b: number) => Math.abs(a - b) < 1e-6
  check(
    'The Long Hand has one Astra 6.3 take on Movies and an original exportable score',
    v.title === 'The Long Hand' &&
      v.take === 'astra63' &&
      v.label === 'Astra 6.3' &&
      sectionOf(v.work) === 'Movies' &&
      v.still !== undefined &&
      v.still < perf.duration &&
      perf.duration === 144 &&
      !!perf.soundtrack?.src &&
      !perf.soundtrack.youtube &&
      !!perf.soundtrack.credit?.includes('MIT'),
  )

  check(
    'The keeper touches each pin on its note, then weighs down the cup before the traveller moves',
    notes.every((t) => {
      const [x, y] = turn(...shot(t).ivory!, TILT)
      return near(y, -CHILD) && near(-x, CHILD + (430 - CHILD) * ((t - 3) / 3) ** 2)
    }) &&
      near(shot(6.5).ivory![0], cupX) &&
      shot(8.7).ivory![1] > shot(6.5).ivory![1] + 130 &&
      near(turn(...shot(9).red!, -TILT)[0], R),
  )
  check(
    'The wire repeats the call twice, then seats the traveller in the axle',
    [94.5, 100.5].every((start) =>
      [0, 0.75, 1.5].every((dt) => {
        const t = start + dt
        return near(shot(t).red![1], -26) && shot(t + 0.05).red![1] > -26 && shot(t - 0.05).red![1] < -26
      }),
    ) && near(shot(103.5).red![1], -510),
  )
  check(
    'The ivory bearing plays the same pins in reverse before the last chord',
    [117, 118.5, 119.25].every((t, i) => {
      const [out] = turn(...shot(notes[2 - i]).ivory!, TILT)
      const [back] = turn(...shot(t).ivory!, -TILT)
      return near(out, back)
    }),
  )
  const faults = new Set<string>()
  let last = 0
  for (let i = 0; i <= perf.duration * 60; i++) {
    const t = i / 60
    const a = perf.show.at(t)
    const frame = perf.camera!(t)
    for (const cam of [frame, zoomed(frame, 1.5)]) {
      const angle = cam.angle ?? 0
      const [x, y] = turn(a.x - cam.x, a.y - cam.y, angle)
      if (!(Math.abs(x) < cam.cells * 0.8 && Math.abs(y) < cam.cells * 0.44)) faults.add('framing')
    }
    const { ivory, red } = shot(t)
    if (red && ivory) {
      const d = Math.hypot(red[0] - ivory[0], red[1] - ivory[1])
      if (d < R + CHILD - 1e-5 || (t >= 121 && !near(d, R + CHILD))) faults.add('contact')
    }
    if (perf.cuts?.(t) !== false || a.balls?.length !== 0 || a.ball.ghost) faults.add('extra paint')
    for (const card of perf.titles!(t)) {
      if (t < 130 || !(card.light > 0 && card.light <= 1)) faults.add('titles')
      last = t
    }
  }
  check(
    'Every frame holds its subject under Follow and Zoom, with just the enamel cast and a tangent reunion',
    faults.size === 0,
    [...faults].join(', '),
  )
  check('End cards leave a clean last frame', last > 141 && last < 143 && perf.titles!(perf.duration).length === 0)
}
