/**
 * The checks for Fantaisie-Impromptu: Chopin's Op. 66 as a paper theatre in section, driven by one falling weight, on a
 * performance rendered for it from the Mutopia Project's engraving (`scripts/shows/fantaisie-render.py`, which writes
 * the recording and the notes' own clock together). Called by `checks/shows.ts` for that take.
 */
import type { Performance, ShowVersion } from '../src/shows/registry'
import plan from '../../../scripts/shows/plans/fantaisie-performance.json'
import { BEATS, CUE, NOTES, RECORDING, at, quarters, struck, tune } from '../src/shows/versions/fantaisie-impromptu/theatre/music'
import { CARDS, CREDITS_AT, DURATION, LAST_GONE, creditsAt } from '../src/shows/versions/fantaisie-impromptu/theatre/credits'
import { CLICKS12, CLICKS16, STOP, curtain, spent, storm, turns, weightY } from '../src/shows/versions/fantaisie-impromptu/theatre/drive'
import { BR, CORDS, HEAVEN, STAGE, STEPS, TREAD, UNIT, WEIGHT, boltX, stepAt } from '../src/shows/versions/fantaisie-impromptu/theatre/geo'
import { camera, show } from '../src/shows/versions/fantaisie-impromptu/theatre/index'
import { RAY_NOTES } from '../src/shows/versions/fantaisie-impromptu/theatre/lift'
import { AT_PEG, FLAP_HITS, INTO_DRUM, INTO_DRUM2, KNOCKS, LETGO, PEG_HITS, STEP_HITS, STOPS, TOSSES, heavenY } from '../src/shows/versions/fantaisie-impromptu/theatre/route'
import { STRUCK } from '../src/shows/versions/fantaisie-impromptu/theatre/ship'
import { STARS, STORM_AGAIN, barrelA, stormCloth } from '../src/shows/versions/fantaisie-impromptu/theatre/sky'
import { DECK_HITS } from '../src/shows/versions/fantaisie-impromptu/theatre/voyage'
import { BREATH, reach } from '../src/shows/versions/fantaisie-impromptu/theatre/whale'

type Check = (name: string, ok: boolean, detail?: string) => void

/** How far `t` is from the nearest note. */
function off(t: number): number {
  let best = Infinity
  for (const n of NOTES) best = Math.min(best, Math.abs(n.t - t))
  return best
}

export function checkFantaisie(perf: Performance, version: ShowVersion, check: Check): void {
  const near = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps

  check('fantaisie: one take, Fantaisie-Impromptu, Opus 5.6, with an about and a still, and no byline',
    version.title === 'Fantaisie-Impromptu' && version.label === 'Opus 5.6' && !!version.about && typeof version.still === 'number' && !('director' in version))
  check('fantaisie: its own recording from zero, credited to Chopin, to the engraving\'s typesetter as public domain and to the samples\' maker under CC BY 3.0, linked to Mutopia',
    (perf.soundtrack?.offset ?? 0) === 0 && !!perf.soundtrack?.src?.includes('chopin-fantaisie-impromptu') && !perf.soundtrack?.youtube &&
    ['Chopin', 'Op. 66', 'Guy D. Lederfein', 'Mutopia', 'public domain', 'Alexander Holm', 'CC BY 3.0'].every((w) => perf.soundtrack?.credit?.includes(w)) &&
    perf.soundtrack?.href === 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1693')
  check('fantaisie: the show runs the whole recording and every card, up after the last chord and gone before the end',
    near(perf.duration, DURATION) && DURATION >= RECORDING && LAST_GONE <= DURATION && CREDITS_AT > STOP + 1 && near(CARDS[0].at, CREDITS_AT))
  check('fantaisie: the credits are the page\'s, and none before the works have stopped',
    perf.titles === creditsAt && creditsAt(STOP).length === 0 && CARDS.every((c) => creditsAt(c.at + 1).length > 0) && creditsAt(DURATION).length === 0)
  check('fantaisie: no portal and no iris', [0, 40, 90, 150, 220, 270, perf.duration].every((t) => perf.cuts?.(t) === false))

  // The performance.
  check('fantaisie: the clock is the performance\'s own: 138 bars of four in order, and the recording\'s length',
    BEATS.length === 138 * 4 + 1 && BEATS.every((t, i) => i === 0 || t > BEATS[i - 1]) && near(RECORDING, plan.duration) && near(BEATS[0], plan.beats[0]))
  const v = NOTES.map((n) => n.v)
  const mean = (from: number, to: number) => { const l = NOTES.filter((n) => n.b >= from && n.b < to); return l.reduce((a, n) => a + n.v, 0) / l.length }
  check('fantaisie: the performance is not flat: velocities from a whisper to nearly full, over 60 of them',
    Math.min(...v) < 30 && Math.max(...v) > 105 && new Set(v).size > 60, `${Math.min(...v)} to ${Math.max(...v)}, ${new Set(v).size} of them`)
  check('fantaisie: the storm is played louder than the song, and the second fall louder than the first theme',
    mean(37, 40) > mean(43, 51) + 15 && mean(113, 119) > mean(5, 13) + 8, [mean(5, 13), mean(37, 40), mean(43, 51), mean(113, 119)].map((x) => x.toFixed(0)).join(', '))
  check('fantaisie: in the song the tune is above what carries it',
    (() => { const l = NOTES.filter((n) => n.b >= 43 && n.b < 82); const m = (k: boolean) => { const s = l.filter((n) => (n.r === 'tune') === k); return s.reduce((a, n) => a + n.v, 0) / s.length }; return m(true) > m(false) + 12 })())

  // One weight drives it: a turn of the shaft a bar, and it is on the floor at the last chord.
  check('fantaisie: the weight hangs still until the ball lands, only ever falls, and stands on the floor on the last chord',
    near(weightY(0), weightY(CUE.strike)) && near(weightY(0), WEIGHT.top) && near(spent(STOP), 1) && near(weightY(DURATION), WEIGHT.floor - WEIGHT.h / 2) && STOP - CUE.final < 0.15 &&
    BEATS.every((t, i) => i === 0 || weightY(t) >= weightY(BEATS[i - 1]) - 1e-9))
  check('fantaisie: the shaft goes round once a bar', Array.from({ length: 130 }, (_, i) => i + 4).every((b) => near(turns(at(b + 1)) - turns(at(b)), 1, 1e-3)))
  const slip = (ts: readonly number[], teeth: number) => ts.map((t) => { const u = turns(t) * teeth; return Math.abs(u - Math.round(u)) }).sort((a, b) => a - b)
  const s12 = slip(CLICKS12, 12)
  const s16 = slip(CLICKS16, 16)
  check('fantaisie: three against four: the pawls drop on the left hand\'s twelve and the right hand\'s sixteen, within a fifth of a tooth nearly always',
    CLICKS12.length > 500 && CLICKS16.length > 500 && s12[Math.floor(s12.length * 0.95)] < 0.2 && s16[Math.floor(s16.length * 0.95)] < 0.2,
    `${CLICKS12.length} and ${CLICKS16.length}; at 95%: ${s12[Math.floor(s12.length * 0.95)].toFixed(3)}, ${s16[Math.floor(s16.length * 0.95)].toFixed(3)}`)

  // Every arrival is on a note.
  const flights = show.path.moves.filter((m) => m.kind === 'fly')
  const astray = flights.filter((m) => off(m.t1) > 0.002)
  check('fantaisie: every landing of the ball is on a note', flights.length >= 60 && astray.length === 0, `${flights.length} landings; off: ${astray.map((m) => m.t1.toFixed(3)).join(', ')}`)
  const marks: [string, readonly number[]][] = [
    ['the treadle, on the opening octave', [CUE.strike]],
    ['every paddle of the thunder', KNOCKS.map((k) => k.t)],
    ['every trough\'s end', STOPS.map((s) => s.t)],
    ['into the wind drum, twice', [INTO_DRUM, INTO_DRUM2]],
    ['every flap of the long fall', FLAP_HITS],
    ['every step, and every rock of the rocker', STEP_HITS.flat()],
    ['every star let down', STARS.map((s) => s.t)],
    ['every star taken up', STARS.map((s) => s.gone)],
    ['the whale\'s breath', [BREATH]],
    ['the storm cloth let go', [STORM_AGAIN]],
    ['the mast struck', [STRUCK.t]],
    ['the peg reached, and every blow that works it loose', [AT_PEG, ...PEG_HITS]],
    ['every end of the deck', DECK_HITS],
    ['every wave it is tossed from', TOSSES.map((w) => w.t)],
    ['every ray of the sun', RAY_NOTES],
  ]
  for (const [what, ts] of marks) check(`fantaisie: on a note: ${what}`, ts.length > 0 && ts.every((t) => off(t) < 0.002), `${ts.length}; worst ${Math.max(...ts.map(off)).toFixed(4)}`)
  const knocks = (from: number, to: number) => KNOCKS.filter((k) => k.t >= at(from) - 0.05 && k.t < at(to))
  check('fantaisie: each pass of the thunder is a paddle an accent, in order along the trough, and the forte ones are struck harder than the echo\'s',
    knocks(13, 17).length === 14 && knocks(17, 21).length === 14 && knocks(91, 95).length === 14 && KNOCKS.every((k, i) => i === 0 || k.t > KNOCKS[i - 1].t) &&
    Math.min(...knocks(13, 17).map((k) => k.hard)) > Math.max(...knocks(17, 21).map((k) => k.hard)))
  check('fantaisie: the mast is struck by the hardest blow of the second run', KNOCKS.filter((k) => k.run === 1 && k.t > CUE.thunder2 - 0.1).every((k) => k.hard <= STRUCK.hard))
  check('fantaisie: thirty flaps and two falls down nine steps', FLAP_HITS.length === 30 && STEP_HITS.length === 2 && STEP_HITS.every((o) => o.length === 15))
  const song = tune(51, 59)
  check('fantaisie: a star for every note of the song\'s second time, as high as the note is, and taken up again on the notes of its last',
    STARS.length === song.length && STARS.every((s, i) => near(s.t, song[i].t) && s.gone > CUE.last - 0.05) &&
    STARS.every((s, i) => STARS.every((r, j) => song[i].p <= song[j].p || s.y < r.y)))

  check('fantaisie: no star touches another', STARS.every((s, i) => STARS.every((r, j) => j <= i || Math.hypot(s.x - r.x, s.y - r.y) > s.r + r.r)))
  // A pin is at its latch on its star's note, coming down and, the second time round, going up.
  const lap = (s: (typeof STARS)[number]) => Math.abs((barrelA(s.gone) - barrelA(s.t)) / (2 * Math.PI) - 1)
  check('fantaisie: the star barrel goes round once for the tune and once to take it back, and each pin is at its latch both times', STARS.every((s) => lap(s) < 0.004),
    `worst ${Math.max(...STARS.map(lap)).toFixed(4)} of a turn`)
  check('fantaisie: every cord in the loft has its bolt inside the frame', Array.from({ length: CORDS }, (_, i) => boltX(i)).every((x) => x > STAGE.x0 && x < STAGE.x1) && new Set(KNOCKS.map((k) => k.i)).size === CORDS)

  // The ball goes round the steps' corners, not through them.
  let clip = 0
  for (const hits of STEP_HITS) for (let t = hits[0]; t < hits[STEPS]; t += 1 / 240) {
    const [x, y] = show.where(t)
    for (let k = 0; k < STEPS; k++) {
      // The one it is on gives under it.
      if (Math.abs(t - hits[k]) < 0.05) continue
      const [sx, sy] = stepAt(k)
      const dx = Math.max(sx - TREAD.back - x, 0, x - sx - TREAD.front)
      const dy = Math.max(sy + BR - y, 0, y - sy - BR - TREAD.thick)
      clip = Math.max(clip, BR - Math.hypot(dx, dy))
    }
  }
  check('fantaisie: it clears every tread on its way down the steps', clip < 0.02, `${clip.toFixed(3)} into one at the worst`)

  // One ball, one path, no jumps.
  let jump = 0
  let worst = 0
  for (let t = 0; t < perf.duration; t += 1 / 240) {
    const [ax, ay] = show.where(t)
    const [bx, by] = show.where(t + 1 / 240)
    const d = Math.hypot(bx - ax, by - ay)
    // The opening fall is the height of the house, and the fastest thing in it.
    worst = Math.max(worst, d)
    if (d > 0.24) jump++
  }
  check('fantaisie: the ball\'s path is continuous from the perch to the sky', jump === 0, `${jump} jumps, worst ${worst.toFixed(3)} in 1/240 s; the ball is ${BR} in the radius`)
  check('fantaisie: the moves are laid end to end in time', show.path.moves.every((m, i, all) => m.t1 > m.t0 && (i === 0 ? m.t0 === 0 : near(m.t0, all[i - 1].t1))))
  check('fantaisie: the ball is one size and always there', [0, 30, 90, 200, 230, 290].every((t) => { const p = show.at(t); return p.scale === 1 && !p.hidden }))
  check('fantaisie: it is let go in the silence and lands on the first note', LETGO > 0.5 && LETGO < CUE.strike && near(CUE.strike, NOTES[0].t))

  // The play.
  check('fantaisie: the curtain is down for the first bars and up before the thunder', curtain(CUE.right) === 0 && curtain(CUE.thunder - 0.5) === 1)
  check('fantaisie: a gale in the thunder, calm in the song, a gale again, calm at the end', storm(at(38)) > 0.9 && storm(at(55)) === 0 && storm(at(114)) > 0.95 && storm(CUE.final) === 0)
  check('fantaisie: the ball is the moon through the song and the sun at the end, high over the sea both times',
    heavenY(at(43)) === HEAVEN.foot && heavenY(at(55)) < -11.5 && heavenY(at(100)) === HEAVEN.foot && near(heavenY(CUE.final), -12, 0.05) && near(show.where(at(55))[0], HEAVEN.x, 0.2) && near(show.where(CUE.final)[0], HEAVEN.x, 0.2))
  check('fantaisie: the storm cloth is up for the song and for the sunrise, and down between', stormCloth(at(50)) === 0 && stormCloth(at(90)) > 0.999 && stormCloth(at(132)) === 0)
  check('fantaisie: the whale is up on the song\'s fourth time and down before the last', reach(at(68)) === 1 && reach(at(63) - 1) === 0 && reach(CUE.last) === 0 && BREATH === struck(68, 0, 'R'))
  check('fantaisie: a ray each way for each note of the song in the bass', RAY_NOTES.length >= 12 && RAY_NOTES.every((t) => t >= CUE.sun - 0.05 && t < CUE.chords + 0.05), `${RAY_NOTES.length}`)

  // The camera cuts on the music.
  const cuts = camera.cuts()
  const spare = [CUE.thunder - 0.75, INTO_DRUM2 - 0.36]
  const loose = cuts.filter((t) => off(t) > 0.02 && !spare.some((s) => near(s, t)))
  check('fantaisie: every cut is on a note, but the two that go ahead to where the ball is to land', cuts.length >= 18 && loose.length === 0, `${cuts.length} cuts; off: ${loose.map((t) => t.toFixed(2)).join(', ')}`)
  const cam = perf.camera!
  check('fantaisie: it opens and closes on the whole house, and the last picture is still before the last chord',
    near(cam(0).cells, cam(perf.duration).cells, 1e-3) && near(cam(CUE.final - 0.2).cells, cam(perf.duration).cells, 1e-3) && near(cam(CUE.final - 0.2).x, cam(perf.duration).x, 1e-3))
  const held = (t: number) => { const f = cam(t); return Math.abs(WEIGHT.x * UNIT - f.x) + (WEIGHT.w / 2) * UNIT < (f.cells * 16) / 18 && Math.abs(weightY(t) * UNIT - f.y) + (WEIGHT.h / 2) * UNIT < f.cells / 2 }
  check('fantaisie: the weight is seen on its way down: at the top, half way, nearly there, and on the floor', [1, at(14), at(72), at(74), at(124), CUE.final].every(held),
    [1, at(14), at(72), at(74), at(124), CUE.final].filter((t) => !held(t)).map((t) => t.toFixed(1)).join(', '))
  const out: string[] = []
  for (let t = LETGO + 0.6; t < perf.duration; t += 0.05) {
    const f = cam(t)
    const [x, y] = f.focus!
    if (Math.abs(x - f.x) > (f.cells * 16) / 18 || Math.abs(y - f.y) > f.cells / 2) out.push(t.toFixed(1))
  }
  check('fantaisie: what a shot is of is in it', out.length === 0, out.slice(0, 12).join(', '))
  check('fantaisie: the pulse and the shaft agree', near(quarters(at(60)), 59 * 4, 1e-6) && near(turns(at(60)), 59, 1e-6))
}
