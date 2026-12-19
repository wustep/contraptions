import {
  arc,
  BONE,
  BRASS,
  disc,
  ease,
  enamel,
  INK,
  line,
  mix,
  orbit,
  pivot,
  ramp,
  ring,
  shape,
  TAU,
  turn,
  u,
  type Pen,
  type Point,
  type Shot,
} from './plate'
import { valley, year } from './valley'

export const R = 32
export const CHILD = 23
export const TILT = 0.165
const REACH = 430
const X = 850
const Y = 195
const WHEEL = 272
export const cupX = -568
const throwAngle = -0.64
const sweep = TAU * 1.25 + throwAngle
const releaseRate = (2 * sweep) / 8.5
const wheelAngle = (t: number) => Math.PI + sweep * u(t, 12.5, 21) ** 2
const drop = (t: number) => ease(t, 6.5, 8.7) + 0.024 * ring(t - 8.7) * (1 - ease(t, 8.84, 9))
const tilt = (t: number) => -TILT * (ease(t, 1.5, 3) - 2 * drop(t)) - 0.018 * ring(t - 3) * (1 - ease(t, 3.7, 4.4))

function rolling(t: number, left: boolean): Point {
  const r = left ? CHILD : R
  const d = left ? -1 : 1
  const start = left ? 3 : 9
  const [x, y] = turn(d * mix(r, REACH, u(t, start, start + 3) ** 2), -r, tilt(t))
  const free = u(t, start + 3, start + 3.5)
  return [mix(x, left ? cupX : X - WHEEL, free), mix(y, left ? 185 : Y, free ** 2) + 23 * free * (1 - free)]
}

function traveller(t: number): Point {
  if (t < 12.5) return rolling(t, false)
  const [x, y] = orbit(X, Y, WHEEL, wheelAngle(t))
  const v = WHEEL * releaseRate
  const dt = Math.max(t - 21, 0)
  return [x + Math.cos(throwAngle) * v * dt, y + Math.sin(throwAngle) * v * dt + 11 * dt * dt]
}

export function balanceShot(t: number): Shot {
  const red = traveller(t)
  const ivory: Point = t < 6.5 ? rolling(t, true) : [cupX, 185 + 135 * drop(t)]
  if (t >= 54) {
    const d = ease(t, 54, 60)
    return { x: mix(-522, -220, d), y: mix(224, 104, d), h: mix(370, 1075, d), ivory }
  }
  const away = ease(t, 1.1, 5.5)
  const pan = ease(t, 5.5, 7.7)
  const back = ease(t, 7.7, 10.8)
  const wheel = ease(t, 9.4, 13.5)
  const close = ease(t, 14, 19.8)
  const follow = ease(t, 17.4, 20.9)
  const fly = ease(t, 21, 24)
  return {
    x: mix(-144 * away - 246 * pan + 500 * back + 732 * wheel, red[0], follow),
    y: mix(-48 + 70 * away + 124 * pan - 134 * back + 148 * wheel, red[1], follow),
    h: 315 + 405 * away - 109 * pan + 244 * back + 70 * wheel - 464 * close + 239 * fly,
    red,
    ivory,
    zoom: 0.5,
  }
}

// The dial is behind the balance and the two stops are in front. There are
// twelve divisions between the banking pins, six to each side of level.
export function dial(c: Pen, angle: number, time: number) {
  c.save()
  c.translate(0, 32)
  const swing = 0.34 * Math.sin(Math.PI * time)
  c.save()
  c.rotate(swing)
  line(c, INK, 14, 0, 0, 0, 447)
  line(c, BRASS, 3, 3, 0, 3, 447)
  disc(c, 0, 444, 67, INK, 3, BRASS)
  disc(c, 0, 444, 58, ramp(c, -60, 412, 55, 486, '#744126', BONE, BRASS, '#8d4c2c'))
  pivot(c, 0, 444, 23, swing)
  c.restore()
  for (const d of [-1, 1]) {
    shape(c, INK, d * 31, 15, d * 274, 640, d * 361, 640, d * 64, 120)
    line(c, BRASS, 3, d * 60, 114, d * 302, 620)
  }
  // A common foot for both legs is visible beyond the wide frame on
  // a portrait stage.
  shape(c, INK, -412, 626, 412, 626, 519, 701, -519, 701)
  line(c, BRASS, 3, -396, 638, 396, 638)
  for (const x of [-314, 314]) pivot(c, x, 667, 18)
  c.fillStyle = INK
  c.fillRect(-481, 701, 962, 1800)
  arc(c, 0, 0, 164, INK, 46, -0.01, Math.PI + 0.01)
  arc(c, 0, 0, 185, BRASS, 2, 0, Math.PI)
  arc(c, 0, 0, 144, BRASS, 3, 0, Math.PI)
  for (let i = -24; i <= 24; i++) {
    const a = TAU * (0.25 + i / 96)
    line(c, i % 4 === 0 ? BONE : BRASS, i % 4 === 0 ? 3 : 1.2, ...orbit(0, 0, 150, a), ...orbit(0, 0, i % 4 === 0 ? 179 : 164, a))
  }
  c.rotate(angle)
  shape(c, INK, -32, 0, 32, 0, 0, 141)
  line(c, BRASS, 3, 0, 0, 0, 155)
  shape(c, BONE, 0, 160, 7, 137, -7, 137)
  c.restore()
}

export function arm(c: Pen, left: boolean, a: number) {
  c.save()
  c.rotate(a)
  if (left) c.scale(-1, 1)
  shape(c, INK, 0, 0, 430, 0, 430, 14, 307, 17, 68, 55, 0, 55)
  line(c, BRASS, 3, 0, 2, 430, 2)
  line(c, '#805139', 2, 47, 47, 306, 10, 420, 10)
  for (let i = 42; i < 306; i += 22) disc(c, i, 14, 2, BRASS)
  disc(c, 420, 9, 3, BONE)
  c.restore()
}

export const notes = [4.5, 5.25, 6]
export const pins = notes.map((n) => -mix(CHILD, REACH, ((n - 3) / 3) ** 2))
export function tines(c: Pen, a: number, at: number, strikes = notes) {
  c.save()
  c.rotate(a)
  // From a quadratic roll, so each length of brass is touched on its own note.
  for (const [i, n] of strikes.entries()) {
    const x = pins[i]
    const range = 128 + i * 54
    const flex = -26 * ring(at - n, 31, 4.1)
    line(c, INK, 6, x, range, x, range - 29)
    pivot(c, x, range, 9)
    c.beginPath()
    c.moveTo(x, range)
    c.bezierCurveTo(x + flex * 1.8, range * 0.55, x + flex, range * 0.32, x, 2)
    line(c, INK, 6)
    line(c, BONE, 2.6)
    disc(c, x, 0, 7, BRASS, 2)
    disc(c, x, -1, 3.4, BONE)
    const delay = at - n
    if (delay >= 0 && delay < 0.6) {
      const wave = ease(delay, 0, 0.55)
      c.save()
      c.globalAlpha = 1 - wave
      arc(c, x, 1, 8 + 26 * wave, BONE, 2)
      c.restore()
    }
    line(c, INK, 2, x, range + 7, x, 2400)
  }
  c.restore()
}

// The counterweight runs on two guides. A return cable goes over the pulley
// and onto the balance's drum. The flanges hold the porcelain ball in view.
export function cup(c: Pen, top: number, open = 0, release = 0) {
  const y = top + CHILD
  const end = mix(10, -241, release)
  line(c, INK, 4, cupX - 55, y, cupX - 55, -265, 0, -265, 0, end)
  if (release > 0) pivot(c, 0, end, 6)
  line(c, INK, 3, cupX - 72, -171, cupX - 72, 1900)
  line(c, BRASS, 2, cupX - 67, -171, cupX - 67, 1900)
  line(c, INK, 9, cupX - 32, -240, cupX - 32, -1900)
  pivot(c, cupX - 32, -242, 27, y / 23)
  pivot(c, -23, -242, 27, -y / 23)
  shape(c, INK, cupX - 63, y - 51, cupX - 49, y - 38, cupX - 38, y, cupX + 46, y, cupX + 36, y + 19, cupX - 70, y + 19)
  line(c, BRASS, 3, cupX - 35, y + 2, cupX + 38, y + 2)
  disc(c, cupX + 30, y - 3 + 10 * open, 6, INK)
  pivot(c, cupX - 54, y + 5, 10)
  line(c, INK, 6, cupX, y + 10, cupX, y + 91)
  shape(c, INK, cupX - 24, y + 46, cupX + 24, y + 46, cupX + 24, y + 115, cupX - 24, y + 115)
  line(c, BRASS, 3, cupX - 24, y + 58, cupX + 24, y + 58)
}

export function flywheel(c: Pen, t: number) {
  // The empty wheel coasts after the lip releases its load.
  const a = wheelAngle(t) + releaseRate * 0.66 * (1 - Math.exp(-Math.max(t - 21, 0) / 0.66))
  c.save()
  c.translate(X, Y)
  for (const d of [-1, 1]) {
    shape(c, INK, 0, -22, d * 402, 1060, d * 277, 1060, -d * 28, 26)
    line(c, BRASS, 2, d * 40, 162, d * 214, 737)
  }
  c.fillStyle = INK
  c.fillRect(-440, 1040, 880, 1840)
  line(c, BRASS, 4, -434, 1055, 434, 1055)
  c.rotate(a)
  arc(c, 0, 0, 224, INK, 29)
  arc(c, 0, 0, 218, BRASS, 2.5)
  arc(c, 0, 0, 231, BONE, 1.8)
  arc(c, 0, 0, 188, INK, 6)
  for (let i = 0; i < 64; i++) {
    c.rotate(TAU / 64)
    if (i % 8 === 7) {
      shape(c, INK, 12, -18, 212, -5, 212, 6, 26, 21)
      line(c, BRASS, 2, 17, 1, 202, 1)
      pivot(c, 188, 0, 10)
    }
    if (i > 1 && i < 61) shape(c, INK, 236, -11, 251, 1, 251, 8, 236, 8)
    line(c, BRASS, 2, 221, 0, 230, 0)
  }
  pivot(c, 0, 0, 70)
  // The outside lip folds down just ahead of the tangent release.
  line(c, INK, 14, 218, 0, 240, 0)
  arc(c, WHEEL, 0, R + 4, INK, 10, 2.83, 4.97)
  arc(c, WHEEL, 0, R + 4, BRASS, 2.5, 2.9, 4.9)
  c.save()
  c.translate(WHEEL, -36)
  c.rotate(-1.17 * ease(t, 20.45, 21))
  line(c, INK, 9, 0, 0, 35, 0, 39, 32)
  pivot(c, 0, 0, 8)
  c.restore()
  c.restore()
}

export function balance(c: Pen, t: number, s: Shot) {
  const a = tilt(t)
  const { days, night } = year(t)
  valley(c, s, t, t < 54 ? ease(t, 19.5, 24) : night, days)
  flywheel(c, t)
  dial(c, a, t + days * 8)
  arm(c, false, a)
  arm(c, true, a)
  tines(c, a, t)
  cup(c, s.ivory![1])
  pivot(c, 0, 32, 35, a)
  const peg = 39 * (1 - ease(t, 8.55, 9))
  line(c, INK, 7, 0, 13, 0, -peg)
  disc(c, 0, -peg, 5, BRASS, 2)
  enamel(c, s.ivory!, CHILD, -0.15 - 17.7 * u(t, 3, 6) ** 2 - 0.4 * ring(t - 6.5), true)
  if (s.red)
    enamel(
      c,
      s.red,
      R,
      Math.PI +
        ((REACH - R) / R) * u(t, 9, 12) ** 2 +
        0.5625 * ease(t, 12, 12.5) +
        wheelAngle(t) -
        Math.PI +
        Math.max(t - 21, 0) * 2,
    )
}
