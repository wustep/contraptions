import { H, W } from '../atlas'
import { makeRng } from '../../../../../src/core/rng'
import { bell, BLUE, contraption, ctxOf, curve, disc, elbow, exitOf, frame, inBall, kick, makeCanvas, oval, paint, Path, poly, ramp01, rect, row, runMarks, runOf, smooth, TAU, type G, type Pal, type Pt, type Realm, type Rng } from '../kit'
import { shuttle, stride } from '../figures'
import { swing } from '../works'

/** Sunday, by the river, in dots. No line in it: a shape is where the dots change. */

const TILE = 192
const PER = 96
const tiles = new Map<string, CanvasPattern>()
/** Paint that is dots of a few hues on one, to fill any shape with. */
function dab(g: G, base: string, hues: string[], n = 1500, r = 0.027): CanvasPattern {
  const key = `${base}|${hues.join()}|${n}|${r}`
  let p = tiles.get(key)
  if (!p) {
    const c = makeCanvas(TILE, TILE)
    const s = ctxOf(c)
    const rng = makeRng(key)
    s.fillStyle = base
    s.fillRect(0, 0, TILE, TILE)
    for (let i = 0; i < n; i++) {
      s.fillStyle = rng.pick(hues)
      const x = rng.next() * TILE
      const y = rng.next() * TILE
      const q = r * PER * rng.range(0.7, 1.2)
      for (const [dx, dy] of [[0, 0], [TILE, 0], [-TILE, 0], [0, TILE], [0, -TILE]]) if (x + dx > -q && x + dx < TILE + q && y + dy > -q && y + dy < TILE + q) disc(s, x + dx, y + dy, q).fill()
    }
    p = g.createPattern(c as CanvasImageSource, 'repeat')!
    p.setTransform({ a: 1 / PER, d: 1 / PER })
    tiles.set(key, p)
  }
  return p
}
const wear = {
  red: (g: G) => dab(g, '#cf4a34', ['#e2683f', '#b8322f', '#f0914c', '#9c2f4a', '#e85a3a']),
  plum: (g: G) => dab(g, '#53294f', ['#6e3566', '#3b1d43', '#8a3f66', '#2d2347', '#a3506a', '#4a3a78']),
  white: (g: G) => dab(g, '#efe6da', ['#ffffff', '#f3d9c4', '#dccbd8', '#fff3cf', '#cfd8d6']),
  dark: (g: G) => dab(g, '#2f2536', ['#4a3550', '#1f1a2c', '#5b3a42', '#2a3a3a', '#6a4860']),
  skin: (g: G) => dab(g, '#eab48f', ['#f6cba6', '#dd9a78', '#f3bd8a', '#e6a7a0']),
  bark: (g: G) => dab(g, '#5a3f3a', ['#7a5344', '#3d2b36', '#8c6a4c', '#4a3a55', '#a3704e']),
  straw: (g: G) => dab(g, '#e6bb52', ['#f4d470', '#d29a3a', '#f0c65c', '#e59a4a']),
  leaf: (g: G) => dab(g, '#3f6b3a', ['#5c8a3e', '#2c5140', '#7ea346', '#37604e', '#a4b84e', '#24443a']),
  night: (g: G) => dab(g, '#2f3f7a', ['#4256a0', '#22305f', '#5a6fb8', '#3a2f6a', '#6a5a9a']),
  foam: (g: G) => dab(g, '#dcebe4', ['#ffffff', '#c2ddd8', '#f3f0dc', '#b4d2ce', '#ffffff']),
  dog: (g: G) => dab(g, '#3a2a30', ['#553a3a', '#241c28', '#6e4a40', '#352c44']),
}
const fill = (g: G, p: CanvasPattern) => { g.fillStyle = p; g.fill() }
const thick = (g: G, p: CanvasPattern, lw: number, ...pts: Pt[]) => { poly(g, pts, false); g.strokeStyle = p; g.lineWidth = lw; g.stroke() }

/** A lady in profile, bustle and all, `h` high, standing on (x, y). */
function lady(g: G, x: number, y: number, h: number, hand: Pt, dress = wear.plum): void {
  frame(g, x, y, 0, () => {
    curve(g, [[-0.07, -0.62], [0.08, -0.62], [0.09, -0.46], [0.13, -0.2], [0.17, 0], [-0.24, 0], [-0.3, -0.2], [-0.3, -0.36], [-0.17, -0.44], [-0.08, -0.46]], true)
    fill(g, dress(g))
    curve(g, [[-0.07, -0.74], [0.05, -0.75], [0.1, -0.64], [0.05, -0.46], [-0.06, -0.45], [-0.08, -0.6]], true)
    fill(g, wear.red(g))
    disc(g, 0.02, -0.83, 0.065)
    fill(g, wear.skin(g))
    curve(g, [[-0.08, -0.86], [0.08, -0.88], [0.05, -0.96], [-0.02, -0.98], [-0.07, -0.93]], true)
    fill(g, wear.dark(g))
  }, h)
  const s: Pt = [x + 0.02 * h, y - 0.68 * h]
  thick(g, wear.red(g), 0.075 * h, s, [(s[0] + hand[0]) / 2 + 0.03, (s[1] + hand[1]) / 2 + 0.07 * h], hand)
}
function parasol(g: G, x: number, y: number, r: number, squash: number, hue = wear.red): void {
  g.beginPath()
  g.moveTo(x - r, y + r * 0.62 * squash)
  g.bezierCurveTo(x - r * 0.8, y - r * 0.24, x + r * 0.8, y - r * 0.24, x + r, y + r * 0.62 * squash)
  for (let i = 0; i < 5; i++) g.quadraticCurveTo(x + r - (i + 0.5) * r * 0.4, y + r * 0.36 * squash, x + r - (i + 1) * r * 0.4, y + r * 0.62 * squash)
  fill(g, hue(g))
  g.save()
  g.globalAlpha = 0.4
  curve(g, [[x, y], [x + r * 0.5, y + r * 0.2], [x + r * 0.62, y + r * 0.5], [x + r, y + r * 0.62], [x + r * 0.7, y + r * 0.12]], true)
  fill(g, wear.straw(g))
  g.restore()
}
function terrier(g: G, x: number, y: number, f: number, s = 1): void {
  frame(g, x, y, Math.sin(f * TAU) * 0.05, () => {
    const p = wear.dog(g)
    for (const o of [0, 0.5]) for (const d of [-0.2, 0.17]) { const a = Math.sin((f + o + (d > 0 ? 0.25 : 0)) * TAU) * 0.6; thick(g, p, 0.055, [d, -0.17], [d + Math.sin(a) * 0.17, -0.17 + Math.cos(a) * 0.17]) }
    curve(g, [[-0.3, -0.24], [0, -0.3], [0.22, -0.31], [0.24, -0.16], [0, -0.13], [-0.27, -0.13]], true)
    fill(g, p)
    curve(g, [[0.17, -0.3], [0.26, -0.44], [0.38, -0.42], [0.52, -0.34], [0.5, -0.28], [0.34, -0.27], [0.24, -0.18]], true)
    fill(g, p)
    poly(g, [[0.23, -0.4], [0.24, -0.53], [0.33, -0.42]])
    fill(g, p)
    thick(g, p, 0.04, [-0.28, -0.22], [-0.38, -0.36], [-0.34, -0.46 + Math.sin(f * TAU) * 0.04])
  }, s)
}

const shadow = (g: G, x: number, y: number, rx: number, ry: number) => { oval(g, x, y, rx, ry); fill(g, dab(g, '#3f5f4a', ['#574a72', '#2f4e46', '#4f7a48'])) }

/** Le Chahut: a line of them, and each kicks the ball back over her own head to the next. */
const TOES = [0.3, 1.46, 2.62]
const HIGH = 2 / 3
const chahut = contraption<{ kick: number }>({
  name: 'the chahut',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, 1)],
  make() {
    const p = new Path().to(TOES[0], 0)
    const at = p.t
    p.hop(TOES[1], 0, HIGH, 1.28).hop(TOES[2], 0, HIGH, 1.28).hop(4.12, 0, HIGH, 1.34).to(4.5, 0)
    return { path: p, s: { kick: at } }
  },
  draw(l, s) {
    const { g } = l
    // Boards, and the lamps along the front of them.
    curve(g, [[-0.3, 1.4], [0.5, 1.3], [3.6, 1.3], [4.36, 1.4], [4.3, 1.5], [-0.24, 1.5]], true)
    fill(g, dab(g, '#c98a4a', ['#e6a85c', '#a8683c', '#f0c070', '#8a4f4a', '#d99a5a']))
    thick(g, wear.bark(g), 0.06, [-0.5, 0.23], [0.06, 0.23])
    thick(g, wear.bark(g), 0.06, [4.0, 0.23], [4.5, 0.23])
    thick(g, wear.bark(g), 0.05, [4.2, 0.23], [4.2, 1.34])
    for (let i = 2; i >= 0; i--) dancer(g, TOES[i] + 0.83, l.since(s.kick + i * HIGH - 0.3), l.clock * Math.PI + i * 2.1, [wear.plum, wear.red, wear.night][i])
    for (let i = 0; i < 15; i++) {
      const x = -0.12 + i * 0.306
      const on = Math.sin(l.clock * 7 + i * 1.9) * 0.25 + 0.75
      g.globalAlpha = 0.3 * on
      disc(g, x, 1.4, 0.13)
      paint(g, '#fff0b8')
      g.globalAlpha = 1
      disc(g, x, 1.45, 0.05)
      paint(g, '#fff6d8')
    }
  },
})
/** She faces the ball as it comes: `t` is how long since her foot left the floor. */
function dancer(g: G, x: number, t: number, sway: number, dress: (g: G) => CanvasPattern): void {
  const up = kick(t, 0.37, 1.02)
  const a = 0.08 + up * 1.98
  const long = 0.88 * (1 - 0.2 * Math.sin(Math.PI * Math.min(1, up)) * (t < 0.37 ? 1 : 0.6))
  const dip = Math.sin(sway) * 0.015
  const hip: Pt = [x, 0.52 + dip]
  const toe: Pt = [hip[0] - Math.sin(a) * long, hip[1] + Math.cos(a) * long]
  const knee = elbow(hip, toe, 0.46, 0.46, -1)
  const dark = wear.dark(g)
  // The leg she is standing on, up on its toe while the other is in the air.
  const heel = 1.38 - up * 0.05
  thick(g, dark, 0.12, hip, [x + 0.05, 0.95])
  thick(g, dark, 0.085, [x + 0.05, 0.92], [x + 0.03, heel])
  thick(g, wear.red(g), 0.07, [x + 0.04, heel], [x - 0.07, 1.42])
  // Petticoats: held up in front, and out behind.
  const lift = up
  const front: Pt = [x - 0.36 - lift * 0.3, 1.02 - lift * 0.86]
  const back: Pt = [x + 0.5 + lift * 0.05, 0.98 - lift * 0.1]
  curve(g, [[x - 0.09, 0.3], [x + 0.12, 0.3], [x + 0.4, 0.62], back, [x + 0.3, 1.12], [x + 0.02, 1.0 - lift * 0.02], [x - 0.24, 1.08 - lift * 0.42], front, [x - 0.26 - lift * 0.1, 0.56 - lift * 0.2]], true)
  fill(g, dress(g))
  // And all that is under them, which is what people came for.
  if (lift > 0.04) {
    const f = (q: number): Pt => [hip[0] + (toe[0] - hip[0]) * q, hip[1] + (toe[1] - hip[1]) * q]
    curve(g, [[x - 0.02, 0.42], [f(0.45)[0], f(0.45)[1] - 0.12], [f(0.7)[0], f(0.7)[1] - 0.02], [front[0] + 0.02, front[1] + 0.2], [x - 0.24, 1.06 - lift * 0.2], [x + 0.06, 1.0], [x + 0.2, 0.7]], true)
    fill(g, wear.white(g))
  }
  thick(g, dark, 0.13, hip, knee)
  thick(g, dark, 0.095, knee, toe)
  const point = Math.atan2(toe[1] - knee[1], toe[0] - knee[0])
  thick(g, wear.red(g), 0.075, toe, [toe[0] + Math.cos(point - 0.35) * 0.12, toe[1] + Math.sin(point - 0.35) * 0.12])
  // The frill, all along the hem.
  const hem: Pt[] = [back, [x + 0.3, 1.12], [x + 0.02, 1.0 - lift * 0.02], [x - 0.24, 1.08 - lift * 0.42], front]
  for (let i = 0; i < hem.length - 1; i++) for (let k = 0; k < 4; k++) {
    const f = k / 4
    disc(g, hem[i][0] + (hem[i + 1][0] - hem[i][0]) * f, hem[i][1] + (hem[i + 1][1] - hem[i][1]) * f + Math.sin(i * 4 + k + sway * 2) * 0.012, 0.075)
    fill(g, wear.white(g))
  }
  // Bodice, arms and head.
  curve(g, [[x - 0.1, 0.34], [x + 0.13, 0.34], [x + 0.15, 0.06], [x + 0.09, -0.04], [x - 0.1, -0.03], [x - 0.14, 0.12]], true)
  fill(g, dress(g))
  thick(g, wear.skin(g), 0.065, [x + 0.08, 0.02], [x + 0.32, 0.18], [x + 0.17, 0.34])
  thick(g, wear.skin(g), 0.065, [x - 0.06, 0.02], [(x - 0.06 + front[0]) / 2 - 0.02, (0.02 + front[1]) / 2 + 0.1 * (1 - lift)], front)
  thick(g, wear.skin(g), 0.07, [x, 0], [x - 0.01, -0.1])
  disc(g, x - 0.03, -0.17, 0.095)
  fill(g, wear.skin(g))
  curve(g, [[x - 0.1, -0.22], [x - 0.02, -0.3], [x + 0.1, -0.24], [x + 0.09, -0.1], [x + 0.03, -0.14], [x + 0.0, -0.2]], true)
  fill(g, wear.straw(g))
  poly(g, [[x + 0.02, -0.28], [x + 0.14, -0.38], [x + 0.12, -0.24]])
  fill(g, wear.red(g))
  poly(g, [[x + 0.02, -0.28], [x - 0.1, -0.37], [x - 0.07, -0.24]])
  fill(g, wear.red(g))
}

/** Le Cirque: a white horse that goes round and never gets any further, and one who stands on it. */
const trot = (t: number): number => Math.sin(t * TAU) * 0.05
const rider = contraption<{ rump: number; hand: number; over: number; brow: number }>({
  name: 'the circus rider',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(5, 1)],
  make() {
    const p = new Path().to(0.3, 0)
    p.hop(1.06, -0.16, 0.42, 0.42)
    const rump = p.t
    p.hop(1.6, -1.52 + trot(0.6), 0.6, 0.12)
    const hand = p.t
    p.wait(0.06).hop(2.42, -1.52 + trot(1.42), 0.76, 0.72)
    const over = p.t
    p.wait(0.06).hop(3.6, -0.78 + trot(2.08), 0.6, 0.2)
    const brow = p.t
    p.hop(4.22, 0, 0.5, 0.5).to(4.5, 0)
    return { path: p, s: { rump, hand, over, brow } }
  },
  draw(l, s) {
    const { g } = l
    const t = l.since(s.rump)
    const y = trot(t)
    thick(g, wear.bark(g), 0.06, [-0.5, 0.23], [0.34, 0.23])
    thick(g, wear.bark(g), 0.06, [4.12, 0.23], [4.5, 0.23])
    // The ring goes by underneath.
    curve(g, [[-0.4, 1.4], [0.4, 1.28], [2, 1.24], [3.6, 1.28], [4.4, 1.4], [3.6, 1.49], [0.4, 1.49]], true)
    fill(g, wear.straw(g))
    for (let i = 0; i < 24; i++) {
      const x = -0.3 + ((((i * 0.2 - l.clock * 1.6) % 4.6) + 4.6) % 4.6)
      const in_ = Math.min(1, (x + 0.3) * 3, (4.3 - x) * 3)
      disc(g, x, 1.32 + (i % 3) * 0.05, 0.03 * Math.max(0, in_))
      paint(g, ['#cf4a34', '#8a4f4a', '#fff2cf'][i % 3])
    }
    shadow(g, 2.0, 1.4, 1.2, 0.07)
    frame(g, 0, y, 0, () => {
      const white = wear.white(g)
      const grey = dab(g, '#c3b9c8', ['#d9d0da', '#a8a0b8', '#e6dcd4', '#b0b8c4'])
      const leg = (hx: number, hy: number, o: number, far: boolean, hind: boolean) => {
        const f = t + o
        const a = Math.sin(f * TAU) * 0.62 + (hind ? -0.08 : 0.12)
        const kneeAt: Pt = [hx + Math.sin(a) * 0.46, hy + Math.cos(a) * 0.46]
        const fold = Math.max(0, Math.cos(f * TAU)) * 1.15 + 0.12
        const b = hind ? a - fold : a + (hind ? 0 : -fold * 0.9)
        const hoof: Pt = [kneeAt[0] + Math.sin(b) * 0.44, Math.min(1.36 - y, kneeAt[1] + Math.cos(b) * 0.44)]
        thick(g, far ? grey : white, 0.17, [hx, hy], kneeAt)
        thick(g, far ? grey : white, 0.1, kneeAt, hoof)
        disc(g, hoof[0], hoof[1], 0.06)
        fill(g, wear.dark(g))
      }
      leg(1.22, 0.46, 0.5, true, true)
      leg(2.72, 0.44, 0.62, true, false)
      // Tail, body, neck and head.
      curve(g, [[0.92, 0.12], [0.6, 0.02], [0.3 + Math.sin(t * TAU + 1) * 0.06, 0.34], [0.36, 0.72], [0.5, 0.42], [0.86, 0.3]], true)
      fill(g, grey)
      curve(g, [[0.86, 0.3], [0.98, 0.08], [1.3, 0.04], [1.9, 0.12], [2.5, 0.06], [2.86, -0.14], [3.08, -0.5], [3.3, -0.66], [3.48, -0.6], [3.86, -0.24], [3.82, -0.12], [3.66, -0.1], [3.36, -0.28], [3.14, 0.12], [2.96, 0.5], [2.6, 0.66], [2.0, 0.7], [1.4, 0.64], [0.98, 0.64]], true)
      fill(g, white)
      curve(g, [[3.24, -0.68], [3.02, -0.56], [2.8, -0.16], [2.5, 0.04], [2.72, 0.1], [2.96, -0.12], [3.12, -0.42], [3.3, -0.56]], true)
      fill(g, grey)
      poly(g, [[3.28, -0.64], [3.3, -0.84], [3.42, -0.62]])
      fill(g, white)
      disc(g, 3.46, -0.42, 0.035)
      fill(g, wear.dark(g))
      thick(g, wear.red(g), 0.035, [3.7, -0.14], [3.6, -0.36], [3.3, -0.3], [2.98, -0.1])
      // A plume, that nods.
      const nod = kick(l.since(s.brow - 0.04), 0.08, 0.5) * 0.1
      curve(g, [[3.34, -0.68], [3.3, -0.92 + nod], [3.16, -1.0 + nod], [3.22, -0.82]], true)
      fill(g, wear.red(g))
      leg(1.08, 0.46, 0, false, true)
      leg(2.86, 0.44, 0.12, false, false)
      // The cloth, and her.
      curve(g, [[1.66, 0.02], [2.36, 0.02], [2.42, 0.3], [2.02, 0.4], [1.62, 0.3]], true)
      fill(g, wear.red(g))
      const [hl, hr] = [l.since(s.hand - 0.1), l.since(s.over - 0.1)]
      const give = (q: number) => kick(q, 0.12, 0.42) * 0.09
      const lean = Math.sin(t * Math.PI) * 0.03
      thick(g, wear.skin(g), 0.1, [2.02, -0.52], [2.0, 0.0])
      thick(g, wear.skin(g), 0.095, [2.0, -0.56], [1.66, -0.5 + lean], [1.34, -0.62 + lean])
      thick(g, wear.red(g), 0.07, [1.34, -0.62 + lean], [1.22, -0.68 + lean])
      curve(g, [[1.92, -0.78], [2.1, -0.78], [2.44, -0.56], [2.3, -0.44], [2.02, -0.4], [1.72, -0.42], [1.58, -0.56]], true)
      fill(g, wear.straw(g))
      curve(g, [[1.92, -0.74], [2.11, -0.74], [2.14, -1.0], [2.08, -1.12], [1.94, -1.12], [1.88, -0.98]], true)
      fill(g, wear.straw(g))
      const left: Pt = [1.62, -1.3 + give(hl)]
      const right: Pt = [2.42, -1.3 + give(hr)]
      thick(g, wear.skin(g), 0.07, [1.94, -1.06], elbow([1.94, -1.06], left, 0.24, 0.24, 1), left)
      thick(g, wear.skin(g), 0.07, [2.08, -1.06], elbow([2.08, -1.06], right, 0.24, 0.24, -1), right)
      disc(g, 2.02, -1.26, 0.11)
      fill(g, wear.skin(g))
      curve(g, [[1.9, -1.26], [1.94, -1.4], [2.08, -1.42], [2.14, -1.3], [2.06, -1.32], [1.96, -1.18]], true)
      fill(g, wear.red(g))
    })
  },
})

/** Four on the river, and somebody small to say when. Each has it for one stroke, and lets it go over his shoulder. */
const SEATS = [0.95, 1.77, 2.59, 3.41]
/** How fast the water goes by. */
const WAY = 0.9
/** Where a pair of hands is, `u` seconds into a stroke: in to the chest, and then low and away again. */
const hands = (x: number, u: number): Pt => [x - 0.5 + 0.54 * home(u), 0.2 - Math.sin(u * TAU) * (u < 0.5 ? 0.03 : 0.08)]
const home = (u: number): number => (u < 0.5 ? smooth(u * 2) : 1 - smooth(u * 2 - 1))
const river = (g: G, pal: Pal) => dab(g, pal.water, ['#dfe6da', pal.water, '#8fb0ae', '#f0dcc2', '#b7c9d2', '#9cbcae'], 1700)
const four = contraption<{ on: number }>({
  name: 'the four',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, 1)],
  make() {
    const held = (i: number, u: number): Pt => { const [x, y] = hands(SEATS[i], u); return [x, y - 0.235] }
    const p = new Path().to(-0.12, 0).hop(...held(0, 0), 0.36, 0.3)
    const on = p.t
    SEATS.forEach((_, i) => {
      p.along((f) => held(i, f / 2), 0.5, 12)
      p.hop(...(i < 3 ? held(i + 1, 0) : [4.12, 0] as Pt), 0.5, 0.6)
    })
    p.to(4.5, 0)
    return { path: p, s: { on } }
  },
  draw(l, s) {
    const { g, pal } = l
    const u = l.since(s.on) % 1
    const f = home(u)
    const reach = () => curve(g, [[-0.4, 0.66], [0.5, 0.42], [2, 0.5], [3.5, 0.4], [4.4, 0.64], [4.34, 1.2], [3.3, 1.42], [2, 1.36], [0.7, 1.45], [-0.32, 1.22]], true)
    reach()
    fill(g, river(g, pal))
    g.save()
    reach()
    g.clip()
    // The river, on its way to the right of the picture's left.
    for (let i = 0; i < 20; i++) {
      const x = 4.6 - ((i * 1.37 + l.clock * WAY) % 5.2)
      const y = 0.5 + ((i * 0.618) % 1) * 0.9
      thick(g, i % 3 ? wear.foam(g) : dab(g, '#6f8f86', ['#8aa79a', '#5d7d80', '#7c8a9a', '#93a98a']), 0.03, [x, y], [x + 0.14 + (i % 4) * 0.08, y])
    }
    g.save()
    g.globalAlpha *= 0.55
    shadow(g, 2, 0.94, 1.8, 0.12)
    g.restore()
    // What the blades leave behind them.
    for (const x of SEATS) for (const k of [0, 1]) {
      const age = u - 0.5 + k
      if (age < 0) continue
      g.save()
      g.globalAlpha *= Math.max(0, 1 - age / 1.4)
      oval(g, x - 0.56 - age * WAY, 1.12, 0.07 + age * 0.12, 0.025 + age * 0.035)
      g.strokeStyle = wear.foam(g)
      g.lineWidth = 0.035
      g.stroke()
      g.restore()
    }
    g.restore()
    // A landing at each end.
    for (const [a, b, q] of [[-0.5, 0.0, -0.3], [4.0, 4.5, 4.3]] as const) {
      thick(g, wear.bark(g), 0.05, [q, 0.23], [q, 0.94])
      thick(g, wear.bark(g), 0.07, [a, 0.235], [b, 0.235])
    }
    // The boat, and the one who does no work.
    curve(g, [[0.0, 0.47], [0.4, 0.58], [2, 0.6], [3.6, 0.58], [3.98, 0.47], [3.7, 0.72], [2, 0.8], [0.3, 0.73]], true)
    fill(g, wear.bark(g))
    thick(g, wear.straw(g), 0.035, [0.14, 0.58], [1.0, 0.665], [2, 0.68], [3.0, 0.665], [3.84, 0.58])
    cox(g, 0.14, u)
    for (const [i, x] of SEATS.entries()) rower(g, x, u, f, i)
  },
})
/** One of them, facing the way he has come from: `f` is how far he has got it home. */
function rower(g: G, x: number, u: number, f: number, i: number): void {
  const hip: Pt = [x + (f - 0.5) * 0.17, 0.5]
  const lean = -0.52 + f * 0.84
  const neck: Pt = [hip[0] + Math.sin(lean) * 0.42, hip[1] - Math.cos(lean) * 0.42]
  const grip = hands(x, u)
  const foot: Pt = [x - 0.5, 0.53]
  const cloth = i % 2 ? wear.dark(g) : wear.plum(g)
  thick(g, cloth, 0.13, hip, elbow(hip, foot, 0.29, 0.29, 1), foot)
  thick(g, wear.white(g), 0.2, hip, [(hip[0] + neck[0]) / 2 + 0.02, (hip[1] + neck[1]) / 2], neck)
  thick(g, wear.red(g), 0.07, [hip[0] - 0.09, hip[1] - 0.06], [hip[0] + 0.1, hip[1] - 0.04])
  const head: Pt = [neck[0] + Math.sin(lean * 0.6) * 0.17 - 0.02, neck[1] - 0.17]
  disc(g, ...head, 0.09)
  fill(g, wear.skin(g))
  thick(g, wear.dark(g), 0.06, [head[0] + 0.06, head[1] - 0.02], [head[0] + 0.06, head[1] + 0.05])
  frame(g, head[0], head[1] - 0.06, lean * 0.35, () => {
    thick(g, wear.straw(g), 0.045, [-0.17, 0], [0.16, 0])
    thick(g, wear.straw(g), 0.1, [-0.05, -0.05], [0.05, -0.05])
    thick(g, i % 2 ? wear.red(g) : wear.dark(g), 0.03, [-0.09, -0.02], [0.09, -0.02])
  })
  // His oar goes through the water one way and over it the other, and lies flat for that.
  const lock: Pt = [x - 0.2, 0.57]
  const lift = smooth(ramp01(u, 0.48, 0.58)) * (1 - smooth(ramp01(u, 0.9, 1)))
  const tip: Pt = [lock[0] - (grip[0] - lock[0]) * 1.5, 1.12 - lift * 0.16]
  thick(g, wear.straw(g), 0.042, grip, lock, tip)
  frame(g, ...tip, Math.atan2(tip[1] - lock[1], tip[0] - lock[0]), () => { oval(g, 0.06, 0, 0.13, 0.026 + 0.04 * (1 - lift)); fill(g, wear.red(g)) })
  if (u < 0.3) for (const d of [-1, 0, 1]) { disc(g, tip[0] + d * (0.06 + u * 0.4), 1.1 - Math.sin((u / 0.3) * Math.PI) * (0.14 - Math.abs(d) * 0.05), 0.022); fill(g, wear.foam(g)) }
  thick(g, wear.white(g), 0.085, neck, elbow(neck, grip, 0.27, 0.27, -1))
  thick(g, wear.skin(g), 0.065, elbow(neck, grip, 0.27, 0.27, -1), grip)
  disc(g, ...grip, 0.045)
  fill(g, wear.skin(g))
}
function cox(g: G, x: number, u: number): void {
  const nod = Math.sin(u * TAU) * 0.02
  curve(g, [[x - 0.1, 0.6], [x - 0.08, 0.38], [x, 0.3], [x + 0.09, 0.38], [x + 0.13, 0.6]], true)
  fill(g, wear.red(g))
  disc(g, x + 0.02 + nod, 0.23, 0.075)
  fill(g, wear.skin(g))
  thick(g, wear.straw(g), 0.04, [x - 0.12 + nod, 0.18], [x + 0.15 + nod, 0.18])
  thick(g, wear.straw(g), 0.07, [x - 0.03 + nod, 0.14], [x + 0.05 + nod, 0.14])
  // Now.
  const call = u < 0.3 ? 1 : 0.72
  poly(g, [[x + 0.08 + nod, 0.23], [x + 0.08 + 0.2 * call, 0.15], [x + 0.08 + 0.2 * call, 0.33]])
  fill(g, wear.white(g))
  thick(g, wear.skin(g), 0.05, [x + 0.06, 0.4], [x + 0.13, 0.27])
}

/** She has been fishing all afternoon, and has caught what there is. */
const angler = contraption<{ bite: number; top: number }>({
  name: 'the angler',
  on: ['UUU', 'UUUU'],
  weight: 2.5,
  clear: (on) => [[1, 1 - runOf(on)], [1, 2 - runOf(on)]],
  make(_rng, on) {
    const n = runOf(on)
    const p = new Path(0, 0.5).to(0, 0.3)
    const bite = p.t
    p.along((f) => [Math.sin(f * TAU * 1.5) * 0.05 * (1 - f), 0.3 + (0.86 - n) * smooth(f)], 0.44 * n + 0.2)
    const top = p.t
    p.to(0, 0.5 - n)
    return { path: p, s: { bite, top } }
  },
  draw(l, s) {
    const { g, n } = l
    const f = shuttle(l, s.bite, s.top)
    const k = l.since(s.bite)
    const y0 = 1.34 - n
    // A bit of the bank, and her on it.
    curve(g, [[0.44, y0 + 0.66], [0.9, y0 + 0.6], [1.46, y0 + 0.66], [1.4, y0 + 0.82], [0.9, y0 + 0.86], [0.5, y0 + 0.8]], true)
    fill(g, wear.leaf(g))
    const pull = Math.sin(Math.min(1, k / (s.top - s.bite)) * Math.PI) * 0.12
    const tip: Pt = [0, y0 - 0.42 + pull * 0.6]
    const grip: Pt = [0.78, y0 + 0.08]
    lady(g, 0.98, y0 + 0.68, 0.98, grip, wear.plum)
    curve(g, [[1.0, y0 + 0.2], [grip[0], grip[1]], [0.4, y0 - 0.26], tip])
    g.strokeStyle = wear.bark(g)
    g.lineWidth = 0.035
    g.stroke()
    const down = s.top - s.bite
    const hook = k < down ? 0.3 + (0.86 - n) * smooth(k / down) : 0.3 + (0.86 - n) * (1 - smooth(Math.min(1, (k - down) / (l.T - down))))
    const x = k < down ? Math.sin((k / down) * TAU * 1.5) * 0.05 * (1 - k / down) : 0
    thick(g, wear.dark(g), 0.018, tip, [x, hook - 0.16])
    void f
  },
})

/** There is a monkey in the picture, on a string. This is what the string was for. */
const monkey = contraption<{ take: number; give: number }>({
  name: 'the monkey',
  on: ['DDD', 'DDDD'],
  leans: () => [[1, 0]],
  weight: 1.3,
  make(_rng, on) {
    const n = runOf(on)
    const p = new Path(0, -0.5).in(0, -0.12, 0.2)
    const take = p.t
    p.wait(0.1).in(0, n - 0.82, 0.34 * n, 'inout')
    const give = p.t
    p.in(0, n - 0.5, 0.13)
    return { path: p, s: { take, give } }
  },
  draw(l, s) {
    const { g, n } = l
    const y = hold(l, s)
    thick(g, wear.bark(g), 0.2, [0.44, -0.52], [0.4, n * 0.4 - 0.5], [0.45, n - 0.46])
    for (const [q, d] of [[0.16, 1], [0.62, -1]]) {
      const at = -0.5 + q * n
      thick(g, wear.bark(g), 0.06, [0.42, at], [0.42 + d * 0.22, at - 0.14])
      for (const [x, v, r] of [[d * 0.24, -0.16, 0.1], [d * 0.34, -0.1, 0.08], [d * 0.2, -0.26, 0.08]]) { disc(g, 0.42 + x, at + v, r); fill(g, wear.leaf(g)) }
    }
    const coat = wear.dog(g)
    // A tail round the trunk, and a back.
    thick(g, coat, 0.045, [0.2, y + 0.2], [0.34, y + 0.42], [0.56, y + 0.36], [0.54, y + 0.2], [0.36, y + 0.18])
    curve(g, [[0.12, y - 0.2], [0.3, y - 0.14], [0.36, y + 0.06], [0.24, y + 0.26], [0.06, y + 0.24], [0.02, y]], true)
    fill(g, coat)
    thick(g, coat, 0.07, [0.24, y - 0.1], [0.36, y - 0.26], [0.46, y - 0.2])
    thick(g, coat, 0.07, [0.2, y + 0.2], [0.36, y + 0.26], [0.46, y + 0.18])
  },
  over(l, s) {
    const { g } = l
    const y = hold(l, s)
    const has = l.since(s.take) < s.give - s.take + 0.04
    const coat = wear.dog(g)
    const reach = has ? 0 : 0.12
    thick(g, coat, 0.065, [0.2, y - 0.1], [0.0, y - 0.02 - reach], [-0.13, y + 0.06 - reach * 2])
    thick(g, coat, 0.065, [0.16, y + 0.2], [-0.02, y + 0.25], [-0.12, y + 0.16])
    disc(g, 0.13, y - 0.28, 0.125)
    fill(g, coat)
    disc(g, 0.25, y - 0.3, 0.05)
    fill(g, wear.skin(g))
    oval(g, 0.07, y - 0.26, 0.075, 0.085)
    fill(g, wear.skin(g))
    disc(g, 0.04, y - 0.29, 0.017)
    paint(g, '#2a1c28')
  },
})
/** A balloon over whatever is at (x, y), and the two strings it holds it by. */
function air(g: G, x: number, y: number): void {
  for (const e of [-0.13, 0.13]) thick(g, wear.dark(g), 0.018, [x + e, y - 0.14], [x + e * 0.3, y - 0.36])
  curve(g, [[x, y - 0.34], [x - 0.22, y - 0.58], [x - 0.2, y - 0.82], [x, y - 0.95], [x + 0.2, y - 0.82], [x + 0.22, y - 0.58]], true)
  fill(g, wear.red(g))
  oval(g, x - 0.09, y - 0.78, 0.05, 0.08, 0.4)
  fill(g, wear.white(g))
}
/** How far down it is: with a ball, and then without. */
function hold(l: { since(at: number): number; T: number; n: number }, s: { take: number; give: number }): number {
  const k = l.since(s.take)
  const [d, end] = [s.give - s.take, l.n - 0.82]
  if (k < 0.1) return -0.12
  if (k < d) return -0.12 + (end + 0.12) * (0.5 - Math.cos(((k - 0.1) / (d - 0.1)) * Math.PI) / 2)
  return -0.12 + (end + 0.12) * (1 - smooth(Math.min(1, (k - d) / Math.max(0.2, l.T - d - 0.1))))
}

/** How low the gentleman bows. */
const BOW = 0.72

export const seurat: Realm = {
  id: 'seurat',
  school: 'Points of colour, seen from a distance',
  names: [['A Sunday at', 'An Afternoon on', 'Bathers near', 'The Far Bank of'], ['the Round Island', 'La Grande Balle', 'the Slow River', 'Umbrella Hill', 'the Lost Hoop', 'a Million Dots']],
  pals: [
    { ground: '#9fb14f', ink: '#3b2d3f', sun: '#c9c860', lawn: '#8fae4c', shade: '#4f7a48', water: '#a9c3bb', far: '#8fa67a', path: '#e9d3a4', deep: '#cf4a34', glow: '#efe6da' },
    { ground: '#c0a94c', ink: '#42292f', sun: '#ecc868', lawn: '#c9a24a', shade: '#8a6a40', water: '#d9b9a0', far: '#b08a62', path: '#f3dcb0', deep: '#53294f', glow: '#f4d470' },
    { ground: '#7fa07a', ink: '#33304a', sun: '#b6c98a', lawn: '#7ea57c', shade: '#47706a', water: '#c6cfd0', far: '#82a39a', path: '#e4d8c0', deep: '#cf4a34', glow: '#efe6da' },
  ],
  ring: { fill: '#e6bb52', ink: '#5a3f3a', lw: 0.035, bead: '#cf4a34', n: 22 },
  glaze: 'canvas',
  glazeAlpha: 0.7,
  ball: (g, b) => {
    inBall(g, b, BLUE, (h, r) => {
      disc(h, 0, 0, r)
      fill(h, dab(h, BLUE, ['#2f5cea', '#1d49d2', '#4a74f0', '#1a41c0', '#2a56e6'], 1400, 0.022))
      h.globalAlpha *= 0.42
      disc(h, r * 0.42, r * 0.5, r * 0.85)
      fill(h, dab(h, '#183aae', ['#1a3fc4', '#25349c', '#1a38a8'], 1400, 0.022))
      h.globalAlpha /= 0.42
      for (const [x, y, q] of [[-0.42, -0.4, 0.1], [-0.24, -0.52, 0.08], [-0.52, -0.2, 0.07]]) { disc(h, x * r, y * r, q * r); paint(h, '#c4d4ff') }
    })
  },
  ground(g, pal, rng, { free }) {
    const lawn = dab(g, pal.lawn, [pal.sun, pal.lawn, pal.shade, '#d8cf6a', '#a8b84e', pal.sun, '#e0a35c'], 1900)
    const shade = dab(g, pal.shade, [pal.lawn, '#3a5c52', pal.shade, '#6a8a4a', '#574a72', '#2f4e46'], 1900)
    const water = dab(g, pal.water, ['#dfe6da', pal.water, '#8fb0ae', '#f0dcc2', '#b7c9d2', '#9cbcae'], 1700)
    rect(g, 0, 0, W, H, null)
    g.fillStyle = lawn
    g.fillRect(0, 0, W, H)
    // The river along the top, and the far bank.
    const bank = rng.range(0.9, 1.7)
    curve(g, [[-0.5, -0.5], [W + 0.5, -0.5], [W + 0.5, bank - 0.3], [W * 0.7, bank - 0.05], [W * 0.3, bank + 0.1], [-0.5, bank + 0.35]], true)
    fill(g, water)
    g.beginPath()
    g.rect(0, 0, W, 0.22)
    fill(g, dab(g, pal.far, [pal.shade, pal.far, pal.sun, '#6f8a72', '#c7b78a'], 1700))
    for (let i = 0; i < 3; i++) {
      const x = rng.range(0.3, W - 0.5)
      const s = rng.range(0.5, 0.9)
      if (!free(Math.floor(x), 0)) continue
      poly(g, [[x, 0.14], [x + 0.34 * s, 0.14 + 0.5 * s], [x - 0.03, 0.14 + 0.52 * s]])
      fill(g, wear.white(g))
      curve(g, [[x - 0.2 * s, 0.68 * s + 0.02], [x + 0.36 * s, 0.68 * s + 0.02], [x + 0.26 * s, 0.76 * s + 0.02], [x - 0.12 * s, 0.76 * s + 0.02]], true)
      fill(g, wear.dark(g))
    }
    for (let i = 0; i < 8; i++) {
      const y = rng.range(2, H)
      const x = rng.range(-0.5, W - 1)
      oval(g, x, y, rng.range(0.9, 2.2), rng.range(0.16, 0.4), rng.range(-0.08, 0.02))
      fill(g, shade)
    }
    // Loose dots across every edge, so that nothing is cut out.
    for (let i = 0; i < 2200; i++) {
      const x = rng.next() * W
      const y = rng.next() * H
      disc(g, x, y, rng.range(0.018, 0.034))
      paint(g, y < bank ? rng.pick(['#f3e3c8', '#cfe0d6', '#8fb0ae', pal.sun]) : rng.pick([pal.sun, '#f0d98a', pal.shade, '#e8935a', '#6a558a', '#d6e07a']))
    }
  },
  track(g, pal, run, rng) {
    for (let layer = 0; layer < 3; layer++) runMarks(run, 0.02, (x, y, a) => {
      const d = bell(rng) * 0.13
      if (Math.abs(d) > 0.3) return
      disc(g, x - Math.sin(a) * d + rng.range(-0.02, 0.02), y + Math.cos(a) * d, rng.range(0.022, 0.036))
      paint(g, rng.pick([pal.path, pal.path, '#fff2cf', '#e6b98c', '#f3dcc0', '#d9a7a0', '#cdb6cf']))
    })
    for (const o of [-0.3, 0.3]) runMarks(run, 0.045, (x, y, a) => { disc(g, x - Math.sin(a) * (o + bell(rng) * 0.02), y + Math.cos(a) * (o + bell(rng) * 0.02), 0.024); paint(g, rng.pick(['#5a3f5a', pal.shade, '#7a4a4a', '#3f5a52'])) })
  },
  kit: [
    chahut,
    rider,
    four,
    // Hung between two trees, for whoever comes by.
    swing(() => ({ ink: '#3b2d3f', lw: 0.045, a: '#5a3f3a', b: '#cf4a34', c: '#e6bb52', pale: '#efe6da' }), {
      name: 'the swing at Asnières',
      room: [[0, -2], [4, -2]],
      hub(g) {
        for (const d of [-1, 1]) {
          oval(g, 2 + d * 1.6, 0.46, 0.6, 0.1)
          fill(g, dab(g, '#3f5f4a', ['#574a72', '#2f4e46', '#4f7a48']))
          thick(g, wear.bark(g), 0.17, [2 + d * 1.62, 0.46], [2 + d * 1.5, -0.7], [2 + d * 1.24, -1.7], [2, -2.34])
          for (const [x, y, r] of [[1.5, -1.5, 0.5], [1.05, -2.1, 0.46], [1.62, -2.25, 0.42], [0.5, -2.5, 0.36]] as const) { disc(g, 2 + d * x, y, r); fill(g, wear.leaf(g)) }
        }
      },
      seat(g) {
        for (const x of [-1, 1]) thick(g, wear.straw(g), 0.045, [0, 0], [x * 0.3, 2.5])
        poly(g, [[-0.4, 2.49], [0.4, 2.49], [0.36, 2.62], [-0.36, 2.62]])
        fill(g, wear.red(g))
        for (const x of [-1, 1]) { disc(g, x * 0.21, 1.72, 0.075); fill(g, wear.red(g)); poly(g, [[x * 0.21, 1.74], [x * 0.21 - 0.09, 1.94], [x * 0.21 + 0.09, 1.94]]); fill(g, wear.white(g)) }
      },
    }),
    contraption<{ hit: number; x: number }>({
      name: 'the parasol',
      weight: 3,
      on: ['RRR', 'RRRR'],
      clear: (on) => [[runOf(on) === 2 ? 0 : 1, 1]],
      make(_rng, on) {
        const n = runOf(on)
        const x = n === 2 ? 0.1 : 1
        const p = new Path()
        p.to(-0.3, 0)
        p.hop(x, -0.05, 0.3 + (x + 0.3) * 0.22, 0.24)
        const hit = p.t
        p.in(x, 0.05, 0.09)
        p.in(x, -0.05, 0.08)
        p.hop(n - 0.56, 0, 0.34 + (n - x) * 0.12, 0.26)
        p.to(n - 0.5, 0)
        return { path: p, s: { hit, x } }
      },
      draw(l, s) {
        const { g } = l
        const k = l.since(s.hit)
        const near = l.until(s.hit)
        const d = kick(k, 0.09, 0.3) * 0.1 + (near < 0.2 ? -0.03 : 0)
        const x = s.x
        const wrist: Pt = [x + 0.09, 0.9 + d * 0.5]
        thick(g, wear.bark(g), 0.03, [x, 0.2 + d], [x + 0.1, 1.04 + d * 0.5])
        lady(g, x - 0.14, 1.47, 0.86, wrist)
        parasol(g, x, 0.16 + d, 0.5, 1 - d * 1.5)
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the terrier',
      weight: 1.5,
      on: ['RRR', 'RRRR'],
      leans: () => [[-1, 0]],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.to(0.36, 0.02, 1.5, 'out')
        const a = p.t
        p.in(n - 0.72, 0.02, 0.38 * n)
        const b = p.t
        p.to(n - 0.5, 0)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, n } = l
        const k = l.since(s.a)
        const d = s.b - s.a
        const run = n - 1.08
        const f = shuttle(l, s.a, s.b)
        const x = -0.36 + run * f
        // The way it takes, and the way it takes back.
        runDots(g, n)
        frame(g, x, 0.44, 0, () => terrier(g, 0, 0, l.clock * 2.6), k < d ? 1 : -1, 1)
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the balloon',
      on: ['UUU', 'UUUU'],
      leans: (on) => [[0, -runOf(on)]],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0, 0.24)
        const a = p.t
        p.along((f) => [Math.sin(f * Math.PI * 2) * 0.07, 0.24 + (0.96 - n) * (0.5 - Math.cos(f * Math.PI) / 2)], 0.46 * n + 0.1)
        const b = p.t
        p.to(0, 0.5 - n)
        return { path: p, s: { a, b } }
      },
      draw() {},
      over(l, s) {
        const { g, n } = l
        const k = l.since(s.a)
        const d = s.b - s.a
        if (k < d + 0.5) {
          const f = Math.min(1, k / d)
          const free = Math.max(0, k - d)
          const x = Math.sin(f * Math.PI * 2) * 0.07 + free * 0.3
          const y = 0.24 + (0.96 - n) * (0.5 - Math.cos(f * Math.PI) / 2) - free * 0.5
          g.globalAlpha = 1 - free * 2
          air(g, x, y)
          g.globalAlpha = 1
        }
        // The next one, being blown up.
        const w = smooth(Math.max(0, (k - d) / (l.T - d)))
        if (w > 0.02) frame(g, 0, 0.4 - w * 0.16, 0, () => air(g, 0, 0), w)
        curve(g, [[-0.3, 0.38], [0.3, 0.38], [0.24, 0.52], [-0.24, 0.52]], true)
        fill(g, wear.bark(g))
      },
    }),
    angler,
    monkey,
    contraption<{ a: number; b: number }>({
      name: 'the child with the hoop',
      weight: 1.2,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.to(0.2, 0.0)
        const a = p.t
        p.in(n - 0.74, 0, 0.46 * n)
        const b = p.t
        p.to(n - 0.5, 0)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, n } = l
        const k = l.since(s.a)
        const d = s.b - s.a
        const f = shuttle(l, s.a, s.b)
        const x = 0.2 + (n - 0.94) * f
        const face = k < d ? 1 : -1
        runDots(g, n)
        const [p, q] = stride(x - 0.42, 0.44, l.clock * 1.9, 0.3)
        thick(g, wear.dark(g), 0.05, [x - 0.42, 0.18], p)
        thick(g, wear.dark(g), 0.05, [x - 0.42, 0.18], q)
        curve(g, [[x - 0.49, -0.14], [x - 0.35, -0.14], [x - 0.24, 0.24], [x - 0.6, 0.24]], true)
        fill(g, wear.white(g))
        disc(g, x - 0.41 + face * 0.02, -0.24, 0.09)
        fill(g, wear.skin(g))
        oval(g, x - 0.42, -0.31, 0.16, 0.05)
        fill(g, wear.straw(g))
        thick(g, wear.skin(g), 0.045, [x - 0.4, -0.06], [x - 0.24, 0.02])
        disc(g, x, 0.12, 0.33)
        g.strokeStyle = wear.bark(g)
        g.lineWidth = 0.045
        g.stroke()
      },
    }),
    contraption<{ call: number[] }>({
      name: 'the one who is calling',
      weight: 1.6,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        const call: number[] = []
        p.in(0.3, 0.02, 0.5, 'out')
        // Each time he does, it is taken with it as far as it carries.
        for (let i = 0; i < n - 1; i++) { call.push(p.t); p.in(i < n - 2 ? 1.2 : n - 0.72, 0.02, i < n - 2 ? 0.56 : 0.52, 'out') }
        p.in(n - 0.5, 0, 0.17)
        return { path: p, s: { call } }
      },
      draw(l, s) {
        const { g, n } = l
        const hoo = Math.max(...s.call.map((c) => Math.max(kick(l.since(c - 0.12), 0.1, 0.42), 0)))
        // A boy up to his chest in it, with a red hat on and his hands to his mouth.
        const y = 0.02 - hoo * 0.03 + Math.sin(l.clock * 2) * 0.008
        curve(g, [[-0.4, 0.4], [-0.41, 0.14 + y], [-0.33, 0.02 + y], [-0.2, 0.01 + y], [-0.08, 0.1 + y], [-0.06, 0.4]], true)
        fill(g, wear.skin(g))
        curve(g, [[-0.32, -0.18 + y], [-0.2, -0.25 + y], [-0.1, -0.18 + y], [-0.09, -0.07 + y], [-0.18, 0.02 + y], [-0.3, -0.02 + y]], true)
        fill(g, wear.skin(g))
        curve(g, [[-0.36, -0.09 + y], [-0.35, -0.26 + y], [-0.22, -0.34 + y], [-0.1, -0.27 + y], [-0.07, -0.17 + y], [-0.22, -0.18 + y], [-0.3, -0.06 + y]], true)
        fill(g, wear.red(g))
        thick(g, wear.skin(g), 0.075, [-0.31, 0.12 + y], [-0.16, 0.15 + y], [-0.04 + hoo * 0.02, -0.03 + y])
        curve(g, [[-0.1, -0.06 + y], [0.0 + hoo * 0.02, -0.13 + y], [0.03 + hoo * 0.02, -0.04 + y], [-0.05, 0.02 + y]], true)
        fill(g, wear.skin(g))
        // What he says, going out over the water in rings.
        const rng = makeRng('hoo')
        for (const c of s.call) for (const late of [0, 0.16, 0.32]) {
          const r = 0.14 + (l.since(c - 0.12) - late) * 2.1
          if (r < 0.14 || r > n - 0.52) continue
          const m = Math.round(7 + r * 15)
          g.save()
          g.globalAlpha *= Math.min(1, 1.7 * (1 - r / (n - 0.46)) ** 0.7)
          for (const [d, hues] of [[0.034, ['#e2683f', '#f0914c', '#cf4a34']], [0, ['#fff6d8', '#f4d470', '#ffffff']]] as const) {
            for (let i = 0; i < m; i++) { const a = -0.72 + (1.2 * (i + 0.5)) / m; disc(g, Math.cos(a) * (r - d), -0.05 + y + (Math.sin(a) * (r - d) * 0.5) / (1 + r * 0.38), 0.024 + rng.next() * 0.013); paint(g, rng.pick([...hues])) }
          }
          g.restore()
        }
      },
      over(l) {
        const { g, pal, n } = l
        g.save()
        g.globalAlpha *= 0.93
        curve(g, [[-0.5, 0.2], [n * 0.25 - 0.5, 0.185], [n * 0.5 - 0.5, 0.2], [n * 0.75 - 0.5, 0.185], [n - 0.5, 0.2]])
        g.lineTo(n - 0.5, 0.5)
        g.lineTo(-0.5, 0.5)
        g.closePath()
        fill(g, dab(g, pal.water, ['#c9ddd8', '#8fb4b0', '#f3ead6', '#9cc0c6', '#dfe8dc', '#7fa3a8', '#b9c9d8']))
        g.restore()
        // The light on it goes along slowly, and there is some of him in it, and some of the ball.
        const rng = makeRng('afloat')
        for (let i = 0; i < n * 26; i++) { const x = ((rng.next() * n + l.clock * rng.range(0.03, 0.09)) % (n - 0.12)) - 0.44; oval(g, x, 0.21 + rng.next() ** 1.5 * 0.27, 0.05, 0.013); paint(g, rng.pick(['#ffffff', '#f3ead6', '#dfe8dc', '#7fa3a8'])) }
        for (let i = 0; i < 14; i++) { oval(g, -0.24 + bell(rng) * 0.07 + Math.sin(l.clock * 3 + i) * 0.012, 0.23 + i * 0.017, 0.036, 0.013); paint(g, i < 7 ? '#eab48f' : '#cf4a34') }
      },
    }),
    contraption<{ at: number; top: number; cx: number }>({
      name: 'the tumbler',
      weight: 2.4,
      on: ['RUR', 'RURR', 'RRUR', 'RRURR'],
      clear: (on) => (on.startsWith('RR') ? [[0, -1], [2, 0]] : [[1, 0]]),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        p.to(cx - 0.1, 0)
        const at = p.t
        p.hop(cx + 0.4, -1, 0.5, 0.36)
        const top = p.t
        p.to(...exitOf(on))
        return { path: p, s: { at, top, cx } }
      },
      draw(l, s) {
        const { g } = l
        const ex = l.at(1e9).x
        bed(g, -0.5, s.cx - 0.04, 0.27)
        if (ex > s.cx + 0.6) bed(g, s.cx + 0.4, ex, -0.73)
        // Right over backwards, and the feet find it on the way past.
        const t = l.until(s.at) < 0.24 ? 0.24 - l.until(s.at) : l.since(s.at) + 0.24
        const DUR = 0.92
        const f = t < DUR ? t / DUR : 0
        const turn = f < 0.26 ? (f / 0.26) * 0.25 : 0.25 + ((f - 0.26) / 0.74) * 0.75
        const jump = Math.sin(f * Math.PI)
        const crouch = f === 0 ? 0.03 + Math.sin(l.clock * Math.PI) * 0.015 : 0
        shadow(g, s.cx + 0.72, 0.47, 0.34 - jump * 0.1, 0.04)
        frame(g, s.cx + 0.68 - jump * 0.05, 0.06 - jump * 0.14 + crouch, turn * TAU, () => {
          const tuck = jump * 0.1
          const leg = (d: number, hue: (g: G) => CanvasPattern) => { thick(g, hue(g), 0.1, [0, 0.0], [-0.06 - tuck * 0.6 + d * 0.5, 0.22], [0.02 + d - tuck * 0.4, 0.4 - crouch]); thick(g, wear.dark(g), 0.075, [-0.07 + d - tuck * 0.4, 0.41 - crouch], [0.04 + d - tuck * 0.4, 0.4 - crouch]) }
          leg(0.06, wear.straw)
          leg(-0.05, wear.red)
          curve(g, [[-0.08, 0.05], [-0.1, -0.16], [-0.09, -0.32], [0.08, -0.32], [0.1, -0.14], [0.08, 0.05]], true)
          fill(g, wear.straw(g))
          for (const d of [-0.05, 0.05]) { disc(g, d * 0.2, -0.12 + d * 1.6, 0.026); fill(g, wear.red(g)) }
          const up = f > 0 ? 0.3 : 0.02
          for (const d of [-1, 1]) { thick(g, wear.straw(g), 0.07, [d * 0.05, -0.28], [d * 0.2, -0.3 - up * 0.4], [d * 0.24, -0.4 - up * 0.7]); disc(g, d * 0.24, -0.42 - up * 0.7, 0.036); fill(g, wear.skin(g)) }
          disc(g, 0, -0.43, 0.095)
          fill(g, wear.skin(g))
          poly(g, [[-0.085, -0.48], [0.085, -0.48], [0.02, -0.72]])
          fill(g, wear.white(g))
          for (const d of [-1, 1]) { disc(g, d * 0.1, -0.46, 0.04); fill(g, wear.red(g)) }
        })
      },
    }),
    contraption<{ in: number; out: number; cx: number }>({
      name: 'the slide trombone',
      weight: 2.4,
      on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      clear: (on) => (on.startsWith('RR') ? [[0, 1]] : []),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path().to(cx - 0.2, 0).in(cx + 0.06, 0.24, 0.2, 'in')
        const at = p.t
        p.hide(cx + 0.36, 0.86, 0.34)
        const out = p.t
        p.hop(cx + 0.5, 1, 0.1, 0.02).to(...exitOf(on))
        return { path: p, s: { in: at, out, cx } }
      },
      draw(l, s) {
        const { g } = l
        const ex = l.at(1e9).x
        bed(g, -0.5, s.cx - 0.22, 0.27)
        if (ex > s.cx + 0.6) bed(g, s.cx + 0.46, ex, 1.27)
        const k = l.since(s.in)
        const d = s.out - s.in
        // In, for a breath; and out, with everything he has.
        const out = l.until(s.in) < 0.3 ? 0.3 * (1 - smooth(1 - l.until(s.in) / 0.3)) : k < d * 0.4 ? 0 : k < d ? smooth((k - d * 0.4) / (d * 0.6)) : 0.3 + 0.7 * (1 - smooth(ramp01(k, d + 0.24, d + 0.7)))
        const blow = k < d + 0.2 ? 1 : 0
        frame(g, s.cx, 0, 0, () => {
          shadow(g, -0.22, 1.47, 0.36, 0.04)
          const cloth = wear.night(g)
          for (const x of [-0.34, -0.14]) { thick(g, cloth, 0.13, [-0.24, 1.02], [x, 1.24], [x, 1.42]); thick(g, wear.dark(g), 0.07, [x - 0.03, 1.45], [x + 0.12, 1.45]) }
          curve(g, [[-0.36, 1.1], [-0.4, 0.86], [-0.34, 0.7], [-0.22, 0.66], [-0.1, 0.72], [-0.1, 0.9], [-0.12, 1.1]], true)
          fill(g, cloth)
          thick(g, wear.straw(g), 0.035, [-0.18, 0.7], [-0.16, 1.06])
          disc(g, -0.21, 0.58, 0.085 + blow * 0.01)
          fill(g, wear.skin(g))
          thick(g, wear.white(g), 0.05, [-0.29, 0.68], [-0.14, 0.69])
          // The hat that they all have to wear.
          poly(g, [[-0.31, 0.53], [-0.12, 0.51], [-0.25, 0.29]])
          fill(g, wear.plum(g))
          thick(g, wear.straw(g), 0.03, [-0.31, 0.52], [-0.12, 0.5])
          // Brass: the bell of it, the bend, and the part that goes in and out.
          const brass = wear.straw(g)
          const e = out * 0.2
          const [u, v] = [Math.cos(0.72), Math.sin(0.72)]
          const run = (o: number, a: number, b: number): [Pt, Pt] => [[-0.13 - v * o + u * a, 0.6 + u * o + v * a], [-0.13 - v * o + u * b, 0.6 + u * o + v * b]]
          const far = 0.44 + e
          thick(g, wear.bark(g), 0.034, ...run(0, 0.0, far))
          thick(g, wear.bark(g), 0.034, ...run(-0.1, 0.12, far))
          thick(g, brass, 0.052, ...run(0, 0.2 + e, far), ...(run(-0.1, 0.2 + e, far).reverse() as [Pt, Pt]))
          curve(g, [[-0.2, 0.2], [-0.08, 0.27], [0.0, 0.4], [0.0, 0.56], [0.05, 0.62], [0.12, 0.56], [0.13, 0.4], [0.2, 0.28], [0.32, 0.2], [0.06, 0.23]], true)
          fill(g, brass)
          oval(g, 0.06, 0.205, 0.26, 0.045)
          fill(g, wear.bark(g))
          disc(g, ...run(-0.05, 0, far)[1], 0.085)
          fill(g, brass)
          const hold: Pt = run(0, 0, 0.24 + e)[1]
          thick(g, wear.night(g), 0.075, [-0.3, 0.76], [-0.16, 0.94], [hold[0] - 0.03, hold[1] + 0.05])
          disc(g, hold[0], hold[1] + 0.03, 0.045)
          fill(g, wear.skin(g))
          // What it sounds like, from here.
          if (k > d && k < d + 0.7) for (let i = 0; i < 9; i++) { const q = (k - d) / 0.7; const a = -0.5 + i * 0.26; disc(g, 0.44 + Math.cos(a) * (0.08 + q * (0.2 + (i % 3) * 0.1)), 0.9 + Math.sin(a) * (0.08 + q * 0.24), 0.034 * (1 - q)); fill(g, [wear.red, wear.straw, wear.white][i % 3](g)) }
        })
      },
      over(l, s) {
        // The front of the bell is in front of what has gone into it.
        const { g } = l
        if (l.since(s.in) > 0.05 && l.until(s.in) > 0.2) return
        frame(g, s.cx, 0, 0, () => { curve(g, [[-0.2, 0.21], [-0.08, 0.28], [0.0, 0.4], [0.0, 0.56], [0.05, 0.62], [0.12, 0.56], [0.13, 0.4], [0.2, 0.28], [0.32, 0.21], [0.06, 0.25]], true); fill(g, wear.straw(g)) })
      },
    }),
    contraption<{ on: number; off: number; cx: number }>({
      name: 'the gentleman, bowing',
      weight: 2.4,
      on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      clear: (on) => (on.startsWith('RR') ? [[0, 1]] : []),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        p.to(cx - 0.18, 0)
        const at = p.t
        p.wait(0.06)
        // It is polite to take one's time over it; but it rolls off the hat all the same.
        p.along((f) => { const a = BOW * f * f; return [cx - 0.16 + Math.sin(a) * 0.93 + 0.05 * f * f, 0.94 - Math.cos(a) * 0.94] }, 0.44, 18)
        const off = p.t
        p.hop(cx + 0.5, 1, 0.3, 0.0)
        p.to(...exitOf(on))
        return { path: p, s: { on: at + 0.06, off, cx } }
      },
      draw(l, s) {
        const { g } = l
        const ex = l.at(1e9).x
        bed(g, -0.5, s.cx - 0.32, 0.27)
        if (ex > s.cx + 0.6) bed(g, s.cx + 0.42, ex, 1.27)
        const k = l.since(s.on)
        const d = s.off - s.on
        const a = k < d ? BOW * (k / d) ** 2 : BOW * (1 + 0.12 * Math.sin(Math.min(1, (k - d) / 0.3) * Math.PI)) * (1 - smooth(Math.max(0, Math.min(1, (k - d - 0.2) / 0.6))))
        frame(g, s.cx, 0, 0, () => {
          shadow(g, -0.1, 1.47, 0.4, 0.045)
          const cloth = wear.dark(g)
          for (const x of [-0.2, -0.08]) { thick(g, cloth, 0.12, [-0.15, 0.94], [x - 0.01, 1.2], [x, 1.42]); thick(g, cloth, 0.07, [x - 0.03, 1.45], [x + 0.12, 1.45]) }
          // A stick, for leaning on when it is not needed.
          const hand: Pt = [-0.16 + Math.sin(a) * 0.2 - 0.26, 0.98 - a * 0.12]
          thick(g, wear.bark(g), 0.036, [hand[0] - 0.04, 1.46], hand)
          frame(g, -0.15, 0.96, a, () => {
            curve(g, [[-0.13, 0.12], [-0.16, -0.06], [-0.13, -0.32], [0.0, -0.4], [0.12, -0.3], [0.13, -0.04], [0.1, 0.1]], true)
            fill(g, cloth)
            thick(g, wear.white(g), 0.045, [0.05, -0.36], [0.09, -0.2])
            disc(g, 0.02, -0.47, 0.09)
            fill(g, wear.skin(g))
            curve(g, [[0.03, -0.45], [0.12, -0.42], [0.1, -0.36], [0.0, -0.39]], true)
            fill(g, wear.bark(g))
            // The hat.
            curve(g, [[-0.19, -0.53], [0, -0.56], [0.21, -0.53], [0, -0.51]], true)
            fill(g, cloth)
            poly(g, [[-0.12, -0.53], [0.13, -0.53], [0.16, -0.75], [-0.15, -0.75]])
            fill(g, cloth)
            thick(g, wear.plum(g), 0.045, [-0.12, -0.57], [0.13, -0.57])
            thick(g, cloth, 0.085, [-0.02, -0.28], [-0.12, -0.1], [-0.2, 0.0])
          })
          thick(g, cloth, 0.08, [-0.15 + Math.sin(a) * 0.12, 0.92 - 0.1], hand)
          disc(g, ...hand, 0.04)
          fill(g, wear.skin(g))
        })
      },
    }),
  ],
  props: [
    { w: 2, h: 3, max: 1, of: 'parasol', weight: 1.6, draw(g, _pal, rng) { oval(g, 1.05, 2.86, 0.8, 0.12); fill(g, dab(g, '#3f5f4a', ['#574a72', '#2f4e46', '#4f7a48'])); thick(g, wear.bark(g), 0.04, [1.24, 0.6], [1.3, 1.9]); lady(g, 0.92, 2.86, 1.95, [1.3, 1.72], rng.pick([wear.plum, wear.dark])); parasol(g, 1.22, 0.3, 0.78, 1, rng.pick([wear.red, wear.straw])) } },
    {
      w: 2, h: 3, max: 1,
      draw(g, _pal, rng) {
        oval(g, 1, 2.86, 0.85, 0.13)
        fill(g, dab(g, '#3f5f4a', ['#574a72', '#2f4e46', '#4f7a48']))
        thick(g, wear.bark(g), 0.24, [1, 2.86], [0.96, 1.6], [1.04, 0.9])
        thick(g, wear.bark(g), 0.1, [0.98, 1.6], [0.6, 1.0])
        for (let i = 0; i < 22; i++) { disc(g, 1 + bell(rng) * 0.42, 0.78 + bell(rng) * 0.3, rng.range(0.16, 0.34)); fill(g, wear.leaf(g)) }
        for (let i = 0; i < 90; i++) { disc(g, 1 + bell(rng) * 0.4, 0.62 + bell(rng) * 0.28, 0.03); paint(g, rng.pick(['#b9cf5a', '#e6c65a', '#8fb04a', '#d6e07a'])) }
      },
    },
    { w: 3, h: 1, max: 1, of: 'terrier', weight: 0.8, draw() {}, live(g, _pal, clock, rng) { const t = clock * 0.16 + rng.next(); const f = t % 1; const back = Math.floor(t) % 2 === 1; frame(g, back ? 2.5 - f * 2 : 0.5 + f * 2, 0.88, 0, () => terrier(g, 0, 0, (clock * 1.7) % 1, 1.1), back ? -1 : 1, 1) } },
    {
      w: 3, h: 2, max: 1,
      draw(g) {
        // Somebody lying down, who has seen all this before.
        oval(g, 1.5, 1.7, 1.25, 0.14)
        fill(g, dab(g, '#3f5f4a', ['#574a72', '#2f4e46', '#4f7a48']))
        curve(g, [[0.4, 1.66], [0.6, 1.1], [0.9, 0.86], [1.16, 0.96], [1.3, 1.34], [2.0, 1.4], [2.7, 1.6], [2.66, 1.72], [1.4, 1.72]], true)
        fill(g, wear.dark(g))
        curve(g, [[0.66, 1.1], [0.9, 0.86], [1.12, 0.98], [1.1, 1.4], [0.76, 1.46]], true)
        fill(g, wear.red(g))
        thick(g, wear.skin(g), 0.1, [0.72, 1.12], [0.5, 1.42], [0.44, 1.68])
        disc(g, 0.96, 0.7, 0.15)
        fill(g, wear.skin(g))
        curve(g, [[0.8, 0.66], [1.12, 0.64], [1.06, 0.46], [0.88, 0.46]], true)
        fill(g, wear.straw(g))
      },
    },
    { w: 1, h: 2, max: 1, of: 'gentleman', draw(g, _pal, rng) { oval(g, 0.5, 1.88, 0.34, 0.06); fill(g, dab(g, '#3f5f4a', ['#574a72', '#2f4e46', '#4f7a48'])); for (const d of [-0.07, 0.07]) thick(g, wear.dark(g), 0.1, [0.5 + d * 0.6, 1.2], [0.5 + d, 1.86]); curve(g, [[0.34, 0.7], [0.66, 0.7], [0.7, 1.3], [0.3, 1.3]], true); fill(g, rng.pick([wear.dark, wear.plum])(g)); disc(g, 0.5, 0.54, 0.12); fill(g, wear.skin(g)); rect(g, 0, 0, 0, 0, null); g.beginPath(); g.rect(0.39, 0.18, 0.22, 0.26); g.rect(0.31, 0.42, 0.38, 0.05); fill(g, wear.dark(g)); thick(g, wear.bark(g), 0.03, [0.76, 1.0], [0.82, 1.86]) } },
    { w: 1, h: 1, max: 2, draw(g, _pal, rng) { for (let i = 0; i < 40; i++) { disc(g, 0.5 + bell(rng) * 0.18, 0.62 + bell(rng) * 0.14, 0.035); paint(g, rng.pick(['#e8935a', '#f4e08a', '#ffffff', '#d85a5a', '#8a6fa8'])) } } },
    {
      w: 2, h: 2, max: 1,
      draw(g) {
        // A boat with a white sail, and most of it again underneath.
        oval(g, 1, 1.56, 0.92, 0.32)
        fill(g, dab(g, '#a9c3bb', ['#c6d8d0', '#8fb0b4', '#d8e0cc', '#7e9fae', '#b8cfc0']))
        poly(g, [[1.02, 1.62], [1.02, 1.86], [0.6, 1.62]])
        fill(g, wear.foam(g))
        thick(g, wear.bark(g), 0.05, [1.02, 1.42], [1.04, 0.1])
        poly(g, [[1.08, 0.12], [1.68, 1.22], [1.08, 1.3]])
        fill(g, wear.white(g))
        poly(g, [[0.98, 0.24], [0.98, 1.28], [0.48, 1.24]])
        fill(g, wear.foam(g))
        curve(g, [[0.36, 1.36], [1.0, 1.42], [1.72, 1.34], [1.54, 1.56], [1.0, 1.6], [0.52, 1.56]], true)
        fill(g, wear.dark(g))
        thick(g, wear.red(g), 0.04, [0.44, 1.42], [1.0, 1.47], [1.62, 1.4])
        disc(g, 0.76, 1.2, 0.055)
        fill(g, wear.skin(g))
        curve(g, [[0.66, 1.42], [0.68, 1.26], [0.84, 1.26], [0.88, 1.42]], true)
        fill(g, wear.red(g))
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, _pal, rng) {
        // The tower. It is new, and people have written in about it.
        const iron = dab(g, '#c98a5a', ['#e6a96a', '#a8627a', '#8a5a8a', '#f0c65c', '#d2764a', '#7a6aa8'])
        const w = (f: number) => 0.44 * (1 - f) ** 2.3 + 0.022
        const side = (d: number) => Array.from({ length: 13 }, (_, i): Pt => [0.5 + d * w(i / 12), 1.86 - (i / 12) * 1.72])
        poly(g, [...side(-1), ...side(1).reverse()])
        fill(g, iron)
        g.beginPath()
        g.moveTo(0.26, 1.88)
        g.quadraticCurveTo(0.5, 1.24, 0.74, 1.88)
        g.closePath()
        fill(g, dab(g, '#dfe0b8', ['#efe6b0', '#c8d6b0', '#f3d9b8', '#b8cfc0']))
        for (const f of [0.24, 0.44]) thick(g, wear.bark(g), 0.045, [0.5 - w(f) - 0.045, 1.86 - f * 1.72], [0.5 + w(f) + 0.045, 1.86 - f * 1.72])
        thick(g, iron, 0.03, [0.5, 0.2], [0.5, 0.05])
        for (let i = 0; i < 22; i++) { disc(g, rng.range(0.05, 0.95), rng.range(1.82, 1.94), 0.035); paint(g, rng.pick(['#5c8a3e', '#7ea346', '#37604e', '#a4b84e'])) }
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g) {
        // Two cadets, who are the same cadet.
        shadow(g, 0.5, 1.88, 0.42, 0.06)
        for (const x of [0.3, 0.68]) {
          for (const d of [-0.05, 0.05]) thick(g, wear.red(g), 0.085, [x + d, 1.36], [x + d * 1.2, 1.84])
          curve(g, [[x - 0.12, 0.88], [x + 0.12, 0.88], [x + 0.14, 1.4], [x - 0.14, 1.4]], true)
          fill(g, wear.dark(g))
          thick(g, wear.straw(g), 0.026, [x, 0.94], [x, 1.34])
          thick(g, wear.dark(g), 0.07, [x + 0.11, 0.94], [x + 0.15, 1.3])
          disc(g, x, 0.74, 0.095)
          fill(g, wear.skin(g))
          g.beginPath()
          g.rect(x - 0.095, 0.56, 0.19, 0.12)
          g.rect(x - 0.095, 0.66, 0.25, 0.035)
          fill(g, wear.red(g))
        }
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw(g) {
        // Lunch. They have gone to look at the river.
        poly(g, [[0.16, 0.86], [0.52, 0.54], [1.66, 0.56], [1.88, 0.9]])
        fill(g, wear.white(g))
        curve(g, [[1.2, 0.8], [1.24, 0.52], [1.64, 0.52], [1.68, 0.8]], true)
        fill(g, wear.straw(g))
        g.beginPath()
        g.arc(1.44, 0.54, 0.17, Math.PI, TAU)
        g.strokeStyle = wear.bark(g)
        g.lineWidth = 0.045
        g.stroke()
        curve(g, [[0.62, 0.78], [0.6, 0.48], [0.66, 0.36], [0.66, 0.2], [0.74, 0.2], [0.74, 0.36], [0.8, 0.48], [0.78, 0.78]], true)
        fill(g, wear.leaf(g))
        for (const [x, y] of [[0.94, 0.72], [1.06, 0.76], [0.98, 0.64]]) { disc(g, x, y, 0.07); fill(g, wear.red(g)) }
        oval(g, 0.36, 0.76, 0.2, 0.06)
        fill(g, wear.straw(g))
        curve(g, [[0.26, 0.76], [0.28, 0.62], [0.44, 0.62], [0.46, 0.76]], true)
        fill(g, wear.straw(g))
        thick(g, wear.red(g), 0.035, [0.26, 0.73], [0.46, 0.73])
      },
    },
    {
      w: 1, h: 1, max: 1,
      draw(g) {
        // The nurse, from behind. That is all anybody has ever seen of her.
        shadow(g, 0.5, 0.92, 0.4, 0.05)
        curve(g, [[0.14, 0.92], [0.24, 0.5], [0.42, 0.38], [0.58, 0.38], [0.76, 0.5], [0.86, 0.92]], true)
        fill(g, dab(g, '#c9bcc4', ['#e0d3d2', '#a99bb2', '#d8cfc0', '#b8b4c8', '#efe6da']))
        disc(g, 0.5, 0.26, 0.15)
        fill(g, wear.white(g))
        curve(g, [[0.4, 0.28], [0.6, 0.28], [0.62, 0.72], [0.54, 0.68], [0.46, 0.74], [0.4, 0.68]], true)
        fill(g, wear.red(g))
        oval(g, 0.5, 0.26, 0.09, 0.07)
        fill(g, wear.red(g))
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g) {
        // Up to the waist, calling to the other bank.
        oval(g, 0.5, 1.62, 0.46, 0.24)
        fill(g, dab(g, '#a9c3bb', ['#c6d8d0', '#8fb0b4', '#d8e0cc', '#7e9fae', '#b8cfc0']))
        curve(g, [[0.3, 1.66], [0.28, 1.2], [0.36, 0.98], [0.6, 0.98], [0.7, 1.2], [0.66, 1.66]], true)
        fill(g, wear.skin(g))
        curve(g, [[0.28, 1.68], [0.3, 1.5], [0.67, 1.5], [0.68, 1.68]], true)
        fill(g, wear.red(g))
        thick(g, wear.skin(g), 0.095, [0.58, 1.06], [0.84, 1.02], [0.74, 0.82])
        thick(g, wear.skin(g), 0.095, [0.42, 1.08], [0.66, 1.1], [0.72, 0.88])
        disc(g, 0.5, 0.78, 0.15)
        fill(g, wear.skin(g))
        curve(g, [[0.34, 0.74], [0.36, 0.56], [0.5, 0.5], [0.64, 0.56], [0.68, 0.7], [0.5, 0.68]], true)
        fill(g, wear.red(g))
        for (const y of [1.74, 1.8]) thick(g, wear.foam(g), 0.03, [0.2, y], [0.8, y])
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, _pal, rng) {
        shadow(g, 0.54, 1.9, 0.36, 0.06)
        thick(g, wear.bark(g), 0.07, [0.5, 1.9], [0.48, 1.2], [0.54, 0.6])
        for (const [a, b] of [[[0.49, 1.24], [0.26, 0.86]], [[0.5, 1.06], [0.74, 0.74]]] as [Pt, Pt][]) thick(g, wear.bark(g), 0.036, a, b)
        const hue = rng.pick([wear.leaf, wear.straw])
        for (let i = 0; i < 17; i++) { const a = i * 2.4; const q = Math.sqrt(i / 17); disc(g, 0.5 + Math.cos(a) * q * 0.27, 0.58 + Math.sin(a) * q * 0.38, rng.range(0.1, 0.16)); fill(g, hue(g)) }
        for (let i = 0; i < 40; i++) { const a = rng.next() * TAU; const q = Math.sqrt(rng.next()); disc(g, 0.48 + Math.cos(a) * q * 0.34, 0.5 + Math.sin(a) * q * 0.4, 0.026); paint(g, rng.pick(['#b9cf5a', '#e6c65a', '#e8935a', '#d6e07a'])) }
      },
    },
  ],
}
/** A flower bed to roll along the top of, from `a` to `b`. */
function bed(g: G, a: number, b: number, y: number): void {
  const rng = makeRng('bed')
  const n = Math.round((b - a) * 34)
  for (let i = 0; i < n; i++) { disc(g, a + ((i + 0.5) / n) * (b - a), y + 0.045 + bell(rng) * 0.03, rng.range(0.024, 0.036)); paint(g, rng.pick(['#5a3f5a', '#4a3a55', '#7a4a5a', '#3f5f4a'])) }
  for (let i = 0; i < n * 1.4; i++) { disc(g, a + rng.range(0, 1) * (b - a), y + bell(rng) * 0.022, rng.range(0.02, 0.032)); paint(g, rng.pick(['#fff2cf', '#f3dcc0', '#e6b98c', '#d9a7a0', '#cdb6cf'])) }
}
function runDots(g: G, n: number): void {
  const rng = makeRng(`walk${n}`)
  for (let i = 0; i < 46 * n; i++) { disc(g, rng.range(-0.5, n - 0.5), 0.45 + bell(rng) * 0.035, rng.range(0.02, 0.034)); paint(g, rng.pick(['#e9d3a4', '#fff2cf', '#e6b98c', '#cdb6cf', '#f3dcc0'])) }
}
export type { Pal, Rng }
