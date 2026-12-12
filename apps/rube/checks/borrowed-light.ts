import data from '../../../scripts/shows/plans/define-dancing-onsets.json'
import { zoomed, type Performance, type ShowVersion } from '../src/shows/registry'
import { ANSWER, CALL, CELL, GLASS, pose, PRESS, ROOF, SHOTS } from '../src/shows/versions/define-dancing/borrowed-light/score'

type Check = (name: string, ok: boolean, detail?: string) => void

export function checkBorrowedLight(perf: Performance, version: ShowVersion, check: Check) {
  const cue = perf.soundtrack
  check('Borrowed Light: after WALL-E with a share frame, the whole album upload and no local audio',
    version.film === 'WALL-E' && !!version.about?.includes('after WALL-E') && !!version.still &&
    !cue?.src && cue?.youtube?.length === 1 && cue.youtube[0].id === 'aqiqXTA7hX4' && !cue.youtube[0].from &&
    !cue.youtube[0].until && cue.offset === 0 && !!cue.credit?.includes('Thomas Newman') &&
    cue.href === 'https://www.youtube.com/watch?v=' + data.youtube && perf.duration > data.duration)
  const hits = [...SHOTS.slice(1).map(s => s[0]), ...PRESS, ...CALL, ...ANSWER, 28.02, 40.14, 45.295, 75.9, 77.11, 130.895, 134.53]
  const missed = hits.filter(t => !data.onsets.includes(t))
  check('Borrowed Light: cuts, presses, catch, hoist and signal on the cue', !missed.length, missed.join(', '))
  const close = pose(40.14)
  check('Borrowed Light: a single pickup, the silver stays in the tongs through the ride',
    Math.abs(close.x + close.handX - GLASS) < 0.001 && close.handY === -15 &&
    pose(75.9).x === 0 && pose(77.11).y === 0 && pose(95.59).y === ROOF)
  check('Borrowed Light: two short and one long, sent and returned',
    [CALL, ANSWER].every((times, i) => times.every((t, j) => {
      const k = i ? 'reply' : 'call'
      return pose(t)[k] === 1 && (pose(t + 0.65)[k] > 0.5) === (j === 2)
    })))
  let noBalls = true, framed = true, held = true, largest = 0
  let prev = pose(0)
  const credits = new Set<string>()
  let words = false
  for (let i = 0; i <= 60 * perf.duration; i++) {
    const t = i / 60
    const at = perf.show.at(t), p = pose(t)
    noBalls &&= at.balls?.length === 0 && at.hidden && !at.scale && perf.cuts?.(t) === false
    const frame = perf.camera!(t)
    for (const cam of [frame, zoomed(frame, 1.5)]) {
      framed &&= Math.abs((p.x + p.headX) / CELL - cam.x) < cam.cells * 8 / 9 &&
        Math.abs((p.y + p.headY) / CELL - cam.y) < cam.cells / 2
    }
    largest = Math.max(largest, Math.hypot(p.x - prev.x, p.y - prev.y),
      Math.hypot(p.glassX - prev.glassX, p.glassY - prev.glassY))
    if (t >= 40.14) held &&= p.handX === p.glassX && p.handY === p.glassY
    for (const card of perf.titles!(t)) {
      credits.add(card.key)
      if (t < data.duration || t === perf.duration || card.light < 0 || card.light > 1) words = true
    }
    prev = p
  }
  check('Borrowed Light: no riders, thread, trail or portal', noBalls)
  check('Borrowed Light: Nib in frame, including Zoom, no jumps or lost glass', framed && held && largest < 7, String(largest))
  check('Borrowed Light: only the four end cards, in the quiet, gone by the hold', !words && credits.size === 4)
}
