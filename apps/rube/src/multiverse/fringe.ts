import { W, hash, type Atlas, type RealmId } from './atlas'
import { star, taper } from './figures'
import { claws } from './great/middle'
import { TAU, curve, disc, frame, line, paint, poly, rect, type G, type Pal, type Pt, type Rng } from './kit'

/**
 * What a realm does at its edges. No border here is quite kept to: one of the two sides always gets a little way over
 * into the other, in its own manner. Foam runs up, pixels crumble off, gold curls, grass comes through.
 *
 * Each is drawn with the border along y = 0, from x = 0 to `len`, and the ground it is getting into below it, which is
 * sometimes one of its `own` kind.
 */
type Fringe = (g: G, pal: Pal, rng: Rng, len: number, own: boolean) => void

/** Which side of a border gets over it: the left one or the upper one, or else the other. */
export const over = (atlas: Atlas, i: number, j: number, upright: boolean): boolean => hash(atlas.n, i, j, upright ? 41 : 42) < 0.5

/** Along the border in steps of about `step`, unevenly. */
function along(rng: Rng, len: number, step: number, fn: (x: number, w: number, n: number) => void): void {
  let n = 0
  for (let x = -step * rng.next(); x < len; n++) {
    const w = step * rng.range(0.7, 1.35)
    fn(x, w, n)
    x += w
  }
}
/** An edge that wanders between two depths, closed off behind the border. */
function ragged(rng: Rng, len: number, step: number, lo: number, hi: number): Pt[] {
  const pts: Pt[] = [[-0.3, -0.2], [-0.3, rng.range(lo, hi)]]
  along(rng, len, step, (x) => pts.push([x, rng.range(lo, hi)]))
  pts.push([len + 0.3, rng.range(lo, hi)], [len + 0.3, -0.2])
  return pts
}
/** Its own shadow, then the thing. */
function lying(g: G, fill: string, shape: () => void, ink?: string, lw = 0.04, lift = 0.05): void {
  g.save()
  g.translate(0, lift)
  shape()
  paint(g, 'rgba(20,14,10,0.2)')
  g.restore()
  shape()
  paint(g, fill, ink, lw)
}
const scallops = (g: G, x0: number, w: number, n: number) => {
  g.beginPath()
  g.moveTo(x0, -0.2)
  g.lineTo(x0, 0)
  for (let i = 0; i < n; i++) g.arc(x0 + (i + 0.5) * w, 0, w / 2, Math.PI, 0, true)
  g.lineTo(x0 + n * w, -0.2)
  g.closePath()
}
function curl(g: G, x: number, y: number, r: number, turns: number, a: number, d: 1 | -1): G {
  const pts: Pt[] = []
  const n = Math.ceil(turns * 14)
  for (let i = 0; i <= n; i++) { const f = i / n; const q = r * (0.08 + 0.92 * f); pts.push([x + Math.cos(a + d * f * turns * TAU) * q, y + Math.sin(a + d * f * turns * TAU) * q]) }
  return curve(g, pts)
}

export const FRINGE: Record<RealmId, Fringe> = {
  cave(g, p, rng, len) {
    // Rock, and red earth blown off it.
    const e = ragged(rng, len, 0.2, 0.06, 0.24)
    lying(g, p.ground, () => poly(g, e))
    for (let i = 0; i < len * 90; i++) { const y = Math.abs(rng.next() + rng.next() - 1) * 0.62; disc(g, rng.next() * len, y, rng.range(0.006, 0.022)); paint(g, rng.pick([p.red, p.ochre, p.ochre, p.ground, p.dark])) }
  },
  nile(g, p, rng, len, own) {
    // A hem of lotus, bud and flower. A wall of its own kind has a border there already, that has to come off for it.
    if (own && len === W) rect(g, 0, 0, len, 0.44, p.white, p.ink, 0.03)
    lying(g, p.ground, () => poly(g, [[0, -0.2], [len, -0.2], [len, 0.07], [0, 0.07]]))
    const n = Math.round(len / 0.36)
    const w = len / n
    for (let i = 0; i < n; i++) frame(g, (i + 0.5) * w, 0.06, 0, () => {
      if (i % 2) { curve(g, [[-0.07, 0], [-0.09, 0.14], [0, 0.32], [0.09, 0.14], [0.07, 0]], true); paint(g, i % 4 === 1 ? p.gold : p.red, p.ink, 0.022) }
      else for (const [a, c] of [[-0.62, p.green], [0.62, p.green], [-0.3, p.white], [0.3, p.white], [0, p.green]] as const) frame(g, 0, 0, a, () => { curve(g, [[0, 0], [-0.06, 0.16], [0, 0.3], [0.06, 0.16]], true); paint(g, c, p.ink, 0.02) })
    })
    rect(g, -0.1, -0.1, len + 0.2, 0.17, p.gold, p.ink, 0.024)
    void rng
  },
  attic(g, p, _rng, len) {
    // The running dog.
    const n = Math.round(len / 0.42)
    const w = len / n
    const wave = () => {
      g.beginPath()
      g.moveTo(-0.1, -0.2)
      g.lineTo(-0.1, 0.1)
      for (let i = 0; i < n; i++) {
        const x = i * w
        g.bezierCurveTo(x + w * 0.2, 0.1, x + w * 0.16, 0.36, x + w * 0.58, 0.36)
        g.bezierCurveTo(x + w * 0.98, 0.36, x + w * 0.96, 0.15, x + w * 0.66, 0.17)
        g.bezierCurveTo(x + w * 0.86, 0.2, x + w * 0.8, 0.3, x + w * 0.6, 0.27)
        g.bezierCurveTo(x + w * 0.42, 0.24, x + w * 0.5, 0.08, x + w, 0.1)
      }
      g.lineTo(len + 0.1, -0.2)
      g.closePath()
    }
    lying(g, p.ink, wave)
    line(g, p.ground, 0.03, [0, 0.04], [len, 0.04])
  },
  codex(g, p, rng, len) {
    // Out of the margin.
    const e = ragged(rng, len, 0.16, 0.05, 0.12)
    lying(g, p.ground, () => poly(g, e))
    const stem: Pt[] = []
    for (let i = 0; i <= Math.round(len * 3); i++) stem.push([i / 3, 0.17 + Math.sin(i * 1.15) * 0.1])
    curve(g, stem)
    paint(g, null, p.ink, 0.07)
    paint(g, null, p.green, 0.036)
    along(rng, len, 0.3, (x, _w, n) => {
      const y = 0.17 + Math.sin(x * 3 * 1.15) * 0.1
      const down = n % 2 ? 1 : -0.7
      if (n % 5 === 3) { for (let k = 0; k < 5; k++) { disc(g, x + Math.cos((k / 5) * TAU) * 0.055, y + 0.12 + Math.sin((k / 5) * TAU) * 0.055, 0.045); paint(g, p.red, p.ink, 0.014) } disc(g, x, y + 0.12, 0.034); paint(g, p.gold, p.ink, 0.012) }
      else frame(g, x, y, rng.range(-0.5, 0.5), () => { curve(g, [[0, 0], [-0.075, 0.1 * down], [0, 0.24 * down], [0.075, 0.1 * down]], true); paint(g, n % 3 ? p.green : p.gold, p.ink, 0.018) })
    })
  },
  vinci(g, p, rng, len) {
    // The next sheet, torn.
    const e = ragged(rng, len, 0.13, 0.12, 0.3)
    lying(g, p.wash, () => poly(g, e))
    poly(g, e.map(([x, y]) => [x, y > 0 ? y - 0.035 : y] as Pt))
    paint(g, p.ground)
  },
  ukiyo(g, p, rng, len) {
    // It breaks over.
    along(rng, len, 0.9, (x, w, n) => {
      const h = n % 2 ? 0.3 : 0.42
      const swell = () => { g.beginPath(); g.moveTo(x - 0.16, -0.2); g.lineTo(x - 0.16, 0.04); g.bezierCurveTo(x + w * 0.3, 0.02, x + w * 0.36, h, x + w * 0.84, h); g.bezierCurveTo(x + w * 1.16, h, x + w * 1.1, h * 0.5, x + w * 0.9, h * 0.52); g.bezierCurveTo(x + w * 1.02, h * 0.2, x + w, 0.04, x + w + 0.2, -0.2); g.closePath() }
      lying(g, n % 3 === 1 ? p.pale : p.sea, swell, p.ink, 0.03)
      for (const q of [0.35, 0.65]) { g.beginPath(); g.moveTo(x, 0.0); g.bezierCurveTo(x + w * 0.4, 0, x + w * 0.46, h * q, x + w * 0.8, h * q); paint(g, null, p.foam, 0.024) }
      // The foam along the top of it, and the claws that hang from that where it comes over.
      g.save()
      g.translate(x, 0)
      g.scale(w, h)
      g.beginPath()
      g.moveTo(0.4, 0.7)
      g.bezierCurveTo(0.52, 0.92, 0.66, 1.04, 0.86, 1.04)
      g.bezierCurveTo(1.14, 1.04, 1.27, 0.74, 1.22, 0.42)
      claws(g, [1.22, 0.42], [[[1.08, 0.06], -0.22, [1.09, 0.5], -0.16], [[0.9, 0.16], -0.3, [0.95, 0.64], -0.16], [[0.7, 0.42], -0.3, [0.76, 0.8], -0.16], [[0.46, 0.5], -0.26, [0.4, 0.7], -0.1]])
      g.closePath()
      g.restore()
      paint(g, p.foam, p.ink, 0.024)
    })
  },
  arcade(g, p, rng, len) {
    // Bits of it come off.
    const q = 0.125
    for (let i = 0; i < len / q; i++) {
      const h = rng.int(0, 3) + (Math.sin(i * 0.7) > 0.2 ? 1 : 0)
      if (h) rect(g, i * q - 0.002, -0.01, q + 0.004, h * q + 0.01, i % 5 ? p.ground : p.brick)
      if (rng.bool(0.4)) rect(g, i * q, h * q, q, q, rng.pick([p.pink, p.green, p.ground, p.yellow, p.brick]))
      if (rng.bool(0.22)) rect(g, i * q, (h + rng.int(1, 4)) * q, q, q, rng.pick([p.ground, p.pink, p.lit, p.ground]))
    }
  },
  pop(g, p, rng, len) {
    // A bang from next door.
    const pts: Pt[] = [[-0.4, -0.2]]
    along(rng, len, 0.32, (x, w, n) => { pts.push([x, 0.05], [x + w / 2, n % 2 ? 0.26 : 0.42]) })
    pts.push([len + 0.3, 0.05], [len + 0.4, -0.2])
    g.lineJoin = 'miter'
    poly(g, pts)
    paint(g, p.yellow)
    g.save()
    g.clip()
    for (let y = 0; y < 5; y++) for (let x = 0; x < len / 0.09; x++) { disc(g, (x + (y % 2) / 2) * 0.09, y * 0.07, 0.034 * (1 - y / 6)); paint(g, p.red) }
    g.restore()
    poly(g, pts)
    paint(g, null, p.ink, 0.045)
  },
  mobile(g, p, rng, len) {
    // Wire, looking for something to hang from.
    const e = ragged(rng, len, 1.4, 0.1, 0.2)
    lying(g, p.ground, () => curve(g, e, true), undefined, 0, 0.07)
    // It hangs down whichever side it comes in from, and so nothing comes up from below.
    const { a, b } = g.getTransform()
    const turn = Math.atan2(b, a)
    if (Math.cos(turn) < -0.5) return
    along(rng, len, 1.7, (x, _w, n) => {
      const l = rng.range(0.14, 0.26)
      line(g, p.wire, 0.016, [x, 0.08], [x + 0.02, 0.1 + l])
      frame(g, x + 0.02, 0.1 + l, rng.range(-0.5, 0.5) - turn, () => { curve(g, [[0, 0], [-0.075, 0.07], [0, 0.17], [0.08, 0.08]], true); paint(g, [p.red, p.black, p.yellow, p.white][n % 4]) })
    })
  },
  stijl(g, p, rng, len) {
    // A few more fields of it.
    along(rng, len, 0.85, (x, w, n) => {
      const h = [0.18, 0.42, 0.1, 0.3][n % 4]
      rect(g, x, -0.1, w, h + 0.1, n % 4 === 1 ? rng.pick([p.red, p.yellow === p.line ? p.grey : p.yellow]) : n % 4 === 3 ? rng.pick([p.grey, p.dark]) : p.ground, p.line, 0.055)
    })
  },
  bauhaus(g, p, rng, len) {
    // Circle, square, triangle, in some order.
    const w = 0.42
    lying(g, p.ground, () => poly(g, [[0, -0.2], [len, -0.2], [len, 0.05], [0, 0.05]]))
    for (let i = 0; i < len / w; i++) {
      const c = [p.red, p.ochre, p.grey][rng.int(0, 3)]
      const x = i * w
      const k = rng.int(0, 5)
      if (k === 0) { g.beginPath(); g.arc(x + w / 2, 0.05, w / 2, 0, Math.PI); g.closePath(); paint(g, c) }
      else if (k === 1) { poly(g, [[x, 0.05], [x + w, 0.05], [x + (rng.bool() ? 0 : w), 0.05 + w * 0.8]]); paint(g, c) }
      else if (k === 2) { g.beginPath(); g.moveTo(x, 0.05); g.arc(x, 0.05, w * 0.9, 0, Math.PI / 2); g.closePath(); paint(g, c) }
      else if (k === 3) for (let n = 0; n < 4; n++) rect(g, x + (n * w) / 4, 0.05, w / 8, w * (0.75 - n * 0.14), p.grey)
    }
  },
  seurat(g, p, rng, len) {
    for (let i = 0; i < len * 420; i++) {
      const y = rng.next() ** 1.9 * 0.62
      disc(g, rng.next() * len, y, rng.range(0.018, 0.033))
      paint(g, rng.pick([p.sun, p.lawn, p.shade, p.lawn, '#e8935a', p.water, '#d8cf6a', '#574a72']))
    }
  },
  haring(g, p, rng, len) {
    // The crowd is getting in.
    const arms: { x: number; h: number; c: string }[] = []
    along(rng, len, 0.52, (x, _w, n) => arms.push({ x: x + 0.2, h: rng.range(0.16, 0.36), c: [p.a, p.b, p.c, p.d][n % 4] }))
    g.lineCap = 'round'
    for (const { x, h, c } of arms) {
      line(g, p.ink, 0.2, [x, -0.2], [x, h])
      line(g, c, 0.11, [x, -0.2], [x, h])
      for (const a of [0.9, Math.PI / 2, Math.PI - 0.9]) line(g, p.ink, 0.035, [x + Math.cos(a) * 0.17, h + Math.sin(a) * 0.17], [x + Math.cos(a) * 0.25, h + Math.sin(a) * 0.25])
    }
    rect(g, -0.1, -0.2, len + 0.2, 0.25, p.ground)
    line(g, p.ink, 0.045, [-0.1, 0.05], [len + 0.1, 0.05])
  },
  op(g, p, rng, len) {
    // The board loses its squares one at a time.
    const q = 0.125
    for (let y = 0; y < 5; y++) for (let x = 0; x < len / q; x++) if (rng.bool([1, 0.92, 0.66, 0.36, 0.14][y])) { const s = q * (1 - y * 0.1) + 0.003; rect(g, x * q + (q - s) / 2, y * q + (q - s) / 2 - 0.004, s, s, (x + y) & 1 ? p.black : p.white) }
  },
  matisse(g, p, rng, len) {
    // Weed, cut in one go.
    along(rng, len, 1.5, (x, w, n) => {
      const hue = [p.pink, p.green, p.orange, p.violet, p.yellow][(n + rng.int(0, 2)) % 5]
      lying(g, hue, () => {
        const pts: Pt[] = [[x - 0.06, -0.2]]
        const k = Math.max(3, Math.round(w / 0.3))
        for (let i = 0; i < k; i++) { const a = x + (i / k) * w; const s = w / k; const h = 0.26 + 0.16 * Math.sin((i + 0.5) / k * Math.PI) + rng.range(-0.04, 0.04); pts.push([a + s * 0.1, 0.05], [a + s * 0.2, h * 0.8], [a + s * 0.5, h], [a + s * 0.8, h * 0.78], [a + s * 0.86, 0.06]) }
        pts.push([x + w + 0.06, -0.2])
        curve(g, pts, true)
      }, undefined, 0, 0.03)
    })
  },
  agit(g, p, rng, len) {
    along(rng, len, 0.74, (x, w, n) => { poly(g, n % 2 ? [[x, -0.05], [x + w * 0.9, -0.05], [x + w * 0.2, 0.44]] : [[x, -0.05], [x + w, -0.05], [x + w * 0.86, 0.24]]); paint(g, n % 2 ? p.red : p.ink) })
    rect(g, -0.1, -0.1, len + 0.2, 0.145, p.ink)
  },
  klimt(g, p, rng, len) {
    // Leaf, laid too far, and a flower on it here and there.
    for (let y = 0; y < 3; y++) for (let x = 0; x < len / 0.13; x++) if (rng.bool([1, 0.7, 0.3][y])) rect(g, x * 0.13, y * 0.13 - 0.01, 0.134, 0.142, rng.pick([p.gold, p.ground, p.lit, p.amber, p.gold]))
    along(rng, len, 1.86, (x) => { disc(g, x, 0.13, 0.05); paint(g, p.rust, p.umber, 0.014); disc(g, x, 0.13, 0.022); paint(g, p.lit) })
  },
  gogh(g, p, rng, len) {
    g.lineCap = 'round'
    for (let i = 0; i < len * 120; i++) {
      const y = rng.next() ** 1.5 * 0.5
      const x = rng.next() * len
      const a = Math.sin(x * 2.3) * 0.7 + y * 2.2
      line(g, rng.pick([p.teal, p.mid, p.dark, p.green, p.teal, p.yellow, p.pale]), rng.range(0.03, 0.05), [x, y], [x + Math.cos(a) * 0.17, y + Math.sin(a) * 0.17])
    }
  },
  workshop(g, p, _rng, len) {
    // The rack that all of it runs on.
    const n = Math.round(len / 0.3)
    const w = len / n
    const pts: Pt[] = [[-0.1, -0.2], [-0.1, 0.08]]
    for (let i = 0; i < n; i++) pts.push([i * w + w * 0.12, 0.08], [i * w + w * 0.26, 0.24], [i * w + w * 0.6, 0.24], [i * w + w * 0.74, 0.08])
    pts.push([len + 0.1, 0.08], [len + 0.1, -0.2])
    lying(g, p.a, () => poly(g, pts), p.ink, 0.034)
    line(g, p.ink, 0.02, [0, 0.03], [len, 0.03])
  },
  garden(g, p, rng, len) {
    // It comes up through anything.
    g.lineCap = 'round'
    lying(g, p.d, () => poly(g, [[-0.1, -0.2], [len + 0.1, -0.2], [len + 0.1, 0.05], [-0.1, 0.05]]), p.ink, 0.03)
    along(rng, len, 0.085, (x, _w, n) => { const l = rng.range(0.1, 0.32); const s = rng.range(-0.09, 0.09); g.beginPath(); g.moveTo(x, 0.02); g.quadraticCurveTo(x, 0.02 + l * 0.6, x + s, 0.02 + l); paint(g, null, n % 3 ? p.ink : p.d, 0.034) })
    along(rng, len, 1.1, (x, _w, n) => { const y = rng.range(0.32, 0.42); line(g, p.ink, 0.03, [x, 0.04], [x, y]); for (let k = 0; k < 6; k++) { disc(g, x + Math.cos((k / 6) * TAU) * 0.066, y + Math.sin((k / 6) * TAU) * 0.066, 0.046); paint(g, [p.a, p.b, p.c][n % 3], p.ink, 0.018) } disc(g, x, y, 0.036); paint(g, p.b, p.ink, 0.016) })
  },
  harbor(g, p, _rng, len) {
    // The tide.
    const n = Math.round(len / 0.44)
    for (const [k, fill, dy] of [[0.5, p.b, 0.17], [0, p.a, 0.04]] as const) { frame(g, 0, dy, 0, () => { scallops(g, -(len / n) * k, len / n, n + 1); paint(g, fill, p.ink, 0.034) }) }
  },
  midway(g, p, _rng, len) {
    // Bunting, and the lamps over it.
    const n = Math.round(len / 0.36)
    const w = len / n
    for (let i = 0; i < n; i++) { poly(g, [[i * w + 0.02, 0.03], [(i + 1) * w - 0.02, 0.03], [(i + 0.5) * w, 0.36]]); g.lineJoin = 'round'; paint(g, [p.a, p.b, p.c, p.d][i % 4], p.ink, 0.03) }
    rect(g, -0.1, -0.1, len + 0.2, 0.15, p.ground, p.ink, 0.03)
    for (let i = 0; i <= n; i++) { disc(g, i * w, 0.045, 0.036); paint(g, p.b, p.ink, 0.014) }
  },
  deep(g, p, rng, len) {
    // Arms, seeing what is over here.
    along(rng, len, 0.5, (x, _w, n) => {
      const l = rng.range(0.22, 0.5)
      const d = rng.sign()
      const r = rng.range(0.055, 0.085)
      const lean = rng.range(-0.12, 0.12)
      const way = (f: number): Pt => {
        if (f < 0.55) { const q = f / 0.55; return [x + lean * q * q, -0.12 + (l + 0.12) * q] }
        const a = (d > 0 ? Math.PI : 0) - d * ((f - 0.55) / 0.45) * 5.2
        const s = r * (1 - 0.35 * ((f - 0.55) / 0.45))
        return [x + lean + d * r + Math.cos(a) * s, l + Math.sin(a) * s]
      }
      const thick = (f: number) => 0.13 * (1 - f) + 0.028
      lying(g, n % 3 === 1 ? p.rust : p.coral, () => taper(g, way, thick, 24, true), p.ink, 0.02, 0.03)
      for (let i = 0; i < 6; i++) { const f = 0.24 + i * 0.09; const [u, v] = way(f); disc(g, u + d * thick(f) * 0.2, v, thick(f) * 0.17); paint(g, p.peach) }
    })
    const e = ragged(rng, len, 0.5, 0.02, 0.09)
    curve(g, e, true)
    paint(g, p.ground, p.ink, 0.022)
  },
  jazari(g, p, rng, len) {
    // Tiles, not all of them stuck down.
    const n = Math.round(len / 0.42)
    const w = len / n
    const cut = (x: number, y: number, r: number, a: number, fill: string) => { lying(g, fill, () => star(g, x, y, r * 0.7654, r, 8, a), p.ink, 0.022, 0.03); star(g, x, y, r * 0.52, r * 0.68, 8, a); paint(g, null, p.line, 0.014) }
    along(rng, len, 0.62, (x, _w, k) => cut(x, rng.range(0.32, 0.46), rng.range(0.07, 0.11), rng.next(), [p.gold, p.green, p.red, p.star][k % 4]))
    for (let i = 0; i <= n; i++) cut(i * w, 0.03, w * 0.5, 0, i % 2 ? p.star : p.ground)
    line(g, p.gold, 0.04, [-0.1, 0.0], [len + 0.1, 0.0])
  },
  alpine(g, p, rng, len) {
    const edge = ragged(rng, len, 0.44, 0.03, 0.32)
    lying(g, p.pale, () => poly(g, edge))
    along(rng, len, 0.36, (x, w, n) => {
      poly(g, [[x, 0], [x + w * 0.6, rng.range(0.08, 0.24)], [x + w, 0]])
      paint(g, n % 3 ? p.b : p.ink)
    })
  },
  vitrail(g, p, _rng, len) {
    for (let x = 0; x <= len + 0.18; x += 0.36) {
      poly(g, [[x - 0.18, 0], [x, 0.26], [x + 0.18, 0], [x, -0.08]])
      paint(g, p.c, p.ink, 0.046)
      disc(g, x, 0.06, 0.058)
      paint(g, p.a, p.ink, 0.018)
    }
  },
  stitch(g, p, rng, len) {
    rect(g, -0.1, 0, len + 0.2, 0.13, p.ground)
    for (let x = 0; x < len; x += 0.16) {
      const y = rng.range(0.14, 0.2)
      line(g, p.ink, 0.043, [x, -0.04], [x, y], [x + 0.16, y])
      line(g, p.pale, 0.011, [x, 0], [x, y])
      if (rng.bool(0.09)) { curl(g, x, y + 0.1, 0.105, 1.2, -1.55, 1); paint(g, null, p.a, 0.023) }
    }
  },
  orbit(g, p, rng, len) {
    along(rng, len, 0.8, (x, w) => {
      const r = rng.range(0.08, 0.23)
      disc(g, x, 0, r)
      paint(g, p.ink)
      star(g, x + w * 0.55, rng.range(0.08, 0.3), 0.022, 0.09, 4)
      paint(g, p.b)
    })
  },
  willow(g, p, _rng, len) {
    const n = Math.ceil(len / 0.42)
    const w = len / n
    scallops(g, 0, w, n)
    paint(g, p.pale, p.ink, 0.032)
    for (let i = 0; i < n; i++) for (const r of [0.09, 0.15]) {
      g.beginPath()
      g.arc((i + 0.5) * w, 0, r, 0, Math.PI)
      paint(g, null, p.a, 0.02)
    }
  },
  shadow(g, p, rng, len) {
    along(rng, len, 0.56, (x, w) => {
      g.beginPath()
      g.ellipse(x + w / 2, 0, w * 0.55, 0.18, 0, 0, Math.PI)
      paint(g, p.ink)
      line(g, p.ink, 0.024, [x, 0], [x, 0.29])
      disc(g, x, 0.3, 0.042)
      paint(g, p.b, p.ink, 0.018)
    })
  },
  blueprint(g, p, _rng, len) {
    rect(g, 0, 0, len, 0.23, p.ground, p.ink, 0.016)
    for (let i = 0; i <= len * 10; i++) line(g, p.ink, 0.016, [i / 10, 0.22], [i / 10, i % 5 ? 0.14 : 0.03])
  },
  candy(g, p, rng, len) {
    const edge = ragged(rng, len, 0.23, 0.03, 0.31)
    lying(g, p.pale, () => curve(g, edge, true), p.ink, 0.022)
    along(rng, len, 0.28, (x, w, n) => line(g, [p.a, p.b, p.c][n % 3], 0.049, [x, 0.03], [x + w * 0.25, rng.range(0.06, 0.13)]))
  },
  film(g, p, _rng, len) {
    rect(g, 0, 0, len, 0.2, p.ink)
    for (let x = 0.03; x < len; x += 0.24) rect(g, x, 0.03, 0.14, 0.1, p.pale)
  },
  jungle(g, p, rng, len) {
    along(rng, len, 0.24, (x, w, n) => frame(g, x, 0, rng.range(-0.9, 0.9), () => {
      const h = w * 1.7
      curve(g, [[0, -0.1], [0.11, h * 0.5], [0, h], [-0.11, h * 0.5]], true)
      paint(g, n % 2 ? p.b : p.c, p.ink, 0.022)
      line(g, p.ink, 0.013, [0, 0], [0, h * 0.8])
    }))
  },
  post(g, p, _rng, len) {
    rect(g, 0, 0, len, 0.19, p.pale)
    for (let i = -1; i < len * 3; i++) {
      const x = i / 3
      poly(g, [[x, 0], [x + 0.14, 0], [x + 0.25, 0.15], [x + 0.11, 0.15]])
      paint(g, i % 2 ? p.a : p.b)
    }
  },
  deco(g, p, _rng, len) {
    for (let i = 0; i <= len * 2; i++) {
      for (let j = 0; j < 3; j++) rect(g, i / 2 - 0.25 + j * 0.08, -0.04, 0.5 - j * 0.16, 0.13 + j * 0.1, p.ground, p.ink, 0.02)
    }
  },
}
