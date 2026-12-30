import { arcade } from './pieces/arcade'
import { garden } from './pieces/garden'
import { harbor } from './pieces/harbor'
import { workshop } from './pieces/workshop'
import { WORLDS } from './world'

export * from './world'

/**
 * The four worlds, and the order the show visits them in.
 *
 * A world is not a palette. It is a place with its own vocabulary of
 * pieces — a harbor has buoys and crabs and a lighthouse where a workshop
 * has hammers and gears — its own palettes to be painted in, its own
 * backdrops, and its own tastes for the planner to lean on. The show goes
 * round them in a fixed order, workshop → garden → harbor → arcade → and
 * back to the workshop, the way a climb goes through its biomes; the seed
 * decides everything *inside* a visit — the palette, the taste, the map —
 * and never which world comes next.
 *
 * A world has two names. `name` is the code's and the URL's (`?world=harbor`)
 * and does not change; `label` is what the panel and the catalog call it:
 * the workshop is Regular, the garden Forest, the harbor Aqua, and the
 * arcade is the Arcade. So the loop reads Regular → Forest → Aqua → Arcade.
 */
WORLDS.push(workshop, garden, harbor, arcade)
