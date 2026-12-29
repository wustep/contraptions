import { H, W } from '../atlas'
import { bend, BLUE, contraption, ends, exitOf, frame, kick, Path, ramp01, rect, row, runMarks, runOf, type G, type Pal, type Realm, type Run } from '../kit'

import { ape } from '../great/middle'
import { barrels } from '../great/second'

/** One screen of a game nobody can finish. Everything stands on a grid of pixels, twenty to the cell, and moves on it. */

const Q = 1 / 20
const snap = (v: number) => Math.round(v / Q) * Q
const px = (g: G, x: number, y: number, w: number, h: number, fill: string) => rect(g, snap(x), snap(y), snap(w), snap(h), fill)
/** Whether it is one of the dark screens. */
const night = (pal: Pal) => pal.ground < '#8'

function sprite(g: G, rows: string[], inks: Record<string, string>, x: number, y: number, flip = false, q = Q): void {
  x = snap(x)
  y = snap(y)
  // All there is of a colour at once, or there would be a hairline between one row of it and the next.
  for (const c of new Set(rows.join(''))) {
    if (!inks[c]) continue
    g.fillStyle = inks[c]
    g.beginPath()
    rows.forEach((r, j) => {
      for (let i = 0; i < r.length; i++) {
        if (r[i] !== c) continue
        const from = i
        while (r[i + 1] === c) i++
        const n = i - from + 1
        g.rect(x + (flip ? r.length - from - n : from) * q, y + j * q, n * q + 0.008, q + 0.008)
      }
    })
    g.fill()
  }
}

const FONT: Record<string, string> = {
  A: '757755', B: '656556', C: '744447', D: '655556', E: '746447', F: '746444', G: '745557', H: '557555', I: '722227', K: '556655', L: '444447', M: '577555', N: '655555', O: '755557', P: '757444', R: '757655', S: '747117', T: '722222', U: '555557', V: '555552', W: '555775', X: '552255', Y: '557222',
  0: '755557', 1: '262227', 2: '717447', 3: '717117', 4: '557111', 5: '747117', 6: '747557', 7: '711222', 8: '757557', 9: '757117', '!': '222202', '+': '027200', ' ': '000000', '.': '000002', '?': '717202',
}
function letters(g: G, text: string, x: number, y: number, q: number, ink: string, flip: 1 | -1 = 1): void {
  g.save()
  g.translate(snap(x), snap(y))
  g.scale(flip, 1)
  g.translate(-snap(((text.length * 4 - 1) * q) / 2), 0)
  g.fillStyle = ink
  g.beginPath()
  ;[...text].forEach((c, i) => {
    const f = FONT[c] ?? FONT['?']
    for (let r = 0; r < 6; r++) for (let b = 0; b < 3; b++) if (+f[r] & (4 >> b)) g.rect((i * 4 + b) * q, r * q, q + 0.008, q + 0.008)
  })
  g.fill()
  g.restore()
}

const BALL_ROWS = ['..BBBB..', '.BBBBBB.', 'BBWWBBBB', 'BBWBBBBB', 'BBBBBBBD', 'BBBBBBDD', '.BBBBDD.', '..DDDD..']
const HERO = ['.SS....SS.', 'SS......SS', 'S.SSSSSS.S', 'S.SKSSKS.S', 'S..SSSS..S', 'SSSRRRRSSS', '...RRRR...', '...RRRR...', '...RRRR...']
const INVADER = ['..X.....X..', '...X...X...', '..XXXXXXX..', '.XX.XXX.XX.', 'XXXXXXXXXXX', 'X.XXXXXXX.X', 'X.X.....X.X', '...XX.XX...']
const GHOST = ['...XXXX...', '.XXXXXXXX.', '.XXXXXXXX.', 'XXWWXXWWXX', 'XXWKXXWKXX', 'XXXXXXXXXX', 'XXXXXXXXXX', 'XXXXXXXXXX', 'XX.XXXX.XX', 'X...XX...X']
const COIN = [['..YY..', '.YYYY.', '.YWYY.', '.YWYY.', '.YYYY.', '..YY..'], ['..YY..', '..YY..', '..WY..', '..WY..', '..YY..', '..YY..'], ['...Y..', '...Y..', '...Y..', '...Y..', '...Y..', '...Y..']]
const GOB = [
  ['..YYYY..', '.YYYKYY.', 'YYYYYYYY', 'YYYYYYYY', 'YYYYYYYY', 'YYYYYYYY', '.YYYYYY.', '..YYYY..'],
  ['..YYYY..', '.YYYKYY.', 'YYYYYYYY', 'YYYYYO..', 'YYYYYO..', 'YYYYYYYY', '.YYYYYY.', '..YYYY..'],
  ['..YYYY..', '.YYKYYY.', 'YYYYYO..', 'YYYYO...', 'YYYYO...', 'YYYYYO..', '.YYYYYY.', '..YYYY..'],
]
const SAUCER = ['......WWWWWW......', '.....WWLLLLWW.....', '....WWLKLLKLWW....', '..XXXXXXXXXXXXXX..', '.XXYYXXYYYYXXYYXX.', 'XXXXXXXXXXXXXXXXXX', '...LLL..LL..LLL...', '....L........L....']
const HEART = ['.XX.XX.', 'XWXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...']

function girder(g: G, pal: Pal, x: number, y: number, w: number): void {
  px(g, x, y, w, 0.15, pal.pink)
  px(g, x, y, w, Q, pal.lit)
  for (let i = 0; i * 0.2 + 0.15 < w + 0.01; i++) {
    px(g, x + i * 0.2 + 0.05, y + 0.05, 0.05, 0.05, pal.dark)
    px(g, x + i * 0.2 + 0.1, y + 0.1, 0.05, 0.05, pal.dark)
  }
}

type Dot = [number, number]
/** The dots a line goes through that runs `d` to the right of the track: one to a step, or `full`, with the corner of every step filled in. */
function wall(run: Run, d: number, full = false): Dot[] {
  const out: Dot[] = []
  for (const c of run.cells) {
    const turn = c.in !== c.out && !c.half
    const [hx, hy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][c.in]
    const [from, to] = [c.half === 'out' ? 0 : -0.5, c.half === 'in' ? 0 : 0.5]
    const n = turn ? 80 : Math.round((to - from) / Q)
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n
      const s = from + (to - from) * f
      const [x, y, a] = turn ? bend(c, f) : [c.x + hx * s, c.y + hy * s, Math.atan2(hy, hx)]
      const p: Dot = [Math.floor((x - Math.sin(a) * d) / Q + 1e-6), Math.floor((y + Math.cos(a) * d) / Q + 1e-6)]
      const [b, m] = [out[out.length - 2], out[out.length - 1]]
      if (m && m[0] === p[0] && m[1] === p[1]) continue
      if (!full && b && m && Math.abs(b[0] - p[0]) === 1 && Math.abs(b[1] - p[1]) === 1) out.pop()
      out.push(p)
    }
  }
  return out
}
/** Dots all at once, so that none of them is laid on another. */
function fill(g: G, at: Dot[], ink: string, alpha = 1): void {
  g.save()
  g.globalAlpha = alpha
  g.fillStyle = ink
  g.beginPath()
  for (const [i, j] of at) g.rect(i * Q, j * Q, Q + 0.004, Q + 0.004)
  g.fill()
  g.restore()
}

/* ------------------------------------------------------------------ two more cabinets */

const BRICKS = [1, 3, 5]
const BATS = [1.4, 2.5]
const [TOP, QUICK] = [-1.02, 4.09]
/** The wall has always just been put back. */
const bricks = contraption<{ up: number; hits: number[]; bat: number }>({
  name: 'the brick breaker',
  big: true,
  firm: true,
  on: ['RRRRRR'],
  clear: () => [...row(5, -1), ...row(5, -2), ...row(5, 1)],
  make() {
    const p = new Path().to(0.54, 0)
    const up = p.t
    const hits: number[] = []
    p.to(0.8, TOP, QUICK)
    hits.push(p.t)
    p.to(BATS[0], 0.95, QUICK)
    const bat = p.t
    p.to(1.95, TOP, QUICK)
    hits.push(p.t)
    p.to(BATS[1], 0.95, QUICK).to(3.05, TOP, QUICK)
    hits.push(p.t)
    p.to(3.34, 0, QUICK).to(4.5, 0, 2.4)
    return { path: p, s: { up, hits, bat } }
  },
  draw(l, s) {
    const { g, pal } = l
    // The box it goes on in.
    px(g, 0.05, -2.45, 3.9, 3.9, pal.dark)
    px(g, 0.05, -2.45, 3.9, 0.1, pal.lit)
    for (const x of [0.05, 3.85]) { px(g, x, -2.45, 0.1, 2.1, pal.lit); px(g, x, 0.3, 0.1, 1.15, pal.lit) }
    const score = String(840 + (Math.floor((l.clock + 100) / 2) % 100) * 3).padStart(5, '0')
    letters(g, score, 0.85, -2.3, Q, pal.white, l.flip)
    for (let i = 0; i < 3; i++) sprite(g, HEART, { X: pal.pink, W: pal.white }, 2.6 + i * 0.4, -2.3, false, Q)
    // Three courses, and the ones that are missing for the moment.
    const inks = [pal.yellow, pal.orange, pal.pink]
    for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) {
      const at = r === 0 ? BRICKS.indexOf(i) : -1
      const [x, y] = [0.27 + i * 0.5, -1.35 - r * 0.25]
      if (at >= 0) {
        const k = l.since(s.hits[at])
        if (k < 0.5) for (const [dx, dy] of [[-0.6, -1], [0.5, -1.4], [-0.9, 0], [0.9, 0.2]]) px(g, x + 0.2 + dx * k, y + 0.1 + dy * k + k * k * 4, 0.1, 0.1, k < 0.1 ? pal.white : inks[r])
        if (k < 1.3 || (k < 1.7 && Math.floor(k * 14) % 2)) continue
      }
      px(g, x, y, 0.45, 0.15, inks[r])
      px(g, x, y, 0.45, Q, pal.white)
    }
    // Ledges for it to come in on and go out by, and the bat.
    px(g, -0.5, 0.2, 1.15, 0.15, pal.green)
    px(g, -0.5, 0.2, 1.15, Q, pal.leaf)
    px(g, 3.2, 0.2, 1.3, 0.15, pal.green)
    px(g, 3.2, 0.2, 1.3, Q, pal.leaf)
    const x = (BATS[0] + BATS[1]) / 2 - ((BATS[1] - BATS[0]) / 2) * Math.cos(l.since(s.bat) * Math.PI)
    px(g, x - 0.35, 1.15, 0.7, 0.15, pal.white)
    for (const d of [-0.35, 0.25]) px(g, x + d, 1.15, 0.1, 0.15, pal.pink)
    px(g, x - 0.25, 1.15, 0.5, Q, pal.lit)
  },
})

const U = 0.5
/** One square of a piece: nine dots of it, and one between it and the next. */
function block(g: G, pal: Pal, x: number, y: number, ink: string): void {
  px(g, x - U / 2, y - U / 2, U, U, pal.dark)
  px(g, x - U / 2, y - U / 2, U - Q, U - Q, ink)
  px(g, x - 0.2, y - 0.2, 0.35, Q, pal.white)
  px(g, x - 0.2, y - 0.2, Q, 0.35, pal.white)
}
const TICK = 0.25
/** A square lower at every tick, and quick about it. */
const drop = (t: number): number => { const n = Math.floor(t / TICK); return Math.min(4, n + Math.min(1, (t - n * TICK) / 0.07)) * U }
const blocks = contraption<{ on: number }>({
  name: 'the falling blocks',
  big: true,
  firm: true,
  on: ['RRDDRR'],
  clear: () => [[0, -1], [1, -1], [2, -1], [2, 0], [2, 1], [0, 1], [0, 2], [0, 3], [1, 3], [2, 3]],
  make() {
    const p = new Path().to(1, 0.05)
    const on = p.t
    for (let i = 0; i < 4; i++) p.in(1, 0.05 + (i + 1) * U, 0.07).wait(TICK - 0.07)
    p.to(2.5, 2)
    return { path: p, s: { on } }
  },
  draw(l, s) {
    const { g, pal } = l
    const t = l.since(s.on)
    // The well.
    px(g, -0.35, -1.45, 2.7, 4.8, pal.dark)
    for (let i = 1; i < 5; i++) px(g, -0.25 + i * U - Q, -1.35, Q, 4.6, night(pal) ? pal.brick : pal.pink)
    for (const [x, y, w, h] of [[-0.35, -1.45, 0.1, 1.15], [-0.35, 0.3, 0.1, 3.05], [2.25, -1.45, 0.1, 3.15], [2.25, 2.3, 0.1, 1.05], [-0.35, 3.25, 2.7, 0.1]]) px(g, x, y, w, h, pal.lit)
    px(g, -0.5, 0.2, 0.75, 0.1, pal.green)
    px(g, -0.5, 0.2, 0.75, Q, pal.leaf)
    px(g, 2.25, 2.2, 0.25, 0.1, pal.green)
    px(g, 2.25, 2.2, 0.25, Q, pal.leaf)
    // Rows that come up from under the floor, wanting one more piece.
    const rise = t < 0.6 ? Math.ceil((1 - t / 0.6) * 4) / 4 : 0
    // Made up, they go from the middle outwards: so many columns either side of it by now.
    const gone = t > 1.6 ? Math.floor((t - 1.6) / 0.11) : -1
    const left = (c: number) => Math.abs(c - 2) > gone
    g.save()
    g.beginPath()
    g.rect(-0.25, -1.35, 2.5, 4.6)
    g.clip()
    const inks = [pal.orange, pal.green, pal.pink, pal.yellow]
    for (const [c, r, i] of [[0, 0, 0], [4, 0, 1], [0, 1, 0], [1, 1, 0], [3, 1, 3], [4, 1, 1]]) if (left(c)) block(g, pal, c * U, 2.5 + r * U + rise, inks[i])
    g.restore()
    // The piece it is standing on, and the one after, which is down before there is a ball in the way of it.
    const piece = (y: number, all = true) => { for (const [c, r] of [[1, 0], [2, 0], [3, 0], [2, 1]]) if (y + r * U > -1.4 && (all || left(c))) block(g, pal, c * U, y + r * U, pal.pink) }
    piece(0.5 + drop(t), false)
    if (t > 0.6) piece(0.5 - Math.max(0, Math.ceil((1.4 - t) / 0.2 - 1e-6)) * U)
  },
})

/** How long they stand between one step and the next: sixteen to a ball. */
const DRILL = 0.125
const MARCH = [INVADER, ['..X.....X..', 'X..X...X..X', 'X.XXXXXXX.X', 'XXX.XXX.XXX', 'XXXXXXXXXXX', '.XXXXXXXXX.', '..X.....X..', '.X.......X.']]
const BURST = ['.....X.....', '.X...X...X.', '..X.....X..', '...........', '.X.......X.', '...........', '..X.....X..', '.X...X...X.', '.....X.....']
const SHIELD = ['..XXXXXXX..', '.XXXXX.XXX.', 'XXXXXX..XXX', 'XXXXXXXXXXX', 'XXXX...XXX.', 'XXX.....XXX']

export const arcade: Realm = {
  id: 'arcade',
  school: 'Arcade cabinet, 1983, one credit left',
  names: [['World 1-1:', 'Bonus Stage:', 'Level 840:', 'Warp Zone:'], ['Ladder Climb', 'The Pipe Works', 'Coin Alley', 'No Continues', 'Conveyor Run', 'Insert Ball']],
  // Words are in `say` and what catches the light on a sprite is `glint`: one of these screens has no white to speak of.
  // What is yellow and on the wall itself is `gold`, which on that screen is the darkest it has.
  pals: [
    { ground: '#140b26', dark: '#0a0516', ink: '#0a0516', pink: '#e8388f', lit: '#ff9ad0', yellow: '#ffd23f', gold: '#ffd23f', green: '#38c45c', leaf: '#8df07c', white: '#f8f4ff', skin: '#ffb884', brick: '#2a1a4a', orange: '#f7862b', deep: '#38c45c', glow: '#f8f4ff', say: '#f8f4ff', glint: '#f8f4ff' },
    { ground: '#cadc9f', dark: '#0f380f', ink: '#0f380f', pink: '#306230', lit: '#8bac0f', yellow: '#8bac0f', gold: '#0f380f', green: '#306230', leaf: '#8bac0f', white: '#e6f2c4', skin: '#8bac0f', brick: '#b7cc86', orange: '#306230', deep: '#0f380f', glow: '#cadc9f', say: '#306230', glint: '#e6f2c4' },
    { ground: '#2b1233', dark: '#170820', ink: '#170820', pink: '#f7862b', lit: '#ffd08a', yellow: '#ffe45e', gold: '#ffe45e', green: '#d43d5c', leaf: '#ff8fa0', white: '#fff4e0', skin: '#ffcf9f', brick: '#48204f', orange: '#e8388f', deep: '#d43d5c', glow: '#ffe45e', say: '#fff4e0', glint: '#fff4e0' },
  ],
  ring: { fill: '#38c45c', ink: '#0a0516', lw: 0.05, shape: 'pixel' },
  ball: (g, b) => {
    // The light stays where it is, and one lighter dot goes round in eighths, as many frames as they had room for.
    const s = b.r / 0.2
    const a = (Math.round(b.spin / (Math.PI / 4)) * Math.PI) / 4
    frame(g, b.x, b.y, 0, () => {
      sprite(g, BALL_ROWS, { B: BLUE, W: '#c9d8ff', D: '#1a41c0' }, -0.2 * s, -0.2 * s, false, Q * s)
      g.fillStyle = '#6a8ff0'
      const x = Math.round((Math.cos(a) * 0.1) / Q) * Q * s
      const y = Math.round((Math.sin(a) * 0.1) / Q) * Q * s
      g.fillRect(x - Q * s, y - Q * s, Q * 2 * s + 0.008, Q * 2 * s + 0.008)
    })
  },
  ground(g, pal, rng) {
    rect(g, 0, 0, W, H, pal.ground)
    // Bricks far back.
    for (let y = 0; y < H * 4; y++) for (let x = -1; x < W * 2; x++) {
      if (rng.bool(0.3)) continue
      px(g, x * 0.5 + (y % 2) * 0.25, y * 0.25, 0.45, 0.2, pal.brick)
    }
  },
  track(g, pal, run) {
    // A maze's walls, and what there is to eat between them.
    const walls = [-0.375, 0.375].flatMap((d) => wall(run, d))
    const glow = [-0.425, -0.4, 0.4, 0.425].flatMap((d) => wall(run, d, true))
    const on = new Set(walls.map(String))
    fill(g, glow.filter((p) => !on.has(String(p))), pal.lit, 0.35)
    fill(g, walls, pal.pink)
    runMarks(run, 0.25, (x, y) => px(g, x - 0.025, y - 0.025, 0.05, 0.05, pal.gold))
    ends(run, (x, y, a) => {
      const [c, s] = [Math.round(Math.cos(a)), Math.round(Math.sin(a))]
      for (const d of [-0.4, 0.4]) px(g, x - s * d - c * 0.1 - 0.1, y + c * d - s * 0.1 - 0.1, 0.2, 0.2, pal.lit)
    })
  },
  kit: [
    ape,
    bricks,
    blocks,
    barrels,
    contraption({
      name: 'the ladder',
      weight: 1.5,
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5)
        p.to(0, 0.5 - n, 1.35)
        return { path: p, s: null }
      },
      draw(l) {
        const { g, pal, n } = l
        for (const x of [-0.35, 0.3]) px(g, x, 0.5 - n, 0.05, n, pal.gold)
        for (let y = 0.5 - n + 0.1; y < 0.5; y += 0.2) px(g, -0.3, y, 0.6, 0.05, pal.orange)
        g.save()
        g.beginPath()
        g.rect(-0.5, 0.45 - n, 1, n + 0.05)
        g.clip()
        l.near(0.3, 0.8, ([, y]) => {
          const top = snap(y + 0.1)
          sprite(g, HERO, { S: pal.skin, R: pal.pink, K: pal.dark }, -0.25, top)
          // A foot stays on its rung while he goes up by one, and then goes up two.
          const hip = top + 0.45
          for (const side of [-1, 1]) {
            const by = side < 0 ? 0 : 0.2
            const m = Math.ceil((hip + 0.15 + by) / 0.4 - 1e-6) * 0.4 - by
            const left = m - hip - 0.15
            const foot = snap(left < 0.2 ? m : m - (left - 0.2) * 2)
            const [x, knee] = [side < 0 ? -0.1 : 0.05, snap(Math.min(hip + 0.15, foot - 0.1))]
            // The shoe swings out only between rungs. Keep the bent knee one solid sprite.
            const shin = left > 0.21 && left < 0.39 ? x + side * Q : x
            g.beginPath()
            g.rect(x, hip - Q, Q, knee - hip + Q)
            g.rect(Math.min(x, shin), knee - Q, Q + Math.abs(shin - x), Q)
            g.rect(shin, knee, Q, foot - Q - knee)
            g.fillStyle = pal.pink
            g.fill()
            px(g, shin + (side < 0 ? -Q : 0), foot - Q, 0.1, Q, pal.gold)
          }
        })
        g.restore()
        // The hatches he comes in and goes out by.
        for (const y of [0.45 - n, 0.5]) px(g, -0.35, y, 0.7, 0.05, pal.lit)
      },
    }),
    contraption({
      name: 'the conveyor',
      on: ['RRR', 'RRRR'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        p.to(n - 0.5, 0, 1.45)
        return { path: p, s: null }
      },
      draw(l) {
        const { g, pal, n } = l
        // Arrows go along the belt, as fast as what is on it, and rivets come back underneath.
        const go = snap(((l.clock * l.T) / 2 * 1.45) % 0.5)
        px(g, -0.45, 0.2, n - 0.1, 0.25, pal.dark)
        px(g, -0.45, 0.2, n - 0.1, Q, pal.leaf)
        px(g, -0.45, 0.4, n - 0.1, Q, pal.green)
        g.save()
        g.beginPath()
        g.rect(-0.45, 0.2, n - 0.1, 0.3)
        g.clip()
        for (let x = -1 + go; x < n; x += 0.5) for (const [dx, dy] of [[0, 0], [0.05, 0.05], [0, 0.1]]) px(g, x + dx, 0.25 + dy, 0.1, Q, pal.yellow)
        for (let x = n + 0.5 - go; x > -1; x -= 0.25) px(g, x, 0.4, Q, Q, pal.dark)
        g.restore()
        for (const x of [-0.5, n - 0.65]) {
          px(g, x, 0.2, 0.15, 0.25, pal.orange)
          px(g, x + Q, 0.25 + (Math.floor(l.clock * 8) % 3) * Q, Q, Q, pal.dark)
        }
      },
    }),
    contraption<{ hit: number; ex: number; ey: number }>({
      name: 'the spring',
      weight: 1.5,
      on: ['RUR', 'RRUR', 'RURR'],
      clear: (on) => (on === 'RRUR' ? [[0, -1]] : []),
      make(_rng, on) {
        const [ex, ey] = exitOf(on)
        const x = on === 'RRUR' ? 0.8 : -0.05
        const p = new Path()
        p.to(x, 0.06)
        p.in(x, 0.15, 0.1)
        const hit = p.t
        p.in(x, 0.02, 0.07)
        p.hop(ex - 0.12, ey, 0.55 + (ex - x) * 0.16, 0.28)
        p.to(ex, ey)
        return { path: p, s: { hit, ex: x, ey } }
      },
      draw(l, s) {
        const { g, pal } = l
        const k = l.since(s.hit)
        const u = l.until(s.hit)
        const h = snap(u < 0.1 ? 0.05 + u : k < 0.07 ? 0.05 + (k / 0.07) * 0.13 : k < 0.14 ? 0.25 : k < 0.5 ? 0.2 : 0.15)
        // One pixel down to meet the pad. Leave its whole width free to travel.
        if (s.ex > 0) girder(g, pal, -0.5, 0.2, 0.6)
        const from = s.ex > 0 ? 0.1 : -0.5
        girder(g, pal, from, 0.25, s.ex - 0.25 - from)
        px(g, s.ex - 0.3, 0.4, Q, Q, pal.green)
        px(g, from, 0.45, s.ex + 0.25 - from, 0.05, pal.green)
        for (let i = 0; i < Math.round(h / Q); i++) px(g, s.ex + (i % 4 === 1 ? 0.1 : -0.15), 0.4 - i * Q, i % 2 ? 0.05 : 0.3, 0.05, pal.say)
        px(g, s.ex - 0.25, 0.4 - h, 0.5, 0.05, pal.orange)
      },
    }),
    contraption<{ on: number; steps: number }>({
      name: 'the march',
      weight: 1.8,
      on: ['RRR', 'RRRR'],
      clear: (on) => row(runOf(on), 1),
      make(_rng, on) {
        const n = runOf(on)
        const steps = (n - 1) * 5
        const p = new Path().to(-0.25, -0.02, 1.9)
        const at = p.t
        // They all go at once, and all stop at once.
        for (let i = 1; i <= steps; i++) p.wait(DRILL * 0.55).to(-0.25 + i * 0.2, -0.02, 0.2 / (DRILL * 0.45))
        p.to(n - 0.5, 0, 1.9)
        return { path: p, s: { on: at, steps } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        const k = l.since(s.on)
        const t = Math.floor(k / DRILL + 0.45)
        const all = Math.round(l.T / DRILL)
        const end = -0.25 + s.steps * 0.2
        const gun = snap(end - 0.05)
        // One in however many there is room for has a ball on its head, and does not look up.
        const many = Math.floor(all / 4)
        for (let j = 0; j < many; j++) {
          const late = Math.round((j * all) / many)
          // Whoever is down there gets one at the end of every row, a little late.
          const left = ((s.steps + 1 + late) % all) - k / DRILL - 0.45
          const f = left < 0 ? left + l.T / DRILL : left
          if (f < 2.6) px(g, gun, 0.54 + (f / 2.6) * 0.56, 0.05, 0.15, pal.say)
          const q = (((t - late) % all) + all) % all
          const x = -0.25 + q * 0.2
          if (q <= s.steps) sprite(g, MARCH[t % 2], { X: pal.leaf }, x - 0.275, 0.1)
          // It comes together out of dots, a step before it is wanted.
          else if (q >= all - 2) sprite(g, MARCH[t % 2].map((r, y) => [...r].map((c, i) => ((i + y) % 2 || (q === all - 2 && y % 2) ? '.' : c)).join('')), { X: pal.leaf }, -0.525, 0.1)
          else if (q === s.steps + 1) sprite(g, BURST, { X: pal.leaf }, end - 0.275, 0.08)
        }
        // From the last of them it goes on by itself.
        girder(g, pal, end + 0.3, 0.2, n - 0.8 - end)
        px(g, gun - 0.2, 1.35, 0.45, 0.1, pal.green)
        px(g, gun - 0.05, 1.25, 0.15, 0.1, pal.green)
        px(g, gun, 1.2, 0.05, 0.05, pal.green)
        px(g, -0.45, 1.44, n - 0.1, 0.05, pal.green)
        // What is left of what they were hiding behind.
        for (let i = 0; i < n - 1; i++) sprite(g, SHIELD, { X: pal.orange }, i * 0.95 - 0.24, 0.82)
      },
    }),
    contraption<{ up: number; far: number }>({
      name: 'the gobbler',
      weight: 1.6,
      on: ['RRR', 'RRRR'],
      leans: () => [[0, -1], [1, -1]],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path().to(0, 0)
        const up = p.t
        p.hop(1.12, 0, 0.64, 0.56).to(n - 0.5, 0)
        return { path: p, s: { up, far: Math.min(1.65, n - 0.85) } }
      },
      draw(l, s) {
        const { g, pal, n, T } = l
        girder(g, pal, -0.5, 0.2, n)
        // It misses, goes after it at the ball's own pace as far as it is let, and is back for the next, eating what the last one dropped.
        const k = l.since(s.up + 0.3)
        const [turn, back] = [0.34, 0.96 * T]
        const stop = turn + (s.far - 0.56) / 1.7
        const x = k < stop ? 0.56 + Math.max(0, k - turn) * 1.7 : s.far + (0.56 - s.far) * ramp01(k, stop, back)
        for (let i = 0; i < n * 4; i++) {
          const at = -0.4 + i * 0.25
          // Every ball lays them down again as it goes over.
          if (at > 0.4 && at < s.far - 0.1 && (k < (at < 1.12 ? at * 0.57 : 0.64 + (at - 1.12) / 1.7) - 0.3 || (k > stop && at > x))) continue
          px(g, at, 0.0, 0.05, 0.05, pal.gold)
        }
        const face = k < turn ? 'up' : k < stop ? 1 : -1
        const wide = k < turn ? 2 : Math.floor(l.clock * 9) % 3
        frame(g, snap(x), -0.02, face === 'up' ? -Math.PI / 2 : 0, () => sprite(g, GOB[wide], { Y: pal.yellow, K: pal.dark, O: pal.orange }, -0.2, -0.2, false, Q), face === -1 ? -1 : 1, 1)
        const step = Math.floor(l.clock * 8) % 2
        for (const d of [-0.1, 0.05]) px(g, x + d + (face === 'up' ? 0 : (d < 0 ? step : 1 - step) * Q), 0.15, 0.1, Q, pal.pink)
      },
    }),
    contraption<{ at: number }>({
      name: 'the saucer',
      weight: 1.3,
      on: ['UUU', 'UUUU'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, 0.5).to(0, 0.3)
        const at = p.t
        p.in(0, 0.7 - n, 0.62 * n, 'inout').to(0, 0.5 - n)
        return { path: p, s: { at } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        // The beam, a line at a time.
        const lit = l.since(s.at) < 0.62 * n + 0.1
        const top = 0.85 - n
        const wave = Math.floor(l.clock * 12)
        if (lit) for (let i = 0, y = top; y < 0.45; y += 0.1, i++) {
          const w = snap(0.2 + ((y - top) / (0.45 - top)) * 0.2)
          px(g, -w, y, w * 2, Q, (i + wave) % 4 ? pal.green : pal.leaf)
        }
      },
      over(l) {
        const { g, pal, n } = l
        const y = snap(0.42 - n + Math.sin(l.clock * Math.PI) * 0.03)
        sprite(g, SAUCER, { X: pal.pink, W: pal.say, L: pal.lit, K: pal.dark, Y: pal.yellow }, -0.45, y, false, Q)
      },
    }),
    contraption<{ at: number[]; x: number[] }>({
      name: 'coin blocks',
      on: ['RRR', 'RRRR'],
      weight: 1.2,
      tips: (on) => row(runOf(on), -1),
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path()
        const at: number[] = []
        const x: number[] = []
        for (let i = 0; i < n; i++) {
          p.in(i, 0, 0.24)
          p.in(i, -0.05, 0.05)
          at.push(p.t)
          x.push(i)
          p.in(i + 0.1, 0, 0.048)
          p.in(i + 0.5, 0, 0.192)
        }
        return { path: p, s: { at, x } }
      },
      draw(l, s) {
        const { g, pal, n } = l
        girder(g, pal, -0.5, 0.2, n)
        s.at.forEach((at, i) => {
          const k = l.since(at)
          const up = kick(k, 0.06, 0.2) * 0.1
          const x = s.x[i] - 0.15
          // Up out of the top of it, once over, and back in.
          if (k < 0.45) sprite(g, COIN[Math.floor(k * 14) % 3], { Y: pal.gold, W: pal.glint }, x + 0.05, -0.48 - up - Math.sin((k / 0.45) * Math.PI) * 0.24, false, Q * 0.7)
          px(g, x, -0.5 - up, 0.3, 0.25, k < 0.7 ? pal.orange : pal.yellow)
          px(g, x, -0.5 - up, 0.3, 0.05, pal.lit)
          if (k >= 0.7) letters(g, '?', x + 0.17, -0.45 - up, Q * 0.6, pal.dark, l.flip)
        })
      },
    }),
    contraption<{ at: number[]; b: [number, number][] }>({
      name: 'the blocks that come and go',
      weight: 1.8,
      on: ['RUR', 'RURR', 'RRUR', 'RRURR'],
      clear: (on) => (on.startsWith('RR') ? [[2, 0]] : [[1, 0]]),
      make(_rng, on) {
        const cx = on.startsWith('RR') ? 1 : 0
        const b: [number, number][] = [[cx - 0.2, 0], [cx + 0.45, -0.25], [cx - 0.05, -0.6], [cx + 0.45, -1]]
        const p = new Path().to(...b[0])
        const at = [p.t]
        for (let i = 1; i < b.length; i++) { p.wait(0.06).hop(...b[i], 0.25, 0.14); at.push(p.t) }
        p.to(...exitOf(on))
        return { path: p, s: { at, b } }
      },
      draw(l, s) {
        const { g, pal } = l
        const ex = l.at(1e9).x
        if (s.b[0][0] > 0.5) girder(g, pal, -0.5, 0.2, 0.9)
        // Each is there just as it is wanted, and not a moment longer.
        s.b.forEach(([x, y], i) => {
          const k = l.since(s.at[i])
          const u = l.until(s.at[i])
          const w = i === 3 ? 0.3 : 0.4
          if (i === 3) {
            if (ex - x < 0.2) return
            px(g, x - 0.05, y + 0.2, ex - x + 0.05, 0.15, pal.orange)
            px(g, x - 0.05, y + 0.2, ex - x + 0.05, Q, pal.yellow)
            return
          }
          const there = k < 0.34 || u < 0.16
          if (!there) {
            // Where one was, if you were counting.
            if (k < 0.5 && Math.floor(k * 24) % 2) px(g, x - w / 2, y + 0.2, w, 0.2, pal.brick)
            return
          }
          const new_ = u < 0.16 && u > 0.08
          px(g, x - w / 2, y + 0.2, w, 0.2, new_ ? pal.white : [pal.green, pal.pink, pal.orange][i])
          if (new_) return
          px(g, x - w / 2, y + 0.2, w, Q, [pal.leaf, pal.lit, pal.yellow][i])
          px(g, x - w / 2, y + 0.35, w, Q, pal.dark)
          px(g, x - 0.05, y + 0.25, 0.1, 0.1, pal.dark)
          px(g, x - 0.05, y + 0.25, Q, Q, pal.white)
        })
      },
    }),
    contraption<{ into: number; out: number; h: number }>({
      name: 'the warp pipe',
      weight: 1.3,
      on: ['RDR', 'RDDR', 'RDRR'],
      leans: (on) => (on === 'RDRR' ? [[2, 1]] : []),
      make(_rng, on) {
        const h = on === 'RDDR' ? 2 : 1
        const p = new Path()
        p.hop(0, -0.08, 0.3, 0.2)
        p.in(0, 0.22, 0.12)
        const into = p.t
        p.hide(0.1, h, 0.35 + h * 0.12)
        const out = p.t
        p.to(on.endsWith('RR') ? 1.5 : 0.5, h, 2.2)
        return { path: p, s: { into, out, h } }
      },
      draw(l, s) {
        const ex = l.at(1e9).x
        girder(l.g, l.pal, -0.5, 0.2, 0.1)
        girder(l.g, l.pal, 0.4, s.h + 0.2, ex - 0.4)
      },
      over(l, s) {
        const { g, pal } = l
        const b = snap(kick(l.since(s.into), 0.06, 0.2) * 0.06)
        const o = snap(kick(l.since(s.out), 0.06, 0.2) * 0.06)
        const { h } = s
        // Down, round the bend, and out at the side. All of its edge first, and then all of it.
        for (const [e, ink] of [[Q, pal.dark], [0, pal.green]] as const) {
          px(g, -0.25 - e, 0.3, 0.5 + e * 2, h - 0.05 + e, ink)
          px(g, -0.2 - e, h + 0.2, 0.45, 0.1 + e, ink)
          px(g, 0, h - 0.25 - e, 0.3, 0.5 + e * 2, ink)
        }
        px(g, -0.25, h + 0.2, Q, Q, pal.dark)
        for (const [x, w] of [[-0.2, 0.05], [-0.1, 0.05]]) px(g, x, 0.4 + b, w, h - 0.3 - b, pal.leaf)
        px(g, 0.15, 0.4 + b, Q, h - 0.7 - b, pal.dark)
        for (const [x, y, w, k] of [[-0.35 - b / 2, 0.1 + b, 0.7 + b, 0.25]]) {
          px(g, x - Q, y - Q, w + Q * 2, k + Q * 2, pal.dark)
          px(g, x, y, w, k, pal.green)
          px(g, x + Q, y, 0.1, k, pal.leaf)
          px(g, x + w - 0.1, y, Q, k, pal.dark)
        }
        px(g, 0.2 + o - Q, h - 0.35 - Q, 0.2 + Q * 2, 0.7 + Q * 2, pal.dark)
        px(g, 0.2 + o, h - 0.35, 0.2, 0.7, pal.green)
        px(g, 0.2 + o, h - 0.3, 0.2, 0.1, pal.leaf)
        px(g, 0.2 + o, h + 0.25, 0.2, Q, pal.dark)
      },
    }),
    contraption<{ at: number[] }>({
      name: 'crumbling blocks',
      on: ['DDD', 'DDDD'],
      make(_rng, on) {
        const n = runOf(on)
        const p = new Path(0, -0.5)
        const at: number[] = []
        for (let i = 0; i < n; i++) {
          if (i) p.in(0, i, 0.32, 'in')
          else p.fall(0, 0)
          p.wait(0.14)
          at.push(p.t)
        }
        p.ramp(0, n - 0.5, 0, 2.6)
        return { path: p, s: { at } }
      },
      draw(l, s) {
        const { g, pal } = l
        s.at.forEach((at, i) => {
          const k = l.since(at)
          const y = i + 0.2
          if (k > 0.75) {
            // Back, blinking.
            if (k < 1.1 && Math.floor(k * 16) % 2) return
            for (let b = 0; b < 4; b++) {
              px(g, -0.4 + b * 0.2, y, 0.15, 0.15, i % 2 ? pal.orange : pal.pink)
              px(g, -0.4 + b * 0.2, y, 0.15, 0.05, pal.lit)
            }
          } else for (let b = 0; b < 4; b++) {
            const f = k * (1 + (b % 2) * 0.4)
            if (f < 0.6) px(g, -0.4 + b * 0.2 + (b - 1.5) * f * 0.25, y + f * f * 1.6, 0.1, 0.1, i % 2 ? pal.orange : pal.pink)
          }
        })
      },
    }),
  ],
  props: [
    {
      w: 3, h: 1, max: 1,
      draw(g, pal, rng) {
        letters(g, 'LOOP', 0.86, 0.25, 0.085, pal.pink)
        letters(g, String(rng.int(100, 999)), 2.2, 0.25, 0.085, pal.say)
      },
    },
    { w: 3, h: 1, max: 1, draw() {}, live(g, pal, clock) { if (clock % 1 < 0.62) letters(g, 'INSERT BALL', 1.5, 0.32, 0.058, pal.gold) } },
    {
      w: 3, h: 2, max: 1,
      draw(g, pal, rng) {
        letters(g, 'HI SCORE', 1.6, 0.25, 0.062, pal.say)
        for (const [i, who] of ['ALB', 'SIS', 'YOU'].entries()) {
          letters(g, who, 0.8, 0.8 + i * 0.36, 0.045, [pal.gold, pal.pink, pal.leaf][i])
          letters(g, String(rng.int(1, 9) * 10 ** (5 - i)).padStart(6), 2.1, 0.8 + i * 0.36, 0.045, [pal.gold, pal.pink, pal.leaf][i])
        }
      },
    },
    {
      w: 2, h: 2, max: 1,
      draw() {},
      live(g, pal, clock) {
        // Down the wall they come, and never get here.
        const n = Math.floor(clock * 2) % 8
        const dx = (n < 4 ? n : 8 - n) * 0.05 - 0.1
        for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) sprite(g, INVADER, { X: [pal.leaf, pal.pink, pal.gold][j] }, 0.14 + i * 0.6 + dx, 0.3 + j * 0.5 + (n % 2) * 0.05, n % 2 === 1, 0.045)
      },
    },
    {
      w: 1, h: 1, max: 2,
      draw() {},
      live(g, pal, clock, rng) {
        const ink = rng.pick([pal.pink, pal.orange, pal.green])
        const a = clock * 0.9 + rng.next() * 6
        sprite(g, GHOST, { X: ink, W: pal.white, K: pal.dark }, 0.2 + Math.sin(a) * 0.16, 0.2 + Math.sin(clock * 2 + rng.next() * 6) * 0.06, Math.cos(a) < 0, 0.06)
      },
    },
    { w: 1, h: 1, max: 1, draw: (g, pal) => sprite(g, HEART, { X: pal.pink, W: pal.white }, 0.25, 0.3, false, 0.07) },
    { w: 2, h: 1, max: 1, draw() {}, live(g, pal, clock) { for (let i = 0; i < 4; i++) sprite(g, COIN[[0, 1, 2, 1][Math.floor(clock * 7 + i) % 4]], { Y: pal.gold, W: pal.glint }, 0.12 + i * 0.46, 0.34, false, 0.055) } },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal) {
        px(g, 0.4, 1.3, 0.2, 0.7, pal.orange)
        for (const [x, y, w] of [[0.1, 0.9, 0.8], [0.2, 0.6, 0.6], [0.3, 0.3, 0.4]] as const) { px(g, x, y, w, 0.4, pal.green); px(g, x, y, w, 0.1, pal.leaf) }
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw() {},
      live(g, pal, clock, rng) {
        // Somebody has to.
        const o = rng.next() * 8
        const x = 0.27 + Math.sin(clock * 0.8 + o) * 0.2
        for (let i = 0; i < 3; i++) { const f = ((clock * 0.9 + o + i / 3) % 1); if (f > 0.04) px(g, x + 0.2, 1.36 - f * 1.3, 0.05, 0.15, i % 2 ? pal.gold : pal.lit) }
        sprite(g, ['....W....', '....W....', '...WWW...', '.P.WGW.P.', '.P.WGW.P.', 'WP.WWW.PW', 'WWWWWWWWW', 'WWPWWWPWW', 'W..W.W..W'], { W: pal.say, P: pal.pink, G: pal.leaf }, x, 1.4)
        if (Math.floor(clock * 12) % 2) { px(g, x + 0.15, 1.85, 0.05, 0.1, pal.orange); px(g, x + 0.25, 1.85, 0.05, 0.1, pal.orange) }
      },
    },
    {
      w: 2, h: 1, max: 1,
      draw: (g, pal) => sprite(g, ['.......WWWW........', '.....WWWWWWWW......', '....WWWWWWWWWW.WW..', '..WWWWWWWWWWWWWWWW.', '.WWWWWWWWWWWWWWWWWW', 'WWWWWWWWWWWWWWWWWWW', 'WLLWWWWLLLWWWWWLLLW', '.LLLLLLLLLLLLLLLLL.'], { W: pal.white, L: pal.lit }, 0.1, 0.16, false, 0.095),
    },
    {
      w: 2, h: 2, max: 1,
      draw(g, pal) {
        // The castle. She is in another one.
        for (const [x, w, y] of [[0.1, 0.5, 0.7], [1.4, 0.5, 0.7], [0.6, 0.8, 1.1]] as const) {
          px(g, x, y, w, 1.9 - y, pal.green)
          if (w < 0.6) for (const i of [0, 0.4]) px(g, x + i, y - 0.1, 0.1, 0.1, pal.green)
          for (let j = 0; j < (1.9 - y) / 0.1 - 1; j++) for (let i = (j % 2) + (w < 0.6 ? 0 : 1); i < w / 0.1; i += 4) px(g, x + i * 0.1, y + 0.1 + j * 0.1, 0.1, 0.05, pal.leaf)
        }
        px(g, 0.7, 0.4, 0.6, 0.7, pal.green)
        for (let i = 0; i < 3; i++) px(g, 0.7 + i * 0.25, 0.3, 0.1, 0.1, pal.green)
        px(g, 0.95, 0.6, 0.1, 0.25, pal.dark)
        for (const x of [0.3, 1.6]) px(g, x, 0.95, 0.1, 0.25, pal.yellow)
        px(g, 0.85, 1.4, 0.3, 0.5, pal.dark)
        px(g, 0.9, 1.35, 0.2, 0.05, pal.dark)
      },
      live(g, pal, clock) {
        px(g, 1, 0.05, 0.05, 0.3, pal.say)
        const n = Math.floor(clock * 4) % 2
        for (let i = 0; i < 5; i++) px(g, 1.05 + i * 0.05, 0.05 + ((i + n) % 2) * 0.05, 0.05, 0.15, pal.pink)
      },
    },
    {
      w: 2, h: 2, max: 1,
      draw(g, pal) {
        px(g, 0.1, 0.1, 1.8, 1.8, pal.dark)
        px(g, 0.15, 0.15, 1.7, 0.7, pal.pink)
        for (let i = 0; i < 6; i++) px(g, 0.75 - [0, 0.1, 0.15, 0.2, 0.2, 0.2][i], 0.35 + i * 0.05, 0.5 + 2 * [0, 0.1, 0.15, 0.2, 0.2, 0.2][i], 0.05, pal.yellow)
        for (const y of [0.5, 0.6]) px(g, 0.5, y, 1.0, 0.03, pal.pink)
        px(g, 0.15, 0.7, 1.7, 0.15, pal.brick)
        for (let i = 0; i < 9; i++) px(g, 0.15 + i * 0.2, 0.65 - ((i + 1) % 3) * 0.05, 0.1, 0.1 + ((i + 1) % 3) * 0.05, pal.brick)
      },
      live(g, pal, clock) {
        // Sixty miles to somewhere, and it always will be.
        const rows = Array.from({ length: 20 }, (_, j) => {
          const z = (j + 0.5) / 20
          return { z, y: 0.85 + j * Q, h: Q + (j < 19 ? 0.008 : 0), x: snap(1 - 0.06 - z * 0.65), odd: Math.floor(3 / (z + 0.12) + clock * 5) % 2 }
        })
        for (const { y, h, x, odd } of rows) {
          rect(g, 0.15, snap(y), 1.7, h, odd ? pal.green : pal.leaf)
          rect(g, x - Q, snap(y), 2 - (x - Q) * 2, h, odd ? pal.pink : pal.white)
        }
        // The road all at once, or there would be a hairline of the kerb between one row of it and the next.
        g.fillStyle = pal.brick
        g.beginPath()
        for (const { y, h, x } of rows) g.rect(x, snap(y), 2 - x * 2, h)
        g.fill()
        for (const { z, y, odd } of rows) if (odd && y < 1.375) px(g, 1 - 0.025 - z * 0.02, y, 0.05 + z * 0.05, 0.05, pal.white)
        const car = ['..WWWWWWW..', '.WWLLLLLWW.', 'OOOOOOOOOOO', 'OYOOOOOOOYO', 'OOOWWWWWOOO', 'KK.......KK']
        const at = 0.72 + Math.sin(clock * 0.9) * 0.18
        for (const [dx, dy] of [[-Q, 0], [Q, 0], [0, -Q]]) sprite(g, car, { W: pal.ink, L: pal.ink, O: pal.ink, Y: pal.ink, K: pal.ink }, snap(at) + dx, 1.5 + dy)
        sprite(g, car, { W: pal.white, L: pal.lit, O: pal.orange, Y: pal.yellow, K: pal.ink }, at, 1.5)
      },
    },
    {
      w: 1, h: 2, max: 1,
      draw(g, pal) {
        px(g, 0.15, 0.55, 0.7, 1.35, pal.lit)
        px(g, 0.2, 0.6, 0.6, 1.3, pal.brick)
        px(g, 0.25, 0.65, 0.5, 1.25, pal.dark)
        for (let i = 0; i < 3; i++) px(g, 0.3, 0.75 + i * 0.4, 0.4, 0.3, pal.brick)
        px(g, 0.65, 1.25, 0.05, 0.1, pal.yellow)
      },
      live(g, pal, clock) { px(g, 0.15, 0.1, 0.7, 0.35, pal.green); letters(g, 'EXIT', 0.5, 0.15, 0.04, Math.floor(clock * 1.5) % 4 ? pal.white : pal.leaf) },
    },
    {
      w: 1, h: 1, max: 1,
      draw() {},
      live(g, pal, clock, rng) {
        // It is not really an enemy. It just lives here.
        const n = Math.floor(clock * 3 + rng.next() * 4) % 2
        const a = clock * 0.4 + rng.next() * 6
        sprite(g, n ? ['...GGGG...', '..GLLGGG..', '.GLGGGGGG.', '.GWKGGWKG.', 'GGWKGGWKGG', 'GGGGGGGGGG', 'GGGGGGGGGG'] : ['..........', '...GGGG...', '..GLLGGGG.', '.GWKGGWKGG', 'GGWKGGWKGG', 'GGGGGGGGGG', 'GGGGGGGGGG'], { G: pal.green, L: pal.leaf, W: pal.white, K: pal.dark }, 0.24 + Math.sin(a) * 0.16, 0.5, Math.cos(a) < 0)
        px(g, 0.05, 0.85, 0.9, 0.05, pal.lit)
      },
    },
    {
      w: 1, h: 1, max: 1,
      draw: (g, pal) => sprite(g, ['.YYYYYYYYY.', 'YOOOOOOOOOY', 'YOOOOOOOOOY', 'YYYYYYYYYYY', 'YDDDYWYDDDY', 'YDDDYYYDDDY', 'YDDDDDDDDDY', 'YDDDDDDDDDY', 'YYYYYYYYYYY'], { Y: pal.gold, O: pal.orange, D: pal.brick, W: pal.white }, 0.17, 0.24, false, 0.06),
    },
  ],
}
