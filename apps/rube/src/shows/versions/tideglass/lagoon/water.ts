import { type Bridge, course, crossings, stone } from './motion'
import { type Brush, alpha, fill, gradient, line, oval, shell, smooth, stroke, TAU } from './paint'
import { colors, deep, sky } from './coast'
import { float, instrument } from './glass'

/** Sundering the reflection into narrow bands keeps this a single vector drawing, even at 2x.
 * Sample the far side tilted towards us by a superposition of short and long surface waves. */
function reflect(g: Brush, face: HTMLCanvasElement, scale: number, horizon: number, t: number, strength: number, tint: string) {
  const w = g.canvas.width
  const h = g.canvas.height
  g.save()
  g.translate(0, horizon)
  g.scale(1, -1)
  g.globalAlpha = strength
  const step = Math.max(1, Math.round(scale * .015))
  const edge = (face.width - w) / 2
  for (let i = 0; i < h - horizon; i += step) {
    const y = i / scale
    const a = Math.min(1, 1.2 * y)
    const slope = Math.sin(53 * y - t * 2.4 + 1.6 * Math.cos(21 * y - t))
    const fine = Math.sin(128 * y + t * 4.2 + 2 * Math.sin(44 * y + t))
    const dx = scale * a * (.038 * slope + .022 * fine)
    const dy = scale * a * (.058 * fine + .092 * slope + .06 * Math.sin(14 * y + t * 2))
    const sy = face.height - i - step - dy
    g.drawImage(face, edge + dx, Math.max(0, sy), w, step, 0, -i - step, w, step)
  }
  g.fillStyle = gradient(g, 0, 0, 0, -scale * 3.4, alpha(tint, .28), alpha(tint, .59), alpha(tint, .94))
  g.fillRect(0, -h, w, h)
  g.restore()
}

function ripples(g: Brush, x: number, age: number, strength: number) {
  if (age < 0 || age > 4) return
  for (let i = 0; i < 4; i++) {
    const a = age - i * .115
    if (a <= 0) break
    const r = .08 + 2.22 * a / (1 + .28 * a)
    const power = strength * Math.exp(-a * 1.12 - i * .31)
    g.beginPath()
    g.ellipse(x, 0, r, r * .18, 0, 0, Math.PI)
    stroke(g, alpha('#123454', .68 * power), .055)
    g.beginPath()
    g.ellipse(x, 0, r, r * .18, 0, 0, TAU)
    stroke(g, alpha(shell, power), .022)
  }
}

/** A continuous, folded sheet of spray. Its lip rises, rolls out, and falls back to the surface. */
function splash(g: Brush, x: number, age: number, strength: number) {
  const u = age / (.48 * strength)
  if (u <= 0 || u >= 1) return
  const h = strength * u * (1 - u)
  for (const side of [-1, 1]) {
    g.save()
    g.translate(x, 0)
    g.scale(side, 1)
    const w = (.15 + u * .71) * strength
    g.beginPath()
    g.moveTo(0, 0)
    g.quadraticCurveTo(w * .43, -h * .3, w * .83, -h * (side < 0 ? 2.4 : 1.4))
    g.quadraticCurveTo(w * .61, -h * .51, w, -h)
    g.quadraticCurveTo(w * .88, -.05, w * 1.46, 0)
    fill(g, alpha('#86d8cd', 1 - u))
    stroke(g, alpha(shell, 1 - u), .022)
    g.restore()
  }
}

let scratch: Brush | null = null

export function draw(g: Brush, t: number, k: number) {
  g.scale(k, k)
  g.lineJoin = 'round'
  g.lineCap = 'round'
  const { a: scale, e, f } = g.getTransform()
  const { width: W, height: H } = g.canvas
  const x = (W / 2 - e) / scale
  const width = W / scale
  const height = H / scale
  const b = stone(t)
  const c = colors(t)
  const [dive, emerge] = crossings
  const underwater = t >= dive.t && t < emerge.t
  const strength = smooth(Math.min(Math.abs(t - dive.t), Math.abs(t - emerge.t)), .05, 1.08)
  const dir = underwater ? -1 : 1
  const horizon = Math.round(underwater ? H - f : f)
  const visible = course.filter(inst => Math.abs(inst.cx - x) < width / 2 + 4)

  // Draw the side we are on in a buffer. Its bottom row is exactly the waterline.
  const m = scratch ??= document.createElement('canvas').getContext('2d')!
  const pad = Math.ceil(W * .06)
  if (m.canvas.width !== W + pad * 2) m.canvas.width = W + pad * 2
  if (m.canvas.height !== H) m.canvas.height = H
  m.setTransform(scale, 0, 0, scale * dir, e + pad, H)
  m.lineCap = 'round'
  m.lineJoin = 'round'
  function side(ctx: Brush, sign: number) {
    if (sign > 0) sky(ctx, x, width * 1.13, -height, t, c)
    else deep(ctx, x, width * 1.13, height, t)
    for (const bridge of visible) {
      if (bridge.dir === sign) instrument(ctx, bridge, t, b.x)
    }
  }
  side(m, dir)
  float(m, b.x, b.y)
  if (strength < 1) side(g, -dir)
  // A very tight Zoom can leave the waterline outside the stage entirely.
  if (horizon >= H) {
    if (underwater) deep(g, x, width, horizon / scale, t)
    else sky(g, x, width, -horizon / scale, t, c)
    for (const bridge of visible) if (bridge.dir === dir) instrument(g, bridge, t, b.x)
    float(g, b.x, b.y)
    return
  }
  g.save()
  g.resetTransform()
  if (underwater) {
    g.translate(0, H)
    g.scale(1, -1)
  }
  g.drawImage(m.canvas, -pad, horizon - H)
  if (strength > 0) reflect(g, m.canvas, scale, horizon, t, strength, underwater ? '#267b88' : c[5])
  g.restore()
  if (Math.abs(b.y) < .18) float(g, b.x, b.y)
  g.save()
  g.scale(1, dir)
  line(g, x - width / 2, 0, x + width / 2, 0, '#fffddeaa', .015)
  for (const bridge of visible) waves(g, bridge, t)
  for (const pass of crossings) {
    const age = t - pass.t
    ripples(g, pass.x, age, 1.4)
    splash(g, pass.x, age, 1.55)
  }
  oval(g, b.x, .012, .22, .027, alpha('#051837', .28 / (1 + b.y * b.y)))
  g.restore()
}

function waves(g: Brush, b: Bridge, t: number) {
  const age = t - b.at
  if (b.kind === 'skip') {
    ripples(g, b.cx, age, 1)
    splash(g, b.cx, age, 1)
  } else {
    oval(g, b.cx, 0, .71, .038, '#09182c77')
    ripples(g, b.cx, age, b.impulse * .053)
  }
}
