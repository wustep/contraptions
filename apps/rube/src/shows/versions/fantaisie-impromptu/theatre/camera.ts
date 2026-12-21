import type { Pt } from '../../../../parts'
import { DRUM, HEAVEN } from './geo'
import { Camera, blend, follow, hold, move, type Shot } from './lens'
import { CUE, at, struck } from './music'
import { INTO_DRUM2, LETGO, PEG_OUT, heavenY } from './route'
import { glide } from './pen'
import { STORM_AGAIN } from './sky'

/**
 * The shots. The house is one drawing, and the camera reads it: from the whole of it down to a tooth of a wheel. The
 * stage's own picture is 32 by 18, so a frame 18 tall on (0, -9) is the play with nothing round it.
 */
export function makeCamera(where: (t: number) => Pt): Camera {
  const lift = (t: number): Pt => [HEAVEN.x, heavenY(t)]
  const stage = (tall: number, x = 0, y = -9) => hold(x, y, tall)
  const shots: Shot[] = [
    // The whole house, still; the ball lets go at the top of it, and the frame comes down with it to the treadle.
    { from: 0, frame: blend(hold(0, -13, 62), follow(where, 16.5, { dx: -1.2, dy: 0.6, win: 0.3, x: [-22, -20.9], y: [-40, 8.2] }), LETGO - 0.45, CUE.strike - 0.25) },
    // The left hand alone: twelve teeth, one wheel. Then the right: sixteen, on the same shaft.
    { from: CUE.left, frame: move([CUE.left, -8.3, 9.0, 9.2], [CUE.right + 0.1, -8.0, 8.9, 8.6], [at(6, 1), -3.4, 3.6, 15], [at(7, 2), 0, -8.8, 19], [at(9, 2), 0, -9, 18.6], [CUE.thunder - 1.2, -5.2, -11.4, 25]), focus: 'middle' },
    // The thunder run, over the storm.
    { from: CUE.thunder - 0.75, frame: move([CUE.thunder - 0.75, -7.4, -18.0, 30.6], [CUE.thunder + 1, -6.2, -17.9, 30.6], [at(16), 5.2, -17.6, 30.6], [at(17), 5.8, -17.6, 30.6]) },
    // The echo: the ship under it.
    { from: struck(17, 0.25, 'R'), frame: move([at(17), -4.4, -9.2, 15.5], [at(20, 3), -5.0, -8.8, 13]), focus: 'middle' },
    // It slows, and drops into the wind: one shot.
    { from: struck(21, 0.25, 'R'), frame: blend(follow(where, 13, { dx: 1.2, dy: 0.6, win: 0.9 }), move([CUE.wind, DRUM.x - 1.2, -25.2, 13], [at(28, 3), DRUM.x - 1.2, -25.2, 11.6]), at(24), CUE.wind + 0.5) },
    { from: at(29), frame: move([at(29), -1.6, -9, 18], [at(32, 3), -2.6, -8.6, 14]), focus: 'middle' },
    // Twice round, out at the bottom, down the long fall, and the nine steps: one shot.
    {
      from: struck(33, 0, 'R'),
      frame: blend(blend(hold(DRUM.x - 0.6, -24.9, 12), follow(where, 13, { dx: 0, dy: 1.2, win: 0.45, lag: -0.1, x: [22, 25.4] }), struck(35, 0, 'R') - 0.35, struck(35, 2, 'R')), follow(where, 13.5, { dx: -2.2, dy: 0.2, win: 0.55, x: [17, 23.4], y: [-3, 9.4] }), struck(36, 3, 'R'), at(37, 2)),
    },
    // The storm is struck.
    { from: CUE.largo, frame: move([CUE.largo, 6, -1.6, 35], [at(42, 2), 2.6, 0.6, 32], [CUE.song - 0.1, 1.8, 2.6, 27]) },
    // The moon.
    { from: CUE.song, frame: blend(hold(0.9, 10.6, 11.5), blend((t) => ({ x: 0.0, y: lift(t)[1] - 0.6, tall: 13 }), stage(18), at(45), at(47)), CUE.song + 0.8, at(44, 2)), focus: lift },
    // The stars: the barrel, and down to what it lets down.
    { from: CUE.stars, frame: move([CUE.stars, -8.2, -20.2, 10], [at(52, 1), -7.4, -19.2, 10.5], [at(54), 0, -9.3, 18.4], [CUE.turn, 0, -9.0, 18]), focus: 'middle' },
    // The turn: under the calm.
    { from: struck(59, 0, 'R'), frame: move([CUE.turn, 7.6, 7.8, 15], [at(60, 2), 6.8, 7.8, 15], [CUE.whale - 0.05, 3.2, 7.4, 15.5]), focus: 'middle' },
    // The whale.
    { from: struck(63, 0, 'R'), frame: move([CUE.whale, 3.8, 3.6, 21], [at(64, 1), 2.6, -4.2, 21], [at(66), 0.4, -8.8, 18.6], [CUE.turn2, 0, -8.9, 17.6]), focus: 'middle' },
    // The play and what works it, with the weight half way down.
    { from: struck(71, 0, 'R'), frame: move([CUE.turn2, -3.6, -1.0, 32.5], [at(74, 3), -3.2, -0.8, 32.0]), focus: 'middle' },
    // The last of it: the whole picture, while the night is taken down star by star; and up after the moon.
    { from: struck(75, 0, 'R'), frame: blend(move([CUE.last, 0, -9, 18], [at(80), 0, -9.6, 18.6]), move([at(80), 0, -10.4, 18.6], [at(82), 0, -17.6, 17], [CUE.presto - 0.1, 0.6, -23.6, 14.5]), at(80), at(81, 2)), focus: lift },
    // The storm again.
    { from: STORM_AGAIN, frame: move([STORM_AGAIN, 0, -9, 19.4], [at(85), -0.6, -9, 18]), focus: 'middle' },
    { from: INTO_DRUM2 - 0.36, frame: move([INTO_DRUM2 - 0.36, DRUM.x - 1.6, -25, 13], [at(87), DRUM.x - 1.2, -25.2, 12]) },
    { from: at(87), frame: move([at(87), -1.8, -9, 18], [at(89, 3), -2.8, -8.8, 14.5]), focus: 'middle' },
    { from: at(90), frame: move([at(90), DRUM.x - 1.6, -25.0, 13], [CUE.thunder2 - 0.4, DRUM.x - 3.0, -25.2, 14], [at(91, 3), 8.0, -18.4, 28.5], [at(92, 3), 2.4, -17.0, 29.5], [at(93, 2), 0.4, -17.0, 29.5], [CUE.echo2, -3.2, -17.4, 29.5]) },
    { from: struck(95, 0.25, 'R'), frame: move([CUE.echo2, 2.2, -9.4, 15], [at(98, 3), 3.4, -9.4, 13]), focus: 'middle' },
    // The peg works loose, and one shot all the way down: through the loft's floor, onto the ship, overboard, and down the steps.
    { from: struck(99, 0.25, 'R'), frame: blend(move([at(99), 5.6, -23.0, 9.5], [PEG_OUT - 0.2, 5.7, -22.8, 8]), move([PEG_OUT, 5.2, -15.4, 17.5], [CUE.ship + 0.1, 4.0, -9.2, 15], [at(105), 3.4, -8.4, 13], [at(108), 2.6, -8.6, 14.5], [at(111), 3.0, -8.4, 15.5], [CUE.overboard, 5.6, -7.0, 15], [at(114, 1), 11.4, -5.2, 14.5], [CUE.stairs2, 18.2, -1.4, 17], [at(116), 18.6, 4.6, 19.5], [CUE.coda - 0.1, 21.4, 7.0, 17]), PEG_OUT - 0.15, CUE.ship - 0.1) },
    // The coda: the ship alone.
    { from: struck(119, 0, 'R'), frame: move([CUE.coda, -2.6, -9, 17.4], [at(123), -5.4, -8.6, 14.5]), focus: 'middle' },
    // And again, with the weight nearly at the floor; and up with the ball.
    { from: struck(123, 0, 'R'), frame: move([at(123), -3.4, 1.0, 31.5], [at(126, 2), -1.6, -0.4, 29], [CUE.sun - 0.6, 0, -8.0, 20], [at(131), 0, -9, 18.2], [at(134), 0, -9, 18.2], [at(136), -0.6, -9.8, 23], [CUE.final - 0.25, -17.5, -13, 62]), close: (t) => 1 - glide(t, at(136), CUE.final - 0.25) },
  ]
  return new Camera(shots, where)
}
