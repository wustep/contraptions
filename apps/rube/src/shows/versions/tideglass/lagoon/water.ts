import { makeRng } from '../../../../../../../src/core/rng'
import { type Bridge, course, crossings, R, sinking, stone } from './motion'
import { type Brush, alpha, fill, gradient, line, oval, shell, smooth, stroke } from './paint'
import { colors, deep, sky, sunOffset } from './coast'
import { combs } from './comb'
import { drawComb, float, instrument } from './glass'

interface Wave {
  x: number
  r: number
  power: number
}

const aspect = .157

/** The leading crest runs ahead of the smaller waves as the packet spreads. */
function wake(t: number, visible: Bridge[]) {
  const waves: Wave[] = []
  function start(x: number, age: number, strength: number) {
    if (age < 0 || age > 4) return
    for (let i = 0; i < 4; i++) {
      const a = age - i * .102
      if (a <= 0) break
      const r = .08 + (2.58 - .13 * i) * a
      const power = strength * Math.exp(-a * 1.28 - i * .38) * smooth(a, 0, .044)
      if (power > .01) waves.push({ x, r, power })
    }
  }
  for (const b of visible) {
    start(b.cx, t - b.at, b.kind === 'skip' ? 1.3 : b.impulse * .047)
    if (sinking(b, t) > 0) start(b.cx, t - b.at - .96, .42)
  }
  for (const pass of crossings) start(pass.x, t - pass.t, 1.6)
  return waves
}

/** Read the drawing back through the tilted surface in horizontal strips. Within each
 * strip, the two flanks of a circular crest displace the reflection in opposite directions. */
function reflect(g: Brush, face: HTMLCanvasElement, scale: number, horizon: number, t: number, strength: number, tint: string, left: number, waves: Wave[]) {
  const w = g.canvas.width
  const h = g.canvas.height
  g.save()
  g.translate(0, horizon)
  g.scale(1, -1)
  g.globalAlpha = strength
  const step = Math.max(1, Math.floor(scale * .012))
  const edge = (face.width - w) / 2
  for (let i = 0; i < h - horizon; i += step) {
    const y = (i + step * .5) / scale
    const a = Math.min(1, 1.2 * y)
    const slope = Math.sin(53 * y - t * 2.4 + 1.6 * Math.cos(21 * y - t))
    const fine = Math.sin(128 * y + t * 4.2 + 2 * Math.sin(44 * y + t))
    const dx = scale * a * (.036 * slope + .023 * fine)
    const dy = scale * a * (.045 * fine + .065 * slope + .049 * Math.sin(14 * y + t * 2))
    const sy = face.height - i - step - dy
    g.drawImage(face, edge + dx, sy, w, step, 0, -i - step, w, step)
    for (const wave of waves) {
      const z = y / aspect
      if (z > wave.r || wave.power < .046) continue
      const chord = Math.sqrt(wave.r ** 2 - z ** 2)
      const inner = Math.sqrt(Math.max(0, (wave.r - .13) ** 2 - z ** 2))
      const shift = wave.power * scale
      const band = (chord - inner) * scale
      for (const sign of [-1, 1]) {
        const px = (wave.x - left + (sign > 0 ? inner : -chord)) * scale
        g.drawImage(face, edge + px + dx + sign * shift * .14, Math.max(0, sy - shift * (.06 + .26 * z / wave.r)), band, step, px, -i - step, band, step)
      }
    }
  }
  g.fillStyle = gradient(g, 0, 0, 0, -scale * 3.8, alpha(tint, .35), alpha(tint, .66), alpha(tint, .98))
  g.fillRect(0, -h, w, h)
  g.restore()
}

function surface(g: Brush, waves: Wave[], x: number, width: number, t: number, light: string, strength: number) {
  line(g, x - width / 2, 0, x + width / 2, 0, '#fffdde99', .012)
  const rng = makeRng('sundust')
  const sun = x + sunOffset(t)
  for (let i = 0; i < 130; i++) {
    const y = .04 + rng.next() ** 1.6 * 2.68
    const u = x + rng.range(-10, 10) + Math.sin(t + i) * .23
    const distance = Math.abs(u - sun)
    const a = (.16 + .49 * Math.exp(-distance * 1.8)) * (.58 + .42 * Math.sin(2 * t + i * 11))
    const w = rng.range(.03, .32)
    oval(g, u, y, w, (.006 + .01 * a), alpha(light, a * strength))
  }
  for (const { x, r, power } of waves) {
    g.beginPath()
    g.ellipse(x, 0, r, r * aspect, 0, 0, Math.PI)
    stroke(g, alpha('#093048', .78 * power), .049)
    stroke(g, alpha(shell, power), .019)
    // Back edge, lost behind the pontoon.
    if (r > .52) {
      const gap = Math.asin(.52 / r)
      g.beginPath()
      g.ellipse(x, 0, r, r * aspect, 0, Math.PI, Math.PI * 1.5 - gap)
      g.moveTo(x + r, 0)
      g.ellipse(x, 0, r, r * aspect, 0, 0, gap - Math.PI * .5, true)
      stroke(g, alpha(shell, .57 * power), .013)
    }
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
  const height = Math.max(H, f, H - f) / scale
  const marble = stone(t)
  const c = colors(t)
  const [dive, emerge] = crossings
  const underwater = t >= dive.t && t < emerge.t
  const strength = smooth(Math.min(Math.abs(t - dive.t), Math.abs(t - emerge.t)), .05, 1.08)
  const dir = underwater ? -1 : 1
  const horizon = Math.round(underwater ? H - f : f)
  const visible = course.filter(inst => Math.abs(inst.cx - x) < width / 2 + 9)
  const waves = wake(t, visible)

  // Draw the side we are on in a buffer. Its bottom row is exactly the waterline.
  const m = scratch ??= document.createElement('canvas').getContext('2d')!
  const pad = Math.ceil(W * .06)
  if (m.canvas.width !== W + pad * 2) m.canvas.width = W + pad * 2
  if (m.canvas.height !== H) m.canvas.height = H
  m.setTransform(scale, 0, 0, scale * dir, e + pad, H)
  m.lineCap = 'round'
  m.lineJoin = 'round'
  function side(ctx: Brush, sign: number) {
    if (sign > 0) {
      sky(ctx, x, width * 1.13, -height, t, c)
      for (const comb of combs) {
        if (Math.abs(comb.mallets[1].cx - x) < width / 2 + 6) drawComb(ctx, comb, t)
      }
    } else deep(ctx, x, width * 1.13, height, t)
    for (const bridge of visible) {
      if (bridge.dir === sign) instrument(ctx, bridge, t, marble.x)
    }
  }
  // A very tight Zoom can leave the waterline outside the stage entirely.
  if (horizon >= H) {
    side(g, dir)
    float(g, marble.x, marble.y)
    return
  }
  side(m, dir)
  // Surface disturbance scatters the stone's reflection before it can meet the body.
  const mirror = smooth(Math.abs(marble.y), R * 1.1, R * 3.4)
  m.globalAlpha = mirror
  float(m, marble.x, marble.y)
  m.globalAlpha = 1
  if (strength < 1) side(g, -dir)
  g.save()
  g.resetTransform()
  if (underwater) {
    g.translate(0, H)
    g.scale(1, -1)
  }
  g.drawImage(m.canvas, -pad, horizon - H)
  if (strength > 0) reflect(g, m.canvas, scale, horizon, t, strength, underwater ? '#267b88' : c[5], x - width / 2, waves)
  g.restore()
  if (mirror < 1) {
    g.save()
    if (marble.b.kind === 'skip' && Math.abs(marble.y) < R) {
      g.beginPath()
      g.rect(marble.x - .3, -1, .6, 1)
      g.clip()
    }
    float(g, marble.x, marble.y)
    g.restore()
  }
  g.save()
  g.scale(1, dir)
  surface(g, waves, x, width, t, underwater ? '#d6fff3' : c[6], strength)
  for (const bridge of visible) {
    if (bridge.kind === 'skip') splash(g, bridge.cx, t - bridge.at, bridge.down / 8)
    else if (bridge.dir === dir) {
      const opacity = .47 * (1 - smooth(sinking(bridge, t), .06, .46))
      oval(g, bridge.cx, 0, .66, .029, alpha('#09182c', opacity))
    }
  }
  for (const pass of crossings) {
    const age = t - pass.t
    splash(g, pass.x, age, 1.55)
  }
  oval(g, marble.x, .012, .22, .027, alpha('#051837', .28 / (1 + marble.y * marble.y)))
  g.restore()
}
