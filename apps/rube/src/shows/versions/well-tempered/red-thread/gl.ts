import type { Shape } from './solids'

/** The least of WebGL 2 the loom needs, in short words. */

export type GL = WebGL2RenderingContext

export interface Program {
  id: WebGLProgram
  at(name: string): WebGLUniformLocation | null
}

export function program(gl: GL, vs: string, fs: string, attributes: string[]): Program {
  const id = gl.createProgram() as WebGLProgram
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
    const s = gl.createShader(type) as WebGLShader
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(`${gl.getShaderInfoLog(s)}\n${src.split('\n').map((l, i) => `${i + 1} ${l}`).join('\n')}`)
    gl.attachShader(id, s)
  }
  // One numbering for every program, so one set of buffers serves them all.
  attributes.forEach((a, i) => gl.bindAttribLocation(id, i, a))
  gl.linkProgram(id)
  if (!gl.getProgramParameter(id, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(`${gl.getProgramInfoLog(id)}`)
  const places = new Map<string, WebGLUniformLocation | null>()
  return {
    id,
    at(name) {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(id, name))
      return places.get(name) ?? null
    },
  }
}

export const SOLID = ['aPos', 'aNormal', 'iX', 'iY', 'iZ', 'iTint']
export const THREAD = ['aAt', 'iA', 'iB', 'iTint', 'iMore']

/** A shape and the instances of it in this frame, sixteen numbers each: three rows of a transform and a colour. */
export class Solid {
  private readonly vao: WebGLVertexArrayObject
  private readonly buffer: WebGLBuffer
  private readonly size: number
  private rows: Float32Array
  private capacity = 0
  count = 0

  constructor(private readonly gl: GL, shape: Shape, most: number) {
    this.vao = gl.createVertexArray() as WebGLVertexArrayObject
    this.buffer = gl.createBuffer() as WebGLBuffer
    this.size = shape.index.length
    this.rows = new Float32Array(most * 16)
    gl.bindVertexArray(this.vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, shape.data, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0)
    gl.enableVertexAttribArray(1)
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, shape.index, gl.STATIC_DRAW)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer)
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(2 + i)
      gl.vertexAttribPointer(2 + i, 4, gl.FLOAT, false, 64, i * 16)
      gl.vertexAttribDivisor(2 + i, 1)
    }
    gl.bindVertexArray(null)
  }

  clear(): void {
    this.count = 0
  }

  /** One more: its three axes, each already as long as it is to be drawn, where it is, its colour and its shine. */
  add(x: readonly number[], y: readonly number[], z: readonly number[], at: readonly number[], rgb: readonly number[], shine: number): void {
    let o = this.count * 16
    if (o + 16 > this.rows.length) {
      const more = new Float32Array(this.rows.length * 2)
      more.set(this.rows)
      this.rows = more
    }
    for (let r = 0; r < 3; r++) {
      this.rows[o++] = x[r]
      this.rows[o++] = y[r]
      this.rows[o++] = z[r]
      this.rows[o++] = at[r]
    }
    this.rows[o++] = rgb[0]
    this.rows[o++] = rgb[1]
    this.rows[o++] = rgb[2]
    this.rows[o] = shine
    this.count++
  }

  upload(): void {
    const { gl } = this
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer)
    if (this.rows.length > this.capacity) {
      this.capacity = this.rows.length
      gl.bufferData(gl.ARRAY_BUFFER, this.rows.byteLength, gl.DYNAMIC_DRAW)
    }
    if (this.count) gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.rows, 0, this.count * 16)
  }

  draw(): void {
    if (!this.count) return
    this.gl.bindVertexArray(this.vao)
    this.gl.drawElementsInstanced(this.gl.TRIANGLES, this.size, this.gl.UNSIGNED_SHORT, 0, this.count)
  }
}

/** Every piece of thread in the frame, drawn from the farthest to the nearest. */
export class Threads {
  private readonly vao: WebGLVertexArrayObject
  private readonly buffer: WebGLBuffer
  private rows = new Float32Array(4096 * 16)
  private sorted = new Float32Array(4096 * 16)
  private far = new Float32Array(4096)
  private capacity = 0
  count = 0

  constructor(private readonly gl: GL) {
    this.vao = gl.createVertexArray() as WebGLVertexArrayObject
    this.buffer = gl.createBuffer() as WebGLBuffer
    gl.bindVertexArray(this.vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 0, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer)
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(1 + i)
      gl.vertexAttribPointer(1 + i, 4, gl.FLOAT, false, 64, i * 16)
      gl.vertexAttribDivisor(1 + i, 1)
    }
    gl.bindVertexArray(null)
  }

  clear(): void {
    this.count = 0
  }

  /** One straight piece from `a` to `b`: how thick, its colour, how far it swings at each end, its shine, how far along its thread it begins, and how far off it is. */
  add(a: readonly number[], b: readonly number[], thick: number, rgb: readonly number[], alpha: number, swingA: number, swingB: number, shine: number, run: number, far: number): void {
    if ((this.count + 1) * 16 > this.rows.length) {
      const grow = (x: Float32Array<ArrayBuffer>): Float32Array<ArrayBuffer> => {
        const more = new Float32Array(x.length * 2)
        more.set(x)
        return more
      }
      this.rows = grow(this.rows)
      this.sorted = new Float32Array(this.rows.length)
      this.far = grow(this.far)
    }
    const { rows } = this
    let o = this.count * 16
    rows[o++] = a[0]
    rows[o++] = a[1]
    rows[o++] = a[2]
    rows[o++] = thick
    rows[o++] = b[0]
    rows[o++] = b[1]
    rows[o++] = b[2]
    rows[o++] = thick
    rows[o++] = rgb[0]
    rows[o++] = rgb[1]
    rows[o++] = rgb[2]
    rows[o++] = alpha
    rows[o++] = swingA
    rows[o++] = swingB
    rows[o++] = shine
    rows[o] = run
    this.far[this.count++] = far
  }

  upload(): void {
    const { gl } = this
    const order = new Uint32Array(this.count)
    for (let i = 0; i < this.count; i++) order[i] = i
    const far = this.far
    order.sort((p, q) => far[q] - far[p])
    for (let i = 0; i < this.count; i++) {
      const from = order[i] * 16
      const to = i * 16
      for (let k = 0; k < 16; k++) this.sorted[to + k] = this.rows[from + k]
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer)
    if (this.sorted.length > this.capacity) {
      this.capacity = this.sorted.length
      gl.bufferData(gl.ARRAY_BUFFER, this.sorted.byteLength, gl.DYNAMIC_DRAW)
    }
    if (this.count) gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.sorted, 0, this.count * 16)
  }

  draw(): void {
    if (!this.count) return
    this.gl.bindVertexArray(this.vao)
    this.gl.drawArraysInstanced(this.gl.TRIANGLE_STRIP, 0, 4, this.count)
  }
}
