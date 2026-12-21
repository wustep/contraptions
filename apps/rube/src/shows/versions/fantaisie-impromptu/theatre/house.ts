import { BARREL, CORDS, DRUM, FLOOR, GRID, HOUSE, PEG, PERCH, PIER, STAGE, cordX } from './geo'
import { tones } from './look'
import { LINE, box, centre, curve, frame, hatch, line, mix, poly, rod, seen, type Pen } from './pen'

/** The sheet the house is drawn on, and the ground it stands in. */
export function drawSheet(b: Pen, t: number): void {
  const c = tones(t)
  const f = frame(b)
  box(b, f.x0 - 1, f.y0 - 1, f.x1 + 1, f.y1 + 1, c.paper)
  // The street, level with the stage, and the ground under it, cut away below in a ragged line.
  const g = 1.2
  const out = HOUSE.x1 + HOUSE.wall
  if (f.y1 > g && (f.x0 < -out || f.x1 > out || f.y1 > HOUSE.foot)) {
    const far = 47
    const soil = mix(c.paper, c.woodDark, 0.24)
    poly(b, [[-far, g], [far, g], [far - 1.5, 6], [far - 3.5, 12.5], [40, 17.5], [33, 19.6], [18, 20.6], [2, 20.2], [-14, 20.9], [-30, 20], [-39, 17.8], [-far + 2.6, 12], [-far + 0.8, 5]], soil)
    for (const s of [-1, 1]) {
      hatch(b, s < 0 ? -far + 1 : out, g, s < 0 ? -out : far - 1, g + 1.5, 0.5, c.faint, 0.03)
      line(b, s * out, g, s * (far + 1), g, c.ink, 0.07)
    }
  }
}

/** The insides of the house behind everything: the loft's boards, the wings' and the cellar's back walls. */
export function drawRooms(b: Pen, t: number): void {
  const c = tones(t)
  const { x0, x1, eave, cellar, ridge } = HOUSE
  poly(b, [[x0 - 1, eave], [0, ridge + 0.8], [x1 + 1, eave]], mix(c.room, c.paper, 0.45))
  box(b, x0, eave, x1, cellar, c.room)
  if (0.9 * b.k < 5) return
  // Boards in the loft; the wings are plastered, and scored in courses; the cellar's back wall is a row of arches.
  const f = frame(b)
  b.g.beginPath()
  for (let x = Math.ceil(Math.max(x0, f.x0) / 1.6) * 1.6; x < Math.min(x1, f.x1); x += 1.6) {
    if (Math.abs(x) > PIER.out) continue
    b.g.moveTo(x, eave)
    b.g.lineTo(x, GRID.y0)
  }
  b.g.strokeStyle = mix(c.room, c.faint, 0.3)
  b.g.lineWidth = 0.03
  b.g.stroke()
  b.g.beginPath()
  for (let y = Math.ceil(Math.max(eave, f.y0) / 1.3) * 1.3; y < Math.min(cellar, f.y1); y += 1.3) {
    const odd = Math.round(y / 1.3) % 2 ? 1.4 : 0
    for (const s of [-1, 1]) {
      const a = s < 0 ? x0 : PIER.out
      const e = s < 0 ? -PIER.out : x1
      if (e < f.x0 || a > f.x1) continue
      b.g.moveTo(a, y)
      b.g.lineTo(e, y)
      for (let x = a + 1.2 + odd; x < e; x += 2.8) {
        b.g.moveTo(x, y)
        b.g.lineTo(x, y + 1.3)
      }
    }
  }
  b.g.strokeStyle = mix(c.room, c.faint, 0.26)
  b.g.stroke()
  if (f.y1 > 1) {
    b.g.beginPath()
    for (let i = -3; i <= 2; i++) {
      const a = i * 6
      b.g.moveTo(a + 0.5, cellar)
      b.g.lineTo(a + 0.5, 6.2)
      b.g.bezierCurveTo(a + 0.5, 2.6, a + 5.5, 2.6, a + 5.5, 6.2)
      b.g.lineTo(a + 5.5, cellar)
    }
    b.g.fillStyle = mix(c.room, c.faint, 0.13)
    b.g.fill()
    b.g.strokeStyle = mix(c.room, c.faint, 0.5)
    b.g.lineWidth = 0.035
    b.g.stroke()
  }
}

/** A cut wall: rose, ruled, with a heavy line round it, as a section shows what the knife went through. */
function cut(b: Pen, t: number, x0: number, y0: number, x1: number, y1: number, dir = 1): void {
  if (!seen(b, x0, y0, x1, y1)) return
  const c = tones(t)
  box(b, x0, y0, x1, y1, c.rose)
  const f = frame(b)
  hatch(b, Math.max(x0, f.x0 - 1), Math.max(y0, f.y0 - 1), Math.min(x1, f.x1 + 1), Math.min(y1, f.y1 + 1), 0.42, mix(c.rose, c.ink, 0.42), 0.03, dir)
  box(b, x0, y0, x1, y1, null, c.ink, 0.09)
}

/** Everything the section cuts through, and the roof: in front of the stage and what crosses it. */
export function drawHouse(b: Pen, t: number): void {
  const c = tones(t)
  const { x0, x1, wall, eave, ridge, cellar, foot } = HOUSE
  const shadow = mix(c.room, c.ink, 0.55)
  // The floor over the stage: two bearers and the slot between them, joists sitting in it, and a hole for the peg's trap.
  if (seen(b, -PIER.out, GRID.y0 - 1, PIER.out, GRID.y1 + 1)) {
    box(b, -PIER.in, GRID.y0, PIER.in, GRID.y1, shadow)
    const gaps: [number, number][] = [[-PIER.in, PEG.x0], [PEG.x1, PIER.in]]
    for (const [a, e] of gaps) {
      box(b, a, GRID.y0, e, GRID.y0 + 0.42, c.wood, c.ink)
      box(b, a, GRID.y1 - 0.62, e, GRID.y1, c.wood, c.ink)
      for (let x = Math.ceil(a / 1.6) * 1.6 + 0.4; x < e - 0.5; x += 1.6) {
        box(b, x, GRID.y0 + 0.42, x + 0.62, GRID.y1 - 0.62, c.wood, c.ink, 0.035)
        // The end of the grain.
        if (b.k > 16) {
          line(b, x + 0.08, GRID.y0 + 0.52, x + 0.54, GRID.y1 - 0.72, mix(c.wood, c.ink, 0.45), 0.025)
          line(b, x + 0.54, GRID.y0 + 0.52, x + 0.08, GRID.y1 - 0.72, mix(c.wood, c.ink, 0.45), 0.025)
        }
      }
    }
    for (const x of [PEG.x0, PEG.x1]) box(b, x - 0.12, GRID.y0, x + 0.12, GRID.y1, c.woodDark, c.ink, 0.035)
  }
  // The stage's own floor, slotted for the rods, on its beams.
  if (seen(b, -PIER.out, FLOOR.y0 - 0.5, PIER.out, FLOOR.y1 + 0.5)) {
    box(b, -PIER.in, FLOOR.y0, PIER.in, FLOOR.y1, shadow)
    box(b, -PIER.in, FLOOR.y0, PIER.in, FLOOR.y0 + 0.34, c.wood, c.ink)
    for (let x = -14.2; x <= 14.3; x += 3) {
      const w = Math.abs(x) < 2 ? 0 : 0.8
      if (w) box(b, x - w / 2 - 0.3, FLOOR.y0 + 0.34, x + w / 2 - 0.3, FLOOR.y1, c.wood, c.ink, 0.035)
    }
  }
  // The proscenium's piers, down to the footing, with a cap and a base.
  for (const s of [-1, 1]) {
    const a = s < 0 ? -PIER.out : PIER.in
    const e = s < 0 ? -PIER.in : PIER.out
    cut(b, t, a, GRID.y0, e, FLOOR.y1, s)
    cut(b, t, a + 0.35, FLOOR.y1, e - 0.35, cellar, s)
    box(b, a - 0.22, GRID.y0 - 0.12, e + 0.22, GRID.y0 + 0.4, c.cream, c.ink)
    box(b, a - 0.18, FLOOR.y1 - 0.3, e + 0.18, FLOOR.y1 + 0.25, c.cream, c.ink)
  }
  // The frame round the picture: a moulding, two lines deep.
  const m = 0.34
  const { x0: sx0, x1: sx1, y0: sy0 } = STAGE
  poly(b, [[sx0, 0], [sx0, sy0], [sx1, sy0], [sx1, 0], [sx1 - m, 0], [sx1 - m, sy0 + m], [sx0 + m, sy0 + m], [sx0 + m, 0]], c.brass, c.ink)
  curve(b, [[sx0 + m * 0.5, 0], [sx0 + m * 0.5, sy0 + m * 0.5], [sx1 - m * 0.5, sy0 + m * 0.5], [sx1 - m * 0.5, 0]], mix(c.brass, c.ink, 0.5), 0.03)
  // The outer walls, and the footing.
  for (const s of [-1, 1]) cut(b, t, s < 0 ? x0 - wall : x1, eave, s < 0 ? x0 : x1 + wall, cellar, s)
  cut(b, t, x0 - wall - 0.9, cellar, x1 + wall + 0.9, foot)
  drawRoof(b, t, ridge, eave)
}

function drawRoof(b: Pen, t: number, ridge: number, eave: number): void {
  const { x0, x1, wall } = HOUSE
  if (!seen(b, x0 - 4, ridge - 1, x1 + 4, eave + 1.2)) return
  const c = tones(t)
  const out = x1 + wall + 1.3
  const rise = (x: number) => ridge + 1.0 + ((eave - 0.1 - ridge - 1.0) * Math.abs(x)) / (x1 + wall)
  // The truss: a tie across the walls, two rafters, a king post, and struts.
  const wood = (ax: number, ay: number, bx: number, by: number, w: number) => rod(b, ax, ay, bx, by, w, c.wood, c.ink)
  for (const s of [-1, 1]) {
    wood(s * 20.5, eave - 0.3, s * 10.5, rise(10.5) + 0.3, 0.42)
    wood(s * 10.5, eave - 0.3, s * 10.5, rise(10.5) + 0.2, 0.36)
    wood(0, eave - 0.5, s * 10.5, rise(10.5) + 0.35, 0.42)
    wood(s * 21, eave - 0.3, s * 21, rise(21) + 0.2, 0.36)
  }
  wood(0, eave, 0, ridge + 1, 0.55)
  box(b, x0 - wall, eave - 0.75, x1 + wall, eave, c.wood, c.ink, 0.06)
  for (const s of [-1, 1]) {
    poly(b, [[0, ridge + 0.55], [s * (x1 + wall), eave - 0.72], [s * (x1 + wall), eave - 0.1], [0, ridge + 1.35]], c.wood, c.ink)
    // Slates.
    poly(b, [[0, ridge], [s * out, eave - 0.6], [s * out, eave - 0.05], [0, ridge + 0.62]], c.iron, c.ink, 0.07)
  }
  poly(b, [[-0.8, ridge + 0.4], [0, ridge - 0.7], [0.8, ridge + 0.4]], c.iron, c.ink, 0.07)
  if (b.k > 9) for (const s of [-1, 1]) for (let x = 1.6; x < out; x += 1.6) {
    const y = ridge + ((eave - 0.6 - ridge) * x) / out
    line(b, s * x, y, s * (x - 0.1), y + 0.58, mix(c.iron, c.ink, 0.5), 0.03)
  }
}

/** The drawing's own lines: the middle of the house, and the levels. */
export function drawSetting(b: Pen, t: number): void {
  const c = tones(t)
  const ink = mix(c.paper, c.faint, 0.75)
  const f = frame(b)
  if (f.x1 - f.x0 < 62) return
  centre(b, 0, HOUSE.ridge - 1.4, 0, HOUSE.ridge - 4.4, ink)
  for (const s of [-1, 1]) for (const y of [HOUSE.eave, GRID.y0, 0, HOUSE.cellar]) {
    if (y === 0) continue
    centre(b, s * (HOUSE.x1 + HOUSE.wall + 2.2), y, s * (HOUSE.x1 + HOUSE.wall + 6.4), y, ink)
  }
  void [BARREL, CORDS, DRUM, PERCH, cordX, LINE]
}
