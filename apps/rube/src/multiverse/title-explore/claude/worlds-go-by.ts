import { clamp, lerp } from '../../../../../../src/core/ease'
import { makeRng } from '../../../../../../src/core/rng'
import { H, W, type RealmId } from '../../atlas'
import { BALL, TAU, V, ctxOf, disc, line, makeCanvas, oval, rect, smooth, type G, type Pal, type Pt, type Rng, type Run } from '../../kit'
import { REALMS } from '../../realms'
import { hoop, type Camera } from '../../stage'
import { BONES, HANDS, ink, walk } from '../../title'
import { NAME } from './type'
import type { Opening } from './wall'

/**
 * The worlds go by. The ball stays where it is and rolls, and one world after another goes by behind it, each in its own
 * hand to the last line of it: ground, track, ring, ball, and the name. The name does not move either. It is only
 * written over again by whatever is behind it now, a letter at a time, as the seam comes through. The last world to
 * come by is not a picture of one. It is the wall, which has nothing written on it.
 */

/** What goes by, and how many cells of it. The first is a whole screen, for the name to be read on. */
const BY: [RealmId, number][] = [['workshop', 0], ['cave', 3.1], ['blueprint', 2.7], ['candy', 2.55], ['arcade', 2.6], ['film', 2.6], ['gogh', 2.9]]
/** The way onto the wall: a door in the west side of the harbour, which has a whale in it. */
const [I, J, SIDE] = [4, 3, 2]
/** The row its door is in, and so the row the ball is on all along. */
const ROW = 5

/** Seconds: when it is under way, when it is going as fast as it will, when it begins to slow, and when it is through the last door. */
const [SET, FAST, SLOW, DOOR] = [0.7, 2.2, 4.4, 5.5]
const OVER = DOOR + 1.6

/** Hands for a name with no panel of its own to be written on. */
const WRITES: Partial<Record<RealmId, (g: G, b: Pt[][], p: Pal, rng: Rng) => void>> = {
  // Pipe, with a brass collar on every open end of it.
  workshop(g, b, p) {
    const legs = b.flatMap((s) => s.slice(1).map((q, i) => [s[i], q] as const))
    const open: [Pt, Pt][] = []
    const shut: Pt[] = []
    for (const s of b) for (const [e, f] of [[s[0], s[1]], [s[s.length - 1], s[s.length - 2]]]) {
      if (legs.some(([u, v]) => !(u === e && v === f) && !(u === f && v === e) && apart(u, v, e) < 0.03)) shut.push(e)
      else open.push([e, f])
    }
    for (const [c, lw] of [[p.ink, 0.235], [PIPE, 0.165]] as const) {
      ink(g, b, c, lw, 'round', 'butt')
      for (const [x, y] of shut) {
        disc(g, x, y, lw / 2)
        g.fillStyle = c
        g.fill()
      }
    }
    for (const [e, f] of open) {
      g.save()
      g.translate(e[0], e[1])
      g.rotate(Math.atan2(f[1] - e[1], f[0] - e[0]))
      rect(g, -0.035, -0.15, 0.07, 0.3, BRASS, p.ink, 0.032)
      g.restore()
    }
  },
  // Set out, not filled in: its middle line run on past its ends, and a mark at every point it turns on.
  blueprint(g, b, p) {
    ink(g, b, p.ink, 0.2, 'miter', 'square')
    ink(g, b, p.ground, 0.172, 'miter', 'square')
    g.save()
    g.setLineDash([0.07, 0.03, 0.015, 0.03])
    ink(g, b, p.b, 0.012, 'miter', 'butt')
    g.restore()
    for (const s of b) for (const e of [s[0], s[s.length - 1]]) {
      disc(g, e[0], e[1], 0.028)
      g.strokeStyle = p.a
      g.lineWidth = 0.013
      g.stroke()
      line(g, p.a, 0.01, [e[0] - 0.055, e[1]], [e[0] + 0.055, e[1]])
      line(g, p.a, 0.01, [e[0], e[1] - 0.055], [e[0], e[1] + 0.055])
    }
  },
  candy(g, b, p) {
    ink(g, b, p.ink, 0.25)
    ink(g, b, p.pale, 0.195)
    g.lineCap = 'butt'
    walk(b, 0.1, (x, y, a) => {
      const [c, s] = [Math.cos(a), Math.sin(a)]
      line(g, p.a, 0.045, [x - c * 0.045 - s * 0.0975, y - s * 0.045 + c * 0.0975], [x + c * 0.045 + s * 0.0975, y + s * 0.045 - c * 0.0975])
    })
  },
  film(g, b, p) {
    ink(g, b, p.ink, 0.27, 'miter', 'square')
    walk(b, 0.062, (x, y, a) => {
      for (const s of [-1, 1]) {
        g.save()
        g.translate(x - Math.sin(a) * 0.1 * s, y + Math.cos(a) * 0.1 * s)
        g.rotate(a)
        rect(g, -0.014, -0.016, 0.028, 0.032, p.pale)
        g.restore()
      }
    })
  },
  gogh(g, b, p, rng) {
    g.lineCap = 'round'
    ink(g, b, p.dark, 0.25)
    for (let i = 0; i < 4; i++) walk(b, 0.03, (x, y, a) => { const o = rng.range(-0.08, 0.08); line(g, rng.pick([p.yellow, p.lemon, p.orange, p.yellow]), 0.04, [x - Math.sin(a) * o, y + Math.cos(a) * o], [x - Math.sin(a) * o + Math.cos(a) * 0.09, y + Math.cos(a) * o + Math.sin(a) * 0.09]) })
  },
}
const PIPE = '#fffaf0'
const BRASS = '#d9a441'
/** How far a point is from a line between two others. */
function apart(a: Pt, b: Pt, p: Pt): number {
  const [x, y] = [b[0] - a[0], b[1] - a[1]]
  const f = clamp(((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))
  return Math.hypot(p[0] - a[0] - x * f, p[1] - a[1] - y * f)
}

export const worldsGoBy: Opening = {
  id: 'worlds-go-by',
  name: 'The worlds go by',
  says: 'One ball rolls through world after world, and each writes the name over again in its own hand.',
  over: OVER,
  card: 3,
  make(wall, size) {
    const { w, h } = size
    const k = Math.max(Math.min(w, h) / 3.6, h / H)
    const down = h / k > 5 ? ((ROW + 0.5) / H) * h : h * 0.75
    const stand = w * (w < h ? 0.3 : 0.32)

    // How far it has gone, in cells, and how fast the clock is run to do it.
    const pace = (s: number) => lerp(1, 2.9, smooth(clamp((s - SET) / (FAST - SET))) * (1 - smooth(clamp((s - SLOW) / (OVER - SLOW)))))
    const STEP = 1 / 240
    const ran = [0]
    for (let n = 1; n <= OVER / STEP + 2; n++) ran.push(ran[n - 1] + STEP * pace((n - 0.5) * STEP))
    const run = (s: number) => { if (s >= OVER) return ran[Math.round(OVER / STEP)] + s - OVER; const f = Math.max(0, s) / STEP; const n = Math.floor(f); return lerp(ran[n], ran[n + 1], f - n) }
    const { rider, at } = wall.comer(I, J, SIDE, 3)
    const rate = wall.stage.make(I, J).tracks[rider.track].rate
    const clock = (s: number) => at + run(s) - run(DOOR)
    /** Cells to the last door: less than none once it is through. */
    const togo = (s: number) => (run(DOOR) - run(s)) * V * rate

    // The worlds, from the last door back; the first takes whatever is left.
    const seams = [0]
    for (let n = BY.length - 1; n > 0; n--) seams.unshift(seams[0] - BY[n][1])
    const start = -togo(0) - stand / k - 0.5
    seams.unshift(start)
    const scale = Math.min(2, devicePixelRatio || 1)

    // The name, in letters as wide as each needs.
    const rows = w < h ? ['BLUE', 'BALL', 'MULTI', 'VERSE'] : [...NAME]
    const [THICK, GAP, LEAD] = [0.22, 0.09, 0.98]
    let widest = 0
    const lettered = rows.map((text, r) => {
      let x = 0
      const out: Pt[][][] = []
      for (const [n, c] of [...text].entries()) {
        if (c === ' ') { x += 0.34; continue }
        // A T can stand over the foot of an L.
        if (c === 'T' && text[n - 1] === 'L') x -= 0.13
        const xs = BONES[c].flat().map((p) => p[0])
        const lo = Math.min(...xs)
        out.push(BONES[c].map((s) => s.map(([px, py]): Pt => [px - lo + x + THICK / 2, py + r * LEAD])))
        x += Math.max(...xs) - lo + THICK + GAP
      }
      widest = Math.max(widest, x - GAP)
      return { out, w: x - GAP }
    })
    const unit = (w * (w < h ? 0.8 : 0.82)) / widest
    const bones = lettered.flatMap((l) => l.out.map((c) => c.map((s) => s.map(([x, y]): Pt => [x + (w < h ? 0 : (widest - l.w) / 2), y]))))
    const high = (0.64 + THICK + LEAD * (rows.length - 1)) * unit
    const name = { x: (w - widest * unit) / 2, y: (down - 0.62 * k - high) * 0.52 - (0.18 - THICK / 2) * unit }

    const sheet = (cw: number, ch: number, fn: (g: G) => void) => {
      const c = makeCanvas(cw * scale, ch * scale)
      const g = ctxOf(c)
      g.scale(scale, scale)
      g.lineCap = g.lineJoin = 'round'
      fn(g)
      return c as CanvasImageSource
    }
    const top = ROW + 0.5 - down / k
    const worlds = BY.map(([id], n) => {
      const cells = seams[n + 1] - seams[n]
      const realm = REALMS[id]
      const pal = realm.pals[0]
      const track: Run = { cells: Array.from({ length: Math.ceil(cells) }, (_, x) => ({ x, y: ROW, in: 0, out: 0 })), head: 'door', tail: 'door' }
      const ground = sheet(cells * k, h, (g) => {
        g.scale(k, k)
        g.translate(0, -top)
        // A ground is a universe wide. The first of these may want to be more.
        for (let x = 0; x < cells; x += W) {
          g.save()
          g.translate(x, 0)
          g.beginPath()
          g.rect(0, 0, W, H)
          g.clip()
          realm.ground(g, pal, makeRng(`title:${id}`), { free: (_x, y) => y < ROW - 1, runs: [track], scale: k * scale })
          g.restore()
        }
        g.translate(0.5, 0.5)
        realm.track(g, pal, track, makeRng(`title:${id}:track`))
      })
      const written = sheet(w, h, (g) => {
        g.translate(name.x, name.y)
        g.scale(unit, unit)
        const write = WRITES[id] ?? HANDS[id]!
        const rng = makeRng(`title:${id}:name`)
        for (const b of bones) {
          g.save()
          // Flat at the point of an A, not a spike.
          g.miterLimit = 2.2
          write(g, b, pal, rng)
          g.restore()
        }
      })
      return { id, realm, pal, ground, written, from: seams[n], to: seams[n + 1] }
    })

    const camera = (s: number) => {
      if (s >= DOOR) return wall.chase(rider, clock(s), { dx: stand - w / 2, dy: down - h / 2, k }, (s - DOOR - 0.45) / (OVER + 0.4 - DOOR - 0.45), size)
      return { x: I * W + (w / 2 - stand) / k - togo(s), y: J * H + ROW + 0.5 - (down - h / 2) / k, k }
    }
    /** Where the last seam is on the screen, and when it comes on at the right and has gone off at the left. */
    const seam = (cam: Camera) => w / 2 + (I * W - cam.x) * cam.k
    let gone = DOOR
    while (gone < OVER && seam(camera(gone)) + 0.35 * camera(gone).k > 0) gone += 1 / 60
    let comes = DOOR
    while (seam(camera(comes)) < w) comes -= 1 / 60
    return {
      hidden: comes,
      warm: [DOOR - 0.6, DOOR, DOOR + 0.5, OVER].map((s) => ({ cam: camera(s), t: clock(s) })),
      draw(g, s) {
        const cam = camera(s)
        const zero = seam(cam)
        if (zero < w) wall.show(cam, clock(s))
        if (s >= gone) return
        // It rolls in to where it is going to be, and from then on it is the ground that moves.
        const lag = (stand / k + BALL * 1.5) * (1 - clamp(s / 1.5)) ** 2
        const spin = (-togo(s) - lag) / BALL
        const x = stand - lag * k
        for (const [n, o] of worlds.entries()) {
          const l = zero + o.from * cam.k
          const r = zero + o.to * cam.k
          if (r < 0 || l > w) continue
          g.save()
          g.beginPath()
          g.rect(l, 0, r - l, h)
          g.clip()
          // The camera is off after the ball before the last of these has gone, so it is drawn from where that is.
          const y = h / 2 + (J * H + ROW + 0.5 - cam.y) * cam.k
          g.drawImage(o.ground, l, y - down * (cam.k / k), (o.to - o.from) * cam.k, h * (cam.k / k))
          if (cam.k === k) g.drawImage(o.written, 0, 0, w, h)
          for (const [at, into] of [[l, worlds[n - 1]?.pal], [r, worlds[n + 1]?.pal ?? wall.stage.make(I, J).pal]] as const) if (into) {
            g.save()
            g.translate(at, y)
            g.scale(cam.k, cam.k)
            ring(g, o.realm.ring, into, clock(s))
            g.restore()
          }
          g.translate(x, y)
          g.scale(k, k)
          if (s < DOOR) o.realm.ball(g, { x: 0, y: 0, r: BALL, spin, stretch: 1, angle: 0 }, o.pal)
          g.restore()
        }
      },
    }
  },
}

/** A door, as the wall has them: this side's ring, and the colour of the place beyond going round in it. */
function ring(g: G, own: Parameters<typeof hoop>[1], into: Pal, t: number): void {
  hoop(g, own, 0.31, 0.56, 0.2, 0.45)
  oval(g, 0, 0, 0.2, 0.45)
  g.fillStyle = into.deep ?? into.ink
  g.fill()
  g.strokeStyle = into.glow ?? into.ground
  g.lineWidth = 0.03
  g.beginPath()
  for (let a = 0; a < 3; a++) for (let n = 0; n <= 12; n++) {
    const f = n / 12
    const th = t * 1.3 + (a / 3) * TAU + f * 3.4
    const r = 0.93 - f * 0.8
    n ? g.lineTo(Math.cos(th) * 0.2 * r, Math.sin(th) * 0.45 * r) : g.moveTo(Math.cos(th) * 0.2 * r, Math.sin(th) * 0.45 * r)
  }
  g.globalAlpha *= 0.75
  g.stroke()
}
