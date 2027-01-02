/**
 * Headless checks for Blue Ball Multiverse: that the plane holds together. Nothing in it is stored and nobody sees two
 * universes at once, so what has to be true is that any two made apart agree about the border between them, and that a
 * ball followed from one to the next is one ball the whole way.
 *
 * And that every contraption can be taken off it and looked at alone, as the Playground does; and that its page is a mode
 * like the others, in the one bar and card that they all have.
 *
 *   npm run check:multiverse
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Atlas, BEAT, DX, DY, EVERY, H, PH, PICTURE, PW, SHORT, W, back, type Dir } from '../src/multiverse/atlas'
import { exitOf, type G } from '../src/multiverse/kit'
import { Opening } from '../src/multiverse/opening'
import { boarded, castOf, makeUniverse, next, trackAt, type Rider, type Universe } from '../src/multiverse/plan'
import { makeRng } from '../../../src/core/rng'
import { REALMS } from '../src/multiverse/realms'
import { EACH, boxOf, drawSolo, groundOf, slugOf, solo } from '../src/multiverse/solo'
import type { Camera, Stage } from '../src/multiverse/stage'

let failures = 0
function check(name: string, ok: boolean, detail = ''): void {
  if (ok) {
    console.log(`  ok   ${name}`)
    return
  }
  failures++
  console.log(`  FAIL ${name}${detail ? `   ${detail}` : ''}`)
}
/** Checks a thing over many cases, and names the first few it is not true of. */
function all(name: string, bad: string[], of: number): void {
  check(`${name} (${of.toLocaleString('en')})`, bad.length === 0, `${bad.length} not: ${bad.slice(0, 4).join('; ')}`)
}

const SEEDS = ['multiverse', 'a1', 'pell-mell']
const near = (a: number, b: number, e = 1e-6) => Math.abs(a - b) < e

/* ------------------------------------------------------------------ the door */

console.log('\nthe door')
{
  const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8')
  const page = read('multiverse/index.html')
  const main = read('apps/rube/src/multiverse/main.ts')
  const host = read('src/ui/mode-host.ts')
  const body = /<body class="hide-panel">([\s\S]*)<\/body>/.exec(page)?.[1].replace(/\s+/g, ' ').trim()
  check('its page is a stage and a card to be filled, and has nothing of its own', body === '<main id="stage"></main> <aside id="panel"></aside> <script type="module" src="/apps/rube/src/multiverse/main.ts"></script>', body)
  check('the bar and the card are the ones that every mode has', /registerMode\('multiverse', start\)/.test(main) && /const ui = createPlayer\(shell, /.test(main) && !/#panel\b/.test(read('apps/rube/src/multiverse/style.css')))
  check('a tab click into it stays in the document', host.includes("case 'multiverse':") && host.includes("import('../../apps/rube/src/multiverse/main')"))
  const listens = main.match(/(?<!\.)\baddEventListener\(/g)?.length
  check('and one out of it leaves nothing listening', listens === main.match(/signal \}\)/g)?.length && /\n    gone\.abort\(\)\n    sound\.destroy\(\)\n    stage\.close\(\)\n    ui\.destroy\(\)\n/.test(main), `${listens} on the window`)
  check('a link to it has a share card', /property="og:image" content="[^"]+\/multiverse\/card\.png"/.test(page) && existsSync(join(process.cwd(), 'public/multiverse/card.png')))
  check('and it is not for the index yet', page.includes('name="robots" content="noindex"'))
}

/* ------------------------------------------------------------------ the atlas */

console.log('\nthe atlas')
{
  const uneven: string[] = []
  const crossed: string[] = []
  const lonely: string[] = []
  const same: string[] = []
  let n = 0
  let holes = 0
  for (const seed of SEEDS) {
    const atlas = new Atlas(seed)
    for (let j = -40; j < 40; j++) for (let i = -40; i < 40; i++) {
      n++
      const at = `${seed} ${i},${j}`
      const doors = atlas.doors(i, j)
      if (doors.filter((d, side) => d.dir === back(side as Dir)).length !== 2) uneven.push(at)
      // Two chords of a square cross only if they join opposite sides both.
      const [a, b] = atlas.routes(i, j)
      const sides = new Set([a.from, a.to, b.from, b.to])
      if (sides.size !== 4 || (back(a.from) === a.to && back(b.from) === b.to)) crossed.push(at)
      const to = atlas.wormhole(i, j)
      if (!to) continue
      holes++
      const home = atlas.wormhole(...to)
      if (!home || home[0] !== i || home[1] !== j) lonely.push(at)
      if (atlas.realm(i, j) === atlas.realm(...to)) same.push(at)
    }
  }
  all('every universe has two ways in and two ways out', uneven, n)
  all('its two tracks need never cross', crossed, n)
  all('every wormhole leads back', lonely, holes)
  all('and never to another of the same school', same, holes)
  // All of one realm, so there is nothing to deal, and a new atlas for every universe costs next to nothing.
  const other: string[] = []
  const rest = new Atlas('multiverse', 'cave')
  let one = 0
  for (let j = -40; j < 40; j++) for (let i = -40; i < 40; i++) {
    one++
    const alone = new Atlas('multiverse', 'cave')
    if (JSON.stringify([alone.routes(i, j), alone.doors(i, j)]) !== JSON.stringify([rest.routes(i, j), rest.doors(i, j)])) other.push(`${i},${j}`)
  }
  all('a universe made by itself is the one that is there among the rest', other, one)
  const atlas = new Atlas('multiverse')
  check('home has a complete deal in shelf order', EVERY.length === PW * PH && EVERY.every((id, k) => atlas.realm(k % PW, Math.floor(k / PW)) === id))
  check('home is the picture, in its order', PICTURE.every((id, k) => atlas.realm(k % PW, Math.floor(k / PW)) === id))
}

/* ------------------------------------------------------------------ how soon a ball is back */

console.log('\nhow soon a ball is back')
{
  let n = 0
  let dozen = 0
  let short = 0
  for (const seed of SEEDS) {
    const atlas = new Atlas(seed)
    for (let j = -40; j < 40; j++) for (let i = -40; i < 40; i++) {
      const [a, b] = atlas.routes(i, j)
      for (const side of atlas.wormhole(i, j) ? [a.from, null, b.from] : [a.from, b.from]) {
        n++
        const legs = atlas.circuit(i, j, side, SHORT - 1)
        if (!legs) continue
        short++
        if (legs < 12) dozen++
      }
    }
  }
  // With nothing done about it these are 29 and 42 in a hundred.
  const share = (k: number) => `${((k / n) * 100).toFixed(2)}% of ${n.toLocaleString('en')}`
  check(`next to none is on a way of under a dozen universes (${share(dozen)})`, dozen < n * 0.001)
  check(`and hardly any on one of under ${SHORT} (${share(short)})`, short < n * 0.025)
}

/* ------------------------------------------------------------------ what is near what */

console.log('\nwhat is near what')
{
  const M = 24
  const REACH = 6
  const short: string[] = []
  const close: string[] = []
  const twin: string[] = []
  let n = 0
  let deals = 0
  const repeats: number[] = []
  const encores: number[] = []
  for (const seed of SEEDS) {
    const atlas = new Atlas(seed)
    // As much as anyone sees at once, from as far off as they can go.
    for (let j = -M; j + 6 <= M; j += 3) for (let i = -M; i + 8 <= M; i += 4) {
      const seen = new Set<string>()
      for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) seen.add(`${atlas.realm(i + x, j + y)}/${castOf(atlas, i + x, j + y).lead.name}`)
      encores.push(48 - seen.size)
    }
    for (let j = -M; j < M; j += PH) for (let i = -M; i < M; i += PW) {
      deals++
      const ids = new Set(EVERY.map((_, p) => atlas.realm(i + (p % PW), j + Math.floor(p / PW))))
      if (ids.size !== EVERY.length) short.push(`${seed} ${i},${j}`)
    }
    for (let j = -M; j < M; j++) for (let i = -M; i < M; i++) {
      n++
      const id = atlas.realm(i, j)
      const cast = castOf(atlas, i, j)
      const screen = new Set<string>()
      for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) screen.add(atlas.realm(i + x, j + y))
      repeats.push(EVERY.length - screen.size)
      for (let y = -REACH; y <= REACH; y++) for (let x = -REACH; x <= REACH; x++) {
        if ((!x && !y) || atlas.realm(i + x, j + y) !== id) continue
        const away = Math.hypot(x * W, y * H)
        const other = castOf(atlas, i + x, j + y)
        // Three universes across is 27 cells.
        if (away < 22) close.push(`${seed} ${i},${j} ${id}: ${away.toFixed(0)} cells`)
        if (away < 27 && other.lead === cast.lead) twin.push(`${seed} ${i},${j} ${id}: ${cast.lead.name}`)
      }
    }
  }
  all('every deal has every realm in it once', short, deals)
  all('no two universes of a realm are near each other', close, n)
  all('and the nearest are not known by the same great work', twin, n)
  const mean = repeats.reduce((a, b) => a + b) / n
  check(`a screen of ${PW} by ${PH} shows hardly any realm twice (${mean.toFixed(1)}, and never more than ${Math.max(...repeats)})`, mean < 3.2 && Math.max(...repeats) <= 9)
  const twice = encores.reduce((a, b) => a + b) / encores.length
  check(`and a wide view, of 8 by 6, hardly ever the same great work twice (${twice.toFixed(2)} of its 48)`, twice < 1)
}

/* ------------------------------------------------------------------ universes */

console.log('\nuniverses')
const used = new Map<string, number>()
{
  const tangled: string[] = []
  const loose: string[] = []
  const untimed: string[] = []
  const hurried: string[] = []
  const jumps: string[] = []
  const bare: string[] = []
  const twins: string[] = []
  const modest: string[] = []
  const small: string[] = []
  const shaved: string[] = []
  let windows = 0
  let n = 0
  let tracks = 0
  let machines = 0
  let fastest = 0
  for (const seed of SEEDS) {
    const atlas = new Atlas(seed)
    for (let j = -9; j < 9; j++) for (let i = -9; i < 9; i++) {
      n++
      const at = `${seed} ${i},${j}`
      const u = makeUniverse(atlas, i, j)
      machines += u.stands.length
      if (u.stands.length < 2) bare.push(at)
      if (u.hole) windows++
      if (!u.stands.some(({ placed }) => placed.c.big)) (u.hole ? small : modest).push(at)
      // The same machine twice, and near enough to be seen as such.
      const middles = u.stands.map(({ placed }) => ({ name: placed.c.name, x: placed.cells.reduce((a, c) => a + c[0], 0) / placed.cells.length, y: placed.cells.reduce((a, c) => a + c[1], 0) / placed.cells.length }))
      const twin = middles.find((a, k) => middles.some((b, m) => m > k && a.name === b.name && Math.hypot(a.x - b.x, a.y - b.y) < 4))
      if (twin) twins.push(`${at} ${u.realm.id}: ${twin.name}`)
      for (const { placed: p } of u.stands) for (const [x, y] of [...(p.c.leans?.(p.on) ?? []), ...(p.c.clear?.(p.on) ?? [])]) {
        const [a, b] = [p.x + p.flip * x, p.y + y]
        if (a < 0 || a >= W || b < 0 || b >= H) { shaved.push(`${at} ${u.realm.id}: ${p.c.name}`); break }
      }
      for (const { placed } of u.stands) used.set(`${u.realm.id}: ${placed.c.name}`, (used.get(`${u.realm.id}: ${placed.c.name}`) ?? 0) + 1)
      const seen = new Set<string>()
      for (const track of u.tracks) {
        tracks++
        for (const [k, c] of track.cells.entries()) {
          const id = `${c.x},${c.y}`
          // A wormhole's cell is the end of one track and the start of another.
          if (seen.has(id) && !c.half) tangled.push(at)
          seen.add(id)
          const after = track.cells[k + 1]
          if (after && (after.x !== c.x + DX[c.out] || after.y !== c.y + DY[c.out] || after.in !== c.out)) tangled.push(at)
        }
        // From the middle of its door to the middle of its door.
        const mouth = (side: Dir, a: number) => [side === 0 ? W - 0.5 : side === 2 ? -0.5 : a, side === 1 ? H - 0.5 : side === 3 ? -0.5 : a]
        const p0 = trackAt(track, 0)
        const p1 = trackAt(track, track.dur)
        if (track.from) { const [x, y] = mouth(track.from.side, track.from.door.at); if (!near(p0.x, x) || !near(p0.y, y)) loose.push(`${at} in`) }
        else if (!near(p0.x, u.hole!.x) || !near(p0.y, u.hole!.y)) loose.push(`${at} out of the hole`)
        if (track.to) { const [x, y] = mouth(track.to.side, track.to.door.at); if (!near(p1.x, x, 1e-4) || !near(p1.y, y, 1e-4)) loose.push(`${at} out`) }
        else if (!near(p1.x, u.hole!.x, 1e-4) || !near(p1.y, u.hole!.y, 1e-4)) loose.push(`${at} into the hole`)
        // On its doors' parts of the beat, and not run so fast or slow to be there that it shows.
        const late = track.phase + track.dur - (track.to?.door.phase ?? 0)
        if (!near(late / BEAT, Math.round(late / BEAT))) untimed.push(at)
        const rate = track.rate
        if (rate < 0.7 || rate > 1.42) hurried.push(`${at} ×${rate.toFixed(2)}`)
        let was = p0
        const dt = 1 / 120
        for (let a = dt; a < track.dur; a += dt) {
          const p = trackAt(track, a)
          const v = Math.hypot(p.x - was.x, p.y - was.y) / dt
          if (!p.hidden && !was.hidden) {
            fastest = Math.max(fastest, v)
            if (v > 18) { jumps.push(`${at} ${p.placed?.c.name ?? 'plain'} at ${v.toFixed(0)} cells/s`); break }
          }
          was = p
        }
      }
    }
  }
  all('tracks are one piece, and none touches another', tangled, tracks)
  all('every track starts and ends in the middle of a door', loose, tracks)
  all('every track lands on its door’s part of the beat', untimed, tracks)
  all('no track is run over 1.42 times too fast or 0.7 too slow to do it', hurried, tracks)
  all('no ball jumps', jumps, tracks)
  all('every universe has two machines or more', bare, n)
  all('and one of them is a great work', modest, n - windows)
  check(`or if it has a window, which wants the room, then most of the time (${windows - small.length} of ${windows})`, small.length < windows / 4, small.slice(0, 6).join('; '))
  all('no machine reaches over a border, to be shaved by it', shaved, machines)
  check(`hardly any has the same machine twice within four cells of itself (${twins.length} of ${n})`, twins.length < n * 0.03, twins.slice(0, 6).join('; '))
  console.log(`       ${(machines / n).toFixed(1)} machines a universe; the fastest a ball goes is ${fastest.toFixed(1)} cells a second`)
}

/* ------------------------------------------------------------------ contraptions */

console.log('\ncontraptions')
{
  all('every realm has its own id and at least three palettes', EVERY.filter((id) => REALMS[id].id !== id || REALMS[id].pals.length < 3), EVERY.length)
  all('each has four showpieces, one for each bill', EVERY.filter((id) => REALMS[id].kit.filter((c) => c.big).length !== 4), EVERY.length)
  const names = EVERY.flatMap((id) => REALMS[id].kit.map((c) => `${id}: ${c.name}`))
  all('every realm has its own', EVERY.filter((id) => REALMS[id].kit.length < 4 || new Set(REALMS[id].kit.map((c) => c.name)).size !== REALMS[id].kit.length), EVERY.length)
  // The most crooked of them want a lot of room, and turn up once in a while: whoever wants one has to go and look for it.
  const rare = new Set(names.filter((n) => !used.has(n)))
  const few = rare.size
  const FAR = 60
  const atlas = new Atlas('multiverse')
  for (let r = 1; r < FAR && rare.size; r++) {
    for (let k = -r; k < r; k++) for (const [i, j] of [[k, -r], [r, k], [-k, r], [-r, -k]]) {
      const id = atlas.realm(i, j)
      if ([...rare].some((n) => n.startsWith(`${id}: `))) for (const { placed } of makeUniverse(atlas, i, j).stands) rare.delete(`${id}: ${placed.c.name}`)
    }
  }
  all(`every one of them is somewhere on the plane (${few} of them a long way off)`, [...rare], names.length)
  const off: string[] = []
  let n = 0
  for (const id of EVERY) for (const c of REALMS[id].kit) for (const on of c.on) {
    n++
    const { path } = c.make(makeRng(`${id}:${on}`), on)
    const first = path.segs[0].from
    const last = path.segs[path.segs.length - 1].to
    const [ex, ey] = exitOf(on)
    const enter = on[0] === 'R' ? [-0.5, 0] : on[0] === 'U' ? [0, 0.5] : [0, -0.5]
    if (!near(first[0], enter[0]) || !near(first[1], enter[1]) || !near(last[0], ex) || !near(last[1], ey)) off.push(`${id}: ${c.name} on ${on} (${last.map((v) => v.toFixed(2))}, not ${ex},${ey})`)
  }
  all('each takes the ball where the track does and leaves it where the track goes on', off, n)
}

/* ------------------------------------------------------------------ a long ride */

console.log('\na long ride')
{
  const lost: string[] = []
  const loops: number[] = []
  const wrong: string[] = []
  let far = 0
  let hops = 0
  let schools = 0
  const RIDES = 12
  const LEGS = 400
  for (let s = 0; s < RIDES; s++) {
    const atlas = new Atlas(`ride-${s}`)
    const made = new Map<string, Universe>()
    const make = (i: number, j: number) => {
      const k = `${i},${j}`
      let u = made.get(k)
      if (!u) made.set(k, (u = makeUniverse(atlas, i, j)))
      return u
    }
    let r: Rider = { i: 0, j: 0, track: 0, n: 0 }
    const says = () => atlas.circuit(r.i, r.j, make(r.i, r.j).tracks[r.track].from?.side ?? null, LEGS)
    // Hardly any comes round by itself, so every other ride is on the first ball that will.
    const picked = s % 2 > 0
    for (let k = 1; picked && !says() && k < 400; k++) r = { i: k >> 1, j: 0, track: k & 1, n: 0 }
    const start = { ...r }
    const said = says()
    let took: number | null = null
    const kinds = new Set<string>()
    for (let leg = 0; leg < LEGS; leg++) {
      const u = make(r.i, r.j)
      kinds.add(u.realm.id)
      const track = u.tracks[r.track]
      const left = boarded(u, r) + track.dur
      const p = trackAt(track, track.dur)
      const on = next(make, r)
      const v = make(on.i, on.j)
      if (on.track < 0) { lost.push(`ride ${s} at ${r.i},${r.j}: no track takes it`); break }
      const q = trackAt(v.tracks[on.track], 0)
      if (!near(left, boarded(v, on), 1e-6)) lost.push(`ride ${s} at ${r.i},${r.j}: ${(left - boarded(v, on)).toFixed(3)} s out`)
      if (track.to) {
        if (!near(r.i * W + p.x, on.i * W + q.x, 1e-4) || !near(r.j * H + p.y, on.j * H + q.y, 1e-4)) lost.push(`ride ${s} at ${r.i},${r.j}: in another place`)
      } else hops++
      r = on
      far = Math.max(far, Math.hypot(r.i, r.j))
      if (r.i === start.i && r.j === start.j && r.track === start.track) { loops.push((took = leg + 1)); break }
    }
    if (took !== said || (picked && !took)) wrong.push(`ride ${s}: ${took}, not ${said}`)
    if (!picked) schools += kinds.size
  }
  all('the ball that leaves is the ball that arrives, in place and in time', lost, RIDES)
  all('and it comes round when the atlas says it will, or not at all', wrong, RIDES)
  console.log(`       ${loops.length} of ${RIDES} rides came round (after ${loops.join(', ') || '—'}), ${RIDES / 2} of them picked for it; the rest were still going at ${LEGS}; farthest ${far.toFixed(0)} universes from home; ${hops} wormholes; ${(schools / (RIDES / 2)).toFixed(1)} schools a ride of those not picked`)
}

/* ------------------------------------------------------------------ the opening */

console.log('\nthe opening')
{
  const other: string[] = []
  const lost: string[] = []
  const jerks: string[] = []
  const adrift: string[] = []
  const soon: string[] = []
  let n = 0
  for (let j = -3; j < 3; j++) for (let i = -3; i < 3; i++) {
    n++
    const atlas = new Atlas('told')
    const u = makeUniverse(atlas, i, j)
    if (JSON.stringify(makeUniverse(atlas, i, j, u.lay)) !== JSON.stringify(u)) other.push(`${i},${j}`)
  }
  all('a universe is the same if it is told which way it is laid out', other, n)

  const PLANES = 18
  // A desktop, a phone, and a desktop with the card out over it: that has to be framed in what the card leaves.
  const SIZES = [{ w: 1440, h: 900, over: 0 }, { w: 390, h: 844, over: 0 }, { w: 1048, h: 900, over: 392 }]
  for (let s = 0; s < PLANES; s++) {
    const seed = s ? `name-${s}` : 'multiverse'
    const atlas = new Atlas(seed)
    const made = new Map<string, Universe>()
    const make = (i: number, j: number) => {
      const k = `${i},${j}`
      let u = made.get(k)
      if (!u) made.set(k, (u = makeUniverse(atlas, i, j)))
      return u
    }
    // All that is wanted of a stage here is to be told where the camera is.
    type Seen = { cam: Camera; x: number; y: number; r: Rider }
    let seen: Seen | null = null
    const draw = (cam: Camera, t: number, _clock: number, _dive: null, r: Rider) => {
      const u = make(r.i, r.j)
      const p = trackAt(u.tracks[r.track], t - boarded(u, r))
      seen = { cam, x: (r.i * W + p.x + 0.5 - cam.x) * cam.k + size.over / 2, y: (r.j * H + p.y + 0.5 - cam.y) * cam.k, r }
    }
    const size = SIZES[s % SIZES.length]
    const opening = new Opening({ atlas, make, dpr: 1, act: null, cards: null, imprint() {}, alone() {}, draw } as unknown as Stage, () => 80, false)
    const big = Math.hypot(size.w, size.h)
    let was: Seen | null = null
    let speed: number | null = null
    try {
      for (let at = 0; at < 8.5; at += 1 / 60) {
        seen = null
        opening.seek(at, size)
        const now = seen as Seen | null
        if (!now) continue
        const zoom: number | null = was && Math.log(now.cam.k / was.cam.k)
        if (Math.abs(now.x) > size.w / 2 || Math.abs(now.y) > size.h / 2) adrift.push(`${seed} at ${at.toFixed(2)}`)
        if (was && (Math.hypot(now.x - was.x, now.y - was.y) > big * 0.035 || (speed !== null && Math.abs(zoom! - speed) > 0.003))) jerks.push(`${seed} at ${at.toFixed(2)}`)
        speed = zoom
        was = now
      }
      if (was && atlas.circuit(was.r.i, was.r.j, make(was.r.i, was.r.j).tracks[was.r.track].from?.side ?? null, SHORT - 1)) soon.push(seed)
    } catch (e) {
      lost.push(`${seed}: ${(e as Error).message}`)
    }
  }
  all('there is a ball for the name to be about', lost, PLANES)
  all('and it is not soon back where it was, for it is ridden from then on', soon, PLANES)
  all('and it is never out of the picture', adrift, PLANES)
  all('and the camera goes from one end to the other without a jerk', jerks, PLANES)
}

/* ------------------------------------------------------------------ one at a time */

/**
 * A canvas with nothing to see on it, that minds what it is told more than a real one: that throws where a browser would,
 * and where a browser would say nothing and draw nothing, for a number that is not one.
 */
let strokes = 0
let depth = 0
const fine = (what: string, ...of: number[]) => {
  if (!of.every(Number.isFinite)) throw new Error(`${what}(${of.join(', ')})`)
}
const round = (what: string, ...of: number[]) => {
  if (of.some((r) => r < 0)) throw new Error(`${what} of ${of.join(', ')} round`)
}
const gradient = () => ({
  addColorStop(at: number, colour: string) {
    if (!(at >= 0 && at <= 1) || !colour || /NaN|undefined/.test(colour)) throw new Error(`a stop at ${at} of ${colour}`)
  },
})
class Blank {
  canvas: { width: number; height: number }
  constructor(canvas: { width: number; height: number }) {
    this.canvas = canvas
  }
  save() { depth++ }
  restore() { depth-- }
  beginPath() {}
  closePath() {}
  clip() {}
  fill() { strokes++ }
  stroke() { strokes++ }
  setLineDash(of: number[]) { fine('setLineDash', ...of) }
  arc(x: number, y: number, r: number, a: number, b: number) { fine('arc', x, y, r, a, b); round('an arc', r) }
  arcTo(a: number, b: number, c: number, d: number, r: number) { fine('arcTo', a, b, c, d, r); round('a corner', r) }
  ellipse(x: number, y: number, a: number, b: number, turn: number, from: number, to: number) { fine('ellipse', x, y, a, b, turn, from, to); round('an ellipse', a, b) }
  roundRect(x: number, y: number, w: number, h: number, r: number | number[] = 0) { fine('roundRect', x, y, w, h, ...[r].flat()); round('a rectangle', ...[r].flat()) }
  fillText(text: string, x: number, y: number) { fine(`fillText ${text}`, x, y); strokes++ }
  strokeText(text: string, x: number, y: number) { fine(`strokeText ${text}`, x, y); strokes++ }
  measureText(text: string) { return { width: text.length * 0.5, actualBoundingBoxAscent: 0.7, actualBoundingBoxDescent: 0.2, actualBoundingBoxLeft: 0, actualBoundingBoxRight: text.length * 0.5 } }
  createLinearGradient(...of: number[]) { fine('createLinearGradient', ...of); return gradient() }
  createRadialGradient(x: number, y: number, r: number, a: number, b: number, q: number) { fine('createRadialGradient', x, y, r, a, b, q); round('a gradient', r, q); return gradient() }
  createPattern() { return { setTransform() {} } }
  drawImage(of: { width: number; height: number }, ...at: number[]) {
    fine('drawImage', ...at)
    if (!of.width || !of.height) throw new Error('drawImage of nothing')
    strokes++
  }
  getTransform() { return { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 } }
  isPointInPath() { return false }
  createImageData(w: number, h: number) { return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) } }
  getImageData(_x: number, _y: number, w: number, h: number) { return this.createImageData(w, h) }
  putImageData() {}
}
for (const name of ['moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'rect', 'fillRect', 'clearRect', 'strokeRect', 'translate', 'rotate', 'scale', 'transform', 'setTransform']) {
  ;(Blank.prototype as unknown as Record<string, unknown>)[name] = (...of: number[]) => fine(name, ...of)
}
Object.assign(globalThis, {
  OffscreenCanvas: class {
    width: number
    height: number
    constructor(w: number, h: number) {
      this.width = w
      this.height = h
    }
    getContext() { return new Blank(this) }
  },
})

console.log('\none at a time')
{
  const kits = EVERY.reduce((sum, realm) => sum + REALMS[realm].kit.length, 0)
  check(`every contraption of every world is to be had, once (${kits} of ${EVERY.length})`, EACH.length === kits && new Set(EACH.map((e) => REALMS[e.realm].kit.find((c) => c.name === e.name))).size === kits)
  const slugs = EACH.map((e) => `${e.realm}/${slugOf(e.name)}`)
  all('each at an address of its own, that is only letters, numbers and dashes', slugs.filter((s, i) => slugs.indexOf(s) !== i || !/^[a-z]+\/[a-z0-9]+(-[a-z0-9]+)*$/.test(s)), slugs.length)

  const broken: string[] = []
  const gaps: string[] = []
  const late: string[] = []
  const blank: string[] = []
  const out: string[] = []
  // A tile, a desktop with the player out over it, and a phone.
  const PICTURES = [[176, 137, 176, 3], [1440, 900, 1062, 3.8], [390, 664, 390, 3.8]]
  let ways = 0
  for (const which of EACH) {
    const { on } = REALMS[which.realm].kit.find((c) => c.name === which.name)!
    for (const way of on) {
      ways++
      const at = `${which.realm}, ${which.name} (${way})`
      try {
        const s = solo(which, 'alone', way)
        const { tracks: [track], stands: [{ placed }] } = s.u
        // In from the left, and out by the side it is going to, with no cell missed on the way.
        const { cells } = track
        const step = cells.findIndex((c, i) => i > 0 && (c.x - cells[i - 1].x !== DX[cells[i - 1].out] || c.y - cells[i - 1].y !== DY[cells[i - 1].out] || c.in !== cells[i - 1].out))
        const end = cells[cells.length - 1]
        if (step >= 0 || cells[0].x >= 0 || cells[0].in !== 0 || (end.x >= 0 && end.x < W)) gaps.push(at)
        // Nothing that is in the picture as the loop comes round is in the middle of anything.
        const inside = placed.dur / placed.rate
        if (s.from > placed.start || s.from + s.loop < placed.start + inside || s.from < 0) late.push(at)
        let was: { x: number; y: number } | null = null
        const boxes = PICTURES.map(([w, h, clear, least]) => ({ ...boxOf(s, w, h, least, clear), clear }))
        for (const b of boxes) {
          // It is all in what is clear of the player, and in the middle of that.
          const right = b.x0 + b.clear / b.k
          if (s.x0 < b.x0 || s.y0 < b.y0 || s.x1 > right || s.y1 > b.y1 || !near((b.x0 + right) / 2, (s.x0 + s.x1) / 2) || !near((b.y0 + b.y1) / 2, (s.y0 + s.y1) / 2)) out.push(at)
        }
        for (let age = placed.start; age <= placed.start + inside; age += 1 / 60) {
          const p = trackAt(track, age)
          const [x, y] = [p.x + 0.5, p.y + 0.5]
          fine('a ball', x, y, p.scale)
          if (was && !p.hidden && Math.hypot(x - was.x, y - was.y) > 0.8) gaps.push(`${at} at ${(age - placed.start).toFixed(2)}`)
          was = p.hidden ? null : { x, y }
          if (!p.hidden && boxes.some((b) => x < b.x0 || x > b.x0 + b.clear / b.k || y < b.y0 || y > b.y1)) out.push(`${at}: its ball at ${(age - placed.start).toFixed(2)}`)
        }
        // On its ground, and all the way round.
        const [box] = boxes
        strokes = depth = 0
        if (way === on[0]) groundOf(s, box)
        for (let i = 0; i < 16; i++) {
          strokes = 0
          drawSolo(new Blank({ width: PICTURES[0][0], height: PICTURES[0][1] }) as unknown as G, s, box, (i / 16) * s.loop)
          if (!strokes || depth) blank.push(`${at} at ${i}/16: ${strokes} drawn, ${depth} left open`)
        }
      } catch (e) {
        broken.push(`${at}: ${(e as Error).message}`)
      }
    }
  }
  all('it can be made and drawn with nothing else there, every way that it goes', broken, ways)
  all('its ball comes in from the left, goes through, and goes out at the side', gaps, ways)
  all('with time to come and to go before it all comes round again', late, ways)
  all('there is something of it to see all the way round', blank, ways)
  all('and it is whole and in the middle, ball and all, on a tile, a desktop and a phone', out, ways)
}

console.log(failures ? `\n${failures} failed` : '\nall well')
process.exit(failures ? 1 : 0)
