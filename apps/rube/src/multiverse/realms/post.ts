import { H, W } from '../atlas'
import { person, star, type Build } from '../figures'
import { BALL, Path, TAU, V, contraption, curve, disc, elbow, even, exitOf, frame, glass, kick, line, oval, paint, poly, ramp01, rect, round, row, runOf, say, sliver, smooth, wobble, type G, type Live, type Pal, type Pt, type Realm } from '../kit'
import { ALONG, dot, DOWN, edge, FALL, ferry, hand, LIFT, rail, shape, stage, stepAt, stripe, track, trip, UP, type Pen } from '../rides'
import { cableway } from '../works'

const charts = [
  { ground: '#b5d5c6', land: '#e5e8d0', ink: '#273a48', a: '#cc4935', b: '#256285', c: '#f5b644', pale: '#fff2d6' },
  { ground: '#e1cdb0', land: '#f4e8d5', ink: '#533832', a: '#bc372f', b: '#37797d', c: '#efa447', pale: '#fff7e9' },
  { ground: '#bad1df', land: '#e7e8d7', ink: '#2f3555', a: '#d4565c', b: '#374f83', c: '#e7a552', pale: '#fff4d3' },
]
const route: Pen = (g, p) => {
  stripe(g, p.ink, 0.34)
  stripe(g, p.pale, 0.298)
  stripe(g, p.a, 0.04, 0.14, 0.13)
  edge(g, p.ink, 0.34, 0.024)
}
/** The road up to a machine, or away from it, and whether there is any: a scrap of it is left off where another machine is hard up against that end. */
function road(l: Live, from: Pt, to: Pt): boolean {
  if (to[0] - from[0] < 0.3 && (from[0] < 0 ? l.first : l.last)) return false
  rail(l, route, from, to)
  return true
}
function letter(g: G, p: Pal, x: number, y: number, a: number): void {
  frame(g, x, y, a, () => {
    rect(g, -0.4, -0.25, 0.8, 0.5, p.pale)
    for (const d of [-1, 1]) line(g, p.b, 0.016, [d * 0.4, 0.24], [d * 0.1, -0.01])
    line(g, p.ink, 0.024, [-0.4, -0.24], [0, 0.071], [0.4, -0.24])
    rect(g, -0.4, -0.25, 0.8, 0.5, null, p.ink, 0.035)
    dot(g, 0, 0.071, 0.061, p.a)
  })
}
function postmark(g: G, p: Pal, x: number, y: number, flip: 1 | -1 = 1): void {
  frame(g, x, y, -0.24 * flip, () => {
    for (const r of [0.31, 0.42]) { disc(g, 0, 0, r); paint(g, null, p.ink, 0.019) }
    for (const d of [-1, 1]) line(g, p.ink, 0.022, [-0.285, d * 0.11], [0.285, d * 0.11])
    say(g, '12 VII', 0, 0, 0.149, 'bold $ monospace', p.ink, flip)
    star(g, 0, -0.21, 0.037, 0.084, 5, -Math.PI / 2)
    paint(g, p.ink)
  })
}
function balloon(g: G, p: Pal, x: number, y: number, r: number): void {
  frame(g, x, y, 0, () => {
    for (const d of [-1, 1]) line(g, p.ink, 0.034, [d * 0.58, -1.03], [d * 0.29, 0.19])
    for (let i = 0; i < 4; i++) {
      oval(g, 0, -1.41, 0.89 - i * 0.26, 0.96)
      paint(g, i % 2 ? p.pale : p.a, p.ink, 0.026)
    }
    rect(g, -0.34, -0.11, 0.68, 0.44, p.c, p.ink)
    rect(g, -0.36, 0.09, 0.72, 0.07, p.ink)
  }, r)
}

/** A postman, in whatever he is doing: he has his cap on. */
const postman = (p: Pal, h: number): Build => ({ h, skin: p.ink, limb: 0.075, cloth: p.b, trunk: 0.2, head: h * 0.095 })
function cap(g: G, p: Pal, [x, y]: Pt, r: number, turn = 1): void {
  dot(g, x, y, r, p.pale, p.ink, 0.026)
  shape(g, p.b, [x - r * 1.05, y - r * 0.25], [x - r * 1.25, y - r * 1.3], [x + r * 1.25, y - r * 1.3], [x + r * 1.05, y - r * 0.25])
  // The peak is the way he faces.
  line(g, p.ink, 0.045, [x - r * (1 + 0.75 * Math.max(0, -turn)), y - r * 0.28], [x + r * (1 + 0.75 * Math.max(0, turn)), y - r * 0.28])
}

/* ------------------------------------------------------------------ the great one */

const PRESS = { at: [0.35, 1.5, 2.65], w: 0.55, h: 0.36, hit: 0.66 }
/** In at one end and out at the other, with a ball for a seal, and a stamp, and the stamp cancelled. The two heads hang from one beam, so it is always one or the other. */
const press = contraption<{ on: number; go: number; off: number }>({
  name: 'the cancellation press', on: ['RRRRR'], big: true, firm: true,
  clear: (on) => stage(on, -1, 1),
  make(_rng, on) {
    const [a, b, c] = PRESS.at
    const path = new Path().to(a - 0.3, 0).in(a, 0, 0.6 / V, 'out')
    const at = path.t
    path.wait(0.3)
    const go = path.t
    path.in(b, 0, 0.45, 'inout').wait(0.55).in(c, 0, 0.45, 'inout').wait(0.42)
    const off = path.t
    path.in(c + 0.35, 0, 0.7 / V, 'in').to(...exitOf(on))
    return { path, s: { on: at, go, off } }
  },
  draw(l, { on, go, off }) {
    const { g, pal: p } = l
    const [a, , c] = PRESS.at
    const { w, h, hit } = PRESS
    rail(l, route, [-0.5, 0], [a - 0.3, 0])
    rail(l, route, [c + 0.4, 0], [3.5, 0])
    // The belt runs a stop at a time, twice to a ball.
    const t0 = l.since(go)
    const run = (smooth(ramp01(t0, 0, 0.45)) + smooth(ramp01(t0, 1, 1.45))) * (PRESS.at[1] - a)
    round(g, a + 0.5, 0.38, c - a - 1, 0.24, 0.12)
    paint(g, p.b, p.ink, 0.04)
    for (let x = run % 0.23; x < c - a - 1.16; x += 0.23) line(g, p.pale, 0.03, [a + 0.6 + x, 0.44], [a + 0.6 + x, 0.56])
    const pivot: Pt = [2.36, -1.05]
    line(g, p.ink, 0.13, pivot, [pivot[0], 1.2])
    line(g, p.b, 0.07, pivot, [pivot[0], 1.2])
    for (let age = l.tau - l.T; age < off + 0.7; age += l.T) {
      const up = smooth(ramp01(age, on - 0.95, on - 0.4))
      const down = ramp01(age, off + 0.22, off + 0.6) ** 2
      if (up <= 0 || down >= 1) continue
      // The flap: up while the ball goes in, and down behind it for a seal.
      const shut = 1 - 2 * smooth(ramp01(age, on + 0.02, on + 0.26))
      const flap = () => { poly(g, [[-w, -h], [0, -h - 0.34 * shut], [w, -h]]); paint(g, p.pale, p.ink, 0.036) }
      frame(g, Math.min(c, Math.max(a, l.at(Math.max(0, age)).x)), 1.06 * (1 - up + down), 0, () => {
        if (shut > 0) flap()
        rect(g, -w, -h, 2 * w, 2 * h, p.pale, p.ink, 0.036)
        for (const d of [-1, 1]) line(g, p.b, 0.02, [d * w, h], [0, -0.06])
        if (shut <= 0) flap()
        if (age > go + hit) { rect(g, 0.28, -0.31, 0.23, 0.26, p.a, p.ink, 0.02); star(g, 0.395, -0.18, 0.035, 0.08, 5, -Math.PI / 2); paint(g, p.pale) }
        if (age > go + hit + 1) {
          disc(g, 0.25, -0.2, 0.13)
          paint(g, null, p.ink, 0.026)
          for (const d of [-0.035, 0.035]) line(g, p.ink, 0.022, [0.14, -0.2 + d], [0.36, -0.2 + d])
        }
      })
    }
    line(g, p.ink, 0.05, [-0.3, 1.475], [3.3, 1.475])
    // The trays, in front: whatever is under the lip of one is in it.
    for (const [x, word] of [[a, 'IN'], [c, 'OUT']] as const) {
      shape(g, p.c, [x - 0.62, 0.36], [x + 0.62, 0.36], [x + 0.54, 1.45], [x - 0.54, 1.45])
      line(g, p.ink, 0.04, [x - 0.62, 0.36], [x + 0.62, 0.36], [x + 0.54, 1.45], [x - 0.54, 1.45], [x - 0.62, 0.36])
      rect(g, x - 0.32, 0.68, 0.64, 0.36, p.pale, p.ink, 0.03)
      say(g, word, x, 0.87, 0.26, 'bold $ monospace', p.ink, l.flip)
    }
    const blow = (t: number) => smooth(ramp01(t, 0.02, 0.15)) - smooth(ramp01(t, 0.26, 0.46))
    const q = 0.8 * (blow(l.since(go + hit + 1 - 0.15)) - blow(l.since(go + hit - 0.15)))
    const end = (s: number): Pt => [pivot[0] + s * 0.52 * Math.cos(q), pivot[1] + s * 0.52 * Math.sin(q)]
    for (const s of [-1, 1]) {
      const [x, y] = end(s)
      const at = pivot[0] + s * 0.48
      line(g, p.ink, 0.06, [x, y], [at, y + 0.39])
      rect(g, at - 0.2, y + 0.35, 0.4, 0.29, p.a, p.ink, 0.036)
    }
    line(g, p.ink, 0.15, end(-1), end(1))
    line(g, p.c, 0.08, end(-1), end(1))
    dot(g, pivot[0], pivot[1], 0.1, p.a, p.ink, 0.035)
  },
})

/* ------------------------------------------------------------------ along */

const BIKE = { reach: 0.72, turn: 0.52 }
/** Where he is on his bicycle, and which way it points, 1 to -1: it comes about to go, and again to come back. */
function lap(t: number, d: number, far: number, T: number): [number, number] {
  if (t < d) return [0.5 + far * smooth(ramp01(t, 0.08, d)), -Math.cos(Math.PI * smooth(ramp01(t, 0, BIKE.turn + 0.1 * far)))]
  return [0.5 + far * smooth(ramp01(T - t, 0.1, T - d - 0.08)), Math.cos(Math.PI * smooth(ramp01(t, d + 0.05, d + 0.45)))]
}
/** He takes it in off the road, comes about, and it goes out by the other. */
const bicycle = contraption<{ on: number; off: number }>({
  name: 'the postman’s bicycle', scraps: 'both', on: ALONG, weight: 1.6,
  clear: (on) => row(runOf(on), -1),
  make(_rng, on) {
    const far = runOf(on) - 2
    const path = new Path().to(0.5 - BIKE.reach, 0).wait(0.05)
    const start = path.t
    const d = 0.6 + 0.26 * far
    path.along((f) => { const [x, face] = lap(f * d * 0.9999, d, far, 9); return [x + BIKE.reach * face, 0] }, d, 40)
    const off = path.t
    path.to(...exitOf(on))
    return { path, s: { on: start, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p } = l
    const far = l.n - 2
    const [t, d] = [l.since(on), off - on]
    const [x, face] = lap(t, d, far, l.T)
    // How far he has ridden since he took it in, and how much of a circle in coming about: wheels and pedals only go forward, and are as they were when he is back.
    const [gone, turned] = t < d ? [x - 0.5, (1 + face) / 2] : [2 * far + 0.5 - x, (3 - face) / 2]
    const roll = Math.PI * (gone * 5 / 3 + turned)
    const crank = Math.PI * (gone + turned)
    const [u, v] = [0.085 * Math.cos(crank), 0.075 * Math.sin(crank)]
    // The road, as far as he goes along it.
    line(g, p.ink, 0.05, [-0.02, 0.475], [l.n - 0.98, 0.475])
    frame(g, x, 0, 0, () => {
      // Seen end on, the wheels line up. The tubes and tyres keep their thickness as he turns through the middle.
      const tube = (ink: string, lw: number, ...pts: Pt[]) => line(g, ink, lw, ...pts.map(([a, b]): Pt => [a * face, b]))
      for (const w of [-0.36, 0.34]) {
        oval(g, w * face, 0.27, 0.19 * Math.abs(face), 0.19)
        paint(g, p.pale, p.ink, 0.045)
        for (const i of [0, 1, 2]) {
          const a = roll + i * TAU / 6
          const [dx, dy] = [0.17 * Math.cos(a), 0.17 * Math.sin(a)]
          tube(p.ink, 0.016, [w - dx, 0.27 - dy], [w + dx, 0.27 + dy])
        }
      }
      tube(p.a, 0.055, [-0.36, 0.27], [-0.16, -0.08], [0.26, -0.08], [0, 0.27], [-0.36, 0.27])
      tube(p.a, 0.055, [0.34, 0.27], [0.22, -0.26])
      tube(p.a, 0.055, [0, 0.27], [-0.18, -0.16])
      tube(p.ink, 0.07, [-0.28, -0.17], [-0.08, -0.17])
      const spread = 0.13 * (1 - face * face)
      line(g, p.ink, 0.045, [0.22 * face - spread, -0.27], [0.22 * face + spread, -0.27])
      // The carrier, out over the front wheel.
      tube(p.ink, 0.04, [0.28, 0], [0.5, 0.21])
      tube(p.ink, 0.06, [0.46, -0.06], [0.5, 0.23], [0.93, 0.23])
      dot(g, 0, 0.27, 0.065, p.c, p.ink, 0.026)
      tube(p.ink, 0.034, [u, 0.27 + v], [-u, 0.27 - v])
      for (const s of [-1, 1]) {
        const pedal = s * (u * face - spread)
        const y = 0.285 + s * v
        line(g, p.ink, 0.045, [s * u * face, y], [pedal, y])
        line(g, p.ink, 0.045, [pedal - 0.05, y], [pedal + 0.05, y])
      }
      // He comes about with it, hands on the bars and feet on the pedals.
      const seat = -0.17
      frame(g, seat * (face - 1), 0, 0, () => {
        person(g, postman(p, 1.12), { hip: [seat, -0.2], lean: 0.2, turn: face, spread, hands: [[0.22, -0.28], [0.22, -0.28]], feet: [[u, 0.25 + v], [-u, 0.25 - v]] }, (neck, at, r) => {
          const bag = seat + (-0.24 - seat) * face
          line(g, p.c, 0.04, [neck[0] + 0.06 * face, neck[1] - 0.06], [bag, -0.34])
          cap(g, p, at, r, face)
        })
      })
      const half = 0.14 * Math.max(0.6, Math.abs(face))
      round(g, -0.24 * face - half, -0.36, 2 * half, 0.23, 0.05)
      paint(g, p.c, p.ink, 0.03)
      line(g, p.ink, 0.026, [-0.24 * face - half, -0.25], [-0.24 * face + half, -0.25])
    })
  },
})

const DOG = { reach: 0.48, shake: 0.4, turn: 0.32 }
/** He has been waiting behind that door since breakfast. It turns out that he does not know what to do with one either. */
const dogAtTheDoor = contraption<{ on: number; off: number; x: number }>({
  name: 'the dog behind the door', scraps: 'out', on: ALONG, weight: 1.8,
  clear: () => [[0, -1]],
  make(_rng, on) {
    const x = runOf(on) / 2 - 0.28
    const path = new Path().to(x - DOG.reach, 0, 1.9)
    const start = path.t
    path.along((f) => [x - DOG.reach + worry(f), -0.03 * Math.sin(Math.PI * f)], DOG.shake, 30)
    path.along((f) => { const q = Math.PI * smooth(f); return [x - DOG.reach * Math.cos(q), -0.1 * Math.sin(q)] }, DOG.turn, 20)
    const off = path.t
    path.to(...exitOf(on))
    return { path, s: { on: start, off, x } }
  },
  draw(l, { on, off, x }) {
    const { g, pal: p, clock } = l
    const door = x - 0.92
    road(l, [-0.5, 0], [door - 0.08, 0])
    road(l, [x + 0.7, 0], [l.n - 0.5, 0])
    line(g, p.ink, 0.05, [door - 0.1, 0.47], [x + 0.56, 0.47])
    // The door from its edge, and the flap of the letter box, which is what all this is about.
    rect(g, door - 0.07, -1.42, 0.14, 1.19, p.a, p.ink, 0.036)
    rect(g, door - 0.07, 0.23, 0.14, 0.24, p.a, p.ink, 0.036)
    rect(g, door - 0.15, -1.47, 0.3, 0.09, p.ink)
    dot(g, door + 0.11, -0.62, 0.05, p.c, p.ink, 0.024)
    const since = l.since(on - 0.36)
    const open = 1.35 * (smooth(ramp01(since, 0, 0.12)) - smooth(ramp01(since, 0.24, 0.36))) + 0.35 * wobble(Math.max(0, since - 0.36), 0.5, 2)
    frame(g, door, -0.22, -open, () => rect(g, -0.035, 0, 0.07, 0.43, p.c, p.ink, 0.026))
    // The rest of him sits, and wags when it has gone well.
    const glad = smooth(ramp01(l.since(off), 0, 0.1)) * (1 - ramp01(l.since(off), 0.5, 0.75))
    frame(g, x + 0.36, 0.38, 0.25 + 0.6 * glad * Math.sin(clock * 22), () => {
      for (const [ink, lw] of [[p.ink, 0.11], [p.pale, 0.045]] as const) { curve(g, [[-0.04, 0.02], [0.1, -0.06], [0.14, -0.24]]); paint(g, null, ink, lw) }
    })
    // His shoulders go with his head, about half as far. He sits where he sat.
    const [face, sway, gape, shut, into] = pose(l.since(on), l.T)
    const wide = Math.sqrt(1 - face * face)
    const lean = 0.055 * face * into + sway
    const lift = 0.19 * wide * into
    const body = () => curve(g, [[x - 0.17 + lean * 0.7, 0.03 - lift * 0.4], [x + 0.14 + lean * 0.7, 0.01 - lift * 0.4], [x + 0.34, 0.2], [x + 0.42, 0.42], [x + 0.32, 0.46], [x - 0.26, 0.46], [x - 0.27, 0.39], [x - 0.18, 0.36], [x - 0.18 + lean * 0.35, 0.28]], true)
    paint(body(), p.pale)
    // His collar goes round all of his neck, and under the edge of it.
    g.save()
    body().clip()
    line(g, p.a, 0.085, [x - 0.24 + lean * 0.6, 0.225 - lift * 0.3], [x + 0.34 + lean * 0.5, 0.15 - lift * 0.3])
    g.restore()
    paint(body(), null, p.ink, 0.04)
    line(g, p.ink, 0.034, [x - 0.04 + lean * 0.25, 0.29 - lift * 0.2], [x - 0.055, 0.45])
    curve(g, [[x + 0.1, 0.45], [x + 0.08, 0.32], [x + 0.2, 0.23], [x + 0.33, 0.3]])
    paint(g, null, p.ink, 0.034)
    frame(g, x + lean, -0.06 - lift, 0, () => {
      // From the side a long nose, over a jaw that drops; and from in front the round end of it. All of a piece with his head.
      const side = Math.abs(face)
      const nose: Pt = [0.385 * face * (1 - 0.08 * gape), side * (0.01 - 0.165 * (1 - shut) - 0.09 * gape) + wide * 0.06]
      const chin: Pt = [0.33 * face * (1 - 0.14 * gape), side * (0.115 + 0.155 * (1 - shut) + 0.08 * gape) + wide * (0.15 + 0.05 * gape)]
      const grown = (fat: number, ink: string, ...ends: [at: Pt, r: number, to: Pt, q: number][]) => {
        g.beginPath()
        for (const [at, r, to, q] of ends) for (let i = 0; i <= 18; i++) {
          const [a, b, c] = [at[0] + (to[0] - at[0]) * i / 18, at[1] + (to[1] - at[1]) * i / 18, r + (q - r) * i / 18 + fat]
          g.moveTo(a + c, b)
          g.arc(a, b, c, 0, TAU)
        }
        paint(g, ink)
      }
      const jaw: [Pt, number, Pt, number] = [[0.04 * face, 0.08], 0.13, chin, 0.055 + 0.03 * wide]
      const skull: [Pt, number, Pt, number] = [[0, 0], 0.225, [0, 0], 0.225]
      const muzzle: [Pt, number, Pt, number] = [[0.06 * face, -0.02], 0.16, nose, 0.07 + 0.045 * wide]
      const ear = (s: number) => {
        const gone = Math.max(0, s * face)
        const thick = 1 - ramp01(gone, 0, 0.6)
        if (!thick) return
        const at = s * 0.2 * wide + (gone ? s * 0.04 * gone : -0.12 * face)
        curve(g, ([[0.05 * face - s * 0.04 * wide, -0.15], [-0.06, -0.09], [-0.075 + 0.02 * s * wide, 0.1], [0.02 * s * wide, 0.19], [0.07 + 0.02 * s * wide, 0.06]] as Pt[]).map(([u, v]): Pt => [at + u * thick, v]), true)
        paint(g, p.ink)
      }
      grown(0.04, p.ink, jaw)
      grown(0, p.pale, jaw)
      grown(0.04, p.ink, skull, muzzle)
      grown(0, p.pale, skull)
      // The far ear goes round behind his nose.
      ear(face < 0 ? -1 : 1)
      grown(0, p.pale, muzzle)
      g.beginPath()
      g.arc(nose[0], nose[1], 0.115, 0, TAU)
      if (wide > 0.05) paint(g, null, p.ink, 0.032 * wide * wide)
      oval(g, nose[0] + 0.045 * face, nose[1] - 0.03 - 0.03 * wide, 0.048, 0.04)
      paint(g, p.ink)
      // The far eye goes out of sight behind the muzzle before he is in profile.
      for (const s of [-1, 1]) {
        const seen = 1 - smooth(ramp01(s * face, 0.19, 0.52))
        if (seen) dot(g, 0.06 * face + s * 0.095 * wide, -0.1 - 0.02 * wide, 0.03 * seen, p.ink)
      }
      ear(face < 0 ? 1 : -1)
    })
  },
})
/** What he does to it, for as long as he can stand to. */
const worry = (f: number): number => 0.055 * Math.sin(f * TAU * 3) * Math.sin(Math.PI * f)
/** Which way he looks, how far it is shaken, how wide his mouth is and whether it is empty, and how far he has got up to it. */
function pose(t: number, T: number): [number, number, number, number, number] {
  const { shake, turn } = DOG
  const held = shake + turn
  const face = t < held ? -Math.cos(Math.PI * smooth(ramp01(t, shake, held))) : Math.cos(Math.PI * smooth(ramp01(t, held + 0.18, Math.min(held + 0.6, T - 0.24))))
  const gape = Math.max(smooth(ramp01(t, T - 0.3, T - 0.08)) , 1 - ramp01(t, 0, 0.05), t < held ? 0 : smooth(ramp01(t, held, held + 0.06)) * (1 - smooth(ramp01(t, held + 0.14, held + 0.3))))
  // There is a ball's room between his teeth as long as there is a ball there.
  const shut = smooth(ramp01(t, held + 0.14, held + 0.3)) * (1 - smooth(ramp01(t, T - 0.32, T - 0.16)))
  const into = t < held ? 1 : 1 - smooth(ramp01(t, held, held + 0.18)) + smooth(ramp01(t, T - 0.22, T))
  return [face, t < shake ? worry(t / shake) : 0, gape, shut, into]
}

const BOX = 0.56
/** This way up, it says; and so it is, every other time. */
const parcel = contraption<{ on: number; off: number }>({
  name: 'the parcel', scraps: 'both', on: ALONG, weight: 1.6,
  make(_rng, on) {
    const x = runOf(on) / 2 - 0.5 - BOX
    const path = new Path().to(x + 0.05, 0)
    const start = path.t
    path.wait(0.04)
    // Up on its corner, over, and down on its side; and that again, a little quicker.
    path.along((f) => tumbled(x, f ** 1.5), 0.25, 14).along((f) => tumbled(x, 1 + f ** 1.4), 0.21, 14)
    const off = path.t
    path.to(...exitOf(on))
    return { path, s: { on: start, off } }
  },
  draw(l) {
    const mid = (l.n - 1) / 2
    const floor = BOX / 2 + 0.04
    // What it goes over on is slung from the road, wherever there is any.
    const [a, b] = [road(l, [-0.5, 0], [mid - 0.86, 0]), road(l, [mid + 0.86, 0], [l.n - 0.5, 0])].map((is) => (is ? 0.16 : floor))
    line(l.g, l.pal.ink, 0.05, [mid - 0.9, a], [mid - 0.9, floor], [mid + 0.9, floor], [mid + 0.9, b])
  },
  over(l, { on, off }) {
    const { g, pal: p, n } = l
    const t = l.since(on)
    const d = off - on
    const back = Math.max(d + 0.5, Math.min(l.T - 0.34, d + 0.9))
    const k = t < 0.04 ? 0 : t < 0.29 ? ((t - 0.04) / 0.25) ** 1.5 : t < d ? 1 + ((t - 0.29) / 0.21) ** 1.4 : 2 - 2 * smooth(ramp01(t, d + 0.3, back))
    const open = 1 - ramp01(t, 0, 0.07) + ramp01(t, d - 0.08, d) - ramp01(t, d + 0.24, d + 0.32) + ramp01(t, back, back + 0.08)
    const [x, y] = tumbled((n - 2) / 2 + 0.5 - BOX, k)
    const h = BOX / 2
    frame(g, x, y, (k * Math.PI) / 2, () => {
      for (const s of [-1, 1]) frame(g, -h, s * h, s * (Math.PI / 2 - 1.5 * open), () => { line(g, p.ink, 0.036 + 0.039 * open, [0, 0], [-0.17, 0]); if (open > 0) line(g, p.c, 0.02 * open, [0, 0], [-0.17, 0]) })
      rect(g, -h, -h, BOX, BOX, p.c, p.ink, 0.036)
      rect(g, -0.19, -0.19, 0.38, 0.38, p.pale)
      line(g, p.a, 0.07, [0, 0.13], [0, -0.06])
      shape(g, p.a, [0, -0.15], [-0.12, -0.02], [0.12, -0.02])
    })
  },
})
/** Where the middle of it is after so many quarter turns to the right. */
function tumbled(x: number, k: number): Pt {
  const q = Math.min(1, Math.floor(k))
  const a = ((k - q) * Math.PI) / 2
  const h = BOX / 2
  return [x + h + q * BOX - h * Math.cos(a) + h * Math.sin(a), h - h * Math.sin(a) - h * Math.cos(a)]
}

/** He is bringing in a mail plane with two bats, and has a moment between. */
const marshaller = contraption<{ up: number; down: number }>({
  name: 'the marshaller', scraps: 'both', on: ALONG, weight: 1.4,
  clear: (on) => (runOf(on) > 2 ? [[1, -1]] : row(2, -1)),
  make(_rng, on) {
    const x = (runOf(on) - 2) / 2
    const path = new Path().to(x - 0.08, 0).in(x - 0.06, 0.1, 0.12, 'out').in(x - 0.02, -0.1, 0.09, 'in')
    const up = path.t
    path.hop(x + 1.02, -0.02, 0.74, 0.86)
    const down = path.t
    path.in(x + 1.06, 0.1, 0.08, 'out').in(x + 1.12, 0, 0.12, 'inout').to(...exitOf(on))
    return { path, s: { up, down } }
  },
  draw(l, { up, down }) {
    const { g, pal: p, n } = l
    const mid = (n - 1) / 2
    road(l, [-0.5, 0], [mid - 0.82, 0])
    road(l, [mid + 0.86, 0], [n - 0.5, 0])
    // The hand that threw it follows through, and is down again for the next.
    const t = l.since(up)
    const left = l.T - t
    const lift = left < 0.21 ? l.at(up - left).y : -0.1 - 0.16 * kick(t, 0.07, 0.42) + 0.1 * smooth(ramp01(t, 0.1, 0.5))
    const s = l.since(down)
    // The catching hand comes up to meet it, then gives with the ball.
    const approach = 0.26 - l.until(down)
    const ready = 0.02 * smooth(ramp01(approach, 0, 0.17)) + 0.07 * kick(approach, 0.17, 0.26)
    const drop = s < 0.2 ? l.at(down + s).y : 0.03 * wobble(s - 0.2, 0.5, 1) - ready
    const look = t < down - up ? -0.6 + 1.2 * ramp01(t, 0, down - up) : 0.6 - 1.2 * smooth(ramp01(t, down - up + 0.15, l.T - 0.2))
    // His knees take the weight.
    const give = 0.9 * Math.max(0, lift, drop)
    const neck: Pt = [mid + 0.03 * look, -0.22 + give]
    const hip: Pt = [mid, 0.11 + give]
    line(g, p.ink, 0.05, [mid - 0.42, 0.475], [mid + 0.42, 0.475])
    for (const d of [-1, 1] as const) {
      const [from, foot] = [[hip[0] + d * 0.05, hip[1]], [mid + d * 0.13, 0.42]] as Pt[]
      line(g, p.ink, 0.085, from, elbow(from, foot, 0.165, 0.165, -d as 1 | -1), foot, [mid + d * 0.2, 0.42])
    }
    line(g, p.ink, 0.25, hip, neck)
    line(g, p.c, 0.18, hip, neck)
    rect(g, mid + 0.014 * look - 0.09, -0.065 + give, 0.18, 0.05, p.a)
    for (const [d, at] of [[-1, [mid - 0.56, lift + BALL]], [1, [mid + 0.56, drop + BALL]]] as [1 | -1, Pt][]) {
      const grip: Pt = [at[0] - d * 0.255, at[1] + 0.04]
      const shoulder: Pt = [neck[0] + d * 0.1, neck[1] + 0.045]
      const joint = elbow(shoulder, grip, 0.22, 0.22, d)
      // In the follow-through the elbow stays outside his vest.
      joint[0] = mid + d * Math.max(0.16, (joint[0] - mid) * d)
      line(g, p.ink, 0.075, shoulder, joint, grip)
      line(g, p.ink, 0.05, grip, at)
      dot(g, ...grip, 0.046, p.ink)
      oval(g, at[0], at[1] + 0.035, 0.21, 0.042)
      paint(g, p.a, p.ink, 0.03)
    }
    const [hx, hy] = [neck[0] + 0.05 * look, neck[1] - 0.17]
    dot(g, hx, hy, 0.115, p.pale, p.ink, 0.028)
    // His ears are looked after.
    line(g, p.ink, 0.034, [hx - 0.12, hy - 0.01], [hx - 0.08, hy - 0.11], [hx + 0.08, hy - 0.11], [hx + 0.12, hy - 0.01])
    for (const d of [-1, 1]) { oval(g, hx + d * 0.125, hy + 0.01, 0.034, 0.06); paint(g, p.b, p.ink, 0.02) }
  },
})

const LEG = { hinge: 0.33, floor: 1.42 }
/** So many miles to a stride, and so many strides to the next island. */
const dividers = contraption<{ on: number; off: number }>({
  name: 'the dividers', scraps: 'both', on: ALONG, weight: 1.4, legs: true,
  clear: (on) => row(runOf(on), 1),
  make(_rng, on) {
    const far = runOf(on) - 1
    const path = new Path().to(-0.2, 0).in(0, 0, 0.4 / V, 'out')
    const start = path.t
    path.along((f) => { const w = walk(f * (far + 1), far); return [w.x, w.y] }, 0.27 * (far + 1), 48)
    const off = path.t
    path.in(far + 0.2, 0, 0.4 / V, 'in').to(...exitOf(on))
    return { path, s: { on: start, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p, n } = l
    const far = n - 1
    const t = l.since(on)
    const d = off - on
    const f = t < d ? t / d : 1 - ramp01(t, d + 0.12, l.T - 0.04)
    const w = walk(f * (far + 1), far)
    road(l, [-0.5, 0], [-0.32, 0])
    road(l, [far + 0.32, 0], [far + 0.5, 0])
    line(g, p.b, 0.03, [-0.42, LEG.floor + 0.03], [far + 0.42, LEG.floor + 0.03])
    for (let i = 0; i <= far + 2; i++) for (const s of [-1, 1]) line(g, p.a, 0.034, [w.foot(i) - 0.05, LEG.floor + 0.03 - s * 0.045], [w.foot(i) + 0.05, LEG.floor + 0.03 + s * 0.045])
    const hinge: Pt = [w.x, w.y + LEG.hinge]
    // Whichever leg is swinging goes behind.
    w.feet.forEach((q, i) => frame(g, ...hinge, Math.atan2(q[1] - hinge[1], q[0] - hinge[0]), () => {
      const long = Math.hypot(q[0] - hinge[0], q[1] - hinge[1])
      poly(g, [[0, -0.062], [long * 0.62, -0.05], [long * 0.66, -0.022], [long, 0], [long * 0.66, 0.022], [long * 0.62, 0.05], [0, 0.062]])
      paint(g, i ? p.c : p.pale, p.ink, 0.032)
    }))
    curve(g, [[w.x - 0.22, w.y + 0.08], [w.x - 0.13, w.y + 0.2], [w.x, w.y + 0.235], [w.x + 0.13, w.y + 0.2], [w.x + 0.22, w.y + 0.08]])
    paint(g, null, p.ink, 0.055)
    dot(g, ...hinge, 0.1, p.a, p.ink, 0.034)
    dot(g, ...hinge, 0.028, p.ink)
  },
})
/** `s` steps into a walk of `far` cells: over whichever foot is down, with the other coming through. */
function walk(s: number, far: number): { x: number; y: number; feet: [Pt, Pt]; foot(i: number): number } {
  const steps = far + 1
  const gap = far / steps
  const long = Math.hypot(LEG.floor - LEG.hinge, gap / 2)
  const k = Math.min(steps - 1, Math.floor(s))
  const f = s - k
  const e = f * 0.4 + 0.6 * smooth(f)
  const foot = (i: number) => (i - 0.5) * gap
  const down = foot(k + 1)
  const x = (k + e) * gap
  const y = LEG.floor - Math.sqrt(long * long - (x - down) ** 2) - LEG.hinge
  const swung: Pt = [foot(k) + 2 * gap * e, LEG.floor - 0.09 * Math.sin(Math.PI * e)]
  const feet: [Pt, Pt] = k % 2 ? [[down, LEG.floor], swung] : [swung, [down, LEG.floor]]
  return { x, y, feet, foot }
}

/* ------------------------------------------------------------------ up a step */

/** It is tied down by both wings, and it is not the one that goes up. */
const propeller = contraption<{ x: number; on: number }>({
  name: 'the propeller', scraps: 'both', on: UP, weight: 1.8, legs: true,
  clear: (on) => [[stepAt(on), 1], [stepAt(on) + 1, 0]],
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().to(x - 0.3, 0)
    const start = path.t
    // It is on the draught as soon as it is off the road, and then it goes off downwind.
    const way = even([[x - 0.3, 0], [x - 0.06, 0.04], [x + 0.02, -0.12], [x + 0.03, -0.62], [x + 0.1, -0.96], [x + 0.28, -1.05], [x + 0.5, -1]])
    path.along((f) => way(f * (0.62 + 0.38 * f)), 0.86, 40)
    if (on.endsWith('RR')) path.to(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p, clock } = l
    road(l, [-0.5, 0], [x - 0.36, 0])
    if (l.at(1e9).x > x + 1) rail(l, route, [x + 0.5, -1], [l.at(1e9).x, -1])
    const pull = kick(l.since(on), 0.16, 0.7)
    for (const s of [-1, 1]) line(g, p.ink, 0.024, [x + s * 0.42, 0.88 - 0.03 * pull], [x + s * 0.46, 1.44])
    line(g, p.ink, 0.06, [x - 0.48, 1.46], [x + 0.48, 1.46])
    frame(g, x + 0.006 * Math.sin(clock * 47), -0.03 * pull, 0, () => {
      for (const [y, w, h] of [[1.24, 0.21, 0.13], [0.78, 0.45, 0.19]]) { round(g, -w, y, 2 * w, h, 0.07); paint(g, p.c, p.ink, 0.034) }
      curve(g, [[-0.17, 0.62], [-0.17, 0.86], [-0.08, 1.36], [0, 1.43], [0.08, 1.36], [0.17, 0.86], [0.17, 0.62]])
      g.closePath()
      paint(g, p.a, p.ink, 0.034)
      oval(g, 0, 0.98, 0.07, 0.1)
      paint(g, p.pale, p.ink, 0.026)
      round(g, -0.21, 0.42, 0.42, 0.24, 0.07)
      paint(g, p.b, p.ink, 0.034)
      oval(g, 0, 0.36, 0.06 + 0.38 * Math.abs(Math.cos(clock * 13)), 0.042)
      paint(g, p.ink)
      shape(g, p.a, [-0.08, 0.4], [0, 0.26], [0.08, 0.4])
      line(g, p.ink, 0.026, [-0.08, 0.4], [0, 0.26], [0.08, 0.4])
    })
    // The sock has an opinion about where it goes after that.
    const pole: Pt = [x + 0.74, -0.42]
    line(g, p.ink, 0.045, [pole[0], 0.46], [pole[0], pole[1] - 0.04])
    line(g, p.ink, 0.06, [pole[0] - 0.12, 0.46], [pole[0] + 0.12, 0.46])
    const sock = (f: number): Pt => [pole[0] + 0.64 * f, pole[1] + 0.12 + 0.05 * f + 0.04 * f * Math.sin(clock * 7 - f * 4)]
    for (let i = 0; i < 4; i++) {
      const [q, r] = [sock(i / 4), sock((i + 1) / 4)]
      const [a, b] = [0.15 - i * 0.018, 0.15 - (i + 1) * 0.018]
      poly(g, [[q[0], q[1] - a], [r[0], r[1] - b], [r[0], r[1] + b], [q[0], q[1] + a]])
      paint(g, i % 2 ? p.pale : p.a, p.ink, 0.028)
    }
  },
})

const LOAD = 0.42
/** Knees, not back. */
const porter = contraption<{ x: number; on: number; off: number }>({
  name: 'the porter', scraps: 'both', on: UP, weight: 1.8, legs: true,
  clear: (on) => [[stepAt(on), 1]],
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().to(x - 0.16, 0).in(x, 0, 0.32 / V, 'out')
    const start = path.t
    // It is got to the shoulder, and there is a breath, and then it is got to where it was wanted.
    path.wait(0.08).in(x, -0.36, 0.26, 'inout').wait(0.07).in(x, -0.78, 0.17, 'in')
    const off = path.t
    path.hop(x + 0.42, -1, 0.25, 0.09).to(...exitOf(on))
    return { path, s: { x, on: start, off } }
  },
  draw(l, { x, on, off }) {
    const { g, pal: p } = l
    road(l, [-0.5, 0], [x - 0.34, 0])
    road(l, [x + 0.38, -1], [l.at(1e9).x, -1])
    const t = l.since(on)
    const d = off - on
    const y = t < d ? l.at(on + t).y : -0.78 - 0.05 * Math.sin(Math.PI * ramp01(t, d, d + 0.14)) + 0.78 * smooth(ramp01(t, d + 0.16, Math.min(l.T - 0.04, d + 0.68)))
    const up = -y / 0.78
    const strain = 0.018 * Math.sin(t * 46) * (smooth(ramp01(t, 0.08, 0.14)) - smooth(ramp01(t, d - 0.06, d)))
    const tip = t > d - 0.05 ? 0.13 * kick(t - d + 0.05, 0.08, 0.36) : 0
    frame(g, x, 0, 0, () => {
      const hip: Pt = [0, 1.28 - 0.515 * smooth(Math.min(1, up * 1.15))]
      const neck: Pt = [0, hip[1] - 0.385]
      line(g, p.ink, 0.05, [-0.45, 1.475], [0.45, 1.475])
      for (const s of [-1, 1] as const) {
        const foot: Pt = [s * 0.24, 1.41]
        line(g, p.ink, 0.1, hip, elbow(hip, foot, 0.345, 0.345, -s as 1 | -1), foot, [foot[0] + s * 0.09, 1.41])
      }
      line(g, p.ink, 0.27, hip, neck)
      line(g, p.b, 0.2, hip, neck)
      cap(g, p, [neck[0], neck[1] - 0.13], 0.105)
      // His hands are flat under the load, whichever way that is.
      for (const s of [-1, 1] as const) {
        const [q, under] = [s * 0.25, LOAD + 0.02]
        const palm: Pt = [strain + q * Math.cos(tip) - under * Math.sin(tip), y + BALL + q * Math.sin(tip) + under * Math.cos(tip)]
        const shoulder: Pt = [neck[0] + s * 0.14, neck[1] + 0.05]
        line(g, p.ink, 0.08, shoulder, elbow(shoulder, palm, 0.3, 0.3, s), palm)
      }
      frame(g, strain, y + BALL, tip, () => {
        rect(g, -0.32, 0.2, 0.64, 0.22, p.c, p.ink, 0.036)
        rect(g, -0.05, 0.218, 0.1, 0.184, p.a)
        rect(g, -0.24 - strain, 0.01, 0.5, 0.19, p.pale, p.ink, 0.036)
        line(g, p.a, 0.034, [0.1 - strain, 0.03], [0.1 - strain, 0.18])
      })
    })
  },
})

/* ------------------------------------------------------------------ down a step */

/** Folded where it lies, and flat again at the other end. There is a pile of them at both. */
const paperPlane = contraption<{ on: number; off: number; a: number; b: number }>({
  name: 'the paper aeroplane', scraps: 'both', on: ['RRDR', 'RDRR', 'RRDRR', 'RRDRRR'], weight: 2,
  clear: (on) => (on === 'RRDR' ? [[0, 1]] : [[stepAt(on) + 1, 0]]),
  make(_rng, on) {
    const [a, b] = [0.06, exitOf(on)[0] - 0.62]
    const path = new Path().to(a - 0.26, 0).in(a, 0, 0.52 / V, 'out')
    const start = path.t
    const w = b - a
    const way = even([[a, 0], [a + 0.24 * w, 0.02], [a + 0.45 * w, 0.42], [a + 0.62 * w, 0.86], [a + 0.8 * w, 0.9], [b, 1]], 20)
    path.along((f) => way(f * f * (1.9 - 0.9 * f)), 0.62 + 0.2 * w, 44)
    const off = path.t
    path.to(...exitOf(on))
    return { path, s: { on: start, off, a, b } }
  },
  draw(l, s) {
    const { g, pal: p } = l
    for (const [x, y] of [[s.a, 0], [s.b, 1]]) {
      rect(g, x - 0.38, y + 0.23, 0.76, 0.13, p.pale, p.ink, 0.028)
      line(g, p.ink, 0.016, [x - 0.37, y + 0.295], [x + 0.37, y + 0.295])
      const shelf = y + 0.385
      line(g, p.ink, 0.055, [x - 0.43, y + 0.26], [x - 0.43, shelf], [x + 0.43, shelf], [x + 0.43, y + 0.26])
      // On a bracket off the end of the road, if that is what is there.
      const [near, end] = y ? [x + 0.43, l.at(1e9).x - 0.02] : [x - 0.43, -0.48]
      if (!(y ? l.last : l.first)) line(g, p.ink, 0.055, [near, shelf], [end, shelf], [end, y + 0.17])
    }
    plane(l, s, true)
  },
  over: (l, s) => plane(l, s, false),
})
/** The far side of it, and then the near: the ball is in the fold. */
function plane(l: { g: G; pal: Pal; since(at: number): number; at(age: number): { x: number; y: number } }, { on, off, a, b }: { on: number; off: number; a: number; b: number }, far: boolean): void {
  const { g, pal: p } = l
  const early = 0.14
  const d = off - on + early
  const t = l.since(on - early)
  if (t > d + 0.2) return
  const age = on - early + t
  // It is a sheet off the one pile until it is a sheet on the other.
  const up = smooth(ramp01(t, 0, 0.2)) - smooth(ramp01(t, d, d + 0.2))
  const { x, y } = age < on ? { x: a, y: 0 } : age > off ? { x: b, y: 1 } : l.at(age)
  const [q, r] = [l.at(Math.max(on, age - 0.06)), l.at(Math.min(off, age + 0.06))]
  const pitch = age <= on || age >= off ? 0 : Math.min(0.5, Math.atan2(r.y - q.y, r.x - q.x) * 0.6) * Math.min(1, (age - on) / 0.12, (off - age) / 0.12)
  frame(g, x, y, pitch, () => {
    // Flat, it is the top one of the pile.
    const flat: Pt[] = [[-0.38, 0.23], [-0.38, 0.23], [0.38, 0.23], [0, 0.23]]
    const folded: Pt[] = far ? [[-0.3, 0.22], [-0.5, -0.13], [0.54, 0.2]] : [[-0.36, 0.25], [-0.56, 0.05], [0.54, 0.2], [-0.1, 0.3]]
    const pts = folded.map(([u, v], i): Pt => [flat[i][0] + (u - flat[i][0]) * up, flat[i][1] + (v - flat[i][1]) * up])
    poly(g, pts)
    paint(g, p.pale, p.ink, 0.03)
    if (!far && up > 0) line(g, p.a, 0.04 * up, [-0.4, 0.25 - 0.13 * up], [0.24, 0.215])
  })
}

/** It says how much, and thinks better of it, and sends it on. */
const scales = contraption<{ x: number; on: number; off: number }>({
  name: 'the parcel scales', scraps: 'both', on: DOWN, weight: 1.5,
  clear: (on) => [[stepAt(on), -1]],
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().to(x - 0.14, 0).in(x, 0, 0.28 / V, 'out')
    const start = path.t
    path.along((f) => [x, bob(f * 0.7)], 0.7, 36)
    const off = path.t
    path.in(x + 0.24, 1.02, 0.48 / V, 'in').to(...exitOf(on))
    return { path, s: { x, on: start, off } }
  },
  draw(l, { x, on, off }) {
    const { g, pal: p } = l
    rail(l, route, [-0.5, 0], [x - 0.38, 0])
    road(l, [x + 0.42, 1], [l.at(1e9).x, 1])
    const t = l.since(on)
    const d = off - on + 0.16
    const y = t < d ? bob(Math.min(t, 0.7)) : 1 - bob((t - d) * 1.25)
    const tip = 0.2 * (smooth(ramp01(t, d - 0.22, d - 0.06)) - smooth(ramp01(t, d, d + 0.16)))
    frame(g, x, 0, 0, () => {
      line(g, p.ink, 0.06, [-0.52, -0.18], [-0.36, -0.18])
      line(g, p.ink, 0.06, [-0.44, -0.18], [-0.44, -1.45], [0.12, -1.45])
      line(g, p.ink, 0.05, [0, -0.9], [0, y - 0.42])
      frame(g, 0, y - 0.42, tip * 0.5, () => {
        const lug = (s: number): Pt => [s * 0.4 * Math.cos(tip) + 0.07 * Math.sin(tip), 0.62 + s * 0.4 * Math.sin(tip) - 0.07 * Math.cos(tip)]
        line(g, p.ink, 0.03, lug(-1), [0, 0], lug(1))
        frame(g, 0, 0.62, tip, () => {
          curve(g, [[-0.4, -0.07], [-0.24, 0.02], [0, 0.045], [0.24, 0.02], [0.4, -0.07]])
          paint(g, null, p.ink, 0.1)
          paint(g, null, p.a, 0.045)
        })
      })
      line(g, p.ink, 0.06, [0, -1.45], [0, -1.3])
      dot(g, 0, -0.92, 0.42, p.a, p.ink, 0.045)
      dot(g, 0, -0.92, 0.31, p.pale, p.ink, 0.03)
      for (let i = 0; i < 8; i++) frame(g, 0, -0.92, i * TAU / 8, () => line(g, p.ink, 0.028, [0, -0.28], [0, -0.21]))
      frame(g, 0, -0.92, y * 0.75 * TAU, () => shape(g, p.ink, [-0.04, 0.09], [0, -0.24], [0.04, 0.09]))
      dot(g, 0, -0.92, 0.05, p.a, p.ink, 0.024)
    })
  },
})
/** A spring with a weight just put on it: from 0 to 1, by way of a little more. */
const bob = (t: number): number => 1 - Math.exp(-5.4 * t) * Math.cos(8.4 * t)

/* ------------------------------------------------------------------ straight up */

/** From the ground floor to the counting house in about as long as it takes to say so. */
const tube = contraption<{ on: number; off: number; top: number }>({
  name: 'the pneumatic tube', on: LIFT, weight: 1.3,
  make(_rng, on) {
    const n = runOf(on)
    const top = 0.86 - n
    const path = new Path(0, 0.5).to(0, 0.24).in(0, 0.06, 0.36 / V, 'out').wait(0.12)
    const start = path.t
    path.along((f) => [0, 0.06 + (top - 0.06) * blown(f)], 0.3 + 0.13 * n, 30)
    const off = path.t
    path.wait(0.05).in(0, top - 0.2, 0.4 / V, 'in').to(...exitOf(on))
    return { path, s: { on: start, off, top } }
  },
  draw(l, { top }) {
    const { g, pal: p } = l
    rect(g, -0.32, top - 0.2, 0.64, 0.5 - top, p.pale)
    for (const s of [-1, 1]) line(g, p.ink, 0.05, [s * 0.32, top - 0.2], [s * 0.32, 0.3])
  },
  over(l, { on, off, top }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const d = off - on
    const y = t < d ? l.at(on + t).y : top + (0.06 - top) * ramp01(t, d + 0.2, Math.min(l.T - 0.3, d + 0.62)) ** 2
    // The carrier: a felt at each end of it, and the ball between.
    frame(g, 0, y, 0, () => {
      for (const s of [-1, 1]) rect(g, s * 0.25 - 0.025, -0.26, 0.05, 0.52, p.b)
      for (const s of [-1, 1]) rect(g, -0.28, s * 0.29 - 0.055, 0.56, 0.11, p.a, p.ink, 0.03)
    })
    for (const e of [0.37, top - 0.23]) rect(g, -0.4, e - 0.13, 0.8, 0.26, p.c, p.ink, 0.04)
  },
})
/** Off like a cork, and into a cushion of its own air at the end. */
const blown = (f: number): number => (f < 0.55 ? 0.837 * (f / 0.55) ** 1.9 : 0.837 + 0.163 * (1 - (1 - (f - 0.55) / 0.45) ** 2.6))

/** It means: one ball, and am proceeding to the next chart. */
const flags = contraption<{ on: number; off: number; top: number }>({
  name: 'the signal flags', on: LIFT, weight: 1.3,
  make(_rng, on) {
    const n = runOf(on)
    const top = 0.9 - n
    const path = new Path(0, 0.5).to(0, 0.2)
    const start = path.t
    path.along((f) => { const q = f * n; const k = Math.min(n - 1, Math.floor(q)); return [0, 0.2 + (top - 0.2) * (k + smooth(q - k) * 0.75 + (q - k) * 0.25) / n] }, 0.29 * n, n * 12)
    const off = path.t
    path.to(...exitOf(on))
    return { path, s: { on: start, off, top } }
  },
  draw(l, { on, off, top }) {
    const { g, pal: p, clock } = l
    const t = l.since(on)
    const d = off - on
    const y = t < d ? l.at(on + t).y : top + (0.2 - top) * smooth(ramp01(t, d + 0.1, l.T - 0.06))
    const block = top - 0.28
    line(g, p.ink, 0.07, [-0.43, 0.46], [-0.43, block - 0.06])
    line(g, p.ink, 0.05, [-0.46, 0.475], [0.47, 0.475])
    line(g, p.ink, 0.05, [-0.43, block], [-0.13, block])
    // One end of the halyard goes down into the locker, and the other is made fast to the mast.
    line(g, p.ink, 0.024, [0, 0.4], [0, block])
    line(g, p.ink, 0.024, [-0.26, block], [-0.26, -0.52], [-0.38, -0.4])
    line(g, p.ink, 0.045, [-0.43, -0.4], [-0.35, -0.4])
    dot(g, -0.13, block, 0.13, p.c, p.ink, 0.032)
    dot(g, -0.13, block, 0.035, p.ink)
    // The hoist comes up out of its locker after it, letter by letter.
    g.save()
    g.beginPath()
    g.rect(-0.5, -l.n - 0.5, 1.04, l.n + 0.76)
    g.clip()
    for (let i = 0; i < l.n * 2; i++) {
      const at = y + 0.32 + i * 0.44
      if (at > 0.3) break
      const fly = (f: number) => at + 0.035 * f * Math.sin(clock * 8 - f * 4 + i * 1.7)
      const cut = (a: number, b: number, c: number, e: number, ink: string) => shape(g, ink, [a * 0.42, fly(a) + c * 0.34], [b * 0.42, fly(b) + c * 0.34], [b * 0.42, fly(b) + e * 0.34], [a * 0.42, fly(a) + e * 0.34])
      const edge = Array.from({ length: 6 }, (_, k): Pt => [k * 0.084, fly(k / 5)])
      const whole = [...edge, ...edge.map(([x, q]): Pt => [x, q + 0.34]).reverse()]
      poly(g, whole)
      paint(g, [p.a, p.pale, p.c, p.b][i % 4])
      if (i % 4 === 0) shape(g, p.pale, ...edge, [0, at + 0.34])
      else if (i % 4 === 1) cut(0.32, 0.68, 0.3, 0.7, p.b)
      else if (i % 4 === 2) cut(0.4, 0.6, 0, 1, p.ink)
      else cut(0, 1, 0.34, 0.66, p.pale)
      poly(g, whole)
      paint(g, null, p.ink, 0.026)
    }
    g.restore()
    round(g, -0.15, 0.24, 0.63, 0.23, 0.03)
    paint(g, p.b, p.ink, 0.036)
    // What holds it: two arms off a clip on the halyard. They let it in from below, and close under it.
    const open = smooth(ramp01(t, d, d + 0.1)) - smooth(ramp01(l.until(on), 0.1, 0.02))
    frame(g, 0, y - 0.27, 0, () => {
      for (const s of [-1, 1] as const) frame(g, 0, 0, -s * 0.38 * open, () => {
        line(g, p.ink, 0.028, [0, 0], [s * 0.235, 0.24])
        g.beginPath()
        g.arc(0, 0.27, 0.235, s > 0 ? -0.15 : Math.PI + 0.15, s > 0 ? 1.25 : Math.PI - 1.25, s < 0)
        paint(g, null, p.ink, 0.05)
      })
      rect(g, -0.05, -0.05, 0.1, 0.1, p.c, p.ink, 0.026)
    })
  },
})

/* ------------------------------------------------------------------ straight down */

const DOOR = { hinge: 0.32, long: 0.5, rest: 0.15 }
/** A letter goes past every floor of the building. A ball calls at them. */
const chute = contraption<{ at: number[]; out: number[] }>({
  name: 'the mail chute', on: FALL, weight: 1.4,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, -0.5).to(0, -0.2)
    const [at, out]: number[][] = [[], []]
    for (let i = 0; i < n; i++) {
      // Down on to a door, which thinks about it; and off the end of that, in one fall to the next.
      at.push(path.t)
      path.in(0, i, 0.17, 'out')
      const [far, dur] = i < n - 1 ? [0.8, 0.44] : [0.4, 0.23]
      out.push(path.t + dur * Math.sqrt(0.4 / far))
      path.in(0, i + far, dur, 'in')
    }
    path.to(...exitOf(on), 3)
    return { path, s: { at, out } }
  },
  draw(l, { at, out }) {
    const { g, pal: p, n } = l
    rect(g, -0.4, -0.5, 0.8, n, p.pale)
    rect(g, -0.13, -0.53, 0.26, n + 0.06, p.pale)
    at.forEach((from, i) => {
      const y = i - 0.05
      const t = l.since(from)
      const d = out[i] - from
      let a = DOOR.rest + 1.2 * (1 - smooth(ramp01(t, d + 0.04, d + 0.24))) - 0.3 * wobble(Math.max(0, t - d - 0.22), 0.5, 2)
      if (t < d) {
        const b = l.at(from + t).y - y
        a = Math.max(DOOR.rest, Math.atan2(b, DOOR.hinge) + Math.asin(Math.min(1, (BALL + 0.02) / Math.hypot(DOOR.hinge, b))))
      }
      frame(g, (i % 2 ? 1 : -1) * DOOR.hinge, y, 0, () => {
        frame(g, 0, 0, a, () => rect(g, 0, -0.035, DOOR.long, 0.07, p.a, p.ink, 0.028))
        dot(g, 0, 0, 0.055, p.c, p.ink, 0.026)
      }, i % 2 ? -1 : 1, 1)
    })
    for (const s of [-1, 1]) line(g, p.ink, 0.06, [s * 0.4, -0.46], [s * 0.4, n - 0.54])
    for (const y of [-0.465, n - 0.535]) for (const s of [-1, 1]) line(g, p.ink, 0.07, [s * 0.17, y], [s * 0.46, y])
  },
})

/** Good canvas gives. */
const sack = contraption<{ on: number; off: number }>({
  name: 'the mail sack', on: ['DDD'], weight: 1.1,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, -0.5).to(0, -0.24)
    const start = path.t
    path.in(0, 0.1, 0.17)
    for (let i = 1; i <= 24; i++) path.in(0, 0.1 + (n - 1.05) * smooth(i / 24), 0.62 / 24)
    const off = path.t
    path.in(0, n - 0.72, 0.12).to(...exitOf(on))
    return { path, s: { on: start, off } }
  },
  draw({ g, pal: p }) {
    line(g, p.ink, 0.05, [-0.45, -0.475], [-0.45, -0.3], [0.45, -0.3], [0.45, -0.475], [-0.45, -0.475])
  },
  over(l, { on, off }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const d = off - on
    const low = l.n - 0.95
    // How far down the bottom of it is: with the ball, and back as canvas does.
    const y = t < d ? Math.max(0.1, l.at(on + t).y) : 0.1 + (low - 0.1) * Math.exp(-7 * (t - d)) * Math.cos(11 * (t - d))
    const full = t < d + 0.06 ? smooth(ramp01(t, 0.02, 0.17)) : 1 - smooth(ramp01(t, d + 0.02, d + 0.16))
    const open = smooth(ramp01(t, d - 0.02, d + 0.08)) - smooth(ramp01(t, d + 0.18, d + 0.34))
    const belly = 0.2 + 0.08 * full
    const neck = 0.05 + 0.16 * open
    const thin = 0.27 - 0.1 * ramp01(y, 0.1, low)
    const foot = Math.max(-0.02, y)
    const side = (s: number): Pt[] => [[s * 0.33, -0.25], [s * thin, (foot - 0.3) / 2], [s * belly, foot], [s * belly * 0.74, foot + 0.17], [s * neck, foot + 0.27]]
    curve(g, [...side(-1), ...side(1).reverse()], true)
    paint(g, p.pale, p.ink, 0.042)
    rect(g, -0.36, -0.36, 0.72, 0.12, p.a, p.ink, 0.034)
    // The cord, and the two ends of it.
    line(g, p.a, 0.06, [-neck - 0.02, foot + 0.25], [neck + 0.02, foot + 0.25])
    for (const s of [-1, 1]) line(g, p.a, 0.03, [s * neck, foot + 0.25], [s * (neck + 0.04), foot + 0.36])
  },
})

export const post: Realm = {
  id: 'post', school: 'Postal ephemera',
  names: [['Overnight', 'Royal', 'Island', 'Coastal', 'Express'], ['Dispatch', 'Mail', 'Route', 'Packet', 'Delivery']],
  pals: charts,
  ring: { fill: '#fff2d6', ink: '#273a48', lw: 0.044, bead: '#cc4935', n: 18 },
  ball: (g, b, p) => glass(g, b, p.ink, 0.02, sliver('#fff6ce')),
  track: track(route),
  ground(g, p, rng) {
    rect(g, 0, 0, W, H, p.ground)
    // Four bits of land, each to its own quarter of the sheet: a coast, and one line for the shallows off it.
    for (let i = 0; i < 4; i++) {
      const r = rng.range(1.1, 1.9)
      const bays = [2, 3, 5, 8].map((n, k) => ({ n, by: [0.2, 0.15, 0.08, 0.045][k], at: rng.range(0, TAU) }))
      const shore = Array.from({ length: 60 }, (_, i): Pt => {
        const a = (i * TAU) / 60
        const h = 1 + bays.reduce((s, b) => s + b.by * Math.sin(b.n * a + b.at), 0)
        return [h * Math.cos(a), h * Math.sin(a)]
      })
      frame(g, 2 + (i % 2) * 4.8 + rng.range(-1, 1), 1.6 + Math.floor(i / 2) * 3.8 + rng.range(-0.7, 0.7), 0, () => {
        curve(g, shore.map(([x, y]): Pt => [x * 1.09, y * 1.09]), true)
        paint(g, null, p.b + '59', 0.013 / r)
        curve(g, shore, true)
        paint(g, p.land, p.b, 0.02 / r)
      }, r, r * 0.78)
    }
    for (let i = 0; i <= 9; i += 2) {
      line(g, p.b + '54', 0.014, [i, 0], [i, H])
      line(g, p.b + '54', 0.014, [0, i], [W, i])
    }
  },
  kit: [
    contraption({
      name: 'the mail plane', on: ['RRRRRR'], big: true, firm: true,
      clear: (on) => stage(on, -2, 1),
      make() {
        const path = new Path().to(0.84, 0, 2)
        const pickup = path.t
        path.along((f) => [0.84 + 2.19 * f * f * (2 - f), -1.08 * smooth(f)], 1, 36)
        path.hop(3.95, 0, 0.46, 0.27).to(4.5, 0)
        return { path, s: pickup }
      },
      draw(l, pickup) {
        const { g, pal: p, clock } = l
        rail(l, route, [-0.5, 0], [0.84, 0])
        rail(l, route, [3.95, 0], [4.5, 0])
        const t = l.since(pickup)
        // The envelope carries on under its own momentum as the plane banks away.
        const cargo = l.at(pickup + Math.min(t, 1.46))
        const back = ramp01(t, 1, 2)
        const x = back ? 3.03 - 2.19 * smooth(back) + 0.35 * Math.sin(TAU * back) * (1 - back ** 4) : cargo.x
        const y = back ? -1.08 * (1 - smooth(back)) : cargo.y
        const face = Math.cos(Math.PI * (smooth(ramp01(t, 1.03, 1.29)) + smooth(ramp01(t, 1.69, 1.96))))
        // The wings come broadside through the turn, even when the fuselage is end on.
        const broad = Math.sqrt(Math.max(0, 1 - face * face))
        const rock = 0.19 * Math.sin(TAU * t) * (1 - ramp01(t, 1, 1.46))
        // The line is wound in under the wing when it has let go, and let out for the next.
        const out = t < 1 ? 1 : 1 - smooth(ramp01(t, 1, 1.14)) + smooth(ramp01(t, 1.78, 1.98))
        const hook: Pt = t < 1 ? [x + 0.25 * Math.sin(rock), y - 0.25 * Math.cos(rock)] : [x, y - 0.52 + 0.27 * out]
        line(g, p.ink, 0.028, [x, y - 0.6], hook)
        frame(g, x, y - 0.82, -0.22 * Math.sin(Math.PI * t) * face, () => {
          g.save()
          g.scale(face, 1)
          g.translate(0.23, 0)
          poly(g, [[-1.34, 0], [-1.32, -0.55], [-1.01, -0.53], [-0.76, 0]])
          paint(g, p.a, p.ink)
          line(g, p.pale, 0.07, [-1.22, -0.26], [-0.97, -0.26])
          curve(g, [[-1.38, 0.01], [0.59, -0.3], [0.88, -0.18], [0.81, 0.21], [0.13, 0.31]], true)
          paint(g, p.a, p.ink)
          // The pilot, as far as the shoulders.
          g.save()
          dot(g, 0, 0, 0.266, p.pale, p.ink)
          disc(g, 0, 0, 0.253)
          g.clip()
          dot(g, -0.03, 0.27, 0.19, p.b, p.ink, 0.03)
          dot(g, 0, -0.02, 0.14, p.pale, p.ink, 0.03)
          g.beginPath()
          g.arc(0, -0.02, 0.14, Math.PI * 0.62, Math.PI * 1.75)
          paint(g, p.b, p.ink, 0.03)
          line(g, p.ink, 0.04, [-0.13, -0.05], [0.06, -0.045])
          dot(g, 0.085, -0.04, 0.052, p.pale, p.ink, 0.028)
          g.restore()
          rect(g, 0.71, -0.25, 0.21, 0.49, p.b, p.ink)
          g.restore()
          const half = Math.hypot(0.765 * face, 0.9 * broad)
          for (const d of [-1, 1]) line(g, p.ink, 0.049, [0.19 * face + d * half * 0.55, -0.5], [0.19 * face + d * half * 0.48, 0.32])
          // End on, the cowling comes in front of the struts and sits on the lower wing.
          if (broad > 0.02) { oval(g, 1.15 * face, 0.02 * broad, 0.29 * broad, 0.25 + 0.04 * broad); paint(g, p.a, p.ink) }
          for (const d of [-1, 1]) {
            round(g, 0.19 * face - half, d * 0.42 - 0.14, 2 * half, 0.136, 0.064)
            paint(g, p.c, p.ink)
          }
          const [across, up] = [Math.sin(clock * 15) * broad, Math.cos(clock * 15)]
          frame(g, 1.21 * face, 0, Math.atan2(across, up), () => { oval(g, 0, 0, 0.062, Math.max(0.1, 0.68 * Math.hypot(across, up))); paint(g, p.ink) })
          oval(g, 1.21 * face, 0, 0.089 * Math.max(0.5, broad), 0.089)
          paint(g, p.c)
        }, 0.86)
        if (t < 1.46) letter(g, p, cargo.x, cargo.y, rock)
        // The next one is put up out of the bag once the plane is clear of it.
        if (t > 0.8) letter(g, p, 0.84, 0.56 * (1 - smooth(ramp01(t, 0.8, 1.25))), 0)
        line(g, p.ink, 0.05, [0.36, 1.085], [1.32, 1.085])
        const bag: Pt[] = [[0.38, 0.166], [1.3, 0.166], [1.22, 1.06], [0.46, 1.06]]
        shape(g, p.b, ...bag)
        line(g, p.pale, 0.05, [0.41, 0.44], [1.27, 0.44])
        line(g, p.ink, 0.034, ...bag, bag[0])
        // It lies where it came down until the ball is off it; then in under the lid, and down behind the front of the box.
        const down = l.since(pickup + 1.46)
        if (down < 0.55) letter(g, p, 3.95, 0.7 * smooth(ramp01(down, 0.24, 0.55)), 0)
        line(g, p.ink, 0.05, [3.4, 1.335], [4.46, 1.335])
        round(g, 3.47, 0.2, 0.96, 1.11, 0.13)
        paint(g, p.a, p.ink, 0.034)
        rect(g, 3.56, 0.33, 0.78, 0.126, p.ink)
        frame(g, 3.95, 0.86, -0.12, () => letter(g, p, 0, 0, 0), 0.62)
        frame(g, 4.41, 0.21, 0.31 * kick(Math.max(0, down - 0.24), 0.09, 0.45), () => rect(g, -0.92, -0.042, 0.92, 0.082, p.b, p.ink))
      },
    }),
    { ...ferry(route, { name: 'the balloon post', on: 'RRRRR', top: -3, bottom: 0, from: 0.34, to: 2.66, via: [[1.56, -0.97]],
      draw({ g, pal: p }, { x, y }) { balloon(g, p, x, y, 0.91) },
    }), over(l) {
      // The near side of the basket. Whoever is in it is in it up to here.
      const [on, ride] = [0.42, 1.24]
      const { x, y } = l.at(on + trip(l, on, ride) * ride)
      frame(l.g, x, y, 0, () => {
        rect(l.g, -0.34, 0.12, 0.68, 0.21, l.pal.c, l.pal.ink)
        rect(l.g, -0.36, 0.09, 0.72, 0.07, l.pal.ink)
      }, 0.91)
    } },
    cableway(hand(0.045), { name: 'the dispatch wire', rail: (l, a, b) => rail(l, route, a, b), cup(g, _h, l) { frame(g, 0, 0.18, 0, () => letter(g, l.pal, 0, 0, 0), 0.72) } }),
    press,
    bicycle,
    dogAtTheDoor,
    marshaller,
    parcel,
    dividers,
    propeller,
    porter,
    paperPlane,
    scales,
    tube,
    flags,
    chute,
    sack,
  ],
  props: [
    { w: 1, h: 2, max: 1, of: 'mail plane', draw(g, p) {
      rect(g, 0.42, 0.8, 0.16, 1, p.ink)
      round(g, 0.08, 0.39, 0.84, 0.79, 0.17)
      paint(g, p.a, p.ink)
      rect(g, 0.21, 0.61, 0.58, 0.1, p.ink)
      rect(g, 0.36, 0.84, 0.28, 0.2, p.pale)
      rect(g, 0.26, 1.8, 0.48, 0.08, p.ink)
    } },
    { w: 2, h: 1, max: 1, draw(g, p) {
      frame(g, 1, 0.5, -0.15, () => {
        rect(g, -0.91, -0.27, 1.82, 0.54, p.pale, p.b, 0.028)
        say(g, 'PAR AVION', 0, 0.02, 0.262, 'bold $ monospace', p.b)
      })
    } },
    { w: 1, h: 1, max: 1, draw(g, p, rng) {
      frame(g, 0.5, 0.5, rng.range(-0.17, 0.17), () => {
        rect(g, -0.34, -0.41, 0.68, 0.82, p.pale)
        g.setLineDash([0.049, 0.04])
        rect(g, -0.34, -0.41, 0.68, 0.82, null, p.ink, 0.026)
        rect(g, -0.28, -0.34, 0.56, 0.68, p.a)
        star(g, 0, -0.08, 0.091, 0.224, 5, -Math.PI / 2)
        paint(g, p.pale)
        say(g, '25', 0, 0.22, 0.21, 'bold $ serif', p.pale)
      })
    } },
    { w: 2, h: 2, max: 1, bare: true, draw(g, p) {
      dot(g, 1, 1, 0.68, p.pale, p.ink)
      star(g, 1, 1, 0.26, 0.66, 8)
      paint(g, p.b, p.ink, 0.016)
      for (let i = 0; i < 4; i++) say(g, 'ESWN'[i], 1 + 0.82 * Math.cos(i * TAU / 4), 1 + 0.82 * Math.sin(i * TAU / 4), 0.2, 'bold $ serif', p.ink)
    }, live(g, p, t) { frame(g, 1, 1, 0.32 + Math.sin(t * 2) * 0.141, () => { shape(g, p.a, [0, -0.63], [-0.1, 0.3], [0.1, 0.3]); dot(g, 0, 0, 0.083, p.c, p.ink) }) } },
    { w: 2, h: 1, max: 1, draw(g, p) { frame(g, 1, 0.53, -0.12, () => letter(g, p, 0, 0, 0), 1.53) } },
    { w: 1, h: 1, max: 1, bare: true, draw(g, p) { postmark(g, p, 0.5, 0.5) } },
  ],
}
