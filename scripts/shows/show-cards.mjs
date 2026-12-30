// Share cards for Shows: the picture a link to a show unfurls with (`apps/rube/src/shows/share.ts`).
//
//   npx vite --port 8850 --strictPort            (in another terminal)
//   node scripts/shows/show-cards.mjs --port 8850      every take at its `still`, to public/shows/<work>/<take>.png,
//                                                and the Shows page's own card, public/shows/card.png
//   node scripts/shows/show-cards.mjs --port 8850 --only bolero/opus55,shows      only those (`shows` is the page's own)
//   node scripts/shows/show-cards.mjs --port 8850 --sheet interstellar/opus55 [--from 0 --to 291 --n 24] --out sheet.png
//                                                a contact sheet of one take, to choose its still
//
// Each card is the show's own frame at 1200 × 630 (the show's camera; the wider frame sees a little more world
// round its 16:9), with nothing written on it: the link's title and line are the page's (`vite.config.ts`).
// The Shows page's card is four shows' stills, two by two.
//
// Needs Playwright (`cards.mjs`).
import { args, launch, saveCard } from '../cards.mjs'

const base = `http://localhost:${args.port ?? '8850'}`
/** The four shows on the Shows page's own card, in reading order: by day and by night, turn about. */
const FOUR = ['merry-go-round/opus55', 'gymnopedie/opus55', 'mountain-king/opus55-spark', 'married-life/opus55']
/** Takes with small pieces in a wide frame: their cards are taken through the page's own Zoom, or they are hairlines in a feed. */
const CLOSE = ['clair-de-lune/take-b', 'premiere-arabesque/take-b', 'orchestrion/opus55']

const browser = await launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 })
page.on('console', (m) => { if (m.type() === 'error') console.log('[page]', m.text()) })
await page.goto(`${base}/shows/?music=file`)
await page.waitForFunction(() => window.shows && !window.shows.state().loading, null, { timeout: 60000 })

/** Open a take, stopped, and wait for it to be on the stage. */
async function open(id) {
  const [work, take] = id.split('/')
  await page.evaluate(async ([w, t]) => {
    await window.shows.open(w, t)
    window.shows.pause()
    window.shows.setMuted(true)
  }, [work, take])
  const state = await page.evaluate(() => window.shows.state())
  if (state.version !== id || state.failed) throw new Error(`${id} would not open: ${state.failed || state.version}`)
  return state
}
const still = (t, w, h) => page.evaluate(([t, w, h]) => window.shows.still(t, w, h), [t, w, h])
/** A take's card. A show may still be painting parts of itself (Rally's rooms), so it is taken when two in a row agree. */
async function card(id, t) {
  await open(id)
  await page.evaluate((on) => window.shows.setZoom(on), CLOSE.includes(id))
  let now = await still(t, 1200, 630)
  for (let n = 0; n < 10; n++) {
    await page.waitForTimeout(600)
    const next = await still(t, 1200, 630)
    if (next === now) break
    now = next
  }
  return now
}
const save = (file, dataUrl) => saveCard(page, file, Buffer.from(dataUrl.split(',')[1], 'base64'))
/** Cells drawn two-dimensionally into one PNG, in the page. */
const grid = (cells, cols, w, h, labels) => page.evaluate(async ([cells, cols, w, h, labels]) => {
  const rows = Math.ceil(cells.length / cols)
  const c = document.createElement('canvas')
  c.width = cols * w
  c.height = rows * h
  const g = c.getContext('2d')
  g.imageSmoothingQuality = 'high'
  for (const [i, url] of cells.entries()) {
    const img = new Image()
    img.src = url
    await img.decode()
    const x = (i % cols) * w
    const y = Math.floor(i / cols) * h
    g.drawImage(img, x, y, w, h)
    if (labels) {
      g.fillStyle = 'rgba(0,0,0,0.6)'
      g.fillRect(x, y, 64, 22)
      g.fillStyle = '#fff'
      g.font = '14px monospace'
      g.fillText(labels[i], x + 6, y + 16)
    }
  }
  return c.toDataURL('image/png')
}, [cells, cols, w, h, labels ?? null])

if (args.sheet) {
  const state = await open(args.sheet)
  const n = Number(args.n ?? 24)
  const from = Number(args.from ?? 0)
  const to = Number(args.to ?? state.duration)
  const times = Array.from({ length: n }, (_, i) => from + ((to - from) * i) / Math.max(1, n - 1))
  const cells = []
  for (const t of times) cells.push(await still(t, 400, 210))
  await save(args.out ?? 'sheet.png', await grid(cells, Number(args.cols ?? 4), 400, 210, times.map((t) => t.toFixed(1))))
} else {
  const works = await page.evaluate(() => window.shows.works.map((w) => ({ work: w.work, versions: w.versions.map((v) => ({ take: v.take, still: v.still })) })))
  const takes = works.flatMap((w) => w.versions.map((v) => ({ id: `${w.work}/${v.take}`, still: v.still })))
  const every = [...takes.map((v) => v.id), 'shows']
  const only = args.only?.split(',') ?? every
  const unknown = only.filter((id) => !every.includes(id))
  if (unknown.length) throw new Error(`No such take: ${unknown.join(', ')}`)
  const cards = {}
  for (const { id, still: t } of takes) {
    const wanted = only.includes(id)
    if (!wanted && !(only.includes('shows') && FOUR.includes(id))) continue
    if (typeof t !== 'number') throw new Error(`${id} has no still: add \`still\` to its .show.ts`)
    cards[id] = await card(id, t)
    if (wanted) await save(`public/shows/${id}.png`, cards[id])
  }
  if (only.includes('shows')) await save('public/shows/card.png', await grid(FOUR.map((id) => cards[id]), 2, 600, 315))
}
await browser.close()
