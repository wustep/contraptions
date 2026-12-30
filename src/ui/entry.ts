/**
 * Which way into Blue Ball Multiverse the main page has. There are six to choose between, and a visit has one of them:
 * the usual one, or the one its address asks for, `?entry=1` to `?entry=6`. From the plainest on, each takes the
 * Multiverse for something else:
 *
 *   1  tab      a mode: a fifth mark on the mode switch
 *   2  shelf    a show: a title in the Shows picker, kept in view at the foot of the list
 *   3  corner   a control: its name, on a tab on the stage's other edge
 *   4  window   a view: a ring on a post, with the worlds in it
 *   5  door     a place: half a portal, cut by the edge of the stage, and what is next door is through it
 *   6  ball     the ball: it rolls in and stops in the corner
 *
 * The first is on the shell's switch and the second in the Shows player's picker. The rest stand on the Shows stage
 * (`apps/rube/src/shows/way-in.ts`), and never in its canvas, which is the picture and nothing else.
 */
export const MULTIVERSE = '/multiverse/'

const WAYS = ['tab', 'shelf', 'corner', 'window', 'door', 'ball'] as const
export type Way = (typeof WAYS)[number]

/** The one the main page has when nothing is asked for. */
export const USUAL: Way = 'ball'

/** The way in that an address asks for, and how it asked: null for the usual one, which leaves no mark on an address. */
export function wayAsked(search: string): { way: Way; asked: string | null } {
  const asked = new URLSearchParams(search).get('entry')
  const way = WAYS[Number(asked) - 1]
  return way ? { way, asked } : { way: USUAL, asked: null }
}

let visit: ReturnType<typeof wayAsked> | null = null
/** This visit's. Read once, as the page opens: the modes write the address over as they go. */
export const wayIn = (): ReturnType<typeof wayAsked> => (visit ??= wayAsked(location.search))
