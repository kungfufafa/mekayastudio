// Test locally against the built site. No links are submitted to messaging apps.
import assert from 'node:assert/strict'
import { load } from 'cheerio'
import { readFileSync } from 'node:fs'
import { origin, previewUrl } from './metadata.js'
import redirects from './redirects.js'

for (const host of [
  'http://mekayastudio.com',
  'http://www.mekayastudio.com',
  'https://www.mekayastudio.com',
]) {
  for (const route of [
    '/',
    '/karya/kepala-bantal/?v=2&test=a%20b',
    '/og/beranda.jpg?v=abc',
  ]) {
    const response = redirects.fetch(new Request(host + route))
    assert.equal(response.status, 301)
    assert.equal(
      response.headers.get('Location'),
      'https://mekayastudio.com' + route,
    )
  }
}

const base = new URL(process.argv[2] || 'http://127.0.0.1:8787')
const sitemap = load(readFileSync('dist/sitemap.xml', 'utf8'), { xml: true })
const paths = sitemap('url > loc')
  .toArray()
  .map((n) => new URL(sitemap(n).text()).pathname)
const clients = [
  'WhatsApp/2.22.20.72 A',
  'WhatsApp/2.22.19.78 I',
  'WhatsApp/2.2236.3 N',
]
for (const agent of clients) {
  const options = {
    headers: { 'User-Agent': agent, 'Accept-Language': 'id' },
    redirect: 'error',
  }
  for (const path of [...paths, '/?v=2']) {
    const result = await fetch(new URL(path, base), options)
    assert.equal(result.status, 200, path)
    assert.match(result.headers.get('content-type'), /^text\/html/)
    const $ = load((await result.text()).split('</head>')[0])
    const prop = (name) => $('meta[property="og:' + name + '"]').attr('content')
    assert.equal(prop('url'), origin + path.split('?')[0])
    assert.ok(prop('title') && prop('description'))
    const image = new URL(prop('image'))
    assert.equal(image.href, previewUrl(path.split('?')[0]))
    assert.equal(image.origin, origin)
    const jpeg = await fetch(
      new URL(image.pathname + image.search, base),
      options,
    )
    assert.equal(jpeg.status, 200, image.href)
    assert.match(jpeg.headers.get('content-type'), /^image\/jpeg/)
    assert.ok(
      readFileSync('dist' + image.pathname).equals(
        Buffer.from(await jpeg.arrayBuffer()),
      ),
    )
  }
  console.log(agent, paths.length + 1, 'HTML + image pairs passed')
}

if (base.origin === 'https://mekayastudio.com') {
  for (const host of [
    'http://mekayastudio.com',
    'http://www.mekayastudio.com',
    'https://www.mekayastudio.com',
  ]) {
    const path = '/karya/kepala-bantal/?v=2'
    const res = await fetch(host + path, { redirect: 'manual' })
    assert.ok([301, 308].includes(res.status), host)
    assert.equal(res.headers.get('location'), base.origin + path)
  }
}
for (const path of ['/robots.txt', '/sitemap.xml']) {
  const result = await fetch(new URL(path, base), { redirect: 'error' })
  assert.equal(result.status, 200, path)
  const text = await result.text()
  if (path === '/robots.txt')
    assert.ok(text.includes('Sitemap: ' + origin + '/sitemap.xml'))
  else
    assert.equal(text.trim(), readFileSync('dist/sitemap.xml', 'utf8').trim())
}
console.log('Sitemap and robots.txt OK')
