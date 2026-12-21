/** The show's arithmetic: easings that start and stop at rest, smooth keyed curves, and column-major 4×4 matrices. */

export const clamp = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v)
export const mix = (a: number, b: number, f: number): number => a + (b - a) * f
/** Eased from rest to rest, 0 to 1, with no jerk at either end. */
export const ease = (v: number): number => {
  const x = clamp(v)
  return x * x * x * (x * (x * 6 - 15) + 10)
}
/** How far through [a, b] `t` is, eased. */
export const over = (t: number, a: number, b: number): number => ease((t - a) / (b - a))

/** A steady hash of two integers, 0 to 1. */
export const hash = (a: number, b = 0): number => {
  let h = (a * 374761393 + b * 668265263 + 1013904223) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

/**
 * A smooth curve through keys [t, value], monotone between them (no overshoot past a key) and at rest beyond its ends:
 * the camera's and the light's.
 */
export function keyed(keys: [number, number][]): (t: number) => number {
  const n = keys.length
  const m = new Array<number>(n).fill(0)
  const slope = (i: number) => (keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0])
  for (let i = 1; i < n - 1; i++) {
    const a = slope(i - 1)
    const b = slope(i)
    if (a * b <= 0) continue
    const h0 = keys[i][0] - keys[i - 1][0]
    const h1 = keys[i + 1][0] - keys[i][0]
    const w1 = 2 * h1 + h0
    const w2 = h1 + 2 * h0
    m[i] = (w1 + w2) / (w1 / a + w2 / b)
  }
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1]
    if (t >= keys[n - 1][0]) return keys[n - 1][1]
    let i = 0
    while (keys[i + 1][0] < t) i++
    const h = keys[i + 1][0] - keys[i][0]
    const u = (t - keys[i][0]) / h
    const v = 1 - u
    return keys[i][1] * (1 + 2 * u) * v * v + m[i] * h * u * v * v + keys[i + 1][1] * u * u * (3 - 2 * u) - m[i + 1] * h * u * u * v
  }
}

export type V3 = [number, number, number]
export type M4 = Float32Array

export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1
  return [a[0] / l, a[1] / l, a[2] / l]
}

export function mul(a: M4, b: M4): M4 {
  const o = new Float32Array(16)
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]
  return o
}

export function lookAt(eye: V3, at: V3): M4 {
  const z = norm(sub(eye, at))
  const x = norm(cross([0, 1, 0], z))
  const y = cross(z, x)
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1])
}

/** An off-centre frustum given by the tangents of its four sides. */
export function frustum(l: number, r: number, b: number, t: number, near: number, far: number): M4 {
  return new Float32Array([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, (r + l) / (r - l), (t + b) / (t - b), -(far + near) / (far - near), -1, 0, 0, (-2 * far * near) / (far - near), 0])
}

export function ortho(half: number, near: number, far: number): M4 {
  return new Float32Array([1 / half, 0, 0, 0, 0, 1 / half, 0, 0, 0, 0, -2 / (far - near), 0, 0, 0, -(far + near) / (far - near), 1])
}
