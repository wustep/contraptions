import './play-over.css'
import type { Autoplay } from './autoplay'

/**
 * The one press that a still picture wants, in the middle of it: the player's white play, several times the size, on a
 * plate of the same ink. It is up where the music does not start or go on by itself (`autoplay.ts`), and where a show
 * stands at its top or its end.
 *
 * The button is the whole of the picture and the plate is only what is seen of it, so a tap that misses the middle is
 * a press all the same. From the press until the music is heard a stroke goes round the rim: it has been felt.
 */
export interface PlayOver {
  node: HTMLButtonElement
  /**
   * Up or away, by how the music is doing. `also` has it up for a reason of the page's own, and `loading` says that
   * there is something yet to come before a press of it is of any use. Asked on every frame.
   */
  follow(auto: Autoplay, also?: boolean, loading?: boolean): void
  /** What a press of it does, for whoever cannot see it. */
  says(label: string): void
}

const PICTURE = `<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 6.5v11l9-5.5z"/></svg>
<svg class="rim" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" pathLength="100"/></svg></span>`

export function createPlayOver(press: () => void): PlayOver {
  const node = document.createElement('button')
  node.type = 'button'
  node.className = 'play-over'
  node.hidden = true
  node.innerHTML = PICTURE
  node.setAttribute('aria-label', 'Play')
  node.addEventListener('click', press)
  return {
    node,
    follow(auto, also = false, loading = false) {
      const coming = auto.phase === 'asking' && auto.pressed && !node.hidden
      const up = also || coming || auto.phase === 'held'
      if (node.hidden === up) {
        node.hidden = !up
        // What has gone gives up the keyboard, or the next Space would be pressed on nothing.
        if (!up && document.activeElement === node) node.blur()
      }
      node.classList.toggle('waits', coming || loading)
    },
    says(label) {
      if (node.getAttribute('aria-label') !== label) node.setAttribute('aria-label', label)
    },
  }
}
