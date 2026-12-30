// Render the same artwork, fonts and wordmark as the site. Commit the JPEGs so
// a normal production build doesn't need Chrome or any external image service.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { load } from 'cheerio'
import { chromium } from 'playwright-core'

const $ = load(readFileSync('index.html', 'utf8'))
const css = readFileSync('scripts/cards.css', 'utf8')
const colors = {
  ontime: '#ffbfb2',
  tabler: '#aec7ff',
  sam: '#ffcf90',
  paraf: '#ffcccb',
  wecic: '#94ccff',
  duwit: '#cae18a',
  'kepala-bantal': '#b6bbff',
  oceanmall: '#aacdff',
  wms: '#ffc478',
  helpdesk: '#ffd2aa',
  'ocean-space': '#bed8ee',
  lms: '#aedbbd',
  unboxing: '#c6afff',
  krsan: '#bfbaff',
  'filament-document': '#ffbb8d',
  'filament-ai-assistant': '#c3baff',
  'wag-hub': '#88eac5',
}
const cards = []
for (const node of $('.case, .work-list a[data-slug]')) {
  const card = $(node)
  const id = card.attr('data-open') || card.attr('data-slug')
  const art = card.children().first().clone()
  art.find('img').addBack('img').removeAttr('loading srcset sizes decoding')
  cards.push({
    id,
    title: card.attr('data-name') || card.find('strong').text(),
    caption: card.attr('data-summary') || card.children('span').last().text(),
    label: card.attr('data-type'),
    color: colors[id],
    art: '<div class="work-thumb">' + $.html(art) + '</div>',
  })
}
const image = (file) => '<img src="assets/' + file + '" alt="">'
const keys = (left, right) =>
  '<div class="keys">' +
  image(left + '.webp') +
  image(right + '.webp') +
  '</div>'
cards.push(
  {
    id: 'beranda',
    title:
      'Dari <span>ide' +
      image('pen.svg') +
      '</span> ke<br>produk <em>digital.</em>',
    color: '#ffdbce',
    art: keys('logo-key', 'code-key'),
  },
  {
    id: 'karya',
    title: 'Semua<br><em>karya.</em>',
    color: '#c8c5ff',
    art:
      '<div class="stack">' +
      ['tabler', 'ontime', 'duwit']
        .map((id) => cards.find((c) => c.id === id).art)
        .join('') +
      '</div>',
  },
  {
    id: 'desain-ui-ux',
    label: 'Layanan',
    title: 'Desain<br><em>UI/UX.</em>',
    color: '#ffd0c3',
    art: image('layanan-desain.webp'),
  },
  {
    id: 'pengembangan-web',
    label: 'Layanan',
    title: 'Pengembangan<br><em>web.</em>',
    color: '#bbd1ff',
    art: image('layanan-web.webp'),
  },
  {
    id: 'aplikasi-seluler-dan-desktop',
    label: 'Layanan',
    title: 'Aplikasi seluler<br><em>&amp; desktop.</em>',
    color: '#b6e6d6',
    art: image('layanan-aplikasi.webp'),
  },
  {
    id: 'di-balik-nama-mekaya',
    label: 'Catatan studio',
    title: 'Di balik nama<br><em>Mekaya.</em>',
    color: '#ffada6',
    art: image('solid.webp'),
  },
  {
    id: 'duwit-tanpa-internet',
    label: 'Catatan studio',
    title: 'Pakai Duwit<br>tanpa <em>internet?</em>',
    color: '#d5eb9d',
    art: image('ponsel.svg'),
  },
  {
    id: 'merancang-aplikasi-untuk-keyboard',
    label: 'Catatan studio',
    title: 'Desain untuk<br>pengguna<br><em>keyboard.</em>',
    color: '#b7ccff',
    art: keys('command', 'k-key'),
  },
)

mkdirSync('public/og', { recursive: true })
const browser = await chromium.launch(
  process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: 'chrome' },
)
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.route('**/*', (route) => {
    const { pathname } = new URL(route.request().url())
    if (pathname === '/')
      return route.fulfill({
        contentType: 'text/html',
        body:
          '<!doctype html><html lang="id"><meta charset="utf-8"><link rel="stylesheet" href="/style.css"><style>' +
          css +
          '</style><body></body></html>',
      })
    if (pathname.startsWith('/assets/') || pathname === '/style.css')
      return route.fulfill({ path: '.' + pathname })
    return route.abort()
  })
  await page.goto('http://cards.test/')
  for (const { id, title, caption, label, art, color } of cards) {
    if (!color) throw Error('Missing palette for ' + id)
    await page.evaluate(
      async ({ id, title, caption, label, art, color }) => {
        const body = document.body
        body.id = id
        body.className = caption ? 'project' : 'feature'
        body.style.setProperty('--wash', color)
        body.innerHTML = `
        <img class="brand" src="/assets/mekaya-ink.svg" alt="">
        <main><h1></h1><p></p></main>
        <figure>${art}</figure>
        <footer>mekayastudio.com ${label ? '<i></i>' : ''}<b></b></footer>`
        const heading = body.querySelector('h1')
        if (caption) heading.textContent = title
        else heading.innerHTML = title
        body.querySelector('p').textContent = caption || ''
        body.querySelector('b').textContent = label || ''
        await Promise.all([...document.images].map((img) => img.decode()))
        await document.fonts.ready
        let size = parseFloat(getComputedStyle(heading).fontSize)
        while (heading.scrollWidth > heading.clientWidth && size > 52)
          heading.style.fontSize = --size + 'px'
        if (
          heading.scrollWidth > heading.clientWidth ||
          body.querySelector('main').offsetHeight > 345
        )
          throw Error('Text overflow on ' + id)
      },
      { id, title, caption, label, art, color },
    )
    const data = await page.screenshot({
      type: 'jpeg',
      quality: 91,
      animations: 'disabled',
    })
    writeFileSync('public/og/' + id + '.jpg', data)
  }
  console.log('Rendered', cards.length, 'social previews')
} finally {
  await browser.close()
}
