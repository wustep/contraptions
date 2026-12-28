import { makeRng } from '../../../../../src/core/rng'
import { contraption, curve, disc, exitOf, frame, kick, line, oval, paint, Path, poly, ramp01, rect, smooth, TAU, wobble, type G, type Live, type Pal, type Pt } from '../kit'
import { person, taper } from '../figures'

/** Another way up or down a step, for some of the oldest. */

/* ------------------------------------------------------------------ the cave */

/** Where its neck is; and, from there, the dip behind its horn and the end of the horn, as it holds its head up. */
const [NECK, DIP, POINT]: [Pt, Pt, Pt] = [[0.56, 0.44], [0.41, -0.29], [0.88, -0.36]]
const nodded = ([x, y]: Pt, a: number): Pt => [NECK[0] + x * Math.cos(a) - y * Math.sin(a), NECK[1] + x * Math.sin(a) + y * Math.cos(a)]
const [UP, DOWN] = [-0.06, 0.86]
/** Everything goes over his back sooner or later. He lets it, and then he shakes his head. */
export const rhino = contraption<{ on: number; off: number }>({
  name: 'the woolly rhinoceros',
  weight: 2.4,
  on: ['RRDR', 'RRDRR'],
  clear: () => [[0, 1]],
  make(_rng, on) {
    const p = new Path().through([[-0.5, 0], [-0.1, -0.03], [0.24, 0.0], [0.5, -0.07], [0.76, -0.02], nodded(DIP, UP)], 1.75).wait(0.05)
    const at = p.t
    p.along((f) => nodded(DIP, UP + (DOWN - UP) * f * f), 0.26, 10)
    const off = p.t
    p.along((f) => { const [x, y] = nodded([DIP[0] + (POINT[0] - 0.08 - DIP[0]) * f, DIP[1] - 0.05 * Math.sin(f * Math.PI) - 0.1 * f], DOWN); return [x, y] }, 0.17, 6)
    p.in(1.49, 1, 0.11, 'in').to(...exitOf(on))
    return { path: p, s: { on: at, off } }
  },
  draw(l, s) {
    const { g, pal } = l
    const k = l.since(s.on)
    const d = s.off - s.on
    const a = k < d ? UP + (DOWN - UP) * (k / d) ** 2 : k < d + 0.3 ? DOWN : DOWN + (UP - DOWN) * smooth(ramp01(k, d + 0.3, d + 0.95)) + wobble(Math.max(0, k - d - 0.95), 0.3, 2) * 0.05
    const ex = l.at(1e9).x
    for (let i = 0; i < (ex - 1.4) * 5; i++) { disc(g, 1.55 + i * 0.2, 1.25 + (i % 2) * 0.015, 0.045); paint(g, i % 2 ? pal.dark : pal.red) }
    const step = kick(l.since(s.off + 0.1), 0.1, 0.5) * 0.03
    const leg = (x: number, y: number, ink: string) => { curve(g, [[x - 0.12, y], [x - 0.1, 1.2], [x - 0.13, 1.43], [x + 0.08, 1.43], [x + 0.1, 1.2], [x + 0.14, y]], true); paint(g, ink, pal.ink, 0.04) }
    leg(0.14, 0.95, pal.dark)
    leg(0.66, 0.95, pal.dark)
    // The body of him, the hump, and all that he has under it.
    curve(g, [[-0.42, 0.5], [-0.38, 0.27], [-0.1, 0.17], [0.24, 0.2], [0.5, 0.13 - step], [0.74, 0.2], [0.86, 0.46], [0.8, 0.86], [0.62, 1.06], [0.2, 1.14], [-0.2, 1.08], [-0.42, 0.86]], true)
    paint(g, pal.red, pal.ink, 0.045)
    const rng = makeRng('wool')
    g.save()
    g.globalAlpha *= 0.75
    for (let i = 0; i < 26; i++) { const x = -0.34 + i * 0.042; const y = 1.02 + Math.sin((i / 25) * Math.PI) * 0.06; line(g, pal.ink, 0.024, [x, y - 0.03], [x - 0.02 + rng.range(-0.02, 0.02), y + rng.range(0.08, 0.16)]) }
    g.globalAlpha *= 0.55
    for (let i = 0; i < 34; i++) { const [x, y] = [rng.range(-0.3, 0.7), rng.range(0.36, 0.94)]; line(g, pal.ink, 0.02, [x, y], [x - 0.02, y + 0.08]) }
    g.restore()
    leg(-0.22, 0.92, pal.red)
    leg(0.42, 0.95, pal.red)
    curve(g, [[-0.4, 0.44], [-0.5, 0.6], [-0.47, 0.82]])
    paint(g, null, pal.ink, 0.045)
    frame(g, NECK[0], NECK[1], a, () => {
      // Two horns, the ears that this kind has, and a small eye.
      for (const [pts, ink] of [[[[0.28, -0.05], [0.3, -0.24], [0.25, -0.36], [0.37, -0.22], [0.42, -0.03]], pal.dark], [[[0.5, 0.05], [0.7, -0.08], [0.84, -0.24], [0.92, -0.44], [0.98, -0.18], [0.86, 0.06], [0.68, 0.17]], pal.white]] as const) { curve(g, pts as unknown as Pt[], true); if (ink === pal.white) { paint(g, ink, pal.ink, 0.042) } }
      curve(g, [[-0.16, -0.22], [0.12, -0.16], [0.4, -0.05], [0.62, 0.06], [0.74, 0.2], [0.68, 0.34], [0.44, 0.36], [0.14, 0.34], [-0.1, 0.36]])
      paint(g, pal.red, pal.ink, 0.045)
      curve(g, [[0.44, 0.02], [0.47, -0.08], [0.45, -0.17], [0.54, -0.08], [0.56, 0.05]], true)
      paint(g, pal.white, pal.ink, 0.034)
      curve(g, [[-0.06, -0.2], [-0.03, -0.31], [0.06, -0.26], [0.1, -0.32], [0.17, -0.2]])
      paint(g, null, pal.ink, 0.042)
      disc(g, 0.3, 0.08, 0.03)
      paint(g, pal.ink)
      line(g, pal.ink, 0.024, [0.6, 0.27], [0.7, 0.25])
    })
  },
})

/* ------------------------------------------------------------------ the tomb */

const slope = (on: string) => ({ a: [on.startsWith('RR') ? 0.12 : -0.2, 0] as Pt, b: [exitOf(on)[0] - (on.startsWith('RR') ? 0.86 : 0.76), -1] as Pt })
/** How a colossus is moved, as it is painted at el-Bersha: a sledge, a rope, and somebody to wet the sand in front of it. */
export const sledge = contraption<{ on: number; off: number; a: Pt; b: Pt }>({
  name: 'the one who wets the sand',
  weight: 2.4,
  on: ['RURR', 'RRURR'],
  clear: (on) => (on.startsWith('RR') ? [[2, 0]] : [[1, 0]]),
  leans: (on) => (on.startsWith('RR') ? [[0, -1]] : []),
  make(_rng, on) {
    const { a, b } = slope(on)
    const p = new Path().to(...a).wait(0.05)
    const at = p.t
    // A pull, and a rest, and a pull.
    p.along((f) => { const q = heaved(f); return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q] }, 0.86, 26)
    const off = p.t
    p.hop(b[0] + 0.32, -1, 0.17, 0.05).to(...exitOf(on))
    return { path: p, s: { on: at, off, a, b } }
  },
  draw(l, s) {
    const { g, pal } = l
    const { a, b } = s
    const k = l.since(s.on)
    const d = s.off - s.on
    const up = k < d ? heaved(k / d) : 1 - smooth(ramp01(k, d + 0.14, l.T - 0.12))
    const ex = l.at(1e9).x
    const tilt = Math.atan2(b[1] - a[1], b[0] - a[0])
    const [x, y] = [a[0] + (b[0] - a[0]) * up, a[1] + (b[1] - a[1]) * up]
    if (a[0] > 0) rect(g, -0.5, 0.21, 0.36, 0.08, pal.gold, pal.ink, 0.024)
    // The ramp, which is brick, and its top.
    const m = (a[1] - b[1]) / (b[0] - a[0])
    const foot = a[0] - 0.17 / m
    poly(g, [[foot, 0.47], [b[0] + 0.05 / m, -0.75], [ex, -0.75], [ex, -0.6], [b[0] + 0.3, -0.6], [b[0] + 0.3, 0.47]])
    paint(g, pal.pale, pal.ink, 0.026)
    g.save()
    g.clip()
    for (let r = 0; r < 9; r++) { const v = 0.46 - r * 0.14; line(g, pal.ink, 0.014, [foot, v], [ex, v]); for (let q = 0; q < 12; q++) { const u = foot + q * 0.24 + (r % 2) * 0.12; line(g, pal.ink, 0.014, [u, v], [u, v - 0.14]) } }
    g.restore()
    line(g, pal.ink, 0.05, [foot - 0.02, 0.47], [b[0] + 0.05 / m, -0.75], [ex, -0.75])
    // Whoever is at the other end of the rope.
    const haul = k < d ? Math.sin((k / d) * TAU * 3 - 1.2) : 0
    const man: Pt = [ex - 0.19, -0.79]
    const grip: Pt = [man[0] - 0.24 + haul * 0.03, man[1] - 0.38]
    const nose: Pt = [x + 0.28 * Math.cos(tilt) + 0.1, y + 0.2 + 0.28 * Math.sin(tilt)]
    curve(g, [nose, [(nose[0] + grip[0]) / 2, (nose[1] + grip[1]) / 2 + (k < d ? 0.02 : 0.1)], grip])
    paint(g, null, pal.ink, 0.026)
    person(g, { h: 0.72, skin: pal.skin, cloth: pal.skin, limb: 0.052, trunk: 0.12, head: 0.058 }, { hip: [man[0] + haul * 0.05, man[1] - 0.3], lean: 0.2 + haul * 0.12, face: -1, hands: [grip, [grip[0] - 0.09, grip[1] + 0.02]], feet: [[man[0] - 0.14, man[1]], [man[0] + 0.12, man[1]]] }, (neck, head, r) => {
      poly(g, [[neck[0] - 0.02, neck[1] + 0.2], [neck[0] + 0.1, neck[1] + 0.22], [neck[0] + 0.12, neck[1] + 0.36], [neck[0] - 0.08, neck[1] + 0.36]])
      paint(g, pal.white, pal.ink, 0.018)
      g.beginPath()
      g.arc(head[0] + 0.008, head[1] - 0.008, r * 1.12, Math.PI * 0.95, Math.PI * 2.2)
      g.closePath()
      paint(g, pal.ink)
    })
    // The sledge, and the man on the front of it with a jar.
    const pour = k < d ? 1 : 0
    const lie = tilt * (1 - smooth(ramp01(up, 0.94, 1)) * 0.6)
    frame(g, x, y + 0.24, lie, () => {
      curve(g, [[-0.3, 0.045], [0.28, 0.045], [0.38, 0.0], [0.4, -0.09]])
      paint(g, null, pal.ink, 0.075)
      paint(g, null, pal.red, 0.034)
      for (const q of [-0.2, 0.2]) { poly(g, [[q - 0.05, 0], [q + 0.05, 0], [q + (q < 0 ? -0.02 : 0.02), -0.09]]); paint(g, pal.gold, pal.ink, 0.018) }
    })
    const stand: Pt = [x + 0.33 * Math.cos(lie), y + 0.22 + 0.33 * Math.sin(lie)]
    if (pour) { const w = l.clock * 5; for (let i = 0; i < 6; i++) { const q = (w + i / 6) % 1; disc(g, stand[0] + 0.12 + q * 0.05, stand[1] - 0.22 + q * q * 0.26, 0.02); paint(g, pal.green) } }
    frame(g, ...stand, 0, () => {
      person(g, { h: 0.5, skin: pal.skin, cloth: pal.white, limb: 0.04, trunk: 0.1, head: 0.044 }, { hip: [-0.05, -0.2], lean: 0.12 + pour * 0.12, face: 1, hands: [[0.07, -0.26 + pour * 0.03], [0.05, -0.29]], feet: [[0.02, 0], [-0.1, 0]] })
      frame(g, 0.08, -0.28, pour * 1.5, () => { curve(g, [[-0.03, -0.08], [0.03, -0.08], [0.055, 0], [0, 0.08], [-0.055, 0]], true); paint(g, pal.green, pal.ink, 0.018) })
    })
  },
})
/** Three pulls of it. */
function heaved(f: number): number { return f - Math.sin(f * TAU * 3) / (TAU * 3) }

/* ------------------------------------------------------------------ the pot */

/** What a stick is for, at that time of the year. */
export const olives = contraption<{ on: number; hit: number; cx: number }>({
  name: 'the olive harvest',
  weight: 2.2,
  on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
  clear: (on) => (on.startsWith('RR') ? [[0, 1]] : [[-1, 1]]),
  make(_rng, on) {
    const cx = on.startsWith('RR') ? 1 : 0
    const p = new Path().to(cx - 0.3, 0).in(cx + 0.02, 0.1, 0.24, 'out')
    const at = p.t
    p.wait(0.16)
    const hit = p.t
    p.hop(cx + 0.34, 1, 0.4, 0.3).hop(cx + 0.5, 1, 0.12, 0.04).to(...exitOf(on))
    return { path: p, s: { on: at, hit, cx } }
  },
  draw(l, s) {
    const { g, pal } = l
    const c = s.cx
    const k = l.since(s.hit)
    const ex = l.at(1e9).x
    rect(g, c + 0.12, 1.21, ex - c - 0.12, 0.09, pal.ink)
    // The bough goes down with the weight, and up with the stick.
    const load = l.since(s.on) < s.hit - s.on ? 1 : l.until(s.on) < 0.24 ? smooth(1 - l.until(s.on) / 0.24) : 0
    const bend = load * 0.1 + (k < 1 ? Math.sin(k * 26) * Math.exp(-k * 5) * -0.1 : 0)
    const tip = (f: number): Pt => [-0.5 + (c + 0.76) * f, 0.24 + bend * f * f * 1.1 + 0.03 * Math.sin(f * 5)]
    taper(g, tip, (f) => 0.1 - f * 0.055, 16)
    paint(g, pal.ink)
    const n = 5 + c * 4
    for (let i = 0; i < n; i++) {
      const f = 0.1 + (0.92 * i) / n
      const [x, y] = tip(f)
      const shake = k < 0.9 ? Math.sin(k * 30 + i) * Math.exp(-k * 4) * 0.4 : Math.sin(l.clock * 1.6 + i) * 0.05
      const [u, v] = tip(f + 0.05)
      line(g, pal.ink, 0.016, [u, v], [u, v + 0.09])
      disc(g, u, v + 0.12, 0.042)
      paint(g, pal.red, pal.ink, 0.018)
      frame(g, x, y + 0.02, 1.15 - (i % 2) * 0.35 + shake, () => { curve(g, [[0, 0], [0.11, -0.045], [0.25, 0], [0.11, 0.045]], true); paint(g, pal.ink); line(g, pal.cream, 0.012, [0.05, 0], [0.2, 0]) })
    }
    // Leaves, and a few that were nearly ripe.
    if (k < 0.62) for (let i = 0; i < 7; i++) {
      const q = k / (0.42 + (i % 3) * 0.08)
      if (q > 1) continue
      const x = c - 0.2 + i * 0.1 + Math.sin(k * 9 + i) * 0.03
      const y = 0.34 + q * q * 0.84
      if (i % 2) { disc(g, x, y, 0.034); paint(g, pal.red, pal.ink, 0.014) } else frame(g, x, y, k * 8 + i, () => { oval(g, 0, 0, 0.07, 0.022); paint(g, pal.ink) })
    }
    // He has been doing it since this pot was made.
    const swing = l.until(s.hit) < 0.2 ? -0.55 + 0.75 * (1 - l.until(s.hit) / 0.2) ** 2 : k < 0.12 ? 0.2 - k : 0.08 - 0.63 * smooth(ramp01(k, 0.12, 0.8))
    const hip: Pt = [c - 0.92, 1.05]
    const hands: Pt = [c - 0.72 + swing * 0.1, 0.72 - swing * 0.08]
    const end: Pt = [c - 0.16 + swing * 0.05, 0.62 - (swing + 0.55) * 0.42]
    const back: Pt = [hands[0] - (end[0] - hands[0]) * 0.32, hands[1] - (end[1] - hands[1]) * 0.32]
    line(g, pal.ink, 0.045, back, end)
    person(g, { h: 0.96, skin: pal.ink, limb: 0.072, trunk: 0.16, head: 0.075 }, { hip, lean: 0.1 + swing * 0.16, hands: [hands, [hands[0] - 0.12, hands[1] + 0.06]], feet: [[c - 0.76, 1.45], [c - 1.1, 1.45]] }, (neck, head, r) => {
      disc(g, head[0] + 0.03, head[1] - 0.01, 0.012)
      paint(g, pal.cream)
      poly(g, [[head[0] + 0.02, head[1] + r * 0.6], [head[0] + 0.12, head[1] + r * 1.3], [head[0] - 0.02, head[1] + r * 1.1]])
      paint(g, pal.ink)
      line(g, pal.red, 0.03, [neck[0] - 0.07, neck[1] + 0.2], [neck[0] + 0.05, neck[1] + 0.24])
      for (const e of [0.06, 0.11]) line(g, pal.cream, 0.01, [neck[0] - 0.05, neck[1] + e], [neck[0] + 0.05, neck[1] + e + 0.02])
    })
    line(g, pal.ink, 0.05, [c - 1.3, 1.47], [c - 0.5, 1.47])
  },
})

/* ------------------------------------------------------------------ the margin */

/** How far round the last stroke of it is, from hanging straight down, when it is shut. */
const SHUT = -0.31
/** A letter with a way down the middle of it, for anything beginning with V: which is a V from the other side as well. */
export const initial = contraption<{ on: number; hit: number; out: number }>({
  name: 'the capital letter',
  weight: 2.1,
  on: ['RDR', 'RDRR'],
  make(_rng, on) {
    const p = new Path().to(-0.32, 0)
    const at = p.t
    p.through([[-0.32, 0], [-0.17, 0.06], [-0.03, 0.29], [0.05, 0.5]], 1.7)
    const hit = p.t
    p.through([[0.05, 0.5], [0.1, 0.62], [0.21, 0.88], [0.34, 1]], 2.1)
    const out = p.t
    p.to(...exitOf(on))
    return { path: p, s: { on: at, hit, out } }
  },
  draw(l, s) {
    const { g, pal } = l
    const ex = l.at(1e9).x
    rect(g, -0.5, 0.22, 1, 1.24, pal.gold, pal.ink, 0.03)
    rect(g, -0.45, 0.27, 0.9, 1.14, null, pal.white, 0.016)
    if (ex > 1) { curve(g, [[0.44, 1.24], [0.8, 1.27], [1.1, 1.22], [ex, 1.24]]); paint(g, null, pal.ink, 0.085); paint(g, null, pal.green, 0.05) }
    // Something growing about it, that opens as it is gone by.
    for (const [i, [a, b, x, y, r]] of ([[-0.2, 0.96, -0.34, 0.84, 0.85], [-0.06, 1.22, -0.33, 1.2, 1], [-0.06, 0.74, 0.12, 0.44, 0.75], [0.3, 1.2, 0.38, 0.92, 0.7]] as const).entries()) {
      const open = Math.max(kick(l.since(s.on + 0.1 + y * 0.34), 0.1, 1.1), 0.25)
      curve(g, [[a, b], [(a + x) / 2 + (i % 2 ? 0 : 0.03), (b + y) / 2 + 0.05], [x, y]])
      paint(g, null, pal.green, 0.028)
      for (let q = 0; q < 5; q++) { const u = (q / 5) * TAU + i; oval(g, x + Math.cos(u) * 0.05 * r * (0.5 + open), y + Math.sin(u) * 0.05 * r * (0.5 + open), 0.042 * r * (0.5 + open * 0.6), 0.03 * r, u); paint(g, i % 2 ? pal.pink : pal.white, pal.ink, 0.012) }
      disc(g, x, y, 0.028)
      paint(g, pal.gold, pal.ink, 0.012)
    }
    // Its first stroke is the way down.
    curve(g, [[-0.47, 0.2], [-0.34, 0.21], [-0.22, 0.36], [-0.1, 0.66], [0.04, 0.98], [0.2, 1.17], [0.45, 1.22], [0.46, 1.35], [0.16, 1.38], [-0.1, 1.16], [-0.26, 0.78], [-0.36, 0.48], [-0.47, 0.33]], true)
    paint(g, pal.red, pal.ink, 0.034)
    for (let i = 0; i < 8; i++) { const [x, y] = ([[-0.29, 0.42], [-0.235, 0.56], [-0.18, 0.7], [-0.12, 0.84], [-0.055, 0.98], [0.02, 1.11], [0.12, 1.22], [0.24, 1.275]] as const)[i]; disc(g, x, y, 0.018); paint(g, pal.white) }
    // Its last is on a hinge, and lets out whatever comes to it.
    const k = l.since(s.hit)
    const d = s.out - s.hit
    const swing = k < d + 0.1 ? SHUT + (0.72 - SHUT) * (k / (d + 0.1)) ** 1.5 : SHUT + (0.72 - SHUT) * Math.abs(Math.cos((k - d - 0.1) * 6.4)) * Math.exp(-(k - d - 0.1) * 3)
    frame(g, 0.38, 0.28, -swing, () => {
      poly(g, [[-0.11, -0.05], [0.09, -0.05], [0.065, 0.08], [0.05, 0.66], [0.075, 0.8], [-0.075, 0.8], [-0.06, 0.66], [-0.065, 0.08]])
      paint(g, pal.red, pal.ink, 0.034)
      for (let i = 0; i < 5; i++) { disc(g, -0.004, 0.16 + i * 0.12, 0.018); paint(g, pal.white) }
      disc(g, -0.004, 0.02, 0.028)
      paint(g, pal.gold, pal.ink, 0.014)
    })
    // And whoever looks out of the top of it.
    const look = Math.sin(l.clock * 1.3) * 0.06
    frame(g, -0.42, 0.16, look, () => {
      curve(g, [[0.02, 0.14], [-0.06, 0.02], [-0.03, -0.1], [0.07, -0.12], [0.14, -0.05], [0.12, 0.02], [0.08, 0.04], [0.1, 0.13]], true)
      paint(g, pal.green, pal.ink, 0.024)
      curve(g, [[0, -0.1], [-0.06, -0.2], [0.04, -0.13]], true)
      paint(g, pal.green, pal.ink, 0.018)
      disc(g, 0.045, -0.055, 0.016)
      paint(g, pal.white, pal.ink, 0.01)
    })
  },
})

/* ------------------------------------------------------------------ the notebook */

const timber = (g: G, pal: Pal, a: Pt, b: Pt, w: number) => {
  frame(g, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
    const n = Math.hypot(b[0] - a[0], b[1] - a[1])
    rect(g, 0, -w / 2, n, w, pal.wood, pal.ink, 0.022)
    g.globalAlpha *= 0.4
    for (let x = 0.05; x < n - 0.03; x += 0.08) line(g, pal.ink, 0.011, [x, w / 2], [x + 0.04, 0])
    g.globalAlpha /= 0.4
  })
}
/** Where the hammer is hung from, where the snail turns, and how far round it is that it is dropped. */
const [HANGER, SNAIL]: [Pt, Pt] = [[1.5, 0.02], [1.16, 0.93]]
const FALLS = 0.1
/** It goes up slowly and it comes down all at once, for ever; and there is a drawing of it on folio 21. */
export const hammer = contraption<{ hit: number; cx: number }>({
  name: 'the hammer and the snail',
  weight: 4.5,
  on: ['RUR', 'RURR', 'RRUR', 'RRURR'],
  clear: (on) => (on.startsWith('RR') ? [[0, -1], [2, 0], [2, 1]] : [[1, 0], [1, 1]]),
  make(_rng, on) {
    const cx = on.startsWith('RR') ? 1 : 0
    const p = new Path().to(cx - 0.08, 0.03).wait(0.1)
    const hit = p.t
    p.hop(cx + 0.34, -1, 0.46, 0.34).to(...exitOf(on))
    return { path: p, s: { hit, cx } }
  },
  draw(l, s) { frame(l.g, s.cx, 0, 0, () => pounding(l, s)) },
})
function pounding(l: Live, s: { hit: number; cx: number }): void {
  const { g, pal } = l
  const k = l.since(s.hit)
  const ex = l.at(1e9).x - s.cx
  const down = l.until(s.hit) < FALLS ? (1 - l.until(s.hit) / FALLS) ** 2 : 1
  // Up it goes while the snail goes round under it; and then there is no more snail.
  const f = k > l.T - FALLS ? 1 : k / (l.T - FALLS)
  const high = k > l.T - FALLS ? 0.55 * (1 - down) : 0.55 * smooth(ramp01(f, 0.12, 1)) + kick(k, 0.03, 0.2) * 0.06
  if (s.cx) timber(g, pal, [-1.5, 0.25], [-0.36, 0.25], 0.07)
  timber(g, pal, [0.3, -0.75], [ex, -0.75], 0.07)
  timber(g, pal, [1.5, 1.46], [HANGER[0], -0.16], 0.09)
  timber(g, pal, [0.62, 1.46], [0.62, 0.62], 0.08)
  timber(g, pal, [0.5, 1.44], [1.62, 1.44], 0.08)
  // The snail.
  frame(g, SNAIL[0], SNAIL[1], f * TAU - 1.9, () => {
    const at = (q: number): Pt => { const r = 0.2 + q * 0.27; return [Math.cos(-q * TAU) * r, Math.sin(-q * TAU) * r] }
    curve(g, Array.from({ length: 22 }, (_, i) => at(i / 21)))
    g.lineTo(0.2, 0)
    g.closePath()
    paint(g, pal.wash, pal.ink, 0.028)
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; line(g, pal.ink, 0.018, [Math.cos(a) * 0.06, Math.sin(a) * 0.06], [Math.cos(a) * 0.17, Math.sin(a) * 0.17]) }
    disc(g, 0, 0, 0.065)
    paint(g, pal.ground, pal.ink, 0.024)
  })
  timber(g, pal, [SNAIL[0], SNAIL[1]], [SNAIL[0], 1.42], 0.06)
  // What it lifts.
  frame(g, HANGER[0], HANGER[1], high, () => {
    timber(g, pal, [-0.86, 0], [0.1, 0], 0.085)
    poly(g, [[-0.93, -0.17], [-0.7, -0.17], [-0.68, 0.19], [-0.95, 0.19]])
    paint(g, pal.dark, pal.ink, 0.028)
    for (const y of [-0.09, 0.1]) line(g, pal.wash, 0.02, [-0.92, y], [-0.7, y])
    timber(g, pal, [SNAIL[0] - HANGER[0], 0.03], [SNAIL[0] - HANGER[0], 0.3], 0.07)
  })
  disc(g, HANGER[0], HANGER[1], 0.045)
  paint(g, pal.red, pal.ink, 0.02)
  // What it lands on, and what is on the other end of that.
  const tip = 0.3 * kick(k, 0.05, 0.6) - (k > 0.6 ? wobble(k - 0.6, 0.5, 2) * 0.03 : 0)
  poly(g, [[0.36, 0.62], [0.46, 0.3], [0.56, 0.62]])
  paint(g, pal.wash, pal.ink, 0.024)
  frame(g, 0.46, 0.33, tip, () => {
    timber(g, pal, [-0.58, -0.02], [0.3, 0.02], 0.07)
    curve(g, [[-0.74, -0.14], [-0.68, -0.05], [-0.54, -0.03], [-0.4, -0.05], [-0.34, -0.14]])
    paint(g, null, pal.ink, 0.05)
  })
  if (k < 0.3) for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.5; const r = 0.2 + k * 0.5; line(g, pal.red, 0.024, [0.7 + Math.cos(a) * r, 0.26 + Math.sin(a) * r * 0.6], [0.7 + Math.cos(a) * (r + 0.09), 0.26 + Math.sin(a) * (r + 0.09) * 0.6]) }
}

/* ------------------------------------------------------------------ the print */

/** He weighs what four people do. He puts one foot down, and whatever is on the drum is on the next floor. */
export const wrestler = contraption<{ on: number; hit: number; cx: number }>({
  name: 'the wrestler',
  weight: 4.2,
  on: ['RUR', 'RURR', 'RRUR', 'RRURR'],
  clear: (on) => (on.startsWith('RR') ? [[1, 1], [2, 0], [2, 1]] : [[0, 1], [1, 0], [1, 1]]),
  make(_rng, on) {
    const cx = on.startsWith('RR') ? 1 : 0
    const p = new Path().to(cx - 0.02, 0)
    const at = p.t
    p.wait(0.2)
    const hit = p.t
    p.hop(cx + 0.36, -1, 0.5, 0.36).to(...exitOf(on))
    return { path: p, s: { on: at, hit, cx } }
  },
  draw(l, s) {
    const { g, pal } = l
    const k = l.since(s.hit)
    const u = l.until(s.hit)
    const ex = l.at(1e9).x
    const plank = (a: number, b: number, y: number) => { for (const [ink, w] of [[pal.ink, 0.1], [pal.foam, 0.055]] as const) line(g, ink, w, [a, y], [b, y]) }
    if (s.cx) plank(-0.46, s.cx - 0.36, 0.25)
    plank(s.cx + 0.3, ex - 0.04, -0.75)
    // Up, a good look round, and down.
    const up = u < 0.62 ? smooth(1 - Math.max(0, u - 0.07) / 0.55) * (u < 0.07 ? (u / 0.07) ** 0.6 : 1) : 0
    const thud = kick(k, 0.03, 0.4)
    frame(g, s.cx, 0, 0, () => {
      // The drum, on its trestle; it jumps as well.
      const y = -thud * 0.07
      for (const [a, b] of [[-0.24, 0.2], [0.24, -0.2]] as const) { line(g, pal.ink, 0.075, [a, 1.44], [b, 0.72]); line(g, pal.sky, 0.034, [a, 1.44], [b, 0.72]) }
      curve(g, [[-0.25, 0.24 + y], [-0.36, 0.46 + y], [-0.25, 0.7 + y], [0.25, 0.7 + y], [0.36, 0.46 + y], [0.25, 0.24 + y]], true)
      paint(g, pal.red, pal.ink, 0.04)
      for (const v of [0.24, 0.7]) { oval(g, 0, v + y, 0.27, 0.05); paint(g, pal.foam, pal.ink, 0.036) }
      for (let i = -3; i <= 3; i++) { disc(g, i * 0.085, 0.33 + y + Math.abs(i) * -0.004, 0.016); paint(g, pal.ink) }
      curve(g, [[-0.05, 0.5 + y], [0.02, 0.42 + y], [0.09, 0.5 + y], [0.02, 0.57 + y]], true)
      paint(g, null, pal.foam, 0.024)
      line(g, pal.ink, 0.045, [-0.4, 1.45], [1.5, 1.45])
      const sway = up * 0.14
      const [bx, by] = [0.98 + sway, 0.62 + up * 0.02 + thud * 0.05]
      const flesh = pal.foam
      const limb = (w: number, ...pts: Pt[]) => { curve(g, pts); paint(g, null, pal.ink, w + 0.06); curve(g, pts); paint(g, null, flesh, w) }
      // One leg like a post, and the other wherever he wants it.
      const foot: Pt = [0.66 - up * 0.16, 1.38 - up * 0.72]
      limb(0.22, [bx + 0.12, by + 0.26], [1.3 + sway * 0.4, 1.02], [1.3, 1.36])
      limb(0.22, [bx - 0.12, by + 0.26], [0.62 - up * 0.02, 1.04 - up * 0.36], foot)
      oval(g, foot[0] - 0.05, foot[1] + 0.02, 0.11, 0.055, -up * 0.5)
      paint(g, flesh, pal.ink, 0.03)
      oval(g, 1.33, 1.4, 0.11, 0.05)
      paint(g, flesh, pal.ink, 0.03)
      frame(g, bx, by, up * 0.2, () => {
        curve(g, [[-0.2, -0.32], [-0.33, -0.12], [-0.36, 0.12], [-0.22, 0.34], [0, 0.39], [0.22, 0.34], [0.36, 0.12], [0.33, -0.12], [0.2, -0.32], [0, -0.36]], true)
        paint(g, flesh, pal.ink, 0.036)
        // What he is wearing, which is a belt.
        curve(g, [[-0.35, 0.17], [0, 0.29], [0.35, 0.17], [0.27, 0.33], [0.1, 0.4], [0, 0.46], [-0.1, 0.4], [-0.27, 0.33]], true)
        paint(g, pal.green, pal.ink, 0.034)
        for (let i = -3; i <= 3; i++) line(g, pal.red, 0.024, [i * 0.05, 0.36 - Math.abs(i) * 0.016], [i * 0.062 + Math.sin(l.clock * 6 + i) * 0.01 - up * 0.06, 0.54 - Math.abs(i) * 0.012])
        for (const e of [-1, 1]) { curve(g, [[e * 0.05, -0.13], [e * 0.14, -0.06], [e * 0.25, -0.13]]); paint(g, null, pal.ink, 0.02) }
        disc(g, 0, 0.13, 0.016)
        paint(g, pal.ink)
        // His arms, his chins, and his hair, which is done like a leaf of the gingko.
        limb(0.12, [-0.27, -0.22], [-0.42, -0.02 - up * 0.14], [-0.33, 0.2 - up * 0.34])
        limb(0.12, [0.27, -0.22], [0.43, 0.0], [0.33, 0.24])
        disc(g, 0, -0.42, 0.145)
        paint(g, flesh, pal.ink, 0.034)
        curve(g, [[-0.15, -0.43], [-0.11, -0.56], [0, -0.6], [0.11, -0.56], [0.15, -0.43], [0.06, -0.51], [-0.06, -0.51]], true)
        paint(g, pal.ink)
        curve(g, [[-0.03, -0.58], [-0.1, -0.69], [0, -0.66], [0.1, -0.69], [0.03, -0.58]], true)
        paint(g, pal.ink)
        const strain = Math.max(up, thud)
        for (const e of [-1, 1]) line(g, pal.ink, 0.024, [e * 0.03, -0.42 + strain * 0.012], [e * 0.085, -0.445 - strain * 0.015])
        line(g, pal.ink, 0.022, [-0.035 - strain * 0.015, -0.34], [0.035 + strain * 0.015, -0.34])
        for (const e of [-1, 1]) { oval(g, e * 0.09, -0.38, 0.026, 0.018); paint(g, pal.sky) }
      })
      // The floor has something to say about it.
      if (k < 0.5) for (const e of [-1, 1]) for (let i = 0; i < 3; i++) { const q = k / 0.5; disc(g, 0.6 + e * (0.14 + q * (0.16 + i * 0.08)), 1.42 - q * i * 0.06, 0.055 * (1 - q)); paint(g, pal.foam, pal.ink, 0.018) }
    })
  },
})
