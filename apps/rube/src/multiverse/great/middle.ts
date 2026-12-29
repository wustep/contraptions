import { BALL, Path, TAU, contraption, curve, curveOn, disc, elbow, even, frame, kick, line, paint, poly, ramp01, rect, row, smooth, type Contraption, type G, type Live, type Pal, type Pt } from '../kit'
import { star, taper } from '../figures'
import { bucketWheel, cannon, type Hand } from '../works'

/** The great works of the page, the notebook, the woodblock and the screen. */

/* ------------------------------------------------------------------ the margin: the dragon */

/** The curl that ties a vine off, under the end of it, where it has got as far as it was going. */
export function curl(g: G, ink: string, lw: number, thin: number): void {
  // Take the tangent at the very end. The first quarter turn narrows from the width of the stem.
  const r = thin / 2
  const base = lw / 2
  g.beginPath()
  g.moveTo(0, -base)
  g.bezierCurveTo(0.085, -base, 0.06 + r, 0.038, 0.06 + r, 0.13)
  g.lineTo(0.06 - r, 0.13)
  g.bezierCurveTo(0.06 - r, 0.076, 0.014, base, 0, base)
  g.closePath()
  paint(g, ink)
  coil(g, ink, thin)
}
function coil(g: G, ink: string, thin: number): void {
  g.beginPath()
  g.moveTo(0.06, 0.13)
  g.bezierCurveTo(0.06, 0.207, -0.008, 0.27, -0.08, 0.27)
  g.bezierCurveTo(-0.147, 0.27, -0.19, 0.229, -0.19, 0.184)
  g.bezierCurveTo(-0.19, 0.15, -0.146, 0.13, -0.11, 0.157)
  paint(g, null, ink, thin)
}
/**
 * The stem that is the track there, brought to where it is wanted. Square where it runs straight on, round where
 * it comes out of a curl, and with a curl of its own where it is another machine that is next.
 */
export function stem(l: Live, ...on: Pt[]): void {
  const { g, pal } = l
  const edge = (v: number) => Math.abs(v) % 1 === 0.5
  const ends = [[0, -1, l.first], [on.length - 1, 1, l.last]] as const
  for (const [ink, lw, thin, lap] of [[pal.ink, 0.13, 0.088, 0.015], [pal.green, 0.075, 0.044, 0.027]] as const) {
    const to = [...on]
    const stops: [Pt, number, number][] = []
    for (const [i, d, bare] of ends) {
      const [x, y] = on[i]
      const up = edge(y)
      if (!up && !edge(x)) stops.push([[x, y], 0, 0])
      else {
        // A hair over the end of the track. With no track, leave room for the curl.
        const by = bare ? -0.1 : up ? lap : lap - lw / 2
        to[i] = up ? [x, y - d * by] : [x + d * by, y + (bare ? 0 : 0.014)]
        if (bare) stops.push([to[i], up ? (-d * Math.PI) / 2 : d > 0 ? 0 : Math.PI, d])
        else if (!up) stops.push([to[i], 0, 0])
      }
    }
    g.lineCap = 'butt'
    curve(g, to)
    paint(g, null, ink, lw)
    g.lineCap = 'round'
    for (const [q, a, d] of stops) {
      disc(g, ...q, lw / 2)
      paint(g, ink)
      if (d) frame(g, ...q, a, () => curl(g, ink, lw, thin), 1, d)
    }
    // The rail grows out of the curl's lower turn. Carry the green through its outline at that fork.
    if (ink === pal.green) for (const [i, d, bare] of ends) {
      const [x, y] = on[i]
      if (!bare && edge(x) && !edge(y)) frame(g, x, y - 0.225, 0, () => coil(g, ink, thin), -d, 1)
    }
  }
}

const CX = 1.72
const CR = 0.84
/** Along a curve through `pts`, from 0 to 1, with as much of it for each of them. */
const along = (pts: Pt[]) => (f: number): Pt => {
  const i = Math.min(pts.length - 2, Math.floor(f * (pts.length - 1)))
  const s = f * (pts.length - 1) - i
  const [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]]
  const mix = (k: 0 | 1) => b[k] + 0.5 * s * (c[k] - a[k] + s * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + s * (3 * b[k] - a[k] - 3 * c[k] + d[k])))
  return [mix(0), mix(1)]
}
export const dragon: Contraption = contraption<{ fire: number }>({
  name: 'the dragon in the margin',
  firm: true,
  big: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(4, -2, 1)],
  leans: () => row(3, 1, 1),
  make() {
    const p = new Path().to(0.6, 0, 2.6).to(CX, 0, 3.6)
    // Round the inside of its coils.
    p.coast((f) => [CX + Math.sin(f * TAU) * CR, -CR + Math.cos(f * TAU) * CR], 4.9, 1.7, 44, 6)
    p.to(3.1, 0, 3.6)
    const fire = p.t
    p.to(3.4, 0, 2).ramp(3.8, 0, 2, 4.6).ramp(4.5, 0, 4.6, 2.2)
    return { path: p, s: { fire } }
  },
  draw(l, s) {
    const { g, pal } = l
    const beat = Math.sin(l.clock * 2) * 0.02
    const wing = (x: number, y: number, a: number, k: number) => frame(g, x, y, a, () => {
      curve(g, [[0, 0], [-0.3, -0.5], [-0.12, -0.92], [0.16, -0.66], [0.3, -0.84], [0.44, -0.52], [0.66, -0.58], [0.6, -0.22], [0.3, 0.02]], true)
      paint(g, pal.red, pal.ink, 0.032 / k)
      for (const q of [[-0.12, -0.9], [0.3, -0.8], [0.64, -0.55]] as Pt[]) line(g, pal.ink, 0.022, [0.06, -0.06], q)
      for (let i = 0; i < 6; i++) { disc(g, 0.02 + (i % 3) * 0.16, -0.3 - (i > 2 ? 0.2 : 0) - (i % 3) * 0.02, 0.03); paint(g, pal.gold) }
    }, k)
    // What is left of the way, on from under its chest.
    stem(l, [2.2, 0.48], [2.5, 0.63], [2.92, 0.57], [3.36, 0.32], [3.8, 0.24], [4.5, 0.225])
    // The tail, out along the page, and round, and under itself.
    const fat = (i: number) => 0.07 + 0.25 * smooth(ramp01(i, 0, 14)) - 0.06 * smooth(ramp01(i, 24, 33))
    // However thick it has got, its back is just under the ball.
    const under = (i: number) => BALL + fat(i) / 2 + 0.035
    const body: Pt[] = [[-0.5, 0.24], ...[0, 0.6, CX - 0.2].map((x, i): Pt => [x, under(i + 1)])]
    for (let i = 1; i <= 22; i++) { const a = (i / 22) * TAU; const r = CR + under(i + 3); body.push([CX + Math.sin(a) * r, -CR + Math.cos(a) * r]) }
    body.push([2.3, 0.38], [2.8, 0.36], [3.14, 0.1], [3.16, -0.4], [3.06, -0.86], [3.24, -1.24], [3.5, -1.34])
    // It grows out of the track, or comes to a point if there is none.
    taper(g, along(body), (f) => fat(f * (body.length - 1)) * (l.first ? Math.min(1, f * 30) : 1), 132)
    paint(g, null, pal.ink, 0.07)
    g.fillStyle = pal.green
    g.fill()
    // Down its back and no further, but for one behind the wing, and one where the tail goes under.
    for (let i = 5; i < 26; i++) {
      if (i === 8 || i === 22) continue
      const [a, b] = [body[i], body[i + 1]]
      const t = Math.atan2(b[1] - a[1], b[0] - a[0])
      frame(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, t, () => { poly(g, [[-0.07, fat(i) * 0.5], [0, fat(i) * 0.5 + 0.13], [0.07, fat(i) * 0.5]]); paint(g, pal.red, pal.ink, 0.018) })
    }
    // A leg folded under it, and one put out in front, on three claws each.
    const legs = ([
      [[[2.52, 0.37], [2.34, 0.4], [2.36, 0.53], [2.6, 0.55]], 0.2, 0],
      [[[3.15, -0.04], [3.05, 0.12], [3.2, 0.2], [3.42, 0.24]], 0.18, -0.12],
    ] as [Pt[], number, number][]).map(([bone, thick, foot]) => {
      const end = bone[3]
      for (let i = 0; i < 3; i++) frame(g, end[0], end[1], foot + (i - 1) * 0.42, () => { poly(g, [[0.02, -0.032], [0.15, 0.004], [0.02, 0.034]]); paint(g, pal.white, pal.ink, 0.018) })
      const on = even(bone)
      const side = (d: 1 | -1, from: number) => Array.from({ length: 19 }, (_, i): Pt => {
        const f = from + ((1 - from) * i) / 18
        const [p, a, b] = [on(f), on(Math.max(0, f - 0.02)), on(Math.min(1, f + 0.02))]
        const [t, w] = [Math.atan2(b[1] - a[1], b[0] - a[0]), 0.0425 + (thick / 2 - 0.0425) * (1 - f) ** 1.6]
        return [p[0] - Math.sin(t) * w * d, p[1] + Math.cos(t) * w * d]
      })
      if (foot) { disc(g, 3.135, 0.06, 0.085); paint(g, pal.green) }
      poly(g, [...side(1, 0), ...side(-1, 0).reverse()])
      paint(g, pal.green)
      // Its line dies out in the haunch: there is none where it comes out of the body.
      return [...side(1, foot ? 0.2 : 0.12), ...side(-1, foot ? 0.42 : 0.5).reverse()]
    })
    curve(g, body)
    paint(g, null, pal.gold, 0.03)
    for (const leg of legs) { poly(g, leg, false); paint(g, null, pal.ink, 0.034) }
    wing(2.86, -0.6, -0.72 - Math.sin(l.clock * 3) * 0.16, 1.1)
    // The head, that looks down at it and lets go.
    const blow = kick(l.since(s.fire - 0.12), 0.14, 0.75)
    const nod = 0.42 + blow * 0.16
    frame(g, 3.46, -1.32 + beat, nod, () => {
      if (l.since(s.fire) < 0.75) {
        // Out as far as it goes, and in again to nothing at the lips.
        const f = l.since(s.fire) / 0.75
        frame(g, 0.34, 0.09, 0.96 - nod, () => {
          for (const [ink, w, n] of [[pal.red, 0.3, 1.3], [pal.gold, 0.19, 1.05], [pal.white, 0.08, 0.7]] as const) {
            const wag = Math.sin(l.clock * 24) * 0.05
            curve(g, [[0, -0.04], [n * 0.35, -w * 0.7], [n * 0.6, -w * 0.4 + wag], [n * 0.75, -w], [n * 0.88, -w * 0.2], [n * 1.05, wag], [n * 0.86, w * 0.3], [n * 0.74, w * 0.9], [n * 0.5, w * 0.4 - wag], [n * 0.3, w * 0.6], [0, 0.04]], true)
            paint(g, ink, ink === pal.white ? null : pal.ink, 0.022)
          }
        }, Math.min(1, f * 4) * (1 - smooth(ramp01(f, 0.5, 1))))
      }
      for (const d of [-0.16, 0]) { curve(g, [[-0.06 + d, -0.12], [-0.24 + d, -0.28], [-0.2 + d, -0.5]]); paint(g, null, pal.ink, 0.09); paint(g, null, pal.gold, 0.045) }
      frame(g, 0.02, 0.1, blow * 0.5, () => { curve(g, [[0.18, 0.08], [0.12, 0.2], [0.2, 0.27]]); paint(g, null, pal.ink, 0.075); paint(g, null, pal.red, 0.035); curve(g, [[-0.1, -0.04], [0.2, -0.05], [0.42, 0.0], [0.36, 0.1], [0.06, 0.12]], true); paint(g, pal.green, pal.ink, 0.028); for (let i = 0; i < 4; i++) { poly(g, [[0.12 + i * 0.07, -0.03], [0.15 + i * 0.07, -0.1], [0.18 + i * 0.07, -0.02]]); paint(g, pal.white, pal.ink, 0.01) } })
      curve(g, [[-0.22, 0.14], [-0.24, -0.14], [0, -0.24], [0.26, -0.16], [0.46, -0.16], [0.54, -0.04], [0.42, 0.04], [0.14, 0.06], [-0.02, 0.16]], true)
      paint(g, pal.green, pal.ink, 0.034)
      disc(g, 0.06, -0.1, 0.065)
      paint(g, pal.white, pal.ink, 0.022)
      disc(g, 0.08, -0.09, 0.03)
      paint(g, pal.ink)
      disc(g, 0.45, -0.09, 0.018)
      paint(g, pal.ink)
    })
  },
})

/* ------------------------------------------------------------------ the notebook: the wheel, and the bombard */

/** A pen line, gone over once more a hair off, and run past its end. */
export function pen(g: G, pal: Pal, lw: number, ...pts: Pt[]): void {
  line(g, pal.ink, lw, ...pts)
  g.globalAlpha *= 0.4
  line(g, pal.ink, lw * 0.6, ...pts.map(([x, y], i) => [x + 0.012 * (i % 2 ? 1 : -1), y + 0.014] as Pt))
  g.globalAlpha /= 0.4
}
/** A plank or a post. One that lies level and ends on the edge of a cell is butted there against the board that ends the trough. */
export function beam(g: G, pal: Pal, a: Pt, b: Pt, w = 0.09): void {
  const d = Math.atan2(b[1] - a[1], b[0] - a[0])
  const len = Math.hypot(b[0] - a[0], b[1] - a[1])
  const [p, q] = [a, b].map(([x]) => (a[1] === b[1] && Math.abs(x) % 1 === 0.5 ? -0.036 : 0.05))
  frame(g, a[0], a[1], d, () => {
    rect(g, -p, -w / 2, len + p + q, w, pal.wood)
    pen(g, pal, 0.022, [-p, -w / 2], [len + q, -w / 2])
    pen(g, pal, 0.022, [-p, w / 2], [len + q, w / 2])
    // Any other end is sawn off square.
    if (p > 0) line(g, pal.ink, 0.022, [-p, -w / 2], [-p, w / 2])
    if (q > 0) line(g, pal.ink, 0.022, [len + q, -w / 2], [len + q, w / 2])
    g.globalAlpha *= 0.4
    for (let x = 0.06; x < len - 0.04; x += 0.09) line(g, pal.ink, 0.012, [x, w / 2], [x + 0.05, 0])
    g.globalAlpha /= 0.4
  })
}

const brown = (p: Pal): Hand => ({ ink: p.ink, lw: 0.03, a: p.wood, b: p.wash, c: p.red, pale: p.wood })
/** The wheel and the gun. The sawn end of the beam projects 0.05, the end board another 0.01. */
const plank = ({ g, pal, first, last }: Live, a: Pt, b: Pt): void => {
  const start = a[0] === -0.5 ? a[0] + (first ? 0.05 : 0.06) : a[0]
  const end = b[0] % 1 === 0.5 ? b[0] - (last ? 0.05 : 0.06) : b[0]
  beam(g, pal, [start, a[1] + 0.25], [end, b[1] + 0.25], 0.08)
}
/** The upright rests on the sill. The two diagonal struts go behind it. */
const post = (g: G, h: Hand, a: Pt, b: Pt): void => {
  const wood = { ink: h.ink, wood: h.a }
  if (a[1] === b[1]) beam(g, wood, [a[0] + 0.04, a[1]], [Math.min(b[0], 4.46) - 0.04, b[1]], 0.08)
  else if (a[0] === b[0]) beam(g, wood, [a[0], a[1] + 0.05], [b[0], b[1] - 0.09], 0.08)
  else beam(g, wood, [a[0], a[1] + 0.05], [b[0], b[1] - 0.01], 0.08)
}
export const perpetual = bucketWheel(brown, {
  name: 'the wheel that will not stop',
  rail: plank,
  post,
  hub(g, h, r) {
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; line(g, h.ink, 0.016, [Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7], [Math.cos(a + 0.7) * 1.18, Math.sin(a + 0.7) * 1.18]) }
    star(g, 0, 0, r * 0.84, r, 12)
    paint(g, h.a, h.ink, 0.024)
    disc(g, 0, 0, r * 0.6)
    paint(g, h.pale, h.ink, 0.018)
    for (let i = 0; i < 3; i++) frame(g, 0, 0, (i * Math.PI) / 3, () => rect(g, -r * 0.6, -0.035, r * 1.2, 0.07, h.b, h.ink, 0.014))
    disc(g, 0, 0, 0.08)
    paint(g, h.ink)
  },
})
export const bombard = cannon((p) => ({ ...brown(p), pale: p.glow }), {
  name: 'the bombard', weight: 0.8, post,
  rail(l, a, b) {
    // The last short board runs in behind the gun carriage.
    plank(l, [-0.5, 0], [-0.108, 0])
    plank(l, a, b)
  },
})

/* ------------------------------------------------------------------ the print: the wave */

/** The lines in the current that is the track there: how far each is to the right of the middle, how wide, and which ink. */
export const CURRENT: [off: number, w: number, ink: string][] = [[-0.2, 0.05, 'foam'], [-0.1, 0.03, 'pale'], [0.02, 0.06, 'deepsea'], [0.13, 0.03, 'pale'], [0.21, 0.04, 'foam']]
/** On from the first point of an edge, claw by claw: out along the back of one to its tip, and in again under it. A claw is [tip, how round its back is, where it ends, how hollow it is under there]. */
type Claw = [tip: Pt, back: number, foot: Pt, hollow: number]
export function claws(g: G, from: Pt, all: Claw[]): void {
  let at = from
  const go = (to: Pt, much: number, f: number) => {
    const [dx, dy] = [to[0] - at[0], to[1] - at[1]]
    g.quadraticCurveTo(at[0] + dx * f + dy * much, at[1] + dy * f - dx * much, to[0], to[1])
    at = to
  }
  for (const [tip, back, foot, hollow] of all) { go(tip, back, 0.62); go(foot, -hollow, 0.5) }
}
/** Half as wide as the current is, to the middle of the line round it. */
export const HALF = 0.295
/** How the current ends, going right: in three claws, and each of its lines goes out into one of them. A line bends by way of two points, one to either side of it, to its own tip. */
type Lip = { claws: Claw[]; lines: [Pt, Pt, Pt][]; mid: [Pt, Pt, Pt, Pt] }
const LIPS: Record<'level' | 'sheer', Lip> = {
  // It breaks, all three the one way, over whatever it runs out along.
  level: {
    claws: [[[0.26, -0.11], 0.42, [0.09, -0.09], 0.2], [[0.24, 0.08], 0.26, [0.07, 0.1], 0.2], [[0.19, 0.25], 0.26, [0, HALF], -0.12]],
    lines: [[[0.17, -0.25], [0.25, -0.11], [0.12, -0.17]], [[0.08, -0.1], [0.12, -0.03], [0.08, -0.07]], [[0.08, 0.0], [0.14, 0.075], [0.07, 0.05]], [[0.08, 0.12], [0.13, 0.215], [0.07, 0.16]], [[0.11, 0.18], [0.18, 0.25], [0.09, 0.25]]],
    mid: [[0.05, -0.07], [0.2, -0.05], [0.235, 0.08], [0.17, 0.01]],
  },
  // It hangs, or leaps, the outer two in towards the one in the middle.
  sheer: {
    claws: [[[0.2, -0.18], 0.24, [0.07, -0.1], 0.16], [[0.26, 0.02], 0.14, [0.07, 0.11], -0.14], [[0.19, 0.19], -0.16, [0, HALF], -0.24]],
    lines: [[[0.12, -0.23], [0.19, -0.18], [0.1, -0.15]], [[0.07, -0.1], [0.12, -0.04], [0.06, -0.07]], [[0.08, 0.0], [0.17, 0.02], [0.08, 0.04]], [[0.06, 0.11], [0.12, 0.13], [0.07, 0.15]], [[0.11, 0.16], [0.18, 0.19], [0.12, 0.24]]],
    mid: [[0.1, -0.03], [0.17, -0.03], [0.25, 0.02], [0.17, 0.05]],
  },
}
/** What the current breaks into where it stops, at (0, 0) and going right. `side` is 1 where what is to the right of it is down the page. */
export function lip(g: G, pal: Pal, how: keyof typeof LIPS, side: number): void {
  const { claws: all, lines, mid } = LIPS[how]
  // It starts a hair back, over the end of the track, and no more: the track may be turning there. The lines start a hair before that.
  const edge = () => { g.beginPath(); g.moveTo(-0.012, -HALF); g.lineTo(0, -HALF); claws(g, [0, -HALF], all); g.lineTo(-0.012, HALF) }
  edge()
  paint(g, pal.sea)
  const run = (y: number, w: number, [a, tip, b]: [Pt, Pt, Pt], ink: string) => {
    g.beginPath()
    g.moveTo(-0.024, y - w / 2)
    g.lineTo(0, y - w / 2)
    g.bezierCurveTo(0.07, y - w / 2, a[0], a[1], tip[0], tip[1])
    g.bezierCurveTo(b[0], b[1], 0.05, y + w / 2, 0, y + w / 2)
    g.lineTo(-0.024, y + w / 2)
    paint(g, ink)
  }
  const now = side > 0 ? CURRENT : CURRENT.map(([d, w, ink]): [number, number, string] => [-d, w, ink]).reverse()
  now.forEach(([d, w, ink], i) => run(d, w, lines[i], pal[ink]))
  g.beginPath()
  g.moveTo(mid[0][0], mid[0][1])
  g.quadraticCurveTo(mid[1][0], mid[1][1], mid[2][0], mid[2][1])
  g.quadraticCurveTo(mid[3][0], mid[3][1], mid[0][0], mid[0][1])
  paint(g, pal.foam)
  edge()
  paint(g, null, pal.ink, 0.03)
}
/** The same once more, over whatever comes out from under it: at the way in to a machine, or the way out, for a track that is level there. */
export function tuck(l: Live, end: 'in' | 'out'): void {
  const { g, pal, flip } = l
  if (end === 'in') return void (l.first || frame(g, -0.5, 0, 0, () => lip(g, pal, 'level', flip)))
  const { x, y } = l.at(1e9)
  if (!l.last) frame(g, x, y, 0, () => lip(g, pal, 'level', flip), -1, 1)
}
/** A shelf of the same water for a ball at `y`: round where it stops by itself, and out from under the lowest claw where the track does. A short one is no more than that claw is, and is left out. */
export function shelf(l: Live, a: number, b: number, y = 0): void {
  const { g, pal } = l
  const [from, to] = [a === -0.5 && !l.first, Math.abs(b - l.at(1e9).x) < 0.01 && !l.last]
  if (b - a < (from || to ? 0.3 : 0.4)) return
  g.lineCap = 'butt'
  for (const [ink, w] of [[pal.ink, 0.09], [pal.foam, 0.05], [pal.sea, 0.02]] as const) {
    line(g, ink, w, [a, y + 0.24], [b, y + 0.24])
    for (const [x, on] of [[a, from], [b, to]] as const) if (!on) { disc(g, x, y + 0.24, w / 2); paint(g, ink) }
  }
  g.lineCap = 'round'
  if (from) tuck(l, 'in')
  if (to) tuck(l, 'out')
}
/**
 * A boatman from the hips up, bent to an oar and `f` of the way through a stroke: it goes in ahead of him, comes out
 * behind, and is brought back over the water. The side of the boat goes between the `man` and his `oar`.
 */
export function oarsman(g: G, pal: Pal, x: number, y: number, f: number, brace: number, only: 'man' | 'oar'): void {
  const [c, s] = [Math.cos(f * TAU), Math.sin(f * TAU)]
  const lean = 0.2 + 0.24 * c - brace * 0.3
  const up = (q: number): Pt => [x + Math.sin(lean) * q, y - Math.cos(lean) * q]
  const hand: Pt = [x + 0.165 + 0.075 * c, y - 0.075 + 0.04 * s]
  const oar = (q: number): Pt => [hand[0] + Math.sin(0.55 * c) * q, hand[1] + Math.cos(0.55 * c) * q]
  const arm = (to: Pt) => { const pts: Pt[] = [up(0.17), elbow(up(0.17), to, 0.1, 0.1, 1), to]; line(g, pal.ink, 0.068, ...pts); line(g, pal.red, 0.036, ...pts); disc(g, ...to, 0.026); paint(g, pal.foam, pal.ink, 0.015) }
  if (only === 'oar') {
    line(g, pal.ink, 0.046, oar(-0.16), oar(0.24))
    line(g, pal.ink, 0.09, oar(0.24), oar(0.36))
    line(g, '#d9b27a', 0.02, oar(-0.16), oar(0.24))
    line(g, '#d9b27a', 0.054, oar(0.24), oar(0.36))
    return arm(hand)
  }
  arm(oar(-0.13))
  frame(g, x, y, lean, () => {
    curve(g, [[-0.09, 0.08], [-0.08, -0.1], [-0.035, -0.2], [0.035, -0.2], [0.075, -0.1], [0.09, 0.08]], true)
    paint(g, pal.red, pal.ink, 0.022)
  })
  const [hx, hy] = [up(0.25)[0] + 0.012, up(0.25)[1]]
  disc(g, hx, hy, 0.055)
  paint(g, pal.foam, pal.ink, 0.02)
  frame(g, hx, hy, lean * 0.5, () => { curve(g, [[-0.135, -0.005], [-0.06, -0.06], [0, -0.115], [0.06, -0.06], [0.135, -0.005], [0, 0.01]], true); paint(g, '#d9b27a', pal.ink, 0.02) })
}

export const wave: Contraption = contraption<{ in: number; top: number; land: number }>({
  name: 'the wave off the far mountain',
  big: true,
  on: ['RUURRDDRR'],
  clear: () => [[1, -1], [1, 0], [3, -1], [0, 1], [1, 1], [2, 1], [3, 1]],
  leans: () => [[4, 0]],
  make() {
    const p = new Path()
    const at = p.t
    p.through([[-0.2, -0.02], [0.16, -0.18], [0.46, -0.5], [0.66, -0.92], [0.82, -1.4], [1.04, -1.8], [1.36, -2.06], [1.72, -2.1]], 2.1).through([[2.02, -1.94], [2.2, -1.66]], 2.2)
    const top = p.t
    p.in(2.5, 0.02, 0.62, 'in')
    const land = p.t
    p.in(3.02, 0.02, 0.5).to(3.5, 0, 1.6)
    return { path: p, s: { in: at, top, land } }
  },
  draw(l, s) {
    const { g, pal } = l
    const t = l.clock
    // The mountain, a long way off and not worried.
    const slopes = () => curve(g, [[1.5, 0.5], [2.02, 0.02], [2.4, -0.36], [2.72, -0.72], [2.86, -0.74], [3.18, -0.34], [3.44, -0.06], [3.62, 0.08], [3.62, 0.5]], true)
    g.save()
    g.beginPath()
    g.rect(1.5, -1, 1.6, 1.42)
    g.rect(3.1, -1, 0.28, 1.31)
    g.clip()
    slopes()
    paint(g, pal.pale)
    g.save()
    slopes()
    g.clip()
    poly(g, [[2.3, -0.5], [2.5, -1], [3.1, -1], [3.2, -0.52], [3.06, -0.5], [2.94, -0.4], [2.84, -0.54], [2.74, -0.4], [2.62, -0.52], [2.52, -0.46]])
    paint(g, pal.foam, pal.ink, 0.018)
    g.restore()
    slopes()
    paint(g, null, pal.ink, 0.026)
    g.restore()
    const heave = Math.sin(t * Math.PI) * 0.03
    g.save()
    g.beginPath()
    g.moveTo(-0.42, 0.25)
    g.bezierCurveTo(0.1, 0.2, 0.46, -0.1, 0.72, -0.7)
    g.bezierCurveTo(0.92, -1.28, 1.02, -1.92, 1.76, -1.92 + heave)
    g.bezierCurveTo(2.14, -1.92 + heave, 2.42, -1.64, 2.38, -1.2 + heave)
    g.bezierCurveTo(2.2, -1.42, 1.96, -1.36, 1.8, -1.08)
    g.bezierCurveTo(1.52, -0.56, 1.7, 0.1, 2.3, 0.34)
    g.bezierCurveTo(2.8, 0.5, 3.1, 0.32, 3.42, 0.25)
    paint(g, null, pal.ink, 0.04)
    g.bezierCurveTo(3.2, 0.5, 2.6, 0.72, 1.5, 0.72)
    g.bezierCurveTo(0.4, 0.72, -0.2, 0.5, -0.42, 0.25)
    g.closePath()
    paint(g, pal.sea)
    g.clip()
    // The ribs of it, going up the back and over.
    for (let i = 0; i < 9; i++) {
      const o = i * 0.17
      g.globalAlpha = 1
      g.beginPath()
      g.moveTo(-0.5 + o * 1.9, 1.5)
      g.bezierCurveTo(0.2 + o * 1.5, 0.5, 0.56 + o * 0.95, -0.2, 0.86 + o * 0.62, -0.86)
      g.bezierCurveTo(1.04 + o * 0.45, -1.5, 1.3 + o * 0.3, -1.84 + o * 0.42, 1.86 + o * 0.1, -1.8 + o * 0.34)
      g.setLineDash(i % 2 ? [] : [0.5, 0.12])
      g.lineDashOffset = -t * 0.9
      paint(g, null, i % 2 ? pal.pale : pal.deepsea, i % 2 ? 0.05 : 0.085)
    }
    g.setLineDash([])
    for (let i = 0; i < 3; i++) {
      const pts: Pt[] = []
      for (let n = 0; n <= 20; n++) { const x = 1.6 + (n / 20) * 2; pts.push([x, 0.5 + i * 0.2 + Math.sin(x * 4 + t * 2 + i) * 0.045]) }
      curve(g, pts)
      paint(g, null, i % 2 ? pal.foam : pal.pale, 0.035)
    }
    g.restore()
    // What the ball throws up as it lands, off either end of the boat.
    const k = l.since(s.land)
    for (const [x, vx, vy, r] of [[1.82, -0.3, 1.5, 0.05], [1.78, -0.6, 1.05, 0.036], [2.96, 0.2, 1.65, 0.05], [3.02, 0.44, 1.2, 0.036]]) {
      const y = 0.34 - vy * k + 3.2 * k * k
      if (y < 0.4) fleck(g, x < 2 ? pal.foam : pal.sea, x + vx * k, y, vx, 6.4 * k - vy, r)
    }
    rowed(l, s.land, (f, brace) => oarsman(g, pal, -0.5, 0.06, f, brace, 'man'))
    tuck(l, 'in')
    tuck(l, 'out')
    crest(l, s.top)
  },
  over(l, s) {
    const { g, pal } = l
    // Spray, off the ends of the claws.
    for (const [x, y, late, r] of [[2.44, -0.72, 0, 0.034], [2.14, -0.7, 0.36, 0.04], [1.86, -0.9, 0.7, 0.03]]) {
      const f = (l.clock * 0.5 + late) % 1
      fleck(g, pal.sea, x - 0.06 * f, y + 0.12 * f + 0.7 * f * f, -0.06, 0.12 + 1.4 * f, r * Math.min(1, f * 6, (1 - f) * 3))
    }
    // The near side of the boat, with the ball down behind it.
    rowed(l, s.land, (f, brace) => {
      curve(g, [[-0.78, -0.2], [-0.58, -0.03], [-0.1, 0.01], [0.22, -0.01], [0.45, -0.14], [0.38, 0.12], [0.16, 0.3], [-0.44, 0.3], [-0.72, 0.1]], true)
      paint(g, '#d9b27a', pal.ink, 0.03)
      oarsman(g, pal, -0.5, 0.06, f, brace, 'oar')
    })
    // A lip of sea in front, for the boat to be in and not on.
    g.beginPath()
    const [from, wide] = [-0.42, 3.84]
    for (let n = 0; n <= 32; n++) {
      // It comes to nothing at the foot of the current at either end.
      const f = n / 32
      const x = from + f * wide
      const in_ = Math.min(1, f * 9, (1 - f) * 9)
      g.lineTo(x, 0.285 + in_ * (0.155 - Math.abs(Math.sin(x * 3.1 + l.clock * 1.2)) * 0.09))
    }
    for (let n = 31; n > 0; n--) { const f = n / 32; g.lineTo(from + f * wide, 0.285 + Math.sin(f * Math.PI) ** 0.7 * 0.475 + Math.min(1, f * 5, (1 - f) * 5) * Math.abs(Math.sin(f * 13)) * 0.05) }
    g.closePath()
    paint(g, pal.deepsea, pal.ink, 0.028)
  },
})
/** A fleck of spray at (x, y), going (vx, vy). */
function fleck(g: G, ink: string, x: number, y: number, vx: number, vy: number, r: number): void {
  if (r > 0) frame(g, x, y, Math.atan2(vy, vx), () => {
    g.beginPath()
    g.moveTo(-r * 2, 0)
    g.quadraticCurveTo(r * 0.4, -r * 1.3, r * 1.4, 0)
    g.quadraticCurveTo(r * 0.4, r * 1.3, -r * 2, 0)
    paint(g, ink)
  })
}
/** The boat, waiting under it: rowed on with the ball, and backed home in time for the next. `fn` is given how far through a stroke he is, and how braced. */
function rowed(l: Live, land: number, fn: (f: number, brace: number) => void): void {
  const k = l.since(land)
  const home = ramp01(k, 0.66, l.T - 0.04)
  const go = k < 0.5 ? smooth(k / 0.5) : 1 - smooth(home)
  frame(l.g, 2.5 + go * 0.5, 0.14 + kick(k, 0.08, 0.6) * 0.04, Math.sin(l.clock * 2.2) * 0.04 + kick(k, 0.1, 0.5) * 0.06, () => fn(k < 0.5 ? smooth(k / 0.5) / 2 : 0.5 - home * 2.5, kick(k, 0.07, 0.4)))
}
/** The foam along the top of it, all in one piece: it lies along the back, which is what the ball rolls over, and at the front it hangs in claws, which close a little as the ball leaves them. Every one of them ends in a line of the water under it. */
function crest({ g, pal, clock, since }: Live, top: number): void {
  const grab = kick(since(top - 0.15), 0.2, 0.7)
  const h = Math.sin(clock * Math.PI) * 0.03
  // The further out, the more of it goes with the ball.
  const at = ([x, y]: Pt, much = 0): Pt => [x - 0.1 * grab * much, y + h + 0.05 * grab * much]
  const shape = () => {
    g.beginPath()
    curveOn(g, [[0.98, -1.42], [1.05, -1.57], [1.16, -1.71], [1.3, -1.82], [1.5, -1.91], [1.78, -1.95], [2.08, -1.9], [2.34, -1.75], [2.53, -1.5], [2.6, -1.2]].map(([x, y]): Pt => [x, y + h]))
    claws(g, at([2.6, -1.2]), [
      [at([2.5, -0.8], 1), 0.22, at([2.42, -1.12], 0.5), 0.2],
      [at([2.22, -0.8], 1), 0.32, at([2.2, -1.2], 0.4), 0.2],
      [at([1.93, -1.0], 0.8), 0.34, at([2.0, -1.4], 0.1), 0.2],
      [at([1.68, -1.32], 0.3), 0.32, at([1.8, -1.62]), 0.2],
      [at([1.43, -1.45]), 0.3, at([1.55, -1.71]), 0.2],
      [at([1.2, -1.42]), 0.28, at([1.28, -1.64]), 0.18],
      [at([1.0, -1.24]), 0.22, at([0.98, -1.42]), 0.1],
    ])
    g.closePath()
  }
  shape()
  paint(g, pal.foam, pal.ink, 0.032)
  // A fold down each claw.
  for (const [a, b, c, much] of [[[2.3, -1.6], [2.52, -1.4], [2.52, -1.04], 1], [[2.0, -1.7], [2.32, -1.48], [2.3, -1.06], 1], [[1.8, -1.76], [2.08, -1.6], [2.07, -1.22], 0.7]] as [Pt, Pt, Pt, number][]) {
    const [p, q, r] = [at(a), at(b, much * 0.4), at(c, much)]
    g.beginPath()
    g.moveTo(p[0], p[1])
    g.quadraticCurveTo(q[0], q[1], r[0], r[1])
    paint(g, null, pal.pale, 0.035)
  }
}

/* ------------------------------------------------------------------ the screen: the ape */

const Q = 1 / 20
const snap = (v: number) => Math.round(v / Q) * Q
const px = (g: G, x: number, y: number, w: number, h: number, fill: string) => { g.fillStyle = fill; g.fillRect(snap(x), snap(y), Math.max(Q, snap(w)) + 0.004, Math.max(Q, snap(h)) + 0.004) }
const APE = [
  ['.....XXXXXX.....', '....XXSSSSXX....', '....XWKSSWKX....', '....XSSSSSSX....', '.XXXXSKKKKSXXXX.', 'XXXXXXSSSSXXXXXX', 'XXX.XXXXXXXX.XXX', 'XX..XSSXXSSX..XX', 'XX..XSSSSSSX..XX', 'SS..XXSSSSXX..SS', 'S....XXXXXX....S', '....XXX..XXX....', '...XXX....XXX...', '...SSS....SSS...'],
  ['.XX..XXXXXX..XX.', 'SXX.XXSSSSXX.XXS', 'SSX.XWKSSWKX.XSS', '.XX.XSSSSSSX.XX.', '.XXXXSKKKKSXXXX.', '..XXXXSWWSXXXX..', '....XXXXXXXX....', '....XSSXXSSX....', '....XSSSSSSX....', '....XXSSSSXX....', '.....XXXXXX.....', '....XXX..XXX....', '...XXX....XXX...', '...SSS....SSS...'],
]
const MAN = [
  ['..RRRR..', '.RRRRRR.', '.KSSKS..', '.KSSSSS.', '..SSSS..', '.RRWRR..', 'SRRWWRS.', '..WWWW..', '..WWWW..', '..W..W..', '.BB..BB.'],
  ['..RRRR..', '.RRRRRR.', '.KSSKS..', 'SKSSSS.S', 'SRRWRRRS', '.RRWWRR.', '.BWWWWB.', '.BB..BB.'],
]
function sprite(g: G, rows: string[], inks: Record<string, string>, x: number, y: number, q: number, flip = false): void {
  x = snap(x)
  y = snap(y)
  // All there is of a colour at once, or there would be a hairline between one row of it and the next.
  for (const c of new Set(rows.join(''))) {
    if (!inks[c]) continue
    g.fillStyle = inks[c]
    g.beginPath()
    rows.forEach((r, j) => {
      for (let i = 0; i < r.length; i++) {
        if (r[i] !== c) continue
        const from = i
        while (r[i + 1] === c) i++
        const n = i - from + 1
        g.rect(x + (flip ? r.length - from - n : from) * q, y + j * q, n * q + 0.008, q + 0.008)
      }
    })
    g.fill()
  }
}
/** The three floors, and how each one leans. */
const FLOOR: [Pt, Pt][] = [[[-0.5, 0], [3.0, 0.2]], [[3.2, 0.8], [0, 1.0]], [[-0.2, 1.8], [3.5, 2]]]
/** The top of one of them at `x`: it goes down a dot at a time, by quarters of a cell. */
const deck = (i: number, x: number): number => {
  const [a, b] = FLOOR[i]
  const from = Math.min(a[0], b[0])
  return snap(a[1] + (b[1] - a[1]) * ((from + Math.floor((x - from) / 0.25 + 1e-6) * 0.25 - a[0]) / (b[0] - a[0])) + 0.2)
}
const HUNDRED = ['.X..XXX.XXX', 'XX..X.X.X.X', '.X..X.X.X.X', '.X..X.X.X.X', 'XXX.XXX.XXX']
export const ape: Contraption = contraption<{ throw: number; jump: number; drops: number[] }>({
  name: 'the ape',
  big: true,
  on: ['RRRRDLLLDRRRR'],
  clear: () => [[0, -1], [1, -1], [2, -1]],
  make() {
    const p = new Path().to(0.2, 0)
    p.wait(0.12)
    const at = p.t
    p.to(2.95, 0.2, 2.6)
    const drops = [p.t]
    p.hop(3.12, 0.8, 0.36, 0.02).to(0.02, 1.0, 2.7)
    drops.push(p.t)
    p.hop(-0.14, 1.8, 0.42, 0.02)
    p.to(1.72, 1.9, 2.7)
    const jump = p.t
    p.to(3.5, 2, 2.4)
    return { path: p, s: { throw: at, jump, drops } }
  },
  draw(l, s) {
    const { g, pal } = l
    const ink = { X: pal.orange, S: pal.skin, W: pal.white, K: pal.dark }
    // Up go his arms, until it is past him.
    const mad = l.since(s.throw) < 0.9
    sprite(g, APE[mad ? 1 : 0], ink, 0.65, deck(0, 1) - 1.4, 0.1)
    px(g, 1.75, deck(0, 1), 0.2, Q, pal.skin)
    FLOOR.forEach(([a, b], i) => {
      const n = Math.round(Math.abs(b[0] - a[0]) / 0.25)
      const at = (k: number): [number, number] => { const x = Math.min(a[0], b[0]) + k * 0.25; return [x, snap(deck(i, x))] }
      for (let k = 0; k < n; k++) {
        const [x, y] = at(k)
        // As much of it as is on one level is in one piece.
        if (!k || at(k - 1)[1] !== y) {
          let w = 1
          while (k + w < n && at(k + w)[1] === y) w++
          const span = Math.min(w * 0.25, Math.max(a[0], b[0]) - x)
          px(g, x, y, span, 0.2, pal.lit)
          px(g, x, y + Q, span, 0.1, pal.pink)
        }
        // Leave a post at the end of the last, sometimes shorter bay.
        const brace = Math.min(x, Math.max(a[0], b[0]) - 0.25)
        px(g, brace + (k % 2 ? 0.05 : 0.15), y + 0.05, 0.05, 0.1, pal.dark)
        px(g, brace + 0.1, y + 0.1 - (k % 2 ? 0.05 : 0), 0.05, 0.05, pal.dark)
      }
      // A ladder between this one and the next, for whoever is coming up.
      if (i === 2) return
      const x = [2.2, 1.05][i]
      const [top, foot] = [deck(i, x) + 0.2, deck(i + 1, x)]
      for (let y = foot - 0.1; y > top + 0.05; y -= 0.15) px(g, x, y, 0.35, Q, pal.gold)
      for (const d of [0, 0.35]) { const y = deck(i, x + d) + 0.2; px(g, x + d, y, Q, deck(i + 1, x + d) - y, pal.gold) }
    })
    // The man, who has done this before.
    const u = l.until(s.jump)
    const up = u < 0.36 ? 1 - u / 0.36 : l.since(s.jump) < 0.36 ? 1 - l.since(s.jump) / 0.36 : 0
    // Track the cap all the way through the jump. Tuck the knees once the feet are clear.
    const y = snap(1.55 - 0.25 * (1 - (1 - up) ** 2))
    sprite(g, MAN[y < 1.55 ? 1 : 0], { R: pal.green, S: pal.skin, W: pal.white, K: pal.dark, B: pal.yellow }, 1.52, y, Q, true)
    const k = l.since(s.jump)
    if (k > 0.45 && k < 1.15) sprite(g, HUNDRED, { X: pal.say }, 2.05, 1.6 - (k - 0.45) * 0.25, Q, l.flip < 0)
  },
})

