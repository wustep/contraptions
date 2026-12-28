import { bamboo } from '../../pieces/garden/bamboo'
import { flowerBloom } from '../../pieces/garden/bloom'
import { hammock } from '../../pieces/garden/hammock'
import { H, W } from '../atlas'
import { Path, contraption, curve, frame, glass, kick, line, oval, paint, ramp01, sliver, smooth, wobble, type G, type Pal, type Realm } from '../kit'
import { around, bank, course, dot, ferry, hand, loan, rail, rowOf, shaft, shape, slalom, stage, step, stripe, track, wash, type Pen } from '../rides'
import { swing } from '../works'

// Everything that lives here has something else growing on it.
const canopy = [
  { ground: '#054947', ink: '#071f26', a: '#ff5537', b: '#159e70', c: '#ffbb35', pale: '#cced8b' },
  { ground: '#243f35', ink: '#102621', a: '#ff8c58', b: '#819f36', c: '#ffe26e', pale: '#c9eaac' },
  { ground: '#20404f', ink: '#121a34', a: '#fa5893', b: '#069490', c: '#ffa642', pale: '#a2ecbe' },
]
const vine: Pen = (g, p) => {
  stripe(g, p.ink, 0.32)
  stripe(g, p.b, 0.255)
  stripe(g, p.pale, 0.064)
}
function leaf(g: G, p: Pal, x: number, y: number, a: number, h: number, fill: string): void {
  frame(g, x, y, a, () => {
    curve(g, [[0, 0], [-0.19, -0.21], [-0.22, -0.59], [0, -1], [0.22, -0.49], [0.13, -0.15]], true)
    paint(g, fill, p.ink, 0.014)
    line(g, p.ink, 0.018, [0, 0.05], [0, -0.9])
    for (let k = 0; k < 5; k++) for (const d of [-1, 1]) {
      const b = -0.15 - k * 0.13
      line(g, p.ink, 0.023, [0, b], [d * (0.19 - k * k * 0.005), b - 0.17])
    }
  }, h)
}
function flower(g: G, p: Pal, x: number, y: number, a: number, r: number): void {
  frame(g, x, y, a, () => {
    around(g, 0, 0, 5, 0, () => { oval(g, 0.48, 0, 0.52, 0.32); paint(g, p.a, p.ink, 0.053) })
    dot(g, 0, 0, 0.34, p.c)
    dot(g, 0, 0, 0.17, p.ink)
  }, r)
}
function eye(g: G, p: Pal, x: number, y: number, angle: number): void {
  dot(g, x, y, 0.26, p.c, p.ink, 0.05)
  frame(g, x, y, angle, () => dot(g, 0.064, 0, 0.145, p.ink))
  dot(g, x - 0.01, y - 0.07, 0.041, '#fff')
}

// The lower mandible catches the ball, then tips it towards the far leaf.
const bill = (t: number) => -0.15 + 0.24 * smooth(ramp01(t, 0.2, 0.57)) + 0.16 * smooth(ramp01(t, 0.72, 1.16)) - 0.4 * smooth(ramp01(t, 1.32, 1.87))
const onBill = (x: number, t: number) => -1.36 + (x - 1.79) * Math.tan(bill(t)) - 0.2 / Math.cos(bill(t))

export const jungle: Realm = {
  id: 'jungle', school: 'Tropical screen prints',
  names: [['Orchid', 'Emerald', 'Cocoa', 'Mango', 'Kapok'], ['Canopy', 'Grove', 'Falls', 'Thicket', 'River']],
  pals: canopy, glaze: 'canvas', glazeAlpha: 0.16,
  ring: { fill: '#ff6232', ink: '#071f26', lw: 0.054, bead: '#ffd55b', n: 7 },
  ball: (g, b, p) => glass(g, b, p.pale, 0.028, sliver('#a6e9fc')),
  track: track(vine),
  ground(g, p, rng) {
    g.fillStyle = wash(g, 0, 7, p.b, p.ground, p.ink)
    g.fillRect(0, 0, W, H)
    g.save()
    g.globalAlpha = 0.46
    for (let i = 0; i < 26; i++) leaf(g, p, rng.range(0, W), rng.range(1, H + 1), rng.range(-1.1, 1.1), rng.range(1.1, 3.42), rng.pick([p.ground, p.ink, p.b + '66']))
    g.restore()
    for (let i = 0; i < 18; i++) {
      const x = rng.range(0, W)
      const d = rng.sign()
      leaf(g, p, x, d > 0 ? 7.18 : -0.2, (d < 0 ? Math.PI : 0) + rng.range(-0.88, 0.88), rng.range(0.7, 1.96), p.b)
    }
  },
  weather(g, p, t, rng) {
    for (let i = 0; i < 25; i++) dot(g, rng.range(0, W) + Math.sin(i + t) * 0.09, rng.range(0, H) + Math.cos(t + i) * 0.16, 0.029 * (1 + Math.sin(t * 2 + i)), p.c)
  },
  kit: [
    contraption({
      name: 'the toucan', on: ['RRRRRR'], big: true, firm: true,
      clear: (on) => stage(on, -3, 0),
      make() {
        const path = new Path().to(0.11, 0)
        const toss = path.t
        path.hop(2.53, onBill(2.53, 0.67), 0.67, 0.72)
          .along((f) => {
            const x = 2.53 + 1.24 * f * (0.5 + f * 0.5)
            return [x, onBill(x, 0.67 + f * 0.58)]
          }, 0.58)
          .hop(4.25, 0, 0.4, 0.19).to(4.5, 0)
        return { path, s: toss }
      },
      draw(l, toss) {
        const { g, pal: p } = l
        const t = l.since(toss)
        const { x, y } = l.at(toss + Math.min(1.65, t) * (1 - smooth(ramp01(t, 1.65, 2))))
        const gape = smooth(ramp01(t, 0.07, 0.49)) - smooth(ramp01(t, 1.32, 1.85))
        oval(g, 1, -0.97, 0.98, 1.34, 0.28)
        paint(g, p.ink)
        oval(g, 1.43, -1.51, 0.62, 0.88)
        paint(g, p.pale)
        dot(g, 1.18, -2.18, 1, p.ink)
        dot(g, 1.4, -2.11, 0.67, p.pale)
        frame(g, 1.79, -1.36, bill(t), () => {
          g.beginPath()
          g.moveTo(-0.08, 0)
          g.lineTo(2.04, 0)
          g.bezierCurveTo(1.87, 0.28, 0.52, 0.53, -0.08, 0)
          g.closePath()
          paint(g, p.a, p.ink, 0.051)
        })
        frame(g, 1.79, -1.49 - 0.4 * gape, -0.24 * gape, () => {
          curve(g, [[0, -0.95], [0.82, -1.21], [2.06, -1.05], [2.43, -0.54], [2.34, 0.16], [1.99, -0.19], [0, -0.04]], true)
          paint(g, p.c, p.ink, 0.057)
          curve(g, [[1.47, -1.12], [2.26, -0.91], [2.42, -0.27], [1.99, -0.19]], true)
          paint(g, p.a)
          for (let i = 0; i < 4; i++) line(g, p.a, 0.039, [0.27 + 0.17 * i, -0.26], [0.42 + 0.17 * i, -0.84])
        })
        eye(g, p, 1.29, -2.26, Math.atan2(y + 2.26, x - 1.29))
        for (let i = 0; i < 5; i++) leaf(g, p, 0.47 + i * 0.18, -1.27, -2.64 - i * 0.17 + 0.24 * kick(t, 0.28, 0.94), 1.32, p.b)
        rail(l, vine, [-0.5, 0], [0.11, 0])
        rail(l, vine, [4.18, 0], [4.5, 0])
        leaf(g, p, -0.42, 0.29, 1.54 - 0.91 * kick(t, 0.14, 0.59), 0.92, p.pale)
        leaf(g, p, 4.45, 0.29, -1.43 - 0.24 * wobble(l.since(toss + 1.65), 0.64, 1.6), 0.72, p.pale)
      },
    }),
    course(vine, { name: 'the emerald boa', firm: true, on: 'RRDRRR', top: -2, bottom: 1,
      via: [[0, 0], [0.09, -1.73], [1.42, -1.62], [1.32, 0.84], [2.73, 0.86], [2.81, -1.4], [2.19, -0.45], [3.11, 0.88]],
      beside({ g, pal: p, clock }) {
        oval(g, 2.34, -1.92, 0.66, 0.43, -0.19)
        paint(g, p.b, p.ink)
        eye(g, p, 2.13, -1.96, clock * 1.5)
        line(g, p.a, 0.05, [1.72, -1.78], [1.37, -1.72 + 0.12 * Math.sin(clock * 11)])
      },
    }),
    ferry(vine, { name: 'the chameleon', on: 'RRURRR', top: -2, bottom: 0,
      draw({ g, pal: p }, { x, y }) {
        oval(g, 1.3, -1.24, 1.38, 0.87)
        paint(g, p.b, p.ink, 0.068)
        for (let i = 0; i < 7; i++) shape(g, p.pale, [0.18 + i * 0.26, -2.22], [0.52 + i * 0.26, -1.89], [0.09 + i * 0.26, -1.67])
        dot(g, 2.4, -1.52, 0.76, p.b, p.ink)
        eye(g, p, 2.6, -1.68, Math.atan2(y + 1.68, x - 2.6))
        curve(g, [[2.67, -1.19], [2.28, -0.81], [x, y + 0.11]])
        stripe(g, p.ink, 0.25)
        stripe(g, p.a, 0.17)
        dot(g, x, y, 0.28, p.a, p.ink)
      },
    }),
    swing(hand(0.054), { name: 'the liana', hub(g, _h, _r, _a, { pal: p }) {
      for (let i = 0; i < 5; i++) leaf(g, p, 2, -2.26, i * 0.68 - 1.36, 1.07, p.b)
      flower(g, p, 2, -2.3, 0, 0.54)
    } }),
    loan(canopy[0], bamboo, { exit: [-1, 1], dir: -1, from: 0.2, leans: [[1, -1]] }),
    loan(canopy[0], hammock, { exit: [2, 0], from: 0.2, rate: 1.1 }),
    loan(canopy[0], flowerBloom, { exit: [1, 1], wide: 3, weight: 3 }),
    rowOf(vine, 'the orchids', (l, at) => {
      for (let i = 0; i < l.n; i++) flower(l.g, l.pal, i, -0.79, i, 0.38 - 0.11 * Math.cos(l.since(at(i)) / l.T * Math.PI * 2))
    }, true),
    rowOf(vine, 'the berries', ({ g, pal: p, n, clock }) => {
      for (let i = 0; i < n * 3; i++) dot(g, i / 3 - 0.32, 0.31 + 0.05 * Math.sin(clock * 4 + i), 0.11, p.a, p.ink)
    }),
    step(vine, 'the pitcher plant', -1, ({ g, pal: p }, x, y) => { oval(g, x, y + 0.07, 0.34, 0.39); paint(g, p.a, p.ink) }),
    bank(vine, 'the creeper', -1, ({ g, pal, clock }, x, y) => leaf(g, pal, x, y + 0.53, 0.43 + 0.18 * Math.sin(clock), 0.67, pal.b)),
    step(vine, 'the raft', 1, ({ g, pal: p }, x, y) => leaf(g, p, x - 0.38, y + 0.26, Math.PI / 2, 0.8, p.pale)),
    shaft(vine, 'the hibiscus', -1, ({ g, pal, clock }) => flower(g, pal, 0, 0, clock, 0.46)),
    slalom(vine, 'the tendril', -1, ({ g, pal, clock }, x, y) => flower(g, pal, x, y, -clock, 0.19)),
    contraption({
      name: 'the cascade', on: ['DDD', 'DDDD', 'DDDDD'],
      make(_rng, on) {
        const n = on.length - 1
        const path = new Path(0, -0.5)
        const hits = []
        for (let i = 0; i < n; i++) {
          path.hop(i % 2 ? 0.17 : -0.17, i, i ? 0.43 : 0.29, i ? 0.27 : 0.125)
          hits.push(path.t)
          path.wait(0.093)
        }
        path.hop(0, n - 0.5, 0.29, 0.125)
        return { path, s: hits }
      },
      draw(l, hits) {
        for (const [i, at] of hits.entries()) {
          const d = i % 2 ? -1 : 1
          const bend = kick(l.since(at + 0.035), 0.21, 0.87)
          const swing = i + 1 === hits.length ? 0.23 : 0.77
          leaf(l.g, l.pal, -d * 0.46, i + 0.26, d * (1.64 + swing * bend), 0.67, i % 2 ? l.pal.b : l.pal.c)
        }
      },
    }),
  ],
  props: [
    { w: 2, h: 1, max: 1, draw() {}, live(g, p, t) {
      for (const d of [-1, 1]) frame(g, 1, 0.5, 0, () => {
        for (const e of [-1, 1]) {
          oval(g, 0.42, e * 0.177, 0.45, 0.19, e * 0.32)
          paint(g, e < 0 ? p.a : p.c, p.ink, 0.052)
          dot(g, 0.61, e * 0.21, 0.081, p.ink)
        }
      }, d * (0.66 + 0.33 * Math.sin(t * 5)), 1)
      oval(g, 1, 0.5, 0.062, 0.34)
      paint(g, p.ink)
    } },
    { w: 1, h: 1, max: 1, draw() {}, live(g, p, t) {
      leaf(g, p, 0.19, 0.86, 0.71, 0.91, p.pale)
      frame(g, 0.47, 0.51 + 0.19 * Math.sin(t), 0.69, () => {
        oval(g, 0, 0, 0.15, 0.23)
        paint(g, p.a, p.ink, 0.024)
        line(g, p.ink, 0.019, [0, 0.21], [0, -0.21])
        for (const d of [-1, 1]) dot(g, d * 0.073, 0, 0.036, p.ink)
      })
    } },
    { w: 1, h: 2, max: 1, draw(g, p) {
      for (let i = 0; i < 4; i++) leaf(g, p, 0.5, 0.8, (i - 1.5) * 0.34, 0.82, p.b)
      oval(g, 0.5, 1.25, 0.41, 0.66)
      paint(g, p.c, p.ink, 0.04)
      for (let i = 0; i < 5; i++) for (let j = -1; j <= 1; j++) dot(g, 0.48 + j * 0.19 + (i % 2) * 0.065, 0.89 + i * 0.18, 0.051, p.a)
    } },
    { w: 2, h: 2, max: 1, draw(g, p) { for (let i = 0; i < 5; i++) leaf(g, p, 1, 1.9, (i - 2) * 0.32, 1.82 - Math.abs(i - 2) * 0.18, i % 2 ? p.b : p.pale) } },
    { w: 1, h: 2, draw(g, p) { leaf(g, p, 0.5, 1.96, 0, 1.71, p.b) }, live(g, p, t) { flower(g, p, 0.5, 0.54, Math.sin(t) * 0.21, 0.47) } },
    { w: 1, h: 1, draw(g, p) { flower(g, p, 0.5, 0.5, 0, 0.39) } },
  ],
}
