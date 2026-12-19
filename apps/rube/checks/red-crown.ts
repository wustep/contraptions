import { zoomed, type Performance, type Version } from '../src/shows/registry'
import { ballAt, launch, linkage, pose, shoulder } from '../src/shows/versions/red-crown/lake/flight'
import {
  G, R, arms, boarding, bridges, cast, catchTime, comb, crown, gondola, landing, pendulum, pipes,
  rim, rod, spill, stop, unpin, wheels, type Point,
} from '../src/shows/versions/red-crown/lake/motion'
import { score } from '../src/shows/versions/red-crown/lake/score'

type Check = (name: string, ok: boolean, detail?: string) => void
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
const near = (x: number, y: number) => Math.abs(x - y) < 1e-5

export async function checkRedCrown(perf: Performance, version: Version, check: Check) {
  check('red crown: Astra 6.3 on its own page with a still', version.take === 'astra63' && version.label === 'Astra 6.3'
    && !!version.about && !!version.still && version.still < perf.duration)
  const heard = (t: number, pitch?: number) => score.some(n => near(n.t, t) && (pitch === undefined || n.pitch === pitch))
  check('red crown: the pick crosses the comb at each note, in both directions', comb.every(reed =>
    reed.taps.length >= 2 && reed.taps.every(({ t }) => heard(t, reed.pitch) && near(pendulum(t).x, rod * Math.sin(reed.a)))))
  check('red crown: the rim seats share both position and velocity at transfer', wheels.slice(1).every((w, i) => {
    const a = rim(wheels[i], w.start), b = rim(w, w.start)
    return near(wheels[i].end, w.start) && distance(a, b) < 1e-6 && near(a.vx, b.vx) && near(a.vy, b.vy)
  }))
  check('red crown: each loaded bridge deflects, returns to its height and gives back less energy', bridges.every(b =>
    b.hit.vy > 0 && b.out.vy < 0 && -b.out.vy < b.hit.vy && near(b.hit.y, b.out.y) && near(b.hit.vx, b.out.vx)
    && b.loaded((b.end - b.start) / 2).y > b.hit.y + 8 && heard(b.start, b.pitch)))
  check('red crown: the trolley chimes in order and braking throws the ball forward',
    pipes.every((p, i) => heard(p.t, p.pitch) && (!i || p.x > pipes[i - 1].x)) &&
    spill > stop && gondola(spill).vx > 0 && gondola(spill).vy < 0)
  check('red crown: leather, ratchet and stop all sound, the last throw seats the crown', arms.every(a =>
    a.start < a.trip && a.trip < a.end && a.tip(a.end).vy < 0 && heard(a.start) && heard(a.trip) && heard(a.end, a.pitch))
    && heard(landing) && near(distance(crown, pose(landing).ball), 0))

  // Check the trajectory itself independently of the solver. For constant
  // gravity the midpoint is gT²/8 above the chord of the two contacts.
  const arcs = [[unpin, catchTime], [cast, bridges[0].start], [spill, arms[0].start],
    ...bridges.map((b, i) => [b.end, bridges[i + 1]?.start ?? boarding]),
    ...arms.map((a, i) => [a.end, arms[i + 1]?.start ?? landing])]
  check('red crown: gravity throughout every free flight', arcs.every(([a, b]) => {
    const start = ballAt(a), end = ballAt(b), mid = ballAt((a + b) / 2)
    return near(mid.x, 0.5 * (start.x + end.x)) && near(mid.y, 0.5 * (start.y + end.y) - G * (b - a) ** 2 / 8)
  }))
  check('red crown: no jump on either side of a handoff', [...arcs.flat(), ...wheels.map(w => w.start)].every(t =>
    distance(ballAt(t - 1e-6), ballAt(t + 1e-6)) < 0.002))
  let clear = true, rigid = true, titles = true
  for (let frame = 0; frame <= perf.duration * 60; frame++) {
    const t = frame / 60
    const cam = perf.camera!(t), p = perf.show.at(t)
    for (const c of [cam, zoomed(cam, 1.5)]) {
      clear &&= !p.ball.ghost && !p.hidden && Math.abs(c.x - p.x) + R / 100 < c.cells * 8 / 9 && Math.abs(c.y - p.y) + R / 100 < c.cells / 2
    }
    const { pin, rocker } = linkage(pose(t).phase)
    rigid &&= near(distance(pin, rocker), 54) && near(distance(shoulder, rocker), 42)
    if (t < launch + 11) titles &&= !perf.titles?.(t).length
  }
  check('red crown: no clipped or ghost ball in Follow or Zoom', clear)
  check('red crown: constant connecting rod and rocker lengths', rigid)
  check('red crown: a single title at the end', titles && perf.titles?.(perf.duration).length === 1 &&
    perf.titles(perf.duration)[0].names.join('') === version.title)

  const src = perf.soundtrack?.src
  check('red crown: the score is generated locally', !!src?.startsWith('blob:') && !perf.soundtrack?.youtube)
  if (!src?.startsWith('blob:')) return
  const wav = new DataView(await (await fetch(src)).arrayBuffer())
  const hz = wav.getUint32(24, true), samples = (wav.byteLength - 44) / 4
  check('red crown: the stereo score runs to the last frame', wav.getUint16(22, true) === 2 &&
    Math.abs(samples / hz - perf.duration) < 1 / hz)
  let peak = 0
  for (let i = 44; i < wav.byteLength; i += 2) peak = Math.max(peak, Math.abs(wav.getInt16(i, true)))
  check('red crown: the rendered score sounds and has headroom', peak > 8000 && peak < 32000, String(peak))
}
