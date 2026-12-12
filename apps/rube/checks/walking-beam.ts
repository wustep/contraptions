import { R } from '../src/parts'
import { zoomed, type Performance, type Version } from '../src/shows/registry'
import { BEAT, HAMMERS, LAP, melody } from '../src/shows/versions/walking-beam/machine/music'
import { angle, BASE, CENTRE, crank, direction, floorAt, hammer, HEAD, LEFT, onBalance, PIN, pivot, RIGHT } from '../src/shows/versions/walking-beam/machine/path'

type Check = (name: string, ok: boolean, detail?: string) => void

export function checkWalkingBeam(perf: Performance, version: Version, check: Check): void {
  check('walking-beam: Astra 6.3, with an original 96-second loop',
    version.take === 'astra63' && version.label === 'Astra 6.3' &&
    perf.loop === true && perf.duration === 96 && perf.soundtrack?.loop === perf.duration &&
    !!perf.soundtrack.src && perf.soundtrack.offset === 2 && !perf.titles)

  const { show, camera, duration } = perf
  const close = (u: number, v: number) => Math.abs(u - v) < 1e-7
  const missed = melody.filter(({ beat, part, i }) => {
    const { x, y } = show.at(beat * BEAT)
    if (part === 0) return !close(x, i) || !close(y, 0)
    if (part === 1) {
      const [a, b] = i < 4 ? onBalance(i, 0) : [RIGHT, BASE]
      return !close(x, a) || !close(y, b)
    }
    if (part === 3) return !close(x, LEFT) || !close(y, BASE * (1 - i / 4))
    return false
  })
  check('walking-beam: seats, catches and four pulls on their melody notes in both phrases',
    melody.length === 56 && !missed.length, missed.map((n) => n.beat).join(', '))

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

  // Include exact handoffs and frames on either side, including the wrap.
  let margin = Infinity, step = 0, slip = 0
  const hz = 120
  let prev = show.at(-1 / hz)
  for (let tick = 0; tick <= duration * hz; tick++) {
    const t = tick / hz
    const q = (t / BEAT) % LAP
    const here = show.at(t)
    const { x, y } = here
    step = Math.max(step, Math.hypot(x - prev.x, y - prev.y))
    prev = here
    const frame = camera!(t)
    for (const f of [frame, zoomed(frame, 1.5)]) {
      margin = Math.min(margin, f.cells * 8 / 9 - Math.abs(x - f.x) - R, f.cells / 2 - Math.abs(y - f.y) - R)
    }
    if (q < 14 && q % 2 >= 0.9) {
      const c = crank(q)
      slip = Math.max(slip, Math.abs(y - c.y), Math.abs(x - Math.floor(q / 2) - 0.5 - c.x))
    } else if (q >= 16 && q < 32 && q % 4 < 3.5) {
      const a = angle(q % 4)
      const i = Math.floor(q / 4) - 4
      const height = (pivot(i) - y) * Math.cos(a) + direction(i) * (x - CENTRE) * Math.sin(a)
      slip = Math.max(slip, Math.abs(height - R - PIN))
    } else if (q >= 48 && q <= 60) slip = Math.max(slip, Math.abs(y - floorAt(q)))
  }
  check('walking-beam: one continuous path, in the forks, on the planks and in the lift',
    step * hz < 7.5 && slip < 1e-7, `speed ${step * hz}, slip ${slip}`)
  check('walking-beam: the whole ball stays in shot, also under Zoom', margin > 0.15, margin.toFixed(3))

  const end = duration - 1e-8
  const a = camera!(0), b = camera!(end)
  const mark = (t: number) => show.at(t).balls?.[0].spin ?? NaN
  check('walking-beam: the dot is still in the fork, and closes the loop with the camera',
    close(mark(0), mark(1.1)) && close(Math.cos(mark(0) - mark(end)), 1) &&
    close(a.x, b.x) && close(a.y, b.y) && close(a.cells, b.cells))
}
