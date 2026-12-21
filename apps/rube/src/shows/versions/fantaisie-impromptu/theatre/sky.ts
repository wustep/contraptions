import type { Pt } from '../../../../parts'
import { BARREL, CORDS, GRID, STAGE, boltX } from './geo'
import { storm, turns } from './drive'
import { DAWN, GALE, NIGHT, tones, type Tones } from './look'
import { TAU, at as set, box, clamp, curve, disc, frame, glide, hash, lerp, line, mix, poly, ring, rgba, rod, seen, settle, smooth, wash, type Pen } from './pen'
import { CUE, NOTES, at, struck, tune } from './music'
import { KNOCKS } from './route'
import { STRUCK } from './ship'

/** The skies: three painted cloths on rollers, one behind another, and what is let down in front of them on cords. */

const TOP = STAGE.y0 - 0.3
const FOOT = -4.6
/** How far down each cloth is, 1 all the way: the storm's, struck at the Largo and let fall at the Presto; the night's behind it. */
export const stormCloth = (t: number): number => 1 - glide(t, CUE.largo + 0.15, CUE.song + 2.4) + (t > CUE.presto - 2 ? drop(t, STORM_AGAIN, 0.95) : 0) - (t > CUE.coda ? glide(t, at(124), at(130)) : 0)
const nightCloth = (t: number): number => 1 - glide(t, at(88), at(92))
/** The storm comes back on the second note of the Presto: the cloth is let go. */
export const STORM_AGAIN = struck(83, 0.25, 'R')
/** Let go at `t0`: it falls, and fetches up with a bounce. */
function drop(t: number, t0: number, T: number): number {
  const u = (t - t0) / T
  if (u <= 0) return 0
  return u < 1 ? u * u : 1 - 0.045 * Math.abs(Math.sin((u - 1) * 5)) * Math.exp(-(u - 1) * 3)
}

/** The stage's opening, and nothing outside it. */
export function onStage(b: Pen, fn: () => void): void {
  if (!seen(b, STAGE.x0, STAGE.y0, STAGE.x1, STAGE.y1)) return
  b.g.save()
  b.g.beginPath()
  b.g.rect(STAGE.x0 - 0.3, STAGE.y0 - 0.3, STAGE.x1 - STAGE.x0 + 0.6, STAGE.y1 - STAGE.y0 + 0.6)
  b.g.clip()
  fn()
  b.g.restore()
}

/** A cloth down as far as `f`, rolled up on its own batten: `painted` paints it hanging straight. */
function cloth(b: Pen, c: Tones, f: number, painted: () => void): void {
  if (f <= 0.001) return
  const y = lerp(TOP - 1.2, FOOT, f)
  b.g.save()
  b.g.beginPath()
  b.g.rect(STAGE.x0 - 1, TOP - 1, STAGE.x1 - STAGE.x0 + 2, y - TOP + 1)
  b.g.clip()
  painted()
  b.g.restore()
  if (f < 0.999) {
    // What is off the wall is on the roller.
    const r = 0.16 + 0.42 * Math.sqrt(1 - f)
    box(b, STAGE.x0 - 1, y - r, STAGE.x1 + 1, y + r, mix(c.cream, c.woodDark, 0.25), c.ink)
    line(b, STAGE.x0 - 1, y + r * 0.35, STAGE.x1 + 1, y + r * 0.35, mix(c.cream, c.ink, 0.5), 0.03)
    line(b, STAGE.x0 - 1, y - r * 0.4, STAGE.x1 + 1, y - r * 0.4, mix(c.cream, c.ink, 0.25), 0.03)
  }
}
/** Sheets of paper, each lower and laid over the last: `edge(i, x)` is where sheet `i` begins. */
function strata(b: Pen, papers: readonly string[], ink: string, edge: (i: number, x: number) => number, step = 0.8): void {
  box(b, STAGE.x0 - 1, TOP - 1, STAGE.x1 + 1, 0, papers[0])
  for (let i = 1; i < papers.length; i++) {
    const pts: Pt[] = []
    for (let x = STAGE.x0 - 1; x <= STAGE.x1 + 1; x += step) pts.push([x, edge(i, x)])
    curve(b, pts.map(([x, y]): Pt => [x, y - 0.09]), rgba(ink, 0.13), 0.3)
    poly(b, [...pts, [STAGE.x1 + 1, 0], [STAGE.x0 - 1, 0]], papers[i])
    curve(b, pts, mix(papers[i], '#FFFFFF', 0.16), 0.05)
  }
}

export function drawSkies(b: Pen, t: number): void {
  const c = tones(t)
  onStage(b, () => {
    if (t > at(86)) strata(b, DAWN.sky, DAWN.ink, (i, x) => -15.7 + i * 2.25 + 0.5 * Math.sin(x * 0.23 + i * 1.9) + 0.22 * Math.sin(x * 0.61 + i * 3.1))
    const n = nightCloth(t)
    if (t > CUE.largo - 1 && n > 0) cloth(b, c, n, () => {
      // Rings of paper round where the moon will hang: the deeper the farther.
      box(b, STAGE.x0 - 1, TOP - 1, STAGE.x1 + 1, 0, NIGHT.sky[0])
      const rs = [15.5, 11.4, 7.7, 4.4]
      rs.forEach((r, i) => {
        disc(b, 0.1, -12.62, r + 0.12, rgba('#0B1220', 0.2))
        disc(b, 0, -12.5, r, NIGHT.sky[i + 1], mix(NIGHT.sky[i + 1], '#FFFFFF', 0.1), 0.045)
      })
    })
  })
}

export function drawStormCloth(b: Pen, t: number): void {
  const f = stormCloth(t)
  if (f <= 0) return
  const c = tones(t)
  const wash1 = (i: number) => mix(GALE.sky[i], c.sky[i], 0.35)
  onStage(b, () => cloth(b, c, f, () => {
    // Long sheets of cloud driven aslant.
    strata(b, [0, 1, 2, 3, 4].map(wash1), GALE.ink, (i, x) => -17.6 + i * 2.75 - x * 0.085 + (0.75 + i * 0.08) * Math.sin(x * 0.27 + i * 2.2) + 0.28 * Math.sin(x * 0.66 + i))
  }))
}

/* ------------------------------------------------------------------ the bolts */

/** How far down bolt `i` is: struck down by the ball overhead, held a moment, and sprung back. */
export function boltAt(i: number, t: number): number {
  let d = 0
  for (const k of KNOCKS) {
    if (k.i !== i) continue
    const u = t - k.t
    if (u < 0 || u > 1.6) continue
    // A soft blow only lets its point down under the clouds.
    const far = k === STRUCK ? 1.12 : lerp(0.52, 1, smooth(k.hard, 0.45, 0.68))
    const down = clamp(u / 0.07)
    const up = glide(u, k === STRUCK ? 0.35 : 0.16, k === STRUCK ? 1.4 : 0.85)
    d = Math.max(d, far * (down * (2 - down) - 0.05 * Math.sin(clamp((u - 0.07) / 0.1) * Math.PI)) * (1 - up))
  }
  return d
}
/** A bolt, its point at the origin, cut from one sheet. Three patterns. */
const BOLTS: Pt[][] = [
  [[0, 0], [0.62, -2.5], [0.12, -2.35], [0.95, -4.7], [0.32, -4.5], [1.2, -7.4], [0.7, -7.2], [1.3, -10.5], [-0.1, -10.5], [-0.35, -6.9], [0.1, -7.05], [-0.62, -4.1], [-0.12, -4.3], [-0.55, -1.95], [-0.16, -2.1]],
  [[0, 0], [-0.6, -2.2], [-0.05, -2.05], [-1.0, -4.9], [-0.35, -4.72], [-0.95, -7.7], [-0.3, -7.5], [-0.8, -10.5], [0.75, -10.5], [0.72, -7.1], [0.28, -7.25], [0.62, -4.3], [0.2, -4.45], [0.5, -1.8], [0.14, -1.95]],
  [[0, 0], [0.5, -1.7], [0.06, -1.6], [0.85, -3.6], [0.2, -3.42], [0.5, -5.6], [-0.05, -5.45], [0.75, -8.2], [0.25, -8.1], [0.5, -10.5], [-0.85, -10.5], [-0.75, -7.7], [-0.32, -7.8], [-0.95, -5.05], [-0.42, -5.2], [-0.62, -3.0], [-0.2, -3.15], [-0.42, -1.4], [-0.12, -1.5]],
]
export function drawBolts(b: Pen, t: number): void {
  if (t < CUE.thunder - 1 || (t > CUE.largo && t < CUE.presto) || t > CUE.sun) return
  const c = tones(t)
  onStage(b, () => {
    for (let i = 0; i < CORDS; i++) {
      const d = boltAt(i, t)
      const x = boltX(i)
      const tip = lerp(STAGE.y0 - 0.6, -7.6 + 0.5 * hash(i, 5), d)
      if (d <= 0.02) continue
      // The end two hang by a corner, close to the frame, and are cut to lean in from it.
      const lean = i === 0 ? 1 : i === CORDS - 1 ? -1 : 0
      const shape = lean ? BOLTS[0].map(([px, py]): Pt => [lean * (px + 0.6), py]) : BOLTS[i % 3]
      line(b, x, STAGE.y0 - 1, x, tip - 10, mix(c.iron, c.ink, 0.4), 0.05)
      poly(b, shape.map(([px, py]): Pt => [x + px + 0.16, tip + py - 0.1]), rgba(c.ink, 0.22))
      poly(b, shape.map(([px, py]): Pt => [x + px, tip + py]), mix(c.brass, '#FFF3CF', 0.62), c.ink, 0.055)
      // A crease down it, so it is card.
      line(b, x + 0.1 + lean * 0.6, tip - 1.6, x + 0.25 + lean * 0.75, tip - 10, mix(c.brass, c.ink, 0.12), 0.035)
    }
  })
}

/* ------------------------------------------------------------------ the clouds */

interface Flat {
  x: number
  /** Where it hangs in the storm, and in the calm (out of sight unless it says). */
  y: number
  s: number
  back: boolean
  seed: number
  /** How late it goes up, and comes down again: they are not all on one winch. */
  late: number
}
const FLATS: Flat[] = [
  { x: -11.5, y: -13.6, s: 1.15, back: true, seed: 3, late: 0 },
  { x: 2.6, y: -14.7, s: 1.3, back: true, seed: 7, late: 0.5 },
  { x: 12.4, y: -13.9, s: 1.05, back: true, seed: 11, late: 1 },
  { x: -5.2, y: -15.9, s: 1.35, back: false, seed: 2, late: 1.5 },
  { x: 8.2, y: -16.2, s: 1.45, back: false, seed: 5, late: 2 },
  { x: -15.2, y: -16.0, s: 1.2, back: false, seed: 9, late: 2.5 },
]
/** A cloud's lobes: a row of discs, biggest in the middle, on a long rounded foot. */
function lobes(seed: number, s: number): [number, number, number][] {
  const n = 7
  const out: [number, number, number][] = []
  for (let i = 0; i < n; i++) {
    const f = (i / (n - 1)) * 2 - 1
    const r = s * (0.72 + 0.82 * (1 - f * f) + 0.34 * (hash(seed, i) - 0.5))
    out.push([f * 3.75 * s, -r * 0.42 - s * 0.72 * (1 - f * f) * (0.7 + 0.6 * hash(seed, i, 9)), r])
  }
  return out
}
/** All of a cloud's shape as one path, `grow` larger all round. */
function cloudPath(b: Pen, seed: number, s: number, grow = 0): void {
  const { g } = b
  g.beginPath()
  for (const [x, y, r] of lobes(seed, s)) {
    g.moveTo(x + r + grow, y)
    g.arc(x, y, r + grow, 0, TAU)
  }
  const w = 4.35 * s
  const h = 0.46 * s
  g.moveTo(-w + h, h + grow)
  g.arc(-w + h, 0, h + grow, Math.PI / 2, -Math.PI / 2)
  g.lineTo(w - h, -h - grow)
  g.arc(w - h, 0, h + grow, -Math.PI / 2, Math.PI / 2)
  g.closePath()
}
/** A scroll: a line wound in on itself, as a cutter turns a corner of cloud. */
function whorl(g: CanvasRenderingContext2D, x: number, y: number, r: number, flip: boolean): void {
  for (let i = 0; i <= 26; i++) {
    const f = i / 26
    const q = (flip ? -1 : 1) * (-0.35 + f * 7.4) + (flip ? 0 : Math.PI)
    const rr = r * (1 - 0.86 * f)
    const px = x + Math.cos(q) * rr
    const py = y + Math.sin(q) * rr
    if (i) g.lineTo(px, py)
    else g.moveTo(px, py)
  }
}
function drawFlats(b: Pen, t: number, back: boolean): void {
  const c = tones(t)
  const inStorm = (late: number) => {
    const first = 1 - glide(t, CUE.largo + late * 0.35, CUE.largo + 5 + late * 0.4)
    const again = glide(t, STORM_AGAIN + 0.1 + late * 0.22, STORM_AGAIN + 1.3 + late * 0.3) * (1 - glide(t, at(125) + late * 0.35, at(129) + late * 0.5))
    return first + again
  }
  onStage(b, () => {
    FLATS.forEach((f, i) => {
      if (f.back !== back) return
      const down = inStorm(f.late)
      if (down <= 0) return
      const s = storm(t)
      const x = f.x + 1.3 * Math.sin(turns(t) * 0.7 + i * 1.7) * s + 1.8 * (glide(t, CUE.wind, at(28)) - glide(t, CUE.flaps, CUE.largo))
      const y = lerp(-23, f.y, down) + 0.22 * Math.sin(turns(t) * 1.9 + i * 2.1) * s
      const paper = back ? c.cloudBack : c.cloud
      // Its cords.
      for (const dx of [-2.2 * f.s, 2.2 * f.s]) line(b, x + dx, y - 0.6, x + dx, -19, mix(c.ink, paper, 0.35), 0.035)
      set(b, x + 0.2, y - 0.2, 0, () => {
        cloudPath(b, f.seed, f.s)
        wash(b, rgba(c.ink, 0.17), null)
      })
      set(b, x, y, 0, () => {
        // Ink, and the paper on it: the lobes are one sheet.
        cloudPath(b, f.seed, f.s, 0.045)
        wash(b, mix(paper, c.ink, 0.6), null)
        cloudPath(b, f.seed, f.s)
        wash(b, paper, null)
        b.g.beginPath()
        lobes(f.seed, f.s).forEach(([lx, ly, r], k) => {
          if (k % 2 || r < 0.9 * f.s) whorl(b.g, lx, ly + r * 0.1, r * 0.66, k > 3)
        })
        wash(b, null, mix(paper, c.cream, 0.34), 0.05)
      })
    })
  })
}
export const drawCloudsBack = (b: Pen, t: number): void => drawFlats(b, t, true)
export const drawCloudsFront = (b: Pen, t: number): void => drawFlats(b, t, false)

/* ------------------------------------------------------------------ the rain */

/** The rain: an endless gauze between two rollers, printed with strokes, run round by the sixteen. */
export function drawRain(b: Pen, t: number): void {
  const down = (1 - glide(t, CUE.largo + 0.4, CUE.largo + 3.4)) + glide(t, STORM_AGAIN + 0.9, at(85, 2)) * (1 - glide(t, at(123), at(127)))
  if (down <= 0) return
  const c = tones(t)
  onStage(b, () => {
    const f = frame(b)
    const foot = lerp(-19.5, 0.4, down)
    const { g } = b
    g.beginPath()
    const run = turns(t) * 9.5
    const gap = 1.05
    const H = 4.2
    for (let i = Math.floor(Math.max(STAGE.x0 - 4, f.x0 - 5) / gap); i * gap < Math.min(STAGE.x1 + 2, f.x1 + 1); i++) {
      for (let j = -1; j < 6; j++) {
        const y = STAGE.y0 - H + ((((run + hash(i, 1) * H) % H) + H) % H) + j * H
        if (y > foot || y < f.y0 - 2 || y > f.y1 + 1) continue
        const L = 0.7 + 0.8 * hash(i, 7)
        const x = i * gap + (hash(i, 3) - 0.5) * 0.7 + (y + 9) * -0.16
        const e = Math.min(foot, y + L)
        g.moveTo(x, y)
        g.lineTo(x - 0.16 * (e - y), e)
      }
    }
    wash(b, null, rgba(c.foam, 0.42), 0.04)
    if (down < 0.999) {
      // Its lower roller, with what has been wound in.
      const r = 0.16 + 0.24 * Math.sqrt(1 - down)
      box(b, STAGE.x0 - 1, foot - r, STAGE.x1 + 1, foot + r, mix(c.foam, c.sea[1], 0.45), c.ink)
      line(b, STAGE.x0 - 1, foot + r * 0.35, STAGE.x1 + 1, foot + r * 0.35, mix(c.sea[2], c.ink, 0.3), 0.03)
    }
  })
}

/* ------------------------------------------------------------------ the stars */

export interface Star {
  /** Let down on this note, and drawn up on that. */
  t: number
  gone: number
  x: number
  y: number
  r: number
}
/** The song's second time, a star a note: across the stage as it goes along, as high as it goes high. Its last time takes them away again, note for note. */
export const STARS: readonly Star[] = (() => {
  const down = tune(51, 59)
  const back = tune(75, 83)
  // The call goes across on one side of the moon and the answer on the other: the tune itself leaves the gap.
  const half = at(55)
  const along = (t: number) => (t < half ? lerp(-14.1, -3.9, (t - down[0].t) / (struck(54, 2) - down[0].t)) : lerp(3.9, 14.1, (t - struck(55, 2.23)) / (down[down.length - 1].t - struck(55, 2.23))))
  const stars = down.map((n, i): Star => ({
    t: n.t,
    // The last two are not sung again: they go when the barrel comes round to them, on the left hand's nearest note.
    gone: back[i]?.t ?? nearest(at(75, round(n.t) * 32)),
    x: along(n.t),
    y: -10.9 - ((n.p - 67) / 14) * 5.7,
    r: 0.27 + 0.16 * clamp((n.e - n.t) / 1.4),
  }))
  // Quick notes come close together: each star is moved along till it hangs clear of the others, in the order they were sung.
  for (const [from, to, x0, x1] of [[0, stars.filter((s) => s.t < half).length, -14.1, -3.9], [stars.filter((s) => s.t < half).length, stars.length, 3.9, 14.1]] as const) {
    for (let pass = 0; pass < 400; pass++) for (let i = from; i < to; i++) {
      for (let j = i + 1; j < to; j++) {
        const [a, b] = [stars[i], stars[j]]
        const need = a.r + b.r + 0.2
        const dy = Math.abs(a.y - b.y)
        const gap = Math.max(j === i + 1 ? 0.36 : 0, dy < need ? Math.sqrt(need * need - dy * dy) : 0)
        const short = gap - (b.x - a.x)
        if (short <= 0) continue
        a.x = Math.max(x0, a.x - short / 2)
        b.x = Math.min(x1, b.x + short / 2)
      }
      // The ship's topsail is in front of one place, at the height of its foot.
      const s = stars[i]
      if (s.y > -12 && Math.abs(s.x + 9.5) < 1.6) s.x = -7.9
    }
  }
  return stars
})()

/** The note struck nearest to `t`. */
function nearest(t: number): number {
  return NOTES.reduce((a, n) => (Math.abs(n.t - t) < Math.abs(a - t) ? n.t : a), Infinity)
}
/** How far round the barrel a note of the song is: its eight bars are once round, by the shaft. */
function round(t: number): number {
  return (turns(t) - turns(CUE.stars)) / 8
}
/** The barrel's angle: once round for the eight bars, and round again to take them up. */
export const barrelA = (t: number): number => TAU * (clamp(round(t)) + clamp((turns(t) - turns(CUE.last)) / 8))

/** How far a star is let down, 0 to 1. */
function starDown(s: Star, t: number): number {
  const u = t - s.t
  if (u <= 0) return 0
  const down = 1 - Math.exp(-2.6 * u) * (1 + 2.6 * u)
  const up = glide(t, s.gone, s.gone + 1.5)
  return down * (1 - up)
}
export function starShape(x: number, y: number, r: number, a: number): Pt[] {
  const out: Pt[] = []
  for (let i = 0; i < 10; i++) {
    const q = a - Math.PI / 2 + (i * Math.PI) / 5
    const rr = i % 2 ? r * 0.42 : r
    out.push([x + Math.cos(q) * rr, y + Math.sin(q) * rr])
  }
  return out
}
export function drawStars(b: Pen, t: number): void {
  if (t < CUE.stars || t > CUE.presto + 1) return
  onStage(b, () => {
    for (const [i, s] of STARS.entries()) {
      const d = starDown(s, t)
      if (d <= 0) continue
      const y = lerp(-18.8, s.y, d)
      const sway = 0.1 * Math.sin((t - s.t) * 1.9 + i) * Math.exp(-(t - s.t) * 0.12) + ring(t, s.t, 0.05, 0.9, 0.8)
      const x = s.x + sway * d
      line(b, s.x, -18.4, x, y - s.r * 0.9, rgba(NIGHT.foam, 0.45), 0.022)
      poly(b, starShape(x + 0.07, y - 0.07, s.r, sway), rgba('#0B1220', 0.3))
      poly(b, starShape(x, y, s.r, sway), NIGHT.moon, mix(NIGHT.moon, NIGHT.ink, 0.45), 0.03)
    }
  })
}
/** Whether star `s`'s latch is over: tripped by its pin on the note that lets the star down, and back again on the one that takes it up. */
const tripped = (s: Star, t: number): number => settle(t, s.t, 4, 9) - settle(t, s.gone, 4, 9)
/** The barrel in the loft, dark, with a bright pin in it for each star. A pin comes down the face of it and gets to the latch below on its star's note. */
export function drawBarrel(b: Pen, t: number): void {
  const { y, r, x0, x1 } = BARREL
  if (!seen(b, x0 - 1.5, y - 1.2, x1 + 1.5, GRID.y1)) return
  const c = tones(t)
  const a = barrelA(t)
  for (const x of [x0 - 0.5, x1 + 0.5]) poly(b, [[x - 0.55, GRID.y0], [x - 0.2, y - 0.3], [x + 0.2, y - 0.3], [x + 0.55, GRID.y0]], c.woodDark, c.ink)
  rod(b, x0 - 0.8, y, x1 + 0.8, y, 0.2, c.iron, c.ink)
  // One line of pins, once round it as it goes along: the tune, wound on. Those going up the back show over the top.
  const pins = (front: boolean) => {
    for (const s of STARS) {
      const q = a - TAU * round(s.t) + Math.PI / 2
      if (Math.cos(q) > -0.05 !== front) continue
      disc(b, s.x, y + Math.sin(q) * (r + 0.05), 0.1, c.moon, c.ink, 0.04)
    }
  }
  pins(false)
  box(b, x0, y - r, x1, y + r, c.woodDark, c.ink)
  line(b, x0, y + r * 0.5, x1, y + r * 0.5, mix(c.woodDark, c.ink, 0.4), 0.04)
  for (const x of [x0, x1 - 0.3]) box(b, x, y - r - 0.12, x + 0.3, y + r + 0.12, c.wood, c.ink)
  pins(true)
  for (const s of STARS) {
    const over = tripped(s, t)
    if (t > s.t && t < s.gone + 1.5) line(b, s.x, GRID.y0 - 0.1, s.x, GRID.y1, rgba(c.cream, 0.8), 0.03)
    set(b, s.x, GRID.y0 - 0.1, lerp(-0.62, 0.62, over), () => rod(b, 0, 0, 0, -0.44, 0.1, over > 0.5 ? c.moon : c.iron, c.ink, 0.03))
  }
}
