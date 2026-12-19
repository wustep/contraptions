import { clamp, lerp } from '../../../../../../../src/core/ease'
import { mixHex } from '../../../../parts'
import type { Comb } from './comb'
import { type Bridge, bellSize, compression, halfSpan, ring, sinking, stringAt, vane, R } from './motion'
import { type Brush, alpha, arc, fill, gold, gradient, ink, line, oval, red, shell, stroke, TAU } from './paint'

const sea = '#186572'
const enamel = '#5cd2bf'

function pearl(g: Brush, x: number, y: number, r: number) {
  oval(g, x, y, r, r, ink)
  oval(g, x, y, r * .76, r * .76, gold)
  oval(g, x - r * .14, y - r * .21, r * .43, r * .43, shell)
}

/** One cut of glass. The curved edge carries a brass binding, the straight side a ground facet.
 * Looking along its face at a shallow angle gives a dark edge and a much smaller pane. */
function leaf(g: Brush, len: number, width: number, sweep: number, tint: number, amber = false) {
  const tip = mixHex(amber ? '#ffa25e' : '#80efe2', shell, tint)
  const heel = mixHex(amber ? '#6a2142' : sea, '#c87c3e', tint * tint)
  g.beginPath()
  g.moveTo(0, 0)
  g.bezierCurveTo(-width * .8, -len * .27, sweep - width * 1.15, -len * .69, sweep, -len)
  g.bezierCurveTo(sweep + width * .22, -len * .79, width, -len * .58, 0, 0)
  fill(g, gradient(g, 0, 0, sweep, -len, heel, alpha(tip, .81), tip))
  stroke(g, ink, .021)
  g.beginPath()
  g.moveTo(0, 0)
  g.bezierCurveTo(width * .15, -len * .27, sweep - width * .47, -len * .55, sweep, -len)
  g.bezierCurveTo(sweep + width * .22, -len * .79, width, -len * .58, 0, 0)
  fill(g, alpha(ink, .21))
  g.beginPath()
  g.moveTo(0, 0)
  g.bezierCurveTo(-width * .8, -len * .27, sweep - width * 1.15, -len * .69, sweep, -len)
  stroke(g, tint > .42 ? shell : amber ? gold : enamel, .012)
}

/** Bowed shoulders rooted in the pontoon, holding a string at two little pins. */
function lyre(g: Brush, b: Bridge, age: number, x: number, h: number) {
  const w = halfSpan(b, age)
  const point = .5 + ((age < b.hold ? x : b.leave) - b.cx) / (2 * w)
  const dy = compression(b, age)
  for (const side of [-1, 1]) {
    g.save()
    g.scale(side, 1)
    g.beginPath()
    g.moveTo(0, -.045)
    g.bezierCurveTo(.23, -h * .32, w + .04, -h * .28, w, -h)
    g.bezierCurveTo(w - .19, -h * .49, .12, -h * .65, -.09, -.045)
    fill(g, gradient(g, 0, 0, w, -h, ink, sea, enamel, shell))
    stroke(g, ink, .025)
    g.beginPath()
    g.moveTo(.05, -.065)
    g.bezierCurveTo(.2, -h * .39, w - .08, -h * .4, w, -h)
    stroke(g, gold, .019)
    g.beginPath()
    g.moveTo(.18, -.075)
    g.quadraticCurveTo(w + .12, -h * .31, w, -h)
    stroke(g, ink, .023)
    pearl(g, w, -h, .065)
    g.restore()
  }
  // The seven sympathetic strings run right to the moving bridge.
  for (let j = -3; j <= 3; j++) {
    const u = .5 + .11 * j
    const y = -h + stringAt(b, age, u, point)
    const peg = (u * 2 - 1) * w
    line(g, j * .033, -.12, peg, y, ink, .022)
    line(g, j * .033, -.12, peg, y, gold, .013)
  }
  g.beginPath()
  g.moveTo(-w, -h)
  if (age >= 0 && age < b.hold) g.lineTo(x - b.cx, -h + dy)
  else if (age >= b.hold && age < 3) {
    for (let i = 1; i < 64; i++) g.lineTo(w * (i / 32 - 1), -h + stringAt(b, age, i / 64, point))
  }
  g.lineTo(w, -h)
  stroke(g, ink, .043)
  stroke(g, shell, .019)
}

function fan(g: Brush, b: Bridge, age: number, h: number) {
  const end = b.kind === 'nest'
  const reach = end ? 2.6 : 1.28 + h * .4
  for (const side of [-1, 1]) {
    g.save()
    g.scale(side, 1)
    g.translate(0, -.18)
    for (let j = 1; j <= 10; j++) {
      const u = (j - 1) / 9
      const q = vane(b, age, j)
      const turn = end ? q / (1 + .18 * q) : q
      const a = lerp(1.42, .875, u) - (.12 + .616 * u) * turn
      const r = reach * (.62 + .38 * u) * (1 + q * .14)
      g.save()
      g.rotate(a)
      leaf(g, r, reach * (.094 + u * .062), r * (.19 - .32 * u), .19 + u * .81)
      g.restore()
    }
    g.restore()
  }
  if (end) {
    // The catch raises a final keel down the centre of the two wings.
    const q = vane(b, age, 10)
    g.save()
    g.translate(0, -.18)
    g.scale(1, .13 + .91 * q)
    leaf(g, reach * 1.21, .52, 0, 1)
    g.restore()
  }
}

/** Re-image the background through the clear centre of each iris, before the stone and
 * the vanes are drawn. Pressure in the liquid lens changes its focal length. Reading the
 * current drawing in device coordinates keeps the optics independent of Zoom and density. */
function lens(g: Brush, r: number, pressure: number) {
  g.save()
  g.beginPath()
  g.arc(0, 0, r, 0, TAU)
  g.clip()
  g.save()
  const { a, e, f } = g.getTransform()
  const radius = r * a
  const field = radius / (1.4 + .52 * pressure)
  g.resetTransform()
  g.drawImage(g.canvas, e - field, f - field, 2 * field, 2 * field, e - radius, f - radius, 2 * radius, 2 * radius)
  g.restore()
  const edge = g.createRadialGradient(0, 0, r * .52, 0, 0, r)
  edge.addColorStop(0, '#d8fff014')
  edge.addColorStop(.77, '#1075854a')
  edge.addColorStop(1, '#092847a0')
  fill(g, edge)
  arc(g, 0, 0, r * .79, 3.7, 4.21, '#fffbd481', .025)
  arc(g, 0, 0, r * .82, 3.86, 4.29, '#fffbd49c', .012)
  g.restore()
}

/** A circular bank of vanes on a narrow rim. Each pair feathers as the torque wave arrives. */
function wheel(g: Brush, b: Bridge, age: number, h: number) {
  const r = h - .12
  g.save()
  g.translate(0, -h)
  const amber = b.measure === 14 || b.measure === 16
  lens(g, r, vane(b, age, 5))
  arc(g, 0, 0, r, 0, TAU, ink, .062)
  arc(g, 0, 0, r, 0, TAU, gold, .024)
  arc(g, 0, 0, r * .91, 0, TAU, ink, .014)
  for (let i = 0; i < 20; i++) {
    const q = vane(b, age, 1 + Math.min(i, 19 - i))
    g.save()
    g.rotate((i + .5) * TAU / 20)
    g.translate(0, r)
    if (amber || b.dir < 0) g.scale(-1, 1)
    g.rotate(.97 - .74 * q)
    leaf(g, r * (.43 + .18 * q), r * (.088 + q * .119), -r * .09, (i % 5 === 0 ? .9 : .08) + .49 * q, amber)
    pearl(g, 0, 0, .035)
    g.restore()
  }
  g.restore()
}

/** Pressure bell. The outline and the foils down the sides are meridians of the same
 * surface. The strike plate is the pole of the bell, so it moves with the stone. */
function bell(g: Brush, b: Bridge, age: number) {
  const { h, r } = bellSize(b, age)
  const lip = -h - .14
  const span = halfSpan(b, age)
  const shade = gradient(g, -r, 0, r, 0, '#38c0bcc5', '#eaf5d997', '#378997bb', '#84e1ceac', '#efffd5d9')
  const ribs = (q: number) => {
    g.moveTo(q * .11 * r, -.14)
    g.bezierCurveTo(q * .34 * r, -.14 - h * .39, q * 1.32 * r, -.14 - h * .37, q * span, lip)
  }
  g.beginPath()
  ribs(-1)
  g.lineTo(span, lip)
  g.bezierCurveTo(1.32 * r, -.14 - h * .37, .34 * r, -.14 - h * .39, .11 * r, -.14)
  g.closePath()
  fill(g, shade)
  stroke(g, ink, .027)
  const y = lip + .105
  oval(g, 0, y, span * 1.07, .102, '#10384a')
  stroke(g, gold, .021)
  for (let i = -4; i <= 4; i++) {
    g.beginPath()
    ribs(Math.sin(i * .318))
    stroke(g, i % 2 ? '#fae6ae' : '#153b4ab0', .015)
  }
  oval(g, 0, lip + .053, span, .053, ink)
  line(g, -span, lip, span, lip, gold, .03)
  line(g, -span * .86, lip, span * .86, lip, shell, .014)
}

function plunger(g: Brush, b: Bridge, age: number, h: number) {
  const y = -h + compression(b, age) + ring(age - b.hold, 32, 8, b.kind === 'nest' ? 0 : b.dir * b.vy)
  const width = halfSpan(b, age)
  line(g, 0, -.13, 0, y + .09, ink, .078)
  line(g, -.015, -.13, -.015, y + .09, gold, .018)
  g.beginPath()
  g.moveTo(-width, y)
  g.quadraticCurveTo(0, y + .38, width, y)
  g.closePath()
  fill(g, ink)
  stroke(g, ink, .026)
  line(g, -width, y, width, y, gold, .048)
  line(g, -width, y - .013, width, y - .013, shell, .019)
  pearl(g, 0, y + .112, .059)
}

/** Looking across the tongues, edge to face to edge, like a roll of pleated silk. */
export function drawComb(g: Brush, c: Comb, t: number) {
  const sunset = c.mallets[0].measure > 10
  const left = c.x0
  const span = c.step * (c.count - 1)
  const right = left + span
  // Two tensioned bows and their tie between the feet.
  g.beginPath()
  g.moveTo(left, -.53)
  g.quadraticCurveTo(lerp(left, right, .5), .36, right, -.53)
  g.quadraticCurveTo(lerp(left, right, .5), .56, left, -.53)
  fill(g, ink)
  stroke(g, gold, .018)
  const heels: [number, number][] = []
  for (let j = 0; j < c.count; j++) {
    const u = j / (c.count - 1)
    const x = left + span * u
    const q = c.tilt(j, t)
    const y = -.53 + .16 * Math.sin(Math.PI * u) + .13 * q
    heels.push([x, y])
    const theta = .28 * (.5 - u) + .27 * q
    const bend = Math.sin(u * TAU * 1.5)
    const height = lerp(c.mallets[0].height, c.mallets[2].height, (u - 1 / 6) * 1.5)
    const len = (height - .81) * (.65 + .35 * bend ** 2) * (1 - .49 * Math.tanh(q * 1.7))
    const w = .069 + .016 * Math.sin(theta * 5 + u * TAU)
    const lit = clamp(.12 + 2 * Math.abs(q) + .12 * bend)
    g.save()
    g.translate(x, y)
    g.rotate(theta)
    g.beginPath()
    g.moveTo(-w, 0)
    g.lineTo(-w * .86, -len + .1)
    g.lineTo(w, -len)
    g.lineTo(w, 0)
    g.closePath()
    const mid = sunset ? mixHex('#b24545', '#ffdf96', lit) : mixHex('#10506b', '#83ffdb', lit)
    fill(g, gradient(g, 0, 0, 0, -len, ink, mid, mixHex(mid, shell, .54 + lit * .46)))
    stroke(g, ink, .014)
    line(g, -w * .54, -.03, -w * .54, -len + .098, alpha(shell, .62), .012)
    g.restore()
  }
  g.beginPath()
  for (const [x, y] of heels) g.lineTo(x, y)
  stroke(g, ink, .075)
  stroke(g, gold, .019)
  for (let j = 0; j < heels.length; j += 4) pearl(g, heels[j][0], heels[j][1], .046)
}

export function instrument(g: Brush, b: Bridge, t: number, x: number) {
  if (b.kind === 'skip') return
  g.save()
  g.translate(b.cx, sinking(b, t))
  g.scale(1, b.dir)
  const h = Math.abs(b.height)
  const age = t - b.at
  if (b.kind === 'lyre') lyre(g, b, age, x, h)
  else if (b.kind === 'bell') bell(g, b, age)
  else {
    if (b.kind === 'wheel') wheel(g, b, age, h)
    else if (b.kind !== 'comb') fan(g, b, age, h)
    plunger(g, b, age, h)
  }
  const bob = ring(age, 9, 3, b.impulse * .045)
  g.translate(0, bob)
  const w = b.kind === 'nest' ? 1.17 : .54
  g.beginPath()
  g.moveTo(-w, -.12)
  g.quadraticCurveTo(0, -.02, w, -.12)
  g.quadraticCurveTo(w * .6, .20, 0, .22)
  g.quadraticCurveTo(-w * .6, .20, -w, -.12)
  fill(g, ink)
  stroke(g, gold, .017)
  pearl(g, 0, -.152, .115)
  g.restore()
}

/** A round vermilion float with one off-centre enamel inlay. */
export function float(g: Brush, x: number, y: number) {
  g.save()
  g.translate(x, y)
  oval(g, 0, 0, R, R, red)
  stroke(g, ink, .026)
  g.beginPath()
  g.arc(0, 0, R - .009, -.16, 2.82)
  g.quadraticCurveTo(R * .43, R * 1.08, R - .01, -.02)
  fill(g, '#a82421')
  arc(g, 0, 0, R * .86, 3.5, 4.93, '#ffab65', .022)
  g.rotate(x / R * .38)
  oval(g, R * .46, 0, .029, .029, shell)
  g.restore()
}
