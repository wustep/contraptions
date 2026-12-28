import { H, W } from '../atlas'
import { clouds, curve, flat, frame, line, oval, paint, poly, rect, sliver, type G, type Pal, type Realm } from '../kit'
import { around, bank, course, dot, ferry, hand, rollers, rowOf, shaft, slalom, step, stripe, track, type Pen } from '../rides'
import { bucketWheel } from '../works'

// Thick black leading on either side of the light, and small pieces of coloured glass set into it.
const lead: Pen = (g, p) => {
  stripe(g, p.ink, 0.7)
  stripe(g, p.c, 0.59, 0.27, 0.05)
  stripe(g, p.ink, 0.47)
  stripe(g, p.pale, 0.38)
}

function rose(g: G, p: Pal, n: number, a: number, bright = -1): void {
  dot(g, 0, 0, 1, p.b, p.ink, 0.058)
  around(g, 0, 0, n, a, (i) => {
    const w = 1.82 / n
    curve(g, [[0.13, 0], [0.71, -w], [0.94, 0], [0.71, w]], true)
    paint(g, i === bright ? p.pale : i % 2 ? p.a : p.c, p.ink, 0.041)
    oval(g, 0.62, 0, 0.2, w * 0.47)
    paint(g, i % 2 ? p.c : p.b, p.ink, 0.026)
    dot(g, 0.41, 0, 0.056, p.pale, p.ink, 0.025)
    dot(g, 0.94 * Math.cos(Math.PI / n), 0.94 * Math.sin(Math.PI / n), 0.066, p.pale, p.ink)
  })
  dot(g, 0, 0, 0.28, p.a, p.ink, 0.042)
  dot(g, 0, 0, 0.175, p.pale, p.ink)
}
function jewel(g: G, p: Pal, x: number, y: number, a: number): void {
  frame(g, x, y, a, () => {
    poly(g, [[-0.18, 0], [0, -0.14], [0.18, 0], [0, 0.14]])
    paint(g, p.a, p.ink, 0.044)
    dot(g, -0.04, 0, 0.04, p.pale)
  })
}
function lancet(g: G, p: Pal, x: number, y: number): void {
  frame(g, x, y, 0, () => {
    g.beginPath()
    g.moveTo(-0.44, 0.88)
    g.lineTo(-0.44, -0.18)
    g.quadraticCurveTo(-0.44, -0.6, 0, -0.91)
    g.quadraticCurveTo(0.44, -0.6, 0.44, -0.18)
    g.lineTo(0.44, 0.88)
    g.closePath()
    paint(g, p.b, p.ink, 0.076)
    for (const d of [-1, 1]) {
      oval(g, d * 0.2, 0.3, 0.18, 0.53, d * 0.07)
      paint(g, p.a, p.ink, 0.06)
    }
    frame(g, 0, -0.27, 0, () => rose(g, p, 6, 0), 0.36)
  })
}

export const vitrail: Realm = {
  id: 'vitrail', school: 'Leaded glass',
  names: [['Rose', 'Ruby', 'Lantern', 'Vesper', 'Choir'], ['Window', 'Gallery', 'Chapel', 'Light', 'Tracery']],
  pals: [
    { ground: '#272452', ink: '#130f24', a: '#e13d56', b: '#118f92', c: '#ffc558', pale: '#fff4c8' },
    { ground: '#123f43', ink: '#081d23', a: '#f1763e', b: '#54bfaa', c: '#fcd155', pale: '#f5ffec' },
    { ground: '#401c47', ink: '#1a0c24', a: '#ba4bc3', b: '#327ea6', c: '#ff9058', pale: '#ffdca2' },
  ],
  ring: { fill: '#b72d58', ink: '#130f24', bead: '#ffd761', n: 16, lw: 0.064 },
  ball: (g, b, p) => flat(g, b, p.ink, 0.034, sliver('#b0edff', 0.26)),
  ground(g, p, rng) {
    rect(g, 0, 0, W, H, p.ground)
    for (let y = 0; y <= 10; y++) for (let x = 0; x <= 9; x++) {
      frame(g, x + (y % 2) * 0.5, y * 0.72, 0, () => {
        poly(g, [[-0.5, 0], [0, -0.72], [0.5, 0], [0, 0.72]])
        paint(g, rng.pick([p.ground, p.ground, p.b + '65', p.a + '42']), p.ink, 0.054)
        for (const d of [-1, 1]) { oval(g, 0, d * 0.25, 0.13, 0.31); paint(g, p.b + '41', p.ink, 0.024) }
        dot(g, 0, 0, 0.072, p.c, p.ink)
      })
    }
    clouds(g, rng, W, H, p.ink, p.pale, 0.26)
  },
  track: track(lead),
  kit: [
    bucketWheel(hand(0.062), {
      name: 'the great rose', cups: 12,
      hub(g, _h, _r, _turn, l) { frame(g, 0, 0, 0, () => rose(g, l.pal, 12, 0), 1.28) },
      cup(g, h) {
        g.beginPath()
        g.arc(0, 0, 0.29, 0.14, Math.PI - 0.14)
        paint(g, h.a, h.ink, h.lw)
        dot(g, 0, 0.2, 0.064, h.c, h.ink)
      },
    }),
    course(lead, { name: 'the three lights', on: 'RRRRR', top: -2, bottom: 0,
      via: [[0, -0.2], [0.46, -1.4], [1.5, -2.08], [2.54, -1.4], [3, -0.2]],
      behind({ g, pal: p }) { for (const i of [0, 1, 2]) lancet(g, p, i + 0.5, -0.48) },
      beside({ g, pal: p, clock }) { frame(g, 1.5, -0.68, 0, () => rose(g, p, 7, clock * 0.38), 0.7) },
    }),
    ferry(lead, { name: 'the peacock', on: 'RRRRRR', top: -2, bottom: 0,
      via: [[0.4, -1], [2, -1.87], [3.6, -1]],
      draw({ g, pal: p }, { x, y, f }) {
        for (let i = -6; i <= 6; i++) frame(g, 2, 0.14, i * (0.196 + Math.sin(f * Math.PI) * 0.04), () => {
          oval(g, 0, -1.16, 0.245, 1.21)
          paint(g, p.b, p.ink, 0.043)
          line(g, p.ink, 0.037, [0, -0.1], [0, -1.9])
          for (const [j, c] of [p.c, p.a, p.ink].entries()) dot(g, 0, -1.94, 0.216 - j * 0.063, c, p.ink)
        })
        oval(g, 2, -0.04, 0.32, 0.46)
        paint(g, p.a, p.ink, 0.054)
        curve(g, [[2, 0], [2.34, -0.6], [2, -1.03]])
        stripe(g, p.ink, 0.25)
        stripe(g, p.a, 0.15)
        dot(g, 2, -1.03, 0.21, p.a, p.ink)
        dot(g, 1.94, -1.06, 0.064, p.pale, p.ink)
        jewel(g, p, 1.77, -0.98, 0)
        dot(g, x, y, 0.31, p.pale, p.ink, 0.053)
      },
    }),
    course(lead, { name: 'the trefoil', on: 'RRDRRR', top: -1, bottom: 1,
      via: [[-0.05, -0.07], [0.18, -0.83], [0.96, -0.55], [1.5, 0.42], [2.14, -0.61], [2.9, -0.5], [2.8, 0.45], [2.32, 1]],
      behind({ g, pal: p, clock }) { for (const [x, y] of [[0.54, -0.36], [2.54, -0.16], [1.5, 0.72]]) frame(g, x, y, 0, () => rose(g, p, 6, clock * 0.48), 0.68) },
    }),
    rollers('the beads', ({ g, pal: p }, i) => { dot(g, 0, 0, 0.127, i % 2 ? p.a : p.c, p.ink); dot(g, 0.05, 0, 0.034, p.pale) }),
    rowOf(lead, 'the clerestory', (l, at) => {
      for (let i = 0; i < l.n; i++) frame(l.g, i, -0.88, 0, () => rose(l.g, l.pal, 8, 0, Math.floor(l.since(at(i)) * 8)), 0.53)
    }, true),
    rowOf(lead, 'the ruby chain', (l, at) => {
      for (let i = 0; i < l.n; i++) for (const d of [-1, 1]) jewel(l.g, l.pal, i, d * 0.29, l.since(at(i)) / l.T * Math.PI)
    }),
    step(lead, 'the censer', -1, ({ g, pal: p }, x, y) => { dot(g, x, y, 0.35, p.c, p.ink, 0.066); jewel(g, p, x, y + 0.27, 0) }),
    step(lead, 'the tear', 1, ({ g, pal: p }, x, y) => { oval(g, x, y, 0.28, 0.41); paint(g, p.b, p.ink, 0.06) }),
    bank(lead, 'the lancet', -1, ({ g, pal, clock }, x, y) => frame(g, x, y, 0, () => rose(g, pal, 5, clock), 0.46)),
    bank(lead, 'the hinged panes', 1, ({ g, pal, clock }, x, y) => { for (const d of [-1, 1]) jewel(g, pal, x + d * 0.27, y - d * 0.22, clock) }),
    shaft(lead, 'the halo', -1, ({ g, pal: p }) => dot(g, 0, 0, 0.39, p.c, p.ink, 0.055)),
    slalom(lead, 'the vine', -1, ({ g, pal, clock }, x, y) => jewel(g, pal, x, y, clock)),
    slalom(lead, 'the little roses', 1, ({ g, pal, clock }, x, y) => frame(g, x, y, 0, () => rose(g, pal, 5, clock), 0.2)),
  ],
  props: [
    { w: 2, h: 1, max: 1, draw(g, p) {
      for (let i = 0; i < 3; i++) {
        const x = 0.39 + i * 0.61
        poly(g, [[x - 0.35, 0.5], [x, 0.06], [x + 0.35, 0.5], [x, 0.94]])
        paint(g, i % 2 ? p.c : p.a, p.ink, 0.06)
        jewel(g, p, x, 0.5, Math.PI / 2)
      }
    } },
    { w: 1, h: 2, max: 1, draw(g, p) {
      rect(g, 0.34, 0.91, 0.32, 0.81, p.pale, p.ink, 0.058)
      line(g, p.ink, 0.11, [0.14, 1.79], [0.86, 1.79])
    }, live(g, p, t) {
      curve(g, [[0.5, 0.9], [0.27, 0.64], [0.5 + 0.12 * Math.sin(t * 6), 0.14], [0.7, 0.62]], true)
      paint(g, p.c, p.ink, 0.05)
      oval(g, 0.5, 0.68, 0.079, 0.17)
      paint(g, p.pale)
    } },
    { w: 1, h: 1, draw(g, p) {
      around(g, 0.5, 0.5, 4, 0, () => { oval(g, 0.23, 0, 0.22, 0.13); paint(g, p.c, p.ink, 0.045) })
      dot(g, 0.5, 0.5, 0.15, p.a, p.ink)
    } },
    { w: 1, h: 2, draw(g, p) { lancet(g, p, 0.5, 1) } },
    { w: 2, h: 2, max: 1, of: 'rose', draw() {}, live(g, p, t) { frame(g, 1, 1, 0, () => rose(g, p, 10, 0, Math.floor(t * 3) % 10), 0.95) } },
    { w: 1, h: 1, draw(g, p) { frame(g, 0.5, 0.5, 0, () => rose(g, p, 4, 0.78), 0.43) } },
  ],
}
