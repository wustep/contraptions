import { H, W } from '../atlas'
import { star } from '../figures'
import { clouds, frame, glass, kick, line, oval, paint, poly, ramp01, rect, round, sliver, smooth, specks, TAU, type G, type Pal, type Pt, type Realm } from '../kit'
import { around, bank, course, dot, ferry, hand, rollers, rowOf, shaft, shape, slalom, step, stripe, track, wash, type Pen } from '../rides'
import { vortex } from '../works'

// Airbrushed planets, long exposure trails and the two halves of a ring.
const trail: Pen = (g, p) => {
  stripe(g, p.b + '30', 0.63)
  stripe(g, p.b, 0.48)
  stripe(g, p.ink, 0.43)
  stripe(g, p.b, 0.035, 0.09, 0.18)
}
function planet(g: G, p: Pal, r: number, angle: number): void {
  frame(g, 0, 0, angle, () => {
    oval(g, 0, 0, 1.48, 0.32)
    paint(g, null, p.c, 0.11)
    const shade = g.createRadialGradient(-0.47, -0.54, 0.04, -0.23, -0.23, 1.25)
    for (const [i, c] of [p.pale, p.a, p.a, p.ink].entries()) shade.addColorStop(i / 3, c)
    dot(g, 0, 0, 1, p.a, p.pale, 0.025)
    paint(g, shade)
    g.save()
    g.clip()
    for (let i = 0; i < 13; i++) {
      oval(g, 0, -1.3 + i * 0.145, 1.2, 0.31)
      paint(g, null, i % 3 ? '#fff3ce49' : '#6607474d', i % 3 ? 0.023 : 0.097)
    }
    g.restore()
    for (const r of [1.48, 1.61]) {
      g.beginPath()
      g.ellipse(0, 0, r, r * 0.215, 0, 0, Math.PI)
      paint(g, null, p.c, r < 1.5 ? 0.11 : 0.021)
    }
  }, r)
}
function saucer(g: G, p: Pal, x: number, y: number, t: number): void {
  oval(g, x, y, 0.34, 0.36)
  paint(g, p.b + '90', p.pale, 0.024)
  oval(g, x, y + 0.24, 0.7, 0.16)
  paint(g, p.ink, p.b, 0.049)
  for (let i = -3; i <= 3; i++) dot(g, x + i * 0.17, y + 0.24, 0.046, Math.sin(t * 7 + i) > 0 ? p.a : p.c)
}
function satellite(g: G, p: Pal, x: number, y: number, a: number): void {
  frame(g, x, y, a, () => {
    for (let i = -3; i <= 3; i++) rect(g, i * 0.24 - 0.115, -0.18, 0.23, 0.36, p.ink, p.b, 0.024)
    dot(g, 0, 0, 0.29, p.a, p.pale)
    line(g, p.pale, 0.036, [0, -0.24], [0, -0.51])
    dot(g, 0, -0.53, 0.06, p.c)
  })
}

// The buggy pitches over the rim of the crater and its three wheels follow the ground independently.
function rim(x: number): number {
  const f = ramp01(x, 0.21, 2.79)
  return smooth(f) - 0.31 * Math.sin(Math.PI * f) ** 2
}
const terrain = Array.from({ length: 21 }, (_, i): Pt => {
  const x = 0.21 + 2.58 * i / 20
  return [x, rim(x)]
})
const surface: Pt[] = [[-0.45, 0.45], ...terrain.map(([x, y]): Pt => [x, y + 0.45]), [3.44, 1.45]]

export const orbit: Realm = {
  id: 'orbit', school: 'Space age illustration',
  names: [['Kepler', 'Vega', 'Pioneer', 'Gemini', 'Lunar'], ['Flyby', 'Transit', 'Probe', 'Colony', 'Station']],
  pals: [
    { ground: '#171532', ink: '#11122b', a: '#ff6758', b: '#67e6ec', c: '#ffd282', pale: '#fff4dd' },
    { ground: '#331632', ink: '#230e2c', a: '#f09350', b: '#ffaad7', c: '#95ffdb', pale: '#ffffc7' },
    { ground: '#052537', ink: '#041930', a: '#bb8aef', b: '#80dcec', c: '#ffaa67', pale: '#fffbe4' },
  ],
  ring: { fill: '#291746', ink: '#a3fbfa', bead: '#ffad68', n: 6, lw: 0.031 },
  ball: (g, b, p) => glass(g, b, p.pale, 0.021, sliver('#98edff')),
  track: track(trail),
  ground(g, p, rng) {
    rect(g, 0, 0, W, H, p.ground)
    clouds(g, rng, W, H, p.ink, p.a, 0.28, [[4, 1], [10, 0.62], [38, 0.35]])
    specks(g, rng, W, H, 620, [0.003, 0.017], [p.b, p.pale, p.c], 0.86)
    for (let i = 0; i < 23; i++) { star(g, rng.next() * W, rng.next() * H, 0.016, rng.range(0.045, 0.118), 4); paint(g, p.pale) }
    frame(g, 6, 12.58, 0, () => {
      dot(g, 0, 0, 7, p.b, p.pale, 0.034)
      paint(g, wash(g, -7, -5.55, p.b, p.ground, p.ink))
      for (let i = 0; i < 8; i++) { oval(g, 0, 0, 7.08 + i * 0.045, 7.08 + i * 0.045); paint(g, null, p.b + '30', 0.04) }
    })
  },
  weather(g, p, t, rng) {
    for (let i = 0; i < 4; i++) {
      const f = (rng.next() + t * 0.11) % 1
      if (f > 0.27) continue
      const x = 2 + i * 2 - 7 * f
      const y = 1 + i + 4 * f
      line(g, p.pale + '77', 0.018, [x, y], [x + 0.41, y - 0.23])
      dot(g, x, y, 0.032, p.pale)
    }
  },
  kit: [
    course(trail, { name: 'the gravity assist', on: 'RRRRRR', top: -3, bottom: 0,
      via: [[0, 0], ...Array.from({ length: 17 }, (_, i): [number, number] => {
        const a = Math.PI * (0.5 - i / 8)
        return [1.62 + i * 0.047 + 1.8 * Math.cos(a), -1.44 + 1.44 * Math.sin(a)]
      }), [4, 0]],
      behind({ g, pal: p, clock }) {
        frame(g, 2, -1.44, 0, () => planet(g, p, 1.12, -0.33))
        frame(g, 2, -1.44, clock * 0.62, () => dot(g, 1.22, 0, 0.105, p.pale, p.ink))
      },
    }),
    ferry(trail, { name: 'the close encounter', on: 'RRURURR', top: -2, bottom: 0, from: 0.28, to: 2.72, via: [[1, -1.74], [2, -1.25]],
      draw({ g, pal: p, clock }, { x, y }) {
        shape(g, p.c + '4d', [x, y], [x - 0.6, 0.45], [x + 0.6, 0.45])
        saucer(g, p, x, y, clock)
      },
    }),
    vortex((p) => ({ ...hand(0.04)(p), ink: p.b, b: p.a, a: p.ink }), { name: 'the accretion disc' }),
    ferry(trail, { name: 'the moon buggy', on: 'RRDRRR', top: -1, bottom: 1, via: terrain.slice(1, -1), from: 0.21, to: 2.79,
      draw({ g, pal: p, clock }, { x, y }) {
        poly(g, surface, false)
        stripe(g, p.b, 0.059)
        const tilt = Math.atan2(rim(x + 0.36) - rim(x - 0.36), 0.72)
        frame(g, x, y, tilt, () => {
          round(g, -0.55, -0.28, 1.1, 0.53, 0.18)
          paint(g, p.pale, p.a, 0.038)
          line(g, p.a, 0.05, [-0.39, 0], [-0.53, -0.73])
          dot(g, -0.53, -0.73, 0.086, Math.sin(clock * 8) > 0 ? p.a : p.c)
        })
        for (const i of [-1, 0, 1]) {
          const u = x + i * 0.39 * Math.cos(tilt) - 0.12 * Math.sin(tilt)
          const v = rim(u) + 0.29
          line(g, p.pale, 0.094, [x, y], [u, v])
          dot(g, u, v, 0.158, p.ink, p.pale)
          around(g, u, v, 5, x * 6, () => dot(g, 0.09, 0, 0.021, p.b))
        }
      },
    }),
    rowOf(trail, 'the antennae', (l, at) => {
      for (let i = 0; i < l.n; i++) frame(l.g, i, -0.8, 0.78 * kick(l.since(at(i)), 0.17, 1.35) - 0.4, () => {
        line(l.g, l.pal.c, 0.04, [0, 0.54], [0, -0.42])
        oval(l.g, 0, 0, 0.44, 0.15)
        paint(l.g, l.pal.a, l.pal.pale)
        dot(l.g, 0, -0.42, 0.065, l.pal.b)
      })
    }, true),
    rollers('the ion jets', ({ g, pal: p }) => { star(g, 0, 0, 0.06, 0.15, 6); paint(g, p.c) }),
    rowOf(trail, 'the photon gates', (l, at) => {
      for (let i = 0; i < l.n; i++) { oval(l.g, i, 0, 0.13, 0.41); paint(l.g, null, l.since(at(i)) < 0.5 ? l.pal.c : l.pal.a, 0.065) }
    }),
    step(trail, 'the lander', 1, ({ g, pal, clock }, x, y) => frame(g, x, y, 0, () => saucer(g, pal, 0, 0, clock), 0.66)),
    step(trail, 'the booster', -1, ({ g, pal: p, clock }, x, y) => {
      for (const d of [-1, 1]) {
        rect(g, x + d * 0.32 - 0.072, y - 0.28, 0.144, 0.47, p.a, p.pale, 0.02)
        dot(g, x + d * 0.32, y + 0.29, 0.074 + 0.044 * Math.sin(clock * 22), p.c)
      }
      rect(g, x - 0.29, y + 0.18, 0.58, 0.05, p.pale)
    }),
    bank(trail, 'the gyroscope', -1, ({ g, pal: p, clock }, x, y) => {
      for (let i = 0; i < 3; i++) { oval(g, x, y, 0.46, 0.21, clock + i); paint(g, null, p.c, 0.029) }
    }),
    bank(trail, 'the terminator', 1, ({ g, pal, clock }, x, y) => frame(g, x, y, 0, () => planet(g, pal, 0.28, clock))),
    shaft(trail, 'the solar array', -1, ({ g, pal }, f) => frame(g, 0, 0, 0, () => satellite(g, pal, 0, 0, f * TAU), 0.54)),
    shaft(trail, 'the reentry shield', 1, ({ g, pal: p }) => dot(g, 0, 0, 0.31, p.ink, p.a, 0.11)),
    slalom(trail, 'the beacon', -1, ({ g, pal: p, clock }, x, y, i) => dot(g, x, y, 0.112, Math.sin(clock * 4 - i) > 0 ? p.a : p.c)),
  ],
  props: [
    { w: 1, h: 2, max: 1, draw(g, p) {
      for (const d of [-1, 1]) shape(g, p.a, [0.5, 0.64], [0.5 + d * 0.41, 1.27], [0.5, 1.1])
      oval(g, 0.5, 0.74, 0.22, 0.61)
      paint(g, p.pale)
      dot(g, 0.5, 0.59, 0.135, p.ink, p.a)
      rect(g, 0.33, 1.21, 0.34, 0.13, p.a)
    }, live(g, p, t) {
      shape(g, p.c, [0.35, 1.38], [0.5, 1.81 + 0.12 * Math.sin(t * 16)], [0.65, 1.38])
    } },
    { w: 2, h: 1, max: 1, bare: true, draw(g, p) {
      const stars: [number, number][] = [[0.16, 0.24], [0.6, 0.69], [0.82, 0.18], [1.22, 0.81], [1.87, 0.32]]
      line(g, p.b, 0.018, ...stars)
      for (const [x, y] of stars) { star(g, x, y, 0.036, 0.133, 4); paint(g, p.pale) }
    } },
    { w: 1, h: 1, draw() {}, live(g, p, t) {
      frame(g, 0.5, 0.5, t * 0.55, () => {
        for (let i = 0; i < 3; i++) { oval(g, 0, 0, 0.42, 0.13, i * TAU / 6); paint(g, null, p.b, 0.018) }
        dot(g, 0, 0, 0.079, p.a)
      })
    } },
    { w: 2, h: 2, max: 1, of: 'gravity assist', draw(g, p) { frame(g, 1, 1, 0, () => planet(g, p, 0.64, 0.42)) } },
    { w: 2, h: 1, max: 1, draw() {}, live(g, p, t) { satellite(g, p, 1, 0.52, 0.27 * Math.sin(t)) } },
    { w: 1, h: 1, draw(g, p, rng) {
      dot(g, 0.5, 0.5, 0.32, p.b)
      for (let i = 0; i < 6; i++) dot(g, rng.range(0.32, 0.68), rng.range(0.34, 0.66), rng.range(0.035, 0.09), p.ink + '66')
    } },
  ],
}
