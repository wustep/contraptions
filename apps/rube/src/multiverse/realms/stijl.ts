import { H, W } from '../atlas'
import { contraption, exitOf, flat, frame, line, Path, ramp01, rect, runOf, smooth, V, wobble, type G, type Live, type Pal, type Pt, type Realm, type Rng, type Run } from '../kit'
import { shuttle } from '../figures'
import { boogie } from '../great/modern'
import { quarrel, step } from '../great/second'
import { house } from '../great/third'

/**
 * Straight lines and three colours, one of them already taken: whoever painted this gave all the blue to the ball,
 * and the ball, to be polite, is square.
 */

const LINE = 0.11
const box = (g: G, pal: Pal, x: number, y: number, w: number, h: number, fill: string, lw = 0.08) => rect(g, x, y, w, h, fill, pal.line, lw)

/** Cut what is clear into oblongs, the way he would: few, and none alike. */
function planes(rng: Rng, free: (x: number, y: number) => boolean): { x: number; y: number; w: number; h: number }[] {
  const left = Array.from({ length: W * H }, (_, i) => free(i % W, Math.floor(i / W)))
  const out: { x: number; y: number; w: number; h: number }[] = []
  for (;;) {
    let best = { x: 0, y: 0, w: 0, h: 0 }
    let score = 0
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let h = 1; h <= 3 && y + h <= H; h++) for (let w = 1; w <= 3 && x + w <= W; w++) {
      let ok = true
      for (let b = 0; ok && b < h; b++) for (let a = 0; ok && a < w; a++) ok = left[(y + b) * W + x + a]
      const s = ok ? w * h + rng.next() * 2.5 : 0
      if (s > score) { score = s; best = { x, y, w, h } }
    }
    if (!score) return out
    for (let b = 0; b < best.h; b++) for (let a = 0; a < best.w; a++) left[(best.y + b) * W + best.x + a] = false
    out.push(best)
  }
}

/** The second colour, where the lines have not taken it already. */
const second = (pal: Pal) => (pal.yellow === pal.line ? pal.grey : pal.yellow)
/** The same step up to a lift and away from it on the other floor. */
const landing = (g: G, pal: Pal, a: number, b: number, y: number): void => {
  if (b - a < 0.2) return
  g.lineCap = 'butt'
  line(g, pal.line, LINE, [a, y - 0.5], [b, y - 0.5])
  step(g, pal, a, b, y)
}
/** Every corner is a right angle. */
const square = (g: G, cap: CanvasLineCap = 'butt'): void => { g.lineCap = cap; g.lineJoin = 'miter' }
/** The lines on either side of a piece of plain track: the way is what is left between them. */
const EDGE: [Pt, Pt][] = [[[0.5, -0.5], [0.5, 0.5]], [[-0.5, 0.5], [0.5, 0.5]], [[-0.5, -0.5], [-0.5, 0.5]], [[-0.5, -0.5], [0.5, -0.5]]]
const walls = (run: Run): [Pt, Pt][] => run.cells.flatMap((c) => EDGE.flatMap(([a, b], e): [Pt, Pt][] => (c.half || e === c.out || e === ((c.in + 2) & 3) ? [] : [[[c.x + a[0], c.y + a[1]], [c.x + b[0], c.y + b[1]]]])))
/** Something that takes a ball from `s.a` to `s.b` and is back for the next one before it comes: how far along it is. */
const ferry = (l: Live, s: { a: number; b: number }): number => {
  const [k, d] = [l.since(s.a), s.b - s.a]
  const over = l.T - d - 0.38
  return k < d ? 0.5 - Math.cos((k / d) * Math.PI) / 2 : 1 - smooth(ramp01(k - d, Math.min(0.34, over * 0.4), over))
}

/* ------------------------------------------------------------------ a chair */

const BACK: [Pt, Pt] = [[0.34, -0.06], [1.24, 1.66]]
const SEAT: [Pt, Pt] = [[1.0, 1.74], [2.2, 1.4]]
/** Down the one and up the other, with the ball's own radius to spare. */
const SLIDE: Pt[] = [[0.66, -0.09], [1.398, 1.315], [2.14, 1.105]]
/** The sticks of it, seen from the side, and which way each one goes when it comes apart. */
const STICKS: { at: [number, number, number, number]; off: Pt }[] = [
  { at: [0.88, 0.7, 0.13, 1.76], off: [-0.2, 0] },
  { at: [2.02, 0.76, 0.13, 1.7], off: [0.2, 0] },
  { at: [0.76, 1.84, 1.5, 0.13], off: [-0.24, 0] },
  { at: [0.58, 2.14, 1.76, 0.13], off: [0, 0.12] },
  { at: [0.62, 0.8, 1.7, 0.17], off: [0, -0.2] },
]
/** Nobody ever said that it was comfortable. It comes apart whenever nobody is on it. */
const chair = contraption<{ on: number; off: number }>({
  name: 'the red chair',
  big: true,
  firm: true,
  on: ['RRDDRR'],
  clear: () => [[2, 0], [0, 1], [2, 1], [0, 2]],
  make() {
    const between = (a: Pt, b: Pt) => (f: number): Pt => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
    const p = new Path().to(0.4, 0).hop(...SLIDE[0], 0.17, 0.08)
    const on = p.t
    p.coast(between(SLIDE[0], SLIDE[1]), 1.6, 1.2, 24, 3)
    p.coast(between(SLIDE[1], SLIDE[2]), 3, 1.7, 14, 8)
    const off = p.t
    p.hop(2.34, 2, 0.36, 0.1).to(2.5, 2)
    return { path: p, s: { on, off } }
  },
  draw(l, s) {
    const { g, pal } = l
    square(g)
    // Together for as long as there is somebody on it, and out along its own axes when there is not.
    const k = l.since(s.on)
    const held = s.off - s.on + 0.1
    const e = Math.sin(smooth(ramp01(k, held, l.T - 0.24)) * Math.PI)
    // The back goes down out of the way, and up again under the next one as it comes off the step: that is what throws it over the top.
    const up = smooth(ramp01(k < held ? k : -l.until(s.on), -0.26, 0.17))
    const down = Math.min(1 - up, k < held ? 1 : smooth(ramp01(k, held, l.T - 0.42)))
    const cap = second(pal)
    step(g, pal, -0.555, 0.33, 0)
    line(g, pal.line, LINE, [0.5, 2.5], [2.5, 2.5])
    for (const { at: [x, y, w, h], off } of STICKS) {
      const [a, b] = [x + off[0] * e, y + off[1] * e]
      // They were all painted yellow where they had been cut.
      rect(g, a, b, w, h, pal.dark)
      if (w > h) {
        for (const q of [a, a + w - 0.1]) rect(g, q, b, 0.1, h, cap)
      } else {
        rect(g, a, b, w, 0.1, cap)
      }
    }
    step(g, pal, 2.2, 2.555, 2)
    const plank = ([a, b]: [Pt, Pt], dx: number, dy: number, fill: string) => {
      frame(g, a[0] + dx, a[1] + dy, Math.atan2(b[1] - a[1], b[0] - a[0]), () => rect(g, 0, -0.085, Math.hypot(b[0] - a[0], b[1] - a[1]), 0.17, fill, pal.line, 0.05))
    }
    plank(SEAT, 0.12 * e, -0.034 * e, second(pal))
    plank(BACK, 0.165 * down, 0.315 * down, pal.red)
  },
})

export const stijl: Realm = {
  id: 'stijl',
  school: 'Oil on canvas, right angles only',
  names: [['Composition with', 'Tableau of', 'Lozenge without', 'Study in'], ['Red and Going', 'No Blue Left', 'Yellow, Waiting', 'One Moving Part', 'Lines and a Lift', 'All Upright']],
  pals: [
    { ground: '#f4f1e6', ink: '#161512', line: '#161512', red: '#d3271f', yellow: '#f0c022', grey: '#d5d6d6', white: '#faf8f0', dark: '#24231f', deep: '#d3271f', glow: '#f4f1e6' },
    { ground: '#f1ecdc', ink: '#161512', line: '#161512', red: '#c4301d', yellow: '#e9b11a', grey: '#cfd3d6', white: '#f8f4e8', dark: '#1e1d1a', deep: '#f0c022', glow: '#161512' },
    // The later one, with the taxis.
    { ground: '#f6f3e8', ink: '#2a2620', line: '#efc11d', red: '#c9271d', yellow: '#efc11d', grey: '#d3d4d2', white: '#fbf9f2', dark: '#c9271d', deep: '#efc11d', glow: '#c9271d', jazz: '1' },
  ],
  ring: { fill: '#f4f1e6', ink: '#161512', lw: 0.055, shape: 'square' },
  // The one round thing they would have had to argue about. The line across it is straight.
  ball: (g, b) => flat(g, b, undefined, 0, (h, r) => { h.fillStyle = '#6a8ff0'; h.fillRect(-r, r * 0.3, r * 2, r * 0.17) }),
  ground(g, pal, rng, { free, runs }) {
    square(g)
    rect(g, 0, 0, W, H, pal.ground)
    const cut = planes(rng, free)
    // None in the colour of the lines, which would be lost in it.
    const bag = rng.shuffle([pal.red, second(pal), pal.grey, pal.dark, pal.red, pal.yellow === pal.line ? pal.white : pal.yellow])
    const by = [...cut].sort((a, b) => b.w * b.h - a.w * a.h)
    by.forEach((p, i) => {
      const fill = i < 9 && (i === 0 || rng.bool(0.52)) ? bag[i % bag.length] : rng.pick([pal.white, pal.white, pal.ground, pal.grey])
      rect(g, p.x, p.y, p.w, p.h, fill)
      if (p.w * p.h >= 4 && rng.bool(0.6)) {
        const up = rng.bool()
        const at = rng.range(0.3, 0.7)
        g.lineCap = 'butt'
        if (up) line(g, pal.line, LINE, [p.x + p.w * at, p.y], [p.x + p.w * at, p.y + p.h])
        else line(g, pal.line, LINE, [p.x, p.y + p.h * at], [p.x + p.w, p.y + p.h * at])
      }
    })
    for (const p of cut) rect(g, p.x, p.y, p.w, p.h, null, pal.line, LINE)
    if (pal.jazz) {
      // None on the lines of the track, which goes over the top of it.
      const over = runs.flatMap(walls)
      const spot = (x: number, y: number, fill: string): void => {
        if (!over.some(([a, b]) => x > a[0] + 0.44 && x < b[0] + 0.56 && y > a[1] + 0.44 && y < b[1] + 0.56)) rect(g, x - LINE / 2, y - LINE / 2, LINE, LINE, fill)
      }
      for (const p of cut) for (let i = 0; i < p.w * 4; i++) for (const y of [p.y, p.y + p.h]) if (rng.bool(0.4)) spot(p.x + i * 0.25, y, rng.pick([pal.red, pal.grey, pal.red]))
      for (const p of cut) for (let i = 0; i < p.h * 4; i++) for (const x of [p.x, p.x + p.w]) if (rng.bool(0.4)) spot(x, p.y + i * 0.25, rng.pick([pal.red, pal.grey, pal.red]))
    }
  },
  track(g, pal, run) {
    square(g, 'square')
    for (const [a, b] of walls(run)) line(g, pal.line, LINE, a, b)
  },
  kit: [
    boogie,
    chair,
    house,
    quarrel,
    contraption<{ a: number; b: number; n: number }>({
      name: 'the yellow bar',
      weight: 1.2,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path().stop(-0.18, 0, V, 0.15)
        const a = p.t
        const v = (n - 0.24) / (n * 0.42 - 0.3 / V)
        p.ramp(0.02, 0, 0, v).to(n - 1.02, 0, v).ramp(n - 0.82, 0, v, 0)
        const b = p.t
        p.start(n - 0.5, 0, V, 0.15)
        return { path: p, s: { a, b, n } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        sides(g, pal, n)
        const k = l.since(s.a)
        const x = k < s.b - s.a ? l.at(s.a + k).x : -0.18 + (n - 0.64) * shuttle(l, s.a, s.b)
        // Whatever goes one way below, something goes the other way above.
        const y = n - 1 - x
        rect(g, -0.5, 0.235, x + 0.5, 0.21, pal.grey)
        rect(g, y + 0.22, -0.45, n - 0.72 - y, 0.2, pal.dark)
        box(g, pal, y - 0.22, -0.5, 0.44, 0.25, pal.red)
        rect(g, -0.5, 0.235, n, 0.265, null, pal.line, 0.07)
        box(g, pal, x - 0.3, 0.235, 0.6, 0.245, pal.yellow === pal.line ? pal.red : pal.yellow, 0.07)
      },
    }),
    contraption<{ a: number; b: number }>({
      name: 'the red column',
      weight: 1.6,
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5).stop(0, 0.22, V, 0.28)
        const a = p.t
        p.ramp(0, -0.7943, 0, 2.5).to(0, 1.2 - n, 2.5)
        const b = p.t
        p.ramp(0, 0.5 - n, 2.5, V)
        return { path: p, s: { a, b } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        square(g)
        const d = s.b - s.a
        // It comes out of the walls in two halves, when the ball is in and over it, and goes back into them when it has thrown the ball.
        g.save()
        g.beginPath()
        g.rect(-0.5, -n, 1, n + 0.6)
        g.clip()
        for (const k of [l.since(s.a) + l.T, l.since(s.a), -l.until(s.a)]) {
          const off = k < d / 2 ? 0.5 - 0.5 * smooth(ramp01(k, -0.2, 0)) : 0.5 * smooth(ramp01(k, d, d + 0.14))
          if (off > 0.49) continue
          const y = l.at(s.a + Math.max(0, Math.min(d, k))).y + 0.24
          // One post until the two inside edges part. Grow the seam from nothing as they pull apart.
          if (off < 0.04) {
            line(g, pal.line, LINE, [-0.5, 0.5], [0.5, 0.5])
            box(g, pal, -0.26 - off, y, 0.52 + 2 * off, 0.5 - y, pal.red)
            if (off) rect(g, -2 * off, y, 4 * off, 0.5 - y, pal.line)
          } else {
            for (const e of [-1, 1]) line(g, pal.line, LINE, [e * (off - 0.04), 0.5], [e * 0.5, 0.5])
            for (const x of [-0.26 - off, off]) box(g, pal, x, y, 0.26, 0.5 - y, pal.red)
          }
        }
        g.restore()
        g.lineCap = 'square'
        for (const x of [-0.5, 0.5]) line(g, pal.line, LINE, [x, 0.5], [x, 0.5 - n])
      },
    }),
    contraption<{ a: number; d: number }>({
      name: 'the counterpoint',
      firm: true,
      weight: 1.3,
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const m = n * 2 - 1
        const d = (n - 0.6) / m
        const p = new Path(0, 0.5)
        p.to(0, 0.24, 1.4)
        const a = p.t
        // Up with the one side, across, and up with the other.
        for (let i = 0; i < m; i++) p.along((f) => [(i % 2 ? 1 : -1) * 0.2 * smooth(Math.min(1, Math.min(f, 1 - f) / 0.24)), 0.24 - i * d - d * (0.5 - Math.cos(f * Math.PI) / 2)], 1 / 3, 14)
        p.to(0, 0.5 - n, 1.4)
        return { path: p, s: { a, d } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        square(g, 'square')
        // How low the next ball is: the shelves that it has to come by stay in the wall until it has.
        const u = l.until(s.a)
        const low = u < s.a ? l.at(s.a - u).y : 0.5 + (u - s.a) * 1.4
        const go = Math.cos((l.since(s.a) / l.T) * 3 * Math.PI * 2)
        for (const side of [-1, 1]) {
          const off = s.d * (0.5 - (side < 0 ? go : -go) / 2)
          const fills = side < 0 ? [pal.red, pal.white, second(pal)] : [second(pal), pal.red, pal.white]
          for (let i = 0; i < n; i++) {
            const y = 0.24 + 0.22 - (i * 2 + (side < 0 ? 0 : 1)) * s.d - off
            const out = Math.max(smooth(ramp01(low - y, 0.36, 0.66)), smooth(ramp01(y - low, 0.02, 0.22)))
            if (out > 0) box(g, pal, side < 0 ? -0.5 : 0.5 - 0.46 * out, y, 0.46 * out, 0.12, fills[i % 3], 0.045)
          }
        }
        for (const x of [-0.5, 0.5]) line(g, pal.line, LINE, [x, 0.5], [x, 0.5 - n])
      },
    }),
    contraption<{ at: number[]; x: number[] }>({
      name: 'the gates',
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        const at: number[] = []
        const x: number[] = []
        for (let i = 0; i < n * 2 - 1; i++) {
          const gx = i * 0.5
          if (i) p.in(gx - 0.3, 0, 0.3, 'inout')
          else p.stop(gx - 0.3, 0, 1.7, 0.2)
          p.wait(0.05)
          at.push(p.t)
          x.push(gx)
        }
        p.start(n - 0.5, 0)
        return { path: p, s: { at, x } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        sides(g, pal, n)
        g.lineCap = 'butt'
        s.at.forEach((at, i) => {
          // Out of the way as the ball gets there, and not back until all of the ball is through: the last one is slow to get going.
          const shut = i < s.at.length - 1 ? 0.46 : 0.56
          const open = Math.max(smooth(ramp01(-l.until(at), -0.18, -0.02)), 1 - smooth(ramp01(l.since(at), shut, shut + 0.26)))
          const d = i % 2 ? 1 : -1
          const y0 = d < 0 ? -0.5 : -0.5 + open * 0.76
          const y1 = d < 0 ? 0.5 - open * 0.76 : 0.5
          line(g, pal.line, LINE, [s.x[i], y0], [s.x[i], y1])
          rect(g, s.x[i] - 0.1, (d < 0 ? y1 - 0.2 : y0), 0.2, 0.2, [pal.red, pal.yellow === pal.line ? pal.grey : pal.yellow, pal.red][i % 3])
        })
      },
    }),
    contraption<{ on: number; step: number }>({
      name: 'the panes that change places',
      weight: 1.6,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const step = n > 2 ? 0.19 : 0.23
        const p = new Path().to(-0.25, 0).to(-0.25, -0.25, 2.2)
        const at = p.t
        for (let i = 1; i < n * 2; i++) p.in(-0.25 + i * 0.5, -0.25, step * 0.76, 'inout').wait(step * 0.24)
        p.to(n - 0.75, 0, 2.2).to(n - 0.5, 0)
        return { path: p, s: { on: at, step } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const m = n * 2
        const k = l.since(s.on)
        // It is a ring of them, and it goes round by a pane at a time: as many to a ball as there are along the top.
        const i = Math.floor(k / s.step)
        // The last of them in two halves, down with the one ball and up with the next: in between it has a mouth to the street at either end.
        const half = (t: number) => ramp01(t, 0, 0.25 / 2.2) / 2
        const gone = i < m - 1 ? i + smooth(Math.min(1, (k / s.step - i) / 0.76)) : m - 1 + half(k - (m - 1) * s.step) + half(0.25 / 2.2 + k - l.T)
        const place = (q: number): Pt => { const r = ((q % (2 * m)) + 2 * m) % (2 * m); return r < m ? [-0.25 + r * 0.5, -0.25] : [-0.25 + (2 * m - 1 - r) * 0.5, 0.25] }
        const turn = l.count(s.on) & 1 ? m : 0
        const hues = [pal.white, pal.red, pal.white, pal.grey, second(pal), pal.white]
        const under = [pal.white, second(pal), pal.grey, pal.red, pal.white, pal.grey]
        const all = Array.from({ length: 2 * m }, (_, q) => {
          const [a, b] = [place(q + Math.floor(gone)), place(q + Math.floor(gone) + 1)]
          const e = gone % 1
          const id = (q + 2 * m - turn) % (2 * m)
          return { x: a[0] + (b[0] - a[0]) * e, y: a[1] + (b[1] - a[1]) * e, hue: id % m === 0 ? pal.ground : id < m ? hues[(id + (n > 2 ? 0 : 0)) % 6] : under[id % m % 6] }
        })
        square(g)
        // Open at both ends, where the ball comes in and goes out.
        g.save()
        g.beginPath()
        g.rect(-0.445, -0.5, n - 0.11, 1)
        g.clip()
        // The two that a ball goes in are over the others.
        for (const open of [false, true]) for (const { x, y, hue } of all) if (open === (hue === pal.ground)) rect(g, x - 0.25, y - 0.25, 0.5, 0.5, hue, pal.line, 0.08)
        g.restore()
        sides(g, pal, n)
      },
    }),
    contraption<{ at: number[]; cx: number }>({
      name: 'the drawers',
      weight: 2,
      on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path().to(cx - 0.12, 0).wait(0.07)
        const at = [p.t]
        // Out from under it, one from the one side and the next from the other.
        p.wait(0.04).in(cx - 0.02, 0.36, 0.2, 'in').wait(0.14)
        at.push(p.t)
        p.wait(0.04).in(cx + 0.1, 1, 0.2, 'in')
        p.to(...exitOf(on))
        return { path: p, s: { at, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        const [a, b] = [s.cx - 0.5, s.cx + 0.5]
        square(g)
        rect(g, a, -0.5, 1, 2, pal.white)
        rect(g, a, 1.255, 1, 0.245, pal.grey)
        const hues = [pal.red, second(pal)]
        // Shut, there is nothing of either on this side of its wall.
        g.save()
        g.beginPath()
        g.rect(a, -0.5, 1, 2)
        g.clip()
        s.at.forEach((at, i) => {
          const k = l.since(at)
          const out = k < 0.07 ? 1 - smooth(k / 0.07) : k < 0.5 ? 0 : smooth(ramp01(k, 0.5, 0.85))
          const w = 0.72 * out
          const y = 0.235 + i * 0.36
          rect(g, i ? b - w : a - 0.1, y, w + 0.1, 0.17, hues[i], pal.line, 0.07)
          // A handle, for whoever it is.
          rect(g, i ? b - w + 0.09 : a + w - 0.17, y + 0.05, 0.08, 0.07, pal.line)
        })
        g.restore()
        line(g, pal.line, LINE, [a, 1.255], [b, 1.255], [b, 1.5])
        line(g, pal.line, LINE, [a, 0.2], [a, 1.555])
        line(g, pal.line, LINE, [b, -0.555], [b, 0.8])
        for (const y of [-0.5, 1.5]) line(g, pal.line, LINE, [a - 0.055, y], [b + 0.055, y])
        landing(g, pal, -0.555, a, 0)
        landing(g, pal, b, ex + 0.055, 1)
      },
    }),
    contraption<{ at: number[]; y: number[] }>({
      name: 'the shelves',
      weight: 1.2,
      on: ['DDD', 'DDDD'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, -0.5)
        const at: number[] = []
        const y: number[] = []
        for (let i = 0; i < n; i++) {
          if (i) p.in(0, i + 0.02, 0.28, 'in')
          else p.fall(0, 0.02)
          y.push(i + 0.22)
          p.wait(0.2)
          at.push(p.t)
        }
        p.ramp(0, n - 0.5, 0, 2.6)
        return { path: p, s: { at, y } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        square(g, 'square')
        s.at.forEach((at, i) => {
          const k = l.since(at)
          const open = l.until(at) < 0.14 ? smooth(1 - l.until(at) / 0.14) : 1 - smooth(ramp01(k, 0.3, 0.7))
          const d = i % 2 ? 1 : -1
          const w = 1 - open * 0.77
          box(g, pal, d > 0 ? 0.5 - w : -0.5, s.y[i] + 0.03, w, 0.14, [pal.grey, pal.yellow === pal.line ? pal.white : pal.yellow, pal.red][i % 3], 0.06)
        })
        for (const x of [-0.5, 0.5]) line(g, pal.line, LINE, [x, -0.5], [x, n - 0.5])
      },
    }),
    contraption<{ a: number; b: number; x: number }>({
      name: 'the turnstile',
      weight: 1.6,
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const x = n / 2 - 0.5
        const p = new Path().to(x - 0.2425, 0)
        const a = p.t
        p.round(x, 0.2425, 0.343, Math.PI * 1.25, Math.PI * 1.75, 0.3802)
        const b = p.t
        p.to(n - 0.5, 0)
        return { path: p, s: { a, b, x } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        sides(g, pal, n)
        g.lineCap = 'butt'
        for (const [x0, x1] of [[-0.5, s.x - 0.53], [s.x + 0.53, n - 0.5]]) if (x1 > x0) rect(g, x0, 0.235, x1 - x0, 0.215, pal.grey, pal.line, 0.07)
        // A quarter turn for each, with the ball lying on the one arm and against the other, and it is square again.
        const k = l.since(s.a) - (s.b - s.a)
        const turn = k < 0 ? (1 + k / (s.b - s.a)) * (Math.PI / 2) : Math.PI / 2 + 0.07 * wobble(k, 0.5, 1.5)
        g.save()
        g.beginPath()
        g.rect(s.x - 0.75, -0.45, 1.5, 0.9)
        g.clip()
        frame(g, s.x, 0.2425, turn + (l.count(s.a) % 4) * (Math.PI / 2), () => {
          const inks = [pal.red, second(pal), pal.white, pal.dark]
          for (let i = 0; i < 4; i++) frame(g, 0, 0, (i * Math.PI) / 2, () => rect(g, 0, 0, 0.36, 0.36, inks[i]))
          // As long as there is room for between the two ledges.
          line(g, pal.line, 0.085, [-0.5, 0], [0.5, 0])
          line(g, pal.line, 0.085, [0, -0.5], [0, 0.5])
        })
        g.restore()
      },
    }),
    contraption<{ a: number; b: number; cx: number }>({
      name: 'the rising red',
      weight: 2.2,
      on: ['RUR', 'RURR', 'RRUR', 'RRURR'],
      clear: (on) => (on.startsWith('RR') ? [[0, -1]] : []),
      make(_rng, on) {
        const [ex, ey] = exitOf(on)
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path().to(cx, 0)
        const a = p.t
        p.in(cx, -1, 0.62, 'inout')
        const b = p.t
        p.to(ex, ey)
        return { path: p, s: { a, b, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const x = s.cx
        const f = ferry(l, s)
        square(g)
        landing(g, pal, -0.555, x - 0.44, 0)
        const y = 0.255 - f
        rect(g, x - 0.45, y, 0.9, 0.45 - y, pal.red)
        line(g, pal.line, LINE, [x - 0.45, y], [x + 0.45, y])
        g.lineCap = 'square'
        line(g, pal.line, LINE, [x + 0.5, 0.5], [x + 0.5, -0.5])
        line(g, pal.line, LINE, [x - 0.5, 0.5], [x + 0.5, 0.5])
        line(g, pal.line, LINE, [x - 0.5, -0.5], [x - 0.5, -1.5], [x + 0.5, -1.5])
        landing(g, pal, x + 0.45, l.at(1e9).x + 0.055, -1)
        // A weight that comes down as it goes up.
        rect(g, x + 0.42, 0.29 - (1 - f) * 0.74, 0.16, 0.16, second(pal), pal.line, 0.05)
      },
    }),
    contraption<{ a: number; b: number; cx: number }>({
      name: 'the sinking yellow',
      weight: 2.2,
      on: ['RDR', 'RDRR', 'RRDR', 'RRDRR'],
      clear: (on) => (on.startsWith('RR') ? [[0, 1]] : []),
      make(_rng, on) {
        const [ex, ey] = exitOf(on)
        const cx = on.startsWith('RR') ? 1 : 0
        const p = new Path().to(cx, 0)
        const a = p.t
        p.in(cx, 1, 0.56, 'inout')
        const b = p.t
        p.to(ex, ey)
        return { path: p, s: { a, b, cx } }
      },
      draw(l, s) {
        const { g, pal } = l
        const x = s.cx
        const f = ferry(l, s)
        const ink = pal.yellow === pal.line ? pal.grey : pal.yellow
        square(g)
        landing(g, pal, -0.555, x - 0.44, 0)
        const y = 0.255 + f
        rect(g, x - 0.45, -0.45, 0.9, 1.9, pal.white)
        rect(g, x - 0.45, y, 0.9, 1.45 - y, ink)
        // It comes down with a dark one after it.
        rect(g, x - 0.45, -0.45, 0.9, Math.max(0, f * 0.9 - 0.18), pal.dark)
        line(g, pal.line, LINE, [x - 0.45, y], [x + 0.45, y])
        g.lineCap = 'square'
        line(g, pal.line, LINE, [x - 0.5, -0.5], [x + 0.5, -0.5], [x + 0.5, 0.5])
        line(g, pal.line, LINE, [x - 0.5, 0.5], [x - 0.5, 1.5], [x + 0.5, 1.5])
        landing(g, pal, x + 0.45, l.at(1e9).x + 0.055, 1)
        rect(g, x - 0.58, 0.62 + (1 - f) * 0.7, 0.16, 0.16, pal.red, pal.line, 0.05)
      },
    }),
  ],
  props: [],
}
function sides(g: G, pal: Pal, n: number): void {
  square(g, 'square')
  for (const y of [-0.5, 0.5]) line(g, pal.line, LINE, [-0.5, y], [n - 0.5, y])
}
