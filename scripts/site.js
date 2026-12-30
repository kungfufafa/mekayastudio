import { load } from 'cheerio'

export const origin = new URL(
  process.env.SITE_URL || 'https://mekayastudio.com',
).origin
const studio = {
  '@type': 'Organization',
  '@id': origin + '/#studio',
  name: 'MekayaStudio',
  url: origin + '/',
  logo: origin + '/mekaya-logo.png',
  email: 'developer@mekayastudio.com',
}
const author = {
  '@type': 'Person',
  name: 'Apriansyah',
  url: 'http://apriansyah.rizqis.com/',
}
const escape = (s) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')

function metadata(path, title, description, type, extra = {}) {
  const url = origin + path
  const image = origin + '/mekaya-studio.jpg'
  const tags = {
    'og:locale': 'id_ID',
    'og:site_name': studio.name,
    'og:type': type === 'Article' ? 'article' : 'website',
    'og:title': title,
    'og:description': description,
    'og:url': url,
    'og:image': image,
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': 'Logo Mekaya dengan tombol merah dan biru',
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': image,
    'twitter:image:alt': 'Logo Mekaya dengan tombol merah dan biru',
  }
  const schema = {
    '@context': 'https://schema.org',
    '@type': type,
    url,
    name: title,
    description,
    image,
    ...(type === 'Service'
      ? { provider: studio }
      : { inLanguage: 'id', publisher: studio }),
    ...extra,
  }
  return [
    '<link rel="canonical" href="' + escape(url) + '">',
    ...Object.entries(tags).map(
      ([key, value]) =>
        '<meta ' +
        (key.startsWith('og:') ? 'property' : 'name') +
        '="' +
        key +
        '" content="' +
        escape(value) +
        '">',
    ),
    '<script type="application/ld+json">' +
      JSON.stringify(schema).replaceAll('<', '\\u003c') +
      '</script>',
  ].join('\n  ')
}

export function homeMetadata(html) {
  const $ = load(html)
  return metadata(
    '/',
    $('title').text(),
    $('meta[name=description]').attr('content'),
    'WebSite',
    {
      name: studio.name,
      author,
    },
  )
}

const projects = {
  'kepala-bantal':
    'Penonton Kepala Bantal memilih lagu dan mengusulkan konsep cerita. Apriansyah mengolahnya menjadi animasi pendek dengan bantuan AI untuk Instagram Reels.',
  oceanmall:
    'OceanMall menghubungkan etalase toko online dengan pengelolaan pesanan. Pembeli bisa memilih produk, sementara tim toko menangani pesanan yang masuk.',
  wms: 'WMS merupakan aplikasi web untuk tim gudang dan distribusi Complete Selular. Fokusnya pada pergerakan barang dari gudang hingga distribusi.',
  helpdesk:
    'Helpdesk mempertemukan pelapor dan tim dukungan dalam satu alur. Masalah dicatat sebagai tiket, lalu ditugaskan kepada petugas yang akan menanganinya.',
  'ocean-space':
    'Situs profil Ocean Space memperkenalkan grup perusahaan kepada pengunjung. Proyek ini berfokus pada penyajian informasi perusahaan di web.',
  lms: 'LMS adalah arsip digital untuk dokumen legal perusahaan. Aplikasi web ini membantu tim menyimpan dan menemukan kembali berkas legal yang mereka butuhkan.',
  unboxing:
    'Desain ulang Unboxing.id berfokus pada cara pengunjung menjelajahi katalog dan membaca informasi produk di situs.',
  krsan:
    'KRSan membantu mahasiswa yang melanjutkan studi dari D3 ke S1 mencoba susunan mata kuliah sebelum mengisi kartu rencana studi.',
  'filament-document':
    'Filament Document menyediakan dua cara untuk mengelola dokumen. Tim menggunakan panel admin, sementara aplikasi lain terhubung melalui API.',
  'filament-ai-assistant':
    'Filament AI Assistant adalah plugin untuk menambahkan asisten AI ke dalam panel Filament pada aplikasi Laravel.',
  'wag-hub':
    'WAG Hub menyatukan integrasi pesan WhatsApp untuk beberapa aplikasi. Tiap aplikasi dapat terhubung ke layanan pesan yang sama.',
}

const noteDescriptions = {
  nama: 'Apriansyah bercerita tentang lima bentuk huruf yang menyusun satu simbol Mekaya dan garis yang dipakai bersama oleh beberapa huruf.',
  offline:
    'Bagaimana Duwit menyimpan transaksi saat ponsel kehilangan sinyal? Pelajari peran SQLite dan perbedaan penyimpanan lokal dengan cadangan data.',
  keyboard:
    'Pelajari cara menguji aplikasi tanpa mouse, menyusun urutan fokus, dan mengembalikan fokus ke tombol yang tepat saat dialog ditutup.',
}

export function staticFiles(html) {
  // The modal templates and gallery are the single source for the public pages.
  const $ = load(html.replaceAll('./assets/', '/assets/'))
  const files = new Map()
  const urls = ['/']
  const works = []
  const head = $('link[rel=icon],link[rel=stylesheet],link[as=font]')
    .not('[href*=InstrumentSerif]')
    .toArray()
    .map((n) => $.html(n))
    .join('\n  ')
  const logo = $('.top .wordmark').html()

  function page(path, title, description, type, content, extra) {
    if (!path.startsWith('/') || !path.endsWith('/') || urls.includes(path))
      throw Error('Invalid path ' + path)
    urls.push(path)
    const fullTitle = title + ' — MekayaStudio'
    files.set(
      path.slice(1) + 'index.html',
      `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(fullTitle)}</title>
  <meta name="description" content="${escape(description)}">
  ${metadata(path, fullTitle, description, type, extra)}
  ${head}
</head>
<body class="publication">
  <a href="#isi" class="skip">Lewati navigasi</a>
  <header><a class="wordmark" href="/" aria-label="MekayaStudio, beranda">${logo}</a><a class="text-link" href="/#kontak">Mari ngobrol ↗</a></header>
  <main id="isi">${content}</main>
  <footer><a href="/">← Beranda</a><a href="/karya/">Semua karya</a><a href="/#catatan">Catatan</a></footer>
</body>
</html>\n`,
    )
  }

  function project(card, path, title, summary, body) {
    const cover = card.children().first().clone()
    const pictures = cover.find('img').addBack('img')
    pictures.attr('loading', 'lazy').removeAttr('fetchpriority')
    if (cover.is('.app-art'))
      pictures.attr(
        'sizes',
        '(max-width: 620px) 47vw, (max-width: 960px) 23vw, 25vw',
      )
    const thumbnail = $.html(cover)
    works.push({ path, title, thumbnail, summary })
    pictures.removeAttr('loading').removeAttr('decoding')
    if (cover.is('.app-art'))
      pictures.attr('sizes', '(max-width: 760px) 48vw, 420px')
    if (cover.is('.reel-covers')) pictures.attr('sizes', 'min(30vw, 250px)')
    const description = load(body, null, false)('p').first().text()
    page(
      path,
      title + ' · ' + summary,
      description,
      'CreativeWork',
      `
    <article>
      <a class="section-link" href="/karya/">← Semua karya</a>
      <h1>${escape(title)}</h1>
      <div class="work-thumb">${$.html(cover)}</div>
      ${body}
    </article>`,
      { name: title, creator: author },
    )
  }

  $('a[data-open]').each((_, node) => {
    const card = $(node)
    const path = card.attr('href')
    const id = card.attr('data-open')
    const detail = load($('#' + id).html(), null, false)
    const title = detail('h2').text().replace(/\.$/, '')
    detail('h2').remove()
    const label = detail('small').text()
    detail('small').remove()
    detail('h3').each((_, heading) => {
      heading.name = 'h2'
    })
    detail('[data-example]').each((_, button) => {
      const link = detail(button)
      link.replaceWith(
        `<a class="text-link" href="/#demo/${link.attr('data-example')}">${escape(link.text())}</a>`,
      )
    })
    if (card.hasClass('case')) {
      if ($('.lab-choices [data-project="' + id + '"]').length)
        detail('p')
          .first()
          .after(
            `<a class="text-link" href="/#demo/${id}">Coba demo ${title} ↗</a>`,
          )
      project(card, path, title, card.attr('data-summary'), detail.html())
      return
    }
    const service = card.hasClass('skill')
    const section = service ? 'layanan' : 'catatan'
    const description = service
      ? card.find('.explain').text()
      : noteDescriptions[id]
    const peers = $(service ? '.skill' : '.notes [data-open]')
      .not(node)
      .toArray()
    const more = peers
      .map((peer) => {
        const other = load(
          $('#' + $(peer).attr('data-open')).html(),
          null,
          false,
        )
        return `<a href="${$(peer).attr('href')}">${escape(other('h2').text())} ↗</a>`
      })
      .join('')
    page(
      path,
      title,
      description,
      service ? 'Service' : 'Article',
      `
    <article>
      <a class="section-link" href="/#${section}">← ${escape(label)}</a>
      <h1>${escape(title)}</h1>
      ${service ? '' : '<p class="byline">Oleh Apriansyah</p>'}
      ${detail.html()}
      <aside class="more">${more}</aside>
    </article>`,
      service ? { serviceType: title } : { headline: title, author },
    )
  })

  $('.work-list a[data-slug]').each((_, node) => {
    const card = $(node)
    const slug = card.attr('data-slug')
    const title = card.find('strong').text()
    const platform = card.attr('data-platform') || 'GitHub'
    const action = platform === 'Instagram' ? 'Tonton animasi' : 'Lihat proyek'
    project(
      card,
      '/karya/' + slug + '/',
      title,
      card.children('span').last().text(),
      `<p>${escape(projects[slug])}</p>
       <a class="text-link" rel="noopener" target="_blank" href="${escape(card.attr('href'))}">${action} di ${platform} ↗</a>`,
    )
  })

  const cards = works.map(
    ({ path, title, thumbnail, summary }) =>
      `<a href="${path}"><span class="work-thumb">${thumbnail}</span><strong>${escape(title)}</strong><span>${escape(summary)}</span></a>`,
  )
  page(
    '/karya/',
    'Semua karya',
    'Jelajahi proyek MekayaStudio, mulai dari aplikasi seluler dan desktop hingga situs web, plugin, API, dan animasi AI.',
    'CollectionPage',
    `<h1>Semua <em>karya.</em></h1><div class="work-list" data-layout="mixed">${cards.join('\n')}</div>`,
    {
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: works.map(({ path, title }, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: title,
          url: origin + path,
        })),
      },
    },
  )

  files.set(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((path) => '  <url><loc>' + origin + path + '</loc></url>').join('\n')}
</urlset>\n`,
  )
  files.set(
    'robots.txt',
    'User-agent: *\nAllow: /\n\nSitemap: ' + origin + '/sitemap.xml\n',
  )
  return files
}
