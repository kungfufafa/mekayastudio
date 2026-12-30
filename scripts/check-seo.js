// Run on the final build, without executing the site's JavaScript.
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { load } from 'cheerio'
import { createHash } from 'node:crypto'
import { imageSize } from 'image-size'
import { origin } from './metadata.js'
import { projects } from './projects.js'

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
const previews = new Set()
const projectUrls = Object.keys(projects).map(
  (slug) => origin + '/karya/' + slug + '/',
)
for (const url of projectUrls)
  assert.ok(urls.includes(url), 'Project missing: ' + url)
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
  const html = read(new URL(url).pathname.slice(1) + 'index.html')
  const $ = load(html)
  assert.ok(!html.includes('undefined'), url)
  assert.ok(
    Buffer.byteLength(html.split('</head>')[0]) < 300_000,
    'Head too large: ' + url,
  )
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
  assert.ok(!value('meta[name="robots"]').includes('noindex'))
  const shareTitle = value('meta[property="og:title"]')
  assert.ok(title.startsWith(shareTitle))
  assert.equal(shareTitle, value('meta[name="twitter:title"]'))
  assert.equal(
    value('meta[property="og:description"]'),
    value('meta[name="twitter:description"]'),
  )
  assert.equal(value('meta[name="twitter:card"]'), 'summary_large_image')
  const image = value('meta[property="og:image"]')
  assert.equal(image, value('meta[name="twitter:image"]'))
  assert.equal(value('meta[property="og:image:type"]'), 'image/jpeg')
  assert.equal(value('meta[property="og:image:width"]'), '1200')
  assert.equal(value('meta[property="og:image:height"]'), '630')
  assert.equal(
    value('meta[property="og:image:alt"]'),
    value('meta[name="twitter:image:alt"]'),
  )
  assert.equal(new URL(image).origin, origin)
  if (origin.startsWith('https:'))
    assert.equal(value('meta[property="og:image:secure_url"]'), image)
  checkFile(image, url)
  const bytes = readFileSync('dist' + new URL(image).pathname)
  const { width, height, type } = imageSize(bytes)
  assert.deepEqual([width, height, type], [1200, 630, 'jpg'], image)
  assert.ok(bytes.length < 600_000, 'Oversized image: ' + image)
  const hash = createHash('sha256').update(bytes).digest('hex')
  assert.equal(new URL(image).searchParams.get('v'), hash.slice(0, 12))
  assert.ok(!previews.has(hash), 'Reused social image: ' + image)
  previews.add(hash)
  const entry = sitemap('url').eq(urls.indexOf(url))
  assert.equal(entry.find('image\\:loc').text(), image)
  const schema = JSON.parse(value('script[type="application/ld+json"]', null))
  assert.equal(schema['@context'], 'https://schema.org')
  const [page, site, studio, author] = schema['@graph']
  assert.equal(page.url, url)
  assert.equal(page.name, title)
  assert.equal(page.description, description)
  assert.equal(page.primaryImageOfPage.url, image)
  assert.equal(page.isPartOf['@id'], site['@id'])
  assert.equal(site.publisher['@id'], studio['@id'])
  assert.equal(studio.member['@id'], author['@id'])
  checkFile(studio.logo, url)
  if (url !== origin + '/') {
    const crumbs = page.breadcrumb.itemListElement
    assert.equal(crumbs.at(-1).item, url)
    assert.deepEqual(
      crumbs.map((c) => c.name),
      $('.trail a, .trail [aria-current]')
        .toArray()
        .map((n) => $(n).text()),
    )
    const entity = page.mainEntity
    if (url === origin + '/karya/') {
      assert.deepEqual(
        new Set(entity.itemListElement.map((item) => item.url)),
        new Set(projectUrls),
      )
    } else {
      // A title may end with the full stop the brand sets in italics.
      assert.equal(entity.name, $('h1').text().replace(/\.$/, ''))
      assert.equal(entity.image, image)
      if (projectUrls.includes(url)) {
        assert.equal(entity['@type'], 'CreativeWork')
        // A credit to someone else is in the text as well as in the data.
        const maker = projects[url.split('/').at(-2)].creator
        if (maker) {
          assert.equal(entity.creator.name, maker)
          assert.ok(
            $('.sheet-body').text().includes(maker),
            'Missing credit: ' + url,
          )
        } else assert.equal(entity.creator['@id'], author['@id'])
        assert.ok(
          $('.sheet-body > p').length >= 3,
          'Missing project detail: ' + url,
        )
        for (const source of entity.sameAs)
          assert.ok(
            $('a')
              .toArray()
              .some((a) => a.attribs.href === source),
          )
      }
    }
  }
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
  'local assets and',
  previews.size,
  'unique JPEG previews',
)
