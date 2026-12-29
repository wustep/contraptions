import { H, W } from '../atlas'
import { about, person, stride, type Pose } from '../figures'
import { Path, TAU, contraption, curve, elbow, even, exitOf, frame, glass, kick, line, oval, paint, poly, ramp01, rect, round, row, runOf, say, sliver, smooth, wobble, type G, type Live, type Pal, type Pt, type Realm } from '../kit'
import { ALONG, around, dot, DOWN, edge, FALL, LIFT, rail, shape, stage, stepAt, stripe, track, UP, type Pen } from '../rides'
import { arcPts, mixHex } from '../../parts'

// In the projection booth the sound of the piano comes through the wall.
const reels = [
  { ground: '#bcbab6', ink: '#1e1e21', a: '#737071', b: '#999897', c: '#38373a', pale: '#fffdf3' },
  { ground: '#cfb9a0', ink: '#2c201c', a: '#886953', b: '#ad967b', c: '#54433d', pale: '#fff7df' },
  { ground: '#a9b3bb', ink: '#1a202b', a: '#65727f', b: '#81909f', c: '#39424a', pale: '#f8fbff' },
]
const strip: Pen = (g, p) => {
  stripe(g, p.ink, 0.47)
  stripe(g, p.pale, 0.406, 0.075, 0.084)
  stripe(g, p.ink, 0.305)
  stripe(g, p.b, 0.264, 0.42, 0.026)
  edge(g, p.ink, 0.47, 0.034)
}
function spool(g: G, p: Pal, x: number, y: number, r: number, a: number): void {
  dot(g, x, y, r, p.ink, p.pale, 0.02)
  dot(g, x, y, r * 0.89, p.ink, p.b, 0.021)
  around(g, x, y, 6, a, () => dot(g, r * 0.56, 0, r * 0.218, p.b, p.pale, r * 0.032))
  dot(g, x, y, r * 0.18, p.pale)
  dot(g, x, y, r * 0.083, p.ink)
}
// A two-second silent short, stepped at twelve frames per second like the film in the gate.
function chase(g: G, p: Pal, phase: number): void {
  const f = Math.floor(phase * 24) / 24
  const jump = Math.max(0, 1 - ((f - 0.5) / 0.24) ** 2)
  rect(g, 0.48, -1.12, 1.79, 1.19, p.pale)
  g.save()
  g.clip()
  for (let i = 0; i < 8; i++) {
    const h = [0.32, 0.45, 0.27, 0.53][i % 4]
    const x = 0.48 + (i - 4 * f) * 0.45
    rect(g, x, -h, 0.39, h, p.b)
    for (const d of [0.07, 0.24]) rect(g, x + d, 0.07 - h, 0.085, 0.12, p.pale)
  }
  frame(g, 1.3, -0.37 - 0.33 * jump, 0.14, () => {
    for (const d of [-1, 1]) {
      // The foot that is coming through is off the ground, with the knee up in front of it. The arm goes the other way.
      const step = 3 * TAU * f + (d < 0 ? Math.PI : 0)
      const foot: Pt = [0.14 * Math.sin(step) + d * 0.12 * jump, 0.29 - 0.1 * Math.max(0, Math.cos(step), jump)]
      line(g, p.ink, 0.069, [0, 0.1], elbow([0, 0.1], foot, 0.12, 0.12, -1), foot, [foot[0] + 0.064, foot[1]])
      const swing = -0.95 * Math.sin(step) - d * 0.5 * jump
      const joint: Pt = [0.12 * Math.sin(swing), 0.12 * Math.cos(swing) - 0.09]
      line(g, p.ink, 0.055, [0, -0.09], joint, [joint[0] + 0.12 * Math.sin(swing + 1.7), joint[1] + 0.12 * Math.cos(swing + 1.7)])
    }
    rect(g, -0.083, -0.12, 0.166, 0.25, p.ink)
    dot(g, 0, -0.19, 0.094, p.ink)
    rect(g, -0.15, -0.28, 0.3, 0.04, p.ink)
    rect(g, -0.086, -0.37, 0.172, 0.11, p.ink)
  })
  dot(g, 2.5 - 2.4 * f, -0.18, 0.114, p.ink)
  g.restore()
  rect(g, 0.46, -0.072, 1.83, 0.17, p.ink)
}

function card(g: G, p: Pal, word: string, flip: 1 | -1 = 1): void {
  rect(g, -0.94, -0.42, 1.88, 0.84, p.ink)
  rect(g, -0.88, -0.36, 1.76, 0.72, null, p.pale, 0.016)
  for (const d of [-1, 1]) for (const e of [-1, 1]) dot(g, d * 0.85, e * 0.33, 0.075, p.ink, p.pale, 0.018)
  say(g, word, 0, 0, 0.38, 'italic 700 $ Georgia, serif', p.pale, flip)
}

/** Somebody in black, with a white face and whatever is worn on it. */
function player(g: G, p: Pal, h: number, pose: Pose, hat: (x: number, y: number, r: number) => void, cloth = p.ink): void {
  person(g, { h, skin: p.ink, limb: 0.075 * h, cloth, trunk: 0.2 * h, head: 0.095 * h }, pose, (_neck, [x, y], r, turn) => {
    dot(g, x, y, r, p.pale, p.ink, 0.026)
    // From in front, on his way round, he has two of them.
    for (const e of [-1, 1]) dot(g, x + (turn + e * (1 - Math.abs(turn))) * r * 0.4, y, 0.014, p.ink)
    hat(x, y, r)
  })
}
/** Stripes for a clapper, leaning one way or the other. */
function sticks(g: G, p: Pal, x: number, y: number, w: number, h: number, by: number): void {
  rect(g, x, y, w, h, p.ink, p.ink, 0.04)
  g.save()
  g.beginPath()
  g.rect(x, y, w, h)
  g.clip()
  for (let i = -1; i * 0.4 < w + 0.4; i++) shape(g, p.pale, [x + i * 0.4, y + h], [x + i * 0.4 + 0.2, y + h], [x + i * 0.4 + 0.2 + by, y], [x + i * 0.4 + by, y])
  g.restore()
}

/* ------------------------------------------------------------------ the great ones */

/** It is opened with a ball on the end of it, and shut again when the ball is well out of the way. */
const clapper = contraption<{ on: number; up: number }>({
  name: 'the clapperboard', on: ['RRRRR'], big: true,
  clear: (on) => stage(on, -2, 1),
  make(_rng, on) {
    const path = new Path().stop(...onArm(0)).wait(0.05)
    const start = path.t
    for (let i = 1; i <= 24; i++) { const f = i / 24; path.in(...onArm(ARM.up * (0.4 * f + 0.6 * f * f)), 0.56 / 24) }
    const up = path.t
    path.hop(3.02, 0, 0.7, 0.7).to(...exitOf(on))
    return { path, s: { on: start, up } }
  },
  draw(l, { on, up }) {
    const { g, pal: p } = l
    rail(l, strip, [-0.5, 0], [0.56, 0])
    rail(l, strip, [2.9, 0], [3.5, 0])
    const f = ramp01(l.since(on), 0, 0.56)
    const t = l.since(up)
    const shut = 0.5
    const a = f < 1 ? ARM.up * (0.4 * f + 0.6 * f * f) : t < shut ? (ARM.up + 0.1 * smooth(ramp01(t, 0, 0.16))) * (1 - ramp01(t, 0.34, shut) ** 2) : 0.05 * Math.abs(wobble(t - shut, 0.3, 1))
    round(g, 0.58, 0.46, 2.12, 0.96, 0.05)
    paint(g, p.ink)
    sticks(g, p, 0.6, 0.46, 2.08, 0.2, -0.18)
    say(g, `Take ${1 + Math.abs(l.count(up + shut) % 9)}`, 1.64, 1.06, 0.5, 'italic 700 $ Georgia, serif', p.pale, l.flip)
    frame(g, ARM.x, ARM.y, a, () => sticks(g, p, -2.02, -0.24, 2.08, 0.22, 0.18))
    dot(g, ARM.x - 0.06, ARM.y - 0.02, 0.055, p.b, p.ink, 0.03)
  },
})
const ARM = { x: 2.62, y: 0.44, up: 0.74 }
const onArm = (a: number): Pt => [ARM.x - 1.8 * Math.cos(a) + 0.44 * Math.sin(a), ARM.y - 1.8 * Math.sin(a) - 0.44 * Math.cos(a)]

/** He plays what the picture wants. What the ball wants gets into it as well. */
const piano = contraption<null>({
  name: 'the pit piano', scraps: 'both', on: ['RRRRRR'], big: true,
  clear: (on) => stage(on, -1, 1),
  make(_rng, on) {
    return { path: new Path().to(-0.36, 0, 2).to(-0.1, 0.05, 2).to(4.1, 0.05, 2).to(4.36, 0, 2).to(...exitOf(on), 2), s: null }
  },
  draw(l) {
    const { g, pal: p } = l
    const balls: number[] = []
    l.near(0.4, 0.4, ([x]) => balls.push(x))
    const under = (x: number, w: number) => balls.reduce((m, b) => Math.max(m, 1 - ((b - x) / w) ** 2), 0)
    // Left, right, left, right. A hand goes up for a ball to go by under it.
    const sway = Math.sin((TAU * l.tau) / l.T)
    const hands = [[1.2, 0.96], [2.8, 3.04]].map((at, i) => {
      const q = (l.tau / l.T) * 2 + i / 2
      const s = q % 1
      const x = at[Math.floor(q) % 2] + (at[(Math.floor(q) + 1) % 2] - at[Math.floor(q) % 2]) * smooth(ramp01(s, 0.3, 0.9))
      const lift = 0.2 * Math.sin(Math.PI * ramp01(s, 0.24, 1))
      const by = smooth(under(x, 0.75))
      // The wrist follows the top of the key through the stroke and back up.
      const press = smooth(ramp01(s, 0, 0.045)) * (1 - smooth(ramp01(s, 0.18, 0.24))) * (1 - by)
      return { x, y: 0.11 + 0.07 * press - lift - 0.46 * by, press }
    })
    frame(g, 2 + 0.05 * sway, 0.03 * Math.sin((TAU * 4 * l.tau) / l.T), 0.05 * sway, () => {
      curve(g, [[-0.42, 0.6], [-0.4, -0.3], [-0.26, -0.52], [0, -0.56], [0.26, -0.52], [0.4, -0.3], [0.42, 0.6]])
      paint(g, p.c, p.ink, 0.04)
      shape(g, p.pale, [-0.13, -0.55], [0.13, -0.55], [0, 0.05])
      for (const s of [-1, 1]) shape(g, p.ink, [0, -0.46], [s * 0.13, -0.53], [s * 0.13, -0.38])
      for (const s of [-1, 1]) dot(g, s * 0.24, -0.86, 0.12, p.a, p.ink, 0.03)
      oval(g, 0, -0.79, 0.22, 0.26)
      paint(g, p.pale, p.ink, 0.036)
      for (const s of [-1, 1]) dot(g, s * 0.08 + 0.02 * sway, -0.83, 0.024, p.ink)
      curve(g, [[-0.13, -0.65], [-0.06, -0.7], [0, -0.68], [0.06, -0.7], [0.13, -0.65]])
      paint(g, null, p.ink, 0.06)
    })
    // Fourteen keys, and each of them goes down for whatever is on it.
    const w = 4.72 / 14
    for (const black of [false, true]) for (let i = 0; i < 14; i++) {
      const x = -0.36 + (i + 0.5) * w
      const down = Math.max(0.05 * under(x, 0.42), ...hands.map((h) => (Math.abs(h.x - x) < w / 2 ? 0.07 * h.press : 0)))
      if (!black) rect(g, x - w / 2, 0.2 + down, w, 0.6, p.pale, p.ink, 0.03)
      else if (![2, 6, 9, 13].includes(i)) rect(g, x + w / 2 - 0.085, 0.215 + Math.max(0.05 * under(x + w / 2, 0.42), down * 0.6), 0.17, 0.34, p.ink)
    }
    for (const [i, h] of hands.entries()) {
      const s = i ? 1 : -1
      // The sleeve stops at the wrist.
      const from: Pt = [2 + s * 0.34 + 0.07 * sway, -0.36]
      const bend = elbow(from, [h.x, h.y], 0.45, 0.45, s as 1 | -1)
      line(g, p.ink, 0.15, from, bend, [h.x + (bend[0] - h.x) * 0.14, h.y + (bend[1] - h.y) * 0.14])
      oval(g, h.x, h.y, 0.1, 0.075)
      paint(g, p.pale, p.ink, 0.034)
    }
    line(g, p.ink, 0.05, [-0.4, 1.462], [4.4, 1.462])
    round(g, -0.44, 0.72, 4.88, 0.3, 0.05)
    paint(g, p.ink)
    for (const x of [-0.14, 4.14]) shape(g, p.ink, [x - 0.12, 1], [x + 0.12, 1], [x + 0.05, 1.45], [x - 0.05, 1.45])
    for (const x of [1.86, 2.14]) { line(g, p.ink, 0.13, [x, 1], [x, 1.36]); line(g, p.ink, 0.09, [x - 0.04, 1.4], [x + 0.08, 1.4]) }
    rail(l, strip, [-0.5, 0], [-0.34, 0])
    rail(l, strip, [4.34, 0], [4.5, 0])
  },
})

/* ------------------------------------------------------------------ along */

/** He has never been introduced to it. It seems to be on his hat. */
const tramp = contraption<{ on: number; off: number }>({
  name: 'the tramp', scraps: 'both', on: ALONG, firm: true, weight: 1.8,
  clear: (on) => row(runOf(on), 1),
  legs: true,
  make(_rng, on) {
    const far = runOf(on) - 1
    const path = new Path().to(0, 0)
    const start = path.t
    path.along((f) => [far * smooth(f), jog(far * smooth(f))], 0.4 + 0.32 * far, 40)
    const off = path.t
    path.to(...exitOf(on))
    return { path, s: { on: start, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p, n } = l
    const far = n - 1
    rail(l, strip, [-0.5, 0], [-0.24, 0])
    rail(l, strip, [n - 0.76, 0], [n - 0.5, 0])
    line(g, p.ink, 0.05, [-0.46, 1.43], [n - 0.54, 1.43])
    const t = l.since(on)
    const d = off - on
    const back = ramp01(t, d + 0.1, l.T - 0.1)
    const gone = t < d ? far * smooth(t / d) : far * smooth(back)
    const x = t < d ? gone : far - gone
    const y = jog(gone)
    frame(g, x, y, 0, () => {
      const [a, b] = stride(-0.02, 1.4 - y, gone / PACE, PACE / 2, 0.5)
      // Plant the cane for one step, carry it through with the other. His hand follows the top of the stick.
      const [tip] = stride(0.27, 1.4 - y, (t < d ? gone : far + gone) / PACE, PACE / 2, 0.32)
      const hand: Pt = [0.2, tip[1] - Math.sqrt(0.69 ** 2 - (tip[0] - 0.2) ** 2)]
      const turn = about(l, on, off, 0.2)
      // Seen head on, his elbows and feet are apart and the cane passes round the outside of his shoe.
      const spread = 0.18 * (1 - Math.abs(turn))
      const grip = (u: number, v: number): Pt => [-0.02 + (u + 0.02) * turn + spread, v]
      line(g, p.ink, 0.034, grip(...hand), [-0.02 + (tip[0] + 0.02) * turn + 1.8 * spread, tip[1] - 0.25 * spread])
      curve(g, [grip(...hand), grip(hand[0] - 0.02, hand[1] - 0.09), grip(hand[0] - 0.07, hand[1] - 0.125), grip(hand[0] - 0.12, hand[1] - 0.08)])
      paint(g, null, p.ink, 0.034)
      const feet: [Pt, Pt] = (a[0] - b[0]) * turn > 0 ? [b, a] : [a, b]
      player(g, p, 1.06, { hip: [-0.02, 0.86], lean: 0, hands: [hand, [-0.19, 0.78]], feet, turn, spread }, (hx, hy, r) => {
        rect(g, hx + 0.045 * turn - 0.025, hy + 0.03, 0.05, 0.03, p.ink)
        g.beginPath()
        g.moveTo(hx - 0.115, hy - r * 0.45)
        g.bezierCurveTo(hx - 0.12, 0.157, hx + 0.12, 0.157, hx + 0.115, hy - r * 0.45)
        g.closePath()
        paint(g, p.ink)
        line(g, p.ink, 0.045, [hx - 0.18, hy - r * 0.45], [hx + 0.18, hy - r * 0.45])
      })
    })
  },
})
/** Two steps, as far along as they take him: which comes out even at either end, so that he turns round on both feet. */
const PACE = 2 / 3
/** Up and down as he goes, two steps to so much of the way. */
const jog = (x: number): number => -0.035 * Math.abs(Math.sin((x / PACE) * TAU))

/** It is after him, and it has got hold of the wrong thing. */
const hat = contraption<{ on: number; off: number }>({
  name: 'the runaway hat', on: ALONG, firm: true, weight: 1.2,
  make(_rng, on) {
    const far = runOf(on) - 1
    const path = new Path().stop(0, 0).wait(0.12)
    const start = path.t
    path.along((f) => [far * smooth(f), 0], 0.2 + 0.26 * far, 24).wait(0.1)
    const off = path.t
    path.to(...exitOf(on))
    return { path, s: { on: start, off } }
  },
  draw(l) { rail(l, strip, [-0.5, 0], [l.n - 0.5, 0]) },
  over(l, { on, off }) {
    const { g, pal: p } = l
    const far = l.n - 1
    const t = l.since(on)
    const d = off - on
    const run = d - 0.1
    const home = ramp01(t, d + 0.12, l.T - 0.66)
    const x = t < run ? far * smooth(t / run) : far * (1 - smooth(home))
    // It goes in jumps, whichever way it is going.
    const jumps = 2 * far
    const jump = t < run ? 0.05 * Math.abs(Math.sin(Math.PI * jumps * smooth(t / run))) : 0.12 * Math.abs(Math.sin(Math.PI * jumps * smooth(home)))
    // Up at the back to have the ball in, down, and up at the front to let it go.
    const until = l.until(on)
    const back = until < 0.78 ? smooth(1 - ramp01(until, 0.64, 0.78)) * smooth(ramp01(until, 0.02, 0.12)) : 0
    const front = smooth(ramp01(t, d - 0.1, d)) * (1 - smooth(ramp01(t, d + 0.24, d + 0.36)))
    const a = 0.62 * (back - front)
    const foot = a < 0 ? -0.42 : 0.42
    frame(g, x + foot, 0.25 - jump, a, () => {
      const crown = () => {
        g.beginPath()
        g.moveTo(-foot - 0.285, -0.03)
        g.bezierCurveTo(-foot - 0.33, -0.72, -foot + 0.33, -0.72, -foot + 0.285, -0.03)
        g.closePath()
      }
      crown()
      paint(g, p.ink)
      g.save()
      g.clip()
      rect(g, -foot - 0.4, -0.16, 0.8, 0.09, p.a)
      g.restore()
      crown()
      paint(g, null, p.pale, 0.024)
      curve(g, [[-foot - 0.44, -0.09], [-foot - 0.34, -0.01], [-foot, 0.01], [-foot + 0.34, -0.01], [-foot + 0.44, -0.09]])
      paint(g, null, p.pale, 0.11)
      curve(g, [[-foot - 0.44, -0.09], [-foot - 0.34, -0.01], [-foot, 0.01], [-foot + 0.34, -0.01], [-foot + 0.44, -0.09]])
      paint(g, null, p.ink, 0.07)
    })
  },
})

/** Once round would have done. */
const door = contraption<{ x: number; on: number }>({
  name: 'the revolving door', on: ALONG, weight: 1.6,
  clear: (on) => row(runOf(on), -1),
  make(_rng, on) {
    const x = (runOf(on) - 1) / 2
    const path = new Path().to(x - DOOR.r, 0)
    const start = path.t
    path.along((f) => { const a = Math.PI * (1 - 3 * (0.6 * f + 0.4 * smooth(f))); return [x + DOOR.r * Math.cos(a), 0.05 * Math.sin(a)] }, DOOR.dur, 60)
    path.to(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p, n } = l
    rail(l, strip, [-0.5, 0], [x - 0.6, 0])
    rail(l, strip, [x + 0.6, 0], [n - 0.5, 0])
    rect(g, x - 0.6, -0.88, 1.2, 1.12, p.pale)
    for (const s of [-1, 1]) line(g, p.ink, 0.08, [x + s * 0.6, -0.9], [x + s * 0.6, 0.22])
    oval(g, x, 0.25, 0.68, 0.1)
    paint(g, p.b, p.ink, 0.045)
    panes(l, x, on, false)
    line(g, p.ink, 0.08, [x, -0.9], [x, 0.22])
  },
  over(l, { x, on }) {
    const { g, pal: p } = l
    panes(l, x, on, true)
    round(g, x - 0.72, -1.2, 1.44, 0.34, 0.06)
    paint(g, p.ink)
    say(g, 'HOTEL', x, -1.02, 0.25, 'bold $ Georgia, serif', p.pale, l.flip)
  },
})
const DOOR = { r: 0.36, dur: 1 }
/** Four of them on one post. It runs on a quarter of a turn after the ball is out. */
function panes(l: Live, x: number, on: number, near: boolean): void {
  const { g, pal: p } = l
  const t = l.since(on)
  const f = Math.min(1, t / DOOR.dur)
  const turn = 3 * Math.PI * (0.6 * f + 0.4 * smooth(f)) + (Math.PI / 2) * (1 - (1 - ramp01(t, DOOR.dur, DOOR.dur + 0.34)) ** 2)
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + (k * Math.PI) / 2 - turn
    if (Math.sin(a) > 0 !== near) continue
    const [dx, dy] = [0.6 * Math.cos(a), 0.07 * Math.sin(a)]
    poly(g, [[x, -0.86], [x + dx, -0.86 + dy * 0.4], [x + dx, 0.22 + dy], [x, 0.22]])
    paint(g, null, p.ink, 0.045)
    line(g, p.ink, 0.04, [x, -0.2], [x + dx, -0.2 + dy * 0.7])
  }
}

/** It falls on him, all of it, and he is standing where the window is. */
const house = contraption<{ x: number; hit: number }>({
  name: 'the house front', scraps: 'both', on: ALONG, firm: true, weight: 1.8,
  clear: (on) => [...row(runOf(on), -1), ...row(runOf(on), -2)],
  make(_rng, on) {
    const x = (runOf(on) - 1) / 2
    const path = new Path().stop(x, 0).wait(0.26)
    const hit = path.t
    path.wait(0.3).to(...exitOf(on), 1.7)
    return { path, s: { x, hit } }
  },
  draw(l, { x, hit }) {
    const { g, pal: p, n } = l
    const half = n === 2 ? 0.7 : 0.84
    rail(l, strip, [-0.5, 0], [x - half - 0.08, 0])
    rail(l, strip, [x + half + 0.08, 0], [n - 0.5, 0])
    // The pavement he is standing on.
    rect(g, x - half - 0.06, -0.18, 2 * half + 0.12, 0.43, p.a, p.ink, 0.042)
    const t = l.since(hit)
    // Upright, then flat on its face, then hauled up again.
    const fall = 1 - ramp01(l.until(hit), 0, 0.56)
    const a = (Math.PI / 2) * (t < 0.86 ? 0.07 * Math.abs(wobble(t, 0.4, 1)) : t < 1.34 ? smooth(ramp01(t, 0.86, 1.34)) : 1 - fall ** 2.6)
    const at = (u: number, h: number): Pt => [x + u * (1 + 0.1 * h * Math.cos(a)), -0.18 - h * (Math.sin(a) - 0.345 * Math.cos(a))]
    const front = Math.sin(a) > 0.345 * Math.cos(a)
    const box = (u0: number, h0: number, u1: number, h1: number): Pt[] => [at(u0, h0), at(u1, h0), at(u1, h1), at(u0, h1)]
    const panel = (pts: Pt[], hole?: Pt[]) => { g.beginPath(); for (const q of [pts, ...(hole ? [hole.slice().reverse()] : [])]) { q.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath() } }
    panel([at(-half, 0), at(half, 0), at(half, 1.5), at(0, 1.95), at(-half, 1.5)], box(-0.3, 0.36, 0.3, 1.16))
    paint(g, front ? p.pale : p.b, p.ink, 0.042)
    if (front) {
      for (const s of [-1, 1]) { const u = s * (half + 0.3) / 2; poly(g, box(u - 0.1, 0.5, u + 0.1, 1.02)); paint(g, p.ink) }
      panel(box(-0.37, 0.29, 0.37, 1.23), box(-0.3, 0.36, 0.3, 1.16))
      paint(g, p.c)
    } else for (const s of [-1, 1]) { line(g, p.ink, 0.034, at(s * 0.38, 0.02), at(s * 0.38, 1.7)); line(g, p.ink, 0.034, at(s * 0.4, 1.3), at(s * half * 0.98, 1.3)) }
  },
})

/** In the eye. It was not aimed anywhere else. */
const moon = contraption<{ sky: Sky; go: number; hit: number; off: number }>({
  name: 'the trip to the moon', on: ALONG, weight: 2.2,
  clear: (on) => row(runOf(on), -1),
  make(_rng, on) {
    const sky = runOf(on) > 2 ? SKY : LOW
    const [ex, ey] = sky.eye
    const d = Math.hypot(ex, ey)
    const path = new Path().to(-0.22, 0).to(0.02, 0, 0.24 / 0.14).wait(0.12, true)
    const go = path.t
    path.hide((ex / d) * 0.37, (ey / d) * 0.37, 0.05).to(ex, ey, 4.6)
    const hit = path.t
    path.wait(0.42)
    const off = path.t
    path.hop(sky.x + 0.08, 0, 0.42, 0.06).to(...exitOf(on))
    return { path, s: { sky, go, hit, off } }
  },
  draw(l, { sky, hit, off }) {
    const { g, pal: p } = l
    const t = l.since(hit)
    const d = off - hit
    const sore = smooth(ramp01(t, 0, 0.04)) - smooth(ramp01(t, d + 0.3, d + 0.55))
    const jolt = 0.09 * kick(t, 0.04, 0.3)
    frame(g, sky.x + jolt, sky.y - jolt * 0.6, 0.06 * wobble(t, 0.8, 2), () => {
      dot(g, 0, 0, 0.7, p.pale, p.ink, 0.045)
      for (const [x, y, r] of [[0.53, -0.2, 0.09], [-0.5, 0.2, 0.07], [0.47, 0.22, 0.12], [0.02, -0.55, 0.06]]) dot(g, x, y, r, p.b)
      // The good eye, and the other one.
      const wide = 1 - 0.85 * sore
      for (const s of [-1, 1]) {
        const x = s < 0 ? -0.24 : 0.2
        if (s < 0 && t < d) continue
        oval(g, x, -0.12, 0.105, 0.115 * wide)
        paint(g, p.pale, p.ink, 0.034)
        if (wide > 0.25) dot(g, x - 0.03, -0.1, 0.042 * smooth(ramp01(wide, 0.25, 0.7)), p.ink)
      }
      line(g, p.ink, 0.05, [0.08, -0.3 + 0.06 * sore], [0.34, -0.3 - 0.05 * sore])
      // That brow is up out of the way of what is in there.
      const brow = -0.32 - (0.2 / sky.k - 0.13) * sore
      line(g, p.ink, 0.05, [-0.38, brow], [-0.12, brow - 0.03 * sore])
      curve(g, [[0.04 + 0.08 * sore, -0.02], [-0.03 + 0.08 * sore, 0.14], [0.06 + 0.08 * sore, 0.17]])
      paint(g, null, p.ink, 0.04)
      // It was smiling.
      curve(g, [[-0.2, 0.32 + 0.09 * sore], [0, 0.38 - 0.08 * sore], [0.22, 0.3 + 0.1 * sore]])
      paint(g, null, p.ink, 0.055)
    }, sky.k)
    rail(l, strip, [sky.x - 0.1, 0], [l.n - 0.5, 0])
    rail(l, strip, [-0.5, 0], [-0.2, 0])
  },
  over(l, { sky, go }) {
    const { g, pal: p } = l
    const back = kick(l.since(go), 0.04, 0.5)
    frame(g, 0.02, 0.02, Math.atan2(sky.eye[1], sky.eye[0]), () => {
      round(g, -0.32 - 0.1 * back, -0.25, 0.76, 0.5, 0.1)
      paint(g, p.c, p.ink, 0.045)
      round(g, 0.34 - 0.1 * back, -0.29, 0.13, 0.58, 0.04)
      paint(g, p.a, p.ink, 0.04)
    })
    dot(g, -0.02, 0.27, 0.2, p.b, p.ink, 0.045)
    around(g, -0.02, 0.27, 4, 0.4, () => line(g, p.ink, 0.034, [0, 0], [0.17, 0]))
  },
})
interface Sky { x: number; y: number; k: number; eye: Pt }
/** A moon with room round it, and a nearer one. */
const SKY: Sky = { x: 1.26, y: -0.74, k: 1, eye: [1.02, -0.86] }
const LOW: Sky = { x: 0.92, y: -0.88, k: 0.76, eye: [0.74, -0.97] }

/* ------------------------------------------------------------------ up a step */

/** Up goes the camera, and up goes whoever is standing on it to get into the picture. */
const crane = contraption<{ x: number; on: number }>({
  name: 'the crane shot', scraps: 'both', on: UP, weight: 2,
  clear: (on) => [[stepAt(on) + 1, 0]],
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().stop(x, 0).wait(0.05)
    const start = path.t
    path.along((f) => boom(x, smooth(f)), 0.74, 24).to(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p } = l
    rail(l, strip, [-0.5, 0], [x - 0.42, 0])
    rail(l, strip, [x + 0.36, -1], [l.at(1e9).x, -1])
    const t = l.since(on)
    const f = t < 0.74 ? smooth(t / 0.74) : 1 - smooth(ramp01(t, 0.95, 1.34))
    const [cx, cy] = boom(x, f)
    const pin: Pt = [x + BOOM.dx, -0.1]
    const foot: Pt = [cx, cy + 0.4]
    const a = Math.atan2(pin[1] - foot[1], pin[0] - foot[0])
    const bag: Pt = [pin[0] + 0.44 * Math.cos(a), pin[1] + 0.44 * Math.sin(a)]
    shape(g, p.ink, [pin[0] - 0.05, pin[1]], [pin[0] + 0.05, pin[1]], [pin[0] + 0.24, 0.48], [pin[0] - 0.24, 0.48])
    line(g, p.ink, 0.1, foot, bag)
    line(g, p.b, 0.045, foot, bag)
    dot(g, ...pin, 0.07, p.pale, p.ink, 0.036)
    // A sandbag, for it to go up against.
    line(g, p.ink, 0.03, bag, [bag[0], bag[1] + 0.12])
    curve(g, [[bag[0], bag[1] + 0.07], [bag[0] + 0.12, bag[1] + 0.17], [bag[0] + 0.085, bag[1] + 0.28], [bag[0] - 0.085, bag[1] + 0.28], [bag[0] - 0.12, bag[1] + 0.17]], true)
    paint(g, p.a, p.ink, 0.036)
    frame(g, cx, cy, 0, () => {
      // The top plate docks with either strip before the camera swings away.
      line(g, p.ink, 0.046, [x - cx - 0.4, 0.22], [0.34, 0.22])
      shape(g, p.ink, [0.16, 0.33], [0.36, 0.23], [0.36, 0.43])
      round(g, -0.2, 0.22, 0.41, 0.26, 0.04)
      paint(g, p.c, p.ink, 0.04)
      for (const d of [-0.085, 0.095]) { dot(g, d, 0.35, 0.075, p.pale); frame(g, d, 0.35, l.clock * 4, () => line(g, p.ink, 0.026, [-0.06, 0], [0.06, 0])) }
    })
  },
})
const BOOM = { r: 0.92, dx: Math.sqrt(0.92 ** 2 - 0.25) }
/** Where a ball is on the end of it, from down to up. */
const boom = (x: number, f: number): Pt => [x + BOOM.dx - Math.sqrt(BOOM.r ** 2 - (0.5 - f) ** 2), -f]

/** They were told that somebody was going to jump. */
const net = contraption<{ x: number; on: number }>({
  name: 'the firemen', scraps: 'in', on: ['RURR', 'RRURR'], weight: 1.8,
  clear: (on) => [[stepAt(on) + 1, 0], [stepAt(on), 1], [stepAt(on) + 1, 1]],
  legs: true,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().to(x - 0.24, 0).hop(x + 0.32, 0.5, 0.34, 0.05)
    const start = path.t
    path.in(x + 0.35, 0.78, 0.12, 'out').in(x + 0.38, 0.5, 0.1, 'in').hop(x + 0.98, -1, 0.56, 0.36).to(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p } = l
    rail(l, strip, [-0.5, 0], [x - 0.24, 0])
    rail(l, strip, [x + 0.86, -1], [l.at(1e9).x, -1])
    const t = l.since(on)
    const deep = t < 0.22 ? l.at(on + t).y - 0.5 : -0.1 * wobble(t - 0.22, 0.6, 2)
    const mid = x + 0.35
    const dip = Math.max(0, deep) * 0.4
    const y = 0.7 + dip * 0.5
    const span = 0.4 - 0.23 * deep
    line(g, p.ink, 0.05, [mid - 0.8, 1.45], [mid + 0.8, 1.45])
    for (const s of [-1, 1] as const) {
      const grip: Pt = [mid + s * span, y]
      player(g, p, 0.98, { hip: [mid + s * 0.62, 0.93 + dip], lean: -0.12 + dip, face: -s as 1 | -1, hands: [grip, grip], feet: [[mid + s * 0.52, 1.42], [mid + s * 0.7, 1.42]] }, (hx, hy, r) => {
        g.beginPath()
        g.arc(hx, hy - 0.05, r + 0.01, Math.PI, TAU)
        g.closePath()
        paint(g, p.a, p.ink, 0.03)
        line(g, p.ink, 0.045, [hx - s * 0.12, hy - 0.06], [hx + s * 0.17, hy - 0.015])
      }, p.c)
    }
    // Their hands come in as the net stretches. Its middle stays under the ball throughout the catch.
    const sag = 0.74 + deep - y
    curve(g, [[mid - span, y], [mid - span / 2, y + sag * 0.75], [mid, y + sag], [mid + span / 2, y + sag * 0.75], [mid + span, y]])
    paint(g, null, p.ink, 0.1)
    paint(g, null, p.pale, 0.04)
  },
})

/** He was only drawn this morning, and he is made to do everything. */
const inkwell = contraption<{ x: number; on: number; off: number }>({
  name: 'the inkwell', scraps: 'both', on: UP, weight: 1.8,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().stop(x, 0).wait(0.08)
    const start = path.t
    // Down a little, to come up the better.
    path.in(x, 0.05, 0.12, 'inout').in(x, -1.04, 0.42, 'inout').in(x, -1, 0.09, 'inout')
    const off = path.t
    path.to(...exitOf(on))
    return { path, s: { x, on: start, off } }
  },
  draw(l, { x, on, off }) {
    const { g, pal: p } = l
    rail(l, strip, [-0.5, 0], [x - 0.36, 0])
    rail(l, strip, [x + 0.34, -1], [l.at(1e9).x, -1])
    const t = l.since(on)
    const d = off - on
    const y = t < d ? l.at(on + t).y : -1 + smooth(ramp01(t, d + 0.14, d + 0.46))
    const lean = 0.05 * Math.sin(Math.PI * Math.min(1, -y)) * (t < d ? 1 : -1)
    g.save()
    g.beginPath()
    g.rect(x - 0.5, -1.5, 1, 1.8)
    g.clip()
    // All the ink there is of him, back to the bottle.
    curve(g, [[x - 0.1, y + 0.56], [x - 0.17 + lean, y + 0.8], [x - 0.12, 0.36], [x + 0.12, 0.36], [x + 0.17 + lean, y + 0.8], [x + 0.1, y + 0.56]], true)
    paint(g, p.ink)
    for (const k of [0, 1, 2]) dot(g, x + lean * (1 - k * 0.3), y + 0.77 + k * 0.17, 0.04, p.pale)
    // His elbows are in until they are out of the bottle.
    const wide = 0.12 + 0.15 * smooth(ramp01(-0.24 - y, 0, 0.3))
    for (const s of [-1, 1]) { curve(g, [[x + s * 0.08, y + 0.64], [x + s * wide, y + 0.5], [x + s * (0.13 + (wide - 0.12) * 0.45), y + 0.24]]); paint(g, null, p.ink, 0.09) }
    oval(g, x, y + 0.6, 0.17, 0.055)
    paint(g, p.pale, p.ink, 0.03)
    dot(g, x, y + 0.45, 0.125, p.pale, p.ink, 0.034)
    shape(g, p.ink, [x - 0.1, y + 0.37], [x + 0.1, y + 0.37], [x + 0.02, y + 0.24])
    for (const s of [-1, 1]) dot(g, x + s * 0.045, y + 0.44, 0.02, p.ink)
    curve(g, [[x - 0.05, y + 0.5], [x, y + 0.52], [x + 0.05, y + 0.5]])
    paint(g, null, p.ink, 0.024)
    for (const s of [-1, 1]) { oval(g, x + s * 0.17, y + 0.21, 0.085, 0.05, s * -0.6); paint(g, p.pale, p.ink, 0.03) }
    g.restore()
    round(g, x - 0.2, 0.24, 0.4, 0.09, 0.03)
    paint(g, p.b, p.ink, 0.036)
    shape(g, p.ink, [x - 0.15, 0.32], [x + 0.15, 0.32], [x + 0.32, 0.48], [x - 0.32, 0.48])
  },
})

/* ------------------------------------------------------------------ down a step */

/** One hook of the two has had enough. */
const title = contraption<{ x: number; on: number; off: number }>({
  name: 'the falling title', scraps: 'both', on: DOWN, weight: 2,
  clear: (on) => [[stepAt(on) + 1, 0]],
  spills: (on) => [[stepAt(on) - 1, 1]],
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().stop(x - 0.05, 0).wait(0.08)
    const start = path.t
    // It goes down the top of the card as the card goes down.
    for (let i = 1; i <= 24; i++) { const f = i / 24; path.in(...onCard(x, 0.36 + 0.5 * f * f, CARD.a * smooth(Math.min(1, f * 1.15))), 0.62 / 24) }
    const off = path.t
    path.to(x + 0.42, 1, 2.4).to(...exitOf(on))
    return { path, s: { x, on: start, off } }
  },
  draw(l, { x, on, off }) {
    const { g, pal: p, flip } = l
    rail(l, strip, [-0.5, 0], [x - 0.42, 0])
    rail(l, strip, [x + 0.34, 1], [l.at(1e9).x, 1])
    const t = l.since(on)
    const d = off - on
    const a = t < d ? CARD.a * smooth(Math.min(1, (t / d) * 1.15)) : CARD.a * (1 - smooth(ramp01(t, d + 0.18, d + 0.5))) + 0.1 * wobble(t - d, 0.3, 1.5)
    line(g, p.ink, 0.034, [x - 0.33, -0.45], [x - 0.33, CARD.y])
    line(g, p.ink, 0.06, [x - 0.4, -0.45], [x + 0.84, -0.45])
    // The hook that has let go of it, and the ring that goes on it.
    line(g, p.ink, 0.034, [x + 0.7, -0.45], [x + 0.7, 0.01])
    curve(g, [[x + 0.7, 0.01], [x + 0.765, 0.075], [x + 0.71, 0.14], [x + 0.65, 0.1]])
    paint(g, null, p.ink, 0.04)
    frame(g, x - 0.33, CARD.y, a, () => {
      rect(g, 0, 0, 1.14, 0.48, p.ink)
      rect(g, 0.055, 0.055, 1.03, 0.37, null, p.pale, 0.02)
      oval(g, 1.03, -0.045, 0.06, 0.06)
      paint(g, null, p.ink, 0.032)
      say(g, 'Oh!', 0.57, 0.245, 0.32, 'italic 700 $ Georgia, serif', p.pale, flip)
    })
  },
})
const CARD = { y: 0.21, a: 1.14 }
const onCard = (x: number, along: number, a: number): Pt => [x - 0.33 + along * Math.cos(a) + 0.21 * Math.sin(a), CARD.y + along * Math.sin(a) - 0.21 * Math.cos(a)]

/** There is a ball on one end of the rope and a man on the other. He had expected to be the heavy one. */
const lighter = contraption<{ x: number; on: number; off: number }>({
  name: 'the lighter of the two', scraps: 'in', on: ['RDRR', 'RRDRR'], weight: 2,
  clear: (on) => { const x = stepAt(on); return [[x, -1], [x + 1, -1], [x + 1, 0]] },
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().stop(x, 0).wait(0.06)
    const start = path.t
    path.in(x, 1, 0.62, 'in')
    const off = path.t
    path.to(...exitOf(on))
    return { path, s: { x, on: start, off } }
  },
  draw(l, { x, on, off }) {
    const { g, pal: p } = l
    rail(l, strip, [-0.5, 0], [x - 0.36, 0])
    rail(l, strip, [x + 0.35, 1], [l.at(1e9).x, 1])
    const t = l.since(on)
    const d = off - on
    const f = t < d ? l.at(on + t).y : 1 - smooth(ramp01(t, d + 0.22, d + 0.56)) + 0.04 * wobble(Math.max(0, t - d), 0.2, 1)
    const [px, py, r] = [x + 0.24, -1.12, 0.24]
    line(g, p.ink, 0.07, [px - 0.26, -1.45], [px + 0.26, -1.45])
    line(g, p.ink, 0.06, [px, -1.45], [px, py])
    // His end, the wheel, and the ball's end.
    const mx = x + 0.72
    const grip = 0.06 - f
    line(g, p.ink, 0.034, [px - r, py], [x, f - 0.36])
    line(g, p.ink, 0.034, [px + r, py], [px + r, grip + 0.21])
    frame(g, px, py, -f / r, () => {
      dot(g, 0, 0, r, p.b, p.ink, 0.042)
      around(g, 0, 0, 3, 0, () => line(g, p.ink, 0.034, [-r + 0.02, 0], [r - 0.02, 0]))
      dot(g, 0, 0, 0.06, p.pale, p.ink, 0.03)
    })
    line(g, p.ink, 0.034, [x - 0.3, f + 0.25], [x, f - 0.36], [x + 0.3, f + 0.25])
    round(g, x - 0.34, f + 0.205, 0.68, 0.1, 0.03)
    paint(g, p.c, p.ink, 0.036)
    line(g, p.ink, 0.06, [mx - 0.24, 0.69], [mx + 0.28, 0.69])
    for (const e of [-0.18, 0.22]) line(g, p.ink, 0.06, [mx + e, 0.69], [mx + e, 0.77])
    const up = smooth(ramp01(f, 0.05, 0.35))
    const land = kick(t - d - 0.56, 0.06, 0.26)
    const scissor = up * (0.5 + 0.5 * Math.sin(t * 16))
    const hip = 0.22 - f + 0.08 * land + 0.05 * up
    // He kicks one knee up and lets the other leg trail. Both shoes settle on the step.
    const sole = hip + 0.42 - 0.08 * land
    const feet: [Pt, Pt] = [[mx - 0.09 - 0.11 * scissor, sole - 0.12 * up + 0.05 * scissor], [mx + 0.09 + 0.11 * scissor, sole - 0.026 * scissor]]
    player(g, p, 0.86, { hip: [mx, hip], lean: -0.11 * up, hands: [[px + r, grip], [px + r, grip + 0.115]], feet, face: -1 }, (hx, hy, r2) => {
      rect(g, hx - 0.075, hy - r2 - 0.12, 0.15, 0.14, p.ink)
      line(g, p.ink, 0.036, [hx - 0.14, hy - r2 * 0.6], [hx + 0.14, hy - r2 * 0.6])
    }, p.a)
  },
})

/* ------------------------------------------------------------------ straight up */

/** A frame, and a stop, and a frame. The claw does the pulling and the ball is in the picture. */
const running = contraption<number>({
  name: 'the running film', on: LIFT, firm: true, weight: 1.4,
  make(_rng, on) {
    const path = new Path(0, 0.5).stop(0, 0.25)
    const start = path.t
    for (let i = 0; i < runOf(on) * 2 - 1; i++) path.wait(0.5 - 0.2).in(0, -0.25 - i * 0.5, 0.2, 'inout')
    path.wait(0.12).start(...exitOf(on))
    return { path, s: start }
  },
  draw(l, start) {
    const { g, pal: p, n } = l
    // It goes up a frame at a time with whoever is on it. The short one is at rest while one gets off and another gets on.
    const t = l.since(start)
    const q = n < 3 && t > 1.5 ? 0 : t % 0.5
    const pull = (1 - Math.cos(Math.PI * ramp01(q, 0.3, 0.5))) / 2
    const slip = 0.5 * pull
    g.save()
    g.beginPath()
    g.rect(-0.4, -n + 0.5, 0.8, n)
    g.clip()
    rect(g, -0.36, -n + 0.5, 0.72, n, p.ink)
    for (let i = -1; i <= n * 2; i++) {
      const y = 0.25 - i * 0.5 - slip + 0.5
      rect(g, -0.235, y - 0.225, 0.47, 0.45, p.pale)
      for (const s of [-1, 1]) for (const d of [-0.125, 0.125]) { round(g, s * 0.298 - 0.032, y + d - 0.045, 0.064, 0.09, 0.02); paint(g, p.pale) }
    }
    g.restore()
    // In, up, out, and down for the next.
    const y = q < 0.3 ? 0.5 * smooth(ramp01(q, 0.06, 0.24)) : 0.5 - 0.5 * pull
    const out = Math.max(0, smooth(ramp01(q, 0, 0.06)) - smooth(ramp01(q, 0.24, 0.3)))
    // The claws are all on the one bar, which slides in a guide on the edge of the gate.
    line(g, p.ink, 0.07, [0.445, y - 0.26], [0.445, y + 0.62 - n])
    for (let i = 0; i < n; i++) line(g, p.ink, 0.07, [0.445, y - 0.38 - i], [0.31 + 0.1 * out, y - 0.38 - i])
    for (let i = 1; i < n; i++) rect(g, 0.35, 0.38 - i, 0.14, 0.09, p.b, p.ink, 0.034)
  },
})

/** What is behind it is not ready, but up it goes. */
const curtain = contraption<{ on: number; off: number }>({
  name: 'the curtain', on: LIFT, weight: 1.4,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, 0.5).stop(0, 0.1)
    const start = path.t
    path.in(0, 0.86 - n, 0.24 + 0.36 * (n - 1), 'inout')
    const off = path.t
    path.to(...exitOf(on))
    return { path, s: { on: start, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p, n } = l
    const t = l.since(on)
    const d = off - on
    const y = 0.22 + (t < d ? l.at(on + t).y : 0.1 + (0.76 - n) * (1 - smooth(ramp01(t, d + 0.06, d + 0.36))))
    const top = 0.62 - n
    const long = y - top
    // Gathered in as many swags as it always has, close together or far apart.
    const m = n * 2
    const fat = 0.05 * (1 - long / (n - 0.3))
    for (let i = m; i >= 1; i--) {
      const v = top + (long * i) / m
      const deep = Math.min(0.16, (long / m) * 0.8)
      g.beginPath()
      g.moveTo(-0.38 - fat, top)
      g.lineTo(-0.38 - fat, v)
      for (let k = 0; k < 3; k++) g.quadraticCurveTo((-0.38 - fat) * (1 - (2 * k + 1) / 3), v + deep, (-0.38 - fat) * (1 - (2 * k + 2) / 3), v)
      g.lineTo(0.38 + fat, top)
      g.closePath()
      paint(g, p.c)
      // The hem of each, and the two sides once, all the way down.
      g.beginPath()
      g.moveTo(-0.38 - fat, v)
      for (let k = 0; k < 3; k++) g.quadraticCurveTo((-0.38 - fat) * (1 - (2 * k + 1) / 3), v + deep, (-0.38 - fat) * (1 - (2 * k + 2) / 3), v)
      paint(g, null, p.pale, 0.026)
    }
    for (const s of [-1, 1]) line(g, p.pale, 0.026, [s * (0.38 + fat), top], [s * (0.38 + fat), y])
    for (const s of [-1, 1]) line(g, p.ink, 0.05, [s * 0.44, 0.47], [s * 0.44, top - 0.06])
    line(g, p.ink, 0.06, [-0.44, 0.47], [0.44, 0.47])
    round(g, -0.48, 0.5 - n, 0.96, 0.16, 0.05)
    paint(g, p.ink)
    round(g, -0.42, y - 0.02, 0.84, 0.13, 0.03)
    paint(g, p.pale, p.ink, 0.034)
  },
})

/* ------------------------------------------------------------------ straight down */

/** The proper way to leave a hotel by the window. */
const awnings = contraption<number[]>({
  name: 'the awnings', on: FALL, weight: 1.6,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, -0.5)
    const at: number[] = []
    for (let i = 0; i < n; i++) {
      const s = i % 2 ? -1 : 1
      path.in(s * 0.1, i - 0.24, i ? 0.24 : 0.16, i ? 'in' : undefined)
      at.push(path.t)
      // Down into the cloth, thrown up a little, and off over the front.
      path.in(s * 0.12, i - 0.1, 0.09, 'out').hop(s * 0.06, i + 0.16, 0.24, 0.1)
    }
    path.to(0, n - 0.5, 2.2)
    return { path, s: at }
  },
  draw(l, at) {
    const { g, pal: p } = l
    at.forEach((when, i) => {
      const s = i % 2 ? -1 : 1
      const t = l.since(when)
      const give = t < 0.09 ? 0.12 * smooth(t / 0.09) : 0.12 * (1 - smooth(ramp01(t, 0.09, 0.2))) - 0.05 * wobble(Math.max(0, t - 0.16), 0.6, 2)
      rect(g, -0.27, i + 0.08, 0.54, 0.395, p.ink, p.pale, 0.05)
      const m = 5
      const top = (u: number): Pt => [u * 0.58, i - 0.12 + give * Math.exp(-((u * 2 - s * 0.3) ** 2) * 2)]
      const low = (u: number): Pt => [u * 0.88, i + 0.16 + give * 0.7]
      for (let k = 0; k < m; k++) {
        const [a, b] = [k / m - 0.5, (k + 1) / m - 0.5]
        const [q, v] = [low(a), low(b)]
        g.beginPath()
        for (let j = 0; j <= 6; j++) g.lineTo(...top(a + (b - a) * (j / 6)))
        g.lineTo(...v)
        g.lineTo(v[0], v[1] + 0.05)
        g.ellipse((q[0] + v[0]) / 2, v[1] + 0.05, 0.088, 0.055, 0, 0, Math.PI)
        g.lineTo(...q)
        g.closePath()
        paint(g, k % 2 ? p.pale : p.c, p.ink, 0.03)
      }
    })
  },
})

export const film: Realm = {
  id: 'film', school: 'Silent cinema',
  names: [['Silver', 'Silent', 'Last', 'Lost', 'Early'], ['Matinée', 'Picture', 'Reel', 'Take', 'Screen']],
  pals: reels,
  ring: { fill: '#202022', ink: '#ffffff', lw: 0.029, bead: '#eeeeee', n: 16, shape: 'square' },
  ball: (g, b, p) => glass(g, b, p.pale, 0.026, sliver('#ffffff99')),
  track: track(strip),
  ground(g, p) {
    // The iris, open as wide as it goes.
    rect(g, 0, 0, W, H, mixHex(p.ground, p.a, 0.3))
    dot(g, 4.5, 3.5, 4.75, mixHex(p.ground, p.pale, 0.6))
  },
  kit: [
    contraption({
      name: 'the projector', on: ['RRRRRR'], big: true,
      clear: (on) => stage(on, -3, 0),
      make() {
        // Wrap over the feed reel, cross on the common tangent, then wind under the take-up reel.
        const r = 0.86
        const a = Math.acos(r / 1.02)
        // As wide as the film will bend: a turn of `a` out of the level, one way or the other.
        const bend = (x: number, y: number, s: 1 | -1, to: number): Pt[] => [0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => [x + s * 0.5 * Math.sin(k * to), y + 0.5 * (1 - Math.cos(k * to))])
        const path = new Path().to(-0.46, 0, 2)
          .along(even([...bend(-0.46, 0, 1, Math.PI / 2).map(([x, y]): Pt => [x, -y]), [0.04, -1], [0.04, -1.6], [0.04, -2.18]]), 1.245)
          .round(0.9, -2.18, r, -Math.PI, -a, (Math.PI - a) * r / 2)
          .to(2.94 - r * Math.cos(a), -2.18 + r * Math.sin(a), 2)
          .round(2.94, -2.18, r, Math.PI - a, Math.PI / 2, (Math.PI / 2 - a) * r / 2)
          .along(even([[2.94, -1.32], ...bend(3.19, -1.32, 1, 1.13), ...bend(4.44, 0, -1, 1.13).map(([x, y]): Pt => [x, -y]).reverse()]), 1.08)
          .to(4.5, 0, 2)
        // The film is wide, and shows a corner that a ball does not. It goes the same way, but round.
        const q = Math.PI / 2
        const road: Pt[] = [
          [-0.5, 0], ...arcPts(-0.47, -0.51, 0.51, q, 0, 36),
          ...arcPts(0.9, -2.18, r, -Math.PI, -a, 60), ...arcPts(2.94, -2.18, r, Math.PI - a, q, 24),
          ...arcPts(3.19, -0.81, 0.51, -q, 1.14 - q, 28), ...arcPts(4.45, -0.51, 0.51, 1.14 + q, q, 28), [4.5, 0],
        ]
        return { path, s: road }
      },
      draw(l, road) {
        const { g, pal: p } = l
        const turn = l.tau / l.T * Math.PI * 4 / 3
        round(g, 0.33, -1.31, 2.11, 1.56, 0.14)
        paint(g, p.ink, p.pale, 0.028)
        chase(g, p, l.since(0.62) / l.T)
        spool(g, p, 0.9, -2.18, 0.91, turn)
        spool(g, p, 2.94, -2.18, 0.91, -turn)
        shape(g, p.ink, [2.3, -0.57], [2.85, -0.75], [2.85, 0.1], [2.3, -0.12])
        rect(g, 2.72, -0.65, 0.06, 0.68, p.b)
        rail(l, strip, ...road)
      },
    }),
    clapper,
    contraption({
      name: 'the countdown', on: ['RRRRR'], big: true, firm: true,
      clear: (on) => stage(on, -2, 0),
      make() {
        const r = 1.2
        const dx = Math.sqrt(r * r - 1)
        const a = Math.atan2(1, dx)
        const path = new Path().to(1.5 - dx, 0)
        const start = path.t
        path.round(1.5, -1, r, Math.PI - a, TAU + a, 1 + 2 * a / Math.PI).to(3.5, 0)
        return { path, s: { start, a, dx, r } }
      },
      draw(l, { start, a, dx, r }) {
        const { g, pal: p, flip } = l
        rail(l, strip, [-0.5, 0], [1.5 - dx, 0])
        rail(l, strip, [1.5 + dx, 0], [3.5, 0])
        const f = l.since(start) / l.T
        for (const radius of [1.14, 1.02]) dot(g, 1.5, -1, radius, p.ground, p.ink)
        line(g, p.ink, 0.022, [0.36, -1], [2.64, -1])
        line(g, p.ink, 0.022, [1.5, -2.14], [1.5, 0.14])
        frame(g, 1.5, -1, Math.PI - a + TAU * f, () => {
          line(g, p.a, 0.06, [0, 0], [r, 0])
          dot(g, r, 0, 0.24, p.ground, p.ink, 0.05)
        })
        say(g, String(6 - Math.floor(f * 6)), 1.5, -0.91, 1.66, 'bold $ sans-serif', p.ink, flip)
      },
    }),
    piano,
    tramp,
    hat,
    door,
    house,
    moon,
    crane,
    net,
    inkwell,
    title,
    lighter,
    running,
    curtain,
    awnings,
  ],
  props: [
    { w: 1, h: 2, max: 1, draw(g, p) {
      for (const d of [-1, 0, 1]) line(g, p.ink, 0.06, [0.5, 0.94], [0.5 + d * 0.39, 1.91])
      rect(g, 0.16, 0.48, 0.54, 0.58, p.ink)
      shape(g, p.ink, [0.48, 0.79], [0.93, 0.53], [0.93, 1.01])
    }, live(g, p, t) { for (const x of [0.24, 0.67]) spool(g, p, x, 0.31, 0.224, t * 2) } },
    { w: 2, h: 1, max: 1, rows: [5, 6], draw(g, p) {
      for (let i = 0; i < 6; i++) {
        const h = 0.31 + Math.sin(i * 5) * 0.22
        rect(g, 0.12 + i * 0.29, h, 0.31, 0.91 - h, p.b)
        for (let j = 0; j < 2; j++) rect(g, 0.17 + i * 0.29 + j * 0.12, h + 0.07, 0.06, 0.11, p.pale)
      }
    } },
    { w: 2, h: 1, max: 1, of: 'falling title', draw(g, p, rng) { frame(g, 1, 0.5, 0, () => card(g, p, rng.pick(['Fin', 'Later…', 'Alas!', 'Exit']))) } },
    { w: 2, h: 2, max: 1, of: 'projector', draw() {}, live(g, p, t) { spool(g, p, 1, 1, 0.83, t) } },
  ],
}
