import { fill, gradient, line, oval, type Canvas } from './ink'
import { TAU } from './motion'

const gold = '#ffdb84'
const white = '#fff7d8'
const red = '#e9371c'
const blue = '#15314d'

// Painted on the outside of the bowl. Coordinates in hundredths of a radius.
function goldfish(g: Canvas) {
  const tail = 'M-12 5 C-44 17 -51 -38 -79 -23 C-65 -24 -73 4 -48 10 Q-62 12 -74 31 C-46 21 -35 48 -12 5Z'
  fill(g, tail, gradient(g, -51, -24, -37, 33, '#ff501c', '#ff8148', '#ffefaa', '#f05125'))
  line(g, tail, gold, .86)
  line(g, 'M-17 9 C-49 13 -52 -25 -72 -22 M-17 10 Q-34 34 -59 26 M-18 10 Q-29 17 -51 16 M-22 9 Q-56 5 -64 -12', '#be301b', .92)
  fill(g, 'M-2 -7 Q14 -37 38 -24 L29 -12 M0 11 Q32 21 36 37 Q11 34 0 11 M-3 6 Q-23 12 -21 25 L11 12', red)
  const body = 'M-23 8 C-4 4 4 -23 31 -20 Q55 -20 66 0 L61 3 L64 6 Q43 30 13 19 C-4 15 -6 11 -23 10Z'
  fill(g, body, gradient(g, 15, -21, 15, 22, '#ff671a', red, '#c51b1b'))
  fill(g, 'M-9 8 C6 9 10 -5 20 1 Q33 10 28 15 Q45 23 62 6 Q39 29 13 19Z', white)
  fill(g, 'M40 -17 C22 -14 31 -5 12 -3 Q17 -11 11 -13 Q25 -24 40 -17', white)
  line(g, body, gold, .83)
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 5; col++) {
      const x = 3 + col * 7 + (row % 2) * 3
      const y = 1 - 1.8 * col + 6 * row
      line(g, `M${x} ${y} q-4 3 0 6`, '#ffd775a6', .8)
    }
  }
  line(g, 'M43 -16 Q31 -3 46 11', gold, 1.4)
  fill(g, 'M37 6 Q9 5 13 27 Q28 26 37 6', '#ff6022')
  line(g, 'M35 8 Q20 13 16 23 M36 9 L22 22', gold, .88)
  oval(g, 51, -6, 5, 5, gold)
  oval(g, 52, -6, 3.4, 3.4, '#371727')
  oval(g, 53, -7, 1, 1, white)
}

function blossoms(g: Canvas) {
  fill(g, 'M-95 33 Q-69 7 -46 5 L-18 -23 L18 -27 L-32 -30 L-50 -2 L-92 11 M-48 3 L-45 -30 L-51 -63 L-52 -23 L-59 8Z', blue)
  line(g, 'M-38 -2 Q21 26 66 -27 M-12 6 L16 35 M18 0 Q39 -29 32 -47', blue, 2.2)
  for (const [x, y, r] of [[-54, -37, 13], [13, -28, 16], [-34, 2, 21], [55, -22, 13], [11, 22, 12], [42, -46, 6]]) {
    g.save()
    g.translate(x, y)
    for (let i = 0; i < 5; i++) {
      g.rotate(TAU / 5)
      oval(g, 0, -.68 * r, r * .49, r * .65, x > 10 ? white : red)
      line(g, `M0 0 v${-.72 * r}`, gold, 1)
      oval(g, 0, -.72 * r, 1.5, 1.5, gold)
    }
    oval(g, 0, 0, r * .31, r * .31, gold)
    g.restore()
  }
}

function crane(g: Canvas) {
  oval(g, -38, -24, 32, 32, '#f74a22')
  fill(g, 'M15 7 Q59 -27 66 -45 L56 -17 L69 -24 L58 -6 Z', blue)
  fill(g, 'M-29 9 C-8 -17 -42 -34 -20 -71 Q-21 -54 -2 -45 Q20 -38 17 -14 L9 8Z', white)
  fill(g, 'M-15 0 Q-21 -10 -37 -8 Q-47 -18 -73 -6 L-49 2 C-31 2 -22 28 1 22 Q18 19 32 7 L62 1 L50 -11 Q29 -19 14 -6Z', white)
  fill(g, 'M-49 1 L-84 -5 L-57 -8 M27 -7 Q62 -11 69 -64 Q54 -48 56 -61 L38 -39 Q42 -48 39 -53 Q33 -37 19 -31 Q2 -22 9 0Z', white)
  fill(g, 'M-51 1 L-84 -5 L-54 -6 M12 -26 Q34 -9 51 -22 L65 -42 L58 -37 L69 -64 Q54 -48 56 -61 L38 -39 Q42 -48 39 -53 Q33 -37 19 -31Z', blue)
  line(g, 'M2 -8 Q0 -22 18 -30 M16 15 L75 25 M17 13 L81 19', blue, 1.7)
  oval(g, -44, -6, 2.1, 2.1, blue)
  oval(g, -43, -10, 6, 2.8, red)
}

export function enamel(g: Canvas, i: number) {
  if (i === 1) crane(g)
  if (i === 2) blossoms(g)
  if (i === 0) {
    g.save()
    g.translate(5, -4)
    g.rotate(-.31)
    goldfish(g)
    g.restore()
    g.save()
    g.translate(-14, -56)
    g.scale(-.46, .46)
    g.rotate(.26)
    goldfish(g)
    g.restore()
    for (const [x, y, r] of [[70, -34, 4], [65, -45, 1.7], [53, -53, 3], [-59, -47, 2], [-51, -58, 3]]) {
      oval(g, x, y, r, r, '#ffeab798')
      oval(g, x - .26 * r, y - .4 * r, .38 * r, .3 * r, white)
    }
  }
}
