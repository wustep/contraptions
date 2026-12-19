import { TAU } from './motion'

// Lacquer, the two faces of the castings, cut brass and unbleached silk.
export const ink = '#132E34', shade = '#0F232B', pine = '#205058', jade = '#477B76'
export const bronze = '#98582E', brass = '#D59849', gold = '#F6CC79', light = '#FFE7AE'
export const silk = '#FFF4D9', linen = '#DFCDA4', red = '#EB3926'

type Paint = string | CanvasGradient

/** The stage has already placed (0,0) in the viewport. Keep every dimension,
 * including line weight, in the mechanism's coordinates. */
export class Brush {
  constructor(readonly g: CanvasRenderingContext2D) {
    g.lineCap = 'round'
    g.lineJoin = 'round'
  }

  group(x: number, y: number, angle: number, draw: () => void) {
    const g = this.g
    g.save()
    g.translate(x, y)
    if (angle) g.rotate(angle)
    draw()
    g.restore()
  }

  wash(alpha: number, draw: () => void) {
    if (alpha <= 0) return
    const was = this.g.globalAlpha
    this.g.globalAlpha = was * Math.min(1, alpha)
    draw()
    this.g.globalAlpha = was
  }

  grade(y0: number, y1: number, colors: string[]) {
    const grad = this.g.createLinearGradient(0, y0, 0, y1)
    colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c))
    return grad
  }

  rect(color: Paint, x: number, y: number, w: number, h: number) {
    this.g.fillStyle = color
    this.g.fillRect(x, y, w, h)
  }

  dot(color: Paint, x: number, y: number, r: number, ry = r) {
    const g = this.g
    g.fillStyle = color
    g.beginPath()
    g.ellipse(x, y, r, ry, 0, 0, TAU)
    g.fill()
  }

  arc(color: Paint, w: number, x: number, y: number, r: number, a = 0, end = TAU) {
    const g = this.g
    g.beginPath()
    g.arc(x, y, r, a, end)
    g.strokeStyle = color
    g.lineWidth = w
    g.stroke()
  }

  path(colors: Paint | null, points: number[], stroke?: Paint, w = 1) {
    const g = this.g
    g.beginPath()
    g.moveTo(points[0], points[1])
    for (let i = 2; i < points.length; i += 2) g.lineTo(points[i], points[i + 1])
    if (colors) {
      g.closePath()
      g.fillStyle = colors
      g.fill()
    }
    if (stroke) {
      g.lineWidth = w
      g.strokeStyle = stroke
      g.stroke()
    }
  }

  line(color: Paint, w: number, ...points: number[]) {
    this.path(null, points, color, w)
  }

  shape(color: Paint, d: string, stroke?: Paint, w = 1) {
    const path = new Path2D(d)
    const g = this.g
    g.fillStyle = color
    g.fill(path)
    if (stroke) {
      g.strokeStyle = stroke
      g.lineWidth = w
      g.stroke(path)
    }
  }

  pin(x: number, y: number, r: number) {
    this.dot(shade, x, y, r)
    this.dot(brass, x, y, r * 0.78)
    this.arc(light, r * 0.15, x, y, r * 0.68, 3.22, 5.1)
    this.dot(ink, x, y, r * 0.37)
  }
}
