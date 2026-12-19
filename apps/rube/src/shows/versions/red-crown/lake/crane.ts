import { type Brush, brass, bronze, gold, ink, jade, light, linen, pine, shade, silk } from './brush'
import { axle, foot, launch, linkage, pose, shoulder } from './flight'
import { type Point, TAU, crown, ease, landing, mix, polar } from './motion'
import { pier } from './works'

type Bird = ReturnType<typeof pose>
const ivory = '#FFFAE8'

function legs(b: Brush, t: number, { body }: Bird) {
  for (const side of [-1, 1]) {
    const hip = { x: body.x - 16 + side * 18, y: body.y + 29 }
    const rise = ease(launch - 0.02, launch + 1.5 + side * 0.13, t)
    const ankle = {
      x: mix(crown.x - 190 + side * 34, hip.x - 256, rise),
      y: mix(foot, hip.y + 43 + side * 11, rise),
    }
    const dx = ankle.x - hip.x, dy = ankle.y - hip.y
    const a = Math.atan2(dy, dx) + Math.acos(Math.min(1, Math.hypot(dx, dy) / 270))
    const knee = polar(hip, 135, a)
    const c = side < 0 ? pine : shade
    b.line(c, 9, hip.x, hip.y, knee.x, knee.y, ankle.x, ankle.y)
    b.line(brass, 2.4, hip.x, hip.y, knee.x, knee.y)
    b.pin(knee.x, knee.y, 9.5)
    b.group(ankle.x, ankle.y, -3.53 * rise, () => {
      b.line(c, 5, -9, 2, 0, 0, 32, 1, 37, 6)
      b.line(c, 4, 0, 0, 20, -4, 28, 2)
      b.pin(0, 0, 5)
    })
  }
}

/** The curved throat is a flexible sleeve over the neck. Sample its centre line
 * to cut the two tapered edges and the little brass ferrules square to it. */
function neck(b: Brush, { body, ball, wake, stretch }: Bird) {
  const base = { x: body.x + 56, y: body.y - 9 }
  const head = { x: ball.x, y: ball.y + 29 }
  const c1 = { x: base.x + 130 + stretch * 26, y: base.y + 13 - 39 * wake }
  const c2 = { x: head.x - 163 + stretch * 30, y: head.y - 61 + 42 * wake }
  const black: number[] = [], white: number[] = [], back: number[] = []
  const bands: number[][] = []
  const blend = (v: number[], u: number) => (1 - u) ** 3 * v[0] + 3 * (1 - u) ** 2 * u * v[1] + 3 * (1 - u) * u ** 2 * v[2] + u ** 3 * v[3]
  const xs = [base.x, c1.x, c2.x, head.x], ys = [base.y, c1.y, c2.y, head.y]
  for (let i = 0; i <= 48; i++) {
    const u = i / 48
    const x = blend(xs, u), y = blend(ys, u)
    const a = Math.atan2(blend(ys, u + 0.001) - y, blend(xs, u + 0.001) - x) + Math.PI / 2
    const r = 15 + 16 * (1 - u) ** 3
    const dx = r * Math.cos(a), dy = r * Math.sin(a)
    back.push(x - dx, y - dy)
    white.unshift(x + dx, y + dy)
    black.push(x - 0.29 * dx, y - 0.29 * dy)
    if ([7, 9, 34].includes(i)) bands.push([x - dx, y - dy, x + dx, y + dy])
  }
  b.path(silk, [...back, ...white], ink, 2.8)
  b.path(ink, [...black, ...white])
  bands.forEach(band => b.path(null, band, brass, 3.4))
}

function head(b: Brush, t: number, { ball, tilt }: Bird) {
  const dt = t - landing
  b.group(ball.x, ball.y + 27, tilt, () => {
    const call = ease(1.16, 1.4, dt) - ease(1.6, 2.1, dt)
    b.path(ink, [11, -8, 133, 3, 23, 7])
    b.path(brass, [11, -8, 126, 2, 31, 2])
    b.group(22, 4, call * 0.108, () => b.path(shade, [-4, -1, 111, -1, 26, 6, 2, 11]))
    b.shape(ivory, 'M-49 -3 Q-31 -23 -4 -21 Q20 -21 32 1 Q15 22 -14 22 Q-36 18 -49 -3Z', ink, 2.5)
    b.shape(shade, 'M-42 2 Q-22 -6 8 -6 L30 2 L5 16 Q-22 26 -47 11Z')
    const blink = ease(0.33, 0.64, dt) - ease(2.26, 2.36, dt) + ease(2.39, 2.54, dt)
      - ease(6.81, 6.91, dt) + ease(6.95, 7.1, dt)
    b.dot(gold, 5, 2, 7.3, 0.8 + 6.5 * blink)
    b.dot(shade, 5, 2, 4.1, 4.1 * blink)
    b.dot(silk, 6.7, 0.1, 1.6 * blink)
    b.line(gold, 1.7, -41, 5, -16, 2)
  })
  // The cap is the socket for the very same ball.
  b.arc(ink, 8, ball.x, ball.y, 21, 0.25, 2.9)
  b.arc(gold, 3, ball.x, ball.y, 21, 0.25, 2.9)
}

function feather(b: Brush, length: number, width: number, tip: number, far: boolean) {
  const l = length, w = width
  const end = tip * l
  b.path(far ? '#9DAE9E' : ivory, [0, -w, -0.5 * l, -w, -end, -w * 0.78, -end - 15, 0, -end, w * 0.85, -0.56 * l, w, 0, w], far ? pine : linen, 1.2)
  b.path(far ? pine : shade, [-end, -w * 0.78, -l + 27, -w * 0.43, -l, 1, -l + 19, w * 0.47, -end, w * 0.85, -end - 9, 0])
  b.path(far ? jade : pine, [-end - 9, 0, -l + 9, 1, -end, w * 0.85])
  b.line(far ? jade : brass, 1, -12, 0, -end - 15, 0)
}

function wing(b: Brush, bird: Bird, far: boolean) {
  const { phase, open, glide } = bird
  const lag = phase - (far ? 0.043 * open * (1 - bird.glide) : 0)
  const { sweep } = linkage(lag)
  const lift = sweep + (far ? 0.36 * open : 0)
  const flex = (linkage(lag - 0.104).sweep - sweep) * 0.54 * (1 - glide)
  const elbow = 134
  b.group(shoulder.x, shoulder.y + (far ? -9 : 0), lift, () => {
    // Secondaries fan from their separate sockets along the leading edge.
    for (let i = 0; i < 7; i++) {
      b.group(-26 - 16 * i, 9, -0.07 - (0.48 + 0.054 * (6 - i)) * open, () => {
        feather(b, 128 + i * 5, 17, 0.74, far)
      })
    }
    b.group(-elbow, 0, flex * open - 0.19 * glide, () => {
      for (let i = 0; i < 10; i++) {
        const angle = (i - 7.5) * (0.038 + 0.103 * open - 0.039 * glide) + i * 0.008 * flex
        const length = 122 + 106 * open + 44 * Math.sin(i * 0.28) - 0.86 * (8 - i) ** 2 * open
        b.group(-i * 2, 0, angle, () => feather(b, length, 13 + 7 * open, 0.69 - 0.014 * i, far))
      }
      b.shape(far ? jade : silk, 'M20 0 Q-44 -40 -124 -29 Q-75 -15 -80 31 Q-37 16 -27 64 Q3 30 20 0Z', far ? pine : bronze, 2)
      b.line(brass, 3, 0, 0, -72, -13, -113, -26)
    })
    b.shape(far ? jade : silk, 'M13 -13 Q-53 -42 -148 -17 Q-134 42 -75 58 Q-84 38 -71 33 Q-46 61 2 48 Q-22 32 13 -13Z', ink, 2.6)
    b.line(far ? pine : bronze, 9, 0, 0, -elbow, 0)
    b.line(gold, 4, 0, -1, -elbow, -1)
    b.line(brass, 2.5, 0, 13, -95, 27, -elbow, 0)
    b.pin(-elbow, 0, 12)
  })
}

function shell(b: Brush, bird: Bird) {
  const { phase } = bird
  b.shape(shade, 'M-22 23 L-162 58 L-136 33 L-195 27 L-72 -9Z')
  b.shape(silk, 'M-156 9 Q-48 -87 63 -54 C105 -39 118 22 66 46 Q-13 88 -156 9Z', ink, 3.4)
  b.shape(linen, 'M-149 11 Q-25 69 98 7 Q76 65 -8 60 Q-90 50 -149 11Z')
  b.shape(pine, 'M-98 0 C-77 -77 62 -54 64 -14 C65 49 -83 78 -98 0Z', ink, 4)
  b.arc(gold, 2, 48, -4, 33, -0.82, 0.83)
  for (let j = 0; j < 5; j++) b.line(bronze, 2, 6 + 9 * j, 44 - j * 2.8, 11 + 9 * j, 52 - j * 3)
  b.group(axle.x, axle.y, phase * TAU, () => {
    b.dot(ink, 0, 0, 47)
    b.arc(brass, 6, 0, 0, 38)
    for (let i = 0; i < 12; i++) b.group(0, 0, i * TAU / 12, () => {
      b.rect(gold, 36, -4, 8, 8)
      if (!(i % 2)) b.line(jade, 6, 0, 0, 31, 0)
    })
  })
  b.pin(axle.x, axle.y, 14)
}

function drive(b: Brush, { phase }: Bird) {
  const { pin, rocker } = linkage(phase)
  b.line(ink, 15, shoulder.x, shoulder.y, rocker.x, rocker.y)
  b.line(brass, 9, shoulder.x, shoulder.y, rocker.x, rocker.y)
  b.line(shade, 11, rocker.x, rocker.y, pin.x, pin.y)
  b.line(gold, 6, rocker.x, rocker.y, pin.x, pin.y)
  b.pin(pin.x, pin.y, 8)
  b.pin(rocker.x, rocker.y, 8)
  b.pin(shoulder.x, shoulder.y, 19)
}

// The widening view finds three wild cranes in the slipstream.
function flock(b: Brush, air: number, p: Point) {
  const join = ease(6, 15, air)
  const color = '#384D55'
  for (const [i, offset] of [0, 182, 345].entries()) {
    const phase = (air * (0.74 + i * 0.045) + 0.36 * i) * TAU
    const x = p.x - 591 - offset - (1 - join) * 515
    const y = p.y - 153 - i * 65 + 23 * Math.sin(phase * 0.31) + 188 * (1 - join)
    const scale = 1.12 - 0.21 * i
    b.group(x, y, 0, () => {
      b.g.scale(scale, scale)
      b.wash(0.92 - 0.13 * i, () => {
        b.shape(color, 'M-28 1 Q-7 -8 6 -4 Q23 -9 30 -8 L42 -6 L27 -5 L11 -1 Q1 8 -21 3 L-44 9Z')
        for (const k of [0.14, -0.14]) {
          const elbow = Math.sin(phase + k) * 22
          const tip = elbow + Math.sin(phase - 0.81 + k) * 17
          const side = Math.sign(elbow) || 1
          b.path(color, [-9, 0, -23, -elbow, -44, -tip, -33, -tip + side * 3, -14, -elbow, 4, -1])
        }
      })
    })
  }
}

export function crane(b: Brush, t: number) {
  const bird = pose(t)
  const { body } = bird
  const post = crown.x - 172
  b.wash(ease(launch + 6, launch + 8.7, t), () => flock(b, t - launch, body))
  pier(b, post - 68, foot + 9, 25)
  pier(b, post + 68, foot + 9, 25)
  b.line(ink, 16, post - 110, foot + 12, post + 110, foot + 12)
  b.line(light, 3, post - 110, foot + 5, post + 110, foot + 5)
  b.group(body.x, body.y, 0, () => wing(b, bird, true))
  legs(b, t, bird)
  neck(b, bird)
  head(b, t, bird)
  b.group(body.x, body.y, 0, () => {
    shell(b, bird)
    wing(b, bird, false)
    drive(b, bird)
  })
}
