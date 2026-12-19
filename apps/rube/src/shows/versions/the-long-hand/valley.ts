import { arc, disc, ease, far, line, mix, ramp, rng, shape, TAU, tint, u, type Pen, type Shot } from './plate'

function windpump(c: Pen, x: number, y: number, t: number, ink: string) {
  c.save()
  c.translate(x, y)
  for (const d of [-1, 1]) {
    line(c, ink, 4, d * 19, 0, d * 3, -151)
    for (let i = 0; i < 5; i++) line(c, ink, 1.8, d * (19 - 3 * i), -i * 28, -d * (16 - 3 * i), -28 - i * 28)
  }
  c.translate(0, -150)
  c.rotate(t * 0.6 + 0.25 * Math.sin(t))
  for (let i = 0; i < 18; i++) {
    c.rotate(TAU / 18)
    line(c, ink, 1, 0, 0, 47, 0)
    shape(c, ink, 23, 0, 49, -7, 49, 3, 23, 5)
  }
  arc(c, 0, 0, 42, ink, 1.8)
  disc(c, 0, 0, 5, ink)
  c.restore()
}

export function valley(c: Pen, s: Shot, t: number, night: number, days = 0) {
  c.save()
  far(c, s)
  const col = (a: string, b: string) => tint(a, b, night)
  const climb = t < 54 ? ease(t, 20, 24) : 0
  const sun = t < 54 ? 0 : Math.sin(days * TAU)
  const offset = 82 - 0.15 * s.y + climb * 620 + 32 * Math.log(s.h / 700)
  c.translate(-s.x * 0.04, offset)
  c.fillStyle = ramp(
    c,
    0,
    -620,
    0,
    258,
    col('#3c7982', '#050b17'),
    col('#9fb4a4', '#101f36'),
    col('#ffce86', '#355470'),
    col('#ff9655', '#b56550'),
  )
  c.fillRect(-5000, -4500, 10000, 9000)
  const rand = rng(932)
  c.save()
  c.globalAlpha *= night
  for (let i = 0; i < 350; i++) disc(c, rand() * 2600 - 1300, rand() * 1550 - 1380, rand() * 1.3 + 0.25, '#ffe5ad')
  c.restore()
  const x = 310 - Math.min(54, t) * 1.2 + sun * 615
  const y = -142 + 492 * (1 - Math.cos(TAU * days))
  disc(c, x, y, 125, '#fff6cd')
  if (t >= 54) disc(c, 310 - sun * 615, 700 - y, 54, '#fff0c9')
  // Thin high banks, long straight bases catching the last of the light.
  c.save()
  c.globalAlpha *= 1 - 0.87 * night
  for (let j = 0; j < 30; j++) {
    const left = rand() * 3300 - 1800 + 4 * t,
      base = rand() * 490 - 420,
      w = rand() * 375 + 70
    c.beginPath()
    c.moveTo(left, base)
    for (let i = 0; i <= 14; i++) c.lineTo(left + (w * i) / 14, base - (2 + rand() * 12) * Math.sin((i * Math.PI) / 14))
    shape(c, col('#ffe5a4', '#364761'))
    line(c, col('#fff0ba', '#51647c'), 1.6, left - 14, base, left + w + 42, base)
  }
  c.restore()
  for (let j = 0; j < 5; j++) {
    const width = 1 + j * 0.2
    const color = col(
      ['#e89c61', '#ce7150', '#983d31', '#51272a', '#1c1e26'][j],
      ['#624055', '#473447', '#312739', '#171b28', '#0d1320'][j],
    )
    const range = (i: number) =>
      38 +
      77 * j +
      53 * Math.cos(i / 133 + j) -
      Math.abs(111 * Math.sin(i / 289 + j * 5.8)) +
      16 * Math.sin(i / 41 + j * 17) +
      7 * Math.sin(i / 16 + j)
    c.save()
    c.translate(-s.x * (0.05 + j * 0.07), 0)
    c.beginPath()
    c.moveTo(-3200, 3200)
    for (let i = -3200; i <= 3200; i += 8 * width) c.lineTo(i, range(i) + rand() * 8)
    c.lineTo(3200, 3200)
    shape(c, color)
    // Facets on the sunward faces. Sparsely cut so the pins still read.
    c.clip()
    if (j < 4) {
      for (let i = -1800; i < 1850; i += 20 + rand() * 45) {
        const high = range(i) - 12
        const d = i < x ? 1 : -1
        shape(c, '#ffc47130', i, high, i - 16 * d, high + 66, i + 34 * d, high + 11, i + 29 * d, high - 44)
      }
    }
    c.restore()
  }
  c.translate(-s.x * 0.36, 0)
  const ink = col('#242027', '#090e19')
  windpump(c, -778, 314, t + days * 20, ink)
  shape(c, ink, -620, 345, -620, 276, -575, 241, -526, 276, -526, 345)
  line(c, ink, 6, -635, 285, -575, 237, -515, 285)
  for (let i = 0; i < 13; i++) {
    const p = 70 + 154 * i,
      h = 291 + Math.cos(i * 0.97) * 30
    line(c, ink, 6, p, h, p, 481)
    line(c, ink, 4, p - 12, h + 5, p + 12, h + 5)
    c.beginPath()
    c.moveTo(p, h + 5)
    c.quadraticCurveTo(p + 75, h + 42, p + 154, 296 + Math.cos((i + 1) * 0.97) * 30)
    line(c, ink, 1.6)
  }
  c.restore()
}

export function year(t: number) {
  const f = u(t, 54, 60)
  const days = 3.5 * f * f
  return { days, night: mix(0.04, 0.99, ease(-Math.cos(days * TAU), -0.82, 0.91)) }
}
