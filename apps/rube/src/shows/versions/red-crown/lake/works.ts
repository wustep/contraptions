import { type Brush, brass, bronze, gold, ink, jade, light, linen, pine, red, shade, silk } from './brush'
import { water } from './landscape'
import { R, TAU, comb, ease, gateAngle, pendulum, pitchSpeed, polar, ring, rod, unpin, wheelAngle, wheels, type Point, type Wheel } from './motion'
import { score } from './score'

export function pearl(b: Brush, p: Point) {
  b.group(p.x, p.y, 0, () => {
    b.dot('#A32421', 0, 0, R)
    b.dot(red, 0, -1.5, R - 1.5)
    b.arc('#FF8753', 1.7, 0, -0.5, R - 2.5, 3.49, 5.32)
    b.dot('#FFE4A1', -6.3, -8.4, 2.6, 2.05)
  })
}

export function pier(b: Brush, x: number, y: number, width: number, bottom = water) {
  const w = width / 2
  b.path(ink, [x - w, y, x + w, y, x + w + 2, bottom, x - w - 2, bottom])
  b.rect(pine, x - w, y, 0.54 * w, bottom - y)
  b.rect(shade, x + w * 0.55, y, w * 0.45, bottom - y)
  for (const top of [y, bottom - 21]) {
    b.rect(shade, x - w - 3, top, width + 6, 13)
    b.rect(brass, x - w - 3, top, width + 6, 4.5)
    b.rect(gold, x - w, top, w * 0.6, 4.5)
  }
  if (bottom !== water) return
  b.wash(0.55, () => {
    b.dot(ink, x, bottom, width * 1.45, 2.8)
    for (let i = 1; i <= 13; i++) b.rect(pine, x - w + 5 * Math.sin(i * i), bottom + i ** 1.66, width + 5, 2 + i * 0.25)
  })
  b.dot(linen, x - w * 1.6, bottom + 3, w * 1.89, 0.79)
}

function gate(b: Brush, t: number) {
  for (const dir of [-1, 1]) {
    pier(b, dir * 381, -33, 23, dir === 1 ? 248 : water)
    b.line(ink, 13, dir * 381, 85, dir * 284, -2)
    b.line(brass, 2, dir * 380, 74, dir * 302, 5)
    b.rect(bronze, dir * 381 - 16, -47, 32, 13)
    b.dot(gold, dir * 381, -51, 6)
  }
  b.shape(ink, 'M-447 -28 Q-402 -17 -307 -17 H307 Q402 -17 447 -28 L437 -10 Q404 7 310 7 H-310 Q-404 7 -437 -10 Z')
  b.line(brass, 2, -396, -3, 396, -3)
  const hinge = 0.47
  const rack = (from: number, to: number) => {
    b.arc(ink, 12, 0, 0, 448, Math.PI / 2 - to, Math.PI / 2 - from)
    b.arc(brass, 3, 0, 0, 442, Math.PI / 2 - to, Math.PI / 2 - from)
    b.arc(jade, 1.8, 0, 0, 459, Math.PI / 2 - to, Math.PI / 2 - from)
    for (const reed of comb) {
      if (reed.a < from || reed.a > to) continue
      const flex = reed.taps.reduce((a, v) => a + ring(t - v.t, v.speed * 3.6, 36, 4.9), 0)
      const length = 94 * 2 ** ((69 - reed.pitch) / 24)
      b.group(0, 0, -reed.a, () => {
        b.line(ink, 8, 0, 448, 0, 350 + length * 0.36)
        b.group(0, 448, flex, () => {
          const run = 350 + length - 448
          b.path(brass, [-4, -100, 4, -100, 9, run, 0, run + 12, -9, run], bronze, 2)
          b.path(gold, [-3, -99, 0, -99, 0, run + 9, -7, run])
          b.dot(light, 0, -96, 5)
          b.line(bronze, 1.5, 0, -84, 0, run - 9)
        })
        b.pin(0, 448, 8.5)
      })
    }
  }
  rack(-1.01, hinge)
  const joint = polar({ x: 0, y: 0 }, 448, Math.PI / 2 - hinge)
  b.group(joint.x, joint.y, gateAngle(t), () => {
    b.g.translate(-joint.x, -joint.y)
    rack(hinge, 1.01)
  })
  b.pin(joint.x, joint.y, 12)
  const bob = pendulum(t)
  b.group(0, 0, -Math.atan2(bob.x, bob.y), () => {
    b.path(ink, [-13, 5, -23, -75, 0, -115, 23, -75, 13, 5, 5, rod, -5, rod])
    b.path(brass, [-17, -75, 0, -107, 17, -75, 0, -54])
    b.line(brass, 2.4, 0, 10, 0, rod - 14)
    b.line(ink, 3.2, -22, 53, -10, 226, 0, 264, 10, 226, 22, 53)
    b.line(brass, 4, -23, 52, 23, 52)
    b.group(0, rod, 0, () => {
      const open = ease(unpin - 0.16, unpin + 0.06, t)
      b.line(ink, 7, 0, -50, 0, -21)
      b.line(brass, 6, 0, 18, 0, 42 - 17 * open)
      b.dot(ink, 0, 41 - 17 * open, 4)
      b.arc(ink, 12, 0, 0, 27, 0.97, TAU - 0.91)
      b.arc(brass, 5, 0, 0, 28, 0.97, TAU - 0.91)
      b.arc(ink, 9, 0, 0, 24, -1.42, -0.08 - 1.26 * open)
      b.arc(ink, 9, 0, 0, 24, 0.08 + 1.26 * open, 1.42)
      b.dot(brass, 0, -35, 6)
      b.dot(brass, 0, 31, 6)
    })
  })
  b.dot(ink, 0, 0, 47)
  b.arc(brass, 2, 0, 0, 41)
  b.pin(0, 0, 30)
}

const studs = wheels.map(w => score.filter(n => n.voice === 'pluck' && n.t >= w.start && n.t < w.end))

function wheel(b: Brush, t: number, w: Wheel, i: number) {
  const { x, y, r, teeth, start, end, direction } = w
  const angle = wheelAngle(w, t)
  const h = r * 0.68
  const spokes = [8, 6, 5][i]
  const reed = i === 1 ? 1.99 : -1.98
  const omega = direction * pitchSpeed / r
  b.group(x, y, angle, () => {
    for (let j = 0; j < teeth; j++) {
      b.group(0, 0, (j + 0.5 * (i % 2)) * TAU / teeth, () => {
        b.path(ink, [r - 11, -7, r + 6, -4.8, r + 6, 4.8, r - 11, 7])
      })
    }
    b.arc(ink, 19, 0, 0, r - 17)
    b.arc(jade, 2, 0, 0, r - 12)
    b.arc(brass, 3, 0, 0, r - 25)
    b.arc(ink, 3, 0, 0, r - 33)
    for (let j = 0; j < spokes; j++) {
      b.group(0, 0, j * TAU / spokes, () => {
        const length = r - 24
        b.g.save()
        b.g.scale(length / 200, -direction * length / 200)
        b.shape(i === 1 ? pine : ink, 'M18 -12 Q89 -40 200 -5 L200 7 Q99 -11 18 26Z')
        b.shape(i === 1 ? jade : '#356765', 'M29 18 Q93 -8 170 3 Q127 21 118 84 Q89 41 29 33Z')
        b.shape(i === 1 ? gold : silk, 'M56 14 Q100 3 156 6 Q132 15 114 57 Q100 30 56 14Z')
        b.line(brass, 2.2, 0, -2, 86, -20, 195, -2)
        b.g.restore()
        b.pin(r - 17, 0, 6.5)
      })
    }
    b.arc(brass, 3, 0, 0, h)
    for (const pin of studs[i]) {
      const p = polar({ x: 0, y: 0 }, h, reed - wheelAngle(w, pin.t))
      b.dot(ink, p.x, p.y, 6.3)
      b.dot(gold, p.x, p.y, 4.2)
    }
    b.dot(ink, 0, 0, 47)
    b.arc(brass, 4.2, 0, 0, 41)
    for (let j = 0; j < 6; j++) {
      const p = polar({ x: 0, y: 0 }, 32, j * TAU / 6)
      b.dot(gold, p.x, p.y, 2.2)
    }
    // A fork on the face of the wheel. Its partner closes over the other
    // hemisphere as their pitch circles touch, then the empty fork folds in.
    const arrive = ease(start - 0.43, start, t), leave = ease(end, end + 0.43, t)
    const fold = 1 - arrive + leave
    b.group(r - 44 * fold, 0, 0, () => {
      b.line(ink, 13, -42, 0, -22, 0)
      b.arc(shade, 13, 0, 0, 26, 1.69 + fold * 0.96, 4.59 - fold * 0.96)
      b.arc(gold, 6.5, 0, 0, 26, 1.69 + fold * 0.96, 4.59 - fold * 0.96)
      b.pin(-35, 0, 7.5)
    })
  })
  // A stationary spring finger is struck as each stud reaches it.
  b.group(x, y, reed, () => {
    const slip = studs[i].reduce((v, s) => v + ring(t - s.t, omega * 6, 29, 7), 0)
    b.group(0, 0, slip, () => {
      b.line(shade, 8, 0, 0, h - 7, 0)
      b.line(brass, 3, 0, 0, h - 7, 0)
      b.dot(bronze, h - 9, 0, 6)
      b.dot(light, h - 9, 0, 4)
    })
  })
  b.pin(x, y, 25)
}

export function clockwork(b: Brush, t: number, lo: number, hi: number) {
  if (lo < 496) gate(b, t)
  if (lo > 1660 || hi < 385) return
  const { y } = wheels[0]
  for (const w of wheels) {
    pier(b, w.x, y, 27)
    for (const dir of [-1, 1]) b.line(ink, 9, w.x, y + 159, w.x + dir * 77, y + 10)
  }
  b.line(ink, 25, 550, y, 1540, y)
  b.line(brass, 2.4, 550, y - 6, 1540, y - 6)
  wheels.forEach((w, i) => {
    if (w.x + w.r + 22 > lo && w.x - w.r - 22 < hi) wheel(b, t, w, i)
  })
}
