import { H, W } from '../atlas'
import { clouds, contraption, curve, disc, elbow, ends, even, exitOf, flat, frame, kick, line, oval, paint, Path, poly, ramp01, rect, round, row, runMarks, runOf, runPath, sliver, smooth, TAU, wobble, type G, type Live, type Pal, type Pt, type Realm, type Rng } from '../kit'
import { person, posed, taper } from '../figures'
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
/** A line of writing, near enough; or a sign that is one of `only`. */
function glyph(g: G, pal: Pal, rng: Rng, x: number, y: number, s: number, only?: number[]): void {
  const ink = rng.pick([pal.ink, pal.red, pal.green, pal.ink])
  frame(g, x, y, 0, () => {
    switch (only ? rng.pick(only) : rng.int(0, 9)) {
      case 0: return eye(g, pal, 0, 0, 0.8)
      case 1: {
        // Water.
        for (const d of [-0.16, 0, 0.16]) line(g, ink, 0.05, ...Array.from({ length: 9 }, (_, i) => [-0.4 + i * 0.1, d + (i % 2 ? -0.06 : 0.06)] as Pt))
        return
      }
      case 2: {
        // A bird.
        curve(g, [[-0.3, -0.2], [-0.16, -0.32], [-0.02, -0.18], [0.2, 0], [0.42, 0.2], [0.06, 0.16], [-0.12, 0]], true)
        paint(g, ink)
        poly(g, [[-0.27, -0.27], [-0.42, -0.19], [-0.26, -0.17]])
        paint(g, ink)
        line(g, ink, 0.045, [0, 0.14], [0, 0.36], [-0.12, 0.36])
        line(g, ink, 0.045, [0.15, 0.14], [0.15, 0.36], [0.07, 0.36])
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
        line(g, ink, 0.05, [0, 0.4], [0, -0.1])
        curve(g, [[0, 0.02], [-0.12, -0.2], [0, -0.4], [0.1, -0.2]], true)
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
        // A snake.
        curve(g, [[-0.4, 0.1], [-0.22, -0.04], [-0.05, 0.1], [0.12, -0.04], [0.26, 0.04], [0.34, -0.16], [0.44, -0.12]])
        paint(g, null, ink, 0.06)
        return
      }
      default: {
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
    person(g, { h: 0.86, skin: pal.skin, limb: 0.055, trunk: 0.13, head: 0.07 }, { hip: [0, 0.945], hands: [[d * 0.23, 0.62], [d * 0.12, 0.85]], feet: [[d * 0.13, 1.36], [-d * 0.09, 1.36]], face: d }, (_n, h, r) => {
      poly(g, [[-d * 0.085, 0.885], [d * 0.075, 0.885], [d * 0.155, 1.135], [-d * 0.11, 1.12]])
      paint(g, pal.gold, pal.ink, 0.022)
      // The head of a jackal: the ears, the brow, the nose.
      frame(g, h[0], h[1], 0, () => poly(g, [[-1.05, 0.4], [-1, -0.3], [-0.85, -2.2], [-0.2, -0.95], [0.35, -2.3], [0.65, -0.7], [2.3, 0], [2.3, 0.4], [0.6, 0.95], [-0.6, 0.95]]), d * r, r)
      paint(g, pal.ink)
    })
    line(g, pal.ink, 0.03, [d * 0.23, 0.68], [d * 0.25, 0.38])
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
    line(g, pal.ink, 0.045, [-0.1, 1.42], [4.1, 1.42])
    pylon(g, pal, 0.02, 1)
    pylon(g, pal, 3.98, -1)
    for (const [a, b] of [[-0.465, 0.56], [3.44, 4.465]]) rect(g, a, 0.21, b - a, 0.1, pal.gold, pal.ink, 0.03)
  },
})
/** `age` seconds after its ball came aboard, or before it if that is less than none. */
function boat(g: G, pal: Pal, x: number, clock: number, age: number): void {
  const y = 0.62 + Math.sin(clock * Math.PI) * 0.02
  frame(g, x, y, 0, () => {
    const man = (at: number, hands: [Pt, Pt], stand: number, lean: number) => person(g, { h: 0.86, skin: pal.skin, limb: 0.055, trunk: 0.13, cloth: pal.white, head: 0.07 }, { hip: [at, -0.02 - stand], hands, feet: [[at + 0.1, 0.16], [at - 0.06, 0.16]], farBend: at === 0 ? -1 : 1, lean }, (_n, h, r) => {
      disc(g, h[0] - r * 0.2, h[1] - r * 0.15, r * 1.12)
      paint(g, pal.ink)
      oval(g, h[0] + r * 0.4, h[1] + r * 0.18, r * 0.55, r * 0.62)
      paint(g, pal.skin)
    })
    // The two who row: back through the water, and forward over it.
    for (const [i, at] of [-0.52, 0.5].entries()) {
      const a = clock * TAU - (i ? 0 : 0.3)
      const p = Math.sin(a)
      const grip: Pt = [at + 0.2 + p * 0.09, -0.2 - 0.26 * smooth(Math.max(0, Math.cos(a)))]
      const u = (0.1 + p * 0.21) / 0.76
      const v = Math.sqrt(1 - u * u)
      const along = (d: number): Pt => [grip[0] + u * d, grip[1] + v * d]
      line(g, pal.ink, 0.045, along(-0.33), along(0.74))
      line(g, pal.gold, 0.02, along(-0.33), along(0.74))
      oval(g, ...along(0.84), 0.055, 0.14, -Math.asin(u))
      paint(g, pal.gold, pal.ink, 0.022)
      man(at, [grip, along(-0.14)], 0.06, 0.1 + p * 0.14)
    }
    // And one in the middle. His hands go to meet it, his knees take it, and he sends it off with the two of them.
    const off = (ASHORE - ABOARD) / DRIFT
    const w = smooth(ramp01(age, -0.34, -0.06)) - smooth(ramp01(age, off + 0.08, off + 0.38))
    const lift = 0.03 * kick(age + 0.2, 0.14, 0.2) + 0.08 * kick(age - off, 0.08, 0.38)
    const hold = -0.44 + (0.5 - y) * w - lift
    const knees = 0.03 * kick(age, 0.09, 0.45) + 0.035 * kick(age - off + 0.3, 0.2, 0.36) - 0.045 * kick(age - off + 0.03, 0.1, 0.4)
    man(0, [[0.14, hold], [-0.14, hold]], 0.02 - knees, 0.06)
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

const SPINE: Pt[] = [[2.12, -0.98], [2.4, -0.74], [2.74, -0.24], [3.02, 0.32], [3.24, 0.72], [3.5, 0.92], [3.78, 0.86]]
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
    const tail: Pt[] = [[2.6, 1.17], [3.1, 1.16], [3.5, 1.23], [3.78, 1.17 - flick * 0.28], [3.98, 1.07 - flick * 0.43], [4.035 - flick * 0.13, 0.89 - flick * 0.54 + lash]]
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
    curve(g, [[1.4, 0.3], [1.36, 0.8], [1.35, 1.18], [1.22, 1.26], [1.2, 1.34], [1.4, 1.35], [1.54, 1.34], [1.55, 1.16], [1.58, 0.8], [1.76, 0.4]], true)
    paint(g, coat, pal.ink, 0.034)
    for (const q of [1.26, 1.33]) line(g, pal.ink, 0.018, [q, 1.29], [q - 0.01, 1.34])
    curve(g, [[1.28, 0.3], [1.12, -0.12], [1.22, -0.56], [1.4, -0.86], [1.82, -0.86], [2.06, -0.66], [2.46, -0.3 + give], [2.8, 0.24], [3.02, 0.84], [2.98, 1.24], [2.76, 1.38], [2.1, 1.38], [2.0, 1.3], [2.26, 1.22], [2.0, 0.86], [1.7, 0.7], [1.42, 0.74]], true)
    paint(g, coat, pal.ink, 0.038)
    // Haunch, ribs and stripes.
    curve(g, [[2.085, 0.9], [2.1, 0.74], [2.26, 0.58], [2.56, 0.58]])
    paint(g, null, pal.ink, 0.028)
    for (const [a, b] of [[[2.2, -0.42], [2.02, -0.06]], [[2.44, -0.2], [2.2, 0.2]], [[2.64, 0.06], [2.42, 0.42]], [[2.8, 0.36], [2.62, 0.66]], [[2.92, 0.7], [2.72, 0.92]], [[1.2, -0.3], [1.42, -0.22]], [[1.16, -0.06], [1.42, 0.04]]] as [Pt, Pt][]) line(g, pal.skin, 0.05, a, b)
    // The paw.
    const at: Pt = [1.02 - swat * 0.34, 1.23 - swat * 1.035]
    const hip: Pt = [1.34, 0.3]
    // Its elbow is at the back, up or down, and the shoulder of it is all one with the rest.
    const knee = elbow(hip, at, 0.56, 0.58, -1)
    const wrist: Pt = [at[0] + swat * 0.038, at[1] + swat * 0.068]
    line(g, pal.ink, 0.27, hip, knee, wrist)
    line(g, coat, 0.2, hip, knee, wrist)
    disc(g, hip[0] + 0.05, hip[1] - 0.04, 0.155)
    paint(g, coat)
    frame(g, at[0] - 0.05, at[1] + 0.02 - swat * 0.02, swat * 0.35, () => {
      oval(g, 0, 0, 0.17, 0.1)
      paint(g, coat, pal.ink, 0.034)
      for (const q of [-0.09, -0.025]) line(g, pal.ink, 0.018, [q, 0.016], [q - 0.02, 0.09])
    })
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
    curve(g, [[1.18, -0.52], [1.46, -0.4], [1.84, -0.46], [2.04, -0.66]])
    paint(g, null, pal.ink, 0.17)
    paint(g, null, pal.green, 0.115)
    g.save()
    g.setLineDash([0.05, 0.07])
    paint(g, null, pal.gold, 0.05)
    g.restore()
  },
})

/** A hand at the end of one of the sun's rays, held out at `lie`. */
function ray(g: G, pal: Pal, from: Pt, to: Pt, lie: number): void {
  const a = Math.atan2(to[1] - from[1], to[0] - from[0])
  const [u, v] = [Math.cos(a), Math.sin(a)]
  poly(g, [[from[0] - v * 0.012, from[1] + u * 0.012], [to[0] - v * 0.034, to[1] + u * 0.034], [to[0] + v * 0.034, to[1] - u * 0.034], [from[0] + v * 0.012, from[1] - u * 0.012]])
  paint(g, pal.gold, pal.ink, 0.016)
  frame(g, to[0], to[1], lie, () => {
    g.scale(1.25, Math.cos(lie) < -0.1 ? -1.35 : 1.35)
    curve(g, [[-0.05, 0.05], [-0.03, -0.03], [0.02, -0.07], [0.045, -0.13], [0.09, -0.12], [0.085, -0.045], [0.18, -0.035], [0.3, -0.04], [0.32, 0.01], [0.14, 0.06], [0.04, 0.08]], true)
    paint(g, pal.pale, pal.ink, 0.02)
    for (const y of [-0.012, 0.016]) line(g, pal.ink, 0.01, [0.18, y], [0.31, y - 0.004])
  })
}
/** The crocodile's upper jaw, shut at 0. It is thrown open with the ball on the end of it. */
const GAPE = 1.24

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
    // As many as go into it, clear of the caps; and round a bend, two fewer on the inside, and longer ones on the outside.
    const cells = run.cells.map((c) => [c.half ? 0.5 : c.in === c.out ? 1 : Math.PI / 4, c.in === c.out || c.half ? 0 : (c.out - c.in + 4) % 4 === 1 ? 1 : -1])
    const len = cells.reduce((sum, [n]) => sum + n, 0)
    const [from, to] = [run.head === 'stand' ? 0.13 : 0, len - (run.tail === 'stand' ? 0.13 : 0)]
    const n = Math.max(1, Math.round((to - from) / 0.2))
    const gap = (to - from) / n
    const laid = { [-1]: 0, [1]: 0 }
    // Which cell one of them is in, and how far into it.
    const place = (i: number): Pt => {
      let [q, at] = [0, from + (i + 0.5) * gap]
      while (q < cells.length && at > cells[q][0]) at -= cells[q++][0]
      return [q, at]
    }
    runMarks(run, gap, (x, y, a, i) => {
      if (i >= n) return
      const [q, at] = place(i)
      for (const d of [-1, 1] as const) {
        const bend = cells[q][1] * d
        if (bend > 0 && (i + 2 >= n || place(i + 2)[0] > q)) continue
        const w = bend < 0 ? 0.2 : 0.16
        // On the inside of a bend they are as far apart as anywhere, and so get round it sooner.
        frame(g, x - Math.sin(a) * d * 0.5, y + Math.cos(a) * d * 0.5, a + (bend > 0 ? d * at * (1 / 0.245 - 2) : 0), () => rect(g, -w / 2, d * -0.245 - 0.035, w, 0.07, [pal.red, pal.green, pal.gold][laid[d]++ % 3]))
      }
    }, from + gap / 2)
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
          const x = px - 0.425
          // Three legs in profile. The middle foot plants while the other two come forward.
          for (const i of [-1, 0, 1]) {
            const a = px / 0.25 * TAU + i * Math.PI
            const lift = Math.max(0, Math.cos(a)) ** 2 * 0.046
            const foot = x - 0.065 + i * 0.155 + Math.sin(a) * 0.04
            line(g, pal.ink, 0.03, [x - 0.05 + i * 0.09, 0.07], [foot + 0.032, 0.135 - lift], [foot, 0.2 - lift])
          }
          oval(g, x - 0.05, -0.015, 0.2, 0.135, -0.18)
          paint(g, pal.green, pal.ink, 0.03)
          line(g, pal.ink, 0.022, [x - 0.24, -0.02], [x + 0.1, -0.07])
          line(g, pal.gold, 0.02, [x - 0.18, -0.08], [x + 0.06, -0.11])
          for (const d of [-1, 1]) line(g, pal.ink, 0.03, [x + 0.14, 0], [x + 0.24, d * 0.095])
          disc(g, x + 0.13, 0, 0.08)
          paint(g, pal.gold, pal.ink, 0.028)
          disc(g, x + 0.15, -0.015, 0.021)
          paint(g, pal.ink)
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
          const up = 0.18 + dip
          const take = i ? 0 : kick(0.28 - l.until(at), 0.16, 0.28)
          const she = i % 2 === 1
          const skin = she ? pal.pale : pal.skin
          person(g, { h: she ? 1.12 : 1.2, skin, limb: 0.07, trunk: 0.17 }, {
            hip: [i - 0.02, she ? 0.89 + Math.max(0, dip) * 0.4 : 0.94 + dip * 0.6], lean: last ? 0 : -0.14 * pass, hands: [[i + 0.17 + 0.08 * pass, up], [i - 0.17, up + 0.07 * take]], feet: [[i + (she ? 0.1 : 0.17), 1.46], [i - (she ? 0.08 : 0.17), 1.46]], farBend: -1,
          }, (neck, h, r) => {
            // Her dress, his kilt; both the same wig and the same collar.
            if (she) poly(g, [[neck[0] - 0.1, neck[1] + 0.06], [neck[0] + 0.1, neck[1] + 0.06], [i + 0.11, 0.9], [i + 0.17, 1.38], [i - 0.13, 1.38], [i - 0.13, 0.9]])
            else poly(g, [[i - 0.13, 0.86], [i + 0.11, 0.86], [i + 0.24, 1.16], [i - 0.16, 1.14]])
            paint(g, pal.white, pal.ink, 0.022)
            if (!she) line(g, pal.red, 0.05, [i - 0.13, 0.88], [i + 0.11, 0.88])
            curve(g, [[h[0] + r * 0.5, h[1] - r], [h[0] - r * 0.6, h[1] - r * 1.1], [h[0] - r * 1.5, h[1]], [h[0] - r * 1.3, h[1] + r * 2.3], [h[0] - r * 0.3, h[1] + r * 2.1], [h[0] + r * 0.05, h[1] - r * 0.1]], true)
            paint(g, pal.ink)
            line(g, pal.gold, 0.03, [h[0] - r * 1.2, h[1] - r * 0.4], [h[0] + r * 0.7, h[1] - r * 0.6])
            oval(g, h[0] + r * 0.45, h[1], r * 0.26, r * 0.14)
            paint(g, pal.ink)
            line(g, pal.green, 0.05, [neck[0] - 0.1, neck[1] + 0.05], [neck[0] + 0.1, neck[1] + 0.05])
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
        rect(g, -0.42, top, 0.84, n - 0.2, pal.ground)
        // The beam it hangs from, and what the posts stand on.
        for (const y of [0.535 - n, 0.42]) { rect(g, -0.5, y, 1, 0.07, pal.gold, pal.ink, 0.026); for (const x of [-0.24, 0, 0.24]) rect(g, x - 0.05, y + 0.02, 0.1, 0.03, pal.red) }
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
          curve(g, [[-0.235, y + 0.1], [-0.16, y + 0.28], [0.16, y + 0.28], [0.235, y + 0.1]], true)
          paint(g, pal.gold, pal.ink, 0.03)
          for (let i = -2; i < 3; i++) line(g, pal.ink, 0.014, [i * 0.075, y + 0.14], [i * 0.055, y + 0.26])
        })
        g.restore()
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
        p.in(0, 0.26, 0.42, 'in')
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
        const floor = l.at(1e9).x > 1 ? 1.2 : 0.62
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
              curve(g, [[-0.02, 0.54], [-0.09, 0.3], [0.02, 0.1], [0.08, 0.32]], true)
              paint(g, pal.white, pal.ink, 0.022)
              line(g, pal.ink, 0.014, [-0.01, 0.56], [0.02, 0.14])
            }
          })
        }
        rect(g, -0.4, 1.2, l.at(1e9).x + 0.365, 0.08, pal.gold, pal.ink, 0.03)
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
        for (let i = 0; i < 2; i++) { const a = Math.PI * (0.54 + i * 0.2); ray(g, pal, sun, [sun[0] + Math.cos(a) * 0.54, sun[1] + Math.sin(a) * 0.54], a + Math.sin(l.clock * 0.8 + i) * 0.07) }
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
        // The cobra on the front of it.
        cobra(g, pal.green, pal.ink, [[sun[0] - 0.09, sun[1] + 0.29], [sun[0] + 0.05, sun[1] + 0.22], [sun[0] - 0.04, sun[1] + 0.1], [sun[0] - 0.01, sun[1] - 0.06]], 1)
      },
    }),
    sledge,
    contraption<{ at: number; top: number; cx: number }>({
      name: 'the crocodile',
      weight: 2.4,
      on: ['RUR', 'RURR', 'RRUR', 'RRURR'],
      clear: (on) => (on.startsWith('RR') ? [[0, -1], [2, 0]] : [[1, 0]]),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        p.to(cx - 0.12, 0)
        const at = p.t
        // It is on the end of a nose, and then the mouth opens.
        p.along((f) => { const a = Math.PI + 0.12 + GAPE * f * f; return [cx + 0.6 + Math.cos(a) * 0.72, 0.09 + Math.sin(a) * 0.72] }, 0.2, 10)
        p.hop(cx + 0.42, -1, 0.24, 0.16)
        const top = p.t
        p.to(...exitOf(on))
        return { path: p, s: { at, top, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const k = l.since(s.at)
        const open = k < 0.2 ? (k / 0.2) ** 2 : k < 0.5 ? 1 : 1 - smooth(ramp01(k, 0.5, 0.92)) + wobble(Math.max(0, k - 0.9), 0.4, 2) * 0.06
        const ex = l.at(1e9).x
        if (s.cx) rect(g, -0.465, 0.21, s.cx - 0.085, 0.08, pal.gold, pal.ink, 0.024)
        if (ex > s.cx + 1) rect(g, s.cx + 0.34, -0.79, ex - s.cx - 0.375, 0.08, pal.gold, pal.ink, 0.024)
        frame(g, s.cx, 0, 0, () => {
          line(g, pal.ink, 0.03, [-0.1, 0.475], [1.42, 0.475])
          // Tail first, all of it green and none of it in a hurry.
          for (const [x, y] of [[0.72, 0.28], [1.08, 0.26]] as const) {
            curve(g, [[x - 0.08, y], [x + 0.1, y], [x + 0.07, 0.38], [x + 0.05, 0.46], [x - 0.17, 0.46], [x - 0.16, 0.42], [x - 0.06, 0.39]], true)
            paint(g, pal.green, pal.ink, 0.024)
            for (const q of [-0.11, -0.06]) line(g, pal.ink, 0.014, [x + q, 0.415], [x + q - 0.015, 0.455])
          }
          const back = even([[0.52, 0.2], [0.74, 0.13], [0.98, 0.14], [1.2, 0.25], [1.38, 0.2], [1.43, 0.0], [1.35, -0.17]])
          taper(g, back, (f) => 0.16 + 0.25 * Math.sin(Math.min(1, f * 2.4) * Math.PI * 0.62) - 0.37 * smooth(ramp01(f, 0.4, 1)), 26, true)
          paint(g, pal.green, pal.ink, 0.032)
          for (let i = 0; i < 5; i++) {
            const f = 0.13 + i * 0.088
            const [[x0, y0], [x1, y1]] = [back(f - 0.01), back(f + 0.01)]
            const w = 0.08 + 0.125 * Math.sin(Math.min(1, f * 2.4) * Math.PI * 0.62) - 0.185 * smooth(ramp01(f, 0.4, 1))
            const q = 1 - i * 0.09
            frame(g, (x0 + x1) / 2, (y0 + y1) / 2, Math.atan2(y1 - y0, x1 - x0), () => { poly(g, [[-0.06 * q, -w + 0.01], [0.01, -w - 0.08 * q], [0.06 * q, -w + 0.01]]); paint(g, pal.gold, pal.ink, 0.016) })
          }
          for (let i = 0; i < 4; i++) line(g, pal.ink, 0.014, [0.74 + i * 0.13, 0.08], [0.72 + i * 0.13, 0.26])
          const jaw = (up: boolean) => {
            curve(g, up ? [[0.12, -0.1], [-0.06, -0.16], [-0.2, -0.03], [-0.62, 0.02], [-0.76, 0.0], [-0.78, 0.08], [-0.4, 0.13], [0.08, 0.12]] : [[0.1, 0.02], [-0.3, 0.06], [-0.66, 0.05], [-0.7, 0.13], [-0.3, 0.19], [0.08, 0.2]], true)
            paint(g, pal.green, pal.ink, 0.03)
            for (let i = 0; i < 6; i++) { const x = -0.64 + i * 0.11; poly(g, up ? [[x - 0.03, 0.085], [x, 0.16], [x + 0.03, 0.1]] : [[x - 0.03, 0.065], [x, Math.max(-0.01, 0.03 - i * 0.012)], [x + 0.03, 0.065]]); paint(g, pal.white, pal.ink, 0.01) }
          }
          if (open > 0.1) { const a = open * GAPE - 0.06; poly(g, [[0.62, 0.2], [0.1, 0.25], [0.6 - Math.cos(a) * 0.4, 0.2 - Math.sin(a) * 0.4]]); paint(g, pal.red) }
          frame(g, 0.6, 0.18, 0, () => jaw(false))
          frame(g, 0.6, 0.18, open * GAPE, () => {
            jaw(true)
            disc(g, -0.03, -0.09, 0.055)
            paint(g, pal.white, pal.ink, 0.018)
            disc(g, -0.045, -0.09, 0.024)
            paint(g, pal.ink)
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
          const f = Math.max(0, 1 - (k / 0.32) ** 2)
          const squat = kick(k - 0.32, 0.05, 0.22) + kick(k + 0.42, 0.08, 0.11)
          frame(g, x, 0.21 - f * 0.74, 0, () => frame(g, 0, -0.12, (k > -0.32 && k < 0.32 ? smooth((k + 0.32) / 0.64) : 0) * TAU, () => {
            if (i % 2) {
              // A reel.
              poly(g, [[-0.095, 0.12], [-0.095, 0.075], [-0.04, 0.03], [-0.04, -0.03], [-0.095, -0.075], [-0.095, -0.12], [0.095, -0.12], [0.095, -0.075], [0.04, -0.03], [0.04, 0.03], [0.095, 0.075], [0.095, 0.12]])
              paint(g, pal.red, pal.ink, 0.026)
            } else {
              curve(g, [[-0.1, 0.12], [-0.07, -0.02], [-0.035, -0.14], [0, -0.19], [0.035, -0.14], [0.07, -0.02], [0.1, 0.12]], true)
              paint(g, pal.green, pal.ink, 0.026)
              line(g, pal.gold, 0.024, [-0.07, 0.04], [0.07, 0.04])
            }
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
        disc(g, 1.45, 0.5, 0.26)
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
        // The cat, who is in charge.
        curve(g, [[0.24, 1.72], [0.04, 1.5], [0.14, 1.2], [0.06, 1.0]])
        paint(g, null, pal.ink, 0.075)
        paint(g, null, pal.pale, 0.04)
        curve(g, [[0.23, 1.81], [0.2, 1.3], [0.34, 0.86], [0.46, 0.62], [0.6, 0.72], [0.66, 1.1], [0.64, 1.81]])
        g.closePath()
        paint(g, pal.pale, pal.ink, 0.035)
        line(g, pal.ink, 0.022, [0.46, 1.3], [0.45, 1.7])
        for (const x of [0.36, 0.55]) { oval(g, x, 1.765, 0.09, 0.05); paint(g, pal.pale, pal.ink, 0.028); for (const q of [-0.03, 0.02]) line(g, pal.ink, 0.014, [x + q, 1.75], [x + q, 1.8]) }
        curve(g, [[0.3, 0.6], [0.28, 0.26], [0.42, 0.42], [0.56, 0.42], [0.7, 0.26], [0.7, 0.58], [0.5, 0.74]], true)
        paint(g, pal.pale, pal.ink, 0.035)
        for (const x of [0.42, 0.58]) { oval(g, x, 0.52, 0.04, 0.025); paint(g, pal.ink) }
        oval(g, 0.5, 0.605, 0.03, 0.02)
        paint(g, pal.ink)
        curve(g, [[0.385, 0.77], [0.5, 0.81], [0.615, 0.77]])
        paint(g, null, pal.ink, 0.1)
        paint(g, null, pal.green, 0.06)
        for (let i = 0; i < 5; i++) line(g, pal.ink, 0.02, [0.325 - Math.min(i, 2) * 0.04, 1.0 + i * 0.13], [0.42 - Math.min(i, 2) * 0.03, 1.04 + i * 0.13])
        line(g, pal.ink, 0.04, [0.05, 1.83], [0.95, 1.83])
      },
    },
    { w: 2, h: 1, max: 1, bare: true, draw: (g, pal) => eye(g, pal, 1, 0.5, 1.15) },
    {
      w: 3, h: 1, max: 1, bare: true,
      draw(g, pal, rng) {
        for (let i = 0; i < 6; i++) glyph(g, pal, rng, 0.3 + i * 0.48, 0.5, 0.52)
        line(g, pal.ink, 0.025, [0.05, 0.16], [2.95, 0.16])
        line(g, pal.ink, 0.025, [0.05, 0.84], [2.95, 0.84])
      },
    },
    {
      w: 1, h: 3, max: 1, bare: true,
      draw(g, pal, rng) {
        rect(g, 0.16, 0.08, 0.68, 2.84, pal.white, pal.ink, 0.03)
        for (let i = 0; i < 5; i++) glyph(g, pal, rng, 0.5, 0.4 + i * 0.55, 0.58)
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
        curve(g, [[0.4, 0.95], [0.28, 0.96], [0.2, 1.24], [0.24, 1.6]])
        paint(g, null, pal.ink, 0.085)
        curve(g, [[0.36, 1.0], [0.36, 0.8], [0.56, 0.7], [0.9, 0.74], [1.14, 0.66], [1.24, 0.42], [1.42, 0.38], [1.44, 0.6], [1.42, 0.86], [1.74, 0.93], [1.76, 1.0]], true)
        paint(g, pal.ink)
        poly(g, [[1.2, 0.44], [1.16, 0.06], [1.27, 0.3], [1.36, 0.04], [1.42, 0.32], [1.78, 0.44], [1.8, 0.51], [1.42, 0.56]])
        paint(g, pal.ink)
        curve(g, [[1.17, 0.66], [1.3, 0.72], [1.44, 0.66]])
        paint(g, null, pal.red, 0.07)
        line(g, pal.red, 0.03, [1.3, 0.72], [1.24, 0.98])
        disc(g, 1.41, 0.41, 0.022)
        paint(g, pal.gold)
      },
    },
    {
      w: 2, h: 1, max: 1, bare: true,
      draw(g, pal) {
        // Geese: one of them looking where it is going.
        line(g, pal.ink, 0.03, [0.04, 0.93], [1.96, 0.93])
        for (const [x, down] of [[0.45, 1], [1.47, 0]] as const) frame(g, x, 0.57, 0, () => {
          for (const d of [-0.06, 0.1]) line(g, pal.red, 0.04, [d, 0.16], [d + 0.02, 0.41], [d + 0.13, 0.41])
          const neck: Pt[] = down ? [[0.2, -0.06], [0.35, 0.0], [0.38, 0.14], [0.42, 0.25]] : [[0.2, -0.06], [0.32, -0.2], [0.29, -0.34], [0.36, -0.4]]
          curve(g, neck)
          paint(g, null, pal.ink, 0.15)
          paint(g, null, pal.skin, 0.1)
          curve(g, [[-0.48, -0.1], [-0.2, -0.17], [0.1, -0.16], [0.28, -0.04], [0.16, 0.14], [-0.14, 0.18], [-0.32, 0.06]], true)
          paint(g, pal.white, pal.ink, 0.03)
          curve(g, [[-0.42, -0.08], [-0.16, -0.12], [0.08, -0.08], [0.0, 0.06], [-0.2, 0.06]], true)
          paint(g, pal.green, pal.ink, 0.022)
          for (let i = 0; i < 3; i++) line(g, pal.ink, 0.02, [-0.26 + i * 0.1, -0.09], [-0.24 + i * 0.1, 0.04])
          const [hx, hy] = neck[3]
          const a = down ? 0.7 : 0.05
          frame(g, hx, hy, a, () => {
            poly(g, [[0.06, -0.05], [0.24, 0.02], [0.06, 0.05]])
            paint(g, pal.red, pal.ink, 0.02)
            oval(g, 0, 0, 0.1, 0.075)
            paint(g, pal.skin, pal.ink, 0.025)
            disc(g, 0.03, -0.02, 0.018)
            paint(g, pal.white)
          })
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
        const nx = rng.pick([0.62, 1.16])
        curve(g, [[nx - 0.24, 1.02], [nx, 1.2], [nx + 0.24, 1.02]])
        g.closePath()
        paint(g, pal.gold, pal.ink, 0.028)
        curve(g, [[nx - 0.26, 0.9], [nx - 0.02, 0.86], [nx + 0.12, 0.74], [nx + 0.26, 0.78], [nx + 0.18, 0.86], [nx + 0.16, 1.0], [nx - 0.1, 1.04]], true)
        paint(g, pal.red, pal.ink, 0.028)
        disc(g, nx + 0.15, 0.8, 0.016)
        paint(g, pal.white)
      },
    },
    {
      w: 1, h: 2, max: 1, bare: true,
      draw(g, pal) {
        // The ibis, who writes it all down.
        g.translate(0, 0.09)
        rect(g, 0.12, 1.66, 0.76, 0.1, pal.gold, pal.ink, 0.028)
        for (const x of [0.42, 0.56]) line(g, pal.ink, 0.04, [x, 1.2], [x + 0.03, 1.42], [x - 0.01, 1.65], [x + 0.13, 1.65])
        curve(g, [[0.6, 0.98], [0.76, 0.76], [0.62, 0.56], [0.68, 0.38]])
        paint(g, null, pal.ink, 0.11)
        curve(g, [[0.04, 1.32], [0.14, 1.02], [0.4, 0.86], [0.68, 0.94], [0.68, 1.14], [0.42, 1.24], [0.2, 1.22]], true)
        paint(g, pal.white, pal.ink, 0.032)
        curve(g, [[0.02, 1.36], [0.1, 1.12], [0.26, 1.14], [0.22, 1.3]], true)
        paint(g, pal.ink)
        oval(g, 0.7, 0.34, 0.09, 0.08)
        paint(g, pal.ink)
        curve(g, [[0.76, 0.32], [0.92, 0.42], [0.94, 0.62]])
        paint(g, null, pal.ink, 0.045)
        disc(g, 0.72, 0.32, 0.018)
        paint(g, pal.gold)
        g.beginPath()
        g.arc(0.66, 0.08, 0.13, -0.15, Math.PI + 0.15)
        paint(g, null, pal.gold, 0.05)
        disc(g, 0.66, 0.06, 0.075)
        paint(g, pal.gold, pal.ink, 0.02)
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
        // A harper, who has one song and it is about not worrying.
        line(g, pal.ink, 0.035, [0.06, 1.86], [1.94, 1.86])
        curve(g, [[1.02, 1.8], [1.44, 1.7], [1.66, 1.2], [1.62, 0.36]])
        paint(g, null, pal.ink, 0.17)
        paint(g, null, pal.gold, 0.11)
        curve(g, [[0.96, 1.84], [1.02, 1.62], [1.26, 1.58], [1.44, 1.7], [1.4, 1.84]], true)
        paint(g, pal.red, pal.ink, 0.03)
        for (let i = 0; i < 6; i++) line(g, pal.ink, 0.014, [1.1 + i * 0.05, 1.62 + i * 0.012], [1.63 + (i % 2) * 0.01, 0.5 + i * 0.13])
        // Him: one knee up, and both hands in it.
        line(g, pal.skin, 0.085, [0.4, 1.8], [0.19, 1.8])
        curve(g, [[0.44, 1.42], [0.38, 1.0], [0.44, 0.8], [0.68, 0.8], [0.74, 1.0], [0.7, 1.42]], true)
        paint(g, pal.skin)
        curve(g, [[0.3, 1.84], [0.34, 1.42], [0.6, 1.34], [0.84, 1.5], [1.0, 1.84]], true)
        paint(g, pal.white, pal.ink, 0.032)
        for (const [a, b] of [[[0.96, 1.2], [1.36, 1.08]], [[1.0, 1.04], [1.45, 0.87]]] as [Pt, Pt][]) { line(g, pal.skin, 0.1, [0.62, 0.92], a, b); disc(g, ...b, 0.065); paint(g, pal.skin) }
        poly(g, [[0.44, 0.36], [0.5, 0.14], [0.62, 0.36]])
        paint(g, pal.white, pal.ink, 0.024)
        curve(g, [[0.44, 0.84], [0.35, 0.56], [0.46, 0.36], [0.64, 0.33], [0.76, 0.42], [0.77, 0.52], [0.85, 0.6], [0.77, 0.64], [0.76, 0.72], [0.64, 0.8]], true)
        paint(g, pal.skin)
        curve(g, [[0.6, 0.53], [0.67, 0.565], [0.74, 0.53]])
        paint(g, null, pal.ink, 0.026)
        line(g, pal.ink, 0.022, [0.68, 0.69], [0.75, 0.68])
        curve(g, [[0.4, 0.86], [0.56, 0.94], [0.72, 0.84]])
        paint(g, null, pal.green, 0.07)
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
