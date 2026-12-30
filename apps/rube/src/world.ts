import type { Theme } from '../../../src/core/themes'
import type { Piece, Taste } from './parts'

/**
 * What a world is, and how one is found: by its name, by a piece of it, by
 * its turn in the loop. The four of the loop are not in here but in
 * `worlds.ts`, with every piece they have. Whoever goes round the loop, or
 * asks for one of them, imports that; whoever brings worlds of its own, as
 * the Playground does and most of the Shows, need not fetch them.
 */
export type Backdrop = 'plain' | 'dots' | 'rules' | 'stars' | 'waves' | 'sprigs' | 'grid' | 'flakes'

export interface World {
  name: string
  label: string
  /** One line about the place. */
  note: string
  /** The palettes this world is painted in. A visit picks one; the next visit picks another. */
  themes: Theme[]
  /** What the paper behind the pieces looks like here. Picked per visit; repeats weight the pick. */
  backdrops: Backdrop[]
  /** Every piece the planner may draw from here — its rail and the portal included. */
  pieces: Piece<any>[]
  /** What a visit may favour. The names are the pieces'; the extras steer their variants. */
  tastes: Record<string, Taste['weights']>
  /** Whether a visit opens on two or three cells of rail out of the entry portal, a breath before the first beat. */
  leadIn?: boolean
  /**
   * Set on a world made in the Builder: the names of the pieces it brought
   * with it, as against the rail and the cast it borrows from the stock
   * worlds. The catalog shows a build by these.
   */
  own?: string[]
  /**
   * Set on a world the Playground stages: one waiting to be let into the
   * loop, or a stock world's name over the pieces waiting to join it. Like a
   * build it stands beside the loop and is shown by its `own`; this is what
   * the sheet says of it: how many of a stock world's waiting pieces are new
   * and how many came back, or that a world is not in the loop yet.
   */
  staged?: string
}

/** The loop, in order: empty until `worlds.ts` is in. */
export const WORLDS: World[] = []

/** The world the show is in at universe `index`. */
export function worldAt(index: number): World {
  if (!WORLDS.length) throw new Error('No world is in the loop: whoever goes round it imports `worlds.ts`')
  return WORLDS[((index % WORLDS.length) + WORLDS.length) % WORLDS.length]
}

/** The world after `world` in the loop. */
export const nextWorld = (world: World): World => WORLDS[(WORLDS.indexOf(world) + 1) % WORLDS.length]

/**
 * The builds: worlds made in the Builder and registered at runtime, from
 * the browser's own store and from `apps/rube/builds/`. They stand beside
 * the loop and never in it — the loop is the four stock worlds in their
 * fixed order, so a seed is the same show for everyone — and the show
 * visits one only when it is pinned there (`?world=<name>`), or for a solo
 * of one of its pieces.
 */
const builds: World[] = []

/** Register a built world, in place of any other of its name. A stock world's name is refused. */
export function registerWorld(world: World): boolean {
  if (WORLDS.some((w) => w.name === world.name)) return false
  unregisterWorld(world.name)
  builds.push(world)
  return true
}

export function unregisterWorld(name: string): void {
  const i = builds.findIndex((w) => w.name === name)
  if (i >= 0) builds.splice(i, 1)
}

export const builtWorlds = (): readonly World[] => builds

export const worldByName = (name: string): World | null => WORLDS.find((w) => w.name === name) ?? builds.find((w) => w.name === name) ?? null

/**
 * The world a piece belongs to: the first whose vocabulary has it, the
 * stock worlds before the builds, and a build by the pieces it brought
 * rather than the ones it borrows. Rail and the portal are in every world,
 * so they resolve to the first.
 */
export const worldOf = (pieceName: string): World | null =>
  WORLDS.find((w) => w.pieces.some((c) => c.name === pieceName)) ?? builds.find((w) => w.own?.includes(pieceName)) ?? null

/** No world's vocabulary grows past this; polishing a set beats adding to it. */
export const CATALOG_LIMIT = 45
