import { bumper } from '../../pieces/arcade/bumper'
import { trampoline } from '../../pieces/workshop/trampoline'
import { H, W } from '../atlas'
import { contraption, disc, exitOf, frame, glass, line, oval, paint, Path, rect, round, row, sliver, TAU, wobble, type G, type Pal, type Realm } from '../kit'
import { bank, course, dot, loan, rail, rollers, rowOf, shaft, slalom, stage, step, stripe, track, trip, wash, type Pen } from '../rides'

const flavours = [
  { ground: '#ffc2ce', ink: '#81384f', a: '#ed315b', b: '#40cfae', c: '#ffbf3c', pale: '#fff8e8' },
  { ground: '#aadfbf', ink: '#6f3545', a: '#ed654e', b: '#fb90af', c: '#ffc959', pale: '#fffbea' },
  { ground: '#d9bef7', ink: '#5d3161', a: '#c94479', b: '#58c8d1', c: '#ffb863', pale: '#fff9ef' },
]
const twist: Pen = (g, p) => {
  stripe(g, p.ink, 0.39)
  stripe(g, p.a, 0.33)
  stripe(g, p.pale, 0.33, 0.19, 0.16)
  stripe(g, '#ffffff77', 0.076)
}
function sweet(g: G, p: Pal, x: number, y: number, r: number, c: string): void {
  const grad = g.createRadialGradient(x - r * 0.35, y - r * 0.5, 0, x, y, r)
  grad.addColorStop(0, p.pale)
  grad.addColorStop(0.42, c)
  grad.addColorStop(0.8, c)
  grad.addColorStop(1, p.ink)
  disc(g, x, y, r)
  paint(g, grad)
  oval(g, x - r * 0.46, y - r * 0.46, r * 0.22, r * 0.1, -0.7)
  paint(g, p.pale)
}
function swirl(g: G, p: Pal, x: number, y: number, r: number, a: number): void {
  frame(g, x, y, a, () => {
    dot(g, 0, 0, 1, p.pale, p.ink, 0.07)
    g.beginPath()
    for (let i = 0; i <= 100; i++) {
      const t = i * 0.21
      g.lineTo(Math.cos(t) * i * 0.009, Math.sin(t) * i * 0.009)
    }
    paint(g, null, p.a, 0.145)
    oval(g, 0, 0, 0.84, 0.84)
    paint(g, null, '#ffffff77', 0.072)
  }, r)
}

export const candy: Realm = {
  id: 'candy', school: 'Sugar and spun glass',
  names: [['Cherry', 'Sugar', 'Toffee', 'Lemon', 'Peach'], ['Parade', 'Drops', 'Twist', 'Whirl', 'Springs']],
  pals: flavours, ring: { fill: '#ed315b', ink: '#80384f', lw: 0.034, bead: '#fff9ef', n: 14 },
  ball: (g, b) => glass(g, b, '#fffaff', 0.024, sliver('#8abbff', 0.25)),
  track: track(twist),
  ground(g, p, rng) {
    g.fillStyle = wash(g, 0, 5, p.ground, p.pale)
    g.fillRect(0, 0, W, H)
    for (let i = 0; i < 78; i++) frame(g, rng.next() * W, rng.next() * H, rng.next() * TAU, () => line(g, rng.pick([p.a, p.b, p.pale, p.c]), 0.043, [0, 0], [0.117, 0]))
    for (let i = 0; i < 11; i++) {
      const y = rng.range(3.6, 5.8)
      round(g, i - 1, y, 1.58, 4.4, 0.79)
      paint(g, wash(g, y, y + 3, i % 2 ? p.b : p.ground, p.pale))
      oval(g, i - 0.65, y + 0.46, 0.09, 0.23, 0.62)
      paint(g, p.pale)
    }
    for (let i = 0; i < 24; i++) dot(g, i * 0.41, 7.17, rng.range(0.44, 0.94), p.pale)
  },
  kit: [
    contraption({
      name: 'the gumdrop springs', big: true, on: ['RRRRRR'],
      clear: () => [...row(5, -2), ...row(5, -1), ...row(5, 1)],
      make() {
        const path = new Path().to(0, 0)
        const hits = []
        for (let i = 0; i <= 4; i++) {
          hits.push(path.t)
          // Ride the squash all the way down and up before leaving the spring.
          const y = i % 2 ? -0.51 : 0
          path.hop(i, y, 0.12, -0.128)
          if (i < 4) {
            const height = i === 1 || i === 2 ? 1.58 : 0.78
            path.hop(i + 1, i % 2 ? 0 : -0.51, Math.sqrt(height / 4.25), height)
          }
        }
        path.to(4.5, 0)
        return { path, s: hits }
      },
      draw(l, hits) {
        const { g, pal: p } = l
        rail(l, twist, [-0.5, 0], [0, 0])
        rail(l, twist, [4, 0], [4.5, 0])
        for (let i = 0; i < 5; i++) {
          const t = l.since(hits[i])
          const y = 0.2 + (t < 0.12 ? l.at(hits[i] + t).y : -(i % 2) * 0.51 - 0.081 * wobble(t - 0.12, 0.57, 1.65))
          const c = [p.a, p.b, p.c, p.b, p.a][i]
          round(g, i - 0.46, y, 0.92, 1.41 - y, 0.44)
          paint(g, wash(g, y, 1.4, p.pale, c, c, p.ink), p.ink, 0.036)
          for (let j = 0; j < 6; j++) dot(g, i + Math.sin(j * 2.45) * 0.27, y + 0.44 + j * 0.093, 0.031, p.pale)
          if (t < 0.39) for (const d of [-1, 1]) {
            const s = t / 0.39
            dot(g, i + d * (0.23 + 0.23 * s), y - 1.27 * s * (1 - s), 0.054 * (1 - s), p.a)
          }
          oval(g, i - 0.18, y + 0.23, 0.126, 0.052, -0.84)
          paint(g, '#ffffffbe')
        }
        rect(g, -0.42, 1.31, 4.84, 0.11, p.a, p.ink)
      },
    }),
    course(twist, { name: 'the lollipop loop', firm: true, on: 'RRRRR', top: -3, bottom: 0,
      via: [[0, 0], [1.26, 0], [2.66, -1.4], [1.52, -2.68], [0.28, -1.36], [1.86, 0], [3, 0]],
      behind({ g, pal: p, clock }) { swirl(g, p, 1.5, -1.38, 1.17, clock) },
    }),
    course(twist, { name: 'the layer cake', on: 'RRDDRRR', top: -1, bottom: 2,
      via: [[0, 0], [2.66, 0], [2.83, 0.82], [0.36, 1.1], [0.3, 1.99], [3, 2]],
      behind(l) {
        const { g, pal: p } = l
        for (let i = 0; i < 3; i++) {
          round(g, -0.1 - i * 0.14, i - 0.41, 3.2 + i * 0.28, 0.86, 0.16)
          paint(g, i % 2 ? p.c : p.a, p.ink)
          for (let j = 0; j <= 9; j++) dot(g, (3 + i * 0.24) * j / 9 - i * 0.12, i - 0.37, 0.17, p.pale)
        }
        for (let i = 0; i < 4; i++) {
          const x = i * 0.8 + 0.24
          let rise = 0
          l.each((b) => { if (b.y < 0.25) rise = Math.max(rise, 1 - ((b.x - x) / 0.54) ** 2) })
          sweet(g, p, x, -0.72 - 0.31 * rise, 0.23, p.a)
        }
      },
    }),
    contraption({
      name: 'the ice cream scoop', big: true, firm: true, on: ['RRURR'],
      clear: (on) => stage(on, -2, 1),
      make() {
        const path = new Path().to(0, 0)
        const start = path.t
        const a = Math.atan2(-0.5, -1.5)
        path.along((f) => {
          const turn = a + Math.PI / 4 * (1 - Math.cos(Math.PI * f))
          return [1.5 + Math.sqrt(2.5) * Math.cos(turn), 0.5 + Math.sqrt(2.5) * Math.sin(turn)]
        }, 1.12, 32).to(2.5, -1)
        return { path, s: start }
      },
      draw(l, start) {
        const { g, pal: p } = l
        rail(l, twist, [-0.5, 0], [0, 0])
        rail(l, twist, [2, -1], [2.5, -1])
        const { x, y } = l.at(start + 1.12 * trip(l, start, 1.12))
        line(g, p.ink, 0.19, [1.5, 0.5], [x, y])
        line(g, p.c, 0.1, [1.5, 0.5], [x, y])
        swirl(g, p, 1.5, 0.5, 0.4, Math.atan2(y - 0.5, x - 1.5))
        sweet(g, p, x, y + 0.13, 0.41, p.b)
      },
    }),
    loan(flavours[0], trampoline, { exit: [2, 0], weight: 4 }),
    loan(flavours[0], bumper, { exit: [1, 0], from: 0, leans: [[0, -1]] }),
    rollers('the jawbreakers', ({ g, pal: p }, i) => sweet(g, p, 0, 0, 0.123, i % 2 ? p.b : p.a)),
    rowOf(twist, 'the candy canes', ({ g, pal: p, n, clock }) => {
      for (let i = 0; i < n; i++) {
        rect(g, i - 0.05, -0.79, 0.1, 0.55, p.pale, p.ink)
        swirl(g, p, i, -0.92, 0.42, clock * (i % 2 ? 2 : -2))
      }
    }, true),
    contraption({
      name: 'the jelly lift', on: ['RUR', 'RRUR', 'RURR', 'RRURR'],
      make(_rng, on) {
        const x = on.indexOf('U') - 1
        const path = new Path().to(x, 0)
        const press = path.t
        path.hop(x, 0, 0.19, -0.16).hop(x + 0.22, -1, 0.56, 0.58).to(...exitOf(on))
        return { path, s: { x, press, end: exitOf(on)[0] } }
      },
      draw(l, { x, press, end }) {
        const { g, pal: p } = l
        rail(l, twist, [-0.5, 0], [x, 0])
        rail(l, twist, [x + 0.16, -1], [end, -1])
        const t = l.since(press)
        const y = t < 0.19 ? l.at(press + t).y : -0.29 * wobble(t - 0.19, 0.74, 1.61)
        frame(g, x, 0.48, 0, () => sweet(g, p, 0, -0.21, 0.21, p.b), 1.72 + y * 2.3, (0.28 - y) / 0.42)
      },
    }),
    step(twist, 'the wafer', 1, ({ g, pal: p }, x, y) => { for (let i = 0; i < 3; i++) rect(g, x - 0.37, y + 0.2 + i * 0.073, 0.74, 0.067, p.c, p.ink, 0.019) }),
    bank(twist, 'the peppermint', -1, ({ g, pal, clock }, x, y) => swirl(g, pal, x + 0.19, y + 0.24, 0.27, -clock * 4)),
    bank(twist, 'the truffle', 1, (l, x, y, middle) => {
      const t = l.since(middle - 0.18)
      const squash = t < 0.44 ? Math.sin(Math.PI * t / 0.44) : 0
      sweet(l.g, l.pal, x - 0.24 - 0.07 * squash, y + 0.27, 0.235 - 0.064 * squash, l.pal.a)
    }),
    shaft(twist, 'the bubble', -1, ({ g, pal: p }) => sweet(g, p, 0, 0, 0.42, p.ground)),
    slalom(twist, 'the mint mill', -1, ({ g, pal, clock }, x, y) => swirl(g, pal, x, y, 0.18, clock * 3)),
    slalom(twist, 'the bonbons', 1, ({ g, pal: p, clock }, x, y, i) => sweet(g, p, x, y, 0.13 + 0.05 * Math.sin(clock * 5 + i), p.c)),
  ],
  props: [
    { w: 1, h: 2, max: 1, draw(g, p) {
      g.beginPath()
      g.moveTo(0.05, 0.74)
      g.lineTo(0.95, 0.74)
      g.lineTo(0.5, 1.92)
      g.closePath()
      paint(g, p.c, p.ink, 0.031)
      for (let i = 0; i < 4; i++) for (const d of [-1, 1]) line(g, p.a, 0.017, [0.5 + d * 0.082 * i, 1.83 - 0.22 * i], [0.5 + d * (0.19 * i - 0.32), 0.89])
      sweet(g, p, 0.51, 0.59, 0.45, p.b)
      sweet(g, p, 0.52, 0.19, 0.13, p.a)
    } },
    { w: 2, h: 1, max: 1, draw(g, p) {
      for (const d of [-1, 1]) frame(g, 1, 0.5, 0, () => {
        g.beginPath()
        g.moveTo(0.21, 0)
        g.lineTo(0.89, 0.36)
        g.lineTo(0.89, -0.36)
        paint(g, p.b, p.ink, 0.03)
      }, d, 1)
    }, live(g, p, t) { swirl(g, p, 1, 0.5, 0.42, t) } },
    { w: 1, h: 1, draw(g, p) {
      dot(g, 0.5, 0.5, 0.36, p.c, p.ink)
      for (let i = 0; i < 7; i++) dot(g, 0.5 + 0.194 * Math.sin(i * 2.3), 0.49 + 0.231 * Math.cos(i * 2.3), 0.039, p.ink)
    } },
    { w: 2, h: 2, max: 1, of: 'lollipop', draw(g, p) { rect(g, 0.94, 1, 0.12, 0.94, p.pale, p.ink) }, live(g, p, t) { swirl(g, p, 1, 0.84, 0.76, t * 0.55) } },
    { w: 2, h: 1, max: 1, draw(g, p) {
      for (let i = 0; i < 3; i++) sweet(g, p, 0.44 + i * 0.54, 0.55, 0.37, [p.c, p.a, p.b][i])
    } },
    { w: 1, h: 1, draw(g, p) { sweet(g, p, 0.5, 0.5, 0.31, p.a) } },
  ],
}
