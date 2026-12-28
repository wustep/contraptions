import { clamp, lerp } from '../../../../../../src/core/ease'
import { BALL, BLUE, glass, smooth, type G, type Pt } from '../../kit'
import { STEP, write } from './hand'
import { INK, PAPER } from './type'
import type { Opening } from './wall'

/**
 * Ballpoint. The ball is the point of a pen. It writes the name, in joined-up writing and blue ink, and goes at it as a
 * hand does: quickly along the straights, slowly round the bends, and off the paper between the words. It crosses the T.
 * Then there is an i wanting its dot, and it is that; and then it drops off the bottom of the page, into the wall.
 */

/** The ball, the ink, and one line of writing from the next, for an x that is one high. */
const [R, LINE, LEAD] = [0.25, 0.15, 3.25]
/** Seconds: of all the writing together, of the ball as a dot, and of its fall. */
const [WRITING, DOT, FALL] = [3.8, 1.05, 0.9]
/** The door it goes in by: the roof of the greenhouse. */
const [I, J, SIDE] = [0, 3, 3]
/** Cells to the height of an x, so that this ball is the size of that one. */
const CELLS = BALL / R

/** The pen on the paper, or in the air. */
interface Leg { from: number; to: number; at(t: number): Pt; ink?: { points: Pt[]; when: number[] } }

/** When a pen is at each of the points of a line, if it slows for the bends and cannot change its mind at once. */
function pace(points: Pt[]): number[] {
  const n = points.length
  const v = points.map((_, i) => {
    const [a, b, c] = [points[Math.max(0, i - 5)], points[i], points[Math.min(n - 1, i + 5)]]
    const turn = Math.abs(Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])))
    return clamp(15 * (0.1 / Math.max(turn, 0.004)) ** 0.42, 4, 27)
  })
  const push = 260
  v[0] = v[n - 1] = 5
  for (let i = 1; i < n; i++) v[i] = Math.min(v[i], Math.sqrt(v[i - 1] ** 2 + 2 * push * STEP))
  for (let i = n - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * push * STEP))
  const when = [0]
  for (let i = 1; i < n; i++) when.push(when[i - 1] + (2 * STEP) / (v[i] + v[i - 1]))
  return when
}

const words = (() => {
  const place = (word: string, x: number, y: number, begin: [number, number, number]) => {
    const { points, from } = write(word, begin)
    return { points: points.map(([a, b]): Pt => [a + x, b + y]), from }
  }
  const low = place('multiverse.', 0, 0, [0, 0.4, 50])
  const wide = low.points[low.points.length - 1][0]
  const [blue, ball] = [place('blue.', 0, LEAD, [0, 0, 0]), place('ball.', 5.95, LEAD, [0, 0, 0])]
  const over = (wide - ball.points[ball.points.length - 1][0]) / 2
  for (const w of [blue, ball]) w.points = w.points.map(([x, y]) => [x + over, y])
  /** Where a letter's first stroke comes to its top. */
  const peak = (n: number) => low.points.slice(low.from[n], low.from[n + 1]).reduce((a, b) => (b[1] > a[1] ? b : a))
  const [t, i] = [peak(3), peak(4)]
  const bar: Pt[] = Array.from({ length: Math.round(1.08 / STEP) }, (_, n) => [t[0] - 0.66 + n * STEP, t[1] - 0.38 + n * STEP * 0.07])
  return { lines: [blue.points, ball.points, low.points, bar], dot: [i[0] + 0.21, 1.76] as Pt, wide, high: LEAD + 2.12 }
})()

/** All that the pen does, one thing after another, until it is a dot. */
const legs: Leg[] = []
{
  const lines = words.lines.map((points) => ({ points, when: pace(points) }))
  const slow = WRITING / lines.reduce((a, l) => a + l.when[l.when.length - 1], 0)
  let t = 0.15
  let was: Pt = [words.lines[0][0][0] - 1.4, words.lines[0][0][1] + 4.2]
  const over = (to: Pt, takes: number, high: number) => {
    const [from, at] = [was, t]
    legs.push({ from: t, to: t + takes, at: (s) => { const f = clamp((s - at) / takes); return [lerp(from[0], to[0], f), lerp(from[1], to[1], high ? f : f * f) + 4 * high * f * (1 - f)] } })
    t += takes
    was = to
  }
  for (const [n, { points, when }] of lines.entries()) {
    over(points[0], [0.4, 0.2, 0.34, 0.3][n], [0, 0.45, 0.5, 0.9][n])
    const at = t
    const last = when[when.length - 1] * slow
    const times = when.map((x) => x * slow)
    legs.push({ from: t, to: t + last, ink: { points, when: times.map((x) => x + at) }, at: (s) => points[along(times, s - at)] })
    t += last
    was = points[points.length - 1]
  }
  over(words.dot, 0.26, 0.75)
}
/** The last of the points that the pen has got to. */
function along(when: number[], t: number): number {
  let [a, b] = [0, when.length - 1]
  while (a < b) { const m = (a + b + 1) >> 1; if (when[m] <= t) a = m; else b = m - 1 }
  return a
}
const DOWN = legs[legs.length - 1].to
const GO = DOWN + DOT
const DOOR = GO + FALL
const OVER = DOOR + 0.8

export const ballpoint: Opening = {
  id: 'ballpoint',
  name: 'Ballpoint',
  says: 'The ball is the point of a pen. It writes the name in blue ink, crosses the T, and is the dot on the i.',
  over: OVER,
  card: DOWN + 0.6,
  make(wall, size) {
    const { w, h } = size
    const k = Math.min((w * (w < h ? 0.86 : 0.76)) / words.wide, (h * 0.6) / words.high) / CELLS
    const { rider, at } = wall.comer(I, J, SIDE, 4)
    const clock = (s: number) => at + s - DOOR
    const door = wall.ball(rider, at)
    // The page hangs over the wall as far down as the top of that universe, with the dot straight above the door.
    const foot = door.y
    const middle = { x: door.x + (words.wide / 2 - words.dot[0]) * CELLS, y: foot - h / 2 / k - 0.35 }
    const plane = ([x, y]: Pt) => ({ x: middle.x + (x - words.wide / 2) * CELLS, y: middle.y - (y - words.high / 2) * CELLS })
    const dot = plane(words.dot)

    /** The ball, in cells, from first to last. */
    const ball = (s: number): { x: number; y: number } => {
      if (s >= DOOR) return wall.ball(rider, clock(s))
      if (s <= GO) return plane((legs.find((l) => s < l.to) ?? legs[legs.length - 1]).at(s))
      // Up a little, and down, and at the door it is going as fast as the balls there go.
      const f = (s - GO) / FALL
      const [up, on] = [-4.2 * FALL, 1.7 * FALL]
      const [a, b] = [dot.y, door.y]
      return { x: lerp(dot.x, door.x, f), y: a + up * f + (3 * (b - a) - 2 * up - on) * f * f + (2 * (a - b) + up + on) * f * f * f }
    }
    const around = (s: number, back: number, on: number) => {
      const n = 12
      let [x, y] = [0, 0]
      for (let i = 0; i <= n; i++) {
        const b = ball(Math.max(legs[1].from, s + lerp(-back, on, i / n)))
        x += b.x / (n + 1)
        y += b.y / (n + 1)
      }
      return { x, y }
    }
    // Near enough at first to watch it write, and by the last letters far enough off to read the lot.
    const near = w < h ? 2.3 : 1.75
    const camera = (s: number) => {
      if (s >= OVER) return wall.chase(rider, clock(s), { dx: 0, dy: 0, k }, 1, size)
      if (s > GO) {
        const e = smooth(clamp((s - GO - 0.12) / (OVER - GO - 0.12)))
        const c = around(s, 0.36, 0.6)
        return { x: lerp(middle.x, c.x, e), y: lerp(middle.y, c.y, e), k: k * (wall.near(size) / k) ** e }
      }
      const e = smooth(clamp((s - 1.2) / (legs[5].to - 0.5 - 1.2)))
      const c = around(s, 0.45, 0.45)
      return { x: lerp(c.x, middle.x, e), y: lerp(c.y, middle.y, e), k: k * near ** (1 - e) }
    }

    const written = (g: G, s: number) => {
      g.strokeStyle = BLUE
      g.lineWidth = LINE
      for (const { from, ink } of legs) {
        if (!ink || s <= from) continue
        const n = along(ink.when, s)
        g.beginPath()
        for (let i = 0; i <= n; i += 2) g.lineTo(ink.points[i][0], ink.points[i][1])
        g.lineTo(ink.points[n][0], ink.points[n][1])
        g.stroke()
      }
    }
    return {
      hidden: GO,
      warm: [GO + 0.4, DOOR - 0.2, DOOR, OVER].map((s) => ({ cam: camera(s), t: clock(s) })),
      draw(g, s) {
        const cam = camera(s)
        // Once the ball is through the door the page is drawn up off the wall, and there is the rest of it.
        const lift = (cam.y - foot + h / 2 / cam.k + 1.5) * clamp((s - DOOR) / (OVER - DOOR)) ** 2
        const end = h / 2 + (foot - cam.y) * cam.k
        if (end < h) wall.show(cam, clock(s))
        if (s >= OVER) return
        g.save()
        g.translate(w / 2, h / 2)
        g.scale(cam.k, cam.k)
        g.translate(-cam.x, -cam.y)
        const [l, r, t] = [cam.x - w / 2 / cam.k - 1, cam.x + w / 2 / cam.k + 1, cam.y - h / 2 / cam.k - 1 + lift]
        // The page, with room left at the foot of it for the ring of the door.
        // Another of the wall's balls is due through that door at the same moment. It is this one, so it is not seen before.
        if (s < DOOR) wall.lintel(g, I, J, clock(s))
        g.save()
        g.translate(0, -lift)
        g.beginPath()
        g.moveTo(l, foot)
        g.lineTo(door.x - 0.56, foot)
        g.ellipse(door.x, foot, 0.56, 0.31, 0, Math.PI, 0)
        g.lineTo(r, foot)
        g.lineTo(r, t)
        g.lineTo(l, t)
        g.fillStyle = PAPER
        g.fill()
        g.translate(middle.x - (words.wide / 2) * CELLS, middle.y + (words.high / 2) * CELLS)
        g.scale(CELLS, -CELLS)
        written(g, s)
        g.restore()
        const b = ball(s)
        if (s < DOOR) glass(g, { x: b.x, y: b.y, r: BALL, spin: b.x / BALL, stretch: 1, angle: 0 }, INK, 0.026)
        g.restore()
      },
    }
  },
}
