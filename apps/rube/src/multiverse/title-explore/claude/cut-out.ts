import { clamp } from '../../../../../../src/core/ease'
import { BLUE, ctxOf, inBall, makeCanvas, rim, sliver, turned, type G } from '../../kit'
import type { Opening } from './wall'
import { INK, NAME, PAPER, set } from './type'

/**
 * Cut out. The name is not printed on the paper, it is missing from it: eighteen holes, with the same paper behind them,
 * so that there is nothing to see. Then a ball as tall as the name rolls along behind the sheet, and what it leaves
 * behind it in the holes is the multiverse. The way in is through the I.
 */

/** When the ball is in at the left and out at the right, when the paper starts to come at you, and when it has gone by. */
const [IN, OUT, GO, PAST, OVER] = [0.25, 2.75, 3.75, 4.95, 5.6]
/** The side of the paper, where it is cut. */
const EDGE = '#ab9c80'
/** The ball that is in the I when it opens: up through the floor of Midway, and into the ghost train. */
const [I, J, SIDE] = [3, 3, 1]

export const cutOut: Opening = {
  id: 'cut-out',
  name: 'Cut out',
  says: 'The name is holes in a sheet of paper. A ball rolls by behind it, and leaves the worlds showing through.',
  over: OVER,
  card: 3.3,
  make(wall, size) {
    const { w, h } = size
    const tall = w < h
    const rows = tall ? ['BLUE', 'BALL', 'MULTI', 'VERSE'] : [...NAME]
    const wide = Math.min(w * (tall ? 0.84 : 0.74), h * 1.5)
    const gap = wide * (tall ? 0.045 : 0.03)
    const lines = rows.map((text) => { const line = set(text); return { ...line, h: wide / line.w } })
    const high = lines.reduce((a, l) => a + l.h, 0) + gap * (lines.length - 1)
    const left = (w - wide) / 2
    const top = (h - high) / 2
    const holes = new Path2D()
    /** The middle of the I. */
    let door = { x: w / 2, y: h / 2 }
    let y = top
    for (const l of lines) {
      for (const c of l.letters) {
        holes.addPath(c.path, new DOMMatrix([l.h, 0, 0, l.h, left, y]))
        if (c.c === 'I') door = { x: left + (c.x + c.w / 2) * l.h, y: y + l.h / 2 }
      }
      y += l.h + gap
    }
    /** How thick the paper looks, on the sides of the holes away from the light. */
    const thick = Math.max(1.5, wide * 0.0042)

    const { rider, at: comes } = wall.comer(I, J, SIDE, 6)
    const from = { dx: door.x - w / 2, dy: door.y - h / 2, k: wall.whole(size) * (tall ? 0.9 : 1.05) }
    /** The clock: the ball is a little way in when the paper starts to go. */
    const clock = (s: number) => comes + 0.9 + (s - GO)
    const camera = (s: number) => {
      const cam = wall.chase(rider, clock(Math.max(s, GO)), from, (s - GO) / (OVER + 0.7 - GO), size)
      // Until then the wall goes slowly by behind the holes.
      if (s < GO) cam.x -= (GO - s) * 0.55
      return cam
    }

    /** A sheet of a colour with the name out of it, from as near as `scale`, the holes `off` to one side of where they are. */
    const sheet = (on: G, m: DOMMatrix, colour: string, scale: number, off = 0) => {
      on.setTransform(m)
      on.globalCompositeOperation = 'copy'
      on.fillStyle = colour
      on.fillRect(0, 0, w, h)
      on.translate(door.x, door.y)
      on.scale(scale, scale)
      on.translate(off - door.x, off - door.y)
      on.globalCompositeOperation = 'destination-out'
      on.fill(holes)
      return on.canvas as CanvasImageSource
    }
    // The paper, and under it the side of it that is to be seen in the holes.
    let kept: { face: G; side: G; at: number; scale: number } | null = null
    const paper = (g: G, scale: number) => {
      const m = g.getTransform()
      if (kept?.at !== m.a) kept = { face: ctxOf(makeCanvas(w * m.a, h * m.a)), side: ctxOf(makeCanvas(w * m.a, h * m.a)), at: m.a, scale: 0 }
      if (kept.scale !== scale) {
        sheet(kept.face, m, PAPER, scale)
        sheet(kept.side, m, EDGE, scale, thick)
        kept.scale = scale
      }
      return { face: kept.face.canvas as CanvasImageSource, side: kept.side.canvas as CanvasImageSource }
    }

    const r = (high / 2) * 1.13
    const roll = (s: number) => left - r * 1.02 + ((s - IN) / (OUT - IN)) * (wide + r * 2.04)
    return {
      warm: [0, GO, (GO + OVER) / 2, OVER].map((s) => ({ cam: camera(s), t: clock(s) })),
      draw(g, s) {
        if (s > IN) wall.show(camera(s), clock(s))
        if (s >= PAST) return
        const u = clamp((s - GO) / (PAST - GO))
        // Toward the paper at an even pace, and so through it faster and faster.
        const { face, side } = paper(g, 1 / (1 - 0.988 * (1 - Math.cos((u * Math.PI) / 2))))
        g.drawImage(side, 0, 0, w, h)
        if (s < OUT) {
          const x = roll(s)
          // Ahead of the ball there is only more paper.
          g.fillStyle = PAPER
          g.fillRect(s > IN ? x : 0, 0, w, h)
          const b = { x, y: h / 2, r, spin: (x - left) / r - 0.6, stretch: 1, angle: 0 }
          inBall(g, b, BLUE, (c) => turned(c, b, sliver()))
          rim(g, b, INK, Math.max(1.5, wide * 0.003))
        }
        g.drawImage(face, 0, 0, w, h)
      },
    }
  },
}
