import { crc32, deflateSync } from 'node:zlib'

/**
 * `rgba` (`w` × `h`, opaque) as a PNG of at most 256 colours. The colours are k-means over the ones the picture uses,
 * begun from a median cut, and what a pixel's colour misses by is passed on to the pixels after it (Floyd-Steinberg),
 * so a sky keeps its slope. A card comes out at a fifth of its weight or so, and looks the same.
 */
export function palettePng(rgba, w, h) {
  // What the picture uses: its colours in bins of four levels a channel, each bin at its own mean.
  const bins = new Map()
  for (let i = 0; i < rgba.length; i += 4) {
    const key = ((rgba[i] >> 2) << 12) | ((rgba[i + 1] >> 2) << 6) | (rgba[i + 2] >> 2)
    let bin = bins.get(key)
    if (!bin) bins.set(key, (bin = [0, 0, 0, 0]))
    bin[0] += rgba[i]
    bin[1] += rgba[i + 1]
    bin[2] += rgba[i + 2]
    bin[3]++
  }
  // A small patch counts for more than its share, or the ball loses its colour to the sky behind it.
  const used = [...bins.values()].map(([r, g, b, n]) => ({ c: [r / n, g / n, b / n], n: n ** 0.6 }))

  /** Some of the colours, with their mean and the channel they spread along most. */
  const box = (list) => {
    const mean = [0, 0, 0]
    const spread = [0, 0, 0]
    const n = list.reduce((sum, u) => sum + u.n, 0)
    for (const u of list) for (let k = 0; k < 3; k++) mean[k] += (u.c[k] * u.n) / n
    for (const u of list) for (let k = 0; k < 3; k++) spread[k] += (u.c[k] - mean[k]) ** 2 * u.n
    const most = Math.max(...spread)
    return { list, mean, axis: spread.indexOf(most), spread: list.length > 1 ? most : 0 }
  }
  const boxes = [box(used)]
  while (boxes.length < 256) {
    boxes.sort((a, b) => b.spread - a.spread)
    const { list, mean, axis, spread } = boxes[0]
    if (spread === 0) break
    boxes.splice(0, 1, box(list.filter((u) => u.c[axis] <= mean[axis])), box(list.filter((u) => u.c[axis] > mean[axis])))
  }
  let palette = boxes.map((b) => b.mean)
  const nearest = (r, g, b) => {
    let best = 0
    let least = Infinity
    for (let k = 0; k < palette.length; k++) {
      const p = palette[k]
      const d = 2 * (r - p[0]) ** 2 + 4 * (g - p[1]) ** 2 + 3 * (b - p[2]) ** 2
      if (d < least) {
        least = d
        best = k
      }
    }
    return best
  }
  for (let round = 0; round < 8; round++) {
    const sums = palette.map(() => [0, 0, 0, 0])
    for (const u of used) {
      const sum = sums[nearest(...u.c)]
      for (let k = 0; k < 3; k++) sum[k] += u.c[k] * u.n
      sum[3] += u.n
    }
    palette = palette.map((p, i) => (sums[i][3] ? sums[i].slice(0, 3).map((v) => v / sums[i][3]) : p))
  }
  palette = palette.map((p) => p.map(Math.round))

  // Each row is led by its filter, none. Rows are walked there and back, so the dither has no grain to one side.
  const rows = Buffer.alloc((w + 1) * h)
  let here = new Float32Array((w + 2) * 3)
  let below = new Float32Array((w + 2) * 3)
  for (let y = 0; y < h; y++) {
    const dir = y % 2 ? -1 : 1
    for (let n = 0, x = dir > 0 ? 0 : w - 1; n < w; n++, x += dir) {
      const i = (y * w + x) * 4
      const e = (x + 1) * 3
      const want = [0, 1, 2].map((k) => Math.max(0, Math.min(255, rgba[i + k] + here[e + k] * 0.85)))
      const best = nearest(...want)
      rows[y * (w + 1) + 1 + x] = best
      for (let k = 0; k < 3; k++) {
        const miss = (want[k] - palette[best][k]) / 16
        here[e + dir * 3 + k] += miss * 7
        below[e - dir * 3 + k] += miss * 3
        below[e + k] += miss * 5
        below[e + dir * 3 + k] += miss
      }
    }
    ;[here, below] = [below, here.fill(0)]
  }

  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type, 'latin1'), data])
    const out = Buffer.alloc(body.length + 8)
    out.writeUInt32BE(data.length)
    body.copy(out, 4)
    out.writeUInt32BE(crc32(body), body.length + 4)
    return out
  }
  const head = Buffer.alloc(13)
  head.writeUInt32BE(w, 0)
  head.writeUInt32BE(h, 4)
  head.set([8, 3], 8) // eight bits a pixel, looked up in the palette
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', head),
    chunk('PLTE', Buffer.from(palette.flat())),
    chunk('IDAT', deflateSync(rows, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}
