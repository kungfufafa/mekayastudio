// Run on the final build, without executing the site's JavaScript.
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { load } from 'cheerio'
import { origin } from './site.js'

const read = (file) => readFileSync('dist/' + file, 'utf8')
const sitemap = load(read('sitemap.xml'), { xml: true })
const urls = sitemap('urlset > url > loc')
  .toArray()
  .map((n) => sitemap(n).text())
assert.equal(new Set(urls).size, urls.length, 'Duplicate URLs in sitemap')
assert.ok(read('robots.txt').includes('Sitemap: ' + origin + '/sitemap.xml'))
const seen = new Set()
const titles = new Set()
const descriptions = new Set()
const assets = new Set()
const pending = new Set([origin + '/'])

function checkFile(value, current) {
  const url = new URL(value, current)
  if (url.origin !== origin) return
  const file = 'dist' + decodeURIComponent(url.pathname)
  assert.ok(
    statSync(file, { throwIfNoEntry: false })?.isFile(),
    current + ' → ' + value,
  )
  assets.add(file)
}

for (const url of pending) {
  assert.ok(urls.includes(url), 'Missing from sitemap: ' + url)
  const $ = load(read(new URL(url).pathname.slice(1) + 'index.html'))
  const value = (selector, attr = 'content') => {
    const tag = $(selector)
    assert.equal(tag.length, 1, url + ' → ' + selector)
    const v = attr ? tag.attr(attr) : tag.text().trim()
    assert.ok(v && !v.includes('undefined'), url + ' → ' + selector)
    return v
  }
  const title = value('title', null)
  const description = value('meta[name="description"]')
  assert.ok(
    !titles.has(title) && !descriptions.has(description),
    'Duplicate metadata: ' + url,
  )
  titles.add(title)
  descriptions.add(description)
  value('h1', null)
  assert.equal(value('link[rel="canonical"]', 'href'), url)
  assert.equal(value('meta[property="og:url"]'), url)
  assert.equal(value('meta[property="og:title"]'), title)
  assert.equal(value('meta[name="twitter:description"]'), description)
  assert.equal(value('meta[name="twitter:card"]'), 'summary_large_image')
  const image = value('meta[property="og:image"]')
  assert.equal(image, value('meta[name="twitter:image"]'))
  checkFile(image, url)
  const schema = JSON.parse(value('script[type="application/ld+json"]', null))
  assert.equal(schema.url, url)
  assert.equal(schema['@context'], 'https://schema.org')
  assert.ok(schema['@type'])
  assert.equal($('img:not([alt])').length, 0, 'Missing image alt: ' + url)
  $(
    'img[src], script[src], link[rel="icon"], link[rel="stylesheet"], link[rel="preload"]',
  ).each((_, node) => checkFile(node.attribs.src || node.attribs.href, url))
  for (const [, path] of $.html().matchAll(
    /(?:^|[",( ])(\/assets\/[^", )]+)/gm,
  ))
    checkFile(path, url)
  $('a[href]').each((_, node) => {
    const link = new URL(node.attribs.href, url)
    if (link.origin === origin) pending.add(origin + link.pathname)
  })
  seen.add(url)
}
for (const url of urls) assert.ok(seen.has(url), 'Unlinked URL: ' + url)
console.log(
  'SEO checks passed for',
  seen.size,
  'pages and',
  assets.size,
  'local assets',
)
