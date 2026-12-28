import { flipper } from '../../pieces/workshop/flipper'
import { seesaw } from '../../pieces/workshop/seesaw'
import { H, W } from '../atlas'
import { Path, contraption, even, frame, glass, kick, line, paint, rect, round, say, sliver, specks, TAU, type G, type Pal, type Pt, type Realm } from '../kit'
import { around, bank, course, dot, loan, rail, rollers, rowOf, shaft, shape, slalom, stage, step, stripe, track, wash, type Pen } from '../rides'

// In the projection booth the sound of the piano comes through the wall.
const reels = [
  { ground: '#bcbab6', ink: '#1e1e21', a: '#737071', b: '#999897', c: '#38373a', pale: '#fffdf3' },
  { ground: '#cfb9a0', ink: '#2c201c', a: '#886953', b: '#ad967b', c: '#54433d', pale: '#fff7df' },
  { ground: '#a9b3bb', ink: '#1a202b', a: '#65727f', b: '#81909f', c: '#39424a', pale: '#f8fbff' },
]
const strip: Pen = (g, p) => {
  stripe(g, p.ink, 0.47)
  stripe(g, p.pale, 0.406, 0.075, 0.084)
  stripe(g, p.ink, 0.305)
  stripe(g, p.b, 0.264, 0.42, 0.026)
}
function spool(g: G, p: Pal, x: number, y: number, r: number, a: number): void {
  dot(g, x, y, r, p.ink, p.pale, 0.02)
  dot(g, x, y, r * 0.89, p.ink, p.b, 0.021)
  around(g, x, y, 6, a, () => dot(g, r * 0.56, 0, r * 0.218, p.b, p.pale, r * 0.032))
  dot(g, x, y, r * 0.18, p.pale)
  dot(g, x, y, r * 0.083, p.ink)
}
// A two-second silent short, stepped at twelve frames per second like the film in the gate.
function chase(g: G, p: Pal, phase: number): void {
  const f = Math.floor(phase * 24) / 24
  const stride = Math.sin(3 * TAU * f)
  const jump = Math.max(0, 1 - ((f - 0.5) / 0.24) ** 2)
  rect(g, 0.48, -1.12, 1.79, 1.19, p.pale)
  g.save()
  g.clip()
  for (let i = 0; i < 8; i++) {
    const h = [0.32, 0.45, 0.27, 0.53][i % 4]
    const x = 0.48 + (i - 4 * f) * 0.45
    rect(g, x, -h, 0.39, h, p.b)
    for (const d of [0.07, 0.24]) rect(g, x + d, 0.07 - h, 0.085, 0.12, p.pale)
  }
  frame(g, 1.3, -0.37 - 0.33 * jump, 0.14, () => {
    for (const d of [-1, 1]) {
      const swing = d * (stride * 0.18 + 0.19 * jump)
      line(g, p.ink, 0.069, [0, 0.1], [swing, 0.29 - 0.09 * jump], [swing + 0.064, 0.29 - 0.09 * jump])
      line(g, p.ink, 0.055, [0, -0.09], [-swing, -0.12 * jump], [-swing + 0.037, -0.12 - 0.12 * jump])
    }
    rect(g, -0.083, -0.12, 0.166, 0.25, p.ink)
    dot(g, 0, -0.19, 0.094, p.ink)
    rect(g, -0.15, -0.28, 0.3, 0.04, p.ink)
    rect(g, -0.086, -0.37, 0.172, 0.11, p.ink)
  })
  dot(g, 2.5 - 2.4 * f, -0.18, 0.114, p.ink)
  rect(g, 0.48, -0.072, 1.79, 0.15, p.ink)
  g.restore()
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
    for (let i = 0; i < 7; i++) rect(g, rng.range(0, W), 0, 0.011, H, p.pale + '45')
    for (const x of [0, W - 0.24]) {
      rect(g, x, 0, 0.24, H, p.ink)
      for (let i = 0; i < 20; i++) { round(g, x + 0.055, i * 0.35 + 0.06, 0.13, 0.22, 0.026); paint(g, p.pale) }
    }
    specks(g, rng, W, H, 820, [0.006, 0.017], [p.c, p.pale], 0.48)
  },
  weather(g, p, t) {
    const frameNo = Math.floor(t * 16)
    if (frameNo % 9 < 2) rect(g, 4.5 + 4.3 * Math.sin(frameNo * 53), 0, 0.012, H, p.pale + '66')
  },
  kit: [
    contraption({
      name: 'the projector', on: ['RRRRRR'], big: true,
      clear: (on) => stage(on, -3, 0),
      make() {
        // Wrap over the feed reel, cross on the common tangent, then wind under the take-up reel.
        const r = 0.86
        const a = Math.acos(r / 1.02)
        const path = new Path().to(-0.33, 0, 2)
          .along(even([[-0.33, 0], [0.04, -0.38], [0.04, -2.18]]), 1.18)
          .round(0.9, -2.18, r, -Math.PI, -a, (Math.PI - a) * r / 2)
          .to(2.94 - r * Math.cos(a), -2.18 + r * Math.sin(a), 2)
          .round(2.94, -2.18, r, Math.PI - a, Math.PI / 2, (Math.PI / 2 - a) * r / 2)
          .along(even([[2.94, -1.32], [3.62, -1.19], [3.91, -0.19], [4.32, 0]]), 1.02)
          .to(4.5, 0, 2)
        const road: Pt[] = [[-0.5, 0], ...path.segs.map((s) => s.to)]
        return { path, s: road }
      },
      draw(l, road) {
        const { g, pal: p, clock } = l
        const turn = l.tau / l.T * Math.PI * 4 / 3
        const flicker = 0.06 * Math.sin(clock * 22)
        shape(g, p.pale, [2.24, -0.36], [4.46, -1.39 + flicker], [4.46, 0.43], [2.24, 0])
        round(g, 0.33, -1.31, 2.11, 1.56, 0.14)
        paint(g, p.ink, p.pale, 0.028)
        chase(g, p, l.since(0.62) / l.T)
        spool(g, p, 0.9, -2.18, 0.91, turn)
        spool(g, p, 2.94, -2.18, 0.91, -turn)
        shape(g, p.ink, [2.3, -0.57], [2.85, -0.75], [2.85, 0.1], [2.3, -0.12])
        rect(g, 2.72, -0.65, 0.06, 0.68, p.b)
        rail(l, strip, ...road)
      },
    }),
    course(strip, { name: 'the clapperboard', on: 'RRRRR', top: -2, bottom: 0,
      behind(l) {
        const { g, pal: p } = l
        rect(g, -0.21, -1.36, 3.42, 1.74, p.ink)
        const clap = 2 / 2.1
        frame(g, 1.5, -0.82, 0, () => card(g, p, 'Take ' + (1 + Math.abs(l.count(clap) % 9)), l.flip))
        const shut = kick(l.since(clap - 0.17), 0.17, 0.86)
        for (const j of [0, 1]) frame(g, -0.21, -1.35 - j * 0.25, -j * 0.17 * (1 - shut), () => {
          rect(g, 0, -0.25, 3.42, 0.26, p.ink)
          for (let i = 0; i < 6; i++) {
            const x = 0.24 + i * 0.54
            const d = j ? -0.17 : 0.17
            shape(g, p.pale, [x, 0], [x + 0.22, 0], [x + 0.22 + d, -0.25], [x + d, -0.25])
          }
        })
        dot(g, -0.12, -1.6, 0.06, p.b)
      },
    }),
    contraption({
      name: 'the countdown', on: ['RRRRR'], big: true, firm: true,
      clear: (on) => stage(on, -2, 0),
      make() {
        const r = 1.2
        const dx = Math.sqrt(r * r - 1)
        const a = Math.atan2(1, dx)
        const path = new Path().to(1.5 - dx, 0)
        const start = path.t
        path.round(1.5, -1, r, Math.PI - a, TAU + a, 1 + 2 * a / Math.PI).to(3.5, 0)
        return { path, s: { start, a, dx, r } }
      },
      draw(l, { start, a, dx, r }) {
        const { g, pal: p, flip } = l
        rail(l, strip, [-0.5, 0], [1.5 - dx, 0])
        rail(l, strip, [1.5 + dx, 0], [3.5, 0])
        const f = l.since(start) / l.T
        for (const radius of [1.14, 1.02]) dot(g, 1.5, -1, radius, p.ground, p.ink)
        line(g, p.ink, 0.022, [0, -1], [3, -1])
        line(g, p.ink, 0.022, [1.5, -2.38], [1.5, 0.38])
        frame(g, 1.5, -1, Math.PI - a + TAU * f, () => {
          line(g, p.ink, 0.075, [0, 0], [r, 0])
          dot(g, r, 0, 0.26, p.ink, p.pale)
        })
        say(g, String(6 - Math.floor(f * 6)), 1.5, -0.91, 1.66, 'bold $ sans-serif', p.ink, flip)
      },
    }),
    course(strip, { name: 'the pit piano', on: 'RRRRRR', top: -1, bottom: 1,
      behind(l) {
        const { g, pal: p } = l
        rect(g, -0.42, -1.34, 4.84, 2.76, p.ink)
        for (let i = 0; i < 14; i++) {
          const x = -0.34 + 0.335 * i
          const s = kick(l.since((x + 0.656) / 2.1 - 0.055), 0.055, 0.38)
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
