import { enamel } from './enamel'
import { fill, gradient, halo, line, mix, oval, type Canvas } from './ink'
import { BEAD, BELLS, bellAt, LIP, TAU, wave } from './motion'
import type { Sky } from './sky'

const lacquer = '#aa281c'
const ink = '#301e29'
const silk = '#fff5c9'
const bowl = 'M-81 64 C-124 0 -88 -94 0 -94 C88 -94 124 0 81 64 Q0 87 -81 64Z'

// The finish on the paper tail. The rows overlap like roof tiles, and the narrow end follows the breeze last.
function paper(g: Canvas, i: number, t: number, len: number, air: number, night: number) {
  const tilt = -.32 * air + .2 * wave(t, 31 + i, i) + .053 * wave(t, 59, 5 * i)
  g.rotate(tilt)
  const w = 24 + 6 * wave(t, 23 + i, i)
  const curl = 16 * wave(t, 33 + i, i) + 17 * air
  const path = new Path2D()
  const center = (u: number) => curl * u * u + 5 * Math.sin(u * 5) * wave(t, 45, i)
  for (let side = 1; side >= -1; side -= 2) {
    for (let j = 0; j <= 20; j++) {
      const u = side === 1 ? j / 20 : 1 - j / 20
      path.lineTo(center(u) + side * w, u * len + side * 3 * u)
    }
  }
  path.closePath()
  const base = mix(['#fff1bd', '#e44225', '#247d85'][i], '#183866', .36 * night)
  const shade = mix(base, '#405979', .33 + .37 * night)
  g.save()
  g.clip(path)
  fill(g, path, gradient(g, 0, 0, 12, len, shade, base, mix(base, shade, .38), base))
  const pattern = i ? silk : '#184567'
  const border = center(.76)
  for (let row = 0; row < 7; row++) {
    for (let col = -2; col <= 2; col++) {
      const x = border + (col + .5 * (row % 2)) * 28
      const y = len - 30 + row * 9
      for (let r = 14; r > 0; r -= 3.2) oval(g, x, y, r, r, r % 6.4 > 3 ? base : pattern)
    }
  }
  const cap = center(.84)
  line(g, `M${cap - w} ${len - 3} l${2 * w} 6`, silk, 1.2)
  g.restore()
  line(g, path, '#f5cb86c4', .93)
  oval(g, 0, 10, 4, 4, pattern)
  line(g, 'M0 -6 V10', lacquer, 2.2)
  g.save()
  g.translate(center(.55), len * .55)
  for (let j = 0; j < 6; j++) {
    g.rotate(TAU / 6)
    oval(g, 0, -7, 2.8, 6, i ? silk : lacquer)
  }
  g.restore()
}

function fitting(g: Canvas, t: number, i: number) {
  const lean = 7 * wave(t, 27 + i, i)
  const suspender = `M0 -102 q${lean} -72 0 -139 L0 -3000`
  line(g, suspender, ink, 3.2)
  line(g, suspender, '#f86429', 1.6)
  for (const side of [-1, 1]) {
    g.save()
    g.scale(side, 1)
    line(g, 'M0 -116 C21 -143 18 -106 0 -114', ink, 4)
    line(g, 'M0 -116 C21 -143 18 -106 0 -114', '#ff6425', 2.5)
    g.restore()
  }
  const brass = gradient(g, -12, 0, 14, 2, '#7b3d23', '#e89132', silk, '#c26720', '#572629')
  oval(g, 0, -105, 7.2, 9.4, lacquer)
  oval(g, -2, -108, 2, 2.6, silk)
  fill(g, 'M-18 -92 L-9 -101 H9 L18 -92 Q0 -87 -18 -92', brass)
  line(g, 'M-18 -92 Q0 -87 18 -92', silk, 1.6)
}

function glass(g: Canvas, s: Sky, light: number) {
  const skyBlue = mix('#84e0ef', '#568fce', s.night)
  fill(g, bowl, gradient(g, 0, -93, 0, 68, '#1e4a68ce', skyBlue + '52', '#effde731', '#70b5cf76', '#122e559e'))
  const side = g.createRadialGradient(0, -2, 0, 0, -2, 100)
  side.addColorStop(0, '#fcffff14')
  side.addColorStop(.67, '#fcffff06')
  side.addColorStop(.9, '#bbfff980')
  side.addColorStop(.98, '#1239667a')
  side.addColorStop(1, '#9ceaffb3')
  fill(g, bowl, side)
  line(g, bowl, '#122e52a8', 3.4)
  line(g, bowl, '#fffcecde', 1.45)
  oval(g, 0, 64, LIP * 100, 11.4, '#09284a9c')
  line(g, 'M-81 64 Q-15 42 81 64', '#e1ffff84', 1.1)
  if (light) {
    g.globalAlpha = light
    halo(g, 0, 24, 119, '#ffec8378')
    g.globalAlpha = 1
  }
}

function highlights(g: Canvas, t: number, i: number, light: number) {
  g.save()
  g.clip(new Path2D(bowl))
  g.translate(3 * wave(t, 23, i), 0)
  fill(g, 'M-85 -20 Q-79 -54 -48 -69 Q-75 -46 -76 -20Z', '#fffff2cd')
  fill(g, 'M-90 0 Q-91 31 -72 48 L-68 39 Q-84 28 -90 0 M82 -17 Q89 -1 84 17 L92 10 Q96 -6 82 -17', '#d8ffffa9')
  line(g, 'M18 -85 C47 -79 72 -63 81 -38 M-89 5 Q-89 22 -74 43', '#ecfffc9c', 2.1)
  oval(g, -39, -74, 5.1, 2.4, '#fffee6', -.47)
  oval(g, -82, -12, 3, 3.4, '#fffee6')
  oval(g, 80, -40, 2.6, 6.3, '#fffee6', -.47)
  line(g, 'M-93 35 Q0 70 93 35 M-91 39 Q0 74 91 39', '#ffc757d2', 1)
  for (let j = -9; j < 10; j++) oval(g, 9 * j, 47 - .00194 * (9 * j) ** 2, j % 3 ? .86 : 1.84, j % 3 ? .86 : 1.84, silk)
  g.restore()
  line(g, 'M-81 64 Q0 87 81 64', '#27496e', 4.8)
  line(g, 'M-81 64 Q0 87 81 64', '#c1ffffff', 2.3)
  line(g, 'M-76 67 Q-48 73 -22 75 M47 72 Q73 68 80 65', silk, 2.8)
  if (light) {
    g.globalAlpha = light
    line(g, bowl, '#fff6bc', 3.3)
    g.globalAlpha = 1
  }
}

export function bells(g: Canvas, t: number, s: Sky) {
  for (const [i, bell] of BELLS.entries()) {
    const { air, tilt, light, tug, tongueX, tongueY } = bellAt(i, t)
    g.save()
    g.translate(bell.x, bell.y - .94 * bell.radius)
    g.scale(bell.radius / 100, bell.radius / 100)
    g.translate(0, 94)
    fitting(g, t, i)
    g.translate(0, -94)
    g.rotate(tilt)
    g.translate(0, 94)
    glass(g, s, light)
    const x = tongueX * 100
    const y = tongueY * 100
    const thread = `M0 -91 L${x} ${y}`
    line(g, thread, '#3e1b2db0', 2.9)
    line(g, thread, '#ff8c56b3', 1.05)
    const dx = 16 * air + tug * 7
    const tie = `M${x} ${y} q${dx - 7} 18 ${dx} 56`
    line(g, tie, ink, 3.2)
    line(g, tie, '#ee5830', 1.7)
    const bead = gradient(g, x - 13, y, x + 11, y, '#85351f', '#ffdd79', '#ffa130', '#8d2217')
    oval(g, x, y, BEAD * 100, BEAD * 100, bead)
    oval(g, x - 3.6, y - 5, 3, 2, silk)
    oval(g, x + dx - 3.4, y + 41, 4, 5, lacquer)
    enamel(g, i)
    g.globalAlpha = .36 * s.night * (1 - light)
    fill(g, bowl, '#143669')
    g.globalAlpha = 1
    highlights(g, t, i, light)
    if (light) {
      g.globalAlpha = light
      halo(g, x, y, 49, '#fff6aed9')
      g.globalAlpha = 1
    }
    g.translate(x + dx, y + 56)
    paper(g, i, t, bell.length * 100, air + tug * .21, s.night)
    g.restore()
  }
}
