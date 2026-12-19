import type { Piece, Pt } from '../../../parts'
import type { Box, Placed } from '../../../plan'
import { Show, type ShowPoint } from '../../../show'
import type { Universe } from '../../../universe'
import type { World } from '../../../worlds'
import type { Framing, Performance, TitleCard } from '../../registry'
import { draw, shot } from './film'
import { DARK, ease, IVORY, RED, type Pen } from './plate'
import src from './long-hand.mp3'

const CELL = 64
const duration = 144
const theme = { name: 'enamel', label: 'Enamel', bg: DARK, ink: IVORY, colors: [RED, IVORY], weight: 1 }
const world: World = {
  name: 'the-long-hand',
  label: 'The Long Hand',
  note: 'A valley, a ring railway and the inside of a clock.',
  themes: [theme],
  backdrops: ['plain'],
  pieces: [],
  tastes: { arranged: {} },
}

// The wide plate spans all four sets. One sample per four cells lets
// drawWorld cull normally even in the smallest close-up.
const cells: Pt[] = []
for (let x = -40; x <= 40; x += 4) for (let y = -16; y <= 16; y += 4) cells.push([x, y])
const plate: Piece<null> = {
  name: 'balance',
  weight: 0,
  place: () => null,
  draw(p, _state, { k, t }) {
    const c = p.drawingContext as Pen
    c.save()
    try {
      c.scale(k / CELL, k / CELL)
      c.lineCap = 'butt'
      c.lineJoin = 'round'
      const frame = shot(t)
      // Overview backs off from the composed shot. Frame the painted horizon
      // for that whole set too, so a macro shot can't expose a scenery edge.
      const height = (Math.min(p.height, (p.width * 9) / 16) * CELL) / k
      if (height > frame.h + 1) {
        const bounds = overview(t)
        frame.x = ((bounds.x0 + bounds.x1) * CELL) / 2
        frame.y = ((bounds.y0 + bounds.y1) * CELL) / 2
        frame.h = height
      }
      draw(c, t, frame)
    } finally {
      c.restore()
    }
  },
}
const placed: Placed = {
  piece: plate,
  state: null,
  col: 0,
  row: 0,
  mirror: 1,
  cells,
  lane: { segs: [{ from: [0, 0], to: [0, 0], dur: duration }], fire: 0 },
  start: 0,
  span: duration,
  ballIn: { color: RED, id: 0, ghost: false },
  changes: [],
  points: 0,
}
const box = { x0: -40, y0: -16, x1: 40, y1: 16 }
const scene: Universe = {
  index: 0,
  seed: world.name,
  world,
  theme,
  taste: 'arranged',
  ballColor: RED,
  backdrop: 'plain',
  pieces: [placed],
  box,
  bounds: box,
  journey: duration,
}

class Clock extends Show {
  override universe() {
    return scene
  }
  override begin() {
    return 0
  }
  override indexAt() {
    return 0
  }
  override worldAt() {
    return world
  }
  override at(t: number): ShowPoint {
    const local = Math.max(0, Math.min(Number.isFinite(t) ? t : 0, duration))
    const s = shot(local)
    const [x, y] = s.red ?? s.ivory!
    // Both bearings are enamelled on the plate with the contact geometry.
    // Report the active bearing to the stage, with no default rider or trail.
    return {
      x: x / CELL,
      y: y / CELL,
      scale: 1,
      stretch: 1,
      angle: 0,
      hidden: false,
      seg: 0,
      s: local / duration,
      raw: local / duration,
      placed,
      universe: scene,
      begin: 0,
      local,
      ball: s.red ? placed.ballIn : { color: IVORY, id: 1, ghost: false },
      balls: [],
    }
  }
}

function camera(t: number): Framing {
  const s = shot(t)
  const [x, y] = s.red ?? s.ivory!
  return {
    x: s.x / CELL,
    y: s.y / CELL,
    cells: s.h / CELL,
    angle: s.roll,
    zoomFull: s.zoom,
    focus: [x / CELL, y / CELL],
  }
}

function overview(t: number): Box {
  if (t < 24 || (t >= 54 && t < 60) || t >= 105) return { x0: -14, x1: t < 24 ? 33 : 19, y0: -13, y1: 10 }
  if (t < 54) return { x0: -35, x1: 30, y0: -15, y1: 14 }
  if (t < 84) return { x0: -26, x1: 20, y0: -12, y1: 12 }
  return { x0: -35, x1: 38, y0: -18, y1: 12 }
}

// Live credits belong to the page. Save video paints the same cards in
// the export pass, leaving the drawing and all PNG stills unlettered.
const cards: Pick<TitleCard, 'names' | 'role' | 'title' | 'notes'>[] = [
  { title: true, names: ['The Long Hand'] },
  {
    role: 'With',
    names: [
      ['The traveller', 'vermilion', RED],
      ['The keeper', 'porcelain', IVORY],
    ],
  },
  { role: 'Direction, clockwork and music', names: ['Astra 6.3'], notes: ['after Interstellar'] },
]
function titles(t: number): TitleCard[] {
  const i = Math.floor((t - 130) / 4.2)
  const card = cards[i]
  if (!card) return []
  const dt = t - 130 - 4.2 * i
  const light = ease(dt, 0, 0.86) * (1 - ease(dt, 3.27, 4.2))
  return light > 0 ? [{ ...card, key: 'long-hand-' + i, light, at: [0.5, 0.135], rise: 1 - light, least: 4.5, lift: 0.25 }] : []
}

export const performance: Performance = {
  show: new Clock(world.name),
  duration,
  camera,
  overview,
  cuts: () => false,
  titles,
  soundtrack: { src, offset: 0, credit: 'The Long Hand · Astra 6.3 · Original score (MIT)' },
}
