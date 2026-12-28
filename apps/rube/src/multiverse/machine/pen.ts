import { TAU, type G } from '../kit'

/**
 * Machine's pieces, drawn on a plain canvas.
 *
 * A piece of Machine is drawn with p5, and asks very little of it: lines, boxes, curves, a style that is pushed and
 * popped. This is that little, over a 2D context, so the pieces themselves (`apps/rube/src/pieces`) run here as they
 * are: on the plane and in a worker, a few hundred at a time, and with no p5 in the page.
 */

type Style = { fill: string | null; stroke: string | null; lw: number; cap: CanvasLineCap; join: CanvasLineJoin }

/** A colour that can be let fade: all a piece does with `p.color`. */
class Colour {
  private a = 1
  private hex: string
  constructor(hex: string) {
    this.hex = hex
  }
  setAlpha(v: number): void {
    this.a = Math.max(0, Math.min(1, v / 255))
  }
  toString(): string {
    const n = this.hex.replace('#', '')
    const at = (i: number) => parseInt(n.length === 3 ? n[i] + n[i] : n.slice(i * 2, i * 2 + 2), 16)
    return `rgba(${at(0)},${at(1)},${at(2)},${this.a})`
  }
}

type Point = { x: number; y: number }

export class Pen {
  readonly CENTER = 'center'
  readonly CORNER = 'corner'
  readonly CLOSE = 'close'
  readonly OPEN = 'open'
  readonly CHORD = 'chord'
  readonly PIE = 'pie'
  readonly ROUND = 'round'
  readonly SQUARE = 'butt'
  readonly PROJECT = 'square'
  readonly MITER = 'miter'
  readonly BEVEL = 'bevel'
  readonly RADIANS = 'radians'
  readonly PI = Math.PI
  readonly TWO_PI = TAU
  readonly HALF_PI = Math.PI / 2

  drawingContext: G
  private s: Style = { fill: '#fff', stroke: '#000', lw: 1, cap: 'round', join: 'round' }
  private stack: Style[] = []
  private begun = false
  private curved: Point[] | null = null

  constructor(g: G) {
    this.drawingContext = g
  }

  push(): void {
    this.drawingContext.save()
    this.stack.push({ ...this.s })
  }
  pop(): void {
    this.drawingContext.restore()
    this.s = this.stack.pop() ?? this.s
  }
  translate(x: number, y: number): void { this.drawingContext.translate(x, y) }
  rotate(a: number): void { this.drawingContext.rotate(a) }
  scale(x: number, y = x): void { this.drawingContext.scale(x, y) }

  color(hex: string): Colour { return new Colour(hex) }
  fill(c: string | Colour): void { this.s.fill = String(c) }
  noFill(): void { this.s.fill = null }
  stroke(c: string | Colour): void { this.s.stroke = String(c) }
  noStroke(): void { this.s.stroke = null }
  strokeWeight(w: number): void { this.s.lw = w }
  strokeCap(c: CanvasLineCap): void { this.s.cap = c }
  strokeJoin(j: CanvasLineJoin): void { this.s.join = j }
  rectMode(): void {}
  angleMode(): void {}

  private ink(open = false): void {
    const g = this.drawingContext
    if (this.s.fill && !open) {
      g.fillStyle = this.s.fill
      g.fill()
    }
    if (this.s.stroke && this.s.lw > 0) {
      g.strokeStyle = this.s.stroke
      g.lineWidth = this.s.lw
      g.lineCap = this.s.cap
      g.lineJoin = this.s.join
      g.stroke()
    }
  }

  line(x0: number, y0: number, x1: number, y1: number): void {
    const g = this.drawingContext
    g.beginPath()
    g.moveTo(x0, y0)
    g.lineTo(x1, y1)
    this.ink(true)
  }
  rect(x: number, y: number, w: number, h: number, a?: number, b?: number, c?: number, d?: number): void {
    const g = this.drawingContext
    const most = Math.min(Math.abs(w), Math.abs(h)) / 2
    const r = (v: number | undefined) => Math.max(0, Math.min(most, v ?? 0))
    g.beginPath()
    if (a === undefined) g.rect(x - w / 2, y - h / 2, w, h)
    else g.roundRect(x - w / 2, y - h / 2, w, h, b === undefined ? r(a) : [r(a), r(b), r(c), r(d)])
    this.ink()
  }
  circle(x: number, y: number, d: number): void {
    // A ring that is on its way to nothing would be left hanging in the air here, as big as a ball: it is not drawn.
    if (!this.s.fill && this.s.stroke?.startsWith('rgba')) return
    this.ellipse(x, y, d, d)
  }
  ellipse(x: number, y: number, w: number, h = w): void {
    const g = this.drawingContext
    g.beginPath()
    g.ellipse(x, y, Math.abs(w) / 2, Math.abs(h) / 2, 0, 0, TAU)
    this.ink()
  }
  arc(x: number, y: number, w: number, h: number, from: number, to: number, mode?: string): void {
    const g = this.drawingContext
    let end = to
    while (end < from) end += TAU
    const run = () => {
      g.beginPath()
      g.ellipse(x, y, Math.abs(w) / 2, Math.abs(h) / 2, 0, from, end)
    }
    run()
    // Filled as a slice unless it says a chord; and only a slice or a chord is ruled off.
    if (mode === 'chord') g.closePath()
    else if (mode === 'pie' || (mode === undefined && this.s.fill)) {
      g.lineTo(x, y)
      g.closePath()
    }
    if (mode) this.ink()
    else {
      if (this.s.fill) {
        g.fillStyle = this.s.fill
        g.fill()
      }
      run()
      this.ink(true)
    }
  }
  triangle(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number): void { this.poly([[x0, y0], [x1, y1], [x2, y2]]) }
  quad(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): void { this.poly([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) }
  private poly(pts: [number, number][]): void {
    const g = this.drawingContext
    g.beginPath()
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
    g.closePath()
    this.ink()
  }
  bezier(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): void {
    const g = this.drawingContext
    g.beginPath()
    g.moveTo(x0, y0)
    g.bezierCurveTo(x1, y1, x2, y2, x3, y3)
    this.ink()
  }

  beginShape(): void {
    this.drawingContext.beginPath()
    this.begun = false
    this.curved = null
  }
  vertex(x: number, y: number): void {
    const g = this.drawingContext
    if (this.begun) g.lineTo(x, y)
    else g.moveTo(x, y)
    this.begun = true
  }
  quadraticVertex(cx: number, cy: number, x: number, y: number): void { this.drawingContext.quadraticCurveTo(cx, cy, x, y) }
  bezierVertex(ax: number, ay: number, bx: number, by: number, x: number, y: number): void { this.drawingContext.bezierCurveTo(ax, ay, bx, by, x, y) }
  curveVertex(x: number, y: number): void { (this.curved ??= []).push({ x, y }) }
  endShape(mode?: string): void {
    const g = this.drawingContext
    const p = this.curved
    if (p && p.length > 3) {
      if (!this.begun) g.moveTo(p[1].x, p[1].y)
      for (let i = 1; i < p.length - 2; i++) {
        g.bezierCurveTo(
          p[i].x + (p[i + 1].x - p[i - 1].x) / 6, p[i].y + (p[i + 1].y - p[i - 1].y) / 6,
          p[i + 1].x - (p[i + 2].x - p[i].x) / 6, p[i + 1].y - (p[i + 2].y - p[i].y) / 6,
          p[i + 1].x, p[i + 1].y,
        )
      }
    }
    if (mode === 'close') g.closePath()
    this.ink()
  }

  /* Writing: a score, a label. */
  private font = 12
  private align: CanvasTextAlign = 'center'
  private base: CanvasTextBaseline = 'middle'
  textSize(v: number): void { this.font = v }
  textAlign(a: CanvasTextAlign, b?: CanvasTextBaseline): void { this.align = a; if (b) this.base = b }
  textFont(): void {}
  text(s: string, x: number, y: number): void {
    const g = this.drawingContext
    g.font = `600 ${this.font}px Inter, system-ui, sans-serif`
    g.textAlign = this.align
    g.textBaseline = this.base
    if (this.s.fill) {
      g.fillStyle = this.s.fill
      g.fillText(s, x, y)
    }
  }
}
