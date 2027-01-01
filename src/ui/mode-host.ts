import '../analytics'
import { modeFromPath } from './mode-path'
import { clientNavigation, createShell, type Shell, type ShellMode } from './shell'

/**
 * One document for every mode on the switch, and Theater, which is reached from Shows. Each page still has its own address
 * and its own entry, so a deep link loads that mode directly. A tab click does
 * not. The chrome is built once; the mode that is leaving stops its clock,
 * its keys and its canvas; the one that is arriving fills the same card
 * and the same stage. The back button is a switch too, except when the
 * path did not change — that is a step inside the mode, and the mode's own
 * listener reads it.
 */

export type ModeMount = (shell: Shell) => () => void

const TITLE: Record<ShellMode, string> = {
  machine: 'contraptions',
  explorations: 'contraptions · explorations',
  shows: 'contraptions · shows',
  builder: 'contraptions · builder',
  playground: 'contraptions · playground',
  multiverse: 'multiverse',
  theater: 'contraptions · theater',
}

/** The tab's icon, which goes with its title: `/icons/<mode>.svg`, and the same name at each size for the rest. */
function setIcon(mode: ShellMode): void {
  for (const link of document.querySelectorAll('link[href^="/icons/"]')) {
    link.setAttribute('href', link.getAttribute('href')!.replace(/^\/icons\/[a-z]+/, `/icons/${mode}`))
  }
}

const mounts = new Map<ShellMode, ModeMount>()
let shell: Shell | null = null
let stop: (() => void) | null = null
/** The mode a click or the back button is bringing in. A second click for it is ignored. */
let target: ShellMode | null = null
let generation = 0
/** A switch that has not landed. The next click replaces that history entry instead of stacking a blank. */
let pending = false

async function loadMount(mode: ShellMode): Promise<ModeMount> {
  const have = mounts.get(mode)
  if (have) return have
  switch (mode) {
    case 'machine':
      await import('../../apps/rube/src/main')
      break
    case 'explorations':
      await import('../main')
      break
    case 'shows':
      await import('../../apps/rube/src/shows/main')
      break
    case 'playground':
      await import('../../apps/rube/src/playground/main')
      break
    case 'multiverse':
      await import('../../apps/rube/src/multiverse/main')
      break
    case 'theater':
      await import('../../apps/rube/src/shows/theater')
      break
    default:
      throw new Error(`No client mode for ${mode}`)
  }
  const mount = mounts.get(mode)
  if (!mount) throw new Error(`${mode} did not register`)
  return mount
}

function clearStage(): void {
  const stage = document.getElementById('stage')
  if (!stage) return
  stage.replaceChildren()
}

async function activate(mode: ShellMode): Promise<void> {
  const token = ++generation
  target = mode
  if (shell) {
    shell.setMode(mode)
    document.title = TITLE[mode]
    setIcon(mode)
  }
  let mount: ModeMount
  try {
    mount = await loadMount(mode)
  } catch (err) {
    console.error(err)
    // The address and the lit tab already say the new mode, and the old one is still on the stage; a second click
    // would be ignored as the mode on its way. A reload lands on the address as its own page. The browser keeps a
    // module that would not fetch as failed for the life of this one, and after a deploy the old chunk is gone.
    if (token === generation) location.reload()
    return
  }
  // A newer click or a back step won while this one was loading.
  if (token !== generation || !shell) return
  try {
    stop?.()
  } finally {
    stop = null
  }
  // And again: a mode that has a title of its own (a show's name) may have said it once more as it stopped.
  document.title = TITLE[mode]
  // A press inside the old mode's player (Theater's door, its Next) is about to lose its button. The keyboard goes to
  // the lit tab of the mode switch, which stays, and not to the top of the page.
  const focusWasHere = shell.root.contains(document.activeElement)
  shell.clear()
  clearStage()
  target = mode
  pending = false
  stop = mount(shell)
  if (focusWasHere && !shell.hidden()) document.querySelector<HTMLElement>('.mode-tab[aria-current="page"]')?.focus()
}

function onPop(): void {
  const mode = modeFromPath(location.pathname)
  // Same path: a catalog step or a seed, handled by the mode that is on it.
  if (!mode || mode === target) return
  pending = false
  void activate(mode)
}

/**
 * The page's entry calls this with its mount. The first call builds the
 * chrome and runs that mode. A later call, from a tab fetched without a
 * new document, only keeps the mount for the switch that asked for it.
 */
export function registerMode(mode: ShellMode, mount: ModeMount): void {
  mounts.set(mode, mount)
  if (shell) return
  const panel = document.getElementById('panel')
  if (!panel) return
  shell = createShell(panel, mode)
  clientNavigation((next, href) => {
    if (next === target) return
    const url = new URL(href, location.origin)
    const nextUrl = `${url.pathname}${url.search}${url.hash}`
    const here = `${location.pathname}${location.search}${location.hash}`
    if (nextUrl !== here) {
      if (pending) history.replaceState({ mode: next }, '', nextUrl)
      else history.pushState({ mode: next }, '', nextUrl)
      pending = true
    }
    void activate(next)
  })
  target = mode
  document.title = TITLE[mode]
  stop = mount(shell)
  window.addEventListener('popstate', onPop)
}
