import { H, W } from '../atlas'
import { curve, flat, frame, kick, line, oval, paint, rect, round, type G, type Pal, type Realm } from '../kit'
import { around, bank, course, dot, ferry, rollers, rowOf, shaft, slalom, step, stripe, track, type Pen } from '../rides'

const seam: Pen = (g, p) => {
  stripe(g, p.ink, 0.49)
  stripe(g, p.pale, 0.42)
  stripe(g, p.a, 0.17)
  stripe(g, p.pale, 0.055, 0.1, 0.1)
}
function button(g: G, p: Pal, x: number, y: number, r: number, a: number, fill = p.a): void {
  frame(g, x, y, a, () => {
    dot(g, 0.055, 0.09, 1, '#45251a48')
    dot(g, 0, 0, 1, fill, p.ink, 0.075)
    dot(g, 0, 0, 0.79, fill, p.pale, 0.055)
    around(g, 0, 0, 4, 0, () => {
      dot(g, 0, 0.39, 0.132, p.ink)
      line(g, p.pale, 0.097, [0, 0.39], [0, 0])
    })
  }, r)
}
function cross(g: G, x: number, y: number, c: string, r = 0.06): void {
  for (const d of [-1, 1]) {
    line(g, c, r * 0.85, [x - r, y + d * r], [x + r, y - d * r])
    line(g, '#ffffff50', r * 0.19, [x - r, y + d * r], [x + r, y - d * r])
  }
}
function spool(g: G, p: Pal, x: number, y: number, c: string): void {
  rect(g, x - 0.33, y - 0.44, 0.66, 0.88, c, p.ink)
  for (let i = 0; i < 14; i++) line(g, p.pale, 0.015, [x - 0.32, y - 0.38 + i * 0.055], [x + 0.32, y - 0.32 + i * 0.055])
  for (const d of [-1, 1]) rect(g, x - 0.41, y + d * 0.43 - 0.04, 0.82, 0.08, p.c, p.ink, 0.027)
}

export const stitch: Realm = {
  id: 'stitch', school: 'Counted thread',
  names: [['Scarlet', 'Linen', 'Silken', 'Sunday', 'Satin'], ['Sampler', 'Patchwork', 'Bobbin', 'Hem', 'Needle']],
  pals: [
    { ground: '#e5ccb1', ink: '#5e3234', a: '#b82640', b: '#226960', c: '#df9f34', pale: '#fff4da' },
    { ground: '#ccd3bc', ink: '#2b4447', a: '#cf5639', b: '#397674', c: '#f3be58', pale: '#fffaed' },
    { ground: '#e4bebe', ink: '#56293c', a: '#97395f', b: '#423f73', c: '#cb792c', pale: '#fffada' },
  ],
  glaze: 'canvas', glazeAlpha: 0.25,
  ring: { fill: '#a4273c', ink: '#4f2f33', lw: 0.037, bead: '#fff1ce', n: 22 },
  ball(g, b, p) { flat(g, b, p.ink, 0.024, (h, r) => { for (let i = -1; i <= 1; i++) cross(h, r * 0.44 * i, 0.04, p.pale, r * 0.12) }) },
  track: track(seam),
  ground(g, p, rng) {
    rect(g, 0, 0, W, H, p.ground)
    for (let x = 0; x < W; x += 0.052) rect(g, x, 0, 0.025, H, p.pale + '62')
    for (let y = 0; y < H; y += 0.052) rect(g, 0, y, W, 0.018, p.ink + '29')
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      if (rng.bool(0.31)) rect(g, i, j, 1, 1, p.b + '18')
      for (const d of [-1, 1]) cross(g, i + 0.5 + d * 0.08, j + 0.5, p.ink + '48', 0.048)
    }
    for (const y of [0.26, H - 0.26]) for (let i = 0; i < 50; i++) cross(g, i * 0.18, y, i % 3 ? p.a : p.b)
  },
  kit: [
    ferry(seam, { name: 'the flying shuttle', on: 'RRRRR', top: -1, bottom: 1, from: 0.22, to: 2.78,
      draw({ g, pal: p }, { x, f }) {
        for (const y of [-1.31, 1.14]) rect(g, -0.38, y, 3.76, 0.18, p.c, p.ink)
        for (let i = 0; i < 21; i++) {
          const u = i * 0.17 - 0.2
          line(g, i % 2 ? p.a : p.b, 0.049, [u, -1.2], [u + Math.sin(f * 6.28 + i * Math.PI) * 0.06, 0], [u, 1.2])
          for (let j = 0; j < 5; j++) rect(g, u - 0.09, 0.51 + j * 0.12, 0.17, 0.1, (i + j) % 2 ? p.a : p.pale)
        }
        curve(g, [[x - 0.69, 0], [x, -0.32], [x + 0.69, 0], [x, 0.32]], true)
        paint(g, p.c, p.ink, 0.046)
        dot(g, x, 0, 0.24, p.pale, p.ink)
      },
    }),
    course(seam, { name: 'the skein', on: 'RRRRRR', top: -2, bottom: 0,
      via: [[0, 0], [1.24, -1.64], [0.36, -1.74], [0.47, -0.57], [2.16, -0.06], [3.45, -1.86], [2.36, -1.82], [2.64, -0.52], [4, 0]],
      behind({ g, pal: p, clock }) { for (const x of [0.78, 2.91]) button(g, p, x, -1.2, 1.03, clock * 0.64, x > 1 ? p.b : p.c) },
    }),
    course(seam, { name: 'the sewing machine', on: 'RRRRR', top: -2, bottom: 0,
      behind({ g, pal: p, clock }) {
        round(g, 1.88, -1.83, 1.1, 2.15, 0.23)
        paint(g, p.b, p.ink, 0.07)
        round(g, -0.26, -1.98, 3.32, 0.92, 0.35)
        paint(g, p.b, p.ink, 0.07)
        for (let i = 0; i < 8; i++) cross(g, 0.5 + i * 0.18, -1.5, p.c)
        button(g, p, 2.6, -1.48, 0.72, clock * 7)
        rect(g, 0, -1.22, 0.12, 0.81 + Math.sin(clock * 14) * 0.23, p.ink)
        line(g, p.a, 0.025, [0.15, -1.57], [-0.08, -0.36 + Math.sin(clock * 14) * 0.23], [0, 0])
      },
    }),
    ferry(seam, { name: 'the shears', on: 'RRURR', top: -1, bottom: 0,
      draw({ g, pal: p }, { x, y }) {
        // One blade is the rail. The other opens for the button and snips the thread behind it.
        const a = Math.atan2(-1, 2)
        for (const angle of [a, a + 0.42 * Math.sin(x * Math.PI / 2)]) frame(g, 0.62, -0.11, angle, () => {
          oval(g, -0.68, 0, 0.34, 0.16)
          paint(g, null, p.a, 0.1)
          line(g, p.ink, 0.095, [-0.34, 0], [1.89, 0])
          line(g, p.pale, 0.034, [0, -0.025], [1.89, -0.025])
        })
        button(g, p, 0.62, -0.11, 0.13, a)
        button(g, p, x, y, 0.29, x * 4, p.c)
      },
    }),
    rollers('the button box', ({ g, pal: p }, i) => button(g, p, 0, 0, 0.125, 0, i % 2 ? p.a : p.b)),
    rowOf(seam, 'the pins', (l, at) => {
      for (let i = 0; i < l.n * 3; i++) {
        const x = i / 3 - 0.33
        const y = -0.86 - 0.41 * kick(l.since(at(x)), 0.1, 0.65)
        line(l.g, l.pal.ink, 0.026, [x, -0.26], [x, y])
        dot(l.g, x, y, 0.109, i % 2 ? l.pal.b : l.pal.a, l.pal.ink)
      }
    }, true),
    rowOf(seam, 'the running stitch', (l, at) => {
      for (let i = 0; i < l.n * 5; i++) { const x = i / 5 - 0.4; cross(l.g, x, 0.34, l.since(at(x)) < 0.7 ? l.pal.a : l.pal.b) }
    }),
    step(seam, 'the bobbin', -1, ({ g, pal: p }, x, y) => spool(g, p, x, y, p.b)),
    step(seam, 'the loose button', 1, ({ g, pal }, x, y, f) => button(g, pal, x, y, 0.41, f * 3.14)),
    bank(seam, 'the thimble', 1, ({ g, pal, clock }, x, y) => button(g, pal, x - 0.23, y + 0.32, 0.23, clock)),
    bank(seam, 'the winder', -1, ({ g, pal, clock }, x, y) => button(g, pal, x + 0.22, y + 0.28, 0.24, -clock * 3, pal.b)),
    shaft(seam, 'the needle eye', -1, ({ g, pal: p }) => { oval(g, 0, 0, 0.27, 0.43); paint(g, p.pale, p.ink, 0.046) }),
    slalom(seam, 'the backstitch', -1, ({ g, pal, clock }, x, y) => button(g, pal, x, y, 0.18, clock)),
    slalom(seam, 'the cross stitch', 1, ({ g, pal, clock }, x, y) => frame(g, x, y, clock, () => cross(g, 0, 0, pal.a, 0.11))),
  ],
  props: [
    { w: 1, h: 2, max: 1, draw(g, p) {
      frame(g, 0.45, 1, 0.28, () => {
        oval(g, 0, 0, 0.068, 0.86)
        paint(g, p.pale, p.ink, 0.024)
        oval(g, 0, -0.61, 0.02, 0.12)
        paint(g, p.ink)
      })
      curve(g, [[0.1, 0.3], [0.62, 0.42], [0.96, 0.7], [0.63, 1.13], [0.88, 1.61]])
      paint(g, null, p.a, 0.031)
    } },
    { w: 2, h: 1, max: 1, draw(g, p) {
      for (let i = 0; i < 10; i++) for (const d of [-1, 1]) cross(g, 0.19 + i * 0.18, 0.5 + d * (0.1 + (i % 3 === 1 ? 0.18 : 0)), d > 0 ? p.b : p.a)
    } },
    { w: 1, h: 1, draw(g, p) {
      const heart = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000']
      heart.forEach((s, j) => [...s].forEach((c, i) => { if (c === '1') cross(g, 0.14 + i * 0.12, 0.2 + j * 0.12, p.a, 0.048) }))
    } },
    { w: 2, h: 2, max: 1, draw(g, p) {
      frame(g, 1, 1, 0.09, () => {
        rect(g, -0.8, -0.8, 1.6, 1.6, p.b)
        for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) rect(g, -0.8 + 0.2 * i, -0.8 + 0.2 * j, 0.2, 0.2, p.pale + '40')
        g.setLineDash([0.09, 0.07])
        rect(g, -0.72, -0.72, 1.44, 1.44, null, p.pale, 0.026)
      })
    }, live(g, p, t) { button(g, p, 1, 1, 0.54, Math.sin(t * 2) * 0.15) } },
    { w: 2, h: 2, max: 1, draw(g, p) {
      const bird = ['  a   a   ', ' abaaaab  ', '  aa aa   ', ' bbbaaba  ', '  bbbbaa  ', 'aaabbbbaaa', 'bbbbaabbbb', ' bbbaabbb ', '   b  b   ', '  aa  aa  ']
      bird.forEach((s, y) => [...s].forEach((c, x) => { if (c !== ' ') cross(g, 0.19 + x * 0.18, 0.19 + y * 0.18, p[c], 0.072) }))
    } },
    { w: 1, h: 1, draw(g, p, rng) { button(g, p, 0.5, 0.5, 0.36, rng.next(), rng.pick([p.b, p.c])) } },
    { w: 1, h: 1, of: 'bobbin', draw(g, p) { spool(g, p, 0.5, 0.5, p.a) } },
  ],
}
