/**
 * The checks for Red Thread: Bach's Prelude and Fugue in C major, BWV 846, as a round loom the prelude hangs and the
 * fugue weaves on. Called by `checks/shows.ts` for that take.
 *
 * What it holds: the warp is the prelude (288 threads, one to each of its distinct notes, each weight caught as its
 * note sounds, each hand at its thread when it is due); the cloth is the fugue (every note woven at its key, the
 * subject in madder wherever it enters, a row beaten home on every sixteenth, each voice's hoops turned to the key as
 * it sounds); and the film is one take, with no jump in it. The picture itself needs WebGL and is not drawn here.
 */
import type { Performance, ShowVersion } from '../src/shows/registry'
import { CARDS, CREDITS_OK, creditsAt } from '../src/shows/versions/well-tempered/red-thread/credits'
import { lightAt, shotAt } from '../src/shows/versions/well-tempered/red-thread/film'
import {
  CROWN, ENDS, LATCH, LIFTS, OPEN, OPENS, R, RELEASE, STEP, aim, drawnUp, enters, hang, letting, lifted, lowered, opened, place, plucking, turned, weightY, woven,
} from '../src/shows/versions/well-tempered/red-thread/machine'
import { COMPASS, DURATION, ENTRIES, FUGUE, HIGH, LAST, LINES, LOW, PRELUDE, THREADS, VOICES, WARP } from '../src/shows/versions/well-tempered/red-thread/music'
import { HEAD, ROWS, SUBJECT, cells, columnsOf, rowOf } from '../src/shows/versions/well-tempered/red-thread/pattern'

type Check = (name: string, ok: boolean, detail?: string) => void

export function checkRedThread(perf: Performance, version: ShowVersion, check: Check): void {
  const near = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) <= eps

  check('red-thread: one take, Red Thread, Opus 5.6, with an about and a still, and no byline',
    version.title === 'Red Thread' && version.label === 'Opus 5.6' && !!version.about && typeof version.still === 'number' && !('director' in version))
  check('red-thread: its own recording from zero, credited to Bach, Mutopia and the Salamander piano (CC BY 3.0), and no YouTube cue',
    (perf.soundtrack?.offset ?? 0) === 0 && !!perf.soundtrack?.src?.includes('bach-bwv846') && !perf.soundtrack?.youtube &&
    ['Bach', 'BWV 846', 'Mutopia', 'public-domain', 'Salamander', 'CC BY 3.0'].every((w) => perf.soundtrack?.credit?.includes(w)) &&
    !!perf.soundtrack?.href?.startsWith('https://www.mutopiaproject.org/'))
  check('red-thread: one room, one take: no portal, no iris, and no ball for the stage to draw',
    perf.duration === DURATION && [0, 60, 125, 190, DURATION].every((t) => perf.cuts?.(t) === false && perf.show.at(t).balls?.length === 0))

  // The warp is the prelude.
  check('red-thread: the prelude has 288 distinct notes, a thread to each, and they are the compass six times over',
    THREADS === 288 && THREADS === 6 * COMPASS && LOW === 36 && HIGH === 84 && WARP.slice(0, 256).every((w) => w.plucks.length === 1) && WARP.slice(256).every((w) => w.plucks.length === 0))
  check('red-thread: the threads are hung in the order they sound, round once, the last before the last chord',
    WARP.every((w, i) => i === 0 || w.t > WARP[i - 1].t) && WARP[THREADS - 1].t < PRELUDE.last)
  const late = WARP.filter((w, i) => !near(weightY(i, w.t), hang(w.p), 2e-3) || !near(weightY(i, RELEASE[i] - 0.01), LATCH) || RELEASE[i] <= 0)
  check('red-thread: every weight waits at its latch and comes to the end of its thread as its note sounds, lower for lower',
    late.length === 0 && WARP.every((w) => hang(w.p) < 0) && hang(LOW) < hang(HIGH), `${late.length} off`)
  const missed = RELEASE.filter((t, i) => Math.abs(letting(t) - i) > 0.05).length + WARP.flatMap((w, i) => w.plucks.filter((q) => Math.abs(plucking(q.t) - i) > 0.05)).length
  check('red-thread: one hand is at each latch as it goes, the other at each thread as it is plucked', missed === 0, `${missed} missed`)

  // The cloth is the fugue.
  const all = VOICES.flatMap((v) => LINES[v].map((n) => ({ v, n })))
  check('red-thread: 24 entries of the subject in four voices, 742 notes, all on the compass',
    ENTRIES.length === 24 && all.length === 742 && all.every(({ n }) => n.p >= LOW && n.p <= HIGH))
  const wrong = all.filter(({ v, n }) => {
    if (n.grace) return false
    const at = columnsOf(n.p).map((c) => cells[rowOf(n.beat) * THREADS + c])
    return n.entry !== undefined ? at.some((id) => id !== SUBJECT) : at.some((id) => id === 0) || (new Set(at).size === 1 && at[0] < VOICES.indexOf(v) + 1)
  })
  check('red-thread: every note is woven at its key in the row it begins, six times round, the subject always in madder', wrong.length === 0, `${wrong.length} wrong`)
  const S16 = FUGUE.sixteenths
  check('red-thread: a row is beaten home on every sixteenth, and the whole cloth is woven by the end',
    S16.every((t, k) => near(woven(t), HEAD + 1 + k, 1e-3)) && near(woven(ENDS + 0.01), ROWS, 1e-3) && ROWS === cells.length / THREADS)
  const astray = all.filter(({ v, n }) => !near(aim(v, n.t + 1e-6), n.p - LOW, 0.02))
  check('red-thread: each voice\'s hoops are turned to the key as it sounds', astray.length === 0, `${astray.length} astray`)
  const dyed = all.filter(({ v, n }) => (n.entry !== undefined ? turned(v, n.t + 0.02) < 0.99 : false))
  const plain = all.filter(({ v, n }) => n.entry === undefined && !ENTRIES.some((e) => e.voice === v && n.t > e.from - 0.4 && n.t < e.to + 0.4) && turned(v, n.t) > 0.01)
  check('red-thread: a voice\'s bobbins are turned to the madder for the whole of its entries, and for nothing else', dyed.length === 0 && plain.length === 0, `${dyed.length} undyed, ${plain.length} dyed`)
  check('red-thread: each voice\'s hoops are down at the work before its first note', VOICES.every((v) => lowered(v, enters(v)) === 1 && lowered(v, enters(v) - 4) === 0))

  // The end: the machine is off its work before the cloth opens, and it opens in place.
  check('red-thread: the last row, then the machine up and away, then the cloth opened flat, before the credits are done',
    ENDS < LIFTS && lifted(OPENS) > CROWN * 1.5 && opened(OPENS) === 0 && opened(OPEN) === 1 && drawnUp(OPEN) > 0 && OPEN < DURATION && LAST < ENDS)
  const width = (open: number) => {
    let sum = 0
    for (let s = 0; s < THREADS; s++) {
      const a = place(s, 0, 0, 0, open)
      const b = place(s + 1, 0, 0, 0, open)
      sum += Math.hypot(a[0] - b[0], a[2] - b[2])
    }
    return sum
  }
  check('red-thread: it is the same width all the way open', [0, 0.3, 0.7, 1].every((f) => near(width(f), 2 * Math.PI * R, 0.01)))
  check('red-thread: it opens from where it hung: the turn at the seam is a whole one',
    [0, 100, 144, 287].every((s) => { const y = shotAt(OPENS).yaw; const a = place(s, 0, 0, y, 0); const b = place(s, 0, 0, y, 1e-6); return Math.hypot(a[0] - b[0], a[2] - b[2]) < 0.01 }) && STEP > 0)

  // One take: nothing in the camera or the light jumps from one frame to the next.
  let jump = 0
  let at = 0
  let last = shotAt(0)
  let lit = lightAt(0)
  for (let i = 1; i <= Math.floor(DURATION * 60); i++) {
    const t = i / 60
    const s = shotAt(t)
    const l = lightAt(t)
    const d = Math.max(Math.abs(s.yaw - last.yaw) * R, ...s.at.map((v, k) => Math.abs(v - last.at[k])), Math.abs(s.tall - last.tall), Math.abs(s.pitch - last.pitch) * s.tall) / Math.min(s.tall, last.tall)
    const m = Math.max(d, Math.abs(l.key[1] - lit.key[1]), Math.abs(l.wall[1] - lit.wall[1]))
    if (m > jump) [jump, at] = [m, t]
    last = s
    lit = l
  }
  check('red-thread: the camera and the light never jump: under 2% of the frame from one sixtieth to the next', jump < 0.02, `${(jump * 100).toFixed(2)}% at ${at.toFixed(2)}s`)
  check('red-thread: the credits are the page\'s, after the cloth is open, every card up and gone, and none before',
    perf.titles === creditsAt && creditsAt(OPENS).length === 0 && CARDS.every((c) => creditsAt(c.at + 1.2).length === 1 && creditsAt(c.at + 1.2)[0].dark === true) && CREDITS_OK && creditsAt(DURATION).length === 0)
}
