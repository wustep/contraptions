import { clamp, lerp } from '../../../../../../../src/core/ease'
import { mixHex } from '../../../../parts'
import { type Bridge, compression, ring, stringAt, vane, R } from './motion'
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
function leaf(g: Brush, len: number, width: number, sweep: number, tint: number) {
  const tip = mixHex('#80efe2', shell, tint)
  const heel = mixHex(sea, '#b86a39', tint * tint)
  g.beginPath()
  g.moveTo(0, 0)
  g.bezierCurveTo(-width * .8, -len * .27, sweep - width * 1.15, -len * .69, sweep, -len)
  g.bezierCurveTo(sweep + width * .22, -len * .79, width, -len * .58, 0, 0)
  fill(g, gradient(g, 0, 0, sweep, -len, heel, alpha(tip, .81), tip))
  stroke(g, ink, .014)
  g.beginPath()
  g.moveTo(0, 0)
  g.bezierCurveTo(width * .15, -len * .27, sweep - width * .47, -len * .55, sweep, -len)
  g.bezierCurveTo(sweep + width * .22, -len * .79, width, -len * .58, 0, 0)
  fill(g, alpha(ink, .21))
  g.beginPath()
  g.moveTo(0, 0)
  g.bezierCurveTo(-width * .8, -len * .27, sweep - width * 1.15, -len * .69, sweep, -len)
  stroke(g, tint > .42 ? shell : enamel, .016)
}

/** Bowed shoulders rooted in the pontoon, holding a string at two little pins. */
function lyre(g: Brush, b: Bridge, age: number, x: number, h: number) {
  const w = clamp(.96 * 2 ** ((69 - b.pitch) / 36), .65, 1.14)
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
      const a = lerp(1.42, .89, u) - (.12 + .70 * u) * q
      const r = reach * (.62 + .38 * u) * (1 + q * .14)
      g.save()
      g.rotate(a)
      leaf(g, r, reach * (.094 + u * .062), r * (.19 - .32 * u), .19 + u * .81)
      g.restore()
    }
    g.restore()
  }
}

/** A circular bank of vanes on a narrow rim. Each pair feathers as the torque wave arrives. */
function wheel(g: Brush, b: Bridge, age: number, h: number) {
  const r = h - .12
  g.save()
  g.translate(0, -h)
  arc(g, 0, 0, r, 0, TAU, ink, .062)
  arc(g, 0, 0, r, 0, TAU, gold, .024)
  arc(g, 0, 0, r * .91, 0, TAU, ink, .014)
  for (let i = 0; i < 20; i++) {
    const q = vane(b, age, 1 + Math.min(i, 19 - i))
    g.save()
    g.rotate((i + .5) * TAU / 20)
    g.translate(0, r)
    g.rotate(.95 - .81 * q)
    leaf(g, r * (.45 + .18 * q), r * (.086 + q * .114), -r * .09, (i % 5 === 0 ? .92 : .13) + .64 * q)
    pearl(g, 0, 0, .035)
    g.restore()
  }
  g.restore()
}

function plunger(g: Brush, b: Bridge, age: number, h: number) {
  const y = -h + compression(b, age) + ring(age - b.hold, 32, 8, b.kind === 'nest' ? 0 : b.dir * b.vy)
  const width = b.kind === 'wheel' ? .71 : .56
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

export function instrument(g: Brush, b: Bridge, t: number, x: number) {
  if (b.kind === 'skip') return
  g.save()
  g.translate(b.cx, 0)
  g.scale(1, b.dir)
  const h = Math.abs(b.height)
  const age = t - b.at
  if (b.kind === 'lyre') lyre(g, b, age, x, h)
  else {
    if (b.kind === 'wheel') wheel(g, b, age, h)
    else fan(g, b, age, h)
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
