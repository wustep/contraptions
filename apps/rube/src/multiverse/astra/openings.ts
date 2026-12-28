import { Atlas, type RealmId } from '../atlas'
import { bake } from '../bake'
import { ctxOf, disc, flat, line, live, paint, rect, type G } from '../kit'
import { beatOf, makeUniverse } from '../plan'
import { Title } from '../title'

const ink = '#15172a'
const paper = '#f3eddc'
const pi = Math.PI
const letters = document.createElement('canvas')
const wall = document.createElement('canvas')

// Cache one frame of the machines. Only the opening's ball moves across these plates.
export function prepare() {
  letters.style.cssText = 'position:absolute;width:1063px;visibility:hidden'
  document.body.append(letters)
  new Title(letters).draw(null)
  letters.remove()
  wall.width = 2400
  wall.height = 1300
  const g = wall.getContext('2d')!
  const realms: RealmId[] = ['ukiyo', 'bauhaus', 'codex', 'matisse', 'gogh', 'nile']
  realms.forEach((id, i) => {
    const atlas = new Atlas('multiverse', id)
    const world = makeUniverse(atlas, 0, 0)
    const plate = bake(atlas, world, 92)
    const h = ctxOf(plate)
    h.setTransform(92, 0, 0, 92, 46, 46)
    for (const { placed: p, track } of world.stands) {
      const { tau, T } = beatOf(track, p, 0)
      const pose = live(h, world.pal, p.segs, p.dur, T, tau, p.n, p.flip, 0)
      h.save()
      h.translate(p.x, p.y)
      h.scale(p.flip, 1)
      p.c.draw(pose, p.s)
      p.c.over?.(pose, p.s)
      h.restore()
    }
    g.drawImage(plate, i % 3 * 800, i < 3 ? 0 : 650, 800, 650)
  })
}

const ramp = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)))
function ease(t: number, a: number, b: number) {
  const u = ramp(t, a, b)
  return u * u * (3 - 2 * u)
}
function ball(g: G, x: number, y: number, r: number, spin: number) {
  flat(g, { x, y, r, spin, stretch: 1, angle: 0 }, ink, 2)
}
function panel(g: G, col: number, row: number) {
  const unit = letters.width / 10.63
  g.drawImage(letters, col * 1.07 * unit, row * 1.07 * unit, unit, unit, -47, -47, 94, 94)
  rect(g, -47, -47, 94, 94, null, ink, 1.6)
}
function worlds(g: G) {
  g.drawImage(wall, 0, 0, 1200, 650)
}

// The two keys in each column share a linkage. The last key releases the rack.
function keys(g: G, t: number) {
  worlds(g)
  const beat = (t - 0.29) / 0.29
  for (let i = 0; i < 10; i++) {
    const age = beat - i
    const drop = ramp(t, 4.15 + (9 - i) * 0.09, 5.9)
    g.save()
    g.translate(150 + i * 100, 800 * drop ** 2)
    rect(g, i === 0 ? -150 : -50, 0, i === 0 || i === 9 ? 201 : 101, 650, paper)
    const press = Math.sin(pi * ramp(age, 0, 0.78))
    g.translate(0, 302 + 12 * press)
    line(g, ink, 3, [-47, -48], [47, -48])
    for (let j = 0; j < 2; j++) {
      if (!j && (i === 4 || i === 9)) continue
      g.save()
      g.translate(0, j * 100)
      const turn = ease(age, j * 0.26, 1.25 + j * 0.26)
      g.scale(1, Math.abs(Math.cos(turn * pi)))
      if (turn > 0.5) panel(g, i, j)
      else {
        rect(g, -46, -46, 92, 92, '#e9dfc9', ink, 1)
        line(g, ink, 1, [-46, 0], [46, 0])
      }
      g.restore()
    }
    g.restore()
  }
  const u = beat - Math.floor(beat)
  const release = ramp(t, 4.15, 4.8)
  ball(g, 150 + Math.min(9, beat) * 100 + release * 160,
    231 - (beat < 0 ? 270 * (1 - u ** 2) : beat < 9 ? 368 * u * (1 - u) : 0) + 800 * release ** 2, 22, beat * 3)
}

function type(g: G, text: string, y: number, width: number, size: number, outline = false) {
  g.save()
  g.font = `900 ${size}px Georgia, serif`
  g.textAlign = 'center'
  g.translate(600, y)
  g.scale(width / g.measureText(text).width, 1)
  if (outline) g.strokeText(text, 0, 0)
  else g.fillText(text, 0, 0)
  g.restore()
}

// A moving panorama seen through two lines cut out of a single sheet.
function windows(g: G, t: number) {
  g.clearRect(0, 0, 1200, 650)
  const open = ease(t, 0.1, 1.8)
  const through = ease(t, 4, 5.85)
  const x = 1200 * open - 600 * ease(t, 1.8, 3.25)
  function stencil(outline = false) {
    type(g, 'BLUE BALL', 298, 1050, 222, outline)
    type(g, 'MULTIVERSE', 510, 1050, 216, outline)
  }
  g.save()
  g.fillStyle = ink
  g.beginPath()
  g.rect(0, 0, 1200 * open, 650)
  g.clip()
  stencil()
  // Use the ink as a mask, keeping the counters and margins paper-white.
  g.globalCompositeOperation = 'source-in'
  const pan = 170 * (1 - ease(t, 0, 4))
  g.drawImage(wall, -pan, -60, 1370, 770)
  g.restore()
  g.save()
  g.clip()
  g.strokeStyle = ink
  g.lineJoin = 'round'
  g.lineWidth = 3
  stencil(true)
  g.restore()
  g.globalCompositeOperation = 'destination-over'
  rect(g, 0, 0, 1200, 650, paper)
  g.globalCompositeOperation = 'source-over'
  disc(g, x, 326, 17 + through * 680)
  g.save()
  g.clip()
  worlds(g)
  g.restore()
  ball(g, x, 326 + through * 140, 17, x / 17)
}

// Across the table, each alternate crease points towards us.
function concertina(g: G, t: number) {
  worlds(g)
  const width = 22 + 78 * ease(t, 0.25, 2.9)
  const lift = Math.sqrt(10000 - width ** 2) * 0.55
  const exit = ease(t, 4, 5.8)
  for (let i = 0; i < 10; i++) {
    const sign = i % 2 ? -1 : 1
    g.save()
    g.translate(600 + (i - 4.5) * width + (i < 5 ? -1 : 1) * exit * 650, 325)
    g.transform(width / 100, sign * lift / 100, 0, 1, 0, 0)
    rect(g, -50, -166, 100.6, 332, paper, ink, 1.4)
    for (const y of [-130, 130]) line(g, ink, 1, [-50, y], [50, y])
    g.translate(0, -50)
    if (i !== 4 && i !== 9) panel(g, i, 0)
    g.translate(0, 100)
    panel(g, i, 1)
    rect(g, -50, -216, 100, 332, `rgba(45,32,15,${lift * (sign > 0 ? 0.006 : 0.001)})`)
    g.restore()
  }
  ball(g, 600 + 5 * width + exit * 650, 195 - lift / 2, 21, width / 8)
}

// The bob sweeps out a fan of engraved wedges, then the whole dial swings clear.
function pendulum(g: G, t: number) {
  worlds(g)
  g.save()
  g.translate(600, 35 - 950 * ease(t, 4.3, 5.9))
  rect(g, -600, -35, 1200, 650, ink)
  const angle = -1.22 * Math.cos(Math.min(t, 2) * pi / 2) * Math.exp(-Math.max(0, t - 2) * 1.4)
    * Math.cos(Math.max(0, t - 2) * 4)
  for (let i = 0; i < 18; i++) {
    const a = -1.22 + (i + 0.5) * 2.44 / 18
    g.save()
    g.rotate(-a)
    line(g, paper, 1, [0, 455], [0, 466])
    if (a <= angle || t >= 2) {
      g.save()
      g.beginPath()
      g.arc(0, 0, 560, pi / 2 - 0.064, pi / 2 + 0.064)
      g.arc(0, 0, 475, pi / 2 + 0.064, pi / 2 - 0.064, true)
      g.clip()
      g.drawImage(wall, (i % 3) * 800 + 180, Math.floor(i / 3) % 2 * 650 + 100, 380, 450, -40, 470, 80, 95)
      g.restore()
    }
    g.restore()
  }
  line(g, paper, 2, [0, 0], [530 * Math.sin(angle), 530 * Math.cos(angle)])
  disc(g, 0, 0, 6)
  paint(g, paper)
  g.save()
  g.translate(-600, 0)
  g.beginPath()
  g.rect(70, 150, 1060 * ease(t, 0.35, 1.75), 235)
  g.clip()
  rect(g, 70, 150, 1060, 235, ink)
  g.fillStyle = paper
  type(g, 'BLUE BALL', 250, 700, 124)
  type(g, 'MULTIVERSE', 362, 960, 130)
  g.restore()
  ball(g, 530 * Math.sin(angle), 530 * Math.cos(angle), 33, angle * 5)
  g.restore()
}

// Gather the orbit into reading order, then follow the ball into the space in BLUE BALL.
function orbit(g: G, t: number) {
  worlds(g)
  const dive = ease(t, 4.15, 5.85)
  g.save()
  const settle = ease(t, 0.8, 3.1)
  g.translate(600, 325 - 50 * settle + 50 * dive)
  g.scale(1 + dive * 14, 1 + dive * 14)
  g.translate(0, 50 * settle)
  g.beginPath()
  g.rect(-600, -375, 1200, 700)
  g.moveTo(49 * dive, -50)
  g.arc(0, -50, 49 * dive, 0, 2 * pi, true)
  g.fillStyle = paper
  g.fill('evenodd')
  for (let i = 0; i < 18; i++) {
    const a = i * pi / 9 + pi + 0.82 * (1 - (1 - ramp(t, 0, 1.8)) ** 2) - 0.47
    const col = i < 8 ? i + Number(i >= 4) : 17 - i
    const row = Number(i >= 8)
    g.save()
    g.translate(450 * Math.cos(a) * (1 - settle) + (col - (row ? 4.5 : 4)) * 100 * settle,
      246 * Math.sin(a) * (1 - settle) + (row ? 50 : -50) * settle)
    g.rotate((a - 2 * pi) * (1 - settle))
    g.scale(0.64 + 0.36 * settle, 0.64 + 0.36 * settle)
    panel(g, col, row)
    g.restore()
  }
  g.restore()
  ball(g, 600, 325 - 50 * settle + 50 * dive, 65 - 33 * settle, t)
}

export const openings = [
  { name: 'Piano Keys', draw: keys },
  { name: 'Paper Windows', draw: windows },
  { name: 'Concertina', draw: concertina },
  { name: 'Pendulum', draw: pendulum },
  { name: 'Orbit', draw: orbit },
]
