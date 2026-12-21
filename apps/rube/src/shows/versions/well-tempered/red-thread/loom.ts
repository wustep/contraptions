import { COMPASS, LOW, THREADS, VOICES, WARP } from './music'
import { clamp, frustum, lookAt, mix, mul, ortho, type V3 } from './calc'
import { lightAt, shotAt, type Shot } from './film'
import { Solid, THREAD, SOLID, Threads, program, type GL, type Program } from './gl'
import {
  APEX, CROWN, R, RACERS, ROW, STEP, aim, angleOf, drawnUp, folded, hoopR, hoopY, letting, lifted, lowered, opened, place, plucking, press, quill, raceDown, raced, ringing,
  rowsDown, stir, stirred, turned, weightY, woven,
} from './machine'
import { DYE, dyeOf, lin, mixRgb, type Rgb } from './palette'
import { ROWS, cells } from './pattern'
import * as S from './shaders'
import { BOB, SPOOL, WOUND, lathe, ring, rod, strip } from './solids'

/**
 * The picture: the loom at a moment, as `machine.ts` has it, by the camera and the light of `film.ts`, on a canvas of
 * its own that the show's canvas then takes like any image. Nothing is kept from one frame to the next but the shapes
 * and the draft of the cloth, so any frame can be asked for, in any order, at any size.
 */

/** Where the frame falls on the canvas, in its pixels: the composed 16:9 frame's middle and height. */
export interface View {
  w: number
  h: number
  cx: number
  cy: number
  tall: number
}

/** Half the frame's height as the camera sees it: a long lens, so the round of the loom stays quiet. */
const HALF = Math.tan((24 / 2) * (Math.PI / 180))
const WALL_Z = -8
const SHADOWS = 2048
const CASTS = 512
const WARP_THICK = 0.0125
const WEFT_THICK = 0.0125

const FLAX = lin(DYE.flax)
const LINEN = lin(DYE.linen)
const BLEACHED = lin(DYE.bleached)
/** A thread's own colour, by its note: flax at the bottom of the keyboard, bleached at the top. */
export const toneOf = (p: number): Rgb => {
  const f = clamp((p - LOW) / COMPASS)
  return f < 0.5 ? mixRgb(FLAX, LINEN, f * 2) : mixRgb(LINEN, BLEACHED, f * 2 - 1)
}
const TONES = WARP.map((w) => toneOf(w.p))
const GROUND = lin(DYE.ground)
const MADDER = lin(DYE.madder)
const DYES = VOICES.map((v) => lin(dyeOf(v)))
const STEEL = lin(DYE.steel)
const WORN = lin(DYE.steelWorn)
const BRIGHT = lin(DYE.bright)
const LEAD = lin(DYE.lead)

const X: V3 = [1, 0, 0]
const Y: V3 = [0, 1, 0]
const Z: V3 = [0, 0, 1]

export class Loom {
  readonly canvas: HTMLCanvasElement
  private readonly gl: GL
  private readonly programs: Record<string, Program>
  private readonly threads: Threads
  private readonly bobs: Solid
  private readonly spools: Solid
  private readonly wound: Solid
  private readonly pins: Solid
  private readonly rods: Solid
  private readonly knobs: Solid
  private readonly hoops: Solid[]
  private readonly race: Solid
  private readonly solids: Solid[]
  private readonly crown: { vao: WebGLVertexArrayObject; size: number }
  private readonly sheet: { vao: WebGLVertexArrayObject; size: number }
  private readonly square: WebGLVertexArrayObject
  private readonly ids: WebGLTexture
  private readonly warp: WebGLTexture
  private readonly far: WebGLTexture
  private readonly shadow: { tex: WebGLTexture; fb: WebGLFramebuffer }
  private readonly casts: { tex: WebGLTexture; fb: WebGLFramebuffer }[]

  constructor() {
    this.canvas = document.createElement('canvas')
    const gl = this.canvas.getContext('webgl2', { antialias: true, alpha: false, premultipliedAlpha: true, powerPreference: 'high-performance' })
    if (!gl) throw new Error('no WebGL 2')
    this.gl = gl
    this.programs = {
      wall: program(gl, S.wallVS, S.wallFS, ['aAt']),
      blur: program(gl, S.wallVS, S.blurFS, ['aAt']),
      solid: program(gl, S.solidVS('seen'), S.solidFS, SOLID),
      solidLight: program(gl, S.solidVS('light'), S.depthFS, SOLID),
      solidWall: program(gl, S.solidVS('wall'), S.solidWallFS, SOLID),
      bent: program(gl, S.solidVS('seen', true), S.solidFS, SOLID),
      bentLight: program(gl, S.solidVS('light', true), S.depthFS, SOLID),
      bentWall: program(gl, S.solidVS('wall', true), S.solidWallFS, SOLID),
      cloth: program(gl, S.clothVS('seen'), S.clothFS, ['aAt']),
      clothLight: program(gl, S.clothVS('light'), S.depthFS, ['aAt']),
      clothWall: program(gl, S.clothVS('wall'), S.solidWallFS, ['aAt']),
      thread: program(gl, S.threadVS('seen'), S.threadFS, THREAD),
      threadLight: program(gl, S.threadVS('light'), S.threadDepthFS, THREAD),
      threadWall: program(gl, S.threadVS('wall'), S.threadWallFS, THREAD),
    }
    this.threads = new Threads(gl)
    this.bobs = new Solid(gl, lathe(BOB, 16), THREADS)
    this.spools = new Solid(gl, lathe(SPOOL, 18), 96)
    this.wound = new Solid(gl, lathe(WOUND, 18), 96)
    this.pins = new Solid(gl, rod(1, 1, 8), 640)
    this.rods = new Solid(gl, rod(1, 1, 20), 32)
    this.knobs = new Solid(gl, lathe([[0, 0.5], [0.44, 0.5], [0.5, 0.42], [0.5, -0.42], [0.44, -0.5], [0, -0.5]], 28), 32)
    this.hoops = VOICES.map((_, k) => new Solid(gl, ring(hoopR(k), 0.0135), 2))
    this.race = new Solid(gl, ring(R + 0.36, 0.02), 1)
    this.solids = [this.bobs, this.spools, this.wound, this.pins, this.rods, this.knobs, ...this.hoops, this.race]
    this.crown = this.mesh(strip(THREADS, -0.1, 0.035, -0.09, 0))
    this.sheet = this.grid(288, 96)
    this.square = gl.createVertexArray() as WebGLVertexArrayObject
    gl.bindVertexArray(this.square)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0)
    gl.bindVertexArray(null)

    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
    this.ids = this.texture(gl.R8, THREADS, ROWS, gl.RED, cells, gl.NEAREST, gl.CLAMP_TO_EDGE)
    const tones = new Uint8Array(THREADS * 4)
    TONES.forEach((c, i) => tones.set([...c.map((v) => Math.round(v * 255)), 255], i * 4))
    this.warp = this.texture(gl.RGBA8, THREADS, 1, gl.RGBA, tones, gl.NEAREST, gl.CLAMP_TO_EDGE)
    // Far off, a cell is its weft over its warp, as much of each as shows.
    const s = (v: number) => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055))
    const mean = new Uint8Array(THREADS * ROWS * 4)
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < THREADS; c++) {
      const id = cells[r * THREADS + c]
      const rgb = id ? mixRgb(id === 5 ? MADDER : DYES[id - 1], TONES[c], 0.04) : mixRgb(GROUND, TONES[c], 0.5)
      mean.set([s(rgb[0]), s(rgb[1]), s(rgb[2]), 255], (r * THREADS + c) * 4)
    }
    this.far = this.texture(gl.SRGB8_ALPHA8, THREADS, ROWS, gl.RGBA, mean, gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.generateMipmap(gl.TEXTURE_2D)
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic')
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8)

    const depth = this.texture(gl.DEPTH_COMPONENT24, SHADOWS, SHADOWS, gl.DEPTH_COMPONENT, null, gl.LINEAR, gl.CLAMP_TO_EDGE, gl.UNSIGNED_INT)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL)
    const fb = gl.createFramebuffer() as WebGLFramebuffer
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0)
    gl.drawBuffers([gl.NONE])
    gl.readBuffer(gl.NONE)
    this.shadow = { tex: depth, fb }
    this.casts = [0, 1].map(() => {
      const tex = this.texture(gl.R8, CASTS, CASTS, gl.RED, null, gl.LINEAR, gl.CLAMP_TO_EDGE)
      const f = gl.createFramebuffer() as WebGLFramebuffer
      gl.bindFramebuffer(gl.FRAMEBUFFER, f)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
      return { tex, fb: f }
    })
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }

  /** Whether the browser has taken the picture's memory away: a new one is needed. */
  get lost(): boolean {
    return this.gl.isContextLost()
  }

  private texture(internal: number, w: number, h: number, format: number, data: ArrayBufferView | null, filter: number, wrap: number, type = this.gl.UNSIGNED_BYTE as number): WebGLTexture {
    const { gl } = this
    const tex = gl.createTexture() as WebGLTexture
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, data)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter === gl.NEAREST ? gl.NEAREST : gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap)
    return tex
  }

  private mesh(shape: { data: Float32Array; index: Uint16Array }): { vao: WebGLVertexArrayObject; size: number } {
    const { gl } = this
    const vao = gl.createVertexArray() as WebGLVertexArrayObject
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, shape.data, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0)
    gl.enableVertexAttribArray(1)
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, shape.index, gl.STATIC_DRAW)
    gl.bindVertexArray(null)
    return { vao, size: shape.index.length }
  }

  private grid(nx: number, ny: number): { vao: WebGLVertexArrayObject; size: number } {
    const { gl } = this
    const at = new Float32Array((nx + 1) * (ny + 1) * 2)
    const index = new Uint16Array(nx * ny * 6)
    for (let j = 0, o = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      at[o++] = i / nx
      at[o++] = j / ny
    }
    for (let j = 0, o = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const p = j * (nx + 1) + i
      for (const q of [p, p + nx + 1, p + 1, p + 1, p + nx + 1, p + nx + 2]) index[o++] = q
    }
    const vao = gl.createVertexArray() as WebGLVertexArrayObject
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, at, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW)
    gl.bindVertexArray(null)
    return { vao, size: index.length }
  }

  /* ------------------------------------------------------------------ the parts */

  /** Every thread and every solid at `t`, as seen from `eye`. */
  private build(t: number, shot: Shot, eye: V3): { rows: number; top: number; open: number } {
    for (const s of this.solids) s.clear()
    const { threads } = this
    threads.clear()
    const { yaw } = shot
    const open = opened(t)
    const rows = woven(t)
    const cloth = rowsDown(rows) * ROW
    const top = drawnUp(t)
    const up = lifted(t)
    const at = (s: number, y: number, out: number) => place(s, y, out, yaw, open)
    const far = (a: V3) => Math.hypot(a[0] - eye[0], a[1] - eye[1], a[2] - eye[2])
    const seen = (a: V3, b: V3, thick: number, rgb: Rgb, swingA = 0, swingB = 0, shine = 0, run = 0) => {
      threads.add(a, b, thick, rgb, 1, swingA, swingB, shine, run, (far(a) + far(b)) / 2)
    }

    // The warp: out from the apex, over the crown, and down to its weight; or to the cloth, and from under it.
    // Seen whole, from across the room, a thread is drawn a third thicker than it is, or the warp would be mostly wall.
    const thick = WARP_THICK * (1 + 0.35 * clamp((shot.tall - 7) / 8))
    const apex: V3 = [0, APEX, mix(0, R, open)]
    const begun = rows > 0
    const waft = stir(t)
    for (let i = 0; i < THREADS; i++) {
      const tone = TONES[i]
      const s = i + 0.5
      const over = at(s, CROWN, 0.012)
      const a = (s / THREADS) * Math.PI * 2 + yaw
      const hub: V3 = [apex[0] + Math.sin(a) * 0.085 * (1 - open), APEX, apex[2] + Math.cos(a) * 0.085 * (1 - open)]
      const half: V3 = [(hub[0] + over[0]) / 2, (hub[1] + over[1]) / 2, (hub[2] + over[2]) / 2]
      seen(hub, half, thick, tone)
      seen(half, over, thick, tone)
      const low = weightY(i, t)
      const ring_ = ringing(i, t)
      const foot = begun ? top : low
      // A ringing length is drawn in pieces, so its belly shows; a still one in two.
      const parts = ring_ > 0.0008 ? 9 : 2
      let last = over
      const shine = Math.min(0.9, ring_ * 9)
      for (let k = 1; k <= parts; k++) {
        const f = k / parts
        const next = at(s, mix(CROWN, foot, f), 0)
        seen(last, next, thick, tone, ring_ * Math.sin((Math.PI * (k - 1)) / parts), ring_ * Math.sin(Math.PI * f), shine, k)
        last = next
      }
      const bottom = begun ? low + top - cloth : low
      // The fringe hangs from the cloth's foot, wherever the sheet has carried it.
      const out = open > 0 ? stirred(s, cloth, waft) : 0
      if (begun) seen(at(s, top - cloth, out), at(s, bottom, out), thick, tone)
      const hung = at(s, bottom, out)
      this.bobs.add(X, Y, Z, hung, LEAD, 0.45)
      // The peg it runs over.
      const peg = at(s, CROWN + 0.034, 0.02)
      this.pins.add([0.007, 0, 0], [0, 0.05, 0], [0, 0, 0.007], peg, WORN, 0.4)
    }

    // The shaft up the middle, its two hands, and what they carry.
    if (up < 30) {
      const gone = folded(t)
      const hub = APEX + up
      const arm = mix(CROWN - 0.42, CROWN + 1.4, gone) + up
      const second = mix(CROWN - 1.5, CROWN + 0.9, gone) + up
      this.knobs.add([0.24, 0, 0], [0, 0.16, 0], [0, 0, 0.24], [0, hub, 0], STEEL, 0.4)
      this.rods.add([0.035, 0, 0], [0, 40, 0], [0, 0, 0.035], [0, hub + 40, 0], STEEL, 0.5)
      this.rods.add([0.035, 0, 0], [0, hub - second + 0.2, 0], [0, 0, 0.035], [0, hub, 0], STEEL, 0.5)
      const hand = (s: number, y: number, reach: number, tip: () => void) => {
        const a = (s + 0.5) * STEP + yaw
        const d: V3 = [Math.sin(a), 0, Math.cos(a)]
        const side: V3 = [d[2], 0, -d[0]]
        // Out to the threads one way, and its counterweight the other.
        this.rods.add(scale(side, 0.026), scale(d, -(reach + 1.3)), scale(Y, 0.026), scale3(d, -1.3, y), BRIGHT, 0.4)
        this.knobs.add(scale(side, 0.42), scale(d, 0.22), scale(Y, 0.42), scale3(d, -1.2, y), BRIGHT, 0.3)
        this.knobs.add(scale(X, 0.2), scale(Y, 0.24), scale(Z, 0.2), [0, y, 0], BRIGHT, 0.3)
        tip()
      }
      const reach = mix(1, 0.32, gone)
      const l = letting(t)
      hand(l, arm, (R - 0.13) * reach, () => {
        // The finger that lifts a latch: straight up at the thread it is on.
        const a = (l + 0.5) * STEP + yaw
        const r = (R - 0.13) * reach
        this.rods.add([0.02, 0, 0], [0, 0.34, 0], [0, 0, 0.02], [Math.sin(a) * r, arm + 0.34, Math.cos(a) * r], BRIGHT, 0.4)
      })
      const q = plucking(t)
      hand(q, second, (R - 0.16) * reach, () => {
        // The jack stands at the arm's end, and its quill goes through the thread.
        const a = (q + 0.5 + quill(t) * 0.55) * STEP + yaw
        const r = (R - 0.16) * reach
        const d: V3 = [Math.sin(a), 0, Math.cos(a)]
        this.rods.add(scale([d[2], 0, -d[0]], 0.022), [0, 0.62, 0], scale(d, 0.05), [d[0] * r, second + 0.36, d[2] * r], BRIGHT, 0.4)
        this.rods.add(scale([d[2], 0, -d[0]], 0.012), scale(d, -0.24), scale(Y, 0.016), [d[0] * r, second + 0.24, d[2] * r], BLEACHED, 0.2)
      })
    }

    // The race, and the bobbins that lay the ground.
    const down = raceDown(t)
    if (down > 0 && up < 30) {
      const y = mix(CROWN + 9, 0.13, down) + up
      const r = R + 0.36
      this.race.add(X, Y, Z, [0, y, 0], STEEL, 0.5)
      const spin = raced(t) + yaw
      for (let i = 0; i < RACERS; i++) {
        const a = spin + ((i + 0.5) / RACERS) * Math.PI * 2
        const d: V3 = [Math.sin(a), 0, Math.cos(a)]
        const side: V3 = [d[2], 0, -d[0]]
        const p: V3 = [d[0] * r, y + 0.15, d[2] * r]
        this.spools.add(scale(side, 0.8), scale(Y, 0.8), scale(d, 0.8), p, STEEL, 0.4)
        this.wound.add(scale(side, 0.8), scale(Y, 0.8), scale(d, 0.8), p, GROUND, 0)
        // Its thread, trailing back to the fell.
        const b = a - 0.14
        if (begun && top < 0.02 && up < 0.02) seen([p[0], p[1] - 0.24, p[2]], [Math.sin(b) * (R + 0.012), 0.006, Math.cos(b) * (R + 0.012)], WEFT_THICK, GROUND)
      }
    }

    // The voices: two hoops each, three bobbins to a hoop.
    VOICES.forEach((v, k) => {
      const come = lowered(v, t)
      if (come <= 0 || up >= 30) return
      const y = mix(CROWN + 9, hoopY(k), come) + up
      const x = aim(v, t)
      const lift = press(v, t)
      const over = turned(v, t)
      const r = hoopR(k)
      const dye = DYES[k]
      for (const way of [1, -1]) {
        const rise = way * 0.022
        this.hoops[k].add(X, Y, Z, [0, y + rise, 0], STEEL, 0.5)
        for (let axis = 0; axis < 3; axis++) {
          const a = angleOf(axis, way * x) + STEP / 2 + yaw
          const d: V3 = [Math.sin(a), 0, Math.cos(a)]
          const side: V3 = [d[2], 0, -d[0]]
          const pivot: V3 = [d[0] * (r + 0.035), y + rise + lift, d[2] * (r + 0.035)]
          // The turret goes over about the line out from the loom: one thread down at the work, the other up out of it.
          const turn = over * Math.PI * way
          for (const [rgb, half] of [[dye, 0], [MADDER, Math.PI]] as [Rgb, number][]) {
            const c = Math.cos(turn + half)
            const sn = Math.sin(turn + half)
            const down_: V3 = [side[0] * sn, c, side[2] * sn]
            const across: V3 = [side[0] * c, -sn, side[2] * c]
            this.spools.add(across, down_, d, pivot, STEEL, 0.45)
            this.wound.add(across, down_, d, pivot, rgb, 0.05)
          }
          this.knobs.add(scale(side, 0.07), scale(d, 0.1), scale(Y, 0.07), pivot, WORN, 0.5)
          if (up < 0.02 && come > 0.985 && begun) {
            // The working thread, from the lower bobbin's tip in to the fell; while it is turning, between the two.
            const e = over < 0.5 ? Math.cos(turn) : -Math.cos(turn)
            const tip: V3 = [pivot[0] - d[0] * 0.01, pivot[1] - 0.3 * Math.max(0.2, e), pivot[2] - d[2] * 0.01]
            seen(tip, [d[0] * (R + 0.014), 0.004, d[2] * (R + 0.014)], WEFT_THICK * 1.15, over < 0.5 ? dye : MADDER, 0, 0, 0.1)
          }
        }
      }
    })

    // The frame the hoops and the race run in: it stands still in the room, a rod at either side of the loom and one behind.
    const guide = Math.max(down, 0)
    if (guide > 0 && up < 30) {
      for (let i = 0; i < 3; i++) {
        const a = [-1.32, 1.32, Math.PI][i]
        const r = R + 0.8
        const y1 = mix(CROWN + 24, 14, guide) + up
        this.rods.add([0.02, 0, 0], [0, y1 - mix(CROWN + 9, 0.02, guide) - up, 0], [0, 0, 0.02], [Math.sin(a) * r, y1, Math.cos(a) * r], STEEL, 0.5)
        // Its foot, that the race sits on.
        const y0 = mix(CROWN + 9, 0.13, guide) + up
        const d: V3 = [Math.sin(a), 0, Math.cos(a)]
        this.rods.add([d[2] * 0.016, 0, -d[0] * 0.016], scale(d, 0.48), [0, 0.016, 0], [d[0] * (r + 0.03), y0 - 0.03, d[2] * (r + 0.03)], STEEL, 0.5)
        this.knobs.add([0.075, 0, 0], [0, 0.11, 0], [0, 0, 0.075], [d[0] * r, y0 - 0.03, d[2] * r], STEEL, 0.4)
      }
    }
    return { rows, top, open }
  }

  /* ------------------------------------------------------------------ the frame */

  draw(t: number, view: View): void {
    const { gl } = this
    const { canvas } = this
    if (canvas.width !== view.w || canvas.height !== view.h) {
      canvas.width = view.w
      canvas.height = view.h
    }
    const shot = shotAt(t)
    const light = lightAt(t)
    const away = shot.tall / 2 / HALF
    const dir: V3 = [Math.sin(shot.pan) * Math.cos(shot.pitch), Math.sin(shot.pitch), Math.cos(shot.pan) * Math.cos(shot.pitch)]
    const eye: V3 = [shot.at[0] + dir[0] * away, shot.at[1] + dir[1] * away, shot.at[2] + dir[2] * away]
    const focal = view.tall / 2 / HALF
    const l = -view.cx / focal
    const r = (view.w - view.cx) / focal
    const b = -(view.h - view.cy) / focal
    const u = view.cy / focal
    const near = Math.max(0.2, away * 0.12)
    const proj = frustum(l, r, b, u, near, away + 60)
    const look = lookAt(eye, shot.at)
    // The frame's corners as rays, for the wall.
    const right: V3 = [look[0], look[4], look[8]]
    const upward: V3 = [look[1], look[5], look[9]]
    const mid: V3 = [0, 1, 2].map((i) => eye[i] - dir[i] + right[i] * ((l + r) / 2) + upward[i] * ((b + u) / 2)) as V3
    const back = new Float32Array([...scale(right, (r - l) / 2), 0, ...scale(upward, (u - b) / 2), 0, 0, 0, 0, 0, ...mid, 1])

    const { rows, top, open } = this.build(t, shot, eye)
    for (const s of this.solids) s.upload()
    this.threads.upload()

    // The light's own picture is as large as what is in the frame needs, and no larger than the loom.
    const wide = Math.max(1, ((r - l) / (u - b)) * 0.62)
    const half = clamp(shot.tall * wide * 0.72 + 1.2, 3, 24)
    const middle: V3 = [open > 0 ? 0 : clamp(shot.at[0], -1, 1), shot.at[1], 0.6]
    const sunEye: V3 = [middle[0] + light.sun[0] * 40, middle[1] + light.sun[1] * 40, middle[2] + light.sun[2] * 40]
    const lit = mul(ortho(half, 5, 80), lookAt(sunEye, middle))
    // And the wall's: what of the wall is in the frame, with a margin the blur can reach over.
    const reach = (eye[2] - WALL_Z) / Math.max(0.2, dir[2])
    const wallMid: V3 = [eye[0] - dir[0] * reach, eye[1] - dir[1] * reach, WALL_Z]
    const wallHalf = Math.max(3, reach * Math.max(r, -l, u, -b) * 1.15)
    const wallMap: [number, number, number, number] = [wallMid[0], wallMid[1], wallHalf, wallHalf]
    const texel = (2 * half) / SHADOWS

    const use = (name: string, frame: [number, number]): Program => {
      const p = this.programs[name]
      gl.useProgram(p.id)
      gl.uniformMatrix4fv(p.at('uView'), false, look)
      gl.uniformMatrix4fv(p.at('uProj'), false, proj)
      gl.uniformMatrix4fv(p.at('uLight'), false, lit)
      gl.uniformMatrix4fv(p.at('uBack'), false, back)
      gl.uniform4f(p.at('uWallMap'), ...wallMap)
      gl.uniform3f(p.at('uSun'), ...light.sun)
      gl.uniform3f(p.at('uKey'), ...light.key)
      gl.uniform3f(p.at('uFill'), ...light.fill)
      gl.uniform3f(p.at('uFloor'), ...light.floor)
      gl.uniform3f(p.at('uWall'), ...light.wall)
      gl.uniform4f(p.at('uPool'), ...light.pool)
      gl.uniform1f(p.at('uWallZ'), WALL_Z)
      gl.uniform3f(p.at('uEye'), ...eye)
      gl.uniform1f(p.at('uFog'), light.fog * (1 - open))
      gl.uniform1f(p.at('uTexel'), texel)
      gl.uniform1i(p.at('uShadow'), 0)
      gl.uniform1f(p.at('uYaw'), shot.yaw)
      gl.uniform1f(p.at('uOpen'), open)
      gl.uniform2f(p.at('uFrame'), ...frame)
      gl.uniform1f(p.at('uFocal'), focal)
      gl.uniform2f(p.at('uLens'), away, shot.lens)
      gl.uniform1f(p.at('uCastDepth'), light.cast)
      gl.uniform4f(p.at('uTint'), ...STEEL, 0.5)
      gl.uniform1f(p.at('uUp'), CROWN)
      gl.uniform1f(p.at('uTop'), top)
      gl.uniform1f(p.at('uDeep'), rowsDown(rows))
      gl.uniform1f(p.at('uRow'), ROW)
      gl.uniform1f(p.at('uWoven'), rows)
      gl.uniform3f(p.at('uStir'), ...stir(t))
      return p
    }
    const objects = (kind: '' | 'Light' | 'Wall', frame: [number, number]) => {
      use(`solid${kind}`, frame)
      for (const s of this.solids) s.draw()
      use(`bent${kind}`, frame)
      gl.bindVertexArray(this.crown.vao)
      gl.drawElements(gl.TRIANGLES, this.crown.size, gl.UNSIGNED_SHORT, 0)
      if (rows > 0) {
        const p = use(`cloth${kind}`, frame)
        if (!kind) {
          gl.uniform1i(p.at('uIds'), 1)
          gl.uniform1i(p.at('uWarp'), 2)
          gl.uniform1i(p.at('uFar'), 3)
          gl.uniform2f(p.at('uGrid'), THREADS, ROWS)
          gl.uniform3fv(p.at('uDyes'), [...GROUND, ...DYES.flat(), ...MADDER])
        }
        gl.bindVertexArray(this.sheet.vao)
        // Its near face first, so what that hides of the far one is never worked out.
        gl.enable(gl.CULL_FACE)
        for (const face of [gl.BACK, gl.FRONT]) {
          gl.cullFace(face)
          gl.drawElements(gl.TRIANGLES, this.sheet.size, gl.UNSIGNED_SHORT, 0)
        }
        gl.disable(gl.CULL_FACE)
      }
      if (kind !== '') {
        use(`thread${kind}`, frame)
        this.threads.draw()
      }
    }

    // Unit 0 is the light's picture, except while it is being made.
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, null)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, this.ids)
    gl.activeTexture(gl.TEXTURE2)
    gl.bindTexture(gl.TEXTURE_2D, this.warp)
    gl.activeTexture(gl.TEXTURE3)
    gl.bindTexture(gl.TEXTURE_2D, this.far)
    gl.activeTexture(gl.TEXTURE0)

    gl.disable(gl.BLEND)
    gl.enable(gl.DEPTH_TEST)
    gl.depthMask(true)
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadow.fb)
    gl.viewport(0, 0, SHADOWS, SHADOWS)
    gl.clearDepth(1)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    objects('Light', [SHADOWS, SHADOWS])

    gl.disable(gl.DEPTH_TEST)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR)
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.casts[0].fb)
    gl.viewport(0, 0, CASTS, CASTS)
    gl.clearColor(0, 0, 0, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    objects('Wall', [CASTS, CASTS])
    gl.disable(gl.BLEND)
    // The wall is a way behind the loom, so its shadow there is soft: the same softness in the room, whatever the frame.
    const soft = clamp((0.30 / (2 * wallHalf)) * CASTS / 6, 0.35, 5)
    const blur = this.programs.blur
    gl.useProgram(blur.id)
    gl.uniform1i(blur.at('uFrom'), 0)
    gl.bindVertexArray(this.square)
    for (const [from, to, x, y] of [[0, 1, 1, 0], [1, 0, 0, 1], [0, 1, 0.7, 0.7], [1, 0, 0.7, -0.7]] as const) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.casts[to].fb)
      gl.bindTexture(gl.TEXTURE_2D, this.casts[from].tex)
      gl.uniform2f(blur.at('uBy'), (x * soft) / CASTS, (y * soft) / CASTS)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, view.w, view.h)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.bindTexture(gl.TEXTURE_2D, this.shadow.tex)
    gl.activeTexture(gl.TEXTURE4)
    gl.bindTexture(gl.TEXTURE_2D, this.casts[0].tex)
    const wall = use('wall', [view.w, view.h])
    gl.uniform1i(wall.at('uCast'), 4)
    gl.bindVertexArray(this.square)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    gl.enable(gl.DEPTH_TEST)
    objects('', [view.w, view.h])
    // Thread last, from the back to the front, each over what is behind it by as much as it covers.
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.depthMask(false)
    use('thread', [view.w, view.h])
    this.threads.draw()
    gl.depthMask(true)
    gl.disable(gl.BLEND)
    gl.bindVertexArray(null)
  }
}

function scale(a: V3, k: number): V3 {
  return [a[0] * k, a[1] * k, a[2] * k]
}
/** `k` along a level direction, at height `y`. */
function scale3(d: V3, k: number, y: number): V3 {
  return [d[0] * k, y, d[2] * k]
}
