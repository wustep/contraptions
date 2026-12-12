import { bloom, glint, line, oval, rand, rect, shape, tint, wash, type Ink, type View } from './ink'
import { ease, mix, night, ROOF, storm, type Pose } from './score'

// A distant plane, painted in thousandths of the composed frame height.
// Keep the upper sky and lower valley going outside it on a tall stage.
export function sky(g: Ink, v: View, p: Pose) {
  const n = night(p.t), high = ease(p.t, 80.13, 92.87)
  const haze = tint(0xffda91, 0xc57465, n)
  const w = v.w * 500 / v.size, h = v.h * 1000 / v.size
  const top = (v.top - v.cy) * 1000 / v.size
  g.save()
  g.translate(v.cx, v.cy)
  g.scale(v.size / 1000, v.size / 1000)
  rect(g, wash(g, -880, 1200, tint(0x495365, 0x0e1931, n), tint(0xb36e63, 0x292447, n),
    tint(0xf89c59, 0x6b405e, n), haze), -w, top, 2 * w, h)
  if (n > 0) {
    for (let i = 0; i < 330; i++) {
      const x = (rand(i + 67) - 0.5) * 2800
      const y = -rand(i + 853) * 2200 + 20
      g.globalAlpha = n * (0.4 + 0.27 * Math.sin(i + p.t)) * ease(-y, 0, 390)
      rect(g, '#fff2c7', x, y, 2, 2)
    }
    g.globalAlpha = 1
  }
  const sunX = mix(355, 223, high) - 0.012 * (v.cx - p.x)
  const sunY = -127 + 0.8 * p.t + 250 * n - 98 * high
  g.globalAlpha = 1 - ease(n, 0.49, 0.96)
  bloom(g, sunX, sunY, 793, '#ffda83df')
  bloom(g, sunX, sunY, 320, '#fff5b9e0')
  oval(g, '#fff8c9', sunX, sunY, 105)
  g.globalAlpha = 1
  for (let i = 0; i < 64; i++) {
    const x = ((rand(i + 200) * 3600 + 3600 - p.t * (1.1 + 2 * rand(i))) % 3600) - 1800
    const y = 150 - rand(i + 713) * 930
    const length = 90 + 430 * rand(i + 140)
    const depth = 3 + 23 * rand(i + 30)
    g.globalAlpha = 0.07 + rand(i + 45) * 0.19
    shape(g, i % 3 ? tint(0xffcf88, 0x996976, n) : tint(0x914353, 0x472747, n),
      x - length, y, x - length * 0.46, y - depth * 0.42, x, y - depth, x + length, y - 0.1 * depth,
      x + length * 0.44, y, x - length * 0.07, y + 0.27 * depth)
  }
  g.globalAlpha = 1
  for (let j = 0; j < 3; j++) {
    const step = 43 + 18 * j
    const dx = (v.cx + 3000) * (0.016 + j * 0.031)
    const base = 140 + j * 123 + high * 168
    const c = [tint(0xefad77, 0x955270, n), tint(0xca7a59, 0x583556, n), tint(0x9f5449, 0x302942, n)][j]
    for (let i = Math.floor((dx - w) / step) - 2; i < (dx + w) / step + 2; i++) {
      const a = i + 230 + j * 65
      const x = i * step - dx
      const ridge = base - 82 * Math.sin(i * 0.55 + j) - 64 * rand(a)
      const peak = ridge - (0.3 + 1.3 * rand(a + 92) ** 4) * (126 + 33 * j)
      const span = step * (0.4 + 0.54 * rand(a + 4))
      rect(g, c, x, ridge, step + 1, 5000)
      rect(g, c, x, peak, span, ridge - peak + 1)
      rect(g, c, x + 0.25 * span, peak - 13, span * 0.63, 14)
      if (i % 4 === 0) {
        line(g, c, 2, x + 7, peak, x + 7, peak - 82, x + 26, peak - 37, x + 26, peak)
        line(g, c, 2, x - 19, peak - 43, x + 32, peak - 54)
      }
      for (let k = 0; k < 8; k++) rect(g, c, x - 8 * rand(a + 11 * k), peak + 13 * k, 12, 10)
    }
    rect(g, wash(g, base - 200, 379, '#ffda9b00', tint(0xffcf86, 0x884968, n)), -w, base - 200, w * 2, 4600)
  }
  rect(g, wash(g, 186, 558, '#672e3500', tint(0x703743, 0x191831, n)), -w, 186, w * 2, 4500)
  g.restore()
}

// The little switch house across the valley is fixed in the frame of the
// lift tower, so the reply has an address even in the last pull back.
export function windowAcross(g: Ink, p: Pose) {
  const n = night(p.t)
  const shadow = tint(0x95504a, 0x2f2140, n)
  const side = tint(0xc37754, 0x53314f, n)
  g.save()
  g.translate(1407, ROOF - 277)
  // As the sky darkens the support disappears into the dust.
  rect(g, shadow, -51, 21, 112, 3600)
  rect(g, side, -51, 21, 26, 3600)
  for (let i = 0; i < 70; i++) {
    rect(g, shadow, -58 - rand(i) * 8, 27 + 31 * i, 125 + rand(i + 93) * 10, 22)
    rect(g, side, -56, 32 + 31 * i, 32, 18)
  }
  rect(g, wash(g, 22, 465, '#c8766000', tint(0xb76956, 0x35223e, n)), -51, 22, 112, 1300)
  rect(g, shadow, -76, 15, 154, 10)
  line(g, shadow, 5, -75, 20, -38, 51, 35, 51, 76, 20)
  rect(g, shadow, -28, -22, 67, 45)
  shape(g, shadow, -47, -19, -27, -34, 37, -34, 51, -19)
  line(g, shadow, 3, 24, -28, 24, -117)
  line(g, shadow, 3, 6, -86, 39, -86)
  line(g, shadow, 2, 9, -79, 32, -79)
  rect(g, '#2b2035', -13, -12, 26, 22)
  const awake = ease(p.t, 117.23, 117.565)
  g.globalAlpha = awake
  rect(g, '#ffb752', -11, -10, 21, 18)
  line(g, '#763646', 2, 0, -10, 0, 8)
  bloom(g, 0, 0, 56, '#ffbd639c')
  g.globalAlpha = 1
  glint(g, 0, 0, 188, p.reply)
  g.restore()
}

// Seen behind the shaft. A rolling front closes from the right. On the
// ascent the camera crosses its top, leaving the lower half still buried.
export function squall(g: Ink, v: View, p: Pose) {
  if (p.t < 58.315 || p.t > 91.93) return
  g.save()
  g.translate(v.cx, v.cy)
  const s = v.size / 1000
  g.scale(s, s)
  const front = 1520 - 3420 * ease(p.t, 58.315, 67.42)
  const ceiling = -1740 + 3380 * ease(p.t, 79.845, 91.93)
  const top = (v.top - v.cy) / s
  const left = -v.w / s / 2
  const h = v.h / s
  g.globalAlpha = ease(p.t, 58.315, 60.145) - ease(p.t, 89.85, 91.93)
  // Disc centres and radii vary independently, so the advancing lip rolls.
  for (let j = 0; j < 3; j++) {
    const x = front + 135 * j
    const y = ceiling + 130 * j
    const c = ['#c17149', '#904038', '#43253a'][j]
    g.beginPath()
    g.rect(x, y, 6000, 7000)
    for (let i = 0; i < 29; i++) {
      const seed = i + j * 46
      const r = 147 + 96 * rand(seed) + 21 * Math.sin(2.2 * p.t + i)
      const cx = x + 23 + 101 * Math.sin(i * 0.65 + p.t * 0.68)
      const cy = y + i * 142
      g.moveTo(cx + r, cy)
      g.arc(cx, cy, r, 0, Math.PI * 2)
      g.moveTo(cy - y + x + r, y)
      g.arc(cy - y + x, y + 60 * Math.sin(i + p.t), r, 0, Math.PI * 2)
    }
    g.fillStyle = wash(g, -510, 1200, c, ['#ffac5e', '#de7b40', '#ac5139'][j], c)
    g.fill()
  }
  for (let i = 0; i < 28; i++) {
    const x = 1810 - (rand(i) * 3620 + p.t * (146 + 100 * rand(i + 15))) % 3620
    const y = rand(i + 531) * 2020 - 890
    if (x < front - 660 || y < ceiling - 660) continue
    g.globalAlpha = ease(p.t, 58.315, 60.145) * (1 - ease(p.t, 89.85, 91.93)) *
      ease(x - front, -660, -190) * ease(y - ceiling, -660, -190)
    bloom(g, x, y, 455, i % 2 ? '#f9985594' : '#471c3394')
  }
  g.globalAlpha = storm(p.t) * 0.76
  rect(g, wash(g, -580, 1030, '#2c2035', '#eb853b55', '#fca950'), left, top, -left * 2, h)
  g.restore()
}

export function wind(g: Ink, v: View, p: Pose) {
  const force = storm(p.t)
  const s = v.size / 1000
  g.save()
  g.translate(v.cx, v.cy)
  g.scale(s, s)
  const left = (v.left - v.cx) / s, top = (v.top - v.cy) / s
  const w = v.w / s, h = v.h / s
  if (force > 0) {
    g.globalAlpha = force * 0.31
    rect(g, wash(g, -600, 1200, '#7c3a39', '#ec8546', '#572739'), left, top, w, h)
    for (let i = 0; i < 32; i++) {
      const x = 1900 - ((rand(i) * 3800 + p.t * (212 + rand(8 + i) * 300)) % 3800)
      const y = rand(i + 925) * 1920 - 960
      g.globalAlpha = force * 0.45
      bloom(g, x, y, 372, i % 2 ? '#ee995598' : '#4e25398b')
    }
  }
  // An integral of the gust, so drifting grit never changes direction
  // as the squall lets up.
  const drift = p.t * 30 + 13700 * ease(p.t, 57.115, 91.93)
  for (let i = 0; i < 420; i++) {
    const a = rand(i + 13)
    const x = 1600 - ((3200 * rand(i + 162) + drift * (0.33 + a) + p.x * 0.24 + 3200) % 3200)
    const y = 1100 * (rand(i + 724) - 0.5) + 27 * Math.sin(p.t * 0.8 + i) + x * 0.07
    if (i % 9 === 0 && force > 0) {
      const gy = y + 42 * Math.sin(4 * p.t + i)
      g.globalAlpha = force * 0.64
      const d = 7 + 19 * a
      shape(g, i % 2 ? '#44202a' : '#f9bc75', x, gy, x + d, gy - 8 * Math.sin(i + 10 * p.t), x + d * 0.73, gy + 5)
    }
    g.globalAlpha = (i < 70 ? 0.36 : force * 0.6) * a
    line(g, i % 3 ? '#fff5b4' : '#512c32', 1.5 + a * 2, x, y, x + 4 + 124 * force * a, y + 6 * force * a)
  }
  g.restore()
}
