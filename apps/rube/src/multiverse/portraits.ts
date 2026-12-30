import { EVERY, H, PW, W } from './atlas'
import type { Plane } from './plane'

/** Every world as a small picture to pick it by: live, and as it hangs in the plane's first deal of them. */
export function createPortraits(plane: Plane) {
  const each = EVERY.map((id) => ({ id, picture: document.createElement('canvas') }))
  let turn = 0
  return {
    each,
    /** For every frame they are out on: painted as their grounds come, and then again, a few at a time in turn. */
    paint(stage = plane.stage): void {
      const dpr = Math.min(2, devicePixelRatio || 1)
      let left = 3
      for (let n = 0; n < each.length && left > 0; n++) {
        const k = (turn + n) % each.length
        const { picture } = each[k]
        const w = Math.round(picture.clientWidth * dpr)
        if (!w) return
        if (picture.width !== w) {
          picture.width = w
          picture.height = Math.round((w * H) / W)
        }
        if (stage.portrait(k % PW, Math.floor(k / PW), picture, plane.t, plane.clock)) left--
      }
      turn = (turn + 3) % each.length
    },
  }
}
