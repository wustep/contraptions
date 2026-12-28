import { bumper } from '../../pieces/arcade/bumper'
import { trampoline } from '../../pieces/workshop/trampoline'
import { H, W } from '../atlas'
import { contraption, disc, frame, glass, line, oval, paint, Path, rect, round, row, sliver, TAU, wobble, type G, type Pal, type Realm } from '../kit'
import { bank, course, dot, ferry, loan, rail, rollers, rowOf, shaft, slalom, step, stripe, track, wash, type Pen } from '../rides'

const flavours = [
  { ground: '#ffc2ce', ink: '#81384f', a: '#ed315b', b: '#40cfae', c: '#ffbf3c', pale: '#fff8e8' },
  { ground: '#aadfbf', ink: '#6f3545', a: '#ed654e', b: '#fb90af', c: '#ffc959', pale: '#fffbea' },
  { ground: '#d9bef7', ink: '#5d3161', a: '#c94479', b: '#58c8d1', c: '#ffb863', pale: '#fff9ef' },
]
const twist: Pen = (g, p) => {
  stripe(g, p.ink, 0.53)
  stripe(g, p.a, 0.465)
  g.lineCap = 'butt'
  stripe(g, p.pale, 0.47, 0.19, 0.16)
  stripe(g, '#ffffff77', 0.12)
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
    for (let i = 0; i < 110; i++) frame(g, rng.next() * W, rng.next() * H, rng.next() * TAU, () => line(g, rng.pick([p.a, p.b, p.pale, p.c]), 0.043, [0, 0], [0.117, 0]))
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
        const hits = [path.t]
        for (let i = 1; i <= 4; i++) {
          path.hop(i, i % 2 ? -0.51 : 0, 0.53, i === 2 || i === 3 ? 1.64 : 0.8)
          hits.push(path.t)
        }
        path.to(4.5, 0)
        return { path, s: hits }
      },
      draw(l, hits) {
        const { g, pal: p } = l
        rail(l, twist, [-0.5, 0], [0, 0])
        rail(l, twist, [4, 0], [4.5, 0])
        for (let i = 0; i < 5; i++) {
          const y = 0.2 - i % 2 * 0.51 + wobble(l.since(hits[i]), 0.85, 2.3) * 0.135
          const c = [p.a, p.b, p.c, p.b, p.a][i]
          round(g, i - 0.46, y, 0.92, 1.41 - y, 0.44)
          paint(g, wash(g, y, 1.4, p.pale, c, c, p.ink), p.ink, 0.036)
          for (let j = 0; j < 8; j++) dot(g, i - 0.29 + j % 3 * 0.23, y + 0.37 + (j * 5 % 8) * 0.071, 0.035, p.pale)
          oval(g, i - 0.18, y + 0.23, 0.126, 0.052, -0.84)
          paint(g, '#ffffffbe')
        }
        rect(g, -0.42, 1.31, 4.84, 0.11, p.a, p.ink)
      },
    }),
    course(twist, { name: 'the lollipop loop', on: 'RRRRR', top: -3, bottom: 0,
      via: [[0, 0], [1.26, 0], [2.66, -1.4], [1.52, -2.68], [0.28, -1.36], [1.86, 0], [3, 0]],
      behind({ g, pal: p, clock }) { swirl(g, p, 1.5, -1.38, 1.17, clock) },
    }),
    course(twist, { name: 'the layer cake', on: 'RRDDRRR', top: -1, bottom: 2,
      via: [[0, 0], [2.66, 0], [2.83, 0.82], [0.36, 1.1], [0.3, 1.99], [3, 2]],
      behind({ g, pal: p, clock }) {
        for (let i = 0; i < 3; i++) {
          round(g, -0.1 - i * 0.14, i - 0.41, 3.2 + i * 0.28, 0.86, 0.16)
          paint(g, i % 2 ? p.c : p.a, p.ink)
          for (let j = 0; j <= 9; j++) dot(g, (3 + i * 0.24) * j / 9 - i * 0.12, i - 0.37, 0.17, p.pale)
        }
        for (let i = 0; i < 4; i++) sweet(g, p, i * 0.8 + 0.24, -0.76 + Math.sin(clock * 4 + i) * 0.1, 0.23, p.a)
      },
    }),
    ferry(twist, { name: 'the ice cream scoop', on: 'RRURR', top: -2, bottom: 1, via: [[1.15, -1.66]],
      draw({ g, pal: p }, { x, y }) {
        line(g, p.ink, 0.18, [0, 1.36], [x, y])
        line(g, p.c, 0.1, [0, 1.36], [x, y])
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
    step(twist, 'the jelly lift', -1, ({ g, pal: p }, x, y) => sweet(g, p, x, y, 0.37, p.b)),
    step(twist, 'the wafer', 1, ({ g, pal: p }, x, y) => { for (let i = 0; i < 3; i++) rect(g, x - 0.37, y + 0.2 + i * 0.073, 0.74, 0.067, p.c, p.ink, 0.019) }),
    bank(twist, 'the peppermint', -1, ({ g, pal, clock }, x, y) => swirl(g, pal, x + 0.19, y + 0.24, 0.27, -clock * 4)),
    bank(twist, 'the truffle', 1, ({ g, pal: p, clock }, x, y) => sweet(g, p, x - 0.19, y + 0.24, 0.22 + Math.sin(clock * 4) * 0.05, p.a)),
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
