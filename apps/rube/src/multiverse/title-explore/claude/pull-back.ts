import { clamp, lerp } from '../../../../../../src/core/ease'
import { makeRng } from '../../../../../../src/core/rng'
import { H, PW, W } from '../../atlas'
import { BALL, runPath, smooth, type G, type Pal, type Run } from '../../kit'
import { REALMS } from '../../realms'
import { INK, PAPER, set, write } from './type'
import { HOME, type Opening } from './wall'

/**
 * Pull back. Each word comes with the thing it is the word for, and each is at the size of its thing. All blue; and it
 * is a ball; and round the ball is everything else. It is one unbroken move away from one real ball on the wall, and
 * then in again after the same one, so no word is ever taken away: they are left behind, or gone past.
 */

/** Seconds: blue, the ball, the wall, and in again. */
const KEYS = { ball: 1.9, off: 2.55, wall: 4.15, go: 5.15, over: 6.7 }
/** The ball: down through the ceiling of the Bauhaus, and along a black line on plain paper. */
const [I, J, SIDE] = [4, 1, 3]
/** Pixels to a cell, past which the wall's own painting is soft. */
const MOST = 210
/** Which row of the wall the last word is across. */
const ROW = 3

export const pullBack: Opening = {
  id: 'pull-back',
  name: 'Pull back',
  says: 'All blue; then it is a ball; then the ball is one of many. Each word arrives with the thing it names.',
  over: KEYS.over,
  card: 4.75,
  make(wall, size) {
    const { w, h } = size
    const least = Math.min(w, h)
    // How near the camera is at each stop.
    const all = (Math.hypot(w, h) / 2 / 0.2) * 1.13
    const one = least * (w < h ? 1.35 : 1.05)
    const many = wall.whole(size)
    const stops: [number, number][] = [[0, all * 1.06], [0.85, all], [KEYS.ball, one * 1.04], [KEYS.off, one * 0.95], [KEYS.wall, many * 1.03], [KEYS.go, many], [KEYS.over, wall.near(size)]]
    const near = (s: number) => Math.exp(along(stops.map(([a, k]) => [a, Math.log(k)]), s))

    // The nearer it is the slower the clock, or at the start the ground would go by in a blur.
    const STEP = 1 / 240
    const clocks = [0]
    for (let n = 1; n <= KEYS.over / STEP + 1; n++) clocks.push(clocks[n - 1] + STEP * clamp(80 / near(n * STEP), 0, 1))
    const run = (s: number) => {
      if (s >= KEYS.over) return clocks[clocks.length - 1] + s - KEYS.over
      const f = s / STEP
      const n = Math.floor(f)
      return lerp(clocks[n], clocks[n + 1], f - n)
    }
    const { rider, at } = wall.comer(I, J, SIDE, 3)
    /** The ball is on the level, with nothing by it, when it is first seen to be one. */
    const clock = (s: number) => at + 1.75 + run(s) - run(KEYS.ball)

    const blue = set('BLUE')
    const ball = set('BALL')
    // On a phone there are only two worlds to the width of it, so the last word is in two.
    const rest = (w < h ? ['MULTI', 'VERSE'] : ['MULTIVERSE']).map(set)
    const room = Math.min(w / many, PW * W * 1.07)
    // In cells. The first is as wide as the screen will take while the screen is all ball.
    const wideBlue = Math.min(0.25, (w * 0.8) / all)
    const highBall = Math.min(0.225, (w * 0.62) / one / ball.w)
    const there = wall.ball(rider, clock(KEYS.ball + 0.3))
    const level = wall.ball(rider, clock(0.6)).spin

    const paint = wall.stage.make(I, J).pal

    const camera = (s: number) => {
      const k = near(s)
      if (s >= KEYS.go) {
        const b = wall.ball(rider, clock(KEYS.go))
        const back = wall.chase(rider, clock(s), { dx: (b.x - HOME.x) * many, dy: (b.y - HOME.y) * many, k: many }, (s - KEYS.go) / (KEYS.over - KEYS.go), size)
        return back
      }
      const b = wall.ball(rider, clock(s))
      // With the ball a little high while there is a word under it; and the picture in the middle by the time it is all to be seen.
      const up = h * 0.13 * smooth(clamp((s - 1) / 0.9)) * (1 - smooth(clamp((s - KEYS.off) / 1)))
      const e = smooth(clamp((Math.log(one) - Math.log(k)) / (Math.log(one) - Math.log(many))))
      return { x: lerp(b.x, HOME.x, e ** 3), y: lerp(b.y + up / k, HOME.y, e ** 3), k }
    }

    return {
      warm: [0, KEYS.ball, 3, 3.6, KEYS.wall - 0.3, KEYS.wall, KEYS.go, 5.8, KEYS.over].map((s) => ({ cam: camera(s), t: clock(s) })),
      draw(g, s) {
        const cam = camera(s)
        const t = clock(s)
        wall.show(cam, t)
        if (s > KEYS.over) return
        const { k } = cam
        const b = wall.ball(rider, t)
        const { a } = g.getTransform()
        g.save()
        g.translate(w / 2 - cam.x * k, h / 2 - cam.y * k)
        g.scale(k, k)
        if (k * a > MOST) {
          // Nearer than anything on the wall is painted for. Its line again, with a clean edge, and the ball on it.
          g.save()
          g.translate(I * W + 0.5, J * H + 0.5)
          rail(g, wall.stage.make(I, J).runs, paint)
          g.restore()
          REALMS.bauhaus.ball(g, { x: b.x, y: b.y, r: BALL, spin: b.spin, stretch: 1, angle: 0 }, paint)
        }
        if (highBall * k > 1.5) write(g, ball.letters, there.x - (ball.w * highBall) / 2, there.y + 0.31, highBall, paint.ink)
        const cap = wideBlue / blue.w
        if (cap * k > 1.5) {
          // It is on the ball, and goes round with it.
          g.save()
          g.translate(b.x, b.y)
          g.rotate(b.spin - level)
          write(g, blue.letters, -wideBlue / 2, -cap / 2, cap, PAPER)
          g.restore()
        }
        banner(g, rest, room)
        g.restore()
      },
    }
  },
}

/** Plain track in the Bauhaus: first the paper, over the soft edge of what is there. */
function rail(g: G, runs: Run[], pal: Pal): void {
  g.lineCap = 'butt'
  for (const run of runs) for (const [off, lw] of [[0.23, 0.06], [-0.26, 0.018]] as const) {
    runPath(g, run, off)
    g.strokeStyle = pal.ground
    g.lineWidth = lw + 0.022
    g.stroke()
  }
  for (const run of runs) REALMS.bauhaus.track(g, pal, run, makeRng(''))
}

/** The last word, across a whole row of the wall, set as wide as it goes in `room` cells of it. */
function banner(g: G, lines: ReturnType<typeof set>[], room: number): void {
  const y = ROW * H
  g.fillStyle = PAPER
  g.fillRect(-20 * W, y, 46 * W, H)
  g.fillStyle = INK
  for (const at of [y, y + H]) g.fillRect(-20 * W, at - 0.09, 46 * W, 0.18)
  const n = lines[0].letters.length
  const pitch = room * (lines.length > 1 ? 0.93 : 0.97) / n
  const cap = pitch * (lines.length > 1 ? 0.8 : 0.768)
  const lead = cap * 1.17
  lines.forEach((line, r) => line.letters.forEach((l, i) => write(g, [l], HOME.x + (i - (n - 1) / 2) * pitch - (l.x + l.w / 2) * cap, y + (H - cap - lead * (lines.length - 1)) / 2 + r * lead, cap, INK)))
}

/** Through points without a corner, and never past one that is further than the next. */
function along(p: [number, number][], x: number): number {
  const n = p.length
  if (x <= p[0][0]) return p[0][1]
  if (x >= p[n - 1][0]) return p[n - 1][1]
  const slope = (i: number) => (p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0])
  const way = (i: number) => {
    if (i === 0 || i === n - 1) return 0
    const [a, b] = [slope(i - 1), slope(i)]
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
  }
  let i = 0
  while (x > p[i + 1][0]) i++
  const d = p[i + 1][0] - p[i][0]
  const f = (x - p[i][0]) / d
  return p[i][1] * (1 + 2 * f) * (1 - f) ** 2 + d * way(i) * f * (1 - f) ** 2 + p[i + 1][1] * f * f * (3 - 2 * f) + d * way(i + 1) * f * f * (f - 1)
}
