import {
  arc,
  BONE,
  BRASS,
  DARK,
  disc,
  ease,
  enamel,
  far,
  line,
  mix,
  pivot,
  ramp,
  ring,
  shape,
  TAU,
  u,
  type Pen,
  type Shot,
} from './plate'

const R = 26
const speed = 204
// At most one wire is carrying the ball. Negative deflection on rebound,
// positive under load. A short contact replaces the cusp of a parabola.
const hits = [87, 90, 93, 94.5, 95.25, 96, 99, 100.5, 101.25, 102, 105]
const track = (t: number) => (96 - t) * speed
const depth = (n: number) => (n % 3 === 1 ? 7 : 5)
function sag(dt: number) {
  if (dt < 0) return 0
  return 51 * ring(dt, 21, 6)
}

function bounce(t: number) {
  const i = hits.findIndex((at) => at > t)
  if (i === 0) return -R - 420 * (1 - u(t, 85, 87) ** 2)
  if (i < 0) return -R
  const contact = 0.15
  const since = t - hits[i - 1]
  if (since < contact) return -R + sag(since)
  const dt = since - contact
  const length = hits[i] - hits[i - 1] - contact
  return -R - 205 * dt * (length - dt) * (length < 1 ? 2.4 : 1)
}

export function wireShot(t: number): Shot {
  const rise = ease(t, 85, 91)
  const phrase = ease(t, 91, 94.6) - ease(t, 95.8, 97.7)
  const pull = ease(t, 97, 102)
  const dock = ease(t, 102.6, 104.99)
  const red: [number, number] = [track(Math.min(t, 103.5)), bounce(t)]
  if (t > 102.15) red[1] = mix(-R, -510, 1 - (1 - u(t, 102.15, 103.5)) ** 2)
  return {
    red,
    x: mix(red[0] - 119 * rise + 175 * pull, track(103.5), dock),
    y: mix(mix(-222, -138, rise) + 118 * phrase - 64 * pull + 0.24 * red[1], -510, dock),
    h: 612 + 488 * rise - 634 * phrase + 525 * pull - 1095 * dock,
    roll: 0.08 * rise - 0.27 * pull,
    zoom: 0.6,
  }
}

// At the far end of the instrument, a single great escape wheel. Each
// impact advances it one tooth, spreading the two banks of strings.
function loft(c: Pen, t: number, s: Shot) {
  c.save()
  far(c, s)
  c.fillStyle = ramp(c, 0, -600, 0, 540, '#050710', '#1c1721', '#160f16', '#050711')
  c.fillRect(-5000, -5000, 10000, 10000)
  c.restore()
  const wind = ease(t, 87, 103.5)
  const r = 148 + 220 * wind
  const cx = mix(s.x * 0.844 + track(105) * 0.156, track(103.5), ease(t, 101.5, 103.5))
  const cy = mix(-219, -510, wind)
  let tick = 0
  for (const at of hits) tick += ease(t, at, at + 0.48) + 0.15 * ring(t - at - 0.48)
  c.save()
  c.translate(cx, cy)
  c.scale(r / 200, r / 200)
  // Individual wires vanish behind the rim. A sympathetic string rings
  // for only a few frames as the sound runs up the bank.
  for (const d of [-1, 1]) {
    c.save()
    c.scale(d, 1)
    for (let i = 0; i <= 27; i++) {
      const a = i * 0.052
      const x = Math.sin(a) * 234
      const y = -Math.cos(a) * 234
      const meridian = i * 0.051 + 0.032 * Math.sin(t * 0.28)
      const farX = 9600 * Math.sin(meridian),
        farY = -9600 * Math.cos(meridian)
      const thick = i % 5 === 0
      let light = 0
      for (const at of hits) {
        const dt = t - at - 0.023 * Math.abs(i)
        if (dt > 0) light += Math.exp(-4 * dt)
      }
      line(c, thick ? '#83442e' : '#693421', thick ? 5 : 1.5, x, y, farX, farY)
      line(c, thick ? '#c28248' : '#693421', thick ? 1.5 : 0.8, x + 3, y, farX + 3, farY)
      if (light > 0.01) {
        c.save()
        c.globalAlpha = u(light)
        line(c, BONE, 5, x, y, farX, farY)
        c.restore()
      }
    }
    c.restore()
  }
  tick += 6 * ease(t, 103.5, 105)
  c.rotate((tick * TAU) / 48)
  disc(c, 0, 0, 246, '#080a11', 2, BRASS)
  arc(c, 0, 0, 251, '#5b3123', 3)
  arc(c, 0, 0, 223, '#5b3123', 35)
  arc(c, 0, 0, 208, BRASS, 3)
  for (let i = 0; i < 48; i++) {
    c.rotate(TAU / 48)
    shape(c, '#0d0c13', 215, -4, 244, -11, 244, 3, 215, 7)
    line(c, BRASS, 2, 218, 7, 244, 3)
    if (i % 4 === 3) {
      shape(c, '#723620', 14, 0, 166, -7, 198, 0, 166, 7)
      line(c, BRASS, 1.6, 14, 0, 166, -7, 198, 0)
      pivot(c, 166, 0, 6)
    }
  }
  arc(c, 0, 0, 190, '#773c26', 2)
  arc(c, 0, 0, 151, '#673625', 2)
  for (let i = 0; i < 96; i++) {
    c.rotate(TAU / 96)
    line(c, i % 8 === 0 ? BONE : BRASS, i % 8 === 0 ? 3 : 1, 191, 0, i % 8 === 0 ? 207 : 198, 0)
  }
  disc(c, 0, 0, 83, '#221821', 3, '#aa642f')
  arc(c, 0, 0, 75, BRASS, 1.4)
  for (let i = 0; i < 12; i++) {
    c.rotate(TAU / 12)
    disc(c, 58, 0, 13, DARK, 1.4, '#a9783c')
  }
  // An oblique blade, progressively driven back to the vertical.
  c.rotate((-tick * TAU) / 48 - 1.82 * (1 - wind) - TAU * 0.25 * ease(t, 103.5, 105))
  shape(c, BONE, 0, -144, 9, 0, 0, 236, -9, 0)
  pivot(c, 0, 0, 35)
  c.restore()
}

// A row of upright tuning pins seen from the travelling bridge. Only
// the pin under the loaded string moves. Three carry an extra brass reed.
function action(c: Pen, t: number, s: Shot) {
  for (const [i, at] of hits.entries()) {
    const x = track(at)
    const d = t - at
    const echo = (i >= 3 && i <= 5) || (i >= 7 && i <= 9)
    const r = echo ? 27 : 19
    const y = 48 + sag(d)
    const strength = d >= 0 ? ease(d, 0, 0.09) * (1 - ease(d, 0.09, 0.68)) : 0
    line(c, DARK, 17, x, y, x, 2300)
    line(c, BRASS, 3, x + 5, y, x + 5, 2300)
    if (echo) {
      const flex = 48 * ring(d - 0.03, 32, 4.4)
      const end = 342 + (i % 4) * 58
      c.beginPath()
      c.moveTo(x, y)
      c.bezierCurveTo(x + flex, y + 92, x - flex, end - 140, x, end)
      line(c, BONE, 4)
      pivot(c, x, end, 13)
    }
    pivot(c, x, y, r, Math.PI * strength)
    line(c, BRASS, depth(i), x, y - 8, x, y - 43)
    disc(c, x, y - 43, 6, BONE, 2)
    if (strength) {
      c.save()
      c.globalAlpha = strength
      arc(c, x, y, r + 8 + 21 * (1 - strength), BONE, 2)
      c.restore()
    }
  }
  // Flexible wire and the travelling reflected pulse.
  const left = s.x - 3200,
    right = s.x + 3200
  c.beginPath()
  for (let x = left; x < right; x += 6) {
    let y = 0
    for (const at of hits) {
      const dt = t - at
      if (dt < 0 || dt > 1.25) continue
      const dx = Math.abs(x - track(at + Math.min(0.15, dt)))
      const travel = dt - dx / 1200
      y += sag(dt) * Math.max(0, 1 - dx / 164) + ring(travel - 0.18, 32, 5) * 11
    }
    c.lineTo(x, y)
  }
  line(c, DARK, 13)
  line(c, BONE, 4)
}

export function wires(c: Pen, t: number, s: Shot) {
  loft(c, t, s)
  action(c, t, s)
  enamel(c, s.red!, R, (-speed * (Math.min(t, 103.5) - 87)) / R)
  const dark = 1 - ease(t, 85.25, 87.15)
  if (dark > 0) {
    c.save()
    far(c, s)
    c.globalAlpha = dark
    c.fillStyle = '#030509'
    c.fillRect(-5000, -5000, 10000, 10000)
    c.restore()
  }
}
