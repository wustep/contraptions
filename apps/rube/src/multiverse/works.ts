import { BALL, contraption, curve, disc, frame, kick, line, oval, paint, Path, poly, ramp01, rect, round, row, said, say, smooth, TAU, wobble, type Contraption, type G, type Live, type Pal, type Pt } from './kit'

/**
 * Machines that never stop.
 *
 * The slow, grand ones of Machine and its Playground (the bucket wheel, the screw, the cannon, the cableway, the
 * coin funnel, the swing) are played there once, for one ball, and take their time winding back. Here they are built
 * again to run for ever: a wheel has a cup at the foot as each ball comes to it, a screw has a thread for it, a
 * cannon has two seconds to be loaded, fired and cool. All of them keep the beat themselves (`firm`), so what turns
 * turns evenly.
 *
 * Each is a mechanism and nothing more. How it looks is up to a hand: the outline and the few colours a realm draws
 * in, and, where that is not enough, its own drawing of a part.
 */
export interface Hand {
  ink: string
  lw: number
  a: string
  b: string
  c: string
  pale: string
  /** What it grows out of, if it grows. */
  soil?: string
}
export type HandOf = (pal: Pal) => Hand

interface As {
  name: string
  weight?: number
  /** How many a wheel carries round. */
  cups?: number
  /** Drawn in place of the mechanism's own part. */
  hub?(g: G, h: Hand, r: number, turn: number, l: Live): void
  cup?(g: G, h: Hand, l: Live): void
  /** The realm's own timber, for whatever it stands on: from here, to there, as thick as this. */
  post?(g: G, h: Hand, a: Pt, b: Pt, w: number): void
  /** The realm's own track, for the little lengths of it either side: from here, to there. */
  rail?(l: Live, a: Pt, b: Pt): void
  /** And for the way up into the funnel, if a bent line would not do. */
  climb?(l: Live, way: Pt[]): void
  /** And those they only lean over. */
  leans?: Pt[]
  /** Cells those parts reach into, besides the mechanism's own. */
  room?: Pt[]
  /** Nothing on the back of it to turn it by, where there is nobody to turn it. */
  still?: true
  /** It is not glass: what goes round in it is behind the side of it, and has a lip to go behind. */
  solid?: true
}

/** The balance of the drawing: a filled shape with its line. */
const solid = (g: G, h: Hand, fill: string, lw = h.lw) => paint(g, fill, h.ink, lw)
/** The way to the machine and the way from it, cut off square so that they run into the track. */
function rail(l: Live, h: Hand, as: As, a: Pt, b: Pt): void {
  if (as.rail) return as.rail(l, a, b)
  const y = BALL + h.lw * 0.7
  l.g.lineCap = 'butt'
  line(l.g, h.ink, h.lw * 1.4, [a[0], a[1] + y], [b[0], b[1] + y])
  l.g.lineCap = 'round'
}
/** One of the timbers under it. */
const beam = (g: G, h: Hand, as: As, thick: number, a: Pt, b: Pt): void => (as.post ? as.post(g, h, a, b, h.lw * thick) : line(g, h.ink, h.lw * thick, a, b))
/** A post on its foot. It ends within the thickness of the foot, not out through the bottom of it. */
function post(g: G, h: Hand, as: As, thick: number, top: Pt, foot: Pt, half = 0): void {
  if (half) beam(g, h, as, 1.4, [foot[0] - half, foot[1]], [foot[0] + half, foot[1]])
  beam(g, h, as, thick, top, [foot[0], foot[1] - h.lw * Math.max(0, thick / 2 - 0.7)])
}

/* ------------------------------------------------------------------ the bucket wheel */

export const WR = 4 / 3
export const WX = 0.35 + WR * Math.cos(Math.PI / 6)
export const WY = -WR / 2
export const CUPS = 8

/** A wheel with a cup for every ball: up on the near side, over the top, and off. */
export const bucketWheel = (hand: HandOf, as: As): Contraption =>
  contraption<{ in: number; ride: number }>({
    kind: 'wheel',
    name: as.name,
    weight: as.weight,
    big: true,
    firm: true,
    on: ['RUURRRR'],
    clear: () => [...row(3, 0, 1), ...row(3, -1, 1), ...row(4, 1, 0)],
    make() {
      const path = new Path().to(0.35, 0)
      const at = path.t
      // A cup's step round in a beat; a third of the way round is as many beats as that takes.
      const ride = (TAU / 3 / (TAU / (as.cups ?? CUPS))) * 2
      path.round(WX, WY, WR, Math.PI * (5 / 6), Math.PI * 1.5, ride).to(3.5, -2, 2.1)
      return { path, s: { in: at, ride } }
    },
    draw(l, s) {
      const { g } = l
      const h = hand(l.pal)
      const notch = TAU / (as.cups ?? CUPS)
      const turn = (l.since(s.in) / 2) * notch
      // The trestle, and the shelf the balls come off onto.
      for (const x of [-0.95, 0.95]) post(g, h, as, 2.4, [WX, WY], [WX + x, 1.42])
      beam(g, h, as, 1.4, [WX - 1.25, 1.42], [3.48, 1.42])
      beam(g, h, as, 1.2, [3.32, -2 + BALL + h.lw * 0.6], [3.32, 1.42])
      rail(l, h, as, [WX + 0.5, -2], [3.5, -2])
      rail(l, h, as, [-0.5, 0], [0.16, 0])
      for (const r of [WR + 0.02, WR - 0.16]) {
        disc(g, WX, WY, r)
        paint(g, null, h.ink, h.lw * 1.3)
      }
      for (let i = 0; i < (as.cups ?? CUPS); i++) {
        const a = turn + (i / (as.cups ?? CUPS)) * TAU + Math.PI * (5 / 6)
        line(g, h.ink, h.lw, [WX + Math.cos(a) * 0.3, WY + Math.sin(a) * 0.3], [WX + Math.cos(a) * WR, WY + Math.sin(a) * WR])
      }
      // The spokes are as like as peas. What is in the middle is not, and has to have come all the way round.
      const round = turn + (l.count(s.in) % (as.cups ?? CUPS)) * notch
      frame(g, WX, WY, round, () => {
        if (as.hub) as.hub(g, h, 0.42, round, l)
        else {
          disc(g, 0, 0, 0.42)
          solid(g, h, h.a)
          for (let i = 0; i < 4; i++) {
            g.beginPath()
            g.moveTo(0, 0)
            g.arc(0, 0, 0.42, (i / 4) * TAU, (i / 4) * TAU + TAU / 8)
            paint(g, h.pale, h.ink, h.lw * 0.8)
          }
          disc(g, 0, 0, 0.1)
          solid(g, h, h.ink)
        }
      })
    },
    over(l, s) {
      const { g } = l
      const h = hand(l.pal)
      const turn = (l.since(s.in) / 2) * (TAU / (as.cups ?? CUPS))
      for (let i = 0; i < (as.cups ?? CUPS); i++) {
        const a = turn + (i / (as.cups ?? CUPS)) * TAU + Math.PI * (5 / 6)
        // Tipped as it comes over the top, so the ball rolls off it.
        const top = Math.cos(a - Math.PI * 1.5)
        frame(g, WX + Math.cos(a) * WR, WY + Math.sin(a) * WR, 0.5 * smooth(Math.max(0, top - 0.86) / 0.14), () => {
          if (as.cup) return as.cup(g, h, l)
          g.beginPath()
          g.arc(0, 0, BALL + 0.075, 0.12, Math.PI - 0.12)
          g.closePath()
          solid(g, h, h.b)
        })
      }
    },
  })

/* ------------------------------------------------------------------ the screw */

/** An Archimedes' screw: the thread goes round and the balls go up it, one to every third turn. */
export const screwLift = (hand: HandOf, as: As): Contraption =>
  contraption<{ in: number; ride: number }>({
    kind: 'screw',
    name: as.name,
    weight: as.weight,
    big: true,
    firm: true,
    on: ['RRURURR'],
    clear: () => [[0, 1], [1, 1], [2, 0], [3, 0], [3, -1], [0, -1], [1, -2]],
    leans: () => [[4, -2]],
    make() {
      const path = new Path().to(0, 0)
      const at = path.t
      path.in(3.1, -2, 4).to(3.5, -2)
      return { path, s: { in: at, ride: 4 } }
    },
    draw(l, s) {
      const { g } = l
      const h = hand(l.pal)
      const a = Math.atan2(-2, 3.1)
      const L = Math.hypot(3.1, 2)
      rail(l, h, as, [-0.5, 0], [-0.2, 0])
      rail(l, h, as, [3.2, -2], [3.5, -2])
      // What holds it up, and the wheel that drives it.
      for (const [f, y] of [[0.24, 1.42], [0.84, 0.42]] as const) {
        const x = 3.1 * f
        const top = -2 * f + 0.2
        for (const dx of [-0.28, 0.28]) post(g, h, as, 1.6, [x, top], [x + dx, y])
        beam(g, h, as, 1.4, [x - 0.4, y], [x + 0.4, y])
      }
      frame(g, 0, 0, a, () => {
        if (!as.still) {
          // The crank stands on the back of the casing, clear of the track, and what it turns is the thread.
          const turn = (l.since(s.in) / 2) * TAU * 2
          frame(g, L - 0.62, -0.5, turn, () => {
            line(g, h.ink, h.lw * 1.8, [0, 0], [0.24, 0])
            disc(g, 0.24, 0, 0.065)
            solid(g, h, h.c)
          })
          round(g, L - 0.74, -0.58, 0.24, 0.3, 0.04)
          solid(g, h, h.b)
          disc(g, L - 0.62, -0.5, 0.035)
          solid(g, h, h.ink)
        }
        rect(g, -0.2, -0.36, L + 0.4, 0.72, h.pale, h.ink, h.lw)
      })
    },
    over(l, s) {
      const { g } = l
      const h = hand(l.pal)
      const a = Math.atan2(-2, 3.1)
      const L = Math.hypot(3.1, 2)
      const pitch = L / 6
      const f = l.since(s.in) / 2
      frame(g, 0, 0, a, () => {
        g.save()
        g.beginPath()
        g.rect(-0.2, -0.36, L + 0.4, 0.72)
        g.clip()
        // The near half of every turn. A ball sits between two of them.
        for (let i = -2; i < 9; i++) {
          const x = (i + ((f * 3) % 1) + 0.5) * pitch
          curve(g, [[x - 0.13, 0.36], [x - 0.04, 0.12], [x + 0.04, -0.12], [x + 0.13, -0.36]])
          paint(g, null, h.ink, h.lw * 3.4)
          curve(g, [[x - 0.13, 0.36], [x - 0.04, 0.12], [x + 0.04, -0.12], [x + 0.13, -0.36]])
          paint(g, null, h.a, h.lw * 1.8)
        }
        g.restore()
        for (const x of [-0.22, L + 0.22]) {
          round(g, x - 0.07, -0.42, 0.14, 0.84, 0.05)
          solid(g, h, h.b)
        }
      })
    },
  })

/* ------------------------------------------------------------------ the cannon */

const SHOUT = 'italic 900 $ Impact, "Arial Black", "Inter Black", Inter, sans-serif'
const MOUTH: Pt = [0.98, -0.72]
const NET: Pt = [3.95, -0.1]
/** The puffs that make up its smoke, from the middle of that, and how big each is. */
const PUFFS = [[-0.16, 0.06, 0.2], [-0.07, -0.13, 0.25], [0.16, -0.08, 0.2], [0.02, 0.14, 0.18], [0.24, 0.12, 0.15]]

/** A cannon, with a short fuse. It kicks, it smokes, and it is loaded again before the smoke has gone. */
export const cannon = (hand: HandOf, as: As & { word?: string }): Contraption =>
  contraption<{ lit: number; bang: number; land: number }>({
    kind: 'cannon',
    name: as.name,
    weight: as.weight,
    big: true,
    firm: true,
    on: ['RRRRRR'],
    clear: () => [...row(5, -1), ...row(4, -2, 1)],
    make() {
      const path = new Path().to(0.02, 0, 2.2)
      const lit = path.t
      path.wait(0.62, true).hide(...MOUTH, 0.06)
      const bang = path.t
      path.hop(...NET, 0.98, 1.35)
      const land = path.t
      path.in(4.02, 0.02, 0.14).in(4.5, 0, 0.36)
      return { path, s: { lit, bang, land } }
    },
    draw(l, s) {
      const { g } = l
      const h = hand(l.pal)
      const hit = l.since(s.land)
      // The butt: a sprung mattress on a post. The blow sends it up the post, and the ball goes out underneath.
      const dent = hit < 0.5 ? Math.max(-0.04, wobble(hit, 0.5, 1.5) * 0.1) : 0
      const up = -0.3 * smooth(ramp01(hit, 0.02, 0.15)) * (1 - smooth(ramp01(hit, 0.62, 1.05)))
      for (let i = 0; i < 3; i++) {
        const y = -0.62 + i * 0.24 + up
        const w = 0.14 - dent
        line(g, h.ink, h.lw, [4.38, y], [4.38 - w * 0.2, y - 0.05], [4.38 - w * 0.5, y + 0.05], [4.38 - w * 0.8, y - 0.05], [4.38 - w, y])
      }
      post(g, h, as, 1.6, [4.38, -1.14], [4.38, 0.44], 0.17)
      round(g, 4.12 + dent, -0.76 + up, 0.12, 0.8, 0.05)
      solid(g, h, h.c)
      rail(l, h, as, [3.3, 0], [4.5, 0])
      const smoke = l.since(s.bang)
      // What it says, behind what it says it about.
      if (as.word && smoke < 0.7) {
        const f = said(smoke, 0.7)
        frame(g, MOUTH[0] + 0.75, MOUTH[1] - 0.72 - smoke * 0.16, -0.16 * l.flip, () => {
          say(g, as.word!, 0.04 * l.flip, 0.045, 0.66 * f, SHOUT, h.ink, l.flip, h.ink, 0.12 * f)
          say(g, as.word!, 0, 0, 0.66 * f, SHOUT, h.a, l.flip, h.ink, 0.08 * f)
        })
      }
      // The smoke is one cloud from first to last: it swells, goes up, and draws in again to nothing.
      const f = smoke / 0.95
      const size = (1 - (1 - ramp01(f, -0.05, 0.3)) ** 3) * (1 - smooth(ramp01(f, 0.5, 1)))
      if (f >= 0 && size > 0.12) {
        frame(g, MOUTH[0] + 0.04 + f * 0.45, MOUTH[1] - 0.02 - f * 0.56, 0, () => {
          for (const [x, y, r] of PUFFS) {
            disc(g, x * size, y * size, r * size)
            solid(g, h, h.pale, h.lw * 0.8 * Math.min(1, size * 2))
          }
        })
      }
    },
    over(l, s) {
      const { g } = l
      const h = hand(l.pal)
      const since = l.since(s.bang)
      const back = kick(since, 0.07, 0.7) * 0.17
      const a = Math.atan2(MOUTH[1], MOUTH[0] - 0.05)
      const heat = l.until(s.bang) < 0.6 ? 1 - l.until(s.bang) / 0.6 : 0
      frame(g, -Math.cos(a) * back, 0, 0, () => {
        frame(g, 0.05, 0.02, a, () => {
          g.beginPath()
          g.moveTo(-0.1, -0.33)
          g.lineTo(1.06, -0.24)
          g.lineTo(1.06, 0.24)
          g.lineTo(-0.1, 0.33)
          g.arc(-0.1, 0, 0.33, Math.PI / 2, Math.PI * 1.5)
          g.closePath()
          solid(g, h, h.a, h.lw * 1.2)
          round(g, 1.0, -0.3, 0.17, 0.6, 0.05)
          solid(g, h, h.b)
          rect(g, 0.34, -0.31, 0.11, 0.62, h.b, h.ink, h.lw)
          disc(g, -0.5, 0, 0.09)
          solid(g, h, h.b)
        })
        // The fuse, and the spark coming down it. It is gone with the shot, and there is a new one for the next.
        const F: Pt[] = [[-0.16, -0.24], [-0.28, -0.42], [-0.2, -0.6], [-0.38, -0.74]]
        const f = heat > 0 ? (1 - heat) * 3 : 3 * smooth(ramp01(since, 0.95, 1.25))
        const i = Math.min(2, Math.floor(f))
        const x = F[i][0] + (F[i + 1][0] - F[i][0]) * (f - i)
        const y = F[i][1] + (F[i + 1][1] - F[i][1]) * (f - i)
        if (f > 0) {
          curve(g, [...F.slice(0, i + 1), [x, y]])
          paint(g, null, h.ink, h.lw)
        }
        if (heat > 0) {
          for (let n = 0; n < 6; n++) {
            const b = (n / 6) * TAU + l.clock * 9
            line(g, h.c, h.lw, [x + Math.cos(b) * 0.04, y + Math.sin(b) * 0.04], [x + Math.cos(b) * 0.15, y + Math.sin(b) * 0.15])
          }
        }
        frame(g, 0.12, 0.06, back * 3, () => {
          disc(g, 0, 0, 0.36)
          solid(g, h, h.pale, h.lw * 1.3)
          for (let i = 0; i < 8; i++) line(g, h.ink, h.lw, [Math.cos((i / 8) * TAU) * 0.07, Math.sin((i / 8) * TAU) * 0.07], [Math.cos((i / 8) * TAU) * 0.36, Math.sin((i / 8) * TAU) * 0.36])
          disc(g, 0, 0, 0.09)
          solid(g, h, h.b)
        })
      })
      beam(g, h, as, 1.6, [-0.5, 0.42], [0.8, 0.42])
    },
  })

/* ------------------------------------------------------------------ the coin funnel */

/** The wishing well: round the rim, round and round, faster and tighter, and down the spout. */
export const vortex = (hand: HandOf, as: As): Contraption => {
  const CX = 1.1
  const depth = (r: number) => -0.32 + 1.3 * (1 - Math.min(1, r / 1.25)) ** 1.7
  const at = (r: number, a: number): Pt => [CX + Math.cos(a) * r, depth(r) + Math.sin(a) * r * 0.3]
  // Its side, from the rim in to the spout, with room for a ball all the way. It is glass, and shows what goes round in it.
  const [RIM, NECK, FOOT] = [1.4, 0.26, 0.88]
  const top = depth(RIM)
  const side = Array.from({ length: 19 }, (_, i): Pt => [NECK + (RIM - NECK) * (1 - i / 18) ** 1.15, top + ((FOOT - top) * i) / 18])
  /** What of that comes out from under the near edge of the rim, on the one side and the other. */
  const sides = [-1, 1].map((s): Pt[] => [...side.filter(([x, y]) => y > top + 0.44 * Math.sqrt(1 - (x / RIM) ** 2)).map(([x, y]): Pt => [CX + s * x, y]), [CX + s * NECK, 1.3]])
  /** The near edge of the rim, `down` lower in the middle than it is. */
  const edge = (down = 0) => Array.from({ length: 25 }, (_, i): Pt => { const a = (i / 24) * Math.PI; return [CX + Math.cos(a) * RIM, top + Math.sin(a) * (0.44 + down)] })
  /**
   * The near side of a bowl that is not glass, and the lip, rolled over far enough to have a ball behind it: all that is
   * to the right of `x`. Each coat begins a little before the one it goes over, and so nothing shows where that is.
   */
  const near = (g: G, h: Hand, x = -1) => {
    const from = (x: number, coat: () => void) => {
      g.save()
      g.beginPath()
      g.rect(x, -1, 4, 3)
      g.clip()
      coat()
      g.restore()
    }
    from(x + 0.06, () => {
      poly(g, [...edge(), ...sides[0], ...[...sides[1]].reverse()])
      paint(g, h.a)
      for (const way of sides) { poly(g, way, false); paint(g, null, h.ink, h.lw * 1.3) }
    })
    const lip = () => poly(g, [...edge(), ...edge(0.2).reverse()])
    from(x + 0.03, () => { lip(); paint(g, h.c) })
    from(x, () => { lip(); paint(g, null, h.ink, h.lw * 1.3) })
  }
  return contraption<{ fall: number }>({
    kind: 'funnel',
    name: as.name,
    weight: as.weight,
    big: true,
    firm: true,
    on: ['RRDDRR'],
    clear: () => [[2, 0], [0, 1], [2, 1], [0, 2], ...row(3, -1)],
    make() {
      const path = new Path()
      const [sx, sy] = at(1.22, Math.PI * 1.12)
      path.to(-0.3, 0).to(sx, sy)
      let a = Math.PI * 1.12
      let r = 1.22
      // Round it goes, and the tighter the faster, as skaters and planets do.
      while (r > 0.16) {
        const da = 0.24
        a += da
        r *= 1 - 0.0135 * (1 + (1.22 - r) * 0.7)
        const [x, y] = at(r, a)
        path.in(x, y, da * Math.max(0.062, 0.31 * (r / 1.22) ** 1.15))
      }
      path.to(CX, 1.06, 4)
      const fall = path.t
      path.in(CX, 1.75, 0.2, 'in').through([[CX + 0.08, 1.92], [CX + 0.28, 2]], 3).to(2.5, 2, 2.2)
      return { path, s: { fall } }
    },
    draw(l) {
      const { g } = l
      const h = hand(l.pal)
      // The stand.
      for (const s of [-1, 1]) post(g, h, as, 1.8, [CX + s * 1.22, -0.2], [CX + s * 0.8, 2.42])
      beam(g, h, as, 1.4, [CX - 1.1, 2.42], [CX + 1.1, 2.42])
      rail(l, h, as, [CX + 0.38, 2], [2.5, 2])
      // The bowl, seen from a little above: the far wall, then its rings.
      poly(g, [...side.map(([x, y]): Pt => [CX - x, y]), [CX - NECK, 1.3], [CX + NECK, 1.3], ...[...side].reverse().map(([x, y]): Pt => [CX + x, y])], false)
      paint(g, h.a)
      oval(g, CX, top, RIM, 0.44)
      solid(g, h, h.pale, h.lw * 1.3)
      const spin = l.clock * 0.9
      g.save()
      if (as.solid) g.clip()
      for (let i = 0; i < 6; i++) {
        const a = spin + (i / 6) * TAU
        const pts: Pt[] = []
        for (let n = 0; n <= 8; n++) { const r = 1.36 - (n / 8) * 1.12; pts.push([CX + Math.cos(a + n * 0.26) * r, depth(r - 0.18) + Math.sin(a + n * 0.26) * r * 0.3]) }
        curve(g, pts)
        paint(g, null, h.b, h.lw)
      }
      g.restore()
      if (!as.solid) {
        oval(g, CX, FOOT, NECK, 0.09)
        solid(g, h, h.a)
        for (const way of [...sides, edge()]) { poly(g, way, false); paint(g, null, h.ink, h.lw * 1.3) }
      }
      // The way in climbs the side of the bowl, and turns in over the rim.
      if (as.climb) return as.climb(l, [[-0.5, 0], [-0.34, 0], [-0.22, -0.07], [-0.12, -0.24], [-0.05, -0.42]])
      rail(l, h, as, [-0.5, 0], [-0.3, 0])
      curve(g, [[-0.31, as.rail ? BALL : BALL + h.lw * 0.7], [-0.14, 0.13], [0.02, -0.05]])
      paint(g, null, h.ink, h.lw * (as.rail ? 1 : 1.4))
      if (as.solid) near(g, h)
    },
    over(l) {
      const { g } = l
      const h = hand(l.pal)
      // All of that but the end which a ball comes in over.
      if (as.solid) near(g, h, 0)
      // The spout, which the ball shows through the bottom of.
      g.beginPath()
      g.moveTo(CX - 0.27, 1.12)
      g.lineTo(CX - 0.27, 1.7)
      g.quadraticCurveTo(CX - 0.27, 2.24, CX + 0.36, 2.24)
      g.lineTo(CX + 0.36, 1.76)
      g.quadraticCurveTo(CX + 0.27, 1.76, CX + 0.27, 1.6)
      g.lineTo(CX + 0.27, 1.12)
      g.closePath()
      solid(g, h, h.b, h.lw * 1.2)
      round(g, CX + 0.32, 1.7, 0.12, 0.6, 0.04)
      solid(g, h, h.c)
    },
  })
}

/* ------------------------------------------------------------------ the cableway */

/** A rope that goes round for ever with a cup on it for every ball: up (or down) full, and back empty behind. */
export const cableway = (hand: HandOf, as: As & { up?: boolean; line?(l: Live, A: Pt, B: Pt): void }): Contraption => {
  const A: Pt = [0.4, -0.72]
  const rise = as.up ? -2 : 2
  const B: Pt = [3.7, -0.72 + rise]
  const L = Math.hypot(B[0] - A[0], B[1] - A[1])
  const RIDE = 4
  // A cup is let off the rope to go round a wheel, and takes a second over it: so there are five to the loop.
  const TURN = 1
  const LOOP = 2 * (RIDE + TURN)
  const strand = (0.2 * L) / (B[0] - A[0])
  /** Where a cup hangs from, `s` seconds after it left the foot with a ball in it. */
  const hook = (s: number): Pt => {
    const mix = (f: number, y: number): Pt => [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f + y]
    const bend = (at: Pt, a: number, x: number): Pt => [at[0] + x * 0.2 * Math.cos(a), at[1] + strand * Math.sin(a)]
    if (s < RIDE) return mix(s / RIDE, strand)
    if (s < RIDE + TURN) return bend(B, Math.PI * (0.5 - (s - RIDE) / TURN), 1)
    if (s < 2 * RIDE + TURN) return mix(1 - (s - RIDE - TURN) / RIDE, -strand)
    return bend(A, Math.PI * ((s - 2 * RIDE - TURN) / TURN - 0.5), -1)
  }
  /** The ones with a ball in them go by in front, and the ball sits before its hanger and behind the side of its cup. */
  const cups = (l: Live, at: number, front: boolean) => {
    const { g } = l
    const h = hand(l.pal)
    // The full ones last, or an empty one going by would come between a ball and its hanger.
    for (let i = LOOP / 2 - 1; i >= 0; i--) {
      const s = (i * 2 + l.since(at)) % LOOP
      const full = s < RIDE + 0.4 || s > LOOP - 0.5
      if (front && !full) continue
      // It tips to let a ball out at the one end, and to take one in at the other.
      const tip = 0.6 * kick(s - RIDE, 0.12, 0.8) * (s > RIDE ? 1 : 0) - 0.5 * smooth(ramp01(s, LOOP - 0.6, LOOP - 0.2)) * (1 - smooth(ramp01(s, LOOP - 0.12, LOOP)))
      frame(g, ...hook(s), tip, () => {
        const y = 0.72 - strand
        if (!front) {
          line(g, h.ink, h.lw * 1.2, [0, 0], [0, y - 0.32])
          line(g, h.ink, h.lw * 1.2, [-0.29, y], [0, y - 0.36], [0.29, y])
          if (full) return
        }
        g.beginPath()
        g.arc(0, y - 0.02, 0.28, 0, Math.PI)
        g.closePath()
        if (as.cup) frame(g, 0, y, 0, () => as.cup!(g, h, l))
        else solid(g, h, h.b)
      })
    }
  }
  return contraption<{ in: number }>({
    kind: 'cable',
    name: as.name,
    weight: as.weight,
    big: true,
    firm: true,
    on: [as.up ? 'RRURURRR' : 'RRDRDRRR'],
    clear: () => (as.up ? [[0, -1], [1, -2], [2, -3], [3, -3], [4, -3], [1, -3], [0, -2], [2, 0], [3, -1]] : [[0, -1], [1, -1], [2, -1], [2, 0], [3, 0], [3, 1], [4, 1], [0, 1], [1, 2]]),
    leans: () => (as.up ? [[4, -1], [0, 1]] : [[4, 3]]),
    make() {
      const path = new Path().to(A[0], 0)
      const at = path.t
      path.in(B[0], rise, RIDE).to(4.5, rise)
      return { path, s: { in: at } }
    },
    draw(l, s) {
      const { g } = l
      const h = hand(l.pal)
      const a = Math.atan2(B[1] - A[1], B[0] - A[0])
      rail(l, h, as, [-0.5, 0], [A[0] - 0.28, 0])
      rail(l, h, as, [B[0] + 0.28, rise], [4.5, rise])
      if (as.line) {
        as.line(l, A, B)
        return cups(l, s.in, false)
      }
      // The low one has its foot in its own cell, clear of the track that passes under it.
      for (const [x, y] of [A, B]) post(g, h, as, 2, [x, y], [x, y + (y === Math.max(A[1], B[1]) ? 1.2 : 1.7)], 0.3)
      frame(g, A[0], A[1], a, () => {
        for (const y of [-0.2, 0.2]) line(g, h.ink, h.lw, [0, y], [L, y])
      })
      for (const [x, y] of [A, B]) {
        frame(g, x, y, (l.clock * L) / RIDE / -0.2, () => {
          disc(g, 0, 0, 0.22)
          solid(g, h, h.a)
          line(g, h.ink, h.lw, [-0.2, 0], [0.2, 0])
          line(g, h.ink, h.lw, [0, -0.2], [0, 0.2])
        })
      }
      // Every cup hangs in front of the masts, going and coming.
      cups(l, s.in, false)
    },
    over(l, s) {
      cups(l, s.in, true)
    },
  })
}

/* ------------------------------------------------------------------ the swing */

/** Over a gap on a swing: it comes back for the next while the last rolls on. */
export const swing = (hand: HandOf, as: As & { seat?(g: G, h: Hand, l: Live, a: number): void }): Contraption => {
  const P: Pt = [2, -2.3]
  const R = 2.3
  const A = 0.72
  return contraption<{ on: number }>({
    kind: 'swing',
    name: as.name,
    weight: as.weight,
    big: true,
    firm: true,
    on: ['RRRRRR'],
    clear: () => [...row(5, -1), ...row(3, -2, 1), ...row(3, -3, 1), ...(as.room ?? [])],
    leans: () => as.leans ?? [],
    make() {
      const x0 = P[0] - Math.sin(A) * R
      const y0 = P[1] + Math.cos(A) * R
      const path = new Path().to(-0.02, 0, 2).hop(x0, y0, 0.32, 0.12)
      const on = path.t
      path.along((f) => {
        const a = -A * Math.cos(f * Math.PI)
        return [P[0] + Math.sin(a) * R, P[1] + Math.cos(a) * R]
      }, 1, 20)
      path.hop(4.1, 0, 0.34, 0.2).to(4.5, 0)
      return { path, s: { on } }
    },
    draw(l, s) {
      const { g } = l
      const h = hand(l.pal)
      const f = l.since(s.on)
      const a = -A * Math.cos(f * Math.PI)
      rail(l, h, as, [-0.5, 0], [0.1, 0])
      rail(l, h, as, [3.9, 0], [4.5, 0])
      if (!as.hub) {
        for (const x of [-1, 1]) line(g, h.ink, h.lw * 2, [P[0] + x * 0.1, P[1]], [P[0] + x * 1.62, 0.44])
        line(g, h.ink, h.lw * 1.2, [P[0] - 1.05, -0.86], [P[0] + 1.05, -0.86])
        disc(g, ...P, 0.12)
        solid(g, h, h.a)
      } else as.hub(g, h, R, a, l)
      frame(g, P[0], P[1], -a, () => {
        if (as.seat) return as.seat(g, h, l, a)
        line(g, h.ink, h.lw, [0, 0], [-0.24, R + 0.2])
        line(g, h.ink, h.lw, [0, 0], [0.24, R + 0.2])
        round(g, -0.32, R + 0.2, 0.64, 0.09, 0.04)
        solid(g, h, h.b)
      })
    },
  })
}

/* ------------------------------------------------------------------ the belt */

/** A belt up a slope, with a bar on it for every ball to sit against. */
export const belt = (hand: HandOf, as: As): Contraption => {
  const A: Pt = [0.25, 0.02]
  const B: Pt = [3.2, -1]
  const a = Math.atan2(B[1] - A[1], B[0] - A[0])
  const L = Math.hypot(B[0] - A[0], B[1] - A[1])
  return contraption<{ in: number }>({
    kind: 'belt',
    name: as.name,
    weight: as.weight,
    firm: true,
    on: ['RRURRR'],
    clear: () => [[2, 0], [3, 0]],
    make() {
      const path = new Path().to(...A)
      const at = path.t
      path.in(...B, 3).to(3.5, -1)
      return { path, s: { in: at } }
    },
    draw(l, s) {
      const { g } = l
      const h = hand(l.pal)
      const step = (L / 3) * 2
      const go = (l.since(s.in) / 2) * step
      rail(l, h, as, [-0.5, 0], [0.36, 0])
      rail(l, h, as, [3.2, -1], [3.5, -1])
      for (const [x, y] of [[1.05, 0.45], [2.9, 0.45]] as const) {
        line(g, h.ink, h.lw * 1.5, [x, A[1] + (x - A[0]) * Math.tan(a) + 0.4], [x, y])
        line(g, h.ink, h.lw * 1.4, [x - 0.2, y], [x + 0.2, y])
      }
      frame(g, A[0], A[1], a, () => {
        // Keep the underside of the first roller inside the bottom row.
        const y = 0.33
        round(g, -0.12, y - 0.12, L + 0.24, 0.24, 0.12)
        solid(g, h, h.a, h.lw * 1.2)
        for (let i = 0; i <= 6; i++) {
          // Seven half-turns per bar, so the slot meets itself on the beat.
          frame(g, (i / 6) * L, y, (go / step) * 7 * Math.PI, () => {
            disc(g, 0, 0, 0.078)
            solid(g, h, h.pale, h.lw * 0.8)
            line(g, h.ink, h.lw * 0.8, [-0.065, 0], [0.065, 0])
          })
        }
        for (let i = -1; i < 9; i++) {
          const x = i * (step / 4) + (go % (step / 4))
          if (x < 0 || x > L) continue
          line(g, h.ink, h.lw * 1.2, [x, y - 0.12], [x, y - 0.18])
        }
        // The bars come up round the one end, and lie down round the other.
        for (let i = -1; i < 3; i++) {
          const x = i * step + go - 0.27
          const at = Math.max(0, Math.min(L, x))
          const turn = (x - at) / 0.12
          const high = 0.27 * (1 - ramp01(Math.abs(turn), 0.3, 1.6))
          if (high < 0.01) continue
          frame(g, at, y, turn, () => {
            round(g, -0.05, -0.1 - high, 0.09, high, 0.03)
            solid(g, h, h.b)
          })
        }
      })
    },
  })
}

/** Whether a thing is just now being touched: 1 at `at`, gone in `end` seconds. */
export const flash = (l: Live, at: number, end = 0.35): number => 1 - ramp01(l.since(at), 0, end)
