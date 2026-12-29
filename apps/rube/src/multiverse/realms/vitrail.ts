import { H, W } from '../atlas'
import { person, posed, stride, taper, type Pose } from '../figures'
import { BALL, Path, TAU, contraption, corners, curve, disc, elbow, even, exitOf, flat, frame, kick, line, oval, paint, poly, ramp01, rect, row, runOf, sliver, smooth, wobble, type G, type Pal, type Pt, type Realm } from '../kit'
import { ALONG, around, dot, DOWN, edge, FALL, LIFT, nooks, rail, shape, stage, stepAt, stripe, track, type Pen } from '../rides'
import { WR, WX, WY } from '../works'

// Thick black leading on either side of the light, and small pieces of coloured glass set into it.
const lead: Pen = (g, p) => {
  stripe(g, p.ink, 0.45)
  stripe(g, p.c, 0.38, 0.29, 0.042)
  stripe(g, p.ink, 0.28)
  stripe(g, p.pale, 0.21)
  edge(g, p.ink, 0.45, 0.035)
}

function rose(g: G, p: Pal, n: number, a: number): void {
  dot(g, 0, 0, 1, p.b, p.ink, 0.058)
  around(g, 0, 0, n, a, (i) => {
    const w = 1.82 / n
    curve(g, [[0.13, 0], [0.71, -w], [0.94, 0], [0.71, w]], true)
    paint(g, i % 2 ? p.a : p.c, p.ink, 0.041)
    oval(g, 0.62, 0, 0.2, w * 0.47)
    paint(g, i % 2 ? p.c : p.b, p.ink, 0.026)
    dot(g, 0.41, 0, 0.056, p.pale, p.ink, 0.025)
    if (n < 12) dot(g, 0.94 * Math.cos(Math.PI / n), 0.94 * Math.sin(Math.PI / n), 0.066, p.pale, p.ink)
  })
  dot(g, 0, 0, 0.28, p.a, p.ink, 0.042)
  dot(g, 0, 0, 0.175, p.pale, p.ink)
}
function jewel(g: G, p: Pal, x: number, y: number, a: number): void {
  frame(g, x, y, a, () => {
    poly(g, [[-0.18, 0], [0, -0.14], [0.18, 0], [0, 0.14]])
    paint(g, p.a, p.ink, 0.044)
    dot(g, -0.04, 0, 0.04, p.pale)
  })
}
function lancet(g: G, p: Pal, x: number, y: number): void {
  frame(g, x, y, 0, () => {
    g.beginPath()
    g.moveTo(-0.44, 0.88)
    g.lineTo(-0.44, -0.18)
    g.quadraticCurveTo(-0.44, -0.6, 0, -0.91)
    g.quadraticCurveTo(0.44, -0.6, 0.44, -0.18)
    g.lineTo(0.44, 0.88)
    g.closePath()
    paint(g, p.b, p.ink, 0.076)
    for (const d of [-1, 1]) {
      g.beginPath()
      g.moveTo(0, 0.86)
      g.lineTo(0, 0.4)
      g.quadraticCurveTo(d * 0.02, 0.24, d * 0.21, 0.14)
      g.quadraticCurveTo(d * 0.4, 0.24, d * 0.42, 0.4)
      g.lineTo(d * 0.42, 0.86)
      g.closePath()
      paint(g, p.a, p.ink, 0.06)
    }
    frame(g, 0, -0.27, 0, () => rose(g, p, 6, 0), 0.36)
  })
}

/** Anything thin, in its lead. */
function came(g: G, p: Pal, fill: string, lw: number, ...pts: Pt[]): void {
  line(g, p.ink, lw + 0.075, ...pts)
  line(g, fill, lw, ...pts)
}
/** Somebody in a window: flat pieces, with the lead round every one of them. */
function saint(g: G, p: Pal, h: number, cloth: string, pose: Pose, dress: (neck: Pt, head: Pt, r: number, turn: number) => void = () => {}, legs = true): void {
  const limb = h * 0.085
  person(g, { h, skin: p.ink, limb: limb + 0.07, trunk: h * 0.24 + 0.07, legs }, pose)
  person(g, { h, skin: p.pale, limb, cloth, trunk: h * 0.24, legs }, pose, (neck, head, r, turn) => {
    dot(g, head[0], head[1], r, p.pale, p.ink, 0.045)
    dress(neck, head, r, turn)
    // The near arm is in front of all that, and has its own lead there.
    const { hip: [x, y], lean = 0, face = 1, hands: [hand] } = pose
    const from: Pt = [x + Math.sin(lean) * face * h * 0.297, y - Math.cos(lean) * h * 0.297]
    const arm = [from, elbow(from, hand, h * 0.21, h * 0.21, pose.bend ?? face), hand]
    line(g, p.ink, limb + 0.07, ...arm.map(([u, v]): Pt => [x + (u - x) * (pose.turn ?? 1), v]))
  })
}
/** A friar, who is mostly his habit. `hands` are where he has them, and `bow` is how far his knees are bent under it. */
function friar(g: G, p: Pal, x: number, y: number, h: number, cloth: string, face: 1 | -1, hands: Pt[], lean = 0, bow = 0): void {
  const top: Pt = [x + face * lean * h * 0.6, y - h * 0.74 + bow]
  const hand = ([hx, hy]: Pt) => dot(g, hx, hy, h * 0.07, p.pale, p.ink, 0.03)
  for (const to of hands.slice(1)) {
    came(g, p, cloth, h * 0.13, top, elbow([top[0], top[1] + h * 0.08], to, h * 0.24, h * 0.24, face), to)
    hand(to)
  }
  poly(g, [[top[0] - h * 0.13, top[1]], [top[0] + h * 0.13, top[1]], [x + h * 0.24, y], [x - h * 0.24, y]])
  paint(g, cloth, p.ink, 0.05)
  const waist: Pt = [x + (top[0] - x) * 0.46, y + (top[1] - y) * 0.46]
  line(g, p.c, 0.035, [waist[0] - h * 0.17, waist[1]], [waist[0] + h * 0.17, waist[1]])
  const head: Pt = [top[0] + face * h * 0.03, top[1] - h * 0.11]
  dot(g, head[0], head[1], h * 0.15, cloth, p.ink, 0.045)
  dot(g, head[0] + face * h * 0.05, head[1] + h * 0.01, h * 0.092, p.pale, p.ink, 0.03)
  dot(g, head[0] + face * h * 0.08, head[1], 0.016, p.ink)
  came(g, p, cloth, h * 0.13, [top[0], top[1] + h * 0.08], elbow([top[0], top[1] + h * 0.08], hands[0], h * 0.24, h * 0.24, face), hands[0])
  hand(hands[0])
}

/* ------------------------------------------------------------------ the great ones */

// The wheel rests at each notch long enough for the bottom cup to fill and the top one to tip.
const notch = TAU / 12
const inlet = 5 * notch
const advance = (f: number) => smooth(ramp01(f, 0.14, 0.96))

const greatRose = contraption<number>({
  name: 'the great rose', kind: 'wheel', on: ['RUURRRR'], big: true, firm: true,
  clear: (on) => stage(on, -2, 1),
  make() {
    const path = new Path().to(0.35, 0)
    const start = path.t
    for (let i = 0; i < 4; i++) path.along((f) => {
      const a = inlet + (i + advance(f)) * notch
      return [WX + WR * Math.cos(a), WY + WR * Math.sin(a)]
    }, 2)
    path.hop(WX + 0.68, -2, 0.38, 0.16).to(3.5, -2)
    return { path, s: start }
  },
  draw(l, start) {
    const { g, pal: p } = l
    rail(l, lead, [-0.5, 0], [0.35, 0])
    rail(l, lead, [WX + 0.68, -2], [3.5, -2])
    const a = inlet + ((l.count(start) % 12) + advance(l.since(start) / l.T)) * notch
    came(g, p, p.c, 0.08, [WX - 0.95, 1.4], [WX, WY], [WX + 0.95, 1.4])
    came(g, p, p.c, 0.08, [WX - 1.15, 1.4], [WX + 1.15, 1.4])
    dot(g, WX, WY, WR, p.ink, p.c, 0.055)
    // Every cup is on a pin.
    around(g, WX, WY, 12, a, () => dot(g, WR, 0, 0.065, p.c, p.ink, 0.04))
    frame(g, WX, WY, 0, () => rose(g, p, 12, a), 1.19)
  },
  over(l, start) {
    const { g, pal: p } = l
    const s = l.since(start)
    for (let i = 0; i < 12; i++) {
      const a = inlet + (i + advance(s / l.T)) * notch
      const tip = i === 4 ? 0.75 * kick(s, 0.11, 0.57) : 0
      frame(g, WX + Math.cos(a) * WR, WY + Math.sin(a) * WR, tip, () => {
        g.beginPath()
        g.arc(0, 0, 0.29, 0.14, Math.PI - 0.14)
        g.closePath()
        paint(g, p.c, p.ink, 0.056)
        dot(g, 0, 0.2, 0.064, p.pale, p.ink)
      })
    }
  },
})

/** Full circle ringing: mouth up, a pull, and all the way round to mouth up again. What was in it goes to the next. */
const RING = { at: [0.72, 2, 3.28], y: 0.5, r: 0.5, set: -0.32, off: 0.3, dur: 1.5 }
/** How far round a bell is, `t` seconds after it was given a ball. */
const rung = (t: number) => RING.set - 0.1 * kick(t, 0.1, 0.3) + TAU * smooth(ramp01(t, 0.08, RING.dur))
const ringing = (t: number) => rung(t) + 0.06 * wobble(Math.max(0, t - RING.dur), 0.45, 1)
const ringOfBells = contraption<number[]>({
  name: 'the ring of bells', on: ['RRRRRR'], big: true, firm: true,
  clear: (on) => stage(on, -1, 1),
  make() {
    const mouth = (i: number, a: number): Pt => [RING.at[i] + RING.r * Math.sin(a), RING.y - RING.r * Math.cos(a)]
    const path = new Path().to(-0.08, 0)
    const got: number[] = []
    for (let i = 0; i < 3; i++) {
      path.hop(...mouth(i, RING.set), i ? 0.4 : 0.3, i ? 0.32 : 0.2)
      got.push(path.t)
      let t = 0
      while (rung(t) < RING.off || t < 0.1) { t += 1 / 60; path.in(...mouth(i, rung(t)), 1 / 60) }
    }
    path.hop(4.12, 0, 0.36, 0.24).to(4.5, 0)
    return { path, s: got }
  },
  draw(l, got) {
    const { g, pal: p } = l
    rail(l, lead, [-0.5, 0], [0.1, 0])
    rail(l, lead, [3.9, 0], [4.5, 0])
    // Three lights in one frame, and the bells hung across them.
    const lights = (ink: string, lw: number, glass?: string) => {
      for (const x of RING.at) {
        g.beginPath()
        g.moveTo(x - 0.6, 1.37)
        g.lineTo(x - 0.6, -0.5)
        g.quadraticCurveTo(x - 0.56, -1.06, x, -1.38)
        g.quadraticCurveTo(x + 0.56, -1.06, x + 0.6, -0.5)
        g.lineTo(x + 0.6, 1.37)
        g.closePath()
        paint(g, glass ?? null, ink, lw)
      }
      line(g, ink, lw, [RING.at[0] - 0.6, 1.37], [RING.at[2] + 0.6, 1.37])
    }
    lights(p.ink, 0.235, p.b)
    for (const x of RING.at) for (const y of [-0.5, 1.02]) line(g, p.ink, 0.045, [x - 0.6, y], [x + 0.6, y])
    lights(p.c, 0.16)
    line(g, p.ink, 0.17, [0.1, RING.y], [3.9, RING.y])
    line(g, p.a, 0.09, [0.1, RING.y], [3.9, RING.y])
    RING.at.forEach((x, i) => {
      const a = ringing(l.since(got[i]))
      frame(g, x, RING.y, a, () => frame(g, 0, 0, 0.16 * Math.sin(a), () => dot(g, 0, -0.55, 0.09, p.ink)))
    })
  },
  over(l, got) {
    const { g, pal: p } = l
    RING.at.forEach((x, i) => {
      frame(g, x, RING.y, ringing(l.since(got[i])), () => {
        g.beginPath()
        g.moveTo(-0.36, -0.52)
        g.quadraticCurveTo(-0.2, -0.4, -0.2, -0.16)
        g.quadraticCurveTo(-0.18, 0.06, 0, 0.06)
        g.quadraticCurveTo(0.18, 0.06, 0.2, -0.16)
        g.quadraticCurveTo(0.2, -0.4, 0.36, -0.52)
        g.closePath()
        paint(g, p.c, p.ink, 0.06)
        line(g, p.a, 0.055, [-0.15, -0.26], [0.15, -0.26])
        dot(g, 0, 0, 0.07, p.pale, p.ink, 0.035)
      })
    })
  },
})

/** Opening its tail is all it does. The first feather has the ball in its eye, and brings the others after it. */
const FAN = { x: 2, y: 0.16, r: 1.84, n: 9, dur: 1.26 }
const fold = Math.asin(FAN.y / FAN.r)
const peacock = contraption<number>({
  name: 'the peacock’s tail', on: ['RRRRRR'], big: true, firm: true,
  clear: (on) => stage(on, -2, 0),
  make() {
    const at = (a: number): Pt => [FAN.x + FAN.r * Math.cos(a), FAN.y + FAN.r * Math.sin(a)]
    const path = new Path().stop(...at(Math.PI + fold))
    const start = path.t
    path.along((f) => at(Math.PI + fold + (Math.PI - 2 * fold) * (1 - Math.cos(Math.PI * f)) / 2), FAN.dur, 44).to(4.5, 0, 1.9)
    return { path, s: start }
  },
  draw(l, start) {
    const { g, pal: p } = l
    const t = l.since(start)
    const open = t < FAN.dur ? (1 - Math.cos(Math.PI * t / FAN.dur)) / 2 : 1 - smooth(ramp01(t, FAN.dur + 0.06, 1.96))
    rail(l, lead, [-0.5, 0], [0, 0])
    rail(l, lead, [4, 0], [4.5, 0])
    for (let i = 0; i < FAN.n; i++) {
      const f = i / (FAN.n - 1)
      frame(g, FAN.x, FAN.y, -Math.PI / 2 + fold + (Math.PI - 2 * fold) * Math.max(0, open - 1 + f), () => {
        oval(g, 0, -1.04, 0.27, 0.98)
        paint(g, p.b, p.ink, 0.05)
        line(g, p.ink, 0.03, [0, -0.3], [0, -1.6])
        dot(g, 0, -FAN.r, 0.3, p.c, p.ink, 0.05)
        dot(g, 0, -FAN.r, 0.2, p.a, p.ink, 0.04)
        dot(g, 0, -FAN.r, 0.09, p.ink)
      })
    }
    // The bird looks along its own tail to see how it is doing.
    const look = 1 - 2 * smooth(open)
    const head: Pt = [2 - 0.1 * look, -0.92]
    for (const d of [-0.12, 0.12]) came(g, p, p.c, 0.035, [2 + d, 0.1], [2 + d, 0.42])
    came(g, p, p.c, 0.045, [1.64, 0.44], [2.36, 0.44])
    // Neck and breast are one piece.
    const neck: Pt[] = [[2, 0.02], [2 + 0.08 * look, -0.24], [2 + 0.14 * look, -0.52], [2 + 0.07 * look, -0.74], head]
    const along = (f: number): Pt => { const i = Math.min(3, Math.floor(f * 4)); const u = f * 4 - i; const [a, b, c, d] = [neck[Math.max(0, i - 1)], neck[i], neck[i + 1], neck[Math.min(4, i + 2)]]; return [0, 1].map((k) => b[k] + (u * (c[k] - a[k] + u * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + u * (3 * b[k] - a[k] - 3 * c[k] + d[k])))) / 2) as Pt }
    for (const [fill, more] of [[p.ink, 0.1], [p.a, 0]] as const) {
      oval(g, 2, -0.06, 0.31 + more / 2, 0.34 + more / 2)
      paint(g, fill)
      taper(g, along, (f) => 0.17 + 0.36 * (1 - f) ** 1.7 + more, 40)
      paint(g, fill)
    }
    for (const d of [-0.34, 0, 0.34]) { came(g, p, p.c, 0.03, head, [head[0] + Math.sin(d) * 0.4, head[1] - Math.cos(d) * 0.4]); dot(g, head[0] + Math.sin(d) * 0.4, head[1] - Math.cos(d) * 0.4, 0.05, p.c, p.ink, 0.024) }
    dot(g, head[0], head[1], 0.17, p.a, p.ink, 0.045)
    // Seen from in front on the way round, the beak is short, and there are two eyes to it.
    const side = Math.abs(look)
    for (const d of side < 0.995 ? [-1, 1] : [1]) dot(g, head[0] - 0.05 * look + d * 0.075 * (1 - side), head[1] - 0.03, 0.055 - 0.012 * (1 - side), p.pale, p.ink, 0.03)
    frame(g, head[0], head[1] + 0.02, (Math.PI / 2) * (1 + look), () => { poly(g, [[0.03 + 0.08 * side, -0.075], [0.18 + 0.22 * side, 0], [0.03 + 0.08 * side, 0.075]]); paint(g, p.c, p.ink, 0.035) })
  },
})

/** He carried whoever came to the bank, and they got heavier the further he went. */
const FORD = { from: 0.16, to: 2.05, dur: 1.16, edge: 0.24 }
function fording(t: number): { x: number; y: number; lean: number; f: number } {
  const home = 1 - smooth(ramp01(t, FORD.dur, 1.8))
  const [f, y, lean] = t < FORD.dur
    ? posed(t, [[0, 0, 0.7, 0], [0.3, 0.2, 0.76, 0.1], [0.62, 0.62, 0.84, 0.2], [0.94, 0.97, 0.84, 0.62], [FORD.dur, 1, 0.86, 1.1]])
    : [home, 0.7 + 0.16 * home, ...posed(t, [[FORD.dur, 1.1], [1.4, 0.1], [1.62, 0.3], [1.86, 0], [2, 0]])]
  return { x: FORD.from + (FORD.to - FORD.from) * f, y, lean, f }
}
const TALL = 1.46
/** He stands up in the water with whoever it is, and wades back up to his neck; and comes about under the next of them, who is on his palm by then, at `held`. */
function wading(t: number, held: number): { x: number; y: number; lean: number; turn: number; paces: number } {
  const { x, y, lean, f } = fording(t)
  const out = t < FORD.dur
  const down = out ? 0.55 * (1 - smooth(ramp01(t, 0.06, 0.44))) : 0.47 * smooth(ramp01(t, 1.26, 1.54)) + 0.08 * smooth(ramp01(t, 1.56, 1.72))
  const under = Math.max(-1, Math.min(1, (held - x) / 0.38))
  const turn = t < 1.5 ? Math.cos(Math.PI * ramp01(t, FORD.dur + 0.04, FORD.dur + 0.28)) : Math.sin((under * Math.PI) / 2)
  return { x, y: y + down, lean, turn, paces: out ? 3 * f : 3 }
}
/** Where he has the ball, out in front of his shoulder. */
function shoulder(t: number): Pt {
  const { x, y, lean } = fording(t)
  const [c, s] = [Math.cos(lean), Math.sin(lean)]
  const [u, v] = [0.4, -TALL * 0.33 - 0.05]
  return [x + u * c - v * s, y + u * s + v * c]
}
const christopher = contraption<number>({
  name: 'Saint Christopher', on: ['RRDRRR'], big: true, firm: true,
  clear: (on) => stage(on, -1, 1),
  make() {
    const [sx, sy] = shoulder(0)
    const path = new Path().to(0.12, 0).stop(sx, sy)
    const start = path.t
    path.along((f) => shoulder(f * FORD.dur), FORD.dur, 48).to(2.86, 1).to(3.5, 1)
    return { path, s: start }
  },
  draw(l, start) {
    const { g, pal: p } = l
    const t = l.since(start)
    // His palm is at the end of the rail before the ball is, and goes with it from there.
    const next = l.at(Math.max(0, start - l.until(start)))
    const [px, py] = t < 1.41 ? shoulder(t) : [Math.max(FORD.edge, next.x), Math.max(0.05, next.y)]
    const { x, y, lean, turn, paces } = wading(t, px - 0.02)
    const about = (dx: number) => x + dx * turn
    // How much of him is seen from in front, on the way round.
    const wide = Math.sqrt(1 - turn * turn)
    rail(l, lead, [-0.5, 0], [FORD.edge, 0])
    // The far bank.
    poly(g, [[2.42, 1.47], [2.64, 1.2], [3.48, 1.2], [3.48, 1.47]])
    paint(g, p.c, p.ink, 0.05)
    rail(l, lead, [2.76, 1], [3.5, 1])
    // He leans on a tree, which is planted once for every step of his, and carried back.
    const hand: Pt = [x - 0.44 + 0.33 * lean, y - 0.46]
    const planted = FORD.from - 0.42 + (FORD.to - FORD.from) * (Math.floor(paces) + smooth(ramp01(paces % 1, 0.5, 1))) / 3
    const foot = planted + (about(-0.42) - planted) * smooth(ramp01(t, FORD.dur + 0.04, FORD.dur + 0.24))
    const tall = Math.hypot(about(hand[0] - x) - foot, 1.38 - hand[1])
    const [bx, by] = [foot + ((about(hand[0] - x) - foot) * 2.1) / tall, 1.38 - ((1.38 - hand[1]) * 2.1) / tall]
    // Nothing of him goes through the bed of it.
    g.save()
    g.beginPath()
    g.rect(-2, -4, 9, 5.42)
    g.clip()
    came(g, p, p.c, 0.06, [foot, 1.38], [bx, by])
    for (let i = 0; i < 5; i++) frame(g, bx, by, -Math.PI / 2 + (i - 2) * 0.72, () => { oval(g, 0.2, 0, 0.2, 0.075); paint(g, p.b, p.ink, 0.035) })
    const [nx, ny] = [Math.sin(lean) * TALL * 0.33, y - Math.cos(lean) * TALL * 0.33]
    curve(g, [[about(nx - 0.1), ny + 0.02], [about(-0.42), y - 0.12], [about(-0.6 - 0.04 * Math.sin(l.clock * 3)), y + 0.36], [about(-0.12), y + 0.3], [about(0.12), y - 0.1]], true)
    paint(g, p.a, p.ink, 0.05)
    // With nobody on it, that hand is held out over the water.
    const free = smooth(ramp01(t, FORD.dur + 0.04, 1.4)) - smooth(ramp01(t, 1.42, 1.62))
    const ahead = t < 1.41 ? px - 0.02 - x : Math.min(0.38, (px - 0.02 - x) / turn)
    const palm: Pt = [x + ahead + (0.5 - ahead) * free, py + 0.22 + (y - 0.34 - py - 0.22) * free]
    const from: Pt = [x + Math.sin(lean) * TALL * 0.297, y - Math.cos(lean) * TALL * 0.297]
    const arm = (to: Pt, d: number) => {
      const [[a0, a1], [b0, b1], [c0, c1]] = [from, elbow(from, to, TALL * 0.21, TALL * 0.21, 1), to]
      const pts: Pt[] = [[about(a0 - x) + d * 0.08 * wide, a1], [about(b0 - x) + d * 0.24 * wide, b1], [about(c0 - x), c1]]
      for (const [ink, more] of [[p.ink, 0.035], [p.pale, 0]] as const) { line(g, ink, 0.124 + more * 2, ...pts); dot(g, ...pts[2], 0.084 + more, ink) }
    }
    arm(hand, -1)
    // His robe is all one piece, from the neck down into the water, and gives at the hip.
    taper(g, (f) => [about(nx * (1 - f) ** 2), ny + 2 * f * (y - ny) + f * f * (ny + 0.42 - y)], (f) => 0.16 + 0.44 * f)
    paint(g, p.c, p.ink, 0.06)
    arm(palm, 1)
    frame(g, about(nx), ny, 0.6 * lean * turn, () => {
      oval(g, 0, -0.34, 0.135, 0.05)
      paint(g, null, p.ink, 0.115)
      paint(g, null, p.c, 0.04)
      dot(g, 0.02 * turn, -0.17, 0.124, p.pale, p.ink, 0.045)
      for (const d of [-1, 1]) dot(g, 0.06 * turn + 0.045 * d * wide * wide, -0.2, 0.022, p.ink)
    })
    g.restore()
  },
  over(l) {
    const { g, pal: p, clock } = l
    // The river, and it is a deep one.
    for (let i = 0; i < 3; i++) {
      const y = 1.02 + i * 0.16
      const pts = Array.from({ length: 25 }, (_, k): Pt => [-0.47 + k * 0.122, y + 0.045 * Math.sin(k * 0.9 + (i % 2 ? -1 : 1) * clock * Math.PI + i)])
      poly(g, [...pts, [2.46, 1.47], [-0.47, 1.47]])
      paint(g, p.b, p.ink, 0.05)
      if (i) continue
      poly(g, pts.slice(1, -1).map(([u, v]): Pt => [u, v + 0.05]), false)
      paint(g, null, p.pale, 0.03)
    }
  },
})

/* ------------------------------------------------------------------ along */

/** It is told by whoever has it, and what goes along it has a little further to go than they thought. */
const rosary = contraption<{ way: (x: number) => number; off: number; x1: number }>({
  name: 'the rosary', scraps: 'both', on: ALONG,
  make(_rng, on) {
    const [x0, x1] = [-0.36, runOf(on) - 0.64]
    const way = (x: number) => { const u = ramp01(x, x0, x1); return SAG * 4 * u * (1 - u) }
    const path = new Path().to(x0, 0).coast((f) => [x0 + (x1 - x0) * f, way(x0 + (x1 - x0) * f)], 1.7, 1.5, 40, 4)
    const off = path.t
    return { path: path.to(...exitOf(on)), s: { way, off, x1 } }
  },
  draw(l, { way, off, x1 }) {
    const { g, pal: p, n } = l
    const x0 = -0.36
    rail(l, lead, [-0.5, 0], [x0, 0])
    rail(l, lead, [x1, 0], [n - 0.5, 0])
    // It hangs in its own curve, and is pulled to a point under whatever is on it.
    const on: Pt[] = []
    l.each(({ x }) => { if (x > x0 && x < x1) on.push([x, way(x)]) })
    const ring = 1 + 1.6 * wobble(l.since(off), 0.9, 3)
    const at = (x: number) => {
      const u = ramp01(x, x0, x1)
      return Math.max(0.05 * 4 * u * (1 - u) * ring, ...on.map(([bx, by]) => by * (x < bx ? (x - x0) / (bx - x0 || 1) : (x1 - x) / (x1 - bx || 1)))) + BALL + 0.085
    }
    const beads = Math.round((x1 - x0) / 0.19)
    line(g, p.pale, 0.03, [x0 - 0.055, 0.19], ...Array.from({ length: beads }, (_, i): Pt => { const x = x0 + ((x1 - x0) * (i + 0.5)) / beads; return [x, at(x)] }), [x1 + 0.055, 0.19])
    for (let i = 0; i < beads; i++) {
      const x = x0 + ((x1 - x0) * (i + 0.5)) / beads
      const big = i % 5 === 2
      dot(g, x, at(x), big ? 0.105 : 0.08, big ? p.a : p.c, p.ink, 0.036)
    }
    // Each end of the string is tied to a pin in the rail.
    for (const [x, d] of [[x0, -1], [x1, 1]]) dot(g, x + d * 0.055, 0.19, 0.055, p.pale, p.ink, 0.036)
  },
})
const SAG = 0.13

/** The one at Santiago takes eight men and goes from wall to wall. */
const censer = contraption<{ c: number; top: number; long: number; amp: number; on: number }>({
  name: 'the censer', on: ALONG, weight: 1.4,
  clear: (on) => [...row(runOf(on), -1), ...(runOf(on) > 2 ? [[1, 1] as Pt] : [])],
  make(_rng, on) {
    const far = runOf(on) - 1
    const half = far / 2 - 0.02
    const top = -1.36
    const long = Math.hypot(half, top)
    const amp = Math.asin(half / long)
    const path = new Path().stop(0.02, 0).wait(0.03)
    const start = path.t
    path.along((f) => { const a = -amp * Math.cos(Math.PI * f); return [far / 2 + long * Math.sin(a), top + long * Math.cos(a)] }, CENSER, 36)
    path.wait(0.03).start(...exitOf(on))
    return { path, s: { c: far / 2, top, long, amp, on: start } }
  },
  draw(l, { c, top, long, amp, on }) {
    const { g, pal: p, n } = l
    rail(l, lead, [-0.5, 0], [-0.32, 0])
    rail(l, lead, [n - 0.68, 0], [n - 0.5, 0])
    const t = l.since(on)
    const a = t < CENSER ? -amp * Math.cos((Math.PI * t) / CENSER) : amp * Math.cos((Math.PI * (t - CENSER)) / (l.T - CENSER))
    came(g, p, p.c, 0.07, [-0.42, -0.26], [-0.42, top], [n - 0.58, top], [n - 0.58, -0.26])
    frame(g, c, top, -a, () => {
      for (const d of [-1, 0, 1]) line(g, p.c, 0.03, [0, 0], [d * 0.16, long - 0.52], [d * 0.285, long + 0.12])
      // The lid runs on the chains.
      curve(g, [[-0.27, long - 0.36], [-0.2, long - 0.5], [-0.05, long - 0.56], [0, long - 0.7], [0.05, long - 0.56], [0.2, long - 0.5], [0.27, long - 0.36]], true)
      paint(g, p.c, p.ink, 0.05)
      dot(g, 0, long - 0.45, 0.05, p.a, p.ink, 0.03)
    })
    dot(g, c, top, 0.1, p.a, p.ink, 0.05)
  },
  over(l, { c, top, long, amp, on }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const a = t < CENSER ? -amp * Math.cos((Math.PI * t) / CENSER) : amp * Math.cos((Math.PI * (t - CENSER)) / (l.T - CENSER))
    frame(g, c, top, -a, () => frame(g, 0, long, 0, () => {
      poly(g, [[-0.06, 0.28], [0.06, 0.28], [0.14, 0.41], [-0.14, 0.41]])
      paint(g, p.c, p.ink, 0.05)
      g.beginPath()
      g.arc(0, 0.02, 0.3, 0.16, Math.PI - 0.16)
      g.closePath()
      paint(g, p.c, p.ink, 0.055)
      for (const d of [-0.12, 0, 0.12]) { oval(g, d, 0.19 - Math.abs(d) * 0.3, 0.035, 0.06, -d * 2); paint(g, p.a, p.ink, 0.022) }
    }))
  },
})
const CENSER = 0.82

/** They are used to being counted. */
const flock = contraption<{ at: number[]; hit: number[] }>({
  name: 'the flock', scraps: 'both', on: ALONG, weight: 1.4, legs: true,
  clear: (on) => row(runOf(on), 1),
  make(_rng, on) {
    const n = runOf(on)
    const at = Array.from({ length: n }, (_, i) => i * 0.94 + 0.03 * (n - 1))
    const path = new Path().to(-0.36, 0)
    const hit: number[] = []
    at.forEach((x, i) => {
      path.hop(x, 0.06, i ? 0.42 : 0.24, i ? 0.4 : 0.14)
      hit.push(path.t)
      path.in(x + 0.02, 0.16, 0.07, 'out').in(x + 0.04, 0.06, 0.07, 'in')
    })
    path.hop(n - 0.64, 0, 0.24, 0.16).to(n - 0.5, 0)
    return { path, s: { at, hit } }
  },
  draw(l, { at, hit }) {
    const { g, pal: p, n } = l
    rail(l, lead, [-0.5, 0], [-0.36, 0])
    rail(l, lead, [n - 0.64, 0], [n - 0.5, 0])
    came(g, p, p.b, 0.1, [-0.36, 1.18], [n - 0.64, 1.18])
    at.forEach((x, i) => {
      const t = l.since(hit[i])
      const down = t < 0.14 ? 0.1 * Math.sin((Math.PI * t) / 0.14) : -0.05 * wobble(t - 0.14, 0.7, 2)
      const wait = t < 0.07 ? 1 - smooth(t / 0.07) : smooth(1 - ramp01(l.until(hit[i]), 0, 0.3))
      // Their feet stay where they are, and the knees give.
      for (const d of [-0.22, -0.1, 0.12, 0.24]) line(g, p.ink, 0.085, [x + d, 0.8 + down], elbow([x + d, 0.8 + down], [x + d, 1.085], 0.15, 0.15, d < 0 ? 1 : -1), [x + d, 1.085])
      const [cy, ry] = [0.6 + down * 0.7, 0.3 - down * 0.3]
      const wool = Array.from({ length: 9 }, (_, k): Pt => { const a = (k / 9) * TAU - Math.PI / 2 + 0.35; return [x + 0.3 * Math.cos(a), cy + (ry - 0.1) * Math.sin(a)] })
      for (const [ink, r] of [[p.ink, 0.175], [p.pale, 0.13]] as const) { for (const [wx, wy] of wool) dot(g, wx, wy, r, ink); oval(g, x, cy, 0.32, ry - 0.08); paint(g, ink) }
      for (const [u, v, a] of [[-0.21, -0.12, -0.9], [-0.03, 0.05, 0.5], [0.1, -0.15, 0.1], [-0.24, 0.13, 2.4]]) { g.beginPath(); g.arc(x + u, cy + v, 0.055, a, a + 3.6); paint(g, null, p.ink, 0.026) }
      // The face: it looks up for what is coming, and is pushed down by it.
      frame(g, x + 0.36, 0.52 + down * 1.4 - 0.05 * wait, 0.25 - 0.5 * wait + down * 3, () => {
        dot(g, -0.02, 0.22, 0.055, p.c, p.ink, 0.03)
        for (const d of [-1, 1]) { oval(g, d * 0.12, -0.09, 0.1, 0.045, d * 0.5); paint(g, p.ink) }
        oval(g, 0, 0.03, 0.105, 0.165)
        paint(g, p.ink)
        for (const d of [-1, 1]) dot(g, d * 0.042, -0.015, 0.02, p.pale)
      })
    })
  },
})

/* ------------------------------------------------------------------ up a step */

/** How the roof got up there. */
const treadwheel = contraption<{ x: number; on: number }>({
  name: 'the treadwheel', scraps: 'in', on: ['RURR', 'RRURR'], weight: 2,
  clear: corners,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().stop(x, 0).wait(0.06)
    const start = path.t
    path.in(x, -1, HOIST, 'inout').start(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p } = l
    const t = l.since(on)
    // Not down until that one is on the rail, and still before the next is off it.
    const end = Math.max(HOIST + 0.46, l.T - 0.48)
    const f = t < HOIST ? (1 - Math.cos((Math.PI * t) / HOIST)) / 2 : 1 - smooth(ramp01(t, Math.min(HOIST + 0.38, end - 0.28), end))
    const [cx, cy, r] = [x + 1, 0, 0.43]
    // The jib, over the top of everything, with the rope inside it.
    line(g, p.pale, 0.028, [x, -1.42], [x, -f - 0.3])
    came(g, p, p.c, 0.06, [cx - 0.02, cy], [x + 0.52, -1.42], [x, -1.42])
    came(g, p, p.c, 0.05, [cx - 0.43, 0.44], [cx + 0.43, 0.44])
    rail(l, lead, [-0.5, 0], [x - 0.36, 0])
    rail(l, lead, [x + 0.36, -1], [l.at(1e9).x, -1])
    dot(g, x, -1.4, 0.075, p.a, p.ink, 0.04)
    line(g, p.pale, 0.028, [x - 0.3, -f + 0.26], [x, -f - 0.3], [x + 0.3, -f + 0.26])
    came(g, p, p.c, 0.07, [x - 0.31, -f + 0.27], [x + 0.31, -f + 0.27])
    const turn = f * 4.2
    dot(g, cx, cy, r, p.b, p.ink, 0.13)
    disc(g, cx, cy, r)
    paint(g, null, p.c, 0.065)
    around(g, cx, cy, 6, turn, () => line(g, p.ink, 0.034, [0.07, 0], [r - 0.05, 0]))
    dot(g, cx, cy, 0.06, p.c, p.ink, 0.03)
    // Five steps along the inside of the wheel. Both feet are down at either rest.
    const tread = r - 0.13
    const floor = cy + tread
    const feet = stride(0, 0, f * 2.5, 4.2 * tread / 5, 0.44).map(([s, lift]): Pt =>
      [cx + tread * Math.sin(s / tread), cy + tread * Math.cos(s / tread) + lift]) as [Pt, Pt]
    const lean = 0.22 - 0.32 * (smooth(ramp01(t, HOIST - 0.04, HOIST + 0.2)) - smooth(ramp01(t, l.T - 0.3, l.T)))
    // Each arm goes forward as the leg on that side goes back.
    const swing = ([fx]: Pt): Pt => [2 * cx + 0.06 - fx, floor - 0.27]
    saint(g, p, 0.64, p.a, { hip: [cx - 0.01, floor - 0.28], lean, hands: [swing(feet[0]), swing(feet[1])], feet }, (_n, [hx, hy]) => {
      dot(g, hx, hy, 0.07, p.pale, p.ink, 0.035)
      dot(g, hx + 0.035, hy - 0.005, 0.014, p.ink)
    })
  },
})
const HOIST = 0.66

/** What the hook on the end of it is for. */
const CROOK = { x: 0.9, y: -0.1, r: 0.9, dur: 0.46 }
const bishop = contraption<{ x: number; on: number }>({
  name: 'the bishop', scraps: 'in', on: ['RURR', 'RRURR'], weight: 2,
  clear: corners,
  make(_rng, on) {
    const x = stepAt(on)
    const a0 = Math.PI + Math.asin(-CROOK.y / CROOK.r) * -1
    const at = (a: number): Pt => [x + CROOK.x + CROOK.r * Math.cos(a), CROOK.y + CROOK.r * Math.sin(a)]
    const path = new Path().stop(...at(a0)).wait(0.05)
    const start = path.t
    path.along((f) => at(a0 + 1.42 * f * f * (1.6 - 0.6 * f)), CROOK.dur, 24).hop(x + 1.2, -1, 0.17, 0.06).to(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const u = Math.min(1, t / CROOK.dur)
    const f = t < CROOK.dur ? u * u * (1.6 - 0.6 * u) : 1 + 0.12 * Math.sin(ramp01(t, CROOK.dur, CROOK.dur + 0.2) * Math.PI) - smooth(ramp01(t, CROOK.dur + 0.14, Math.max(CROOK.dur + 0.5, l.T - 0.44)))
    rail(l, lead, [-0.5, 0], [x - 0.34, 0])
    rail(l, lead, [x + 1.16, -1], [x + 1.5, -1])
    const a = Math.PI - Math.asin(CROOK.y / -CROOK.r) + 1.42 * f
    const [hx, hy] = [x + CROOK.x, CROOK.y]
    const bx = x + 1.2
    // He leans out to it, and all of him goes back with it. `up` is a place on him, so far out from his middle and so high over his hem.
    const tilt = 0.18 * smooth(Math.min(1, f)) - 0.12
    const up = (dx: number, dy: number): Pt => [bx + dx * Math.cos(tilt) + dy * Math.sin(tilt), 0.4 + dx * Math.sin(tilt) - dy * Math.cos(tilt)]
    // A cope with an orphrey down the front, and a mitre.
    came(g, p, p.c, 0.05, [bx - 0.26, 0.44], [bx + 0.23, 0.44])
    // His far hand is lower down the staff than the near one, and a sleeve stops at the wrist.
    const sleeve = (from: Pt, to: Pt, side: 1 | -1) => {
      const e = elbow(from, to, 0.19, 0.19, side)
      came(g, p, p.pale, 0.04, e, to)
      came(g, p, p.a, 0.12, from, e, [e[0] + (to[0] - e[0]) * 0.4, e[1] + (to[1] - e[1]) * 0.4])
    }
    const far: Pt = [hx - 0.15 * Math.cos(a), hy - 0.15 * Math.sin(a)]
    sleeve(up(-0.05, 0.58), far, -1)
    poly(g, [up(-0.12, 0.67), up(0.12, 0.67), [bx + 0.24, 0.4], [bx - 0.24, 0.4]])
    paint(g, p.a, p.ink, 0.05)
    poly(g, [up(-0.05, 0.6), up(0.05, 0.6), [bx + 0.08, 0.4], [bx - 0.08, 0.4]])
    paint(g, p.c, p.ink, 0.03)
    dot(g, ...up(-0.02, 0.75), 0.105, p.pale, p.ink, 0.04)
    dot(g, ...up(-0.07, 0.76), 0.018, p.ink)
    frame(g, ...up(-0.02, 0.81), tilt - 0.06, () => {
      poly(g, [[-0.12, 0], [-0.14, -0.13], [0, -0.32], [0.14, -0.13], [0.12, 0]])
      paint(g, p.c, p.ink, 0.04)
      line(g, p.a, 0.034, [0, -0.02], [0, -0.24])
    })
    frame(g, hx, hy, a, () => {
      const crook = () => { g.beginPath(); g.moveTo(-0.5, 0); g.lineTo(CROOK.r - 0.27, 0); g.moveTo(CROOK.r + 0.27 * Math.cos(1), 0.27 * Math.sin(1)); g.arc(CROOK.r, 0, 0.27, 1, TAU - 1) }
      crook()
      paint(g, null, p.ink, 0.15)
      crook()
      paint(g, null, p.c, 0.075)
      for (const s of [-1, 1]) dot(g, CROOK.r + 0.27 * Math.cos(1), s * 0.27 * Math.sin(1), 0.055, p.a, p.ink, 0.03)
      dot(g, CROOK.r - 0.36, 0, 0.065, p.a, p.ink, 0.03)
    })
    dot(g, far[0], far[1], 0.055, p.pale, p.ink, 0.03)
    sleeve(up(0.03, 0.58), [hx, hy], -1)
    dot(g, hx, hy, 0.055, p.pale, p.ink, 0.03)
  },
})

/* ------------------------------------------------------------------ down a step */

/** There is one low down in a corner of most windows. It is not his ball. */
const imp = contraption<{ x: number; on: number }>({
  name: 'the imp', scraps: 'out', on: DOWN, weight: 1.6,
  clear: nooks,
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().stop(x + 0.04, 0).wait(0.16)
    const start = path.t
    path.in(x + 0.04, 1.04, 0.3, 'in').in(x + 0.04, 1, 0.06, 'out').wait(0.1)
    path.start(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p } = l
    rail(l, lead, [-0.5, 0], [x + 0.02, 0])
    rail(l, lead, [x + 0.28, 1], [l.at(1e9).x, 1])
    came(g, p, p.b, 0.08, [x - 0.42, 1.46], [x + 0.42, 1.46])
    const t = l.since(on)
    // Crouch, spring, hang on, land, shove, and get ready again.
    const leap = (t: number): number[] => t > l.T - 0.4
      ? posed(t - l.T, [[-0.4, 1.16, 0.12, 0.74, 0.06, 1.4], [-0.22, 1.24, 0.16, 0.88, 0.3, 1.4], [-0.05, 0.76, 0.02, 0.23, 0.04, 1.18], [0, 0.72, 0.02, 0.23, 0.04, 1.14]])
      : t < 0.3 ? (() => { const y = t / 0.3; const d = 1.04 * y * y; return [0.72 + Math.min(0.52, d * 0.62), 0.02 - 0.02 * y, 0.23 + 0.92 * d, 0.04 - 0.14 * y, Math.min(1.4, 1.14 + d)] })()
        : posed(t, [[0.3, 1.24, 0, 1.187, -0.1, 1.4], [0.46, 1.16, 0, 1.16, 0, 1.4], [0.85, 1.12, 0.22, 0.96, 0.5, 1.4], [Math.min(1.05, l.T - 0.5), 1.12, 0.12, 0.8, 0.2, 1.4], [l.T - 0.4, 1.16, 0.12, 0.74, 0.06, 1.4]])
    const [hip, hx, hy, lean, foot] = leap(t)
    const bx = x - 0.21
    // The tail comes after him, the end of it last.
    const late = (by: number) => hip + Math.max(-0.2, Math.min(0.2, leap((t - by + l.T) % l.T)[0] - hip))
    const tail: Pt[] = [[bx - 0.02, hip], [bx - 0.22, late(0.04) + 0.1], [bx - 0.16, late(0.09) - 0.16], [bx - 0.18, late(0.14) - 0.36]]
    curve(g, tail)
    paint(g, null, p.ink, 0.1)
    curve(g, tail)
    paint(g, null, p.a, 0.04)
    frame(g, tail[3][0], tail[3][1], 0, () => { poly(g, [[-0.085, 0.04], [0, -0.13], [0.085, 0.04]]); paint(g, p.a, p.ink, 0.035) })
    // On the ground he squats, with his knees out in front of him. In the air the one leg trails and the other is drawn up.
    const air = smooth(ramp01(1.4 - foot, 0, 0.2))
    const leg = (from: Pt, to: Pt, ink: string, more: number) => {
      const knee = elbow(from, to, 0.215, 0.215, -1)
      const a = Math.PI * 0.32 * air
      taper(g, even([from, knee, to]), (f) => 0.125 - 0.075 * smooth(f), 24, true)
      paint(g, ink, more ? ink : null, more)
      line(g, ink, 0.055 + more, to, [to[0] + 0.1 * Math.cos(a), to[1] + 0.1 * Math.sin(a)])
    }
    const far: [Pt, Pt] = [[bx + 0.04, hip + 0.02], [bx + 0.13 - 0.05 * air, foot - 0.02 - 0.15 * air]]
    const near: [Pt, Pt] = [[bx, hip + 0.01], [bx - 0.03 - 0.07 * air, foot - 0.01]]
    leg(...far, p.ink, 0.07)
    leg(...far, p.a, 0)
    leg(...near, p.ink, 0.07)
    // Once it is in his lap, both hands are under it.
    const lap = smooth(ramp01(hy, 0.9, 1.15))
    saint(g, { ...p, pale: p.a }, 0.82, p.a, { hip: [bx, hip], lean, hands: [[x + hx - 0.02, hy + 0.03], [x + hx - 0.09 + 0.08 * lap, hy - 0.08 + 0.1 * lap]], feet: [near[1], far[1]] }, (_n, [cx, cy], r) => {
      for (const d of [-1, 1]) { poly(g, [[cx + d * 0.1, cy - 0.02], [cx + d * 0.13, cy - r * 2.3], [cx + d * 0.01, cy - r * 0.8]]); paint(g, p.c, p.ink, 0.035) }
      dot(g, cx, cy, r * 1.15, p.a, p.ink, 0.04)
      for (const d of [-0.01, 0.06]) dot(g, cx + d, cy - 0.02, 0.022, p.pale)
    }, false)
    leg(...near, p.a, 0)
  },
})

/** Let go all at once, and wound back up a click at a time. */
const portcullis = contraption<{ x: number; on: number }>({
  name: 'the portcullis', scraps: 'out', on: ['RRDR', 'RRDRR'], weight: 1.4,
  clear: (on) => [...nooks(on), [stepAt(on), 2]],
  make(_rng, on) {
    const x = stepAt(on)
    const path = new Path().stop(x, 0).wait(0.06)
    const start = path.t
    path.in(x, 1, GATE, 'in').hop(x + 0.06, 1, 0.14, 0.07).to(...exitOf(on))
    return { path, s: { x, on: start } }
  },
  draw(l, { x, on }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const clicks = 5
    const up = ramp01(t, 0.64, Math.max(1.1, l.T - 0.48)) * clicks
    const y = t < GATE ? (t / GATE) ** 2 : t < 0.64 ? 1 - 0.05 * Math.abs(wobble(t - GATE, 0.3, 1)) : 1 - (Math.floor(up) + smooth(ramp01(up % 1, 0.1, 0.7))) / clicks
    // The gate stands in its arch; the arch is what is behind it.
    rect(g, x - 0.46, -0.42, 0.92, 2.85, p.ink)
    came(g, p, p.c, 0.07, [x - 0.46, -0.42], [x - 0.46, 2.43], [x + 0.46, 2.43], [x + 0.46, -0.42], [x - 0.46, -0.42])
    for (const d of [-1, 1]) line(g, p.pale, 0.03, [x + d * 0.3, -0.37], [x + d * 0.3, y + 0.28])
    rail(l, lead, [-0.5, 0], [x - 0.42, 0])
    frame(g, x, y, 0, () => {
      for (const d of [-0.28, 0, 0.28]) { line(g, p.b, 0.085, [d, 0.3], [d, 1.18]); shape(g, p.b, [d - 0.075, 1.17], [d, 1.34], [d + 0.075, 1.17]) }
      for (const v of [0.6, 0.94]) line(g, p.b, 0.06, [-0.36, v], [0.36, v])
      rect(g, -0.4, 0.22, 0.8, 0.14, p.b, p.ink, 0.04)
    })
    rail(l, lead, [x + 0.42, 1], [l.at(1e9).x, 1])
  },
})
const GATE = 0.32

/* ------------------------------------------------------------------ straight up */

/** The rope goes up to a bell, and over, and comes down with whatever is on the other end of it. */
const ringer = contraption<{ on: number; off: number }>({
  name: 'the ringer', on: ['UUU'], weight: 1.4,
  clear: (on) => Array.from({ length: runOf(on) }, (_, i): Pt => [1, -i]),
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, 0.5).stop(0, 0.16)
    const start = path.t
    path.along((f) => [0, 0.16 - (n - 0.74) * hauled(f)], 0.36 * PULLS, 54)
    const off = path.t
    return { path: path.to(...exitOf(on)), s: { on: start, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p, n } = l
    const t = l.since(on)
    const d = off - on
    const far = n - 0.74
    const f = t < d ? hauled(t / d) : 1 - smooth(ramp01(t, d + 0.1, l.T - 0.02))
    const y = 0.16 - far * f
    const [up, down, top, r] = [0.36, 0.82, -n + 0.88, 0.23]
    const q = t < d ? ((t / d) * PULLS) % 1 : 0
    came(g, p, p.c, 0.08, [0.3, top], [1.38, top], [1.38, 0.44])
    came(g, p, p.c, 0.06, [0.8, 0.44], [1.42, 0.44])
    // The bell swings past the clapper on each pull.
    const swing = t < d ? 0.42 * Math.sin(q * TAU) : 0.35 * wobble(t - d, 0.5, 1)
    frame(g, (up + down) / 2, top, swing, () => {
      curve(g, [[-0.1, 0.02], [-0.17, 0.2], [-0.19, 0.4], [-0.32, 0.56], [0.32, 0.56], [0.19, 0.4], [0.17, 0.2], [0.1, 0.02]], true)
      paint(g, p.c, p.ink, 0.05)
      line(g, p.a, 0.05, [-0.14, 0.38], [0.14, 0.38])
      dot(g, 0.5 * swing, 0.58, 0.06, p.pale, p.ink, 0.03)
    })
    dot(g, (up + down) / 2, top, r, p.b, p.ink, 0.045)
    around(g, (up + down) / 2, top, 5, f * far / r, () => line(g, p.ink, 0.03, [0, 0], [r, 0]))
    // The rope: up one side and down the other.
    const foot = 0.39
    const pull = smooth(ramp01(q, 0, 0.78)) - smooth(ramp01(q, 0.78, 1))
    const grab = -0.3 + 0.41 * pull
    g.beginPath()
    g.moveTo(up, y + 0.28)
    g.arc((up + down) / 2, top, r, Math.PI, TAU)
    g.lineTo(down, foot - 0.12)
    paint(g, null, p.pale, 0.036)
    // The arm of it throws the ball up on to the track, hangs down clear of it, and comes up under the next one as that comes off the track below.
    const left = l.until(on)
    const under = smooth(ramp01(left, 0.42, 0.16))
    const gone = smooth(ramp01(t, d + 0.12, d + 0.32))
    const hang = gone * ((1 - under) * Math.PI / 2 + under * 2.75 * (l.at(Math.max(0, on - left)).y - 0.16)) - (1 - gone) * 0.42 * smooth(ramp01(t, d, d + 0.1))
    frame(g, up + 0.03, y + 0.27, -hang, () => came(g, p, p.c, 0.07, [0, 0], [-0.56, 0]))
    came(g, p, p.c, 0.07, [up + 0.03, y + 0.02], [up + 0.03, y + 0.27])
    friar(g, p, 1.1, foot, 0.84, p.a, -1, [[down, grab + 0.14], [down, grab]], 0.16 * Math.sin(q * Math.PI), 0.07 * pull)
  },
})
const PULLS = 3
const hauled = (f: number) => { const q = f * PULLS; const k = Math.min(PULLS - 1, Math.floor(q)); return (k + smooth(ramp01(q - k, 0, 0.78))) / PULLS }

/** It goes up from hand to hand, and nobody has to climb. */
const monks = contraption<{ at: number[]; dur: number }>({
  name: 'the monks on the ladder', on: LIFT, weight: 1.4,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, 0.5).to(0, 0.34)
    const at: number[] = []
    const dur = 0.52
    for (let i = 0; i < n; i++) {
      at.push(path.t)
      const [a, b] = [0.34 - i, i === n - 1 ? -i - 0.36 : -0.66 - i]
      path.along((f) => [(i % 2 ? 1 : -1) * -0.05 * Math.sin(Math.PI * f), a + (b - a) * (0.35 * f + 0.65 * smooth(f))], dur * (i === n - 1 ? 0.72 : 1), 16)
    }
    return { path: path.to(...exitOf(on)), s: { at, dur } }
  },
  draw(l, { at, dur }) {
    const { g, pal: p, n } = l
    for (const d of [-0.165, 0.165]) came(g, p, p.c, 0.05, [d, 0.44], [d, 0.56 - n])
    for (let i = 0; i < n * 4; i++) {
      const half = i % 4 === 0 ? 0.23 : 0.165
      line(g, p.c, 0.045, [-half, 0.36 - i * 0.25], [half, 0.36 - i * 0.25])
    }
    at.forEach((on, i) => {
      const s = i % 2 ? 1 : -1
      const t = l.since(on)
      const d = i === n - 1 ? dur * 0.72 : dur
      // He takes it by the side, and has his hands under it and out in front of him by the time they are as high as his face.
      const hold = (v: number) => v + 0.06 + 0.18 * smooth(ramp01(v + i, 0.34, -0.3))
      const [low, high] = [hold(0.34 - i), hold(l.at(on + d).y)]
      const y = t < d ? hold(l.at(on + t).y) : posed(t, [[d, high], [d + 0.1, high + 0.02], [d + 0.5, low - 0.26], [l.T - 0.36, low - 0.26], [l.T, low]])[0]
      const x = s * (0.17 - 0.16 * smooth(ramp01(y + i, 0.35, -0.15)))
      // They stand on a rung, and go down at the knees as far as they have to, or up on their toes.
      const rung = 0.36 - i
      const bow = Math.min(0.27, Math.max(0, y - rung + 0.25)) - 0.06 * smooth(ramp01(y - rung, -0.45, -0.75))
      for (const d of [0.2, 0.13]) came(g, p, p.pale, 0.045, [s * (d + 0.06), rung - 0.11], [s * (d + 0.03), rung - 0.065], [s * (d - 0.03), rung - 0.065])
      // Lean out from the ladder to let the ball pass his hood.
      const lean = 0.25 * bow - 0.09 * smooth(ramp01(y - rung, -0.1, -0.46))
      friar(g, p, s * 0.28, rung - 0.09, 0.74, i % 2 ? p.b : p.a, -s as 1 | -1, [[x, y], [x + s * 0.06, y - 0.03]], lean, bow)
    })
  },
})

/* ------------------------------------------------------------------ straight down */

/** Leaf to leaf. Each of them gives, and is glad when it has gone. */
const vine = contraption<{ hit: number[] }>({
  name: 'the vine', on: [...FALL, 'DDDDD'],
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, -0.5).to(-0.1, -0.2, 1.8)
    const hit: number[] = []
    for (let i = 0; i < n * 2 - 1; i++) {
      const s = i % 2 ? 1 : -1
      const y = -0.2 + i * 0.5
      if (i) path.hop(s * 0.1, y, 0.24, 0.02)
      hit.push(path.t)
      path.in(s * 0.05, y + 0.14, 0.13, 'inout')
    }
    path.to(0, n - 0.5, 1.9)
    return { path, s: { hit } }
  },
  draw(l, { hit }) {
    const { g, pal: p, n } = l
    for (const s of [-1, 1]) {
      const pts = Array.from({ length: n * 2 + 1 }, (_, i): Pt => [s * (i % (n * 2) ? 0.45 + (i % 2 ? 0.025 : -0.015) : 0.2), i / 2 - 0.5])
      curve(g, pts)
      paint(g, null, p.ink, 0.1)
      curve(g, pts)
      paint(g, null, p.c, 0.045)
    }
    hit.forEach((at, i) => {
      const s = i % 2 ? 1 : -1
      const t = l.since(at)
      const bow = t < 0.13 ? smooth(t / 0.13) : wobbled(t - 0.13)
      frame(g, s * 0.45, -0.04 + i * 0.5 - 0.02, 0, () => {
        frame(g, 0, 0, -0.42 * bow, () => {
          curve(g, [[0, 0.02], [-0.16, -0.05], [-0.36, -0.02], [-0.56, 0.08], [-0.36, 0.17], [-0.14, 0.15]], true)
          paint(g, p.b, p.ink, 0.05)
          line(g, p.ink, 0.026, [0, 0.03], [-0.4, 0.07])
        })
        if (i % 2 === 0) for (const [u, v] of [[-0.02, 0.22], [-0.13, 0.22], [-0.24, 0.22], [-0.07, 0.31], [-0.18, 0.31], [-0.12, 0.4]]) dot(g, u, v, 0.062, p.a, p.ink, 0.03)
      }, s, 1)
    })
  },
})
const wobbled = (t: number) => (t > 0.8 ? 0 : Math.cos(t * 14) * (1 - t / 0.8) ** 2)

/** It always comes down, in a window. This is how it gets back. */
const dove = contraption<{ on: number; off: number }>({
  name: 'the dove', on: ['DDD'], weight: 1.3,
  make(_rng, on) {
    const n = runOf(on)
    const path = new Path(0, -0.5).to(0, -0.16)
    const start = path.t
    path.along((f) => [0.12 * Math.sin(TAU * f) * Math.sin(Math.PI * f), -0.16 + (n - 0.76) * (0.55 * f + 0.45 * smooth(f))], (n - 0.76) * 0.66, 30)
    const off = path.t
    return { path: path.to(0, n - 0.5), s: { on: start, off } }
  },
  draw(l, { on, off }) {
    const { g, pal: p } = l
    const t = l.since(on)
    const d = off - on
    const [a, b] = [l.at(on), l.at(off)]
    // Back, the right way round and still before the next one comes down.
    const home = Math.max(d + 0.44, l.T - 0.26)
    const back = ramp01(t, d + 0.08, home)
    const [x, y] = t < d ? [l.at(on + t).x, l.at(on + t).y] : [-0.1 * Math.sin(back * Math.PI), b.y + (a.y - b.y) * smooth(back)]
    // Held out on the way down, and flapped on the way up.
    const glide = -0.3 - 0.35 * smooth(ramp01(t, d - 0.25, d)) + 0.08 * Math.sin(t * 9)
    const flap = -0.15 + 0.6 * Math.sin(back * TAU * 3) - 0.15 * smooth(ramp01(back, 0.9, 1))
    const wing = glide + (flap - glide) * smooth(ramp01(t, d, d + 0.08))
    // It comes back up head first, too.
    const turn = Math.PI * (t < d ? 0 : smooth(ramp01(t, d + 0.02, d + 0.26)) + smooth(ramp01(t, home - 0.18, home)))
    frame(g, x, y - 0.02, turn, () => {
      poly(g, [[-0.15, -0.34], [0.15, -0.34], [0.06, 0], [-0.06, 0]])
      paint(g, p.pale, p.ink, 0.045)
      for (const s of [-1, 1]) frame(g, s * 0.05, -0.02, s * wing, () => {
        poly(g, [[0, 0.1], [s * 0.2, 0.14], [s * 0.45, 0.02], [s * 0.42, -0.1], [s * 0.34, -0.08], [s * 0.3, -0.17], [s * 0.2, -0.13], [s * 0.12, -0.18], [0, -0.12]])
        paint(g, p.pale, p.ink, 0.045)
        line(g, p.ink, 0.024, [s * 0.12, 0.03], [s * 0.34, 0])
      })
      oval(g, 0, 0.03, 0.12, 0.2)
      paint(g, p.pale, p.ink, 0.045)
      poly(g, [[-0.065, 0.32], [0.065, 0.32], [0, 0.47]])
      paint(g, p.c, p.ink, 0.026)
      dot(g, 0, 0.27, 0.095, p.pale, p.ink, 0.04)
      for (const s of [-1, 1]) dot(g, s * 0.04, 0.29, 0.016, p.ink)
    })
  },
})

export const vitrail: Realm = {
  id: 'vitrail', school: 'Leaded glass',
  names: [['Rose', 'Ruby', 'Lantern', 'Vesper', 'Choir'], ['Window', 'Gallery', 'Chapel', 'Light', 'Tracery']],
  pals: [
    { ground: '#272452', ink: '#130f24', a: '#e13d56', b: '#118f92', c: '#ffc558', pale: '#fff4c8' },
    { ground: '#123f43', ink: '#081d23', a: '#f1763e', b: '#54bfaa', c: '#fcd155', pale: '#f5ffec' },
    { ground: '#401c47', ink: '#1a0c24', a: '#ba4bc3', b: '#327ea6', c: '#ff9058', pale: '#ffdca2' },
  ],
  ring: { fill: '#b72d58', ink: '#130f24', bead: '#ffd761', n: 16, lw: 0.064 },
  ball: (g, b, p) => flat(g, b, p.ink, 0.034, sliver('#b0edff', 0.26)),
  ground(g, p, rng) {
    rect(g, 0, 0, W, H, p.ground)
    for (let y = 0; y <= 10; y++) for (let x = 0; x <= 9; x++) {
      frame(g, x + (y % 2) * 0.5, y * 0.72, 0, () => {
        poly(g, [[-0.5, 0], [0, -0.72], [0.5, 0], [0, 0.72]])
        // One colour to a pane, and all of them dark: it is the figures that the light comes through.
        paint(g, rng.pick([null, null, p.ink + '55', p.b + '38', p.a + '26']), p.ink, 0.054)
      })
    }
  },
  track: track(lead),
  kit: [
    greatRose, ringOfBells, peacock, christopher,
    rosary, censer, flock,
    treadwheel, bishop,
    imp, portcullis,
    ringer, monks,
    vine, dove,
  ],
  props: [
    { w: 2, h: 1, max: 1, draw(g, p) {
      for (let i = 0; i < 3; i++) {
        const x = 0.39 + i * 0.61
        poly(g, [[x - 0.305, 0.5], [x, 0.06], [x + 0.305, 0.5], [x, 0.94]])
        paint(g, i % 2 ? p.c : p.a, p.ink, 0.06)
        jewel(g, p, x, 0.5, Math.PI / 2)
      }
    } },
    { w: 1, h: 2, max: 1, draw(g, p) {
      rect(g, 0.34, 0.91, 0.32, 0.81, p.pale, p.ink, 0.058)
      line(g, p.ink, 0.11, [0.14, 1.79], [0.86, 1.79])
    }, live(g, p, t) {
      curve(g, [[0.5, 0.9], [0.27, 0.64], [0.5 + 0.12 * Math.sin(t * 6), 0.14], [0.7, 0.62]], true)
      paint(g, p.c, p.ink, 0.05)
      oval(g, 0.5, 0.68, 0.079, 0.17)
      paint(g, p.pale)
      line(g, p.ink, 0.03, [0.5, 0.92], [0.5, 0.78])
    } },
    { w: 1, h: 1, draw(g, p) {
      around(g, 0.5, 0.5, 4, 0, () => { oval(g, 0.23, 0, 0.22, 0.13); paint(g, p.c, p.ink, 0.045) })
      dot(g, 0.5, 0.5, 0.15, p.a, p.ink)
    } },
    { w: 1, h: 2, max: 1, draw(g, p) { lancet(g, p, 0.5, 1) } },
    { w: 2, h: 2, max: 1, of: 'rose', draw() {}, live(g, p, t) { frame(g, 1, 1, 0, () => rose(g, p, 10, t * 0.2), 0.95) } },
    { w: 1, h: 1, max: 1, draw(g, p) { frame(g, 0.5, 0.5, 0, () => rose(g, p, 4, 0.78), 0.43) } },
  ],
}
