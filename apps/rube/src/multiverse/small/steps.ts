import { makeRng } from '../../../../../src/core/rng'
import { contraption, curve, disc, elbow, exitOf, frame, kick, line, oval, paint, Path, poly, ramp01, rect, smooth, TAU, wobble, type G, type Live, type Pal, type Pt } from '../kit'
import { figure, type Step } from '../canon'
import { person, stride, taper } from '../figures'
import { shelf, stem } from '../great/middle'
import { fingers } from '../great/old'

/** Another way up or down a step, for some of the oldest. */

/* ------------------------------------------------------------------ the cave */

/** Where its neck is; and, from there, the dip behind its horn and the end of the horn, as it holds its head up. */
const [NECK, DIP, POINT]: [Pt, Pt, Pt] = [[0.56, 0.44], [0.41, -0.29], [0.88, -0.36]]
const nodded = ([x, y]: Pt, a: number): Pt => [NECK[0] + x * Math.cos(a) - y * Math.sin(a), NECK[1] + x * Math.sin(a) + y * Math.cos(a)]
/** How he holds his head: up, then down for the ball to be off along the horn, and lower yet to be rid of it. */
const [UP, DOWN, LOW] = [-0.06, 0.86, 1.22]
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
    const a = k < d ? UP + (DOWN - UP) * (k / d) ** 2 : k < d + 0.32 ? DOWN + (LOW - DOWN) * Math.sin(((k - d) / 0.32) * (Math.PI / 2)) : LOW + (UP - LOW) * smooth(ramp01(k, d + 0.32, d + 1)) + wobble(Math.max(0, k - d - 1), 0.3, 2) * 0.05
    const ex = l.at(1e9).x
    fingers(g, pal, 1.33, ex, 1.29)
    const step = kick(l.since(s.off + 0.1), 0.1, 0.5) * 0.03
    // Out of the body, with no line across the top.
    const leg = (x: number, y: number, ink: string) => {
      const pts: Pt[] = [[x - 0.13, y], [x - 0.1, 1.2], [x - 0.13, 1.4], [x - 0.09, 1.44], [x + 0.05, 1.44], [x + 0.08, 1.4], [x + 0.1, 1.2], [x + 0.14, y]]
      curve(g, pts)
      paint(g, ink)
      curve(g, pts)
      paint(g, null, pal.ink, 0.04)
    }
    leg(0.14, 0.99, pal.dark)
    leg(0.57, 0.94, pal.dark)
    // The body of him, the hump, and all that he has under it.
    curve(g, [[-0.42, 0.5], [-0.38, 0.27], [-0.1, 0.17], [0.24, 0.2], [0.5, 0.13 - step], [0.62, 0.37], [0.735, 0.56], [0.735, 0.84], [0.62, 1.06], [0.2, 1.14], [-0.2, 1.08], [-0.42, 0.86]], true)
    paint(g, pal.red, pal.ink, 0.045)
    const rng = makeRng('wool')
    g.save()
    g.globalAlpha *= 0.75
    for (let i = 0; i < 26; i++) { const x = -0.34 + i * 0.042; const y = 1.02 + Math.sin((i / 25) * Math.PI) * 0.06; line(g, pal.ink, 0.024, [x, y - 0.03], [x - 0.02 + rng.range(-0.02, 0.02), y + rng.range(0.08, 0.16)]) }
    g.globalAlpha *= 0.55
    for (let i = 0; i < 34; i++) { const [x, y] = [rng.range(-0.3, 0.7), rng.range(0.36, 0.94)]; line(g, pal.ink, 0.02, [x, y], [x - 0.02, y + 0.08]) }
    g.restore()
    leg(-0.22, 0.99, pal.red)
    leg(0.42, 1.0, pal.red)
    curve(g, [[-0.4, 0.44], [-0.5, 0.6], [-0.47, 0.82]])
    paint(g, null, pal.ink, 0.045)
    frame(g, NECK[0], NECK[1], a, () => {
      // Where the line of the neck leaves the hump, and where his jaw comes back to his chest, and that is all of him that moves.
      const on = (x: number, y: number): Pt => { const [p, q] = [x - NECK[0], y - NECK[1]]; return [p * Math.cos(a) + q * Math.sin(a), q * Math.cos(a) - p * Math.sin(a)] }
      const low = (a - UP) / (DOWN - UP)
      // Two horns, the small ear that this kind has, and a small eye.
      for (const [pts, ink] of [[[[0.28, -0.05], [0.3, -0.24], [0.25, -0.36], [0.37, -0.22], [0.42, -0.03]], pal.dark], [[[0.5, 0.05], [0.68, -0.08], [0.81, -0.24], [0.88, -0.44], [0.93, -0.18], [0.83, 0.06], [0.68, 0.17]], pal.white]] as const) { curve(g, pts as unknown as Pt[], true); if (ink === pal.white) { paint(g, ink, pal.ink, 0.042) } }
      curve(g, [[0.05, -0.15], [0.085, -0.345], [0.2, -0.12]])
      paint(g, pal.red, pal.ink, 0.042)
      curve(g, [on(0.5, 0.13 - step), on(0.68, 0.24), [0.24, -0.12], [0.42, -0.04], [0.62, 0.06], [0.74, 0.2], [0.68, 0.34], [0.44, 0.36], low < 1 ? on(0.735 - low * 0.161, 0.83 + low * 0.178) : [0.44, 0.36]])
      paint(g, pal.red, pal.ink, 0.045)
      curve(g, [[0.44, 0.02], [0.48, -0.04], [0.52, -0.09], [0.56, -0.04], [0.58, 0.05]], true)
      paint(g, pal.white, pal.ink, 0.034)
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
    const [c, n] = [Math.cos(tilt), Math.sin(tilt)]
    const m = (a[1] - b[1]) / (b[0] - a[0])
    // The ramp is as far below the ball as the sledge is thick, and comes up to the level here.
    const [LEVEL, FLOOR] = [-0.75, 0.47]
    const brow = b[0] + (0.277 - 0.25 * c) / -n
    const ground = (at: number) => Math.max(LEVEL, LEVEL + m * (brow - at))
    const foot = brow - (FLOOR - LEVEL) / m
    rect(g, -0.465, 0.21, brow - (0.29 - LEVEL) / m + 0.53, 0.08, pal.gold, pal.ink, 0.024)
    // Where the ball sits on the sledge, and the nose of that, that the rope is tied to.
    const seat: Pt = [a[0] + (b[0] - a[0]) * up - n * 0.2, a[1] + (b[1] - a[1]) * up + c * 0.2]
    const nose: Pt = [seat[0] + 0.385 * c + 0.09 * n, seat[1] + 0.385 * n - 0.09 * c]
    // The two of them are on the far side of the ramp, out of the way of everything that goes up it.
    const pull = k < d ? Math.min(1, k / 0.08, (d - k) / 0.08) : 0
    const haul = Math.sin((k / d) * TAU * 3 - 1.2) * pull
    const man: Pt = [ex - 0.2, LEVEL - 0.025]
    // The rope comes up to his belt: his hands go past each other along it with every pull, and back again when he lets it out.
    const belt: Pt = [man[0] - 0.12 + haul * 0.03, man[1] - 0.4]
    const rope = Math.hypot(nose[0] - belt[0], nose[1] - belt[1])
    const hold = (q: number): Pt => [belt[0] + ((nose[0] - belt[0]) * q) / rope, belt[1] + ((nose[1] - belt[1]) * q) / rope]
    const past = Math.cos(up * Math.PI * 3) * 0.05
    const hands: [Pt, Pt] = [hold(0.055 + past), hold(0.055 - past)]
    const both = { skin: pal.skin, ink: pal.ink, lw: 0.016, stout: 1.15, kilt: pal.white, hair: 'round' } as const
    figure(g, { h: 0.74, ...both }, { hip: [man[0] + 0.01 + haul * 0.04, man[1] - 0.35], face: -1, lean: -0.2 - haul * 0.12, square: 0.6, hands, feet: [[man[0] + 0.09, man[1]], [man[0] - 0.1, man[1]]] })
    // He reaches the level on the second pull, lets the sledge by, and goes back down after it, with his feet together to turn. Each foot plants at its own height on the ramp, and as that lies.
    const start = a[0] + 0.46
    const distance = ex - 0.7 - start
    const step = distance / Math.round(distance / 0.16)
    const px = start + (k < d ? distance * Math.min(1, up * 1.5) : Math.min(distance, (b[0] - a[0]) * up))
    const face = k < d ? 1 : 1 - 2 * (1 - smooth(ramp01(up, 0.6, 0.85))) * (1 - smooth(ramp01(k, l.T - 0.16, l.T)))
    const f = (px - start) / (2 * step)
    const py = ground(px) - 0.025 - Math.abs(Math.sin(f * TAU)) * 0.012
    const feet = stride(0, 0, f, step, 0.45).map(([u, v]): Step => {
      const at = px + u * Math.abs(face)
      const lie = at < brow ? tilt : 0
      return [at + Math.sin(lie) * 0.029, ground(at) - 0.022 + v + 0.029 * (1 - Math.cos(lie)), lie * Math.sign(face)]
    }) as [Step, Step]
    const pour = k < d ? smooth(ramp01(k, 0, 0.12)) : 1 - smooth(ramp01(k, d, d + 0.15))
    const jar: Pt = [px + 0.175 * face, py - 0.4]
    if (pour > 0.5) {
      const [qx, qy] = [jar[0] + 0.1, jar[1] + 0.01]
      const drop = 0.02 * smooth(ramp01(pour, 0.5, 1))
      for (let i = 0; i < 6; i++) {
        const q = (l.clock * 5 + i / 6) % 1
        disc(g, qx + q * 0.05, qy + q * q * (ground(qx + 0.05) - qy), drop)
        paint(g, pal.green)
      }
    }
    const grip: Pt = [px + 0.14 * face, py - 0.425]
    figure(g, { h: 0.68, ...both }, { hip: [px - 0.02 * face, py - 0.32], face, lean: 0.08 + pour * 0.08, square: 0.7, hands: [grip, [px + 0.17 * face, py - 0.34]], feet })
    frame(g, ...jar, pour * 1.5, () => {
      curve(g, [[-0.026, -0.105], [0.026, -0.105], [0.02, -0.075], [0.058, -0.03], [0.05, 0.035], [0.022, 0.09], [-0.022, 0.09], [-0.05, 0.035], [-0.058, -0.03], [-0.02, -0.075]], true)
      paint(g, pal.green, pal.ink, 0.018)
    })
    disc(g, ...grip, 0.022)
    paint(g, pal.skin, pal.ink, 0.014)
    // The ramp, which is brick, and its top.
    poly(g, [[foot, FLOOR], [brow, LEVEL], [ex - 0.035, LEVEL], [ex - 0.035, -0.6], [b[0] + 0.3, -0.6], [b[0] + 0.3, FLOOR]])
    paint(g, pal.pale, pal.ink, 0.026)
    g.save()
    g.clip()
    for (let r = 0; r < 9; r++) { const v = 0.46 - r * 0.14; line(g, pal.ink, 0.014, [foot, v], [ex, v]); for (let q = 0; q < 12; q++) { const u = foot + q * 0.24 + (r % 2) * 0.12; line(g, pal.ink, 0.014, [u, v], [u, v - 0.14]) } }
    g.restore()
    line(g, pal.ink, 0.05, [foot, FLOOR], [brow, LEVEL], [ex - 0.05, LEVEL])
    // What he has of the rope is in front of him, a turn on top of a turn.
    const fore = hands[past > 0 ? 0 : 1]
    const turns = 0.4 + up * 3
    const coil = Array.from({ length: 25 }, (_, i): Pt => { const q = (i / 24) * turns; return [man[0] - 0.25 + 0.065 * Math.cos(q * TAU), -0.8 - q * 0.034 + 0.02 * Math.sin(q * TAU)] })
    const last = coil[24]
    curve(g, [...coil, [(last[0] + belt[0]) / 2 + 0.02, (last[1] + belt[1]) / 2], belt])
    paint(g, null, pal.ink, 0.024)
    curve(g, [nose, [(nose[0] + fore[0]) / 2, (nose[1] + fore[1]) / 2 + 0.02 + 0.06 * (1 - pull)], fore])
    paint(g, null, pal.ink, 0.026)
    line(g, pal.ink, 0.026, fore, belt)
    for (const h of hands) { disc(g, ...h, 0.025); paint(g, pal.skin, pal.ink, 0.014) }
    // The sledge, which lies along the slope to the last, and has a wedge on it either side of the ball.
    frame(g, ...seat, tilt, () => {
      for (const q of [-1, 1]) { poly(g, [[q * 0.1, 0.02], [q * 0.27, 0.02], [q * 0.18, -0.085]]); paint(g, pal.gold, pal.ink, 0.018) }
      curve(g, [[-0.34, 0.03], [0.24, 0.03], [0.35, -0.012], [0.385, -0.09]])
      paint(g, null, pal.ink, 0.064)
      paint(g, null, pal.red, 0.03)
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
    rect(g, c + 0.12, 1.21, ex - c - 0.12, 0.1, pal.ink)
    // The bough goes down with the weight, and up with the stick.
    const load = l.since(s.on) < s.hit - s.on ? 1 : l.until(s.on) < 0.24 ? smooth(1 - l.until(s.on) / 0.24) : 0
    const bend = load * 0.1 + (k < 1 ? Math.cos(k * 26) * Math.exp(-k * 5) * 0.1 : 0)
    const tip = (f: number): Pt => [-0.5 + (c + 0.76) * f, 0.24 + bend * f * f * 1.1 + 0.03 * Math.sin(f * 5)]
    taper(g, tip, (f) => 0.1 - f * 0.055, 16)
    paint(g, pal.ink)
    const n = 5 + c * 4
    for (let i = 0; i < n; i++) {
      const f = 0.1 + (0.92 * i) / n
      const [x, y] = tip(f)
      const shake = Math.sin(k * 30) * Math.exp(-k * 4) * (i % 2 ? 0.4 : -0.3) + Math.sin(l.clock * 1.6 + i) * 0.05
      const [u, v] = tip(f + 0.05)
      line(g, pal.ink, 0.016, [u, v], [u, v + 0.09])
      // The ripe ones come away, and there is another by the time he is back.
      const ripe = i < n - 3 ? 1 : smooth(ramp01(k, 0.75, 1.2))
      if (ripe) { disc(g, u, v + 0.12, 0.042 * ripe); paint(g, pal.red, pal.ink, 0.018) }
      frame(g, x, y + 0.02, 1.15 - (i % 2) * 0.35 + shake, () => { curve(g, [[0, 0], [0.11, -0.045], [0.25, 0], [0.11, 0.045]], true); paint(g, pal.ink); line(g, pal.cream, 0.012, [0.05, 0], [0.2, 0]) })
    }
    // Those, and a leaf or two, from where they were.
    for (let i = n - 3; i < n; i++) for (const leaf of [false, true]) {
      const q = k / (0.42 + (i % 3) * 0.05 + (leaf ? 0.16 : 0))
      if (q >= 1) continue
      const [u, v] = tip(0.1 + (0.92 * i) / n + (leaf ? 0 : 0.05))
      const [x, y] = [u + (leaf ? 0.05 + Math.sin(k * 9 + i) * 0.03 - Math.sin(i) * 0.03 : 0), v + 0.12 + q * q * (1.05 - v)]
      // It goes to nothing, the way the next one comes.
      const left = 1 - ramp01(q, 0.85, 1)
      frame(g, x, y, leaf ? 1.15 + k * 8 : 0, () => {
        if (leaf) { oval(g, 0, 0, 0.09, 0.026); paint(g, pal.ink) }
        else { disc(g, 0, 0, 0.042); paint(g, pal.red, pal.ink, 0.018) }
      }, left)
    }
    // He has been doing it since this pot was made.
    const swing = l.until(s.hit) < 0.2 ? -0.55 + 0.75 * (1 - l.until(s.hit) / 0.2) ** 2 : k < 0.12 ? 0.2 - k : 0.08 - 0.63 * smooth(ramp01(k, 0.12, 0.8))
    const hip: Pt = [c - 1.02, 1.05]
    const hands: Pt = [c - 0.66 + swing * 0.08, 0.72 - swing * 0.08]
    const end: Pt = [c - 0.16 + swing * 0.05, 0.62 - (swing + 0.55) * 0.42]
    const along = (q: number): Pt => { const w = q / Math.hypot(end[0] - hands[0], end[1] - hands[1]); return [hands[0] + (end[0] - hands[0]) * w, hands[1] + (end[1] - hands[1]) * w] }
    line(g, pal.ink, 0.045, along(-0.26), end)
    person(g, { h: 0.96, skin: pal.ink, limb: 0.072, trunk: 0.16, head: 0.075 }, { hip, lean: 0.1 + swing * 0.16, hands: [hands, along(-0.17)], feet: [[c - 0.84, 1.45], [c - 1.2, 1.45]] }, (neck, head, r) => {
      disc(g, head[0] + 0.03, head[1] - 0.01, 0.012)
      paint(g, pal.cream)
      poly(g, [[head[0] + 0.02, head[1] + r * 0.6], [head[0] + 0.12, head[1] + r * 1.3], [head[0] - 0.02, head[1] + r * 1.1]])
      paint(g, pal.ink)
      line(g, pal.red, 0.03, [neck[0] - 0.07, neck[1] + 0.2], [neck[0] + 0.05, neck[1] + 0.24])
      for (const e of [0.06, 0.11]) line(g, pal.cream, 0.01, [neck[0] - 0.05, neck[1] + e], [neck[0] + 0.05, neck[1] + e + 0.02])
    })
    // The ground he is on is a step down from where they land.
    line(g, pal.ink, 0.07, [c + 0.155, 1.25], [c + 0.155, 1.47], [c - 1.38, 1.47])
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
  spills: () => [[1, 1]],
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
    if (ex > 1) stem(l, [0.4, 1.28], [0.76, 1.27], [1.1, 1.225], [ex, 1.225])
    // Something growing about it, that opens as it is gone by.
    for (const [i, [a, b, x, y, r]] of ([[-0.2, 0.96, -0.34, 0.84, 0.85], [-0.06, 1.22, -0.33, 1.2, 1], [-0.06, 0.74, 0.12, 0.44, 0.75], [0.3, 1.2, 0.38, 0.92, 0.7]] as const).entries()) {
      const open = Math.max(kick(l.since(s.on + y * 0.34), 0.35, 1.5), 0.25)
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
    const swing = k < d + 0.1 ? SHUT + (0.72 - SHUT) * (k / (d + 0.1)) ** 1.5 : SHUT + (0.72 - SHUT) * Math.abs(Math.cos((k - d - 0.1) * 6.4)) * Math.exp(-(k - d - 0.1) * 3) * smooth(ramp01(l.until(s.hit), 0, 0.3))
    frame(g, 0.38, 0.28, -swing, () => {
      poly(g, [[-0.045, -0.035], [0.045, -0.035], [0.065, 0.03], [0.05, 0.66], [0.075, 0.8], [-0.075, 0.8], [-0.06, 0.66], [-0.065, 0.03]])
      paint(g, pal.red, pal.ink, 0.034)
      for (let i = 0; i < 5; i++) { disc(g, -0.004, 0.16 + i * 0.12, 0.018); paint(g, pal.white) }
      disc(g, -0.004, 0.02, 0.028)
      paint(g, pal.gold, pal.ink, 0.014)
    })
    // And whoever looks out of the top of it, at what is coming.
    const look = Math.sin(l.clock * 1.3) * 0.06
    curve(g, [[0.3, 0.26], [0.32, 0.12], [0.3 + look * 0.4, -0.02], [0.4 + look * 0.4, -0.04], [0.45, 0.1], [0.46, 0.26]], true)
    paint(g, pal.red, pal.ink, 0.026)
    rect(g, 0.28, 0.17, 0.2, 0.05, pal.gold, pal.ink, 0.018)
    frame(g, 0.36 + look * 0.4, -0.04, look, () => {
      curve(g, [[0.06, -0.1], [0.17, -0.2], [0.13, -0.06]], true)
      paint(g, pal.red, pal.ink, 0.018)
      curve(g, [[0.05, 0.05], [-0.08, 0.055], [-0.18, 0.09], [-0.17, 0.045], [-0.02, 0.0]], true)
      paint(g, pal.red, pal.ink, 0.02)
      curve(g, [[0.1, 0.06], [0.11, -0.08], [0.02, -0.13], [-0.08, -0.08], [-0.2, -0.05], [-0.21, 0.01], [-0.08, 0.025], [0.0, 0.05]], true)
      paint(g, pal.red, pal.ink, 0.024)
      disc(g, -0.01, -0.06, 0.02)
      paint(g, pal.white, pal.ink, 0.012)
      disc(g, -0.175, -0.025, 0.009)
      paint(g, pal.ink)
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
  spills: (on) => (on.startsWith('RR') ? [[3, 0], [3, 1]] : [[2, 0], [2, 1]]),
  make(_rng, on) {
    const cx = on.startsWith('RR') ? 1 : 0
    const p = new Path().to(cx - 0.08, 0.03).wait(0.1)
    const hit = p.t
    p.hop(cx + 0.34, -1, 0.46, 0.34).to(...exitOf(on))
    return { path: p, s: { hit, cx } }
  },
  draw(l, s) { frame(l.g, s.cx, 0, 0, () => pounding(l, s)) },
})
/** The foot of the peg under its arm, from the middle of the snail, with the arm `h` up from level; and how far up the snail has it, `f` of the way round. */
const peg = (h: number): Pt => [HANGER[0] - SNAIL[0] - 0.34 * Math.cos(h) - 0.61 * Math.sin(h), HANGER[1] - SNAIL[1] - 0.34 * Math.sin(h) + 0.61 * Math.cos(h)]
const DROP = -1.95
const lifted = (f: number): number => {
  let [lo, hi] = [-0.15, 0.4]
  for (let i = 0; i < 14; i++) {
    const h = (lo + hi) / 2
    const [x, y] = peg(h)
    if (Math.hypot(x, y) < 0.2 + 0.27 * Math.min(1, f + (Math.atan2(y, x) - DROP) / TAU)) lo = h
    else hi = h
  }
  return lo
}
function pounding(l: Live, s: { hit: number; cx: number }): void {
  const { g, pal } = l
  const k = l.since(s.hit)
  const ex = l.at(1e9).x - s.cx
  const down = l.until(s.hit) < FALLS ? (1 - l.until(s.hit) / FALLS) ** 2 : 0
  // Up it goes while the snail goes round under it; and then there is no more snail, and it is down on the end of the plank and takes that with it.
  const f = k > l.T - FALLS ? 1 : k / (l.T - FALLS)
  const high = k < 0.05 ? -0.1 - k : lifted(f) * (1 - down) - 0.1 * down
  timber(g, pal, [-0.464 - s.cx, 0.25], [-0.28, 0.25], 0.07)
  timber(g, pal, [0.34, -0.75], [ex - 0.036, -0.75], 0.07)
  timber(g, pal, [1.5, 1.46], [HANGER[0], -0.16], 0.09)
  timber(g, pal, [0.62, 1.46], [0.62, 0.62], 0.08)
  timber(g, pal, [0.33, 0.595], [0.68, 0.595], 0.07)
  timber(g, pal, [0.5, 1.44], [1.62, 1.44], 0.08)
  // The snail.
  frame(g, SNAIL[0], SNAIL[1], DROP - f * TAU, () => {
    curve(g, Array.from({ length: 22 }, (_, i): Pt => { const [r, a] = [0.2 + (i / 21) * 0.27, (i / 21) * TAU]; return [Math.cos(a) * r, Math.sin(a) * r] }))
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
    timber(g, pal, [-0.34, 0.03], [-0.34, 0.61], 0.07)
  })
  disc(g, HANGER[0], HANGER[1], 0.045)
  paint(g, pal.red, pal.ink, 0.02)
  // What it lands on, and what is on the other end of that.
  const tip = Math.max(0, Math.min(0.3, (0.19 * Math.cos(high) - 0.95 * Math.sin(high) - 0.282) / 0.147))
  poly(g, [[0.36, 0.56], [0.46, 0.3], [0.56, 0.56]])
  paint(g, pal.wash, pal.ink, 0.024)
  frame(g, 0.46, 0.33, tip, () => {
    timber(g, pal, [-0.58, -0.02], [0.3, 0.02], 0.07)
    curve(g, [[-0.74, -0.085], [-0.68, -0.054], [-0.54, -0.03], [-0.4, -0.05], [-0.34, -0.14]])
    paint(g, null, pal.ink, 0.05)
  })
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
    if (s.cx) shelf(l, -0.5, s.cx - 0.36)
    shelf(l, s.cx + 0.3, ex, -1)
    // Up, a good look round, and down.
    const up = smooth(ramp01(0.62 - u, 0, 0.52)) * (1 - ramp01(0.1 - u, 0, 0.1) ** 2)
    const thud = kick(k, 0.06, 0.4)
    frame(g, s.cx, 0, 0, () => {
      // The drum, on its trestle; it jumps as well.
      const y = -thud * 0.07
      for (const [a, b] of [[-0.24, 0.2], [0.24, -0.2]] as const) { line(g, pal.ink, 0.075, [a, 1.425], [b, 0.72]); line(g, pal.sky, 0.034, [a, 1.425], [b, 0.72]) }
      curve(g, [[-0.25, 0.24 + y], [-0.36, 0.46 + y], [-0.25, 0.7 + y], [0.25, 0.7 + y], [0.36, 0.46 + y], [0.25, 0.24 + y]], true)
      paint(g, pal.red, pal.ink, 0.04)
      for (const v of [0.24, 0.7]) { oval(g, 0, v + y, 0.27, 0.05); paint(g, pal.foam, pal.ink, 0.036) }
      for (let i = -3; i <= 3; i++) { disc(g, i * 0.085, 0.33 + y + Math.abs(i) * -0.004, 0.016); paint(g, pal.ink) }
      curve(g, [[-0.05, 0.5 + y], [0.02, 0.42 + y], [0.09, 0.5 + y], [0.02, 0.57 + y]], true)
      paint(g, null, pal.foam, 0.024)
      line(g, pal.ink, 0.045, [-0.4, 1.45], [1.5, 1.45])
      // Shift onto the planted foot first and let the weight follow the stamp.
      const weight = smooth(ramp01(0.62 - u, 0, 0.44)) * smooth(ramp01(u, 0, 0.14))
      const sway = weight * 0.12
      const [bx, by] = [0.98 + sway, 0.62 - weight * 0.02 + thud * 0.05]
      const flesh = pal.foam
      const limb = (w: number, ...pts: Pt[]) => { curve(g, pts); paint(g, null, pal.ink, w + 0.06); curve(g, pts); paint(g, null, flesh, w) }
      // One leg like a post, and the other wherever he wants it.
      const ankle: Pt = [0.65 - up * 0.07, 1.27 - up * 0.36]
      const knees: [Pt, Pt] = [[0.62 - up * 0.02, 1.04 - up * 0.36], [1.27 + sway * 0.15, 1.02 + thud * 0.03]]
      const planted: Pt = [1.27, 1.27]
      limb(0.2, [bx + 0.12, by + 0.26], knees[1], planted)
      limb(0.2, [bx - 0.12, by + 0.26], knees[0], ankle)
      // A foot is flat along the bottom, and has a heel under the leg and toes out in front.
      for (const [q, d, a] of [[ankle, -1, up * 0.5], [planted, 1, 0]] as [Pt, 1 | -1, number][]) frame(g, q[0], q[1], a, () => {
        curve(g, [[-0.1, 0.04], [-0.09, 0.14], [0.0, 0.155], [0.14, 0.155], [0.19, 0.12], [0.15, 0.07], [0.09, 0.0]])
        paint(g, flesh, pal.ink, 0.03)
        poly(g, [[-0.085, 0.045], [-0.08, -0.03], [0.085, -0.03], [0.08, 0.03]])
        paint(g, flesh)
        for (const x of [0.12, 0.152]) line(g, pal.ink, 0.014, [x, 0.1], [x + 0.012, 0.135])
      }, d, 1)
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
      // An arm down to either knee, and a hand spread on it.
      for (const e of [-1, 1] as const) {
        const [kx, ky] = knees[e < 0 ? 0 : 1]
        const [c, n] = [Math.cos(up * 0.2), Math.sin(up * 0.2)]
        const from: Pt = [bx + e * 0.25 * c + 0.2 * n, by + e * 0.25 * n - 0.2 * c]
        const hand: Pt = [kx + e * 0.01, ky - 0.1]
        // The supporting arm is seen almost head-on. Its elbow stays over the planted foot.
        const bend: Pt = e < 0 ? elbow(from, hand, 0.29, 0.29, 1) : [1.39, (from[1] + hand[1]) * 0.5 + weight * 0.04]
        limb(0.12, from, bend, hand)
        for (const [ink, w] of [[pal.ink, 0.062], [flesh, 0.032]] as const) for (const q of [-0.9, -0.3, 0.3, 0.9]) line(g, ink, w, hand, [hand[0] + Math.sin(q) * 0.105, hand[1] + Math.cos(q) * 0.105])
        disc(g, ...hand, 0.054)
        paint(g, flesh)
      }
    })
  },
})
