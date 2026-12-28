import { H, W } from '../atlas'
import { BLUE, contraption, curve, disc, ends, even, exitOf, frame, gleam, inBall, kick, line, oval, paint, Path, poly, ramp01, rect, rim, round, row, runMarks, runOf, runPath, said, say, sliver, smooth, TAU, turned, type G, type Live, type Pal, type Pt, type Realm, type Rng } from '../kit'
import { cubic, shuttle, star } from '../figures'
import { bang, gumball } from '../great/modern'

/** A panel out of a comic, blown up until the dots show. Things are hit, and say so. */

const loud = 'italic 900 $ Impact, "Arial Black", "Inter Black", Inter, sans-serif'
const talk = 'italic 700 $ "Comic Neue", "Comic Sans MS", "Inter", sans-serif'

function dots(g: G, x: number, y: number, w: number, h: number, gap: number, ink: string, size: (u: number, v: number) => number): void {
  g.save()
  g.beginPath()
  g.rect(x, y, w, h)
  g.clip()
  g.fillStyle = ink
  g.beginPath()
  let r = 0
  for (let b = y; b < y + h + gap; b += gap * 0.87, r++) for (let a = x + (r % 2) * gap * 0.5; a < x + w + gap; a += gap) {
    const s = size((a - x) / w, (b - y) / h) * gap
    if (s <= 0.004) continue
    g.moveTo(a + s, b)
    g.arc(a, b, s, 0, TAU)
  }
  g.fill()
  g.restore()
}
function shout(g: G, pal: Pal, text: string, x: number, y: number, size: number, a: number, flip: 1 | -1 = 1, fill = pal.red): void {
  if (size < 0.01) return
  frame(g, x, y, a * flip, () => {
    say(g, text, 0.03 * flip, 0.035, size, loud, pal.ink, flip, pal.ink, 0.1)
    say(g, text, 0, 0, size, loud, fill, flip, pal.ink, 0.07)
    say(g, text, 0, 0, size, loud, fill, flip, pal.white, 0.012)
  })
}
const spiky = (i: number) => 0.8 + 0.35 * Math.abs(Math.sin(i * 12.9))

/* ------------------------------------------------------------------ a girl with a tear, and a drink with a straw */

const [PX, PY, PW, PH] = [-0.36, -1.42, 2.72, 3.7]
/** An eye, wide, with everything on it that a comic puts on an eye. `shut` closes it. */
function wide(g: G, pal: Pal, x: number, y: number, s: number, face: 1 | -1, shut: number): void {
  frame(g, x, y, 0, () => {
    const lid = 0.24 * (1 - shut) - 0.02
    g.save()
    curve(g, [[-0.44, 0.08], [-0.2, -lid], [0.12, -lid - 0.02], [0.42, 0.02], [0.2, 0.17], [-0.16, 0.18]], true)
    paint(g, pal.white, pal.ink, 0.04)
    g.clip()
    disc(g, 0.02, -0.01, 0.17)
    paint(g, pal.green, pal.ink, 0.04)
    disc(g, 0.02, -0.01, 0.085)
    paint(g, pal.ink)
    disc(g, 0.08, -0.07, 0.042)
    paint(g, pal.white)
    g.restore()
    curve(g, [[-0.5, 0.12], [-0.22, -lid - 0.01], [0.12, -lid - 0.04], [0.48, 0.03]])
    paint(g, null, pal.ink, 0.1)
    for (const q of [-0.36, -0.2, -0.02, 0.18, 0.36]) line(g, pal.ink, 0.045, [q, -lid + Math.abs(q) * 0.4 - 0.02], [q * 1.35 + 0.02, -lid + Math.abs(q) * 0.3 - 0.15 + shut * 0.2])
    curve(g, [[-0.4, 0.13], [-0.14, 0.2], [0.2, 0.19], [0.42, 0.05]])
    paint(g, null, pal.ink, 0.045)
    // The brow, up in the middle: it is all too much.
    curve(g, [[-0.34, -0.58], [-0.1, -0.55], [0.2, -0.46], [0.5, -0.26]])
    paint(g, null, pal.ink, 0.1)
  }, s * face, s)
}
/** She does not care. She would rather roll. */
const crying = contraption<{ well: number; run: number; fall: number }>({
  name: 'the girl who does not care',
  big: true,
  on: ['RRDDRR'],
  clear: () => [...row(3, -1), [2, 0], [0, 1], [2, 1], [0, 2]],
  make() {
    const p = new Path().to(-0.12, 0).hide(1.42, 0.2, 0.5)
    const well = p.t
    // It wells up, and hangs there, and then it goes.
    p.add({ from: [1.42, 0.2], to: [1.46, 0.36], dur: 0.42, portal: 'out' }).wait(0.16)
    const run = p.t
    p.coast(even([[1.46, 0.36], [1.55, 0.75], [1.56, 1.1], [1.42, 1.45], [1.3, 1.62]]), 0.5, 0.6, 24, 1.6)
    const fall = p.t
    p.hop(1.52, 2, 0.26, 0.02).to(2.5, 2)
    return { path: p, s: { well, run, fall } }
  },
  draw(l, s) {
    const { g, pal } = l
    const sob = kick(l.since(s.well), 0.3, 1.1)
    const y0 = Math.sin(l.clock * Math.PI) * 0.012 - sob * 0.02
    rect(g, PX, PY, PW, PH, pal.white)
    g.save()
    g.beginPath()
    g.rect(PX, PY, PW, PH)
    g.clip()
    dots(g, PX, PY, PW, PH, 0.17, pal.red, (_u, v) => 0.12 + 0.34 * v)
    // Hair, all round, in one great wave.
    curve(g, [[-0.8, 1.7], [-0.5, 0.4], [-0.5, -0.8], [0.2, -1.62], [1.4, -1.7], [2.3, -1.1], [2.5, 0], [2.24, 0.8], [2.42, 1.5], [2.1, 1.84], [1.86, 1.3], [1.9, 0.3], [0.4, -1.0], [0.0, 0.2], [0.02, 1.2], [-0.2, 1.8]], true)
    paint(g, pal.yellow, pal.ink, 0.06)
    // Neck, and a hand to hold it all up.
    curve(g, [[0.52, 1.5], [0.6, 2.4], [1.5, 2.4], [1.34, 1.3]], true)
    paint(g, pal.skin, pal.ink, 0.045)
    // The face.
    const cheek: Pt[] = [[-0.02, -0.2], [0.02, 0.6], [0.16, 1.2], [0.46, 1.64], [0.82, 1.86], [1.14, 1.72], [1.52, 1.3], [1.78, 0.6], [1.86, -0.1], [1.7, -0.9], [1.0, -1.2], [0.2, -0.9]]
    frame(g, 0, y0, 0, () => {
      curve(g, cheek, true)
      paint(g, pal.white, pal.ink, 0.06)
      g.save()
      g.clip()
      dots(g, -0.1, -1.2, 2.1, 3.1, 0.135, pal.red, () => 0.2)
      g.restore()
      const blink = kick(l.since(s.well - 0.34), 0.12, 0.34)
      wide(g, pal, 0.46, 0.24, 0.86, -1, blink)
      wide(g, pal, 1.32, 0.2, 0.86, 1, Math.max(blink, 0.18))
      curve(g, [[0.84, 0.3], [0.78, 0.7], [0.7, 0.9], [0.82, 0.98]])
      paint(g, null, pal.ink, 0.045)
      line(g, pal.ink, 0.045, [0.98, 0.95], [1.04, 0.92])
      // The mouth, which trembles.
      const m = Math.sin(l.clock * 26) * 0.012 * sob
      frame(g, 0.85, 1.36 + m, 0, () => {
        curve(g, [[-0.32, 0.02], [-0.14, -0.13], [0, -0.08], [0.14, -0.14], [0.33, 0.0], [0.16, 0.17], [0, 0.2], [-0.16, 0.17]], true)
        paint(g, pal.red, pal.ink, 0.045)
        curve(g, [[-0.26, 0.02], [-0.08, -0.02], [0.1, -0.02], [0.27, 0.01], [0.08, 0.05 + sob * 0.03], [-0.08, 0.05 + sob * 0.03]], true)
        paint(g, pal.white, pal.ink, 0.026)
        line(g, pal.white, 0.03, [-0.08, 0.14], [0.06, 0.145])
      })
      // Where it has been.
      const k = l.since(s.run)
      const down = s.fall - s.run
      // It dries from the top.
      const [from, to] = [0.26 + ramp01(k, down, down + 0.5) * 1.5, k < down ? l.at(s.run + k).y : 1.72]
      if (to > from) {
        g.save()
        g.beginPath()
        g.rect(1, from, 1, to - from)
        g.clip()
        curve(g, [[1.44, 0.34], [1.55, 0.75], [1.56, 1.1], [1.42, 1.45], [1.3, 1.62]])
        paint(g, null, pal.ink, 0.2)
        paint(g, null, pal.white, 0.13)
        g.restore()
      }
    })
    // The fringe, over one side of it.
    curve(g, [[-0.1, 0.05], [0.0, -0.6], [0.5, -1.0], [1.3, -0.96], [1.86, -0.4], [2.0, 0.3], [2.2, -0.4], [1.9, -1.2], [1.0, -1.7], [0.0, -1.5], [-0.5, -0.8]], true)
    paint(g, pal.yellow, pal.ink, 0.055)
    for (const pts of [[[0.1, -0.8], [0.6, -1.2], [1.3, -1.24]], [[0.9, -1.4], [1.6, -1.26], [1.98, -0.8]], [[2.1, 0.5], [2.06, 1.0], [2.22, 1.5]], [[1.7, -0.86], [1.94, -0.4], [2.02, 0.0]]] as Pt[][]) { curve(g, pts); paint(g, null, pal.ink, 0.045) }
    g.restore()
    // The panel, open where there is a way in and a way out.
    g.save()
    g.lineCap = 'butt'
    line(g, pal.ink, 0.085, [PX, 0.3], [PX, PY + PH], [PX + PW + 0.04, PY + PH])
    line(g, pal.ink, 0.085, [PX, -0.3], [PX, PY], [PX + PW, PY], [PX + PW, 1.72])
    g.restore()
    if (l.since(s.fall) < 0.8) shout(g, pal, 'SOB!', l.flip < 0 ? 1.94 : 1.9, 1.5, 0.4 * said(l.since(s.fall), 0.8), -0.12, l.flip)
  },
  over(l) {
    const { g, pal } = l
    // A lock of it, that the ball goes in behind.
    g.save()
    g.beginPath()
    g.rect(PX + 0.04, PY, 1, PH)
    g.clip()
    curve(g, [[-0.6, -1.0], [-0.1, -0.6], [0.14, 0.0], [0.04, 0.6], [0.2, 1.2], [-0.04, 1.9], [-0.6, 1.9]], true)
    paint(g, pal.yellow, pal.ink, 0.055)
    curve(g, [[-0.28, -0.6], [-0.06, -0.1], [-0.12, 0.6], [0.02, 1.1], [-0.12, 1.6]])
    paint(g, null, pal.ink, 0.04)
    g.restore()
  },
})

const STRAW: Pt[] = [[1.0, 0.98], [1.0, 0.3], [0.98, -0.3], [1.1, -0.75], [1.5, -1.1], [1.7, -1.55], [1.5, -1.98], [1.08, -2.12], [0.64, -1.96], [0.46, -1.55], [0.62, -1.14], [1.0, -0.96], [1.5, -0.98], [2.0, -1.26], [2.2, -1.8], [2.0, -2.28], [1.6, -2.6], [1.38, -2.95]]
/** The two ends of it, as far as where it goes over itself. */
const [UNDER, OVER] = (() => {
  const at = even(STRAW)
  const some = (a: number, b: number): Pt[] => Array.from({ length: 40 }, (_, i) => at(a + ((b - a) * i) / 39))
  return [some(0, 0.6), some(0.57, 1)]
})()
const LIPS: Pt = [1.36, -3.06]
/** Somebody is thirsty. That is all we are told of them. */
const straw = contraption<{ splash: number; gulp: number; spit: number }>({
  name: 'the crazy straw',
  big: true,
  on: ['RRUUURR'],
  clear: () => [...row(3, 1), [0, -1], [0, -2], [0, -3], [2, 0], [2, -1], [2, -2]],
  leans: () => [[2, -4], [3, -4]],
  make() {
    const p = new Path().to(-0.02, 0).hop(0.7, 0.24, 0.5, 0.6)
    const splash = p.t
    p.along(even([[0.7, 0.24], [0.66, 0.7], [0.8, 1.0], [1.0, 0.98]]), 0.42, 12)
    p.coast(even(STRAW), 2.2, 3.1, 70, -1.4)
    const gulp = p.t
    p.hide(1.4, -3.22, 0.08).wait(0.3, true)
    const spit = p.t
    p.hop(2.5, -3, 0.46, 0.16)
    return { path: p, s: { splash, gulp, spit } }
  },
  draw(l, s) {
    const { g, pal } = l
    line(g, pal.ink, 0.085, [-0.5, 0.24], [0.1, 0.24])
    line(g, pal.yellow, 0.03, [-0.5, 0.24], [0.1, 0.24])
    // The glass, and what is in it, on a mat.
    oval(g, 1, 1.4, 0.72, 0.1)
    paint(g, pal.white, pal.ink, 0.04)
    const glass: Pt[] = [[0.3, -0.34], [0.52, 1.36], [1.48, 1.36], [1.7, -0.34]]
    poly(g, glass)
    paint(g, pal.white, pal.ink, 0.06)
    const k = l.since(s.splash)
    const lap = (x: number) => 0.02 + Math.sin(x * 7 + l.clock * TAU) * 0.018 + kick(k, 0.06, 0.6) * Math.cos((x - 0.7) * 9 - k * 12) * 0.07
    g.save()
    poly(g, glass)
    g.clip()
    g.beginPath()
    g.moveTo(0.2, 1.4)
    for (let x = 0.2; x <= 1.85; x += 0.1) g.lineTo(x, lap(x))
    g.lineTo(1.8, 1.4)
    g.closePath()
    paint(g, pal.yellow, pal.ink, 0.045)
    dots(g, 0.4, 0.5, 1.3, 0.95, 0.14, pal.red, (_u, v) => 0.36 * v)
    for (const [x, y, a] of [[1.34, 0.24, 0.3], [0.62, 0.38, -0.2], [1.26, 0.66, 0.7]]) frame(g, x, y + Math.sin(l.clock * Math.PI + x * 5) * 0.02, a, () => { round(g, -0.14, -0.14, 0.28, 0.28, 0.05); paint(g, 'rgba(255,255,255,0.75)', pal.ink, 0.034); line(g, pal.white, 0.03, [-0.07, -0.07], [0.05, -0.08]) })
    for (let i = 0; i < 7; i++) { const f = (l.clock * 0.5 + i * 0.29) % 1; disc(g, 0.62 + ((i * 0.37) % 1) * 0.8, 1.3 - f * 1.2, 0.028 + (i % 3) * 0.012); paint(g, pal.white, pal.ink, 0.016) }
    g.restore()
    poly(g, glass, false)
    paint(g, null, pal.ink, 0.06)
    line(g, pal.white, 0.055, [0.46, 0.1], [0.6, 1.1])
    // A slice of something on the rim.
    frame(g, 1.68, -0.42, 0.3, () => {
      disc(g, 0, 0, 0.3)
      paint(g, pal.yellow, pal.ink, 0.05)
      disc(g, 0, 0, 0.22)
      paint(g, pal.white)
      for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; poly(g, [[Math.cos(a) * 0.04, Math.sin(a) * 0.04], [Math.cos(a - 0.34) * 0.19, Math.sin(a - 0.34) * 0.19], [Math.cos(a + 0.34) * 0.19, Math.sin(a + 0.34) * 0.19]]); paint(g, pal.yellow) }
    })
    if (k < 0.5) for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.34; disc(g, 0.7 + Math.cos(a) * (0.1 + k * 0.8), 0 + Math.sin(a) * k * 1.7 + k * k * 2.4, 0.055 * (1 - k)); paint(g, pal.yellow, pal.ink, 0.024) }
    // The lips, and the straw between them.
    const pull = 0.5 + 0.5 * Math.sin(l.clock * TAU * 2)
    const spit = kick(l.since(s.spit), 0.06, 0.4)
    const gulp = kick(l.since(s.gulp), 0.1, 0.32)
    mouth(l, pull, spit, gulp, false)
    for (const part of [UNDER, OVER]) {
      poly(g, part, false)
      g.save()
      g.lineCap = 'butt'
      paint(g, null, pal.ink, 0.56)
      paint(g, null, pal.white, 0.45)
      g.setLineDash([0.11, 0.33])
      paint(g, null, '#ffb0a8', 0.45)
      g.restore()
    }
    oval(g, STRAW[0][0], STRAW[0][1] + 0.02, 0.28, 0.07)
    paint(g, pal.white, pal.ink, 0.04)
    if (l.since(s.spit) < 0.6) shout(g, pal, 'PTUI!', l.flip < 0 ? 2.3 : 2.34, -3.5, 0.3 * said(l.since(s.spit), 0.6), -0.12, l.flip)
  },
  over(l, s) {
    const { g, pal } = l
    // The near side of the straw.
    curve(g, STRAW)
    g.save()
    g.globalAlpha *= 0.8
    g.translate(-0.1, -0.02)
    paint(g, null, pal.white, 0.045)
    g.restore()
    mouth(l, 0.5 + 0.5 * Math.sin(l.clock * TAU * 2), kick(l.since(s.spit), 0.06, 0.4), kick(l.since(s.gulp), 0.1, 0.32), true)
  },
})
/** The under lip, or the upper. */
function mouth(l: Live, pull: number, spit: number, gulp: number, upper: boolean): void {
  const { g, pal } = l
  frame(g, ...LIPS, 0, () => {
    if (!upper) {
      curve(g, [[-0.62, -0.02], [-0.3, -0.12], [0.3, -0.12], [0.62, -0.02], [0.44, 0.3], [0, 0.44], [-0.44, 0.3]], true)
      paint(g, pal.red, pal.ink, 0.06)
      curve(g, [[-0.44, -0.02], [0, -0.1], [0.44, -0.02], [0, 0.12]], true)
      paint(g, pal.ink)
      curve(g, [[-0.3, 0.24], [-0.1, 0.33], [0.06, 0.34]])
      paint(g, null, pal.white, 0.055)
    } else {
      curve(g, [[-0.66, 0.0], [-0.42, -0.26], [-0.18, -0.46], [0, -0.38], [0.18, -0.46], [0.42, -0.26], [0.66, 0.0], [0.3, 0.02], [0, 0.06], [-0.3, 0.02]], true)
      paint(g, pal.red, pal.ink, 0.06)
      curve(g, [[-0.36, -0.2], [-0.22, -0.31], [-0.1, -0.3]])
      paint(g, null, pal.white, 0.05)
    }
  }, 1 - pull * 0.05 - gulp * 0.12 + spit * 0.06, 1 + pull * 0.05 + gulp * 0.06 + spit * 0.14)
}

export const pop: Realm = {
  id: 'pop',
  school: 'Comic panel, four inks',
  names: [['Meanwhile, at', 'Suddenly!', 'Later That Day,', 'It Was Then that'], ['the Glove Factory', 'BWONK', 'Somebody Rolled', 'the Soup Went By', 'Brad Looked Up', 'It All Came Round']],
  pals: [
    { ground: '#fff4dd', ink: '#141210', red: '#e5322b', yellow: '#ffd321', white: '#fffdf6', skin: '#ffcdb0', green: '#2fa866', deep: '#e5322b', glow: '#ffd321' },
    { ground: '#ffe9a8', ink: '#161014', red: '#e8467c', yellow: '#ffc21a', white: '#fffaf0', skin: '#ffc7a8', green: '#22a08a', deep: '#141210', glow: '#ffc21a' },
    { ground: '#f3f7ec', ink: '#10140f', red: '#ef4b23', yellow: '#f9dc3c', white: '#ffffff', skin: '#ffd2b4', green: '#46b04a', deep: '#ef4b23', glow: '#ffffff' },
  ],
  ring: { fill: '#ffd321', ink: '#141210', lw: 0.05 },
  // Its shade is dots, like everything else's.
  ball: (g, b, pal) => {
    inBall(g, b, BLUE, (h, r) => {
      turned(h, b, sliver('#86a6f6', 0.14))
      h.fillStyle = 'rgba(10,26,110,0.5)'
      h.beginPath()
      for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) {
        const [px, py] = [(x + (y & 1) / 2) * r * 0.27, y * r * 0.235]
        const q = Math.min(0.11, (px + py) / r * 0.09 - 0.015)
        if (q <= 0.02) continue
        h.moveTo(px + q * r, py)
        h.arc(px, py, q * r, 0, TAU)
      }
      h.fill()
      gleam(h, r, '#ffffff')
    })
    rim(g, b, pal.ink, 0.038)
  },
  ground(g, pal, rng) {
    rect(g, 0, 0, W, H, pal.ground)
    const c = rng.int(0, 3)
    if (c === 0) dots(g, 0, 0, W, H, 0.14, pal.red, (_u, v) => 0.12 + 0.3 * v)
    else if (c === 1) dots(g, 0, 0, W, H, 0.14, pal.red, (u, v) => 0.42 * Math.max(0, 1 - Math.hypot(u - 0.5, v - 0.5) * 1.3))
    else {
      // Out from the middle.
      const turn = rng.range(0.03, 0.09)
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * TAU + turn
        poly(g, [[W / 2, H / 2], [W / 2 + Math.cos(a) * 7, H / 2 + Math.sin(a) * 7], [W / 2 + Math.cos(a + 0.12) * 7, H / 2 + Math.sin(a + 0.12) * 7]])
        paint(g, pal.yellow)
      }
      dots(g, 0, 0, W, H, 0.14, pal.red, (u, v) => 0.3 * Math.max(0, Math.hypot(u - 0.5, v - 0.5) * 1.6 - 0.4))
    }
    rect(g, 0.03, 0.03, W - 0.06, H - 0.06, null, pal.ink, 0.07)
  },
  track(g, pal, run) {
    g.lineCap = 'butt'
    runPath(g, run)
    paint(g, null, pal.ink, 0.68)
    paint(g, null, pal.white, 0.56)
    g.fillStyle = pal.red
    runMarks(run, 0.11, (x, y, a) => { for (const [d, r] of [[0.21, 0.03], [0.12, 0.019]] as const) disc(g, x - Math.sin(a) * d, y + Math.cos(a) * d, r).fill() })
    runMarks(run, 0.5, (x, y, a) => frame(g, x, y, a, () => { poly(g, [[0.07, 0], [-0.05, -0.08], [-0.05, 0.08]]); paint(g, pal.yellow, pal.ink, 0.022) }))
    ends(run, (x, y, a) => frame(g, x, y, a, () => { round(g, -0.13, -0.4, 0.15, 0.8, 0.05); paint(g, pal.yellow, pal.ink, 0.055) }))
  },
  kit: [
    gumball,
    crying,
    straw,
    bang,
    contraption<{ hold: number; hit: number }>({
      name: 'the glove',
      weight: 2.4,
      on: ['RRRR', 'RRR'],
      clear: (on) => row(runOf(on), -1),
      leans: (on) => [[-1, -1], [runOf(on), -1]],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.stop(0.05, 0)
        const hold = p.t
        p.wait(0.42)
        const hit = p.t
        // Off like a shot, along the pipe, and down to a roll by the end of it.
        const [dur, far] = [0.18 + n * 0.17, n - 0.55]
        p.add({ from: [0.05, 0], to: [n - 0.5, 0], dur, ramp: [(2 * far) / dur - 1.8, 1.8] })
        return { path: p, s: { hold, hit } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const k = l.since(s.hit)
        const u = l.until(s.hit)
        line(g, pal.ink, 0.08, [-0.5, 0.24], [n - 0.5, 0.24])
        line(g, pal.yellow, 0.026, [-0.5, 0.24], [n - 0.5, 0.24])
        if (k < 0.75) {
          const f = Math.min(1, k / 0.07) * (1 - ramp01(k, 0.55, 0.75))
          frame(g, 0.42, -0.24, 0, () => {
            star(g, 0, 0, 0.3, 0.66, 13, 0.1, spiky)
            paint(g, pal.yellow, pal.ink, 0.05)
            star(g, 0, 0, 0.18, 0.4, 13, 0.3, spiky)
            paint(g, pal.white, pal.ink, 0.03)
          }, f)
          shout(g, pal, 'BWONK!', l.flip < 0 ? n - 1.3 : n - 1.25, -0.78, 0.44 * said(k, 0.75), -0.14, l.flip)
        }
        // The reach of it: scissors from the corner.
        const out = u < 0.07 ? 1 - u / 0.07 : k < 0.12 ? 1 : u < 0.5 ? -0.12 * smooth(1 - (u - 0.07) / 0.43) : 1 - smooth(ramp01(k, 0.12, 0.9))
        const a = 1.02
        const reach = 0.42 + out * 0.6
        const bx = -0.53
        const by = -1.42
        // Bolted to a post, off the end of the pipe.
        line(g, pal.ink, 0.13, [-0.47, -0.34], [-0.47, by])
        line(g, pal.white, 0.055, [-0.47, -0.34], [-0.47, by])
        frame(g, bx, by, a, () => {
          round(g, -0.11, -0.22, 0.12, 0.44, 0.03)
          paint(g, pal.yellow, pal.ink, 0.045)
          for (const y of [-0.15, 0.15]) { disc(g, -0.05, y, 0.024); paint(g, pal.ink) }
          const seg = 5
          for (let i = 0; i < seg; i++) {
            const x0 = (i / seg) * reach
            const x1 = ((i + 1) / seg) * reach
            const w = 0.17 - out * 0.05
            for (const d of [-1, 1]) {
              line(g, pal.ink, 0.075, [x0, -w * d], [x1, w * d])
              line(g, '#c9c5bd', 0.034, [x0, -w * d], [x1, w * d])
            }
          }
          frame(g, reach + 0.05, 0, 0, () => {
            round(g, -0.06, -0.15, 0.13, 0.3, 0.03)
            paint(g, pal.white, pal.ink, 0.04)
            curve(g, [[0.05, -0.17], [0.24, -0.25], [0.44, -0.18], [0.5, 0], [0.42, 0.17], [0.22, 0.22], [0.05, 0.16]], true)
            paint(g, pal.red, pal.ink, 0.05)
            curve(g, [[0.12, -0.14], [0.26, -0.33], [0.4, -0.26], [0.34, -0.1]])
            paint(g, pal.red, pal.ink, 0.045)
            curve(g, [[0.2, 0.11], [0.32, 0.12], [0.4, 0.06]])
            paint(g, null, pal.white, 0.035)
          })
        })
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the scissor jack',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0, 0.02)
        const a = p.t
        p.in(0, 1.1 - n, 0.36 * n + 0.18)
        const b = p.t
        p.to(0, 0.5 - n)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const f = shuttle(l, s.a, s.b)
        const y = 0.24 + (1.08 - n) * f
        const seg = n + 1
        const h = (0.44 - y) / seg
        for (let i = 0; i < seg; i++) {
          const w = Math.sqrt(Math.max(0.01, 0.13 - h * h * 0.3))
          for (const d of [-1, 1]) {
            line(g, pal.ink, 0.085, [-w * d, 0.44 - i * h], [w * d, 0.44 - (i + 1) * h])
            line(g, i % 2 ? pal.yellow : pal.red, 0.04, [-w * d, 0.44 - i * h], [w * d, 0.44 - (i + 1) * h])
          }
          disc(g, 0, 0.44 - (i + 0.5) * h, 0.032)
          paint(g, pal.white, pal.ink, 0.024)
        }
        rect(g, -0.42, y - 0.04, 0.84, 0.09, pal.yellow, pal.ink, 0.045)
        rect(g, -0.42, 0.42, 0.84, 0.08, pal.ink)
        for (const d of [-1, 1]) if (l.since(s.a) < s.b - s.a) line(g, pal.ink, 0.03, [d * 0.46, y + 0.16], [d * 0.46, y + 0.42])
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the lipstick',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0, -0.24)
        const a = p.t
        p.in(0, 1.02 - n, 0.4 * n + 0.1, 'out')
        const b = p.t
        p.to(0, 0.5 - n)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal, n, flip } = l
        const k = l.since(s.a)
        const up = k < s.b - s.a
        const f0 = shuttle(l, s.a, s.b)
        const f = up ? 1 - (1 - f0) ** 2 : f0
        const y = -0.24 + (1.26 - n) * f + 0.13
        // It has been winding up to this.
        curve(g, [[-0.17, 0.2], [-0.17, y + 0.16], [-0.13, y + 0.08], [0.02, y - 0.02], [0.13, y - 0.05], [0.17, y + 0.02], [0.17, 0.2]])
        g.closePath()
        paint(g, pal.red, pal.ink, 0.05)
        line(g, pal.white, 0.045, [-0.08, 0.02], [-0.08, y + 0.2])
        for (let q = y + 0.24; q < -0.04; q += 0.13) { disc(g, 0.1, q, 0.026); paint(g, pal.ink); disc(g, 0.04, q + 0.065, 0.016); paint(g, pal.ink) }
        rect(g, -0.23, -0.02, 0.46, 0.2, pal.yellow, pal.ink, 0.045)
        line(g, pal.white, 0.035, [-0.13, 0.02], [-0.13, 0.14])
        rect(g, -0.31, 0.16, 0.62, 0.32, pal.ink, pal.ink, 0.045)
        // The foot of it turns, and out it comes.
        for (let i = -1; i < 7; i++) { const a = ((i + ((f * 5) % 1)) / 6) * Math.PI; if (a > 0.15 && a < 2.99) line(g, pal.yellow, 0.02 + Math.sin(a) * 0.02, [-Math.cos(a) * 0.28, 0.24], [-Math.cos(a) * 0.28, 0.42]) }
        const w = l.since(s.b)
        if (w < 0.62) shout(g, pal, 'MWAH!', 0.02, 1.02 - n + 0.36, 0.25 * said(w, 0.62), -0.14, flip)
      },
    }),
    contraption<{ in: number; up: number; cx: number }>({
      name: 'the toaster',
      weight: 2,
      on: ['RUR', 'RURR', 'RRUR', 'RRURR'],
      // What it has to say is said beside it.
      clear: (on) => (on.startsWith('RR') ? [[0, -1], [2, 0]] : [[1, 0]]),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const [ex, ey] = exitOf(on)
        const p = new Path()
        if (cx) p.to(0.36, 0)
        p.hop(cx - 0.02, -0.08, cx ? 0.36 : 0.3, 0.22).in(cx, 0.3, 0.12)
        const at = p.t
        p.wait(0.3, true)
        const up = p.t
        p.hop(ex, ey, 0.34 + (ex - cx) * 0.24, 0.5)
        return { path: p, s: { in: at, up, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const x = s.cx
        if (x) { line(g, pal.ink, 0.085, [-0.5, 0.24], [0.5, 0.24]); line(g, pal.yellow, 0.03, [-0.5, 0.24], [0.5, 0.24]) }
        // The slice that goes up with it, and drops back in.
        const k = l.since(s.up)
        const y = k < 0.7 ? -1.15 * Math.sin((k / 0.7) * Math.PI) : 0
        frame(g, x + 0.05, 0.1 + y, k < 0.7 ? Math.sin((k / 0.7) * Math.PI) * -0.5 : 0, () => {
          curve(g, [[-0.2, 0.18], [-0.21, -0.02], [-0.25, -0.14], [-0.12, -0.24], [0.12, -0.24], [0.25, -0.14], [0.21, -0.02], [0.2, 0.18]], true)
          paint(g, pal.yellow, pal.ink, 0.045)
          curve(g, [[-0.13, 0.12], [-0.15, -0.06], [0, -0.16], [0.15, -0.06], [0.13, 0.12]], true)
          paint(g, '#fff0b8')
        })
        if (k < 0.55) shout(g, pal, 'TING!', x + (l.flip < 0 ? 0.62 : 0.58), -0.24 - k * 0.12, 0.26 * said(k, 0.55), -0.14, l.flip, pal.yellow)
      },
      over(l, s) {
        const { g, pal } = l
        const x = s.cx
        const hot = l.since(s.in) < s.up - s.in
        const jolt = kick(l.since(s.up), 0.05, 0.25)
        frame(g, x, 0.48 - jolt * 0.05, 0, () => {
          for (const d of [-0.28, 0.28]) { round(g, d - 0.07, -0.05, 0.14, 0.09, 0.03); paint(g, pal.ink) }
          round(g, -0.42, -0.46, 0.84, 0.44, 0.13)
          paint(g, pal.red, pal.ink, 0.055)
          round(g, -0.33, -0.36, 0.5, 0.25, 0.06)
          paint(g, pal.white, pal.ink, 0.034)
          for (const q of [-0.23, -0.08, 0.07]) line(g, hot ? pal.red : pal.ink, hot ? 0.05 : 0.024, [q, -0.31], [q, -0.16])
          // Its handle: down, and up with a bang.
          const h = hot ? -0.12 : -0.36
          line(g, pal.ink, 0.06, [0.42, h], [0.54, h])
          round(g, 0.49, h - 0.055, 0.1, 0.11, 0.04)
          paint(g, pal.yellow, pal.ink, 0.034)
        }, 1, 1 + jolt * 0.1)
      },
    }),
    contraption<{ on: number; hit: number; cx: number }>({
      name: 'the step-on can',
      weight: 2.4,
      on: ['RUR', 'RURR', 'RRUR', 'RRURR'],
      clear: (on) => (on.startsWith('RR') ? [[1, 1], [2, 0], [2, 1]] : [[0, 1], [1, 0], [1, 1]]),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path().to(cx - 0.06, 0)
        const at = p.t
        p.wait(0.13)
        const hit = p.t
        p.hop(cx + 0.4, -1, 0.44, 0.34).to(...exitOf(on))
        return { path: p, s: { on: at, hit, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const k = l.since(s.hit)
        const u = l.until(s.hit)
        const ex = l.at(1e9).x
        for (const [a, b, y] of [[-0.5, s.cx - 0.34, 0.24], [s.cx + 0.36, ex, -0.76]]) if (b - a > 0.2) { line(g, pal.ink, 0.085, [a, y], [b, y]); line(g, pal.yellow, 0.03, [a, y], [b, y]) }
        const press = u < 0.09 ? smooth(1 - u / 0.09) : k < 0.3 ? 1 : 1 - smooth(ramp01(k, 0.3, 0.7))
        const lift = u < 0.09 ? 0 : k < 0.07 ? smooth(k / 0.07) : k < 0.42 ? 1 : 1 - ramp01(k, 0.42, 0.62) ** 2
        const clap = kick(l.since(s.hit + 0.62), 0.03, 0.2)
        frame(g, s.cx, 0, 0, () => {
          // The rest of her is in some other picture.
          g.save()
          rect(g, 0.42, -0.42, 1.04, 1.86, pal.yellow, pal.ink, 0.05)
          g.beginPath()
          g.rect(0.445, -0.395, 0.99, 1.81)
          g.clip()
          dots(g, 0.44, -0.4, 1, 1.84, 0.13, pal.white, (_, v) => 0.44 - v * 0.34)
          g.translate(0, press * 0.1 - 0.07)
          curve(g, [[0.98, -0.7], [0.92, -0.2], [0.96, 0.2], [0.92, 0.7], [0.86, 0.98], [1.06, 1.06], [1.13, 0.86], [1.26, 0.42], [1.32, 0.02], [1.3, -0.3], [1.36, -0.7]], true)
          paint(g, pal.skin, pal.ink, 0.045)
          curve(g, [[1.04, -0.3], [1.06, 0.2], [1.0, 0.66]])
          paint(g, null, pal.white, 0.035)
          // A shoe that means it.
          poly(g, [[1.06, 1.02], [1.2, 1.02], [1.16, 1.4], [1.1, 1.4]])
          paint(g, pal.red, pal.ink, 0.04)
          curve(g, [[0.8, 0.98], [0.94, 1.06], [1.1, 0.94], [1.22, 1.0], [1.18, 1.12], [1.0, 1.16], [0.84, 1.26], [0.62, 1.32], [0.5, 1.27], [0.56, 1.18], [0.7, 1.1]], true)
          paint(g, pal.red, pal.ink, 0.045)
          curve(g, [[0.6, 1.2], [0.7, 1.15], [0.8, 1.07]])
          paint(g, null, pal.white, 0.03)
          g.restore()
          rect(g, 0.42, -0.42, 1.04, 1.86, null, pal.ink, 0.05)
          // The pedal.
          line(g, pal.ink, 0.075, [0.3, 1.36], [0.66, 1.3 + press * 0.08])
          // The can.
          poly(g, [[-0.36, 0.3], [0.36, 0.3], [0.31, 1.44], [-0.31, 1.44]])
          paint(g, pal.white, pal.ink, 0.05)
          g.save()
          poly(g, [[-0.36, 0.3], [0.36, 0.3], [0.31, 1.44], [-0.31, 1.44]])
          g.clip()
          dots(g, -0.36, 0.3, 0.72, 1.14, 0.09, pal.red, (a) => Math.max(0, a - 0.28) * 0.62)
          for (const x of [-0.2, -0.1]) line(g, pal.ink, 0.02, [x, 0.36], [x * 0.88, 1.4])
          g.restore()
          rect(g, -0.32, 1.34, 0.64, 0.11, pal.red, pal.ink, 0.04)
          if (lift > 0.02) { poly(g, [[-0.34, 0.3], [0.34, 0.3], [0.33, 0.37], [-0.33, 0.37]]); paint(g, pal.ink) }
          frame(g, 0.37, 0.29, lift * 1.25 - clap * 0.05, () => {
            curve(g, [[-0.76, 0.03], [-0.72, -0.05], [-0.4, -0.085], [-0.05, -0.05], [0.0, 0.03]])
            g.closePath()
            paint(g, pal.red, pal.ink, 0.045)
            line(g, pal.white, 0.026, [-0.62, -0.03], [-0.44, -0.045])
          })
        })
        if (k < 0.6) shout(g, pal, 'CLANG!', s.cx - 0.02, 0.8, 0.27 * said(k, 0.6), -0.16, l.flip, pal.yellow)
      },
    }),
    contraption<{ slip: number; land: number; cx: number }>({
      name: 'the banana skin',
      weight: 1.8,
      on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      clear: (on) => (on.startsWith('RR') ? [[0, 1]] : []),
      leans: (on) => row(2, -1, on.startsWith('RR') ? 1 : 0),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const [ex, ey] = exitOf(on)
        const p = new Path().to(cx - 0.16, 0)
        const slip = p.t
        p.hop(cx + 0.06, 0.98, 0.46, 0.34)
        const land = p.t
        p.hop(cx + 0.36, ey, 0.18, 0.1).to(ex, ey)
        return { path: p, s: { slip, land, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const x = s.cx
        for (const [a, b, y] of [[-0.5, x - 0.02, 0.24], [x - 0.34, l.at(1e9).x, 1.24]]) { line(g, pal.ink, 0.085, [a, y], [b, y]); line(g, pal.yellow, 0.03, [a, y], [b, y]) }
        const k = l.since(s.slip)
        const f = Math.min(1, k / 0.8)
        // The skin goes one way, round and round, and is back in its place in time for the next.
        const hop = Math.sin(f * Math.PI)
        const splat = kick(l.since(s.slip + 0.8), 0.05, 0.3)
        frame(g, x - 0.14 + hop * 0.34, 0.2 - hop * 0.66, f < 1 ? f * TAU : 0, () => {
          for (const [d, w] of [[-1, 0.36], [1, 0.36], [0.24, 0.2]]) {
            curve(g, [[0, -0.1], [d * w * 0.5, -0.12], [d * w, 0.0], [d * w * 1.12, 0.05], [d * w * 0.8, 0.05], [d * w * 0.3, 0.02]], true)
            paint(g, pal.yellow, pal.ink, 0.04)
          }
          round(g, -0.045, -0.2, 0.09, 0.12, 0.03)
          paint(g, pal.ink)
        }, 1 + splat * 0.12, 1 - splat * 0.3)
        const q = l.since(s.land)
        if (q < 0.55) {
          for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.5; frame(g, x + 0.06 + Math.cos(a) * (0.34 + q * 0.5), 1.1 + Math.sin(a) * (0.34 + q * 0.5), q * 5, () => { star(g, 0, 0, 0.035, 0.09, 5); paint(g, pal.yellow, pal.ink, 0.024) }, 1 - q * 1.5) }
        }
        if (k < 0.7) shout(g, pal, 'WHOOPS!', x + (l.flip < 0 ? 0.1 : 0.14), -0.62, 0.25 * said(k, 0.7), -0.1, l.flip)
      },
    }),
    contraption<{ on: number; go: number; off: number }>({
      name: 'the spray can',
      weight: 1.8,
      on: ['RRR', 'RRRR'],
      clear: () => [[0, 1]],
      make(_rng, on) {
        const n = runOf(on)
        // It gets on the button, and that is that.
        const p = new Path().to(-0.26, 0.01, 1.7).in(-0.18, 0.06, 0.1)
        const at = p.t
        p.wait(0.08)
        const go = p.t
        p.hop(0.24, 0.03, 0.18, 0.05)
        p.along((f) => [0.24 + (n - 0.94) * f, 0.03 + Math.sin(f * TAU * 1.5) * 0.035 * (1 - f)], 0.34 + (n - 1) * 0.3, 14)
        const off = p.t
        p.to(n - 0.5, 0)
        return { path: p, s: { on: at, go, off } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const k = l.since(s.go)
        const long = s.off - s.go
        // What comes out of it is dots, of course: small and close at the hole, and big where it has nearly gone.
        const reach = n - 0.8
        const front = k < long ? l.at(s.go + k).x : reach + 0.4
        const tail = -0.1 + ramp01(k, long * 0.8, long * 0.8 + 0.34) * (reach + 0.5)
        if (tail < reach + 0.2 && front > 0.1) {
          const [ax, ay] = [-0.06, 0.27]
          const mid = (x: number) => ay - ((x - ax) / (reach - ax)) * 0.23
          const half = (x: number) => 0.025 + ((x - ax) / (reach - ax)) * 0.3
          const [a, b] = [Math.max(ax, tail), Math.min(front, reach + 0.1)]
          if (b > a) {
            g.save()
            poly(g, [[a, mid(a) - half(a)], [b, mid(b) - half(b)], [b, mid(b) + half(b)], [a, mid(a) + half(a)]])
            paint(g, pal.white)
            g.clip()
            const gap = 0.105
            const far = (l.clock * 3.1) / (gap * 1.74)
            const go = (far % 1) * gap * 1.74
            // Set out in rows, like everything else that colour here, and going like anything.
            for (let r = 0; r < 14; r++) for (let x = ax - gap * 2 + go + (r % 2) * gap * 0.87, c = -Math.floor(far); x < b + gap; x += gap * 1.74, c++) {
              const f = (x - ax) / (reach - ax)
              if (f < 0) continue
              disc(g, x, mid(x) + (r - 6.5) * gap * 0.5 * (0.3 + f * 0.9), gap * (0.13 + f * 0.36))
              paint(g, (r + c * 2) % 5 ? pal.red : pal.yellow)
            }
            g.restore()
            for (const e of [-1, 1]) line(g, pal.ink, 0.034, [Math.max(a, 0.02), mid(Math.max(a, 0.02)) + half(Math.max(a, 0.02)) * e], [b, mid(b) + half(b) * e])
          }
        }
        const down = smooth(ramp01(l.until(s.on), 0.1, 0)) * (l.until(s.on) < 0.1 ? 1 : 0) || (k < long * 0.72 || l.since(s.on) < s.go - s.on ? 1 : 1 - smooth(ramp01(k, long * 0.72, long * 0.72 + 0.14)))
        frame(g, -0.19, 0, 0, () => {
          // A button with a hole in the front of it, on a dome, on a can.
          round(g, -0.1, 0.225 + down * 0.055, 0.2, 0.17, 0.035)
          paint(g, pal.white, pal.ink, 0.04)
          disc(g, 0.095, 0.3 + down * 0.055, 0.026)
          paint(g, pal.ink)
          curve(g, [[-0.25, 0.56], [-0.21, 0.43], [-0.12, 0.38], [0.12, 0.38], [0.21, 0.43], [0.25, 0.56]])
          g.closePath()
          paint(g, pal.yellow, pal.ink, 0.045)
          rect(g, -0.25, 0.54, 0.5, 0.9, pal.red, pal.ink, 0.05)
          g.save()
          g.beginPath()
          g.rect(-0.25, 0.54, 0.5, 0.9)
          g.clip()
          rect(g, -0.25, 0.72, 0.5, 0.42, pal.white, pal.ink, 0.034)
          dots(g, 0.06, 0.55, 0.19, 0.9, 0.055, pal.ink, (u) => u * 0.4)
          rect(g, -0.2, 0.54, 0.05, 0.9, 'rgba(255,255,255,0.55)')
          g.restore()
          rect(g, -0.25, 0.54, 0.5, 0.9, null, pal.ink, 0.05)
          for (const y of [0.54, 1.44]) { round(g, -0.28, y - 0.035, 0.56, 0.07, 0.03); paint(g, pal.white, pal.ink, 0.034) }
          say(g, 'BLUE', -0.01, 0.94, 0.2, loud, pal.red, l.flip, pal.ink, 0.03)
        })
        if (k < 0.75) shout(g, pal, 'PSSSHT!', 0.62, 0.78, 0.27 * said(k, 0.75), 0.08, l.flip, pal.yellow)
      },
    }),
    contraption<{ at: number[] }>({
      name: 'soup cans',
      weight: 1.3,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        const at: number[] = []
        p.in(-0.25, -0.1, 0.2)
        at.push(p.t)
        for (let i = 1; i < n * 2; i++) {
          p.hop(-0.25 + i * 0.5, -0.1, 0.29, 0.13)
          at.push(p.t)
        }
        p.in(n - 0.5, 0, 0.2)
        return { path: p, s: { at } }
      },
      draw(l, s) {
        const { g, pal } = l
        s.at.forEach((at, i) => {
          const x = -0.25 + i * 0.5
          const y = 0.12 + kick(l.since(at), 0.05, 0.35) * 0.08
          rect(g, x - 0.2, y, 0.4, 0.42, pal.white, pal.ink, 0.034)
          rect(g, x - 0.2, y, 0.4, 0.19, pal.red, pal.ink, 0.024)
          oval(g, x, y, 0.2, 0.055)
          paint(g, '#d8d4ca', pal.ink, 0.034)
          disc(g, x, y + 0.2, 0.055)
          paint(g, pal.yellow, pal.ink, 0.018)
          say(g, 'BALL', x, y + 0.1, 0.11, 'italic 700 $ Georgia, serif', pal.white, l.flip)
          say(g, 'SOUP', x, y + 0.31, 0.09, '700 $ Georgia, serif', pal.red, l.flip)
        })
      },
    }),
    contraption<{ at: number[]; y: number[] }>({
      name: 'bubble gum',
      on: ['DDD', 'DDDD'],
      leans: (on) => [[0, runOf(on)]],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, -0.5)
        const at: number[] = []
        const y: number[] = []
        for (let i = 0; i < n; i++) {
          const to = i - 0.05
          if (i) p.in(0, to - 0.1, 0.32, 'in')
          else p.fall(0, to - 0.1)
          p.in(0, to, 0.13, 'out')
          at.push(p.t)
          y.push(to + 0.42)
        }
        p.ramp(0, n - 0.5, 0, 2.6)
        return { path: p, s: { at, y } }
      },
      draw(l, s) {
        const { g, pal } = l
        s.at.forEach((at, i) => {
          const k = l.since(at)
          const y = s.y[i]
          if (k < 0.42) {
            frame(g, 0, y - 0.1, i, () => { star(g, 0, 0, 0.26, 0.5, 11, 0, spiky); paint(g, '#ff9ec2', pal.ink, 0.04) }, said(k, 0.42))
          } else {
            const r = 0.26 * smooth(ramp01(k, 0.5, l.T - 0.15)) + 0.02
            const sq = l.until(at) < 0.13 ? 0.75 : 1
            line(g, pal.ink, 0.05, [-0.5, y], [-r, y])
            oval(g, 0, y, r / sq, r * sq)
            paint(g, '#ff9ec2', pal.ink, 0.042)
            oval(g, -r * 0.4, y - r * 0.4, r * 0.2, r * 0.12, -0.7)
            paint(g, pal.white)
          }
          round(g, -0.56, y - 0.07, 0.16, 0.14, 0.03)
          paint(g, pal.green, pal.ink, 0.035)
        })
      },
    }),
    contraption<{ hit: number }>({
      name: 'the big finger',
      on: ['RRR'],
      make() {
        const p = new Path()
        p.stop(0.42, 0)
        p.wait(0.2)
        const hit = p.t
        p.to(1.5, 0, 3.4)
        return { path: p, s: { hit } }
      },
      draw(l, s) {
        const { g, pal } = l
        const k = l.since(s.hit)
        const u = l.until(s.hit)
        const curl = u < 0.3 ? smooth(1 - u / 0.3) : k < 0.05 ? 1 - k / 0.05 : 0
        const x = curl * -0.1 + kick(k, 0.05, 0.4) * 0.1
        line(g, pal.ink, 0.08, [0.1, 0.25], [1.5, 0.25])
        line(g, pal.yellow, 0.026, [0.1, 0.25], [1.5, 0.25])
        frame(g, x, 0.03, 0, () => {
          rect(g, -0.62, -0.02, 0.26, 0.42, pal.white, pal.ink, 0.045)
          curve(g, [[-0.4, 0.02], [-0.16, -0.05], [0.02, 0.02], [0.0, 0.2], [-0.06, 0.36], [-0.4, 0.38]], true)
          paint(g, pal.skin, pal.ink, 0.045)
          for (const y of [0.14, 0.25]) line(g, pal.ink, 0.024, [-0.14, y], [0, y])
          frame(g, -0.08, 0.02, -curl * 0.9, () => {
            round(g, -0.05, -0.09, 0.32, 0.15, 0.07)
            paint(g, pal.skin, pal.ink, 0.045)
            round(g, 0.17, -0.075, 0.08, 0.07, 0.03)
            paint(g, pal.red, pal.ink, 0.018)
          })
        })
        if (k < 0.5) shout(g, pal, 'FLIK', 0.72, -0.34, 0.26 * said(k, 0.5), -0.12, l.flip, pal.yellow)
      },
    }),
  ],
  props: [
    { w: 3, h: 2, max: 1, draw: (g, pal, rng) => speech(g, pal, rng, 3, 2) },
    { w: 2, h: 2, max: 1, draw: (g, pal, rng) => speech(g, pal, rng, 2, 2) },
    {
      w: 2, h: 2, max: 1, of: 'girl',
      draw(g, pal) {
        // The eye, and the tear.
        g.save()
        rect(g, 0.1, 0.1, 1.8, 1.8, pal.skin, pal.ink, 0.06)
        g.beginPath()
        g.rect(0.1, 0.1, 1.8, 1.8)
        g.clip()
        dots(g, 0.1, 0.1, 1.8, 1.8, 0.1, pal.red, () => 0.2)
        curve(g, [[0.1, 0.62], [0.7, 0.28], [1.4, 0.32], [1.95, 0.7]])
        paint(g, null, pal.ink, 0.11)
        curve(g, [[0.28, 1.06], [0.7, 0.72], [1.24, 0.7], [1.72, 1.08], [1.2, 1.26], [0.7, 1.26]], true)
        paint(g, pal.white, pal.ink, 0.06)
        disc(g, 1, 0.98, 0.25)
        paint(g, pal.green, pal.ink, 0.045)
        disc(g, 1, 0.98, 0.12)
        paint(g, pal.ink)
        disc(g, 1.08, 0.9, 0.05)
        paint(g, pal.white)
        for (let i = 0; i < 6; i++) line(g, pal.ink, 0.05, [0.5 + i * 0.2, 0.79 - Math.sin((i + 1) * 0.45) * 0.09], [0.4 + i * 0.24, 0.6 - Math.sin((i + 1) * 0.45) * 0.09])
        curve(g, [[1.42, 1.24], [1.32, 1.48], [1.42, 1.64], [1.54, 1.48]], true)
        paint(g, pal.white, pal.ink, 0.045)
        g.restore()
        rect(g, 0.1, 0.1, 1.8, 1.8, null, pal.ink, 0.06)
      },
    },
    { w: 1, h: 1, max: 1, draw: (g, pal, rng) => burst(g, pal, rng, ['WOW', 'ZAP']) },
    { w: 1, h: 1, max: 1, draw: (g, pal, rng) => burst(g, pal, rng, ['OOF', 'HA!']) },
    {
      w: 2, h: 1, max: 1, of: 'straw',
      draw(g, pal) {
        curve(g, [[0.2, 0.5], [0.6, 0.22], [0.85, 0.2], [1, 0.28], [1.15, 0.2], [1.4, 0.22], [1.8, 0.5], [1.4, 0.78], [1, 0.85], [0.6, 0.78]], true)
        paint(g, pal.red, pal.ink, 0.055)
        curve(g, [[0.3, 0.5], [0.7, 0.42], [1.3, 0.42], [1.7, 0.5], [1.3, 0.6], [0.7, 0.6]], true)
        paint(g, pal.white, pal.ink, 0.04)
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal) {
        // No amount of money can get you a better one.
        const glass = () => curve(g, [[0.4, 0.2], [0.6, 0.2], [0.62, 0.52], [0.76, 0.78], [0.7, 1.12], [0.8, 1.46], [0.76, 1.86], [0.5, 1.92], [0.24, 1.86], [0.2, 1.46], [0.3, 1.12], [0.24, 0.78], [0.38, 0.52]], true)
        glass()
        paint(g, pal.green, pal.ink, 0.06)
        g.save()
        glass()
        g.clip()
        dots(g, 0.1, 0.2, 0.9, 1.8, 0.09, pal.ink, (u) => (u - 0.42) * 0.72)
        curve(g, [[0.34, 0.8], [0.3, 0.98], [0.36, 1.1], [0.4, 0.96]], true)
        paint(g, pal.white)
        line(g, pal.white, 0.055, [0.31, 1.5], [0.33, 1.72])
        g.restore()
        rect(g, 0.21, 1.14, 0.58, 0.28, pal.red, pal.ink, 0.045)
        say(g, 'glug', 0.5, 1.285, 0.21, talk, pal.white)
        rect(g, 0.36, 0.08, 0.28, 0.13, pal.red, pal.ink, 0.045)
      },
    },
    {
      w: 3, h: 1, max: 1,
      draw(g, pal) {
        // One brushstroke. It took four weeks.
        dots(g, 0.16, 0.06, 2.7, 0.88, 0.13, pal.yellow, () => 0.3)
        const run = cubic([0.24, 0.6], [0.9, 0.98], [1.5, 0.06], [2.42, 0.46])
        const edge = (d: number, a = 0, b = 1): Pt[] => Array.from({ length: 27 }, (_, i) => { const [x, y] = run(a + ((b - a) * i) / 26); return [x, y + d * (0.2 + Math.sin(i * 1.9) * 0.014)] })
        const fray: Pt[] = [[2.66, 0.3], [2.5, 0.37], [2.9, 0.42], [2.54, 0.47], [2.94, 0.57], [2.54, 0.58], [2.74, 0.68]]
        poly(g, [[0.12, 0.5], ...edge(-1), ...fray, ...edge(1).reverse(), [0.16, 0.76]])
        paint(g, pal.red, pal.ink, 0.055)
        for (const [d, a, b] of [[-0.5, 0.1, 0.96], [0.1, 0.04, 1], [0.6, 0.16, 0.98]] as const) { curve(g, edge(d, a, b).filter((_, i) => i % 3 === 0)); paint(g, null, pal.ink, 0.028) }
        curve(g, edge(-0.72, 0.36, 0.72).filter((_, i) => i % 3 === 0))
        paint(g, null, pal.white, 0.045)
        for (const [x, y, r] of [[1.3, 0.86, 0.06], [1.48, 0.93, 0.035], [0.26, 0.93, 0.045], [2.6, 0.84, 0.055]] as const) { disc(g, x, y, r); paint(g, pal.red, pal.ink, 0.04) }
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw() {},
      live(g, pal, clock, rng) {
        // It rings. It is for somebody else.
        const t = (clock + rng.next() * 5) % 5
        const on = t < 1.7 && t % 0.85 < 0.5
        const j = on ? Math.sin(clock * 70) * 0.05 : 0
        frame(g, 1, 0.56, j, () => {
          curve(g, [[-0.42, 0.36], [-0.32, 0.06], [-0.16, -0.1], [0.16, -0.1], [0.32, 0.06], [0.42, 0.36]])
          g.closePath()
          paint(g, pal.red, pal.ink, 0.05)
          disc(g, 0, 0.14, 0.15)
          paint(g, pal.white, pal.ink, 0.036)
          for (let i = 0; i < 8; i++) { disc(g, Math.cos((i / 8) * TAU) * 0.09, 0.14 + Math.sin((i / 8) * TAU) * 0.09, 0.02); paint(g, pal.ink) }
          frame(g, 0, -0.2 - Math.abs(j) * 1.6, j * 1.4, () => {
            curve(g, [[-0.56, 0.1], [-0.52, -0.08], [-0.28, -0.12], [0, -0.17], [0.28, -0.12], [0.52, -0.08], [0.56, 0.1], [0.3, 0.12], [0.26, 0.0], [0, -0.05], [-0.26, 0.0], [-0.3, 0.12]], true)
            paint(g, pal.red, pal.ink, 0.05)
            curve(g, [[-0.44, -0.03], [-0.2, -0.08], [0.04, -0.12]])
            paint(g, null, pal.white, 0.035)
          })
        })
        if (on) for (const d of [-1, 1]) for (const a of [-0.5, 0, 0.5]) line(g, pal.ink, 0.045, [1 + d * (0.68 - Math.abs(a) * 0.1), 0.42 + a * 0.4], [1 + d * (0.88 - Math.abs(a) * 0.1), 0.38 + a * 0.75])
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal) {
        // Two scoops. The top one is thinking about it.
        poly(g, [[0.24, 1.02], [0.76, 1.02], [0.5, 1.94]])
        paint(g, pal.yellow, pal.ink, 0.06)
        g.save()
        poly(g, [[0.24, 1.02], [0.76, 1.02], [0.5, 1.94]])
        g.clip()
        for (let i = -4; i < 8; i++) { line(g, pal.ink, 0.024, [i * 0.14, 0.9], [i * 0.14 + 0.5, 2.0]); line(g, pal.ink, 0.024, [i * 0.14 + 0.2, 0.9], [i * 0.14 - 0.3, 2.0]) }
        g.restore()
        for (const [x, y, r, c] of [[0.5, 0.86, 0.35, pal.white], [0.53, 0.44, 0.3, pal.skin]] as const) {
          disc(g, x, y, r)
          paint(g, c, pal.ink, 0.06)
          g.save()
          disc(g, x, y, r - 0.02)
          g.clip()
          dots(g, x - r, y - r, r * 2, r * 2, 0.09, pal.red, (u, v) => (u + v - 0.95) * 0.42)
          g.restore()
          g.beginPath()
          g.arc(x, y, r * 0.7, Math.PI * 1.05, Math.PI * 1.4)
          paint(g, null, c === pal.white ? pal.skin : pal.white, 0.055)
        }
        curve(g, [[0.2, 0.94], [0.3, 1.1], [0.38, 1.02], [0.46, 1.28], [0.55, 1.06], [0.66, 1.14], [0.8, 0.94]])
        paint(g, pal.white, pal.ink, 0.05)
        disc(g, 0.56, 0.11, 0.09)
        paint(g, pal.red, pal.ink, 0.045)
        curve(g, [[0.57, 0.04], [0.64, -0.03], [0.76, 0.0]])
        paint(g, null, pal.ink, 0.035)
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal) {
        // Life size, for something.
        round(g, 0.22, 0.74, 1.56, 0.2, 0.09)
        paint(g, pal.yellow, pal.ink, 0.055)
        round(g, 0.18, 0.6, 1.64, 0.17, 0.08)
        paint(g, pal.ink)
        poly(g, [[0.2, 0.6], [1.8, 0.6], [1.5, 0.72], [1.3, 0.6], [0.8, 0.6], [0.62, 0.76], [0.44, 0.6]])
        paint(g, pal.yellow, pal.ink, 0.035)
        curve(g, [[0.12, 0.55], [0.32, 0.64], [0.52, 0.53], [0.74, 0.64], [0.98, 0.53], [1.2, 0.64], [1.44, 0.53], [1.66, 0.63], [1.88, 0.53], [1.8, 0.47], [0.2, 0.47]], true)
        paint(g, pal.green, pal.ink, 0.045)
        const top = () => { g.beginPath(); g.moveTo(0.2, 0.48); g.bezierCurveTo(0.18, 0.02, 0.7, 0.03, 1, 0.03); g.bezierCurveTo(1.3, 0.03, 1.82, 0.02, 1.8, 0.48); g.closePath(); return g }
        top()
        paint(g, pal.yellow, pal.ink, 0.055)
        g.save()
        top()
        g.clip()
        dots(g, 0.2, 0, 1.7, 0.5, 0.1, pal.red, (u, v) => (u * 0.8 + v * 0.7 - 0.78) * 0.7)
        g.restore()
        for (const [x, y] of [[0.5, 0.26], [0.74, 0.16], [0.98, 0.26], [1.22, 0.15], [1.42, 0.28]]) { oval(g, x, y, 0.055, 0.03, -0.3); paint(g, pal.white, pal.ink, 0.024) }
      },
    },
    {
      w: 2, h: 2, max: 1,
      draw(g, pal) {
        for (const d of [-1, 1]) line(g, pal.ink, 0.07, [1 + d * 0.5, 1.6], [1 + d * 0.66, 1.94])
        for (const d of [-1, 1]) { line(g, pal.ink, 0.045, [1, 0.42], [1 + d * 0.36, 0.06]); disc(g, 1 + d * 0.36, 0.06, 0.05); paint(g, pal.red, pal.ink, 0.03) }
        round(g, 0.14, 0.38, 1.72, 1.26, 0.16)
        paint(g, pal.red, pal.ink, 0.06)
        for (const y of [0.72, 0.96]) { disc(g, 1.67, y, 0.075); paint(g, pal.white, pal.ink, 0.036); line(g, pal.ink, 0.026, [1.67, y], [1.67, y - 0.06]) }
        for (let i = 0; i < 4; i++) line(g, pal.ink, 0.03, [1.59, 1.2 + i * 0.08], [1.75, 1.2 + i * 0.08])
        round(g, 0.26, 0.52, 1.24, 0.98, 0.2)
        paint(g, pal.white, pal.ink, 0.05)
      },
      live(g, pal, clock) {
        // Tonight: the ball. Tomorrow: also the ball.
        g.save()
        round(g, 0.285, 0.545, 1.19, 0.93, 0.18)
        g.clip()
        const f = (clock * 0.55) % 1
        const x = 0.4 + f * 0.96
        const y = 1.18 - Math.abs(Math.sin(f * TAU)) * 0.38
        rect(g, 0.2, 1.3, 1.4, 0.3, pal.yellow)
        line(g, pal.ink, 0.035, [0.2, 1.3], [1.6, 1.3])
        disc(g, x, y, 0.12)
        paint(g, pal.green, pal.ink, 0.04)
        const q = 0.45 + ((clock * 0.31) % 1) * 1.2
        g.globalAlpha = 0.16
        rect(g, 0.2, q, 1.4, 0.16, pal.ink)
        g.globalAlpha = 1
        g.restore()
      },
    },
    {
      w: 3, h: 1, max: 1,
      draw(g, pal) {
        // Off somewhere, loudly.
        for (let i = 0; i < 6; i++) line(g, pal.ink, 0.04, [0.06 + (i % 3) * 0.12, 0.2 + i * 0.12], [0.76 - (i % 2) * 0.2, 0.2 + i * 0.12])
        poly(g, [[1.42, 0.52], [0.94, 0.95], [1.24, 0.95], [1.98, 0.58]])
        paint(g, pal.white, pal.ink, 0.05)
        curve(g, [[0.8, 0.4], [1.3, 0.34], [2.2, 0.34], [2.7, 0.46], [2.92, 0.54], [2.6, 0.64], [1.9, 0.68], [1.2, 0.66], [0.8, 0.6]])
        g.closePath()
        paint(g, pal.yellow, pal.ink, 0.055)
        poly(g, [[0.82, 0.42], [0.62, 0.04], [0.92, 0.04], [1.24, 0.37]])
        paint(g, pal.red, pal.ink, 0.05)
        curve(g, [[2.02, 0.35], [2.16, 0.2], [2.4, 0.22], [2.54, 0.4]])
        g.closePath()
        paint(g, pal.white, pal.ink, 0.045)
        line(g, pal.red, 0.06, [1.0, 0.52], [2.3, 0.52])
        poly(g, [[2.7, 0.47], [2.95, 0.54], [2.68, 0.61]])
        paint(g, pal.red, pal.ink, 0.04)
        poly(g, [[0.8, 0.44], [0.5, 0.5], [0.66, 0.53], [0.42, 0.58], [0.8, 0.6]])
        paint(g, pal.white, pal.ink, 0.036)
      },
    },
    {
      w: 1, h: 1, max: 1,
      draw(g, pal) {
        disc(g, 0.5, 0.5, 0.43)
        paint(g, pal.ink)
        for (const r of [0.37, 0.32, 0.27]) { disc(g, 0.5, 0.5, r); paint(g, null, pal.white, 0.008) }
        for (const a of [-0.75, 2.4]) { g.beginPath(); g.moveTo(0.5, 0.5); g.arc(0.5, 0.5, 0.4, a - 0.2, a + 0.2); g.closePath(); g.globalAlpha = 0.4; paint(g, pal.white); g.globalAlpha = 1 }
        disc(g, 0.5, 0.5, 0.17)
        paint(g, pal.red, pal.ink, 0.03)
        disc(g, 0.5, 0.5, 0.035)
        paint(g, pal.white)
      },
    },
  ],
}

function burst(g: G, pal: Pal, rng: Rng, words: string[]): void {
  star(g, 0.5, 0.5, 0.26, 0.44, 12, rng.next(), spiky)
  paint(g, pal.yellow, pal.ink, 0.045)
  frame(g, 0.5, 0.52, 0, () => shout(g, pal, rng.pick(words), 0, 0, 0.3, -0.15))
}
/** What the big bubble says, and what the small one does: never the same thing, since they may well hang side by side. */
const SAID = [['I DON’T CARE!', 'I’D RATHER ROLL', 'THAN STOP!'], ['HE SAID', 'TWO SECONDS...', 'EXACTLY!'], ['IT WENT IN', 'THAT ONE...', 'I THINK!'], ['WHERE DOES', 'IT ALL', 'GO, BRAD?']]
const REPLIED = [['THAT’S THE', 'SAME BALL!'], ['OH,', 'SISYPHUS...', 'NOT AGAIN!'], ['IT CAME', 'BACK!'], ['NOT MY', 'PORTAL!']]
function speech(g: G, pal: Pal, rng: Rng, w: number, h: number): void {
  const lines = rng.pick(w > 2 ? SAID : REPLIED)
  const cx = w / 2
  const cy = h * 0.42
  poly(g, [[cx - 0.1, cy + 0.4], [cx + 0.32, cy + 0.4], [cx - 0.42, h - 0.08]])
  paint(g, pal.white, pal.ink, 0.1)
  oval(g, cx, cy, w * 0.46, h * 0.36)
  paint(g, pal.white, pal.ink, 0.06)
  poly(g, [[cx - 0.08, cy + 0.36], [cx + 0.28, cy + 0.36], [cx - 0.38, h - 0.13]])
  paint(g, pal.white)
  const size = Math.min(0.3, ((w * 0.8) / Math.max(...lines.map((s) => s.length))) * 1.45)
  lines.forEach((s, i) => say(g, s, cx, cy + (i - (lines.length - 1) / 2) * size * 1.12, size, talk, pal.ink))
}
export type { Pt }
