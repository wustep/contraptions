import { bell } from '../../pieces/workshop/bell'
import { plunger } from '../../pieces/workshop/plunger'
import { H, W } from '../atlas'
import { star } from '../figures'
import { Path, contraption, curve, disc, frame, glass, kick, line, oval, paint, ramp01, rect, round, say, sliver, smooth, TAU, wobble, type G, type Pal, type Pt, type Realm } from '../kit'
import { bank, course, dot, ferry, hand, loan, rail, rowOf, shaft, shape, slalom, stage, step, stripe, track, type Pen } from '../rides'
import { cableway } from '../works'

const charts = [
  { ground: '#b5d5c6', ink: '#273a48', a: '#cc4935', b: '#256285', c: '#f5b644', pale: '#fff2d6' },
  { ground: '#e1cdb0', ink: '#533832', a: '#bc372f', b: '#37797d', c: '#efa447', pale: '#fff7e9' },
  { ground: '#bad1df', ink: '#2f3555', a: '#d4565c', b: '#374f83', c: '#e7a552', pale: '#fff4d3' },
]
const route: Pen = (g, p) => {
  stripe(g, p.ink, 0.34)
  stripe(g, p.pale, 0.298)
  stripe(g, p.a, 0.04, 0.14, 0.13)
}
function letter(g: G, p: Pal, x: number, y: number, a: number): void {
  frame(g, x, y, a, () => {
    rect(g, -0.4, -0.25, 0.8, 0.5, p.pale, p.ink, 0.035)
    for (const d of [-1, 1]) line(g, p.b, 0.016, [d * 0.4, 0.23], [0, -0.09])
    line(g, p.ink, 0.024, [-0.4, -0.24], [0, 0.071], [0.4, -0.24])
    dot(g, 0, 0.071, 0.061, p.a)
  })
}
function postmark(g: G, p: Pal, x: number, y: number, flip: 1 | -1 = 1): void {
  frame(g, x, y, -0.24 * flip, () => {
    for (const r of [0.31, 0.42]) { disc(g, 0, 0, r); paint(g, null, p.ink, 0.019) }
    for (const d of [-1, 1]) line(g, p.ink, 0.022, [-0.36, d * 0.11], [0.36, d * 0.11])
    say(g, '12 VII', 0, 0, 0.149, 'bold $ monospace', p.ink, flip)
    star(g, 0, -0.21, 0.037, 0.084, 5)
    paint(g, p.ink)
  })
}
function balloon(g: G, p: Pal, x: number, y: number, r: number): void {
  frame(g, x, y, 0, () => {
    for (const d of [-1, 1]) line(g, p.ink, 0.034, [d * 0.58, -1.03], [d * 0.29, 0.19])
    for (let i = 0; i < 4; i++) {
      oval(g, 0, -1.41, 0.89 - i * 0.26, 0.96)
      paint(g, i % 2 ? p.pale : p.a, p.ink, 0.026)
    }
    rect(g, -0.34, -0.11, 0.68, 0.44, p.c, p.ink)
    rect(g, -0.36, 0.14, 0.72, 0.07, p.ink)
  }, r)
}

export const post: Realm = {
  id: 'post', school: 'Postal ephemera',
  names: [['Overnight', 'Royal', 'Island', 'Coastal', 'Express'], ['Dispatch', 'Mail', 'Route', 'Packet', 'Delivery']],
  pals: charts, glaze: 'paper', glazeAlpha: 0.55,
  ring: { fill: '#fff2d6', ink: '#273a48', lw: 0.044, bead: '#cc4935', n: 18 },
  ball: (g, b, p) => glass(g, b, p.ink, 0.02, sliver('#fff6ce')),
  track: track(route),
  ground(g, p, rng) {
    rect(g, 0, 0, W, H, p.ground)
    for (let i = 0; i < 7; i++) {
      const x = rng.range(-0.6, 9.6)
      const y = rng.range(-0.2, 7.2)
      const r = rng.range(0.56, 2.05)
      const shore = Array.from({ length: 45 }, (_, i): Pt => {
        const a = i * TAU / 45
        const h = rng.range(0.82, 1.24) + 0.31 * Math.sin(5 * a)
        return [h * Math.cos(a), h * Math.sin(a)]
      })
      for (const k of [1.055, 1, 0.71, 0.46]) frame(g, x, y, 0, () => {
        curve(g, shore, true)
        paint(g, k === 1 ? p.pale : null, k === 1 ? p.b : p.b + '59', (k === 1 ? 0.016 : 0.009) / r)
      }, r * k, r * k * 0.76)
    }
    for (let i = 0; i <= 9; i += 2) {
      line(g, p.b + '54', 0.014, [i, 0], [i, H])
      line(g, p.b + '54', 0.014, [0, i], [W, i])
    }
    for (let i = 0; i < 11; i++) {
      const x = rng.next() * W
      const y = rng.next() * H
      dot(g, x, y, 0.037, p.a)
      say(g, rng.pick(['N', 'E', 'S', 'W']) + rng.int(1, 80) + '°', x + 0.24, y, 0.124, 'italic $ serif', p.b)
    }
  },
  kit: [
    contraption({
      name: 'the mail plane', on: ['RRRRRR'], big: true, firm: true,
      clear: (on) => stage(on, -2, 1),
      make() {
        const path = new Path().to(0.84, 0, 2)
        const pickup = path.t
        path.along((f) => [0.84 + 2.19 * f * f * (2 - f), -1.08 * smooth(f)], 1, 36)
        path.hop(3.95, 0, 0.46, 0.27).to(4.5, 0)
        return { path, s: pickup }
      },
      draw(l, pickup) {
        const { g, pal: p, clock } = l
        rail(l, route, [-0.5, 0], [0.84, 0])
        rail(l, route, [3.95, 0], [4.5, 0])
        const t = l.since(pickup)
        // The envelope carries on under its own momentum as the plane banks away.
        const cargo = l.at(pickup + Math.min(t, 1.46))
        const back = ramp01(t, 1, 2)
        const x = back ? 3.03 - 2.19 * smooth(back) + 0.35 * Math.sin(TAU * back) * (1 - back ** 4) : cargo.x
        const y = back ? -1.08 * (1 - smooth(back)) : cargo.y
        const face = Math.cos(Math.PI * (smooth(ramp01(t, 1.03, 1.29)) + smooth(ramp01(t, 1.69, 1.96))))
        const length = 0.57 - 0.46 * Math.sin(Math.PI * back)
        line(g, p.ink, 0.028, [x, y - 0.65], [x, y - 0.81 + length])
        // The wings come broadside through the turn, even when the fuselage is end on.
        frame(g, x, y - 0.82, -0.22 * Math.sin(Math.PI * t) * face, () => {
          const spread = 1 - face * face
          if (spread > 0) for (const d of [-1, 1]) {
            round(g, -1.05 * spread, d * 0.42 - 0.14, 2.1 * spread, 0.136, 0.064)
            paint(g, p.c, p.ink)
          }
          g.save()
          g.scale(face, 1)
          g.translate(0.23, 0)
          shape(g, p.a, [-1.34, 0], [-1.32, -0.59], [-1.01, -0.56], [-0.76, 0])
          line(g, p.pale, 0.07, [-1.28, -0.26], [-1.03, -0.26])
          curve(g, [[-1.38, 0.01], [0.59, -0.3], [0.88, -0.18], [0.81, 0.21], [0.13, 0.31]], true)
          paint(g, p.a, p.ink)
          dot(g, 0, 0, 0.266, p.pale, p.ink)
          for (const d of [-1, 1]) {
            line(g, p.ink, 0.049, [d * 0.45, -0.53], [d * 0.36, 0.32])
            round(g, -0.81, d * 0.42 - 0.14, 1.53, 0.136, 0.064)
            paint(g, p.c, p.ink)
          }
          rect(g, 0.71, -0.25, 0.21, 0.49, p.b, p.ink)
          oval(g, 0.98, 0, 0.062, 0.12 + 0.56 * Math.abs(Math.cos(clock * 15)))
          paint(g, p.ink)
          g.restore()
          if (spread > 0) {
            dot(g, 0.97 * face, 0, spread * 0.27, p.a, p.ink)
            frame(g, 0.97 * face, 0, clock * 15, () => {
              oval(g, 0, 0, 0.067, 0.68)
              paint(g, p.ink)
              dot(g, 0, 0, 0.089, p.c)
            }, spread)
          }
        }, 0.86)
        if (t < 1.46) letter(g, p, cargo.x, cargo.y, 0.19 * Math.sin(TAU * t))
        // Feed the next envelope along the approach with its own ball.
        if (t > l.T - pickup) {
          const age = pickup + t - l.T
          const pos = l.at(age)
          frame(g, pos.x, 0, 0, () => letter(g, p, 0, 0, 0.19 * wobble(age, pickup, 1.2)), smooth(ramp01(age, 0, 0.27)))
        }
        const hit = l.since(pickup + 1.46)
        round(g, 3.47, 0.16, 0.96, 1.15, 0.13)
        paint(g, p.a, p.ink, 0.034)
        rect(g, 3.56, 0.33, 0.78, 0.126, p.ink)
        frame(g, 3.95, 0.86, -0.12, () => letter(g, p, 0, 0, 0), 0.62)
        if (hit < 0.31) {
          g.save()
          g.beginPath()
          g.rect(3.51, -0.29, 0.88, 0.71)
          g.clip()
          letter(g, p, 3.95, 0.7 * smooth(hit / 0.31), 0)
          g.restore()
        }
        frame(g, 3.49, 0.22, -0.31 * kick(hit, 0.09, 0.45), () => rect(g, 0, -0.042, 0.92, 0.082, p.b, p.ink))
      },
    }),
    ferry(route, { name: 'the balloon post', on: 'RRRRR', top: -3, bottom: 0, from: 0.34, to: 2.66, via: [[1.56, -0.97]],
      draw({ g, pal: p }, { x, y }) { balloon(g, p, x, y, 0.91) },
    }),
    cableway(hand(0.045), { name: 'the dispatch wire', cup(g, _h, l) { frame(g, 0, 0.18, 0, () => letter(g, l.pal, 0, 0, 0), 0.72) } }),
    course(route, { name: 'the cancellation press', on: 'RRRRR', top: -2, bottom: 0,
      behind(l) {
        const { g, pal: p } = l
        for (let i = 0; i < 3; i++) {
          const t = l.since((i + 0.5) / 2.1 - 0.2)
          const y = -1.26 + kick(t, 0.2, 0.74) * 0.94
          rect(g, i - 0.17, -2.06, 0.34, y + 2.06, p.a, p.ink)
          rect(g, i - 0.43, y - 0.17, 0.86, 0.18, p.ink)
          dot(g, i, -2.04, 0.24, p.a, p.ink)
          if (t >= 0.2) {
            g.save()
            g.globalAlpha *= 1 - smooth(ramp01(t, 0.71, 1.28))
            postmark(g, p, i, -0.47, l.flip)
            g.restore()
          }
        }
      },
    }),
    loan(charts[0], bell, { exit: [1, 0], from: 0.2, leans: [[0, -1]] }),
    loan(charts[0], plunger, { exit: [3, 0], from: 0.9, rate: 1.1 }),
    rowOf(route, 'the sorting slots', (l, at) => {
      for (let i = 0; i < l.n; i++) letter(l.g, l.pal, i, -0.59 - 0.54 * kick(l.since(at(i)), 0.19, 1), 0)
    }, true),
    rowOf(route, 'the waypoints', (l, at) => {
      for (let i = 0; i < l.n; i++) dot(l.g, i, 0, 0.14, l.since(at(i)) < 0.4 ? l.pal.a : l.pal.b)
    }),
    step(route, 'the outgoing mail', -1, ({ g, pal }, x, y) => letter(g, pal, x, y, 0)),
    step(route, 'the incoming parcel', 1, ({ g, pal: p }, x, y) => { rect(g, x - 0.35, y - 0.26, 0.7, 0.52, p.c, p.ink); rect(g, x - 0.06, y - 0.26, 0.12, 0.52, p.a) }),
    bank(route, 'the seal', -1, ({ g, pal, flip, clock }, x, y) => frame(g, x, y, Math.sin(clock) * 0.3, () => postmark(g, pal, 0, 0, flip))),
    bank(route, 'the propeller', 1, ({ g, pal: p, clock }, x, y) => { oval(g, x, y, 0.44, 0.09, clock * 7); paint(g, p.b, p.ink) }),
    shaft(route, 'the mail chute', 1, ({ g, pal }) => letter(g, pal, 0, 0, 0)),
    shaft(route, 'the pilot balloon', -1, ({ g, pal }) => balloon(g, pal, 0, 0, 0.47), 1.15),
    slalom(route, 'the wind vanes', -1, ({ g, pal: p, clock }, x, y) => frame(g, x, y, clock, () => shape(g, p.a, [-0.13, 0.1], [0, -0.18], [0.13, 0.1]))),
  ],
  props: [
    { w: 1, h: 2, max: 1, of: 'mail plane', draw(g, p) {
      rect(g, 0.42, 0.8, 0.16, 1, p.ink)
      round(g, 0.08, 0.39, 0.84, 0.79, 0.17)
      paint(g, p.a, p.ink)
      rect(g, 0.21, 0.61, 0.58, 0.1, p.ink)
      rect(g, 0.36, 0.84, 0.28, 0.2, p.pale)
      rect(g, 0.26, 1.8, 0.48, 0.08, p.ink)
    } },
    { w: 2, h: 1, max: 1, draw(g, p) {
      frame(g, 1, 0.5, -0.15, () => {
        rect(g, -0.91, -0.27, 1.82, 0.54, p.pale, p.b, 0.028)
        say(g, 'PAR AVION', 0, 0.02, 0.262, 'bold $ monospace', p.b)
      })
    } },
    { w: 1, h: 1, draw(g, p, rng) {
      frame(g, 0.5, 0.5, rng.range(-0.17, 0.17), () => {
        rect(g, -0.34, -0.41, 0.68, 0.82, p.pale)
        g.setLineDash([0.049, 0.04])
        rect(g, -0.34, -0.41, 0.68, 0.82, null, p.ink, 0.026)
        rect(g, -0.28, -0.34, 0.56, 0.68, p.a)
        star(g, 0, -0.08, 0.091, 0.224, 5)
        paint(g, p.pale)
        say(g, '25', 0, 0.22, 0.21, 'bold $ serif', p.pale)
      })
    } },
    { w: 2, h: 2, max: 1, bare: true, draw(g, p) {
      dot(g, 1, 1, 0.68, p.pale, p.ink)
      star(g, 1, 1, 0.26, 0.66, 8)
      paint(g, p.b, p.ink, 0.016)
      for (let i = 0; i < 4; i++) say(g, 'ESWN'[i], 1 + 0.82 * Math.cos(i * TAU / 4), 1 + 0.82 * Math.sin(i * TAU / 4), 0.2, 'bold $ serif', p.ink)
    }, live(g, p, t) { frame(g, 1, 1, 0.32 + Math.sin(t * 2) * 0.141, () => { shape(g, p.a, [0, -0.63], [-0.1, 0.3], [0.1, 0.3]); dot(g, 0, 0, 0.083, p.c, p.ink) }) } },
    { w: 2, h: 1, max: 1, draw(g, p) {
      frame(g, 0.73, 0.53, -0.12, () => letter(g, p, 0, 0, 0), 1.53)
      postmark(g, p, 1.46, 0.46)
    } },
    { w: 1, h: 1, bare: true, draw(g, p) { postmark(g, p, 0.5, 0.5) } },
  ],
}
