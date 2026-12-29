import { H, W } from '../atlas'
import { bend, BLUE, contraption, curve, disc, ends, even, exitOf, frame, gleam, inBall, kick, line, oval, paint, Path, poly, ramp01, rect, rim, round, row, runMarks, runOf, runPath, said, say, sliver, smooth, TAU, turned, type G, type Live, type Pal, type Pt, type Realm, type Rng } from '../kit'
import { cubic, shuttle, star } from '../figures'
import { bang, gumball, ledge } from '../great/modern'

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
  // The black round a small one is thinner, and goes as it goes.
  const k = Math.min(1, size / 0.24)
  frame(g, x, y, a * flip, () => {
    say(g, text, 0.03 * k * flip, 0.035 * k, size, loud, pal.ink, flip, pal.ink, 0.1 * k)
    say(g, text, 0, 0, size, loud, fill, flip, pal.ink, 0.07 * k)
    say(g, text, 0, 0, size, loud, fill, flip, pal.white, 0.012 * k)
  })
}
const spiky = (i: number) => 0.8 + 0.35 * Math.abs(Math.sin(i * 12.9))

/* ------------------------------------------------------------------ a girl with a tear, and a drink with a straw */

const [PX, PY, PW, PH] = [-0.36, -1.42, 2.72, 3.7]
/** An eye, wide, with everything on it that a comic puts on an eye. `shut` closes it. */
function wide(g: G, pal: Pal, x: number, y: number, s: number, face: 1 | -1, shut: number): void {
  frame(g, x, y, 0, () => {
    // Both lids share the corners. At the bottom of the blink they make one stroke.
    const inner: Pt = [-0.38, 0.09]
    const outer: Pt = [0.38, 0.02]
    const a: Pt = [-0.23, 0.25 - 0.615 * (1 - shut)]
    const b: Pt = [0.16, 0.245 - 0.645 * (1 - shut)]
    const upper = () => {
      g.beginPath()
      g.moveTo(...inner)
      g.bezierCurveTo(...a, ...b, ...outer)
    }
    g.save()
    upper()
    g.bezierCurveTo(0.16, 0.245, -0.23, 0.25, ...inner)
    g.closePath()
    paint(g, pal.white, pal.ink, 0.045)
    g.clip()
    disc(g, 0.02, -0.01, 0.17)
    paint(g, pal.green, pal.ink, 0.04)
    disc(g, 0.02, -0.01, 0.085)
    paint(g, pal.ink)
    disc(g, 0.08, -0.07, 0.042)
    paint(g, pal.white)
    g.restore()
    upper()
    paint(g, null, pal.ink, 0.1)
    // Each lash out of the lid, wherever the lid is.
    const rim = cubic(inner, a, b, outer)
    for (const q of [0.22, 0.4, 0.56, 0.72, 0.87]) {
      const [u, v] = rim(q)
      line(g, pal.ink, 0.045, [u, v], [u * 1.28 + 0.02, v + (smooth(shut) * 2 - 1) * (0.135 - Math.abs(u) * 0.06)])
    }
    // The brow, up in the middle: it is all too much.
    curve(g, [[-0.34, -0.58], [-0.1, -0.55], [0.2, -0.48], [0.35, -0.35]])
    paint(g, null, pal.ink, 0.1)
  }, s * face, s)
}
/** The way down her cheek. */
const CHEEK = even([[1.44, 0.34], [1.55, 0.75], [1.56, 1.1], [1.42, 1.45], [1.3, 1.62]])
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
    p.add({ from: [1.42, 0.2], to: [1.46, 0.36], dur: 0.42, portal: 'in' }).wait(0.16)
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
    // The panel, and on as far as the pipe, where there is one after it.
    const [right, foot] = [PX + PW, PY + PH]
    g.save()
    g.beginPath()
    g.rect(PX, PY, PW, PH)
    if (!l.last) g.rect(PX, 1.7, 2.455 - PX, foot - 1.7)
    g.clip()
    rect(g, PX, PY, PW + 0.1, PH, pal.white)
    dots(g, PX, PY, PW + 0.1, PH, 0.17, pal.red, (_u, v) => 0.12 + 0.34 * v)
    // Hair, all round, in one great wave.
    curve(g, [[-0.8, 1.7], [-0.5, 0.4], [-0.5, -0.8], [0.2, -1.62], [1.4, -1.7], [2.3, -1.1], [2.5, 0], [2.24, 0.8], [2.42, 1.5], [2.1, 1.84], [1.86, 1.3], [1.9, 0.3], [0.4, -1.0], [0.0, 0.2], [0.02, 1.2], [-0.2, 1.8]], true)
    paint(g, pal.yellow, pal.ink, 0.06)
    // Her neck, in dots like the rest of her.
    const neck = (): G => curve(g, [[0.52, 1.5], [0.6, 2.4], [1.5, 2.4], [1.34, 1.3]], true)
    neck()
    paint(g, pal.white)
    g.save()
    g.clip()
    dots(g, -0.1, -1.2, 2.1, 3.6, 0.135, pal.red, () => 0.28)
    g.restore()
    neck()
    paint(g, null, pal.ink, 0.045)
    // The face.
    const cheek: Pt[] = [[-0.02, -0.2], [0.02, 0.6], [0.16, 1.2], [0.46, 1.64], [0.82, 1.86], [1.14, 1.72], [1.52, 1.3], [1.78, 0.6], [1.86, -0.1], [1.7, -0.9], [1.0, -1.2], [0.2, -0.9]]
    frame(g, 0, y0, 0, () => {
      curve(g, cheek, true)
      paint(g, pal.white, pal.ink, 0.06)
      g.save()
      g.clip()
      dots(g, -0.1, -1.2, 2.1, 3.1, 0.135, pal.red, () => 0.2)
      g.restore()
      curve(g, cheek, true)
      paint(g, null, pal.ink, 0.06)
      const blink = kick(l.since(s.well - 0.34), 0.12, 0.34)
      wide(g, pal, 0.52, 0.24, 0.83, -1, blink)
      wide(g, pal, 1.32, 0.2, 0.86, 1, Math.max(blink, 0.18))
      curve(g, [[0.89, 0.46], [0.8, 0.74], [0.71, 0.9], [0.82, 0.98]])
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
      // It dries from the top, and thins as it does.
      const dry = ramp01(k, down, down + 0.5)
      const to = k < down ? ramp01(l.at(s.run + k).y, 0.34, 1.62) : 1
      if (dry < 1 && to > 0.02) {
        const side = (d: number): Pt[] => Array.from({ length: 21 }, (_, i) => {
          const u = i / 20
          const f = dry + (to - dry) * u
          const [[x, y], [p, q]] = [CHEEK(f), CHEEK(f < 0.98 ? f + 0.02 : f - 0.02)]
          const a = Math.atan2(q - y, p - x) + (f < 0.98 ? 0 : Math.PI)
          const h = 0.085 * (1 - dry) ** 0.5 * Math.sqrt(Math.min(1, u * 2.5)) * Math.sqrt(1 - ramp01(u, 0.86, 1) ** 2) * d
          return [x - Math.sin(a) * h, y + Math.cos(a) * h]
        })
        poly(g, [...side(1), ...side(-1).reverse()])
        paint(g, pal.white, pal.ink, 0.036)
      }
    })
    // The fringe, over one side of it.
    curve(g, [[0.0, 0.05], [0.12, -0.6], [0.5, -1.0], [1.3, -0.96], [1.74, -0.46], [2.0, 0.3], [2.2, -0.4], [1.9, -1.2], [1.0, -1.7], [0.0, -1.5], [-0.5, -0.8]], true)
    paint(g, pal.yellow, pal.ink, 0.055)
    for (const pts of [[[0.28, -1.0], [0.6, -1.2], [1.3, -1.24]], [[0.9, -1.4], [1.6, -1.26], [1.98, -0.8]], [[2.1, 0.5], [2.06, 1.0], [2.22, 1.5]], [[1.7, -0.86], [1.94, -0.4], [2.02, 0.0]]] as Pt[][]) { curve(g, pts); paint(g, null, pal.ink, 0.045) }
    g.restore()
    // Its edge, which is open on to a pipe, and shut where there is none.
    g.save()
    g.lineCap = 'butt'
    if (!l.first) rect(g, -0.455, -0.3, 0.155, 0.6, pal.white)
    const [from, to] = [l.first ? PX : -0.5, l.last ? right : 2.5]
    line(g, pal.ink, 0.085, [from, -0.3], [PX, -0.3], [PX, PY], [right, PY], [right, 1.7], [to, 1.7])
    line(g, pal.ink, 0.085, [from, l.first ? -0.4 : 0.3], [PX, 0.3], [PX, foot], [to, foot], [to, l.last ? 1.6 : foot])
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
    // It hangs out a little at the way in.
    rect(g, -0.35, -0.3, 0.05, 0.6, pal.yellow)
    curve(g, [[-0.345, -0.3], [-0.37, -0.16], [-0.375, 0], [-0.37, 0.16], [-0.345, 0.3]])
    paint(g, pal.yellow, pal.ink, 0.055)
  },
})

const STRAW: Pt[] = [[1.0, 0.98], [1.0, 0.3], [0.98, -0.3], [1.1, -0.75], [1.5, -1.1], [1.7, -1.55], [1.5, -1.98], [1.08, -2.12], [0.64, -1.96], [0.46, -1.55], [0.62, -1.14], [1.0, -0.96], [1.5, -0.98], [2.04, -1.24], [2.3, -1.78], [2.08, -2.32], [1.62, -2.62], [1.38, -2.95]]
/** The two ends of it, as far as where it goes over itself. */
const [UNDER, OVER] = (() => {
  const at = even(STRAW)
  const some = (a: number, b: number): Pt[] => Array.from({ length: 90 }, (_, i) => at(a + ((b - a) * i) / 89))
  // The top of it goes on, in behind the lip.
  return [some(0, 0.6), [...some(0.57, 1), [1.2, -3.26] as Pt]]
})()
/** How far along it the second of them starts. */
const ON = 0.95 * UNDER.reduce((sum, [x, y], i) => sum + (i ? Math.hypot(x - UNDER[i - 1][0], y - UNDER[i - 1][1]) : 0), 0)
const LIPS: Pt = [1.36, -3.06]
/** Somebody is thirsty. That is all we are told of them. */
const straw = contraption<{ splash: number; cross: number; gulp: number; spit: number }>({
  name: 'the crazy straw',
  big: true,
  on: ['RRUUURR'],
  clear: () => [...row(3, 1), [0, -1], [0, -2], [0, -3], [2, 0], [2, -1], [2, -2]],
  leans: () => [[2, -4], [3, -4]],
  make() {
    const p = new Path().to(-0.02, 0).hop(0.7, 0.24, 0.5, 0.84)
    const splash = p.t
    p.along(even([[0.7, 0.24], [0.66, 0.7], [0.8, 1.0], [1.0, 0.98]]), 0.42, 12)
    const [t, first] = [p.t, p.segs.length]
    p.coast(even(STRAW), 2.2, 3.1, 70, -1.4)
    const cross = t + p.segs.slice(first, first + 41).reduce((sum, seg) => sum + seg.dur, 0)
    const gulp = p.t
    p.hide(1.4, -3.06, 0.08).wait(0.26, true)
    const spit = p.t
    p.add({ from: [1.4, -3.06], to: [1.62, -3.12], dur: 0.12, portal: 'in' }).hop(2.5, -3, 0.34, 0.1)
    return { path: p, s: { splash, cross, gulp, spit } }
  },
  draw(l, s) {
    const { g, pal } = l
    // Where there is no pipe it is the glass that holds the rail.
    ledge(l, -0.5, l.first ? 0.42 : 0.1)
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
    // The lips, and the straw between them.
    const pull = 0.5 + 0.5 * Math.sin(l.clock * TAU * 2)
    const spit = kick(l.since(s.spit - 0.07), 0.14, 0.47)
    const gulp = kick(l.since(s.gulp), 0.1, 0.32)
    mouth(l, pull, spit, gulp, false)
    tube(l, UNDER)
    tube(l, OVER, ON)
    mouth(l, pull, spit, gulp, true)
    oval(g, STRAW[0][0], STRAW[0][1] + 0.02, 0.28, 0.07)
    paint(g, pal.white, pal.ink, 0.04)
    if (l.since(s.spit) < 0.6) shout(g, pal, 'PTUI!', l.flip < 0 ? 2.3 : 2.34, -3.5, 0.3 * said(l.since(s.spit), 0.6), -0.12, l.flip)
  },
  over(l, s) {
    const { g } = l
    // The near side of the straw, over what is in it; and all of it, where it goes over itself.
    l.each((b, age) => {
      if (age < s.splash || age > s.gulp) return
      g.save()
      disc(g, b.x, b.y, 0.2).clip()
      shine(l, age < s.cross ? UNDER : OVER)
      g.restore()
      if (age > s.cross || b.x < 0.9) return
      g.save()
      disc(g, b.x, b.y, 0.225).clip()
      tube(l, OVER, ON)
      g.restore()
    })
    // It goes in and comes out under the upper lip, and then it is off over the corner of the mouth.
    const out = l.since(s.spit)
    if (out < 0.13 || out > 0.46) mouth(l, 0.5 + 0.5 * Math.sin(l.clock * TAU * 2), kick(l.since(s.spit - 0.07), 0.14, 0.47), kick(l.since(s.gulp), 0.1, 0.32), true)
  },
})
/** A length of the straw, with stripes that go on from `on` along it. Its edges are lines of their own: black under the white shows round a clip. */
function tube(l: Live, part: Pt[], on = 0): void {
  const { g, pal } = l
  g.save()
  g.lineCap = 'butt'
  poly(g, part, false)
  paint(g, null, pal.white, 0.46)
  g.setLineDash([0.11, 0.33])
  g.lineDashOffset = on
  paint(g, null, '#ffb0a8', 0.46)
  g.restore()
  shine(l, part)
  for (const d of [-0.2525, 0.2525]) { poly(g, beside(part, d), false); paint(g, null, pal.ink, 0.055) }
}
/** A line that goes along another one, so far off it. */
function beside(pts: Pt[], d: number): Pt[] {
  return pts.map(([x, y], i): Pt => {
    const [[x0, y0], [x1, y1]] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]]
    const a = Math.atan2(y1 - y0, x1 - x0)
    return [x - Math.sin(a) * d, y + Math.cos(a) * d]
  })
}
function shine({ g, pal }: Live, part: Pt[]): void {
  g.save()
  g.globalAlpha *= 0.8
  g.translate(-0.1, -0.02)
  poly(g, part, false)
  paint(g, null, pal.white, 0.045)
  g.restore()
}
/** The under lip, or the upper, which is up at one side to spit. */
function mouth(l: Live, pull: number, spit: number, gulp: number, upper: boolean): void {
  const { g, pal } = l
  frame(g, ...LIPS, 0, () => {
    if (!upper) {
      curve(g, [[-0.62, -0.02], [-0.3, -0.12], [0.3, -0.12], [0.62, -0.02], [0.44, 0.3], [0, 0.44], [-0.44, 0.3]], true)
      paint(g, pal.red, pal.ink, 0.06)
      curve(g, [[-0.44, -0.02], [0, -0.1 - spit * 0.08], [0.3, -0.06 - spit * 0.24], [0.5, -0.02], [0.3, 0.04], [0, 0.12]], true)
      paint(g, pal.ink)
      curve(g, [[-0.3, 0.24], [-0.1, 0.33], [0.06, 0.34]])
      paint(g, null, pal.white, 0.055)
    } else {
      curve(g, [[-0.66, 0.0], [-0.42, -0.26], [-0.18, -0.46], [0, -0.38], [0.18, -0.46], [0.42, -0.26], [0.66, 0.0], [0.3, 0.02 - spit * 0.22], [0, 0.06 - spit * 0.13], [-0.3, 0.02]], true)
      paint(g, pal.red, pal.ink, 0.06)
      curve(g, [[-0.36, -0.2], [-0.22, -0.31], [-0.1, -0.3]])
      paint(g, null, pal.white, 0.05)
    }
  }, 1 - pull * 0.05 - gulp * 0.12 + spit * 0.06, 1 + pull * 0.05 + gulp * 0.06 + spit * 0.14)
}
/** How far down the handle of the toaster is, and the slice with it. */
function pushed(l: Live, s: { in: number; up: number }): number {
  const [k, long] = [l.since(s.in), s.up - s.in]
  return k < long ? smooth(ramp01(k, 0, 0.2)) : 1 - ramp01(k, long, long + 0.05)
}
/** A picture that is a little smaller than its place, and so keeps clear of the border and of the teeth on it. */
function smaller(x: number, y: number, draw: (g: G, pal: Pal) => void): (g: G, pal: Pal) => void {
  return (g, pal) => frame(g, x, y, 0, () => draw(g, pal), 0.9)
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
    if (c === 0) dots(g, 0, 0, W, H, 0.14, pal.red, (_u, v) => 0.1 + 0.22 * v)
    else if (c === 1) dots(g, 0, 0, W, H, 0.14, pal.red, (u, v) => 0.32 * Math.max(0, 1 - Math.hypot(u - 0.5, v - 0.5) * 1.3))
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
    // Its shade. Round a bend there is less room for it on the inside, and more on the outside.
    g.fillStyle = pal.red
    for (const c of run.cells) {
      const turn = c.in !== c.out && !c.half
      const [hx, hy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][c.in]
      const right = (c.out - c.in + 4) % 4 === 1
      const long = c.half ? 0.5 : 1
      for (const [d, r] of [[0.21, 0.03], [0.12, 0.019]] as const) {
        const n = Math.round((turn ? (0.5 + (right ? -d : d)) * (Math.PI / 2) : long) * 10)
        for (let i = 0; i < n; i++) {
          const f = (i + 0.5) / n
          const s = f * long - (c.half === 'out' ? 0 : 0.5)
          const [x, y, a] = turn ? bend(c, f) : [c.x + hx * s, c.y + hy * s, Math.atan2(hy, hx)]
          disc(g, x - Math.sin(a) * d, y + Math.cos(a) * d, r).fill()
        }
      }
    }
    runMarks(run, 0.5, (x, y, a) => frame(g, x, y, a, () => { poly(g, [[0.07, 0], [-0.07, -0.075], [-0.03, 0], [-0.07, 0.075]]); paint(g, pal.yellow, pal.ink, 0.022) }))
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
        p.stop(0.35, 0)
        const hold = p.t
        p.wait(0.245)
        const hit = p.t
        // Off like a shot, along the pipe, and down to a roll by the end of it.
        const [dur, far] = [0.18 + n * 0.17, n - 0.85]
        p.add({ from: [0.35, 0], to: [n - 0.5, 0], dur, ramp: [(2 * far) / dur - 1.8, 1.8] })
        return { path: p, s: { hold, hit } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const k = l.since(s.hit)
        const u = l.until(s.hit)
        ledge(l, -0.5, n - 0.5)
        if (k < 0.75) {
          const f = Math.min(1, k / 0.07) * (1 - ramp01(k, 0.55, 0.75))
          frame(g, 0.36, -0.14, 0, () => {
            star(g, 0, 0, 0.3, 0.66, 13, 0.1, spiky)
            paint(g, pal.yellow, pal.ink, 0.05)
            star(g, 0, 0, 0.18, 0.4, 13, 0.3, spiky)
            paint(g, pal.white, pal.ink, 0.03)
          }, f)
          shout(g, pal, 'BWONK!', Math.max(1.34, n - 1.25) - (l.flip < 0 ? 0.05 : 0), -0.78, 0.44 * said(k, 0.75), -0.14, l.flip)
        }
        // The reach of it: scissors from the corner.
        const out = u < 0.07 ? 1 - 1.12 * u / 0.07 : k < 0.12 ? 1 : u < 0.5 ? -0.12 * smooth(1 - (u - 0.07) / 0.43) : 1 - smooth(ramp01(k, 0.12, 0.9))
        // It reaches as far as the back of the ball, and no farther.
        const bx = l.first ? -0.36 : -0.55
        const by = -1.42
        const a = Math.atan2(-by, 0.35 - bx)
        const reach = 0.42 + out * (Math.hypot(0.35 - bx, by) - 1.2)
        // On a post, which stands on the end of the pipe, or on the ledge where there is no pipe.
        const foot = l.first ? 0.15 : -0.47
        line(g, pal.ink, 0.13, [bx, foot], [bx, by])
        line(g, pal.white, 0.055, [bx, foot], [bx, by])
        round(g, bx - 0.13, foot, 0.26, 0.05, 0.02)
        paint(g, pal.yellow, pal.ink, 0.04)
        frame(g, bx, by, a, () => {
          round(g, -0.08, -0.24, 0.13, 0.48, 0.03)
          paint(g, pal.yellow, pal.ink, 0.045)
          const seg = 5
          const step = reach / seg
          // The arms are as long as they are, so it is thinner the farther it is out.
          const w = Math.sqrt(0.1227 - step * step) / 2
          for (let i = 0; i < seg; i++) for (const d of [-1, 1]) {
            line(g, pal.ink, 0.075, [i * step, -w * d], [(i + 1) * step, w * d])
            line(g, '#c9c5bd', 0.034, [i * step, -w * d], [(i + 1) * step, w * d])
          }
          for (let i = 0; i < seg; i++) { disc(g, (i + 0.5) * step, 0, 0.018); paint(g, pal.ink) }
          for (const d of [-1, 1]) { disc(g, 0, w * d, 0.03); paint(g, pal.white, pal.ink, 0.026) }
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
      draw() {},
      // The ball comes up behind it, and is let down on the top of it.
      over(l, s) {
        const { g, pal, n } = l
        const f = shuttle(l, s.a, s.b)
        const y = 0.28 + (1.08 - n) * f
        const seg = n + 1
        const h = (0.4 - y) / seg
        const w = Math.sqrt(Math.max(0.01, 0.13 - h * h * 0.25))
        const pin = (x: number, y: number) => { disc(g, x, y, 0.032); paint(g, pal.white, pal.ink, 0.024) }
        for (let i = 0; i < seg; i++) {
          for (const d of [-1, 1]) {
            line(g, pal.ink, 0.085, [-w * d, 0.4 - i * h], [w * d, 0.4 - (i + 1) * h])
            line(g, i % 2 ? pal.yellow : pal.red, 0.04, [-w * d, 0.4 - i * h], [w * d, 0.4 - (i + 1) * h])
          }
          pin(0, 0.4 - (i + 0.5) * h)
          if (i) for (const d of [-1, 1]) pin(w * d, 0.4 - i * h)
        }
        rect(g, -0.42, y - 0.04, 0.84, 0.09, pal.yellow, pal.ink, 0.045)
        round(g, -0.4, 0.37, 0.8, 0.08, 0.03)
        paint(g, pal.red, pal.ink, 0.045)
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
      draw() {},
      // The ball comes up behind the tube, and out at the top of it with the rest.
      over(l, s) {
        const { g, pal, n } = l
        const k = l.since(s.a)
        const up = k < s.b - s.a
        const f0 = shuttle(l, s.a, s.b)
        const f = up ? 1 - (1 - f0) ** 2 : f0
        const y = -0.24 + (1.26 - n) * f + 0.225
        // It has been winding up to this. There is a dip in the end of it by now, from all the balls.
        g.beginPath()
        g.moveTo(-0.17, 0.2)
        g.lineTo(-0.17, y + 0.04)
        g.quadraticCurveTo(-0.17, y - 0.025, -0.12, y - 0.02)
        g.bezierCurveTo(-0.06, y + 0.01, 0.06, y + 0.015, 0.12, y - 0.065)
        g.quadraticCurveTo(0.17, y - 0.12, 0.17, y - 0.03)
        g.lineTo(0.17, 0.2)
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
        if (w < 0.62) shout(g, pal, 'MWAH!', 0.02, (1.02 - n) / 2 + 0.05, 0.25 * said(w, 0.62), -0.14, l.flip)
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
        if (x) ledge(l, -0.5, 0.6)
        line(g, pal.ink, 0.085, [x - 0.5, 0.558], [x + 0.5, 0.558])
        // The slice that goes up with it, and drops back in. All the way down there is only just room for it.
        const k = l.since(s.up)
        const down = pushed(l, s)
        const y = k < 0.7 ? -1.15 * Math.sin((k / 0.7) * Math.PI) : 0
        frame(g, x + 0.05, 0.1 + y + down * 0.15, k < 0.7 ? Math.sin((k / 0.7) * Math.PI) * -0.5 : 0, () => {
          curve(g, [[-0.2, 0.18], [-0.21, -0.02], [-0.25, -0.14], [-0.12, -0.24], [0.12, -0.24], [0.25, -0.14], [0.21, -0.02], [0.2, 0.18]], true)
          paint(g, pal.yellow, pal.ink, 0.045)
          curve(g, [[-0.13, 0.12], [-0.15, -0.06], [0, -0.16], [0.15, -0.06], [0.13, 0.12]], true)
          paint(g, '#fff0b8')
        }, 1, 1 - down * 0.12)
        if (k < 0.55) shout(g, pal, 'TING!', x + (l.flip < 0 ? 0.62 : 0.58), -0.24 - k * 0.12, 0.26 * said(k, 0.55), -0.14, l.flip, pal.yellow)
      },
      over(l, s) {
        const { g, pal } = l
        const x = s.cx
        const [k, long] = [l.since(s.in), s.up - s.in]
        const hot = k < long ? ramp01(k, 0.04, 0.24) : 1 - ramp01(k, long, long + 0.3)
        const jolt = kick(l.since(s.up), 0.05, 0.25)
        frame(g, x, 0.48 - jolt * 0.05, 0, () => {
          for (const d of [-0.28, 0.28]) { round(g, d - 0.07, -0.05, 0.14, 0.09, 0.03); paint(g, pal.ink) }
          round(g, -0.42, -0.46, 0.84, 0.44, 0.13)
          paint(g, pal.red, pal.ink, 0.055)
          round(g, -0.33, -0.36, 0.5, 0.25, 0.06)
          paint(g, pal.white, pal.ink, 0.034)
          for (const q of [-0.23, -0.08, 0.07]) {
            line(g, pal.ink, 0.024, [q, -0.31], [q, -0.16])
            if (hot > 0) line(g, pal.red, 0.06 * hot, [q, -0.31], [q, -0.16])
          }
          // Its handle: down, and up with a bang.
          const h = -0.36 + pushed(l, s) * 0.24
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
        // Bridge even the little gaps to a pipe, without leaving stubs where there isn't one.
        if (s.cx > 0 || !l.first) ledge(l, -0.5, s.cx - 0.34)
        if (ex - s.cx > 0.6 || !l.last) ledge(l, s.cx + 0.36, ex, -0.76)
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
          g.translate(0, press * 0.05 - 0.06)
          curve(g, [[0.98, -0.7], [0.92, -0.2], [0.96, 0.2], [0.92, 0.7], [0.86, 0.98], [1.06, 1.06], [1.13, 0.86], [1.26, 0.42], [1.32, 0.02], [1.3, -0.3], [1.36, -0.7]], true)
          paint(g, pal.skin, pal.ink, 0.045)
          curve(g, [[1.04, -0.3], [1.06, 0.2], [1.0, 0.66]])
          paint(g, null, pal.white, 0.035)
          // Tip the toe onto the pedal without driving the heel through the frame.
          g.translate(0.95, 1.07)
          g.rotate(-press * 0.1)
          g.translate(-0.95, -1.07)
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
          poly(g, [[-0.36, 0.3], [0.36, 0.3], [0.31, 1.44], [-0.31, 1.44]])
          paint(g, null, pal.ink, 0.05)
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
        for (const [a, b, y] of [[-0.5, x - 0.02, 0.24], [x - 0.34, l.at(1e9).x, 1.24]]) ledge(l, a, b, y)
        const k = l.since(s.slip)
        const f = Math.min(1, k / 0.8)
        // The skin goes one way, round and round, and is back in its place in time for the next.
        const hop = Math.sin(f * Math.PI)
        const splat = kick(l.since(s.slip + 0.8), 0.05, 0.3)
        frame(g, x - 0.22 + hop * 0.42, 0.17 - hop * 0.66, f < 1 ? f * TAU : 0, () => {
          // Down on both sides, and one towards whoever is looking.
          for (const d of [-1, 1]) {
            curve(g, [[0, -0.18], [d * 0.12, -0.18], [d * 0.2, -0.1], [d * 0.26, 0.0], [d * 0.18, 0.0], [d * 0.11, -0.06], [0, -0.08]], true)
            paint(g, pal.yellow, pal.ink, 0.036)
          }
          curve(g, [[-0.045, -0.19], [0.045, -0.19], [0.06, -0.09], [0.05, 0.0], [0, 0.02], [-0.05, 0.0], [-0.06, -0.09]], true)
          paint(g, pal.yellow, pal.ink, 0.036)
          round(g, -0.035, -0.27, 0.07, 0.1, 0.02)
          paint(g, pal.ink)
        }, 1 + splat * 0.12, 1 - splat * 0.3)
        const q = l.since(s.land)
        if (q < 0.55) {
          for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.5; frame(g, x + 0.06 + Math.cos(a) * (0.34 + q * 0.5), 1.1 + Math.sin(a) * (0.34 + q * 0.5), q * 5, () => { star(g, 0, 0, 0.035, 0.09, 5); paint(g, pal.yellow, pal.ink, 0.024) }, 1 - q * 1.5) }
        }
        if (k < 0.7) shout(g, pal, 'WHOOPS!', x + (l.flip < 0 ? 0.46 : 0.5), -0.98, 0.25 * said(k, 0.7), -0.1, l.flip)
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
        // The button stays down until the ball is out of reach. As it comes up there is less and less, and then no more.
        const open = 1 - smooth(ramp01(k, long - 0.1, long + 0.1))
        const down = l.since(s.on) < s.go - s.on ? 1 : Math.max(open, smooth(1 - Math.min(1, l.until(s.on) / 0.1)))
        const [ax, ay] = [-0.13, 0.27 + down * 0.055]
        if (open > 0.06 && front > ax) {
          const mid = (x: number) => ay + ((x - ax) / (reach - ax)) * (0.035 - ay)
          const half = (x: number) => (0.012 + ((x - ax) / (reach - ax)) * 0.31) * open
          const b = Math.min(front, reach + 0.08)
          // A puff, round at both ends.
          const puff = () => {
            const [p, q] = [half(ax), half(b)]
            g.beginPath()
            g.ellipse(b, mid(b), q * 0.45, q, 0, -Math.PI / 2, Math.PI / 2)
            g.ellipse(ax, ay, p * 0.6, p, 0, Math.PI / 2, Math.PI * 1.5)
            g.closePath()
            return g
          }
          g.save()
          puff()
          paint(g, pal.white)
          g.clip()
          const gap = 0.105
          const far = (l.clock * 3.1) / (gap * 1.74)
          const go = (far % 1) * gap * 1.74
          // Set out in rows, like everything else that colour here, and going like anything.
          for (let r = 0; r < 14; r++) for (let x = ax - gap * 2 + go + (r % 2) * gap * 0.87, c = -Math.floor(far); x < b + gap * 3; x += gap * 1.74, c++) {
            const f = (x - ax) / (reach - ax)
            if (f < 0) continue
            disc(g, x, mid(x) + (r - 6.5) * gap * 0.5 * (0.3 + f * 0.9), gap * (0.13 + f * 0.36))
            paint(g, (r + c * 2) % 5 ? pal.red : pal.yellow)
          }
          g.restore()
          puff()
          paint(g, null, pal.ink, 0.034 * Math.min(1, open * 1.6))
        }
        line(g, pal.ink, 0.085, [-0.55, 1.53], [0.17, 1.53])
        frame(g, -0.19, 0, 0, () => {
          // A button with a hole in the front of it, on a dome, on a can.
          round(g, -0.1, 0.225 + down * 0.055, 0.2, 0.17, 0.035)
          paint(g, pal.white, pal.ink, 0.04)
          disc(g, 0.05, 0.27 + down * 0.055, 0.024)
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
          dots(g, 0.05, 0.55, 0.165, 0.9, 0.055, pal.ink, (u) => (u > 0.95 ? 0 : u * 0.42))
          rect(g, -0.2, 0.54, 0.05, 0.9, 'rgba(255,255,255,0.55)')
          g.restore()
          rect(g, -0.25, 0.54, 0.5, 0.9, null, pal.ink, 0.05)
          for (const y of [0.54, 1.44]) { round(g, -0.28, y - 0.035, 0.56, 0.07, 0.03); paint(g, pal.white, pal.ink, 0.034) }
          say(g, 'BLUE', 0, 0.94, 0.15, loud, pal.red, l.flip, pal.ink, 0.03)
        })
        if (k < 0.75) shout(g, pal, 'PSSSHT!', 0.73, 0.78, 0.22 * said(k, 0.75), 0.08, l.flip, pal.yellow)
      },
    }),
    contraption<{ at: number[] }>({
      name: 'soup cans',
      weight: 1.3,
      on: ['RRR', 'RRRR'],
      spills: (on) => row(runOf(on), 1),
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
          // As round at the foot as it is at the top, and the label goes round with it.
          for (const [h, fill, lw] of [[0.38, pal.white, 0.034], [0.18, pal.red, 0.024], [0.38, null, 0.034]] as const) {
            g.beginPath()
            g.moveTo(x - 0.2, y)
            g.ellipse(x, y + h, 0.2, 0.055, 0, Math.PI, 0, true)
            g.lineTo(x + 0.2, y)
            paint(g, fill, pal.ink, lw)
          }
          oval(g, x, y, 0.2, 0.055)
          paint(g, '#d8d4ca', pal.ink, 0.034)
          disc(g, x, y + 0.24, 0.05)
          paint(g, pal.yellow, pal.ink, 0.018)
          say(g, 'BALL', x, y + 0.13, 0.1, 'italic 700 $ Georgia, serif', pal.white, l.flip)
          say(g, 'SOUP', x, y + 0.345, 0.09, '700 $ Georgia, serif', pal.red, l.flip)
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
        // One pipe down from the track, with a tap on it for each.
        const last = s.y[s.y.length - 1]
        line(g, pal.ink, 0.09, [-0.36, -0.46], [-0.36, last])
        line(g, pal.green, 0.03, [-0.36, -0.44], [-0.36, last])
        s.at.forEach((at, i) => {
          const k = l.since(at)
          const y = s.y[i]
          line(g, pal.ink, 0.05, [-0.36, y], [-0.25, y])
          if (k < 0.42) {
            frame(g, 0, y - 0.1, i, () => { star(g, 0, 0, 0.26, 0.5, 11, 0, spiky); paint(g, '#ff9ec2', pal.ink, 0.04) }, said(k, 0.42))
          } else {
            const r = 0.26 * smooth(ramp01(k, 0.5, l.T - 0.15)) + 0.02
            // It gives a little under the ball, and then it goes.
            const sq = 1 - 0.13 * ramp01(l.until(at), 0.07, 0)
            const [x, by] = [-0.28 + r / sq, y + r * (1 - sq)]
            oval(g, x, by, r / sq, r * sq)
            paint(g, '#ff9ec2', pal.ink, 0.042)
            oval(g, x - r * 0.4, by - r * 0.4, r * 0.2, r * 0.12, -0.7)
            paint(g, pal.white)
          }
          round(g, -0.435, y - 0.07, 0.15, 0.14, 0.03)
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
        // Draw it back while the ball rolls in, then flick once.
        const curl = u < 0.05 ? u / 0.05 : smooth(ramp01(u, 1.02, 0.54))
        const x = curl * -0.1 + kick(k, 0.05, 0.4) * 0.1
        // The arm is in the pipe. Where there is no pipe there is no more of it than a cuff, and the end of the rail is behind the hand.
        ledge(l, l.first ? -0.155 : -0.5, 1.5)
        g.save()
        g.beginPath()
        g.rect(l.first ? -0.7 : -0.455, -1, 3, 2)
        g.clip()
        frame(g, x, 0, 0, () => {
          rect(g, l.first ? -0.47 : -0.8, -0.03, l.first ? 0.11 : 0.44, 0.27, pal.white, pal.ink, 0.045)
          curve(g, [[-0.37, -0.02], [-0.2, -0.07], [-0.05, -0.07], [0.02, 0.0], [0.0, 0.16], [-0.06, 0.26], [-0.2, 0.28], [-0.37, 0.23]], true)
          paint(g, pal.skin, pal.ink, 0.045)
          // Two fingers folded, the thumb over them, and the one that does the work.
          for (const y of [0.17, 0.09]) { round(g, -0.12, y - 0.045, 0.17, 0.09, 0.045); paint(g, pal.skin, pal.ink, 0.036) }
          frame(g, -0.24, 0.12, 0.12, () => { round(g, -0.04, -0.045, 0.25, 0.09, 0.045); paint(g, pal.skin, pal.ink, 0.036); rect(g, -0.07, -0.027, 0.08, 0.054, pal.skin) })
          frame(g, -0.08, 0, -curl * 0.9, () => {
            round(g, -0.06, -0.07, 0.34, 0.14, 0.07)
            paint(g, pal.skin, pal.ink, 0.045)
            line(g, pal.ink, 0.022, [0.1, -0.05], [0.1, 0.0])
            round(g, 0.18, -0.055, 0.08, 0.065, 0.03)
            paint(g, pal.red, pal.ink, 0.018)
          })
          disc(g, -0.115, 0.0, 0.065)
          paint(g, pal.skin)
        })
        g.restore()
        if (k < 0.5) shout(g, pal, 'FLIK', 0.72, -0.34, 0.26 * said(k, 0.5), -0.12, l.flip, pal.yellow)
      },
    }),
  ],
  props: [
    { w: 3, h: 2, max: 1, draw: (g, pal, rng) => speech(g, pal, rng, 3, 2) },
    { w: 2, h: 2, max: 1, draw: (g, pal, rng) => speech(g, pal, rng, 2, 2) },
    {
      w: 2, h: 2, max: 1, of: 'girl',
      draw: smaller(0.1, 0.1, (g, pal) => {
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
        const lid = even([[0.28, 1.06], [0.7, 0.72], [1.24, 0.7], [1.72, 1.08]])
        for (let i = 0; i < 6; i++) { const [x, y] = lid(0.17 + i * 0.135); line(g, pal.ink, 0.05, [x + (x - 1) * 0.05, y - 0.04], [x + (x - 1) * 0.24, y - 0.2 + Math.abs(x - 1) * 0.08]) }
        curve(g, [[1.42, 1.24], [1.32, 1.48], [1.42, 1.64], [1.54, 1.48]], true)
        paint(g, pal.white, pal.ink, 0.045)
        g.restore()
        rect(g, 0.1, 0.1, 1.8, 1.8, null, pal.ink, 0.06)
      }),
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
        curve(g, [[0.39, 0.8], [0.35, 0.95], [0.4, 1.06], [0.45, 0.95]], true)
        paint(g, pal.white)
        line(g, pal.white, 0.055, [0.33, 1.54], [0.35, 1.72])
        // The label goes all the way round.
        rect(g, 0, 1.14, 1, 0.28, pal.red, pal.ink, 0.045)
        say(g, 'glug', 0.5, 1.29, 0.16, talk, pal.white)
        g.restore()
        glass()
        paint(g, null, pal.ink, 0.06)
        rect(g, 0.36, 0.08, 0.28, 0.13, pal.red, pal.ink, 0.045)
      },
    },
    {
      w: 3, h: 1, max: 1,
      draw: smaller(0.15, 0.05, (g, pal) => {
        // One brushstroke. It took four weeks.
        const run = cubic([0.24, 0.6], [0.9, 0.98], [1.5, 0.06], [2.42, 0.46])
        const edge = (d: number, a = 0, b = 1): Pt[] => Array.from({ length: 27 }, (_, i) => { const [x, y] = run(a + ((b - a) * i) / 26); return [x, y + d * (0.2 + Math.sin(i * 1.9) * 0.014)] })
        const fray: Pt[] = [[2.66, 0.3], [2.5, 0.37], [2.9, 0.42], [2.54, 0.47], [2.94, 0.57], [2.54, 0.58], [2.74, 0.68]]
        poly(g, [[0.12, 0.5], ...edge(-1), ...fray, ...edge(1).reverse(), [0.16, 0.76]])
        paint(g, pal.red, pal.ink, 0.055)
        for (const [d, a, b] of [[-0.3, 0.1, 0.96], [0.14, 0.04, 1], [0.58, 0.16, 0.98]] as const) { curve(g, edge(d, a, b).filter((_, i) => i % 3 === 0)); paint(g, null, pal.ink, 0.028) }
        curve(g, edge(-0.58, 0.38, 0.72).filter((_, i) => i % 3 === 0))
        paint(g, null, pal.white, 0.035)
      }),
    },
    {
      w: 2, h: 1, max: 1,
      draw() {},
      live(g, pal, clock, rng) {
        // It rings. It is for somebody else.
        const t = (clock + rng.next() * 5) % 5
        const on = t < 1.7 && t % 0.85 < 0.5
        const j = on ? Math.sin(clock * 70) * 0.05 : 0
        frame(g, 1, 0.56, 0, () => {
          for (const d of [-1, 1]) { round(g, d * 0.12 - 0.04, -0.28, 0.08, 0.24, 0.02); paint(g, pal.red, pal.ink, 0.045) }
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
      draw: smaller(0.05, 0.13, (g, pal) => {
        // Two scoops. The top one is thinking about it.
        poly(g, [[0.24, 1.02], [0.76, 1.02], [0.5, 1.94]])
        paint(g, pal.yellow, pal.ink, 0.06)
        g.save()
        poly(g, [[0.24, 1.02], [0.76, 1.02], [0.5, 1.94]])
        g.clip()
        for (let i = -4; i < 8; i++) { line(g, pal.ink, 0.024, [i * 0.14, 0.9], [i * 0.14 + 0.5, 2.0]); line(g, pal.ink, 0.024, [i * 0.14 + 0.2, 0.9], [i * 0.14 - 0.3, 2.0]) }
        g.restore()
        for (const [x, y, r, c] of [[0.5, 0.86, 0.35, pal.white], [0.53, 0.44, 0.3, pal.skin]] as const) {
          // The lower one has started to run, down the cone.
          const round = Array.from({ length: 15 }, (_, i): Pt => { const a = Math.PI * (0.9 + (i / 14) * 1.2); return [x + Math.cos(a) * r, y + Math.sin(a) * r] })
          const scoop = () => (c === pal.white ? curve(g, [...round, [0.75, 1.1], [0.66, 1.15], [0.59, 1.08], [0.53, 1.27], [0.46, 1.27], [0.41, 1.08], [0.32, 1.12], [0.25, 1.08]], true) : disc(g, x, y, r))
          scoop()
          paint(g, c, pal.ink, 0.06)
          g.save()
          scoop()
          g.clip()
          dots(g, x - r, y - r, r * 2, r * 2, 0.09, pal.red, (u, v) => (u + v - 0.95) * 0.42)
          g.restore()
          g.beginPath()
          g.arc(x, y, r * 0.7, Math.PI * 1.05, Math.PI * 1.4)
          paint(g, null, c === pal.white ? pal.skin : pal.white, 0.055)
          scoop()
          paint(g, null, pal.ink, 0.06)
        }
        disc(g, 0.56, 0.11, 0.09)
        paint(g, pal.red, pal.ink, 0.045)
        curve(g, [[0.57, 0.04], [0.64, -0.03], [0.76, 0.0]])
        paint(g, null, pal.ink, 0.035)
      }),
    },
    {
      w: 2, h: 1, max: 1,
      draw(g, pal) {
        // Life size, for something.
        round(g, 0.22, 0.74, 1.56, 0.2, 0.09)
        paint(g, pal.yellow, pal.ink, 0.055)
        round(g, 0.18, 0.53, 1.64, 0.24, 0.08)
        paint(g, pal.ink)
        poly(g, [[0.2, 0.6], [1.8, 0.6], [1.5, 0.72], [1.3, 0.6], [0.8, 0.6], [0.62, 0.73], [0.44, 0.6]])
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
        top()
        paint(g, null, pal.ink, 0.055)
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
        const x = 0.14 + f * 1.48
        const y = 1.18 - Math.abs(Math.sin(f * TAU)) * 0.38
        rect(g, 0.2, 1.3, 1.4, 0.3, pal.yellow)
        line(g, pal.ink, 0.035, [0.2, 1.3], [1.6, 1.3])
        disc(g, x, y, 0.12)
        paint(g, pal.green, pal.ink, 0.04)
        g.restore()
      },
    },
    {
      w: 3, h: 1, max: 1,
      draw: smaller(0.15, 0.09, (g, pal) => {
        // Off somewhere, loudly.
        for (const [i, [a, b]] of [[0.12, 0.58], [0.26, 0.66], [0.06, 0.34], [0.1, 0.3], [0.2, 0.68], [0.36, 0.86]].entries()) line(g, pal.ink, 0.04, [a, 0.2 + i * 0.12], [b, 0.2 + i * 0.12])
        poly(g, [[1.42, 0.52], [0.94, 0.87], [1.24, 0.87], [1.98, 0.58]])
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
      }),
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
  star(g, 0.5, 0.5, 0.24, 0.4, 12, rng.next(), spiky)
  paint(g, pal.yellow, pal.ink, 0.045)
  frame(g, 0.5, 0.52, 0, () => shout(g, pal, rng.pick(words), 0, 0, 0.2, -0.15))
}
/** What the big bubble says, and what the small one does: never the same thing, since they may well hang side by side. */
const SAID = [['I DON’T CARE!', 'I’D RATHER ROLL', 'THAN STOP!'], ['HE SAID', 'TWO SECONDS...', 'EXACTLY!'], ['IT WENT IN', 'THAT ONE...', 'I THINK!'], ['WHERE', 'DOES IT ALL', 'GO, BRAD?']]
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
