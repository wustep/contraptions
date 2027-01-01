import { room } from '../../../../src/core/room'
import { el } from '../../../../src/ui/shell'
import { EVERY, type RealmId } from '../multiverse/atlas'
import { ctxOf, makeCanvas, type G } from '../multiverse/kit'
import { CALLED, REALMS } from '../multiverse/realms'
import { EACH, coloursOf, type Which } from '../multiverse/solo'
import { density } from '../multiverse/still'
import type { Painters } from './painters'
import { SETTLED, Tile, inTurn } from './tile'

/**
 * The ground floor of the Multiverse's side: every contraption it has, each running by itself, a band a world in that
 * world's own colours.
 *
 * The page lays it out and scrolls it, so it can be scrolled, reached and read as any page is. What is drawn is only what
 * is in sight, each in its turn and as many on a frame as leave the frames coming easily, and what has gone well out of
 * sight is let go of: so it does not matter how many there are.
 *
 * It stays where it is while one of them is looked at, or a world is run, and is only put out of sight; to come back to
 * it is to find it as it was left, with the one come back from lit for a moment.
 */
export interface Sheet {
  /** Paint what is in sight, as it is at `t`. */
  frame(t: number): void
  /** In sight, or out of it with whatever it was scrolled to. `from` is what is come back from: one contraption, or a world. */
  show(on: boolean, from?: Which | RealmId | null): void
  /** Another seed: the same contraptions, made again. */
  plant(seed: string): void
  scroll(): number
  /** The world the eye is on: the band under the pointer, or else the first there is all of, or the most. */
  world(): RealmId
  /** To the world after the one at the top, or the one before. */
  step(dir: 1 | -1): void
  /** What is in sight as a picture, supersampled by `scale`; and how large that is. */
  still(scale: number, t: number): Promise<HTMLCanvasElement>
  size(scale: number): [number, number]
  destroy(): void
}

export interface SheetConfig {
  host: HTMLElement
  painters: Painters
  seed: string
  /** Where it was scrolled to when it was last left. */
  scroll: number
  /** A contraption is picked; and a world is, by its name. */
  pick(which: Which): void
  run(realm: RealmId): void
}

/** The least a tile and the space round it is across, in pixels, and the most of them side by side. */
const CELL = 188
const [FEWEST, MOST] = [2, 9]
/**
 * How many screens off a tile's ground is painted, and how many off it is let go of again: as far off as that it is painted
 * too, on the side that things come in at, while the sheet goes by. And how many off a tile is itself painted then, so that
 * it does not come in empty.
 */
const AHEAD = 0.6
const FAR = 1.5
const SOON = 0.2
/** How far in from the top of a band is still the top of it, for the step back. */
const TOP = 40

interface Slot {
  which: Which
  tile: Tile
  button: HTMLButtonElement
  /** Down the sheet, in pixels. */
  y0: number
  y1: number
}

interface Band {
  realm: RealmId
  section: HTMLElement
  tiles: HTMLElement
  slots: Slot[]
  y0: number
  y1: number
  /** Whether it is near enough to be gone through on a frame. */
  near: boolean
  /** What there is still to mix of the paints that its world keeps: whoever goes through them goes on from where they were left. */
  paints: IterableIterator<(g: G) => unknown>
}

/** How light a colour is to the eye, and how far one stands out from another: WCAG's own sums. */
const light = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string): number => {
  const [x, y] = [light(a), light(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}
/** What a band is lettered in: its world's own ink where that can be read on its ground, and the chrome's white or ink where not. */
const inkOn = (ground: string, ink: string): string =>
  contrast(ground, ink) >= 6 ? ink : ['#ffffff', '#11142a'].sort((a, b) => contrast(ground, b) - contrast(ground, a))[0]

export function createSheet({ host, painters, seed: first, scroll, pick, run }: SheetConfig): Sheet {
  let seed = first
  const calm = matchMedia('(prefers-reduced-motion: reduce)')

  /** A line of lettering in parts, each with its dot: what there is no room for goes whole, to a line that is not seen. */
  const parts = (...said: string[]) => said.map((part) => el('span', {}, [`\u00a0·\u00a0${part}`]))
  const [worlds, sown] = parts(`${EVERY.length} worlds`, '')
  const head = el('p', {}, [el('span', {}, [`${EACH.length} contraptions`]), worlds, sown])
  // It has the keyboard while nothing else does, for the keys that scroll a page.
  const node = el('div', { class: 'sheet', tabindex: '-1', role: 'region', 'aria-label': 'Every contraption' }, [head])

  let n = 0
  const bands: Band[] = EVERY.map((realm) => {
    const kit = EACH.filter((e) => e.realm === realm)
    const name = el('button', { type: 'button', title: `Run ${CALLED[realm]} as a world (W)` }, [
      el('b', {}, [CALLED[realm]]), ...parts(`${kit.length} contraptions`, REALMS[realm].school),
    ])
    name.addEventListener('click', () => run(realm))
    const slots = kit.map((which): Slot => {
      const canvas = el('canvas', { 'aria-hidden': 'true' })
      const button = el('button', { type: 'button', class: 'tile' }, [canvas, el('span', {}, [which.name])])
      button.addEventListener('click', () => pick(which))
      // No two side by side are in step.
      return { which, tile: new Tile(which, canvas, painters, (n++ * 0.618 * 8) % 8), button, y0: 0, y1: 0 }
    })
    const tiles = el('div', { class: 'tiles' }, slots.map((s) => s.button))
    const section = el('section', { class: 'band' }, [el('h2', {}, [name]), tiles])
    return { realm, section, tiles, slots, y0: 0, y1: 0, near: false, paints: (REALMS[realm].paints ?? []).values() }
  })
  const every = bands.flatMap((b) => b.slots)
  node.append(...bands.map((b) => b.section))
  host.append(node)
  // A clicked button must not keep the focus, or it swallows space.
  node.addEventListener('click', (e) => {
    if (e.detail > 0) node.focus({ preventScroll: true })
  })

  function dye(): void {
    for (const { realm, section } of bands) {
      const { ground, ink } = coloursOf(realm, seed)
      section.style.setProperty('--ground', ground)
      section.style.setProperty('--on', inkOn(ground, ink))
    }
    const { style } = bands[0].section
    for (const v of ['--ground', '--on']) head.style.setProperty(v, style.getPropertyValue(v))
    sown.textContent = `\u00a0·\u00a0${seed}`
  }
  dye()

  /* ------------------------------------------------------------------ the lie of it */

  let wide = 0
  let tall = 0
  /** A tile's picture, in pixels of the page; and when that last changed. */
  let pic = { w: 0, h: 0 }
  let since = 0

  /**
   * Laid out for the window it is in, and then measured: nothing is asked of the page again until that changes. A tile is
   * as tall as any other, so where each of them is, and how tall that makes its band, is counted from the first: the page
   * then need lay out no band but those about the window (`content-visibility`), and none of them moves when it does. The
   * band is given that height outright. As a hint (`contain-intrinsic-height`) it would lose to what the browser remembers
   * of the band, which is how tall it was before the window changed.
   */
  function lay(): void {
    wide = node.clientWidth
    tall = node.clientHeight
    if (!wide || !tall) return
    const pad = Math.max(12, Math.min(28, wide * 0.02))
    const inner = wide - 2 * pad
    const cols = Math.max(FEWEST, Math.min(MOST, Math.floor(inner / CELL)))
    node.style.setProperty('--pad', `${pad}px`)
    node.style.setProperty('--half', `${inner / cols / 2}px`)
    const rowed = bands.map(({ tiles, slots }) => {
      // Shared out evenly over its rows, the longer of them first, and each in the middle: a tile is two columns across,
      // so a row that is one short begins one column in.
      const rows = Math.ceil(slots.length / cols)
      const [least, over] = [Math.floor(slots.length / rows), slots.length % rows]
      const longest = least + (over ? 1 : 0)
      tiles.style.setProperty('--halves', String(longest * 2))
      const starts = new Set(over ? Array.from({ length: rows - over }, (_, r) => over * longest + r * least) : [])
      slots.forEach(({ button }, i) => (button.style.gridColumnStart = starts.has(i) ? '2' : ''))
      const row = (i: number) => (i < over * longest ? Math.floor(i / longest) : over + Math.floor((i - over * longest) / least))
      return { rows, row }
    })
    const [{ button, tile: { canvas } }] = every
    const each = button.getBoundingClientRect().height
    pic = { w: canvas.offsetWidth, h: canvas.offsetHeight }
    bands.forEach(({ tiles }, n) => (tiles.style.height = `${rowed[n].rows * each}px`))
    bands.forEach((band, n) => {
      band.y0 = band.section.offsetTop
      band.y1 = band.y0 + band.section.offsetHeight
      const from = band.tiles.offsetTop
      band.slots.forEach((s, i) => {
        s.y0 = from + rowed[n].row(i) * each
        s.y1 = s.y0 + each
      })
    })
  }
  lay()
  node.scrollTop = scroll
  node.focus({ preventScroll: true })
  /** What is at the top of it, as the part of a band that is above that; and where it was then scrolled to. */
  let held = { band: bands[0], part: 0, at: -1 }
  const sized = new ResizeObserver(() => {
    // As a phone's card comes up over the foot of it, all that changes is how much is in sight.
    tall = node.clientHeight
    if (node.clientWidth === wide) return
    // What was at the top is still there, whatever the width has done to all that is above it; and is there again when
    // the width is what it was, if it has not been scrolled.
    const at = node.scrollTop
    if (at !== held.at) {
      const band = bandAt(at)
      held = { band, part: (at - band.y0) / (band.y1 - band.y0), at }
    }
    lay()
    since = performance.now()
    const { band, part } = held
    node.scrollTop = band.y0 + part * (band.y1 - band.y0)
    held.at = node.scrollTop
  })
  sized.observe(node)

  /* ------------------------------------------------------------------ what is in sight */

  let shown = true
  /** Where it is scrolled to, as of this frame. */
  let top = scroll
  let clear = -1
  let paper = ''
  const last = bands[bands.length - 1].section
  const turns = inTurn()
  const spare = ctxOf(makeCanvas(1, 1))

  const away = (s: Slot | Band): number => (s.y1 < top ? top - s.y1 : Math.max(0, s.y0 - top - tall))
  /** Which way it is going by, down or up or not at all, and when it last moved. */
  let going = 0
  let moved = 0
  /** Whether it is on the side that things come in at. */
  const coming = (s: Slot): boolean => going !== 0 && s.y0 > top === going > 0
  /**
   * For the painters: how far off it is, unless it is too far to be wanted. While the sheet goes by, it is how far it is from
   * the edge that things come in at: what is about to go out at the other would be painted for nobody.
   */
  const near = (s: Slot) => (): number | null => {
    const off = away(s)
    if (!shown || off > FAR * tall) return null
    return !going ? off : going > 0 ? Math.abs(s.y0 - top - tall) : Math.abs(s.y1 - top)
  }

  function frame(t: number): void {
    if (!shown || !tall) return
    const now = performance.now()
    const from = top
    top = node.scrollTop
    // More than a screen at once is not a way it is going but a jump.
    if (top !== from) [going, moved] = [Math.abs(top - from) < tall ? Math.sign(top - from) : 0, now]
    else if (now - moved > 100) going = 0
    // The last of it can be scrolled clear of the player.
    if (clear !== room.foot) last.style.paddingBottom = `${Math.max(18, (clear = room.foot))}px`
    // What there is beyond the ends of it is the paper of the band it runs on from.
    const { ground } = coloursOf(bandAt(top).realm, seed)
    if (ground !== paper) node.style.backgroundColor = paper = ground

    const px = density()
    const [w, h] = [Math.round(pic.w * px), Math.round(pic.h * px)]
    const seen: Slot[] = []
    const beside: Slot[] = []
    const fresh: Slot[] = []
    for (const band of bands) {
      const was = band.near
      band.near = away(band) <= FAR * tall
      if (!band.near && !was) continue
      // A few on a frame, or they would all be mixed on the one that its first tile comes into sight on.
      turns.make(band.paints, (mix) => !!mix(spare))
      for (const s of band.slots) {
        const off = away(s)
        if (off > (coming(s) ? FAR : AHEAD) * tall) {
          s.tile.rest(off > FAR * tall)
          continue
        }
        ;(off ? beside : seen).push(s)
        if (s.tile.bare && (!off || (off < SOON * tall && coming(s)))) fresh.push(s)
      }
    }
    if (now - since > SETTLED) turns.make([...seen, ...beside], (s) => s.tile.ready(seed, w, h, near(s)))
    // Those that have nothing on them yet first, all that can be, and then the rest.
    let done = 0
    for (const s of fresh) {
      s.button.classList.remove('up')
      if (!s.tile.paint(t)) continue
      s.button.classList.add('up')
      done++
    }
    turns.paint(seen.map((s) => s.tile), t, done)
  }

  /* ------------------------------------------------------------------ finding the way */

  let pointer: number | null = null
  node.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') pointer = e.clientY
  })
  node.addEventListener('pointerleave', () => (pointer = null))
  const bandAt = (y: number): Band => bands.find((b) => y < b.y1) ?? bands[bands.length - 1]

  /** Where a step is on its way to, and till when, so that the next goes on from there. */
  let bound = 0
  let until = 0
  function step(dir: 1 | -1): void {
    const now = performance.now()
    const at = node.scrollTop
    const here = now < until ? bound : bands.indexOf(bandAt(at + 1))
    // From some way into a band the step back is to the top of it.
    const into = dir < 0 && now >= until && at > bands[here].y0 + TOP
    bound = Math.max(0, Math.min(bands.length - 1, here + (into ? 0 : dir)))
    until = now + 700
    node.scrollTo({ top: bound ? bands[bound].y0 : 0, behavior: calm.matches ? 'auto' : 'smooth' })
    // The keyboard goes with it, if it was on something in the sheet.
    if (document.activeElement !== node && node.contains(document.activeElement)) bands[bound].section.querySelector('button')?.focus({ preventScroll: true })
  }
  node.addEventListener('wheel', () => (until = 0), { passive: true })

  /** Whether it was left by the keyboard, which is then put back on what is come back from; and what of it is lit. */
  let handed = false
  let lit: HTMLElement | null = null
  let glow = 0

  return {
    frame,
    show(on, from = null) {
      if (on === shown && !from) return
      if (!on && shown) handed = document.activeElement !== node && node.contains(document.activeElement)
      shown = on
      node.classList.toggle('away', !on)
      node.inert = !on
      if (!on) return
      top = node.scrollTop
      const band = typeof from === 'string' ? bands.find((b) => b.realm === from) : null
      const slot = typeof from === 'string' ? null : every.find((s) => s.which === from)
      // Brought into view, if it is not where the sheet was left.
      if (band && (band.y1 < top + TOP * 2 || band.y0 > top + tall - TOP * 2)) node.scrollTop = band.y0
      if (slot && (slot.y0 < top + TOP || slot.y1 > top + tall)) node.scrollTop = (slot.y0 + slot.y1 - tall) / 2
      window.clearTimeout(glow)
      lit?.classList.remove('lit')
      lit = slot?.button ?? null
      lit?.classList.add('lit')
      glow = window.setTimeout(() => lit?.classList.remove('lit'), 1800)
      ;(handed ? slot?.button ?? band?.section.querySelector('button') ?? node : node).focus({ preventScroll: true })
      handed = false
    },
    plant(next) {
      if (next === seed) return
      seed = next
      dye()
    },
    scroll: () => node.scrollTop,
    world() {
      const from = node.scrollTop
      if (pointer !== null) return bandAt(from + pointer - node.getBoundingClientRect().top).realm
      const share = ({ y0, y1 }: Band) => (Math.min(y1, from + tall) - Math.max(y0, from)) / Math.min(y1 - y0, tall)
      return bands.reduce((a, b) => (share(b) > share(a) + 1e-3 ? b : a)).realm
    },
    step,
    size(scale) {
      const k = density(scale, wide, tall)
      return [Math.round(wide * k), Math.round(tall * k)]
    },
    async still(scale, t) {
      const k = density(scale, wide, tall)
      const canvas = el('canvas')
      const [w, h] = this.size(scale)
      canvas.width = w
      canvas.height = h
      const g = canvas.getContext('2d')!
      g.scale(k, k)
      // Where everything is, all at once: it may be scrolled on while the pictures are painted.
      const from = node.getBoundingClientRect()
      const at = (e: Element) => {
        const r = e.getBoundingClientRect()
        return { x: r.left - from.left, y: r.top - from.top, w: r.width, h: r.height }
      }
      /** Words as the page has them, but that one too long for its place is drawn in there whole. */
      const words = (e: Element) => {
        const { font, letterSpacing, textTransform, color, opacity, textAlign } = getComputedStyle(e)
        const { x, y, w: across, h: down } = at(e)
        const text = textTransform === 'uppercase' ? e.textContent!.toUpperCase() : e.textContent!
        return () => {
          g.font = font
          g.letterSpacing = letterSpacing === 'normal' ? '0px' : letterSpacing
          g.fillStyle = color
          g.globalAlpha = Number(opacity)
          g.textBaseline = 'middle'
          g.textAlign = textAlign === 'center' ? 'center' : 'left'
          g.fillText(text, textAlign === 'center' ? x + across / 2 : x, y + down / 2 + 1, across + 1)
          g.globalAlpha = 1
        }
      }
      /** As many of the parts of a line as there is room for on it: the rest have gone to the next. */
      const line = (e: Element) => [...e.querySelectorAll('b, span')].filter((part) => at(part).y < at(e).y + at(e).h - 4).map(words)
      const inSight = (e: Element) => {
        const { y, h: down } = at(e)
        return y + down > 0 && y < tall
      }
      const sheet = bands.filter((b) => inSight(b.section)).map((b) => {
        const name = b.section.querySelector('h2')!
        return {
          paper: getComputedStyle(b.section).backgroundColor,
          box: at(b.section),
          name: at(name),
          called: line(name),
          tiles: b.slots.filter((s) => inSight(s.button)).map((s) => ({
            box: at(s.tile.canvas),
            called: words(s.button.querySelector('span')!),
            picture: s.tile.still(seed, Math.round(pic.w * k), Math.round(pic.h * k), t),
          })),
        }
      })
      const first = inSight(head) ? { paper: getComputedStyle(head).backgroundColor, box: at(head), called: line(head) } : null
      const fill = (paper: string, { x, y, w: across, h: down }: ReturnType<typeof at>) => {
        g.fillStyle = paper
        g.fillRect(x, y - 0.5, across, down + 1)
      }
      if (first) {
        fill(first.paper, first.box)
        for (const say of first.called) say()
      }
      for (const band of sheet) {
        fill(band.paper, { ...band.box, w: wide })
        for (const { box, called, picture } of band.tiles) {
          const drawn = await picture
          if (drawn) {
            g.save()
            g.beginPath()
            g.roundRect(box.x, box.y, box.w, box.h, 8)
            g.clip()
            g.drawImage(drawn, box.x, box.y, box.w, box.h)
            g.restore()
          }
          called()
        }
        fill(band.paper, band.name)
        for (const say of band.called) say()
      }
      return canvas
    },
    destroy() {
      window.clearTimeout(glow)
      sized.disconnect()
      for (const s of every) s.tile.rest(true)
      node.remove()
    },
  }
}
