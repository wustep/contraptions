import { H, W } from '../atlas'
import { BLUE, clouds, contraption, curve, disc, ends, exitOf, frame, glass, kick, line, oval, paint, Path, poly, ramp01, rect, round, row, runMarks, runOf, runPath, say, smooth, TAU, wobble, type G, type Pal, type Pt, type Realm, type Rng } from '../kit'

import { shuttle, star } from '../figures'
import { dragon } from '../great/middle'
import { fortune } from '../great/second'
import { quintain } from '../small/old'
import { initial } from '../small/steps'

/** A page a monk has been at for a year. The words are at the top; the margins are where he enjoyed himself. */

const black = '$ UnifrakturMaguntia, "Old English Text MT", Luminari, "Goudy Text MT", "Palatino Linotype", Palatino, Georgia, serif'

function leaf(g: G, x: number, y: number, a: number, s: number, fill: string, ink: string): void {
  frame(g, x, y, a, () => {
    curve(g, [[0, 0], [0.1, -0.1], [0.24, -0.06], [0.32, 0], [0.24, 0.06], [0.1, 0.1]], true)
    paint(g, fill, ink, 0.022)
    line(g, ink, 0.014, [0.02, 0], [0.24, 0])
  }, s)
}
function flower(g: G, pal: Pal, x: number, y: number, r: number, open = 1): void {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU - Math.PI / 2
    disc(g, x + Math.cos(a) * r * 0.55 * open, y + Math.sin(a) * r * 0.55 * open, r * 0.42)
    paint(g, pal.red, pal.ink, 0.016)
  }
  disc(g, x, y, r * 0.3)
  paint(g, pal.gold, pal.ink, 0.014)
}
function hare(g: G, pal: Pal, x: number, y: number, s: number, ear = 0): void {
  frame(g, x, y, 0, () => {
    curve(g, [[-0.2, 0], [-0.24, -0.2], [-0.08, -0.38], [0.1, -0.3], [0.16, 0]], true)
    paint(g, pal.white, pal.ink, 0.028)
    for (const a of [-0.35 - ear, 0.05 + ear * 0.4]) frame(g, 0.04, -0.54, a, () => { oval(g, 0, -0.18, 0.045, 0.18); paint(g, pal.white, pal.ink, 0.024); oval(g, 0, -0.16, 0.018, 0.11); paint(g, pal.pink) })
    oval(g, 0.06, -0.46, 0.15, 0.12)
    paint(g, pal.white, pal.ink, 0.028)
    disc(g, 0.11, -0.48, 0.02)
    paint(g, pal.ink)
    disc(g, -0.25, -0.1, 0.06)
    paint(g, pal.white, pal.ink, 0.022)
    oval(g, 0.12, -0.02, 0.11, 0.04)
    paint(g, pal.white, pal.ink, 0.024)
  }, s)
}

/** What it has on its forehead: two or three cells of it, and wound about with gold. */
function horn(g: G, pal: Pal, n: number, nod: number): void {
  const [foot, head] = [0.04 + nod, 0.62 - n]
  const w = (y: number) => 0.03 + (0.09 * (y - head)) / (foot - head)
  poly(g, [[0.02 - w(foot), foot], [0.02, head - 0.06], [0.02 + w(foot), foot]])
  paint(g, pal.white, pal.ink, 0.034)
  for (let y = foot - 0.05; y > head + 0.1; y -= 0.17) line(g, pal.gold, 0.045, [0.02 - w(y) * 0.82, y], [0.02 + w(y - 0.09) * 0.82, y - 0.09])
}

/* ------------------------------------------------------------------ the tilt, and the organ */

/** One of them, on what they ride, facing right: `push` forward, `up` the end of the lance. */
function tilter(g: G, pal: Pal, x: number, push: number, up: number, coat: string, shell: string, t: number, dizzy = 0): void {
  frame(g, x + push, 0, 0, () => {
    const creep = Math.sin(t * Math.PI) * 0.03
    // The foot of it, and its horns.
    curve(g, [[-0.86 - creep, 1.4], [-0.5, 1.24], [0.2, 1.16], [0.62, 1.02], [0.74, 0.74], [0.9, 0.66], [1.06, 0.78], [1.02, 1.1], [0.8 + creep, 1.4]], true)
    paint(g, pal.pink, pal.ink, 0.036)
    for (const [a, b] of [[0.86, -0.16], [0.98, 0.16]]) { const tip: Pt = [a + b * 0.5 + Math.sin(t * 2 + a * 9) * 0.03, 0.4]; line(g, pal.ink, 0.06, [a, 0.72], tip); line(g, pal.pink, 0.03, [a, 0.72], tip); disc(g, ...tip, 0.05); paint(g, pal.white, pal.ink, 0.02) }
    // The house on its back.
    disc(g, -0.08, 0.76, 0.52)
    paint(g, shell, pal.ink, 0.04)
    const coil: Pt[] = []
    for (let i = 0; i <= 34; i++) { const a = i * 0.36 + 0.6; const r = 0.46 * (1 - i / 38); coil.push([-0.08 + Math.cos(a) * r, 0.76 + Math.sin(a) * r]) }
    curve(g, coil)
    paint(g, null, pal.ink, 0.03)
    // A cloth over it, for the day.
    curve(g, [[-0.46, 0.4], [-0.08, 0.2], [0.32, 0.4], [0.4, 0.66], [0.2, 0.6], [0.06, 0.74], [-0.1, 0.6], [-0.26, 0.74], [-0.38, 0.58], [-0.54, 0.64]], true)
    paint(g, coat, pal.ink, 0.03)
    for (const [q, y] of [[-0.3, 0.46], [-0.06, 0.38], [0.2, 0.48]] as const) { disc(g, q, y, 0.04); paint(g, pal.gold, pal.ink, 0.014) }
    hare(g, pal, -0.08, 0.3 - Math.abs(up) * 0.1, 1.28, 0.1 + Math.sin(t * 2) * 0.05 + dizzy * 0.5)
    if (dizzy > 0.02) for (let i = 0; i < 4; i++) { const a = t * 7 + (i / 4) * TAU; frame(g, Math.cos(a) * 0.36, -0.86 + Math.sin(a) * 0.1, 0, () => { star(g, 0, 0, 0.03 * dizzy, 0.08 * dizzy, 5); paint(g, pal.gold, pal.ink, 0.014) }) }
  })
}
function lance(g: G, pal: Pal, x: number, push: number, a: number, ink: string): void {
  frame(g, x + push + 0.02, 0.25, -a, () => {
    line(g, pal.ink, 0.09, [-0.56, 0], [1.5, 0])
    line(g, pal.white, 0.045, [-0.56, 0], [1.5, 0])
    for (let i = 0; i < 12; i++) line(g, ink, 0.045, [-0.5 + i * 0.17, 0.0], [-0.44 + i * 0.17, 0.0])
    poly(g, [[1.46, -0.07], [1.68, 0], [1.46, 0.07]])
    paint(g, pal.gold, pal.ink, 0.024)
    poly(g, [[-0.1, -0.12], [0.02, -0.05], [0.02, 0.05], [-0.1, 0.12]])
    paint(g, pal.gold, pal.ink, 0.026)
    // The arm, and a shield.
    line(g, pal.ink, 0.12, [-0.02, -0.16], [-0.14, 0.02])
    line(g, pal.white, 0.075, [-0.02, -0.16], [-0.14, 0.02])
    curve(g, [[-0.02, -0.34], [0.3, -0.36], [0.31, -0.1], [0.14, 0.06], [-0.02, -0.1]], true)
    paint(g, ink, pal.ink, 0.03)
    line(g, pal.gold, 0.05, [0.14, -0.32], [0.14, -0.02])
    line(g, pal.gold, 0.05, [0.0, -0.2], [0.29, -0.2])
  })
}
/** Two hares, tilting. There were snails to hand. */
const joust = contraption<{ clash: number; dong: number }>({
  name: 'the tilt',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, 1)],
  make() {
    const p = new Path().to(0.3, 0).to(1.72, 0.02, 1.9)
    const clash = p.t
    p.hop(3.34, -0.92, 0.56, 0.42)
    const dong = p.t
    p.hop(4.2, 0, 0.42, 0.3).to(4.5, 0)
    return { path: p, s: { clash, dong } }
  },
  draw(l, s) {
    const { g, pal } = l
    const run = 1 - ramp01(l.until(s.clash), 0, 1.0)
    const k = l.since(s.clash)
    const hit = kick(k, 0.07, 0.9)
    const push = -0.06 + 0.16 * (k < 0.9 ? 1 - smooth(ramp01(k, 0.1, 0.9)) : smooth(run))
    const dizzy = kick(l.since(s.dong), 0.08, 1.0)
    curve(g, [[-0.44, 1.44], [0.4, 1.36], [2, 1.4], [3.6, 1.36], [4.44, 1.44], [4.3, 1.49], [-0.3, 1.49]], true)
    paint(g, pal.green, pal.ink, 0.028)
    for (const x of [-0.2, 1.7, 2.02, 2.3, 4.2]) flower(g, pal, x, 1.36, 0.07)
    stem(g, pal, [-0.5, 0], [0.14, 0.16])
    stem(g, pal, [4.0, 0.22], [4.5, 0])
    tilter(g, pal, 0.62, push, 0, pal.red, pal.gold, l.clock)
    frame(g, 4, 0, 0, () => tilter(g, pal, 0.62, push - hit * 0.12, dizzy, pal.green, pal.pink, l.clock + 0.7, dizzy), -1, 1)
    frame(g, 4, 0, 0, () => lance(g, pal, 0.62, push - hit * 0.12, 0.02 + hit * 0.3, pal.green), -1, 1)
    lance(g, pal, 0.62, push, 0.0 + hit * 0.34, pal.red)
    if (k < 0.3) for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; const r = 0.16 + k * 1.1; line(g, pal.red, 0.04 * (1 - k / 0.3), [2.0 + Math.cos(a) * r, 0.12 + Math.sin(a) * r], [2.0 + Math.cos(a) * (r + 0.14), 0.12 + Math.sin(a) * (r + 0.14)]) }
  },
})
/** The same stem as the track, brought to where it is wanted. */
function stem(g: G, pal: Pal, a: Pt, b: Pt): void {
  curve(g, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.03], b])
  paint(g, null, pal.ink, 0.13)
  paint(g, null, pal.green, 0.075)
}

const PIPES: Pt[] = [0.12, -0.24, -0.56, -0.8, -0.56, -0.24, 0.12].map((y, i) => [0.72 + i * 0.44, y])
const NOTE = 0.25
/** Seven pipes. The hare is the wind. */
const organ = contraption<{ at: number }>({
  name: 'the organ',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, 1)],
  leans: () => [[2, -2]],
  make() {
    const p = new Path().to(0.2, 0)
    p.hop(PIPES[0][0], PIPES[0][1] - 0.3, 0.26, 0.2)
    const at = p.t
    for (const [x, y] of PIPES.slice(1)) p.hop(x, y - 0.3, NOTE, 0.2)
    p.hop(4.1, 0, 0.34, 0.24).to(4.5, 0)
    return { path: p, s: { at } }
  },
  draw(l, s) {
    const { g, pal } = l
    stem(g, pal, [-0.5, 0], [0.22, 0.2])
    stem(g, pal, [3.98, 0.2], [4.5, 0])
    // The case, with a floor to it.
    rect(g, -0.3, 1.38, 4.6, 0.1, pal.brown, pal.ink, 0.028)
    for (const [i, [x, y]] of PIPES.entries()) {
      const k = l.since(s.at + i * NOTE)
      const sound = 1 - ramp01(k, 0, 0.5)
      const top = y - kick(k, 0.05, 0.3) * 0.05
      const fat = 0.18 - Math.abs(i - 3) * 0.006
      // A note, let out.
      if (k < 1.1) {
        const f = k / 1.1
        g.save()
        g.globalAlpha *= 1 - f * f
        const [nx, ny] = [x + (i - 3) * 0.1 * f + 0.02, y - 0.62 - f * 0.5]
        rect(g, nx - 0.055, ny - 0.055, 0.11, 0.11, pal.ink)
        if (i % 2) rect(g, nx + 0.055, ny + 0.02, 0.11, 0.11, pal.ink)
        else line(g, pal.ink, 0.022, [nx + 0.05, ny], [nx + 0.05, ny + 0.2])
        g.restore()
      }
      for (const q of [-1, 0, 1]) if (sound > 0) line(g, pal.ink, 0.024 * sound, [x + q * 0.08, top - 0.05], [x + q * 0.13, top - 0.1 - 0.12 * sound])
      poly(g, [[x - fat, top], [x + fat, top], [x + fat, 0.62], [x + 0.05, 0.9], [x - 0.05, 0.9], [x - fat, 0.62]])
      paint(g, i % 2 ? pal.gold : pal.white, pal.ink, 0.032)
      line(g, pal.ink, 0.02, [x - fat, top + 0.08], [x + fat, top + 0.08])
      curve(g, [[x - 0.1, 0.5], [x, 0.38], [x + 0.1, 0.5]], true)
      paint(g, sound > 0 ? pal.red : pal.ink, pal.ink, 0.02)
      if (sound > 0.4) line(g, pal.gold, 0.02, [x - 0.05, 0.47], [x + 0.05, 0.47])
    }
    // Rail, wind-chest, keys.
    rect(g, 0.42, 0.14, 3.24, 0.12, pal.red, pal.ink, 0.03)
    for (let i = 0; i < 13; i++) { disc(g, 0.56 + i * 0.248, 0.2, 0.032); paint(g, pal.gold, pal.ink, 0.012) }
    rect(g, 0.4, 0.88, 3.28, 0.3, pal.green, pal.ink, 0.034)
    for (let i = 0; i < 7; i++) { frame(g, 0.72 + i * 0.44, 1.03, Math.PI / 4, () => rect(g, -0.07, -0.07, 0.14, 0.14, i % 2 ? pal.red : pal.gold, pal.ink, 0.018)) }
    rect(g, 0.52, 1.18, 3.04, 0.2, pal.brown, pal.ink, 0.03)
    // The one who plays: a fox, in a cowl.
    const n = Math.floor(l.since(s.at) / NOTE)
    const press = 1 - ramp01(l.since(s.at) % NOTE, 0, 0.16)
    const hand: Pt = [0.4, 0.98 + (n < 7 ? press * 0.05 : 0)]
    curve(g, [[-0.34, 1.38], [-0.3, 0.86], [-0.14, 0.62], [0.06, 0.66], [0.14, 0.96], [0.16, 1.38]], true)
    paint(g, pal.brown, pal.ink, 0.034)
    curve(g, [[-0.32, 1.36], [-0.44, 1.1], [-0.38, 0.92], [-0.44, 0.78]])
    paint(g, null, pal.ink, 0.13)
    paint(g, null, pal.red, 0.08)
    frame(g, 0.0, 0.5, Math.sin(l.clock * Math.PI) * 0.07, () => {
      for (const q of [-0.1, 0.05]) { poly(g, [[q - 0.06, -0.06], [q - 0.02, -0.27], [q + 0.07, -0.08]]); paint(g, pal.red, pal.ink, 0.024) }
      curve(g, [[-0.17, 0.08], [-0.16, -0.1], [0.04, -0.14], [0.2, -0.03], [0.36, 0.05], [0.2, 0.1], [0.02, 0.17]], true)
      paint(g, pal.red, pal.ink, 0.03)
      curve(g, [[0.04, 0.08], [0.2, 0.04], [0.35, 0.05], [0.18, 0.1]], true)
      paint(g, pal.white)
      disc(g, 0.06, -0.03, 0.024)
      paint(g, pal.ink)
      disc(g, 0.35, 0.045, 0.028)
      paint(g, pal.ink)
    })
    line(g, pal.ink, 0.12, [0.0, 0.8], [0.16, 0.98], hand)
    line(g, pal.brown, 0.07, [0.0, 0.8], [0.16, 0.98], hand)
    // The one who blows it.
    const jump = Math.abs(Math.sin(l.clock * Math.PI))
    const squash = 0.12 + (1 - jump) * 0.0 + (jump < 0.35 ? jump * 0.3 : 0.105 + (jump - 0.35) * 0.16)
    poly(g, [[3.68, 1.3], [4.36, 1.38], [4.36, 1.38 - squash], [3.68, 1.24]])
    paint(g, pal.pink, pal.ink, 0.03)
    for (const q of [0.3, 0.6]) line(g, pal.ink, 0.016, [3.68 + q * 0.68, 1.3 + q * 0.08], [3.68 + q * 0.68, 1.26 - squash * q])
    line(g, pal.ink, 0.07, [3.66, 1.24], [4.4, 1.37 - squash])
    frame(g, 0, 0, 0, () => hare(g, pal, 4.14, 1.34 - squash - jump * 0.3, 0.92, -0.1 + jump * 0.3))
  },
})

export const codex: Realm = {
  id: 'codex',
  school: 'Illuminated page, ink and gold on vellum',
  names: [['The Book of', 'The Margins of', 'The Psalter of', 'The Hours of'], ['Snails', 'the Rolling Stone', 'Armed Rabbits', 'the Blue Pearl', 'Small Sieges', 'the Idle Scribe']],
  pals: [
    { ground: '#f1e3bd', ink: '#38220f', red: '#ba3527', green: '#4f7d43', gold: '#dba83c', pink: '#dc9384', white: '#fffaf0', brown: '#8a5a2c', deep: '#5e1f2a', glow: '#f2c75c' },
    { ground: '#ecdcb6', ink: '#33200f', red: '#a4303f', green: '#5b7a34', gold: '#cf9b2f', pink: '#d9896c', white: '#fdf6e6', brown: '#7c4f28', deep: '#24452f', glow: '#e9b94a' },
    { ground: '#f4e8ca', ink: '#3b2416', red: '#c4472d', green: '#3f7a5c', gold: '#e0b24c', pink: '#e2a18c', white: '#fffdf6', brown: '#94642f', deep: '#4a2350', glow: '#ffd36e' },
  ],
  ring: { fill: '#dba83c', ink: '#38220f', lw: 0.03, bead: '#ba3527', n: 14 },
  glaze: 'paper',
  // A blue bead, with a line of shell gold laid round it.
  ball: (g, b, pal) => glass(g, b, pal.gold, 0.03),
  ground(g, pal, rng, { free }) {
    rect(g, 0, 0, W, H, pal.ground)
    clouds(g, rng, W, H, '#b58a45', '#fffdf0', 0.42)
    // The rules he ruled, and kept to for a while.
    g.globalAlpha = 0.3
    for (let y = 0.5; y < H; y += 0.5) line(g, '#b0584a', 0.01, [0, y], [W, y])
    for (const x of [0.18, W - 0.18]) line(g, '#b0584a', 0.012, [x, 0], [x, H])
    g.globalAlpha = 1
    // Grass, wherever there is a foot of page with nothing standing on it.
    g.save()
    g.translate(0, H - 6)
    for (let x = 0; x < W; x++) {
      if (!free(x, H - 1)) continue
      curve(g, [[x - 0.05, 6.05], [x, 5.8], [x + 0.3, 5.7], [x + 0.7, 5.74], [x + 1, 5.8], [x + 1.05, 6.05]], true)
      paint(g, pal.green)
      for (let i = 0; i < 7; i++) line(g, pal.ink, 0.014, [x + 0.08 + i * 0.14, 5.82], [x + 0.1 + i * 0.14 + rng.range(-0.04, 0.04), 5.68 + rng.range(-0.03, 0.03)])
      for (let i = 0; i < 2; i++) flower(g, pal, x + rng.range(0.15, 0.85), rng.range(5.84, 5.92), 0.06)
    }
    g.restore()
  },
  track(g, pal, run, rng) {
    // A stem with the ball for its fruit.
    runPath(g, run)
    paint(g, null, pal.ink, 0.13)
    paint(g, null, pal.green, 0.075)
    runMarks(run, 0.34, (x, y, a, i) => {
      const d = i % 2 ? 1 : -1
      const nx = -Math.sin(a) * d
      const ny = Math.cos(a) * d
      if (i % 4 === 3) {
        line(g, pal.ink, 0.024, [x, y], [x + nx * 0.28, y + ny * 0.28])
        flower(g, pal, x + nx * 0.34, y + ny * 0.34, 0.1)
      } else leaf(g, x + nx * 0.05, y + ny * 0.05, a + d * 1.0, rng.range(0.95, 1.2), i % 3 ? pal.green : pal.gold, pal.ink)
    })
    // Tied off in a curl, where it has got as far as it was going.
    ends(run, (x, y, a) => frame(g, x, y, a, () => {
      curve(g, [[-0.2, 0], [0, 0.02], [0.02, 0.2], [-0.13, 0.24], [-0.17, 0.13], [-0.08, 0.11]])
      paint(g, null, pal.ink, 0.1)
      paint(g, null, pal.green, 0.05)
    }))
  },
  kit: [
    dragon,
    joust,
    organ,
    fortune,
    contraption({
      name: 'the snail',
      weight: 1.5,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.to(-0.24, -0.14)
        p.to(n - 0.76, -0.14, 1.05)
        p.to(n - 0.5, 0)
        return { path: p, s: null }
      },
      draw(l) {
        const { g, pal, n } = l
        curve(g, [[-0.5, 0.42], [0, 0.46], [n / 2 - 0.5, 0.44], [n - 1, 0.46], [n - 0.5, 0.42]])
        paint(g, null, pal.ink, 0.05)
        g.save()
        g.beginPath()
        g.rect(-0.42, -1, n - 0.16, 2)
        g.clip()
        l.near(0.5, 0.6, ([x], age) => {
          const q = Math.sin(age * 7) * 0.025
          curve(g, [[x - 0.34 - q, 0.44], [x - 0.1, 0.36], [x + 0.2, 0.34], [x + 0.34 + q, 0.12], [x + 0.46 + q, 0.12], [x + 0.46, 0.3], [x + 0.34, 0.44]], true)
          paint(g, pal.pink, pal.ink, 0.028)
          for (const d of [0.36, 0.46]) {
            line(g, pal.ink, 0.022, [x + d + q, 0.14], [x + d + 0.04 + q, -0.04])
            disc(g, x + d + 0.04 + q, -0.05, 0.024)
            paint(g, pal.ink)
          }
          disc(g, x, 0.24, 0.21)
          paint(g, pal.red, pal.ink, 0.03)
          g.beginPath()
          for (let i = 0; i <= 26; i++) {
            const a = i * 0.45
            const r = 0.17 * (1 - i / 28)
            g.lineTo(x + Math.cos(a) * r, 0.24 + Math.sin(a) * r)
          }
          paint(g, null, pal.gold, 0.03)
        })
        g.restore()
      },
      over(l) {
        // Out of one burrow, into the next.
        const { g, pal, n } = l
        for (const [x, d] of [[-0.5, 1], [n - 0.5, -1]] as const) {
          curve(g, [[x - d * 0.02, 0.5], [x - d * 0.02, 0.16], [x + d * 0.14, 0.12], [x + d * 0.27, 0.28], [x + d * 0.33, 0.5]], true)
          paint(g, pal.green, pal.ink, 0.03)
          for (let i = 0; i < 3; i++) line(g, pal.ink, 0.016, [x + d * (0.08 + i * 0.07), 0.2 + i * 0.05], [x + d * (0.1 + i * 0.08), 0.06 + i * 0.05])
        }
      },
    }),
    contraption<{ hold: number; go: number; land: number }>({
      name: 'the trebuchet',
      weight: 2,
      on: ['RRRR', 'RRR'],
      clear: (on) => row(runOf(on), -1),
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.to(-0.11, 0.1)
        const hold = p.t
        p.wait(0.3)
        const at = (a: number): Pt => [0.6 + Math.cos(a) * 0.78, -0.18 + Math.sin(a) * 0.78]
        p.in(...at(2.76), 0.05)
        p.along((f) => at(2.76 + f * f * 1.8), 0.4, 18)
        const go = p.t
        p.hop(n - 0.78, 0.02, 0.5 + n * 0.08, 0.3 + n * 0.12)
        const land = p.t
        p.to(n - 0.5, 0)
        return { path: p, s: { hold, go, land } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const k = l.since(s.go)
        const u = l.until(s.go)
        const a = u < 0.4 ? 2.76 + (1 - u / 0.4) ** 2 * 1.8 : k < 1.2 ? 4.56 + 0.5 * Math.sin(Math.min(1, k / 0.25) * Math.PI / 2) - (2.3) * smooth(ramp01(k, 0.35, 1.2)) : 2.76
        const px = 0.6
        const py = -0.18
        line(g, pal.ink, 0.1, [0.3, 0.46], [px, py], [0.92, 0.46])
        line(g, pal.brown, 0.055, [0.3, 0.46], [px, py], [0.92, 0.46])
        rect(g, 0.1, 0.42, 1.02, 0.08, pal.brown, pal.ink, 0.026)
        for (const x of [0.25, 0.96]) { disc(g, x, 0.48, 0.09); paint(g, pal.gold, pal.ink, 0.026) }
        frame(g, px, py, a, () => {
          line(g, pal.ink, 0.1, [-0.34, 0], [0.7, 0])
          line(g, pal.gold, 0.055, [-0.34, 0], [0.7, 0])
          line(g, pal.ink, 0.022, [0.7, 0], [0.86, 0.06])
        })
        frame(g, px - Math.cos(a) * 0.34, py - Math.sin(a) * 0.34, wobble(k, 1.2, 2) * 0.6, () => {
          poly(g, [[-0.13, 0.05], [0.13, 0.05], [0.17, 0.3], [-0.17, 0.3]])
          paint(g, pal.red, pal.ink, 0.028)
          line(g, pal.ink, 0.024, [0, 0], [0, 0.06])
        })
        disc(g, px, py, 0.045)
        paint(g, pal.ink)
        const dip = kick(l.since(s.land), 0.06, 0.4) * 0.08
        curve(g, [[n - 1.04, 0.18 + dip * 0.3], [n - 0.9, 0.3 + dip], [n - 0.62, 0.3 + dip], [n - 0.48, 0.18]])
        paint(g, null, pal.ink, 0.07)
        paint(g, null, pal.gold, 0.035)
        line(g, pal.ink, 0.04, [n - 0.76, 0.32 + dip], [n - 0.76, 0.5])
      },
    }),
    contraption<{ at: number[]; y: number[] }>({
      name: 'the climbing vine',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        const at: number[] = []
        const y: number[] = []
        for (let i = 0; i < n * 2 - 1; i++) {
          const to = 0.2 - i * 0.5
          p.hop((i % 2 ? 1 : -1) * 0.12, to, 0.3, 0.1)
          at.push(p.t)
          y.push(to)
          p.wait(0.04)
        }
        p.in(0, 0.5 - n, 0.24)
        return { path: p, s: { at, y } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const stem: Pt[] = []
        for (let y = 0.5; y >= 0.5 - n - 0.01; y -= 0.125) stem.push([Math.sin(y * TAU) * 0.1, y])
        curve(g, stem)
        paint(g, null, pal.ink, 0.12)
        paint(g, null, pal.green, 0.07)
        s.at.forEach((at, i) => {
          const d = i % 2 ? 1 : -1
          const k = kick(l.since(at - 0.04), 0.06, 0.45)
          const y = s.y[i]
          // The leaf it lands in: it cups, and lets go.
          leaf(g, d * -0.1, y + 0.24, (d > 0 ? 0 : Math.PI) + d * (0.12 + k * 0.34), 1.35, k > 0.2 ? pal.gold : pal.green, pal.ink)
          leaf(g, d * 0.06, y - 0.05, d > 0 ? Math.PI + 0.4 : -0.4, 0.9, pal.green, pal.ink)
          if (i % 2) flower(g, pal, -d * 0.36, y + 0.2, 0.09, 1 + k * 0.4)
        })
      },
    }),
    contraption<{ a: number; b: number; turns: number }>({
      name: 'the unicorn',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0.02, 0.02)
        const a = p.t
        const turns = n + 0.5
        const rise = n - 0.78
        p.along((f) => [0.02 + Math.sin(f * turns * TAU) * (0.24 - f * 0.13), 0.02 - rise * f], 0.5 * n + 0.1, n * 22)
        const b = p.t
        p.to(0, 0.5 - n)
        return { path: p, s: { a, b, turns } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        // It has been looking at the ground all this time so as to hold it straight.
        const nod = kick(l.since(s.a - 0.12), 0.1, 0.5) * 0.04
        frame(g, 0, nod, 0, () => {
          curve(g, [[0.16, 0.02], [0.4, 0.1], [0.5, 0.34], [0.48, 0.56], [0.12, 0.56], [0.08, 0.34]], true)
          paint(g, pal.white, pal.ink, 0.034)
          for (let i = 0; i < 5; i++) { curve(g, [[0.18 + i * 0.07, 0.0 + i * 0.07], [0.3 + i * 0.06, -0.04 + i * 0.09], [0.36 + i * 0.03, 0.06 + i * 0.1], [0.22 + i * 0.06, 0.06 + i * 0.08]], true); paint(g, i % 2 ? pal.gold : pal.red, pal.ink, 0.02) }
          for (const x of [0.2, 0.1]) { curve(g, [[x, 0.06], [x + 0.1, -0.16], [x + 0.13, 0.04]], true); paint(g, pal.white, pal.ink, 0.024) }
          curve(g, [[0.22, 0.02], [0.02, -0.04], [-0.14, 0.06], [-0.34, 0.26], [-0.44, 0.38], [-0.36, 0.48], [-0.2, 0.46], [-0.02, 0.36], [0.14, 0.4]], true)
          paint(g, pal.white, pal.ink, 0.034)
          line(g, pal.ink, 0.018, [-0.42, 0.42], [-0.3, 0.4])
          disc(g, -0.36, 0.34, 0.014)
          paint(g, pal.ink)
          const shut = l.clock % 3.7 < 0.12
          if (shut) line(g, pal.ink, 0.02, [-0.1, 0.14], [-0.02, 0.14])
          else { disc(g, -0.06, 0.14, 0.024); paint(g, pal.ink) }
          curve(g, [[-0.28, 0.46], [-0.3, 0.58], [-0.22, 0.54], [-0.2, 0.46]], true)
          paint(g, pal.white, pal.ink, 0.02)
        })
        horn(g, pal, n, nod)
      },
      over(l, s) {
        const { g, pal, n } = l
        // Round the back of it, half the time.
        const nod = kick(l.since(s.a - 0.12), 0.1, 0.5) * 0.04
        l.each(({ y }, age) => {
          const f = (age - s.a) / (s.b - s.a)
          if (f <= 0 || f >= 1 || Math.cos(f * s.turns * TAU) > 0) return
          g.save()
          g.beginPath()
          g.rect(-0.3, y - 0.23, 0.6, 0.46)
          g.clip()
          horn(g, pal, n, nod)
          g.restore()
        })
      },
    }),
    contraption<{ at: number[]; y: number[] }>({
      name: 'the bells',
      on: ['DDD', 'DDDD'],
      make(_rng, on) {
        const n = runOf(on)
        const m = n + 1
        const p = new Path(0, -0.5)
        const at: number[] = []
        const y: number[] = []
        for (let i = 0; i < m; i++) {
          const to = -0.22 + (i * (n - 0.45)) / (m - 1 || 1)
          p.in((i % 2 ? 1 : -1) * 0.13, to, i ? 0.32 : 0.2, 'in')
          at.push(p.t)
          y.push(to)
        }
        p.in(0, n - 0.5, 0.2)
        return { path: p, s: { at, y } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        for (const d of [-0.46, 0.46]) line(g, pal.ink, 0.045, [d, -0.5], [d, n - 0.5])
        s.at.forEach((at, i) => {
          const d = i % 2 ? 1 : -1
          const a = wobble(l.since(at), 1.4, 3) * 0.7
          const y = s.y[i] + 0.02
          line(g, pal.ink, 0.035, [d * 0.46, y - 0.12], [d * 0.3, y - 0.12])
          frame(g, d * 0.32, y - 0.12, a * d, () => {
            line(g, pal.ink, 0.05, [0, 0.28], [0, 0.34])
            curve(g, [[-0.05, 0.02], [-0.09, 0.16], [-0.16, 0.28], [0.16, 0.28], [0.09, 0.16], [0.05, 0.02]], true)
            paint(g, pal.gold, pal.ink, 0.026)
            line(g, pal.red, 0.02, [-0.1, 0.2], [0.1, 0.2])
          })
          const k = l.since(at)
          if (k < 0.35) for (const e of [-0.4, 0, 0.4]) line(g, pal.red, 0.02, [d * (0.32 - Math.cos(e) * (0.2 + k * 0.3)), y + Math.sin(e) * (0.2 + k * 0.3)], [d * (0.32 - Math.cos(e) * (0.28 + k * 0.4)), y + Math.sin(e) * (0.28 + k * 0.4)])
        })
      },
    }),
    contraption<{ at: number; top: number; cx: number }>({
      name: 'the well',
      weight: 2.4,
      on: ['RUR', 'RURR', 'RRUR', 'RRURR'],
      clear: (on) => (on.startsWith('RR') ? [[0, -1], [2, 0]] : [[1, 0]]),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        p.to(cx - 0.3, 0)
        p.hop(cx, 0.04, 0.18, 0.07)
        const at = p.t
        p.along((f) => [cx, 0.04 - 1.06 * smooth(f)], 0.74, 22)
        const top = p.t
        p.hop(cx + 0.44, -1, 0.2, 0.05)
        p.to(...exitOf(on))
        return { path: p, s: { at, top, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        if (s.cx) stem(g, pal, [-0.5, 0.24], [s.cx - 0.34, 0.24])
        if (ex > s.cx + 0.6) stem(g, pal, [s.cx + 0.44, -0.76], [ex, -0.76])
        frame(g, s.cx, 0, 0, () => {
          const f = smooth(shuttle(l, s.at, s.top))
          for (const x of [-0.4, 0.4]) { line(g, pal.ink, 0.1, [x, 0.4], [x, -1.3]); line(g, pal.brown, 0.055, [x, 0.4], [x, -1.3]) }
          poly(g, [[-0.58, -1.22], [0, -1.48], [0.58, -1.22]])
          paint(g, pal.red, pal.ink, 0.032)
          for (const x of [-0.3, 0, 0.3]) line(g, pal.ink, 0.016, [x * 0.5, -1.36], [x, -1.23])
          const y = 0.04 - 1.06 * f
          line(g, pal.ink, 0.026, [0, -1.18], [0, y - 0.26])
          // The rope goes over, and down to somebody who is not enjoying it.
          line(g, pal.ink, 0.022, [0.02, -1.2], [0.6, 0.08])
          disc(g, 0, -1.17, 0.075)
          paint(g, pal.gold, pal.ink, 0.024)
          const turn = f * TAU * 1.5
          disc(g, 0.62, 0.16, 0.13)
          paint(g, pal.brown, pal.ink, 0.03)
          const grip: Pt = [0.62 + Math.cos(turn) * 0.17, 0.16 + Math.sin(turn) * 0.17]
          line(g, pal.ink, 0.045, [0.62, 0.16], grip)
          line(g, pal.ink, 0.055, [0.62, 0.18], [0.62, 0.48])
          frame(g, 1.12, 0.48, 0, () => hare(g, pal, 0, 0, 1.0, 0.1 + Math.sin(turn) * 0.16), -1, 1)
          for (const d of [0, 0.03]) { line(g, pal.ink, 0.075, [1.04, 0.2 + d], [grip[0] + 0.02, grip[1]]); line(g, pal.white, 0.04, [1.04, 0.2 + d], [grip[0] + 0.02, grip[1]]) }
          disc(g, ...grip, 0.036)
          paint(g, pal.gold, pal.ink, 0.016)
          for (const d of [-1, 1]) line(g, pal.ink, 0.02, [0, y - 0.26], [d * 0.25, y + 0.03])
        })
      },
      over(l, s) {
        const { g, pal } = l
        frame(g, s.cx, 0, 0, () => {
          const y = 0.04 - 1.06 * smooth(shuttle(l, s.at, s.top))
          poly(g, [[-0.27, y + 0.03], [0.27, y + 0.03], [0.21, y + 0.32], [-0.21, y + 0.32]])
          paint(g, pal.brown, pal.ink, 0.03)
          for (const x of [-0.09, 0.09]) line(g, pal.ink, 0.014, [x * 1.1, y + 0.05], [x, y + 0.31])
          line(g, pal.gold, 0.038, [-0.25, y + 0.1], [0.25, y + 0.1])
          // The ring of stones it comes up out of.
          for (let i = 0; i < 4; i++) { round(g, -0.44 + i * 0.22, 0.3, 0.22, 0.12, 0.03); paint(g, i % 2 ? pal.white : pal.ground, pal.ink, 0.022) }
          for (let i = 0; i < 3; i++) { round(g, -0.33 + i * 0.22, 0.41, 0.22, 0.08, 0.02); paint(g, i % 2 ? pal.ground : pal.white, pal.ink, 0.022) }
        })
      },
    }),
    initial,
    contraption<{ in: number; out: number; cx: number }>({
      name: 'the gargoyle',
      weight: 2.2,
      on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      clear: (on) => (on.startsWith('RR') ? [[0, 1]] : []),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        p.to(cx - 0.3, 0)
        p.in(cx - 0.2, 0.3, 0.14, 'in')
        const at = p.t
        // In at the back of the neck, and out where the rain goes.
        p.hide(cx + 0.16, 0.52, 0.3)
        const out = p.t
        p.hop(cx + 0.44, 1, 0.3, 0.05)
        p.to(...exitOf(on))
        return { path: p, s: { in: at, out, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        if (s.cx) stem(g, pal, [-0.5, 0.24], [s.cx - 0.42, 0.24])
        if (ex > s.cx + 0.6) stem(g, pal, [s.cx + 0.44, 1.24], [ex, 1.24])
        const k = l.since(s.in)
        const d = s.out - s.in
        const f = k < d ? k / d : 0
        const gulp = k < d ? 1 : 0
        const spit = kick(l.since(s.out - 0.12), 0.1, 0.5)
        frame(g, s.cx, 0, 0, () => {
          // A bit of cathedral for it to hang off.
          for (let i = 0; i < 5; i++) { const w = i % 2 ? 0.16 : 0.22; rect(g, -0.5, 0.36 + i * 0.22, w, 0.22, i % 2 ? pal.ground : pal.white, pal.ink, 0.024) }
          // Rainwater, which was here first.
          for (let i = 0; i < 5; i++) { const q = ((l.clock * 1.1 + i / 5) % 1); disc(g, 0.26 + q * 0.13, 0.66 + q * q * 0.72, 0.022 + (1 - q) * 0.012); paint(g, pal.white, pal.ink, 0.012) }
          const wing = Math.sin(l.clock * 1.4) * 0.05 + spit * 0.16
          curve(g, [[-0.24, 0.5], [-0.42 - wing * 0.4, 0.14 - wing], [-0.2, 0.26 - wing * 0.4], [-0.08, 0.14 - wing * 0.6], [-0.04, 0.5]], true)
          paint(g, pal.gold, pal.ink, 0.026)
          curve(g, [[-0.36, 0.42], [-0.16, 0.36], [0.0, 0.42 - spit * 0.03], [0.1, 0.62], [-0.02, 0.86], [-0.3, 1.0]], true)
          paint(g, pal.white, pal.ink, 0.03)
          for (let i = 0; i < 3; i++) { curve(g, [[-0.26 + i * 0.09, 0.78 - i * 0.04], [-0.2 + i * 0.09, 0.86 - i * 0.05], [-0.14 + i * 0.09, 0.78 - i * 0.04]]); paint(g, null, pal.ink, 0.016) }
          if (gulp) { const x = -0.2 + f * 0.36; const y = 0.46 + f * 0.14; curve(g, [[x - 0.24, y + 0.04], [x, y - 0.2], [x + 0.24, y + 0.04], [x, y + 0.22]], true); paint(g, pal.white, pal.ink, 0.028); disc(g, x, y, 0.17); g.save(); g.globalAlpha *= 0.2; paint(g, BLUE); g.restore() }
          // All teeth.
          frame(g, 0.1, 0.52, 0.12, () => {
            const o = 0.09 + spit * 0.14
            curve(g, [[-0.16, 0.06], [0.0, 0.08 + o], [0.24, 0.05 + o], [0.27, 0.12 + o], [0.04, 0.2 + o], [-0.16, 0.2]], true)
            paint(g, pal.white, pal.ink, 0.026)
            poly(g, [[-0.04, 0.03], [0.24, 0.02], [0.24, 0.08 + o], [-0.02, 0.1 + o]])
            paint(g, pal.red)
            curve(g, [[-0.18, 0.08], [-0.14, -0.14], [0.04, -0.2], [0.18, -0.1], [0.34, -0.09], [0.34, 0.02], [0.06, 0.06]], true)
            paint(g, pal.white, pal.ink, 0.028)
            for (let i = 0; i < 3; i++) { const x = 0.12 + i * 0.075; poly(g, [[x - 0.025, 0.03], [x, 0.1], [x + 0.025, 0.02]]); paint(g, pal.white, pal.ink, 0.012) }
            curve(g, [[-0.14, -0.1], [-0.3, -0.24], [-0.1, -0.19]], true)
            paint(g, pal.gold, pal.ink, 0.022)
            disc(g, 0.05, -0.08, 0.04)
            paint(g, pal.gold, pal.ink, 0.016)
            disc(g, 0.06, -0.08, 0.016)
            paint(g, pal.ink)
            line(g, pal.ink, 0.026, [-0.01, -0.15], [0.1, -0.12])
          })
        })
      },
    }),
    quintain,
    contraption<{ at: number[]; x: number[] }>({
      name: 'the choir',
      weight: 1.8,
      on: ['RRR', 'RRRR'],
      leans: (on) => row(runOf(on), 1),
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        const x = Array.from({ length: n * 2 - 1 }, (_, i) => -0.12 + i * ((n - 0.76) / (n * 2 - 2)))
        const at: number[] = []
        for (const [i, q] of x.entries()) { p.hop(q, 0.0, 0.29, i ? 0.21 : 0.1); at.push(p.t) }
        p.hop(n - 0.5, 0, 0.2, 0.1)
        return { path: p, s: { at, x } }
      },
      draw(l, s) {
        const { g, pal } = l
        s.x.forEach((x, i) => {
          const k = l.since(s.at[i])
          const down = kick(k, 0.05, 0.32)
          const sing = k < 0.62 ? smooth(Math.min(1, k / 0.06)) * (1 - ramp01(k, 0.4, 0.62)) : 0
          const habit = [pal.brown, pal.red, pal.green, pal.gold][(i * 3) % 4]
          frame(g, x, 0.4 + down * 0.05, Math.sin(k * 9) * 0.05 * (1 - Math.min(1, k)), () => {
            curve(g, [[-0.2, 0.2], [-0.18, 0.15], [-0.08, 0.1], [0.08, 0.1], [0.18, 0.15], [0.2, 0.2]], true)
            paint(g, habit, pal.ink, 0.026)
            curve(g, [[-0.12, 0.1], [0, 0.18], [0.12, 0.1]])
            paint(g, null, pal.ink, 0.02)
            // A round head, bald where the ball comes down, and a hem of hair.
            oval(g, 0, 0, 0.14, 0.15)
            paint(g, pal.white, pal.ink, 0.026)
            g.save()
            g.globalAlpha *= 0.34
            oval(g, 0, 0, 0.13, 0.14)
            paint(g, pal.pink)
            g.restore()
            curve(g, [[-0.148, 0.055], [-0.162, -0.02], [-0.135, -0.085], [-0.07, -0.062], [0, -0.055], [0.07, -0.062], [0.135, -0.085], [0.162, -0.02], [0.148, 0.055], [0.12, 0.0], [0.07, -0.022], [0, -0.016], [-0.07, -0.022], [-0.12, 0.0]], true)
            paint(g, i % 3 === 1 ? pal.gold : pal.brown, pal.ink, 0.018)
            curve(g, [[-0.055, -0.105], [-0.02, -0.122], [0.02, -0.122]])
            paint(g, null, pal.pink, 0.014)
            for (const e of [-1, 1]) { disc(g, e * 0.088, 0.058, 0.024); paint(g, pal.pink); if (sing > 0.5) { curve(g, [[e * 0.075, 0.022], [e * 0.05, 0.004], [e * 0.025, 0.022]]); paint(g, null, pal.ink, 0.016) } else { disc(g, e * 0.048, 0.02, 0.014); paint(g, pal.ink) } }
            line(g, pal.ink, 0.013, [0, 0.022], [-0.012, 0.05], [0.008, 0.053])
            oval(g, 0, 0.096, 0.018 + sing * 0.016, 0.008 + sing * 0.034)
            paint(g, sing > 0.1 ? pal.red : pal.ink, pal.ink, 0.012)
          }, 1.3)
          // What it sang.
          if (k < 0.95) {
            const f = k / 0.95
            g.save()
            g.globalAlpha *= 1 - f * f
            const [nx, ny] = [x + 0.17 + Math.sin(f * 5) * 0.03, 0.2 - f * 0.55 - (i % 2) * 0.05]
            rect(g, nx - 0.045, ny - 0.045, 0.09, 0.09, pal.ink)
            if (i % 3 === 0) rect(g, nx + 0.045, ny - 0.1, 0.09, 0.09, pal.ink)
            if (i % 3 === 1) line(g, pal.ink, 0.02, [nx + 0.04, ny], [nx + 0.04, ny + 0.16])
            g.restore()
          }
        })
      },
      over(l, s) {
        // The front of the stalls, and the book, open at the place.
        const { g, pal, n } = l
        rect(g, -0.46, 0.56, n - 0.08, 0.2, pal.brown, pal.ink, 0.028)
        for (let i = 0; i < n * 4 - 1; i++) { curve(g, [[-0.38 + i * 0.245, 0.72], [-0.34 + i * 0.245, 0.62], [-0.27 + i * 0.245, 0.62], [-0.23 + i * 0.245, 0.72]]); paint(g, null, pal.gold, 0.022) }
        void s
      },
    }),
  ],
  props: [
    { w: 3, h: 3, max: 1, bare: true, of: 'text', draw: (g, pal, rng) => text(g, pal, rng, 3, 3) },
    { w: 4, h: 2, max: 1, bare: true, of: 'text', draw: (g, pal, rng) => text(g, pal, rng, 4, 2) },
    { w: 3, h: 2, max: 1, bare: true, of: 'text', draw: (g, pal, rng) => text(g, pal, rng, 3, 2) },
    {
      w: 2, h: 2, max: 1,
      draw(g, pal) {
        // A castle, about as tall as its knight.
        const wall = (x: number, y: number, w: number, h: number, fill: string) => {
          rect(g, x, y, w, h, fill, pal.ink, 0.03)
          for (let i = 0; i < Math.round(w / 0.16); i += 2) rect(g, x + i * (w / Math.round(w / 0.16)), y - 0.1, w / Math.round(w / 0.16), 0.11, fill, pal.ink, 0.024)
        }
        wall(0.4, 1.0, 1.2, 0.86, pal.white)
        wall(0.16, 0.62, 0.42, 1.24, pal.pink)
        wall(1.42, 0.62, 0.42, 1.24, pal.pink)
        wall(0.78, 0.7, 0.44, 0.4, pal.pink)
        g.beginPath()
        g.moveTo(0.8, 1.86)
        g.lineTo(0.8, 1.5)
        g.arc(1, 1.5, 0.2, Math.PI, TAU)
        g.lineTo(1.2, 1.86)
        paint(g, pal.brown, pal.ink, 0.028)
        for (const x of [0.37, 1.63]) {
          line(g, pal.ink, 0.024, [x, 0.52], [x, 0.14])
          poly(g, [[x, 0.14], [x + 0.26, 0.22], [x, 0.32]])
          paint(g, pal.red, pal.ink, 0.02)
          rect(g, x - 0.04, 0.9, 0.08, 0.2, pal.ink)
        }
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal, rng) {
        line(g, pal.ink, 0.15, [0.5, 1.88], [0.5, 1.1])
        line(g, pal.brown, 0.095, [0.5, 1.88], [0.5, 1.1])
        const blobs: Pt[] = [[0.5, 0.5], [0.28, 0.75], [0.72, 0.75], [0.36, 1.05], [0.66, 1.05], [0.5, 0.8]]
        for (const [x, y] of blobs) { disc(g, x, y, 0.23); paint(g, pal.green, pal.ink, 0.04) }
        for (const [x, y] of blobs) { disc(g, x, y, 0.205); paint(g, pal.green) }
        for (let i = 0; i < 9; i++) { disc(g, rng.range(0.22, 0.78), rng.range(0.4, 1.15), 0.045); paint(g, pal.red, pal.ink, 0.014) }
      },
    },
    { w: 1, h: 1, max: 1, draw: (g, pal) => hare(g, pal, 0.46, 0.94, 0.95) },
    {
      w: 1, h: 1, max: 1,
      draw(g, pal) {
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * TAU
          line(g, pal.gold, 0.045, [0.5 + Math.cos(a) * 0.26, 0.5 + Math.sin(a) * 0.26], [0.5 + Math.cos(a) * (i % 2 ? 0.36 : 0.44), 0.5 + Math.sin(a) * (i % 2 ? 0.36 : 0.44)])
        }
        disc(g, 0.5, 0.5, 0.23)
        paint(g, pal.gold, pal.ink, 0.026)
        for (const d of [-1, 1]) { disc(g, 0.5 + d * 0.08, 0.46, 0.018); paint(g, pal.ink) }
        curve(g, [[0.42, 0.56], [0.5, 0.6], [0.58, 0.56]])
        paint(g, null, pal.ink, 0.02)
      },
    },
    {
      w: 3, h: 2, max: 1,
      draw(g, pal) {
        // They have landed on an island, and lit a fire. It is not an island.
        for (let j = 0; j < 2; j++) for (let i = 0; i < 10; i++) { g.beginPath(); g.arc(0.16 + i * 0.3 - j * 0.15, 1.72 + j * 0.13, 0.15, 0.25, Math.PI - 0.25); paint(g, null, pal.green, 0.045) }
        curve(g, [[0.12, 1.32], [0.3, 1.02], [0.9, 0.84], [1.7, 0.86], [2.3, 1.04], [2.56, 0.9], [2.62, 0.62], [2.94, 0.72], [2.8, 0.98], [2.92, 1.24], [2.6, 1.3], [2.1, 1.62], [1.2, 1.74], [0.5, 1.66], [0.2, 1.5], [0.5, 1.44]], true)
        paint(g, pal.gold, pal.ink, 0.045)
        for (let i = 0; i < 14; i++) { const x = 1.0 + (i % 7) * 0.2 + (i > 6 ? 0.1 : 0); g.beginPath(); g.arc(x, i > 6 ? 1.34 : 1.14, 0.09, 0.2, Math.PI - 0.2); paint(g, null, pal.brown, 0.025) }
        disc(g, 0.52, 1.18, 0.08)
        paint(g, pal.white, pal.ink, 0.028)
        disc(g, 0.5, 1.19, 0.03)
        paint(g, pal.ink)
        for (let i = 0; i < 5; i++) { poly(g, [[0.26 + i * 0.07, 1.46], [0.29 + i * 0.07, 1.4], [0.32 + i * 0.07, 1.455]]); paint(g, pal.white, pal.ink, 0.014) }
        // A pot on, and everybody round it.
        for (const d of [-0.16, 0.16]) line(g, pal.ink, 0.03, [1.58 + d, 0.87], [1.58 - d * 0.15, 0.36])
        curve(g, [[1.49, 0.87], [1.48, 0.78], [1.54, 0.74], [1.58, 0.66], [1.63, 0.74], [1.68, 0.78], [1.67, 0.87]], true)
        paint(g, pal.red, pal.ink, 0.018)
        curve(g, [[1.5, 0.5], [1.5, 0.64], [1.58, 0.69], [1.66, 0.64], [1.66, 0.5]], true)
        paint(g, pal.brown, pal.ink, 0.022)
        for (const [x, c] of [[1.12, pal.green], [1.3, pal.pink], [1.86, pal.red]] as const) {
          curve(g, [[x - 0.1, 0.88], [x - 0.07, 0.62], [x + 0.07, 0.62], [x + 0.1, 0.88]], true)
          paint(g, c, pal.ink, 0.024)
          disc(g, x, 0.53, 0.07)
          paint(g, pal.white, pal.ink, 0.022)
          curve(g, [[x - 0.08, 0.5], [x, 0.4], [x + 0.08, 0.5]], true)
          paint(g, pal.brown, pal.ink, 0.018)
        }
        // The boat, tied to it.
        curve(g, [[2.02, 0.44], [2.16, 0.64], [2.62, 0.62], [2.78, 0.38], [2.5, 0.46], [2.26, 0.48]], true)
        paint(g, pal.brown, pal.ink, 0.03)
        line(g, pal.ink, 0.03, [2.4, 0.5], [2.4, 0.06])
        poly(g, [[2.42, 0.08], [2.68, 0.22], [2.42, 0.34]])
        paint(g, pal.white, pal.ink, 0.024)
      },
    },
    {
      w: 3, h: 1, max: 1,
      draw(g, pal) {
        // The fox is giving a sermon. It is on the subject of trust.
        line(g, pal.ink, 0.035, [0.05, 0.94], [2.95, 0.94])
        curve(g, [[0.18, 0.93], [0.26, 0.56], [0.44, 0.44], [0.6, 0.56], [0.68, 0.93]], true)
        paint(g, pal.deep, pal.ink, 0.03)
        curve(g, [[0.24, 0.9], [0.06, 0.86], [0.02, 0.64], [0.14, 0.7]], true)
        paint(g, pal.red, pal.ink, 0.024)
        for (const q of [[[0.22, 0.34], [0.14, 0.08], [0.36, 0.24]], [[0.46, 0.24], [0.6, 0.06], [0.6, 0.32]]] as Pt[][]) { poly(g, q); paint(g, pal.red, pal.ink, 0.026) }
        poly(g, [[0.31, 0.24], [0.4, 0.0], [0.5, 0.24]])
        paint(g, pal.gold, pal.ink, 0.024)
        line(g, pal.red, 0.026, [0.405, 0.08], [0.405, 0.22])
        curve(g, [[0.2, 0.34], [0.38, 0.22], [0.58, 0.3], [0.82, 0.46], [0.6, 0.52], [0.36, 0.54], [0.2, 0.46]], true)
        paint(g, pal.red, pal.ink, 0.028)
        curve(g, [[0.24, 0.46], [0.42, 0.42], [0.56, 0.46], [0.76, 0.475], [0.58, 0.515], [0.36, 0.53]], true)
        paint(g, pal.white)
        disc(g, 0.82, 0.455, 0.025)
        paint(g, pal.ink)
        oval(g, 0.52, 0.36, 0.024, 0.018)
        paint(g, pal.ink)
        line(g, pal.ink, 0.06, [0.52, 0.6], [0.84, 0.5])
        poly(g, [[0.92, 0.93], [0.98, 0.6], [1.12, 0.6], [1.18, 0.93]])
        paint(g, pal.brown, pal.ink, 0.028)
        poly(g, [[0.84, 0.6], [1.2, 0.46], [1.24, 0.54], [0.88, 0.68]])
        paint(g, pal.white, pal.ink, 0.024)
        for (const [i, x] of [1.6, 2.1, 2.6].entries()) frame(g, x, 0, 0, () => {
          for (const d of [-0.02, 0.1]) line(g, pal.gold, 0.034, [d, 0.76], [d, 0.92], [d - 0.08, 0.92])
          curve(g, [[-0.14, 0.6], [0.0, 0.52], [0.2, 0.52], [0.36, 0.44], [0.3, 0.7], [0.1, 0.8], [-0.1, 0.76]], true)
          paint(g, pal.white, pal.ink, 0.028)
          curve(g, [[0.04, 0.6], [0.2, 0.58], [0.26, 0.64], [0.1, 0.7]])
          paint(g, null, pal.ink, 0.018)
          curve(g, [[-0.08, 0.66], [-0.16, 0.44], [-0.06, 0.26 - (i % 2) * 0.05]])
          paint(g, null, pal.ink, 0.12)
          paint(g, null, pal.white, 0.07)
          disc(g, -0.08, 0.22 - (i % 2) * 0.05, 0.065)
          paint(g, pal.white, pal.ink, 0.024)
          poly(g, [[-0.13, 0.19 - (i % 2) * 0.05], [-0.27, 0.24 - (i % 2) * 0.05], [-0.13, 0.26 - (i % 2) * 0.05]])
          paint(g, pal.gold, pal.ink, 0.018)
          disc(g, -0.1, 0.2 - (i % 2) * 0.05, 0.014)
          paint(g, pal.ink)
        })
      },
    },
    {
      w: 2, h: 2, max: 1,
      draw(g, pal, rng) {
        // The scribe. You will notice the ears.
        g.beginPath()
        g.moveTo(0.1, 1.92)
        g.lineTo(0.1, 0.72)
        g.quadraticCurveTo(0.2, 0.14, 1, 0.06)
        g.quadraticCurveTo(1.8, 0.14, 1.9, 0.72)
        g.lineTo(1.9, 1.92)
        g.closePath()
        paint(g, pal.gold, pal.ink, 0.045)
        g.beginPath()
        g.moveTo(0.22, 1.8)
        g.lineTo(0.22, 0.76)
        g.quadraticCurveTo(0.3, 0.27, 1, 0.19)
        g.quadraticCurveTo(1.7, 0.27, 1.78, 0.76)
        g.lineTo(1.78, 1.8)
        g.closePath()
        paint(g, pal.deep, pal.ink, 0.028)
        poly(g, [[1.06, 1.8], [1.06, 1.24], [1.66, 1.0], [1.66, 1.8]])
        paint(g, pal.brown, pal.ink, 0.035)
        poly(g, [[0.98, 1.2], [1.68, 0.9], [1.74, 0.98], [1.04, 1.28]])
        paint(g, pal.white, pal.ink, 0.026)
        hare(g, pal, 0.68, 1.74, 1.9, 0.12)
        curve(g, [[0.4, 1.72], [0.42, 1.24], [0.66, 1.14], [0.9, 1.26], [0.94, 1.72]], true)
        paint(g, pal.brown, pal.ink, 0.032)
        line(g, pal.gold, 0.04, [0.42, 1.5], [0.93, 1.5])
        line(g, pal.ink, 0.11, [0.8, 1.32], [1.1, 1.22])
        line(g, pal.white, 0.065, [0.8, 1.32], [1.1, 1.22])
        curve(g, [[1.1, 1.22], [1.2, 0.94], [1.34, 0.78]])
        paint(g, null, pal.ink, 0.075)
        paint(g, null, pal.white, 0.04)
        for (let i = 0; i < 7; i++) { star(g, rng.range(0.34, 1.66), rng.range(0.42, 0.62), 0.018, 0.045, 5, rng.next()); paint(g, pal.gold) }
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal) {
        // A lion, by somebody who had had one described.
        for (const x of [0.62, 0.8, 1.28, 1.44]) { line(g, pal.ink, 0.12, [x, 0.66], [x + 0.02, 0.92], [x - 0.08, 0.92]); line(g, pal.gold, 0.065, [x, 0.66], [x + 0.02, 0.92], [x - 0.08, 0.92]) }
        curve(g, [[1.52, 0.5], [1.76, 0.56], [1.82, 0.3], [1.66, 0.2]])
        paint(g, null, pal.ink, 0.07)
        paint(g, null, pal.gold, 0.035)
        curve(g, [[1.66, 0.26], [1.52, 0.16], [1.66, 0.04], [1.78, 0.14]], true)
        paint(g, pal.red, pal.ink, 0.024)
        curve(g, [[0.5, 0.44], [0.9, 0.38], [1.36, 0.4], [1.56, 0.54], [1.48, 0.74], [1.0, 0.72], [0.58, 0.76]], true)
        paint(g, pal.gold, pal.ink, 0.034)
        for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU; frame(g, 0.46 + Math.cos(a) * 0.24, 0.42 + Math.sin(a) * 0.26, a, () => { curve(g, [[-0.08, -0.08], [0.1, -0.05], [0.16, 0.04], [0.02, 0.09]], true); paint(g, i % 2 ? pal.red : pal.brown, pal.ink, 0.02) }) }
        oval(g, 0.46, 0.42, 0.22, 0.24)
        paint(g, pal.gold, pal.ink, 0.03)
        for (const d of [-1, 1]) { oval(g, 0.45 + d * 0.085, 0.36, 0.036, 0.045); paint(g, pal.white, pal.ink, 0.018); disc(g, 0.44 + d * 0.085, 0.365, 0.015); paint(g, pal.ink); curve(g, [[0.38 + d * 0.085, 0.29], [0.45 + d * 0.085, 0.27], [0.52 + d * 0.085, 0.3]]); paint(g, null, pal.ink, 0.018) }
        line(g, pal.ink, 0.022, [0.46, 0.36], [0.44, 0.48], [0.49, 0.48])
        curve(g, [[0.36, 0.53], [0.46, 0.58], [0.56, 0.52]])
        paint(g, null, pal.ink, 0.024)
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal) {
        // A king, in case one is wanted.
        rect(g, 0.1, 0.06, 0.8, 1.86, pal.gold, pal.ink, 0.035)
        g.beginPath()
        g.moveTo(0.2, 1.82)
        g.lineTo(0.2, 0.56)
        g.quadraticCurveTo(0.24, 0.26, 0.5, 0.14)
        g.quadraticCurveTo(0.76, 0.26, 0.8, 0.56)
        g.lineTo(0.8, 1.82)
        g.closePath()
        paint(g, pal.green, pal.ink, 0.026)
        poly(g, [[0.24, 1.8], [0.34, 1.0], [0.5, 0.92], [0.66, 1.0], [0.76, 1.8]])
        paint(g, pal.red, pal.ink, 0.03)
        poly(g, [[0.43, 1.0], [0.57, 1.0], [0.6, 1.8], [0.4, 1.8]])
        paint(g, pal.white, pal.ink, 0.02)
        for (let i = 0; i < 6; i++) line(g, pal.ink, 0.022, [0.46 + (i % 2) * 0.07, 1.1 + i * 0.11], [0.46 + (i % 2) * 0.07, 1.14 + i * 0.11])
        curve(g, [[0.38, 0.74], [0.36, 1.0], [0.5, 1.1], [0.64, 1.0], [0.62, 0.74]], true)
        paint(g, pal.brown, pal.ink, 0.024)
        oval(g, 0.5, 0.76, 0.12, 0.14)
        paint(g, pal.white, pal.ink, 0.026)
        for (const d of [-1, 1]) { disc(g, 0.5 + d * 0.045, 0.74, 0.015); paint(g, pal.ink) }
        line(g, pal.red, 0.022, [0.46, 0.84], [0.54, 0.84])
        poly(g, [[0.36, 0.66], [0.34, 0.46], [0.43, 0.56], [0.5, 0.42], [0.57, 0.56], [0.66, 0.46], [0.64, 0.66]])
        paint(g, pal.gold, pal.ink, 0.024)
        line(g, pal.ink, 0.05, [0.72, 1.36], [0.72, 0.78])
        line(g, pal.gold, 0.025, [0.72, 1.36], [0.72, 0.78])
        disc(g, 0.72, 0.74, 0.05)
        paint(g, pal.gold, pal.ink, 0.02)
        disc(g, 0.3, 1.26, 0.075)
        paint(g, pal.gold, pal.ink, 0.024)
        line(g, pal.ink, 0.02, [0.3, 1.19], [0.3, 1.08])
        line(g, pal.ink, 0.02, [0.26, 1.13], [0.34, 1.13])
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal) {
        // Strawberries, and what is after them.
        const stem: Pt[] = [[0.5, 1.94], [0.62, 1.5], [0.36, 1.1], [0.6, 0.7], [0.44, 0.3], [0.56, 0.1]]
        curve(g, stem)
        paint(g, null, pal.ink, 0.06)
        paint(g, null, pal.green, 0.03)
        for (const [x, y, a] of [[0.6, 1.62, -0.5], [0.4, 1.2, 2.8], [0.52, 0.86, -0.2], [0.5, 0.5, 2.6], [0.5, 1.4, 3.5]] as const) leaf(g, x, y, a, 1.1, pal.green, pal.ink)
        for (const [x, y] of [[0.22, 1.5], [0.8, 1.16], [0.2, 0.86]] as const) {
          curve(g, [[x < 0.5 ? x + 0.26 : x - 0.28, y - 0.18], [x, y - 0.24], [x, y - 0.12]])
          paint(g, null, pal.ink, 0.024)
          curve(g, [[x - 0.11, y - 0.1], [x, y - 0.13], [x + 0.11, y - 0.1], [x + 0.07, y + 0.06], [x, y + 0.14], [x - 0.07, y + 0.06]], true)
          paint(g, pal.red, pal.ink, 0.024)
          for (const [a, b] of [[-0.04, -0.04], [0.04, -0.02], [0, 0.05]]) { disc(g, x + a, y + b, 0.012); paint(g, pal.gold) }
        }
        flower(g, pal, 0.78, 0.42, 0.13)
        flower(g, pal, 0.56, 0.1, 0.1)
        // Him.
        curve(g, [[0.84, 1.86], [0.7, 1.86], [0.58, 1.82], [0.54, 1.72], [0.6, 1.76]])
        paint(g, null, pal.ink, 0.075)
        paint(g, null, pal.pink, 0.045)
        disc(g, 0.76, 1.76, 0.12)
        paint(g, pal.gold, pal.ink, 0.024)
        disc(g, 0.77, 1.77, 0.06)
        paint(g, null, pal.ink, 0.018)
      },
    },
    {
      w: 1, h: 1, max: 1,
      draw(g, pal) {
        // The moon, who has heard all this before.
        curve(g, [[0.62, 0.08], [0.3, 0.16], [0.16, 0.5], [0.3, 0.84], [0.62, 0.92], [0.46, 0.74], [0.5, 0.6], [0.42, 0.54], [0.5, 0.46], [0.44, 0.28]], true)
        paint(g, pal.white, pal.ink, 0.032)
        disc(g, 0.35, 0.42, 0.022)
        paint(g, pal.ink)
        curve(g, [[0.3, 0.35], [0.36, 0.33], [0.41, 0.36]])
        paint(g, null, pal.ink, 0.018)
        curve(g, [[0.38, 0.66], [0.43, 0.67], [0.47, 0.65]])
        paint(g, null, pal.ink, 0.018)
        for (const [x, y, r] of [[0.76, 0.3, 0.1], [0.72, 0.62, 0.065], [0.88, 0.5, 0.05]] as const) { star(g, x, y, r * 0.42, r, 5, -Math.PI / 2); paint(g, pal.gold, pal.ink, 0.016) }
      },
    },
  ],
}

const TEXTS = [
  ['P', 'ila caerulea descendit', 'et ascendit, et iterum', 'descendit; nec finis est', 'itineris. Nihil novi sub', 'sole, neque sub luna,', 'nisi pila.'],
  ['O', 'mnis porta alia porta', 'est. Qui intrat, exit;', 'qui exit, intrat alibi.', 'Cochlea hoc scit, et', 'tacet. Lepus autem', 'hastam habet.'],
  ['Q', 'uis movet pilam? Alia', 'pila. Et illam? Machina.', 'Et machinam? Manus.', 'Et manum? Hic scriptor', 'lassus est, et cena', 'parata.'],
]
function text(g: G, pal: Pal, rng: Rng, w: number, h: number): void {
  const [cap, ...lines] = rng.pick(TEXTS)
  round(g, 0.14, 0.12, 0.84, 0.82, 0.03)
  paint(g, pal.gold, pal.ink, 0.03)
  rect(g, 0.21, 0.19, 0.7, 0.68, pal.deep, pal.ink, 0.02)
  for (let i = 0; i < 5; i++) leaf(g, 0.56, 0.53, (i / 5) * TAU, 0.95, pal.green, pal.gold)
  say(g, cap, 0.56, 0.56, 0.74, black, pal.gold, 1, pal.ink, 0.05)
  const step = 0.27
  const rows = Math.min(lines.length, Math.floor((h - 0.45) / step))
  g.save()
  g.font = '100px ' + black.replace('$ ', '')
  g.textBaseline = 'alphabetic'
  // One hand wrote it: one size, the largest that every line fits at.
  const s = lines.slice(0, rows).reduce((m, said, i) => Math.min(m, (w - 0.14 - (i < 3 ? 1.1 : 0.16)) / g.measureText(said).width), 0.0026)
  for (let i = 0; i < rows; i++) {
    const x = i < 3 ? 1.1 : 0.16
    const said = lines[i]
    g.save()
    g.translate(x, 0.36 + i * step + (i < 3 ? 0 : 0.07))
    g.scale(s, s * 1.12)
    g.fillStyle = i === 0 ? pal.red : pal.ink
    g.fillText(said, 0, 0)
    g.restore()
  }
  g.restore()
}
