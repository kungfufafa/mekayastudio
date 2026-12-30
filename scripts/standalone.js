// Keep the offline, single-file preview independent of the deployed site.
import { readFileSync, writeFileSync } from 'node:fs'
import { extname } from 'node:path'
import { homeMetadata } from './site.js'

const read = (path) => readFileSync(path, 'utf8')
const mime = {
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
}
function embed(path) {
  const type = mime[extname(path)]
  if (!type) throw Error('Unsupported asset: ' + path)
  return 'data:' + type + ';base64,' + readFileSync(path, 'base64')
}

const css = read('style.css').replace(
  /url\('([^']+)'\)/g,
  (_, path) => 'url("' + embed(path) + '")',
)
const licenses = ['GeneralSans', 'InstrumentSerif', 'IBMPlexMono']
  .map((name) =>
    read('assets/fonts/' + name + '-License.txt')
      .replaceAll('\r\n', '\n')
      .replace(/ +$/gm, '')
      .trim(),
  )
  .join('\n\n')
// One file has nowhere to import from, so the shared module moves in.
const script = read('main.js').replace(
  /^import [^\n]+ from '\.\/shell\.js'\n/,
  () => read('shell.js').replace(/^export /gm, ''),
)
if (/^(import|export) /m.test(script)) throw Error('Unresolved module')
const source = read('index.html')
const page = source
  .replace(/  <link rel="preload"[^>]+>\n/g, '')
  .replace(/ srcset="[^"]+" sizes="[^"]+"/g, '')
  .replace(
    /(src|href)="(\.\/assets\/[^"]+)"/g,
    (_, attr, path) => attr + '="' + embed(path) + '"',
  )
  .replace(
    /href="\/(karya|layanan|catatan)\/[^"]+\/"([^>]+)data-open="([^"]+)"/g,
    'href="#$1/$3"$2data-open="$3"',
  )
  .replace(/href="\/karya\/[^"]+\/" data-source="([^"]+)"/g, 'href="$1"')
  .replaceAll('href="/karya/"', 'href="#semua-karya"')
  .replace(
    / +<a href="#semua-karya" class="text-link">Indeks proyek ↗<\/a>\n/,
    '',
  )
  .replace(
    '  <link rel="stylesheet" href="/style.css">',
    () => '  ' + homeMetadata(source) + '\n  <style>\n' + css + '</style>',
  )
  .replace('  <script type="module" src="./main.js"></script>\n', '')
  .replace(
    '</body>',
    () =>
      '<script type="module">\n' +
      script +
      '</script>\n' +
      '<script type="text/plain" id="font-licenses">' +
      licenses +
      '</script>\n</body>',
  )
if (page.includes('./assets/') || page.includes('src="./main.js"'))
  throw Error('Unembedded assets')
writeFileSync('MekayaStudio.html', page)
