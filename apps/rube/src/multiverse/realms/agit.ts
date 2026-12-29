import { BEAT, H, W } from '../atlas'
import { contraption, curve, disc, elbow, ends, even, exitOf, fit, flat, frame, kick, line, paint, Path, poly, ramp01, rect, round, row, runMarks, runOf, runPath, said, say, sliver, smooth, TAU, V, wobble, type G, type Live, type Pal, type Pt, type Realm } from '../kit'
import { person, posed, shuttle, star } from '../figures'
import { banner } from '../small/modern'

/** A poster in two inks, for something that must be done at once. Here, it is the ball. */

const type = '900 $ "Arial Narrow", Oswald, "Roboto Condensed", Impact, "Inter Black", Inter, sans-serif'

/** The second ink on paper: where it is paper itself, on a red sheet, a darker red does for it, with a line round it. */
const second = (pal: Pal): string => (pal.red === pal.paper ? pal.mid : pal.red)
const edge = (pal: Pal): string | null => (pal.red === pal.paper ? pal.ink : null)

function lattice(g: G, pal: Pal, x: number, y0: number, y1: number, w: number, lw = 0.035): void {
  for (const d of [-1, 1]) line(g, pal.ink, lw * 1.4, [x + (d * w) / 2, y0], [x + (d * w) / 2, y1])
  const m = Math.max(1, Math.round(Math.abs(y1 - y0) / (w * 1.15)))
  for (let i = 0; i < m; i++) {
    const a = y0 + ((y1 - y0) * i) / m
    const b = y0 + ((y1 - y0) * (i + 1)) / m
    line(g, pal.ink, lw * 0.8, [x - w / 2, a], [x + w / 2, b])
    line(g, pal.ink, lw * 0.8, [x + w / 2, a], [x - w / 2, b])
    line(g, pal.ink, lw * 0.8, [x - w / 2, b], [x + w / 2, b])
  }
}

/** What a machine has for a floor: as thick as the edge of the track, and up against the plate that a track ends in. */
function floor(l: Live, x0: number, x1: number, y = 0): void {
  const a = Math.abs(x0 + 0.5) < 0.01 && !l.first ? x0 + 0.035 : x0
  const b = Math.abs(x1 - l.at(1e9).x) < 0.01 && !l.last ? x1 - 0.035 : x1
  if (b > a) rect(l.g, a, y + 0.21, b - a, 0.07, l.pal.ink)
}
/** A worker's cap, from one side (1), or the other (-1), or on the way round. */
function cap(g: G, pal: Pal, x: number, y: number, r: number, c: number): void {
  disc(g, x, y, r)
  paint(g, pal.paper, pal.ink, 0.045)
  poly(g, [[x - r * (1.05 + 0.65 * Math.max(0, -c)), y - r * 0.2], [x + r * (1.05 + 0.65 * Math.max(0, c)), y - r * 0.2], [x + r * (0.825 - 0.125 * c), y - r * (1.1 + 0.05 * c)], [x - r * (0.825 + 0.125 * c), y - r * (1.1 - 0.05 * c)]])
  paint(g, pal.ink)
}

/** Up the middle of the tower, leaning; how wide it is there; and the way down round the outside of it, from the left round the front and off to the right. */
const axis = (f: number): Pt => [1.02 + f * 0.62, 3.3 - f * 3.55]
const wide = (f: number): number => 1.22 - f * 0.92
const TURNS = 2.2
const bearing = (f: number): number => Math.PI * 0.9 - f * TURNS * TAU
function coil(f: number): Pt {
  const up = 0.06 + (1 - f) * 0.82
  const a = bearing(f)
  const [x, y] = axis(up)
  const r = wide(up)
  return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.2 - 0.2]
}
/** The ramp, from one place on it to another, cut square. The paper goes `on` over the cut, to where it is clear of the turn above. */
function ramp(g: G, pal: Pal, f0: number, f1: number, on = 0): void {
  g.save()
  g.lineCap = 'butt'
  for (const [ink, w, dy, far] of [[pal.ink, 0.13, 0.24, f1 - f0], [pal.paper, 0.045, 0.235, f1 + on - f0]] as const) {
    const n = Math.ceil(far * 132)
    line(g, ink, w, ...Array.from({ length: n + 1 }, (_, i): Pt => { const [x, y] = coil(f0 + (far * i) / n); return [x, y + dy] }))
  }
  g.restore()
}

/** The megaphone, and whatever is drawn on it, short of breath before the shout and swollen with it after. */
function horn(l: Live, hit: number, fn: () => void): void {
  const k = l.since(hit)
  const u = l.until(hit)
  const b = u < 0.24 ? 1 - 0.1 * smooth(1 - u / 0.24) : 1 + kick(k, 0.05, 0.3) * 0.14 - 0.1 * (1 - ramp01(k, 0, 0.05))
  frame(l.g, -0.42, 0, wobble(k, 0.5, 4) * 0.05, fn, b, 2 - b)
}

/* ------------------------------------------------------------------ the engine, and the press */

const FUNNEL: Pt = [3.22, -1.28]
const DOOR: Pt = [1.36, -0.32]
/** Where the blade of the shovel is, from the rail (0) round in front of the one who has it to the door (1), and how far to that side. */
const shovel = (f: number): { at: Pt; c: number } => { const c = Math.cos(f * Math.PI * 0.8); return { at: [0.65 - c * 0.67, 0.22 - 0.2 * smooth(f)], c } }
function funnel(g: G, pal: Pal): void {
  poly(g, [[FUNNEL[0] - 0.15, -0.6], [FUNNEL[0] - 0.24, FUNNEL[1]], [FUNNEL[0] + 0.24, FUNNEL[1]], [FUNNEL[0] + 0.15, -0.6]])
  paint(g, pal.ink, pal.paper, 0.035)
  rect(g, FUNNEL[0] - 0.27, FUNNEL[1] - 0.1, 0.54, 0.13, second(pal), pal.ink, 0.04)
}
/** Coal is short. It runs on these. */
const engine = contraption<{ scoop: number; fire: number; out: number }>({
  name: 'the locomotive',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(5, 1)],
  make() {
    const p = new Path().to(-0.02, 0.02)
    const scoop = p.t
    p.wait(0.1).along((f) => { const [x, y] = shovel(f ** 1.5).at; return [x, y - 0.2] }, 0.4, 20).in(DOOR[0] - 0.02, DOOR[1] + 0.02, 0.06)
    const fire = p.t
    p.hide(FUNNEL[0], FUNNEL[1] + 0.1, 0.62)
    const out = p.t
    p.in(FUNNEL[0] + 0.02, -2.12, 0.24, 'out').hop(4.2, 0, 0.66, 0.16).to(4.5, 0)
    return { path: p, s: { scoop, fire, out } }
  },
  draw(l, s) {
    const { g, pal } = l
    const paper = pal.paper
    const red = second(pal)
    const travel = l.clock * 1.75
    const roll = -travel / 0.5
    floor(l, -0.5, -0.1)
    rect(g, -0.16, 0.26, 0.06, 0.18, pal.ink)
    floor(l, 3.88, 4.5)
    // Track, going away behind it.
    rect(g, -0.4, 1.36, 4.8, 0.08, pal.ink)
    for (let i = 0; i < 10; i++) { const x = -0.6 + ((((i * 0.5 - travel) % 5) + 5) % 5); const a = Math.max(-0.4, x); rect(g, a, 1.43, Math.max(0, Math.min(x + 0.22, 4.4) - a), 0.07, edge(pal) ?? pal.red) }
    // Smoke, which comes up out of the funnel, and goes back over it in blocks.
    for (let i = 0; i < 7; i++) {
      const f = (l.clock * 0.5 + i / 7) % 1
      const r = 0.12 + f * 0.24
      const up = smooth(Math.min(1, f * 8))
      disc(g, FUNNEL[0] - 0.1 * up - f * 2.5, FUNNEL[1] + 0.06 - 0.4 * up - Math.sin(f * 2.4) * 0.62, r * (1 - Math.max(0, f - 0.82) * 5))
      paint(g, i & 1 ? paper : pal.mid, pal.ink, 0.045)
    }
    // Boiler, funnel, dome, cab.
    funnel(g, pal)
    g.beginPath()
    g.arc(2.42, -0.7, 0.24, Math.PI, 0)
    paint(g, red, pal.ink, 0.05)
    rect(g, 1.62, -0.74, 1.94, 0.98, pal.ink, paper, 0.035)
    for (const x of [2.02, 2.72]) rect(g, x, -0.74, 0.08, 0.98, paper)
    disc(g, 3.6, -0.25, 0.5)
    paint(g, red, pal.ink, 0.06)
    star(g, 3.6, -0.25, 0.14, 0.36, 5, -Math.PI / 2)
    paint(g, paper)
    rect(g, 1.0, -1.32, 0.78, 1.56, red, pal.ink, 0.05)
    poly(g, [[0.78, -1.32], [1.98, -1.32], [1.86, -1.5], [0.9, -1.5]])
    paint(g, pal.ink)
    rect(g, 1.14, -1.14, 0.48, 0.42, paper, pal.ink, 0.045)
    say(g, 'No.5', 1.39, 0.09, 0.24, type, paper, l.flip)
    // The fire, and the lid on it, which swings out of the way while there is something for it.
    const near = Math.max(1 - ramp01(l.until(s.fire), 0.04, 0.4), 1 - ramp01(l.since(s.fire), 0.02, 0.3))
    disc(g, ...DOOR, 0.21)
    paint(g, paper, pal.ink, 0.05)
    disc(g, ...DOOR, 0.13)
    paint(g, red)
    frame(g, DOOR[0] + 0.235, DOOR[1], 0, () => { disc(g, -0.235, 0, 0.235); paint(g, pal.ink) }, 1 - 1.15 * smooth(near), 1)
    // Frame, cowcatcher, wheels, and the rod that ties them.
    rect(g, 0.96, 0.24, 2.94, 0.2, pal.ink)
    poly(g, [[3.76, 0.3], [4.02, 0.3], [4.3, 1.32], [3.7, 1.32]])
    paint(g, red, pal.ink, 0.05)
    for (const x of [3.86, 3.98]) line(g, pal.ink, 0.045, [x, 0.36], [x + 0.12, 1.28])
    const hubs: [number, number][] = [[1.42, 0.5], [2.46, 0.5], [3.34, 0.34]]
    for (const [x, r] of hubs) {
      const y = 1.36 - r
      disc(g, x, y, r)
      paint(g, paper, pal.ink, 0.1)
      for (let i = 0; i < 8; i++) { const a = roll * (0.5 / r) + (i / 8) * TAU; line(g, pal.ink, 0.05, [x, y], [x - Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86]) }
      disc(g, x, y, r * 0.3)
      paint(g, red, pal.ink, 0.045)
    }
    const pin = (x: number): Pt => [x - Math.cos(roll) * 0.26, 0.86 + Math.sin(roll) * 0.26]
    const [pa, pb] = [pin(1.42), pin(2.46)]
    // The connecting rod keeps its length as the piston slides in the cylinder.
    const slide: Pt = [pb[0] + Math.sqrt(0.65 ** 2 - (pb[1] - 0.78) ** 2), 0.78]
    line(g, pal.ink, 0.14, pb, slide, [3.45, 0.78])
    line(g, pal.ink, 0.2, pa, pb)
    line(g, paper, 0.08, pa, pb)
    line(g, paper, 0.05, pb, slide, [3.45, 0.78])
    // The rod goes in at the end of it.
    rect(g, 3.0, 0.62, 0.62, 0.3, pal.ink, paper, 0.03)
    for (const q of [pa, pb]) { disc(g, ...q, 0.07); paint(g, red, pal.ink, 0.035) }
    // The stoker.
    const t = l.since(s.scoop)
    rect(g, -0.16, 0.42, 1.16, 0.12, pal.ink)
    rect(g, -0.1, 0.54, 0.94, 0.52, red, pal.ink, 0.05)
    for (const x of [0.14, 0.6]) {
      disc(g, x, 1.16, 0.2)
      paint(g, paper, pal.ink, 0.08)
      for (let i = 0; i < 2; i++) { const a = -roll * 2.5 + (i * Math.PI) / 2; const [c, q] = [Math.cos(a) * 0.17, Math.sin(a) * 0.17]; line(g, pal.ink, 0.035, [x - c, 1.16 - q], [x + c, 1.16 + q]) }
      disc(g, x, 1.16, 0.06)
      paint(g, pal.ink)
    }
    // The ball is on the blade from the rail to the door, and all of that is at the height of the waist.
    const { at: blade, c } = shovel(t < 0.5 ? ramp01(t, 0.1, 0.5) ** 1.5 : 1 - smooth(ramp01(t, 0.75, 1.6)))
    const hip: Pt = [0.65, 0.0]
    const lean = -0.32 * c
    for (const x of [0.5, 0.78]) {
      line(g, pal.ink, 0.15, hip, [x, 0.33])
      line(g, pal.ink, 0.1, [x, 0.365], [x + 0.08 * (x < hip[0] ? -1 : 1), 0.365])
    }
    const neck: Pt = [hip[0] + Math.sin(lean) * 0.46, hip[1] - Math.cos(lean) * 0.46]
    line(g, pal.red, 0.24, hip, neck)
    // Eyes on it both ways.
    cap(g, pal, neck[0] + Math.sin(lean) * 0.18, neck[1] - Math.cos(lean) * 0.18, 0.12, Math.max(-1, Math.min(1, -c * 1.6)))
    const butt: Pt = [0.65 + c * 0.26, -0.03 - c * 0.08]
    const hold: Pt = [butt[0] + (blade[0] - butt[0]) * 0.42, butt[1] + (blade[1] + 0.03 - butt[1]) * 0.42]
    line(g, pal.ink, 0.055, butt, [blade[0], blade[1] + 0.03])
    const w = 0.13 + Math.abs(c) * 0.05
    poly(g, [[blade[0] - w, blade[1]], [blade[0] + w, blade[1]], [blade[0] + w * 0.75, blade[1] + 0.07], [blade[0] - w * 0.75, blade[1] + 0.07]])
    paint(g, pal.mid, pal.ink, 0.045)
    // As he turns to face us each elbow comes into line with its wrist.
    const reach = (1 - c) / 2
    for (const [hand, side] of [[butt, -1], [hold, 1]] as const) {
      const [x, y] = elbow(neck, hand, 0.27, 0.27, side)
      line(g, pal.ink, 0.1, neck, [x * c + (neck[0] + hand[0]) * reach, y * c + (neck[1] + hand[1]) * reach], hand)
      disc(g, ...hand, 0.065)
      paint(g, pal.ink)
    }
  },
  over(l, s) {
    // It comes up from inside the funnel, as far as that goes above the boiler.
    if (l.since(s.out) > 0.08) return
    const { g, pal } = l
    g.save()
    g.beginPath()
    g.rect(2.9, -1.42, 0.7, 0.6)
    g.clip()
    funnel(g, pal)
    g.restore()
  },
})

const DRUMS = [0.72, 2.0, 3.28]
const NIPS = [1.36, 2.64]
/** The paper as it goes through: over the three drums and slack in between. */
const web = (x: number): number => 0.3 - Math.cos(((x - DRUMS[0]) / 1.28) * TAU) * 0.13
/** And at both ends it comes in, and goes out, close up under the rail. */
const paper = (x: number): number => {
  const f = Math.min(x, 4 - x) / 0.4
  if (f >= 1) return web(x)
  const t = Math.max(0, f)
  return 0.335 + (web(0.4) - 0.335) * t * t * (3 - 2 * t) - 0.2553 * (t * t * t - t * t)
}
/** It will be in every hand by morning. */
const rotary = contraption<{ at: number; nips: number[] }>({
  name: 'the rotary press',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, 1)],
  make() {
    const p = new Path().to(0.08, 0.02).to(0.4, web(0.4) - 0.24)
    const at = p.t
    p.along((f) => { const x = 0.4 + f * 3.2; return [x, web(x) - 0.24] }, 2.1, 60)
    p.to(4.5, 0)
    return { path: p, s: { at, nips: NIPS.map((x) => at + ((x - 0.4) / 3.2) * 2.1) } }
  },
  draw(l, s) {
    const { g, pal } = l
    const red = second(pal)
    const v = 3.2 / 2.1
    // Frame.
    for (const x of [0.06, 3.94]) lattice(g, pal, x, 0.25, 1.42, 0.22)
    rect(g, -0.2, 1.36, 4.4, 0.13, pal.ink)
    rect(g, 0.3, -1.3, 3.4, 0.16, pal.ink)
    for (const x of [0.36, 3.64]) rect(g, x - 0.07, -1.3, 0.14, 2.68, pal.ink)
    rect(g, 0.62, -1.24, 2.76, 0.42, red, pal.ink, 0.05)
    say(g, 'EXTRA!  BALL!  EXTRA!', 2, -1.02, fit(g, 'EXTRA!  BALL!  EXTRA!', type, 2.5, 0.34), type, pal.paper, l.flip)
    // Drums, with a page made up on each.
    for (const [i, x] of DRUMS.entries()) {
      disc(g, x, 0.86, 0.6)
      paint(g, pal.ink)
      frame(g, x, 0.86, (l.clock * v) / 0.62 + i, () => {
        for (let q = 0; q < 6; q++) frame(g, 0, 0, (q / 6) * TAU, () => { poly(g, [[0.2, -0.09], [0.5, -0.16], [0.5, 0.16], [0.2, 0.09]]); paint(g, q % 3 ? pal.paper : red) })
        disc(g, 0, 0, 0.13)
        paint(g, pal.paper, pal.ink, 0.05)
      })
    }
    // The web of paper itself, on its way, with the news on it.
    const [x0, x1] = [l.first ? -0.5 : -0.46, l.last ? 4.5 : 4.46]
    const pts: Pt[] = []
    for (let i = 0; i <= 80; i++) { const x = x0 + (i / 80) * (x1 - x0); pts.push([x, paper(x)]) }
    g.save()
    g.lineCap = 'butt'
    line(g, pal.ink, 0.13, ...pts)
    line(g, pal.paper, 0.075, ...pts)
    for (let i = 0; i < 36; i++) {
      const x = -0.6 + ((i * 0.15 + ((l.clock * v) % 5.4)) % 5.4)
      if (x < -0.46 || x > 4.41 || i % 6 === 5) continue
      line(g, i % 6 === 0 ? red : pal.ink, 0.075, [x, paper(x)], [x + 0.045, paper(x + 0.045)])
    }
    g.restore()
    floor(l, -0.5, 0.2)
    floor(l, 3.8, 4.5)
    // Ink rollers in the slack, which get up for a ball.
    for (const [i, x] of NIPS.entries()) {
      const k = l.since(s.nips[i])
      const u = l.until(s.nips[i])
      const lift = Math.max(smooth(ramp01(-u, -0.58, -0.32)), 1 - smooth(ramp01(k, 0.32, 0.6)))
      const y = web(x) - 0.4 - lift * 0.42
      rect(g, x - 0.04, -0.8, 0.08, y + 0.8, pal.ink)
      const m = 5
      for (let q = 0; q < m; q++) { const [a, b] = [-0.8 + ((y - 0.1 + 0.8) * q) / m, -0.8 + ((y - 0.1 + 0.8) * (q + 1)) / m]; line(g, pal.ink, 0.035, [x - 0.11, a], [x + 0.11, (a + b) / 2], [x - 0.11, b]) }
      disc(g, x, y, 0.31)
      paint(g, red, pal.ink, 0.07)
      frame(g, x, y, (-l.clock * v) / 0.31, () => rect(g, -0.3, -0.035, 0.6, 0.07, pal.paper))
      disc(g, x, y, 0.08)
      paint(g, pal.ink)
    }
  },
})

/* ------------------------------------------------------------------ a set for actors, with no scenery on it */

/** The way his arm goes round with it, and the way down the slide. */
const WOUND = even([[0.55, 0], [0.34, -0.2], [0.3, -0.66], [0.5, -1.06], [0.9, -1.24]])
const CHUTE = even([[3.17, -1.24], [3.56, -0.73], [3.94, -0.25], [4.16, -0.05], [4.5, 0]])
/** The one on the floor winds up like a clock and throws; the one upstairs is always there. */
const actors = contraption<{ up: number; go: number; got: number; off: number }>({
  name: 'the actors',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(5, 1)],
  make() {
    const p = new Path().to(0.55, 0)
    const up = p.t
    p.along((f) => WOUND(f ** 1.7), 0.62, 26)
    const go = p.t
    p.hop(2.24, -1.66, 0.56, 0.42)
    const got = p.t
    p.along((f) => { const a = 3.24 + 2.8 * smooth(f); return [2.72 + Math.cos(a) * 0.48, -1.62 + Math.sin(a) * 0.52] }, 0.46, 18)
    p.hop(...CHUTE(0), 0.16, 0.02)
    const off = p.t
    p.run(CHUTE, 1.6, 2.4)
    return { path: p, s: { up, go, got, off } }
  },
  draw(l, s) {
    const { g, pal } = l
    const { ink, paper } = pal
    const red = second(pal)
    // Everything on it goes round by itself, a notch for each throw, and with feeling.
    const n = l.count(s.go) + smooth(ramp01(l.since(s.go), 0, 1.3))
    // Sails, on a mast behind.
    lattice(g, pal, 3.84, -1.6, 1.36, 0.2, 0.026)
    for (let i = 0; i < 4; i++) frame(g, 3.84, -1.62, l.clock * 0.7 + (i * Math.PI) / 2, () => {
      line(g, ink, 0.045, [0, 0], [0, -0.62])
      poly(g, [[0, -0.18], [0.2, -0.18], [0.2, -0.6], [0, -0.6]])
      paint(g, i % 2 ? red : paper, ink, 0.035)
      for (const y of [-0.32, -0.46]) line(g, ink, 0.025, [0, y], [0.2, y])
    })
    disc(g, 3.84, -1.62, 0.07)
    paint(g, ink)
    // The boards, the frame, and the ladder up it.
    rect(g, -0.3, 1.38, 4.7, 0.11, ink)
    rect(g, -0.3, 1.32, 4.7, 0.07, edge(pal) ?? red)
    lattice(g, pal, 0.08, 0.28, 1.34, 0.2)
    lattice(g, pal, 1.36, 0.28, 1.34, 0.2)
    lattice(g, pal, 3.02, -1.0, 1.34, 0.17)
    for (const x of [2.04, 2.28]) line(g, ink, 0.045, [x, 1.34], [x, -1.0])
    for (let i = 0; i < 11; i++) line(g, ink, 0.035, [2.04, 1.2 - i * 0.2], [2.28, 1.2 - i * 0.2])
    // One wheel black, one red, one white, and what is painted on the black one had its vowels taken for other work.
    wheel(g, 2.26, -0.42, 0.28, n * 1.7, red, ink, paper, 6)
    wheel(g, 2.66, 0.5, 0.68, -n * 1.05, ink, paper, red, 5)
    frame(g, 2.66, 0.5, -n * 1.05, () => ['B', 'LL', 'M', 'CH', 'N'].forEach((t, i) => frame(g, 0, 0, ((i + 0.75) / 5) * TAU, () => say(g, t, 0, -0.48, 0.22, type, paper, l.flip))))
    wheel(g, 3.84, 0.85, 0.3, n * 2.4, paper, ink, red, 4)
    // Upstairs, and the way down from it.
    rect(g, 1.94, -1.05, 1.16, 0.11, ink)
    rect(g, 1.94, -1.05, 1.16, 0.035, edge(pal) ?? red)
    const under = (f: number): Pt => { const [x, y] = CHUTE(f); const [u, v] = CHUTE(Math.min(1, f + 0.02)); const [q, w] = CHUTE(Math.max(0, f - 0.02)); const d = Math.hypot(u - q, v - w); return [x - ((v - w) / d) * 0.25, y + ((u - q) / d) * 0.25] }
    // It goes off from the edge of the platform, flat, and comes in flat at the foot.
    const slide: Pt[] = [[2.9, -0.995], [3.0, -0.99], [3.07, -0.95]]
    for (let i = 10; i < 56; i++) slide.push(under(i / 56))
    slide.push([l.last ? 4.5 : 4.47, 0.25])
    g.save()
    g.lineCap = 'butt'
    line(g, ink, 0.12, ...slide)
    line(g, paper, 0.04, ...slide)
    g.restore()
    // Downstairs, where he throws from.
    floor(l, -0.5, 1.66)
    thrower(l, l.since(s.up))
    catcher(l, l.since(s.got))
  },
})
function wheel(g: G, x: number, y: number, r: number, a: number, fill: string, ink: string, hub: string, spokes: number): void {
  disc(g, x, y, r)
  paint(g, fill)
  frame(g, x, y, a, () => {
    // As far as the rim and no further, on a small one too.
    const out = r * 0.9 - 0.02
    for (let i = 0; i < spokes; i++) { const q = (i / spokes) * TAU; line(g, ink, 0.05, [Math.cos(q) * r * 0.26, Math.sin(q) * r * 0.26], [Math.cos(q) * out, Math.sin(q) * out]) }
    disc(g, 0, 0, r * 0.9)
    paint(g, null, ink, 0.03)
    disc(g, 0, 0, r * 0.24)
    paint(g, hub, r > 0.2 ? ink : null, 0.04)
  })
}
/** In overalls, like everybody. */
const overall = (l: Live, h: number) => ({ h, skin: l.pal.ink, limb: 0.1, cloth: l.pal.red, trunk: 0.27, head: 0.12 })
const capped = (l: Live, face: number) => (_: Pt, [x, y]: Pt, r: number): void => cap(l.g, l.pal, x, y, r, face)
/** He stoops for it, and it goes right round and away over his head: `t` seconds since he had it. */
function thrower(l: Live, t: number): void {
  const [hx, hy, lean, fx, fy, ax, ay] = posed(t, [
    [0, 1.0, -0.2, -0.62, 1.36, 0.2, 1.34, -0.72],
    [0.3, 0.98, -0.28, -0.42, 1.52, -0.16, 1.42, -0.62],
    [0.6, 1.12, -0.28, 0.2, 1.5, 0.2, 1.56, -0.42],
    [0.86, 1.22, -0.2, 0.68, 1.5, 0.2, 0.92, -0.62],
    [1.36, 1.08, -0.33, 0.04, 1.42, 0.2, 1.24, -0.3],
    [2, 1.0, -0.2, -0.62, 1.36, 0.2, 1.34, -0.72],
  ])
  const trunk = 1.12 * 0.33
  const neck: Pt = [hx + Math.sin(lean) * trunk, hy - Math.cos(lean) * trunk]
  let hand: Pt
  if (t < 0.62) {
    const [bx, by] = WOUND((t / 0.62) ** 1.7)
    const d = Math.hypot(neck[0] - bx, neck[1] - by) || 1
    hand = [bx + ((neck[0] - bx) / d) * 0.2, by + ((neck[1] - by) / d) * 0.2]
  } else {
    // On over the top after it, down in front, and back for the next.
    const [a, r] = posed(t, [[0.62, -2.027, 0.465], [0.82, 0.2, 0.44], [1.1, 0.95, 0.42], [1.5, 1.5, 0.44], [2, 2.007, 0.354]])
    hand = [neck[0] + Math.cos(a) * r, neck[1] + Math.sin(a) * r]
  }
  // He looks at it on the way round, then after it, and then for another.
  const face = -1 + 2 * smooth(ramp01(t, 0.36, 0.6)) - 2 * smooth(ramp01(t, 1.2, 1.5))
  person(l.g, overall(l, 1.12), { hip: [hx, hy], lean, hands: [[ax, ay], hand], feet: [[0.86, 0.2], [fx, fy]], bend: -1 }, capped(l, face))
}
/** Over his head from one side to the other, and he looks round for the next. */
function catcher(l: Live, t: number): void {
  const a = 3.24 + 2.8 * smooth(ramp01(t, 0, 0.46))
  const low = kick(Math.max(0, t - 0.36), 0.12, 0.44) * 0.16
  const ball: Pt = [2.72 + Math.cos(a) * 0.48, -1.62 + Math.sin(a) * 0.52]
  // When it has gone he lets his hands down in front of him, and comes round with them there.
  const side = t < 0.46 ? Math.cos(a) : posed(t, [[0.46, 0.97], [0.76, 0.97], [1.4, -0.995], [2, -0.995]])[0]
  const hip: Pt = [2.72 - side * 0.03, -1.5 + low * 0.4]
  const lean = side * 0.34
  const [x, y, q] = posed(t, [[0.46, 3.06, -1.714, -1.814], [0.64, 3.06, -1.5, -2.2], [0.95, 2.88, -1.45, -3.1], [1.4, 2.54, -1.46, -3.1], [1.68, 2.46, -1.5, -3.6], [2, 2.371, -1.658, -4.614]])
  const grip = (d: number): Pt => (t < 0.46 ? [ball[0] - Math.cos(a) * 0.13 + d * Math.sin(a) * 0.12, ball[1] - Math.sin(a) * 0.13 - d * Math.cos(a) * 0.12] : [x + d * Math.cos(q) * 0.12, y + d * Math.sin(q) * 0.12])
  person(l.g, overall(l, 0.92), { hip, lean, hands: [grip(-1), grip(1)], feet: [[2.5, -1.09], [2.92, -1.09 - kick(t, 0.2, 0.5) * 0.14]], face: 1, bend: 1 }, capped(l, Math.max(-1, Math.min(1, side * 1.8))))
}

/** How far down the steps it has got, and what they are doing to it. */
const [STEP, RISE, TOP] = [0.25, 0.235, 0.51]
/** How high the middle of a wheel is there: it rolls along a step, and round the corner of it, and drops. */
const rolling = (x: number): number => { let y = TOP - 0.13; for (let i = 0; i < 4; i++) y += RISE * ramp01(x, 0.36 + i * STEP, 0.52 + i * STEP) ** 4; return y }
/** Its two wheels are as far apart as they are, and what lies in it goes by them. `tip` is over the front one. */
function jolted(f: number, tip = 0): { x: number; y: number; a: number; w: number } {
  const x = -0.01 + f * 0.94
  let [lo, hi] = [x, x + 0.36]
  for (let i = 0; i < 16; i++) { const q = (lo + hi) / 2; if (Math.hypot(q - x, rolling(q) - rolling(x)) < 0.36) lo = q; else hi = q }
  const a = Math.atan2(rolling(lo) - rolling(x), lo - x) + tip
  return { x: lo - Math.cos(a) * 0.19 + Math.sin(a) * 0.34, y: rolling(lo) - Math.sin(a) * 0.19 - Math.cos(a) * 0.34, a, w: f * 9 }
}
/** Down with the ball, over at the foot of them, where it stops and nothing in it does, and up again for the next. */
function pram(l: Live, s: { on: number; off: number }): ReturnType<typeof jolted> {
  const k = l.since(s.on)
  const d = s.off - s.on
  return k < d ? jolted((k / d) ** 1.5) : jolted(1 - smooth(ramp01(k, d + 0.24, l.T - 0.05)), 0.5 * kick(k - d, 0.14, 0.32))
}

export const agit: Realm = {
  id: 'agit',
  school: 'Poster, two inks, urgent',
  names: [['Strike with', 'Forward,', 'All Power to', 'Workers of'], ['the Round Object', 'the Night Shift', 'Department of Rolling', 'the Red Wedge', 'Ball Works No. 5', 'the Gravity Bureau']],
  pals: [
    { ground: '#e9dfc8', ink: '#1a1817', red: '#c9281f', paper: '#f1e8d3', mid: '#b9ae97', deep: '#c9281f', glow: '#f1e8d3' },
    { ground: '#c42a20', ink: '#181414', red: '#f0e6d0', paper: '#f0e6d0', mid: '#8e1a14', deep: '#f0e6d0', glow: '#181414' },
    { ground: '#dcd3bf', ink: '#23211f', red: '#d9431f', paper: '#ebe3d0', mid: '#a9a393', deep: '#23211f', glow: '#d9431f' },
  ],
  ring: { fill: '#c9281f', ink: '#1a1817', lw: 0.06 },
  // Printed flat, a second pass of the same ink.
  ball: (g, b) => flat(g, b, undefined, 0, sliver('#6a8ff0')),
  ground(g, pal, rng) {
    rect(g, 0, 0, W, H, pal.ground)
    g.save()
    g.beginPath()
    g.rect(0, 0, W, H)
    g.clip()
    // One slab, one bar, one circle, all of it leaning.
    const a = rng.pick([-0.42, -0.34, 0.36])
    const s = rng.sign()
    disc(g, rng.range(1.8, W - 1.8), rng.range(1.6, H - 1.6), rng.range(1.2, 1.8))
    g.globalAlpha = 0.5
    paint(g, pal.mid)
    g.globalAlpha = 1
    frame(g, W / 2, H / 2, a, () => {
      rect(g, -8, s * 3 - (s > 0 ? 0 : 5), 16, 5, pal.mid)
      rect(g, -8, s * 2.68 - 0.1, 16, 0.2, pal.red)
      rect(g, -8, s * 2.38 - 0.03, 16, 0.06, pal.ink)
    })
    g.restore()
    for (const x of [W / 3, (W / 3) * 2]) line(g, 'rgba(60,40,20,0.14)', 0.02, [x, 0], [x, H])
    line(g, 'rgba(60,40,20,0.14)', 0.02, [0, H / 2], [W, H / 2])
  },
  track(g, pal, run) {
    g.lineCap = 'butt'
    runPath(g, run)
    paint(g, null, pal.ink, 0.62)
    paint(g, null, pal.paper, 0.5)
    // As many as there is room for, and as far from the one end as from the other.
    const len = run.cells.reduce((sum, c) => sum + (c.half ? 0.5 : c.in !== c.out ? Math.PI / 4 : 1), 0)
    const n = Math.max(0, Math.floor((len - 0.6) / 0.5))
    runMarks(run, 0.5, (x, y, a, i) => { if (i <= n) frame(g, x, y, a, () => { poly(g, [[-0.05, -0.2], [0.1, 0], [-0.05, 0.2]]); paint(g, pal.ground === pal.paper ? pal.ink : pal.ink === '#181414' ? pal.ground : pal.red) }) }, (len - n * 0.5) / 2 - 0.025)
    ends(run, (x, y, a) => frame(g, x, y, a, () => rect(g, -0.13, -0.38, 0.14, 0.76, pal.ink === '#181414' ? pal.paper : pal.red, pal.ink, 0.05)))
  },
  kit: [
    contraption<{ top: number; out: number }>({
      name: 'the tower',
      big: true,
      on: ['RRRDDDRR'],
      clear: () => [[0, 1], [1, 1], [0, 2], [1, 2], [0, 3], [1, 3], [1, -1], [2, -1]],
      make() {
        const p = new Path().to(0.7, 0)
        const [x, y] = coil(0)
        p.in(x, y, 0.3)
        const top = p.t
        p.along((f) => coil(f), 4.2, 90)
        const out = p.t
        p.ramp(2.6, 3, 3.1, 1.7).to(3.5, 3)
        return { path: p, s: { top, out } }
      },
      draw(l) {
        const { g, pal } = l
        const t = l.clock
        floor(l, -0.5, 1.12)
        floor(l, 2.6, 3.5, 3)
        rect(g, -0.3, 3.36, 2.9, 0.12, pal.ink)
        // The halls inside it, each turning at its own rate: a year, a month, a day.
        const hall = (f0: number, f1: number, rate: number, ink: string, cone = 1) => {
          const [a, b] = [axis(f1), axis(f0)]
          const [ra, rb] = [wide(f1) * 0.52 * cone, wide(f0) * 0.52]
          poly(g, [[a[0] - ra, a[1]], [a[0] + ra, a[1]], [b[0] + rb, b[1]], [b[0] - rb, b[1]]])
          paint(g, ink, pal.ink, 0.04)
          for (let i = 0; i < 6; i++) {
            const c = Math.cos(t * rate + (i / 6) * TAU)
            if (Math.sin(t * rate + (i / 6) * TAU) < 0) continue
            line(g, pal.ink, 0.035, [a[0] + c * ra, a[1]], [b[0] + c * rb, b[1]])
          }
        }
        hall(-0.017, 0.34, 0.5, pal.paper)
        hall(0.4, 0.64, 1.1, second(pal), 0.5)
        hall(0.69, 0.8, 2.4, pal.paper)
        // The spine, that everything leans on.
        for (const [ink, w] of [[edge(pal), 0.2], [second(pal), 0.15]] as const) if (ink) line(g, ink, w, [axis(0)[0] - 1.18, 3.4], [axis(1)[0] + 0.02, axis(1)[1] - 0.1])
        poly(g, [[1, 3.33], [2.6, 3.21], [2.6, 3.4], [1, 3.4]])
        paint(g, pal.ink)
        for (const f of [0, 1]) { const [x, y] = coil(f); disc(g, x, y + 0.24, 0.065); paint(g, pal.ink) }
        ramp(g, pal, 0, 1)
      },
      over(l, s) {
        const { g, pal } = l
        // A ball that is round the front keeps all this clear of itself, and one that is round the back goes behind it.
        g.save()
        g.beginPath()
        g.rect(-1, -1, 5, 5)
        l.each(({ x, y }, age) => {
          const r = 0.2 * Math.min(1, 3 * Math.sin(bearing(ramp01(age, s.top, s.out) + 0.025)))
          if (r <= 0) return
          g.moveTo(x + r, y)
          g.arc(x, y, r, 0, TAU, true)
        })
        g.clip()
        // Struts from the ramp down to the next turn of it, and under the edges of both.
        for (let i = 0; i < 26; i++) {
          const f = i / 26
          const next = f + 1 / TURNS
          if (Math.sin(bearing(f)) < 0 || next > 1) continue
          const [x, y] = coil(f)
          const [x1, y1] = coil(next)
          line(g, pal.ink, 0.034, [x, y + 0.28], [x1, y1 + 0.2])
        }
        ramp(g, pal, 0, 0.5 / TURNS, 0.016)
        ramp(g, pal, 0.95 / TURNS, 1.5 / TURNS, 0.045)
        ramp(g, pal, 1.95 / TURNS, 1)
        g.restore()
        const [x, y] = axis(1)
        line(g, pal.ink, 0.05, [x, y], [x + 0.08, y - 0.6])
        const w = (v: number) => Math.sin(l.clock * 4 + v * 5) * 0.045
        poly(g, [[x + 0.08, y - 0.6], [x + 0.42, y - 0.56 + w(0.3)], [x + 0.78, y - 0.6 + w(0.7)], [x + 0.76, y - 0.32 + w(0.7)], [x + 0.4, y - 0.28 + w(0.3)], [x + 0.05, y - 0.32]])
        paint(g, pal.ground === '#c42a20' ? pal.paper : pal.red, pal.ink, 0.03)
      },
    }),
    engine,
    actors,
    rotary,
    contraption<{ hold: number; hit: number }>({
      name: 'the red wedge',
      weight: 3.4,
      on: ['RRR', 'RRRR'],
      clear: (on) => row(runOf(on), -1),
      leans: (on) => [[-1, -1], [runOf(on), -1]],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.stop(0.5, 0)
        const hold = p.t
        p.wait(0.36)
        const hit = p.t
        p.ramp(n - 0.5, 0, 4.6, 2)
        return { path: p, s: { hold, hit } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const k = l.since(s.hit)
        const u = l.until(s.hit)
        floor(l, -0.5, n - 0.5)
        const f = u < 0.08 ? 1 - u / 0.08 : k < 0.16 ? 1 : 1 - smooth(ramp01(k, 0.16, 0.85))
        const back = u < 0.08 ? (u / 0.08) * 0.1 : u < 0.4 ? smooth(1 - (u - 0.08) / 0.32) * 0.1 : 0
        const a = 0.98
        const o = 0.42 * (1 - f) + back
        const tip: Pt = [0.36 - Math.cos(a) * o, -0.13 - Math.sin(a) * o]
        frame(g, tip[0], tip[1], a, () => {
          poly(g, [[0, 0], [-0.9, -0.35], [-0.78, 0.335]])
          paint(g, pal.red, edge(pal), 0.03)
        })
        if (k < 0.5) {
          frame(g, l.flip < 0 ? n - 1.02 : n - 0.98, -0.8, -0.2 * l.flip, () => { rect(g, -0.7, -0.25, 1.4, 0.5, pal.ink); say(g, 'УДАР!', 0, 0.02, fit(g, 'УДАР!', type, 1.2, 0.46), type, pal.paper, l.flip) }, said(k, 0.5))
        }
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the crane',
      weight: 1.6,
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0, 0.24)
        const a = p.t
        // It has to be down again for the next, so it is never long about it: what is over goes on the way out.
        const ride = Math.min(1.16, 0.44 * n + 0.12)
        p.in(0, 1.06 - n, ride, 'inout')
        const b = p.t
        p.in(0, 0.5 - n, 0.56 / V + 0.44 * n + 0.12 - ride)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const k = l.since(s.a)
        const up = k < s.b - s.a
        const f0 = shuttle(l, s.a, s.b)
        const y = 0.24 + (0.82 - n) * (up ? 0.5 - Math.cos(f0 * Math.PI) / 2 : f0)
        const top = 0.56 - n
        // On the track it comes up from, or on what is under it.
        const foot = l.first ? 0.56 : 0.42
        lattice(g, pal, -0.36, foot + 0.02, top + 0.03, 0.2)
        rect(g, -0.54, foot, 0.36, 0.06, pal.ink)
        rect(g, -0.5, top - 0.03, 1.0, 0.1, pal.ink)
        rect(g, -0.2, top + 0.06, 0.4, 0.07, pal.ink)
        // The ropes part with the jaws, leaving a way out between them at the top.
        const open = Math.min(smooth(ramp01(k, s.b - s.a - 0.04, s.b - s.a + 0.09)), smooth(ramp01(l.until(s.a), 0, 0.12)))
        for (const e of [-1, 1]) {
          const x = e * (0.16 + 0.09 * open)
          line(g, pal.ink, 0.022, [e * 0.16, top + 0.1], [x, y - 0.2])
          frame(g, x, y - 0.2, -e * open * 0.38, () => line(g, pal.red, 0.055, [0, 0], [e * 0.07, 0], [e * 0.07, 0.29], [-e * 0.07, 0.425]))
        }
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the plan, fulfilled',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0.1, 0.06)
        const a = p.t
        // And down again before the next one, however soon that is.
        const ride = Math.min(1.2, 0.42 * n + 0.12)
        p.in(0.1, 1.04 - n, ride, 'in')
        const b = p.t
        p.in(0, 0.5 - n, Math.hypot(0.1, 0.54) / V + 0.42 * n + 0.12 - ride)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal, n, flip } = l
        const k = l.since(s.a)
        const up = k < s.b - s.a
        const f0 = shuttle(l, s.a, s.b)
        const f = up ? f0 * f0 : f0
        const y = 0.06 + (0.98 - n) * f + 0.2
        // The figures for the year.
        line(g, pal.ink, 0.045, [-0.4, 0.47], [-0.4, 0.68 - n])
        poly(g, [[-0.5, 0.72 - n], [-0.4, 0.62 - n], [-0.3, 0.72 - n]])
        paint(g, pal.ink)
        for (let i = 1; i < n * 5; i++) line(g, pal.ink, i % 5 ? 0.022 : 0.045, [-0.4, 0.48 - (i * (n - 0.2)) / (n * 5)], [i % 5 ? -0.32 : -0.26, 0.48 - (i * (n - 0.2)) / (n * 5)])
        g.save()
        g.beginPath()
        g.rect(-0.22, y - 0.02, 0.66, 0.5 - y)
        g.clip()
        rect(g, -0.2, y, 0.62, 0.5 - y, second(pal), edge(pal), 0.04)
        // Two and two, and the enthusiasm of the workers.
        frame(g, 0.11, y + 0.18 + (n - 1.15) * 0.5, (-flip * Math.PI) / 2, () => say(g, '2+2=5', 0, 0.02, fit(g, '2+2=5', type, Math.min(1.3, n - 1.2), 0.5), type, pal.paper, flip))
        // What it has come to so far.
        rect(g, -0.22, y, 0.66, 0.2, pal.ink)
        say(g, `${Math.round(100 + f * 418)}%`, 0.11, y + 0.105, 0.19, type, pal.paper, flip)
        g.restore()
        rect(g, -0.46, 0.45, 0.94, l.first ? 0.1 : 0.06, pal.ink)
      },
    }),
    contraption<{ hit: number }>({
      name: 'the megaphone',
      weight: 1.6,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.in(-0.24, 0, 0.18)
        p.wait(0.24, true)
        const hit = p.t
        p.in(0.24, 0, 0.1)
        p.to(n - 0.5, 0, 2.7)
        return { path: p, s: { hit } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const k = l.since(s.hit)
        // The shout, and what is shouted.
        for (let i = 1; i < 3; i++) {
          // One after another out of the mouth of it, after the ball, and thinner as they go.
          const f = ((k - 0.06 - i * 0.16) * 2.4) / (n - 1.05)
          if (f <= 0 || f >= 1) continue
          g.beginPath()
          g.arc(-0.1, 0, 0.4 + f * (n - 1.05), -0.24, 0.24)
          paint(g, null, pal.ink, 0.055 * (1 - f))
        }
        if (k < 0.8) say(g, 'ШАР!', n - 0.98, -0.36, 0.24 * said(k, 0.8), type, pal.red, l.flip, pal.red === pal.paper ? pal.ink : pal.paper, 0.06)
        floor(l, 0.2, n - 0.5)
        horn(l, s.hit, () => {
          g.beginPath()
          g.ellipse(0.66, 0, 0.08, 0.42, 0, 0, TAU)
          paint(g, pal.paper, pal.ink, 0.045)
        })
      },
      over(l, s) {
        const { g, pal } = l
        // All but the inside of the mouth, which it comes out of. The other end is as wide as what goes in there.
        horn(l, s.hit, () => {
          for (const [ink, y, to] of [[second(pal), 0.2, -Math.PI * 1.5], [pal.ink, -0.06, 0.45 - Math.PI]] as const) {
            poly(g, [[0, y], [0, -0.2], [0.66, -0.42]], false)
            g.ellipse(0.66, 0, 0.08, 0.42, 0, -Math.PI / 2, to, true)
            g.closePath()
            paint(g, ink, edge(pal), 0.045)
          }
          g.beginPath()
          g.ellipse(0.66, 0, 0.08, 0.42, 0, Math.PI / 2, Math.PI * 1.5)
          paint(g, null, pal.ink, 0.045)
          rect(g, -0.08, -0.24, 0.1, 0.48, pal.ink)
          line(g, pal.ink, 0.06, [0.18, 0.18], [0.22, 0.44], [0.36, 0.44], [0.34, 0.24])
        })
      },
    }),
    contraption<{ at: number[]; y: number[] }>({
      name: 'the presses',
      weight: 1.3,
      on: ['DDD', 'DDDD'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, -0.5)
        const at: number[] = []
        const y: number[] = []
        for (let i = 0; i < n; i++) {
          if (i) p.in(0, i, 0.3, 'in')
          else p.fall(0, 0)
          y.push(i)
          p.wait(0.16)
          at.push(p.t)
        }
        p.ramp(0, n - 0.5, 0, 2.6)
        return { path: p, s: { at, y } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        // Pistons to both sides, on a frame: they catch it, look at it, and let it go.
        for (const e of [-1, 1]) {
          line(g, pal.ink, 0.045, [e * 0.36, -0.445], [e * 0.46, -0.445], [e * 0.46, n - 0.555], [e * 0.36, n - 0.555])
          for (let y = 0.5; y < n - 0.6; y += 1) rect(g, e * 0.46 - 0.05, y - 0.05, 0.1, 0.1, pal.ink)
        }
        s.at.forEach((at, i) => {
          const u = l.until(at)
          const k = l.since(at)
          const shut = u < 0.22 ? smooth(ramp01(0.22 - u, 0, 0.06)) : k < 0.12 ? 1 - k / 0.12 : 0
          for (const e of [-1, 1]) {
            const x = e * (0.21 + (1 - shut) * 0.13)
            line(g, pal.ink, 0.07, [e * 0.46, s.y[i]], [x + e * 0.045, s.y[i]])
            rect(g, e > 0 ? x : x - 0.08, s.y[i] - 0.21, 0.08, 0.42, i % 2 ? pal.ink : pal.red)
            rect(g, e * 0.46 - 0.06, s.y[i] - 0.17, 0.12, 0.34, i % 2 ? second(pal) : pal.paper, pal.ink, 0.035)
          }
        })
      },
    }),
    contraption<{ a: number; b: number; from: Pt; to: Pt }>({
      name: 'the escalator',
      weight: 1.2,
      on: ['RUR', 'RRUR', 'RURR', 'RRURR'],
      make(_rng, on) {
        const c = on.startsWith('RR') ? 1 : 0
        // Where it has only the one cell at the top, the head of it keeps inside that.
        const [x0, x1, ex] = on.endsWith('RR') ? [c * 0.6 - 0.24, c + 0.64, c + 1.5] : [c * 0.6 - 0.36, c + 0.12, c + 0.5]
        const p = new Path()
        p.to(x0, 0)
        const a = p.t
        p.to(x1, -1, 1.5)
        const b = p.t
        p.to(ex, -1)
        return { path: p, s: { a, b, from: [x0, 0], to: [x1, -1] } }
      },
      draw(l, s) {
        const { g, pal } = l
        const [x0, y0] = s.from
        const [x1, y1] = s.to
        const a = Math.atan2(y1 - y0, x1 - x0)
        // As far as where the top of it is as high as the rail.
        const d = (0.3275 - 0.31 * Math.cos(a) + y1 - y0) / Math.sin(a)
        // In behind it at the foot, and at the head from over the middle of the roller.
        const under = (q: number): number => x0 + q * Math.cos(a) - 0.31 * Math.sin(a)
        floor(l, -0.5, under(0))
        floor(l, under(d), l.at(1e9).x, -1)
        frame(g, x0, y0, a, () => {
          round(g, -0.09, 0.22, d + 0.18, 0.18, 0.09)
          paint(g, pal.paper, pal.ink, 0.055)
          // As fast as the ball, or as near to it as brings a bar round to where one was for the next.
          const gap = 0.16
          const o = (((l.since(s.a) / l.T) * Math.round((l.T * 1.5) / gap)) % 1) * gap
          for (let q = o; q < d; q += gap) line(g, second(pal), 0.05, [q, 0.2], [q, 0.26])
          for (const q of [0, d / 2, d]) { disc(g, q, 0.31, 0.055); paint(g, pal.ink) }
        })
      },
    }),
    contraption<{ on: number; off: number }>({
      name: 'the pram on the steps',
      weight: 2.6,
      on: ['RRDR', 'RRDRR'],
      clear: () => [[0, 1]],
      make(_rng, on) {
        const p = new Path().to(-0.18, 0).hop(jolted(0).x, 0.02, 0.2, 0.14).wait(0.04)
        const at = p.t
        p.along((f) => { const j = jolted(f ** 1.5); return [j.x, j.y - 0.02] }, 0.78, 48)
        const off = p.t
        p.hop(1.5, 1, 0.2, 0.12).to(...exitOf(on))
        return { path: p, s: { on: at, off } }
      },
      draw(l, s) {
        const { g, pal } = l
        const red = second(pal)
        floor(l, 1.34, l.at(1e9).x, 1)
        // The steps go on for ever, in the film. Here there are four, from where it comes in to where it goes out.
        const x0 = l.first ? -0.5 : -0.465
        const treads = [[x0, -0.17, 0.21], ...[0, 1, 2, 3].map((i) => [i ? 0.11 + i * STEP : -0.17, i < 3 ? 0.36 + i * STEP : 1.36, TOP + i * RISE])]
        const flight = (dy: number): G => poly(g, [...treads.flatMap(([a, b, y]): Pt[] => [[a, y + dy], [b, y + dy]]), [1.36, 1.5], [x0, 1.5]])
        flight(0)
        paint(g, pal.ink)
        // Shadows, of whoever is coming down behind it. They fall on the front of the steps, under the edges.
        g.save()
        flight(0.075)
        g.clip()
        for (let i = 0; i < 5; i++) { const x = -0.5 + ((l.clock * 0.25 + i * 0.44) % 2.2); poly(g, [[x, 1.5], [x + 0.13, 1.5], [x + 0.36, TOP + 0.2], [x + 0.31, TOP + 0.2]]); paint(g, red) }
        g.restore()
        for (const [a, b, y] of treads) line(g, pal.paper, 0.03, [a + 0.035, y + 0.035], [b - 0.035, y + 0.035])
        const j = pram(l, s)
        frame(g, j.x, j.y, j.a, () => {
          line(g, pal.ink, 0.035, [-0.17, 0.33], [0.05, 0.14], [0.19, 0.33])
          for (const x of [-0.17, 0.19]) wheel(g, x, 0.34, 0.128, j.w - j.a, pal.paper, pal.ink, red, 3)
          line(g, pal.ink, 0.04, [-0.24, 0.02], [-0.38, -0.16], [-0.45, -0.16])
          g.beginPath()
          g.moveTo(-0.27, -0.02)
          g.lineTo(0.29, -0.02)
          g.bezierCurveTo(0.29, 0.2, 0.16, 0.26, 0.0, 0.26)
          g.bezierCurveTo(-0.16, 0.26, -0.27, 0.18, -0.27, -0.02)
          paint(g, pal.ink)
        })
      },
      over(l, s) {
        const { g, pal } = l
        const red = pal.ink === '#181414' ? pal.paper : pal.red
        const j = pram(l, s)
        frame(g, j.x, j.y, j.a, () => {
          g.beginPath()
          g.moveTo(-0.27, 0.02)
          g.lineTo(0.29, 0.02)
          g.bezierCurveTo(0.29, 0.2, 0.16, 0.26, 0.0, 0.26)
          g.bezierCurveTo(-0.16, 0.26, -0.27, 0.18, -0.27, 0.02)
          paint(g, pal.ink)
          line(g, pal.paper, 0.028, [-0.2, 0.08], [0.22, 0.08])
          // The hood, up at the back.
          g.beginPath()
          g.moveTo(-0.27, 0.02)
          g.arc(0.0, 0.0, 0.29, Math.PI, Math.PI * 1.42)
          g.lineTo(-0.05, 0.02)
          g.closePath()
          paint(g, red, pal.ink, 0.034)
          line(g, pal.ink, 0.026, [-0.05, 0.02], [-0.19, -0.2])
        })
      },
    }),
    contraption<{ hit: number; down: number; cx: number }>({
      name: 'the fist',
      weight: 2.4,
      on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      clear: (on) => (on.startsWith('RR') ? [[0, 1], [1, -1]] : [[0, -1]]),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path()
        p.stop(cx, 0)
        p.wait(0.14)
        const hit = p.t
        p.in(cx, 1, 0.24, 'in')
        const down = p.t
        p.wait(0.05)
        p.to(cx + 0.5, 1, 2)
        p.to(...exitOf(on))
        return { path: p, s: { hit, down, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const red = pal.ink === '#181414' ? pal.paper : pal.red
        const ex = l.at(1e9).x
        floor(l, -0.5, s.cx - 0.34)
        floor(l, s.cx + 0.34, ex, 1)
        const k = l.since(s.hit)
        const d = s.down - s.hit
        const plate = k < d ? (k / d) ** 2 : k < d + 0.3 ? 1 : (1 - smooth(ramp01(k, d + 0.3, d + 0.52))) + wobble(Math.max(0, k - d - 0.5), 0.5, 3) * 0.08
        const windup = l.until(s.hit) < 0.3 ? Math.sin((1 - l.until(s.hit) / 0.3) * Math.PI) * 0.12 : 0
        const fist = k < d ? (k / d) ** 2 : k < d + 0.12 ? 1 : 1 - smooth(ramp01(k, d + 0.12, d + 0.6))
        frame(g, s.cx, 0, 0, () => {
          // A shaft, a spring at the bottom, a plate on the spring.
          line(g, pal.ink, 0.05, [-0.34, 0.235], [-0.34, 1.45], [0.34, 1.45], [0.34, 1.245])
          const y = 0.21 + plate
          const zig: Pt[] = []
          for (let i = 0; i <= 8; i++) zig.push([i % 2 ? 0.17 : -0.17, 1.44 - ((1.44 - y - 0.06) * i) / 8])
          line(g, pal.ink, 0.05, ...zig)
          rect(g, -0.31, y, 0.62, 0.075, red, pal.ink, 0.03)
          // Enough of an arm to see whose it is.
          const at = -0.22 - windup + fist
          frame(g, 0, at, 0, () => {
            // The sleeve comes in from above, however far down the hand is, and so there is no line across the end of it.
            poly(g, [[-0.17, -0.5], [-0.17, -1.47 - at], [0.17, -1.35 - at], [0.17, -0.5]])
            paint(g, red)
            for (const [x, y] of [[-0.17, -1.45], [0.17, -1.33]]) line(g, pal.ink, 0.035, [x, -0.5], [x, y - at])
            rect(g, -0.24, -0.62, 0.48, 0.14, red === pal.paper ? pal.mid : pal.paper, pal.ink, 0.035)
            poly(g, [[-0.27, -0.46], [0.25, -0.46], [0.29, -0.34], [0.29, -0.1], [-0.31, -0.1], [-0.31, -0.32]])
            paint(g, red, pal.ink, 0.04)
            for (let i = 0; i < 4; i++) { round(g, -0.31 + i * 0.15, -0.26, 0.15, 0.27, 0.06); paint(g, red, pal.ink, 0.035) }
            // The thumb comes out of the side of the hand, and over the fingers.
            curve(g, [[-0.31, -0.4], [-0.08, -0.35], [0.07, -0.27], [0.06, -0.17], [-0.08, -0.17], [-0.31, -0.23]])
            paint(g, red, pal.ink, 0.032)
          })
        })
      },
    }),
    banner,
    contraption<{ at: number[] }>({
      name: 'the film',
      weight: 1.7,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.to(n - 0.5, 0, 1.5)
        return { path: p, s: { at: Array.from({ length: n * 2 }, (_, i) => (i * 0.5 + 0.25) / 1.5) } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const word = n > 2 ? 'КИНОКИ' : 'КИНО'
        // Clear of the plates that a track ends in, and right up to anything else.
        const [x0, x1] = [l.first ? -0.5 : -0.45, l.last ? n - 0.5 : n - 0.55]
        rect(g, x0, -0.5, x1 - x0, 1, pal.ink, pal.paper, 0.03)
        // It runs: eight holes to a ball.
        g.save()
        g.beginPath()
        g.rect(x0 + 0.015, -0.485, x1 - x0 - 0.03, 0.97)
        g.clip()
        const run = ((l.clock / BEAT) % 1) * 1.0
        for (const y of [-0.43, 0.36]) for (let i = -1; i < n * 8; i++) rect(g, -0.5 + ((i + run * 8) % (n * 8 + 1)) * 0.125 + 0.03, y, 0.065, 0.07, pal.paper)
        s.at.forEach((at, i) => {
          const k = l.since(at)
          const x = -0.25 + i * 0.5
          rect(g, x - 0.2, -0.32, 0.4, 0.64, pal.paper)
          poly(g, [[x - 0.2, 0.32], [x + 0.2, 0.32], [x + 0.2, 0.1 - (i % 2) * 0.2], [x - 0.2, 0.2 - ((i + 1) % 2) * 0.2]])
          paint(g, pal.mid)
          const jump = kick(k, 0.05, 0.4)
          const c = word[l.flip < 0 ? word.length - 1 - i : i]
          frame(g, x, 0.02 - jump * 0.03, jump * (i % 2 ? 0.14 : -0.14), () => say(g, c, 0, 0, 0.52 + jump * 0.08, type, pal.ink, l.flip))
        })
        g.restore()
      },
    }),
  ],
  props: [
    // What is narrow goes into every gap that nothing else will, and so it weighs next to nothing.
    {
      w: 3, h: 2, max: 1, weight: 1.4,
      draw(g, pal, rng) {
        // The works, smoking.
        rect(g, 0.2, 1.24, 2.6, 0.66, pal.ink)
        for (let i = 0; i < 5; i++) { poly(g, [[0.2 + i * 0.34, 1.26], [0.2 + i * 0.34, 0.98], [0.54 + i * 0.34, 1.26]]); paint(g, pal.ink) }
        for (const [x, h] of [[2.1, 0.9], [2.36, 0.62], [2.62, 0.78]] as const) { rect(g, x, 1.3 - h, 0.13, h, pal.red); for (let i = 0; i < (h > 0.7 ? 3 : 2); i++) line(g, pal.ink, 0.05, [x + 0.115 - i * 0.02, 1.225 - h - i * 0.105], [x - 0.02 - i * 0.05, 1.205 - h - i * 0.115]) }
        for (let i = 0; i < 6; i++) rect(g, 0.36 + i * 0.4, 1.46, 0.2, 0.26, rng.bool(0.4) ? second(pal) : pal.paper)
      },
    },
    { w: 3, h: 1, max: 1, draw(g, pal, rng) { const t = rng.pick(['ВПЕРЁД!', 'ШАР — ВСЕМ', 'КАТИСЬ!']); rect(g, 0.1, 0.16, 2.8, 0.68, pal.ink); say(g, t, 1.5, 0.553, fit(g, t, type, 2.5, 0.56), type, pal.paper) } },
    { w: 2, h: 2, max: 1, of: 'red wedge', draw(g, pal) { disc(g, 1.1, 1.06, 0.74); paint(g, pal.ink); disc(g, 1.1, 1.06, 0.6); paint(g, pal.paper); poly(g, [[0.1, 0.12], [1.36, 1.0], [0.34, 1.5]]); paint(g, second(pal), pal.ink, 0.035) } },
    { w: 1, h: 1, max: 1, draw(g, pal) { star(g, 0.5, 0.53, 0.16, 0.42, 5, -Math.PI / 2); paint(g, pal.red) } },
    { w: 1, h: 3, max: 1, weight: 0.3, draw(g, pal) { lattice(g, pal, 0.5, 2.9, 0.4, 0.42, 0.045); line(g, pal.ink, 0.07, [0.16, 2.93], [0.84, 2.93]); poly(g, [[0.38, 0.22], [0.56, 0.2], [0.96, 0.03], [0.96, 0.5], [0.56, 0.385], [0.38, 0.385]]); paint(g, pal.red) } },
    { w: 2, h: 1, max: 1, weight: 0.25, draw(g, pal) { for (let i = 0; i < 3; i++) frame(g, 1, 0.5, -0.36, () => rect(g, -0.85 + i * 0.12, -0.3 + i * 0.24, 1.6 - i * 0.3, [0.13, 0.08, 0.05][i], i === 1 ? pal.red : pal.ink)) } },
    {
      w: 3, h: 2, max: 1, weight: 1.3,
      draw(g, pal) {
        // She has something to say, and it is this.
        poly(g, [[1.28, 0.98], [2.94, 0.1], [2.94, 1.86]])
        paint(g, pal.ink)
        for (const [c, x, s] of [['Ш', 1.86, 0.3], ['А', 2.2, 0.56], ['Р', 2.66, 0.84]] as const) say(g, c, x, 1.0, s, type, pal.paper)
        disc(g, 0.82, 1, 0.78)
        paint(g, second(pal), pal.ink, 0.05)
        g.save()
        disc(g, 0.82, 1, 0.78)
        g.clip()
        poly(g, [[0.5, 1.16], [0.86, 1.36], [0.9, 1.56], [1.2, 1.8], [0.2, 1.8], [0.46, 1.5]])
        paint(g, pal.paper, pal.ink, 0.04)
        poly(g, [[0.44, 1.5], [0.72, 1.72], [0.98, 1.6], [1.3, 1.84], [0.1, 1.84]])
        paint(g, pal.ink)
        g.restore()
        disc(g, 0.82, 1, 0.78)
        paint(g, null, pal.ink, 0.05)
        curve(g, [[0.96, 0.56], [1.04, 0.72], [1.03, 0.8], [1.06, 0.86], [1.18, 1.0], [1.08, 1.03]])
        for (const [x, y] of [[1.11, 1.08], [0.92, 1.12], [1.07, 1.25], [1.05, 1.33], [0.97, 1.4], [0.8, 1.37], [0.62, 1.2], [0.6, 0.9], [0.72, 0.64]]) g.lineTo(x, y)
        g.closePath()
        paint(g, pal.paper, pal.ink, 0.04)
        poly(g, [[1.09, 1.085], [0.92, 1.12], [1.06, 1.24]])
        paint(g, pal.ink)
        // A scarf over her hair, and knotted at the back.
        poly(g, [[0.44, 1.08], [0.14, 1.12], [0.24, 1.3], [0.48, 1.16]])
        paint(g, pal.ink)
        curve(g, [[1.02, 0.62], [0.94, 0.42], [0.7, 0.32], [0.44, 0.44], [0.33, 0.76], [0.4, 1.08], [0.52, 1.2], [0.62, 1.06], [0.68, 0.82], [0.82, 0.68]], true)
        paint(g, pal.ink)
        for (const [a, b] of [[[0.58, 0.44], [0.44, 0.98]], [[0.76, 0.4], [0.58, 0.84]], [[0.92, 0.48], [0.78, 0.64]]] as [Pt, Pt][]) line(g, pal.paper, 0.034, a, b)
        line(g, pal.ink, 0.05, [0.86, 0.77], [1.01, 0.78])
        poly(g, [[0.88, 0.86], [1.0, 0.85], [0.98, 0.93]])
        paint(g, pal.ink)
      },
    },
    {
      w: 1, h: 2, max: 1, weight: 0.05,
      draw(g, pal) {
        // One hammer, one man, one minute to go.
        const arms: [Pt, Pt][] = [[[0.14, 0.9], [0.28, 1.1]], [[0.885, 0.81], [0.664, 0.44]]]
        // Leave paper between the arms and the diagonal stripe on the poster.
        for (const [e, h] of arms) {
          poly(g, [[0.52, 0.8], e, h])
          paint(g, pal.ground, pal.ground, 0.19)
        }
        line(g, pal.ground, 0.17, [0.2, 1.24], [0.78, 0.24])
        line(g, pal.red, 0.09, [0.2, 1.24], [0.78, 0.24])
        frame(g, 0.76, 0.26, 0.52, () => rect(g, -0.21, -0.12, 0.42, 0.24, pal.red))
        for (const [k, f] of [[[0.4, 1.54], [0.3, 1.82]], [[0.68, 1.52], [0.74, 1.82]]] as [Pt, Pt][]) { line(g, pal.ink, 0.15, [0.52, 1.2], k, f); line(g, pal.ink, 0.11, [f[0] - 0.01, 1.86], [f[0] + 0.1, 1.86]) }
        poly(g, [[0.32, 0.74], [0.72, 0.74], [0.68, 1.3], [0.38, 1.3]])
        paint(g, pal.ink)
        // The upper hand grips the shaft just above the brim.
        for (const [e, h] of arms) {
          line(g, pal.ink, 0.11, [0.52, 0.8], e, h)
          disc(g, ...h, 0.065)
          paint(g, pal.ink)
        }
        rect(g, 0.42, 0.62, 0.12, 0.16, pal.ink)
        disc(g, 0.46, 0.56, 0.13)
        paint(g, pal.ink)
        poly(g, [[0.3, 0.54], [0.34, 0.4], [0.53, 0.4], [0.62, 0.54]])
        paint(g, pal.ink)
        line(g, pal.paper, 0.022, [0.34, 0.53], [0.59, 0.53])
        rect(g, 0.44, 0.84, 0.17, 0.22, pal.red)
        line(g, pal.ink, 0.06, [0.06, 1.93], [0.94, 1.93])
      },
    },
    {
      w: 2, h: 1, max: 1, weight: 0.25,
      draw(g, pal) {
        // Higher, and higher, and higher.
        frame(g, 1, 0.52, -0.16, () => {
          poly(g, [[-0.24, -0.02], [0.02, -0.46], [0.26, -0.46], [0.2, -0.02]])
          paint(g, pal.red, pal.ink, 0.03)
          poly(g, [[-0.84, -0.06], [-0.92, -0.32], [-0.74, -0.32], [-0.52, -0.06]])
          paint(g, pal.red, pal.ink, 0.03)
          poly(g, [[-0.9, -0.05], [-0.4, -0.1], [0.5, -0.12], [0.74, -0.06], [0.74, 0.08], [0.46, 0.12], [-0.4, 0.06]])
          paint(g, pal.ink)
          poly(g, [[-0.2, 0.04], [-0.42, 0.42], [-0.16, 0.42], [0.28, 0.04]])
          paint(g, pal.ink)
          for (let i = 0; i < 4; i++) rect(g, -0.1 + i * 0.14, -0.06, 0.08, 0.06, pal.paper)
          line(g, pal.ink, 0.045, [0.82, -0.3], [0.82, 0.32])
          disc(g, 0.8, 0.01, 0.05)
          paint(g, pal.red)
        })
        for (const [x, y, l] of [[0.04, 0.92, 0.34], [0.16, 0.82, 0.2]] as const) line(g, pal.ink, 0.04, [x, y], [x + l, y - 0.055])
      },
    },
    {
      w: 1, h: 2, max: 1, weight: 0.06,
      draw(g, pal) {
        // Light: one each.
        for (let i = 0; i < 11; i++) { const a = -Math.PI * 1.12 + (i / 10) * Math.PI * 1.24; const [c, s] = [Math.cos(a), Math.sin(a)]; line(g, i % 2 ? pal.ink : pal.red, i % 2 ? 0.03 : 0.055, [0.5 + c * 0.42, 0.66 + s * 0.42], [0.5 + c * (i % 2 ? 0.5 : 0.56), 0.66 + s * (i % 2 ? 0.5 : 0.58)]) }
        curve(g, [[0.36, 1.12], [0.32, 0.96], [0.17, 0.76], [0.2, 0.46], [0.5, 0.3], [0.8, 0.46], [0.83, 0.76], [0.68, 0.96], [0.64, 1.12]])
        g.closePath()
        paint(g, pal.paper, pal.ink, 0.055)
        line(g, edge(pal) ?? pal.red, 0.034, [0.44, 1.1], [0.38, 0.78], [0.44, 0.68], [0.47, 0.78], [0.5, 0.68], [0.53, 0.78], [0.56, 0.68], [0.62, 0.78], [0.56, 1.1])
        for (let i = 0; i < 3; i++) line(g, pal.ink, 0.07, [0.36, 1.18 + i * 0.09], [0.64, 1.2 + i * 0.09])
        poly(g, [[0.42, 1.42], [0.58, 1.42], [0.5, 1.5]])
        paint(g, pal.ink)
        rect(g, 0.04, 1.58, 0.92, 0.34, pal.ink)
        say(g, 'СВЕТ', 0.5, 1.76, fit(g, 'СВЕТ', type, 0.8, 0.3), type, pal.paper)
      },
    },
    {
      w: 3, h: 1, max: 1,
      draw(g, pal) {
        // Everybody.
        for (const [x, h] of [[0.42, 0.1], [1.34, 0.04], [2.3, 0.12]] as const) { line(g, pal.ink, 0.034, [x, 0.7], [x + 0.08, h]); poly(g, [[x + 0.08, h], [x + 0.62, h + 0.07], [x + 0.5, h + 0.18], [x + 0.6, h + 0.32], [x + 0.045, h + 0.26]]); paint(g, pal.red, pal.ink, 0.03) }
        for (let j = 0; j < 2; j++) {
          // Those at the back stand on the ground as well.
          if (j) rect(g, 0.075, 0.82, 2.86, 0.15, pal.ink)
          for (let i = 0; i < 9 - j; i++) {
            const x = 0.24 + i * 0.316 + j * 0.158
            const y = 0.58 + j * 0.16
            disc(g, x, y, 0.1)
            paint(g, pal.ink, j ? pal.ground : undefined, 0.022)
            g.beginPath()
            g.arc(x, y + 0.27, 0.165, Math.PI + j * 0.18, TAU - j * 0.18)
            g.closePath()
            paint(g, j && i % 3 === 1 ? pal.red : pal.ink, j ? pal.ground : undefined, 0.022)
          }
        }
        rect(g, 0.075, 0.96, 2.86, 0.035, pal.ink)
      },
    },
    {
      w: 2, h: 2, max: 1,
      draw(g, pal) {
        // A story about two squares. They come from far off, and it does not go well for the black one.
        disc(g, 1.02, 1.28, 0.62)
        paint(g, pal.mid, pal.ink, 0.035)
        for (const [x, y, w, h, d] of [[0.62, 1.1, 0.3, 0.16, 0.12], [0.98, 1.24, 0.42, 0.14, 0.16], [0.76, 1.42, 0.34, 0.14, 0.1], [1.14, 1.0, 0.18, 0.18, 0.1]] as const) {
          poly(g, [[x, y], [x + d, y - d], [x + w + d, y - d], [x + w, y]])
          paint(g, pal.paper, pal.ink, 0.016)
          poly(g, [[x + w, y], [x + w + d, y - d], [x + w + d, y - d + h], [x + w, y + h]])
          paint(g, pal.ink, pal.ink, 0.016)
          rect(g, x, y, w, h, pal.ground, pal.ink, 0.016)
        }
        frame(g, 1.44, 0.46, 0.34, () => rect(g, -0.32, -0.32, 0.64, 0.64, pal.red))
        frame(g, 0.44, 0.62, -0.2, () => rect(g, -0.27, -0.27, 0.54, 0.54, pal.ink))
      },
    },
    {
      w: 2, h: 1, max: 1, weight: 0.25,
      draw(g, pal) {
        // It has come to help.
        rect(g, 0.86, 0.3, 0.86, 0.3, pal.ink)
        for (const x of [0.46, 0.92]) line(g, pal.ink, 0.045, [x, 0.12], [x, 0.44])
        rect(g, 0.4, 0.06, 0.62, 0.09, pal.red)
        rect(g, 0.34, 0.42, 0.7, 0.2, pal.ink)
        line(g, pal.ink, 0.06, [1.42, 0.3], [1.42, 0.08])
        for (let i = 0; i < 4; i++) rect(g, 1.14 + i * 0.13, 0.36, 0.05, 0.17, pal.paper)
        for (const [x, r, n] of [[0.52, 0.34, 12], [1.56, 0.2, 8]] as const) {
          star(g, x, 0.96 - r, r * 0.9, r * 1.06, n)
          paint(g, pal.ink)
          disc(g, x, 0.96 - r, r * 0.7)
          paint(g, second(pal))
          for (let i = 0; i < 6; i++) line(g, pal.ink, 0.035, [x, 0.96 - r], [x + Math.cos((i / 6) * TAU) * r * 0.7, 0.96 - r + Math.sin((i / 6) * TAU) * r * 0.7])
          disc(g, x, 0.96 - r, r * 0.2)
          paint(g, pal.paper)
        }
      },
    },
    {
      w: 1, h: 1, max: 1,
      draw(g, pal) {
        g.beginPath()
        for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; for (const [f, r] of [[-0.022, 0.43], [0.022, 0.43], [0.032, 0.33], [0.068, 0.33]] as const) g.lineTo(0.5 + Math.cos(a + f * TAU) * r, 0.5 + Math.sin(a + f * TAU) * r) }
        g.closePath()
        paint(g, pal.ink)
        disc(g, 0.5, 0.5, 0.17)
        paint(g, pal.ground)
        disc(g, 0.5, 0.5, 0.08)
        paint(g, pal.red)
      },
    },
  ],
}
