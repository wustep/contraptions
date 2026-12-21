import type { Pt } from '../../../../parts'
import { DRUM, HEAVEN } from './geo'
import { Camera, blend, follow, hold, move, type Shot } from './lens'
import { CUE, at, struck } from './music'
import { heavenY, PEG_OUT, INTO_DRUM2 } from './route'
import { LETGO } from './route'

/**
 * The shots. The house is one drawing, and the camera reads it: from the whole of it down to a tooth of a wheel. The
 * stage's own picture is 32 by 18, so a frame 18 tall on (0, -9) is the play with nothing round it.
 */
export function makeCamera(where: (t: number) => Pt): Camera {
  const lift = (t: number): Pt => [HEAVEN.x, heavenY(t)]
  const stage = (tall: number, x = 0, y = -9) => hold(x, y, tall)
  const shots: Shot[] = [
    // The whole house, still; the ball lets go at the top of it, and the frame comes down with it to the treadle.
    { from: 0, frame: move([0, 0, -13, 62], [LETGO - 0.2, 0, -13, 62], [CUE.strike - 0.02, -22.4, 7.6, 19], [CUE.left, -22.8, 7.9, 17]) },
    // The left hand alone: twelve teeth, one wheel. Then the right: sixteen, on the same shaft.
    { from: CUE.left, frame: move([CUE.left, -8.3, 9.0, 9.2], [CUE.right + 0.1, -8.0, 8.9, 8.6], [at(6, 2), -3.6, 4.2, 15], [CUE.thunder - 4.4, 0, -8.6, 21], [CUE.thunder - 2.6, -1.4, -9.3, 24]) },
    // The thunder run, over the storm.
    { from: CUE.thunder - 0.75, frame: move([CUE.thunder - 0.75, -8.6, -22.2, 27], [CUE.thunder + 1, -7.4, -22.0, 27], [at(16), 6.6, -21.6, 27], [at(17), 7.2, -21.4, 27]) },
    // The echo: the ship under it.
    { from: struck(17, 0.25, 'R'), frame: move([at(17), -2.6, -9.2, 15.5], [at(20, 3), -1.6, -9.0, 13.5]) },
    { from: struck(21, 0.25, 'R'), frame: follow(where, 13, { dx: 1.2, dy: 0.6, win: 0.9 }) },
    // The wind.
    { from: CUE.wind, frame: move([CUE.wind, DRUM.x - 1.2, -25.2, 13.5], [at(28, 3), DRUM.x - 1.2, -25.2, 11.6]) },
    { from: at(29), frame: move([at(29), -1.2, -9, 18], [at(32, 3), 0.8, -8.6, 14.5]) },
    { from: CUE.wind + (at(33) - CUE.wind), frame: hold(DRUM.x - 0.6, -24.9, 12) },
    // The long fall, and the nine steps.
    { from: struck(35, 0, 'R'), frame: blend(follow(where, 13, { dx: 0, dy: 1.2, win: 0.45, lag: -0.1, x: [22, 25.4] }), hold(23.0, 5.6, 21), struck(36, 2, 'R'), at(38)) },
    // The storm is struck.
    { from: CUE.largo, frame: move([CUE.largo, 6, -1.6, 35], [at(42, 2), 2.6, 0.6, 32], [CUE.song - 0.1, 1.8, 2.6, 27]) },
    // The moon.
    { from: CUE.song, frame: blend(hold(0.9, 10.6, 11.5), blend((t) => ({ x: 0.0, y: lift(t)[1] - 0.6, tall: 13 }), stage(18), at(46, 1), at(48)), CUE.song + 0.8, at(44, 3)), focus: lift },
    // The stars: the barrel, and down to what it lets down.
    { from: CUE.stars, frame: move([CUE.stars, -8.2, -20.2, 10], [at(52, 1), -7.4, -19.2, 10.5], [at(54), 0, -9.3, 18.4], [CUE.turn, 0, -9.0, 18]) },
    // The turn: under the calm.
    { from: struck(59, 0, 'R'), frame: move([CUE.turn, 6.4, 7.6, 15], [at(61, 2), 0.4, 7.4, 15], [CUE.whale - 0.05, -4.6, 6.4, 16]) },
    // The whale.
    { from: struck(63, 0, 'R'), frame: move([CUE.whale, -4.2, 3.4, 22], [at(64, 2), -2.4, -4.4, 22], [at(66, 2), -0.4, -8.8, 18.4], [CUE.turn2, 0.4, -8.8, 17.4]) },
    { from: struck(71, 0, 'R'), frame: move([CUE.turn2, 5.0, -7.6, 12.5], [at(74, 3), 6.0, -7.8, 11]) },
    // The last of it: the whole picture, while the night is taken down star by star; and up after the moon.
    { from: struck(75, 0, 'R'), frame: blend(move([CUE.last, 0, -9, 18], [at(80), 0, -9.6, 18.6]), move([at(80), 0, -10.4, 18.6], [at(82), 0, -17.6, 17], [CUE.presto - 0.1, 0.6, -23.6, 14.5]), at(80), at(81, 2)), focus: lift },
    // The storm again.
    { from: CUE.presto, frame: follow(where, 14.5, { dx: 0.4, dy: 0.7, win: 0.6, x: [2.6, DRUM.x - 1.2] }) },
    { from: INTO_DRUM2 + (at(86) - INTO_DRUM2), frame: move([at(86), 0, -9, 18], [at(89, 3), 0, -9.3, 20]) },
    { from: at(90), frame: move([at(90), DRUM.x - 1.6, -25.0, 13], [CUE.thunder2 - 0.4, DRUM.x - 3.0, -25.2, 14], [at(92), 6.8, -21.6, 27], [at(93), 0.6, -20.0, 25], [CUE.echo2, -5.6, -20.4, 25]) },
    { from: struck(95, 0.25, 'R'), frame: move([CUE.echo2, 2.2, -9.4, 15], [at(98, 3), 3.4, -9.4, 13]) },
    { from: struck(99, 0.25, 'R'), frame: blend(move([at(99), 4.6, -23.0, 9.5], [PEG_OUT - 0.2, 4.7, -22.8, 8]), move([PEG_OUT, 4.4, -15.4, 17.5], [CUE.ship + 0.1, 4.0, -9.2, 15], [at(105), 3.4, -8.4, 13], [at(108), 2.6, -8.6, 14.5], [at(112), 2.4, -8.8, 17]), PEG_OUT - 0.15, CUE.ship - 0.1) },
    { from: CUE.overboard, frame: move([CUE.overboard, 6.6, -6.4, 14], [at(114, 1), 11.4, -5.2, 14], [CUE.stairs2, 20.0, -1.6, 18], [at(116, 2), 23.2, 5.4, 20], [CUE.coda - 0.1, 24.0, 7.2, 19]) },
    // The coda: the ship alone.
    { from: struck(119, 0, 'R'), frame: move([CUE.coda, -3.2, -9, 17], [at(123), -4.6, -8.6, 15]) },
    { from: struck(123, 0, 'R'), frame: move([at(123), 2.0, 1.2, 31], [at(126, 2), 0.6, -0.4, 29], [CUE.sun - 0.6, 0, -7.6, 20], [at(131), 0, -9, 18], [at(133), 0, -9, 18], [CUE.chords - 0.6, 0, -10.5, 30], [CUE.final + 1.2, 0, -13, 62]) },
  ]
  return new Camera(shots, where)
}
