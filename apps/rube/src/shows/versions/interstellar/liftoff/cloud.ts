import type p5 from 'p5'
import { mixHex } from '../../../../parts'
import { alpha, frame, hash, scenery, smooth } from './kit'

/**
 * The cloud deck the rocket goes through: the one seam between the farm and
 * the dark. It is drawn the same in both universes, over everything, the
 * rocket included (the farm sees its shaded underside, the dark its lit
 * tops), and at the moment the rocket is inside it the frame is cloud, one
 * flat white, in both. That is when the stage changes universe, so the
 * change of ink never shows.
 *
 * From below it is a deck of cumulus in three layers, one behind another,
 * each a run of puffs of every size, drifting slowly at its own pace, over a
 * base that hangs in soft shade. Only the outside of each layer is inked,
 * once, so the puffs read as one body. The rocket bores a hole in it, which
 * opens as the nose meets the base.
 *
 * From above, past the punch, there is no underside and no hole to see
 * through: it is a sea of cloud, row in front of row, the near ones lower,
 * larger and further into the shade, that the rocket comes up out of. It
 * heaves up round him as he goes, and once he is clear it falls away and the
 * Earth's edge comes up from behind it. The two are swapped while
 * the frame is white.
 */
export interface CloudState {
  /** The middle of the deck, in world cells. */
  deck: number
  /** Show time the rocket is inside it. */
  punch: number
  /** The rocket's base and lean, in world cells, and its length: its shadow in the cloud is drawn from this. */
  rocket: (t: number) => { base: [number, number]; lean: number }
  length: number
  /** Show time from which the deck is not drawn: nothing after it looks back down at it. */
  gone: number
}

export const WHITE = '#F1EDE3'
const DEPTH = 1.1
/** The deck's tones: lit tops, the body, the shade under it. */
const LIT = '#FBF8F1'
const BODY = '#ECE6DA'
const SHADE = '#D5CEC0'
const FAR = '#E2DCD0'

interface Layer {
  /** How far up (negative) or down its top sits from the deck's top, its puffs' size, its drift, its tone, and its seed. */
  dy: number
  size: number
  drift: number
  tone: string
  seed: number
  /** Its base, from the deck's middle. */
  base: number
}
/** Behind to in front: the far layer peeks over the top, the near one makes the base. */
const LAYERS: Layer[] = [
  { dy: -0.3, size: 1.25, drift: 0.035, tone: FAR, seed: 11, base: 0.35 },
  { dy: 0, size: 1.0, drift: 0.06, tone: BODY, seed: 23, base: 0.8 },
  { dy: 0.42, size: 0.8, drift: 0.1, tone: BODY, seed: 37, base: DEPTH },
]

/** The sea of cloud from above, back to front: how far down each row's top is, the size of its domes, its drift, its seed. */
const ROWS: { dy: number; size: number; drift: number; seed: number }[] = [
  { dy: -0.3, size: 1.2, drift: 0.035, seed: 11 },
  { dy: 0.2, size: 1.0, drift: 0.05, seed: 23 },
  { dy: 0.95, size: 1.2, drift: 0.07, seed: 37 },
  { dy: 1.95, size: 1.5, drift: 0.09, seed: 41 },
  { dy: 3.2, size: 1.9, drift: 0.12, seed: 53 },
  { dy: 4.8, size: 2.4, drift: 0.15, seed: 67 },
  { dy: 6.9, size: 3.0, drift: 0.19, seed: 79 },
]
type Tones = [light: string, body: string, shade: string]
/** The rows' tones, from the far ones in the sun, by the sky's own light, down into the dark of the near ones. */
const SUNLIT: Tones = [LIT, BODY, '#DAD6CF']
const SKYLIT: Tones = ['#DCE2EE', '#B4C0DA', '#94A3C6']
const DUSK: Tones = ['#8094C2', '#50659A', '#384B7C']
const tonesAt = (q: number): Tones => {
  const [a, b, u] = q < 0.5 ? [SUNLIT, SKYLIT, q * 2] : [SKYLIT, DUSK, q * 2 - 1]
  return [mixHex(a[0], b[0], u), mixHex(a[1], b[1], u), mixHex(a[2], b[2], u)]
}

interface Dome {
  x: number
  y: number
  r: number
}
/** A row's domes between `x0` and `x1`: a few big ones and smaller between, jittered, breathing a little. */
function domes(row: { size: number; drift: number; seed: number }, top: number, x0: number, x1: number, t: number): Dome[] {
  const step = 0.62 * row.size
  const out: Dome[] = []
  const i1 = Math.ceil((x1 - t * row.drift) / step) + 1
  for (let i = Math.floor((x0 - t * row.drift) / step) - 1; i <= i1; i++) {
    const big = hash(i, row.seed, 4) > 0.72
    const r = row.size * (big ? 0.62 + 0.2 * hash(i, row.seed) : 0.34 + 0.24 * hash(i, row.seed) ** 1.4) * (1 + 0.035 * Math.sin(t * 0.45 + i * 1.7))
    const x = i * step + t * row.drift + (hash(i, row.seed, 2) - 0.5) * step * 0.7
    out.push({ x, y: top + r * 0.9 + (hash(i, row.seed, 3) - 0.5) * 0.14, r })
  }
  return out
}

/**
 * Domes in three flat tones, the light from up on the left: light along the outside of the lot, the body, and the shade low
 * down, which runs together from one dome into the next (smaller, it was a dark disc in the middle of each).
 */
function billows(p: p5, k: number, all: Dome[], [light, body, shade]: Tones): void {
  p.noStroke()
  p.fill(light)
  for (const q of all) p.circle(q.x * k, q.y * k, 2 * q.r * k)
  p.fill(body)
  for (const q of all) p.circle((q.x + 0.05 * q.r) * k, (q.y + 0.13 * q.r) * k, 2 * q.r * 0.88 * k)
  p.fill(shade)
  for (const q of all) {
    p.circle((q.x + 0.08 * q.r) * k, (q.y + 0.72 * q.r) * k, 2 * q.r * 0.9 * k)
    // (And wider under that, or a splinter of light is left low down where two domes meet.)
    p.circle(q.x * k, (q.y + 1.1 * q.r) * k, 2 * q.r * 1.15 * k)
  }
}

/** The deck from above (see the top of this file). */
function seaOfCloud(p: p5, s: CloudState, k: number, t: number): void {
  const f = frame(p, k)
  const ctx = p.drawingContext as CanvasRenderingContext2D
  const { nose, clear } = passage(s)
  const { base, lean } = s.rocket(Math.min(t, clear))
  // Once he is clear of it, it falls away under him, faster and faster, and the Earth is there: a tall frame, which sees a
  // long way down, had cloud where the Earth is for the whole of the docking.
  const top = s.deck - DEPTH + 3 * Math.max(0, t - clear - 0.05) ** 2
  if (top - 2 > f.y1) return
  const hx = base[0] + Math.tan(lean) * (base[1] - top)
  const x0 = f.x0 - 1.5
  const x1 = f.x1 + 1.5
  // The heave round him: up as he comes through, and slowly down again once he is clear.
  const heave = smooth(t, nose + 0.2, s.punch + 0.35) * (1 - 0.85 * smooth(t, clear + 0.1, clear + 3))
  const climb = Math.max(0, top - f.cy)
  ROWS.forEach((row, n) => {
    // The nearer rows drop away quicker as the camera climbs.
    const y = top + row.dy + climb * 0.035 * n
    if (y - row.size > f.y1) return
    const q = n / (ROWS.length - 1)
    const tones = tonesAt(q)
    // Behind the first row he comes up through a gap, and in front of it the cloud stands up either side of him.
    const all = domes(row, y, x0, x1, t).filter((d) => n > 0 || Math.abs(d.x - hx) > 0.5 + d.r)
    if (n === 1) {
      for (const side of [-1, 1]) {
        for (let j = 0; j < 4; j++) {
          const r = (0.62 - 0.09 * j) * (0.85 + 0.3 * hash(j, side > 0 ? 71 : 72))
          all.push({ x: hx + side * (0.72 + 0.62 * j), y: y + r * 0.9 + 0.35 - heave * (0.95 - 0.24 * j), r })
        }
      }
    }
    // (From behind the smallest domes' tops, so nothing shows between them.)
    const foot = y + 0.5 * row.size
    ctx.fillStyle = tones[2]
    const under = y + 2.2 * row.size
    ctx.fillRect(x0 * k, foot * k, (x1 - x0) * k, (under - foot) * k)
    billows(p, k, all, tones)
    if (n < ROWS.length - 1) return
    // Under the nearest row it is all shade, down to the bottom of a tall frame, and thinning away under that in one that
    // sees the whole of space (Overview), where its foot was a ruled line across the night.
    const g = ctx.createLinearGradient(0, (top + 22) * k, 0, (top + 30) * k)
    g.addColorStop(0, tones[2])
    g.addColorStop(1, alpha(p, tones[2], 0).toString())
    ctx.fillStyle = g
    const from = y + 1.3 * row.size
    ctx.fillRect(x0 * k, from * k, (x1 - x0) * k, (Math.min(f.y1 + 0.5, top + 30) - from) * k)
  })
}

/** When the rocket's nose meets the deck's base, and when its base clears the top: found once, from its flight. */
let timesFor: { nose: number; clear: number; key: string } | null = null
function passage(s: CloudState): { nose: number; clear: number } {
  const key = `${s.deck}|${s.punch}|${s.length}`
  if (timesFor && timesFor.key === key) return timesFor
  let nose = s.punch - 0.4
  let clear = s.punch + 0.6
  for (let t = s.punch - 4; t < s.punch; t += 0.01) {
    const { base, lean } = s.rocket(t)
    if (base[1] - Math.cos(lean) * s.length <= s.deck + DEPTH) {
      nose = t
      break
    }
  }
  for (let t = s.punch; t < s.punch + 4; t += 0.01) {
    if (s.rocket(t).base[1] <= s.deck - DEPTH) {
      clear = t
      break
    }
  }
  timesFor = { nose, clear, key }
  return timesFor
}

export const cloud = scenery<CloudState>({
  name: 'cloud',
  draw: () => {},
  over: (p: p5, s, c) => {
    const { k, t, ink, weight } = c
    // Once the whip to Miller has gone (s.gone) nothing looks back down at the deck: it stops being drawn, so the
    // whole dark (Overview's view of it) has no white bar laid across Miller, Gargantua and the tesseract.
    if (t >= s.gone) return
    const f = frame(p, k)
    const X = (x: number) => x * k
    const near = f.y1 > s.deck - DEPTH - 1.5 && f.y0 < s.deck + DEPTH + 1
    if (t >= s.punch) seaOfCloud(p, s, k, t)
    else if (near) {
      // The hole the rocket bores: where, and how wide.
      const { nose } = passage(s)
      const at = s.rocket(Math.max(t, nose))
      // The hole runs along the rocket's axis, so it leans as the rocket does: its middle at a height y.
      const slope = Math.max(-1.5, Math.min(1.5, Math.tan(at.lean)))
      const hx0 = at.base[0] + slope * (at.base[1] - s.deck)
      const hxAt = (y: number) => hx0 + slope * (s.deck - y)
      const open = smooth(t, nose - 0.05, nose + 0.3)
      const hw = 0.72 * open
      const x0 = Math.floor(f.x0) - 2
      const x1 = Math.ceil(f.x1) + 2
      const top = s.deck - DEPTH
      const ctx = p.drawingContext as CanvasRenderingContext2D
      const quad = (pts: [number, number][]) => {
        p.beginShape()
        for (const [x, y] of pts) p.vertex(X(x), X(y))
        p.endShape(p.CLOSE)
      }
      for (const L of LAYERS) {
        // The puffs along its top, none inside the hole.
        const puffs = domes(L, top + L.dy, x0, x1, t).filter((d) => Math.abs(d.x - hxAt(d.y)) >= hw + d.r * 0.4)
        const baseY = s.deck + L.base
        const bodyTop = top + L.dy + 0.45 * L.size
        // The hole's walls are cloud too: billows of every size down each side of it, bulging a little into it.
        const rims: Dome[] = []
        if (hw > 0.02) {
          for (const side of [-1, 1]) {
            let y = bodyTop
            for (let j = 0; j < 12; j++) {
              const r = L.size * (0.26 + 0.34 * hash(j, L.seed, side > 0 ? 5 : 6))
              y += r * (j === 0 ? 0.3 : 0.8)
              if (y > baseY - r * 0.5) break
              const x = hxAt(y) + side * (hw + r * (0.45 + 0.3 * hash(j, L.seed, 7)))
              rims.push({ x, y, r })
              y += r * 0.8
            }
          }
        }
        const all = puffs.concat(rims)
        // The body: one flat-bottomed band, or two either side of the hole, their inner edges leaning with it.
        const pieces: [number, number][][] = hw > 0.02
          ? [
              [[x0, bodyTop], [hxAt(bodyTop) - hw, bodyTop], [hxAt(baseY) - hw, baseY], [x0, baseY]],
              [[hxAt(bodyTop) + hw, bodyTop], [x1, bodyTop], [x1, baseY], [hxAt(baseY) + hw, baseY]],
            ]
          : [[[x0, bodyTop], [x1, bodyTop], [x1, baseY], [x0, baseY]]]
        const shape = (grow: number) => {
          for (const q of pieces) {
            const cx = q.reduce((a, v) => a + v[0], 0) / q.length
            const cy = q.reduce((a, v) => a + v[1], 0) / q.length
            quad(q.map(([x, y]) => [x + Math.sign(x - cx) * grow, y + Math.sign(y - cy) * grow]))
          }
          for (const q of all) p.circle(X(q.x), X(q.y), X(2 * (q.r + grow)))
        }
        // The outline, once, round the whole layer: everything drawn a hair bigger in ink, then the light along the
        // outside of it, and the body.
        p.noStroke()
        p.fill(alpha(p, ink, L === LAYERS[0] ? 0.26 : 0.42))
        shape(Math.max(0.012, (weight * 0.7) / k))
        p.fill(L === LAYERS[0] ? mixHex(LIT, L.tone, 0.4) : LIT)
        shape(0)
        p.fill(L.tone)
        for (const q of pieces) quad(q.map(([x, y], n) => [x, y + (n < 2 ? 0.1 * L.size : 0)]))
        for (const q of all) p.circle(X(q.x + q.r * 0.05), X(q.y + q.r * 0.13), X(2 * q.r * 0.88))
        ctx.save()
        const sy = baseY - 0.55 * L.size
        const g = ctx.createLinearGradient(0, X(sy), 0, X(baseY))
        g.addColorStop(0, 'rgba(213, 206, 192, 0)')
        g.addColorStop(1, `rgba(${parseInt(SHADE.slice(1, 3), 16)}, ${parseInt(SHADE.slice(3, 5), 16)}, ${parseInt(SHADE.slice(5, 7), 16)}, 0.9)`)
        ctx.fillStyle = g
        const bands: [number, number][][] = hw > 0.02
          ? [
              [[x0, sy], [hxAt(sy) - hw, sy], [hxAt(baseY) - hw, baseY], [x0, baseY]],
              [[hxAt(sy) + hw, sy], [x1, sy], [x1, baseY], [hxAt(baseY) + hw, baseY]],
            ]
          : [[[x0, sy], [x1, sy], [x1, baseY], [x0, baseY]]]
        for (const q of bands) {
          ctx.beginPath()
          q.forEach(([x, y], n) => (n ? ctx.lineTo(X(x), X(y)) : ctx.moveTo(X(x), X(y))))
          ctx.closePath()
          ctx.fill()
        }
        ctx.restore()
      }
      // The deck's base is not a ruled line: it hangs in soft scallops of shade, uninked,
      // over a little haze that thins down into the dust. Its flat inked base had hung over the countdown as a white
      // bar, plainest in a tall frame, which sees the deck for the whole countdown.
      {
        const by = s.deck + DEPTH
        const g = ctx.createLinearGradient(0, X(by), 0, X(by + 0.9))
        g.addColorStop(0, 'rgba(213, 206, 192, 0.35)')
        g.addColorStop(1, 'rgba(213, 206, 192, 0)')
        ctx.fillStyle = g
        const gaps: [number, number][] = hw > 0.02 ? [[x0, hxAt(by) - hw], [hxAt(by) + hw, x1]] : [[x0, x1]]
        for (const [a, b] of gaps) if (b > a) ctx.fillRect(X(a), X(by), X(b - a), X(0.9))
        p.noStroke()
        const step = 0.62
        const drift = LAYERS[2].drift
        const under = mixHex(SHADE, BODY, 0.45)
        for (let i = Math.floor((x0 - t * drift) / step) - 1; i <= Math.ceil((x1 - t * drift) / step) + 1; i++) {
          const r = 0.3 + 0.45 * hash(i, 91) ** 1.5
          const x = i * step + t * drift + (hash(i, 92) - 0.5) * step * 0.8
          if (Math.abs(x - hxAt(by)) < hw + r) continue
          // Each hangs a little under the base, the big ones no further than the small: a gentle lumpiness, not beads.
          const y = by - r + 0.1 + 0.08 * hash(i, 93)
          p.fill(under)
          p.circle(X(x), X(y), X(2 * r))
        }
        ctx.fillStyle = under
        for (const [a, b] of gaps) if (b > a) ctx.fillRect(X(a), X(by - 0.15), X(b - a), X(0.23))
      }
      // Thin wisps, drifting ahead of the deck along its top. (Along its base they were dashes under the scallops.)
      p.noStroke()
      for (let i = 0; i < 6; i++) {
        if (hash(i, 83) <= 0.5) continue
        const wx = x0 + ((hash(i, 81) * (x1 - x0) + t * (0.12 + 0.05 * hash(i, 82))) % (x1 - x0))
        const wy = top - 0.15 + (hash(i, 84) - 0.5) * 0.2
        p.fill(alpha(p, WHITE, 0.45))
        p.ellipse(X(wx), X(wy), X(0.9 + hash(i, 85) * 0.8), X(0.07))
      }
    }
    // Inside it: the frame is cloud for a moment (full only for an instant, which is when the stage changes
    // universe), with the rocket's shadow going up through it, drawn the same in both universes so nothing jumps.
    const d = t - s.punch
    const white = d < 0 ? 1 - smooth(-d, 0.025, 0.26) : 1 - smooth(d, 0.025, 0.34)
    if (white > 0) {
      p.push()
      p.noStroke()
      p.fill(alpha(p, WHITE, white))
      p.rect(X(f.cx), X(f.cy), X(f.x1 - f.x0 + 2), X(f.y1 - f.y0 + 2))
      const { base, lean } = s.rocket(t)
      const ux = Math.sin(lean)
      const uy = -Math.cos(lean)
      // His own outline, foot to nose: the stages, the wider fairing, and its point.
      const at = (across: number, up: number): [number, number] => [X(base[0] + ux * up - uy * across), X(base[1] + uy * up + ux * across)]
      p.fill(alpha(p, '#8E8A80', 0.42 * white))
      p.beginShape()
      const side: [number, number][] = [[0.37, 0.3], [0.37, 4.4], [0.3, 4.4], [0.3, 6.3], [0.47, 6.6], [0.47, 7.6], [0.42, 7.9], [0.28, 8.25], [0.1, 8.5], [0, s.length]]
      for (const [w, h] of side) p.vertex(...at(-w, h))
      for (const [w, h] of [...side].reverse()) p.vertex(...at(w, h))
      p.endShape(p.CLOSE)
      p.pop()
    }
  },
})
