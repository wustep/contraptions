// Share cards for the modes: the picture a link to Machine, Explorations, the Playground, the Builder or Theater
// unfurls with. The Shows page's and every show's come from `shows/show-cards.mjs`; the Multiverse's is not made here.
//
//   npx vite --port 8850 --strictPort            (in another terminal)
//   node scripts/mode-cards.mjs --port 8850      Machine's to public/og.png, the others' to public/<mode>/card.png
//   node scripts/mode-cards.mjs --port 8850 --only theater
//
// Each card is the mode's own stage at 1200 × 630, edge to edge, with nothing written on it and no panel: the link's
// title and line are the page's own `<head>`.
//
// Needs Playwright (`cards.mjs`).
import { args, launch, saveCard } from './cards.mjs'

const base = `http://localhost:${args.port ?? '8850'}`

/**
 * Each card: the page, the window it is seen in (CSS pixels at a scale that comes to 1200 × 630, so the strokes are
 * drawn at that size rather than scaled up), the part of it to take when not all, and the moment to stop its clock at.
 */
const CARDS = [
  {
    // The cannon has just thrown the ball, with the portal it came by, the dominoes and the bell behind it.
    mode: 'machine',
    file: 'public/og.png',
    path: '/machine/?seed=cobalt-plunger-206',
    window: [1600, 840, 0.75],
    at: 84.95,
  },
  {
    // The middle of a square sheet, whose margin is a twentieth of it: the window is that much over, and the clip inside.
    mode: 'explorations',
    path: '/explorations/?seed=amber-flywheel-812&mode=classic&theme=okazz',
    window: [1340, 1340, 1],
    clip: { x: 70, y: 355, width: 1200, height: 630 },
  },
  {
    // A world that is not in Machine's loop yet, in the snow: the ball comes down under a paraglider.
    mode: 'playground',
    path: '/playground/?world=alpine&seed=amber-flywheel-812',
    window: [1600, 840, 0.75],
    at: 27,
  },
  {
    // One piece between two portals, as the Builder shows one: the gong ringing, and the ball on its way out. The Builder
    // opens with its panel out, and the stage beside it, so the panel is put away first.
    mode: 'builder',
    path: '/builder/?seed=cobalt-plunger-206&view=piece&piece=gong',
    window: [1200, 630, 1.5],
    clip: { x: 200, y: 106, width: 800, height: 420 },
    panel: true,
    at: 2.35,
  },
  {
    // Epilogue's ovation: the two of them in the spotlight before the curtain, and a full house. A show's own frame, as
    // its own card is.
    mode: 'theater',
    path: '/theater/?show=la-la-land&take=opus5-5&music=file',
    window: [1200, 630, 1],
    still: 130.8,
  },
]

const browser = await launch()
for (const card of CARDS.filter((c) => !args.only || c.mode === args.only)) {
  const [width, height, deviceScaleFactor] = card.window
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor })
  page.on('console', (m) => { if (m.type() === 'error') console.log(`[${card.mode}]`, m.text()) })
  await page.goto(`${base}${card.path}`, { waitUntil: 'load' })
  // The picture alone: not the panel or its handle, nor the way back that the Playground stands on a world.
  await page.addStyleTag({ content: 'body * { visibility: hidden !important; } #stage canvas { visibility: visible !important; }' })
  await page.waitForTimeout(3000)
  if (card.panel) await page.keyboard.press('p')
  if (card.at !== undefined) {
    await page.evaluate((t) => {
      const mode = window.rube ?? window.builder
      mode.setPaused(true)
      mode.seek(t)
    }, card.at)
  }
  await page.waitForTimeout(1500)
  const png = card.still === undefined
    ? await page.screenshot({ clip: card.clip })
    : Buffer.from((await page.evaluate((t) => window.shows.still(t, 1200, 630), card.still)).split(',')[1], 'base64')
  await saveCard(page, card.file ?? `public/${card.mode}/card.png`, png)
  await page.close()
}
await browser.close()
