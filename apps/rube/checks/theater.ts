/**
 * Theater: its door (on the Shows player, not the switch), and
 * its running order (every take once a round, no take twice running across
 * a reshuffle, a pool that changes mid-round). Run from `check:shows`.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { modeFromPath } from '../../../src/ui/mode-path'
import { HIDDEN_LINKS, MODE_LINKS, tabOf } from '../../../src/ui/shell'
import { createPlaylist } from '../src/shows/playlist'
import { favoriteTakes, favorites, type Work } from '../src/shows/registry'

type Check = (name: string, ok: boolean, detail?: string) => void

/** A seeded die (mulberry32), so a failure is the same failure every run. */
function dice(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function checkTheater(check: Check, works: Work[]): void {
  console.log('\ntheater: the door')
  const tab = HIDDEN_LINKS.find((m) => m.mode === 'theater')
  check('Theater is a mode, at /theater/', tab?.path === '/theater/' && tab.label === 'Theater')
  check('it is not a tab: the switch is the four, and it lights Shows', MODE_LINKS.every((m) => m.mode !== 'theater') && tabOf('theater') === 'shows' && tabOf('shows') === 'shows')
  check('its address is its mode, with or without the slash', modeFromPath('/theater/') === 'theater' && modeFromPath('/theater') === 'theater' && modeFromPath('/theater/index.html') === 'theater')
  check('Shows\' own addresses are still Shows', modeFromPath('/shows/') === 'shows' && modeFromPath('/shows/clair-de-lune/') === 'shows' && modeFromPath('/shows/cornfield-chase/opus55/') === 'shows')
  const shell = readFileSync(join(process.cwd(), 'src/ui/shell.ts'), 'utf8')
  check('the switch is the four modes, whatever has been visited', /const links = MODE_LINKS\.map\(makeLink\)/.test(shell) && !/sessionStorage\.setItem\(VISITED_STORE/.test(shell))
  const page = readFileSync(join(process.cwd(), 'theater/index.html'), 'utf8')
  check('the page loads Theater', page.includes('src="/apps/rube/src/shows/theater.ts"') && page.includes('name="robots" content="noindex"'))
  const vite = readFileSync(join(process.cwd(), 'vite.config.ts'), 'utf8')
  check('the build writes the page', vite.includes('theater: `${here}theater/index.html`'))
  const host = readFileSync(join(process.cwd(), 'src/ui/mode-host.ts'), 'utf8')
  check('a tab click into it stays in the document', host.includes("case 'theater':") && host.includes("import('../../apps/rube/src/shows/theater')"))
  const player = readFileSync(join(process.cwd(), 'apps/rube/src/shows/player.ts'), 'utf8')
  check('a show that plays through puts the next one on, where the player already stops it', /if \(playedThrough\(t\) && host\) \{\s*advance\(\)/.test(player) && /host\.next\(past\)/.test(player))
  check('in a background tab too, where no frame is drawn', /!document\.hidden \|\| !transport\) return\s*auto\.look\(\)\s*if \(playedThrough\(transport\.now\(\)\)\) advance\(\)/.test(player) && /window\.clearInterval\(behind\)/.test(player))
  check('a take that will not load, or whose music will not, is passed over: soon, and more slowly where they all fail, but in any case',
    /passing = !midway && !failures\.has\(current\) && \(!failed \|\| failures\.size \+ 1 < SKIP_FAILED\)/.test(player) &&
    /advance\(failures\)\s*\}, passing \? SKIP_AFTER : midway \? SKIP_MIDWAY : SKIP_SLOWLY\)/.test(player) &&
    /else if \(auto\.why === 'failed' \|\| auto\.why === 'dry'\) passOver\(/.test(player) && /failed = err instanceof Error[^\n]*\n\s*passOver\(\)/.test(player))
  check('one whose music stops coming midway has ten minutes to go on, since the next would fare no better',
    /const SKIP_MIDWAY = 600000/.test(player) && /passOver\(auto\.why === 'dry' && begun\)/.test(player))
  check('the next one goes on the way a link does', /if \(next\) void open\(next, true\)/.test(player))
  check('its door is on the Shows player, both ways, and T goes through it', /shell\.go\('theater', current \? `\/theater\/\?show=\$\{current\.work\}&take=\$\{current\.take\}`/.test(player) && /shell\.go\('shows', current \? showPath\(works, current\.work, current\.take\)/.test(player) && /case 't':\s*goThrough\(\)/.test(player))
  const theater = readFileSync(join(process.cwd(), 'apps/rube/src/shows/theater.ts'), 'utf8')
  check('Fullscreen is the shell\'s, in every mode, and follows Esc and the browser\'s own exit', /'Leave fullscreen \(F\)' : 'Fullscreen \(F\)'/.test(shell) && /addEventListener\('fullscreenchange', syncFullscreen\)/.test(shell) && !/requestFullscreen/.test(theater))
  check('the take going off is unloaded before the next goes on', /music\.load\(null\)\s*\n\s*stage\.set\(null\)/.test(player))

  console.log('\ntheater: the running order')
  const takes = works.flatMap((w) => w.versions.map((v) => `${v.work}/${v.take}`))
  check('the pool is every shipped take', takes.length === works.reduce((n, w) => n + w.versions.length, 0) && takes.length > 2, String(takes.length))
  check('Clair de Lune and Cornfield Chase are in it', takes.includes('clair-de-lune/take-b') && takes.some((t) => t.startsWith('cornfield-chase/')))
  {
    let roundsOk = true
    let seamsOk = true
    let seamDetail = ''
    for (let seed = 1; seed <= 200; seed++) {
      const list = createPlaylist(takes, dice(seed))
      let prev: string | null = null
      for (let round = 0; round < 6; round++) {
        const got: string[] = []
        for (let i = 0; i < takes.length; i++) got.push(list.next()!)
        if (new Set(got).size !== takes.length || got.some((g) => !takes.includes(g))) roundsOk = false
        if (prev !== null && got[0] === prev) {
          seamsOk = false
          seamDetail = `seed ${seed}, round ${round}: ${prev} twice`
        }
        prev = got[got.length - 1]
      }
    }
    check('every take once a round, over 200 seeds and 6 rounds', roundsOk)
    check('a fresh round never opens on the take that closed the last', seamsOk, seamDetail)
  }
  {
    const a = createPlaylist(['x', 'y'], dice(7))
    const seq = Array.from({ length: 20 }, () => a.next())
    check('two takes alternate, never twice running', seq.every((s, i) => i === 0 || s !== seq[i - 1]), seq.join(''))
    const one = createPlaylist(['solo'], dice(7))
    check('a pool of one plays it again', one.next() === 'solo' && one.next() === 'solo')
    const none = createPlaylist([], dice(7))
    check('an empty pool plays nothing', none.next() === null && none.peek() === null)
  }
  {
    const list = createPlaylist(['a', 'b', 'c', 'd', 'e'], dice(3))
    const up = list.peek()
    check('peek is what next gives', up !== null && list.next() === up && list.current === up)
    const played = list.current!
    const left = ['a', 'b', 'c', 'd', 'e'].filter((t) => t !== played)
    const out = left[0]
    list.setPool(['a', 'b', 'c', 'd', 'e'].filter((t) => t !== out))
    const rest = [list.next(), list.next(), list.next()]
    check('a take left out mid-round is not played', !rest.includes(out) && new Set(rest).size === 3 && !rest.includes(played), rest.join(','))
    list.setPool(['a', 'b', 'c', 'd', 'e'])
    check('let back in mid-round, it has the turn it had not had', list.next() === out)
    const fresh = createPlaylist(['a', 'b', 'c'], dice(5))
    const first = fresh.next()!
    fresh.setPool(['a', 'b', 'c'].filter((t) => t !== first))
    fresh.setPool(['a', 'b', 'c'])
    const round = [fresh.next(), fresh.next()]
    check('let back in after its turn, it waits for the next round', !round.includes(first) && new Set(round).size === 2, `${first}: ${round.join(',')}`)
  }
  {
    // What has failed, the one that is on among it, as it gets to be more and more; and then that again, all of it.
    const pool = ['a', 'b', 'c', 'd', 'e']
    const wrong: string[] = []
    for (let seed = 1; seed <= 200; seed++) {
      const list = createPlaylist(pool, dice(seed))
      for (let n = seed % 7; n > 0; n--) list.next()
      const past = new Set([list.next()!])
      while (past.size < pool.length) {
        const id = list.next(past)!
        if (past.has(id)) wrong.push(`seed ${seed}: ${id} after ${[...past].join('')}`)
        past.add(id)
      }
      const again = Array.from({ length: 30 }, () => list.next(past))
      if (again.some((id, i) => !id || (i > 0 && id === again[i - 1])) || new Set(again).size !== pool.length) wrong.push(`seed ${seed}: then ${again.join('')}`)
    }
    check('what has just failed loses its turn to anything that has not, and where all of it has it comes round again', !wrong.length, wrong.slice(0, 3).join('; '))
  }
  {
    const list = createPlaylist(['a', 'b', 'c'], dice(11))
    list.play('b')
    const round = [list.next(), list.next()]
    check('a take put on out of turn has had its turn this round', !round.includes('b') && new Set(round).size === 2, round.join(','))
  }

  console.log('\ntheater: favourites by default')
  {
    const favs = favoriteTakes(works)
    const ids = favs.map((v) => `${v.work}/${v.take}`)
    check('one take for each favourite work, in rank order', favs.length > 0 && favs.map((v) => v.work).join() === favorites(works).map((w) => w.work).join(), ids.join(', '))
    check('a favourite work plays its starred take, where one is starred', favorites(works).every((w) => {
      const starred = w.versions.find((v) => v.favorite)
      return !starred || ids.includes(`${w.work}/${starred.take}`)
    }))
    const epilogue = works.find((w) => w.work === 'la-la-land')
    check('Epilogue plays its Opus 5.5 take, not Fable\'s', !epilogue || (ids.includes('la-la-land/opus5-5') && !ids.some((id) => id.startsWith('la-la-land/') && id !== 'la-la-land/opus5-5')), ids.filter((id) => id.startsWith('la-la-land/')).join())
    check('every favourite take is a shipped take', ids.every((id) => takes.includes(id)))
    const theater = readFileSync(join(process.cwd(), 'apps/rube/src/shows/theater.ts'), 'utf8')
    check('every take is listed; a first visit has only the favourites ticked', /const ON_STORE = 'contraptions:theater:on'/.test(theater) && /if \(!v\) return defaultOn\(\)/.test(theater) && /new Set\(favoriteIds\.size \? favoriteIds : takes\.map\(idOf\)\)/.test(theater) && /favoriteTakes\(works\)/.test(theater))
    check('no separate Favourites / All shows switch', !/segmented|SET_STORE|All shows/.test(theater))
    check('favourites are starred in the list, as in the picker', /favoriteIds\.has\(id\) \? \[el\('span', \{ class: 'pool-star'/.test(theater) && /icon\(ICON\.star\)/.test(theater))
    check('the ticked set is remembered, and never empty', /writeOn\(on\)/.test(theater) && /else if \(on\.size > 1\) on\.delete\(id\)/.test(theater) && /return on\.size \? on : defaultOn\(\)/.test(theater))
  }
}
