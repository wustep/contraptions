import { clamp, lerp } from '../../../../../../src/core/ease'
import { Atlas, H, PH, PW, W } from '../../atlas'
import { smooth, type G } from '../../kit'
import { boarded, next, rollAt, trackAt, type Rider } from '../../plan'
import { Stage, type Camera } from '../../stage'

/**
 * The wall behind a title: the real one, at home, drawn by the real stage. A title says where the camera is and what
 * the clock says, and by the end of it there is a ball on the wall to be ridden, as there is when `/multiverse/` opens.
 *
 * Everything here is worked out from the clock, with nothing carried from one frame to the next, so a title can be
 * stopped, run back and looked at on any frame.
 */

export interface Size { w: number; h: number }

/** One way for the name to open. */
export interface Opening {
  id: string
  name: string
  says: string
  /** Seconds from the first frame until there is only the wall and a ball being ridden. */
  over: number
  /** A moment at which all of the name can be read. */
  card: number
  /** Made for one size of screen. It is given a clean sheet over the wall on every frame, in CSS pixels. */
  make(wall: Wall, size: Size): Playing
}
export interface Playing {
  draw(g: G, s: number): void
  /** What the camera will be looking at, so that it is painted before it is wanted. */
  warm: { cam: Camera; t: number }[]
  /** Seconds for which none of the wall is to be seen. That can be painted behind it, and there is nothing to wait for. */
  hidden?: number
}

/** Where the picture that is home has its middle, in cells. */
export const HOME = { x: (PW / 2) * W, y: (PH / 2) * H }

export class Wall {
  readonly atlas = new Atlas('multiverse')
  readonly stage: Stage
  constructor(canvas: HTMLCanvasElement) {
    this.stage = new Stage(canvas, this.atlas)
  }

  /** The three distances `/multiverse/` keeps: the whole picture, a ball being ridden, and one universe. */
  whole = ({ w, h }: Size): number => (w < h ? w / (2 * W) : Math.min(w / (PW * W), h / (PH * H)))
  near = ({ w, h }: Size): number => clamp(Math.min(w, h) / 7.4, 58, 150)

  /** The ball that goes in by a side of a universe on the `n`th beat, and when it does. */
  comer(i: number, j: number, side: number, n: number): { rider: Rider; at: number } {
    const u = this.stage.make(i, j)
    const rider = { i, j, track: u.tracks.findIndex((x) => x.from?.side === side), n }
    return { rider, at: boarded(u, rider) }
  }

  /** Where a ball is on the plane, whichever universe it has got to. */
  ball(r: Rider, t: number): { x: number; y: number; spin: number; rider: Rider } {
    for (;;) {
      const u = this.stage.make(r.i, r.j)
      const track = u.tracks[r.track]
      const age = t - boarded(u, r)
      if (age < track.dur) {
        const p = trackAt(track, age)
        return { x: r.i * W + p.x + 0.5, y: r.j * H + p.y + 0.5, spin: rollAt(track, Math.max(0, age)), rider: r }
      }
      r = next(this.stage.make, r)
    }
  }
  /** A little ahead of it, and never so tight that a hop shakes the view. */
  private follow(r: Rider, t: number): { x: number; y: number } {
    let [x, y] = [0, 0]
    for (let n = 0; n < 9; n++) {
      const p = this.ball(r, t + (n - 3) * 0.12)
      x += p.x / 9
      y += p.y / 9
    }
    return { x, y }
  }
  /**
   * The camera on a ball that a title has just let go of. It has the ball where the title had it, `dx`, `dy` pixels
   * from the middle and `k` pixels to a cell; by the time `f` is 1 it is riding it.
   */
  chase(r: Rider, t: number, from: { dx: number; dy: number; k: number }, f: number, size: Size): Camera {
    const e = smooth(clamp(f))
    const k = from.k * (this.near(size) / from.k) ** e
    const b = this.ball(r, t)
    const to = e > 0 ? this.follow(r, t) : b
    return { x: lerp(b.x - from.dx / k, to.x, e), y: lerp(b.y - from.dy / k, to.y, e), k }
  }

  /** The door in the top of a universe, both halves of it, with nobody in it; in cells. */
  lintel(g: G, i: number, j: number, t: number): void {
    for (const [v, side] of [[j - 1, 1], [j, 3]] as const) {
      g.save()
      g.beginPath()
      g.rect(i * W, v * H, W, H)
      g.clip()
      g.translate(i * W + 0.5, v * H + 0.5)
      this.stage.door(g, this.stage.make(i, v), side, t)
      g.restore()
    }
  }

  show(cam: Camera, t: number): void {
    this.stage.draw(cam, t, t, null, null)
  }
}
