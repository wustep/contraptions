import { R } from '../src/parts'
import type { Performance, Version } from '../src/shows/registry'
import { BEAT, HAMMERS, LAP, melody } from '../src/shows/versions/walking-beam/machine/music'
import { hammer, HEAD, LEFT } from '../src/shows/versions/walking-beam/machine/path'

type Check = (name: string, ok: boolean, detail?: string) => void

export function checkWalkingBeam(perf: Performance, version: Version, check: Check): void {
  check('walking-beam: Astra 6.3, with an original 96-second loop',
    version.take === 'astra63' && version.label === 'Astra 6.3' &&
    perf.loop === true && perf.duration === 96 && perf.soundtrack?.loop === perf.duration &&
    !!perf.soundtrack.src && perf.soundtrack.offset === 2 && !perf.titles)

  const taps = melody.filter((note) => note.part === 2)
  check('walking-beam: all twenty hammers meet the ball on the attack of their own note',
    taps.length === 20 && taps.every(({ beat, i }) => {
      const t = beat * BEAT
      const { x, y } = perf.show.at(t)
      const { bx, by } = hammer(t, i)
      return Math.abs(Math.hypot(x - bx, y - by) - R - HEAD) < 1e-8
    }))

  let gap = Infinity
  for (let lap = 0; lap < 2; lap++) {
    for (let tick = 31 * 120; tick <= 50 * 120; tick++) {
      const t = (lap * LAP + tick / 120) * BEAT
      const { x, y } = perf.show.at(t)
      let right = Infinity
      for (const i of HAMMERS.keys()) {
        const { bx, by } = hammer(t, i)
        gap = Math.min(gap, Math.hypot(x - bx, y - by) - R - HEAD, right - bx - 2 * HEAD, bx - HEAD - (LEFT + 0.23))
        right = bx
      }
    }
  }
  check('walking-beam: the hammers clear their neighbours, the lift and the passing ball', gap > -1e-8, gap.toFixed(5))
}
