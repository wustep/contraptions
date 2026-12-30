import { webmMime } from '../core/capture'
import { FPS, LOOP_EXPORT_MAX_SECONDS } from '../core/constants'
import { layouts } from '../core/layouts'
import { themes } from '../core/themes'
import {
  MODES,
  catalogFor,
  clampRes,
  modeInfo,
  tagsFor,
  type Composition,
  type Mode,
  type Options,
} from '../core/composition'
import { createListbox } from './listbox'
import { act, acts, chips, createPlayer, guardWheel, mark, said, seedRow, setting, speeds } from './player'
import { ICON, credit, el, setOn, type Shell } from './shell'
import { EXPORT_SCALES, timeText, type ViewState } from './view'

/**
 * Explorations' player. The title is the kind of piece, and the way to another kind; under it the theme it is painted in
 * and how it is laid out. In the row, the sheet of every machine and the cells' outlines, then another seed, and
 * another of everything. The dials the piece is composed by are its settings, with the seed, the speed and Save.
 */

export interface PanelHandlers {
  onChange(patch: Partial<Options>): void
  onView(patch: Partial<ViewState>): void
  onReroll(): void
  /** Roll the whole configuration — mode, theme, layout, dials, and the seed. */
  onRollAll(): void
  onSave(): void
  /** Encode one loop as WebM. Progress stays on the clock, never the URL. */
  onSaveLoop(): void | Promise<void>
  onScrub(u: number): void
  /** Nudge the clock a single frame. */
  onStep(dir: number): void
  /** Jump a beat — an eighth of the loop, snapped to the beat grid. */
  onBeat(dir: number): void
  /** Pixel edge of a PNG exported at `scale`, for the export readout. */
  exportSize(scale: number): number
}

export interface Panel {
  sync(comp: Composition, view: ViewState): void
  setProgress(u: number): void
  /** Drop the window listeners. The shell that was handed in stays. */
  destroy(): void
}

/** Mini diagrams for the layout picker, one rect list per layout name. */
const LAYOUT_GLYPHS: Record<string, [number, number, number, number][]> = {
  grid: [[3, 3, 8, 8], [13, 3, 8, 8], [3, 13, 8, 8], [13, 13, 8, 8]],
  bricks: [[3, 3, 10, 5], [15, 3, 6, 5], [3, 10, 5, 5], [10, 10, 11, 5], [3, 17, 10, 4], [15, 17, 6, 4]],
  // Both mixed layouts hold two cell sizes and no more, so the glyphs show two.
  quads: [[3, 3, 9, 9], [13, 3, 9, 9], [3, 13, 9, 9], [13, 13, 4, 4], [18, 13, 4, 4], [13, 18, 4, 4], [18, 18, 4, 4]],
  bands: [[3, 3, 5, 18], [9.5, 3, 2, 18], [12.5, 3, 2, 18], [15.5, 3, 5, 18]],
}

function layoutGlyph(name: string): SVGSVGElement | undefined {
  const rects = LAYOUT_GLYPHS[name]
  if (!rects) return undefined
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  svg.classList.add('lb-glyph')
  for (const [x, y, w, h] of rects) {
    const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
    r.setAttribute('x', String(x))
    r.setAttribute('y', String(y))
    r.setAttribute('width', String(w))
    r.setAttribute('height', String(h))
    svg.append(r)
  }
  return svg
}

export function createPanel(
  shell: Shell,
  initial: Options,
  initialView: ViewState,
  handlers: PanelHandlers,
): Panel {
  let lastView = initialView
  let lastComp: Composition | null = null
  const options = (): Options => lastComp?.options ?? initial

  const ui = createPlayer(shell, {
    key: 'K',
    clock: 'Loop position',
    play: () => handlers.onView({ paused: !lastView.paused }),
    seek: (u) => handlers.onScrub(u),
  })

  const modeBox = createListbox({
    items: MODES.map((m) => ({ value: m.name, label: m.label, note: m.note })),
    value: initial.mode,
    label: 'Mode',
    onChange: (v) => handlers.onChange({ mode: v as Mode, solo: null, tag: null }),
  })
  ui.title.append(modeBox.node)

  const catalog = mark(ICON.catalog, 'Every machine', () => handlers.onChange({ catalog: !options().catalog }))
  const grid = mark(ICON.grid, 'Outline the cells', () => handlers.onView({ grid: !lastView.grid }), 'G')
  ui.left.append(catalog, grid)
  ui.right.append(
    mark(ICON.everything, 'Another of everything: the mode, the theme, the layout and every dial', () => handlers.onRollAll(), '⇧space'),
    mark(ICON.reroll, 'A new seed, a new piece', () => handlers.onReroll(), 'space'),
  )

  const slider = (
    labelText: string,
    min: number,
    max: number,
    step: number,
    value: number,
    fmt: (v: number) => string,
    apply: (v: number) => void,
    hint = '',
    /** When set, `input` waits this many ms (or the `change` event) before applying. */
    debounceMs?: number,
  ) => {
    const readout = el('output', {}, [fmt(value)])
    const input = el('input', {
      type: 'range',
      min: String(min),
      max: String(max),
      step: String(step),
      value: String(value),
      'aria-label': labelText,
    })
    const fill = () => input.style.setProperty('--p', `${((Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min))) * 100}%`)
    let debounce = 0
    let lastSent = value
    const commit = () => {
      window.clearTimeout(debounce)
      debounce = 0
      const v = Number(input.value)
      if (v === lastSent) return
      lastSent = v
      apply(v)
    }
    input.addEventListener('input', () => {
      readout.textContent = fmt(Number(input.value))
      fill()
      if (debounceMs == null) {
        apply(Number(input.value))
        return
      }
      window.clearTimeout(debounce)
      debounce = window.setTimeout(commit, debounceMs)
    })
    if (debounceMs != null) input.addEventListener('change', commit)
    guardWheel(input)
    const node = setting(labelText, el('div', { class: 'dial' }, [input, readout]))
    if (hint) node.title = hint
    fill()
    return {
      node,
      set(v: number) {
        input.value = String(v)
        readout.textContent = fmt(v)
        lastSent = v
        fill()
      },
      /** Retune the stops. Call `set` after: the input clamps its own value. */
      setRange(lo: number, hi: number) {
        input.min = String(lo)
        input.max = String(hi)
      },
      /** The dial is named by what it is called on screen, so a voice saying the word it reads reaches it. */
      rename(name: string, title: string) {
        node.firstElementChild!.textContent = name
        input.setAttribute('aria-label', name)
        node.title = title
      },
    }
  }

  const seed = seedRow(() => options().seed, (next) => handlers.onChange({ seed: next }), 'Copy a link to this exact composition')

  // What it is composed by.
  const themeBox = createListbox({
    items: themes.map((t) => ({
      value: t.name,
      label: t.label,
      swatches: { colors: t.colors, bg: t.bg, ink: t.ink },
    })),
    value: initial.theme,
    label: 'Theme',
    onChange: (v) => handlers.onChange({ theme: v }),
  })
  const layoutBox = createListbox({
    items: layouts.map((l) => ({ value: l.name, label: l.label, glyph: layoutGlyph(l.name) })),
    value: initial.layout,
    label: 'Layout',
    onChange: (v) => handlers.onChange({ layout: v }),
  })
  // res / spans / chains recarve the piece (placement, ports DFS, tracks).
  // Commit on release, or ~80ms after the last input so a drag still previews
  // without rebuilding on every pointermove. Stroke is draw-time; keep it live.
  const rebuildWait = 80
  const resRange = modeInfo(initial.mode).res
  const res = slider('Resolution', resRange.min, resRange.max, 1, clampRes(initial.mode, initial.res), String,
    (v) => handlers.onChange({ res: v }), 'Cells across the piece', rebuildWait)
  const stroke = slider('Stroke', 0.4, 2.4, 0.05, initial.stroke, (v) => v.toFixed(2), (v) => handlers.onChange({ stroke: v }),
    'Multiplier on the ink weight')
  const spans = slider('Multi-cell', 0, 3, 0.05, initial.spans, (v) => v.toFixed(2), (v) => handlers.onChange({ spans: v }), '', rebuildWait)
  const chains = slider('Wired chains', 0, 3, 0.05, initial.chains, (v) => v.toFixed(2), (v) => handlers.onChange({ chains: v }), '', rebuildWait)
  const layoutRow = setting('Layout', layoutBox.node)

  // Which machines it is made from.
  const tagItems = (mode: Mode) => [
    { value: '', label: 'Any' },
    ...tagsFor(mode).map((t) => ({ value: t, label: t })),
  ]
  const soloItems = (mode: Mode) => [
    { value: '', label: 'All of them' },
    ...catalogFor(mode).map((c) => ({ value: c.name, label: c.label ?? c.name })),
  ]
  const tagBox = createListbox({
    items: tagItems(initial.mode),
    value: initial.tag ?? '',
    label: 'Kind of machine',
    onChange: (v) => handlers.onChange({ tag: v || null, solo: null }),
  })
  const soloBox = createListbox({
    items: soloItems(initial.mode),
    value: initial.solo ?? '',
    label: 'One machine alone',
    onChange: (v) => handlers.onChange({ solo: v || null }),
  })
  const tagRow = setting('Kind', tagBox.node)
  const soloRow = setting('Machine', soloBox.node)

  const SPAN_COPY: Record<Mode, [string, string]> = {
    classic: ['Multi-cell', 'How eagerly machines larger than one cell are placed; past 1 they crowd in'],
    ports: ['Multi-cell', ''],
    tracks: ['Multi-cell', ''],
    cascade: ['Multi-cell', 'How eagerly strip, switchback and cradle sentences are placed'],
    workshop: ['Multi-cell', 'How eagerly the line, gantry, carousel and lineshaft are placed'],
    circus: ['Multi-cell', 'How eagerly the big looping acts are placed — cannon, ferris, big-top'],
  }
  const CHAIN_COPY: Record<Mode, [string, string]> = {
    classic: ['Wired chains', 'How much of the grid is wired into runs that fire in sequence; past 1 they take over'],
    ports: ['Wired chains', 'How many chains the solver grows'],
    tracks: ['Wired chains', ''],
    cascade: ['Stations', 'How much of the snake is machinery; the rest is plain rail'],
    workshop: ['Stations', 'How much of the line is machinery; the rest is belt'],
    circus: ['Drumroll', 'How much of the programme fires in sequence'],
  }

  /**
   * The resolution stops are the mode's: a cell has a legible range and the
   * composer builds inside it whatever the dial says, so the slider shows the
   * res the piece was actually built at.
   */
  const syncRes = (mode: Mode, value: number) => {
    const { min, max } = modeInfo(mode).res
    res.setRange(min, max)
    res.set(clampRes(mode, value))
    res.node.title = `Cells across the piece — ${min} to ${max} in this mode`
  }

  /**
   * Hide what the current mode ignores, and retitle the dials that stay so
   * they name what this composer actually does. Catalog rebuilds the piece
   * as a labelled sheet: resolution, layout, spans, chains, tag and solo
   * are ignored, so they leave with the empty slot. Stroke still paints.
   */
  const showFor = (mode: Mode, catalogOn = false) => {
    const { dials } = modeInfo(mode)
    const compose = !catalogOn
    layoutRow.hidden = !compose || !dials.layout
    spans.node.hidden = !compose || !dials.spans
    chains.node.hidden = !compose || !dials.chains
    res.node.hidden = !compose
    tagRow.hidden = soloRow.hidden = !compose || !dials.pool
    spans.rename(...SPAN_COPY[mode])
    chains.rename(...CHAIN_COPY[mode])
  }

  const speedChips = speeds((v) => handlers.onView({ speed: v }))

  // Saving: the frame, and one loop of it.
  const dims = el('span')
  const scaleChips = chips('Size', EXPORT_SCALES, (v) => `${v}×`, (v) => handlers.onView({ exportScale: v }))
  const save = act('Picture', 'This frame as a PNG', () => {
    handlers.onSave()
    said(save, 'Saved')
  })
  const canWebm = webmMime() !== null
  const saveLoop = act('Loop', '', () => {
    void (async () => {
      saveLoop.disabled = save.disabled = true
      saveLoop.textContent = 'Saving…'
      let done = 'Saved'
      try {
        await handlers.onSaveLoop()
      } catch (err) {
        console.error(err)
        done = 'Failed'
      }
      saveLoop.disabled = save.disabled = false
      saveLoop.textContent = 'Loop'
      said(saveLoop, done)
    })()
  })
  saveLoop.disabled = !canWebm

  ui.settings.append(
    seed.node,
    setting('Theme', themeBox.node),
    layoutRow, res.node, stroke.node, spans.node, chains.node, tagRow, soloRow,
    setting('Speed', speedChips.node),
    setting('Size', scaleChips.node, dims),
    setting('Save', acts(save, saveLoop)),
  )
  ui.foot.prepend(el('p', {}, [credit()]))

  return {
    sync(comp, view) {
      lastComp = comp
      lastView = view
      const { options: o } = comp
      const mode = modeInfo(o.mode)
      seed.sync()
      modeBox.set(o.mode)
      showFor(o.mode, o.catalog)
      const theme = themes.find((t) => t.name === o.theme)?.label ?? o.theme
      const alone = o.solo && mode.dials.pool ? catalogFor(o.mode).find((c) => c.name === o.solo) : undefined
      const layout = mode.dials.layout ? layouts.find((l) => l.name === o.layout)?.label : undefined
      ui.say(mode.label, [theme, o.catalog ? 'every machine' : alone ? alone.label ?? alone.name : layout].filter(Boolean).join(' · '))
      themeBox.set(o.theme)
      layoutBox.set(o.layout)
      tagBox.setItems(tagItems(o.mode), o.tag ?? '')
      soloBox.setItems(soloItems(o.mode), o.solo ?? '')
      syncRes(o.mode, o.res)
      stroke.set(o.stroke)
      spans.set(o.spans)
      chains.set(o.chains)
      setOn(catalog, o.catalog)
      setOn(grid, view.grid)
      ui.show(view.paused ? 'play' : 'pause')
      speedChips.set(view.speed)
      scaleChips.set(view.exportScale)
      const edge = handlers.exportSize(view.exportScale)
      dims.textContent = `${edge} × ${edge}`
      saveLoop.title = canWebm
        ? `WebM of one ${Math.min(comp.loop / FPS, LOOP_EXPORT_MAX_SECONDS).toFixed(1)}s loop, at the size it is on the screen`
        : 'WebM export needs a browser that can record the canvas.'
      // Last: a res carried in from another mode, or from a link, is pulled
      // into range and written back so the URL agrees with the piece. clampRes
      // is idempotent, so the rebuild this asks for settles on the next sync.
      const inRange = clampRes(comp.options.mode, comp.options.res)
      if (inRange !== comp.options.res) handlers.onChange({ res: inRange })
    },
    setProgress(u) {
      if (!lastComp) return
      const whole = lastComp.loop / FPS
      ui.at(u, timeText(u * whole, whole), timeText(whole, whole))
    },
    destroy: ui.destroy,
  }
}
