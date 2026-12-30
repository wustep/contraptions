import { BEAT, H, W } from '../atlas'
import { BALL, contraption, corners, ctxOf, disc, ends, even as along, exitOf, flat, frame, kick, line, makeCanvas, paint, Path, poly, ramp01, rect, rim, row, runOf, smooth, TAU, V, type G, type Pal, type Pt, type Realm, type Run } from '../kit'
import { theWell } from '../great/second'
import { mixHex } from '../../parts'

/**
 * A chequerboard, and nothing else at all: the track is the board bulging, and a ball is a place where it looks closer.
 * Everything here is flat.
 */

const SQ = 0.25
const even = (x: number, y: number): number => (Math.floor(x / SQ) + Math.floor(y / SQ)) & 1
const HX = [1, 0, -1, 0]
const HY = [0, 1, 0, -1]
const TUBE = 0.34
/** The side of a block, three rows of which make a cell. */
const BLOCK = 2 / 9

type Cell = Run['cells'][number]
/** Which square of the board is seen at a point of a cell a tube goes through, and how the light lies there. */
function tube(c: Cell, x: number, y: number): [number, number, number] | null {
  let nx: number
  let ny: number
  let d: number
  if (c.in === c.out || c.half) {
    nx = Math.abs(HY[c.in])
    ny = Math.abs(HX[c.in])
    d = (x - c.x) * nx + (y - c.y) * ny
    if (c.half) {
      const along = (x - c.x) * HX[c.in] + (y - c.y) * HY[c.in]
      if (c.half === 'in' ? along > 0 : along < 0) return null
    }
  } else {
    const cx = c.x - HX[c.in] / 2 + HX[c.out] / 2
    const cy = c.y - HY[c.in] / 2 + HY[c.out] / 2
    const r = Math.hypot(x - cx, y - cy)
    d = r - 0.5
    nx = (x - cx) / (r || 1)
    ny = (y - cy) / (r || 1)
  }
  if (Math.abs(d) >= TUBE) return null
  const u = (Math.asin(d / TUBE) * 2 * TUBE) / Math.PI
  return [x + nx * (u - d), y + ny * (u - d), d / TUBE]
}
/** The same of the end of one, where it stops at a machine: it is closed off round. */
function tip([ex, ey]: Pt, x: number, y: number): [number, number, number] | null {
  const [dx, dy] = [x - ex, y - ey]
  const r = Math.hypot(dx, dy)
  if (r >= TUBE) return null
  const m = (Math.asin(r / TUBE) * 2 * TUBE) / Math.PI / (r || 1)
  return [ex + dx * m, ey + dy * m, r / TUBE]
}

/** A run of the board let into the floor for a machine to stand on. */
function plate(g: G, pal: Pal, x: number, y: number, w: number, h: number, dark = false): void {
  rect(g, x, y, w, h, dark ? pal.black : pal.white)
}

/* ------------------------------------------------------------------ what cannot be */

/** One face of a beam, how far it is from the middle to the inside of the frame in faces, and where the middle is. */
const FACE = 0.31
const NEAR = 1.2
const MID: Pt = [2, -FACE * (NEAR + 1)]
/** The point that is so many faces out towards each of two sides: 0 is the foot, 1 the right side, 2 the left. */
function facing(i: number, a: number, j: number, b: number): Pt {
  const u = [0, 0, 0]
  u[i % 3] = a
  u[j % 3] = b
  u[3 - (i % 3) - (j % 3)] = -a - b
  const k = (2 * FACE) / 3
  const r = Math.sqrt(3) / 2
  return [MID[0] + k * r * (u[1] - u[2]), MID[1] + k * (u[0] - (u[1] + u[2]) / 2)]
}
const LOOP: Pt[] = (() => {
  const c = [facing(0, NEAR + 1, 2, NEAR + 1), facing(1, NEAR + 1, 2, NEAR + 1), facing(0, NEAR + 1, 1, NEAR + 1)]
  const on = (a: Pt, b: Pt, f: number): Pt => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
  const side = (a: Pt, b: Pt): Pt[] => [0.06, 0.2, 0.4, 0.6, 0.8, 0.94].map((f) => on(a, b, f))
  const [left, top, right] = c
  return [left, ...side(left, top).slice(1), ...side(top, right), ...side(right, left), ...side(left, top), ...side(top, right).slice(0, 5), right]
})()
/** How long it takes over that. */
const ROUND = 4.1433712
/** Up one side, down the next, and along the third, which turns out to be where it was. */
const tribar = contraption<null>({
  name: 'the frame that is not there',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2)],
  make() {
    const p = new Path().to(...LOOP[0])
    p.along(along(LOOP), ROUND, 150)
    p.to(4.5, 0)
    return { path: p, s: null }
  },
  draw(l) {
    const { g, pal } = l
    bars(g, pal, 5)
    rect(g, 0.16, -2.5, 3.68, 3, pal.white, pal.black, 0.04)
    // Three faces that each go round a corner, and so do not.
    for (let i = 0; i < 3; i++) {
      const [a, b, c] = [i, i + 1, i + 2]
      const face: Pt[] = [facing(a, NEAR + 2, c, NEAR + 1), facing(a, NEAR + 2, b, NEAR + 1), facing(b, NEAR + 1, c, NEAR), facing(b, NEAR, c, NEAR), facing(b, NEAR, a, NEAR + 1), facing(c, NEAR + 2, a, NEAR + 1)]
      poly(g, face)
      paint(g, i === 1 ? pal.black : pal.white)
      if (i === 2) {
        // The one between is lines, and they are going somewhere.
        g.save()
        g.clip()
        g.lineCap = 'butt'
        const s = (l.clock * 0.16) % 0.16
        for (let x = -3; x < 3; x += 0.16) line(g, pal.black, 0.08, [x + s + 0.4, -2.6], [x + s + 2.2, 0.52])
        g.restore()
      }
      poly(g, face)
      paint(g, null, pal.black, 0.045)
    }
  },
})

/* ------------------------------------------------------------------ a wall, on the level */

/** Along the first shelf, off the end of it, back along the second, off the end of that, and out along the third. */
const SHELF = 0.045
/** A run of the board that has come loose. Every shelf on it is level; the ball goes by how it looks. */
const cafe = contraption<{ on: number[]; off: number[] }>({
  name: 'the café wall',
  big: true,
  firm: true,
  on: ['RRDDRR'],
  clear: () => [[2, 0], [0, 1], [2, 1], [0, 2]],
  make() {
    const p = new Path().to(-0.3, SHELF)
    const on = [p.t]
    const off: number[] = []
    const fall = (d: 1 | -1) => {
      const [x, y] = [p.x, p.y]
      off.push(p.t)
      p.along((f) => [x + d * 0.24 * f, y + f * f], 0.42, 12)
      on.push(p.t)
      p.hop(p.x, p.y, 0.16, 0.05)
    }
    p.along((f) => [-0.3 + 2.28 * (0.65 + 0.35 * f) * f, SHELF], 1, 16)
    fall(1)
    p.in(0.02, 1 + SHELF, 1.22, 'in')
    fall(-1)
    const x = p.x
    p.along((f) => [x + (2.5 - x) * (smooth(f) + f * f) / 2, 2 + SHELF * (1 - f)], 1.4, 20)
    off.push(p.t)
    return { path: p, s: { on, off } }
  },
  draw(l, s) {
    const { g, pal } = l
    const grey = mixHex(pal.black, pal.white, 0.5)
    g.save()
    g.beginPath()
    g.rect(-0.5, -0.5, 3, 3)
    g.clip()
    rect(g, -0.5, -0.5, 3, 3, pal.white)
    g.fillStyle = pal.black
    for (let band = 0; band < 3; band++) {
      // The rows slide until the lines between them look as if they went downhill, and when nobody is looking they slide
      // back. It is a row half a square behind the one above that does it: a line leans the other way from its squares.
      const d = band % 2 ? -1 : 1
      const stay = s.off[band] - s.on[band]
      const lean = Math.max(smooth(ramp01(-l.until(s.on[band]), -0.42, -0.04)), l.since(s.on[band]) < stay ? 1 : 1 - smooth(ramp01(l.since(s.on[band]) - stay, 0.02, 0.4)))
      for (let j = 0; j < 4; j++) {
        const x0 = ((((j * SQ * (1 + (d * lean) / 2)) % (SQ * 2)) + SQ * 2) % (SQ * 2)) - SQ * 2 - 0.5
        for (let x = x0; x < 2.5; x += SQ * 2) g.fillRect(x, -0.5 + band + j * SQ, SQ, SQ)
      }
    }
    for (let i = 1; i < 12; i++) rect(g, -0.5, -0.5 + i * SQ - 0.0125, 3, 0.025, grey)
    g.restore()
    // The three that are shelves.
    for (const [i, [a, b]] of [[-0.5, 1.87], [0.13, 2.5], [-0.5, 2.5]].entries()) rect(g, a, i + SQ - 0.022, b - a, 0.044, grey, pal.black, 0.012)
    // Mounted, like everything else here that is not the board.
    rect(g, -0.45, -0.45, 2.9, 2.9, null, pal.white, 0.1)
    rect(g, -0.4, -0.4, 2.8, 2.8, null, pal.black, 0.03)
    rect(g, -0.5, -0.5, 3, 3, null, pal.black, 0.03)
  },
})

/** How far apart the lines are that are standing still; and what is seen between them and the others: how fast it goes, how far apart they come, and how far back its corners are. */
const PITCH = 0.086
const FRINGE = { v: 1.5, w: 1.5, bend: 1.3 }

export const op: Realm = {
  id: 'op',
  school: 'Emulsion on board. Keep your eyes moving',
  names: [['Movement in', 'Blaze', 'Untitled Swell', 'Afterimage of'], ['Squares', 'Three', 'With No Floor', 'Something Round', 'Four Corners', 'Black, Also White']],
  pals: [
    { ground: '#ffffff', ink: '#0c0c0d', black: '#0c0c0d', white: '#fbfbf8', deep: '#0c0c0d', glow: '#fbfbf8' },
    { ground: '#f3e6cf', ink: '#1a100c', black: '#1a100c', white: '#f5e9d3', deep: '#d8432a', glow: '#f5e9d3' },
    { ground: '#ffd9cf', ink: '#8f1626', black: '#a01b2b', white: '#ffe3da', deep: '#8f1626', glow: '#ffe3da' },
  ],
  ring: { fill: '#fbfbf8', ink: '#0c0c0d', lw: 0.05, bead: '#0c0c0d', n: 18 },
  // The one thing here that keeps still: flat, in a clear white ring, so nothing behind it can get at its edge.
  ball(g, b, pal) {
    const q = b.r / BALL
    rim(g, b, pal.white, 0.052 * q, 0.022 * q)
    rim(g, b, pal.black, 0.012 * q, 0.05 * q)
    flat(g, b)
  },
  ground(g, pal, rng, { free, runs, scale, sight = { x0: 0, y0: 0, x1: W, y1: H } }) {
    const k = Math.min(200, scale)
    const w = Math.round(W * k)
    const h = Math.round(H * k)
    // It is made a pixel at a time, so only of what is to be seen, and a little round it.
    const [l0, t0] = [Math.max(0, Math.floor((sight.x0 / W) * w) - 2), Math.max(0, Math.floor((sight.y0 / H) * h) - 2)]
    const [r0, b0] = [Math.min(w, Math.ceil((sight.x1 / W) * w) + 2), Math.min(h, Math.ceil((sight.y1 / H) * h) + 2)]
    const c = makeCanvas(r0 - l0, b0 - t0)
    const s = ctxOf(c)
    const img = s.createImageData(r0 - l0, b0 - t0)
    const { data } = img
    const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
    const black = rgb(pal.black)
    const white = rgb(pal.white)
    const cells: Cell[][] = Array.from({ length: W * H }, () => [])
    for (const r of runs) for (const q of r.cells) if (q.x >= 0 && q.x < W && q.y >= 0 && q.y < H) cells[q.y * W + q.x].push(q)
    // An end is in the machine's own cell, and most of them cover it up.
    const tips: Pt[][] = cells.map(() => [])
    for (const r of runs) ends(r, (x, y, a) => tips[Math.round(y + Math.sin(a) / 2) * W + Math.round(x + Math.cos(a) / 2)]?.push([x, y]))
    // Swellings wherever there is room for one, the largest first.
    const open = Array.from({ length: W * H }, (_, i) => free(i % W, Math.floor(i / W)))
    const hills: { x: number; y: number; r: number; up: number }[] = []
    for (const size of [4, 3, 2]) for (const i of rng.shuffle(Array.from({ length: W * H }, (_, j) => j))) {
      const x = i % W
      const y = Math.floor(i / W)
      if (x + size > W || y + size > H || hills.length > 5) continue
      let ok = true
      for (let b = 0; b < size && ok; b++) for (let a = 0; a < size && ok; a++) ok = open[(y + b) * W + x + a]
      if (!ok) continue
      for (let b = 0; b < size; b++) for (let a = 0; a < size; a++) open[(y + b) * W + x + a] = false
      const [cx, cy] = [x + size / 2, y + size / 2]
      const up = rng.bool(0.72) ? 1 : -1
      // The nearest to it goes the other way: two the same are one picture twice.
      const [near] = [...hills].sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy))
      hills.push({ x: cx, y: cy, r: size / 2 - 0.04, up: near ? -near.up : up })
    }
    const aa = 2
    for (let py = t0; py < b0; py++) for (let px = l0; px < r0; px++) {
      let sum = 0
      let shade = 0
      for (let i = 0; i < aa * aa; i++) {
        let x = (px + (0.5 + (i % aa)) / aa) / k
        let y = (py + (0.5 + Math.floor(i / aa)) / aa) / k
        let got: [number, number, number] | null = null
        const at = Math.floor(y) * W + Math.floor(x)
        for (const q of cells[at] ?? []) got = tube(q, x - 0.5, y - 0.5) ?? got
        for (const q of tips[at] ?? []) got = tip(q, x - 0.5, y - 0.5) ?? got
        if (got) {
          x = got[0] + 0.5
          y = got[1] + 0.5
          shade -= (Math.abs(got[2]) ** 3) * 0.34
        } else for (const q of hills) {
          const dx = x - q.x
          const dy = y - q.y
          const d = Math.sqrt(dx * dx + dy * dy) / q.r
          if (d >= 1) continue
          const m = q.up > 0 ? (Math.asin(d) * 2) / Math.PI / (d || 1) : d ** 0.55 / (d || 1)
          x = q.x + dx * (d ? m : 1)
          y = q.y + dy * (d ? m : 1)
          break
        }
        sum += even(x, y)
      }
      const f = sum / (aa * aa)
      const l = 1 + shade / (aa * aa)
      const o = ((py - t0) * (r0 - l0) + px - l0) * 4
      for (let i = 0; i < 3; i++) data[o + i] = (white[i] * (1 - f) + black[i] * f) * l
      data[o + 3] = 255
    }
    s.putImageData(img, 0, 0)
    g.drawImage(c as CanvasImageSource, (l0 / w) * W, (t0 / h) * H, ((r0 - l0) / w) * W, ((b0 - t0) / h) * H)
  },
  track() {},
  kit: [
    contraption<{ in: number; dark: number; out: number }>({
      name: 'the tunnel',
      big: true,
      firm: true,
      on: ['RRRRRR'],
      clear: () => [...row(3, -1, 1), ...row(3, 1, 1)],
      make() {
        const R = 1.42
        const p = new Path().to(2 - R, 0)
        const at = p.t
        // Over the rim no faster than it came along the bars, down it goes, round and quicker as it goes, and comes back up the other side.
        p.along((u) => { const f = 0.27 * u + 0.73 * u * u; const r = 0.16 + (R - 0.16) * (1 - f) ** 0.85; const a = Math.PI + f * 2.5 * Math.PI; return [2 + Math.cos(a) * r, Math.sin(a) * r] }, 1.75, 60)
        const dark = p.t
        const [x, y] = [p.x, p.y]
        p.add({ from: [x, y], to: [2, 0], dur: 0.125, portal: 'out' })
        p.add({ from: [2, 0], to: [x, y], dur: 0.125, portal: 'in' })
        const out = p.t
        // By the way it went in, a quarter turn behind whichever is going down as it comes up.
        p.along((u) => { const f = 1.73 * u - 0.73 * u * u; const r = 0.16 + (R - 0.16) * f ** 0.85; const a = Math.PI * (3.5 + f * 2.5); return [2 + Math.cos(a) * r, Math.sin(a) * r] }, 1.75, 60)
        p.to(4.5, 0)
        return { path: p, s: { in: at, dark, out } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        bars(g, pal, n)
        disc(g, 2, 0, 1.5)
        paint(g, pal.black)
        const u = l.since(s.in) / 2
        const q = 0.8
        const SEG = 24
        g.save()
        g.translate(2, 0)
        g.beginPath()
        for (let k = 0; k < 14; k++) {
          const at = (e: number) => Math.min(1.46, 1.46 * q ** (e + (u * 2) % 1))
          const r0 = at(k - 1)
          const r1 = at(k)
          if (r0 - r1 < 0.001 || r0 < 0.09) continue
          const odd = (k + Math.floor(u * 2)) & 1
          // Each ring turned a little on the last, so the whole well has a twist in it.
          const t = (k + ((u * 2) % 1)) * 0.13 - u * (TAU / SEG) * 2
          for (let i = odd; i < SEG; i += 2) {
            const [a, b] = [(i / SEG) * TAU + t, ((i + 1) / SEG) * TAU + t]
            g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0)
            g.arc(0, 0, r0, a, b)
            g.arc(0, 0, r1, b, a, true)
            g.closePath()
          }
        }
        g.fillStyle = pal.white
        g.fill()
        disc(g, 0, 0, 0.13)
        paint(g, pal.black)
        g.restore()
      },
    }),
    theWell,
    cafe,
    tribar,
    contraption<{ at: number[]; x0: number; run: number }>({
      name: 'the stair, either way up',
      weight: 2.8,
      on: ['RUR', 'RURR', 'RRUR', 'RRURR'],
      clear: corners,
      make(_rng, on) {
        const [ex, ey] = exitOf(on)
        const x0 = on.startsWith('RR') ? 0 : -0.5
        const x1 = on.endsWith('RR') ? ex - 0.5 : ex
        const run = (x1 - x0) / 3
        const p = new Path()
        if (x0 > -0.5) p.to(x0 - 0.06, 0)
        const at: number[] = []
        for (let i = 0; i < 3; i++) {
          p.hop(x0 + run * (i + 0.5), -(i + 1) / 3, 0.3, 0.13)
          at.push(p.t)
        }
        p.to(ex, ey)
        return { path: p, s: { at, x0, run } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        // Seen from above, and then, without anything having moved, from underneath.
        const k = l.since(s.at[2])
        const back = l.T - 0.75
        const turn = 1 - 2 * smooth(ramp01(k, 0.25, 0.65)) + 2 * smooth(ramp01(k, back - 0.4, back))
        const [dx, dy] = [-0.22 * turn, -0.19 * turn]
        plate(g, pal, -0.5, -1.5, ex + 0.5, 2)
        g.save()
        g.beginPath()
        g.rect(-0.5, -1.5, ex + 0.5, 2)
        g.clip()
        g.lineCap = 'butt'
        // Where it begins at the frame, the frame is the first of its risers.
        const zig: Pt[] = s.x0 > -0.5 ? [[-1.2, 0.2], [s.x0, 0.2], [s.x0, 0.2 - 1 / 3]] : [[-1.2, 0.2 - 1 / 3]]
        for (let i = 1; i < 3; i++) zig.push([s.x0 + s.run * i, 0.2 - i / 3], [s.x0 + s.run * i, 0.2 - (i + 1) / 3])
        zig.push([ex + 0.6, -0.8])
        // The wall it goes up is all lines.
        for (let y = -1.5; y < 0.5; y += 0.1) rect(g, -0.5, y, ex + 0.5, 0.05, pal.black)
        for (let i = 1; i < zig.length; i++) {
          const [a, b] = [zig[i - 1], zig[i]]
          poly(g, [a, b, [b[0] + dx, b[1] + dy], [a[0] + dx, a[1] + dy]])
          paint(g, a[1] === b[1] ? pal.white : pal.black, pal.black, 0.03)
        }
        // The near wall is under whichever of the two edges is the lower.
        const [u, v] = turn < 0 ? [dx, dy] : [0, 0]
        poly(g, [...zig.map(([x, y]): Pt => [x + u, y + v]), [ex + 0.9, 0.6], [-1.2, 0.6]])
        paint(g, pal.white, pal.black, 0.03)
        poly(g, zig, false)
        paint(g, null, pal.black, 0.05)
        g.restore()
        rect(g, -0.5, -1.5, ex + 0.5, 2, null, pal.black, 0.03)
      },
    }),
    contraption<{ a: number; b: number; x: number }>({
      name: 'the whirl',
      weight: 1.6,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const x = n / 2 - 0.5
        const p = new Path()
        p.to(x - 0.27, 0)
        const a = p.t
        p.along((f) => [x - 0.27 * Math.cos(f * TAU * 1.5), 0.27 * Math.sin(-f * TAU * 1.5)], 1.05, 48)
        const b = p.t
        p.to(n - 0.5, 0)
        return { path: p, s: { a, b, x } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        bars(g, pal, n)
        const a = l.since(s.a) * (TAU / l.T)
        disc(g, s.x, 0, 0.5)
        paint(g, pal.white)
        frame(g, s.x, 0, a, () => {
          for (let arm = 0; arm < 8; arm++) {
            const L: Pt[] = []
            const R: Pt[] = []
            for (let i = 0; i <= 14; i++) {
              const r = (i / 14) * 0.5
              const t = (arm / 8) * TAU - (r / 0.5) ** 0.7 * 2.6
              L.push([Math.cos(t) * r, Math.sin(t) * r])
              R.unshift([Math.cos(t + TAU / 16) * r, Math.sin(t + TAU / 16) * r])
            }
            poly(g, [...L, ...R])
            paint(g, pal.black)
          }
        })
        disc(g, s.x, 0, 0.485)
        paint(g, null, pal.black, 0.03)
      },
    }),
    contraption<{ at: number[]; x: number[] }>({
      name: 'the ripples',
      weight: 1.4,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        const at: number[] = []
        const x: number[] = []
        p.to(-0.4, 0)
        for (let i = 0; i < n; i++) {
          p.hop(i + (i ? 0 : 0.0), 0, 0.42, 0.24)
          at.push(p.t)
          x.push(i)
        }
        p.hop(n - 0.52, 0, 0.3, 0.12)
        p.to(n - 0.5, 0)
        return { path: p, s: { at, x } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        plate(g, pal, -0.5, -0.5, n, 1)
        // Each lands in the middle of its own rings, and sets them going.
        const go = (l.since(s.at[0]) / l.T) * 0.4
        s.at.forEach((at, i) => {
          g.save()
          g.beginPath()
          g.rect(i - 0.5, -0.5, 1, 1)
          g.clip()
          const k = l.since(at)
          const swell = 1 + 0.5 * kick(k, 0.07, 1.2)
          for (let r = 9; r >= 0; r--) {
            const q = ((r * 0.1 + go) % 1) * 0.95
            if (!q) continue
            disc(g, s.x[i], 0, q)
            // A new ring grows out of a point.
            const w = 0.046 * (1 + (swell - 1) * (1 - ramp01(q, 0.2, 0.45)))
            paint(g, null, pal.black, Math.min(w, q * 2))
          }
          g.restore()
        })
        rect(g, -0.5, -0.5, n, 1, null, pal.black, 0.03)
      },
    }),
    contraption({
      name: 'the pole',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0, 0.5 - n, 1.5)
        return { path: p, s: null }
      },
      draw(l) {
        const { g, pal, n } = l
        const w = TUBE
        plate(g, pal, -w, 0.5 - n, w * 2, n)
        g.save()
        g.beginPath()
        g.rect(-w, 0.5 - n, w * 2, n)
        g.clip()
        g.fillStyle = pal.black
        const gap = 0.34
        // Keep the screw and the ball together even on a quicker or slower lane.
        const s = (l.clock * (l.T / BEAT) * 1.5) % gap
        for (let y = -n - 1; y < 2; y += gap) {
          g.beginPath()
          for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + (i / 12) * Math.PI; g.lineTo(Math.sin(a) * w, y - s - a * 0.17) }
          for (let i = 12; i >= 0; i--) { const a = -Math.PI / 2 + (i / 12) * Math.PI; g.lineTo(Math.sin(a) * w, y - s - a * 0.17 + gap / 2) }
          g.fill()
        }
        g.restore()
        rect(g, -w, 0.5 - n, w * 2, n, null, pal.black, 0.03)
      },
    }),
    contraption<null>({
      name: 'the chevrons',
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        return { path: new Path(0, 0.5).to(0, 0.5 - n, 1.5), s: null }
      },
      draw(l) {
        const { g, pal, n } = l
        const w = TUBE
        plate(g, pal, -w, 0.5 - n, w * 2, n)
        g.save()
        g.beginPath()
        g.rect(-w, 0.5 - n, w * 2, n)
        g.clip()
        // A ball sits in the crook of every eighth one.
        const gap = (1.5 * l.T) / 8
        const go = (l.since(0) * 1.5) % gap
        const slope = 0.9
        const crook = 0.48 + BALL * Math.hypot(1, slope) - go
        g.fillStyle = pal.black
        for (let y = crook - gap * Math.ceil((n + 0.6) / gap); y < 0.5 + w * slope + gap; y += gap) {
          poly(g, [[-w, y - w * slope], [0, y], [w, y - w * slope], [w, y - w * slope + gap / 2], [0, y + gap / 2], [-w, y - w * slope + gap / 2]])
          g.fill()
        }
        g.restore()
        rect(g, -w, 0.5 - n, w * 2, n, null, pal.black, 0.03)
      },
    }),
    contraption<{ n: number }>({
      name: 'the parting lines',
      weight: 1.3,
      on: ['DDD', 'DDDD'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, -0.5)
        p.along((f) => [Math.sin(f * Math.PI * n) * 0.16 * Math.sin(f * Math.PI), -0.5 + n * f], 0.62 * n)
        return { path: p, s: { n } }
      },
      draw(l) {
        const { g, pal, n } = l
        plate(g, pal, -0.5, -0.5, 1, n)
        // They feel a ball coming a good way off, by little and little, and forget it the same way.
        const balls: [number, number, number][] = []
        l.near(1.2, 1.2, ([x, y], age) => balls.push([x, y, smooth(ramp01(age, -1.2, -0.5)) * (1 - smooth(ramp01(age - 0.62 * n, 0.5, 1.2)))]))
        g.save()
        g.beginPath()
        g.rect(-0.5, -0.5, 1, n)
        g.clip()
        g.lineCap = 'butt'
        for (let i = 0; i <= n * 11 + 6; i++) {
          const y0 = -0.77 + i / 11
          const pts: Pt[] = Array.from({ length: 49 }, (_, j) => [-0.5 + j / 48, y0])
          for (const [bx, by, much] of balls) {
            const dy = y0 - by
            // The bend changes sides behind the ball, without jumping across it in one frame.
            const push = 0.3 * much * Math.tanh(dy / 0.11) * Math.exp(-Math.abs(dy) / 0.42)
            for (const pt of pts) {
              const dx = pt[0] - bx
              pt[1] += push * Math.exp(-(dx * dx) / 0.05)
            }
          }
          line(g, pal.black, 0.047, ...pts)
        }
        g.restore()
        rect(g, -0.5, -0.5, 1, n, null, pal.black, 0.03)
      },
    }),
    contraption<{ at: number[]; on: number[]; pile: Pt[] }>({
      name: 'the blocks',
      weight: 1.4,
      on: ['RDR', 'RDRR', 'RDDR'],
      make(_rng, on) {
        // Three rows to a cell, each set half a block along from the one it stands on, and the last of them ends where the panel does.
        const h = on === 'RDDR' ? 2 : 1
        const ex = on === 'RDRR' ? 1.5 : 0.5
        const m = h * 3
        const side = ex - BLOCK * 0.866 * (on === 'RDRR' ? 7 : 1)
        const way = (h === 2 ? [-4, -3, -2, -3, -2, -1, 0] : [-3, -2, -1, 0]).map((k, i): Pt => [side + k * BLOCK * 0.866, i / 3])
        const p = new Path().to(way[0][0] + 0.05, 0)
        const last = (ex - side) / V
        const hop = ((ex + 1.4) / 1.7 + (h * 2) * 0.27 - p.t - last) / m
        const at: number[] = []
        for (const [x, y] of way.slice(1)) {
          p.hop(x, y, hop, 0.07)
          at.push(p.t)
        }
        p.to(ex, h)
        // What each of them stands on, down to the bottom row, which goes on to the way out.
        const pile: Pt[] = []
        const put = (x: number, i: number) => {
          if (i > m || x < -0.69 || x > ex - 0.1 || pile.some((q) => Math.abs(q[0] - x) < 0.01 && Math.abs(q[1] - i / 3) < 0.01)) return
          pile.push([x, i / 3])
          for (const d of [-1, 1]) put(x + d * BLOCK * 0.866, i + 1)
        }
        way.forEach(([x], i) => put(x, i))
        for (let x = side; x < ex; x += BLOCK * 1.732) put(x, m)
        pile.sort((a, b) => a[1] - b[1])
        return { path: p, s: { at, on: way.slice(1).map((q) => pile.findIndex((r) => Math.hypot(q[0] - r[0], q[1] - r[1]) < 0.01)), pile } }
      },
      draw(l, s) {
        const { g, pal } = l
        const { x: ex, y: h } = l.at(1e9)
        const panel = () => poly(g, [[-0.5, -0.5], [0.5, -0.5], [0.5, h - 0.5], [ex, h - 0.5], [ex, h + 0.5], [-0.5, h + 0.5]])
        panel()
        paint(g, pal.white)
        g.save()
        g.clip()
        // Cubes, or holes for cubes: look again.
        // Meet the frame with the last face, including the corners of the cubes above and below it.
        const edge = (x: number) => Math.abs(x + 0.5) < 0.04 ? -0.5 : x
        const cube = (cx: number, y: number, q: number) => {
          const x = edge(cx)
          const left = edge(cx - q * 0.866)
          const w = edge(cx + q * 0.866) - x
          poly(g, [[x, y], [x + w, y + q / 2], [x, y + q], [left, y + q / 2]])
          paint(g, pal.white, pal.black, 0.02)
          poly(g, [[left, y + q / 2], [x, y + q], [x, y + q * 2], [left, y + q * 1.5]])
          paint(g, pal.black, pal.black, 0.02)
          poly(g, [[x + w, y + q / 2], [x, y + q], [x, y + q * 2], [x + w, y + q * 1.5]])
          paint(g, pal.white, pal.black, 0.02)
          for (let i = 1; i < 6; i++) line(g, pal.black, 0.024, [x + (w * i) / 6, y + q + 0.012 - (q * i) / 12], [x + (w * i) / 6, y + q * 2 - 0.012 - (q * i) / 12])
        }
        s.pile.forEach(([x, y], i) => {
          const hit = s.on.indexOf(i)
          cube(x, y + BALL - BLOCK / 2 + (hit < 0 ? 0 : kick(l.since(s.at[hit]), 0.05, 0.4) * 0.05), BLOCK)
        })
        g.restore()
        panel()
        paint(g, null, pal.black, 0.03)
      },
    }),
    contraption<null>({
      name: 'the two gratings',
      weight: 1.8,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        return { path: new Path().to(runOf(on) - 0.5, 0, FRINGE.v), s: null }
      },
      draw(l) {
        const { g, pal, n } = l
        plate(g, pal, -0.5, -0.5, n, 1)
        g.save()
        g.beginPath()
        g.rect(-0.5, -0.5, n, 1)
        g.clip()
        g.fillStyle = pal.black
        // One lot of lines is standing still. The other hardly moves, and has the least of a bend in it; and between
        // them something is off along the track as fast as a ball.
        for (let i = 0; i * PITCH < n; i++) g.fillRect(-0.5 + i * PITCH, -0.5, PITCH / 2, 1)
        const far = FRINGE.v * l.T
        const wide = far / Math.round(far / FRINGE.w)
        const pitch = 1 / (1 / PITCH + 1 / wide)
        const b = -0.5 + l.since(0) * FRINGE.v
        // Where the two agree is where it is lightest, and that is where the ball has to be.
        const at = (i: number, y: number) => {
          const lag = (Math.abs(y) - 0.16) * FRINGE.bend
          return -0.5 + (i + (b + 0.5) / wide - lag / wide) * pitch
        }
        const N = 8
        for (let i = -Math.ceil((n + 1) / wide) - 4; i * pitch < n + pitch * 3; i++) {
          if (at(i, 0) > n + 0.2 || at(i, 0.5) < -0.8) continue
          const pts: Pt[] = []
          for (let j = 0; j <= N; j++) { const y = -0.5 + j / N; pts.push([at(i, y), y]) }
          for (let j = N; j >= 0; j--) { const y = -0.5 + j / N; pts.push([at(i, y) + pitch / 2, y]) }
          poly(g, pts)
          g.fill()
        }
        g.restore()
        rect(g, -0.5, -0.5, n, 1, null, pal.black, 0.03)
      },
    }),
    contraption<null>({
      name: 'the swelling',
      weight: 1.6,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const p = new Path()
        p.to(runOf(on) - 0.5, 0, 1.45)
        return { path: p, s: null }
      },
      draw(l) {
        const { g, pal, n } = l
        plate(g, pal, -0.5, -0.5, n, 1)
        const balls: Pt[] = []
        l.near(0.5, 0.5, (b) => balls.push(b))
        g.save()
        g.beginPath()
        g.rect(-0.5, -0.5, n, 1)
        g.clip()
        // The squares it is behind are the size of it. Everybody else moves up.
        const m = 9
        const at = (i: number, j: number): Pt => {
          let [x, y] = [-0.5 + i / m, -0.5 + j / m]
          for (const [bx, by] of balls) {
            const [u, v] = [x - bx, y - by]
            const q = 1.35 * Math.exp(-(u * u + v * v) / 0.05)
            const t = q * 0.42
            x += (u * Math.cos(t) - v * Math.sin(t)) * (1 + q) - u
            y += (u * Math.sin(t) + v * Math.cos(t)) * (1 + q) - v
          }
          return [x, y]
        }
        g.beginPath()
        for (let i = -1; i <= n * m; i++) for (let j = -1; j <= m; j++) {
          if ((i + j) & 1) continue
          const c = [at(i, j), at(i + 0.5, j), at(i + 1, j), at(i + 1, j + 0.5), at(i + 1, j + 1), at(i + 0.5, j + 1), at(i, j + 1), at(i, j + 0.5)]
          c.forEach(([x, y], q) => (q ? g.lineTo(x, y) : g.moveTo(x, y)))
          g.closePath()
        }
        paint(g, pal.black)
        g.restore()
        rect(g, -0.5, -0.5, n, 1, null, pal.black, 0.03)
      },
    }),
  ],
  props: [],
}
/** Upright bars closing up toward the middle. */
function bars(g: G, pal: Pal, n: number): void {
  rect(g, -0.5, -0.5, n, 1, pal.white)
  g.fillStyle = pal.black
  const m = n * 9
  for (let i = 0; i < m; i++) {
    const at = (u: number) => { const v = (u / m) * 2 - 1; return n / 2 - 0.5 + (n / 2) * Math.sign(v) * Math.abs(v) ** 0.72 }
    const a = at(i)
    const b = at(i + 0.5)
    g.fillRect(a, -0.5, b - a, 1)
  }
  rect(g, -0.5, -0.5, n, 1, null, pal.black, 0.03)
}
