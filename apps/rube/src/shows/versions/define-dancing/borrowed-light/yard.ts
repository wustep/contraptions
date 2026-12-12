import { squall } from './air'
import { line, oval, rand, rect, shape, wash, type Ink, type View } from './ink'
import { deck, ease, EDGE, PRESS, pulse, ROOF, wheelX, type Pose } from './score'

const metal = '#282333', rust = '#8a4641', rim = '#ec9951'
const blocks: HTMLCanvasElement[] = []

// A ragged silhouette around strata of pressed cans, broken grilles and
// sheet metal, strapped twice. Stamp the same few bales at different
// depths. All their texture stays attached to them on the moving camera.
function block(id: number) {
  if (blocks[id]) return blocks[id]
  const tile = document.createElement('canvas')
  tile.width = 268
  tile.height = 230
  const g = tile.getContext('2d')!
  g.translate(12, 17)
  const r = (j: number) => rand(id * 3097 + j)
  const width = 178
  rect(g, '#50303b', 0, 0, width, 198)
  rect(g, '#8f4940', width, 0, 60, 198)
  const colors = ['#211e2b', '#704043', '#895448', '#372131', '#4e3b40', '#64333b', '#b76843']
  for (let i = 0; i < 174; i++) {
    const x = r(5 * i) * 226 - 5, y = r(5 * i + 1) * 194
    const w = Math.min(245 - x, 8 + 55 * r(5 * i + 2)), h = 2 + r(5 * i + 3) * 14
    const c = colors[Math.floor(r(5 * i + 4) * colors.length)]
    shape(g, c, x, y, x + 4, y - h, x + w, y - 0.4 * h, x + w - 4, y + 5)
    if (i % 5 === 0) line(g, '#c0855b', 2, x, y - h, x + w, y - 0.4 * h, x + w - 3, y + 6)
    if (i % 11 === 0) {
      for (let j = 0; j < 4; j++) rect(g, metal, x + 2 + j * 5, y - 5, 3, 7)
    }
  }
  rect(g, '#24152870', 0, 0, 178, 198)
  rect(g, '#f78f414d', 178, 0, 60, 198)
  rect(g, wash(g, 0, 198, '#35172b03', '#2118268a'), 0, 0, 238, 198)
  for (const x of [27 + r(3) * 21, 116 + r(4) * 35, 211]) {
    line(g, '#241f2a', 6, x, 0, x + 3, 151, x, 196)
    line(g, '#a07257', 1.8, x + 2, 0, x + 5, 151, x + 2, 196)
  }
  line(g, '#f29e5b', 3, 173, -2, 237, -2, 238, 61)
  return blocks[id] = tile
}

function bale(g: Ink, x: number, y: number, h: number, id: number) {
  g.drawImage(block(Math.abs(id) % 9), x - 0.06 * h, y - 0.085 * h, 1.34 * h, 1.15 * h)
}

function tower(g: Ink, v: View, x: number, base: number, rows: number, size: number, seed: number, cols: number) {
  if (x > v.left + v.w + size || x + cols * size * 1.22 < v.left - size || base - rows * size > v.top + v.h + size) return
  for (let j = 0; j < cols; j++) {
    const count = rows - (cols > 1 ? Math.floor(rand(j + seed) * 3) : 0)
    const left = x + j * 1.19 * size
    for (let i = 1; i <= count; i++) {
      const y = base - size * i
      if (y > v.top + v.h + size || y < v.top - size * 1.2) continue
      const id = seed + i * 7 + 13 * j
      bale(g, left + (rand(id) - 0.5) * 0.055 * size, y, size, id)
    }
    const top = base - count * size
    if (base === 30 || (seed + j) % 3 !== 0) continue
    line(g, metal, size * 0.02, left + size * 0.4, top, left + size * 0.32, top - 0.24 * size,
      left + size * 0.47, top - size * 0.51)
  }
}

function yard(g: Ink, v: View) {
  // The rear rows travel less than the street. Long breaks give the
  // low sun a way through, especially behind the chip.
  for (const [x, count, cols, size] of [
    [-9180, 17, 2, 206], [-8260, 10, 3, 178], [-7060, 20, 3, 225], [-6420, 9, 2, 182],
    [-5580, 6, 3, 136], [-3950, 18, 3, 191], [-3230, 11, 2, 134], [-2780, 17, 2, 163],
    [-1340, 12, 2, 180], [-970, 18, 2, 220], [-240, 13, 2, 230], [500, 16, 2, 173],
  ]) {
    tower(g, v, x * 0.69 + v.cx * 0.31, -41, count, size * 0.73, -x, cols)
  }
  rect(g, wash(g, -Math.max(550, v.size), Math.max(550, v.size), '#f4934b00', '#ffc37d89'),
    v.left, -3500, v.w, 3500)
  if (v.left < -5300) {
    const near = -7620 - 0.24 * (v.cx + 5700)
    tower(g, v, near, 0, 14, 252, 231, 2)
    tower(g, v, near + 596, 0, 5, 245, 111, 1)
    // Stripped utility line in front of the sunlit alley. The low point
    // of the catenary rises out of frame as the street comes closer.
    const far = -6910 * 0.69 + v.cx * 0.31
    for (const sag of [785, 844]) {
      g.beginPath()
      g.moveTo(near + 577, -2012)
      g.quadraticCurveTo((near + 577 + far) / 2, -2012 + sag, far, -2190)
      g.strokeStyle = '#47263a'
      g.lineWidth = 5
      g.stroke()
    }
  }
  if (v.top + v.h < -400) return
  // Powder settles into the lee of each heap. The hollows on the
  // approach to the mirror leave a clear strip behind the working arm.
  for (let layer = 0; layer < 2; layer++) {
    const drift = v.cx * (layer ? 0.06 : 0.23)
    const dx = layer ? 22 : 39
    const a = Math.floor((v.left - drift) / dx) - 5
    const b = Math.ceil((v.left + v.w - drift) / dx) + 5
    const umber = layer ? '#7c3934' : '#bb6850'
    const shadow = layer ? '#522936' : '#9c5242'
    const bank = (i: number) => {
      const valley = ease(Math.abs(i * dx / (layer ? 0.94 : 0.77) + 2130), 95, 480)
      const mound = 0.61 + 0.19 * Math.cos(i * 0.41) + 0.15 * Math.sin(i * 0.19) + 0.1 * rand(i)
      return -11 - (layer ? 81 : 183) * mound * (0.17 + valley)
    }
    const ridge: number[] = []
    for (let i = a; i <= b; i++) {
      const x = i * dx + drift
      const y = bank(i)
      const seed = 633 + i * 23 + layer
      const height = Math.min(-y * 0.82, 6 + 44 * rand(seed))
      ridge.push(x, y)
      g.save()
      g.translate(x, y + 4)
      g.rotate(rand(seed + 1) * 1.5 - 0.66)
      if (rand(seed + 4) > 0.84) {
        // The lip and ribs of half-buried ductwork.
        g.beginPath()
        g.arc(0, 0, height, Math.PI, 2 * Math.PI)
        g.strokeStyle = shadow
        g.lineWidth = 0.32 * height
        g.stroke()
        line(g, shadow, 3, -height, -2, height, -2)
      } else {
        rect(g, rand(seed + 2) > 0.5 ? umber : shadow, -dx, -height, 1.6 * dx, height + 3)
        rect(g, '#eba261', -dx, -height, 1.6 * dx, 1.7)
        if (i % 3 === 0) {
          for (let j = 0; j < 5; j++) rect(g, shadow, 6 * j - 21, -height + 3, 3, height * 0.6)
        }
      }
      g.restore()
    }
    shape(g, wash(g, -86, 86, umber, shadow), a * dx + drift, 0, ...ridge, b * dx + drift, 0)
    for (let i = a; i < b; i++) {
      const x = i * dx + drift, y = bank(i)
      shape(g, i % 3 ? '#fca55b40' : '#4b283858', x - dx, y + 6, x + dx, y + 2, x + 2 * dx, y + 13, x, y + 10)
    }
  }
}

function baler(g: Ink, t: number, hit: number, id: number) {
  const crush = ease(t, hit - 1.27, hit)
  const release = ease(t, hit + 0.26, hit + 1.24)
  const ram = -426 + 187 * (crush - release) + 5 * pulse(t, hit + 0.07, 0.08, 0.18)
  g.save()
  g.translate(wheelX(hit) + 171, 0)
  for (const x of [-147, 147]) {
    rect(g, metal, x - 19, -598, 38, 610)
    rect(g, rust, x + 7, -592, 10, 584)
    rect(g, rim, x + 15, -592, 2, 584)
  }
  rect(g, metal, -184, -599, 368, 75)
  rect(g, rust, -174, -590, 341, 27)
  rect(g, '#6a4240', -39, -532, 78, ram + 532)
  rect(g, '#da8f53', 7, -532, 18, ram + 532)
  rect(g, metal, -129, ram - 39, 258, 40)
  for (let x = -120; x < 110; x += 47) shape(g, '#d17b38', x, ram - 35, x + 20, ram - 35, x + 39, ram - 7, x + 19, ram - 7)
  rect(g, metal, -185, -49, 368, 53)
  g.save()
  g.translate(-110, -51)
  g.scale(1, 1 + (1 - crush) * 0.99)
  bale(g, 0, -186, 186, id)
  g.restore()
  const dust = ease(t, hit, hit + 1.2)
  g.globalAlpha = Math.sin(dust * Math.PI)
  for (let i = 0; i < 30; i++) {
    const x = (i % 2 ? 1 : -1) * (99 + dust * (83 + rand(i) * 95))
    rect(g, '#ffc578', x, -214 - rand(i + 78) * (142 * dust) + 187 * dust * dust, 8, 3)
  }
  g.restore()
}

function sheave(g: Ink, x: number, y: number, radius: number, angle: number) {
  g.save()
  g.translate(x, y)
  g.rotate(angle)
  for (let i = 0; i < 10; i++) {
    g.rotate(Math.PI / 5)
    line(g, metal, 9, 0, 0, radius, 0)
  }
  for (const r of [radius, radius * 0.78]) {
    g.beginPath()
    g.arc(0, 0, r, 0, Math.PI * 2)
    g.lineWidth = 8
    g.strokeStyle = metal
    g.stroke()
  }
  rect(g, rim, 0, -4, radius - 7, 8)
  oval(g, metal, 0, 0, 23)
  oval(g, rust, 0, 0, 14)
  oval(g, rim, 0, 0, 7)
  g.restore()
}

function freight(g: Ink, v: View, p: Pose) {
  if (v.left + v.w < -460 || v.left > EDGE + 35) return
  g.save()
  const y = deck(p.t)
  const wheel = ROOF - 296
  const weight = ROOF - y
  const release = ease(p.t, 76.205, 77.11) - ease(p.t, 94.385, 94.98)
  const press = ease(p.t, 74.99, 75.9) - ease(p.t, 96.52, 97.41)
  rect(g, metal, -276, wheel - 34, 43, 3710)
  for (let i = 0; i < 25; i++) {
    line(g, rust, 8, -272, -145 * i, -237, -145 * i - 91)
    rect(g, metal, -234, -145 * i + 48, 24, 11)
  }
  line(g, metal, 14, -373, wheel + 148, -268, wheel + 37, -209, wheel + 163)
  // Both vertical runs are tangent to the same wheel. Its fixed crown
  // and the opposite drops keep the length of paid-out cable constant.
  g.strokeStyle = metal
  g.lineWidth = 7
  g.beginPath()
  g.moveTo(-373, weight - 167)
  g.lineTo(-373, wheel)
  g.arc(-262, wheel, 111, Math.PI, 2 * Math.PI)
  g.lineTo(-151, y)
  g.stroke()
  sheave(g, -262, wheel, 105, y / 111)
  rect(g, metal, -439, weight - 180, 131, 222)
  for (let i = 0; i < 4; i++) rect(g, '#a95430', -433, weight - 167 + i * 49, 119, 39)
  rect(g, metal, -199, y, 405, 42)
  rect(g, rim, -197, y, 402, 6)
  line(g, metal, 14, -150, y - 94, -150, y + 125, 108, y + 22)
  for (let i = -182; i < 180; i += 46) shape(g, '#cc7534', i, y + 8, i + 22, y + 8, i + 36, y + 36, i + 14, y + 36)
  // A link beneath the treadle pulls a pawl clear of the guide.
  // The spring takes up the last part of the stroke before the car moves.
  line(g, rim, 9, -7, y, 77, y - 17 * (1 - press))
  line(g, metal, 15, 60, y + 37, 60, y + 60, -165, y + 60)
  line(g, rim, 6, 60, y - 12 * (1 - press), 60, y + 50 + 14 * press, -143, y + 59 + 5 * press)
  line(g, metal, 17, -143, y + 64, -177, y + 31, -226 + 44 * release, y + 44 - 31 * release)
  line(g, '#db5430', 8, -177, y + 31, -226 + 44 * release, y + 44 - 31 * release)
  for (const [x, dy] of [[-177, 31], [60, 64], [-144, 64]]) {
    oval(g, metal, x, y + dy, 10)
    oval(g, rim, x, y + dy, 5)
  }
  for (let i = 0; i < 3; i++) tower(g, v, 200 + i * 202, 30, 19, 170, 82 + i, 1)
  rect(g, metal, 192, ROOF, EDGE - 192, 35)
  rect(g, rim, 192, ROOF, EDGE - 192, 5)
  g.restore()
}

export function machines(g: Ink, v: View, p: Pose) {
  yard(g, v)
  squall(g, v, p)
  PRESS.forEach((hit, i) => {
    if (Math.abs(wheelX(hit) - v.cx) < v.w / 2 + 420) baler(g, p.t, hit, i + 2)
  })
  if (v.top + v.h > 0) {
    const bottom = v.top + v.h
    rect(g, wash(g, 0, 260, '#db8848', '#8b4439', '#392638'), v.left, 0, v.w, bottom)
    for (const [x, w] of [[-7250, 970], [-6440, 378], [-5450, 220], [-4100, 590]]) {
      shape(g, '#361f353f', x, 0, x + w, 0, x + w - 1140, 329, x - 1320, 329)
    }
    // Tied to the street plane, so neither a push in nor a change of
    // viewport can make the dust tracks slide under a stopped wheel.
    const drift = v.cx * 0.16
    for (let i = Math.floor((v.left + drift) / 18) - 14; i < (v.left + drift + v.w) / 18; i++) {
      const y = 5 + rand(81 + i) ** 2 * 360
      const x = i * 18 - drift
      shape(g, i % 5 ? '#3c233740' : '#ffd18359', x, y, x + 226 * rand(i + 33), y + 1, x + 60, y + y * 0.051)
    }
    for (let i = Math.floor(v.left / 78) - 1; i < (v.left + v.w) / 78; i++) {
      const x = i * 78 + rand(i + 6) * 42, y = 5 + rand(i + 13) * 25
      const r = 1 + 7 * rand(i)
      shape(g, '#6e3832', x - 2 * r, y, x - r, y - r, x + r, y - 0.8 * r, x + 1.4 * r, y)
      line(g, '#ffce7d', 1.2, x - r, y - r, x + r, y - 0.8 * r)
    }
  }
  freight(g, v, p)
}
