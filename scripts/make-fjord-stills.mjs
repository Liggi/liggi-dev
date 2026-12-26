// Saves the stills that show before the fjord starts moving. Run it whenever src/landscape changes:
//   npx playwright-core install chromium-headless-shell   (once)
//   npm run build && npm start   (in one terminal)
//   node scripts/make-fjord-stills.mjs [http://localhost:3000]
import { writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'

const HOURS = { 19.3: 'dusk', 20.8: 'night' } // as in src/landscape/pictures.ts
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 1800 } })
// noon, so that the homepage shows dusk above and night in the posts below
await page.clock.setFixedTime(new Date(2026, 0, 1, 12))
await page.addInitScript(() => {
  window.stills = {}
  const Painter = window.Worker
  window.Worker = class extends Painter {
    constructor(...args) {
      super(...args)
      this.addEventListener('message', ({ data: { hour, picture } }) => {
        const canvas = document.createElement('canvas')
        canvas.width = picture.width
        canvas.height = picture.height
        canvas.getContext('2d').drawImage(picture, 0, 0)
        window.stills[hour] ??= canvas.toDataURL('image/png')
      })
    }
  }
})
await page.goto(process.argv[2] ?? 'http://localhost:3000')
await page.waitForFunction(() => Object.keys(window.stills).length === 2)
for (const [hour, url] of Object.entries(await page.evaluate(() => window.stills))) {
  await writeFile(`public/fjord/${HOURS[hour]}.png`, Buffer.from(url.split(',')[1], 'base64'))
}
await browser.close()
