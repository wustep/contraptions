import { H, W } from '../atlas'
import { clouds, contraption, curve, curveOn, disc, elbow, ends, even, exitOf, flat, frame, kick, line, oval, paint, Path, poly, ramp01, rect, round, row, runOf, runPath, sliver, smooth, TAU, V, wobble, type G, type Live, type Pal, type Pt, type Realm, type Rng } from '../kit'
import { posed, taper } from '../figures'
import { bone, curveTo, FACE, figure, JACKAL, whole } from '../canon'
import { nut } from '../great/old'
import { riverScrew } from '../great/second'
import { cobra, winged } from '../small/old'
import { sledge } from '../small/steps'

/** A tomb wall: everyone in profile, everyone carrying something, and the sun is a beetle's errand. */

function eye(g: G, pal: Pal, x: number, y: number, s: number): void {
  frame(g, x, y, 0, () => {
    curve(g, [[-0.5, 0.02], [-0.2, -0.17], [0.12, -0.17], [0.46, 0.03], [0.1, 0.13], [-0.2, 0.12]], true)
    paint(g, pal.white, pal.ink, 0.05)
    disc(g, 0, -0.02, 0.13)
    paint(g, pal.ink)
    curve(g, [[-0.52, -0.2], [-0.15, -0.36], [0.2, -0.34], [0.52, -0.14]])
    paint(g, null, pal.ink, 0.075)
    curve(g, [[-0.12, 0.12], [-0.16, 0.4]])
    paint(g, null, pal.ink, 0.06)
    curve(g, [[0.05, 0.13], [0.22, 0.38], [0.44, 0.4], [0.46, 0.27], [0.36, 0.27]])
    paint(g, null, pal.ink, 0.05)
  }, s)
}
/** A sign, near enough, that is one of `only`; or of those not `said` yet in the line, which it then is. */
function glyph(g: G, pal: Pal, rng: Rng, x: number, y: number, s: number, only?: number[], said: number[] = []): void {
  const ink = rng.pick([pal.ink, pal.red, pal.green, pal.ink])
  let kind = Math.min(8, only ? rng.pick(only) : rng.int(0, 9))
  while (said.includes(kind)) kind = (kind + 4) % 9
  said.push(kind)
  frame(g, x, y, 0, () => {
    switch (kind) {
      case 0: return eye(g, pal, 0, 0, 0.8)
      case 1: {
        // Water.
        for (const d of [-0.16, 0, 0.16]) line(g, ink, 0.05, ...Array.from({ length: 9 }, (_, i) => [-0.4 + i * 0.1, d + (i % 2 ? -0.06 : 0.06)] as Pt))
        return
      }
      case 2: {
        // A bird.
        curve(g, [[-0.29, -0.2], [-0.25, -0.31], [-0.14, -0.33], [-0.05, -0.23], [0.2, -0.02], [0.44, 0.2], [0.24, 0.19], [0.04, 0.17], [-0.12, 0.06], [-0.2, -0.08]], true)
        paint(g, ink)
        poly(g, [[-0.26, -0.285], [-0.42, -0.2], [-0.26, -0.19]])
        paint(g, ink)
        for (const d of [0, 0.13]) { line(g, ink, 0.04, [d, 0.14], [d + 0.01, 0.37]); line(g, ink, 0.032, [d - 0.11, 0.375], [d + 0.045, 0.375]) }
        return
      }
      case 3: {
        // The knot of life.
        oval(g, 0, -0.2, 0.11, 0.16)
        paint(g, null, ink, 0.07)
        line(g, ink, 0.07, [0, -0.04], [0, 0.4])
        line(g, ink, 0.07, [-0.2, 0.02], [0.2, 0.02])
        return
      }
      case 4: {
        // A reed.
        line(g, ink, 0.05, [0.02, 0.4], [0.02, 0.0])
        curve(g, [[0.05, 0.12], [-0.05, 0.06], [-0.1, -0.12], [-0.06, -0.32], [0.05, -0.42], [0.1, -0.26], [0.08, -0.04]], true)
        paint(g, ink)
        return
      }
      case 5: {
        rect(g, -0.32, -0.1, 0.64, 0.2, null, ink, 0.05)
        for (const d of [-0.16, 0, 0.16]) line(g, ink, 0.035, [d, -0.1], [d, 0.1])
        return
      }
      case 6: {
        disc(g, 0, 0, 0.2)
        paint(g, pal.gold, ink, 0.05)
        disc(g, 0, 0, 0.05)
        paint(g, ink)
        return
      }
      case 7: {
        // A viper, with its horns.
        taper(g, even([[0.44, 0.16], [0.3, 0.06], [0.14, 0.13], [-0.04, 0.13], [-0.17, 0.02], [-0.27, -0.08], [-0.42, -0.06]]), (f) => 0.02 + 0.08 * Math.sin(Math.PI * f * 0.62) + 0.035 * Math.sin(Math.PI * ramp01(f, 0.78, 1.04)) - 0.05 * ramp01(f, 0.94, 1), 24, true)
        paint(g, ink)
        for (const d of [0, 0.07]) line(g, ink, 0.03, [-0.32 + d, -0.1], [-0.35 + d * 1.6, -0.22])
        return
      }
      default: {
        // A loaf.
        g.beginPath()
        g.arc(0, 0.12, 0.26, Math.PI, TAU)
        g.closePath()
        paint(g, ink)
      }
    }
  }, s)
}

function gate(g: G, pal: Pal, x: number): void {
  poly(g, [[x - 0.13, 0.5], [x - 0.1, -0.36], [x + 0.1, -0.36], [x + 0.13, 0.5]])
  paint(g, pal.gold, pal.ink, 0.035)
  rect(g, x - 0.17, -0.46, 0.34, 0.11, pal.red, pal.ink, 0.03)
  for (let i = 0; i < 4; i++) line(g, i % 2 ? pal.green : pal.red, 0.05, [x - 0.07, -0.2 + i * 0.17], [x + 0.07, -0.2 + i * 0.17])
}

/* ------------------------------------------------------------------ the boat, and the cat */

const DRIFT = 1.24
const [ABOARD, ASHORE] = [0.98, 3.04]
/** The gate of an hour of the night, that a boat goes in behind. */
function pylon(g: G, pal: Pal, x: number, d: 1 | -1): void {
  frame(g, x, 0, 0, () => {
    for (const q of [-0.24, 0.26]) {
      line(g, pal.ink, 0.07, [q, 1.3], [q, -1.48])
      line(g, pal.gold, 0.035, [q, 1.3], [q, -1.48])
      poly(g, [[q, -1.48], [q + 0.32, -1.39], [q, -1.27]])
      paint(g, pal.red, pal.ink, 0.024)
    }
    poly(g, [[-0.52, 1.42], [-0.4, -0.86], [0.4, -0.86], [0.52, 1.42]])
    paint(g, pal.pale, pal.ink, 0.04)
    poly(g, [[-0.42, 1.42], [-0.31, -0.74], [0.31, -0.74], [0.42, 1.42]])
    paint(g, pal.white, pal.ink, 0.02)
    curve(g, [[-0.5, -1.12], [-0.4, -0.96], [-0.4, -0.84], [0.4, -0.84], [0.4, -0.96], [0.5, -1.12]])
    paint(g, pal.gold, pal.ink, 0.035)
    line(g, pal.ink, 0.035, [-0.5, -1.12], [0.5, -1.12])
    for (let i = 0; i < 6; i++) line(g, i % 2 ? pal.red : pal.green, 0.06, [-0.33 + i * 0.13, -0.9], [-0.36 + i * 0.145, -1.06])
    // Whoever keeps it, with a knife.
    frame(g, d * 0.255, 0.78, d * 0.06, () => {
      curve(g, [[-0.024, 0.05], [-0.03, -0.1], [-0.02, -0.26], [0.05, -0.37], [0.062, -0.2], [0.022, 0.05]], true)
      paint(g, pal.red, pal.ink, 0.02)
    }, d, 1)
    figure(g, { h: 0.84, skin: pal.skin, ink: pal.ink, lw: 0.016, stout: 1.15, kilt: pal.gold }, {
      hip: [-d * 0.03, 0.945], face: d, hands: [[-d * 0.16, 0.95], [d * 0.255, 0.78]], elbows: [1, 1], feet: [[-d * 0.16, 1.36], [d * 0.07, 1.36]],
    }, (_up, [x, y], r) => frame(g, x, y, 0, () => { curve(g, JACKAL, true); paint(g, pal.ink) }, r))
    eye(g, pal, 0, -0.46, 0.42)
  })
}
/** The sun goes under the world by water, and has to be rowed. */
const nightBoat = contraption<{ on: number }>({
  name: 'the night boat',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, 1)],
  make() {
    const p = new Path().to(0.34, 0).hop(ABOARD, -0.12, 0.34, 0.24)
    const on = p.t
    p.to(ASHORE, -0.12, DRIFT)
    p.hop(3.7, 0, 0.34, 0.24).to(4.5, 0)
    return { path: p, s: { on } }
  },
  draw(l, s) {
    const { g, pal } = l
    g.save()
    g.beginPath()
    g.rect(0.02, -2.2, 3.96, 3.64)
    g.clip()
    // Water, written as water.
    rect(g, 0, 0.92, 4, 0.5, pal.green, pal.ink, 0.03)
    for (let r = 0; r < 4; r++) {
      const pts: Pt[] = []
      const drift = ((l.clock * 0.3 * (r % 2 ? 1 : -1)) % 0.2 + 0.2) % 0.2
      for (let i = -1; i <= 41; i++) pts.push([i * 0.1 + drift, 1.0 + r * 0.115 + (i % 2 ? 0.045 : -0.02)])
      line(g, pal.white, 0.026, ...pts)
    }
    const t = l.since(s.on)
    for (let k = 2; k >= -2; k--) {
      const x = ABOARD + DRIFT * (t + k * l.T)
      if (x > -1.3 && x < 5.3) boat(g, pal, x, l.clock, t + k * l.T)
    }
    g.restore()
    pylon(g, pal, 0.02, 1)
    pylon(g, pal, 3.98, -1)
    line(g, pal.ink, 0.045, [-0.5, 1.42], [4.5, 1.42])
    for (const [a, b] of [[-0.465, 0.56], [3.44, 4.465]]) rect(g, a, 0.21, b - a, 0.1, pal.gold, pal.ink, 0.03)
  },
})
/** `age` seconds after its ball came aboard, or before it if that is less than none. */
function boat(g: G, pal: Pal, x: number, clock: number, age: number): void {
  const y = 0.62 + Math.sin(clock * Math.PI) * 0.02
  frame(g, x, y, 0, () => {
    const man = (at: number, dip: number, lean: number, square: number, hands: [Pt, Pt], open?: [number, number]) => figure(g, { h: 0.8, skin: pal.skin, ink: pal.ink, lw: 0.016, stout: 1.15, kilt: pal.white, hair: 'round' }, {
      hip: [at, -0.07 + dip], lean, square, hands, open, thumbs: [-1, 1], elbows: open ? [-1, 1] : [1, 1], feet: [[at - 0.09, 0.33], [at + 0.07, 0.33]],
    })
    // The two who row: back through the water, and forward over it.
    for (const [i, at] of [-0.52, 0.5].entries()) {
      const a = clock * TAU - (i ? 0 : 0.3)
      const p = Math.sin(a)
      const grip: Pt = [at + 0.19 + p * 0.08, -0.2 - 0.22 * smooth(Math.max(0, Math.cos(a)))]
      const u = (0.1 + p * 0.21) / 0.76
      const v = Math.sqrt(1 - u * u)
      const along = (d: number): Pt => [grip[0] + u * d, grip[1] + v * d]
      line(g, pal.ink, 0.045, along(-0.33), along(0.74))
      line(g, pal.gold, 0.02, along(-0.33), along(0.74))
      oval(g, ...along(0.84), 0.055, 0.14, -Math.asin(u))
      paint(g, pal.gold, pal.ink, 0.022)
      man(at, 0, 0.1 + p * 0.12, 0.8, [grip, along(-0.2)])
    }
    // And one in the middle. His hands go to meet it, his knees take it, and he sends it off with the two of them.
    const off = (ASHORE - ABOARD) / DRIFT
    const w = smooth(ramp01(age, -0.34, -0.06)) - smooth(ramp01(age, off + 0.08, off + 0.38))
    const lift = 0.03 * kick(age + 0.2, 0.14, 0.2) + 0.08 * kick(age - off, 0.08, 0.38)
    const hold = -0.5 + (0.56 - y) * w - lift
    const knees = 0.03 * kick(age, 0.09, 0.45) + 0.035 * kick(age - off + 0.3, 0.2, 0.36) - 0.045 * kick(age - off + 0.03, 0.1, 0.4)
    const [reach, a] = [0.17 - 0.05 * w, 1.2 - 0.58 * w]
    man(0, knees, 0, 1, [[-reach, hold], [reach, hold]], [Math.PI + a, -a])
    // The hull: a bundle of reeds, tied, its ends turned up into flowers.
    curve(g, [[-0.92, -0.62], [-0.85, -0.14], [-0.48, 0.14], [0, 0.18], [0.48, 0.14], [0.85, -0.14], [0.92, -0.62], [1.03, -0.62], [0.97, 0.02], [0.6, 0.36], [0, 0.44], [-0.6, 0.36], [-0.97, 0.02], [-1.03, -0.62]], true)
    paint(g, pal.gold, pal.ink, 0.036)
    curve(g, [[-0.63, 0.2], [-0.52, 0.245], [0, 0.31], [0.52, 0.245], [0.63, 0.2]])
    paint(g, null, pal.ink, 0.016)
    for (const q of [-0.62, -0.32, 0, 0.32, 0.62]) line(g, pal.red, 0.05, [q, 0.2 - q * q * 0.32], [q * 1.05, 0.42 - q * q * 0.22])
    for (const d of [-1, 1]) for (const a of [-0.5, 0, 0.5]) frame(g, d * 0.975, -0.6, a + d * 0.12, () => { curve(g, [[0, 0.02], [-0.06, -0.14], [0, -0.26], [0.06, -0.14]], true); paint(g, a ? pal.green : pal.white, pal.ink, 0.02) })
    eye(g, pal, 0.77, 0.08, 0.22)
  })
}

/** A papyrus column at `x`, for a rail at `y` that there is no channel to hold up. */
function column(g: G, pal: Pal, x: number, y: number, floor: number): void {
  for (const [ink, w] of [[pal.ink, 0.1], [pal.gold, 0.05]] as const) line(g, ink, w, [x, floor - 0.08], [x, y + 0.1])
  curve(g, [[x - 0.04, y + 0.23], [x - 0.06, y + 0.16], [x - 0.14, y + 0.08], [x + 0.14, y + 0.08], [x + 0.06, y + 0.16], [x + 0.04, y + 0.23]], true)
  paint(g, pal.green, pal.ink, 0.024)
}

const SPINE: Pt[] = [[2.12, -0.98], [2.4, -0.74], [2.74, -0.24], [3.02, 0.32], [3.24, 0.72], [3.5, 0.92], [3.78, 0.86]]
/** The cat's tail: curled, with the ball in the crook of it, and as it is when it has sent that off. */
const CURLED: Pt[] = [[2.6, 1.17], [3.0, 1.155], [3.36, 1.205], [3.64, 1.21], [3.87, 1.165], [4.01, 1.05], [4.065, 0.89], [4.06, 0.72]]
const WHIPPED: Pt[] = [[2.6, 1.17], [3.0, 1.15], [3.3, 1.175], [3.535, 1.09], [3.72, 0.955], [3.855, 0.8], [3.94, 0.64], [3.98, 0.48]]
/** There is a cat in every one of these, under a chair. This one was asked to help. */
const cat = contraption<{ bat: number; land: number; flick: number }>({
  name: 'the cat',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(5, 1)],
  make() {
    const p = new Path().to(0.5, 0)
    const bat = p.t
    p.hop(...SPINE[0], 0.82, 0.82)
    const land = p.t
    p.coast(even(SPINE), 1.6, 1.8, 40, 3.4)
    const flick = p.t
    p.hop(4.2, 0, 0.42, 0.5).to(4.5, 0)
    return { path: p, s: { bat, land, flick } }
  },
  draw(l, s) {
    const { g, pal } = l
    for (const x of [l.first && -0.06, l.last && 4.27]) {
      if (!x) continue
      column(g, pal, x, 0.21, 1.47)
      poly(g, [[x - 0.13, 1.47], [x - 0.08, 1.37], [x + 0.08, 1.37], [x + 0.13, 1.47]])
      paint(g, pal.gold, pal.ink, 0.026)
    }
    rect(g, -0.465, 0.21, 0.885, 0.09, pal.gold, pal.ink, 0.03)
    rect(g, 4.06, 0.21, 0.405, 0.09, pal.gold, pal.ink, 0.03)
    // Its place.
    rect(g, 0.5, 1.36, 3.3, 0.11, pal.red, pal.ink, 0.032)
    for (let i = 0; i < 16; i++) rect(g, 0.54 + i * 0.203, 1.39, 0.12, 0.05, [pal.gold, pal.white, pal.green][i % 3])
    const coat = pal.pale
    const swat = kick(l.since(s.bat - 0.155), 0.175, 0.69)
    const flick = kick(l.since(s.flick), 0.1, 0.56)
    const give = kick(l.since(s.land), 0.08, 0.4) * 0.03
    // The tail, which has its own opinion.
    const lash = Math.sin(l.clock * Math.PI) * 0.05
    const tail = CURLED.map(([x, y], i): Pt => [x + (WHIPPED[i][0] - x) * flick, y + (WHIPPED[i][1] - y) * flick + lash * ramp01(i, 4, 7)])
    curve(g, tail)
    paint(g, null, pal.ink, 0.24)
    paint(g, null, coat, 0.17)
    // Each stripe goes across the tail, even when the tip is pointing up.
    const along = even(tail)
    for (const t of [0.39, 0.57, 0.75, 0.93]) {
      const [x, y] = along(t)
      const [u, v] = along(t + 0.01)
      frame(g, x, y, Math.atan2(v - y, u - x), () => line(g, pal.skin, 0.045, [0, -0.055], [0, 0.055]))
    }
    // The leg it is not using.
    curve(g, [[1.42, 0.3], [1.45, 0.8], [1.45, 1.16], [1.34, 1.22], [1.29, 1.3], [1.36, 1.35], [1.56, 1.35], [1.63, 1.28], [1.615, 1.1], [1.66, 0.8], [1.8, 0.4]], true)
    paint(g, coat, pal.ink, 0.034)
    for (const q of [1.36, 1.43]) line(g, pal.ink, 0.018, [q, 1.29], [q - 0.012, 1.34])
    // And the one it is: straight down, or up with its elbow under it.
    const paw: Pt = [1.21 - swat * 0.53, 1.255 - swat * 1.06]
    const hip: Pt = [1.452, 0.33]
    const wrist: Pt = [paw[0] + 0.07 - swat * 0.03, paw[1] - 0.06 + swat * 0.1]
    const bent = elbow(hip, wrist, 0.43, 0.47, -1)
    const [c, n] = [Math.cos(swat * 0.35), Math.sin(swat * 0.35)]
    // All of it is one piece.
    whole(g, coat, pal.ink, 0.036, () => {
      curveOn(g, [[1.28, 0.3], [1.12, -0.12], [1.22, -0.56], [1.4, -0.86], [1.82, -0.86], [2.06, -0.66], [2.46, -0.3 + give], [2.8, 0.24], [3.02, 0.84], [2.98, 1.24], [2.76, 1.37], [2.12, 1.37], [1.99, 1.34], [2.0, 1.25], [2.14, 1.21], [2.25, 1.16], [2.2, 1.04], [2.0, 0.86], [1.7, 0.7], [1.42, 0.74]], true)
      bone(g, hip, bent, 0.165, 0.112)
      bone(g, bent, wrist, 0.112, 0.085)
      curveOn(g, ([[-0.19, 0.03], [-0.15, -0.05], [-0.03, -0.09], [0.11, -0.07], [0.13, 0.04], [0.07, 0.085], [-0.13, 0.085]] as Pt[]).map(([x, y]) => [paw[0] + x * c - y * n, paw[1] + x * n + y * c]), true)
    })
    for (const q of [-0.12, -0.05]) line(g, pal.ink, 0.018, [paw[0] + q * c - 0.015 * n, paw[1] + q * n + 0.015 * c], [paw[0] + (q - 0.012) * c - 0.075 * n, paw[1] + (q - 0.012) * n + 0.075 * c])
    // The back of that arm, and the haunch.
    const back = (f: number): Pt => {
      const [u, v, d] = [bent[0] - hip[0], bent[1] - hip[1], 0.165 - f * 0.053]
      return [hip[0] + u * f + (v / 0.43) * d, hip[1] + v * f - (u / 0.43) * d]
    }
    line(g, pal.ink, 0.028, back(0.3), back(1 - swat * 0.45))
    for (const q of [2.06, 2.13]) line(g, pal.ink, 0.018, [q, 1.29], [q - 0.012, 1.35])
    curve(g, [[2.085, 0.9], [2.1, 0.74], [2.26, 0.58], [2.56, 0.58]])
    paint(g, null, pal.ink, 0.028)
    for (const [a, b] of [[[2.2, -0.42], [2.02, -0.06]], [[2.44, -0.2], [2.2, 0.2]], [[2.64, 0.06], [2.42, 0.42]], [[2.8, 0.36], [2.62, 0.66]], [[2.92, 0.7], [2.72, 0.92]], [[1.2, -0.3], [1.42, -0.22]], [[1.16, -0.06], [1.42, 0.04]]] as [Pt, Pt][]) line(g, pal.skin, 0.05, a, b)
  },
  over(l, s) {
    const { g, pal } = l
    const coat = pal.pale
    // The head, that never takes its eyes off it, though it goes up the far side and comes down behind the ears.
    const fly = l.since(s.bat)
    const up = fly < 0.82 ? Math.sin((fly / 0.82) * Math.PI) : 0
    frame(g, 1.56, -0.92, up * 0.42 + 0.06 * smooth(ramp01(fly, 0.62, 0.86)) * (1 - smooth(ramp01(fly, 1.6, 1.85))), () => {
      for (const [x, a, o] of [[0.22, 0.42, 0], [-0.02, -0.02, 1]] as const) frame(g, x, -0.2, a + (o ? kick(l.since(s.flick), 0.06, 0.3) * 0.3 : 0), () => {
        curve(g, [[-0.14, 0.06], [-0.1, -0.3], [0.0, -0.44], [0.12, -0.26], [0.16, 0.06]], true)
        paint(g, coat, pal.ink, 0.034)
        curve(g, [[-0.06, 0.0], [-0.04, -0.22], [0.01, -0.3], [0.06, -0.18], [0.07, 0.0]], true)
        paint(g, pal.red)
      })
      curve(g, [[-0.56, 0.1], [-0.5, -0.06], [-0.32, -0.16], [-0.12, -0.28], [0.16, -0.26], [0.34, -0.06], [0.3, 0.2], [0.08, 0.32], [-0.26, 0.28], [-0.48, 0.22]], true)
      paint(g, coat, pal.ink, 0.036)
      frame(g, -0.2, 0.02, 0, () => eye(g, pal, 0, 0, 0.42), -1, 1)
      poly(g, [[-0.57, 0.06], [-0.47, 0.03], [-0.51, 0.13]])
      paint(g, pal.ink)
      for (const a of [0.1, 0.17, 0.24]) line(g, pal.ink, 0.012, [-0.5, 0.12 + a * 0.2], [-0.78, a * 0.6])
      for (const q of [0.02, 0.12]) line(g, pal.skin, 0.045, [q, -0.24], [q + 0.02, -0.12])
      disc(g, 0.33, -0.12, 0.05)
      paint(g, null, pal.gold, 0.035)
    })
    // A collar, for being good.
    g.beginPath()
    g.moveTo(1.145, -0.6)
    curveTo(g, [[1.145, -0.6], [1.45, -0.475], [1.8, -0.53], [2.0, -0.74]])
    g.lineTo(2.09, -0.61)
    curveTo(g, [[2.09, -0.61], [1.87, -0.375], [1.46, -0.305], [1.125, -0.43]])
    g.closePath()
    paint(g, pal.green, pal.ink, 0.03)
    g.save()
    g.setLineDash([0.05, 0.07])
    g.lineDashOffset = -0.05
    curve(g, [[1.135, -0.515], [1.455, -0.39], [1.835, -0.45], [2.01, -0.63]])
    paint(g, null, pal.gold, 0.05)
    g.restore()
  },
})

/** A hand at the end of one of the sun's rays, held out at `lie`. */
function ray(g: G, pal: Pal, from: Pt, to: Pt, lie: number, s = 1): void {
  const a = Math.atan2(to[1] - from[1], to[0] - from[0])
  const [u, v] = [Math.cos(a), Math.sin(a)]
  poly(g, [[from[0] - v * 0.012, from[1] + u * 0.012], [to[0] - v * 0.034, to[1] + u * 0.034], [to[0] + v * 0.034, to[1] - u * 0.034], [from[0] + v * 0.012, from[1] - u * 0.012]])
  paint(g, pal.gold, pal.ink, 0.016)
  frame(g, to[0], to[1], lie, () => {
    g.scale(1.25 * s, (Math.cos(lie) < -0.1 ? -1.35 : 1.35) * s)
    curve(g, [[-0.05, 0.05], [-0.03, -0.03], [0.02, -0.07], [0.045, -0.13], [0.09, -0.12], [0.085, -0.045], [0.18, -0.035], [0.3, -0.04], [0.32, 0.01], [0.14, 0.06], [0.04, 0.08]], true)
    paint(g, pal.pale, pal.ink, 0.02)
    for (const y of [-0.012, 0.016]) line(g, pal.ink, 0.01, [0.18, y], [0.31, y - 0.004])
  })
}
/** How far the crocodile's mouth opens; and how far it has when it lets go of the ball, and how long that takes it. */
const [GAPE, LET, THROW] = [1.24, 0.45, 0.12]
/** Where the ball is on the end of its nose, from where it stands, with its mouth `a` open. */
const onNose = (a: number): Pt => [0.6 - 0.72 * Math.cos(a) + 0.18 * Math.sin(a), 0.18 - 0.72 * Math.sin(a) - 0.18 * Math.cos(a)]

/** The river, which comes up once a year. Here it comes up every two seconds, with a ball on it, and puts it out at the top. */
function flood(l: Live, s: { a: number; b: number }, front: boolean): void {
  const { g, pal, n } = l
  const [t, d] = [l.since(s.a), s.b - s.a]
  const [out, back] = [Math.min(0.28, (l.T - d) * 0.32), Math.min(0.2, (l.T - d) * 0.28)]
  // It runs out behind the next ball, which may be waiting at the foot already, and comes up again in front of it.
  if (front && t > d + out + 0.05 && t < l.T - back) return
  const [y] = posed(t, [[0, 0.26], [d, 1.04 - n], [d + out, 1.04 - n - out * 1.57], [l.T - back, 0.43], [l.T, 0.26]])
  g.save()
  g.beginPath()
  // In front there is only as much of it as the ball sits in.
  g.rect(-0.306, 0.55 - n, 0.612, (front ? Math.min(0.45, y + 0.25) : 0.45) - 0.55 + n)
  g.clip()
  const zig = (at: number, k: number): Pt[] => Array.from({ length: 11 }, (_, i) => [-0.4 + i * 0.08, at + (i % 2 ? -0.035 : 0.035) * k] as Pt)
  poly(g, [...zig(y, 1), [0.4, 0.5], [-0.4, 0.5]])
  paint(g, pal.green, pal.white, 0.03)
  for (let i = 1; y + i * 0.17 < 0.52; i++) line(g, pal.white, 0.016, ...zig(y + i * 0.17, 0.8))
  g.restore()
}

export const nile: Realm = {
  id: 'nile',
  school: 'Tomb painting, on plaster',
  names: [['The Chamber of', 'The March of', 'The Offering of', 'The Barque of'], ['the Rolling Sun', 'Many Beetles', 'the Weighed Heart', 'Careful Bearers', 'the Cat', 'Every Morning']],
  pals: [
    { ground: '#ead7ab', ink: '#2a1a12', red: '#b0432a', green: '#2c8270', gold: '#dca53a', skin: '#964626', pale: '#d9a25f', white: '#fbf4e0', deep: '#1f4a43', glow: '#f3cf74' },
    { ground: '#e4cd9c', ink: '#22160f', red: '#9c3524', green: '#4a7a3a', gold: '#cf9330', skin: '#8a3d20', pale: '#cf9550', white: '#f5ecd2', deep: '#3b1d10', glow: '#eebb55' },
    { ground: '#f0e0bd', ink: '#2c1c18', red: '#c2553a', green: '#1f7a7a', gold: '#e2b04a', skin: '#a3502c', pale: '#e0ad6c', white: '#fffaea', deep: '#123f3f', glow: '#ffd98a' },
  ],
  ring: { fill: '#dca53a', ink: '#2a1a12', lw: 0.035, bead: '#2c8270', n: 18 },
  // Lapis, with gold in it.
  // Blue faience, with one stroke of gold.
  ball: (g, b, pal) => flat(g, b, pal.ink, 0.028, sliver(pal.gold, 0.1)),
  ground(g, pal, rng) {
    rect(g, 0, 0, W, H, pal.ground)
    clouds(g, rng, W, H, '#a9803f', '#fffbe8', 0.18)
    // The ladder border over it, the lotus under it.
    rect(g, 0, 0, W, 0.34, pal.white, pal.ink, 0.03)
    for (let i = 0; i < W * 4; i++) rect(g, i * 0.25 + 0.03, 0.05, 0.19, 0.24, [pal.red, pal.green, pal.gold, pal.white][i % 4], pal.ink, 0.018)
    rect(g, 0, H - 0.44, W, 0.44, pal.white, pal.ink, 0.03)
    for (let i = 0; i < 23; i++) {
      const x = 0.21 + i * 0.39
      if (i % 2) {
        for (const a of [-0.55, 0, 0.55]) frame(g, x, H - 0.06, a, () => { oval(g, 0, -0.17, 0.05, 0.15); paint(g, a ? pal.green : pal.red, pal.ink, 0.014) })
      } else {
        curve(g, [[x, H - 0.04], [x - 0.08, H - 0.22], [x, H - 0.37], [x + 0.08, H - 0.22]], true)
        paint(g, pal.gold, pal.ink, 0.016)
      }
    }
  },
  track(g, pal, run) {
    g.lineCap = 'butt'
    runPath(g, run)
    paint(g, null, pal.ink, 0.66)
    paint(g, null, pal.white, 0.6)
    // An inlay down either side, a stretch at a time: on the straight as many in one as in the other, and round a bend as
    // many as go into each, bent to it. Both are then back in step, whatever way it has turned.
    const { cells } = run
    let laid = 0
    for (let i = 0, j = 0; i < cells.length; i = j) {
      const turns = (c: (typeof cells)[number]) => c.in !== c.out && !c.half
      const turn = turns(cells[i]) ? ((cells[i].out - cells[i].in + 4) % 4 === 1 ? 1 : -1) : 0
      for (j = i + 1; !turn && j < cells.length && !turns(cells[j]);) j++
      const part = cells.slice(i, j)
      const [from, clear] = [!i && run.head === 'stand' ? 0.13 : 0, j === cells.length && run.tail === 'stand' ? 0.13 : 0]
      let most = 0
      for (const d of [-1, 1]) {
        const len = turn ? (Math.PI / 2) * (0.5 - turn * d * 0.245) : part.reduce((sum, c) => sum + (c.half ? 0.5 : 1), 0)
        const n = Math.max(1, Math.round((len - from - clear) / 0.2))
        const gap = (len - from - clear) / n
        g.setLineDash([gap - 0.04, gap * 2 + 0.04])
        for (let q = 0; q < Math.min(n, 3); q++) {
          g.lineDashOffset = -(from + 0.02 + gap * q)
          runPath(g, { ...run, cells: part }, d * 0.245)
          paint(g, null, [pal.red, pal.green, pal.gold][(laid + q) % 3], 0.07)
        }
        most = Math.max(most, n)
      }
      laid += most
    }
    g.setLineDash([])
    ends(run, (x, y, a) => frame(g, x, y, a, () => {
      round(g, -0.12, -0.38, 0.14, 0.76, 0.05)
      paint(g, pal.gold, pal.ink, 0.03)
      for (const d of [-0.22, 0, 0.22]) line(g, pal.red, 0.05, [-0.05, d - 0.05], [-0.05, d + 0.05])
    }))
  },
  kit: [
    nut,
    nightBoat,
    cat,
    riverScrew,
    contraption<{ v: number }>({
      name: 'scarabs',
      weight: 1.6,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const p = new Path()
        p.to(runOf(on) - 0.5, 0, 1.3)
        return { path: p, s: { v: 1.3 } }
      },
      draw(l) {
        const { g, pal, n } = l
        rect(g, -0.45, 0.21, n - 0.1, 0.29, pal.white, pal.ink, 0.03)
        for (let i = 0; i < n * 4; i++) rect(g, -0.4 + i * ((n - 0.2) / (n * 4)) + 0.03, 0.27, 0.17, 0.17, [pal.red, pal.gold, pal.green][i % 3])
        // From behind the one gate to behind the other.
        g.save()
        g.beginPath()
        g.rect(-0.27, -0.5, n - 0.46, 1)
        g.clip()
        l.near(0.1, 0.6, ([px]) => {
          const x = px - 0.465
          // Three legs in profile. The middle foot plants while the other two come forward.
          for (const i of [-1, 0, 1]) {
            const a = px / 0.25 * TAU + i * Math.PI
            const lift = Math.max(0, Math.cos(a)) ** 2 * 0.046
            const foot = x - 0.065 + i * 0.155 + Math.sin(a) * 0.04
            line(g, pal.ink, 0.03, [x - 0.05 + i * 0.09, 0.07], [foot + 0.032, 0.135 - lift], [foot, 0.2 - lift])
          }
          // The two in front are for pushing with, one either side.
          line(g, pal.ink, 0.03, [x + 0.1, -0.03], [x + 0.19, -0.135], [px - 0.166, -0.124])
          line(g, pal.ink, 0.03, [x + 0.1, 0.05], [x + 0.185, 0.12], [px - 0.187, 0.092])
          curve(g, [[x + 0.14, -0.06], [x + 0.2, -0.05], [x + 0.238, -0.005], [x + 0.225, 0.045], [x + 0.14, 0.06]], true)
          paint(g, pal.gold, pal.ink, 0.026)
          disc(g, x + 0.194, -0.014, 0.015)
          paint(g, pal.ink)
          // Its back, under two cases that meet along the top of it, and its shoulders.
          curve(g, [[x - 0.27, 0.05], [x - 0.24, -0.06], [x - 0.13, -0.14], [x - 0.01, -0.15], [x + 0.06, -0.11], [x + 0.06, 0.06], [x - 0.02, 0.09], [x - 0.18, 0.095]], true)
          paint(g, pal.green, pal.ink, 0.03)
          curve(g, [[x - 0.26, 0.035], [x - 0.12, 0.05], [x + 0.05, 0.03]])
          paint(g, null, pal.ink, 0.02)
          for (const [q, r] of [[-0.02, 0.0], [-0.075, -0.06]]) { curve(g, [[x - 0.2 - r * 0.6, q], [x - 0.1, q - 0.025], [x + 0.025, q - 0.02]]); paint(g, null, pal.gold, 0.014) }
          curve(g, [[x + 0.045, -0.125], [x + 0.115, -0.115], [x + 0.165, -0.05], [x + 0.165, 0.045], [x + 0.11, 0.075], [x + 0.045, 0.07], [x + 0.065, -0.02]], true)
          paint(g, pal.green, pal.ink, 0.028)
        })
        g.restore()
      },
      over(l) {
        gate(l.g, l.pal, -0.27)
        gate(l.g, l.pal, l.n - 0.73)
      },
    }),
    contraption<{ at: number[] }>({
      name: 'bearers',
      weight: 1.8,
      on: ['RRRR', 'RRR'],
      clear: (on) => row(runOf(on), 1),
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        const at: number[] = []
        p.in(0, 0.04, 0.32)
        at.push(p.t)
        for (let i = 1; i < n; i++) {
          // Down a little into the hands, and up out of them.
          p.in(i - 1, 0.11, 0.05, 'out').in(i - 1, 0.04, 0.05, 'in')
          p.hop(i, 0.04, 0.5, 0.3)
          at.push(p.t)
        }
        p.wait(0.08)
        p.in(n - 0.5, 0, 0.3)
        return { path: p, s: { at } }
      },
      draw(l, s) {
        const { g, pal } = l
        s.at.forEach((at, i) => {
          const k = l.since(at)
          // The last one rolls it onto the track, so that hand follows it out, not up.
          const last = i === s.at.length - 1
          const held = last ? 0.08 : 0.1
          const pass = kick(k - held, last ? 0.14 : 0.08, 0.45)
          const dip = k < held ? l.at(at + k).y - 0.04 : (last ? 0.05 : -0.09) * pass
          const take = i ? 0 : kick(0.28 - l.until(at), 0.16, 0.28)
          // The hands go as fast as it does. The knees are slower: they start before it is there, and are straight as it leaves.
          const give = kick((k < l.T / 2 ? k : -l.until(at)) + 0.06, 0.11, 0.25) * (last ? 0.03 : 0.055)
          const she = i % 2 === 1
          const up = 0.212 + dip
          // Under it with the flats of both hands.
          figure(g, { h: 1.16, ink: pal.ink, lw: 0.021, collar: [pal.green, pal.gold, pal.green], hair: 'long', band: pal.gold, eye: pal.white, ...(she ? { skin: pal.pale, gown: pal.white } : { skin: pal.skin, kilt: pal.white, sash: pal.red }) }, {
            hip: [i - 0.01, 0.905 + give - 0.01 * pass], lean: last ? 0 : 0.07 * pass,
            hands: [[i - 0.145, up + 0.07 * take], [i + 0.145 + 0.08 * pass, up]], open: [Math.PI + 0.62, -0.62], thumbs: [-1, 1], elbows: [-1, 1],
            feet: she ? [[i - 0.05, 1.47], [i + 0.05, 1.47]] : [[i - 0.14, 1.47], [i + 0.12, 1.47]],
          })
        })
        line(g, pal.ink, 0.04, [-0.5, 1.49], [l.n - 0.5, 1.49])
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the hoist',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0, 0.25)
        const a = p.t
        p.in(0, 1.25 - n, 0.4 * n + 0.15)
        const b = p.t
        p.to(0, 0.5 - n)
        return { path: p, s: { a, b } }
      },
      draw(l) {
        const { g, pal, n } = l
        const top = 0.62 - n
        rect(g, -0.46, top, 0.92, n - 0.2, pal.white)
        for (const d of [-0.46, 0.46]) {
          rect(g, d - 0.04, top, 0.08, n - 0.2, pal.gold, pal.ink, 0.026)
          for (let y = top + 0.2; y < 0.36; y += 0.3) rect(g, d - 0.027, y, 0.054, 0.08, pal.red)
        }
        g.save()
        g.beginPath()
        g.rect(-0.42, top, 0.84, n - 0.2)
        g.clip()
        // One rope either side, over a wheel and round again: there is a basket on it for every ball.
        for (const d of [-0.215, 0.215, -0.345, 0.345]) line(g, pal.ink, 0.02, [d, top], [d, 0.44])
        l.near(1, 1, ([, y]) => {
          // What goes down as it goes up.
          const w = 1.04 - n - y - 0.29
          for (const d of [-0.345, 0.345]) {
            curve(g, [[d - 0.04, w], [d - 0.055, w + 0.18], [d + 0.055, w + 0.18], [d + 0.04, w]], true)
            paint(g, pal.pale, pal.ink, 0.022)
          }
        })
        g.restore()
      },
      over(l) {
        const { g, pal, n } = l
        const top = 0.62 - n
        g.save()
        g.beginPath()
        g.rect(-0.42, top, 0.84, n - 0.2)
        g.clip()
        l.near(1, 1, ([, y]) => {
          // The ball is down in it, and it is tied on at the rim.
          g.beginPath()
          g.moveTo(-0.255, y + 0.085)
          g.lineTo(0.255, y + 0.085)
          g.bezierCurveTo(0.245, y + 0.23, 0.16, y + 0.285, 0.1, y + 0.285)
          g.lineTo(-0.1, y + 0.285)
          g.bezierCurveTo(-0.16, y + 0.285, -0.245, y + 0.23, -0.255, y + 0.085)
          g.closePath()
          paint(g, pal.gold, pal.ink, 0.03)
          line(g, pal.ink, 0.014, [-0.24, y + 0.135], [0.24, y + 0.135])
          for (let i = -2; i < 3; i++) line(g, pal.ink, 0.014, [i * 0.09, y + 0.14], [i * 0.06, y + 0.27])
          for (const d of [-0.215, 0.215]) { rect(g, d - 0.025, y + 0.035, 0.05, 0.09, pal.red, pal.ink, 0.018) }
        })
        g.restore()
        // The beam it hangs from, and what the posts stand on.
        for (const y of [0.535 - n, 0.42]) { rect(g, -0.5, y, 1, 0.07, pal.gold, pal.ink, 0.026); for (const x of [-0.24, 0, 0.24]) rect(g, x - 0.05, y + 0.02, 0.1, 0.03, pal.red) }
        for (const d of [-0.28, 0.28]) { disc(g, d, top + 0.02, 0.066); paint(g, pal.red, pal.ink, 0.024); disc(g, d, top + 0.02, 0.018); paint(g, pal.ink) }
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the nilometer',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0, 0.24)
        // However far up it is, the river has to be down again for the next one: it waits on the water for the rest.
        const rise = Math.min(1.06, 0.42 * n + 0.2)
        p.wait(0.42 * n + 0.2 - rise)
        const a = p.t
        p.in(0, 1.02 - n, rise, 'inout')
        const b = p.t
        p.to(0, 0.5 - n)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const top = 0.5 - n
        rect(g, -0.46, top + 0.04, 0.92, n - 0.08, pal.pale, pal.ink, 0.034)
        // Dressed stone, and a cubit rule cut in it.
        for (let i = 0; i < n * 3; i++) {
          const y = top + 0.04 + ((n - 0.08) * i) / (n * 3)
          line(g, pal.ink, 0.014, [-0.46, y], [-0.32, y])
          line(g, pal.ink, 0.014, [0.32, y], [0.46, y])
          rect(g, i % 3 ? 0.34 : 0.32, y + 0.16, i % 3 ? 0.07 : 0.12, 0.03, i === 1 ? pal.red : pal.ink)
        }
        rect(g, -0.32, top + 0.04, 0.64, n - 0.08, pal.deep, pal.ink, 0.026)
        flood(l, s, false)
      },
      over(l, s) {
        const { g, pal, n } = l
        flood(l, s, true)
        rect(g, -0.46, 0.4, 0.92, 0.06, pal.gold, pal.ink, 0.026)
        rect(g, -0.46, 0.54 - n, 0.92, 0.06, pal.gold, pal.ink, 0.026)
      },
    }),
    contraption<{ on: number; off: number; land: number }>({
      name: 'the weighing',
      on: ['RDR', 'RDRR'],
      clear: () => [[1, 0]],
      make(_rng, on) {
        const p = new Path()
        p.to(0, -0.02)
        const a = p.t
        // The end of the beam comes in a little as it goes down, and what is hung on it comes too.
        p.in(0.06, 0.26, 0.42, 'in')
        p.wait(0.12)
        const off = p.t
        p.in(0.02, 1, 0.34, 'in')
        const land = p.t
        p.to(on.length > 3 && on.endsWith('RR') ? 1.5 : 0.5, 1)
        return { path: p, s: { on: a, off, land } }
      },
      draw(l, s) {
        const { g, pal } = l
        const k = l.since(s.on)
        const d = s.off - s.on
        const tilt = k < d ? 0.52 * ramp01(k, 0, 0.42) ** 2 - 0.04 : 0.48 - 0.52 * ramp01(k, d, d + 0.35) + wobble(Math.max(0, k - d - 0.35), Math.min(0.9, l.T - d - 0.36), 2) * 0.12
        const px = 0.55
        const py = -0.34
        rect(g, -0.465, 0.2, 0.235, 0.08, pal.gold, pal.ink, 0.03)
        // It stands on the floor, or where there is a way out in the way of that, on the end of it.
        const long = l.at(1e9).x > 1
        const floor = long || l.last ? 1.2 : 0.62
        line(g, pal.ink, 0.075, [px, py], [px, floor - 0.04])
        line(g, pal.gold, 0.035, [px, py], [px, floor - 0.04])
        poly(g, [[px - 0.12, floor], [px - 0.07, floor - 0.09], [px + 0.07, floor - 0.09], [px + 0.12, floor]])
        paint(g, pal.gold, pal.ink, 0.026)
        const end = (e: number): Pt => [px + e * 0.55 * Math.cos(tilt), py - e * 0.55 * Math.sin(tilt)]
        line(g, pal.ink, 0.085, end(-1), end(1))
        line(g, pal.gold, 0.045, end(-1), end(1))
        poly(g, [[px - 0.08, py - 0.02], [px, py - 0.14], [px + 0.08, py - 0.02]])
        paint(g, pal.red, pal.ink, 0.025)
        for (const e of [-1, 1]) {
          const [x, y] = end(e)
          // The pan tips in towards the post, leaving the ball clear to drop.
          frame(g, x, y, e < 0 ? -0.64 * kick(k - d + 0.06, 0.17, 0.74) : 0, () => {
            line(g, pal.ink, 0.018, [-0.18, 0.54], [0, 0], [0.18, 0.54])
            curve(g, [[-0.18, 0.54], [-0.11, 0.63], [0.11, 0.63], [0.18, 0.54]], true)
            paint(g, pal.gold, pal.ink, 0.03)
            if (e > 0) {
              // The feather that it is weighed against, which curls over at the top.
              curve(g, [[-0.01, 0.55], [-0.07, 0.43], [-0.085, 0.27], [-0.05, 0.14], [0.02, 0.08], [0.09, 0.1], [0.105, 0.165], [0.06, 0.17], [0.065, 0.28], [0.06, 0.42], [0.015, 0.55]], true)
              paint(g, pal.white, pal.ink, 0.022)
              curve(g, [[0.0, 0.57], [-0.012, 0.38], [-0.005, 0.22], [0.035, 0.13]])
              paint(g, null, pal.ink, 0.014)
            }
          })
        }
        rect(g, -0.4, 1.2, l.at(1e9).x + (long || !l.last ? 0.365 : 0.58), 0.08, pal.gold, pal.ink, 0.03)
      },
    }),
    contraption<{ at: number[]; p: Pt[] }>({
      name: 'the hands of the sun',
      weight: 2.4,
      on: ['DDD', 'DDDD'],
      clear: () => [[-1, 0], [-1, 1]],
      leans: () => [[-2, 0]],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, -0.5)
        const at: number[] = []
        const pts: Pt[] = []
        for (let i = 0; i < n; i++) {
          if (i) p.in(0, 0.02 + i * 0.94, 0.36, 'in')
          else p.fall(0, 0.02)
          at.push(p.t)
          pts.push([p.x, p.y])
          p.wait(0.12)
        }
        p.ramp(0, n - 0.5, 0, 2.6)
        return { path: p, s: { at, p: pts } }
      },
      draw(l, s) {
        const { g, pal } = l
        const sun: Pt = [-0.98, -0.08]
        // Every ray of it ends in a hand, and those nearest have something to do.
        for (let i = 0; i < 2; i++) { const a = Math.PI * (0.545 + i * 0.215); ray(g, pal, sun, [sun[0] + Math.cos(a) * 0.62, sun[1] + Math.sin(a) * 0.62], a + Math.sin(l.clock * 0.8 + i) * 0.07, 0.76) }
        s.p.forEach(([x, y], i) => {
          const k = l.since(s.at[i])
          const land = kick(k, 0.05, 0.3) * 0.05
          const last = i === s.p.length - 1
          // It tips, and is open until the ball is well by.
          const give = smooth(ramp01(k, 0.1, last ? 0.5 : 0.4)) * (1 - smooth(ramp01(k, 0.5, 0.95)))
          // The last of them has the way out under it, and draws back as well.
          const back = last ? give : 0
          ray(g, pal, sun, [x - 0.2 - back * 0.3, y + 0.24 + land - back * 0.12], give * (1.4 - back * 0.5))
        })
        disc(g, ...sun, 0.34)
        paint(g, pal.red, pal.ink, 0.032)
        disc(g, ...sun, 0.25)
        paint(g, pal.gold, pal.ink, 0.016)
        // The cobra on the front of it, with its tail along the edge.
        cobra(g, pal.green, pal.ink, ([[-0.215, 0.02], [-0.19, 0.12], [-0.11, 0.195], [0.0, 0.215], [0.055, 0.17], [0.035, 0.06], [0.015, -0.1]] as Pt[]).map(([x, y]) => [sun[0] + x, sun[1] + y]), 1, 0.5)
      },
    }),
    sledge,
    contraption<{ at: number; cx: number }>({
      name: 'the crocodile',
      weight: 2.4,
      on: ['RUR', 'RURR', 'RRUR', 'RRURR'],
      clear: (on) => (on.startsWith('RR') ? [[0, -1], [2, 0]] : [[1, 0]]),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        p.to(cx - 0.12, 0)
        const at = p.t
        // It is on the end of a nose, and then the mouth opens; and it is gone from there before the mouth is all the way.
        p.along((f) => { const [x, y] = onNose(LET * f * f); return [cx + x, y] }, THROW, 8)
        p.hop(cx + 0.46, -1, 0.44 + 0.04 / V - THROW, 0.28)
        p.to(...exitOf(on))
        return { path: p, s: { at, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const k = l.since(s.at)
        const a = k < THROW ? LET * (k / THROW) ** 2 : k < 0.5 ? GAPE - (GAPE - LET) * (1 - ramp01(k, THROW, 0.42)) ** 2 : GAPE * (1 - smooth(ramp01(k, 0.5, 0.92)) + wobble(Math.max(0, k - 0.9), 0.4, 2) * 0.06)
        const open = a / GAPE
        const ex = l.at(1e9).x
        rect(g, -0.465, 0.21, s.cx + 0.245, 0.08, pal.gold, pal.ink, 0.024)
        if (s.cx) line(g, pal.ink, 0.05, [0.1, 0.3], [0.1, 0.46])
        frame(g, s.cx, 0, 0, () => {
          line(g, pal.ink, 0.03, [-0.1 - s.cx, 0.475], [1.42, 0.475])
          if (ex > s.cx + 1) {
            // Where it lands, on a column that the crocodile is lying in front of.
            column(g, pal, 1.3, -0.79, 0.46)
            rect(g, 0.42, -0.79, ex - s.cx - 0.455, 0.08, pal.gold, pal.ink, 0.024)
          }
          const legs = (x: number) => {
            for (const [hip, knee, ankle, toe] of [[[0.7, 0.24], [0.78, 0.35], [0.69, 0.42], [0.56, 0.437]], [[1.02, 0.28], [0.93, 0.35], [1.03, 0.42], [0.88, 0.437]]] as [Pt, Pt, Pt, Pt][]) {
              frame(g, x, 0, 0, () => {
                whole(g, pal.green, pal.ink, 0.02, () => { bone(g, hip, knee, 0.07, 0.044); bone(g, knee, ankle, 0.04, 0.03); bone(g, ankle, toe, 0.032, 0.022) })
                for (const q of [0.012, 0.05]) line(g, pal.ink, 0.013, [toe[0] + q, 0.432], [toe[0] + q - 0.022, 0.456])
              })
            }
          }
          legs(-0.13)
          // Its tail is as long as the rest of it, and comes down when its head goes up.
          const dip = open * 0.04
          const back = even([[0.55, 0.195], [0.69, 0.185], [0.86, 0.185], [1.03, 0.235], [1.18, 0.33], [1.32, 0.35], [1.42, 0.25 + dip], [1.42 + dip, 0.1 + dip], [1.35 + dip, -0.02 + dip]])
          const girth = (f: number) => 0.39 - 0.375 * smooth(ramp01(f, 0.17, 0.97)) - 0.08 * (1 - ramp01(f, 0, 0.17)) ** 2
          const across = (f: number, fn: () => void) => { const [[x0, y0], [x1, y1]] = [back(f - 0.01), back(f + 0.01)]; frame(g, (x0 + x1) / 2, (y0 + y1) / 2, Math.atan2(y1 - y0, x1 - x0), fn) }
          for (let i = 0; i < 7; i++) {
            const [f, q] = [0.075 + i * 0.09, 1 - i * 0.07]
            across(f, () => { const h = -girth(f) / 2; poly(g, [[-0.062 * q, h + 0.02], [0.02 * q, h - 0.098 * q], [0.062 * q, h + 0.02]]); paint(g, pal.gold, pal.ink, 0.016) })
          }
          taper(g, back, girth, 26, true)
          paint(g, pal.green, pal.ink, 0.032)
          for (let i = 0; i < 4; i++) { const f = 0.13 + i * 0.09; across(f, () => line(g, pal.ink, 0.014, [0, -girth(f) * 0.28], [0.012, girth(f) * 0.04])) }
          legs(0)
          // The inside of its mouth, as far as the corner of it goes.
          const turned = (x: number, y: number): Pt => [0.6 + x * Math.cos(a) - y * Math.sin(a), 0.18 + x * Math.sin(a) + y * Math.cos(a)]
          if (open > 0.05) {
            g.beginPath()
            g.moveTo(0.22, 0.26)
            g.quadraticCurveTo(0.6 - 0.17 * Math.cos(a / 2), 0.24 - 0.17 * Math.sin(a / 2), ...turned(-0.38, 0.1))
            g.lineTo(...turned(0, 0.06))
            g.lineTo(0.6, 0.27)
            g.closePath()
            paint(g, pal.red, pal.ink, 0.02)
          }
          // Its teeth are behind its lips.
          const teeth = (lip: number, tip: number) => { for (let i = 0; i < 5; i++) { const [x, y] = [-0.64 + i * 0.115, i * 0.005]; poly(g, [[x - 0.036, lip + y], [x + 0.006, tip + y], [x + 0.036, lip + y]]); paint(g, pal.white, pal.ink, 0.012) } }
          frame(g, 0.6, 0.18, 0, () => {
            teeth(0.07, -0.025 + 0.055 * (1 - ramp01(open, 0, 0.1)))
            curve(g, [[0.1, 0.02], [-0.3, 0.06], [-0.66, 0.05], [-0.7, 0.13], [-0.3, 0.19], [0.08, 0.2]], true)
            paint(g, pal.green, pal.ink, 0.03)
          })
          frame(g, 0.6, 0.18, a, () => {
            teeth(0.09, 0.185)
            curve(g, [[0.12, -0.1], [0.02, -0.165], [-0.09, -0.15], [-0.2, -0.045], [-0.42, 0.005], [-0.64, 0.02], [-0.72, -0.005], [-0.785, 0.03], [-0.77, 0.085], [-0.4, 0.13], [0.08, 0.12]], true)
            paint(g, pal.green, pal.ink, 0.03)
            curve(g, [[-0.1, -0.075], [-0.045, -0.115], [0.02, -0.075], [-0.04, -0.055]], true)
            paint(g, pal.white, pal.ink, 0.016)
            disc(g, -0.05, -0.085, 0.021)
            paint(g, pal.ink)
            line(g, pal.ink, 0.016, [-0.735, 0.03], [-0.715, 0.022])
          })
        })
      },
    }),
    winged,
    contraption<{ at: number[]; x: number[] }>({
      name: 'the game of senet',
      weight: 1.7,
      on: ['RRR', 'RRRR'],
      leans: (on) => row(runOf(on), -1),
      make(_rng, on) {
        const n = runOf(on)
        const v = 1.35
        const x = Array.from({ length: n * 2 - 1 }, (_, i) => i * 0.5 + 0.0)
        const p = new Path()
        p.to(n - 0.5, 0, v)
        return { path: p, s: { x, at: x.map((q) => (q + 0.5) / v) } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        // The board, which has a drawer in it for the pieces.
        rect(g, -0.45, 0.21, n - 0.1, 0.23, pal.skin, pal.ink, 0.03)
        const w = (n - 0.16) / (n * 4)
        for (let i = 0; i < n * 4; i++) {
          const x = -0.42 + i * w
          rect(g, x + 0.015, 0.245, w - 0.03, 0.155, pal.white, pal.ink, 0.016)
          if (i % 4 === 1) { for (const e of [-0.05, 0, 0.05]) line(g, pal.red, 0.02, [x + w / 2 + e, 0.28], [x + w / 2 + e, 0.365]) } else if (i % 4 === 3) { oval(g, x + w / 2, 0.322, 0.06, 0.03); paint(g, null, pal.green, 0.018); disc(g, x + w / 2, 0.322, 0.017); paint(g, pal.ink) }
        }
        // They get out of its way, one at a time, and turn over once in the air.
        s.x.forEach((x, i) => {
          const k = ((l.since(s.at[i]) + l.T / 2) % l.T) - l.T / 2
          const up = 0.35
          const f = Math.max(0, 1 - (k / up) ** 2)
          const squat = kick(k - up, 0.05, 0.22) + kick(k + up + 0.1, 0.08, 0.11)
          frame(g, x, 0.195 - f * 0.78, 0, () => frame(g, 0, -0.12, smooth(ramp01(k, -up, up)) * TAU, () => {
            // One side has cones, and the other has reels.
            g.beginPath()
            g.moveTo(-0.1, 0.12)
            if (i % 2) {
              g.lineTo(-0.1, 0.085)
              g.quadraticCurveTo(0.012, 0, -0.1, -0.085)
              g.lineTo(-0.1, -0.12)
              g.lineTo(0.1, -0.12)
              g.lineTo(0.1, -0.085)
              g.quadraticCurveTo(-0.012, 0, 0.1, 0.085)
            } else {
              g.quadraticCurveTo(-0.045, 0.02, -0.024, -0.11)
              g.arc(0, -0.143, 0.041, Math.PI * 0.7, Math.PI * 2.3)
              g.quadraticCurveTo(0.045, 0.02, 0.1, 0.12)
            }
            g.lineTo(0.1, 0.12)
            g.closePath()
            paint(g, i % 2 ? pal.red : pal.green, pal.ink, 0.026)
            if (i % 2 === 0) line(g, pal.gold, 0.022, [-0.047, 0.055], [0.047, 0.055])
          }), 1 + squat * 0.16, 1 - squat * 0.24)
        })
      },
    }),
  ],
  frieze: true,
  props: [
    {
      w: 2, h: 2, max: 1, bare: true,
      draw(g, pal) {
        // The mountain somebody had built.
        disc(g, 1.6, 0.42, 0.24)
        paint(g, pal.red, pal.ink, 0.03)
        poly(g, [[0.08, 1.8], [0.95, 0.42], [1.85, 1.8]])
        paint(g, pal.gold, pal.ink, 0.04)
        poly(g, [[0.95, 0.42], [1.85, 1.8], [1.2, 1.8]])
        g.globalAlpha = 0.3
        paint(g, pal.ink)
        g.globalAlpha = 1
        for (let i = 1; i < 7; i++) line(g, pal.ink, 0.014, [0.95 - i * 0.125, 0.42 + i * 0.198], [0.95 + i * 0.129, 0.42 + i * 0.198])
        line(g, pal.ink, 0.045, [0.02, 1.82], [1.98, 1.82])
      },
    },
    {
      w: 1, h: 2, max: 1, bare: true, of: 'cat',
      draw(g, pal) {
        // The cat, who is in charge, as one sits under a chair at Thebes: all back, and a tail like a standard.
        line(g, pal.ink, 0.04, [0.03, 1.83], [0.97, 1.83])
        const tail: Pt[] = [[0.3, 1.75], [0.14, 1.78], [0.07, 1.64], [0.08, 1.4], [0.13, 1.16], [0.11, 0.94], [0.08, 0.86]]
        curve(g, tail)
        paint(g, null, pal.ink, 0.125)
        paint(g, null, pal.pale, 0.075)
        const along = even(tail)
        for (const f of [0.5, 0.62, 0.74]) { const [[x, y], [u, v]] = [along(f), along(f + 0.01)]; frame(g, x, y, Math.atan2(v - y, u - x), () => line(g, pal.skin, 0.03, [0, -0.023], [0, 0.023])) }
        line(g, pal.ink, 0.11, along(0.93), along(1))
        whole(g, pal.pale, pal.ink, 0.026, () => {
          curveOn(g, [[0.44, 0.72], [0.52, 0.6], [0.7, 0.64], [0.73, 0.84], [0.76, 1.02], [0.72, 1.24], [0.715, 1.5], [0.75, 1.68], [0.86, 1.73], [0.89, 1.785], [0.86, 1.81], [0.64, 1.81], [0.2, 1.81], [0.18, 1.56], [0.21, 1.26], [0.32, 0.96]], true)
        })
        // The leg in front, and the haunch and the long foot of the one behind.
        curve(g, [[0.56, 1.18], [0.575, 1.42], [0.63, 1.66], [0.645, 1.8]])
        paint(g, null, pal.ink, 0.022)
        curve(g, [[0.25, 1.4], [0.36, 1.28], [0.49, 1.36], [0.5, 1.54], [0.4, 1.7]])
        paint(g, null, pal.ink, 0.022)
        curve(g, [[0.24, 1.72], [0.42, 1.705], [0.53, 1.7], [0.6, 1.75], [0.59, 1.81], [0.24, 1.81]], true)
        paint(g, pal.pale, pal.ink, 0.022)
        for (const x of [0.53, 0.565, 0.79, 0.83]) line(g, pal.ink, 0.013, [x, 1.765], [x - 0.008, 1.805])
        for (const [x, y] of [[0.385, 0.92], [0.33, 1.035], [0.285, 1.16]]) line(g, pal.skin, 0.034, [x, y], [x + 0.11, y + 0.055])
        // Her collar, her ears, and her face.
        curve(g, [[0.435, 0.7], [0.55, 0.765], [0.7, 0.745]])
        paint(g, null, pal.ink, 0.1)
        paint(g, null, pal.green, 0.055)
        for (const [x, a] of [[0.645, 0.2], [0.515, -0.12]]) frame(g, x, 0.42, a, () => { curve(g, [[-0.075, 0.04], [-0.06, -0.09], [-0.01, -0.18], [0.05, -0.09], [0.07, 0.04]], true); paint(g, pal.pale, pal.ink, 0.026); curve(g, [[-0.03, 0.02], [-0.026, -0.06], [-0.006, -0.105], [0.02, -0.06], [0.028, 0.02]], true); paint(g, pal.red) })
        curve(g, [[0.8, 0.54], [0.775, 0.49], [0.725, 0.425], [0.62, 0.385], [0.51, 0.4], [0.445, 0.48], [0.45, 0.58], [0.52, 0.65], [0.64, 0.665], [0.74, 0.64], [0.785, 0.595]], true)
        paint(g, pal.pale, pal.ink, 0.026)
        frame(g, 0.655, 0.505, 0.1, () => { oval(g, 0, 0, 0.05, 0.028); paint(g, pal.white, pal.ink, 0.018); disc(g, 0.012, 0, 0.019); paint(g, pal.ink); line(g, pal.ink, 0.018, [-0.05, 0], [-0.1, 0.01]) })
        poly(g, [[0.812, 0.525], [0.765, 0.515], [0.78, 0.56]])
        paint(g, pal.ink)
        for (const v of [-0.035, 0.005, 0.045]) line(g, pal.ink, 0.01, [0.745, 0.58 + v * 0.3], [0.93, 0.58 + v * 1.6])
        disc(g, 0.462, 0.53, 0.026)
        paint(g, null, pal.gold, 0.02)
      },
    },
    { w: 2, h: 1, max: 1, bare: true, draw: (g, pal) => eye(g, pal, 1, 0.5, 1.15) },
    {
      w: 3, h: 1, max: 1, bare: true,
      draw(g, pal, rng) {
        const said: number[] = []
        for (let i = 0; i < 6; i++) glyph(g, pal, rng, 0.3 + i * 0.48, 0.5, 0.52, undefined, said)
        line(g, pal.ink, 0.025, [0.05, 0.16], [2.95, 0.16])
        line(g, pal.ink, 0.025, [0.05, 0.84], [2.95, 0.84])
      },
    },
    {
      w: 1, h: 3, max: 1, bare: true,
      draw(g, pal, rng) {
        rect(g, 0.16, 0.08, 0.68, 2.84, pal.white, pal.ink, 0.03)
        const said: number[] = []
        for (let i = 0; i < 5; i++) glyph(g, pal, rng, 0.5, 0.4 + i * 0.55, 0.58, undefined, said)
      },
    },
    // A sign by itself has to be one that can be told for a sign.
    { w: 1, h: 1, max: 2, bare: true, draw: (g, pal, rng) => glyph(g, pal, rng, 0.5, 0.5, 0.8, [0, 2, 3, 6]) },
    {
      w: 2, h: 2, max: 1, bare: true,
      draw(g, pal) {
        // The one who minds the dead, lying on the box he minds.
        rect(g, 0.24, 1.18, 1.52, 0.66, pal.white, pal.ink, 0.035)
        for (let i = 0; i < 5; i++) { rect(g, 0.34 + i * 0.28, 1.3, 0.18, 0.46, [pal.red, pal.green, pal.gold, pal.green, pal.red][i], pal.ink, 0.022); rect(g, 0.39 + i * 0.28, 1.42, 0.08, 0.34, pal.white, pal.ink, 0.016) }
        poly(g, [[0.12, 1.0], [1.88, 1.0], [1.78, 1.18], [0.22, 1.18]])
        paint(g, pal.gold, pal.ink, 0.035)
        taper(g, even([[0.42, 0.88], [0.27, 0.93], [0.19, 1.1], [0.185, 1.34], [0.2, 1.56], [0.18, 1.68]]), (f) => 0.07 + 0.035 * Math.sin(Math.PI * ramp01(f, 0.3, 1)) - 0.05 * ramp01(f, 0.82, 1), 18, true)
        paint(g, pal.ink)
        const body: Pt[] = [[0.9, 0.99], [0.4, 0.99], [0.29, 0.97], [0.275, 0.85], [0.37, 0.73], [0.56, 0.7], [0.8, 0.735], [1.0, 0.71], [1.11, 0.58], [1.17, 0.42], [1.27, 0.31], [1.4, 0.3], [1.52, 0.37], [1.66, 0.415], [1.8, 0.445], [1.81, 0.49], [1.68, 0.525], [1.53, 0.55], [1.43, 0.62], [1.4, 0.74], [1.45, 0.86], [1.58, 0.915], [1.76, 0.92], [1.84, 0.95], [1.82, 0.985], [1.7, 0.99], [1.3, 0.99]]
        curve(g, body, true)
        paint(g, pal.ink)
        for (const ear of [[[1.17, 0.46], [1.14, 0.22], [1.18, 0.03], [1.26, 0.17], [1.31, 0.36]], [[1.3, 0.36], [1.32, 0.17], [1.385, 0.02], [1.43, 0.17], [1.44, 0.36]]] as Pt[][]) { curve(g, ear, true); paint(g, pal.ink) }
        // His haunch, his elbow, and a red scarf.
        curve(g, [[0.7, 0.96], [0.725, 0.87], [0.65, 0.79], [0.52, 0.775], [0.42, 0.83]])
        paint(g, null, pal.pale, 0.018)
        curve(g, [[1.16, 0.83], [1.24, 0.94], [1.42, 0.965], [1.7, 0.96]])
        paint(g, null, pal.pale, 0.018)
        g.save()
        curve(g, body, true)
        g.clip()
        curve(g, [[1.02, 0.56], [1.24, 0.69], [1.5, 0.66]])
        paint(g, null, pal.red, 0.065)
        g.restore()
        line(g, pal.red, 0.035, [1.29, 0.7], [1.33, 0.86])
        line(g, pal.red, 0.035, [1.26, 0.7], [1.24, 0.88])
        oval(g, 1.43, 0.405, 0.034, 0.018, 0.2)
        paint(g, pal.gold)
      },
    },
    {
      w: 2, h: 1, max: 1, bare: true,
      draw(g, pal) {
        // Geese: one of them looking where it is going.
        line(g, pal.ink, 0.03, [0.04, 0.93], [1.96, 0.93])
        for (const [x, down] of [[0.47, 1], [1.45, 0]] as const) frame(g, x, 0.57, 0, () => {
          for (const [d, e] of [[0.08, 0.13], [-0.06, -0.09]]) { line(g, pal.red, 0.038, [d, 0.14], [e, 0.385]); poly(g, [[e - 0.015, 0.36], [e + 0.13, 0.405], [e - 0.03, 0.405]]); paint(g, pal.red, pal.red, 0.012) }
          curve(g, [[-0.52, -0.115], [-0.22, -0.175], [0.06, -0.175], [0.25, -0.08], [0.23, 0.08], [0.04, 0.18], [-0.17, 0.165], [-0.35, 0.05]], true)
          paint(g, pal.white, pal.ink, 0.03)
          curve(g, [[-0.47, -0.1], [-0.18, -0.135], [0.04, -0.115], [0.06, 0.0], [-0.08, 0.07], [-0.26, 0.05]], true)
          paint(g, pal.green, pal.ink, 0.022)
          for (const u of [-0.3, -0.2, -0.1]) { curve(g, [[u, -0.112], [u + 0.045, -0.04], [u + 0.035, 0.035]]); paint(g, null, pal.ink, 0.018) }
          // The neck is all one with the head, and comes out of the breast.
          const neck = even(down ? [[0.12, 0.0], [0.27, -0.07], [0.395, 0.0], [0.44, 0.14], [0.47, 0.24], [0.53, 0.31]] : [[0.12, 0.03], [0.255, -0.06], [0.3, -0.2], [0.305, -0.33], [0.37, -0.42], [0.46, -0.41]])
          const [[x0, y0], [x1, y1], [ex, ey]] = [neck(0.93), neck(1), neck(0.86)]
          frame(g, x1, y1, Math.atan2(y1 - y0, x1 - x0), () => { poly(g, [[-0.04, -0.05], [0.12, 0.01], [-0.04, 0.045]]); paint(g, pal.red, pal.ink, 0.02) })
          taper(g, neck, (f) => (0.21 - 0.11 * smooth(ramp01(f, 0.05, 0.5)) + 0.05 * Math.sin(Math.PI * ramp01(f, 0.64, 1.04))) * Math.sqrt(ramp01(f, -0.02, 0.16)) - 0.05 * ramp01(f, 0.9, 1), 26, true)
          paint(g, pal.skin, pal.ink, 0.026)
          disc(g, ex + 0.012, ey - 0.012, 0.018)
          paint(g, pal.white)
        }, 0.87)
      },
    },
    {
      w: 2, h: 2, max: 1, bare: true,
      draw(g, pal, rng) {
        // The marsh, in good order, with something in it that would rather not be.
        for (let i = 0; i < 7; i++) {
          const x = 0.2 + i * 0.27
          const y = [0.62, 0.34, 0.7, 0.26, 0.6, 0.4, 0.72][i]
          line(g, pal.green, 0.045, [x, 1.72], [x, y])
          curve(g, [[x, y + 0.08], [x - 0.13, y - 0.04], [x - 0.17, y - 0.2], [x, y - 0.14], [x + 0.17, y - 0.2], [x + 0.13, y - 0.04]], true)
          paint(g, i % 2 ? pal.green : pal.gold, pal.ink, 0.026)
          for (const d of [-0.07, 0, 0.07]) line(g, pal.ink, 0.012, [x, y + 0.04], [x + d, y - 0.14])
        }
        rect(g, 0.04, 1.7, 1.92, 0.24, pal.white, pal.ink, 0.03)
        for (const d of [0, 0.09]) line(g, pal.green, 0.03, ...Array.from({ length: 19 }, (_, i) => [0.08 + i * 0.102, 1.78 + d + (i % 2 ? -0.025 : 0.025)] as Pt))
        // A nest, and the bird on it.
        frame(g, rng.pick([0.62, 1.16]), 1.3, 0, () => {
          poly(g, [[0.2, -0.36], [0.355, -0.305], [0.2, -0.28]])
          paint(g, pal.gold, pal.ink, 0.02)
          curve(g, [[-0.32, -0.22], [-0.12, -0.19], [0.02, -0.25], [0.08, -0.35], [0.17, -0.395], [0.25, -0.34], [0.24, -0.25], [0.22, -0.12], [0.1, 0.04], [-0.12, 0.02]], true)
          paint(g, pal.red, pal.ink, 0.028)
          curve(g, [[-0.2, -0.17], [-0.05, -0.1], [0.08, -0.14]])
          paint(g, null, pal.ink, 0.018)
          disc(g, 0.17, -0.325, 0.017)
          paint(g, pal.white)
          curve(g, [[-0.28, -0.03], [-0.19, 0.11], [0, 0.17], [0.19, 0.11], [0.28, -0.03], [0.13, 0.015], [-0.13, 0.015]], true)
          paint(g, pal.gold, pal.ink, 0.028)
          for (const [a, b] of [[-0.14, -0.06], [0.0, 0.07], [0.13, 0.16]]) line(g, pal.ink, 0.014, [a, 0.05], [b, 0.11])
        })
      },
    },
    {
      w: 1, h: 2, max: 1, bare: true,
      draw(g, pal) {
        // The ibis, who writes it all down.
        g.translate(0, 0.09)
        rect(g, 0.12, 1.66, 0.76, 0.1, pal.gold, pal.ink, 0.028)
        for (const [x, d] of [[0.55, 0.05], [0.4, -0.03]]) { line(g, pal.ink, 0.034, [x, 1.2], [x + d - 0.03, 1.42], [x + d, 1.63]); line(g, pal.ink, 0.024, [x + d - 0.05, 1.645], [x + d, 1.625], [x + d + 0.14, 1.645]) }
        // Its neck is as bare as its head, and its beak as long as both.
        taper(g, even([[0.58, 1.02], [0.74, 0.9], [0.77, 0.75], [0.67, 0.6], [0.63, 0.47], [0.69, 0.36]]), (f) => 0.15 - 0.065 * smooth(ramp01(f, 0, 0.6)), 20, true)
        paint(g, pal.ink)
        taper(g, even([[0.68, 0.34], [0.8, 0.34], [0.91, 0.42], [0.955, 0.56], [0.94, 0.7]]), (f) => 0.09 - 0.07 * f ** 0.5, 18, true)
        paint(g, pal.ink)
        oval(g, 0.69, 0.35, 0.095, 0.08, 0.2)
        paint(g, pal.ink)
        curve(g, [[0.08, 1.31], [0.16, 1.12], [0.33, 0.96], [0.54, 0.9], [0.7, 0.95], [0.74, 1.07], [0.64, 1.2], [0.44, 1.265], [0.24, 1.29]], true)
        paint(g, pal.white, pal.ink, 0.032)
        curve(g, [[0.36, 1.03], [0.5, 1.1], [0.52, 1.17]])
        paint(g, null, pal.ink, 0.016)
        // And the black plumes over its tail.
        curve(g, [[0.03, 1.4], [0.06, 1.24], [0.16, 1.13], [0.29, 1.13], [0.33, 1.2], [0.27, 1.25], [0.24, 1.33], [0.17, 1.32], [0.12, 1.4], [0.07, 1.36]], true)
        paint(g, pal.ink)
        disc(g, 0.72, 0.335, 0.018)
        paint(g, pal.gold)
        // The moon is his, both ways of it.
        disc(g, 0.68, 0.1, 0.085)
        paint(g, pal.gold, pal.ink, 0.024)
        g.beginPath()
        g.arc(0.68, 0.1, 0.165, 0.1, Math.PI - 0.1)
        g.quadraticCurveTo(0.68, 0.262, 0.68 + 0.165 * Math.cos(0.1), 0.1 + 0.165 * Math.sin(0.1))
        paint(g, pal.gold, pal.ink, 0.024)
      },
    },
    {
      w: 2, h: 1, max: 1, bare: true,
      draw(g, pal) {
        // Something for the journey: bread, a leg of beef, onions, a jar.
        line(g, pal.ink, 0.07, [1, 0.62], [1, 0.92])
        line(g, pal.ink, 0.05, [0.76, 0.95], [1.24, 0.95])
        round(g, 0.16, 0.54, 1.68, 0.1, 0.04)
        paint(g, pal.gold, pal.ink, 0.03)
        for (let i = 0; i < 4; i++) { oval(g, 0.34 + i * 0.17, 0.42, 0.07, 0.115); paint(g, i % 2 ? pal.pale : pal.white, pal.ink, 0.026) }
        for (let i = 0; i < 3; i++) { disc(g, 0.42 + i * 0.17, 0.23, 0.08); paint(g, pal.pale, pal.ink, 0.024); line(g, pal.ink, 0.014, [0.38 + i * 0.17, 0.2], [0.46 + i * 0.17, 0.26]) }
        for (const [ink, w] of [[pal.ink, 0.09], [pal.white, 0.045]] as const) line(g, ink, w, [1.16, 0.34], [1.08, 0.12])
        curve(g, [[1.02, 0.52], [1.0, 0.36], [1.16, 0.28], [1.36, 0.36], [1.42, 0.52]], true)
        paint(g, pal.red, pal.ink, 0.028)
        const jar: Pt[] = [[1.54, 0.53], [1.5, 0.34], [1.6, 0.24], [1.58, 0.12], [1.74, 0.12], [1.72, 0.24], [1.82, 0.34], [1.78, 0.53]]
        curve(g, jar, true)
        paint(g, pal.green)
        line(g, pal.gold, 0.04, [1.52, 0.38], [1.8, 0.38])
        curve(g, jar, true)
        paint(g, null, pal.ink, 0.028)
      },
    },
    {
      w: 2, h: 2, max: 1, bare: true,
      draw(g, pal) {
        // A harper, who is blind, and has one song, and it is about not worrying.
        line(g, pal.ink, 0.035, [0.06, 1.87], [1.94, 1.87])
        const harp = even([[1.06, 1.73], [1.28, 1.735], [1.5, 1.63], [1.67, 1.38], [1.75, 1.02], [1.74, 0.66], [1.66, 0.34]])
        const thick = (f: number) => 0.09 + 0.12 * (1 - smooth(ramp01(f, 0.12, 0.52)))
        taper(g, harp, thick, 26, true)
        paint(g, pal.gold, pal.ink, 0.032)
        g.save()
        g.clip()
        rect(g, 0.9, 1.3, 0.62, 0.7, pal.red)
        line(g, pal.ink, 0.026, [1.52, 1.3], [1.52, 1.9])
        g.restore()
        for (let i = 0; i < 7; i++) { const [a, b] = [harp(0.965 - i * 0.055), harp(0.07 + i * 0.052)]; line(g, pal.ink, 0.013, a, [b[0] - 0.01, b[1] - 0.09]) }
        // He sits on his heels, and has done well out of it.
        figure(g, { h: 2.3, skin: pal.skin, ink: pal.ink, lw: 0.026, stout: 1.05, collar: [pal.green, pal.white, pal.green] }, {
          hip: [0.58, 1.6], lean: 0.07, square: 0.72, hands: [[1.2, 1.16], [1.37, 0.76]], open: [-0.35, -0.3], elbows: [1, 1],
        }, (up, head, r) => {
          for (const v of [-0.105, -0.062]) { curve(g, [up(0.064, v - 0.012), up(0.035, v + 0.006), up(0.004, v)]); paint(g, null, pal.ink, 0.007) }
          frame(g, ...head, 0, () => {
            curve(g, FACE, true)
            paint(g, pal.skin, pal.ink, 0.15)
            curve(g, [[0.2, -0.14], [0.46, -0.02], [0.72, -0.14]])
            paint(g, null, pal.ink, 0.1)
            line(g, pal.ink, 0.08, [0.68, 0.49], [0.93, 0.47])
            oval(g, -0.16, 0.06, 0.13, 0.21, 0.15)
            paint(g, null, pal.ink, 0.08)
          }, r)
        })
        curve(g, [[0.42, 1.42], [0.31, 1.6], [0.29, 1.78], [0.38, 1.85], [0.7, 1.855], [1.02, 1.85], [1.13, 1.77], [1.09, 1.64], [0.92, 1.53], [0.76, 1.42], [0.6, 1.45]], true)
        paint(g, pal.white, pal.ink, 0.032)
        curve(g, [[1.0, 1.66], [0.84, 1.7], [0.7, 1.77], [0.66, 1.845]])
        paint(g, null, pal.ink, 0.02)
        // The sole of a foot, out from under the other knee.
        curve(g, [[0.64, 1.85], [0.6, 1.79], [0.45, 1.775], [0.28, 1.77], [0.21, 1.8], [0.24, 1.85]], true)
        paint(g, pal.skin, pal.ink, 0.024)
        for (const x of [0.255, 0.295, 0.335]) line(g, pal.ink, 0.013, [x, 1.785], [x - 0.012, 1.82])
      },
    },
    {
      w: 1, h: 2, max: 1, bare: true,
      draw(g, pal) {
        // A pillar, which is a bundle of reeds and has forgotten.
        rect(g, 0.1, 0.06, 0.8, 0.13, pal.gold, pal.ink, 0.028)
        curve(g, [[0.36, 0.74], [0.3, 0.5], [0.1, 0.24], [0.9, 0.24], [0.7, 0.5], [0.64, 0.74]], true)
        paint(g, pal.green, pal.ink, 0.032)
        for (let i = -2; i < 3; i++) line(g, pal.white, 0.03, [0.5 + i * 0.05, 0.7], [0.5 + i * 0.13, 0.3])
        const shaft: Pt[] = [[0.34, 0.74], [0.66, 0.74], [0.7, 1.74], [0.3, 1.74]]
        poly(g, shaft)
        paint(g, pal.white)
        for (let i = 0; i < 5; i++) line(g, [pal.red, pal.gold, pal.green, pal.gold, pal.red][i], 0.045, [0.35, 0.79 + i * 0.055], [0.65, 0.79 + i * 0.055])
        poly(g, shaft)
        paint(g, null, pal.ink, 0.032)
        for (const x of [0.43, 0.57]) line(g, pal.ink, 0.014, [x, 1.1], [x, 1.72])
        round(g, 0.16, 1.74, 0.68, 0.17, 0.05)
        paint(g, pal.gold, pal.ink, 0.03)
      },
    },
  ],
}
