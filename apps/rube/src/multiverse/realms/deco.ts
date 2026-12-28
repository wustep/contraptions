import { H, W } from '../atlas'
import { contraption, exitOf, frame, glass, kick, line, oval, paint, Path, ramp01, rect, row, sliver, smooth, type G, type Pal, type Realm } from '../kit'
import { bank, course, dot, ferry, hand, rail, rollers, rowOf, shaft, shape, slalom, stage, step, stripe, track, trip, wash, type Pen } from '../rides'
import { belt } from '../works'

// Stepped setbacks, fluted brass and the light from the lobby at night.
const brass: Pen = (g, p) => {
  stripe(g, p.ink, 0.36)
  stripe(g, p.pale, 0.314)
  stripe(g, p.a, 0.028)
}
function fan(g: G, p: Pal, x: number, y: number, r: number, open: number): void {
  frame(g, x, y, 0, () => {
    for (let i = -6; i <= 6; i++) frame(g, 0, 0, i * open / 6, () => {
      const h = 1 - Math.abs(i) * 0.028
      shape(g, i % 2 ? p.a : p.b, [0, 0], [-0.12, -h], [0.12, -h])
      line(g, p.ink, 0.018, [0, 0], [-0.12, -h], [0.12, -h], [0, 0])
      line(g, p.ink, 0.016, [0, -0.48], [0, -h + 0.12])
    })
    dot(g, 0, 0, 0.13, p.c, p.ink, 0.028)
  }, r)
}
function cab(g: G, p: Pal, x: number, y: number, r: number): void {
  frame(g, x, y, 0, () => {
    for (let i = 0; i < 3; i++) rect(g, -0.44 + 0.087 * i, -0.34 - i * 0.092, 0.88 - i * 0.174, 0.68 + i * 0.184, p.pale, p.ink, 0.036)
    for (const d of [-1, 1]) rect(g, d * 0.28 - 0.034, -0.39, 0.068, 0.78, p.a)
    dot(g, 0, 0, 0.248, p.b, p.ink)
  }, r)
}
function tower(g: G, p: Pal, x: number, y: number, h: number, t: number): void {
  for (let i = 0; i < 4; i++) {
    const a = y - h + i * 0.16
    const w = 0.12 + i * 0.095
    rect(g, x - w, a, 2 * w, y - a, p.pale, p.ink, 0.016)
    for (const d of [-1, 1]) rect(g, x + d * (w - 0.036), a + 0.07, 0.015, y - a - 0.1, p.a)
  }
  for (let j = 0; j < 3; j++) for (let i = 0; i < (h - 0.7) * 6; i++) rect(g, x + (j - 1) * 0.18 - 0.047, y - 0.21 - i / 6, 0.094, 0.097, Math.sin(i * 4 + j * 7 + t) > 0.21 ? p.ink : p.b)
}

export const deco: Realm = {
  id: 'deco', school: 'Art Deco',
  names: [['Grand', 'Imperial', 'Liberty', 'Plaza', 'Crown'], ['Lobby', 'Towers', 'Pavilion', 'Ballroom', 'Arcade']],
  pals: [
    { ground: '#082329', ink: '#ffe29d', a: '#b88647', b: '#21655e', c: '#e46f49', pale: '#10151c' },
    { ground: '#381a28', ink: '#ffdea8', a: '#ca8155', b: '#742944', c: '#f39976', pale: '#200d1f' },
    { ground: '#212339', ink: '#fff1c9', a: '#cea062', b: '#446984', c: '#efad46', pale: '#121326' },
  ],
  ring: { fill: '#10222a', ink: '#f6d491', lw: 0.036, bead: '#ffe598', n: 8, shape: 'square' },
  ball: (g, b, p) => glass(g, b, p.ink, 0.024, sliver('#fff2c7', 0.12)),
  track: track(brass),
  ground(g, p, rng) {
    g.fillStyle = wash(g, 0, 7, p.pale, p.ground, p.b)
    g.fillRect(0, 0, W, H)
    for (let i = -13; i <= 13; i++) frame(g, 4.5, 4.38, i * 0.121, () => shape(g, p.b + '58', [0, 0], [-0.12, -7], [0.12, -7]))
    dot(g, 4.5, 4.38, 1.66, p.a)
    for (let i = 0; i < 9; i++) rect(g, 2.73, 4.07 + 0.22 * i, 3.54, i * 0.014 + 0.018, p.ground)
    g.globalAlpha = 0.55
    for (let i = 0; i < 11; i++) tower(g, p, 0.4 + i * 0.82, H, rng.range(1.21, 2.83), rng.next() * 10)
  },
  kit: [
    contraption({
      name: 'the ballroom staircase', big: true, on: ['RRURURRR'],
      clear: () => [[0, -1], [0, -2], [1, -2], [2, 0], [3, 0], [3, -1], [4, 0], [4, -1], ...row(5, -3)],
      make() {
        const path = new Path().to(0, 0)
        const lifts = []
        for (let i = 0; i < 5; i++) {
          const top = -(i + 1) * 0.4
          lifts.push(path.t)
          path.in(i, top, 0.31, 'inout')
          if (i < 4) {
            // A long step, a short one, then repeat.
            if (i % 2) path.in(i + 1, top, 0.43)
            else path.hop(i + 1, top, 0.61, 0.28)
          }
        }
        path.to(4.5, -2)
        return { path, s: lifts }
      },
      draw(l, lifts) {
        const { g, pal: p } = l
        const flourish = kick(l.since(lifts[4]), 0.32, 1.37)
        fan(g, p, 1.96, -1.16, 2.15, 0.78 + 0.63 * flourish)
        rail(l, brass, [-0.5, 0], [0, 0])
        rail(l, brass, [4, -2], [4.5, -2])
        for (let i = 0; i < 5; i++) {
          const s = l.since(lifts[i])
          // Hold the landing until the ball has rolled the half-cell to the next step.
          const y = 0.2 + (s < 0.31 ? l.at(lifts[i] + s).y : (smooth(ramp01(s, 0.63, 1.08)) - 1 - i) * 0.4)
          const lit = s < 0.63
          rect(g, i - 0.48, y, 0.96, 0.45 - y, p.pale, p.ink, 0.032)
          rect(g, i - 0.48, y, 0.96, 0.09, lit ? p.ink : p.a, p.ink, 0.021)
          for (let j = -1; j <= 1; j++) rect(g, i + j * 0.2 - 0.031, y + 0.13, 0.062, 0.29 - y, lit ? p.a : p.b)
        }
      },
    }),
    contraption({
      name: 'the observation lift', on: ['RRUURR'], big: true, firm: true,
      clear: (on) => stage(on, -3, 0),
      make() {
        const path = new Path().to(1, 0)
        const start = path.t
        path.in(1, -2, 1.06, 'inout').to(2.5, -2)
        return { path, s: start }
      },
      draw(l, start) {
        const { g, pal: p, clock } = l
        for (const i of [0, 2]) tower(g, p, i, 0.42, 2.82, clock + i)
        rail(l, brass, [-0.5, 0], [1, 0])
        rail(l, brass, [1, -2], [2.5, -2])
        const y = l.at(start + 1.06 * trip(l, start, 1.06)).y
        const weight = -2 - y
        line(g, p.ink, 0.031, [1, y], [1, -3.02], [1.64, -3.02], [1.64, weight])
        frame(g, 1.32, -3.02, -y / 0.32, () => {
          dot(g, 0, 0, 0.32, p.pale, p.ink)
          for (const a of [0, Math.PI / 2]) frame(g, 0, 0, a, () => line(g, p.a, 0.047, [-0.29, 0], [0.29, 0]))
          dot(g, 0, 0, 0.07, p.ink)
        })
        rect(g, 1.52, weight - 0.29, 0.24, 0.58, p.a, p.ink, 0.027)
        cab(g, p, 1, y, 0.89)
      },
    }),
    course(brass, { name: 'the sunburst', on: 'RRRRRR', top: -3, bottom: 0, via: [[0, 0], [0.41, -1.42], [2, -2.54], [3.59, -1.42], [4, 0]],
      behind({ g, pal: p, clock }) { for (const r of [2.26, 1.52, 0.89]) fan(g, p, 2, 0.09, r, 1.18 + 0.23 * Math.sin(clock * 2 + r)) },
    }),
    ferry(brass, { name: 'the silver zephyr', on: 'RRRRRR', top: -2, bottom: 0, via: [[1.44, -1.39], [2.56, -1.39]], from: 0.92, to: 3.08,
      draw({ g, pal: p }, { x, y }) {
        oval(g, x, y - 0.39, 1.38, 0.58)
        paint(g, p.a, p.ink, 0.042)
        for (const h of [0.28, 0.14]) { oval(g, x, y - 0.39, 1.36, h); paint(g, p.pale, p.ink, 0.02) }
        cab(g, p, x, y, 0.81)
      },
    }),
    belt(hand(0.03), { name: 'the escalator' }),
    rollers('the pearls', ({ g, pal: p }) => { dot(g, 0, 0, 0.116, p.a, p.ink); dot(g, 0.055, 0, 0.038, p.pale) }),
    rowOf(brass, 'the marquee', (l, at) => {
      for (let i = 0; i < l.n; i++) fan(l.g, l.pal, i, -0.36, 0.74, 0.41 + 0.34 * kick(l.since(at(i)), 0.22, 1.4))
    }, true),
    rowOf(brass, 'the chase lights', (l, at) => {
      for (let i = 0; i < l.n * 4; i++) for (const d of [-1, 1]) {
        const x = i / 4 - 0.38
        dot(l.g, x, d * 0.34, 0.076, l.since(at(x)) < 0.35 ? l.pal.ink : l.pal.b, l.pal.a)
      }
    }),
    step(brass, 'the service car', -1, ({ g, pal }, x, y) => cab(g, pal, x, y, 0.84)),
    step(brass, 'the fan dance', 1, ({ g, pal }, x, y, f) => fan(g, pal, x, y + 0.23, 0.68, 0.65 + f * 0.29)),
    bank(brass, 'the pendulum', 1, (l, x, y, middle) => {
      const { g, pal: p } = l
      // Furthest to the inside when the ball comes through the bend.
      const a = 0.48 * Math.cos(2 * Math.PI * l.since(middle) / l.T)
      frame(g, x, y - 0.69, a, () => {
        line(g, p.ink, 0.033, [0, 0], [0, 0.78])
        dot(g, 0, 0, 0.075, p.b, p.ink)
        dot(g, 0, 0.78, 0.13, p.a, p.ink)
      })
    }),
    shaft(brass, 'the penthouse', -1, ({ g, pal }) => cab(g, pal, 0, 0, 0.87)),
    slalom(brass, 'the palm', -1, ({ g, pal, clock }, x, y) => fan(g, pal, x, y, 0.28, 0.67 + 0.1 * Math.sin(clock))),
    contraption({
      name: 'the fountain', on: ['UU', 'UUU', 'UUUU'],
      make(_rng, on) {
        const path = new Path(0, 0.5).to(...exitOf(on), 1.8, 'out')
        return { path, s: path.t }
      },
      draw(l, dur) {
        const { g, pal: p } = l
        l.near(0, 0.38, ([, y], age) => {
          if (age > dur) y = 0.5 - l.n * (1 - ((age - dur) / 0.38) ** 2)
          const spray = Math.min(0.5 - y, 0.42)
          for (const d of [-1, 1]) {
            g.beginPath()
            g.moveTo(0, 0.49)
            g.quadraticCurveTo(d * 0.04, y, d * spray, y + spray)
            paint(g, null, p.a, 0.033)
            dot(g, d * spray, y + spray, spray * 0.166, p.ink)
          }
          line(g, p.ink, 0.048, [0, 0.49], [0, y])
        })
      },
    }),
  ],
  props: [
    { w: 1, h: 2, max: 1, draw(g, p) {
      line(g, p.ink, 0.063, [0.5, 1], [0.5, 1.88])
      line(g, p.ink, 0.071, [0.19, 1.89], [0.81, 1.89])
      oval(g, 0.5, 0.79, 0.37, 0.63)
      paint(g, p.pale, p.a, 0.064)
      for (let i = -3; i <= 3; i++) line(g, p.ink, 0.059, [0.28, 0.8 + i * 0.12], [0.72, 0.8 + i * 0.12])
    } },
    { w: 1, h: 1, max: 1, draw(g, p) {
      dot(g, 0.5, 0.5, 0.39, p.pale, p.a)
      dot(g, 0.5, 0.5, 0.31, p.pale, p.ink, 0.019)
      line(g, p.ink, 0.031, [0.39, 0.33], [0.5, 0.5], [0.72, 0.41])
    }, live(g, p, t) { frame(g, 0.5, 0.5, Math.PI * t / 30, () => line(g, p.c, 0.018, [0, 0.06], [0, -0.28])) } },
    { w: 2, h: 1, max: 1, draw(g, p) {
      for (const d of [-1, 1]) for (let i = 0; i < 4; i++) rect(g, 1 + d * (0.29 + i * 0.08), 0.26 + i * 0.12, d * (0.62 - i * 0.24), 0.06, p.a)
      dot(g, 1, 0.46, 0.26, p.b, p.ink)
      dot(g, 1, 0.46, 0.13, p.ink)
    } },
    { w: 2, h: 2, max: 1, draw(g, p) { dot(g, 1, 1, 0.94, p.pale, p.a, 0.05) }, live(g, p, t) {
      for (let i = 0; i < 3; i++) frame(g, 0.5 + i * 0.5, 1.46, 0, () => tower(g, p, 0, 0, i === 1 ? 2.23 : 1.33, i + t), 0.57)
      line(g, p.ink, 0.038, [0.26, 1.46], [1.74, 1.46])
    } },
    { w: 2, h: 1, max: 1, of: 'ballroom staircase', draw(g, p) { fan(g, p, 1, 0.91, 0.88, 1.46) } },
    { w: 1, h: 1, draw(g, p) { frame(g, 0.5, 0.5, Math.PI / 4, () => { for (const r of [0.3, 0.22, 0.14]) rect(g, -r, -r, r * 2, r * 2, p.pale, p.ink, 0.027) }) } },
  ],
}
