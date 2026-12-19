import { sectionOf, zoomed, type Performance, type Version } from '../src/shows/registry'
import { combs } from '../src/shows/versions/tideglass/lagoon/comb'
import { bellSize, compression, course, crossings, G, halfSpan, LIFT, R, stone, stringAt, vane } from '../src/shows/versions/tideglass/lagoon/motion'
import { arrange, RATE } from '../src/shows/versions/tideglass/lagoon/music'
import { END, LAST } from '../src/shows/versions/tideglass/lagoon/score'

type Check = (name: string, ok: boolean, detail?: string) => void
const near = (a: number, b: number, tol = 1e-6) => Math.abs(a - b) < tol

export async function checkTideglass(perf: Performance, v: Version, check: Check) {
  check('tideglass: one original take on Ambient, with a still inside the action',
    sectionOf(v.work) === 'Ambient' && v.title === 'Tideglass' && v.take === 'astra63' && v.label === 'Astra 6.3' &&
    !!v.about && v.still! > 0 && v.still! < LAST && perf.duration === END && !perf.cuts?.(10))

  // Sample both sides of each seam independently. A point exactly on the beat alone
  // would miss a flight that stopped short and was reset to the bridge at the strike.
  const seams = [...course.flatMap(b => [b.at, b.at + b.press, b.at + b.hold]), ...crossings.map(c => c.t)]
  const dt = 1e-6
  check('tideglass: position and velocity continuous at impact, maximum deflection, release and both water crossings',
    seams.every(t => {
      const a = stone(t - dt), b = stone(t), c = stone(t + dt)
      return Math.hypot(a.x - c.x, a.y - c.y) < 21 * dt &&
        Math.hypot(a.x + c.x - 2 * b.x, a.y + c.y - 2 * b.y) < .002 * dt
    }))
  check('tideglass: the stone touches each bridge and rides it through compression',
    course.length === 72 && course.every(b => {
      if (!(b.down * b.dir > 0 && b.vy * b.dir <= 0)) return false
      for (let i = 0; i <= 24; i++) {
        const age = b.hold * i / 24
        const { x, y } = stone(b.at + age)
        const d = compression(b, age)
        if (!near(y + b.dir * R, -b.height + b.dir * d)) return false
        if (b.kind === 'lyre' && !near(stringAt(b, age, .43, .43), d)) return false
        if (b.kind === 'bell' && !near(y - R, bellSize(b, age).h + .14)) return false
        if (Math.abs(x - b.cx) > halfSpan(b, age)) return false
      }
      return true
    }))
  check('tideglass: the skips lose energy, the dive and rise cross the surface without a jump',
    course.filter(b => b.kind === 'skip').every(b => b.depth < R && -b.vy < b.down) &&
    crossings.length === 2 && crossings[0].v > 0 && crossings[1].v < 0 &&
    crossings.every(c => near(stone(c.t).y, 0) && near(stone(c.t).x, c.x)))

  let flight = true, framed = true, clear = true
  for (let i = 0; i <= END * 60; i++) {
    const t = i / 60
    const { x, y, b } = stone(t)
    const cam = perf.camera!(t)
    for (const f of [cam, zoomed(cam, 1.5)]) {
      const margin = f.cells * .08 + R
      if (Math.abs(x - f.x) + margin > f.cells * 8 / 9 || Math.abs(y - f.y) + margin > f.cells / 2) framed = false
    }
    if (t < LAST && perf.titles!(t).length) clear = false
    const u = t - b.at - b.hold
    const h = .001
    if (u > h && u < b.span - h && Math.abs(u - b.cross) > h) {
      const before = stone(t - h), after = stone(t + h)
      const accel = (before.y + after.y - 2 * y) / (h * h)
      if (!near(accel, y > 0 ? -LIFT : G, 1e-5) || !near(before.x + after.x, 2 * x)) flight = false
    }
  }
  check('tideglass: gravity in air and buoyant acceleration below, no horizontal force in flight', flight)
  check('tideglass: the whole stone with room to spare in Follow and Zoom', framed)
  check('tideglass: the two cards come only after the catch and have gone by the final frame',
    clear && perf.titles!(LAST + 3)[0]?.names[0] === 'Tideglass' && perf.titles!(LAST + 8)[0]?.names[0] === 'Astra 6.3' &&
    !perf.titles!(END).length && near(stone(END).x, course.at(-1)!.cx))

  check('tideglass: a bell keeps its volume through the stroke and the return',
    course.filter(b => b.kind === 'bell').every(b => [0, b.press, b.hold + .1, 2].every(age => {
      const { r, h } = bellSize(b, age)
      const rest = bellSize(b, 0)
      return h > 0 && near(h * r * r, rest.h * rest.r ** 2)
    })))
  check('tideglass: torque reaches the inner leaf first, only the last fan stays open',
    course.filter(b => ['fan', 'nest', 'wheel'].includes(b.kind)).every(b =>
      vane(b, .1, 1) > .2 && vane(b, .1, 10) < .01 && vane(b, .45, 10) > .6 &&
      near(vane(b, 5, 10), b.kind === 'nest' ? 1 : 0, .003)))
  check('tideglass: the wave reaches the next mallet before the stone, every comb settles',
    combs.length === 2 && combs.every(c =>
      c.plucks.length >= 9 && c.tilt(24, c.mallets[0].at + .1) < .001 &&
      c.tilt(24, c.mallets[1].at - .03) > .05 && Math.abs(c.tilt(24, END)) < .001))

  const notes = arrange()
  check('tideglass: one melody attack per landing, the comb plays its stops, every pitch and level finite',
    course.every(b => notes.filter(n => n.at === b.at && n.voice === b.kind && n.pitch === b.pitch).length === 1) &&
    combs.every(c => c.plucks.every(p => notes.some(n => n.at === p.at && n.voice === 'tine' && n.pitch === p.pitch))) &&
    notes.every(n => n.at >= 0 && n.at < END && n.level > 0 && n.level < 2 && n.pitch >= 24 && n.pitch < 100))
  const music = perf.soundtrack!
  const buf = await (await fetch(music.src!)).arrayBuffer()
  const header = new DataView(buf)
  const pcm = new Int16Array(buf, 44)
  const peak = (lo: number, hi: number) => pcm.subarray(Math.floor(lo * RATE) * 2, Math.floor(hi * RATE) * 2)
    .reduce((p, n) => Math.max(p, Math.abs(n)), 0)
  check('tideglass: MIT stereo WAV from the first attack through the quiet at the end, no clipping or missing bars',
    !music.youtube && music.credit?.includes('MIT') === true && header.getUint32(0) === 0x52494646 &&
    header.getUint16(22, true) === 2 && header.getUint32(24, true) === RATE && near(pcm.length / (2 * RATE), END) &&
    peak(0, course[0].at) === 0 && peak(0, END) < 30000 && peak(END - .5, END) < 16 &&
    course.every(b => peak(b.at, b.at + .15) > 1800))
}
