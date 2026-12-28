import type { Rng } from '../../../../../src/core/rng'
import { mixHex } from '../../parts'
import { H, W } from '../atlas'
import { TAU, curve, disc, line, oval, paint, poly, rect, round, say, type G, type Ground, type Pal, type Pt } from '../kit'

/**
 * What is a long way behind each of Machine's four worlds: a drawing board, an allotment, the offing and a showground.
 * Machine's hand with the ink left out of it. Nothing here is much darker than a shadow on the paper, so that whatever
 * has a line round it stands in front.
 */

type Scene = (g: G, p: Pal, rng: Rng, on: Ground) => void

const wash = (g: G, stops: [number, string][], y0 = 0, y1 = H): void => {
  const s = g.createLinearGradient(0, y0, 0, y1)
  for (const [at, ink] of stops) s.addColorStop(at, ink)
  g.fillStyle = s
  g.fillRect(-0.1, y0, W + 0.2, y1 - y0 + 0.1)
}
const dashed = (g: G, on: number[], draw: () => void): void => {
  g.save()
  g.lineCap = 'butt'
  g.setLineDash(on)
  draw()
  g.restore()
}

/** The emptiest places for something `r` across, the best of them first, and no two on top of each other. */
function clearings(on: Ground, rng: Rng, r: number, n: number): Pt[] {
  const at: { p: Pt; s: number }[] = []
  for (let y = 1; y <= H - 1; y += 0.5) for (let x = 1; x <= W - 1; x += 0.5) {
    let s = rng.next() * 1.6
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const d = Math.hypot(i + 0.5 - x, j + 0.5 - y)
      if (d < r && on.free(i, j)) s += 1 - (d / r) * 0.5
    }
    at.push({ p: [x, y], s })
  }
  at.sort((a, b) => b.s - a.s)
  const out: Pt[] = []
  for (const { p } of at) if (out.length < n && out.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > r * 1.8)) out.push(p)
  return out
}

/* ------------------------------------------------------------------ the drawing board */

const DRAFT = '500 $ ui-monospace, "SF Mono", Menlo, Consolas, monospace'

/** Somebody has been working something out, in hard pencil: two wheels, a crank, a spring, or how far a ball goes. */
export const board: Scene = (g, p, rng, on) => {
  wash(g, [[0, p.ground], [1, p.ground]])
  const at = (f: number) => mixHex(p.ground, p.ink, f)
  const paper = rng.pick(['dots', 'squares', 'rules', 'dots'] as const)
  if (paper === 'dots') for (let y = 0.5; y < H; y += 0.75) for (let x = 0.5; x < W; x += 0.75) { disc(g, x, y, 0.022); paint(g, at(0.2)) }
  if (paper === 'squares') {
    for (let x = 0; x <= W; x += 0.25) line(g, at(x % 1 ? 0.045 : 0.1), 0.012, [x, 0], [x, H])
    for (let y = 0; y <= H; y += 0.25) line(g, at(y % 1 ? 0.045 : 0.1), 0.012, [0, y], [W, y])
  }
  if (paper === 'rules') {
    for (let y = 0.75; y < H; y += 0.75) line(g, at(0.1), 0.02, [0, y], [W, y])
    line(g, mixHex(p.ground, p.b, 0.25), 0.025, [0.62, 0], [0.62, H])
  }
  const [hard, soft] = [at(0.24), at(0.15)]
  /** Whether there is clear paper for a word there: a machine hangs a little way down out of its own cell. */
  const room = (text: string, x: number, y: number) => {
    const half = text.length * 0.07
    return [x - half, x + half].every((a) => [y - 0.5, y + 0.12].every((b) => a < 0 || b < 0 || a >= W || b >= H || on.free(Math.floor(a), Math.floor(b))))
  }
  const note = (text: string, x: number, y: number) => { if (room(text, x, y)) say(g, text, x, y, 0.19, DRAFT, at(0.3)) }
  /** A line through the middle of something, long and short, and a way past the edge of it. */
  const centre = (a: Pt, b: Pt) => dashed(g, [0.26, 0.06, 0.05, 0.06], () => line(g, soft, 0.014, a, b))
  /** How long it is, with an arrow to each end, and what that comes to. */
  const measure = (a: Pt, b: Pt, text: string) => {
    const t = Math.atan2(b[1] - a[1], b[0] - a[0])
    line(g, soft, 0.014, a, b)
    for (const [[x, y], d] of [[a, 0], [b, Math.PI]] as const) { const q = t + d; poly(g, [[x, y], [x + Math.cos(q - 0.2) * 0.17, y + Math.sin(q - 0.2) * 0.17], [x + Math.cos(q + 0.2) * 0.17, y + Math.sin(q + 0.2) * 0.17]]); paint(g, hard) }
    const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    if (!room(text, mx, my)) return
    rect(g, mx - text.length * 0.07, my - 0.13, text.length * 0.14, 0.26, p.ground)
    note(text, mx, my + 0.01)
  }
  const cog = (x: number, y: number, r: number, turn: number) => {
    const n = Math.round(r / 0.085)
    const pts: Pt[] = []
    for (let i = 0; i < n; i++) for (const [q, d] of [[-0.3, -0.07], [-0.17, 0.08], [0.17, 0.08], [0.3, -0.07]]) { const a = turn + ((i + q) / n) * TAU; pts.push([x + Math.cos(a) * (r + d), y + Math.sin(a) * (r + d)]) }
    poly(g, pts)
    paint(g, null, hard, 0.02)
    dashed(g, [0.07, 0.05], () => { disc(g, x, y, r); paint(g, null, soft, 0.014) })
    for (const q of [0.76, 0.24, 0.12]) { disc(g, x, y, r * q); paint(g, null, hard, 0.016) }
    for (let i = 0; i < 5; i++) for (const e of [-0.05, 0.05]) { const a = turn + (i / 5) * TAU; const [c, s] = [Math.cos(a), Math.sin(a)]; line(g, soft, 0.014, [x + c * r * 0.24 - s * e * r, y + s * r * 0.24 + c * e * r], [x + c * r * 0.76 - s * e * 1.6 * r, y + s * r * 0.76 + c * e * 1.6 * r]) }
    centre([x - r * 1.24, y], [x + r * 1.24, y])
    centre([x, y - r * 1.24], [x, y + r * 1.24])
    return n
  }
  const sheets: ((x: number, y: number) => void)[] = [
    (x, y) => {
      const r = rng.range(0.92, 1.1)
      const a = rng.range(-0.9, -0.3)
      const n = cog(x - 0.35, y + 0.15, r, 0)
      const q = r * 0.5
      const m = cog(x - 0.35 + Math.cos(a) * (r + q), y + 0.15 + Math.sin(a) * (r + q), q, a + Math.PI / Math.round(q / 0.085))
      measure([x - 0.35 - r, y + r + 0.5], [x - 0.35 + r, y + r + 0.5], `⌀ ${n}`)
      note(`${n} : ${m}`, x - 0.35 + Math.cos(a) * (r + q) + 0.1, y + 0.15 + Math.sin(a) * (r + q) - q - 0.3)
    },
    (x, y) => {
      // Where the crank is, a twelfth of a turn at a time, and where that puts the block.
      const [cx, r, rod] = [x - 0.95, 0.52, 1.6]
      disc(g, cx, y, r)
      paint(g, null, soft, 0.014)
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU
        const pin: Pt = [cx + Math.cos(a) * r, y + Math.sin(a) * r]
        const block = pin[0] + Math.sqrt(rod * rod - (pin[1] - y) ** 2)
        line(g, i === 10 ? hard : soft, i === 10 ? 0.03 : 0.01, [cx, y], pin, [block, y])
        disc(g, pin[0], pin[1], 0.035)
        paint(g, p.ground, hard, 0.014)
        if (i === 10) { rect(g, block - 0.2, y - 0.17, 0.42, 0.34, p.ground, hard, 0.024); disc(g, block, y, 0.045); paint(g, null, hard, 0.02) }
      }
      disc(g, cx, y, 0.09)
      paint(g, p.ground, hard, 0.024)
      centre([cx - r - 0.25, y], [cx + r + rod + 0.35, y])
      for (const d of [-0.2, 0.2]) line(g, hard, 0.02, [cx + rod - r - 0.2, y + d], [cx + rod + r + 0.26, y + d])
      measure([cx + rod - r, y + 0.62], [cx + rod + r, y + 0.62], '2 r')
    },
    (x, y) => {
      // How high it comes back each time, less a fifth.
      const floor = y + 0.75
      line(g, hard, 0.024, [x - 1.7, floor], [x + 1.75, floor])
      for (let i = 0; i < 15; i++) line(g, soft, 0.012, [x - 1.62 + i * 0.235, floor], [x - 1.74 + i * 0.235, floor + 0.12])
      let [from, high] = [x - 1.75, 1.6]
      let last: Pt = [-9, -9]
      for (let b = 0; b < 4; b++) {
        const long = Math.sqrt(high) * 0.72
        const start = b ? 0 : 0.5
        const arc: Pt[] = []
        for (let i = 0; i <= 14; i++) { const f = start + ((1 - start) * i) / 14; arc.push([from + (f - start) * long, floor - 0.11 - high * 4 * f * (1 - f)]) }
        dashed(g, [0.07, 0.05], () => { curve(g, arc); paint(g, null, soft, 0.014) })
        for (const q of arc) if (Math.hypot(q[0] - last[0], q[1] - last[1]) > 0.3) { last = q; disc(g, q[0], q[1], 0.1); paint(g, mixHex(p.ground, '#1f4fe0', 0.08), hard, 0.016) }
        from += (1 - start) * long
        high *= 0.64
      }
      measure([x - 1.62, floor - 1.73], [x - 1.62, floor], 'h')
      note('0.8 h', x + 0.72, y - 0.5)
    },
    (x, y) => {
      // A spring, wound and measured.
      const [n, r, long] = [7, 0.36, 2.3]
      const x0 = x - long / 2
      const back: Pt[] = []
      for (let i = 0; i <= n * 12; i++) { const a = (i / 12) * TAU; back.push([x0 + (i / (n * 12)) * long + Math.cos(a) * 0.09, y + Math.sin(a) * r]) }
      curve(g, back)
      paint(g, null, hard, 0.075)
      paint(g, null, p.ground, 0.042)
      centre([x0 - 0.35, y], [x0 + long + 0.35, y])
      for (const q of [x0, x0 + long]) line(g, soft, 0.012, [q, y + r + 0.06], [q, y + r + 0.46])
      measure([x0, y + r + 0.36], [x0 + long, y + r + 0.36], `${n} turns`)
      measure([x0 + long + 0.34, y - r], [x0 + long + 0.34, y + r], 'd')
    },
  ]
  for (const [x, y] of clearings(on, rng, 1.9, 3)) {
    const k = rng.int(0, sheets.length)
    const [draw] = sheets.splice(k, 1)
    draw(Math.max(1.9, Math.min(W - 1.9, x)), Math.max(1.5, Math.min(H - 1.6, y)))
  }
}

/* ------------------------------------------------------------------ the allotment */

/** A ridge from one side to the other. */
function ridge(rng: Rng, y: number, up: number, n: number): (x: number) => number {
  const k = Array.from({ length: 3 }, (_, i) => [rng.range(0.6, 1.3) * (i + n) * 0.34, rng.range(0, TAU), 1 / (i + 1.4)])
  return (x) => y - up * k.reduce((s, [w, o, a]) => s + Math.sin(x * w + o) * a, 0) * 0.62
}
function land(g: G, at: (x: number) => number, fill: string): void {
  g.beginPath()
  g.moveTo(-0.1, H + 0.1)
  for (let x = -0.1; x <= W + 0.11; x += 0.1) g.lineTo(x, at(x))
  g.lineTo(W + 0.1, H + 0.1)
  g.closePath()
  paint(g, fill)
}
/** A cloud with a flat foot, `w` across. */
function cloud(g: G, x: number, y: number, w: number, fill: string): void {
  round(g, x - w / 2, y - w * 0.09, w, w * 0.16, w * 0.08)
  g.moveTo(x - w * 0.04, y - w * 0.06)
  g.arc(x - w * 0.2, y - w * 0.06, w * 0.16, 0, TAU)
  g.moveTo(x + w * 0.24, y - w * 0.13)
  g.arc(x + w * 0.03, y - w * 0.13, w * 0.21, 0, TAU)
  g.moveTo(x + w * 0.39, y - w * 0.05)
  g.arc(x + w * 0.26, y - w * 0.05, w * 0.13, 0, TAU)
  paint(g, fill)
}

/** Three hills, the nearest dug over, with a shed on one of them and the sun not far up. */
export const allotment: Scene = (g, p, rng) => {
  const at = (f: number, ink = p.a) => mixHex(p.ground, ink, f)
  wash(g, [[0, at(0.3, '#8ec3dc')], [0.55, at(0.05, '#8ec3dc')], [1, p.ground]], 0, 4.4)
  const sun: Pt = [rng.range(1.4, W - 1.4), rng.range(1.0, 1.7)]
  disc(g, sun[0], sun[1], 0.86)
  paint(g, at(0.13, p.c))
  disc(g, sun[0], sun[1], 0.54)
  paint(g, at(0.36, p.c))
  const white = mixHex(p.ground, '#ffffff', 0.7)
  for (let i = 0; i < 3; i++) cloud(g, (i + rng.range(0.15, 0.85)) * (W / 3), rng.range(0.5, 2.3), rng.range(0.9, 1.6), white)
  const [far, mid, near] = [ridge(rng, 3.5, 0.42, 1), ridge(rng, 4.4, 0.36, 1.5), ridge(rng, 5.4, 0.26, 1)]
  land(g, far, at(0.13))
  // Poplars in a row along it, and then a wood.
  const row0 = rng.range(0.4, 5)
  for (let i = 0; i < 7; i++) { const x = row0 + i * 0.3; oval(g, x, far(x) - 0.22, 0.075, 0.3); paint(g, at(0.21)) }
  land(g, mid, at(0.2))
  for (let i = 0; i < 9; i++) {
    const x = rng.range(0.2, W - 0.2)
    const s = rng.range(0.16, 0.27)
    line(g, at(0.24, p.ink), 0.03, [x, mid(x) + 0.03], [x, mid(x) - s])
    disc(g, x, mid(x) - s * 1.5, s)
    paint(g, at(rng.range(0.27, 0.34)))
  }
  // The shed, with its door shut.
  const x = rng.range(1.2, W - 2)
  const y = mid(x + 0.35) + 0.16
  rect(g, x, y - 0.52, 0.8, 0.56, at(0.28, p.b))
  poly(g, [[x - 0.1, y - 0.5], [x + 0.14, y - 0.84], [x + 0.72, y - 0.84], [x + 0.92, y - 0.5]])
  paint(g, at(0.46, p.b))
  rect(g, x + 0.12, y - 0.38, 0.2, 0.42, at(0.2, p.ink))
  rect(g, x + 0.46, y - 0.36, 0.2, 0.16, white)
  // Ends of rows, dug towards you.
  land(g, near, at(0.27))
  g.save()
  g.beginPath()
  g.moveTo(-0.1, H + 0.1)
  for (let q = -0.1; q <= W + 0.11; q += 0.1) g.lineTo(q, near(q))
  g.lineTo(W + 0.1, H + 0.1)
  g.clip()
  const eye = rng.range(2, W - 2)
  for (let i = -16; i <= 16; i++) { curve(g, [[eye + i * 0.3, 4.6], [eye + i * 0.52, 5.7], [eye + i * 0.98, H + 0.2]]); paint(g, null, at(i % 2 ? 0.34 : 0.21), 0.075) }
  g.restore()
  // A fence along the top of them.
  const post = (q: number, up: number): Pt => [q, near(q) - up]
  for (const up of [0.1, 0.2]) { const rail: Pt[] = []; for (let q = -0.1; q < W + 0.3; q += 0.45) rail.push(post(q, up)); curve(g, rail); paint(g, null, at(0.3, p.ink), 0.022) }
  for (let q = 0.12; q < W; q += 0.45) line(g, at(0.3, p.ink), 0.04, post(q, -0.03), post(q, 0.28))
}

/* ------------------------------------------------------------------ the offing */

/** The sea to the edge of it, with the land going down on one side and a few sails that are not coming here. */
export const offing: Scene = (g, p, rng) => {
  const at = (f: number, ink = p.a) => mixHex(p.ground, ink, f)
  const dark = parseInt(p.ground.slice(3, 5), 16) < 110
  const edge = rng.range(2.5, 3.2)
  wash(g, [[0, at(dark ? 0.0 : 0.17)], [1, at(dark ? 0.2 : 0.02)]], 0, edge)
  const sun: Pt = [rng.range(1.6, W - 1.6), edge - rng.range(0.3, 1.2)]
  disc(g, sun[0], sun[1], 0.95)
  paint(g, at(0.1, p.c))
  disc(g, sun[0], sun[1], 0.62)
  paint(g, at(dark ? 0.4 : 0.36, p.c))
  const pale = dark ? at(0.1, p.ink) : mixHex(p.ground, '#ffffff', 0.72)
  for (let i = 0; i < 6; i++) { const [x, y, w] = [rng.range(-0.4, W - 0.6), rng.range(0.35, edge - 0.55), rng.range(0.9, 2.4)]; round(g, x, y, w, 0.11, 0.055); paint(g, pale); round(g, x + w * 0.22, y + 0.09, w * 0.62, 0.09, 0.045); paint(g, pale) }
  // The head, with a village on it and its own small light.
  const side = rng.bool() ? 1 : -1
  const from = side > 0 ? 0 : W
  const top = (d: number): Pt => [from + side * d, edge - (d < 1.5 ? 0.62 - d * 0.1 : Math.max(0, 0.47 - (d - 1.5) * 0.33) + Math.sin(d * 5) * 0.02)]
  const head: Pt[] = [[from - side * 0.2, edge + 0.02], [from - side * 0.2, edge - 0.62]]
  for (let d = 0; d <= 2.9; d += 0.1) head.push(top(d))
  head.push([from + side * 3, edge + 0.02])
  poly(g, head)
  paint(g, at(0.17, p.ink))
  for (let i = 0; i < 5; i++) { const [x, y] = top(0.25 + i * 0.27); const h = 0.13 + ((i * 7) % 3) * 0.04; rect(g, x - 0.09, y - h, 0.18, h + 0.05, at(0.25, p.ink)); poly(g, [[x - 0.12, y - h], [x, y - h - 0.11], [x + 0.12, y - h]]); paint(g, at(0.36, p.b)) }
  { const [x, y] = top(2.25); rect(g, x - 0.045, y - 0.36, 0.09, 0.4, at(0.3, p.ink)); disc(g, x, y - 0.4, 0.07); paint(g, at(0.6, p.c)) }
  // The sea, darker as it comes in, and the sun on it.
  const bands = 5
  for (let b = 0; b < bands; b++) {
    const y = edge + (H - edge) * (b / bands) ** 1.35
    const [long, high, o] = [0.45 + b * 0.16, b ? 0.025 + b * 0.012 : 0, rng.range(0, 1)]
    g.beginPath()
    g.moveTo(-0.1, H + 0.1)
    for (let x = -0.1; x <= W + 0.11; x += 0.05) g.lineTo(x, y - Math.abs(Math.sin((x / long + o) * Math.PI)) * high)
    g.lineTo(W + 0.1, H + 0.1)
    g.closePath()
    paint(g, at((dark ? 0.16 : 0.1) + b * (dark ? 0.045 : 0.05)))
  }
  for (let i = 0; i < 13; i++) { const f = i / 13; const w = (0.5 - f * 0.18) * rng.range(0.5, 1.2); round(g, sun[0] - w + rng.range(-0.2, 0.2), edge + 0.08 + f * 2.5, w * 2, 0.045, 0.02); paint(g, at(0.34 - f * 0.18, p.c)) }
  for (let i = 0; i < 4; i++) {
    const x = side > 0 ? rng.range(3.4, W - 0.4) : rng.range(0.4, W - 3.4)
    const s = rng.range(0.16, 0.27)
    poly(g, [[x, edge - s * 1.6], [x, edge - 0.03], [x + s, edge - 0.03]])
    paint(g, at(0.3, p.ink))
    poly(g, [[x - 0.03, edge - s * 1.25], [x - 0.03, edge - 0.03], [x - s * 0.62, edge - 0.03]])
    paint(g, at(0.2, p.ink))
    line(g, at(0.36, p.ink), 0.035, [x - s * 0.7, edge], [x + s, edge])
  }
  for (let i = 0; i < 24; i++) { const [x, y] = [rng.range(0.1, W - 0.5), rng.range(edge + 0.5, H - 0.2)]; curve(g, [[x, y], [x + 0.09, y - 0.045], [x + 0.18, y], [x + 0.27, y - 0.045], [x + 0.36, y]]); paint(g, null, at(dark ? 0.3 : 0.24, p.ink), 0.022) }
}

/* ------------------------------------------------------------------ the showground */

/** The rest of the fair, a field away: tents, another wheel, a coaster, and the glow over all of it. */
export const showground: Scene = (g, p, rng) => {
  const at = (f: number, ink = p.e) => mixHex(p.ground, ink, f)
  const foot = 5.75
  const lamps = [p.a, p.b, p.c, p.d]
  wash(g, [[0, mixHex(p.ground, '#000000', 0.28)], [0.45, p.ground], [1, at(0.95)]], 0, foot)
  for (let n = 0; n < 90; n++) { const y = rng.next() ** 1.4 * (foot - 0.9); g.globalAlpha = 0.15 + rng.next() * 0.45; disc(g, rng.range(0, W), y, 0.012 + rng.next() * 0.016); paint(g, p.ink) }
  g.globalAlpha = 1
  // Two lights that go up and find nothing.
  const lit = rng.range(2, W - 2)
  for (const [a, w] of [[rng.range(-0.62, -0.25), 0.075], [rng.range(0.2, 0.6), 0.06]]) {
    const beam = g.createLinearGradient(lit, foot, lit + Math.sin(a) * 6, foot - Math.cos(a) * 6)
    beam.addColorStop(0, at(0.17, p.ink) + '66')
    beam.addColorStop(1, p.ground + '00')
    poly(g, [[lit, foot], [lit + Math.sin(a - w) * 7, foot - Math.cos(a - w) * 7], [lit + Math.sin(a + w) * 7, foot - Math.cos(a + w) * 7]])
    paint(g, beam)
  }
  const far = at(1.0)
  const near = mixHex(p.ground, '#000000', 0.36)
  const lamp = (x: number, y: number, i: number, r = 0.028) => { disc(g, x, y, r * 2.4); g.globalAlpha = 0.16; paint(g, lamps[i & 3]); g.globalAlpha = 0.75; disc(g, x, y, r); paint(g, lamps[i & 3]); g.globalAlpha = 1 }
  // The far side of the field.
  const wheel = rng.range(1.4, W - 1.4)
  for (const r of [0.98, 0.86]) { disc(g, wheel, foot - 1.2, r); paint(g, null, far, 0.035) }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line(g, far, 0.022, [wheel, foot - 1.2], [wheel + Math.cos(a) * 0.98, foot - 1.2 + Math.sin(a) * 0.98]) }
  poly(g, [[wheel - 0.5, foot], [wheel - 0.05, foot - 1.2], [wheel + 0.05, foot - 1.2], [wheel + 0.5, foot], [wheel + 0.4, foot], [wheel, foot - 1.08], [wheel - 0.4, foot]])
  paint(g, far)
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + 0.13; lamp(wheel + Math.cos(a) * 0.98, foot - 1.2 + Math.sin(a) * 0.98, i) }
  const ups = (x: number) => foot - 0.42 - 0.3 * Math.sin(x * 1.9 + lit) - 0.16 * Math.sin(x * 3.1 + wheel)
  const track: Pt[] = []
  for (let x = -0.2; x <= W + 0.3; x += 0.15) { track.push([x, ups(x)]); line(g, far, 0.014, [x, ups(x)], [x, foot]) }
  curve(g, track)
  paint(g, null, far, 0.045)
  // This side of it: tents, each with a flag up.
  rect(g, -0.1, foot - 0.02, W + 0.2, H - foot + 0.2, near)
  for (let x = rng.range(-0.5, 0.1), i = 0; x < W + 0.4; i++) {
    const w = rng.range(0.85, 1.5)
    const h = w * rng.range(0.42, 0.62)
    const wall = foot - 0.02 + rng.range(0.05, 0.2)
    poly(g, [[x, wall], [x + w * 0.3, wall - h * 0.44], [x + w / 2, wall - h], [x + w * 0.7, wall - h * 0.44], [x + w, wall], [x + w * 0.94, H], [x + w * 0.06, H]])
    paint(g, near)
    for (const q of [0.24, 0.42, 0.58, 0.76]) line(g, at(0.55), 0.02, [x + w / 2, wall - h], [x + w * (0.5 + (q - 0.5) * 0.42), wall - h * 0.44], [x + w * q, wall])
    line(g, near, 0.028, [x + w / 2, wall - h], [x + w / 2, wall - h - 0.2])
    poly(g, [[x + w / 2, wall - h - 0.2], [x + w / 2 + 0.17, wall - h - 0.145], [x + w / 2, wall - h - 0.09]])
    paint(g, at(0.6, lamps[i & 3]))
    for (let q = 0; q <= 5; q++) lamp(x + (w * q) / 5, wall + 0.035 * Math.sin((q / 5) * Math.PI), q + i, 0.021)
    x += w + rng.range(0.02, 0.3)
  }
}
