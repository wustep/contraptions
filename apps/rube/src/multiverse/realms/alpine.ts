import { H, W } from '../atlas'
import { Path, contraption, curve, exitOf, frame, glass, kick, line, oval, paint, ramp01, rect, round, sliver, smooth, wobble, type G, type Pal, type Realm } from '../kit'
import { around, bank, course, dot, ferry, hand, rail, rollers, rowOf, shaft, shape, slalom, stage, step, stripe, track, wash, type Pen } from '../rides'
import { cableway } from '../works'

// A railway poster. The light falls from the left on every summit, gable and red enamel carriage.
const rack: Pen = (g, p) => {
  stripe(g, p.ink, 0.48, 0.056, 0.17)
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
    for (let i = -1; i < 6; i++) {
      const x = 1 + i * 1.9
      const y = rng.range(0.9, 2.9)
      shape(g, p.b, [x - 4, 6.5], [x, y], [x + 3.6, 6.5])
      shape(g, p.ground, [x - 4, 6.5], [x, y], [x - 0.2, y + 1.1], [x + 0.28, y + 1.8], [x + 0.015, 6.5])
      shape(g, p.pale, [x - 1.6, y + (6.5 - y) * 0.4], [x, y], [x + 1, y + (6.5 - y) / 3.6], [x, y + 0.82], [x + 0.07, y + 1.38], [x - 0.48, y + 0.99])
    }
    shape(g, p.pale, [0, 4.2], [4.5, 5.52], [9, 3.64], [9, H], [0, H])
    for (let i = 0; i < 72; i++) {
      const x = rng.range(0, W)
      fir(g, p, x, 6.7 - (x - 4) ** 2 * 0.046, rng.range(0.16, 1.03))
    }
    shape(g, p.ink, [0, 5.96], [4, 6.6], [9, 5.48], [9, 7], [0, 7])
  },
  kit: [
    contraption({
      name: 'the red express', on: ['RRRRRR'], big: true, firm: true,
      clear: (on) => stage(on, -1, 1),
      make: () => ({ path: new Path().in(4.5, 0, 2), s: null }),
      draw(l) {
        const { g, pal: p, clock } = l
        // Cut all five arches out of a single span. No joints down the piers.
        g.beginPath()
        g.moveTo(-0.48, 0.52)
        g.lineTo(4.48, 0.52)
        g.lineTo(4.48, 1.44)
        for (let i = 4; i >= 0; i--) {
          g.lineTo(i + 0.38, 1.44)
          g.arc(i, 1.21, 0.38, 0, Math.PI, true)
          g.lineTo(i - 0.38, 1.44)
        }
        g.lineTo(-0.48, 1.44)
        g.closePath()
        paint(g, p.pale, p.ink, 0.034)
        for (let i = 0; i < 5; i++) {
          rect(g, i - 0.47, 1.21, 0.072, 0.21, p.b)
          shape(g, p.b, [i - 0.074, 0.68], [i + 0.074, 0.68], [i + 0.05, 0.82], [i - 0.05, 0.82])
        }
        rect(g, -0.5, 0.485, 5, 0.12, p.ink)
        rect(g, -0.5, 0.52, 5, 0.03, p.c)

        // The signal comes off just before the engine reaches it.
        const f = l.since(0.48) / l.T
        rect(g, 2.7, -1.13, 0.059, 1.62, p.ink)
        frame(g, 2.73, -1.04, -0.87 * kick(f, 0.11, 0.52), () => {
          rect(g, 0, -0.07, 0.45, 0.14, p.a, p.ink, 0.028)
          rect(g, 0.31, -0.07, 0.07, 0.14, p.pale)
        })
        dot(g, 2.73, -1.04, 0.085, p.c, p.ink)
        // One train per beat. The next engine noses out while the last carriage disappears.
        for (const d of [-1, 1]) frame(g, 2 + 2.5 * d, 0, 0, () => {
          round(g, 0.025, -0.81, 0.46, 1.29, 0.14)
          paint(g, p.b, p.ink, 0.047)
          round(g, 0.05, -0.66, 0.37, 1.14, 0.1)
          paint(g, p.ink)
          rect(g, 0.035, -0.91, 0.43, 0.12, p.pale, p.ink, 0.035)
        }, -d, 1)
        rail(l, rack, [-0.5, 0], [-0.26, 0])
        rail(l, rack, [4.26, 0], [4.5, 0])
        g.save()
        g.beginPath()
        g.rect(-0.26, -1.5, 4.52, 2)
        g.clip()
        const cab = -0.5 + 5 * l.tau / l.T
        for (const x of [cab - 5, cab, cab + 5]) {
          if (x < -1.41 || x > 5.1) continue
          for (let i = 0; i < 5; i++) {
            const s = (clock * 1.8 + i / 5) % 1
            g.globalAlpha = 1 - s ** 3
            dot(g, x + 0.68 - 1.23 * s, -0.62 - 0.59 * s, 0.04 + 0.18 * s, p.pale)
          }
          g.globalAlpha = 1
          coach(g, p, x - 0.1, 0, 0.56)
          round(g, x + 0.39, -0.14, 0.64, 0.43, 0.08)
          paint(g, p.ink)
          rect(g, x + 0.59, -0.55, 0.17, 0.46, p.ink)
          rect(g, x + 0.52, -0.58, 0.31, 0.095, p.a)
          rect(g, x - 0.77, 0.24, 1.88, 0.09, p.a)
          dot(g, x + 1.01, -0.03, 0.091, p.c, p.ink)
          const turn = x / 0.115
          const pin = x + 0.064 * Math.cos(turn)
          const height = 0.37 + 0.064 * Math.sin(turn)
          for (let i = -2; i <= 3; i++) frame(g, x + i * 0.29, 0.37, 0, () => wheel(g, p, turn))
          line(g, p.c, 0.04, [pin - 0.29, height], [pin + 0.87, height])
        }
        g.restore()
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
    rollers('the rack wheels', ({ g, pal }) => wheel(g, pal, 0)),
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
    contraption({
      name: 'the piste', on: ['RDRR', 'RRDRR'],
      make(_rng, on) {
        const x = on.indexOf('D') - 1
        const path = new Path().to(x, 0).hop(x + 0.91, 1, 0.55, 0.47)
        const land = path.t
        path.hop(x + 1.26, 1, 0.23, 0.09).to(...exitOf(on))
        return { path, s: { x, land } }
      },
      draw(l, { x, land }) {
        const { g, pal: p } = l
        rail(l, rack, [-0.5, 0], [x, 0])
        rail(l, rack, [x + 0.58, 1], [x + 1.5, 1])
        frame(g, x + 0.64, 1.19, wobble(l.since(land), 0.8) * 0.45, () => {
          line(g, p.ink, 0.035, [0, 0], [0, -0.82])
          shape(g, p.a, [0, -0.82], [-0.39, -0.71], [0, -0.58])
        })
        const t = l.since(land)
        if (t < 0.43) for (let i = 0; i < 6; i++) {
          dot(g, x + 0.91 + (i - 3) * t * 0.68, 1 - t * (2.4 + i % 3 - t * 9), 0.07 * (1 - t / 0.43), p.pale)
        }
      },
    }),
    shaft(rack, 'the gondola', -1, ({ g, pal }) => coach(g, pal, 0, 0, 0.37)),
    contraption({
      name: 'the parachute', on: ['DD', 'DDD', 'DDDD'],
      make(_rng, on) {
        const n = on.length - 1
        const path = new Path(0, -0.5).along((f) => {
          const s = f - 0.055 * Math.sin(2 * Math.PI * f)
          return [0.18 * Math.sin(2 * Math.PI * f) * Math.sin(Math.PI * f), n * s - 0.5]
        }, n * 0.54, n * 18)
        return { path, s: n }
      },
      draw(l, n) {
        const { g, pal: p } = l
        l.each(({ x, y }) => {
          const open = Math.min(0.88, (y + 0.5) / 0.82) * smooth(ramp01(y, n - 0.5, n - 0.83))
          frame(g, x, y, -x * 0.58, () => {
            for (const d of [-1, 1]) line(g, p.ink, 0.024, [d * 0.38, -0.41], [d * 0.15, 0.11])
            g.beginPath()
            g.arc(0, -0.41, 0.38, Math.PI, 2 * Math.PI)
            g.closePath()
            paint(g, p.a, p.ink)
            curve(g, [[-0.14, -0.41], [0, -0.78], [0.14, -0.41]])
            paint(g, p.pale)
          }, open)
        })
      },
    }),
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
    { w: 2, h: 1, draw(g, p) { shape(g, p.pale, [0.04, 1], [1.07, 0.81], [1.98, 1]); for (let i = 0; i < 4; i++) fir(g, p, 0.26 + i * 0.47, 0.98, 0.7 + (i % 2) * 0.24) } },
    { w: 1, h: 1, draw(g, p) {
      around(g, 0.5, 0.5, 8, 0, (i) => { oval(g, 0.2, 0, i % 2 ? 0.22 : 0.16, 0.07); paint(g, p.pale, p.ink, 0.02) })
      dot(g, 0.5, 0.5, 0.105, p.c, p.ink)
    } },
  ],
}
