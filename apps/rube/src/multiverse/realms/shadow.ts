import { H, W } from '../atlas'
import { person, stride } from '../figures'
import { curve, flat, frame, kick, line, oval, paint, rect, sliver, type G, type Pal, type Realm } from '../kit'
import { bank, course, dot, ferry, hand, rowOf, shaft, shape, slalom, step, stripe, track, wash, type Pen } from '../rides'
import { swing } from '../works'

// Cut from one sheet of black paper. Every eye, rib and light is a hole in it.
const wire: Pen = (g, p) => {
  stripe(g, p.ink, 0.52)
  stripe(g, p.a, 0.38)
  stripe(g, p.ink, 0.048)
}
function bat(g: G, p: Pal, x: number, y: number, t: number): void {
  frame(g, x, y, 0, () => {
    for (const d of [-1, 1]) frame(g, 0, 0, 0, () => {
      const w = -0.43 + 0.38 * Math.sin(t * 6)
      g.beginPath()
      g.moveTo(0.14, 0)
      g.quadraticCurveTo(0.6, w - 0.53, 1.36, w)
      g.quadraticCurveTo(0.98, w - 0.01, 0.93, w + 0.31)
      g.quadraticCurveTo(0.66, w + 0.21, 0.57, w + 0.57)
      g.quadraticCurveTo(0.33, w + 0.41, 0.08, 0.33)
      paint(g, p.ink)
      shape(g, p.ink, [0.04, -0.22], [0.24, -0.62], [0.31, -0.05])
    }, d, 1)
    oval(g, 0, 0, 0.33, 0.42)
    paint(g, p.ink)
    for (const d of [-1, 1]) dot(g, d * 0.15, -0.245, 0.043, p.pale)
  })
}
function turret(g: G, p: Pal, x: number, y: number, w: number, h: number, t: number): void {
  rect(g, x - w / 2, y - h, w, h, p.ink)
  shape(g, p.ink, [x - w * 0.68, y - h], [x, y - h - w], [x + w * 0.68, y - h])
  for (let i = 0; i < 3; i++) rect(g, x - 0.055, y - h + h * (0.12 + 0.28 * i), 0.11, h * 0.16, Math.sin(i + t) > 0 ? p.c : p.a)
}

export const shadow: Realm = {
  id: 'shadow', school: 'Paper shadow theatre',
  names: [['Lantern', 'Moonlit', 'Velvet', 'Lone', 'Scarlet'], ['Pageant', 'Castle', 'Theatre', 'Flight', 'Parade']],
  pals: [
    { ground: '#bd3633', ink: '#23121e', a: '#8d2430', b: '#ee5835', c: '#ffad55', pale: '#fff1b6' },
    { ground: '#903851', ink: '#200e21', a: '#692041', b: '#ce3b57', c: '#ff8b69', pale: '#fff1df' },
    { ground: '#d96928', ink: '#291320', a: '#963725', b: '#ea762a', c: '#ffbf48', pale: '#fff4b9' },
  ],
  ring: { fill: '#23121e', ink: '#ffb34e', lw: 0.028, bead: '#ffb34e', n: 9 },
  ball: (g, b, p) => flat(g, b, p.pale, 0.03, sliver('#fff2b2')),
  track: track(wire),
  ground(g, p, rng) {
    g.fillStyle = wash(g, 0, 6, p.a, p.b, p.c, p.pale)
    g.fillRect(0, 0, W, H)
    dot(g, 5.9, 2.7, 1.68, p.pale)
    for (let i = 0; i < 3; i++) {
      const y = 4 + i * 1.08
      curve(g, [[-1, y], [1, y - rng.next()], [4, y + rng.next()], [7, y - rng.next()], [10, y], [10, 8], [-1, 8]], true)
      paint(g, [p.b, p.a, p.ink][i])
    }
    for (const d of [-1, 1]) frame(g, d > 0 ? 0 : W, 0, 0, () => {
      for (let i = 0; i < 5; i++) {
        const w = 2.6 - i * 0.54
        g.beginPath()
        g.moveTo(0, 0)
        g.lineTo(w, 0)
        g.bezierCurveTo(w, 1.8, 0.31, 2.9, 0.24, 3.85)
        g.lineTo(0.73, 7)
        g.lineTo(0, 7)
        paint(g, i % 2 ? p.a : p.ink)
      }
    }, d, 1)
  },
  kit: [
    ferry(wire, { name: 'the night courier', on: 'RRRRRR', top: -2, bottom: 0,
      from: 0.86, to: 3.14, via: [[1.42, -1.3], [2.32, -1.32]],
      draw({ g, pal: p, clock }, { x, y }) {
        rect(g, 0.12, -2.46, 3.76, 0.08, p.ink)
        for (const a of [0.1, 3.9]) dot(g, a, -2.4, 0.075, p.c, p.ink)
        for (const d of [-1, 1]) line(g, p.ink, 0.026, [x + d * 0.21, y], [x + d * 0.52, -2.46])
        bat(g, p, x, y, clock)
      },
    }),
    ferry(wire, { name: 'the stilt walker', on: 'RRRRRR', top: -2, bottom: 0,
      from: 0.54, to: 3.56, via: [[1.3, -0.21], [2, 0], [2.7, -0.21]],
      draw({ g, pal: p }, { x, y, back }) {
        line(g, p.ink, 0.071, [-0.48, 0.44], [4.48, 0.44])
        const feet = stride(x - 0.36, 0.44, x * 0.74, 0.61)

        person(g, { h: 2.04, skin: p.ink, limb: 0.072, head: 0.22 }, {
          hip: [x - 0.52, y - 0.53], lean: -0.12, hands: [[x - 0.13, y + 0.14], [x + 0.12, y + 0.14]], feet,
        }, (neck, [a, b]) => {
          line(g, p.ink, 0.084, neck, [a, b])
          shape(g, p.ink, [a - 0.28, b], [a - 0.03, b - 0.46], [a + 0.26, b])
          dot(g, a + (back ? -0.08 : 0.08), b + 0.06, 0.034, p.c)
        })
        line(g, p.ink, 0.068, [x - 0.29, y + 0.2], [x + 0.28, y + 0.2])
      },
    }),
    course(wire, { name: 'the ramparts', on: 'RRDRRR', top: -2, bottom: 1, via: [[0, 0], [0.51, -1.24], [1.58, -0.22], [2.38, 0.97]],
      behind({ g, pal: p, clock }) {
        for (let i = 0; i < 5; i++) turret(g, p, i * 0.76, 1.4, 0.65, 2.18 + Math.cos(i * 3) * 0.76, clock + i)
        rect(g, -0.36, 0.74, 3.76, 0.66, p.ink)
      },
    }),
    swing(hand(0.052), { name: 'the acrobat', seat(g, h, _l, a) {
      line(g, h.ink, 0.048, [0, 0], [0, 1.43])
      frame(g, 0, 2.3, a, () => {
        dot(g, 0, 0, 0.32, h.ink)
        for (const d of [-1, 1]) line(g, h.ink, 0.078, [0, 0], [d * 0.36, -0.46], [Math.sin(a) * 0.87, -Math.cos(a) * 0.87])
      })
    } }),
    rowOf(wire, 'the footlights', (l, at) => {
      for (let i = 0; i < l.n; i++) {
        const s = kick(l.since(at(i) - 0.2), 0.19, 0.97)
        shape(l.g, l.pal.pale + '99', [i - 0.34, -1.35 * s], [i, 0.1], [i + 0.34, -1.35 * s])
        dot(l.g, i, 0.31, 0.125, s > 0.4 ? l.pal.pale : l.pal.b, l.pal.ink)
      }
    }, true),
    rowOf(wire, 'the watching eyes', (l, at) => {
      for (let i = 0; i < l.n; i++) for (const d of [-1, 1]) {
        dot(l.g, i + d * 0.14, -0.28, 0.135, l.pal.ink)
        dot(l.g, i + d * 0.14 + (l.since(at(i)) < 0.65 ? 0.04 : -0.04), -0.28, 0.044, l.pal.pale)
      }
    }),
    step(wire, 'the puppet', -1, ({ g, pal }, x, y) => { line(g, pal.ink, 0.027, [x, -1.46], [x, y]); dot(g, x, y, 0.35, pal.ink) }),
    step(wire, 'the trapdoor', 1, ({ g, pal }, x, y) => rect(g, x - 0.4, y + 0.19, 0.8, 0.11, pal.ink)),
    bank(wire, 'the lapping flames', -1, ({ g, pal, clock }, x, y) => {
      for (const d of [-1, 1]) shape(g, pal.c, [x, y + 0.22], [x + 0.3 * d, y - 0.47 + 0.17 * Math.sin(clock * 8 + d)], [x + 0.44 * d, y + 0.22])
    }),
    bank(wire, 'the rook', 1, ({ g, pal, clock }, x, y) => turret(g, pal, x, y + 0.72, 0.51, 0.88, clock)),
    shaft(wire, 'the flying fox', -1, ({ g, pal, clock }) => frame(g, 0, 0, 0, () => bat(g, pal, 0, 0, clock), 0.34)),
    shaft(wire, 'the eclipse', 1, ({ g, pal }, f) => { dot(g, 0, 0, 0.36, pal.pale); dot(g, (f - 0.5) * 0.22, 0, 0.31, pal.ink) }),
    slalom(wire, 'the catwalk', -1, ({ g, pal, clock }, x, y) => { oval(g, x, y, 0.12, 0.045, Math.sin(clock)); paint(g, pal.pale, pal.ink) }),
    slalom(wire, 'the falling stars', 1, ({ g, pal, clock }, x, y) => dot(g, x, y, 0.1 + 0.05 * Math.sin(clock * 4 + y), pal.pale, pal.ink)),
  ],
  props: [
    { w: 1, h: 2, max: 1, draw(g, p) {
      for (let i = 0; i < 6; i++) shape(g, p.ink, [0.05, 1.8 - i * 0.18], [0.5, 0.96 - i * 0.17], [0.94, 1.8 - i * 0.18])
      rect(g, 0.44, 1.72, 0.12, 0.24, p.ink)
    }, live(g, p, t) {
      if (Math.sin(t * 1.46) < 0.95) for (const d of [-1, 1]) dot(g, 0.5 + d * 0.117, 1.4, 0.043, p.c)
    } },
    { w: 2, h: 1, max: 1, draw(g, p) {
      for (let i = 0; i < 10; i++) { rect(g, 0.22 + i * 0.17, 0.4, 0.04, 0.49, p.ink); dot(g, 0.24 + i * 0.17, 0.36, 0.063, p.ink) }
      rect(g, 0.1, 0.54, 1.8, 0.06, p.ink)
    } },
    { w: 1, h: 1, draw(g, p) {
      for (const d of [-1, 1]) shape(g, p.ink, [0.51, 0.36], [0.5 + d * 0.39, 0.06], [0.5 + d * 0.31, 0.58])
      dot(g, 0.5, 0.57, 0.37, p.ink)
      for (const d of [-1, 1]) { oval(g, 0.5 + d * 0.15, 0.51, 0.094, 0.043, -0.36 * d); paint(g, p.c) }
    } },
    { w: 2, h: 2, max: 1, of: 'ramparts', draw(g, p) { for (let i = 0; i < 3; i++) turret(g, p, 0.42 + i * 0.58, 1.85, 0.55, 0.78 + 0.49 * (i % 2), i) } },
    { w: 2, h: 1, of: 'night courier', draw() {}, live(g, p, t) { frame(g, 1, 0.65, 0, () => bat(g, p, 0, 0, t), 0.49) } },
    { w: 1, h: 1, draw(g, p) { dot(g, 0.5, 0.5, 0.38, p.ink); dot(g, 0.6, 0.42, 0.29, p.c) } },
  ],
}
