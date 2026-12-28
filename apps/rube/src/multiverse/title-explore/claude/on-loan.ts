import { clamp, lerp } from '../../../../../../src/core/ease'
import { makeRng } from '../../../../../../src/core/rng'
import { H, PICTURE, PW, W, type RealmId } from '../../atlas'
import { BALL, ctxOf, disc, glass, makeCanvas, paint, rect, smooth, type G, type Pal, type Pt, type Rng } from '../../kit'
import { REALMS } from '../../realms'
import { BONES, HANDS, ink } from '../../title'
import { INK, PAPER } from './type'
import type { Opening } from './wall'

/**
 * On loan. The picture at home is eighteen worlds and the name is eighteen letters. So the picture lends itself: each
 * world comes off the wall, turns over, and has its letter on the back. They come in time, and only just, to be what the
 * ball runs along; and when it is at the end of the name they turn over again and go home.
 */

/** Seconds: when the ball comes in, how long before the ball a letter is there, and how long one takes to go home. */
const [OFF, EARLY, GO] = [0.6, 0.12, 0.7]
/** The least that one takes to come. */
const COME = 0.6
/** The ball that is ridden: along the top of Van Gogh's sky, which has been the last letter. */
const [I, J, SIDE] = [5, 2, 0]
/** In letters: the gap between two, the size of the ball, and how things fall in a second and a second. */
const [GAP, R, FALL] = [0.07, 0.24, 45]
const STEP = 1 + GAP

/** Who writes what, world by world as they hang, so that nobody has far to go. */
const WROTE = ['B0,0', 'L0,1', 'U0,2', 'E0,3', 'B0,5', 'A0,6', 'U1,1', 'L1,2', 'M1,0', 'T1,3', 'L0,7', 'L0,8', 'I1,4', 'V1,5', 'E1,6', 'R1,7', 'S1,8', 'E1,9']
/** Three who have no hand for the letter they are given here. */
const OTHER: Partial<Record<RealmId, (g: G, b: Pt[][], p: Pal, rng: Rng) => void>> = {
  arcade: (g, _b, p, rng) => HANDS.arcade!(g, [[[0.25, 0.18], [0.25, 0.8], [0.72, 0.8], [0.72, 0.18]]], p, rng),
  stijl(g, _b, p) {
    rect(g, 0, 0.36, 0.42, 0.64, p.yellow)
    rect(g, 0.74, 0.36, 0.26, 0.3, p.red)
    ink(g, [[[0.14, 0.24], [0.86, 0.24]], [[0.5, 0.24], [0.5, 0.88]]], p.line, 0.16, 'miter', 'butt')
  },
  bauhaus(g, _b, p) {
    rect(g, 0.27, 0.16, 0.19, 0.68, p.ink)
    rect(g, 0.46, 0.65, 0.3, 0.19, p.red)
    disc(g, 0.645, 0.35, 0.11)
    paint(g, p.ochre)
  },
}

interface Card { n: number; id: RealmId; col: number; row: number; letter: string; goes: number; comes: number }

export const onLoan: Opening = {
  id: 'on-loan',
  name: 'On loan',
  says: 'Eighteen worlds leave the wall and turn over. Each has a letter on its back, and arrives just in time for the ball.',
  over: 6.7,
  card: 4.3,
  make(wall, size) {
    const { w, h } = size
    const tall = w < h
    const k = wall.whole(size)
    const across = tall ? 5 : 10
    const down = tall ? 4 : 2
    const unit = Math.min(w * 0.88, tall ? w : PW * W * k * 0.93) / (across + (across - 1) * GAP)
    // The middle of the picture in the middle of the screen.
    const middle = { x: (PW * W) / 2, y: 1.5 * H }
    const left = (w - (across + (across - 1) * GAP) * unit) / 2
    const top = (h - (down + (down - 1) * GAP) * unit) / 2 + unit * 0.1
    /** On a phone the words are broken in two, and there are four short rows. */
    const place = (row: number, col: number): [number, number] => (tall ? [row * 2 + (col > 4 ? 1 : 0), col % 5] : [row, col])

    // The ball: along the top, down onto somebody's head, and there it is thrown up again; and off the end of the row.
    const pace = tall ? 3.2 : 4.5
    const starts = OFF + 0.35
    type Leg = { t: number; x: number; y: number; vx: number; vy: number; g: number }
    const legs: Leg[] = [{ t: starts, x: 0.5, y: -R, vx: pace, vy: 0, g: 0 }]
    const last = () => legs[legs.length - 1]
    const where = (l: Leg, t: number) => ({ x: l.x + l.vx * (t - l.t), y: l.y + l.vy * (t - l.t) + (l.g * (t - l.t) ** 2) / 2 })
    const add = (t: number, more: Partial<Leg>) => legs.push({ ...last(), ...where(last(), t), t, vy: 0, g: 0, ...more })
    /** When it is over the middle of a letter in the top row, and when it comes down on something, and on which. */
    const hits: { t: number; row: number; col: number }[] = []
    const passes: number[] = []
    const run = (from: number, to: number) => { for (let c = Math.ceil(from); c < to; c++) passes[c] = last().t + (c + 0.5 - last().x) / last().vx }
    let row = 1
    if (tall) {
      run(0, 4)
      add(last().t + (3.98 - last().x) / pace, { vx: 1.1, g: FALL })
      row = 2
    } else {
      run(0, 4)
      add(last().t + (3.98 - last().x) / pace, { vx: 2.45, g: FALL })
      const down = last().t + Math.sqrt((2 * STEP) / FALL)
      hits.push({ t: down, row: 1, col: 4 })
      add(down, { vx: 0, y: STEP - R })
      const up = down + 0.13
      const high = 1.5
      const air = Math.sqrt((2 * high) / FALL) + Math.sqrt((2 * (high - STEP)) / FALL)
      add(up, { vx: (5.5 - last().x) / air, vy: -Math.sqrt(2 * high * FALL), g: FALL })
      add(up + air, { vx: pace, y: -R })
      passes[4] = down
      run(5, 9)
      passes[9] = last().t + (8.98 - last().x) / pace + 0.2
      add(last().t + (8.98 - last().x) / pace, { vx: 1.9, g: FALL })
    }
    // It comes down at the end of the last row, and bounces twice, and stays where it is.
    const land = last().t + Math.sqrt((2 * STEP * row) / FALL)
    hits.push({ t: land, row, col: across - 1 })
    const rest = across - 0.5
    const onto = where(last(), land).x
    let t = land
    for (const [high, f] of [[0.24, 0.62], [0.07, 0.38]]) {
      add(t, { vx: ((rest - onto) * f) / (2 * Math.sqrt((2 * high) / FALL)), vy: -Math.sqrt(2 * high * FALL), g: FALL, y: STEP * row - R })
      t += 2 * Math.sqrt((2 * high) / FALL)
    }
    add(t, { vx: 0, x: rest, y: STEP * row - R })
    if (tall) passes[4] = land
    const still = t
    const BACK = still + 0.75
    const OVER = 6.7

    const cards: Card[] = WROTE.map((wrote, n) => {
      const [r0, c0] = wrote.slice(1).split(',').map(Number)
      const [row, col] = place(r0, c0)
      const comes = passes[col] - EARLY - (tall ? 0.1 - row * 0.12 : row ? 0.1 : 0)
      // From the left of the wall to the right, so that nothing is left hanging behind a letter that has come.
      const goes = Math.min(comes - COME, 0.12 + (n % PW) * 0.24 + (n >= PW * 2 ? 0.3 : 0))
      return { n, id: PICTURE[n], col, row, letter: wrote[0], goes: Math.max(0.05, goes), comes }
    })
    const px = Math.ceil(unit * 1.25 * Math.min(2, devicePixelRatio || 1))
    const faces = cards.map(({ id, letter }) => {
      const canvas = makeCanvas(px, px)
      const g = ctxOf(canvas)
      g.scale(px, px)
      g.lineCap = g.lineJoin = 'round'
      rect(g, 0, 0, 1, 1, REALMS[id].pals[0].ground)
      ;(OTHER[id] ?? HANDS[id]!)(g, BONES[letter], REALMS[id].pals[0], makeRng(`title:${id}`))
      return canvas as CanvasImageSource
    })

    const { rider, at } = wall.comer(I, J, SIDE, 3)
    const clock = (s: number) => at + 1.2 + s - OVER
    /** Where the ball is on the screen when the wall has it. */
    const end = { x: left + (rest + (across - 1) * GAP) * unit, y: top + (STEP * row - R) * unit }
    const near = (R * unit) / BALL
    const RISE = BACK + 0.45
    const camera = (s: number) => {
      if (s < RISE) return { ...middle, k }
      if (s >= OVER) return wall.chase(rider, clock(s), { dx: end.x - w / 2, dy: end.y - h / 2, k: near }, (s - OVER) / 1.2, size)
      // The wall comes up to the ball, until the ball on it is as large as this one, and is in the same place.
      const f = smooth(clamp((s - RISE) / (OVER - RISE)))
      const b = wall.ball(rider, clock(s))
      const kk = k * (near / k) ** f
      const x0 = w / 2 + (b.x - middle.x) * k
      const y0 = h / 2 + (b.y - middle.y) * k
      return { x: b.x - (lerp(x0, end.x, f) - w / 2) / kk, y: b.y - (lerp(y0, end.y, f) - h / 2) / kk, k: kk }
    }
    /** The ball, in letters from the top left of the name. */
    const ball = (s: number) => where(legs.reduce((a, l) => (s >= l.t ? l : a)), s)

    return {
      warm: [0, BACK + 1, OVER, OVER + 1].map((s) => ({ cam: camera(s), t: clock(s) })),
      draw(g, s) {
        const cam = camera(s)
        wall.show(cam, clock(s))
        if (s > OVER) return
        const plane = (x: number, y: number) => ({ x: w / 2 + (x - cam.x) * cam.k, y: h / 2 + (y - cam.y) * cam.k })
        const from = wall.stage.canvas
        const dpr = from.width / w
        const b = ball(s)
        // How far each has come: 0 on the wall, 1 in the name.
        const come = cards.map((c) => {
          // And from the left again, going, for that is what the camera leaves first.
          const leaves = BACK + (c.n % PW) * 0.07
          return smooth(clamp((s - c.goes) / (c.comes - c.goes))) * (1 - smooth(clamp((s - leaves) / GO)))
        })
        // What is behind them on the wall is only paper.
        g.fillStyle = PAPER
        cards.forEach((c, i) => {
          if (come[i] <= 0) return
          const a = plane((c.n % PW) * W, Math.floor(c.n / PW) * H)
          const z = plane(((c.n % PW) + 1) * W, (Math.floor(c.n / PW) + 1) * H)
          const [x0, y0, x1, y1] = [Math.round(a.x), Math.round(a.y), Math.round(z.x), Math.round(z.y)]
          g.fillRect(x0, y0, x1 - x0, y1 - y0)
        })
        // Whoever is on the way goes behind whoever is there.
        const order = cards.filter((_, i) => come[i] > 0).sort((a, b) => (come[a.n] === 1 ? 1 : 0) - (come[b.n] === 1 ? 1 : 0) || b.n - a.n)
        for (const c of order) {
          const f = come[c.n]
          const [u, v] = [c.n % PW, Math.floor(c.n / PW)]
          const a = plane((u + 0.5) * W, (v + 0.5) * H)
          // Each gives a little under the ball, and rather more where it comes down.
          let give = 0
          if (f === 1 && c.row === 0 && b.y > -R - 0.03) give = 0.035 * Math.max(0, 1 - (Math.abs(b.x - c.col - 0.5) / 0.6) ** 2)
          for (const hit of hits) if (hit.row === c.row && hit.col === c.col && s > hit.t && s < BACK) give += 0.1 * Math.sin(Math.min(1, (s - hit.t) / 0.24) * Math.PI)
          const x = lerp(a.x, left + (c.col * STEP + 0.5) * unit, f)
          const y = lerp(a.y, top + (c.row * STEP + 0.5 + give) * unit, f) + (v === 2 ? 1 : -1) * Math.sin(f * Math.PI) * unit * 0.3
          const cw = lerp(W * cam.k, unit, f)
          const ch = lerp(H * cam.k, unit, f)
          const turn = Math.cos(f * Math.PI)
          const wide = Math.abs(turn) * cw
          if (wide < 0.5) continue
          if (turn > 0) {
            // Still itself, and still going: it is taken from the wall as the wall is now.
            const l = plane(u * W, v * H)
            rect(g, x - wide / 2, y - ch / 2, wide, ch, REALMS[c.id].pals[0].ground)
            g.drawImage(from, l.x * dpr, l.y * dpr, W * cam.k * dpr, H * cam.k * dpr, x - wide / 2, y - ch / 2, wide, ch)
          } else g.drawImage(faces[c.n], x - wide / 2, y - ch / 2, wide, ch)
        }
        const dip = hits.reduce((a, hit) => a + (s > hit.t && s < hit.t + 0.13 && hit.col === 4 && !tall ? 0.1 * Math.sin(((s - hit.t) / 0.24) * Math.PI) : 0), 0)
        glass(g, { x: left + (b.x + Math.min(b.x - 0.5, across - 1) * GAP) * unit, y: top + (b.y + dip) * unit, r: R * unit, spin: b.x / R, stretch: 1, angle: 0 }, INK, Math.max(1, unit * 0.018))
      },
    }
  },
}
