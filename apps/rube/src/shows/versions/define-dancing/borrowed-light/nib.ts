import { bloom, glint, line, oval, rand, rect, shape, wash, type Ink } from './ink'
import { ease, pulse, storm, type Pose } from './score'

const INK = '#142031', COPPER = '#c56a34', GOLD = '#ffbf5e', LIP = '#ffe5a0'
const BLUE = '#1765a2', LIGHT = '#58c2dd', SHADE = '#153858'

function plate(g: Ink, c: string | CanvasGradient, path: string, rim = 0) {
  const p = new Path2D(path)
  g.fillStyle = c
  g.fill(p)
  if (rim) {
    g.lineWidth = rim
    g.strokeStyle = INK
    g.stroke(p)
  }
}

function bearing(g: Ink, x: number, y: number, r: number) {
  oval(g, INK, x, y, r)
  oval(g, COPPER, x, y, r * 0.8)
  oval(g, GOLD, x, y - r * 0.16, r * 0.65)
  oval(g, INK, x, y, r * 0.38)
}

function wheel(g: Ink, x: number, r: number, travel: number) {
  g.save()
  g.translate(x, -r)
  oval(g, '#101727', 0, 0, r)
  oval(g, '#394050', 0, -1, r * 0.88)
  oval(g, '#0d2033', 0, 0, r * 0.71)
  g.rotate(travel / r)
  for (let i = 0; i < 8; i++) {
    g.rotate(Math.PI / 4)
    line(g, SHADE, r * 0.12, 0, 0, r * 0.76, 0)
    rect(g, '#827264', r * 0.78, -1, r * 0.12, 2)
  }
  bearing(g, 0, 0, r * 0.42)
  g.restore()
}

// A tapered fan of spring steel carries a torn strip of signal cloth.
// Every station samples the same gust a little later than the one before.
function vane(g: Ink, p: Pose) {
  const force = storm(p.t)
  const points: number[] = [], hem: number[] = []
  line(g, INK, 3, -22, -13, -48, -47)
  for (let i = 0; i <= 20; i++) {
    const u = i / 20
    const x = -48 - u * (76 + 16 * force)
    const y = -47 + u * (22 - 31 * force - 9 * p.speed) +
      u * (6 + force * 6) * Math.sin(6 * p.t - 7 * u + 1.6 * Math.sin(p.t * 3))
    points.push(x, y)
    hem.unshift(x + (i === 19 ? 17 : 0), y + 17 - u * 7)
  }
  shape(g, '#e54327', ...points, ...hem)
  line(g, '#ff9951', 2, ...points)
  line(g, GOLD, 4, -47, -46, -39, -35)
}

function hood(g: Ink, p: Pose) {
  const { headX: x, headY: y, pitch, t, blink, light } = p
  // The return strut folds at the knee instead of stretching the whole neck.
  const kx = x * 0.38 - 43 - 10 * p.shelter, ky = y * 0.43 - 57
  line(g, INK, 19, -22, -82, kx, ky, x - 7, y)
  line(g, '#415669', 9, -20, -85, kx, ky, x - 7, y)
  line(g, GOLD, 2.8, -11, -78, kx + 8, ky + 3, x - 4, y + 9)
  bearing(g, kx, ky, 10)
  g.save()
  g.translate(x, y)
  g.rotate(pitch)
  vane(g, p)
  plate(g, INK, 'M-35 -21 Q-42 23 -14 28 L32 28 Q52 25 51 -21Z')
  plate(g, '#243c54', 'M-1 22 L32 22 Q45 20 47 -10 Q30 -16 0 -7Z')
  // One warm slit under the lip. Its shutter closes vertically.
  g.save()
  g.translate(26 + Math.sin(t * 1.5) * 2, 3)
  g.scale(1, (1 - blink * 0.94) * (1 - p.shelter * 0.54 + p.reply * 0.28))
  bloom(g, 2, 0, 31, '#ffb53f98')
  line(g, '#ffbc5a', 14, -6, 0, 8, 0)
  line(g, '#fffccd', 9, -6, -1, 8, -1)
  g.restore()
  plate(g, wash(g, -36, 33, LIGHT, BLUE, SHADE),
    'M-57 -5 Q-52 -36 -8 -37 Q28 -39 63 -15 L66 -9 L1 -5 L-10 18 L-44 15Z', 3)
  plate(g, '#8cd7dc', 'M-50 -17 Q-20 -56 52 -21 Q-5 -42 -50 -17')
  line(g, GOLD, 4, -4, -6, 64, -11)
  line(g, LIP, 2, 35, -11, 64, -12)
  bearing(g, -24, -1, 15)
  for (let i = 0; i < 3; i++) line(g, INK, 2, -45 + i * 4, -7, -43 + i * 4, -13)
  if (light > 0) {
    g.globalAlpha = light
    bloom(g, 39, -14, 68, '#fff9bfc9')
    line(g, '#fffcdc', 4, 13, -8, 64, -11)
  }
  if (p.reply > 0) {
    g.globalAlpha = p.reply
    line(g, '#fff6c1', 2.5, 13, -8, 64, -12)
    bloom(g, 49, -14, 48, '#ffc95e96')
  }
  g.restore()
}

function brush(g: Ink, p: Pose) {
  const lift = ease(p.t, 28.02, 29.835) - ease(p.t, 65.295, 67.42) + ease(p.t, 74.695, 76.205)
  const y = -20 - lift * 8
  const hub = 112 - lift * 24
  line(g, INK, 9, 55, -50, hub, y)
  line(g, COPPER, 4, 55, -50, hub, y)
  g.save()
  g.translate(hub, y)
  g.rotate(-p.x / 16)
  for (let i = 0; i < 28; i++) {
    g.rotate(Math.PI / 14)
    line(g, i % 3 ? '#263342' : '#996348', 3, 0, 5, 4, 19 + rand(i) * 3)
  }
  bearing(g, 0, 0, 11)
  g.restore()
  if (lift < 1) {
    for (let i = 0; i < 22; i++) {
      const u = (p.t * 1.7 + rand(i + 80)) % 1
      const x = 113 - 125 * u * p.speed
      g.globalAlpha = (1 - u) * 0.74 * (1 - lift)
      rect(g, i % 2 ? '#edaf6d' : '#532e2a', x, -u * (1 - u) * rand(i) * 108, 2 + rand(i) * 4, 2)
    }
    g.globalAlpha = 1
  }
}

function chassis(g: Ink, p: Pose) {
  const y = p.bob
  wheel(g, -42, 37, p.x)
  wheel(g, 60, 19, p.x)
  brush(g, p)
  g.save()
  g.translate(0, y)
  line(g, INK, 12, -45, -49, 60, -19 - y, 41, -60)
  line(g, '#827264', 4, -44, -48, 60, -19 - y, 41, -60)
  plate(g, wash(g, -100, 70, LIGHT, BLUE, SHADE),
    'M-92 -70 Q-72 -111 -1 -97 L57 -82 Q71 -78 73 -54 L43 -37 L-3 -40 Q-19 -78 -79 -55Z', 4)
  plate(g, SHADE, 'M-82 -70 L9 -66 L28 -42 L-3 -40 Q-17 -75 -79 -55Z')
  line(g, '#99e2de', 2, -71, -87, -48, -95, -26, -96)
  line(g, '#ffcc67', 5, -83, -68, 7, -64, 20, -48)
  for (let i = 0; i < 5; i++) line(g, SHADE, 4, -44 + i * 7, -76, -40 + i * 7, -85)
  line(g, INK, 10, -20, -60, -42, -37 - y)
  line(g, BLUE, 5, -20, -60, -42, -37 - y)
  bearing(g, -42, -37 - y, 9)
  g.restore()
}

function tongs(g: Ink, p: Pose) {
  const { handX: x, handY: y, t } = p
  const dx = x - 43, dy = y + 64 - p.bob
  const length = Math.hypot(dx, dy)
  const a = Math.atan2(dy, dx)
  // Two nested tubes. A short, folding upper arm brings the wrist home.
  const elbow = a - 0.42 * p.reach * (1 - p.up) + (1 - ease(length, 35, 111)) * 1.34
  const ex = 43 + 52 * Math.cos(elbow), ey = -64 + p.bob + 52 * Math.sin(elbow)
  line(g, INK, 14, 43, -64 + p.bob, ex, ey, x, y)
  line(g, GOLD, 6, ex, ey, x, y)
  line(g, BLUE, 9, 43, -64 + p.bob, ex, ey)
  line(g, COPPER, 9, ex, ey, ex + (x - ex) * 0.47, ey + (y - ey) * 0.47)
  bearing(g, 43, -64 + p.bob, 15)
  bearing(g, ex, ey, 8)
  g.save()
  g.translate(x, y)
  g.rotate(p.angle)
  const gap = 6 + 9 * (ease(t, 36.51, 38.625) - ease(t, 39.84, 40.14))
  for (const side of [-1, 1]) {
    line(g, INK, 5, 0, -1, 8 * side, -8, gap * side, -17)
    line(g, GOLD, 2.5, 0, 0, 8 * side, -8, gap * side, -17)
  }
  bearing(g, 0, 0, 6)
  g.restore()
}

export function nib(g: Ink, p: Pose) {
  g.save()
  g.translate(p.x, p.y)
  oval(g, '#2c182783', 0, 1, 118, 7)
  const gap = -p.glassY
  if (gap < 81) {
    g.globalAlpha = 1 - ease(gap, 3, 81)
    oval(g, '#421f32a3', p.glassX + 16, 0, 21, 2.6)
    g.globalAlpha = 1
  }
  hood(g, p)
  chassis(g, p)
  tongs(g, p)
  g.translate(p.glassX, p.glassY)
  g.rotate(p.glassAngle)
  const spark = p.call + p.light + pulse(p.t, 28.02, 0.23, 0.71) + pulse(p.t, 35, 0.46, 0.91)
  const edge = wash(g, -45, 44, '#faffda', '#61ede4', '#1ba6b5', '#24608d')
  plate(g, edge, 'M-4 0 L-14 -34 L5 -46 L16 -24 L4 -2Z', 2)
  shape(g, '#dbfff0', -11, -26, 11, -34, 13, -30, -8, -16)
  line(g, '#fffcd4', 2, -12, -34, 5, -45, 15, -24)
  glint(g, 2, -32, 130, spark)
  g.restore()
}
