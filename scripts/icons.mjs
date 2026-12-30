// The tab icons. `public/icons/<page>.svg` is the drawing, made by hand; this writes the sizes a browser that does not
// take an SVG wants, from it:
//
//   node scripts/icons.mjs
//
//   public/icons/<page>-32.png    the tab, where SVG icons are not taken
//   public/icons/<page>-180.png   the home screen (apple-touch-icon): square to its corners, since iOS rounds them
//   public/favicon.ico            16, 32 and 48 px of Machine's, the site's own mark, for whatever asks the root for one
//
// The family: a 32 × 32 paper tile, one flat orange ball of radius 6, and one solid ink shape that says the page. No
// outlines, since at 16 px they are all that is left. The Multiverse keeps its two worlds and its blue ball.
//
// Needs Playwright (`cards.mjs`).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { launch } from './cards.mjs'

const dir = 'public/icons'
const browser = await launch()
const page = await browser.newPage()

/** An SVG at `size` px, as a PNG with nothing behind it. */
async function draw(svg, size) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<style>body { margin: 0 } svg { display: block; width: 100vw; height: 100vh }</style>${svg}`)
  return page.screenshot({ omitBackground: true })
}

/** PNGs of one picture as an .ico: a directory of sizes, then the PNGs as they are. */
function ico(sizes) {
  const head = Buffer.alloc(6 + 16 * sizes.length)
  head.writeUInt16LE(1, 2)
  head.writeUInt16LE(sizes.length, 4)
  let at = head.length
  sizes.forEach(({ size, png }, i) => {
    const e = 6 + 16 * i
    head[e] = size
    head[e + 1] = size
    head.writeUInt16LE(1, e + 4)
    head.writeUInt16LE(32, e + 6)
    head.writeUInt32LE(png.length, e + 8)
    head.writeUInt32LE(at, e + 12)
    at += png.length
  })
  return Buffer.concat([head, ...sizes.map((s) => s.png)])
}

for (const file of readdirSync(dir).filter((f) => f.endsWith('.svg'))) {
  const name = file.slice(0, -4)
  const svg = readFileSync(`${dir}/${file}`, 'utf8')
  if (!svg.includes(' rx="7"')) throw new Error(`${file}: no rounded tile (rx="7") to square off for the home screen`)
  writeFileSync(`${dir}/${name}-32.png`, await draw(svg, 32))
  writeFileSync(`${dir}/${name}-180.png`, await draw(svg.replace(' rx="7"', ''), 180))
  if (name === 'machine') {
    const sizes = []
    for (const size of [16, 32, 48]) sizes.push({ size, png: await draw(svg, size) })
    writeFileSync('public/favicon.ico', ico(sizes))
  }
  console.log(`  ${name}`)
}
await browser.close()
