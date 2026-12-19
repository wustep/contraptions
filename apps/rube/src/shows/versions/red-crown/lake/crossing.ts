import { type Brush, brass, bronze, gold, ink, jade, light, pine, shade, silk } from './brush'
import { water } from './landscape'
import { type Arm, type Bridge, R, TAU, arms, boarding, bridges, car, ease, gondola, pipes, ring, rise, run, spill, stop } from './motion'
import { pier } from './works'

function bridge(b: Brush, t: number, bed: Bridge) {
  const { hit, out, start, end, span } = bed
  const x = (hit.x + out.x) / 2
  const y = hit.y + R + 1.5
  const half = span / 2
  const u = t - end
  const active = t >= start && t < end
  const p = active ? bed.loaded(t - start) : out
  const bend = active ? p.y - hit.y : 0
  // At release the cord still has velocity. Project its tent-shaped velocity
  // onto the fixed-end normal modes, each dying faster than the one below.
  const v = (p.x - x) / span + 0.5
  const modes: number[] = []
  if (u > 0 && u < 2) {
    for (let n = 1; n <= 7; n++) {
      const k = n * Math.PI
      const gain = 2 * Math.sin(v * k) / (k * k * v * (1 - v))
      modes.push(ring(u, gain * out.vy, k * 1640 / span, 2.9 + 0.65 * n))
    }
  }
  pier(b, x, y + 62, 16)
  b.group(x, y, 0, () => {
    b.line(ink, 7, -half, 0, -half, 31, 0, 74, half, 31, half, 0)
    b.path(pine, [-half, 32, 0, 55, half, 32, 0, 84])
    b.path(jade, [-half, 32, 0, 55, 0, 76])
    b.line(gold, 1.5, -half + 6, 40, 0, 78, half - 6, 40)
    b.pin(0, 70, 8)
    for (const k of [-half, half]) {
      b.rect(brass, k - 5.5, 8, 11, 7)
      b.pin(k, 0, 7.5)
    }
    const line = active ? [-half, 0, p.x - x, bend, half, 0] : [-half, 0]
    if (!active) {
      if (modes.length) for (let i = 1; i < 48; i++) {
        const amp = modes.reduce((a, m, j) => a + m * Math.sin(Math.PI * (j + 1) * i / 48), 0)
        line.push(span * i / 48 - half, amp)
      }
      line.push(half, 0)
    }
    b.path(null, line, ink, 4.3)
    b.path(null, line, light, 1.65)
  })
  // Ripples leave the foot of the bridge.
  const dt = t - start
  if (dt >= 0 && dt < 2.45) {
    b.wash(0.8 * (1 - ease(0.4, 2.45, dt)), () => {
      b.group(x, water + 1, 0, () => {
        b.g.scale(1, 0.114)
        for (const lag of [0, 0.28, 0.7]) if (dt > lag) b.arc(silk, 1.5, 0, 0, 14 + 69 * (dt - lag), 0.02, Math.PI - 0.02)
      })
    })
  }
}

const low = car(boarding), high = car(stop)
const cable = Math.atan2(-rise, run)
const length = Math.hypot(run, rise)

function lift(b: Brush, t: number) {
  const pivot = car(t), cup = gondola(t)
  const distance = pivot.u * length
  const x = high.x + 16, y = high.y - 112
  pier(b, low.x - 66, low.y - 150, 22)
  pier(b, x, y, 26)
  b.line(ink, 11, low.x - 64, low.y + 50, low.x + 33, low.y - 50)
  b.line(ink, 11, x, y + 190, x - 106, y + 113)
  // Coaxial drums. Two units of hauling line for each unit of ballast travel.
  const bottom = y + 72 + distance / 2
  b.line(ink, 3, x - 31, y, x - 31, bottom)
  b.group(x - 31, bottom, 0, () => {
    b.line(brass, 4, 0, -17, 0, 48)
    for (let i = 0; i < 4; i++) {
      b.rect(ink, -22, i * 12, 44, 11)
      b.rect(brass, -21, i * 12, 42, 3)
      b.rect(jade, -12, i * 12 + 3, 6, 7)
    }
    b.dot(brass, 0, 51, 5)
  })
  b.group(low.x, low.y, cable, () => {
    b.line(ink, 6.5, -73, -24, length + 55, -24)
    b.line(brass, 1.5, -73, -28, length + 55, -28)
    b.line(ink, 3, distance, -44, length + 72, -44)
    b.line(ink, 13, -27, -202, length + 34, -202)
    b.line(brass, 2, -27, -197, length + 34, -197)
    b.line(ink, 9, -25, -202, -62, -24)
    b.line(ink, 9, length + 17, -202, length + 17, -24)
  })
  for (const pipe of pipes) {
    const h = 144 * 2 ** ((57 - pipe.pitch) / 12)
    const dt = t - pipe.t
    const tilt = ring(dt, -2.75, 5.5, 1.75)
    b.group(pipe.x, pipe.y, cable, () => {
      b.group(0, -200, tilt, () => {
        b.line(ink, 2, 0, 0, 0, 128)
        b.rect(ink, -9, 142 - h, 18, h)
        b.rect(brass, -7, 143 - h, 14, h - 3)
        b.rect(gold, -5, 143 - h, 6, h - 3)
        b.rect(bronze, 4, 143 - h, 3, h - 3)
        b.rect(ink, -9, 130, 18, 3)
        b.pin(0, 0, 4)
      })
    })
  }
  b.group(x, y, -distance / 62, () => {
    b.arc(ink, 11, 0, 0, 62)
    b.arc(gold, 2.5, 0, 0, 62)
    for (let i = 0; i < 6; i++) b.group(0, 0, i * TAU / 6, () => b.line(ink, 8, 0, 0, 62, 0))
    b.dot(pine, 0, 0, 32)
    b.arc(brass, 3, 0, 0, 31)
    b.pin(0, 0, 16)
  })
  b.group(pivot.x, pivot.y, cable, () => {
    for (const dx of [-23, 23]) {
      b.line(ink, 8, 0, 0, dx, -40)
      b.pin(dx, -40, 14)
    }
    b.line(ink, 9, -29, -41, 29, -41)
    b.line(brass, 6, 0, -41, 0, -63)
    b.dot(ink, 0, -62, 8)
  })
  // The two sides of the suspended basket pivot out of the way at the far stop.
  const a = -Math.atan2(cup.x - pivot.x, cup.y - pivot.y)
  const open = ease(spill - 0.13, spill + 0.13, t)
  b.group(pivot.x, pivot.y, a, () => {
    b.line(ink, 5.4, -4, 0, -36, 103, 0, 143, 36, 103, 4, 0)
    b.line(brass, 1.6, -4, 0, -36, 103, 0, 143, 36, 103, 4, 0)
    b.shape(pine, 'M-46 101 Q0 146 46 101 L25 139 L0 151 L-25 139Z', ink, 3)
    b.arc(brass, 4, 0, 76, 56, 0.93, 2.21)
    b.pin(-35, 106, 5.5)
    b.pin(35, 106, 5.5)
    b.pin(0, 0, 13)
    b.group(0, 108, -open * 0.91, () => b.arc(ink, 6, 0, 0, 21, 0.4 + 2 * open, 2.72 + open))
  })
}

function thrower(b: Brush, t: number, arm: Arm) {
  const { a } = arm.angle(t)
  const { x, y, length: l, tail, start, end, trip } = arm
  const w = 13 + arm.mass * 0.64
  pier(b, x, y, 26)
  b.line(ink, 9, x - 64, water - 16, x, y, x + 64, water - 16)
  b.line(ink, 13, x - 79, water - 16, x + 79, water - 16)
  b.arc(ink, 7, x, y, 58, Math.PI - 0.27, Math.PI + 0.96)
  b.arc(brass, 1.8, x, y, 58, Math.PI - 0.27, Math.PI + 0.96)
  // A rotating latch bears on the arm until the cup has yielded under the ball.
  const load = ease(start, trip, t)
  b.group(x - 57, y + 14, load * 1.26, () => {
    b.line(ink, 8, 0, 33, 0, -6, -14, -6)
    b.pin(0, 0, 8)
  })
  b.group(x, y, a, () => {
    b.path(pine, [-l, -6, 0, -15, tail, -9, tail, 9, 0, 15, -l, 6], ink, 3)
    b.line(brass, 3, -l + 14, 0, tail, 0)
    b.line(ink, 3, -l, 0, -l * 0.6, 32, 0, 3)
    b.path(gold, [-l + 9, 7, -l * 0.58, 8, -l * 0.74, 20])
    b.pin(-l * 0.6, 32, 4.5)
    b.dot(shade, tail, 0, w + 4)
    b.arc(brass, 3, tail, 0, w)
    b.dot(bronze, tail, 0, w - 5)
    b.arc(gold, 4, tail, 0, w - 8, 2.5, 4.99)
    b.pin(tail, 0, 9)
    b.group(-l, 0, -a + 0.54 * ease(trip, end, t), () => {
      b.arc(ink, 12, 0, 0, 24, 0.24, Math.PI - 0.24)
      b.arc(brass, 4, 0, 0, 28, 0.35, Math.PI - 0.35)
      b.dot(light, -23, 6, 3)
      b.dot(light, 23, 6, 3)
    })
    b.pin(0, 0, 28)
    b.pin(0, 0, 9)
  })
}

export function crossing(b: Brush, t: number, lo: number, hi: number) {
  for (const bed of bridges) if (bed.hit.x > lo - 165 && bed.hit.x < hi + 165) bridge(b, t, bed)
  if (hi > low.x - 148 && lo < high.x + 120) lift(b, t)
  for (const arm of arms) if (arm.x > lo - 154 && arm.x < hi + arm.length + 40) thrower(b, t, arm)
}
