import { paddle } from '../../pieces/workshop/paddle'
import { stairs } from '../../pieces/workshop/stairs'
import { H, W } from '../atlas'
import { contraption, disc, flat, frame, line, paint, Path, rect, row, say, TAU, type G, type Pal, type Realm } from '../kit'
import { around, bank, dot, ferry, hand, loan, rail, rowOf, shaft, shape, slalom, step, stripe, track, type Pen } from '../rides'
import { belt, screwLift } from '../works'

// A drawing that can be measured. Extension lines, witness marks, section hatches and one yellow pencil.
const sheets = [
  { ground: '#12528a', ink: '#effffe', a: '#f6d565', b: '#7dcdee', c: '#ef845a', pale: '#124572' },
  { ground: '#235977', ink: '#eefdf4', a: '#eabe75', b: '#91d7cf', c: '#fc9468', pale: '#163f58' },
  { ground: '#3d4779', ink: '#fffaeb', a: '#fba681', b: '#acbbe9', c: '#ffdf89', pale: '#30345f' },
]
const rule: Pen = (g, p) => {
  stripe(g, p.ink, 0.53)
  stripe(g, p.pale, 0.49)
  stripe(g, p.b, 0.024, 0.21, 0.05, 0.03, 0.05)
}
function measure(g: G, p: Pal, w: number, flip: 1 | -1 = 1): void {
  line(g, p.b, 0.017, [0, 0.25], [0, -0.12], [0, 0], [w, 0], [w, -0.12], [w, 0.25])
  for (const d of [1, -1]) frame(g, d === 1 ? 0 : w, 0, 0, () => shape(g, p.ink, [0, 0], [0.18, 0.046], [0.18, -0.046]), d, 1)
  say(g, String(Math.round(100 * w)), w / 2, -0.16, 0.21, '$ monospace', p.ink, flip)
}
function gear(g: G, p: Pal, x: number, y: number, r: number, a: number): void {
  frame(g, x, y, a, () => {
    dot(g, 0, 0, 0.84, p.ground, p.ink, 0.05)
    around(g, 0, 0, 12, 0, () => rect(g, 0.82, -0.11, 0.17, 0.22, p.ground, p.ink, 0.044))
    around(g, 0, 0, 6, 0, () => dot(g, 0.51, 0, 0.175, p.pale, p.b, 0.035))
    dot(g, 0, 0, 0.22, p.ground, p.a, 0.059)
  }, r)
}

export const blueprint: Realm = {
  id: 'blueprint', school: 'Engineering drawings',
  names: [['Patent', 'Metric', 'Section', 'Detail', 'Model'], ['No. 8', 'A–A', 'No. 31', 'Fig. 6', 'IV']],
  pals: sheets, glaze: 'paper', glazeAlpha: 0.3,
  ring: { fill: '#114679', ink: '#eeffff', lw: 0.029, bead: '#ffdb5a', n: 4, shape: 'square' },
  ball: (g, b, p) => flat(g, b, p.ink, 0.033, (h, r) => { for (const d of [-1, 1]) line(h, p.b, 0.018, [-r * 0.47, r * 0.47 * d], [r * 0.47, -r * 0.47 * d]) }),
  track: track(rule),
  ground(g, p) {
    rect(g, 0, 0, W, H, p.ground)
    for (let i = 0; i <= 45; i++) {
      const c = p.b + (i % 5 ? '3d' : '80')
      line(g, c, 0.009, [i / 5, 0], [i / 5, H])
      line(g, c, 0.009, [0, i / 5], [W, i / 5])
    }
    rect(g, 0.15, 0.15, W - 0.3, H - 0.3, null, p.ink, 0.018)
    for (let i = 0; i < 6; i++) say(g, 'ABCDEF'[i], 0.28, i + 0.8, 0.16, '$ monospace', p.b)
  },
  kit: [
    contraption({
      name: 'the drawing compass', big: true, firm: true, on: ['RRRRRR'],
      clear: () => [...row(5, -1), ...row(5, -2)],
      make() {
        const path = new Path().to(0.13, 0)
        const start = path.t
        path.round(2, 0, 1.87, Math.PI, TAU, 1.42).to(4.5, 0)
        return { path, s: start }
      },
      draw(l, start) {
        const { g, pal: p } = l
        rail(l, rule, [-0.5, 0], [0.13, 0])
        rail(l, rule, [3.87, 0], [4.5, 0])
        frame(g, 0.13, -2.12, 0, () => measure(g, p, 3.74, l.flip))
        const f = l.since(start)
        const a = Math.PI * (1 + (f < 1.42 ? f / 1.42 : (2 - f) / 0.58))
        for (let i = 0; i <= 36; i++) frame(g, 2, 0, Math.PI + i * Math.PI / 36, () => line(g, p.ink, 0.022, [1.87, 0], [i % 3 ? 1.99 : 2.1, 0]))
        g.beginPath()
        g.arc(2, 0, 1.87, Math.PI, a)
        stripe(g, p.a, 0.054)
        frame(g, 2, 0, a, () => {
          rect(g, 0, -0.104, 1.87, 0.208, p.a, p.ink, 0.024)
          for (let i = 0; i < 12; i++) line(g, p.pale, 0.021, [0.35 + i * 0.102, -0.1], [0.35 + i * 0.102, i % 5 ? -0.04 : 0.04])
          dot(g, 1.87, 0, 0.24, p.pale, p.ink)
        })
        gear(g, p, 2, 0, 0.48, a)
        for (const d of [-1, 1]) gear(g, p, 2 + d * 0.89, 0, 0.48, Math.PI / 12 - a)
      },
    }),
    screwLift(hand(0.027), { name: 'the sectioned screw' }),
    ferry(rule, { name: 'the pantograph', on: 'RRURRR', top: -2, bottom: 0,
      draw({ g, pal: p }, { x, y }) {
        for (const d of [-1, 1]) {
          const u = (x + 1.5) / 2 + 0.76 * d
          const v = (y - 2) / 2
          line(g, p.ink, 0.088, [1.5, -2], [u, v], [x, y])
          dot(g, u, v, 0.134, p.a, p.ink, 0.02)
        }
        dot(g, 1.5, -2, 0.24, p.pale, p.ink)
        dot(g, x, y, 0.3, p.ground, p.a, 0.07)
      },
    }),
    ferry(rule, { name: 'the sliding square', on: 'RRDRRR', top: -1, bottom: 1, from: 0.14, to: 2.86, via: [[1.5, 0], [1.61, 0.86]],
      draw({ g, pal: p }, { x, y }) {
        line(g, p.b, 0.025, [x, -1.4], [x, 1.4])
        line(g, p.b, 0.025, [-0.45, y], [3.45, y])
        rect(g, x - 0.35, y - 0.35, 0.7, 0.7, p.pale, p.a)
        for (let i = -2; i <= 2; i++) rect(g, x + i * 0.13, y - 0.43, 0.025, 0.15, p.ink)
      },
    }),
    loan(sheets[0], paddle, { exit: [1, 0], leans: [[0, -1]] }),
    loan(sheets[0], stairs, { exit: [1, 1], wide: 3 }),
    belt(hand(0.032), { name: 'the incline' }),
    rowOf(rule, 'the vernier', (l) => {
      frame(l.g, -0.37, -0.88, 0, () => measure(l.g, l.pal, l.n - 0.26, l.flip))
      l.each(({ x }) => line(l.g, l.pal.a, 0.033, [x, -0.96], [x, 0.34]))
    }, true),
    rowOf(rule, 'the bearings', ({ g, pal, n, clock }) => { for (let i = 0; i < n; i++) gear(g, pal, i, 0, 0.44, clock * (i % 2 ? 2 : -2)) }),
    step(rule, 'the piston', -1, ({ g, pal }, x, y) => { rect(g, x - 0.092, y, 0.184, 0.39 - y, pal.pale, pal.ink); rect(g, x - 0.36, y + 0.19, 0.72, 0.09, pal.a) }),
    bank(rule, 'the cam', 1, ({ g, pal, clock }, x, y) => gear(g, pal, x - 0.2, y + 0.28, 0.28, clock)),
    bank(rule, 'the clutch', -1, ({ g, pal, clock }, x, y) => gear(g, pal, x + 0.2, y + 0.28, 0.28, -clock)),
    shaft(rule, 'the calipers', -1, ({ g, pal: p }) => { for (const d of [-1, 1]) rect(g, -0.34, d * 0.24 - 0.04, 0.68, 0.08, p.a) }),
    slalom(rule, 'the gear train', -1, ({ g, pal, clock }, x, y, i) => gear(g, pal, x, y, 0.2, clock * (i % 2 ? 3 : -3))),
    shaft(rule, 'the plumb bob', 1, ({ g, pal: p }) => shape(g, p.a, [-0.34, -0.21], [0.34, -0.21], [0, 0.42])),
  ],
  props: [
    { w: 1, h: 2, max: 1, bare: true, draw(g, p) {
      frame(g, 0.28, 0.26, Math.PI / 2, () => measure(g, p, 1.48))
      rect(g, 0.43, 0.26, 0.42, 1.48, null, p.ink, 0.02)
      for (let i = 0; i < 11; i++) line(g, p.b, 0.016, [0.44, 0.65 + i * 0.1], [0.83, 0.28 + i * 0.1])
    } },
    { w: 2, h: 1, max: 1, bare: true, draw(g, p) {
      for (let i = 0; i < 2; i++) {
        const x = 0.5 + i
        dot(g, x, 0.5, 0.38, p.pale, p.ink, 0.018)
        around(g, x, 0.5, 12, 0, () => line(g, p.ink, 0.013, [0.27, 0], [0.33, 0]))
      }
    }, live(g, p, t) {
      for (let i = 0; i < 2; i++) frame(g, 0.5 + i, 0.5, Math.sin(t * 2 + i * 3) * 1.42, () => line(g, p.a, 0.038, [0, 0.08], [0, -0.23]))
    } },
    { w: 1, h: 1, bare: true, draw(g, p) {
      line(g, p.ink, 0.029, [0.1, 0.8], [0.88, 0.8], [0.1, 0.14], [0.1, 0.8])
      line(g, p.b, 0.023, [0.23, 0.68], [0.56, 0.68], [0.23, 0.4], [0.23, 0.68])
    } },
    { w: 2, h: 2, max: 1, draw(g, p) {
      frame(g, 0.26, 0.41, 0, () => measure(g, p, 1.48))
      disc(g, 1, 1.21, 0.74)
      stripe(g, p.b, 0.02, 0.12, 0.07)
    }, live(g, p, t) { gear(g, p, 1, 1.21, 0.67, t * 0.44) } },
    { w: 2, h: 1, max: 1, bare: true, draw(g, p, rng) {
      rect(g, 0.07, 0.12, 1.86, 0.76, p.pale, p.ink, 0.024)
      say(g, 'FIG. ' + rng.int(10, 99), 1, 0.43, 0.33, '$ monospace', p.ink)
      line(g, p.ink, 0.018, [0.3, 0.66], [1.7, 0.66])
    } },
    { w: 1, h: 1, draw(g, p) { around(g, 0.5, 0.5, 4, 0, () => line(g, p.ink, 0.02, [0, 0], [0.42, 0])); disc(g, 0.5, 0.5, 0.25); paint(g, null, p.b, 0.025) } },
  ],
}
