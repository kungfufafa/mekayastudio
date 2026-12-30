import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { load } from 'cheerio'

const baseURL = process.argv[2] || 'http://127.0.0.1:8787'
const sitemap = load(readFileSync('dist/sitemap.xml', 'utf8'), { xml: true })
const paths = sitemap('url > loc')
  .toArray()
  .map((n) => new URL(sitemap(n).text()).pathname)
const browser = await chromium.launch(
  process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: 'chrome' },
)
try {
  for (const [width, height] of [
    [390, 844],
    [768, 1024],
    [1440, 900],
    [320, 640],
  ]) {
    const page = await browser.newPage({
      baseURL,
      viewport: { width, height },
      hasTouch: width < 1000,
      reducedMotion: 'reduce',
    })
    page.setDefaultTimeout(8000)
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push([r.status(), r.url()])
    })
    for (const path of paths) {
      const res = await page.goto(path)
      assert.equal(res.status(), 200, path)
      const result = await page.evaluate(async () => {
        await document.fonts.ready
        const pictures = [...document.images].filter(
          (i) => i.getBoundingClientRect().width > 0,
        )
        for (const img of pictures) img.loading = 'eager'
        await Promise.all(pictures.map((img) => img.decode()))
        const trail = document.querySelector('.trail')
        if (trail) {
          const box = trail.getBoundingClientRect()
          if (
            !box.height ||
            box.bottom >
              document.querySelector('h1').getBoundingClientRect().top
          )
            throw Error('Breadcrumb overlaps content: ' + location.pathname)
        }
        return {
          width: document.documentElement.scrollWidth,
          outside: [
            ...document.querySelectorAll(
              '.publication main :is(h1, h2, p, a), .publication header a, .publication footer a',
            ),
          ]
            .filter((el) => {
              const rect = el.getBoundingClientRect()
              return rect.left < -1 || rect.right > innerWidth + 1
            })
            .map((el) => el.textContent.trim().slice(0, 45)),
        }
      })
      assert.equal(result.width, width, path + ' overflows at ' + width)
      assert.deepEqual(result.outside, [], path + ' clipped text at ' + width)
      if (
        process.env.SCREENSHOTS &&
        [
          '/',
          '/karya/kepala-bantal/',
          '/karya/',
          '/karya/filament-ai-assistant/',
          '/layanan/desain-ui-ux/',
        ].includes(path)
      ) {
        const slug = path.split('/').at(-2) || 'home'
        await page.screenshot({
          path: process.env.SCREENSHOTS + '/' + slug + '-' + width + '.png',
          fullPage: !['/', '/karya/'].includes(path),
        })
      }
    }
    await page.goto('/')
    await page.locator('.play').click()
    assert.equal(await page.locator('#film .frame.show').count(), 6)
    await page.locator('#film .dismiss').click()
    await page.locator('.index-trigger').click()
    await page.getByRole('button', { name: 'Animasi', exact: true }).click()
    await page.locator('.work-list [data-slug="kepala-bantal"]').click()
    await page.waitForURL('**/karya/kepala-bantal/')
    assert.equal(
      await page.locator('article a[href*=instagram]').getAttribute('href'),
      'https://www.instagram.com/kepalabantal.id/',
    )
    await page.locator('.trail a').first().click()
    await page.locator('.find').click()
    await page.locator('#query').fill('OceanMall')
    await page.locator('.results a').first().click()
    await page.waitForURL('**/karya/oceanmall/')
    await page.goto('/karya/')
    await page.getByRole('button', { name: 'Animasi', exact: true }).click()
    assert.equal(await page.locator('.work-list > a:visible').count(), 1)
    await page.goto('/#karya/tabler')
    await page.locator('#reader[open]').waitFor()
    await page.keyboard.press('Escape')
    await page.locator('#reader').waitFor({ state: 'hidden' })
    assert.deepEqual(errors, [])
    console.log(width, paths.length, 'routes + gallery, search and modal OK')
    await page.close()
  }
} finally {
  await browser.close()
}
