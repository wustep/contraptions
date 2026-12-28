import { flipper } from '../../pieces/workshop/flipper'
import { seesaw } from '../../pieces/workshop/seesaw'
import { H, W } from '../atlas'
import { frame, glass, kick, line, paint, rect, round, say, sliver, specks, TAU, type G, type Pal, type Realm } from '../kit'
import { around, bank, course, dot, ferry, loan, rollers, rowOf, shaft, shape, slalom, step, stripe, track, wash, type Pen } from '../rides'

// In the projection booth the sound of the piano comes through the wall.
const reels = [
  { ground: '#bcbab6', ink: '#1e1e21', a: '#737071', b: '#999897', c: '#38373a', pale: '#fffdf3' },
  { ground: '#cfb9a0', ink: '#2c201c', a: '#886953', b: '#ad967b', c: '#54433d', pale: '#fff7df' },
  { ground: '#a9b3bb', ink: '#1a202b', a: '#65727f', b: '#81909f', c: '#39424a', pale: '#f8fbff' },
]
const strip: Pen = (g, p) => {
  stripe(g, p.ink, 0.62)
  stripe(g, p.pale, 0.54, 0.089, 0.071)
  stripe(g, p.ink, 0.41)
  stripe(g, p.b, 0.35, 0.37, 0.034)
}
function spool(g: G, p: Pal, x: number, y: number, r: number, a: number): void {
  dot(g, x, y, r, p.ink, p.pale, 0.02)
  dot(g, x, y, r * 0.89, p.ink, p.b, 0.021)
  around(g, x, y, 6, a, () => dot(g, r * 0.56, 0, r * 0.218, p.b, p.pale, r * 0.032))
  dot(g, x, y, r * 0.18, p.pale)
  dot(g, x, y, r * 0.083, p.ink)
}
function card(g: G, p: Pal, word: string, flip: 1 | -1 = 1): void {
  rect(g, -0.94, -0.42, 1.88, 0.84, p.ink)
  rect(g, -0.88, -0.36, 1.76, 0.72, null, p.pale, 0.016)
  for (const d of [-1, 1]) for (const e of [-1, 1]) dot(g, d * 0.85, e * 0.33, 0.075, p.ink, p.pale, 0.018)
  say(g, word, 0, 0, 0.38, 'italic 700 $ Georgia, serif', p.pale, flip)
}

export const film: Realm = {
  id: 'film', school: 'Silent cinema',
  names: [['Silver', 'Silent', 'Last', 'Lost', 'Early'], ['Matinée', 'Picture', 'Reel', 'Take', 'Screen']],
  pals: reels, glaze: 'plaster', glazeAlpha: 0.28,
  ring: { fill: '#202022', ink: '#ffffff', lw: 0.029, bead: '#eeeeee', n: 16, shape: 'square' },
  ball: (g, b, p) => glass(g, b, p.pale, 0.026, sliver('#ffffff99')),
  track: track(strip),
  ground(g, p, rng) {
    const glow = g.createRadialGradient(4.5, 3.5, 1, 4.5, 3.5, 6)
    glow.addColorStop(0, p.pale)
    glow.addColorStop(0.63, p.ground)
    glow.addColorStop(1, p.a)
    g.fillStyle = glow
    g.fillRect(0, 0, W, H)
    for (let i = 0; i < 22; i++) rect(g, rng.range(0, W), 0, 0.013, H, p.pale + '57')
    for (const x of [0, W - 0.24]) {
      rect(g, x, 0, 0.24, H, p.ink)
      for (let i = 0; i < 20; i++) { round(g, x + 0.055, i * 0.35 + 0.06, 0.13, 0.22, 0.026); paint(g, p.pale) }
    }
    specks(g, rng, W, H, 820, [0.006, 0.017], [p.c, p.pale], 0.48)
  },
  weather(g, p, t) {
    for (let i = 0; i < 4; i++) {
      const f = Math.floor(t * 16) + i
      rect(g, 4.5 + 4.3 * Math.sin(f * 53), 0, 0.014, H, p.pale + '80')
    }
  },
  kit: [
    course(strip, { name: 'the projector', on: 'RRRRRR', top: -3, bottom: 0,
      via: [[0.09, -0.34], [-0.11, -2.06], [0.58, -2.93], [1.56, -2.57], [2.2, -1.56], [3.35, -1.48], [3.86, -0.41]],
      behind({ g, pal: p, clock }) {
        const flicker = 0.06 * Math.sin(clock * 22)
        shape(g, p.pale, [2.24, -0.36], [4.46, -1.39 + flicker], [4.46, 0.43], [2.24, 0])
        round(g, 0.33, -1.31, 2.11, 1.56, 0.14)
        paint(g, p.ink, p.pale, 0.028)
        rect(g, 0.49, -1.07, 1.66, 1.12, p.c, p.b, 0.023)
        for (let i = 0; i < 7; i++) rect(g, 0.63, -0.92 + i * 0.12, 0.56, 0.042, p.b)
        line(g, p.ink, 0.15, [1.38, -0.86], [2.94, -2.27])
        spool(g, p, 0.78, -2.05, 0.91, -clock * 2)
        spool(g, p, 2.94, -2.27, 0.92, clock * 2)
        spool(g, p, 1.67, -0.5, 0.36, clock * 4)
        shape(g, p.ink, [2.3, -0.57], [2.85, -0.75], [2.85, 0.1], [2.3, -0.12])
        rect(g, 2.72, -0.65, 0.06, 0.68, p.b)
      },
    }),
    course(strip, { name: 'the clapperboard', on: 'RRRRR', top: -2, bottom: 0,
      behind(l) {
        const { g, pal: p } = l
        rect(g, -0.21, -1.36, 3.42, 1.74, p.ink)
        frame(g, 1.5, -0.82, 0, () => card(g, p, 'Take ' + (1 + Math.abs(l.count(1) % 9)), l.flip))
        for (const j of [0, 1]) frame(g, -0.21, -1.35 - j * 0.28, -j * 0.17 * (1 - kick(l.since(0.79), 0.31, 1.5)), () => {
          rect(g, 0, -0.25, 3.42, 0.26, p.ink)
          for (let i = 0; i < 6; i++) frame(g, 0.34 + i * 0.54, -0.13, j ? -0.68 : 0.68, () => rect(g, -0.11, -0.16, 0.22, 0.32, p.pale))
        })
      },
    }),
    ferry(strip, { name: 'the countdown', on: 'RRRRR', top: -2, bottom: 0, via: [[0.12, -1.36], [1.5, -2.09], [2.85, -1.36]],
      draw({ g, pal: p, flip }, { x, y, f }) {
        for (const r of [1.18, 1.06]) dot(g, 1.5, -0.87, r, p.ground, p.ink)
        line(g, p.ink, 0.022, [0, -0.87], [3, -0.87])
        line(g, p.ink, 0.022, [1.5, -2.29], [1.5, 0.43])
        line(g, p.ink, 0.09, [1.5, -0.87], [x, y])
        say(g, String(Math.ceil(1 + 4.99 * (1 - f))), 1.5, -0.79, 1.74, 'bold $ sans-serif', p.ink, flip)
        dot(g, x, y, 0.28, p.ink, p.pale)
      },
    }),
    course(strip, { name: 'the pit piano', on: 'RRRRRR', top: -1, bottom: 1,
      behind(l) {
        const { g, pal: p } = l
        rect(g, -0.42, -1.34, 4.84, 2.76, p.ink)
        for (let i = 0; i < 14; i++) {
          const x = -0.34 + 0.335 * i
          const s = kick(l.since((x + 0.65) / 2.1), 0.055, 0.41)
          rect(g, x, -1.2 + s * 0.19, 0.312, 2.32, p.pale)
          if (i < 13 && ![2, 6].includes(i % 7)) rect(g, x + 0.23, -1.21, 0.19, 0.93, p.ink)
        }
      },
    }),
    loan(reels[0], flipper, { exit: [1, -1], wide: 3, weight: 2 }),
    loan(reels[0], seesaw, { exit: [1, 0] }),
    rollers('the sprockets', ({ g, pal }) => spool(g, pal, 0, 0, 0.123, 0)),
    rowOf(strip, 'the shutters', (l, at) => {
      for (let i = 0; i < l.n; i++) for (const d of [-1, 1]) {
        const s = kick(l.since(at(i) - 0.24), 0.17, 0.79)
        rect(l.g, i - 0.32, d * (0.16 + 0.22 * s) - 0.07, 0.64, 0.14, l.pal.ink)
      }
    }),
    step(strip, 'the focus puller', -1, ({ g, pal: p }, x, y) => { rect(g, x - 0.4, y - 0.28, 0.8, 0.56, p.ink); dot(g, x, y, 0.26, p.b) }),
    step(strip, 'the falling title', 1, ({ g, pal, flip }, x, y) => frame(g, x, y, 0, () => card(g, pal, '!', flip), 0.5)),
    bank(strip, 'the take-up reel', 1, ({ g, pal, clock }, x, y) => spool(g, pal, x, y, 0.47, clock * 3)),
    shaft(strip, 'the spotlight', -1, ({ g, pal: p }) => dot(g, 0, 0, 0.41, p.pale, p.ink)),
    slalom(strip, 'the cutting room', 1, ({ g, pal, clock }, x, y) => spool(g, pal, x, y, 0.19, -clock * 3)),
    slalom(strip, 'the cue marks', -1, ({ g, pal: p, clock }, x, y) => dot(g, x, y, 0.11, Math.sin(clock * 5 + y) > 0 ? p.ink : p.pale)),
  ],
  props: [
    { w: 1, h: 2, max: 1, draw(g, p) {
      for (const d of [-1, 0, 1]) line(g, p.ink, 0.06, [0.5, 0.94], [0.5 + d * 0.39, 1.91])
      rect(g, 0.16, 0.48, 0.54, 0.58, p.ink)
      shape(g, p.ink, [0.48, 0.79], [0.93, 0.53], [0.93, 1.01])
    }, live(g, p, t) { for (const x of [0.24, 0.67]) spool(g, p, x, 0.31, 0.224, t * 2) } },
    { w: 2, h: 1, max: 1, draw(g, p) {
      for (let i = 0; i < 6; i++) {
        const h = 0.31 + Math.sin(i * 5) * 0.22
        rect(g, 0.12 + i * 0.29, h, 0.31, 0.91 - h, p.c)
        for (let j = 0; j < 2; j++) rect(g, 0.17 + i * 0.29 + j * 0.12, h + 0.07, 0.06, 0.11, p.pale)
      }
    } },
    { w: 1, h: 1, draw(g, p, rng) {
      dot(g, 0.5, 0.5, 0.41, p.pale, p.ink)
      say(g, String(rng.int(1, 10)), 0.5, 0.55, 0.69, 'bold $ serif', p.ink)
    } },
    { w: 2, h: 1, max: 1, draw(g, p, rng) { frame(g, 1, 0.5, 0, () => card(g, p, rng.pick(['Fin', 'Later…', 'Oh!', 'Alas!', 'Exit']))) } },
    { w: 2, h: 2, max: 1, of: 'projector', draw(g, p) {
      g.fillStyle = wash(g, 0, 2, p.pale, p.a)
      g.fillRect(0.07, 0.07, 1.86, 1.86)
    }, live(g, p, t) { spool(g, p, 1, 1, 0.83, t) } },
    { w: 1, h: 1, draw(g, p) { around(g, 0.5, 0.5, 4, TAU / 8, () => rect(g, 0.04, -0.09, 0.35, 0.18, p.ink)) } },
  ],
}
