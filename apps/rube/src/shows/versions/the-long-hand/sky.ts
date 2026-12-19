import { arc, DARK, disc, far, line, ramp, rng, shape, type Pen, type Shot } from './plate'

// These are points at infinity. The denser band crosses the meridian at an
// angle to the rings. Only the nearest few stars get diffraction spikes.
export function sky(c: Pen, s: Shot, drift = 0) {
  c.save()
  far(c, s)
  c.translate(-s.x * 0.085 + drift, -s.y * 0.055)
  c.fillStyle = ramp(c, -160, -650, 100, 580, '#050912', '#0b1524', '#122638')
  c.fillRect(-6000, -5000, 12000, 10000)
  const rand = rng(76)
  for (let i = 0; i < 2350; i++) {
    const x = rand() * 3400 - 1700
    const y = i < 1200 ? rand() * 2400 - 1200 : x * 0.56 + 114 + (rand() + rand() + rand() - 1.5) * 255
    const r = 0.44 + rand() ** 5 * (i < 1200 ? 1.86 : 1.02)
    if (r > 2.2) {
      shape(c, '#b8daed', x - 5, y, x - 1, y - 1, x, y - 8, x + 1, y - 1, x + 5, y, x + 1, y + 1, x, y + 8, x - 1, y + 1)
    }
    c.fillStyle = ['#fff0c5', '#fff5e5', '#84a6bf', '#638699'][i % 4]
    c.fillRect(x - r * 0.5, y - r * 0.5, r, r)
  }
  c.restore()
}

export function moon(c: Pen, x: number, y: number, r: number, phase = 0.46) {
  c.save()
  c.translate(x, y)
  c.rotate(0.74)
  disc(c, 0, 0, r, ramp(c, -r, 0, r, 0, '#fff7d2', '#c98952'))
  c.beginPath()
  c.arc(0, 0, r + 0.6, -Math.PI * 0.5, Math.PI * 0.5)
  c.ellipse(0, 0, r * phase, r, 0, Math.PI * 0.5, Math.PI * 1.5)
  shape(c, DARK)
  arc(c, 0, 0, r, '#fffce5', Math.min(0.9, r / 8), 3.38, 4.69)
  c.restore()
}

// Turbulent, slightly bowed latitudes. Build once for the whole orbit, then
// roll the planet behind its limb and the occluding half of the rings.
const belts: Path2D[] = []
const tones: string[] = []
function engraving() {
  const rand = rng(14795)
  const colors = ['#e6ddba', '#6faca8', '#387f8c', '#ffedc3', '#ccb088', '#144460', '#477984', '#cdd6c3']
  for (let y = -415; y < 447;) {
    const path = new Path2D()
    const w = 1.2 + 24 * rand() ** 2
    const phase = rand() * 6.28
    const color = colors[Math.floor(rand() * colors.length)]
    path.moveTo(-540, y + 42)
    for (let x = -540; x <= 540; x += 5) {
      const z = (x + 122) / 49
      const storm = 19 * Math.exp(-z * z * 0.5) * Math.cos((y + 67) / 22) * Math.exp(-((y + 67) ** 2) / 7000)
      const curl = Math.sin(0.031 * x + y * 0.08) * 2 + Math.sin(x * 0.08 + y * 0.44 + phase * 0.15) * 1.5 + rand()
      path.lineTo(x, y + storm + curl + 36 * (1 - (x * x) / (405 * 405)))
    }
    path.lineTo(540, 500)
    path.lineTo(-540, 500)
    path.closePath()
    belts.push(path)
    tones.push(color)
    y += w
  }
}

const radius = 390

function planet(c: Pen, t: number) {
  if (!belts.length) engraving()
  c.save()
  disc(c, 0, 0, radius, DARK)
  c.clip()
  c.save()
  c.translate((t - 42) * 3, 0)
  for (const [i, path] of belts.entries()) {
    c.fillStyle = tones[i]
    c.fill(path)
  }
  c.restore()
  // Two broad colour washes across the bands. A curved terminator and a
  // grazing rim of light are independent of the painted latitudes.
  const light = c.createRadialGradient(-255, -206, 50, -192, -136, 592)
  light.addColorStop(0, '#fff0c8a6')
  light.addColorStop(0.48, '#7ddbcc1a')
  light.addColorStop(0.76, '#12304888')
  light.addColorStop(1, '#080c19')
  c.fillStyle = light
  c.fillRect(-400, -400, 800, 800)
  c.save()
  c.rotate(-0.45)
  c.beginPath()
  c.arc(0, 0, radius + 2, -Math.PI * 0.5, Math.PI * 0.5)
  c.ellipse(0, 0, 138, radius + 2, 0, Math.PI * 0.5, Math.PI * 1.5, true)
  shape(c, ramp(c, 0, -300, 234, 220, '#101c32bc', '#0b101ef5', '#0c1729'))
  c.restore()
  // The ring shadows turn across the sphere.
  for (const [height, weight] of [
    [8, 3],
    [18, 8],
    [28, 2],
    [52, 34],
    [78, 6],
    [108, 2],
  ]) {
    c.beginPath()
    c.moveTo(-450, height - 124)
    c.quadraticCurveTo(-40, height + 194, 423, height - 85)
    line(c, '#102839ad', weight)
  }
  arc(c, 0, 0, radius - 3, '#fff3c0', 6, 2.83, 4.54)
  c.restore()
  arc(c, 0, 0, radius + 2, '#f0c183', 1.8, 2.68, 4.68)
  arc(c, 0, 0, radius + 8, '#f0c18370', 1, 3.31, 4.58)
}

export const A = 1010
export const B = 254

function rings(c: Pen, t: number, front: boolean) {
  const start = front ? 0 : Math.PI
  const end = start + Math.PI
  const rand = rng(21)
  c.save()
  c.scale(1, B / A)
  // Despite the rider's speed these are the same two running rails at
  // every distance. The division on the inside is clear right to the sky.
  const bands: [number, number, string][] = [
    [591, 1, '#e9a568'],
    [620, 11, '#d9986755'],
    [740, 76, '#b36f456e'],
    [851, 26, '#c58057ad'],
    [924, 19, '#fed693'],
    [950, 6, '#ffc479'],
    [1135, 110, '#ac684766'],
    [1275, 69, '#efa46554'],
    [1326, 13, '#f2b36d'],
    [1402, 2, '#ffc376'],
    [1460, 26, '#a7693f55'],
  ]
  for (const [r, w, col] of bands) arc(c, 0, 0, r, col, w, start, end)
  for (let i = 0; i < 65; i++) {
    const r = rand() * 895 + 580
    if ((r > 864 && r < 1080) || (r > 1198 && r < 1232)) continue
    arc(c, 0, 0, r, ['#fcac6970', '#fad59975', '#241d2aaa', '#ffffe670'][i % 4], rand() ** 3 * 5 + 0.85, start, end)
  }
  arc(c, 0, 0, A, INK_RAIL, 54, start, end)
  arc(c, 0, 0, A - 25, '#fff3c1', 5, start, end)
  arc(c, 0, 0, A + 25, '#cb8b49', 4, start, end)
  for (let i = 0; i < 270; i++) {
    const a = start + (((i + t * 0.8) % 270) * Math.PI) / 270
    const x = Math.cos(a),
      y = Math.sin(a)
    line(
      c,
      i % 5 === 0 ? '#fcd796' : '#b67640',
      i % 5 === 0 ? 3 : 1.2,
      x * 992,
      y * 992,
      x * (i % 5 === 0 ? 1027 : 1007),
      y * (i % 5 === 0 ? 1027 : 1007),
    )
  }
  c.restore()
}
const INK_RAIL = '#1d1823'

export function orrery(c: Pen, t: number, s: Shot) {
  sky(c, s)
  moon(c, -778, -436, 73, 0.18)
  rings(c, t, false)
  planet(c, t)
  rings(c, t, true)
  moon(c, 793, 619, 36, 0.79)
  // A broken drift of boulders in the foreground ring.
  const rand = rng(392)
  for (let i = 0; i < 160; i++) {
    const a = rand() * Math.PI - 0.001 * t
    const r = 1350 + rand() * 144
    const k = 0.6 + rand() ** 6 * 5
    disc(c, r * Math.cos(a), ((r * B) / A) * Math.sin(a), k, i % 3 === 0 ? '#f1bf85' : '#643932')
  }
}
