import { downloadBlob } from '../../../../src/core/capture'
import { framed, whole } from '../../../../src/core/room'
import { randomSeed } from '../../../../src/core/seed'
import { createListbox } from '../../../../src/ui/listbox'
import { act, acts, createPlayer, crumb, mark, remark, said, seedRow, setting, speeds, toggle } from '../../../../src/ui/player'
import { ICON, el, setOn } from '../../../../src/ui/shell'
import { Atlas, EVERY, H, W, type RealmId } from '../multiverse/atlas'
import { HOME, createPlane } from '../multiverse/plane'
import { createPortraits } from '../multiverse/portraits'
import { CALLED, REALMS } from '../multiverse/realms'
import { Stage } from '../multiverse/stage'
import type { Ground } from './main'

/**
 * The Playground's other side: the plane of Blue Ball Multiverse (`../multiverse/plane.ts`), whole and with its own
 * hands and keys, in the Playground's player. What is its page's own stays there: the opening, the music, and the worlds
 * it counts you as having seen.
 *
 * The title is the world in the middle of the view, or the one the ball is in, and the way to another: they are picked
 * by their pictures, and flown to. What is here and not on the page is what a playground is for. One world can be had
 * alone, every universe of the plane being one of its own, to see all that it has; it can be slowed down; a seed can be
 * typed; and the view can be saved.
 *
 *   ?view=multiverse&seed=<seed>&at=<x>,<y>,<k>&realm=<id>      as the page has them
 */

const isRealm = (id: string | null): id is RealmId => EVERY.some((e) => e === id)
/** Seconds for which the player says what can be done here, before it says where you are. */
const GREETING = 6.5
/** And milliseconds that a picture waits, at the most, for the last of what is in it to be painted. */
const PATIENCE = 3000

export function multiverse({ shell, stage: root, swap }: Ground): () => void {
  let alive = true
  const params = new URLSearchParams(location.search)
  const realm = params.get('realm')
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const touch = matchMedia('(pointer: coarse)').matches

  const canvas = el('canvas', { class: 'plane', role: 'img', 'aria-label': 'An endless wall of small painted universes, with blue balls travelling through them' })
  root.append(canvas)
  /** Whether a list was open as a press began: then putting it away is all that the press does. */
  let listed = false
  const onPress = () => (listed = !!document.querySelector('.lb-trigger[aria-expanded="true"]'))
  window.addEventListener('pointerdown', onPress, true)
  /** While a picture is being taken of the plane, which is of all of it. */
  let saving = false
  const plane = createPlane(new Stage(canvas, new Atlas(params.get('seed') || randomSeed(), isRealm(realm) ? realm : null)), calm, {
    // The card stands over the right of the canvas, and what is looked at is in the middle of the rest.
    seen: () => (saving ? whole : framed)(canvas.clientWidth, canvas.clientHeight),
    tapped: () => listed,
    changed: sync,
  })
  /** The world being flown to: the player says it at once, and not every one passed over on the way. */
  let bound: RealmId | null = null
  const under = (): RealmId => bound ?? plane.atlas.realm(...plane.here())

  /** Far enough off to see one world's universes side by side: three of them across, or as on a phone at home, two. */
  const beside = () => Math.max(plane.fitOf(3), plane.fitHome())

  /** Another plane. */
  function another(seed = randomSeed()): void {
    plane.another(seed)
    if (plane.atlas.pin) plane.look({ x: W * 1.5, y: H * 1.5, k: beside() })
    bound = null
    sync()
  }
  /** Every universe of one world; or (null) that world among all the others again. */
  function only(id: RealmId | null): void {
    const was = under()
    let [i, j] = plane.here()
    plane.open(plane.atlas.seed, id)
    if (!id) [i, j] = plane.nearest(was) ?? [i, j]
    plane.look({ x: (i + 0.5) * W, y: (j + 0.5) * H, k: beside() })
    bound = null
    sync()
  }
  function pick(id: RealmId): void {
    if (plane.atlas.pin) return only(id)
    plane.visit(id)
    bound = id
  }
  const step = (d: 1 | -1) => pick(EVERY[(EVERY.indexOf(under()) + d + EVERY.length) % EVERY.length])
  function home(): void {
    if (plane.atlas.pin) plane.fly(W * 1.5, H * 1.5, beside())
    else plane.home()
    bound = null
  }

  /* ------------------------------------------------------------------ the player */

  const ui = createPlayer(shell, { key: 'space', play: plane.pause })
  ui.over.append(swap)

  const portraits = createPortraits(plane)
  const worlds = createListbox({
    label: 'World',
    value: under(),
    cols: 6,
    items: portraits.each.map(({ id, picture }) => ({ value: id, label: CALLED[id], note: REALMS[id].school, picture })),
    onChange: (id) => isRealm(id) && pick(id),
  })
  ui.title.append(worlds.node)
  ui.steps.append(mark(ICON.previous, 'The world before', () => step(-1), '['), mark(ICON.next, 'The world after', () => step(1), ']'))

  const rideBtn = mark(ICON.ride, 'Ride a ball', plane.rideNearest, 'R')
  ui.left.append(
    rideBtn,
    mark(ICON.home, 'Home', home, 'H'),
    mark(ICON.further, 'Further off', () => plane.nearer(1 / 1.4), '−'),
    mark(ICON.nearer, 'Nearer', () => plane.nearer(1.4), '+'),
  )
  ui.right.append(mark(ICON.reroll, 'Another multiverse', () => another(), 'N'))

  const seedLine = seedRow(() => plane.atlas.seed, another, 'Copy a link to this view')
  const alone = toggle('Only this world', (on) => only(on ? under() : null))
  const speedChips = speeds((v) => {
    plane.speed = v
    sync()
  })
  const dims = el('span')
  /** When a picture was asked for, if it has not been taken; and whether one is being made into a file. */
  let asked: number | null = null
  let filing = false
  const saveBtn = act('Picture', 'This view as a PNG', () => {
    asked = performance.now()
    saveBtn.disabled = true
  })
  /** The whole canvas, centred, once everything on it is painted, or as it is if that is too long coming. The view is put back by the same frame. */
  function take(from: number): void {
    const { stage } = plane
    const { exact } = stage
    saving = true
    plane.draw()
    if (!stage.rough || performance.now() - from > PATIENCE) {
      // Every machine where it is at this instant, and not where it was when its plate was last painted.
      stage.exact = true
      plane.draw()
      asked = null
      filing = true
      canvas.toBlob((blob) => {
        filing = saveBtn.disabled = false
        if (!blob) return
        downloadBlob(blob, `contraptions-multiverse-${stage.atlas.seed}.png`)
        said(saveBtn, 'Saved')
      }, 'image/png')
    }
    stage.exact = exact
    saving = false
  }
  ui.settings.append(
    seedLine.node,
    setting('Only this world', alone.node),
    setting('Speed', speedChips.node),
    setting('Save', acts(saveBtn), dims),
  )

  // The way back from one world alone, on the stage itself: a link may open there, with the card away.
  const wayBack = crumb(root, () => only(null))

  function sync(): void {
    wayBack.say(plane.atlas.pin ? 'Multiverse' : null)
    seedLine.sync()
    ui.show(plane.paused ? 'play' : 'pause')
    remark(rideBtn, ICON.ride, plane.rider ? 'Let go' : 'Ride a ball', 'R')
    setOn(rideBtn, !!plane.rider)
    alone.set(!!plane.atlas.pin)
    speedChips.set(plane.speed)
  }

  const greeting = plane.clock + GREETING
  let told = ''
  /** Where you are: the world, and which of its universes, or the machine the ball is in while it is in one. */
  function tell(): void {
    if (!plane.going) bound = null
    const id = under()
    const line = plane.clock < greeting && !plane.rider && !bound
      ? `${touch ? 'Tap' : 'Click'} a ball to ride it`
      : bound ? REALMS[bound].school : plane.machine() ?? plane.stage.make(...plane.here()).name
    if (told !== (told = `${id}|${line}`)) {
      worlds.set(id)
      ui.say(CALLED[id], line)
    }
    const size = `${canvas.width} × ${canvas.height}`
    if (dims.textContent !== size) dims.textContent = size
  }

  let written = 0
  function address(now: number): void {
    if (now - written < 700 || plane.dive) return
    written = now
    const { cam, atlas } = plane
    const q = new URLSearchParams({ view: 'multiverse', seed: atlas.seed, at: `${cam.x.toFixed(1)},${cam.y.toFixed(1)},${Math.round(cam.k)}` })
    if (atlas.pin) q.set('realm', atlas.pin)
    const next = `?${q.toString().replaceAll('%2C', ',')}`
    if (location.search !== next) history.replaceState(history.state, '', next)
  }

  /* ------------------------------------------------------------------ keys */

  const KEYS: Record<string, () => void> = {
    ...plane.commands,
    n: () => another(),
    h: home,
    // As the whole map is on the other side.
    o: plane.commands.z,
    '[': () => step(-1),
    ']': () => step(1),
    p: () => shell.toggle(),
    // The way back: off the ball, and then out of the one world.
    escape: () => (plane.rider ? plane.ride(null) : plane.atlas.pin ? only(null) : undefined),
  }
  /** What a held key goes on doing: the rest are one press. */
  const HELD = new Set(['=', '+', '-', '[', ']'])
  const onKey = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const t = e.target
    if (t instanceof HTMLInputElement || (t instanceof HTMLButtonElement && (e.key === ' ' || e.key === 'Enter'))) return
    if (plane.steer(e)) return
    const does = KEYS[e.key.toLowerCase()]
    if (!does) return
    e.preventDefault()
    if (!e.repeat || HELD.has(e.key)) does()
  }
  window.addEventListener('keydown', onKey)

  /* ------------------------------------------------------------------ go */

  const at = params.get('at')?.split(',').map(Number)
  if (at?.length === 3 && at.every(Number.isFinite)) plane.look({ x: at[0], y: at[1], k: plane.within(at[2]) })
  else if (plane.atlas.pin) plane.look({ x: W * 1.5, y: H * 1.5, k: beside() })
  else plane.look({ ...HOME, k: plane.fitHome() })

  document.title = 'multiverse · playground'
  sync()
  let last = performance.now()
  /** Set by whoever is taking stills: the clock is theirs. */
  let held = false
  /** A plane like this one but with all the worlds, and that nobody sees: where the pictures come from while there is one alone. */
  let spare: Stage | null = null
  function shelve(): void {
    const { pin, seed } = plane.atlas
    if (spare && (!pin || spare.atlas.seed !== seed)) {
      spare.close()
      spare = null
    }
    if (!pin) return portraits.paint()
    if (!portraits.each[0].picture.clientWidth) return
    spare ??= new Stage(el('canvas'), new Atlas(seed))
    spare.draw({ ...HOME, k: 10 }, plane.t, plane.clock, null, null)
    portraits.paint(spare)
  }
  function frame(dt: number): void {
    plane.step(dt)
    if (asked !== null) take(asked)
    plane.draw()
    shelve()
    tell()
  }
  function tick(now: number): void {
    if (!alive) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    // A picture is only made into a file while the browser has nothing else to do, so the plane holds still for it.
    if (!held && !filing) {
      frame(dt)
      address(now)
    }
    requestAnimationFrame(tick)
  }
  // The first of it now, and not on the next frame: until then the canvas is black.
  frame(0)
  requestAnimationFrame(tick)

  // Dev handle for scripted capture, as the page's.
  if (import.meta.env.DEV) {
    ;(window as unknown as Record<string, unknown>).rube = {
      plane,
      only,
      pick,
      another,
      togglePanel: () => shell.toggle(),
      hold: (on: boolean) => (plane.stage.exact = held = on),
      step: frame,
    }
  }

  return () => {
    alive = false
    window.removeEventListener('pointerdown', onPress, true)
    window.removeEventListener('keydown', onKey)
    ui.destroy()
    wayBack.node.remove()
    spare?.close()
    plane.close()
    canvas.remove()
    if (import.meta.env.DEV) delete (window as unknown as Record<string, unknown>).rube
  }
}
