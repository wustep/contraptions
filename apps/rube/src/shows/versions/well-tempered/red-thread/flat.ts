import { THREADS, VOICES } from './music'
import { ARC, CROWN, ROW, drawnUp, rowsDown, weightY, woven } from './machine'
import { lightAt } from './film'
import { DYE, dyeOf } from './palette'
import { ROWS, cells } from './pattern'
import type { View } from './loom'

/**
 * The loom without WebGL 2: opened flat from the start, its threads hung from a bar and its cloth woven under them, on
 * the same clock and in the same light. Plain, and the whole of the music is still in it.
 */

let cloth: HTMLCanvasElement | null = null
function drafted(): HTMLCanvasElement {
  if (cloth) return cloth
  cloth = document.createElement('canvas')
  cloth.width = THREADS
  cloth.height = ROWS
  const g = cloth.getContext('2d') as CanvasRenderingContext2D
  const dyes = [DYE.linen, ...VOICES.map(dyeOf), DYE.madder]
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < THREADS; c++) {
    g.fillStyle = dyes[cells[r * THREADS + c]]
    g.fillRect(c, ROWS - 1 - r, 1, 1)
  }
  return cloth
}

export function flat(ctx: CanvasRenderingContext2D, t: number, view: View): void {
  const wall = lightAt(t).wall.map((v) => Math.round(255 * v ** (1 / 2.2)))
  ctx.fillStyle = `rgb(${wall.join(',')})`
  ctx.fillRect(0, 0, view.w, view.h)
  const rows = woven(t)
  const deep = rowsDown(rows) * ROW
  const top = drawnUp(t)
  // The bar and the lowest weight the cloth will have are always in the frame.
  const k = view.tall / 30
  const y = (v: number) => view.cy - (v + 7) * k
  // Left of the middle, so the credits have the wall beside it.
  const x = (c: number) => view.cx + ((c + 0.5 - THREADS / 2) * ARC - 5.5) * k
  ctx.strokeStyle = DYE.linen
  ctx.fillStyle = DYE.lead
  ctx.lineWidth = Math.max(0.5, 0.02 * k)
  for (let c = 0; c < THREADS; c++) {
    const low = weightY(c, t) + (rows > 0 ? top - deep : 0)
    ctx.beginPath()
    ctx.moveTo(x(c), y(CROWN))
    ctx.lineTo(x(c), y(low))
    ctx.stroke()
    ctx.fillRect(x(c) - 0.03 * k, y(low), 0.06 * k, 0.2 * k)
  }
  const seen = Math.min(ROWS, rows)
  if (seen > 0) ctx.drawImage(drafted(), 0, ROWS - seen, THREADS, seen, x(-0.5), y(top), THREADS * ARC * k, deep * k)
  ctx.fillStyle = DYE.steel
  ctx.fillRect(x(-1), y(CROWN), (THREADS + 1) * ARC * k, 0.09 * k)
}
