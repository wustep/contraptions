import { H, W } from '../atlas'
import { makeRng } from '../../../../../src/core/rng'
import { bell, BLUE, contraption, ctxOf, curve, disc, elbow, even, exitOf, frame, inBall, kick, makeCanvas, oval, paint, Path, poly, ramp01, rect, row, runMarks, runOf, smooth, TAU, turned, type G, type Pal, type Pt, type Realm, type Rng } from '../kit'
import { about, posed, shuttle, stride, taper } from '../figures'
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

/** A lady in profile, bustle and all, `h` high, standing on (x, y), and what she holds in one hand or in both. */
function lady(g: G, x: number, y: number, h: number, holds: Pt[], dress = wear.plum, side: 1 | -1 = 1, back = 0): void {
  frame(g, x, y, 0, () => {
    curve(g, [[-0.07, -0.62], [0.08, -0.62], [0.09, -0.46], [0.13, -0.2], [0.17, 0], [-0.24, 0], [-0.3, -0.2], [-0.3, -0.36], [-0.17, -0.44], [-0.08, -0.46]], true)
    fill(g, dress(g))
    frame(g, 0, -0.48, -back, () => {
      thick(g, wear.skin(g), 0.055, [0, -0.24], [0.015, -0.33])
      curve(g, [[-0.07, -0.26], [0.05, -0.27], [0.1, -0.16], [0.05, 0.02], [-0.06, 0.03], [-0.08, -0.12]], true)
      fill(g, wear.red(g))
      disc(g, 0.02, -0.35, 0.065)
      fill(g, wear.skin(g))
      curve(g, [[-0.08, -0.38], [0.08, -0.4], [0.05, -0.48], [-0.02, -0.5], [-0.07, -0.45]], true)
      fill(g, wear.dark(g))
    })
  }, side * h, h)
  const s: Pt = [x + side * (0.02 * Math.cos(back) - 0.2 * Math.sin(back)) * h, y - (0.48 + 0.2 * Math.cos(back)) * h]
  for (const hand of holds) {
    const e = elbow(s, hand, 0.18 * h, 0.17 * h, side)
    thick(g, wear.red(g), 0.075 * h, s, e, [e[0] + (hand[0] - e[0]) * 0.75, e[1] + (hand[1] - e[1]) * 0.75])
    disc(g, ...hand, 0.042 * h)
    fill(g, wear.skin(g))
  }
}
function parasol(g: G, x: number, y: number, r: number, squash: number, hue = wear.red): void {
  g.beginPath()
  g.moveTo(x - r, y + r * 0.62 * squash)
  g.bezierCurveTo(x - r * 0.8, y - r * 0.24, x + r * 0.8, y - r * 0.24, x + r, y + r * 0.62 * squash)
  for (let i = 0; i < 5; i++) g.quadraticCurveTo(x + r - (i + 0.5) * r * 0.4, y + r * 0.36 * squash, x + r - (i + 1) * r * 0.4, y + r * 0.62 * squash)
  fill(g, hue(g))
  g.save()
  g.clip()
  g.globalAlpha = 0.4
  curve(g, [[x, y], [x + r * 0.5, y + r * 0.2], [x + r * 0.62, y + r * 0.5], [x + r, y + r * 0.62], [x + r * 0.7, y + r * 0.12]], true)
  fill(g, wear.straw(g))
  g.restore()
}
/** `f` is how many strides it has gone, and `q` which way it is looking: 1 right, -1 left, and between them at you. */
function terrier(g: G, x: number, y: number, f: number, s: number, q: number, step: number): void {
  frame(g, x, y, Math.sin(f * TAU * 2) * 0.03 * q, () => {
    const p = wear.dog(g)
    const wide = 1 - Math.abs(q)
    // What it is made of closes up as it turns, but never to nothing.
    const part = (...pts: Pt[]) => { curve(g, pts.map(([a, b]): Pt => [a * q, b]), true); fill(g, p); g.strokeStyle = p; g.lineWidth = 0.13 * wide + 0.004; g.stroke() }
    for (const [hx, o, near] of [[-0.21, 0, 1], [0.17, 0.5, 1], [-0.19, 0.5, -1], [0.19, 0, -1]] as const) {
      const hip: Pt = [hx * q + near * wide * 0.045, -0.18]
      // Bend the leg in profile, then turn the whole leg with the dog.
      const [paw] = stride(0, -0.02, f + o, step, 0.45)
      const turn = ([a, b]: Pt): Pt => [hip[0] + a * q, b]
      const hock = turn(elbow([0, hip[1]], paw, 0.1, 0.1, hx < 0 ? 1 : -1))
      thick(g, p, 0.06, hip, hock)
      thick(g, p, 0.045, hock, turn(paw), turn([paw[0] + 0.045, paw[1]]))
    }
    part([-0.3, -0.24], [0, -0.3], [0.22, -0.31], [0.24, -0.16], [0, -0.13], [-0.27, -0.13])
    part([0.17, -0.3], [0.26, -0.44], [0.38, -0.42], [0.52, -0.34], [0.5, -0.28], [0.34, -0.27], [0.24, -0.18])
    for (const d of [-1, 1]) { const e = 0.24 * q + d * wide * 0.055; poly(g, [[e - 0.01 * q - d * wide * 0.03, -0.4], [e + d * wide * 0.02, -0.53], [e + 0.09 * q + d * wide * 0.035, -0.42]]); fill(g, p) }
    thick(g, p, 0.04, [-0.28 * q, -0.22], [-0.38 * q, -0.36], [-0.34 * q, -0.46 + Math.sin(f * TAU * 2) * 0.03])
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
    for (const x of [-0.2, 4.2]) thick(g, wear.bark(g), 0.05, [x, 0.23], [x, 1.36])
    for (let i = 2; i >= 0; i--) dancer(g, TOES[i] + 0.83, l.since(s.kick + i * HIGH - 0.3), l.clock * Math.PI + i * 2.1, [wear.plum, wear.red, wear.night][i])
    for (let i = 0; i < 15; i++) { disc(g, -0.12 + i * 0.306, 1.45, 0.05); paint(g, '#fff6d8') }
  },
})
/** She faces the ball as it comes: `t` is how long since her foot left the floor. */
function dancer(g: G, x: number, t: number, sway: number, dress: (g: G) => CanvasPattern): void {
  const up = kick(t, 0.37, 1.02)
  const a = 0.08 + up * 2.01
  const long = 0.85 + up * 0.06
  const dip = Math.sin(sway) * 0.015
  const hip: Pt = [x, 0.52 + dip]
  const toe: Pt = [hip[0] - Math.sin(a) * long, hip[1] + Math.cos(a) * long - dip * (1 - up)]
  const knee = elbow(hip, toe, 0.46, 0.46, 1)
  const dark = wear.dark(g)
  // The skirt has a near side and a far side, with her in between. She takes the hem up in front, out of the way of her knee, and of the far side there is only the petticoat to see.
  const lift = smooth(Math.min(1, up * 1.7))
  const hand: Pt = [x - 0.25 - lift * 0.22, 0.46 - lift * 0.34]
  const front: Pt = [x - 0.36 - lift * 0.2, 1.02 - lift * 0.88]
  const back: Pt = [x + 0.5 + lift * 0.05, 0.98 - lift * 0.1]
  const far: Pt[] = [back, [x + 0.3, 1.12], [x + 0.02, 1.06], [x - 0.24 - lift * 0.1, 1.08 - lift * 0.3], [x - 0.33 - lift * 0.19, 1.05 - lift * 0.55], front]
  const near: Pt[] = [back, [x + 0.3, 1.12 - lift * 0.02], [x + 0.02 + lift * 0.1, 1.06 - lift * 0.22], [x - 0.24 + lift * 0.14, 1.08 - lift * 0.56], [x - 0.33 + lift * 0.02, 1.05 - lift * 0.83], front]
  const top: Pt[] = [[x - 0.09, 0.3], [x + 0.12, 0.3], [x + 0.4, 0.62]]
  const down: Pt[] = [hand, [x - 0.17 - lift * 0.08, 0.4 - lift * 0.18]]
  // The frill, all along a hem.
  const frill = (hem: Pt[]) => {
    for (let i = 0; i < hem.length - 1; i++) for (let k = 0; k < 4; k++) {
      const f = k / 4
      disc(g, hem[i][0] + (hem[i + 1][0] - hem[i][0]) * f, hem[i][1] + (hem[i + 1][1] - hem[i][1]) * f + Math.sin(i * 4 + k + sway * 2) * 0.012, 0.07)
      fill(g, wear.white(g))
    }
  }
  curve(g, [...top, ...far, ...down], true)
  fill(g, wear.white(g))
  frill(far)
  // The leg she is standing on, up on its toe while the other is in the air.
  const heel = 1.38 - up * 0.05
  thick(g, dark, 0.12, hip, [x + 0.05, 0.95])
  thick(g, dark, 0.085, [x + 0.05, 0.92], [x + 0.03, heel])
  thick(g, wear.red(g), 0.07, [x + 0.04, heel], [x - 0.07, 1.42])
  // And the one that people came for.
  thick(g, dark, 0.13, hip, knee)
  thick(g, dark, 0.095, knee, toe)
  const point = Math.atan2(toe[1] - knee[1], toe[0] - knee[0]) + 1 - 1.35 * smooth(Math.min(1, up * 3))
  thick(g, wear.red(g), 0.075, toe, [toe[0] + Math.cos(point) * 0.12, toe[1] + Math.sin(point) * 0.12])
  curve(g, [...top, ...near, ...down], true)
  fill(g, dress(g))
  frill(near)
  // Bodice, arms and head.
  curve(g, [[x - 0.1, 0.34], [x + 0.13, 0.34], [x + 0.15, 0.06], [x + 0.09, -0.04], [x - 0.1, -0.03], [x - 0.14, 0.12]], true)
  fill(g, dress(g))
  // One hand on her hip, and the other with the hem in it.
  const arm = (from: Pt, bend: Pt, to: Pt, a: number) => {
    taper(g, even([from, bend, to]), (f) => 0.08 - 0.032 * f, 20, true)
    fill(g, wear.skin(g))
    disc(g, ...from, 0.04)
    fill(g, wear.skin(g))
    frame(g, ...to, a, () => {
      oval(g, 0.03, 0, 0.055, 0.036)
      fill(g, wear.skin(g))
      thick(g, wear.skin(g), 0.024, [0.005, -0.015], [0.035, -0.055])
    })
  }
  arm([x + 0.08, 0.02], [x + 0.31, 0.17], [x + 0.17, 0.31], 1.95)
  const bend = elbow([x - 0.06, 0.02], hand, 0.25, 0.25, 1)
  arm([x - 0.06, 0.02], bend, hand, Math.atan2(hand[1] - bend[1], hand[0] - bend[0]))
  thick(g, wear.skin(g), 0.07, [x, 0], [x - 0.01, -0.1])
  disc(g, x - 0.03, -0.17, 0.095)
  fill(g, wear.skin(g))
  curve(g, [[x - 0.1, -0.22], [x - 0.02, -0.3], [x + 0.1, -0.24], [x + 0.09, -0.1], [x + 0.03, -0.14], [x + 0.0, -0.2]], true)
  fill(g, wear.straw(g))
  poly(g, [[x + 0.02, -0.28], [x + 0.17, -0.34], [x + 0.17, -0.22]])
  fill(g, wear.red(g))
  poly(g, [[x + 0.02, -0.28], [x - 0.12, -0.34], [x - 0.12, -0.23]])
  fill(g, wear.red(g))
}

/** Le Cirque: a white horse that goes round and never gets any further, and one who stands on it. */
const trot = (t: number): number => Math.sin(t * TAU) * 0.05
/** How far a hoof goes back along the ground before it is picked up. */
const GAIT = 0.68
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
    for (const x of [-0.2, 4.28]) thick(g, wear.bark(g), 0.05, [x, 0.23], [x, 1.38])
    // The ring goes by underneath.
    curve(g, [[-0.4, 1.4], [0.4, 1.28], [2, 1.24], [3.6, 1.28], [4.4, 1.4], [3.6, 1.49], [0.4, 1.49]], true)
    fill(g, wear.straw(g))
    for (let i = 0; i < 24; i++) {
      const x = -0.3 + ((((i * 0.2 - l.clock * GAIT * 2) % 4.6) + 4.6) % 4.6)
      const in_ = Math.min(1, (x + 0.3) * 3, (4.3 - x) * 3)
      disc(g, x, 1.32 + (i % 3) * 0.05, 0.03 * Math.max(0, in_))
      paint(g, ['#cf4a34', '#8a4f4a', '#fff2cf'][i % 3])
    }
    shadow(g, 2.0, 1.4, 1.2, 0.07)
    frame(g, 0, y, 0, () => {
      const white = wear.white(g)
      const grey = dab(g, '#c3b9c8', ['#d9d0da', '#a8a0b8', '#e6dcd4', '#b0b8c4'])
      const leg = (hx: number, hy: number, o: number, far: boolean, hind: boolean) => {
        // The hoof goes back at the speed of the ring. Swing it through and match that speed again before it lands.
        const step = ((t + o) % 1) * 2
        const up = Math.max(0, step - 1)
        const hoof: Pt = [hx + GAIT * (0.5 - step + 2 * smooth(up)), 1.36 - y - 0.22 * Math.sin(Math.PI * up) ** 2]
        // A knee goes forward, a hock goes back. Leave a little bend even at full stride.
        const length = hind ? 0.495 : 0.51
        const joint = elbow([hx, hy], hoof, length, length, hind ? 1 : -1)
        thick(g, far ? grey : white, hind ? 0.18 : 0.16, [hx, hy], joint)
        thick(g, far ? grey : white, 0.1, joint, hoof)
        disc(g, hoof[0], hoof[1], 0.06)
        fill(g, wear.dark(g))
      }
      leg(1.22, 0.46, 0.5, true, true)
      leg(2.72, 0.44, 0.04, true, false)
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
      thick(g, wear.red(g), 0.035, [3.71, -0.11], [3.58, -0.46])
      thick(g, wear.red(g), 0.035, [3.63, -0.32], [3.3, -0.3], [2.44, 0.06])
      // A plume, that nods.
      const nod = kick(l.since(s.brow - 0.04), 0.08, 0.5) * 0.1
      curve(g, [[3.34, -0.68], [3.3, -0.92 + nod], [3.16, -1.0 + nod], [3.22, -0.82]], true)
      fill(g, wear.red(g))
      leg(1.08, 0.46, 0, false, true)
      leg(2.86, 0.44, 0.54, false, false)
      // The cloth, and her.
      curve(g, [[1.66, 0.02], [2.36, 0.02], [2.42, 0.3], [2.02, 0.4], [1.62, 0.3]], true)
      fill(g, wear.red(g))
      const [hl, hr] = [l.since(s.hand - 0.1), l.since(s.over - 0.1)]
      const give = (q: number) => kick(q, 0.12, 0.36) * 0.07
      const lean = Math.sin(t * Math.PI) * 0.03
      thick(g, wear.skin(g), 0.1, [2.02, -0.52], [1.99, -0.08])
      thick(g, wear.red(g), 0.07, [1.99, -0.05], [1.99, -0.02], [2.13, -0.015])
      thick(g, wear.skin(g), 0.095, [2.0, -0.56], [1.66, -0.5 + lean], [1.34, -0.62 + lean])
      thick(g, wear.red(g), 0.07, [1.34, -0.62 + lean], [1.22, -0.68 + lean])
      curve(g, [[1.92, -0.78], [2.1, -0.78], [2.44, -0.56], [2.3, -0.44], [2.02, -0.4], [1.72, -0.42], [1.58, -0.56]], true)
      fill(g, wear.straw(g))
      curve(g, [[1.92, -0.74], [2.11, -0.74], [2.14, -1.0], [2.08, -1.12], [1.94, -1.12], [1.88, -0.98]], true)
      fill(g, wear.straw(g))
      thick(g, wear.skin(g), 0.075, [2.01, -1.07], [2.02, -1.2])
      for (const [d, q] of [[-1, hl], [1, hr]] as const) {
        // Out to the elbow, up to the wrist, and the palm flat under where the ball comes down.
        const [px, py]: Pt = [2.01 + d * 0.41, -1.36 + give(q)]
        const down = py + 1.29
        taper(g, even([[2.01 + d * 0.05, -1.06], [2.01 + d * 0.17, -1.0 + down * 0.3], [2.01 + d * 0.29, -1.0 + down * 0.7], [2.01 + d * 0.36, -1.12 + down], [px, py + 0.02]]), (f) => 0.088 - 0.034 * smooth(f), 20)
        fill(g, wear.skin(g))
        const up = (a: number, r: number): Pt => [px + d * Math.sin(a) * r, py - 0.235 + Math.cos(a) * r + 0.005]
        g.lineCap = 'round'
        for (const [a, b, r] of [[0.1, 0.66, 0.225], [0.2, 0.56, 0.255], [-0.05, -0.5, 0.23]]) {
          curve(g, [up(a * 0.4, 0.245), up((a + b) / 2, r + 0.006), up(b, r)])
          g.strokeStyle = wear.skin(g)
          g.lineWidth = 0.034
          g.stroke()
        }
        oval(g, px, py + 0.012, 0.062, 0.036)
        fill(g, wear.skin(g))
      }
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
    shadow(g, 2, 0.8, 1.8, 0.12)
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
    // The four of them, in the boat, and the one who does no work.
    cox(g, 0.14, u)
    for (const [i, x] of SEATS.entries()) rower(g, x, f, i)
    curve(g, [[0.0, 0.47], [0.4, 0.58], [2, 0.6], [3.6, 0.58], [3.98, 0.47], [3.7, 0.72], [2, 0.8], [0.3, 0.73]], true)
    fill(g, wear.bark(g))
    thick(g, wear.straw(g), 0.035, [0.14, 0.58], [1.0, 0.665], [2, 0.68], [3.0, 0.665], [3.84, 0.58])
    for (const x of SEATS) oar(g, x, u, f)
  },
})
/** Where his shoulders are when he has it `f` of the way home. */
const back = (x: number, f: number): [Pt, Pt, number] => {
  const hip: Pt = [x + (f - 0.5) * 0.17, 0.5]
  // Keep his face behind the ball, even at the catch.
  const lean = -0.14 + f * 0.86
  return [hip, [hip[0] + Math.sin(lean) * 0.42, hip[1] - Math.cos(lean) * 0.42], lean]
}
/** One of them, facing the way he has come from: `f` is how far he has got it home. */
function rower(g: G, x: number, f: number, i: number): void {
  const [hip, neck, lean] = back(x, f)
  const foot: Pt = [x - 0.48, 0.62]
  const cloth = i % 2 ? wear.dark(g) : wear.plum(g)
  thick(g, wear.white(g), 0.2, [hip[0] + (neck[0] - hip[0]) * 0.2, hip[1] + (neck[1] - hip[1]) * 0.2], [(hip[0] + neck[0]) / 2 + 0.02, (hip[1] + neck[1]) / 2], neck)
  thick(g, cloth, 0.17, hip, [hip[0] - 0.04, hip[1]])
  thick(g, cloth, 0.13, hip, elbow(hip, foot, 0.29, 0.29, 1), foot)
  frame(g, hip[0] + Math.sin(lean) * 0.1, hip[1] - Math.cos(lean) * 0.1, lean, () => thick(g, wear.red(g), 0.06, [-0.065, 0], [0.065, 0]))
  const head: Pt = [neck[0] + Math.sin(lean * 0.6) * 0.17 - 0.02, neck[1] - 0.17]
  disc(g, ...head, 0.09)
  fill(g, wear.skin(g))
  thick(g, wear.dark(g), 0.06, [head[0] + 0.06, head[1] - 0.02], [head[0] + 0.06, head[1] + 0.05])
  frame(g, head[0], head[1] - 0.06, lean * 0.35, () => {
    thick(g, wear.straw(g), 0.045, [-0.17, 0], [0.16, 0])
    thick(g, wear.straw(g), 0.1, [-0.05, -0.05], [0.05, -0.05])
    thick(g, i % 2 ? wear.red(g) : wear.dark(g), 0.03, [-0.09, -0.02], [0.09, -0.02])
  })
}
/** His oar goes through the water one way and over it the other, and lies flat for that. */
function oar(g: G, x: number, u: number, f: number): void {
  const [, neck] = back(x, f)
  const grip = hands(x, u)
  const lock: Pt = [x - 0.2, 0.57]
  const lift = smooth(ramp01(u, 0.48, 0.58)) * (1 - smooth(ramp01(u, 0.9, 1)))
  const tip: Pt = [lock[0] + (lock[0] - grip[0]) * 1.5, lock[1] + (lock[1] - grip[1]) * 1.5]
  thick(g, wear.straw(g), 0.042, grip, tip)
  frame(g, ...tip, Math.atan2(tip[1] - lock[1], tip[0] - lock[0]), () => { oval(g, 0.06, 0, 0.13, 0.026 + 0.04 * (1 - lift)); fill(g, wear.red(g)) })
  thick(g, wear.dark(g), 0.032, [lock[0] - 0.045, lock[1] - 0.05], [lock[0] - 0.03, lock[1] + 0.03], [lock[0] + 0.03, lock[1] + 0.03], [lock[0] + 0.045, lock[1] - 0.05])
  if (u < 0.3) for (const d of [-1, 0, 1]) { disc(g, tip[0] + d * (0.06 + u * 0.4), 1.1 - Math.sin((u / 0.3) * Math.PI) * (0.14 - Math.abs(d) * 0.05), 0.022); fill(g, wear.foam(g)) }
  const arm = elbow(neck, grip, 0.22, 0.22, -1)
  thick(g, wear.white(g), 0.085, neck, arm)
  thick(g, wear.skin(g), 0.065, arm, grip)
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
  const call = 0.72 + 0.28 * kick(u, 0.08, 0.32)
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
    const k = l.since(s.bite)
    const y0 = 1.34 - n
    // A bit of the bank, and her on it.
    curve(g, [[0.44, y0 + 0.66], [0.9, y0 + 0.6], [1.46, y0 + 0.66], [1.4, y0 + 0.82], [0.9, y0 + 0.86], [0.5, y0 + 0.8]], true)
    fill(g, wear.leaf(g))
    const pull = Math.sin(Math.min(1, k / (s.top - s.bite)) * Math.PI) * 0.12
    const tip: Pt = [0, y0 - 0.42 + pull * 0.6]
    // The butt of it is at her waist, and she leans back against what is on the end.
    const rod: Pt[] = [[0.92, y0 + 0.2], [0.7 + pull * 0.2, y0 + 0.04 - pull * 0.5], [0.36 + pull * 0.2, y0 - 0.26 - pull * 0.5], tip]
    const along = (q: number): Pt => [rod[0][0] + (rod[1][0] - rod[0][0]) * q, rod[0][1] + (rod[1][1] - rod[0][1]) * q]
    curve(g, rod)
    g.strokeStyle = wear.bark(g)
    g.lineWidth = 0.035
    g.stroke()
    lady(g, 0.98, y0 + 0.68, 0.98, [along(0.97), along(0.64)], wear.plum, -1, pull * 1.5)
    const down = s.top - s.bite
    const hook = k < down ? 0.3 + (0.86 - n) * smooth(k / down) : 0.3 + (0.86 - n) * (1 - smooth(Math.min(1, (k - down) / (l.T - down))))
    const x = k < down ? Math.sin((k / down) * TAU * 1.5) * 0.05 * (1 - k / down) : 0
    thick(g, wear.dark(g), 0.018, tip, [x, hook - 0.16])
    thick(g, wear.dark(g), 0.022, [x, hook - 0.17], [x, hook - 0.09], [x - 0.03, hook - 0.06], [x - 0.065, hook - 0.08], [x - 0.07, hook - 0.115])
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
    shadow(g, 0.5, n - 0.42, 0.3, 0.045)
    curve(g, [[0.36, -0.56], [0.52, -0.56], [0.5, n * 0.4 - 0.5], [0.55, n - 0.62], [0.66, n - 0.42], [0.45, n - 0.39], [0.27, n - 0.42], [0.35, n - 0.62], [0.3, n * 0.4 - 0.5]], true)
    fill(g, wear.bark(g))
    for (const [x, v, r] of [[0.34, -0.5, 0.1], [0.56, -0.48, 0.11], [0.45, -0.57, 0.11]]) { disc(g, x, v, r); fill(g, wear.leaf(g)) }
    for (const [q, d] of [[0.16, 1], [0.62, -1]]) {
      const at = -0.5 + q * n
      thick(g, wear.bark(g), 0.06, [0.42, at], [0.42 + d * 0.22, at - 0.14])
      for (const [x, v, r] of [[d * 0.24, -0.16, 0.1], [d * 0.34, -0.1, 0.08], [d * 0.2, -0.26, 0.08]]) { disc(g, 0.42 + x, at + v, r); fill(g, wear.leaf(g)) }
    }
    const coat = wear.dog(g)
    frame(g, 0, y, 0, () => {
      // A tail round the trunk, and a back.
      curve(g, [[0.2, 0.22], [0.29, 0.39], [0.46, 0.42], [0.58, 0.3], [0.63, 0.17], [0.56, 0.13]])
      g.strokeStyle = coat
      g.lineWidth = 0.045
      g.stroke()
      curve(g, [[0.12, -0.2], [0.3, -0.14], [0.36, 0.06], [0.24, 0.26], [0.06, 0.24], [0.02, 0]], true)
      fill(g, coat)
      // One hand and one foot are for the tree.
      const hand: Pt = [0.44, bark(y, 0, -0.16) - y]
      const foot: Pt = [0.44, bark(y, 0.5, 0.26) - y]
      thick(g, coat, 0.07, [0.24, -0.1], elbow([0.24, -0.1], hand, 0.2, 0.19, 1), hand)
      thick(g, coat, 0.07, [0.2, 0.2], elbow([0.2, 0.2], foot, 0.2, 0.19, 1), foot)
    })
  },
  over(l, s) {
    const { g } = l
    const y = hold(l, s)
    const coat = wear.dog(g)
    // The others are for the ball: out for it, round it, and open again. Between two balls they climb.
    const [k, d] = [l.since(s.take), s.give - s.take]
    const slow = Math.min(1, (l.T - d) / 0.8)
    const limb = (from: Pt, tree: Pt, out: Pt, round: Pt) => {
      const at = (a: Pt, b: Pt, q: number): Pt => [a[0] + (b[0] - a[0]) * smooth(q), a[1] + (b[1] - a[1]) * smooth(q)]
      const to = k < d ? at(out, round, ramp01(k, 0, 0.1)) : l.until(s.take) < 0.34 * slow ? at(tree, out, 1 - ramp01(l.until(s.take), 0.06 * slow, 0.34 * slow)) : k < d + 0.1 * slow ? at(round, out, ramp01(k, d, d + 0.1 * slow)) : at(out, tree, ramp01(k, d + 0.12 * slow, d + 0.36 * slow))
      thick(g, coat, 0.065, from, elbow(from, to, 0.2, 0.2, -1), to)
    }
    frame(g, 0, y, 0, () => {
      limb([0.2, -0.1], [0.4, bark(y, 0.5, -0.16) - y], [-0.16, -0.2], [-0.13, 0.06])
      limb([0.16, 0.2], [0.4, bark(y, 0, 0.26) - y], [-0.12, 0.3], [-0.12, 0.16])
      disc(g, 0.13, -0.28, 0.125)
      fill(g, coat)
      disc(g, 0.25, -0.3, 0.05)
      fill(g, wear.skin(g))
      oval(g, 0.07, -0.26, 0.075, 0.085)
      fill(g, wear.skin(g))
      disc(g, 0.04, -0.29, 0.017)
      paint(g, '#2a1c28')
    })
  },
})
/** Where on the bark a hand is that likes to be `off` from the middle of him: it stays put for half the time, and then reaches past the other. */
function bark(y: number, o: number, off: number): number {
  const u = y / 0.4 + o
  const i = Math.floor(u)
  return (i + smooth(ramp01(u - i, 0.5, 1)) - o - 0.25) * 0.4 + off
}
/** A balloon over whatever is at (x, y), and the two strings it holds it by. */
function air(g: G, x: number, y: number, tied = false): void {
  if (!tied) for (const e of [-0.13, 0.13]) thick(g, wear.dark(g), 0.018, [x + e, y - 0.14], [x + e * 0.3, y - 0.36])
  curve(g, [[x, y - 0.34], [x - 0.22, y - 0.58], [x - 0.2, y - 0.82], [x, y - 0.95], [x + 0.2, y - 0.82], [x + 0.22, y - 0.58]], true)
  fill(g, wear.red(g))
  oval(g, x - 0.09, y - 0.78, 0.05, 0.08, 0.4)
  fill(g, wear.white(g))
}
/** How long the balloon keeps hold on the last of the way, until the ball is over the track. */
const HELD = 0.5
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

/** The sliver in the ball, in points: along a line from rim to rim, and thicker in the middle of it. */
const SLIVER = Array.from({ length: 13 }, (_, i): [number, number, number, string] => {
  const f = i / 12
  return [0.84 * (2 * f - 1), 0.37 - 0.45 * (2 * f - 1) ** 2 + (i % 2 ? 0.045 : -0.035), 0.055 + 0.05 * Math.sin(f * Math.PI), ['#8facfb', '#7395f4', '#a5bcff'][i % 3]]
})

export const seurat: Realm = {
  id: 'seurat',
  school: 'Points of colour, seen from a distance',
  names: [['A Sunday at', 'An Afternoon on', 'Bathers near', 'The Far Bank of'], ['the Round Island', 'La Grande Balle', 'the Slow River', 'Umbrella Hill', 'the Lost Hoop', 'a Million Dots']],
  pals: [
    { ground: '#9fb14f', ink: '#3b2d3f', sun: '#c9c860', lawn: '#8fae4c', shade: '#4f7a48', water: '#a9c3bb', far: '#8fa67a', path: '#e9d3a4', deep: '#cf4a34', glow: '#efe6da' },
    { ground: '#a5803c', ink: '#42292f', sun: '#c79c4c', lawn: '#a5803c', shade: '#6a4f38', water: '#b7c4c0', far: '#b08a62', path: '#f3dcb0', deep: '#53294f', glow: '#f4d470' },
    { ground: '#7fa07a', ink: '#33304a', sun: '#b6c98a', lawn: '#7ea57c', shade: '#47706a', water: '#c6cfd0', far: '#82a39a', path: '#e4d8c0', deep: '#cf4a34', glow: '#efe6da' },
  ],
  ring: { fill: '#e6bb52', ink: '#5a3f3a', lw: 0.035, bead: '#cf4a34', n: 22 },
  paints: Object.values(wear),
  ball: (g, b) => {
    inBall(g, b, BLUE, (h, r) => {
      // The dabs go round with it, and so do the paler ones, which are the sliver there is in every ball. The light stays.
      turned(h, b, () => {
        disc(h, 0, 0, r)
        fill(h, dab(h, BLUE, ['#2f5cea', '#1d49d2', '#4a74f0', '#1a41c0', '#2a56e6'], 1400, 0.022))
        for (const [x, y, q, hue] of SLIVER) { disc(h, x * r, y * r, q * r); paint(h, hue) }
      })
      h.globalAlpha *= 0.42
      disc(h, r * 0.42, r * 0.5, r * 0.85)
      fill(h, dab(h, '#183aae', ['#1a3fc4', '#25349c', '#1a38a8'], 1400, 0.022))
      h.globalAlpha /= 0.42
      for (const [x, y, q] of [[-0.42, -0.4, 0.1], [-0.24, -0.52, 0.08], [-0.52, -0.2, 0.07]]) { disc(h, x * r, y * r, q * r); paint(h, '#c4d4ff') }
    })
  },
  ground(g, pal, rng) {
    const lawn = dab(g, pal.lawn, [pal.sun, pal.lawn, pal.shade, '#d8cf6a', '#a8b84e', pal.sun, '#e0a35c'], 1900)
    const shade = dab(g, pal.shade, [pal.lawn, '#3a5c52', pal.shade, '#6a8a4a', '#574a72', '#2f4e46'], 1900)
    const water = dab(g, pal.water, ['#dfe6da', pal.water, '#8fb0ae', '#f0dcc2', '#b7c9d2', '#9cbcae'], 1700)
    rect(g, 0, 0, W, H, null)
    g.fillStyle = lawn
    g.fillRect(0, 0, W, H)
    // The river along the top, and the far bank. Whatever is in the top row stands on the near one.
    const bank = rng.range(0.6, 0.68)
    curve(g, [[-0.5, -0.5], [W + 0.5, -0.5], [W + 0.5, bank - 0.04], [W * 0.7, bank - 0.01], [W * 0.3, bank + 0.02], [-0.5, bank + 0.04]], true)
    fill(g, water)
    g.beginPath()
    g.rect(0, 0, W, 0.22)
    fill(g, dab(g, pal.far, [pal.shade, pal.far, pal.sun, '#6f8a72', '#c7b78a'], 1700))
    for (let i = 0; i < 8; i++) {
      const y = rng.range(2, H)
      const x = rng.range(-0.5, W - 1)
      oval(g, x, y, rng.range(0.9, 2.2), rng.range(0.13, 0.32), rng.range(-0.08, 0.02))
      fill(g, shade)
    }
    // Loose dots across every edge, so that nothing is cut out.
    for (let i = 0; i < 760; i++) {
      const x = rng.next() * W
      const y = rng.next() * H
      disc(g, x, y, rng.range(0.018, 0.034))
      paint(g, y < bank ? rng.pick(['#f3e3c8', '#cfe0d6', '#8fb0ae', pal.sun]) : rng.pick([pal.sun, '#f0d98a', pal.shade, '#e0a35c', '#d6e07a']))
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
      // As far as the tree, and nailed to it.
      rail: ({ g }, [a], [b]) => thick(g, wear.bark(g), 0.06, [a < 0 ? a : 3.6, 0.23], [a < 0 ? 0.4 : b, 0.23]),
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
        for (const x of [-1, 1]) thick(g, wear.straw(g), 0.045, [x * 0.3, 2.47], [x * 0.3, 2.64])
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
        const d = kick(k, 0.09, 0.3) * 0.1 + (near < 0.2 ? -0.03 * Math.sin((1 - near / 0.2) * Math.PI) : 0)
        const x = s.x
        const wrist: Pt = [x + 0.09, 0.9 + d * 0.5]
        shadow(g, x - 0.17, 1.47, 0.3, 0.045)
        thick(g, wear.bark(g), 0.03, [x, 0.2 + d], [x + 0.1, 1.04 + d * 0.5])
        lady(g, x - 0.14, 1.47, 0.86, [wrist])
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
        p.stop(0.36, 0.02)
        const a = p.t
        p.in(n - 0.72, 0.02, 0.38 * n)
        const b = p.t
        p.to(n - 0.5, 0)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, n } = l
        const run = n - 1.08
        const f = shuttle(l, s.a, s.b)
        // The way it takes, just under the ball, and the way it takes back, in a whole number of steps.
        frame(g, 0, -0.23, 0, () => {
          runDots(g, n)
          const gone = l.since(s.a) < s.b - s.a ? f / 2 : 1 - f / 2
          const steps = Math.round(run / 0.2)
          terrier(g, -0.315 + run * f, 0.45, gone * steps, 1, about(l, s.a, s.b), run / steps)
        })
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
        p.in(0, 0.5 - n, 0.6, 'in')
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g } = l
        // Let go of, it goes on up, and away behind the ball: smaller and smaller, and gone.
        l.near(0, 1, (_, age) => {
          const free = ramp01(age, s.b + HELD, s.b + HELD + 1)
          if (free > 0 && free < 1) frame(g, 0.16 * smooth(free), l.at(s.b + HELD).y - 0.5 - 0.42 * (1 - (1 - free) ** 3), free * 0.3, () => air(g, 0, 0.5), 1 - free ** 2)
        })
      },
      over(l, s) {
        const { g } = l
        const k = l.since(s.a)
        const d = s.b - s.a
        l.each(({ x, y }, age) => { if (age >= s.a && age <= s.b + HELD) frame(g, x, y - 0.5, 0, () => air(g, 0, 0.5)) })
        // The next one, being blown up: tied down to the basket, until there is somebody in it.
        const w = smooth(Math.max(0, (k - d) / (l.T - d)))
        const loose = smooth(1 - ramp01(l.until(s.a), 0, 0.12))
        if (w > 0.02) {
          const y = 0.4 - w * 0.16
          for (const e of [-1, 1]) thick(g, wear.dark(g), 0.018, [e * (0.24 - loose * 0.11), 0.4 - loose * 0.3], [e * 0.04 * w, y - 0.36 * w])
          frame(g, 0, y - 0.5 * w, 0, () => air(g, 0, 0.5, true), w)
        }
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
        p.in(n - 0.74, 0, Math.min(1.16, 0.46 * n))
        const b = p.t
        p.to(n - 0.5, 0)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, n } = l
        const far = n - 0.94
        const f = shuttle(l, s.a, s.b)
        const x = -0.3 + far * f
        const q = about(l, s.a, s.b)
        const home = (1 - q) / 2
        // The path is just under the ball, which rolls along in the bottom of the hoop.
        g.save()
        g.translate(0, -0.21)
        runDots(g, n)
        const steps = Math.round(far / 0.26)
        const gone = (l.since(s.a) < s.b - s.a ? f / 2 : 1 - f / 2) * steps
        const turn = ([a, b]: Pt): Pt => [x + a * q, b]
        for (const foot of stride(0, 0.44, gone, far / steps, 0.3)) {
          const knee = elbow([0, 0.2], foot, 0.14, 0.14, -1)
          thick(g, wear.dark(g), 0.05, [x, 0.2], turn(knee), turn(foot), turn([foot[0] + 0.04, foot[1]]))
        }
        frame(g, x, 0.44, 0, () => {
          curve(g, [[-0.07, -0.58], [0.07, -0.58], [0.18, -0.2], [-0.18, -0.2]], true)
          fill(g, wear.white(g))
          disc(g, 0.03 * q, -0.67, 0.09)
          fill(g, wear.skin(g))
          oval(g, 0, -0.74, 0.16, 0.05)
          fill(g, wear.straw(g))
        }, 0.92)
        // Bowled along with a stick, and carried home over one arm: it goes round as the child does, and is edge on half way.
        const hoop: Pt = [x + 0.5 - home * 0.45, 0.12 - home * 0.12]
        const width = Math.hypot(q, 0.06 * (1 - q * q))
        oval(g, ...hoop, 0.33 * width, 0.33)
        g.strokeStyle = wear.bark(g)
        g.lineWidth = 0.045
        g.stroke()
        // Reach for the rim as it turns edge on. The stick turns end on with it, clear of the child's face.
        const across = 1 - q * q
        const hand: Pt = [hoop[0] - (0.37 - home * 0.08) * width, 0.02 - home * 0.16 + across * 0.06]
        thick(g, wear.bark(g), 0.026, hand, [hand[0] + 0.155 - home * 0.3, hand[1] - 0.155 * q * q])
        const arm: Pt = [x + 0.02 * q, -0.06]
        // The elbow comes round under the hand as the stick changes sides.
        const joint: Pt = [x + 0.01 - 0.16 * home + across * 0.18, 0.07 - 0.115 * home + across * 0.078]
        thick(g, wear.skin(g), 0.045, arm, joint, hand)
        disc(g, ...hand, 0.032)
        fill(g, wear.skin(g))
        g.restore()
      },
    }),
    contraption<{ call: number[] }>({
      name: 'the one who is calling',
      weight: 1.6,
      on: ['RRR', 'RRRR'],
      spills: () => [[-1, 0]],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        const call: number[] = []
        p.stop(0.3, 0.02)
        // Each time he does, it is taken with it as far as it carries.
        for (let i = 0; i < n - 1; i++) { call.push(p.t); p.in(i < n - 2 ? 1.2 : n - 0.72, 0.02, i < n - 2 ? 0.56 : 0.52, 'out') }
        p.in(n - 0.5, 0, 0.17)
        return { path: p, s: { call } }
      },
      draw(l, s) {
        const { g, n } = l
        // The bank it comes up to.
        lake(g, n)
        g.strokeStyle = dab(g, l.pal.lawn, [l.pal.shade, l.pal.lawn, l.pal.shade, '#6a8a4a', '#d8cf6a'], 1900)
        g.lineWidth = 0.1
        g.stroke()
        const hoo = Math.max(...s.call.map((c) => Math.max(kick(l.since(c - 0.12), 0.1, 0.42), 0)))
        // A boy up to his chest in it, with a red hat on and his hands to his mouth.
        const y = 0.02 - hoo * 0.03 + Math.sin(l.clock * 2) * 0.008
        curve(g, [[-0.37, 0.27], [-0.41, 0.14 + y], [-0.33, 0.02 + y], [-0.2, 0.01 + y], [-0.08, 0.1 + y], [-0.07, 0.3]], true)
        fill(g, wear.skin(g))
        curve(g, [[-0.32, -0.18 + y], [-0.2, -0.25 + y], [-0.1, -0.18 + y], [-0.09, -0.07 + y], [-0.18, 0.02 + y], [-0.3, -0.02 + y]], true)
        fill(g, wear.skin(g))
        curve(g, [[-0.36, -0.09 + y], [-0.35, -0.26 + y], [-0.22, -0.34 + y], [-0.1, -0.27 + y], [-0.07, -0.17 + y], [-0.22, -0.18 + y], [-0.3, -0.06 + y]], true)
        fill(g, wear.red(g))
        thick(g, wear.skin(g), 0.075, [-0.31, 0.12 + y], [-0.16, 0.15 + y], [-0.04 + hoo * 0.02, -0.03 + y])
        curve(g, [[-0.1, -0.06 + y], [0.0 + hoo * 0.02, -0.13 + y], [0.03 + hoo * 0.02, -0.04 + y], [-0.05, 0.02 + y]], true)
        fill(g, wear.skin(g))
        // What he says, going out over the water.
        const rng = makeRng('hoo')
        for (const c of s.call) {
          // It goes out until it comes up with the ball, and then it has that to push.
          const age = l.since(c - 0.12)
          const r = Math.max(0.12, Math.min(0.12 + age * 2.6, l.at(c - 0.12 + age).x - 0.29))
          if (age > 0.95) continue
          g.save()
          g.globalAlpha *= 1 - smooth(ramp01(age, 0.5, 0.95))
          for (let i = 0; i < 9; i++) { const a = -0.72 + (1.2 * (i + 0.5)) / 9; disc(g, Math.cos(a) * r, -0.05 + y + (Math.sin(a) * r * 0.5) / (1 + r * 0.38), 0.014 + rng.next() * 0.006); paint(g, rng.pick(['#fff6d8', '#f3ead6', '#ffffff'])) }
          g.restore()
        }
      },
      over(l) {
        const { g, pal, n } = l
        g.save()
        g.globalAlpha *= 0.93
        lake(g, n)
        fill(g, dab(g, pal.water, ['#c9ddd8', '#8fb4b0', '#f3ead6', '#9cc0c6', '#dfe8dc', '#7fa3a8', '#b9c9d8']))
        g.restore()
        g.save()
        lake(g, n)
        g.clip()
        // The light on it goes along slowly.
        const rng = makeRng('afloat')
        for (let i = 0; i < n * 26; i++) { const x = ((rng.next() * n + l.clock * rng.range(0.03, 0.09)) % (n - 0.12)) - 0.44; oval(g, x, 0.21 + rng.next() ** 1.5 * 0.27, 0.05, 0.013); paint(g, rng.pick(['#ffffff', '#f3ead6', '#dfe8dc', '#7fa3a8'])) }
        g.restore()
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
        // Down, up and right over backwards, and the feet find it on the way past.
        const t = l.until(s.at) < 0.46 ? -l.until(s.at) : l.since(s.at)
        const f = ramp01(t, -0.17, 0.5)
        const up = Math.sin(f * Math.PI) ** (f < 0.5 ? 2 : 1.1)
        const turn = f - 0.06 * Math.sin(f * Math.PI)
        const [down, hand, out] = posed(t, [[-0.46, 0, 2.2, 0.23], [-0.27, 0.13, 0.5, 0.27], [-0.17, 0, 2.7, 0.29], [0, 0, 2.8, 0.29], [0.16, 0, 2.1, 0.22], [0.42, 0, 1.7, 0.28], [0.5, 0, 1.7, 0.29], [0.62, 0.12, 1.5, 0.29], [0.88, 0, 2.2, 0.23]])
        const rest = Math.sin(l.clock * Math.PI) * 0.008 * smooth(ramp01(t, 0.88, 1.1)) * smooth(ramp01(l.until(s.at), 0.46, 0.64))
        const y = 0.05 + down + rest - 0.38 * up
        // Jump a little towards it, then draw the knees in as the ball comes off his soles.
        const reach = 0.07 * kick(t + 0.17, 0.15, 0.29)
        const leg = f > 0 && f < 1 ? 0.39 - 0.15 * smooth(ramp01(f, 0.21, 0.52)) * (1 - smooth(ramp01(f, 0.68, 0.92))) : 0.44 - y
        shadow(g, s.cx + 0.59, 0.48, 0.32 - up * 0.12, 0.029)
        frame(g, s.cx + 0.57 - reach, y, turn * TAU, () => {
          // Feet turned out. Each heel cups its own ankle even with the knees drawn right up.
          for (const [side, hue] of [[1, wear.white], [-1, wear.red]] as const) {
            const hip: Pt = [side * 0.042, 0]
            const ankle: Pt = [side * 0.085, leg - 0.028]
            thick(g, hue(g), 0.095, hip, elbow(hip, ankle, 0.19, 0.19, 1), ankle)
            frame(g, ankle[0], leg, 0, () => {
              curve(g, [[-0.054, -0.045], [0.025, -0.057], [0.064, -0.032], [0.112, -0.061], [0.154, -0.042], [0.158, 0.008], [0.107, 0.036], [-0.035, 0.036]], true)
              fill(g, wear.dark(g))
            }, side, 1)
          }
          curve(g, [[-0.08, 0.05], [-0.1, -0.16], [-0.09, -0.32], [0.08, -0.32], [0.1, -0.14], [0.08, 0.05]], true)
          fill(g, wear.white(g))
          for (const d of [-0.05, 0.05]) { disc(g, d * 0.2, -0.12 + d * 1.6, 0.026); fill(g, wear.red(g)) }
          for (const d of [-1, 1] as const) {
            const from: Pt = [d * 0.05, -0.28]
            const to: Pt = [from[0] + d * Math.sin(hand) * out, from[1] + Math.cos(hand) * out]
            thick(g, wear.white(g), 0.07, from, elbow(from, to, 0.15, 0.15, d), to)
            disc(g, ...to, 0.036)
            fill(g, wear.skin(g))
          }
          disc(g, 0, -0.43, 0.095)
          fill(g, wear.skin(g))
          poly(g, [[-0.085, -0.48], [0.085, -0.48], [0.02, -0.665]])
          fill(g, wear.night(g))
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
        const p = new Path().to(cx - 0.34, 0).along((f) => [cx + 0.06 - 0.4 * (1 - f) ** 1.25, 0.2 * f * f], 0.282, 14)
        const at = p.t
        // Down the bell of it, round, and out at the bend.
        p.add({ from: [cx + 0.06, 0.2], to: [cx + 0.06, 0.48], dur: 0.12, portal: 'out' }).hide(cx + 0.3, 0.84, 0.15).add({ from: [cx + 0.3, 0.84], to: [cx + 0.36, 0.86], dur: 0.07, portal: 'in' })
        const out = p.t
        p.hop(cx + 0.5, 1, 0.1, 0.02).to(...exitOf(on))
        return { path: p, s: { in: at, out, cx } }
      },
      draw(l, s) {
        const { g } = l
        const ex = l.at(1e9).x
        if (s.cx) bed(g, -0.5, s.cx - 0.36, 0.27)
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
          // One arm to hold it up by, and one to play it with.
          const hold0 = pipe(0, 0, 0.16)[1]
          thick(g, dab(g, '#273468', ['#364a90', '#1b274f', '#4a5ea6', '#302858']), 0.07, [-0.17, 0.76], elbow([-0.17, 0.76], hold0, 0.15, 0.15, 1), hold0)
          // Brass: the bell of it, the bend, and the part that goes in and out.
          const brass = wear.straw(g)
          const e = out * 0.2
          const far = 0.44 + e
          thick(g, wear.bark(g), 0.034, ...pipe(0, 0.0, far))
          thick(g, wear.bark(g), 0.034, ...pipe(-0.1, 0.12, far))
          thick(g, brass, 0.052, ...pipe(0, 0.2 + e, far), ...(pipe(-0.1, 0.2 + e, far).reverse() as [Pt, Pt]))
          disc(g, ...hold0, 0.04)
          fill(g, wear.skin(g))
          oval(g, 0.06, 0.205, 0.26, 0.045)
          fill(g, wear.bark(g))
          disc(g, ...pipe(-0.05, 0, far)[1], 0.085)
          fill(g, brass)
          const hold: Pt = pipe(0, 0, 0.24 + e)[1]
          thick(g, wear.night(g), 0.075, [-0.3, 0.76], elbow([-0.3, 0.76], hold, 0.27, 0.27, 1), [hold[0] - 0.03, hold[1] + 0.04])
          disc(g, hold[0], hold[1] + 0.03, 0.045)
          fill(g, wear.skin(g))
        })
      },
      over(l, s) {
        // The front of the bell is in front of what has gone into it.
        const { g } = l
        frame(g, s.cx, 0, 0, () => { curve(g, [[-0.2, 0.205], [-0.13, 0.27], [-0.06, 0.37], [0.0, 0.48], [0.01, 0.58], [0.06, 0.63], [0.11, 0.58], [0.12, 0.48], [0.18, 0.37], [0.25, 0.27], [0.32, 0.205], [0.06, 0.25]], true); fill(g, wear.straw(g)) })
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
        if (s.cx) bed(g, -0.5, s.cx - 0.32, 0.27)
        if (ex > s.cx + 0.6) bed(g, s.cx + 0.42, ex, 1.27)
        const k = l.since(s.on)
        const d = s.off - s.on
        // Let it roll to the front edge of the crown. Draw the hat back as it drops, then straighten.
        const a = 0.52 * smooth(ramp01(k, 0.1, d)) - 0.2 * smooth(ramp01(k, d - 0.05, d + 0.08)) - 0.32 * smooth(ramp01(k, d, d + 0.72))
        frame(g, s.cx, 0, 0, () => {
          shadow(g, -0.1, 1.47, 0.4, 0.045)
          const cloth = wear.dark(g)
          for (const x of [-0.2, -0.08]) { thick(g, cloth, 0.12, [-0.15, 0.94], [x - 0.01, 1.2], [x, 1.42]); thick(g, cloth, 0.07, [x - 0.03, 1.45], [x + 0.12, 1.45]) }
          // A stick, for leaning on when it is not needed.
          const tip = 0.083 + a * 0.36
          const hand: Pt = [-0.46 + Math.sin(tip) * 0.48, 1.46 - Math.cos(tip) * 0.48]
          thick(g, wear.bark(g), 0.036, [-0.46, 1.46], hand)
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
            poly(g, [[-0.12, -0.53], [0.13, -0.53], [0.16, -0.76], [-0.15, -0.76]])
            fill(g, cloth)
            thick(g, wear.plum(g), 0.045, [-0.12, -0.57], [0.13, -0.57])
          })
          const shoulder: Pt = [-0.15 - 0.03 * Math.cos(a) + 0.28 * Math.sin(a), 0.96 - 0.03 * Math.sin(a) - 0.28 * Math.cos(a)]
          thick(g, dab(g, '#473a55', ['#5f4a6a', '#352c44', '#6e4a52', '#3f4a4a']), 0.08, shoulder, elbow(shoulder, hand, 0.21, 0.21, 1), hand)
          disc(g, ...hand, 0.04)
          fill(g, wear.skin(g))
        })
      },
    }),
  ],
  props: [
    { w: 2, h: 3, max: 1, of: 'parasol', weight: 1.6, draw(g, _pal, rng) { oval(g, 1.05, 2.86, 0.8, 0.12); fill(g, dab(g, '#3f5f4a', ['#574a72', '#2f4e46', '#4f7a48'])); thick(g, wear.bark(g), 0.04, [1.24, 0.6], [1.3, 1.9]); lady(g, 0.92, 2.86, 1.95, [[1.285, 1.72]], rng.pick([wear.plum, wear.dark])); parasol(g, 1.22, 0.3, 0.78, 1, rng.pick([wear.red, wear.straw])) } },
    {
      w: 2, h: 3, max: 1,
      draw(g, _pal, rng) {
        oval(g, 1, 2.86, 0.85, 0.13)
        fill(g, dab(g, '#3f5f4a', ['#574a72', '#2f4e46', '#4f7a48']))
        thick(g, wear.bark(g), 0.24, [1, 2.86], [0.96, 1.6], [1.04, 0.9])
        thick(g, wear.bark(g), 0.1, [0.98, 1.6], [0.6, 1.0])
        for (let i = 0; i < 22; i++) { const [x, y, r] = [bell(rng) * 0.42, bell(rng) * 0.3, rng.range(0.16, 0.34)]; const q = Math.min(1, 0.52 / Math.hypot(x, y * 1.2)); disc(g, 1 + x * q, 0.78 + y * q, r); fill(g, wear.leaf(g)) }
        for (let i = 0; i < 90; i++) { disc(g, 1 + bell(rng) * 0.4, 0.62 + bell(rng) * 0.28, 0.03); paint(g, rng.pick(['#b9cf5a', '#e6c65a', '#8fb04a', '#d6e07a'])) }
      },
    },
    {
      w: 3, h: 1, max: 1, of: 'terrier', weight: 0.8,
      draw() {},
      live(g, _pal, clock, rng) {
        const t = clock * 0.16 + rng.next()
        const f = smooth(ramp01(t % 1, 0.07, 1))
        const way = Math.floor(t) % 2 ? 1 : -1
        const q = way * Math.cos(ramp01(t % 1, 0, 0.07) * Math.PI)
        const x = 1.5 - way * (f * 2 - 1) * 0.9
        frame(g, x, 0.91, 0, () => shadow(g, 0.04 * q, 0, 0.18 + Math.abs(q) * 0.18, 0.045))
        terrier(g, x, 0.9, f * 5, 1.1, q, 0.9 / (5 * 1.1))
      },
    },
    {
      w: 3, h: 2, max: 1,
      draw(g) {
        // Somebody lying down, who has seen all this before.
        oval(g, 1.5, 1.7, 1.25, 0.14)
        fill(g, dab(g, '#3f5f4a', ['#574a72', '#2f4e46', '#4f7a48']))
        thick(g, wear.dark(g), 0.15, [1.16, 1.58], [1.8, 1.55], [2.36, 1.63])
        thick(g, wear.bark(g), 0.1, [2.38, 1.63], [2.46, 1.49])
        thick(g, wear.dark(g), 0.22, [1.0, 1.58], [1.1, 1.58])
        thick(g, wear.dark(g), 0.17, [1.12, 1.55], [1.62, 1.15], [1.95, 1.61])
        thick(g, wear.bark(g), 0.1, [1.97, 1.66], [2.12, 1.66])
        thick(g, wear.skin(g), 0.12, [0.95, 0.78], [0.93, 0.98])
        curve(g, [[0.66, 1.1], [0.84, 0.92], [1.06, 0.96], [1.16, 1.28], [1.18, 1.5], [0.96, 1.57], [0.76, 1.42]], true)
        fill(g, wear.red(g))
        thick(g, wear.skin(g), 0.1, [0.74, 1.1], [0.52, 1.38], [0.44, 1.66])
        disc(g, 0.44, 1.68, 0.06)
        fill(g, wear.skin(g))
        disc(g, 0.96, 0.7, 0.15)
        fill(g, wear.skin(g))
        curve(g, [[0.8, 0.66], [1.12, 0.64], [1.06, 0.46], [0.88, 0.46]], true)
        fill(g, wear.straw(g))
      },
    },
    { w: 1, h: 2, max: 1, of: 'gentleman', draw(g, _pal, rng) { oval(g, 0.5, 1.88, 0.34, 0.06); fill(g, dab(g, '#3f5f4a', ['#574a72', '#2f4e46', '#4f7a48'])); for (const d of [-0.07, 0.07]) { thick(g, wear.dark(g), 0.1, [0.5 + d * 0.6, 1.2], [0.5 + d, 1.82]); thick(g, wear.dark(g), 0.07, [0.5 + d - 0.02, 1.86], [0.5 + d + 0.09, 1.865]) } curve(g, [[0.34, 0.7], [0.66, 0.7], [0.7, 1.3], [0.3, 1.3]], true); fill(g, rng.pick([wear.dark, wear.plum])(g)); disc(g, 0.5, 0.54, 0.12); fill(g, wear.skin(g)); rect(g, 0, 0, 0, 0, null); g.beginPath(); g.rect(0.39, 0.18, 0.22, 0.26); g.rect(0.31, 0.42, 0.38, 0.05); fill(g, wear.dark(g)); thick(g, wear.bark(g), 0.03, [0.785, 1.14], [0.82, 1.86]); thick(g, dab(g, '#473a55', ['#5f4a6a', '#352c44', '#6e4a52', '#3f4a4a']), 0.095, [0.64, 0.79], [0.745, 0.98], [0.775, 1.1]); disc(g, 0.785, 1.14, 0.045); fill(g, wear.skin(g)) } },
    {
      w: 2, h: 2, max: 1,
      draw(g) {
        // A boat with a white sail.
        oval(g, 1, 1.56, 0.92, 0.32)
        fill(g, dab(g, '#a9c3bb', ['#c6d8d0', '#8fb0b4', '#d8e0cc', '#7e9fae', '#b8cfc0']))
        poly(g, [[1.045, 0.12], [1.68, 1.22], [1.03, 1.3]])
        fill(g, wear.white(g))
        poly(g, [[1.03, 0.24], [1.01, 1.28], [0.48, 1.24]])
        fill(g, wear.foam(g))
        thick(g, wear.bark(g), 0.05, [1.02, 1.42], [1.04, 0.1])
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
        g.moveTo(0.26, 1.86)
        g.quadraticCurveTo(0.5, 1.24, 0.74, 1.86)
        g.closePath()
        g.fillStyle = iron
        g.fill('evenodd')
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
          for (const d of [-0.05, 0.05]) { thick(g, wear.red(g), 0.085, [x + d, 1.36], [x + d * 1.2, 1.78]); thick(g, wear.dark(g), 0.07, [x + d * 1.2, 1.79], [x + d * 1.2, 1.85], [x + d * 1.2 + 0.07, 1.855]) }
          curve(g, [[x - 0.12, 0.88], [x + 0.12, 0.88], [x + 0.14, 1.4], [x - 0.14, 1.4]], true)
          fill(g, wear.dark(g))
          thick(g, wear.straw(g), 0.026, [x, 0.94], [x, 1.34])
          thick(g, wear.dark(g), 0.07, [x + 0.11, 0.94], [x + 0.15, 1.27])
          disc(g, x + 0.153, 1.325, 0.036)
          fill(g, wear.skin(g))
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
        poly(g, [[0.16, 0.86], [0.42, 0.65], [1.74, 0.67], [1.88, 0.9]])
        fill(g, wear.white(g))
        curve(g, [[1.2, 0.8], [1.24, 0.52], [1.64, 0.52], [1.68, 0.8]], true)
        fill(g, wear.straw(g))
        g.beginPath()
        g.arc(1.44, 0.54, 0.17, Math.PI, TAU)
        g.strokeStyle = wear.bark(g)
        g.lineWidth = 0.045
        g.stroke()
        curve(g, [[0.62, 0.78], [0.6, 0.48], [0.66, 0.36], [0.66, 0.2], [0.74, 0.2], [0.74, 0.36], [0.8, 0.48], [0.78, 0.78]], true)
        fill(g, wear.plum(g))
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
      w: 1, h: 2, max: 1, of: 'calling',
      draw(g) {
        // Up to the waist, calling to the other bank.
        oval(g, 0.5, 1.62, 0.46, 0.24)
        fill(g, dab(g, '#a9c3bb', ['#c6d8d0', '#8fb0b4', '#d8e0cc', '#7e9fae', '#b8cfc0']))
        thick(g, wear.skin(g), 0.12, [0.49, 0.86], [0.48, 1.04])
        curve(g, [[0.3, 1.66], [0.28, 1.2], [0.36, 0.98], [0.6, 0.98], [0.7, 1.2], [0.66, 1.66]], true)
        fill(g, wear.skin(g))
        curve(g, [[0.28, 1.68], [0.3, 1.5], [0.67, 1.5], [0.68, 1.68]], true)
        fill(g, wear.red(g))
        thick(g, wear.skin(g), 0.095, [0.6, 1.08], [0.88, 1.12], [0.68, 0.86])
        disc(g, 0.5, 0.78, 0.15)
        fill(g, wear.skin(g))
        curve(g, [[0.34, 0.74], [0.36, 0.56], [0.5, 0.5], [0.64, 0.56], [0.68, 0.7], [0.5, 0.68]], true)
        fill(g, wear.red(g))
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
/** A length of the tube of a trombone, `o` to one side of the mouthpiece, from `a` to `b` along it. */
const pipe = (o: number, a: number, b: number): [Pt, Pt] => { const [u, v] = [Math.cos(0.72), Math.sin(0.72)]; return [[-0.13 - v * o + u * a, 0.6 + u * o + v * a], [-0.13 - v * o + u * b, 0.6 + u * o + v * b]] }
/** The water he is in, `n` cells of it: flat along the top, for a ball to float on. */
const lake = (g: G, n: number) => curve(g, [[-0.46, 0.235], [-0.36, 0.2], [n * 0.25 - 0.5, 0.19], [n * 0.5 - 0.5, 0.2], [n * 0.75 - 0.5, 0.19], [n - 0.64, 0.2], [n - 0.54, 0.235], [n - 0.6, 0.35], [n * 0.75 - 0.5, 0.45], [n * 0.5 - 0.5, 0.49], [n * 0.25 - 0.5, 0.47], [-0.41, 0.36]], true)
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
