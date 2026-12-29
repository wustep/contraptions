import { makeRng } from '../../../../../src/core/rng'
import type { Contraption as Toy } from '../../../../../src/core/types'
import { TAU, curve, disc, even, flat, frame, line, oval, paint, poly, rect, round, ramp01, runPath, say, smooth, type Contraption, type G, type Live, type Pal, type Prop, type Pt, type Realm, type Run } from '../kit'
import { belt, bucketWheel, screwLift, vortex, type Hand, type HandOf } from '../works'
import { borrow, themeOf, type Loan } from './borrow'
import { claw, crankshaft, frogs, locks } from './fourth'
import { LW, beamEngine, bees, dipper, greatLight, longcase, merryGoRound, moles, night, swell, turned, whale, bumble } from './great'
import { anchor, bandit, barrel, bellows, crabPot, dandelion, escapement, inchworms, pelican, plinko, spider, striker } from './small'
import { allotment, board, offing, showground } from './scenes'
import { clown, dodgems, ghosts, gnome, jack, mound, mousetrap, pod, ruler, seal } from './steps'
import { mends, patches } from './mend'
import { toy } from './toy'

import { bell } from '../../pieces/workshop/bell'
import { drop } from '../../pieces/workshop/drop'
import { flipper } from '../../pieces/workshop/flipper'
import { funnel } from '../../pieces/workshop/funnel'
import { inverter } from '../../pieces/workshop/inverter'
import { loop } from '../../pieces/workshop/loop'
import { paddle } from '../../pieces/workshop/paddle'
import { plunger } from '../../pieces/workshop/plunger'
import { seesaw } from '../../pieces/workshop/seesaw'
import { stairs } from '../../pieces/workshop/stairs'
import { switchback } from '../../pieces/workshop/switchback'
import { trampoline } from '../../pieces/workshop/trampoline'
import { bamboo } from '../../pieces/garden/bamboo'
import { flowerBloom } from '../../pieces/garden/bloom'
import { footbridge } from '../../pieces/garden/footbridge'
import { fountain } from '../../pieces/garden/fountain'
import { gate } from '../../pieces/garden/gate'
import { gardenGreen } from '../../pieces/garden/green'
import { hammock } from '../../pieces/garden/hammock'
import { hose } from '../../pieces/garden/hose'
import { raisedPond } from '../../pieces/garden/pond'
import { pumpkin } from '../../pieces/garden/pumpkin'
import { slide } from '../../pieces/garden/slide'
import { toadstools } from '../../pieces/garden/toadstools'
import { wateringcan } from '../../pieces/garden/wateringcan'
import { blowhole } from '../../pieces/harbor/blowhole'
import { buoy } from '../../pieces/harbor/buoy'
import { funnels } from '../../pieces/harbor/funnels'
import { serpent } from '../../pieces/harbor/serpent'
import { springboard } from '../../pieces/harbor/springboard'
import { bumper } from '../../pieces/arcade/bumper'
import { foosball } from '../../pieces/arcade/foosball'
import { helter } from '../../pieces/arcade/helter'
import { hockey } from '../../pieces/arcade/hockey'
import { mirrors } from '../../pieces/arcade/mirrors'
import { arcadeWater } from '../../pieces/arcade/neon'
import { shooter } from '../../pieces/arcade/shooter'
import { skee } from '../../pieces/arcade/skee'

import { abacus } from '../../../../../src/contraptions/abacus'
import { gear } from '../../../../../src/contraptions/gear'
import { metronome } from '../../../../../src/contraptions/metronome'
import { orrery } from '../../../../../src/contraptions/orrery'
import { pendulumWave } from '../../../../../src/contraptions/pendulum-wave'
import { windmill } from '../../../../../src/contraptions/windmill'
import { bigTop } from '../../../../../src/contraptions/circus/big-top'
import { highStriker } from '../../../../../src/contraptions/circus/high-striker'
import { juggler } from '../../../../../src/contraptions/circus/juggler'

/**
 * Machine's own four worlds, met as universes: the workshop, the garden, the harbour and the arcade at night. They keep
 * Machine's hand: one ink line, flat fills, five colours. The small contraptions are Machine's pieces
 * themselves, played for ball after ball (`borrow.ts`); the great ones are its slow machines built again to run without
 * stopping (`works.ts`); and what stands about is out of the Explorations.
 */

const hand: HandOf = (pal): Hand => ({ ink: pal.ink, lw: 0.055 * Number(pal.lw ?? 1), a: pal.a, b: pal.b, c: pal.c, pale: pal.e })
/** The track, as the great machines have it at their two ends. */
const bit = (l: Live, a: Pt, b: Pt): void => line(l.g, l.pal.ink, LW(l.pal), [a[0], a[1] + 0.2], [b[0], b[1] + 0.2])

const pal = (ground: string, ink: string, [a, b, c, d, e]: string[], deep = ink, lw = '1'): Pal => ({ ground, ink, a, b, c, d, e, deep, glow: c, lw })

const HX = [1, 0, -1, 0]
const HY = [0, 1, 0, -1]
/**
 * Machine's rail: one line under the ball where it rolls, on a post here and there, and a tube where it falls, climbs
 * or turns. A climb has rungs in it that a chain might be hooking.
 */
function rail(g: G, p: Pal, run: Run, kind: 'post' | 'stake' | 'pile' | 'lamp'): void {
  const w = LW(p)
  const flatRun = (c: Run['cells'][number]) => c.in === c.out && HY[c.in] === 0
  for (const c of run.cells) {
    const one: Run = { cells: [c], head: 'stand', tail: 'stand' }
    if (flatRun(c)) {
      const off = c.in === 0 ? 0.2 : -0.2
      runPath(g, one, off)
      paint(g, null, p.ink, w)
      if (c.half) continue
      const y = c.y + 0.2
      if ((c.x + c.y) % 2) continue
      if (kind === 'post') {
        line(g, p.ink, w, [c.x, y], [c.x, c.y + 0.5])
        line(g, p.ink, w, [c.x - 0.12, c.y + 0.5], [c.x + 0.12, c.y + 0.5])
      } else if (kind === 'stake') {
        poly(g, [[c.x - 0.05, y], [c.x + 0.05, y], [c.x + 0.05, c.y + 0.42], [c.x, c.y + 0.5], [c.x - 0.05, c.y + 0.42]])
        paint(g, p.b, p.ink, w * 0.7)
      } else if (kind === 'pile') {
        rect(g, c.x - 0.07, y, 0.14, 0.34, p.c, p.ink, w * 0.8)
        curve(g, [[c.x - 0.2, c.y + 0.52], [c.x - 0.1, c.y + 0.48], [c.x, c.y + 0.52], [c.x + 0.1, c.y + 0.48], [c.x + 0.2, c.y + 0.52]])
        paint(g, null, p.sea ?? p.a, w)
      } else {
        for (const s of [-0.25, 0.25]) {
          line(g, p.ink, w * 1.2, [c.x + s, y + w * 0.4], [c.x + s, y + 0.08])
          disc(g, c.x + s, y + 0.13, 0.055)
          paint(g, [p.a, p.b, p.c, p.d][(c.x + (s > 0 ? 1 : 0) + c.y) & 3], p.ink, w * 0.5)
        }
      }
      continue
    }
    // A tube.
    runPath(g, one)
    g.lineCap = 'butt'
    paint(g, null, p.ink, 0.62)
    paint(g, null, p.tube ?? p.e, 0.62 - w * 2)
    g.lineCap = 'round'
    if (c.in === 3 && c.out === 3) for (const dy of [-0.3, 0, 0.3]) line(g, p.ink, w * 0.7, [c.x - 0.16, c.y + dy + 0.06], [c.x, c.y + dy - 0.04], [c.x + 0.16, c.y + dy + 0.06])
  }
  // A collar wherever tube meets rail, and at a tube's open end: there it is drawn back on to the tube, so that the
  // rail that comes after ends in the edge of it and not out on its face.
  const collar = (cx: number, cy: number, d: number, back = 0) => {
    const [x, y] = [cx + HX[d] * w * back, cy + HY[d] * w * back]
    const [nx, ny] = [-HY[d], HX[d]]
    line(g, p.ink, w * 3.2, [x + nx * 0.33, y + ny * 0.33], [x - nx * 0.33, y - ny * 0.33])
    line(g, p.a, w * 1.4, [x + nx * 0.32, y + ny * 0.32], [x - nx * 0.32, y - ny * 0.32])
  }
  run.cells.forEach((c, i) => {
    if (flatRun(c)) return
    const before = run.cells[i - 1]
    const after = run.cells[i + 1]
    if ((!before && run.head === 'stand') || (before && flatRun(before))) collar(c.x - HX[c.in] / 2, c.y - HY[c.in] / 2, c.in, before ? 0 : 1.2)
    if ((!after && run.tail === 'stand') || (after && flatRun(after))) collar(c.x + HX[c.out] / 2, c.y + HY[c.out] / 2, c.out, after ? 0 : -1.2)
  })
}

const dice = makeRng('machine')
const lend = (theme: Pal, list: [Parameters<typeof borrow>[0], Loan][]): Contraption[] => list.map(([piece, loan]) => borrow(piece, loan, dice, themeOf(theme)))

const stand = (w: number, h: number, more: Partial<Prop>, draw: (g: G, p: Pal, lw: number, rng: Parameters<Prop['draw']>[2]) => void): Prop => ({ w, h, ...more, draw: (g, p, rng) => draw(g, p, LW(p), rng) })
const t = (x: unknown) => x as Toy<any>

/* ------------------------------------------------------------------ the workshop */

const WORKSHOP = [
  pal('#F1EBDD', '#2B2620', ['#D9A441', '#A63D2F', '#3F5F7A', '#5E7A4E', '#FBF7EC'], '#A63D2F'),
  pal('#EBF1F4', '#212121', ['#FCB500', '#E76B31', '#009135', '#EB335E', '#FFFFFF'], '#009135'),
  pal('#0E3B5C', '#DCEBF7', ['#2E7396', '#17506F', '#F7C948', '#3F8E77', '#134a6d'], '#062338', '0.85'),
]
WORKSHOP[2].glow = '#7FD1E8'
const workshop: Realm = {
  id: 'workshop',
  school: 'Ink, brass and gravity',
  names: [['Number Nine', 'Patent', 'The Upstairs', 'Model', 'The Improved', 'Bench'], ['Ball Conveyance', 'Escapement', 'Marble Works', 'Lift and Drop', 'Perpetual Motion', 'Roller']],
  pals: WORKSHOP,
  kit: [
    longcase,
    beamEngine,
    crankshaft,
    screwLift(hand, { name: 'the screw', rail: bit, still: true }),
    belt(hand, { name: 'the belt', weight: 3, rail: bit }),
    bellows,
    escapement,
    mousetrap,
    ruler,
    ...lend(WORKSHOP[0], [
      [loop, { exit: [2, 0], weight: 11 }],
      [trampoline, { exit: [2, 0], weight: 9 }],
      [flipper, { exit: [1, -1], deep: true, wide: 3, weight: 2, hue: (t) => t.colors[1], mend: mends.flipper }],
      [stairs, { exit: [1, 1], wide: 3, weight: 4.5, mend: mends.stairs }],
      [funnel, { exit: [1, 1], wide: 3, weight: 3, mend: mends.funnel }],
      [switchback, { exit: [1, 2], deep: true, wide: 2, weight: 4 }],
      [drop, { exit: [1, 2], deep: true, wide: 2, weight: 7, mend: mends.drop }],
      [seesaw, { exit: [1, 0], weight: 0.7, back: [0.7, 2.95], mend: mends.seesaw }],
      [paddle, { exit: [1, 0], deep: true, leans: [[0, -1]] }],
      // The ball shoulders the clapper before the knock. Let the old swing die before that first touch.
      [bell, { exit: [1, 0], deep: true, from: 0.08, back: [0.9, 3.35], leans: [[0, -1]], mend: mends.bell }],
      [plunger, { exit: [3, 0], deep: true, back: [1.1, 3.75], rate: 1.1, mend: mends.plunger }],
      [inverter, { exit: [3, 0], deep: true, weight: 0.8, leans: [[1, -1], [2, -1], [3, -1]] }],
    ]),
  ],
  ground: board,
  track: (g, p, run) => rail(g, p, run, 'post'),
  props: [
    toy(t(orrery), 12, { max: 1 }),
    toy(t(gear), 8, { max: 1 }),
    toy(t(metronome), 4, { max: 1, patch: patches.metronome }),
    toy(t(abacus), 8, { max: 1 }),
    toy(t(pendulumWave), 10, { max: 1 }),
    stand(1.7, 0.9, { max: 1 }, (g, p, lw) => {
      // The oil can.
      line(g, p.ink, lw * 1.4, [0, 0.86], [1.7, 0.86])
      line(g, p.ink, lw * 1.6, [0.55, 0.44], [0.62, 0.2], [1.24, 0.06])
      poly(g, [[0.3, 0.84], [0.38, 0.4], [0.72, 0.4], [0.8, 0.84]])
      paint(g, p.b, p.ink, lw)
      round(g, 0.98, 0.56, 0.5, 0.28, 0.05)
      paint(g, p.a, p.ink, lw)
    }),
    stand(3, 2, { max: 1 }, (g, p, lw) => {
      // Everything has a place. Most of it is in it.
      round(g, 0.06, 0.08, 2.88, 1.84, 0.05)
      paint(g, p.e, p.ink, lw)
      for (let j = 0; j < 6; j++) for (let i = 0; i < 10; i++) { disc(g, 0.24 + i * 0.28, 0.26 + j * 0.29, 0.014); paint(g, p.ink) }
      g.lineJoin = 'round'
      // Saw.
      poly(g, [[0.84, 0.32], [2.0, 0.42], [2.0, 0.5], ...Array.from({ length: 23 }, (_, i): Pt => [1.98 - i * 0.05, 0.6 + (i % 2 ? 0.045 : 0) + i * 0.0035]), [0.84, 0.68]])
      paint(g, p.ground, p.ink, lw * 0.8)
      curve(g, [[0.84, 0.28], [0.62, 0.28], [0.4, 0.3], [0.42, 0.44], [0.36, 0.6], [0.46, 0.7], [0.62, 0.66], [0.86, 0.7]], true)
      paint(g, p.b, p.ink, lw)
      oval(g, 0.58, 0.48, 0.08, 0.06)
      paint(g, p.e, p.ink, lw * 0.7)
      // Spanner.
      line(g, p.ink, 0.17, [2.4, 0.56], [2.4, 1.5])
      line(g, p.a, 0.17 - lw * 1.6, [2.4, 0.56], [2.4, 1.5])
      for (const [y, s] of [[0.42, -1], [1.62, 1]] as const) { g.beginPath(); g.arc(2.4, y, 0.19, s * (Math.PI / 2) + 0.55, s * (Math.PI / 2) - 0.55 + TAU); g.lineTo(2.4, y); g.closePath(); paint(g, p.a, p.ink, lw) }
      // Hammer.
      line(g, p.ink, 0.13, [0.62, 0.98], [0.62, 1.72])
      line(g, p.c, 0.13 - lw * 1.5, [0.62, 0.98], [0.62, 1.72])
      poly(g, [[0.3, 0.92], [0.44, 0.86], [0.88, 0.86], [0.88, 1.08], [0.44, 1.08], [0.3, 1.0]])
      paint(g, p.d, p.ink, lw)
      // Pliers.
      for (const s of [-1, 1]) { curve(g, [[1.16, 1.12], [1.16 + s * 0.13, 1.34], [1.16 + s * 0.13, 1.74]]); paint(g, null, p.ink, 0.12); paint(g, null, p.b, 0.12 - lw * 1.5) }
      poly(g, [[1.04, 1.16], [1.08, 0.84], [1.15, 0.8], [1.17, 0.8], [1.24, 0.84], [1.28, 1.16]])
      paint(g, p.ground, p.ink, lw)
      line(g, p.ink, lw * 0.7, [1.16, 0.82], [1.16, 1.1])
      disc(g, 1.16, 1.14, 0.05)
      paint(g, p.ink)
      // And where the screwdriver goes.
      g.save()
      g.globalAlpha *= 0.35
      g.setLineDash([0.07, 0.06])
      round(g, 1.68, 0.86, 0.2, 0.42, 0.06)
      paint(g, null, p.ink, lw * 0.8)
      rect(g, 1.745, 1.28, 0.07, 0.42, null, p.ink, lw * 0.8)
      g.setLineDash([])
      g.restore()
    }),
    {
      // The lamp, and what it is looking at.
      w: 2, h: 2, max: 1,
      draw() {},
      live(g, p, clock, rng) {
        const lw = LW(p)
        const nod = Math.sin(clock * 0.8 + rng.next() * 6) * 0.05
        const elbow1: Pt = [0.42 + nod * 0.6, 1.02]
        const head: Pt = [1.1 + nod, 0.46]
        // The light of it falls on paper. On a blueprint it would be mud.
        if (!night(p)) {
          g.save()
          g.globalAlpha *= 0.4
          poly(g, [[head[0] + 0.0, head[1] + 0.26], [head[0] + 0.34, head[1] + 0.02], [1.92, 1.86], [0.94, 1.86]])
          paint(g, '#ffd65c')
          g.restore()
        }
        line(g, p.ink, lw * 1.4, [0.04, 1.9], [1.96, 1.9])
        for (const [a, b] of [[[0.6, 1.8], elbow1], [elbow1, head]] as [Pt, Pt][]) { line(g, p.ink, 0.11, a, b); line(g, p.b, 0.11 - lw * 1.4, a, b) }
        round(g, 0.34, 1.76, 0.52, 0.13, 0.05)
        paint(g, p.b, p.ink, lw)
        disc(g, ...elbow1, 0.075)
        paint(g, p.a, p.ink, lw)
        g.save()
        g.translate(...head)
        g.rotate(-0.62 + nod)
        disc(g, 0, 0.24, 0.12)
        paint(g, '#ffd65c', p.ink, lw * 0.8)
        curve(g, [[-0.08, -0.16], [0.08, -0.16], [0.13, 0], [0.3, 0.24], [-0.3, 0.24], [-0.13, 0]], true)
        paint(g, p.b, p.ink, lw)
        g.restore()
        rect(g, 1.14, 1.76, 0.66, 0.13, p.e, p.ink, lw)
        rect(g, 1.2, 1.64, 0.56, 0.12, p.d, p.ink, lw)
      },
    },
    stand(2, 1, { max: 1 }, (g, p, lw) => {
      // Screws, washers, and the ones from the last thing.
      line(g, p.ink, lw * 1.6, [0.04, 0.92], [1.96, 0.92])
      for (let i = 0; i < 4; i++) {
        const x = 0.12 + i * 0.46
        const hue = [p.a, p.b, p.c, p.d][i]
        round(g, x, 0.3, 0.38, 0.6, 0.06)
        paint(g, p.e, p.ink, lw)
        g.save()
        round(g, x, 0.3, 0.38, 0.6, 0.06)
        g.clip()
        const deep = [0.56, 0.46, 0.66, 0.5][i]
        for (let k = 0; k < 16; k++) { const u = x + 0.06 + (k % 4) * 0.09; const v = 0.86 - Math.floor(k / 4) * 0.095; if (v < deep) continue; if (i % 2) { disc(g, u, v, 0.034); paint(g, null, p.ink, lw * 0.7) } else line(g, p.ink, lw * 0.8, [u - 0.03, v + 0.025], [u + 0.03, v - 0.025]) }
        g.restore()
        round(g, x, 0.3, 0.38, 0.6, 0.06)
        paint(g, null, p.ink, lw)
        round(g, x - 0.02, 0.18, 0.42, 0.13, 0.03)
        paint(g, hue, p.ink, lw)
      }
    }),
    stand(1, 2, { max: 1 }, (g, p, lw) => {
      // The other person's apron. It is blue, whatever the rest of the room is.
      const [blue, spot] = night(p) ? [p.a, p.c] : ['#3f5f7a', p.a]
      line(g, p.ink, lw * 1.6, [0.2, 0.14], [0.8, 0.14])
      for (const x of [0.36, 0.64]) { line(g, p.ink, lw * 1.4, [x, 0.14], [x, 0.24]); disc(g, x, 0.26, 0.03); paint(g, p.ink) }
      g.lineJoin = 'round'
      curve(g, [[0.36, 0.26], [0.42, 0.5], [0.5, 0.56], [0.58, 0.5], [0.64, 0.26]])
      paint(g, null, p.ink, lw)
      g.beginPath()
      g.moveTo(0.34, 0.5)
      g.lineTo(0.66, 0.5)
      g.quadraticCurveTo(0.68, 0.86, 0.92, 0.94)
      g.lineTo(0.92, 1.84)
      g.lineTo(0.08, 1.84)
      g.lineTo(0.08, 0.94)
      g.quadraticCurveTo(0.32, 0.86, 0.34, 0.5)
      g.closePath()
      paint(g, blue, p.ink, lw)
      line(g, p.ink, 0.085, [0.38, 1.24], [0.35, 0.96])
      line(g, p.b, 0.085 - lw, [0.38, 1.24], [0.35, 0.96])
      round(g, 0.26, 1.16, 0.48, 0.34, 0.04)
      paint(g, blue, p.ink, lw * 0.9)
      line(g, p.ink, lw * 0.7, [0.5, 1.16], [0.5, 1.5])
      for (const [x, y, hue] of [[0.7, 0.98, spot], [0.3, 1.66, p.d], [0.66, 1.7, p.b]] as const) { oval(g, x, y, 0.06, 0.04, 0.5); paint(g, hue) }
    }),
    {
      // Nearly drinkable.
      w: 1, h: 1, max: 1,
      draw(g, p) {
        const lw = LW(p)
        curve(g, [[0.66, 0.5], [0.9, 0.48], [0.9, 0.76], [0.64, 0.78]])
        paint(g, null, p.ink, 0.1)
        paint(g, null, p.b, 0.1 - lw * 1.4)
        round(g, 0.22, 0.42, 0.46, 0.48, 0.06)
        paint(g, p.b, p.ink, lw)
        rect(g, 0.23, 0.56, 0.44, 0.1, p.e)
        round(g, 0.22, 0.42, 0.46, 0.48, 0.06)
        paint(g, null, p.ink, lw)
        line(g, p.ink, lw * 1.4, [0.06, 0.92], [0.94, 0.92])
      },
      live(g, p, clock) {
        for (const [i, x] of [0.36, 0.54].entries()) { curve(g, Array.from({ length: 6 }, (_, k): Pt => [x + Math.sin(clock * 2 + k * 1.2 + i * 2) * 0.03, 0.36 - k * 0.055])); g.save(); g.globalAlpha *= 0.6; paint(g, null, p.ink, LW(p) * 0.7); g.restore() }
      },
    },
    {
      // Management.
      w: 2, h: 1, max: 1,
      draw(g, p) { line(g, p.ink, LW(p) * 1.6, [0.06, 0.92], [1.94, 0.92]) },
      live(g, p, clock, rng) {
        const lw = LW(p)
        const o = rng.next() * 6
        const up = Math.sin(clock * 1.3 + o) * 0.018
        const flick = Math.max(0, Math.sin(clock * 0.9 + o)) ** 6 * 0.14
        curve(g, [[1.5, 0.86], [1.74, 0.86], [1.86, 0.74 - flick], [1.8, 0.62 - flick]])
        paint(g, null, p.ink, 0.12)
        paint(g, null, p.a, 0.12 - lw * 1.5)
        curve(g, [[0.44, 0.9], [0.4, 0.64], [0.62, 0.46 - up], [1.1, 0.36 - up * 1.5], [1.5, 0.5 - up], [1.64, 0.78], [1.56, 0.9]])
        g.closePath()
        paint(g, p.a, p.ink, lw)
        g.save()
        g.clip()
        for (const [x, y] of [[1.04, 0.36], [1.2, 0.37], [1.36, 0.42]] as const) {
          curve(g, [[x, y - 0.05 - up], [x + 0.03, y + 0.08 - up], [x, y + 0.17 - up]])
          paint(g, null, p.ink, lw * 0.8)
        }
        g.restore()
        g.lineJoin = 'round'
        // Its chin rests on the near paw.
        g.beginPath()
        g.moveTo(0.24, 0.56)
        g.lineTo(0.26, 0.34)
        g.lineTo(0.38, 0.44)
        g.quadraticCurveTo(0.46, 0.42, 0.54, 0.44)
        g.lineTo(0.66, 0.34)
        g.lineTo(0.68, 0.56)
        g.bezierCurveTo(0.72, 0.9, 0.2, 0.9, 0.24, 0.56)
        g.closePath()
        paint(g, p.a, p.ink, lw)
        for (const s of [-1, 1]) {
          curve(g, [[0.46 + s * 0.05, 0.58], [0.46 + s * 0.1, 0.61], [0.46 + s * 0.15, 0.58]])
          paint(g, null, p.ink, lw * 0.64)
          for (const d of [-1, 1]) line(g, p.ink, lw * 0.36, [0.46 + s * 0.105, 0.675 + d * 0.02], [0.46 + s * 0.302, 0.68 + d * 0.05])
        }
        poly(g, [[0.43, 0.65], [0.49, 0.65], [0.46, 0.69]])
        paint(g, p.ink)
        for (const x of [0.44, 0.68]) { oval(g, x, 0.86, 0.12, 0.06); paint(g, p.e, p.ink, lw * 0.8) }
      },
    },
  ],
  ball: (g, b, p) => machineBall(g, b, p),
  ring: { fill: '#D9A441', ink: '#2B2620', lw: 0.04, bead: '#2B2620', n: 10 },
}

/** Machine's ball: flat, and one line round it. */
function machineBall(g: G, b: Parameters<Realm['ball']>[1], p: Pal): void {
  flat(g, b, p.ink, 0.034)
}

/* ------------------------------------------------------------------ the garden */

const GARDEN = [
  { ...pal('#F3F1E4', '#233A1F', ['#5C9E4A', '#C9643B', '#F0B429', '#9A7BC4', '#FBFAF0'], '#5C9E4A'), soil: '#a9764c', hollow: '#6b4532' },
  { ...pal('#E9DCC4', '#3A2B1E', ['#6B8E3D', '#B6452C', '#DDA63A', '#8FBBD9', '#F4EEE2'], '#6B8E3D'), soil: '#97673f', hollow: '#6b4532' },
  { ...pal('#DCE9DD', '#1F3A3A', ['#4E9A78', '#D9735B', '#F2C75C', '#7FA8C9', '#F7FBF4'], '#1F6A5A'), soil: '#b08867', hollow: '#6b4532' },
]
const leaf = (g: G, p: Pal, x: number, y: number, a: number, l: number, fill: string, lw: number) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.beginPath()
  g.moveTo(0, 0)
  g.quadraticCurveTo(l * 0.5, -l * 0.42, l, 0)
  g.quadraticCurveTo(l * 0.5, l * 0.42, 0, 0)
  paint(g, fill, p.ink, lw)
  g.restore()
}
const flower = (g: G, p: Pal, x: number, y: number, r: number, fill: string, lw: number, n = 6, turn = 0) => {
  const petal = (i: number) => {
    const a = turn + (i / n) * TAU
    disc(g, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.42)
    paint(g, fill, p.ink, lw * 0.8)
  }
  for (let i = 0; i < n; i++) petal(i)
  // Each lies on the one before it, and so does the first on the last.
  g.save()
  poly(g, [[x, y], ...[turn - 1.6, turn + Math.PI / n].map((a): Pt => [x + Math.cos(a) * r * 3, y + Math.sin(a) * r * 3])])
  g.clip()
  petal(0)
  petal(1)
  g.restore()
  disc(g, x, y, r * 0.36)
  paint(g, p.c === fill ? p.b : p.c, p.ink, lw * 0.8)
}
/** What a plant stands on where a machine would have posts: a stalk, out of its own heap of earth, and no floor. */
function stalk(g: G, h: Hand, a: Pt, b: Pt): void {
  if (a[1] === b[1]) return
  line(g, h.ink, 0.15, a, b)
  line(g, h.a, 0.065, a, b)
  mound(g, { ink: h.ink, b: h.b, ...(h.soil ? { soil: h.soil } : {}) }, b[0], b[1] + 0.05, h.lw, 0.28)
}
/** A one-cell game of croquet. Borrow the can's rolling lane for the
 * hesitation on the mark and the push off it, with a mallet on a pivot. */
const mallet: typeof wateringcan = {
  name: 'croquet mallet',
  weight: 1,
  place: wateringcan.place,
  draw(p, _, { k, ink, weight, theme, since }) {
    const g: G = p.drawingContext
    const [green, red, yellow, , cream] = theme.colors
    const w = weight / k
    const seat = 0.02
    const height = 0.46
    // At the strike the face is tangent to the ball. Drive it through
    // the first part of its roll, then draw the hammer up for the next.
    const reach = 0.13 + 0.1 + w * 0.4
    const contact = Math.asin(reach / height)
    const arm = Math.sqrt(height ** 2 - reach ** 2)
    const angle = since < 0
      ? Math.PI / 2 + (contact - Math.PI / 2) * smooth(ramp01(since, -0.22, 0))
      : contact - (contact + 0.35) * smooth(ramp01(since, 0, 0.264)) + (0.35 + Math.PI / 2) * smooth(ramp01(since, 0.285, 0.99))
    frame(g, 0, 0, 0, () => {
      line(g, ink, w, [-0.5, 0.13], [0.5, 0.13])
      const stem: Pt[] = [[0.35, 0.105], [0.35, -height], [seat, -height]]
      line(g, ink, w * 2.6, ...stem)
      line(g, green, w, ...stem)
      const colors = pal(theme.bg, ink, theme.colors)
      leaf(g, colors, 0.35, -height, -0.86, 0.186, green, w * 0.74)
      leaf(g, colors, 0.35, -height, -2.15, 0.15, green, w * 0.74)
      frame(g, seat, -height, angle, () => {
        line(g, ink, w * 2.2, [0, 0], [0, arm])
        line(g, yellow, w * 0.7, [0, 0], [0, arm])
        round(g, -0.1, arm - 0.058, 0.2, 0.116, 0.018)
        paint(g, red, ink, w * 0.8)
        for (const d of [-0.054, 0.054]) rect(g, d - 0.012, arm - 0.044, 0.024, 0.088, cream)
      })
      flower(g, colors, seat, -height, 0.117, cream, w * 0.68)
    }, k)
  },
}

const garden: Realm = {
  id: 'garden',
  school: 'Soil, water and bloom',
  names: [['Behind', 'Under', 'The Far End of', 'Sunday in', 'Rain on', 'The Gate to'], ['the Allotment', 'the Toadstools', 'the Lily Pool', 'the Compost', 'the Beanstalk', 'the Potting Shed']],
  pals: GARDEN,
  kit: [
    moles,
    bees,
    frogs,
    vortex((p) => ({ ...hand(p), a: p.a, b: p.a, pale: p.d, soil: p.soil }), { name: 'the pitcher plant', rail: bit, post: stalk, solid: true }),
    inchworms,
    dandelion,
    spider,
    gnome,
    pod,
    ...lend(GARDEN[0], [
      [raisedPond, { exit: [3, 0], deep: true, from: 0, back: [1.2, 2.4], rate: 1.2, hue: gardenGreen }],
      [toadstools, { exit: [2, -1], deep: true, wide: 4, weight: 14, back: [1.5, 2.45] }],
      [fountain, { exit: [1, -1], deep: true, wide: 3, weight: 4, back: [1.04, 1.94], mend: mends.fountain }],
      [hammock, { exit: [2, 0], deep: true, back: [1, 2.14], rate: 1.1 }],
      [footbridge, { exit: [2, 0], deep: true, leans: [[0, -1], [1, -1], [2, -1]], mend: mends.footbridge }],
      [hose, { exit: [2, 0], deep: true, from: 0.05, leans: [[1, -1]], mend: mends.hose }],
      [gate, { exit: [2, 0], deep: true, from: 0.2, leans: [[1, -1], [2, -1]] }],
      [flowerBloom, { exit: [1, 1], wide: 3, from: 0.72, weight: 14, mend: mends.bloom }],
      [bamboo, { exit: [-1, 1], dir: -1, lead: 0.4, rate: 1.25, from: 0.2, leans: [[1, -1]] }],
      [pumpkin, { exit: [1, 1], wide: 3, weight: 6, mend: mends.pumpkin }],
      [slide, { exit: [1, 1], wide: 3, weight: 5 }],
      [mallet, { exit: [1, 0], rate: 1.2, room: [[0, -1]] }],
    ]),
  ],
  ground: allotment,
  track: (g, p, run) => rail(g, p, run, 'stake'),
  props: [
    toy(t(windmill), 6, { max: 1, size: 2, rows: [2, 5] }),
    {
      // A sunflower that looks after the ball.
      w: 1, h: 2.6, max: 1, rows: [1, 4],
      draw(g, p) {
        const lw = LW(p)
        curve(g, [[0.5, 2.52], [0.46, 1.8], [0.54, 1.2], [0.5, 0.62]])
        paint(g, null, p.ink, 0.13)
        paint(g, null, p.a, 0.06)
        mound(g, p, 0.5, 2.57, lw)
        leaf(g, p, 0.49, 1.9, -0.4, 0.46, p.a, lw)
        leaf(g, p, 0.5, 1.5, Math.PI + 0.4, 0.44, p.a, lw)
      },
      live(g, p, clock, rng) { flower(g, p, 0.5, 0.55 + Math.sin(clock * 1.1 + rng.next() * 6) * 0.03, 0.46, p.c, LW(p), 11, Math.sin(clock * 0.7) * 0.16) },
    },
    {
      w: 1.8, h: 1, max: 1, rows: [3, 6],
      draw(g, p, rng) {
        const lw = LW(p)
        for (let i = 0; i < 3; i++) {
          const x = 0.3 + i * 0.6
          const hgt = 0.26 + rng.next() * 0.14
          line(g, p.ink, lw, [x, 0.62], [x, 0.62 - hgt])
          flower(g, p, x, 0.62 - hgt, 0.18, [p.b, p.d, p.c][i], lw)
          poly(g, [[x - 0.2, 0.6], [x + 0.2, 0.6], [x + 0.13, 0.96], [x - 0.13, 0.96]])
          paint(g, p.b, p.ink, lw)
        }
      },
    },
    {
      // A bee.
      w: 2, h: 1, max: 1, of: 'bees', weight: 0.8,
      draw() {},
      live(g, p, clock, rng) {
        const a = clock * 1.4 + rng.next() * 6
        const x = 1 + Math.sin(a) * 0.72
        const y = 0.56 + Math.sin(a * 2) * 0.25
        const face = Math.max(-1, Math.min(1, Math.cos(a) * 4))
        frame(g, x, y, 0, () => bumble(g, p, LW(p) * 1.2, clock, face), 0.7, 0.7)
      },
    },
    stand(1, 2, { max: 1, rows: [2, 5] }, (g, p, lw) => {
      // The gnome. He has been told about the fish.
      line(g, p.ink, lw, [0.04, 1.97], [0.96, 1.97])
      for (const x of [0.3, 0.6]) { oval(g, x, 1.88, 0.17, 0.09); paint(g, p.ink) }
      curve(g, [[0.12, 1.84], [0.16, 1.4], [0.3, 1.1], [0.6, 1.1], [0.74, 1.4], [0.78, 1.84]], true)
      paint(g, p.d, p.ink, lw)
      line(g, p.ink, lw * 1.8, [0.14, 1.6], [0.76, 1.6])
      rect(g, 0.38, 1.53, 0.14, 0.14, p.c, p.ink, lw * 0.6)
      line(g, p.ink, 0.15 + lw, [0.7, 1.36], [0.8, 1.52])
      line(g, p.d, 0.15 - lw, [0.7, 1.36], [0.8, 1.52])
      line(g, p.ink, lw * 0.9, [0.78, 1.64], [0.92, 0.3])
      line(g, p.ink, lw * 0.5, [0.92, 0.3], [0.96, 1.3])
      disc(g, 0.96, 1.36, 0.05)
      paint(g, p.c, p.ink, lw * 0.6)
      line(g, p.ink, 0.15 + lw, [0.2, 1.36], [0.12, 1.52])
      line(g, p.d, 0.15 - lw, [0.2, 1.36], [0.12, 1.52])
      for (const x of [0.12, 0.8]) { disc(g, x, 1.52, 0.07); paint(g, '#eab694', p.ink, lw * 0.8) }
      disc(g, 0.45, 0.92, 0.2)
      paint(g, '#eab694', p.ink, lw)
      curve(g, [[0.22, 0.94], [0.45, 1.02], [0.68, 0.94], [0.66, 1.2], [0.45, 1.46], [0.24, 1.2]], true)
      paint(g, p.e, p.ink, lw)
      poly(g, [[0.18, 0.82], [0.36, 0.44], [0.34, 0.08], [0.58, 0.44], [0.72, 0.82]])
      g.lineJoin = 'round'
      paint(g, p.b, p.ink, lw)
      disc(g, 0.45, 0.97, 0.06)
      paint(g, p.b, p.ink, lw * 0.6)
      for (const x of [0.37, 0.53]) { disc(g, x, 0.89, 0.02); paint(g, p.ink) }
    }),
    stand(2, 1, { max: 1, rows: [3, 6] }, (g, p, lw) => {
      // Barrow of pumpkins.
      for (const [x, y, r] of [[0.78, 0.3, 0.2], [1.2, 0.26, 0.23], [1.56, 0.34, 0.16]] as const) {
        line(g, p.ink, lw * 1.4, [x, y - r * 0.8], [x + 0.03, y - r * 1.2])
        oval(g, x, y, r * 1.1, r)
        paint(g, p.b, p.ink, lw)
        oval(g, x, y, r * 0.45, r)
        paint(g, null, p.ink, lw * 0.6)
      }
      line(g, p.ink, lw * 1.6, [0.06, 0.46], [1.62, 0.8])
      line(g, p.ink, lw * 1.4, [0.72, 0.7], [0.62, 0.95])
      poly(g, [[0.5, 0.36], [1.8, 0.36], [1.58, 0.74], [0.68, 0.74]])
      g.lineJoin = 'round'
      paint(g, p.a, p.ink, lw)
      disc(g, 1.62, 0.8, 0.16)
      paint(g, p.e, p.ink, lw)
      disc(g, 1.62, 0.8, 0.03)
      paint(g, p.ink)
    }),
    stand(2, 2, { max: 1, rows: [2, 5] }, (g, p, lw) => {
      // The scarecrow, and the crow.
      line(g, p.ink, 0.13, [1, 1.9], [1, 1.2])
      line(g, p.c, 0.13 - lw * 1.6, [1, 1.9], [1, 1.2])
      mound(g, p, 1, 1.97, lw)
      for (const [x, d] of [[0.14, -1], [1.86, 1]] as const) for (const q of [-0.09, 0, 0.09]) line(g, p.c, lw, [x, 0.84], [x + d * 0.1, 0.84 + q])
      poly(g, [[0.16, 0.72], [0.8, 0.7], [1.2, 0.7], [1.84, 0.72], [1.82, 0.98], [1.28, 0.98], [1.36, 1.6], [1.2, 1.52], [1.1, 1.64], [0.96, 1.54], [0.8, 1.64], [0.64, 1.58], [0.72, 0.98], [0.18, 0.98]])
      g.lineJoin = 'round'
      paint(g, p.b, p.ink, lw)
      rect(g, 0.8, 1.16, 0.2, 0.2, p.c, p.ink, lw * 0.7)
      line(g, p.ink, lw * 0.7, [1.02, 0.76], [1.02, 1.5])
      for (const [x, d] of [[0.88, -1], [1.12, 1]] as const) line(g, p.c, lw, [x, 0.72], [x + d * 0.1, 0.82])
      disc(g, 1, 0.5, 0.21)
      paint(g, p.e, p.ink, lw)
      for (const x of [0.92, 1.08]) for (const s of [-1, 1]) line(g, p.ink, lw * 0.6, [x - 0.03, 0.51 - s * 0.03], [x + 0.03, 0.51 + s * 0.03])
      curve(g, [[0.9, 0.6], [1, 0.65], [1.1, 0.6]])
      paint(g, null, p.ink, lw * 0.7)
      curve(g, [[0.66, 0.36], [1, 0.3], [1.34, 0.36], [1, 0.41]], true)
      paint(g, p.a, p.ink, lw)
      poly(g, [[0.82, 0.34], [0.88, 0.06], [1.14, 0.1], [1.18, 0.34]])
      paint(g, p.a, p.ink, lw)
      // Not very frightened.
      for (const x of [1.55, 1.62]) line(g, p.ink, lw * 0.6, [x, 0.62], [x, 0.71])
      curve(g, [[1.36, 0.6], [1.48, 0.44], [1.58, 0.32], [1.72, 0.36], [1.72, 0.52], [1.6, 0.64]], true)
      paint(g, p.ink)
      poly(g, [[1.7, 0.36], [1.86, 0.44], [1.71, 0.46]])
      paint(g, p.c, p.ink, lw * 0.5)
      disc(g, 1.66, 0.4, 0.022)
      paint(g, p.e)
    }),
    stand(1, 2, { max: 1, rows: [2, 5] }, (g, p, lw) => {
      // Beans, up canes.
      const stem = (...pts: Pt[]) => { curve(g, pts); paint(g, null, p.ink, 0.04 + lw); paint(g, null, p.a, 0.04) }
      stem([0.8, 1.36], [0.84, 1.27], [0.74, 1.2], [0.5, 1.1], [0.28, 1.02], [0.2, 0.95])
      for (const [x0, x1] of [[0.5, 0.5], [0.86, 0.42], [0.14, 0.58]]) { line(g, p.ink, 0.04 + lw, [x0, 1.9], [x1, 0.1]); line(g, p.c, 0.04, [x0, 1.9], [x1, 0.1]) }
      stem([0.1, 1.86], [0.12, 1.66], [0.5, 1.5], [0.76, 1.4], [0.84, 1.3])
      stem([0.2, 0.95], [0.3, 0.86], [0.5, 0.78], [0.7, 0.66])
      // Tied at the top.
      round(g, 0.4, 0.36, 0.2, 0.11, 0.03)
      paint(g, p.e, p.ink, lw * 0.8)
      for (const [x, y] of [[0.91, 1.32], [0.12, 1.0]]) { line(g, p.ink, 0.06 + lw, [x, y], [x, y + 0.26]); line(g, p.a, 0.06, [x, y], [x, y + 0.26]) }
      for (const [x, y, a, r] of [[0.8, 1.32, -0.75, 0.24], [0.25, 0.96, 3.75, 0.27], [0.68, 0.68, -0.7, 0.23]] as const) leaf(g, p, x, y, a, r, p.a, lw * 0.9)
      mound(g, p, 0.5, 1.97, lw, 0.47)
    }),
    stand(3, 2, { max: 1, rows: [2, 5] }, (g, p, lw) => {
      // The glasshouse. Do not slam the door.
      g.lineJoin = 'round'
      poly(g, [[0.12, 1.92], [0.12, 0.86], [1.5, 0.1], [2.88, 0.86], [2.88, 1.92]])
      paint(g, p.e, p.ink, lw * 1.3)
      for (const x of [0.5, 1.02, 1.98, 2.5]) {
        line(g, p.ink, lw * 0.9, [x, 1.48], [x, 0.98])
        for (let i = 0; i < 3; i++) for (const s of [-1, 1]) leaf(g, p, x, 1.42 - i * 0.16, s > 0 ? -0.5 : Math.PI + 0.5, 0.22, p.a, lw * 0.6)
        for (const [a, b] of [[-0.09, 1.3], [0.1, 1.16], [-0.06, 1.04]]) { disc(g, x + a, b, 0.055); paint(g, p.b, p.ink, lw * 0.5) }
        poly(g, [[x - 0.17, 1.46], [x + 0.17, 1.46], [x + 0.12, 1.74], [x - 0.12, 1.74]])
        paint(g, p.b, p.ink, lw * 0.8)
      }
      line(g, p.ink, lw, [0.12, 1.76], [1.2, 1.76])
      line(g, p.ink, lw, [1.8, 1.76], [2.88, 1.76])
      for (const x of [0.76, 2.24]) line(g, p.ink, lw * 0.7, [x, 1.92], [x, 0.86 - (x < 1.5 ? x - 0.12 : 2.88 - x) * 0.55])
      line(g, p.ink, lw * 0.9, [0.12, 0.86], [2.88, 0.86])
      for (const x of [1.0, 1.5, 2.0]) line(g, p.ink, lw * 0.6, [x, 0.86], [1.5 + (x - 1.5) * 0.3, 0.16 + Math.abs(x - 1.5) * 0.16])
      rect(g, 1.2, 0.86, 0.6, 1.06, p.a, p.ink, lw)
      rect(g, 1.29, 0.96, 0.42, 0.48, p.e, p.ink, lw * 0.7)
      disc(g, 1.7, 1.56, 0.03)
      paint(g, p.c, p.ink, lw * 0.5)
    }),
    {
      // A snail, getting on with it.
      w: 1, h: 1, max: 1, rows: [3, 6],
      draw() {},
      live(g, p, clock, rng) {
        const lw = LW(p)
        const s = Math.sin(clock * 0.9 + rng.next() * 6)
        const x = 0.44 + Math.sin(clock * 0.05 + rng.next() * 6) * 0.05
        line(g, p.ink, lw, [0.04, 0.87], [0.96, 0.87])
        for (const d of [0, 0.09]) { line(g, p.ink, lw * 0.7, [x + 0.3 + d * 0.5, 0.62], [x + 0.36 + d + s * 0.02, 0.42 + d * 0.3]); disc(g, x + 0.36 + d + s * 0.02, 0.41 + d * 0.3, 0.025); paint(g, p.ink) }
        curve(g, [[x - 0.36 + s * 0.02, 0.84], [x - 0.1, 0.74], [x + 0.18, 0.74], [x + 0.26, 0.6], [x + 0.38, 0.58], [x + 0.42, 0.7], [x + 0.3 + s * 0.02, 0.84]], true)
        paint(g, p.c, p.ink, lw)
        disc(g, x, 0.56, 0.25)
        paint(g, p.b, p.ink, lw)
        curve(g, Array.from({ length: 16 }, (_, i): Pt => { const a = i * 0.62; const r = 0.25 * (1 - i / 17); return [x + Math.cos(a) * r, 0.56 + Math.sin(a) * r] }))
        paint(g, null, p.ink, lw * 0.8)
      },
    },
    {
      // A butterfly, having second thoughts.
      w: 1, h: 1, max: 1,
      draw() {},
      live(g, p, clock, rng) {
        const o = rng.next() * 6
        const lw = LW(p)
        const flap = 0.35 + 0.65 * Math.abs(Math.sin(clock * 5 + o))
        const hue = rng.pick([p.b, p.d, p.c])
        g.translate(0.5 + Math.sin(clock * 0.9 + o) * 0.12, 0.5 + Math.sin(clock * 1.7 + o) * 0.1)
        g.rotate(0.3 + Math.sin(clock * 0.7) * 0.2)
        for (const s of [-1, 1]) {
          g.save()
          g.scale(s * flap, 1)
          curve(g, [[0.02, 0.02], [0.12, -0.26], [0.34, -0.28], [0.36, -0.06], [0.16, 0.04]], true)
          paint(g, hue, p.ink, lw * 0.9)
          curve(g, [[0.02, 0.02], [0.2, 0.04], [0.28, 0.16], [0.18, 0.28], [0.05, 0.16]], true)
          paint(g, hue, p.ink, lw * 0.9)
          disc(g, 0.24, -0.16, 0.055)
          paint(g, p.e, p.ink, lw * 0.6)
          g.restore()
        }
        line(g, p.ink, lw * 1.6, [0, -0.12], [0, 0.18])
        for (const s of [-1, 1]) { curve(g, [[0, -0.12], [s * 0.025, -0.28], [s * 0.08, -0.38]]); paint(g, null, p.ink, lw * 0.6) }
      },
    },
  ],
  ball: (g, b, p) => machineBall(g, b, p),
  ring: { fill: '#5C9E4A', ink: '#233A1F', lw: 0.04, bead: '#F0B429', n: 12 },
}

/* ------------------------------------------------------------------ the harbour */

const HARBOR = [
  pal('#E6F0F5', '#14324A', ['#1B6CA8', '#E8553F', '#F2C14E', '#2FA38A', '#F7F7F2'], '#1B4B6E'),
  pal('#F6E3D3', '#3B2A3A', ['#E0705A', '#F2B34C', '#8C5B8A', '#3D6B8C', '#FFF3E8'], '#8C5B8A'),
  pal('#16344A', '#E9F1F2', ['#2C6B86', '#D9604C', '#E9B44C', '#3E9C8A', '#1F4A62'], '#0B1E2C', '0.9'),
]
// The second of them has its blue and its lamplight in another place than the others.
Object.assign(HARBOR[1], { sea: '#3D6B8C', shoal: '#6E9DB8', glow: '#F2B34C', gum: '#8C5B8A' })
/** What a buoy is painted: the reddest there is. */
const buoyRed = ({ colors }: { colors: string[] }): string => {
  const red = (hex: string) => parseInt(hex.slice(1, 3), 16) - parseInt(hex.slice(3, 5), 16)
  return [...colors].sort((p, q) => red(q) - red(p))[0]
}
/** The top of the water, in so many small waves. */
const ripple = (g: G, p: Pal, x0: number, x1: number, y: number, n: number): void => {
  curve(g, Array.from({ length: n + 1 }, (_, i): Pt => [x0 + ((x1 - x0) * i) / n, y + (i % 2 ? 0.04 : -0.02)]))
  paint(g, null, p.sea ?? p.a, LW(p))
}
/** Draw from here on only what is over that. */
const above = (g: G, p: Pal, x0: number, x1: number, y: number, n: number): void => {
  ripple(g, p, x0, x1, y, n)
  for (const q of [[x1 + 1, y], [x1 + 1, -4], [x0 - 1, -4], [x0 - 1, y]] as Pt[]) g.lineTo(...q)
  g.clip()
}
const harbor: Realm = {
  id: 'harbor',
  school: 'Salt, rope and tide',
  names: [['Low Water at', 'All Ashore,', 'Fog off', 'The Lamp at', 'Half Tide,', 'Moored at'], ['Pier Nine', 'the Ball Rocks', 'Cape Return', 'the Breakwater', 'Port Round', 'the Slipway']],
  pals: HARBOR,
  kit: [
    whale,
    greatLight,
    swell,
    locks,
    ...lend(HARBOR[0], [
      [springboard, { exit: [3, 0], deep: true, from: 0.21, back: [1.75, 2.27], weight: 1.2 }],
      [serpent, { exit: [2, 0], deep: true, from: -0.2, weight: 1.4, mend: mends.serpent }],
      [funnels, { exit: [2, 0], deep: true, from: 0.3 }],
      [blowhole, { exit: [1, -1], kind: 'whale', deep: true, wide: 3, from: 0.4, weight: 2.4 }],
      [buoy, { exit: [1, 0], deep: true, from: -0.25, back: [0.4, 2.35], rate: 1.2, hue: buoyRed }],
    ]),
    belt(hand, { name: 'the fish belt', weight: 3, rail: bit }),
    crabPot,
    anchor,
    barrel,
    pelican,
    seal,
  ],
  ground: offing,
  track: (g, p, run) => rail(g, p, run, 'pile'),
  props: [
    {
      // A yacht on its own bit of sea.
      w: 2.4, h: 2, max: 1, rows: [2, 5],
      draw(g, p) { ripple(g, p, 0.1, 2.3, 1.93, 12) },
      live(g, p, clock, rng) {
        const lw = LW(p)
        g.save()
        above(g, p, 0.1, 2.3, 1.79, 12)
        g.translate(1.2, 1.7 + Math.sin(clock * 1.3) * 0.03)
        g.rotate(Math.sin(clock * 1.1 + rng.next() * 6) * 0.06)
        // Main sail on the mast and its boom, and the other from the masthead to the bow.
        poly(g, [[0, -1.5], [0, -0.36], [0.76, -0.36]])
        paint(g, p.b, p.ink, lw)
        poly(g, [[0, -1.36], [-0.12, -0.32], [-0.62, -0.23]])
        paint(g, p.e, p.ink, lw)
        line(g, p.ink, lw * 1.3, [0, -0.2], [0, -1.56])
        line(g, p.ink, lw * 1.3, [0, -0.36], [0.82, -0.36])
        g.beginPath()
        g.moveTo(-0.8, -0.2)
        g.lineTo(0.92, -0.2)
        g.quadraticCurveTo(0.68, 0.18, 0.3, 0.26)
        g.lineTo(-0.34, 0.26)
        g.closePath()
        paint(g, p.a, p.ink, lw)
        g.restore()
        ripple(g, p, 0.1, 2.3, 1.79, 12)
      },
    },
    {
      // Gulls.
      w: 2, h: 1, max: 1, rows: [0, 3], bare: true,
      draw() {},
      live(g, p, clock, rng) {
        for (let i = 0; i < 3; i++) {
          const o = rng.next() * 6
          const x = 0.4 + i * 0.6 + Math.sin(clock * 0.5 + o) * 0.16
          const y = 0.3 + (i % 2) * 0.34 + Math.sin(clock * 0.8 + o) * 0.07
          // A few beats and then a glide. The tip comes after the wrist, and the bird goes up as they go down.
          const e = Math.max(0, Math.min(1, 0.4 + Math.sin(clock * 0.9 + o * 2) * 1.6))
          const [up, tip] = [Math.sin(clock * 6 + o) * e, Math.sin(clock * 6 + o - 0.8) * e]
          const [wy, ty, by] = [y - 0.085 - up * 0.045, y - 0.04 - tip * 0.1, y + up * 0.025]
          curve(g, [[x - 0.24, ty], [x - 0.1, wy], [x, by], [x + 0.1, wy], [x + 0.24, ty]])
          paint(g, null, p.ink, LW(p))
        }
      },
    },
    {
      // The wheel, and nobody at it.
      w: 2, h: 2, max: 1, rows: [2, 5],
      draw(g, p) {
        const lw = LW(p)
        poly(g, [[0.84, 0.98], [1.16, 0.98], [1.26, 1.9], [0.74, 1.9]])
        paint(g, p.a, p.ink, lw)
        for (const y of [1.3, 1.62]) line(g, p.ink, lw * 0.8, [0.84 - (y - 1) * 0.1, y], [1.16 + (y - 1) * 0.1, y])
        round(g, 0.6, 1.84, 0.8, 0.13, 0.04)
        paint(g, p.a, p.ink, lw)
      },
      live(g, p, clock, rng) {
        const lw = LW(p)
        const o = rng.next() * 20
        // It thinks better of it every time.
        const turn = Math.sin(clock * 0.45 + o) * 1.1 + Math.sin(clock * 1.1 + o * 2) * 0.24
        frame(g, 1, 0.94, turn, () => {
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * TAU
            const [c, s] = [Math.cos(a), Math.sin(a)]
            line(g, p.ink, 0.075, [c * 0.12, s * 0.12], [c * 0.7, s * 0.7])
            line(g, p.c, 0.075 - lw * 1.1, [c * 0.12, s * 0.12], [c * 0.7, s * 0.7])
            line(g, p.ink, 0.13, [c * 0.64, s * 0.64], [c * 0.82, s * 0.82])
            line(g, i ? p.c : p.b, 0.13 - lw * 1.3, [c * 0.64, s * 0.64], [c * 0.82, s * 0.82])
          }
          disc(g, 0, 0, 0.55)
          paint(g, null, p.ink, 0.17)
          paint(g, null, p.c, 0.17 - lw * 1.8)
          for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU; disc(g, Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0.022); paint(g, p.ink) }
          disc(g, 0, 0, 0.15)
          paint(g, p.b, p.ink, lw)
          disc(g, 0, 0, 0.05)
          paint(g, p.e, p.ink, lw * 0.7)
        })
      },
    },
    stand(1, 1, { max: 1 }, (g, p, lw) => {
      disc(g, 0.5, 0.5, 0.36)
      g.moveTo(0.68, 0.5)
      g.arc(0.5, 0.5, 0.18, 0, -TAU, true)
      paint(g, p.e, p.ink, lw)
      for (let i = 0; i < 4; i++) {
        g.beginPath()
        g.arc(0.5, 0.5, 0.36, i * (TAU / 4), i * (TAU / 4) + TAU / 8)
        g.arc(0.5, 0.5, 0.18, i * (TAU / 4) + TAU / 8, i * (TAU / 4), true)
        g.closePath()
        paint(g, p.b, p.ink, lw)
      }
    }),
    {
      // A mast on the quay, with something to say.
      w: 1, h: 2, max: 1, rows: [2, 5],
      draw(g, p) {
        const lw = LW(p)
        line(g, p.ink, 0.1, [0.2, 1.96], [0.2, 0.1])
        line(g, p.e, 0.1 - lw * 1.2, [0.2, 1.96], [0.2, 0.1])
        disc(g, 0.2, 0.08, 0.055)
        paint(g, p.c, p.ink, lw * 0.8)
      },
      live(g, p, clock, rng) {
        const lw = LW(p)
        const o = rng.next() * 6
        const kinds = rng.shuffle([0, 1, 2, 3])
        kinds.slice(0, 3).forEach((kind, k) => {
          const y = 0.2 + k * 0.46
          const at = (f: number, v: number): Pt => [0.25 + f * 0.62, y + v * 0.34 + Math.sin(clock * 4 - f * 4 + o + k) * 0.035 * f]
          const wave = (a: number, b: number, u: number, v: number) => { const n = 6; const q: Pt[] = []; for (let i = 0; i <= n; i++) q.push(at(a + ((b - a) * i) / n, u)); for (let i = n; i >= 0; i--) q.push(at(a + ((b - a) * i) / n, v)); poly(g, q) }
          wave(0, 1, 0, 1)
          paint(g, [p.e, p.c, p.b, p.e][kind])
          if (kind === 0) { wave(0.33, 0.66, 0, 1); paint(g, p.b) }
          if (kind === 1) { wave(0, 1, 0.5, 1); paint(g, p.d) }
          if (kind === 2) { wave(0.3, 0.7, 0.28, 0.72); paint(g, p.e) }
          if (kind === 3) { poly(g, [at(0, 0), at(1, 1), at(0, 1)]); paint(g, p.b) }
          wave(0, 1, 0, 1)
          g.lineJoin = 'round'
          paint(g, null, p.ink, lw)
        })
      },
    },
    stand(2, 1, { max: 1, rows: [3, 6] }, (g, p, lw) => {
      // Pots, and what they are for.
      for (const [x, y] of [[0.06, 0.42], [0.98, 0.42], [0.52, 0.0]] as const) {
        g.beginPath()
        g.moveTo(x + 0.02, y + 0.5)
        g.lineTo(x + 0.02, y + 0.26)
        g.quadraticCurveTo(x + 0.06, y + 0.04, x + 0.44, y + 0.04)
        g.quadraticCurveTo(x + 0.82, y + 0.04, x + 0.86, y + 0.26)
        g.lineTo(x + 0.86, y + 0.5)
        g.closePath()
        paint(g, p.c, p.ink, lw)
        for (let i = 1; i < 4; i++) line(g, p.ink, lw * 0.6, [x + i * 0.22, y + 0.07], [x + i * 0.22, y + 0.48])
        for (const q of [0.2, 0.34]) line(g, p.ink, lw * 0.5, [x + 0.04, y + q], [x + 0.84, y + q])
        g.beginPath()
        g.arc(x + 0.44, y + 0.5, 0.14, Math.PI, 0)
        g.closePath()
        paint(g, p.ink)
      }
    }),
    {
      // The tug.
      w: 2, h: 2, max: 1, rows: [2, 5], of: 'boat in a swell',
      draw(g, p) { ripple(g, p, 0.08, 1.92, 1.94, 10) },
      live(g, p, clock, rng) {
        const lw = LW(p)
        const o = rng.next() * 6
        g.save()
        above(g, p, 0.08, 1.92, 1.82, 10)
        g.translate(1, 1.7 + Math.sin(clock * 1.5 + o) * 0.03)
        g.rotate(Math.sin(clock * 1.2 + o) * 0.05)
        // Start at the moving stack, with daylight between the puffs.
        for (let i = 0; i < 3; i++) {
          const f = (clock * 0.28 + i / 3 + o) % 1
          const r = 0.109 * Math.sin(Math.sqrt(f) * Math.PI)
          disc(g, 0.28 - f * 0.82, -1.24 - f * 0.36, r)
          paint(g, p.e, p.ink, lw * Math.min(0.7, r * 9))
        }
        g.lineJoin = 'round'
        poly(g, [[0.08, -0.38], [0.14, -1.24], [0.42, -1.24], [0.48, -0.38]])
        paint(g, p.b, p.ink, lw)
        line(g, p.ink, lw * 2.6, [0.13, -1.17], [0.43, -1.17])
        rect(g, -0.44, -0.98, 0.5, 0.66, p.e, p.ink, lw)
        rect(g, -0.5, -1.06, 0.62, 0.09, p.b, p.ink, lw * 0.8)
        for (const x of [-0.3, -0.06]) { disc(g, x, -0.72, 0.085); paint(g, p.c, p.ink, lw * 0.8) }
        rect(g, -0.6, -0.72 + 0.34, 1.24, 0.2, p.e, p.ink, lw)
        curve(g, [[-0.86, -0.36], [-0.5, -0.2], [0.4, -0.2], [0.8, -0.26]])
        g.lineTo(0.66, 0.3)
        g.lineTo(-0.57, 0.3)
        g.closePath()
        paint(g, p.d, p.ink, lw)
        for (const x of [-0.5, -0.1, 0.3]) { disc(g, x, -0.04, 0.1); paint(g, p.ground, p.ink, lw * 1.6) }
        g.restore()
        ripple(g, p, 0.08, 1.92, 1.82, 10)
      },
    },
    {
      // A shoal, of one mind, with the top of the water over it.
      w: 2, h: 1, max: 1, rows: [3, 6], bare: true,
      draw(g, p) { ripple(g, p, 0.1, 1.9, 0.1, 12) },
      live(g, p, clock, rng) {
        const lw = LW(p)
        const o = rng.next() * 6
        const hue = rng.pick([p.b, p.c, p.d])
        for (let i = 0; i < 6; i++) {
          // One after another, from the front.
          const at = clock * 0.35 + o - (2 - (i % 3)) * 0.06 - (i > 2 ? 0.03 : 0)
          const q = Math.max(-1, Math.min(1, Math.cos(at) / 0.18))
          const x = 0.36 + (i % 3) * 0.52 + (i > 2 ? 0.24 : 0) + Math.sin(at) * 0.12
          const y = (i > 2 ? 0.66 : 0.32) + Math.sin(clock * 1.4 + i * 0.7) * 0.05
          const w = Math.sin(clock * 8 + i) * 0.03
          const long = Math.abs(q)
          g.save()
          g.translate(x, y)
          poly(g, turned(q, [[-0.08, 0], [-0.2, -0.08 + w], [-0.2, 0.08 + w]], [[0, 0], [0, -0.08 + w], [0, 0.08 + w]]))
          g.lineJoin = 'round'
          paint(g, hue, p.ink, lw * 0.7)
          oval(g, 0.02 * q, 0, 0.065 + 0.075 * long, 0.075)
          paint(g, hue, p.ink, lw * 0.7)
          for (const e of [-1, 1]) { disc(g, 0.09 * q + e * 0.035 * (1 - long), -0.012, 0.014); paint(g, p.ink) }
          g.restore()
        }
      },
    },
    stand(3, 2, { max: 1, rows: [2, 5] }, (g, p, lw) => {
      // Four huts, no vacancies.
      g.lineJoin = 'round'
      ;[p.c, p.b, p.d, p.c].forEach((hue, i) => {
        const x = 0.1 + i * 0.7
        const wall = () => poly(g, [[x + 0.02, 1.8], [x + 0.02, 0.8], [x + 0.35, 0.34], [x + 0.68, 0.8], [x + 0.68, 1.8]])
        wall()
        paint(g, p.e)
        g.save()
        wall()
        g.clip()
        for (let k = 0; k < 4; k++) rect(g, x + k * 0.19, 0.2, 0.095, 1.7, hue)
        g.restore()
        wall()
        paint(g, null, p.ink, lw)
        line(g, p.ink, lw * 2.2, [x - 0.04, 0.88], [x + 0.35, 0.33], [x + 0.74, 0.88])
        rect(g, x + 0.17, 1.08, 0.36, 0.72, hue, p.ink, lw)
        disc(g, x + 0.46, 1.46, 0.025)
        paint(g, p.ink)
        disc(g, x + 0.35, 0.74, 0.075)
        paint(g, p.e, p.ink, lw * 0.8)
      })
      line(g, p.ink, lw * 1.6, [0, 1.82], [3, 1.82])
      for (let i = 0; i < 10; i++) line(g, p.ink, lw * 0.6, [0.15 + i * 0.3, 1.84], [0.15 + i * 0.3, 1.96])
    }),
    {
      // The bell buoy, which rings when there is nobody to hear it.
      w: 1, h: 2, max: 1, rows: [2, 5], of: 'buoy',
      draw() {},
      live(g, p, clock, rng) {
        const lw = LW(p)
        const a = Math.sin(clock * 1.3 + rng.next() * 6) * 0.13
        const red = buoyRed(themeOf(p))
        g.save()
        above(g, p, 0.06, 0.94, 1.78, 6)
        g.translate(0.5, 1.72)
        g.rotate(a)
        g.lineJoin = 'round'
        for (const s of [-1, 1]) line(g, p.ink, lw * 1.2, [s * 0.28, -0.24], [s * 0.05, -1.24])
        for (const [y, x] of [[-0.58, 0.2], [-0.95, 0.12]]) line(g, p.ink, lw, [-x, y], [x, y])
        g.save()
        g.translate(0, -0.94)
        g.rotate(-a)
        g.scale(0.62, 0.62)
        line(g, p.ink, lw * 1.8, [0, 0.1], [-a * 0.5, 0.36])
        disc(g, -a * 0.5, 0.37, 0.055)
        paint(g, p.ink)
        curve(g, [[-0.05, 0], [0.05, 0], [0.09, 0.16], [0.15, 0.28], [-0.15, 0.28], [-0.09, 0.16]], true)
        paint(g, p.c, p.ink, lw * 1.4)
        g.restore()
        disc(g, 0, -1.3, 0.1)
        paint(g, Math.floor(clock * 0.8) % 3 ? p.e : p.b, p.ink, lw)
        round(g, -0.36, -0.28, 0.72, 0.24, 0.08)
        paint(g, red, p.ink, lw)
        poly(g, [[-0.32, -0.04], [0.32, -0.04], [0.12, 0.18], [-0.12, 0.18]])
        paint(g, red, p.ink, lw)
        g.restore()
        ripple(g, p, 0.06, 0.94, 1.78, 6)
      },
    },
    {
      // A crab. It will get there.
      w: 1, h: 1, max: 1, rows: [3, 6],
      draw() {},
      live(g, p, clock, rng) {
        const lw = LW(p)
        const o = rng.next() * 6
        const x = 0.5 + Math.sin(clock * 0.5 + o) * 0.045
        // It puts its feet down one after another, as far apart as it has gone.
        const step = (x / 0.1) * TAU
        for (const s of [-1, 1]) {
          for (let i = 0; i < 3; i++) {
            const phase = step + (i + (s + 1) / 2) * Math.PI
            const out = Math.sin(phase) * (0.1 / TAU)
            const up = Math.max(0, Math.cos(phase)) ** 2 * 0.04
            line(g, p.ink, lw * 0.8, [x + s * 0.16, 0.6 + i * 0.055], [x + s * (0.37 - i * 0.055) + out * 0.5, 0.56 + i * 0.075 - up], [x + s * (0.42 - i * 0.085) + out, 0.8 + i * 0.03 - up])
          }
          line(g, p.ink, lw, [x + s * 0.18, 0.56], [x + s * 0.32, 0.46], [x + s * 0.3, 0.32])
          g.save()
          g.translate(x + s * 0.3, 0.24)
          g.rotate(s * (0.2 + Math.sin(clock * 2 + s) * 0.2))
          g.beginPath()
          g.moveTo(0, 0)
          g.arc(0, 0, 0.11, -Math.PI / 2 + 0.4, Math.PI * 1.5 - 0.4)
          g.closePath()
          paint(g, p.b, p.ink, lw * 0.9)
          g.restore()
          line(g, p.ink, lw * 0.7, [x + s * 0.07, 0.5], [x + s * 0.08, 0.38])
          disc(g, x + s * 0.08, 0.37, 0.035)
          paint(g, p.e, p.ink, lw * 0.6)
        }
        oval(g, x, 0.62, 0.25, 0.16)
        paint(g, p.b, p.ink, lw)
        curve(g, [[x - 0.08, 0.66], [x, 0.7], [x + 0.08, 0.66]])
        paint(g, null, p.ink, lw * 0.7)
      },
    },
    stand(2, 1, { max: 1 }, (g, p, lw) => {
      // Nobody will say how.
      g.lineJoin = 'round'
      for (const x of [0.4, 1.3]) { poly(g, [[x - 0.12, 0.96], [x - 0.06, 0.8], [x + 0.06, 0.8], [x + 0.12, 0.96]]); paint(g, p.c, p.ink, lw * 0.8) }
      const glass = () => curve(g, [[0.12, 0.48], [0.2, 0.2], [0.5, 0.12], [1.2, 0.12], [1.44, 0.24], [1.54, 0.37], [1.74, 0.37], [1.74, 0.59], [1.54, 0.59], [1.44, 0.72], [1.2, 0.82], [0.5, 0.82], [0.2, 0.74]], true)
      glass()
      paint(g, p.e)
      g.save()
      glass()
      g.clip()
      curve(g, [[0.05, 0.62], [0.2, 0.62], [0.5, 0.58], [0.8, 0.64], [1.1, 0.58], [1.42, 0.62], [1.6, 0.62]])
      g.lineTo(1.6, 1)
      g.lineTo(0.05, 1)
      g.closePath()
      paint(g, p.sea ?? p.a, p.ink, lw * 0.6)
      g.restore()
      glass()
      paint(g, null, p.ink, lw)
      round(g, 1.72, 0.36, 0.2, 0.24, 0.03)
      paint(g, p.c, p.ink, lw * 0.8)
      poly(g, [[0.44, 0.56], [1.12, 0.56], [1.0, 0.68], [0.56, 0.68]])
      paint(g, p.b, p.ink, lw * 0.8)
      for (const [x, h] of [[0.62, 0.24], [0.84, 0.18]] as const) { line(g, p.ink, lw * 0.7, [x, 0.56], [x, h]); poly(g, [[x + 0.02, h + 0.02], [x + 0.02, 0.5], [x + 0.17, 0.5]]); paint(g, p.c, p.ink, lw * 0.6) }
    }),
  ],
  // It came off a beach.
  ball: (g, b, p) => machineBall(g, b, p),
  ring: { fill: '#F7F7F2', ink: '#14324A', lw: 0.04, bead: '#E8553F', n: 8 },
}

/* ------------------------------------------------------------------ the arcade at night */

// Warm outlines on the rides, a quieter edge on the long runs of tube.
const MIDWAY = [
  { ...pal('#15132A', '#FFEBCD', ['#D93166', '#11B4AE', '#FFBA39', '#68BC84', '#35245A'], '#0C071F', '0.9'), sky: '#191033', rail: '#C6B6D9' },
  { ...pal('#0F1B15', '#FFE9BB', ['#0CA187', '#F14B4B', '#FFBD37', '#79CED2', '#103E46'], '#041116', '0.9'), sky: '#071C24', rail: '#A4CDC3' },
  { ...pal('#2A1020', '#FFECD3', ['#E4413C', '#FFAB34', '#20B8A6', '#CA81BD', '#50203E'], '#13081A', '0.9'), sky: '#270E27', rail: '#E7B9A3' },
]
/** The wire the lamps hang from, and how far along it each of them is. */
const WIRE: Pt[] = [[0, 0.12], [0.75, 0.5], [1.5, 0.12], [2.25, 0.5], [3, 0.12]]
const LAMPS = Array.from({ length: 11 }, (_, i) => even(WIRE)((i + 0.5) / 11))
const midway: Realm = {
  id: 'midway',
  school: 'Neon and small change',
  names: [['Win a', 'Three Goes at', 'Roll Up for', 'Last Night of', 'Nobody Beats', 'The Amazing'], ['Blue Ball', 'the Big Wheel', 'the Midway', 'Everything Round', 'Penny Falls', 'the Coconut']],
  pals: MIDWAY,
  kit: [
    bucketWheel((p) => ({ ...hand(p), pale: p.b }), { name: 'the big wheel', rail: bit }),
    dipper,
    merryGoRound,
    claw,
    striker,
    plinko,
    bandit,
    jack,
    clown,
    dodgems,
    ghosts,
    ...lend(MIDWAY[0], [
      [helter, { exit: [2, 1], wide: 4, weight: 6, tips: [[1, -1]] }],
      [hockey, { exit: [3, 0], deep: true, from: 0.4, rate: 1.1, hue: (t) => t.colors[0], leans: [[0, -1], [3, -1]], mend: mends.hockey }],
      [skee, { exit: [2, -1], deep: true, wide: 4, from: 0, back: [1.3, 3.15], rate: 1.3, weight: 8, room: [[0, 1]] }],
      [shooter, { exit: [1, -2], wide: 2, from: 0.14, back: [1.5, 3.45], rate: 1.2, weight: 2 }],
      [mirrors, { exit: [3, 0], deep: true, from: 0, hue: (t) => t.colors[0], leans: [[0, -1], [1, -1], [2, -1], [3, -1], [4, -1]] }],
      [foosball, { exit: [2, 0], deep: true, from: -0.05, back: [0.9, 3.05], leans: [[2, -1]] }],
      [bumper, { exit: [1, 0], from: 0, leans: [[0, -1]] }],
    ]),
  ],
  // The atlas weighs nearby worlds by ground colour. Keep its choices
  // stable and give the fair its own sky in the drawing.
  ground: (g, p, rng, on) => showground(g, { ...p, ground: p.sky }, rng, on),
  track: (g, p, run) => rail(g, { ...p, ink: p.rail }, run, 'lamp'),
  props: [
    toy(t(bigTop), 8, { max: 1, rows: [3, 4] }),
    toy(t(juggler), 4, { max: 1, rows: [4, 5] }),
    toy(t(highStriker), 5, { max: 1, rows: [3, 4], of: 'high striker', patch: patches.striker }),
    {
      // A string of coloured lamps, running.
      w: 3, h: 1, max: 1, rows: [0, 4], bare: true,
      draw(g, p) {
        curve(g, WIRE)
        paint(g, null, p.ink, LW(p) * 0.7)
        for (const [x, y] of LAMPS) line(g, p.ink, LW(p) * 1.4, [x, y], [x, y + 0.05])
      },
      live(g, p, clock) {
        LAMPS.forEach(([x, y], i) => {
          const on = (i + Math.floor(clock * 4)) % 3 === 0
          disc(g, x, y + 0.135, 0.085)
          paint(g, p.e)
          g.globalAlpha = on ? 1 : 0.5
          paint(g, [p.a, p.b, p.c, p.d][i % 4])
          g.globalAlpha = 1
          paint(g, null, p.ink, LW(p) * 0.6)
        })
      },
    },
    {
      w: 2.6, h: 1, max: 1,
      draw(g, p) {
        round(g, 0.06, 0.14, 2.48, 0.72, 0.12)
        paint(g, p.e, p.ink, LW(p))
      },
      live(g, p, clock, rng) {
        const word = rng.pick(['WIN!', 'OPEN', 'ROLL UP', 'MULTIBALL', 'AGAIN?'])
        const lit = Math.sin(clock * 5) > -0.6
        g.globalAlpha = lit ? 1 : 0.35
        say(g, word, 1.3, 0.51, word.length > 7 ? 0.38 : 0.46, '700 $ "Trebuchet MS", Inter, sans-serif', p.c)
        g.globalAlpha = 1
      },
    },
    {
      // Somebody's balloons, or everybody's.
      w: 1, h: 2, max: 1, rows: [0, 4], skip: 0.5,
      draw() {},
      live(g, p, clock, rng) {
        const lw = LW(p)
        const o = rng.next() * 6
        const hues = rng.shuffle([p.a, p.b, p.c, p.d, p.a])
        for (const [i, [x, y]] of ([[0.22, 0.5], [0.76, 0.54], [0.36, 0.26], [0.66, 0.24], [0.5, 0.56]] as Pt[]).entries()) {
          const u = x + Math.sin(clock * 0.9 + o + i) * 0.03
          const v = y + Math.sin(clock * 1.1 + i * 2) * 0.03
          curve(g, [[u, v + 0.2], [0.5 + (u - 0.5) * 0.4, 1.2], [0.5, 1.72]])
          paint(g, null, p.ink, lw * 0.4)
          oval(g, u, v, 0.18, 0.215)
          paint(g, hues[i], p.ink, lw * 0.8)
          poly(g, [[u - 0.035, v + 0.25], [u, v + 0.205], [u + 0.035, v + 0.25]])
          paint(g, hues[i], p.ink, lw * 0.5)
          curve(g, [[u - 0.1, v - 0.05], [u - 0.08, v - 0.12], [u - 0.03, v - 0.15]])
          paint(g, null, '#ffffff', lw * 0.6)
        }
        round(g, 0.38, 1.72, 0.24, 0.2, 0.03)
        paint(g, p.e, p.ink, lw)
      },
    },
    {
      // Popcorn.
      w: 2, h: 2, max: 1, rows: [4, 5],
      draw(g, p) {
        const lw = LW(p)
        for (const x of [0.5, 1.5]) { disc(g, x, 1.7, 0.22); paint(g, p.e, p.ink, lw); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; line(g, p.ink, lw * 0.6, [x - Math.cos(a) * 0.2, 1.7 - Math.sin(a) * 0.2], [x + Math.cos(a) * 0.2, 1.7 + Math.sin(a) * 0.2]) } }
        rect(g, 0.3, 1.12, 1.4, 0.44, p.a, p.ink, lw)
        rect(g, 0.38, 0.44, 1.24, 0.68, p.e, p.ink, lw)
        g.beginPath()
        g.moveTo(0.18, 0.44)
        g.lineTo(0.42, 0.12)
        g.lineTo(1.58, 0.12)
        g.lineTo(1.82, 0.44)
        for (let i = 0; i < 6; i++) g.arc(1.82 - (i + 0.5) * 0.2733, 0.44, 0.1367, 0, Math.PI)
        g.closePath()
        paint(g, p.c, p.ink, lw)
        for (let i = 1; i < 6; i++) line(g, p.ink, lw * 0.6, [0.18 + i * 0.2733, 0.44], [0.42 + i * 0.1933, 0.12])
        say(g, 'POP', 1, 1.35, 0.3, '700 $ "Trebuchet MS", Inter, sans-serif', p.c)
      },
      live(g, p, clock, rng) {
        const lw = LW(p)
        // One line round all of it, and none inside.
        const puff = (x: number, y: number, r: number) => { for (const [c, d] of [[p.ink, 0.2], ['#fff4cf', -0.2]] as const) for (const [a, b] of [[-0.5, 0], [0.5, 0], [0, -0.5], [0, 0.4], [0, 0]]) { disc(g, x + a * r, y + b * r, r * 0.7 + lw * d); paint(g, c) } }
        for (let i = 0; i < 7; i++) { const f = (clock * 0.9 + rng.next()) % 1; const x = 0.6 + rng.next() * 0.8; puff(x + (f - 0.5) * 0.16, 0.98 - Math.sin(f * Math.PI) * (0.18 + rng.next() * 0.16), 0.045) }
        for (let i = 0; i < 9; i++) puff(0.5 + i * 0.125, 1.04 - (i % 2) * 0.05, 0.06)
      },
    },
    {
      // Ducks. You have three corks.
      w: 3, h: 1, max: 1,
      draw(g, p) {
        const lw = LW(p)
        round(g, 0.05, 0.1, 2.9, 0.8, 0.08)
        paint(g, p.e, p.ink, lw)
      },
      live(g, p, clock, rng) {
        const lw = LW(p)
        const shot = Math.floor(rng.next() * 5)
        g.save()
        round(g, 0.05, 0.1, 2.9, 0.8, 0.08)
        g.clip()
        for (let i = 0; i < 6; i++) {
          const at = clock * 0.42 + i
          const x = ((at % 6) + 6) % 6 * 0.62 - 0.36
          const round1 = Math.floor(at / 6)
          // One of them goes down every time round.
          const down = i === (shot + round1) % 5 && x > 1.4 ? Math.min(1, (x - 1.4) * 5) : 0
          g.save()
          g.translate(x, 0.72 + down * down * 0.6)
          line(g, p.ink, lw, [0, 0.2], [0, 0])
          curve(g, [[-0.24, -0.2], [-0.12, -0.18], [0.02, -0.2], [0.04, -0.36], [0.14, -0.44], [0.23, -0.35], [0.18, -0.22], [0.16, -0.06], [0, 0.02], [-0.16, -0.02]], true)
          paint(g, p.c, p.ink, lw * 0.9)
          poly(g, [[0.22, -0.37], [0.34, -0.32], [0.21, -0.29]])
          paint(g, p.a, p.ink, lw * 0.6)
          disc(g, 0.14, -0.36, 0.02)
          paint(g, p.ink)
          curve(g, [[-0.12, -0.12], [-0.02, -0.04], [0.08, -0.12]])
          paint(g, null, p.ink, lw * 0.6)
          g.restore()
        }
        const pts: Pt[] = [[0, 1]]
        for (let i = 0; i <= 24; i++) pts.push([i * 0.125, 0.78 + (i % 2 ? 0.05 : -0.02)])
        poly(g, [...pts, [3, 1]])
        g.lineJoin = 'round'
        paint(g, p.b, p.ink, lw * 0.8)
        g.restore()
        round(g, 0.05, 0.1, 2.9, 0.8, 0.08)
        paint(g, null, p.ink, lw)
      },
    },
    {
      // A horse, off for the evening.
      w: 2, h: 2, max: 1, rows: [4, 5], of: 'merry-go-round',
      draw() {},
      live(g, p, clock, rng) {
        const lw = LW(p)
        const y = Math.sin(clock * 1.6 + rng.next() * 6) * 0.12
        for (const [w, c] of [[0.11, p.ink], [0.11 - lw * 1.3, p.c]] as const) line(g, c, w, [1.04, 0.02], [1.04, 1.98])
        g.lineJoin = 'round'
        g.save()
        g.translate(0, y)
        for (const leg of [[[0.52, 1.1], [0.3, 1.26], [0.26, 1.54]], [[0.62, 1.12], [0.6, 1.42], [0.44, 1.56]], [[1.36, 1.08], [1.6, 1.16], [1.56, 1.42]], [[1.28, 1.12], [1.42, 1.36], [1.28, 1.52]]] as Pt[][]) { line(g, p.ink, 0.13, ...leg); line(g, p.e, 0.13 - lw * 1.6, ...leg) }
        curve(g, [[0.44, 0.92], [0.22, 0.9], [0.14, 1.1], [0.24, 1.34], [0.3, 1.1], [0.46, 1.04]], true)
        paint(g, p.a, p.ink, lw)
        curve(g, [[0.4, 0.98], [0.56, 0.82], [0.9, 0.88], [1.16, 0.84], [1.32, 0.56], [1.42, 0.38], [1.52, 0.26], [1.56, 0.38], [1.74, 0.52], [1.78, 0.64], [1.66, 0.68], [1.54, 0.62], [1.5, 0.8], [1.46, 1.08], [1.24, 1.2], [0.8, 1.2], [0.5, 1.18]], true)
        paint(g, p.e, p.ink, lw)
        curve(g, [[1.5, 0.28], [1.36, 0.3], [1.22, 0.52], [1.08, 0.72], [1.2, 0.84], [1.3, 0.72], [1.36, 0.56], [1.46, 0.42]], true)
        paint(g, p.a, p.ink, lw * 0.8)
        curve(g, [[0.78, 0.86], [0.74, 0.76], [0.98, 0.84], [1.18, 0.72], [1.22, 0.86], [1.18, 1.04], [0.86, 1.06]], true)
        paint(g, p.b, p.ink, lw)
        line(g, p.ink, lw * 0.7, [1.725, 0.51], [1.55, 0.62], [1.47, 0.43])
        disc(g, 1.565, 0.492, 0.028)
        paint(g, p.ink)
        for (const [x, z] of [[0.62, 1.02], [1.4, 0.92]]) { disc(g, x, z, 0.045); paint(g, p.c, p.ink, lw * 0.6) }
        g.restore()
        line(g, p.c, 0.11 - lw * 1.3, [1.04, 0.02], [1.04, 0.8 + y])
      },
    },
    {
      // She knows. It will be another tenpence to find out what.
      w: 2, h: 2, max: 1, rows: [4, 5],
      draw(g, p) {
        const lw = LW(p)
        rect(g, 0.24, 0.3, 1.52, 1.3, p.e, p.ink, lw)
        poly(g, [[0.12, 1.6], [1.88, 1.6], [1.8, 1.94], [0.2, 1.94]])
        g.lineJoin = 'round'
        paint(g, p.a, p.ink, lw)
        for (let i = 0; i < 5; i++) { disc(g, 0.44 + i * 0.28, 1.77, 0.05); paint(g, p.c, p.ink, lw * 0.6) }
        curve(g, [[0.4, 1.6], [0.48, 1.18], [0.78, 1.02], [1.22, 1.02], [1.52, 1.18], [1.6, 1.6]])
        g.closePath()
        paint(g, p.b, p.ink, lw)
        curve(g, [[0.74, 1.1], [0.7, 0.7], [0.84, 0.46], [1.16, 0.46], [1.3, 0.7], [1.26, 1.1]], true)
        paint(g, p.a, p.ink, lw)
        curve(g, [[0.84, 0.72], [1, 0.62], [1.16, 0.72], [1.14, 0.92], [1, 1.04], [0.86, 0.92]], true)
        paint(g, '#eab694', p.ink, lw * 0.8)
        for (const s of [-1, 1]) { curve(g, [[1 + s * 0.03, 0.8], [1 + s * 0.075, 0.77], [1 + s * 0.12, 0.8]]); paint(g, null, p.ink, lw * 0.7); disc(g, 1 + s * 0.28, 0.98, 0.035); paint(g, null, p.c, lw * 0.7) }
        curve(g, [[0.94, 0.93], [1, 0.96], [1.06, 0.93]])
        paint(g, null, p.ink, lw * 0.6)
        disc(g, 1, 0.55, 0.045)
        paint(g, p.c, p.ink, lw * 0.6)
        for (const s of [-1, 1]) {
          // A hand, out of a cuff, out of a sleeve.
          for (const [w, c] of [[0.15, p.ink], [0.15 - lw * 1.6, '#eab694']] as const) line(g, c, w, [1 + s * 0.44, 1.48], [1 + s * 0.28, 1.45])
          curve(g, [[1 + s * 0.53, 1.2], [1 + s * 0.62, 1.42], [1 + s * 0.56, 1.58], [1 + s * 0.44, 1.57], [1 + s * 0.44, 1.4]])
          paint(g, p.b, p.ink, lw)
          for (const [w, c] of [[0.11, p.ink], [0.11 - lw * 1.4, p.c]] as const) line(g, c, w, [1 + s * 0.44, 1.41], [1 + s * 0.44, 1.55])
        }
        poly(g, [[0.12, 0.3], [0.3, 0.08], [1.7, 0.08], [1.88, 0.3]])
        paint(g, p.d, p.ink, lw)
        disc(g, 1, 1.38, 0.19)
        paint(g, p.c, p.ink, lw)
        g.beginPath()
        g.arc(1, 1.38, 0.11, Math.PI * 1.05, Math.PI * 1.4)
        paint(g, null, '#ffffff', lw * 0.6)
      },
    },
    {
      // First prize, for as long as it lasts.
      w: 1, h: 1, max: 1,
      draw() {},
      live(g, p, clock, rng) {
        const lw = LW(p)
        g.translate(0.5, 0.06)
        g.rotate(Math.sin(clock * 1.3 + rng.next() * 6) * 0.08)
        line(g, p.ink, lw * 0.7, [0, -0.04], [0, 0.16])
        const bag = () => curve(g, [[-0.06, 0.18], [0.06, 0.18], [0.24, 0.42], [0.28, 0.66], [0.14, 0.84], [-0.14, 0.84], [-0.28, 0.66], [-0.24, 0.42]], true)
        bag()
        paint(g, p.e)
        g.save()
        bag()
        g.clip()
        g.globalAlpha = 0.5
        rect(g, -0.4, 0.42, 0.8, 0.6, arcadeWater(themeOf(p)))
        g.globalAlpha = 1
        // It comes about at either end.
        const q = Math.max(-1, Math.min(1, Math.cos(clock * 0.8) / 0.3))
        const long = Math.abs(q)
        const w = Math.sin(clock * 9) * 0.02
        g.translate(Math.sin(clock * 0.8) * 0.05, 0.63 + Math.sin(clock * 1.9) * 0.03)
        poly(g, turned(q, [[-0.07, 0], [-0.17, -0.08], [-0.15, 0.08 + w]], [[0, 0], [0, -0.09], [0, 0.08 + w]]))
        g.lineJoin = 'round'
        paint(g, p.a, p.ink, lw * 0.6)
        oval(g, 0, 0, 0.065 + 0.045 * long, 0.075)
        paint(g, p.a, p.ink, lw * 0.6)
        for (const e of [-1, 1]) { disc(g, 0.055 * q + e * 0.032 * (1 - long), -0.015, 0.015); paint(g, p.ink) }
        g.restore()
        bag()
        paint(g, null, p.ink, lw * 0.9)
        line(g, p.c, lw * 1.6, [-0.08, 0.18], [0.08, 0.18])
      },
    },
    stand(2, 1, { max: 1, skip: 0.5 }, (g, p, lw) => {
      // Good for one go on something.
      for (const [x, y, a, hue] of [[0.62, 0.4, -0.14, p.a], [1.36, 0.6, 0.1, p.c]] as const) {
        g.save()
        g.translate(x, y)
        g.rotate(a)
        g.beginPath()
        g.moveTo(-0.52, -0.22)
        g.lineTo(0.52, -0.22)
        g.lineTo(0.52, -0.07)
        g.arc(0.52, 0, 0.07, -Math.PI / 2, Math.PI / 2, true)
        g.lineTo(0.52, 0.22)
        g.lineTo(-0.52, 0.22)
        g.lineTo(-0.52, 0.07)
        g.arc(-0.52, 0, 0.07, Math.PI / 2, -Math.PI / 2, true)
        g.closePath()
        paint(g, hue, p.ink, lw)
        g.setLineDash([0.05, 0.05])
        line(g, p.ink, lw * 0.6, [-0.32, -0.18], [-0.32, 0.18])
        line(g, p.ink, lw * 0.6, [0.32, -0.18], [0.32, 0.18])
        g.setLineDash([])
        say(g, 'ONE', 0, 0.01, 0.24, '700 $ "Trebuchet MS", Inter, sans-serif', p.ground)
        g.restore()
      }
    }),
  ],
  ball: (g, b, p) => machineBall(g, b, p),
  ring: { fill: '#EF5A86', ink: '#DCD6EE', lw: 0.035, bead: '#EBD457', n: 14 },
}

export { workshop, garden, harbor, midway }
