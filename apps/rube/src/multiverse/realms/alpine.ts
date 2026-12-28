import { H, W } from '../atlas'
import { curve, frame, glass, kick, line, oval, paint, rect, round, sliver, type G, type Pal, type Realm } from '../kit'
import { around, bank, course, dot, ferry, hand, rollers, rowOf, shaft, shape, slalom, step, stripe, track, wash, type Pen } from '../rides'
import { cableway } from '../works'

// A railway poster. The light falls from the left on every summit, gable and red enamel carriage.
const rack: Pen = (g, p) => {
  stripe(g, p.ink, 0.54, 0.056, 0.12)
  stripe(g, p.ink, 0.38)
  stripe(g, p.pale, 0.28)
}

function fir(g: G, p: Pal, x: number, y: number, h: number): void {
  frame(g, x, y, 0, () => {
    rect(g, -0.04, -0.22, 0.08, 0.22, p.ink)
    for (let i = 0; i < 3; i++) {
      const w = 0.24 - 0.045 * i
      const a = -0.14 - 0.21 * i
      shape(g, p.ink, [-w, a], [0, a - 0.46], [w, a])
      shape(g, p.b, [0, a], [0, a - 0.46], [-w, a])
    }
  }, h)
}
function wheel(g: G, p: Pal, angle: number): void {
  dot(g, 0, 0, 0.115, p.ink)
  around(g, 0, 0, 6, angle, () => line(g, p.pale, 0.016, [0, 0], [0.083, 0]))
  dot(g, 0, 0, 0.032, p.a)
}
function coach(g: G, p: Pal, x: number, y: number, w: number): void {
  frame(g, x, y, 0, () => {
    round(g, -w, -0.36, 2 * w, 0.66, 0.11)
    paint(g, p.a, p.ink, 0.034)
    rect(g, -w + 0.045, -0.28, 2 * w - 0.09, 0.39, p.pale)
    for (const d of [-1, 1]) rect(g, d * (w - 0.12) - 0.05, -0.25, 0.1, 0.33, p.ink)
    rect(g, -w, 0.17, 2 * w, 0.038, p.c)
    line(g, p.ink, 0.066, [-w, -0.36], [w, -0.36])
  })
}

export const alpine: Realm = {
  id: 'alpine', school: 'Mountain railway posters',
  names: [['Glacier', 'Summit', 'Edelweiss', 'High Pass', 'Snowcap'], ['Express', 'Railway', 'Terminus', 'Junction', 'Limited']],
  pals: [
    { ground: '#77c7d1', ink: '#173e44', a: '#e73924', b: '#467e83', c: '#ffce53', pale: '#fff6dc' },
    { ground: '#efa170', ink: '#372a45', a: '#e14334', b: '#776487', c: '#ffe363', pale: '#fff5e8' },
    { ground: '#a0becd', ink: '#193a36', a: '#ef8720', b: '#438473', c: '#ffef8b', pale: '#fffae9' },
  ],
  glaze: 'paper', glazeAlpha: 0.16,
  ring: { fill: '#eb4229', ink: '#173e44', lw: 0.05, bead: '#fff6dc', n: 10 },
  ball: (g, b) => glass(g, b, '#fff9e0', 0.027, sliver('#c3edff')),
  track: track(rack),
  ground(g, p, rng) {
    g.fillStyle = wash(g, 0, 4, p.ground, p.pale)
    g.fillRect(0, 0, W, H)
    dot(g, rng.range(2, 7), 1.38, 0.93, p.c)
    for (let i = 0; i < 7; i++) rect(g, rng.range(-1, 8), rng.range(0, 2.4), rng.range(0.7, 2.2), 0.055, p.pale)
    for (let i = -1; i < 6; i++) {
      const x = 1 + i * 1.9
      const y = rng.range(0.9, 2.9)
      shape(g, p.b, [x - 4, 6.5], [x, y], [x + 3.6, 6.5])
      shape(g, p.ground, [x - 4, 6.5], [x, y], [x - 0.2, y + 1.1], [x + 0.28, y + 1.8], [x + 0.015, 6.5])
      shape(g, p.pale, [x - 1.6, y + 2.24], [x, y], [x + 1, y + 1.55], [x, y + 0.82], [x + 0.07, y + 1.38], [x - 0.48, y + 0.99])
    }
    shape(g, p.pale, [0, 4.2], [4.5, 5.52], [9, 3.64], [9, H], [0, H])
    for (let i = 0; i < 72; i++) {
      const x = rng.range(0, W)
      fir(g, p, x, 6.7 - (x - 4) ** 2 * 0.046, rng.range(0.16, 1.03))
    }
    shape(g, p.ink, [0, 5.96], [4, 6.6], [9, 5.48], [9, 7], [0, 7])
  },
  kit: [
    ferry(rack, {
      name: 'the red express', on: 'RRRRRR', top: -1, bottom: 1, from: 0.35, to: 3.25, duration: 1.43,
      draw({ g, pal: p, clock }, { x, y, f }) {
        // Masonry left between five open arches.
        for (let i = 0; i < 5; i++) {
          g.beginPath()
          g.moveTo(i - 0.53, 1.44)
          g.lineTo(i - 0.53, 0.52)
          g.lineTo(i + 0.53, 0.52)
          g.lineTo(i + 0.53, 1.44)
          g.lineTo(i + 0.38, 1.44)
          g.arc(i, 1.21, 0.38, 0, Math.PI, true)
          g.lineTo(i - 0.38, 1.44)
          paint(g, p.pale, p.ink, 0.034)
          rect(g, i - 0.51, 1.23, 0.12, 0.21, p.b)
          for (let j = 0; j < 6; j++) frame(g, i, 1.21, j * Math.PI / 5, () => line(g, p.b, 0.025, [-0.39, 0], [-0.52, 0]))
        }
        rect(g, -0.5, 0.47, 5, 0.14, p.ink)
        rect(g, -0.5, 0.52, 5, 0.03, p.c)
        for (let i = 0; i < 5; i++) {
          const s = (clock * 1.8 + i / 5) % 1
          dot(g, x + 0.68 - 1.23 * s, -0.62 - 0.59 * s, 0.04 + 0.18 * s, p.pale)
        }
        coach(g, p, x - 0.18, y, 0.56)
        rect(g, x + 0.26, 0.09, 0.76, 0.23, p.ink)
        rect(g, x + 0.59, -0.55, 0.17, 0.5, p.ink)
        rect(g, x + 0.52, -0.58, 0.31, 0.095, p.a)
        rect(g, x - 0.8, 0.24, 1.92, 0.09, p.a)
        dot(g, x + 1, 0, 0.091, p.c, p.ink)
        for (let i = -2; i <= 3; i++) frame(g, x + i * 0.29, 0.37, 0, () => wheel(g, p, f * 25))
        line(g, p.c, 0.045, [x - 0.22, 0.37 + Math.sin(f * 25) * 0.062], [x + 0.88, 0.37 + Math.sin(f * 25) * 0.062])
      },
    }),
    cableway(hand(0.048), { name: 'the high cable', up: true, cup(g, h) {
      round(g, -0.34, 0.04, 0.68, 0.25, 0.1)
      paint(g, h.a, h.ink)
      rect(g, -0.3, 0.14, 0.6, 0.04, h.pale)
    } }),
    course(rack, { name: 'the avalanche gallery', on: 'RRDDRRR', top: -1, bottom: 2,
      via: [[0, 0], [1.36, -0.18], [2.87, -0.32], [3, 0.42], [0, 1.26], [0.12, 1.96], [1.66, 2], [3, 2]],
      behind({ g, pal: p }) {
        for (let i = 0; i < 4; i++) { rect(g, i - 0.09, -0.66, 0.18, 3, p.ink); fir(g, p, i, -0.4, 0.94) }
      },
      beside({ g, pal: p, clock }) {
        for (let i = 0; i < 3; i++) frame(g, 0.57 + i, 0.22 + i * 0.51, clock * 2, () => wheel(g, p, 0), 1.8)
      },
    }),
    ferry(rack, { name: 'the funicular', on: 'RRURURR', top: -2, bottom: 1, from: 0.15, to: 2.85,
      draw({ g, pal: p }, { x, y }) {
        const slope = 2 / 2.7
        for (let i = 0; i < 9; i++) rect(g, 0.16 + i * 0.32, 0.5 - i * 0.32 * slope, 0.12, 0.86 + i * 0.32 * slope, p.b)
        line(g, p.ink, 0.12, [-0.38, 0.71 + 0.38 * slope], [3.38, 0.71 - 3.38 * slope])
        shape(g, p.ink, [x - 0.42, y], [x + 0.42, y + 0.12], [x - 0.42, y + 0.78])
        coach(g, p, x, y, 0.55)
        for (const a of [-0.33, 0.33]) frame(g, x + a, y + 0.39 - a * slope, 0, () => wheel(g, p, x * 10))
      },
    }),
    rollers('the rack wheels', ({ g, pal, clock }) => wheel(g, pal, clock)),
    rowOf(rack, 'the signals', (l, at) => {
      const { g, pal: p } = l
      for (let i = 0; i < l.n; i++) {
        rect(g, i - 0.04, -1.14, 0.08, 1.4, p.ink)
        frame(g, i, -0.9, -kick(l.since(at(i) - 0.17), 0.15, 1), () => rect(g, 0, -0.08, 0.42, 0.16, p.a, p.ink))
        dot(g, i, -0.9, 0.1, p.c, p.ink)
      }
    }, true),
    rowOf(rack, 'the points', (l, at) => {
      for (let i = 0; i < l.n; i++) for (const d of [-1, 1]) rect(l.g, i - 0.26, d * 0.33 - 0.04, 0.52, 0.08, l.since(at(i)) < 0.45 ? l.pal.a : l.pal.c, l.pal.ink, 0.023)
    }),
    step(rack, 'the station lift', -1, ({ g, pal }, x, y) => coach(g, pal, x, y, 0.39)),
    step(rack, 'the rescue sledge', 1, ({ g, pal: p }, x, y) => {
      curve(g, [[x - 0.4, y + 0.14], [x, y + 0.22], [x + 0.4, y + 0.14]])
      paint(g, null, p.a, 0.11)
    }),
    bank(rack, 'the cog railway', -1, ({ g, pal: p, clock }, x, y) => frame(g, x + 0.23, y + 0.24, 0, () => wheel(g, p, clock * 4), 1.7)),
    bank(rack, 'the piste', 1, ({ g, pal: p, clock }, x, y) => {
      for (const d of [-1, 1]) frame(g, x + 0.36 * d, y, Math.sin(clock * 4) * 0.08, () => {
        line(g, p.ink, 0.03, [0, 0.3], [0, -0.32])
        shape(g, p.a, [0, -0.32], [0.17 * -d, -0.24], [0, -0.17])
      })
    }),
    shaft(rack, 'the gondola', -1, ({ g, pal }) => coach(g, pal, 0, 0, 0.37)),
    shaft(rack, 'the parachute', 1, ({ g, pal: p }) => {
      g.beginPath()
      g.arc(0, -0.23, 0.33, Math.PI, Math.PI * 2)
      paint(g, p.a, p.ink)
      line(g, p.ink, 0.026, [-0.33, -0.23], [0, 0.2], [0.33, -0.23])
    }, 0.6),
    slalom(rack, 'the slalom', 1, ({ g, pal, clock }, x, y) => frame(g, x, y, 0, () => wheel(g, pal, clock * 3))),
  ],
  props: [
    { w: 1, h: 2, max: 1, draw(g, p) {
      line(g, p.ink, 0.05, [0.23, 1.86], [0.23, 0.17])
      shape(g, p.pale, [0.03, 1.87], [0.36, 1.64], [0.93, 1.87])
    }, live(g, p, t) {
      const w = 0.61 + 0.065 * Math.sin(t * 5)
      shape(g, p.a, [0.23, 0.19], [0.23 + w, 0.37 + Math.sin(t * 6) * 0.08], [0.23, 0.69])
    } },
    { w: 2, h: 1, max: 1, bare: true, draw(g, p) {
      for (const [x, y] of [[0.39, 0.57], [1.08, 0.32], [1.54, 0.65]]) {
        curve(g, [[x - 0.26, y - 0.07], [x - 0.12, y - 0.08], [x, y], [x + 0.13, y - 0.14], [x + 0.26, y - 0.14]])
        paint(g, null, p.ink, 0.033)
      }
    } },
    { w: 1, h: 1, max: 1, draw(g, p) {
      dot(g, 0.5, 0.5, 0.36, p.pale, p.ink, 0.045)
      for (let i = 0; i < 12; i++) frame(g, 0.5, 0.5, i * Math.PI / 6, () => rect(g, -0.017, -0.32, 0.034, 0.067, p.ink))
      line(g, p.ink, 0.047, [0.37, 0.37], [0.5, 0.5], [0.69, 0.35])
    }, live(g, p, t) { frame(g, 0.5, 0.5, t * Math.PI / 30, () => line(g, p.a, 0.023, [0, 0.08], [0, -0.27])) } },
    { w: 2, h: 2, max: 1, draw(g, p) {
      fir(g, p, 1.62, 1.76, 1.6)
      rect(g, 0.24, 1.04, 1.25, 0.74, p.pale, p.ink)
      rect(g, 1.14, 0.5, 0.18, 0.49, p.ink)
      shape(g, p.a, [0.04, 1.06], [0.84, 0.39], [1.66, 1.06])
      for (let i = 0; i < 3; i++) rect(g, 0.4 + i * 0.38, 1.26, 0.19, i === 1 ? 0.52 : 0.22, p.ink)
      rect(g, 0.06, 1.75, 1.82, 0.08, p.ink)
    }, live(g, p, t) {
      for (let i = 0; i < 3; i++) { const f = (t + i / 3) % 1; dot(g, 1.24 + f * 0.31, 0.45 - f * 0.37, 0.071 * (1 - f), p.pale) }
    } },
    { w: 2, h: 1, draw(g, p) { line(g, p.ink, 0.042, [0.08, 0.96], [1.88, 0.96]); for (let i = 0; i < 4; i++) fir(g, p, 0.26 + i * 0.47, 0.98, 0.7 + (i % 2) * 0.24) } },
    { w: 1, h: 1, draw(g, p) {
      around(g, 0.5, 0.5, 8, 0, (i) => { oval(g, 0.2, 0, i % 2 ? 0.22 : 0.16, 0.07); paint(g, p.pale, p.ink, 0.02) })
      dot(g, 0.5, 0.5, 0.105, p.c, p.ink)
    } },
  ],
}
