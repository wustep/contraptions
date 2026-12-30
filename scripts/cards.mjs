// What the card and icon scripts share: the browser they draw with, and how a card is written.
//
// Needs Playwright. It is not a dependency of the site: point PLAYWRIGHT at a copy (a module path), or let this find
// the one `npx playwright` keeps. PW_CHROME names a browser to run it with.
import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname } from 'node:path'
import { palettePng } from './palette-png.mjs'

const require = createRequire(import.meta.url)
function playwright() {
  if (process.env.PLAYWRIGHT) return require(process.env.PLAYWRIGHT)
  try {
    return require('playwright')
  } catch {}
  const cache = `${homedir()}/.npm/_npx`
  for (const d of existsSync(cache) ? readdirSync(cache) : []) {
    const at = `${cache}/${d}/node_modules/playwright`
    if (existsSync(`${at}/package.json`)) return require(at)
  }
  throw new Error('Playwright not found: set PLAYWRIGHT to its module path, or run `npx playwright install chromium` once.')
}

/** The browser Playwright keeps, or, when this copy of it wants one not downloaded, any headless Chromium it has. */
export async function launch() {
  const pw = playwright()
  if (process.env.PW_CHROME) return pw.chromium.launch({ executablePath: process.env.PW_CHROME })
  try {
    return await pw.chromium.launch()
  } catch (err) {
    const cache = `${homedir()}/Library/Caches/ms-playwright`
    const shells = existsSync(cache) ? readdirSync(cache).filter((d) => d.startsWith('chromium_headless_shell-')).sort().reverse() : []
    for (const d of shells) {
      for (const sub of readdirSync(`${cache}/${d}`)) {
        const exe = `${cache}/${d}/${sub}/chrome-headless-shell`
        if (existsSync(exe)) return pw.chromium.launch({ executablePath: exe })
      }
    }
    throw err
  }
}

/** `--name value` and bare `--name`, off the command line. */
export const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, all) => {
  if (a.startsWith('--')) acc.push([a.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : 'true'])
  return acc
}, []))

/** Past this a card is written in 256 colours, which come to 760 KB at the very most: a grained sky in full colour can be twice that. */
const HEAVY = 900_000

/** `png` (a Buffer) to `file`. `page` is any page of the browser: a heavy card is read back through it. */
export async function saveCard(page, file, png) {
  let out = png
  if (png.length > HEAVY) {
    const { w, h, rgba } = await page.evaluate(async (url) => {
      const img = new Image()
      img.src = url
      await img.decode()
      const c = document.createElement('canvas')
      c.width = img.naturalWidth
      c.height = img.naturalHeight
      const g = c.getContext('2d')
      g.drawImage(img, 0, 0)
      const { data } = g.getImageData(0, 0, c.width, c.height)
      let s = ''
      for (let i = 0; i < data.length; i += 32768) s += String.fromCharCode(...data.subarray(i, i + 32768))
      return { w: c.width, h: c.height, rgba: btoa(s) }
    }, `data:image/png;base64,${png.toString('base64')}`)
    out = palettePng(Buffer.from(rgba, 'base64'), w, h)
  }
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, out)
  console.log(`  ${file}  ${Math.round(out.length / 1000)} KB${out === png ? '' : ` (${Math.round(png.length / 1000)} KB in full colour)`}`)
}
