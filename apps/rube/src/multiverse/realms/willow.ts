import { H, W } from '../atlas'
import { clouds, curve, frame, glass, line, oval, paint, poly, rect, sliver, type G, type Pal, type Realm } from '../kit'
import { around, bank, course, dot, ferry, hand, rollers, rowOf, shaft, slalom, step, stripe, track, type Pen } from '../rides'
import { bucketWheel } from '../works'

// Underglaze. Bleeding cobalt, reserved whites and the bands of decoration round the foot of a bowl.
const brush: Pen = (g, p) => {
  stripe(g, p.a + '55', 0.59)
  stripe(g, p.ink, 0.53)
  stripe(g, p.pale, 0.47)
  stripe(g, p.a, 0.41, 0.018, 0.065)
  stripe(g, p.pale, 0.3)
}
function blossom(g: G, p: Pal, x: number, y: number, r: number, a: number): void {
  frame(g, x, y, a, () => {
    around(g, 0, 0, 5, 0, () => {
      oval(g, 0.5, 0, 0.47, 0.37)
      paint(g, p.pale, p.a, 0.1)
      line(g, p.b, 0.085, [0, 0], [0.65, 0])
    })
    dot(g, 0, 0, 0.26, p.ink)
  }, r)
}
function bowl(g: G, p: Pal, x: number, y: number, r: number): void {
  frame(g, x, y, 0, () => {
    g.beginPath()
    g.ellipse(0, 0, 1, 0.77, 0, 0, Math.PI)
    g.closePath()
    paint(g, p.pale, p.ink, 0.072)
    rect(g, -0.4, 0.68, 0.8, 0.15, p.a)
    for (let i = -3; i <= 3; i++) { oval(g, i * 0.214, 0.31, 0.064, 0.22, i * 0.14); paint(g, p.a) }
  }, r)
}
function pagoda(g: G, p: Pal, n: number): void {
  line(g, p.ink, 0.043, [0, 0], [0, -n * 0.5 - 0.24])
  for (let i = 0; i < n; i++) frame(g, 0, -i * 0.5, 0, () => {
    rect(g, -0.52, -0.36, 1.04, 0.36, p.pale, p.a)
    for (let k = -2; k <= 2; k++) rect(g, k * 0.19 - 0.05, -0.26, 0.1, 0.26, p.ink)
    curve(g, [[-0.94, -0.49], [-0.6, -0.45], [0, -0.77], [0.6, -0.45], [0.94, -0.49], [0.53, -0.29], [-0.53, -0.29]], true)
    paint(g, p.a, p.ink, 0.026)
    for (const d of [-1, 1]) dot(g, d * 0.78, -0.33, 0.054, p.ink)
  }, 1 - i * 0.1, 1)
}

export const willow: Realm = {
  id: 'willow', school: 'Blue and white porcelain',
  names: [['Willow', 'Plum', 'Cloud', 'Heron', 'Peony'], ['Pavilion', 'Bridge', 'Porcelain', 'Bower', 'Kiln']],
  pals: [
    { ground: '#f6f4e8', ink: '#132e5b', a: '#224c88', b: '#8baecd', c: '#4f7caf', pale: '#fffefa' },
    { ground: '#dfeeee', ink: '#162e49', a: '#135b72', b: '#7fb0b9', c: '#367891', pale: '#f6fffa' },
    { ground: '#f1e7e0', ink: '#2b2651', a: '#424582', b: '#9d9ec8', c: '#6865ac', pale: '#fff7e8' },
  ],
  ring: { fill: '#fffcf0', ink: '#183975', bead: '#194f90', lw: 0.036, n: 28 },
  ball: (g, b, p) => glass(g, b, p.pale, 0.019, sliver('#e8f8ff', 0.21)),
  track: track(brush),
  ground(g, p, rng) {
    rect(g, 0, 0, W, H, p.ground)
    clouds(g, rng, W, H, p.c, p.pale, 0.14)
    for (let i = 0; i < 42; i++) {
      const x = rng.next() * W
      const y = rng.next() * H
      for (let j = 0; j < 4; j++) {
        curve(g, [[x - 0.64, y], [x - 0.27, y - j * 0.072], [x, y - 0.08 - j * 0.084], [x + 0.61, y]])
        paint(g, null, p.b + '94', 0.016)
      }
    }
    for (const y of [0.13, H - 0.13]) {
      for (let i = 0; i <= 40; i++) { oval(g, i * 0.23, y, 0.14, 0.05, i % 2 ? 0.67 : -0.67); paint(g, p.a) }
      for (const d of [-1, 1]) rect(g, 0, y + d * 0.12, W, 0.028, p.ink)
    }
  },
  kit: [
    course(brush, { name: 'the pouring pot', on: 'RRDRRRR', top: -2, bottom: 1,
      via: [[0.22, 0], [1.35, 0.23], [2, -0.04], [3.1, -1.28], [3.78, -1.18], [3.91, 0.83]],
      behind({ g, pal: p, clock }) {
        oval(g, 0.48, -0.48, 0.8, 0.77)
        stripe(g, p.a, 0.22)
        stripe(g, p.pale, 0.12)
        poly(g, [[1.83, 0.53], [3.47, -1.32], [2.96, -1.65], [1.79, -0.61]])
        paint(g, p.a, p.ink)
        oval(g, 1.34, -0.34, 1.31, 1.19)
        paint(g, p.pale, p.ink, 0.05)
        around(g, 1.34, -0.34, 14, 0, () => { oval(g, 0.89, 0, 0.21, 0.083); paint(g, p.a) })
        blossom(g, p, 1.34, -0.57, 0.56, clock * 0.4)
        oval(g, 1.34, -1.51 + 0.04 * Math.sin(clock * 6), 0.84, 0.23)
        paint(g, p.b, p.ink)
        dot(g, 1.34, -1.83, 0.13, p.a)
        bowl(g, p, 3.94, 1, 0.53)
      },
    }),
    bucketWheel(hand(0.037), { name: 'the porcelain wheel', hub(g, _h, _r, _t, l) {
      dot(g, 0, 0, 1.14, l.pal.pale, l.pal.a, 0.074)
      pagoda(g, l.pal, 2)
      around(g, 0, 0, 14, 0, () => blossom(g, l.pal, 0.95, 0, 0.142, 0))
    }, cup(g, _h, l) { bowl(g, l.pal, 0, 0, 0.31) } }),
    course(brush, { name: 'the bridge of birds', on: 'RRRRRR', top: -2, bottom: 0,
      via: [[0, 0], [0.85, -1.23], [2, -1.57], [3.15, -1.23], [4, 0]],
      behind({ g, pal: p, clock }) {
        for (let i = 0; i < 3; i++) {
          g.beginPath()
          g.arc(0.6 + i * 1.4, 0.44, 0.7, Math.PI, Math.PI * 2)
          stripe(g, p.a, 0.16)
          stripe(g, p.pale, 0.088)
          frame(g, 0.51 + i * 1.46, -1.94, 0, () => blossom(g, p, 0, 0, 0.29, clock))
        }
      },
    }),
    ferry(brush, { name: 'the pagoda bells', on: 'RRURRR', top: -2, bottom: 0, via: [[1.4, -1.9]],
      draw({ g, pal: p }, { x, y }) { frame(g, 1.5, 0.33, 0, () => pagoda(g, p, 4)); bowl(g, p, x, y, 0.34) },
    }),
    rollers('the plum rollers', ({ g, pal }) => blossom(g, pal, 0, 0, 0.13, 0)),
    rowOf(brush, 'the cup shelf', ({ g, pal: p, n, clock }) => {
      for (let i = 0; i < n; i++) frame(g, i, -0.76, Math.sin(clock * 3 + i) * 0.28, () => bowl(g, p, 0, 0, 0.42))
    }, true),
    rowOf(brush, 'the leaf scroll', ({ g, pal: p, n, clock }) => {
      for (let i = 0; i < 4 * n; i++) { oval(g, i / 4 - 0.36, 0.34, 0.13, 0.052, Math.sin(clock * 2 + i)); paint(g, p.a) }
    }),
    step(brush, 'the rice bowl', -1, ({ g, pal }, x, y) => bowl(g, pal, x, y, 0.39)),
    step(brush, 'the saucer', 1, ({ g, pal: p }, x, y) => { oval(g, x, y + 0.2, 0.42, 0.08); paint(g, p.b, p.ink) }),
    bank(brush, 'the peony', -1, ({ g, pal, clock }, x, y) => blossom(g, pal, x + 0.19, y + 0.28, 0.27, clock)),
    bank(brush, 'the overturned cup', 1, ({ g, pal, clock }, x, y) => frame(g, x, y, clock, () => bowl(g, pal, 0, 0, 0.42))),
    shaft(brush, 'the floating flower', -1, ({ g, pal, clock }) => blossom(g, pal, 0, 0, 0.41, clock)),
    slalom(brush, 'the blossom fall', 1, ({ g, pal, clock }, x, y) => blossom(g, pal, x, y, 0.18, -clock)),
    slalom(brush, 'the painted reeds', -1, ({ g, pal, clock }, x, y) => { oval(g, x, y, 0.081, 0.28, Math.sin(clock + y) * 0.44); paint(g, pal.a) }),
  ],
  props: [
    { w: 1, h: 2, max: 1, draw(g, p) {
      curve(g, [[0.27, 0.16], [0.4, 0.52], [0.09, 1.06], [0.29, 1.84], [0.71, 1.84], [0.91, 1.06], [0.6, 0.52], [0.73, 0.16]], true)
      paint(g, p.pale, p.ink, 0.033)
      for (const y of [0.17, 0.25, 1.63, 1.71]) line(g, p.a, 0.035, [0.29, y], [0.71, y])
      blossom(g, p, 0.5, 1.12, 0.33, 0.1)
    } },
    { w: 2, h: 2, max: 1, bare: true, draw(g, p) {
      curve(g, [[0.16, 1.91], [0.5, 1.61], [0.31, 0.77], [0.75, 0.31], [1.57, 0.22]])
      paint(g, null, p.ink, 0.093)
    }, live(g, p, t) {
      for (let i = 0; i < 6; i++) {
        const x = 0.65 + i * 0.19
        const h = 0.7 + 0.68 * Math.sin(i * 0.55)
        const a = 0.17 * Math.sin(t + i * 0.28)
        curve(g, [[x, 0.21], [x + 0.1, 0.53], [x + a, h]])
        paint(g, null, p.a, 0.022)
        for (let j = 0; j < 4; j++) { oval(g, x + a, h - j * 0.09, 0.082, 0.026, j % 2 ? 0.6 : -0.6); paint(g, p.a) }
      }
    } },
    { w: 1, h: 1, draw(g, p) { bowl(g, p, 0.5, 0.47, 0.41); line(g, p.ink, 0.037, [0.07, 0.83], [0.93, 0.83]) } },
    { w: 2, h: 2, max: 1, of: 'pagoda', draw(g, p) { frame(g, 1, 1.86, 0, () => pagoda(g, p, 3)) } },
    { w: 2, h: 1, draw() {}, live(g, p, t) {
      for (let i = 0; i < 3; i++) frame(g, 0.38 + 0.61 * i, 0.35 + i % 2 * 0.3, 0, () => {
        const y = 0.2 * Math.sin(t * 3 + i)
        curve(g, [[-0.32, y], [-0.13, -0.07], [0, 0.04], [0.13, -0.07], [0.32, y]])
        paint(g, null, p.ink, 0.044)
      })
    } },
    { w: 1, h: 1, draw(g, p, rng) { blossom(g, p, 0.5, 0.5, 0.35, rng.next()) } },
  ],
}
