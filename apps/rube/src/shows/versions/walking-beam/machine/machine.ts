import type p5 from 'p5'
import { coil, outline, solid, teeth } from '../../../../../../../src/core/draw'
import { themeByName } from '../../../../../../../src/core/themes'
import { FLOOR, post, rail, type PieceCtx } from '../../../../parts'
import { CATCHES, HAMMERS, SEATS } from './music'
import { angle, BASE, CENTRE, crank, direction, EDGE, floorAt, HALF, hammer, HEAD, LEFT, LIP, PIN, pivot, quarter, RIGHT } from './path'

export const paper = themeByName('okazz')
const [gold, blue, green, , pink] = paper.colors
const colors = [blue, gold, green, pink]
const { ink, bg } = paper
const TAU = Math.PI * 2
const BEAM = 1.34

function wheel(p: p5, w: number, r: number, a: number, color: string, n = 0) {
  p.push()
  p.rotate(a)
  solid(p, ink, w, bg)
  p.circle(0, 0, 2 * r)
  if (n) teeth(p, r, n, 0.065)
  for (let i = 0; i < 4; i++) {
    p.line(0, 0, r, 0)
    p.rotate(TAU / 4)
  }
  p.fill(color)
  p.circle(0, 0, 0.18)
  p.pop()
}

function beam(p: p5, w: number, q: number) {
  const c = crank(q)
  rail(p, 1, ink, w, LEFT + 0.23, -0.16)
  rail(p, 1, ink, w, 7.16, EDGE)
  for (const x of [-0.56, 7.62]) post(p, 1, ink, w, x, FLOOR, BEAM + 0.83)
  for (const x of [0.5, 6.5]) {
    post(p, 1, ink, w, x, BEAM, BEAM + 0.83)
    p.push()
    p.translate(x, BEAM)
    wheel(p, w, 0.55, c.a, blue)
    p.pop()
  }

  // The fixed seats, and the forks that come up between them.
  rail(p, 1, ink, w, -0.56, 7.62, 0.44)
  for (const x of SEATS.keys()) {
    outline(p, ink, w)
    p.line(x, FLOOR, x, 0.44)
    solid(p, ink, w, colors[x % 4])
    p.rect(x, FLOOR + 0.035, 0.32, 0.07)
  }
  p.push()
  p.translate(c.x, c.y)
  rail(p, 1, ink, w, 0.5, 6.5, BEAM)
  for (let x = 0.5; x <= 6.5; x++) {
    outline(p, ink, w)
    p.line(x, BEAM, x, FLOOR)
    solid(p, ink, w, gold)
    p.arc(x, 0, 0.31, 0.31, 0, Math.PI, p.OPEN)
    p.fill(bg)
    p.circle(x, BEAM, 0.09)
  }
  p.pop()
}

function balances(p: p5, w: number, q: number) {
  for (let i = 0; i < 4; i++) {
    p.push()
    p.translate(CENTRE, pivot(i))
    p.scale(direction(i), 1)
    const color = colors[i]
    const tilt = angle(q - CATCHES[i])
    // The tip comes down on a sprung stop as the ball goes over the pin.
    const down = Math.max(0, Math.sin(tilt))
    const stop = Math.max(0.032, 0.61 * down - 0.055)
    outline(p, ink, w)
    p.line(-0.73, 0.46, 0.78, 0.46)
    p.line(-0.21, 0.46, 0, 0)
    p.line(0.21, 0.46, 0, 0)
    coil(p, 0.61, stop + 0.065, 0.61, 0.46, 3, 0.06)
    p.line(-0.61, 0.46, -0.61, 0.065)
    solid(p, ink, w, color)
    p.rect(0.61, stop + 0.032, 0.21, 0.064)
    p.fill(bg)
    p.circle(-0.61, 0.09, 0.08)
    p.rotate(tilt)
    // A hanging weight stays plumb as the lever turns.
    outline(p, ink, w)
    p.line(-HALF - 0.2, -PIN, -HALF - 0.2, -PIN - 0.23)
    p.push()
    p.translate(-1, -PIN + 0.06)
    p.rotate(-tilt)
    p.line(0, 0, 0, 0.22)
    solid(p, ink, w, color)
    p.rect(0, 0.26, 0.22, 0.16)
    p.pop()
    solid(p, ink, w, color)
    const length = HALF + 0.2 + LIP
    p.rect(LIP - length / 2, -PIN + 0.03, length, 0.06)
    p.circle(0, 0, 0.15)
    p.pop()
  }
}

function hammers(p: p5, w: number, t: number) {
  rail(p, 1, ink, w, LEFT + 0.23, RIGHT + 0.3, BASE + FLOOR)
  for (const x of [1.5, 4.5, RIGHT + 0.23]) post(p, 1, ink, w, x, BASE + FLOOR, BASE + 0.6)
  const bar = BASE - 1.8
  rail(p, 1, ink, w, LEFT + 0.23, 7.75, bar)
  post(p, 1, ink, w, 7.65, bar, BASE + 0.6)
  for (const i of HAMMERS.keys()) {
    const { x, y, bx, by } = hammer(t, i)
    outline(p, ink, w)
    p.line(x, bar, x, y)
    p.line(x, y, bx, by)
    solid(p, ink, w, colors[i % 4])
    p.rect(x, y - 0.12, 0.14, 0.22)
    p.circle(bx, by, HEAD * 2)
    p.fill(bg)
    p.circle(x, y, 0.09)
  }
}

function lift(p: p5, w: number, q: number) {
  const y = floorAt(q)
  const top = -0.98
  const axle = -0.45
  const weight = BASE - y
  p.push()
  p.translate(LEFT, 0)
  for (const x of [-1.13, -0.23, 0.23]) post(p, 1, ink, w, x, top, BASE + 0.6)
  rail(p, 1, ink, w, -1.23, 0.62, top)
  outline(p, ink, w)
  p.line(-0.9, top, -0.9, weight)
  p.line(0, top, 0, y - 0.28)
  p.push()
  p.translate(axle, top)
  // The pinion turns twice for each turn of the hoist, teeth half a pitch apart.
  const turn = y / 0.45
  wheel(p, w, 0.45, turn, pink, 16)
  p.translate(0.45 + 0.225 + 0.065, 0)
  wheel(p, w, 0.225, -2 * turn + Math.PI / 8, gold, 8)
  p.pop()
  solid(p, ink, w, pink)
  p.rect(-0.9, weight, 0.29, 0.48)
  p.fill(ink)
  p.rect(-0.9, weight - 0.08, 0.29, 0.035)
  outline(p, ink, w)
  coil(p, 0, BASE + 0.2, 0, BASE + 0.6, 3, 0.075)
  p.line(-0.3, BASE + 0.6, 0.3, BASE + 0.6)
  p.line(-0.22, y + FLOOR, -0.22, y - 0.28)
  p.line(0.22, y + FLOOR, 0.22, y - 0.28)
  solid(p, ink, w, blue)
  p.rect(0, y - 0.28, 0.51, 0.08)
  p.rect(0, y + FLOOR + 0.035, 0.51, 0.07)
  p.pop()
}

export function draw(p: p5, _: null, c: PieceCtx) {
  // Work in cells, with the stage's pen converted to that same unit.
  p.scale(c.k)
  const w = c.weight / c.k
  const q = quarter(c.t)
  beam(p, w, q)
  balances(p, w, q)
  hammers(p, w, c.t)
  lift(p, w, q)
}

export function over(p: p5, _: null, c: PieceCtx) {
  // The near face of each fork. Only a sliver of the orange ball is behind it.
  const fork = crank(quarter(c.t))
  solid(p, ink, c.weight, gold)
  for (let x = 0.5; x <= 6.5; x++) {
    p.arc((x + fork.x) * c.k, fork.y * c.k, 0.31 * c.k, 0.31 * c.k, 0.52, Math.PI - 0.52, p.OPEN)
  }
  rail(p, c.k, ink, c.weight, LEFT - 0.22, LEFT + 0.22, floorAt(quarter(c.t)) + 0.066)
}
