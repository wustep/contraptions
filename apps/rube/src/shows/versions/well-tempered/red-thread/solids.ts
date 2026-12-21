/** The machine's few shapes, as triangles: things turned on a lathe, rings, and one strip bent along the warp. */

export interface Shape {
  /** Position and normal, six numbers a corner. */
  data: Float32Array
  index: Uint16Array
}

/** Turned about y from a profile of [radius, height], top to bottom; a repeated point is an edge. */
export function lathe(profile: [number, number][], around = 20): Shape {
  const data: number[] = []
  const index: number[] = []
  let ring = 0
  for (let i = 0; i < profile.length - 1; i++) {
    const [r0, y0] = profile[i]
    const [r1, y1] = profile[i + 1]
    if (r0 === r1 && y0 === y1) continue
    // A facet's normal, softened towards its neighbours' where the profile runs on without an edge.
    const dir = (a: [number, number], b: [number, number]): [number, number] => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
    }
    const own = dir(profile[i], profile[i + 1])
    const join = (j: number): [number, number] => {
      const a = profile[j - 1]
      const b = profile[j]
      const c = profile[j + 1]
      if (!a || !c || (a[0] === b[0] && a[1] === b[1]) || (b[0] === c[0] && b[1] === c[1])) return own
      const p = dir(a, b)
      const q = dir(b, c)
      const l = Math.hypot(p[0] + q[0], p[1] + q[1]) || 1
      return [(p[0] + q[0]) / l, (p[1] + q[1]) / l]
    }
    const n0 = join(i)
    const n1 = join(i + 1)
    for (let k = 0; k <= around; k++) {
      const a = (k / around) * Math.PI * 2
      const s = Math.sin(a)
      const c = Math.cos(a)
      data.push(r0 * s, y0, r0 * c, n0[0] * s, n0[1], n0[0] * c, r1 * s, y1, r1 * c, n1[0] * s, n1[1], n1[0] * c)
    }
    for (let k = 0; k < around; k++) {
      const b = ring + k * 2
      index.push(b, b + 1, b + 2, b + 2, b + 1, b + 3)
    }
    ring += (around + 1) * 2
  }
  return { data: new Float32Array(data), index: new Uint16Array(index) }
}

export const rod = (radius: number, length = 1, around = 12): Shape => lathe([[0, 0], [radius, 0], [radius, 0], [radius, -length], [radius, -length], [0, -length]], around)

/** A ring of round bar, flat in the ground plane. */
export function ring(radius: number, bar: number, around = 168, sides = 10): Shape {
  const data: number[] = []
  const index: number[] = []
  for (let i = 0; i <= around; i++) {
    const a = (i / around) * Math.PI * 2
    for (let k = 0; k <= sides; k++) {
      const b = (k / sides) * Math.PI * 2
      const r = radius + bar * Math.cos(b)
      data.push(r * Math.sin(a), bar * Math.sin(b), r * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a))
    }
  }
  for (let i = 0; i < around; i++) for (let k = 0; k < sides; k++) {
    const p = i * (sides + 1) + k
    index.push(p, p + sides + 1, p + 1, p + 1, p + sides + 1, p + sides + 2)
  }
  return { data: new Float32Array(data), index: new Uint16Array(index) }
}

/** A square bar laid along the warp: its x is threads round, for a shader that bends it as the loom is bent. */
export function strip(threads: number, inner: number, outer: number, low: number, high: number, along = 192): Shape {
  const data: number[] = []
  const index: number[] = []
  const faces: [[number, number], [number, number], [number, number]][] = [
    [[outer, low], [outer, high], [1, 0]],
    [[outer, high], [inner, high], [0, 1]],
    [[inner, high], [inner, low], [-1, 0]],
    [[inner, low], [outer, low], [0, -1]],
  ]
  let base = 0
  for (const [a, b, n] of faces) {
    for (let i = 0; i <= along; i++) {
      const s = (i / along) * threads
      data.push(s, a[1], a[0], 0, n[1], n[0], s, b[1], b[0], 0, n[1], n[0])
    }
    for (let i = 0; i < along; i++) {
      const p = base + i * 2
      index.push(p, p + 1, p + 2, p + 2, p + 1, p + 3)
    }
    base += (along + 1) * 2
  }
  // Its two ends, seen once it is opened.
  for (const s of [0, threads]) {
    const e = s === 0 ? -1 : 1
    data.push(s, low, inner, e, 0, 0, s, low, outer, e, 0, 0, s, high, inner, e, 0, 0, s, high, outer, e, 0, 0)
    index.push(base, base + 1, base + 2, base + 2, base + 1, base + 3)
    base += 4
  }
  return { data: new Float32Array(data), index: new Uint16Array(index) }
}

/** A plumb bob, hung by its top. */
export const BOB: [number, number][] = [[0, 0.004], [0.007, 0], [0.007, -0.022], [0.016, -0.03], [0.016, -0.03], [0.016, -0.043], [0.016, -0.043], [0.026, -0.052], [0.033, -0.075], [0.034, -0.1], [0.03, -0.13], [0.02, -0.17], [0.008, -0.205], [0, -0.225]]

/** A bobbin's two flanges and its pin; its thread is a second shape, so it can be another colour. */
export const SPOOL: [number, number][] = [[0, 0], [0.02, 0], [0.026, -0.012], [0.026, -0.012], [0.062, -0.018], [0.062, -0.018], [0.062, -0.034], [0.062, -0.034], [0.018, -0.042], [0.018, -0.042], [0.018, -0.208], [0.018, -0.208], [0.062, -0.216], [0.062, -0.216], [0.062, -0.232], [0.062, -0.232], [0.026, -0.24], [0.018, -0.262], [0.007, -0.305], [0, -0.31]]
export const WOUND: [number, number][] = [[0.018, -0.036], [0.048, -0.046], [0.054, -0.09], [0.056, -0.125], [0.054, -0.16], [0.048, -0.204], [0.018, -0.214]]
