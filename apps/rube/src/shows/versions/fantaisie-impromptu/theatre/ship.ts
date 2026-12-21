import type { Pt } from '../../../../parts'
import { HORIZON } from './geo'
import { storm, turns } from './drive'
import { tones } from './look'
import { TAU, at as set, clamp, curve, disc, glide, lerp, line, mix, poly, rgba, rod, ring, seen, settle, smooth, wash, type Pen } from './pen'
import { CUE, at } from './music'
import { DECK, deckY, shipAt } from './voyage'
import { KNOCKS, PEG_OUT } from './route'

/** The bolt that brings the topmast down: the loudest of the second storm, straight over the ship. */
export const STRUCK = KNOCKS.filter((k) => k.t > CUE.thunder2 - 0.1 && k.run === 1).reduce((a, k) => (k.hard > a.hard ? k : a))
/** The sails' set, 0 furled to 1 full: reefed in the storm, let out in the calm and at sunrise. */
const set1 = (t: number): number => {
  const calm = glide(t, CUE.song + 2, CUE.song + 9) * (1 - glide(t, at(82), CUE.presto + 1))
  const morning = glide(t, at(130), at(134))
  return clamp(0.42 + 0.58 * Math.max(calm, morning))
}

const HULL: Pt[] = [[-3.75, -2.75], [-3.55, -1.5], [-3.3, -0.2], [-2.5, 0.75], [-1, 1.15], [1.4, 1.15], [2.7, 0.6], [3.45, -0.5], [4.05, -2.05], [2.95, -2.2], [2.75, -1.55]]

/** Everything of the ship behind the ball: the spars and sails, and the far side of the deck. */
export function drawShip(b: Pen, t: number): void {
  const s = shipAt(t)
  if (!seen(b, s.x - 8, s.y - 12, s.x + 8, s.y + 3)) return
  const c = tones(t)
  const wind = 0.25 + 0.75 * storm(t)
  const flap = Math.sin(turns(t) * TAU * 3) * 0.05 * storm(t)
  set(b, s.x, s.y, s.a, () => {
    // The inside of the far bulwark, in shade.
    poly(b, [[-2.85, -2.05], [2.9, -2.05], [2.9, -1.2], [-2.85, -1.2]], mix(c.woodDark, c.ink, 0.45), c.ink, 0.045)
    const cloth = (pts: Pt[], belly: number, shade = 0) => sail(b, pts, belly, mix(c.cream, c.iron, shade), c.ink, mix(c.cream, c.ink, 0.35))
    const open = set1(t)
    // Rigging, behind.
    const rig = mix(c.ink, c.iron, 0.2)
    for (const [ax, ay, bx, by] of [[-1.15, -9.3, -3.7, -2.7], [1.85, -7.2, 4.6, -3.05], [-1.15, -9.3, 1.85, -6.9], [-1.15, -6.2, 1.85, -4.6], [-1.15, -6.4, -3.3, -2.4], [-1.15, -6.4, 0.5, -1.9], [1.85, -5.2, 3.2, -2.1], [1.85, -5.2, 0.7, -1.9]] as const) {
      if (ay === -9.3 && t > STRUCK.t) continue
      line(b, ax, ay, bx, by, rig, 0.03)
    }
    // Bowsprit and jib.
    rod(b, 3.2, -1.95, 5.6, -3.35, 0.17, c.wood, c.ink)
    // The foremast.
    rod(b, 1.85, -1.4, 1.85, -7.4, 0.2, c.wood, c.ink)
    yard(b, 1.85, -6.6, 1.25, c.wood, c.ink)
    cloth([[0.72, -6.55], [2.98, -6.55], [3.15, lerp(-5.6, -3.7, open)], [0.55, lerp(-5.6, -3.7, open)]], 0.55 * wind + flap)
    cloth([[2.35, -5.6], [5.2, -3.15], [2.95, lerp(-3.9, -2.75, open)]], 0.2 * wind, 0.1)
    // The mainmast, and its topmast.
    rod(b, -1.15, -1.3, -1.15, -6.6, 0.25, c.wood, c.ink)
    topmast(b, t, () => {
      rod(b, 0, 0.35, 0, -2.75, 0.17, c.wood, c.ink)
      yard(b, 0, -2.15, 0.95, c.wood, c.ink)
      cloth([[-0.82, -2.12], [0.82, -2.12], [1.12, -0.3], [-1.12, -0.3]], 0.45 * wind + flap)
      pennant(b, t, c.brass, c.ink)
    })
    yard(b, -1.15, -6.05, 1.6, c.wood, c.ink)
    cloth([[-2.62, -6.0], [0.32, -6.0], [0.56, lerp(-4.9, -3.1, open)], [-2.86, lerp(-4.9, -3.1, open)]], 0.62 * wind + flap)
    // A small lateen aft.
    rod(b, -3.05, -2.4, -3.05, -5.3, 0.14, c.wood, c.ink)
    cloth([[-4.0, -3.35], [-2.35, -5.55], [-2.5, lerp(-4.2, -3.05, open)]], 0.12 * wind, 0.12)
  })
}

/** What comes in front of the ball: the near bulwark and the hull. */
export function drawShipFront(b: Pen, t: number): void {
  const s = shipAt(t)
  if (!seen(b, s.x - 6, s.y - 4, s.x + 6, s.y + 3)) return
  const c = tones(t)
  const { g } = b
  set(b, s.x, s.y, s.a, () => {
    const hull = c.woodDark
    // The hull, with a sheer to it, and the low place in the side that you see the ball through.
    g.beginPath()
    g.moveTo(-3.95, -3.05)
    g.lineTo(-2.75, -2.95)
    g.lineTo(-2.7, deckY(-2.7) - 0.02)
    g.quadraticCurveTo(0, deckY(0) + 0.2, 2.72, deckY(2.7) - 0.02)
    g.lineTo(2.78, -2.5)
    g.lineTo(4.35, -2.75)
    g.bezierCurveTo(3.95, -0.9, 3.4, 1.0, 1.6, 1.2)
    g.lineTo(-1.6, 1.2)
    g.bezierCurveTo(-3.1, 1.1, -3.6, -0.6, -3.95, -3.05)
    g.closePath()
    wash(b, hull, c.ink, 0.06)
    // Two wales, planks, and the castles' windows.
    const run = (y0: number, y1: number, w: number, ink: string) => {
      g.beginPath()
      g.moveTo(-3.72 + y0 * 0.0, y0 - 0.12)
      g.quadraticCurveTo(0, y1, 3.75 - (y0 + 1.2) * 0.35, y0 - 0.2)
      wash(b, null, ink, w)
    }
    run(-1.0, -0.42, 0.16, c.ink)
    run(-1.0, -0.42, 0.09, c.brass)
    run(-0.35, 0.18, 0.035, mix(hull, c.ink, 0.55))
    run(0.2, 0.66, 0.035, mix(hull, c.ink, 0.55))
    for (const x of [-3.5, -3.05]) poly(b, [[x, -2.6], [x + 0.28, -2.58], [x + 0.28, -2.12], [x, -2.12]], mix(c.brass, c.cream, 0.35), c.ink, 0.04)
    for (const x of [-1.7, -0.6, 0.5, 1.6]) poly(b, [[x - 0.17, -0.12], [x + 0.17, -0.12], [x + 0.17, 0.18], [x - 0.17, 0.18]], mix(hull, c.ink, 0.6), c.ink, 0.035)
    // Rails on the castles.
    curve(b, [[-3.95, -3.05], [-2.75, -2.95]], c.brass, 0.1)
    curve(b, [[2.78, -2.5], [4.35, -2.75]], c.brass, 0.1)
  })
  void [HULL, DECK, HORIZON, PEG_OUT, disc, rgba]
}

function yard(b: Pen, x: number, y: number, half: number, fill: string, ink: string): void {
  rod(b, x - half, y, x + half, y, 0.13, fill, ink)
}
/** A sail: a sheet of paper cut full, its foot curved up by the wind in it. */
function sail(b: Pen, pts: Pt[], belly: number, fill: string, ink: string, seam: string): void {
  const { g } = b
  g.beginPath()
  if (pts.length === 4) {
    const [p, q, r, s] = pts
    g.moveTo(p[0], p[1])
    g.lineTo(q[0], q[1])
    g.quadraticCurveTo((q[0] + r[0]) / 2 + belly * 0.7, (q[1] + r[1]) / 2, r[0], r[1])
    g.quadraticCurveTo((r[0] + s[0]) / 2 + belly * 0.3, r[1] - belly * 0.9 - 0.1, s[0], s[1])
    g.quadraticCurveTo((p[0] + s[0]) / 2 + belly * 0.9, (p[1] + s[1]) / 2, p[0], p[1])
  } else {
    const [p, q, r] = pts
    g.moveTo(p[0], p[1])
    g.quadraticCurveTo((p[0] + q[0]) / 2 + belly * 0.3, (p[1] + q[1]) / 2 - belly * 0.6, q[0], q[1])
    g.quadraticCurveTo((q[0] + r[0]) / 2 + belly * 0.8, (q[1] + r[1]) / 2 + 0.1, r[0], r[1])
    g.quadraticCurveTo((p[0] + r[0]) / 2 + belly, (p[1] + r[1]) / 2, p[0], p[1])
  }
  g.closePath()
  wash(b, fill, ink, 0.05)
  if (pts.length === 4 && b.k > 12) {
    const [p, q, r, s] = pts
    g.beginPath()
    for (const f of [0.33, 0.67]) {
      g.moveTo(lerp(p[0], q[0], f), p[1])
      g.quadraticCurveTo(lerp(p[0], q[0], f) + belly * 0.8, (p[1] + s[1]) / 2, lerp(s[0], r[0], f) + belly * 0.1, s[1] - belly * 0.5)
    }
    wash(b, null, seam, 0.028)
  }
}
/** The topmast: whole until the bolt; then it goes over on its stays and hangs. */
function topmast(b: Pen, t: number, fn: () => void): void {
  const u = t - STRUCK.t
  const a = u < 0 ? 0 : 2.15 * settle(t, STRUCK.t + 0.04, 0.5, 1.5) + ring(t, CUE.ship, 0.12, 1.2, 1.6)
  set(b, -1.15, -6.6, 0, () => {
    set(b, 0, 0, u < 0 ? 0 : clamp(a, 0, 3) + 0.05 * Math.sin(turns(t) * TAU) * storm(t), fn)
    if (u >= 0) poly(b, [[-0.12, 0.1], [-0.13, -0.5], [-0.03, -0.24], [0.03, -0.62], [0.1, -0.28], [0.13, 0.1]], mix('#E9D3A6', '#D2AC74', 0.3), null)
  })
}
function pennant(b: Pen, t: number, fill: string, ink: string): void {
  const w = Math.sin(turns(t) * TAU * 2)
  const L = 1.7
  const pts: Pt[] = []
  for (let i = 0; i <= 8; i++) pts.push([(i / 8) * L, -2.72 + Math.sin(i * 0.9 - turns(t) * TAU * 2) * 0.13 * (i / 8) - 0.14 * (1 - i / 8)])
  for (let i = 8; i >= 0; i--) pts.push([(i / 8) * L, -2.72 + Math.sin(i * 0.9 - turns(t) * TAU * 2) * 0.13 * (i / 8) + 0.14 * (1 - i / 8)])
  poly(b, pts, fill, ink, 0.035)
  void [w, smooth]
}
