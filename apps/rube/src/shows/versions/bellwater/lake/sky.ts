import { makeRng } from '../../../../../../../src/core/rng'
import { fill, gradient, halo, mix, oval, type Canvas } from './ink'
import { smooth, TAU, wave } from './motion'
import { PERIOD, wrap } from './score'

// Each wash runs from the zenith down to the water. Keep the far ridges close in value to the haze.
const paints = [
  // top, middle, haze, distant hills, shore, shallows, deep water, sun
  ['#355778', '#eb9080', '#ffdda0', '#b57974', '#24344a', '#fcbaa0', '#22506a', '#fff5b2'],
  ['#152b52', '#76547b', '#fb916e', '#875977', '#20233d', '#d2807c', '#1c355b', '#ffe8a7'],
  ['#070e2b', '#184371', '#70b5c2', '#396b8e', '#0b1e38', '#4f91aa', '#09162f', '#fff8d8'],
  ['#091430', '#285181', '#91c4db', '#44699b', '#122846', '#5793b4', '#0d1b37', '#faf8de'],
  ['#6b6c9e', '#f78f89', '#ffe5ba', '#bb8393', '#44314a', '#fda08a', '#454275', '#ffedc1'],
  ['#277a9b', '#91d3cd', '#ffefc4', '#7db0b5', '#245064', '#9cd7ce', '#12627b', '#ffffd8'],
  ['#346f8c', '#f8bb8e', '#ffe199', '#b3907a', '#32364a', '#ecbb86', '#315876', '#ffffc3'],
]
const marks = [0, 29, 58, 97, 136, 171, 211, PERIOD]

export function skyAt(t: number) {
  t = wrap(t)
  const i = marks.findIndex(at => at > t) - 1
  const u = smooth(marks[i], marks[i + 1], t)
  const [top, mid, haze, far, shore, pale, deep, disc] = paints[i].map((c, j) => mix(c, paints[(i + 1) % paints.length][j], u))
  const night = smooth(19, 51, t) * smooth(137, 108, t)
  const moon = t > 33 && t < 129
  const a = TAU * (t - 81) / PERIOD
  const x = moon ? 849 - 217 * Math.sin(a) : 823 + 112 * Math.sin(a)
  const y = moon ? 172 + 595 * (1 - Math.cos(a)) : 112 + 404 * (1 + Math.cos(a))
  const power = smooth(496, 379, y)
  return { top, mid, haze, far, shore, pale, deep, disc, night, x, y, power, moon, from: marks[i], until: marks[(i + 1) % paints.length], u }
}
export type Sky = ReturnType<typeof skyAt>

const rng = makeRng('bellwater/air')
const stars = Array.from({ length: 710 }, () => ({
  x: rng.range(-900, 2500), y: rng.range(-1000, 420), r: .4 + 1.7 * rng.next() ** 5, phase: rng.range(0, TAU),
}))

// Long, broken brush marks of cloud. Reuse their outlines at every size of stage.
const clouds = Array.from({ length: 52 }, (_, i) => {
  const w = rng.range(90, 440)
  const h = rng.range(3, 31)
  const x = rng.range(-720, 1960)
  const y = rng.range(-160, 460)
  let shape: Path2D
  return { x, y, alpha: rng.range(.07, .28), path() {
    if (shape) return shape
    const random = rng.fork(String(i))
    shape = new Path2D()
    for (let j = 0; j < 32; j++) {
      const u = random.next()
      const d = h * Math.sin(Math.PI * u)
      const cx = w * u
      const cy = -d * random.range(-.15, .74)
      const rx = random.range(.04, .32) * w
      shape.moveTo(cx + rx, cy)
      shape.ellipse(cx, cy, rx, random.range(.4, 1.2 + .32 * d), 0, 0, TAU)
    }
    return shape
  } }
})

export function sky(g: Canvas, t: number, s: Sky) {
  const m = g.getTransform()
  const minX = -m.e / m.a
  const maxX = (g.canvas.width - m.e) / m.a
  const minY = -m.f / m.d
  g.fillStyle = gradient(g, 0, -60, 0, 494, s.top, s.mid, s.haze)
  g.fillRect(-3600, -4600, 8800, 5200)
  if (s.night) {
    for (const star of stars) {
      if (star.x < minX - 3 || star.x > maxX + 3 || star.y < minY - 3) continue
      g.globalAlpha = s.night * (.56 + .29 * wave(t, 27, star.phase)) * smooth(420, 190, star.y)
      oval(g, star.x, star.y, star.r, star.r, '#fffdeb')
    }
  }
  g.globalAlpha = s.power
  halo(g, s.x, s.y, 395, s.moon ? '#81d6ff64' : '#ffcc6cd1')
  halo(g, s.x, s.y, 150, s.disc + '70')
  const size = s.moon ? 51 : 65
  oval(g, s.x, s.y, size, size, s.disc)
  for (const [i, c] of clouds.entries()) {
    const x = c.x + 99 * wave(t, 1, i * .121)
    if (x < minX - 600 || x > maxX + 150 || c.y < minY - 10) continue
    g.save()
    g.translate(x, c.y)
    g.globalAlpha = c.alpha * (1 - .69 * s.night)
    fill(g, c.path(), i % 4 ? s.disc : s.far)
    g.restore()
  }
  g.globalAlpha = 1
}
