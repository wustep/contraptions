import { sectionOf, zoomed, type Performance, type Version } from '../src/shows/registry'
import { BASS, CALLS, HANDLE, PERIOD, PITCHES, SCORE } from '../src/shows/versions/bellwater/lake/score'
import { BEAD, BELLS, LIP, PETALS, bellAt, petalAt, wave } from '../src/shows/versions/bellwater/lake/motion'
import { skyAt } from '../src/shows/versions/bellwater/lake/sky'

type Check = (name: string, ok: boolean, detail?: string) => void
const near = (a: number, b: number) => Math.abs(a - b) < 1e-7

export function checkBellwater(perf: Performance, version: Version, check: Check) {
  const music = perf.soundtrack
  check('bellwater: one Astra 6.3 take on Ambient with a still and a line for sharing',
    sectionOf(version.work) === 'Ambient' && version.title === 'Bellwater' && version.label === 'Astra 6.3' &&
    version.take === 'astra63' && !!version.about && version.still !== undefined && version.still >= 0 && version.still < PERIOD)
  check('bellwater: an original local score, credited in the panel, with the same loop as the stage',
    !!music?.src?.includes('bellwater') && !music.youtube && !!music.credit?.includes('Original') && music.credit.includes('MIT') &&
    perf.loop === true && music.offset === HANDLE && music.loop === PERIOD && perf.duration === PERIOD)
  check('bellwater: one unlettered view, even across the join and on a backward seek',
    !perf.titles && perf.cuts?.(0) === false && perf.cuts(PERIOD) === false &&
    [-.01, 0, 7.9, PERIOD - .01, PERIOD].every(t => {
      const a = perf.show.at(t)
      const b = perf.show.at(t + PERIOD)
      return a.hidden && a.universe === b.universe && near(a.local, b.local) && near(skyAt(t).y, skyAt(t + PERIOD).y) &&
        BELLS.every((_, i) => near(bellAt(i, t).tongueX, bellAt(i, t + PERIOD).tongueX))
    }))

  check('bellwater: six stanzas of eight bars, all the attacks inside the loop',
    BASS.length === 48 && BASS.every((n, i) => i % 8 !== 0 || near(n.t, .24 + i * 5)) &&
    SCORE.every((n, i) => n.t >= 0 && n.t < PERIOD && n.level > 0 && (!i || n.t >= SCORE[i - 1].t)))
  const strikes = SCORE.filter(n => n.voice === 'bell')
  check('bellwater: every bell note reaches the lip of its own bowl and rebounds',
    strikes.length === 73 && strikes.every(n => {
      const i = PITCHES.findIndex(p => p === n.pitch)
      if (i < 0) return false
      const contact = bellAt(i, n.t)
      const after = bellAt(i, n.t + .12)
      return near(Math.abs(contact.tongueX) + BEAD, LIP) && near(contact.tongueY, .64) &&
        Math.abs(bellAt(i, n.t - .12).tongueX) < LIP - BEAD && Math.abs(after.tongueX) < LIP - BEAD && after.light > .23
    }))
  check('bellwater: one petal lands on each high A of the plucked string',
    PETALS.length === 6 && PETALS.every((n, i) => {
      const p = petalAt(i, n.t)
      return n.pitch === 69 && n.voice === 'pluck' && p.alpha === 1 && near(p.x, p.waterX) && near(p.y, p.waterY) &&
        petalAt(i, n.t - .01).y < p.waterY && petalAt(i, n.t + .01).y === p.waterY
    }))

  const zoom = zoomed(perf.camera!(0), 1.5)
  const inside = (x: number, y: number, r: number) =>
    Math.abs(x - 800 - zoom.x * 100) + r < zoom.cells * 800 / 9 && Math.abs(y - 450 - zoom.y * 100) + r < zoom.cells * 50
  let fit = true
  let constrained = true
  let speed = 0
  // Walk the whole pendulum chain, including the flex of the free end, through the join.
  for (const [i, bell] of BELLS.entries()) {
    let prev: { x: number, y: number } | undefined
    for (let k = -1; k <= 120 * PERIOD; k++) {
      const t = k / 120
      const { tongueX, tongueY, tag, tilt } = bellAt(i, t)
      const r = bell.radius
      const x = bell.x - .94 * r * Math.sin(tilt)
      const y = bell.y + .94 * r * (Math.cos(tilt) - 1)
      const u = tongueX + tag.dx
      const v = tongueY + tag.dy
      const a = tilt + tag.tilt
      const curl = tag.curl + .05 * Math.sin(5) * wave(t, 45, i)
      const tip = {
        x: x + r * (u * Math.cos(tilt) - v * Math.sin(tilt) + curl * Math.cos(a) - bell.length * Math.sin(a)),
        y: y + r * (u * Math.sin(tilt) + v * Math.cos(tilt) + curl * Math.sin(a) + bell.length * Math.cos(a)),
      }
      if (prev) speed = Math.max(speed, 120 * Math.hypot(tip.x - prev.x, tip.y - prev.y))
      prev = tip
      // The strip ends on a slight slant. Rotate the two actual corners with it.
      const w = .24 + .06 * wave(t, 23 + i, i)
      const ex = r * (w * Math.cos(a) - .03 * Math.sin(a))
      const ey = r * (w * Math.sin(a) + .03 * Math.cos(a))
      fit &&= inside(x, y, r) && inside(tip.x - ex, tip.y - ey, 1) && inside(tip.x + ex, tip.y + ey, 1)
      const edge = Math.abs(tongueX) + BEAD
      constrained &&= near(Math.hypot(tag.dx, tag.dy), .56) && edge <= LIP + 1e-8 &&
        (edge < LIP - 1e-5 || CALLS[i].some(n => Math.abs(n.t - t) < .01))
    }
  }
  check('bellwater: the silk stays taut and the clappers stay inside the glass between attacks', constrained)
  check('bellwater: all three bowls and their strips stay in the closer frame', fit)
  check('bellwater: even the free paper tips move less than a third of a frame height per second', speed < 300, speed.toFixed(2))
}
