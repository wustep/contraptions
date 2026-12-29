import { FLOOR, ROLL, over } from '../../parts'
import { gardenWater } from '../../pieces/garden/green'
import { piling } from '../../pieces/harbor/sea'
import { aboveWater } from '../../pieces/harbor/creatures'
import { BLUE, disc, line, oval, paint, rect, type G, type Pal, type Pt } from '../kit'
import { themeOf } from './borrow'
import type { Pen } from './pen'

/**
 * What a piece of Machine wants, seen this large: a foot under a post, the last of a rail, the bed of a stream. The
 * pieces are Machine's own and are left as they are; this is drawn with them, in their own cells and their own time.
 */
export interface Sheet {
  g: G
  pal: Pal
  /** The weight of its ink line. */
  w: number
  /** Its clock, and that from when it goes off. */
  t: number
  since: number
  state: { color: string }
  /** For a part that Machine has a hand for already, at `k` a cell. */
  pen: Pen
  k: number
}
export interface Mend {
  /** Behind it, and in front of it: but under the ball in either case. */
  under?: (m: Sheet) => void
  after?: (m: Sheet) => void
}

const ink = (m: Sheet, ...pts: Pt[]) => line(m.g, m.pal.ink, m.w, ...pts)
const foot = (m: Sheet, x: number, y = 0.5) => ink(m, [x - 0.06, y], [x + 0.06, y])

/** The inside wall turns out at the same centre as the long bend below it. */
function lip({ g, pal, w }: Sheet, floors: number): void {
  const r = 0.24
  g.beginPath()
  g.arc(r, floors - r, r - FLOOR, Math.PI, Math.PI / 2, true)
  paint(g, null, pal.ink, w)
}

/** The pad under a bend is fast to it by two studs, and it and the post of the rail out stand on feet. */
const seated = (floors: number): Mend => ({
  under(m) {
    lip(m, floors)
    for (const [x, y] of [[-0.01, 0.045], [0.09, 0.11]]) ink(m, [x, floors + y], [x, floors + FLOOR + 0.12])
    foot(m, 0.04, floors + 0.5)
    foot(m, 0.4, floors + 0.5)
  },
})

export const mends = {
  drop: {
    under(m) {
      seated(2).under?.(m)
      // The far side of the shaft is held by the near one.
      for (const y of [0.45, 1.45]) line(m.g, m.pal.ink, m.w * 0.7, [-FLOOR, y], [FLOOR, y])
    },
  },
  seesaw: { after: (m) => ink(m, [-0.38, 0.5], [0.38, 0.5]) },
  plunger: { after: (m) => { foot(m, 0.42); foot(m, 1.5) } },
  funnel: {
    under(m) {
      seated(1).under?.(m)
      // The rail in goes on to the glass.
      ink(m, [-0.5, FLOOR], [-0.3, FLOOR])
    },
    after({ g, pal, w, state }) {
      // Its rim, deep enough for the colour to show between the two lines.
      oval(g, 0, 0.06, 0.42, 0.095)
      paint(g, state.color, pal.ink, w * 0.9)
      oval(g, 0, 0.06, 0.345, 0.04)
      paint(g, pal.ground, pal.ink, w * 0.6)
    },
  },
  stairs: { after: (m) => ink(m, [-0.46, FLOOR], [-0.3, FLOOR]) },
  flipper: { after: (m) => foot(m, 0.04) },
  bell: {
    // The clapper hangs inside: the bell goes over it again, and only the head shows, under the lip.
    after({ g, pal, w, since, state }) {
      const [half, tall, crown] = [0.24, 0.32, -0.42]
      g.save()
      g.translate(0, crown)
      g.rotate(since < 0 ? 0 : -0.13 * Math.sin(since * 28) * Math.exp(-since * 4))
      g.beginPath()
      g.moveTo(-half, tall)
      g.bezierCurveTo(-half, 0, -half * 0.88, 0, 0, 0)
      g.bezierCurveTo(half * 0.88, 0, half, 0, half, tall)
      g.closePath()
      paint(g, state.color, pal.ink, w)
      g.restore()
      disc(g, 0, crown, 0.025)
      paint(g, state.color, pal.ink, w)
    },
  },
  bloom: {
    under(m) {
      ink(m, [-0.5, FLOOR], [-0.2, FLOOR])
      lip(m, 1)
    },
  },
  footbridge: { after: (m) => ink(m, [-0.15, 0.5], [1.15, 0.5]) },
  // The shelf that the ball goes off along stands on a post, and is in front of the water.
  fountain: { under: (m) => ink(m, [0.43, FLOOR - 1], [0.43, 0.27]), after: (m) => ink(m, [0.29, FLOOR - 1], [0.5, FLOOR - 1]) },
  // Its end post goes down to the ground.
  pumpkin: { under: (m) => ink(m, [-0.46, 0.5], [-0.46, 1.5]) },
  hose: {
    after({ g, pal, since }) {
      // What drips from it is water.
      if (since <= 0.2 || since >= 1.6) return
      const y = 0.16 + 0.3 * (((since - 0.2) * 1.4) % 1)
      const [x, r] = [1.1, 0.023]
      g.beginPath()
      g.moveTo(x - r * 0.95, y - r * 0.35)
      g.lineTo(x, y - r * 2.4)
      g.lineTo(x + r * 0.95, y - r * 0.35)
      g.arc(x, y, r, -0.35, Math.PI + 0.35)
      paint(g, gardenWater(themeOf(pal), BLUE))
    },
  },
  wateringcan: {
    after({ g, pal, w, t, since, state }) {
      // The tongue, thick enough to have a colour.
      const [a, b] = [0.3 / ROLL, 0.3 / ROLL + 0.44 / ROLL]
      g.save()
      g.translate(-0.28, FLOOR)
      g.rotate(0.35 * (t < a ? 0 : t < b ? over(t, a, b) : since < 1.2 ? 1 : 1 - over(since, 1.2, 1.6)))
      rect(g, -0.005, -0.03, 0.17, 0.06, state.color, pal.ink, w * 0.8)
      g.restore()
    },
  },
  serpent: {
    // Its tail comes up behind the near post, not through the rope on it.
    after({ pen, k, w, pal }) {
      pen.push()
      aboveWater(pen as never, k, -0.5, 1.5)
      piling(pen as never, k, pal.ink, w * k, -0.39)
      pen.pop()
    },
  },
  hockey: {
    under(m) {
      // The goal and the pole of the board stand on the table, and the post of the mallet on the ground.
      ink(m, [1.92, 0], [1.92, FLOOR])
      ink(m, [2, -0.1], [2, FLOOR])
      foot(m, -0.3)
    },
  },
} satisfies Record<string, Mend>

/** The same for the Explorations' toys, in the size of one of their squares, from the middle. */
export interface Patch {
  under?: (g: G, pal: Pal, w: number) => void
  after?: (g: G, pal: Pal, w: number) => void
}
export const patches = {
  metronome: {
    // A bar between the legs, for the arm to be pinned to.
    under: (g, pal, w) => line(g, pal.ink, w, [-0.21, 0.34], [0.21, 0.34]),
    after(g, pal, w) {
      disc(g, 0, 0.34, 0.035)
      paint(g, pal.ground, pal.ink, w)
    },
  },
  // The tower's legs go on down to the ground, and there is a rung for the weight to come down on.
  striker: { under: (g, pal, w) => { for (const x of [-0.28, -0.08]) line(g, pal.ink, w, [x, 0.7], [x, 1]); line(g, pal.ink, w, [-0.28, 0.745], [-0.08, 0.745]) } },
} satisfies Record<string, Patch>
