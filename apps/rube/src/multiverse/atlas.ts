import { makeRng } from '../../../../src/core/rng'

/**
 * The atlas: an endless plane of universes, and the one thing neighbours agree on.
 *
 * It is played by the rule of the parlour game it is named for, which is also the rule the Blue Ball Machine was drawn
 * by: nobody sees the next panel, only where the lines cross the fold. Every border between two universes has one
 * door in it, and the door (where it is, which way the balls go through, on which part of the beat) comes from hashes
 * of the place and nothing else. A universe is then made from its own four doors, so any universe can be made at any
 * time, in any order, on either side of a worker, and the balls line up. There is no edge to the plane and nothing is
 * kept.
 *
 * That no universe makes or loses a ball is not left to luck. Every corner of the lattice carries a height, the odd
 * corners 1 and the even ones 0 or 2 by the toss of a coin, and the balls crossing a border are the difference of the
 * heights at its two ends: always one ball, one way or the other, and always as many in as out, whatever the coins
 * say. (It is the ice rule. The tracks are then the outlines of the clusters the even corners fall into.)
 *
 * Left at that, most of the clusters would be small, and three balls in ten would go round the same few universes for
 * good, mostly four of them. So the coins do not have the last word. Where a way comes round too soon, a corner takes
 * the other height or two tracks are joined the other way (`height`, `opens`). That too comes from hashes and nothing
 * else, those of the universes round about, so any universe can still be made without its neighbours.
 */

/** Cells in a universe. */
export const W = 9
export const H = 7
/** Seconds between one ball and the next, on every track there is. */
export const BEAT = 2

/** A heading: east, south, west, north. A side of a universe is named the same way. */
export type Dir = 0 | 1 | 2 | 3
export const DX = [1, 0, -1, 0] as const
export const DY = [0, 1, 0, -1] as const
export const back = (d: Dir): Dir => ((d + 2) & 3) as Dir

/** A stable hash of a place, in [0, 1). */
export function hash(seed: number, i: number, j: number, salt: number): number {
  let h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263) ^ Math.imul(salt | 0, 1274126177) ^ (seed | 0)
  h = Math.imul(h ^ (h >>> 15), 2246822507)
  h = Math.imul(h ^ (h >>> 13), 3266489909)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

export function seedNumber(seed: string): number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  return h | 0
}

export interface Door {
  /** The heading of the balls that go through it. */
  dir: Dir
  /** The row (in a wall) or column (in a floor) it stands in, in cells. */
  at: number
  /** Seconds after the beat at which a ball is in the middle of it. */
  phase: number
}

/** Which way a track goes through a universe: in at one side, out at another. */
export interface Route {
  from: Dir
  to: Dir
}

/** The picture this began as: eighteen styles, six across and three down, in its order. */
export const PICTURE = [
  'cave', 'nile', 'attic', 'codex', 'vinci', 'ukiyo',
  'arcade', 'pop', 'mobile', 'stijl', 'bauhaus', 'seurat',
  'haring', 'op', 'matisse', 'agit', 'klimt', 'gogh',
] as const
/** The three rows that hang below the picture. The first four rows keep their original addresses. */
export const OUTER = [
  'garden', 'deep', 'workshop', 'midway', 'harbor', 'jazari',
  'alpine', 'vitrail', 'stitch', 'orbit', 'willow', 'shadow',
  'blueprint', 'candy', 'film', 'jungle', 'post', 'deco',
] as const
export type RealmId = (typeof PICTURE)[number] | (typeof OUTER)[number]
/** Every realm there is, as they hang at home. */
export const EVERY: readonly RealmId[] = [...PICTURE, ...OUTER]
/** Universes across and down a deal: one of each realm. */
export const PW = 6
export const PH = EVERY.length / PW
const DECK = PW * PH
/** Realms that run together if they are side by side: old paper, new paper, night, and the loud ones. */
const ALIKE: readonly (readonly RealmId[])[] = [
  ['cave', 'nile', 'codex', 'vinci', 'ukiyo', 'klimt', 'post'],
  ['stijl', 'bauhaus', 'agit', 'workshop', 'garden', 'harbor', 'mobile', 'alpine', 'willow', 'stitch'],
  ['arcade', 'gogh', 'midway', 'deep', 'orbit', 'vitrail', 'deco', 'jungle', 'blueprint'],
  ['haring', 'pop', 'matisse', 'jazari', 'candy', 'shadow'],
]
/** What it costs to have one realm beside another, and then to have it there because it is there at home. */
const BESIDE = (() => {
  const east = new Float32Array(DECK * DECK)
  const south = new Float32Array(DECK * DECK)
  for (const family of ALIKE) for (const a of family) for (const b of family) for (const m of [east, south]) m[EVERY.indexOf(a) * DECK + EVERY.indexOf(b)] += 0.28
  for (let w = 0; w < DECK; w++) {
    if (w % PW < PW - 1) east[w * DECK + w + 1] += 0.2
    if (w + PW < DECK) south[w * DECK + w + PW] += 0.2
  }
  return { east, south }
})()
/** And what it costs to have a copy of a realm so many universes off, across and down: a great deal under NEAR cells. */
const REACH = 44
const NEAR = 32
// Two copies separated by (x,y) can both be seen at (PW - x) × (PH - y) offsets of a deal-sized view.
// On a six-row deal that matters even when they are outside the near-distance penalty.
const APART = Array.from({ length: 13 }, (_, y) => Float32Array.from({ length: 13 }, (_, x) => {
  const d = Math.hypot(x * W, y * H)
  return (d < REACH ? ((REACH - d) / REACH) ** 2 * (d < NEAR ? 8 : 1) : 0) + (x < PW && y < PH ? ((PW - x) * (PH - y)) / 20 : 0)
}))
const SHUFFLES = 3600

/** Wormholes are paired within blocks of this many universes a side, and never closer than LEAP. */
const BLOCK = 24
const PAIRS = 58
const LEAP = 5

/**
 * A way that comes round in fewer universes than this is short. A ball is eight or nine seconds in each, so it would be
 * back where it was within three and a half minutes, and see nothing new from then on. (To ask for more takes ever longer
 * to work out, for ever fewer balls.)
 */
export const SHORT = 24
/** How many times over the short ways are opened. The shortest is of four, and each time it is at least twice as long. */
const MENDS = 3
/** From an even corner to the four about it, each across one universe. */
const ABOUT = [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const

/** A place on a ball's way: a universe, and the side it comes in by, or null out of the wormhole. */
type Stop = [i: number, j: number, side: Dir | null]

/** Keeps what was worked out for whoever asks next; and when there is too much of it, starts again. */
const keep = <T>(known: Map<string, T>, id: string, value: T): T => {
  if (known.size > 2e4) known.clear()
  known.set(id, value)
  return value
}
const key = (i: number, j: number) => `${i},${j}`
const mod = (v: number, m: number) => ((v % m) + m) % m
/** Which deal a universe is in, and which turn that deal is taken on. */
export const dealOf = (i: number, j: number): [number, number] => [Math.floor(i / PW), Math.floor(j / PH)]
export const turnOf = (pi: number, pj: number): number => (pi || pj ? mod(pi, 2) + 2 * mod(pj, 2) : -1)

export class Atlas {
  readonly seed: string
  readonly n: number
  /** Set to have every universe be of one realm: the glass a realm is looked at under. */
  readonly pin: RealmId | null
  private dealt = new Map<string, Uint8Array>()
  private holes = new Map<string, Map<string, [number, number]>>()
  private hung = new Map<string, [Door, Door, Door, Door]>()
  private joined = new Map<string, boolean>()

  constructor(seed: string, pin: RealmId | null = null) {
    this.seed = seed
    this.n = seedNumber(seed)
    this.pin = pin
  }

  /**
   * How high a corner is, by the toss of a coin. But round one with none like it about it, or two that have only each
   * other, a ball would go round and round however the doors were joined. Those take the other height: first the low ones
   * and then the high, so that a low one and a high one that meet never only change places.
   */
  private height(i: number, j: number, turn = 2): number {
    if ((i + j) & 1) return 1
    if (!turn) return hash(this.n, i, j, 1) < 0.5 ? 0 : 2
    const was = this.height(i, j, turn - 1)
    if (was !== (turn - 1) * 2) return was
    const like = (x: number, y: number) => ABOUT.map(([a, b]) => [x + a, y + b]).filter(([a, b]) => this.height(a, b, turn - 1) === was)
    const [one, two] = like(i, j)
    return !one || (!two && like(one[0], one[1]).length === 1) ? 2 - was : was
  }

  /** The door in the wall on the west side of a universe. */
  west(i: number, j: number): Door {
    return {
      dir: this.height(i, j + 1) > this.height(i, j) ? 0 : 2,
      at: 1 + Math.floor(hash(this.n, i, j, 2) * (H - 2)),
      phase: (Math.floor(hash(this.n, i, j, 3) * 4) / 4) * BEAT,
    }
  }

  /** The door in the floor on the north side of a universe. */
  north(i: number, j: number): Door {
    return {
      dir: this.height(i, j) > this.height(i + 1, j) ? 1 : 3,
      at: 1 + Math.floor(hash(this.n, i, j, 4) * (W - 2)),
      phase: (Math.floor(hash(this.n, i, j, 5) * 4) / 4) * BEAT,
    }
  }

  /** The four doors, by side. */
  doors(i: number, j: number): [Door, Door, Door, Door] {
    const id = key(i, j)
    return this.hung.get(id) ?? keep(this.hung, id, [this.west(i + 1, j), this.north(i, j + 1), this.west(i, j), this.north(i, j)])
  }

  /**
   * How the doors are joined: two tracks that never cross. With both ways in side by side there is one such joining;
   * with them opposite there are two, and a coin says which, until a mend turns it. (`mends`: as it is after so many.)
   */
  routes(i: number, j: number, mends = MENDS): [Route, Route] {
    const doors = this.doors(i, j)
    const round: Dir[] = [3, 0, 1, 2]
    const inward = round.map((side) => doors[side].dir === back(side))
    // Turn the list until it reads in, in, out, out or in, out, in, out.
    let k = 0
    while (!(inward[k] && !inward[(k + 3) % 4])) k++
    const at = (m: number) => round[(k + m) % 4]
    if (inward[(k + 1) % 4]) return [{ from: at(1), to: at(2) }, { from: at(0), to: at(3) }]
    return this.coin(i, j, mends)
      ? [{ from: at(0), to: at(1) }, { from: at(2), to: at(3) }]
      : [{ from: at(0), to: at(3) }, { from: at(2), to: at(1) }]
  }

  private coin(i: number, j: number, mends: number): boolean {
    if (!mends) return hash(this.n, i, j, 6) < 0.5
    const id = `${i},${j},${mends}`
    return this.joined.get(id) ?? keep(this.joined, id, this.coin(i, j, mends - 1) !== this.opens(i, j, mends - 1))
  }

  /**
   * Whether a short way is opened here: the doors joined the other way, which makes one way of the two that pass. Of the
   * places where another passes it is opened at the first, by a hash of their own, so each universe on it comes to the
   * same answer by itself. And because each is opened at its first they are never joined up in a ring. Two ways are made
   * into one, and never one into two, so none is any shorter for it. (It is how Borůvka wired up Moravia.)
   *
   * That is, of the ways as a mend sees them. The first mends leave the wormholes out, and can follow a way anywhere; so
   * once in a long while one that goes through a wormhole is cut after all. The last has them in, and keeps to its block.
   */
  private opens(i: number, j: number, mends: number): boolean {
    // The two that would each go on as the other.
    const passing = (x: number, y: number) => {
      const [a, b] = this.routes(x, y, mends)
      return [mends === MENDS - 1 && this.wormhole(x, y) ? null : a.from, b.from]
    }
    return passing(i, j).some((side) => {
      const way = this.way(i, j, side, SHORT - 1, mends)
      if (!way) return false
      const can = (x: number, y: number) => {
        const doors = this.doors(x, y)
        return doors[0].dir !== doors[2].dir && passing(x, y).filter((s) => way.some(([p, q, r]) => p === x && q === y && r === s)).length === 1
      }
      const mine = hash(this.n, i, j, 7)
      return can(i, j) && !way.some(([x, y]) => hash(this.n, x, y, 7) < mine && can(x, y))
    })
  }

  /** The universe at the other end of this one's wormhole, or null if it has none. */
  wormhole(i: number, j: number): [number, number] | null {
    const bi = Math.floor(i / BLOCK)
    const bj = Math.floor(j / BLOCK)
    const id = key(bi, bj)
    let block = this.holes.get(id)
    if (!block) {
      block = new Map()
      const rng = makeRng(`${this.seed}#holes:${id}`)
      for (let n = 0; n < PAIRS * 3 && block.size < PAIRS * 2; n++) {
        const a: [number, number] = [bi * BLOCK + rng.int(0, BLOCK), bj * BLOCK + rng.int(0, BLOCK)]
        const b: [number, number] = [bi * BLOCK + rng.int(0, BLOCK), bj * BLOCK + rng.int(0, BLOCK)]
        if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < LEAP) continue
        if (block.has(key(...a)) || block.has(key(...b))) continue
        if (this.realm(...a) === this.realm(...b) && !this.pin) continue
        block.set(key(...a), b)
        block.set(key(...b), a)
      }
      this.holes.set(id, block)
    }
    return block.get(key(i, j)) ?? null
  }

  /**
   * How many tracks a ball goes along before it is back on the one it set out on, coming into a universe by a side, or
   * out of its wormhole; null if that is more than `most`. Nothing need be built to know it. No way ever
   * splits or runs into another, so each either comes round or never ends, and there is no telling which from any one
   * place on it.
   */
  circuit(i: number, j: number, from: Dir | null, most: number): number | null {
    return this.way(i, j, from, most)?.length ?? null
  }

  /** The places on such a way, or null; and as it is after so many mends. */
  private way(i: number, j: number, from: Dir | null, most: number, mends = MENDS): Stop[] | null {
    const out: Stop[] = [[i, j, from]]
    let [x, y, side] = out[0]
    for (let n = 1; n <= most; n++) {
      const [a, b] = this.routes(x, y, mends)
      const hole = mends < MENDS - 1 ? null : this.wormhole(x, y)
      if (hole && side !== null && a.from === side) {
        ;[x, y] = hole
        side = null
      } else {
        const to = side === null || a.from === side ? a.to : b.to
        x += DX[to]
        y += DY[to]
        side = back(to)
      }
      if (x === i && y === j && side === from) return out
      // Or the next block would have to be dealt only to know how the doors are joined in this one.
      if (mends === MENDS - 1 && (Math.floor(x / BLOCK) !== Math.floor(i / BLOCK) || Math.floor(y / BLOCK) !== Math.floor(j / BLOCK))) return null
      out.push([x, y, side])
    }
    return null
  }

  /** Whether a universe is at home. */
  home(i: number, j: number): boolean {
    return !this.pin && i >= 0 && i < PW && j >= 0 && j < PH
  }

  /**
   * Which realm a universe is of.
   *
   * The plane is papered in deals of every realm there is, six across and six down, so none is ever far off. A deal
   * starts out in home's own order, with every other row of deals half a deal along, which keeps the copies of a thing
   * well apart. Then it is shuffled, as far as it can be without bringing two copies of a realm near each other,
   * or two that look alike side by side, or leaving neighbours as they are at home.
   *
   * To deal any part of the plane without the rest of it, the deals are taken on four turns, as a map is coloured: each
   * looks to those about it whose turn comes before its own, and takes the others to be as they started out.
   */
  realm(i: number, j: number): RealmId {
    if (this.pin) return this.pin
    const [pi, pj] = dealOf(i, j)
    return EVERY[this.deal(pi, pj)[(j - pj * PH) * PW + (i - pi * PW)]]
  }

  private deal(pi: number, pj: number): Uint8Array {
    const id = key(pi, pj)
    const known = this.dealt.get(id)
    if (known) return known
    const start = (x: number, y: number) => mod(y, PH) * PW + mod(x - 3 * Math.floor(y / PH), PW)
    const out = Uint8Array.from({ length: DECK }, (_, p) => start(pi * PW + (p % PW), pj * PH + Math.floor(p / PW)))
    this.dealt.set(id, out)
    const turn = turnOf(pi, pj)
    if (turn < 0) return out
    // What it costs to have each realm in each place, for the copies of it round about; and who is over the edge.
    const cost = new Float32Array(DECK * DECK)
    const wide = PW + 2
    const about = new Int8Array(wide * (PH + 2)).fill(-1)
    for (let b = -2; b <= 2; b++) for (let a = -1; a <= 1; a++) {
      if (!a && !b) continue
      const real = Math.abs(b) < 2 && turnOf(pi + a, pj + b) < turn ? this.deal(pi + a, pj + b) : null
      for (let q = 0; q < DECK; q++) {
        const x = a * PW + (q % PW)
        const y = b * PH + Math.floor(q / PW)
        const w = real ? real[q] : start(pi * PW + x, pj * PH + y)
        if (real && x >= -1 && x <= PW && y >= -1 && y <= PH) about[(y + 1) * wide + x + 1] = w
        for (let p = 0; p < DECK; p++) {
          const dx = Math.abs((p % PW) - x)
          const dy = Math.abs(Math.floor(p / PW) - y)
          if (dx < 13 && dy < 13) cost[w * DECK + p] += APART[dy][dx]
        }
      }
    }
    const place = (p: number) => (Math.floor(p / PW) + 1) * wide + (p % PW) + 1
    for (let p = 0; p < DECK; p++) about[place(p)] = out[p]
    const { east, south } = BESIDE
    const here = (p: number): number => {
      const w = out[p]
      const c = place(p)
      let e = cost[w * DECK + p]
      if (about[c + 1] >= 0) e += east[w * DECK + about[c + 1]]
      if (about[c - 1] >= 0) e += east[about[c - 1] * DECK + w]
      if (about[c + wide] >= 0) e += south[w * DECK + about[c + wide]]
      if (about[c - wide] >= 0) e += south[about[c - wide] * DECK + w]
      return e
    }
    const swap = (a: number, b: number) => {
      const w = out[a]
      about[place(a)] = out[a] = out[b]
      about[place(b)] = out[b] = w
    }
    const rng = makeRng(`${this.seed}#deal:${id}`)
    for (let n = 0; n < SHUFFLES; n++) {
      const a = Math.floor(rng.next() * DECK)
      const b = Math.floor(rng.next() * DECK)
      if (a === b) continue
      const was = here(a) + here(b)
      swap(a, b)
      const more = here(a) + here(b) - was
      // Freely to begin with, and by the end only for the better.
      if (more > 0 && rng.next() >= Math.exp(-more / (0.5 * (1 - n / SHUFFLES) ** 2 + 0.001))) swap(a, b)
    }
    return out
  }
}
