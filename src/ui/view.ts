/**
 * View state: how the piece is being watched, as opposed to what it is.
 * Nothing here feeds the composition, so changing any of it must never trigger
 * a rebuild — and none of it belongs in the URL, which identifies the piece
 * alone. The two dials worth keeping between visits (speed, export scale)
 * persist locally instead.
 */
export interface ViewState {
  paused: boolean
  /** Playback rate. 1 is real time. Fractional is fine; the clock is continuous. */
  speed: number
  /** Supersampling factor for PNG export. */
  exportScale: number
  /** Faint cell outlines, for judging layouts and span placement. */
  grid: boolean
}

/** The transport's stops, in every mode that has one: Machine, Explorations, the Playground and Shows. */
export const SPEEDS = [0.25, 0.5, 1, 1.25, 1.5, 2, 4]
/** Quarters and halves as fractions, the rest as a rate: ¼, ½, 1×, 1.25×, 1.5×, 2×, 4×. */
export const speedLabel = (v: number): string => (v === 0.25 ? '¼' : v === 0.5 ? '½' : `${v}×`)
export const EXPORT_SCALES = [1, 2, 4]

/** A time as every player prints it: 1:04. */
export function clockText(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** The same for a time in something `whole` seconds long: in tenths, where that is over in a few seconds. */
export const timeText = (seconds: number, whole: number): string => (whole < 10 ? seconds.toFixed(1) : clockText(seconds))

export const defaultView: ViewState = { paused: false, speed: 1, exportScale: 2, grid: false }

const STORE = 'contraptions:view'

/** Paused and grid always start off; a page load should play, unadorned. */
export function loadView(): ViewState {
  try {
    const raw = localStorage.getItem(STORE)
    if (!raw) return { ...defaultView }
    const saved = JSON.parse(raw) as Partial<ViewState>
    return {
      ...defaultView,
      speed: SPEEDS.includes(saved.speed as number) ? (saved.speed as number) : defaultView.speed,
      exportScale: EXPORT_SCALES.includes(saved.exportScale as number)
        ? (saved.exportScale as number)
        : defaultView.exportScale,
    }
  } catch {
    return { ...defaultView }
  }
}

export function saveView(view: ViewState): void {
  try {
    localStorage.setItem(STORE, JSON.stringify({ speed: view.speed, exportScale: view.exportScale }))
  } catch {
    // Private mode or a full quota: the dials simply reset next visit.
  }
}
