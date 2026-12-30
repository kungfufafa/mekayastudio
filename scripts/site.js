import { load } from 'cheerio'
import { projects } from './projects.js'
import {
  origin,
  escape,
  metadata,
  slugOf,
  breadcrumbs,
  previewUrl,
} from './metadata.js'

export function homeMetadata(html) {
  const $ = load(html)
  return metadata({
    path: '/',
    name: 'MekayaStudio',
    title: $('title').text(),
    description: $('meta[name=description]').attr('content'),
    summary:
      'Studio digital Apriansyah untuk desain UI/UX, web, dan aplikasi di Indonesia.',
    alt: 'MekayaStudio — Dari ide ke produk digital, dengan tombol logo merah dan kode biru',
  })
}

const notes = {
  nama: {
    description:
      'Apriansyah bercerita tentang lima bentuk huruf yang menyusun satu simbol Mekaya dan garis yang dipakai bersama oleh beberapa huruf.',
    related: ['desain-ui-ux'],
  },
  offline: {
    description:
      'Bagaimana Duwit menyimpan transaksi saat ponsel kehilangan sinyal? Pelajari peran SQLite dan perbedaan penyimpanan lokal dengan cadangan data.',
    related: ['duwit', 'aplikasi-seluler-dan-desktop'],
  },
  keyboard: {
    description:
      'Pelajari cara menguji aplikasi tanpa mouse, menyusun urutan fokus, dan mengembalikan fokus ke tombol yang tepat saat dialog ditutup.',
    related: ['tabler', 'desain-ui-ux'],
  },
}
const services = {
  desain: {
    description:
      'Jasa desain UI/UX MekayaStudio meliputi pemetaan alur pengguna, prototipe Figma, pengujian, dan komponen antarmuka untuk tim pengembang.',
    heading: 'Bagaimana menguji alur sebelum menulis kode?',
    story:
      'Ambil contoh penandatanganan di Paraf. Berikan prototipe pada seorang peninjau dan minta ia mencari dokumen yang perlu ditandatangani. Amati bagian yang membuatnya ragu. Label, urutan langkah, dan tampilan status bisa diperbaiki sebelum tim membangun fitur.',
    related: ['paraf', 'unboxing', 'merancang-aplikasi-untuk-keyboard'],
  },
  web: {
    description:
      'MekayaStudio membangun situs profil, toko online, dan aplikasi operasional berbasis web dengan integrasi CMS, basis data, atau API.',
    heading: 'Apa yang perlu disiapkan untuk proyek web?',
    story:
      'Mulailah dengan satu contoh pekerjaan dari awal sampai akhir. Untuk aplikasi dukungan, tunjukkan laporan yang biasa masuk, siapa yang menerima laporan, dan bagaimana tim tahu masalah sudah selesai. Contoh seperti ini membantu menentukan bagian yang bisa diakses publik dan bagian yang perlu panel khusus.',
    related: ['helpdesk', 'oceanmall', 'ocean-space'],
  },
  aplikasi: {
    description:
      'MekayaStudio merancang dan membangun aplikasi seluler dan desktop, dari prototipe sampai pengujian di perangkat pengguna dan persiapan rilis.',
    heading: 'Bagaimana menentukan platform yang tepat?',
    story:
      'Ceritakan di mana pekerjaan dilakukan. Untuk petugas yang mengunjungi gerai seperti pengguna SAM, ponsel memudahkan pencatatan di lokasi. Untuk pekerjaan berulang dengan tabel seperti di Tabler, layar lebar dan pintasan keyboard jadi pertimbangan utama.',
    related: ['sam', 'tabler', 'duwit-tanpa-internet'],
  },
}

export function staticFiles(html) {
  const $ = load(html.replaceAll('./assets/', '/assets/'))
  const files = new Map()
  const paths = ['/']
  const works = []
  const directory = new Map()
  for (const node of $('a[data-open], a[data-slug]')) {
    const card = $(node)
    const path = card.attr('href')
    const id = card.attr('data-open')
    const name = id
      ? load(
          $('#' + id).html(),
          null,
          false,
        )('h2')
          .text()
          .replace(/\.$/, '')
      : card.find('strong').text()
    directory.set(slugOf(path), { path, name })
  }
  const head = $('link[rel=icon],link[rel=stylesheet],link[as=font]')
    .not('[href*=InstrumentSerif]')
    .toArray()
    .map((n) => $.html(n))
    .join('\n  ')
  const logo = $('.top .wordmark').html()
  const profile = $('#studio a[href^="http://apriansyah."]').attr('href')
  const byline = `<p class="byline">Oleh <a href="${escape(profile)}">Apriansyah</a> · MekayaStudio</p>`

  function relatedLinks(ids) {
    return `<aside class="more" aria-label="Baca juga">${ids
      .map((id) => {
        const { path, name } = directory.get(id)
        return `<a href="${path}">${escape(name)} ↗</a>`
      })
      .join('')}</aside>`
  }

  function page(data, content) {
    const { path, name, description } = data
    if (!path.startsWith('/') || !path.endsWith('/') || paths.includes(path))
      throw Error('Invalid path ' + path)
    paths.push(path)
    const title = (data.title || name) + ' — MekayaStudio'
    const trail = breadcrumbs(path, name)
      .map((crumb) =>
        crumb.path === path
          ? `<span aria-current="page">${escape(crumb.name)}</span>`
          : `<a href="${crumb.path}">${escape(crumb.name)}</a>`,
      )
      .join('<span aria-hidden="true">/</span>')
    files.set(
      path.slice(1) + 'index.html',
      `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  ${metadata({ ...data, title })}
  ${head}
</head>
<body class="publication">
  <a href="#isi" class="skip">Lewati navigasi</a>
  <header><a class="wordmark" href="/" aria-label="MekayaStudio, beranda">${logo}</a><a class="text-link" href="/#kontak">Mari ngobrol ↗</a></header>
  <main id="isi">
    <nav class="trail" aria-label="Posisi halaman">${trail}</nav>
    ${content}
  </main>
  <footer><a href="/">← Beranda</a><a href="/karya/">Semua karya</a><a href="/#layanan">Layanan</a><a href="/#catatan">Catatan</a></footer>
</body>
</html>\n`,
    )
  }

  function project(card, path, name, summary, detail) {
    const study = projects[slugOf(path)]
    const cover = card.children().first().clone()
    const pictures = cover.find('img').addBack('img')
    pictures.attr('loading', 'lazy').removeAttr('fetchpriority')
    if (cover.is('.app-art'))
      pictures.attr(
        'sizes',
        '(max-width: 620px) 47vw, (max-width: 960px) 23vw, 25vw',
      )
    works.push({ path, title: name, thumbnail: $.html(cover), summary })
    pictures.removeAttr('loading').removeAttr('decoding')
    if (cover.is('.app-art'))
      pictures.attr('sizes', '(max-width: 760px) 48vw, 420px')
    if (cover.is('.reel-covers')) pictures.attr('sizes', 'min(30vw, 250px)')
    if (pictures.length === 1) pictures.attr('alt', study.alt)
    else if (cover.is('.reel-covers'))
      cover.attr({ role: 'img', 'aria-label': study.alt })
    const platform = card.attr('data-platform') || 'GitHub'
    const action = platform === 'Instagram' ? 'Tonton animasi' : 'Lihat proyek'
    const source = card.attr('data-source')
    const links = detail
      ? detail('a[href^=https]')
          .toArray()
          .map((n) => n.attribs.href)
      : [source]
    const more = `<h2>${escape(study.heading)}</h2><p>${escape(study.story)}</p>`
    if (detail) {
      const sourceLink = detail('a[href^="https://github.com/"]')
      sourceLink.before(more)
    }
    const body = detail
      ? detail.html()
      : `<p>${escape(study.lead)}</p>
      ${more}<p>${escape(study.detail)}</p>
      <a class="text-link" rel="noopener" target="_blank" href="${escape(source)}">${action} di ${platform} ↗</a>`
    page(
      {
        path,
        name,
        type: 'CreativeWork',
        title: name + ' · ' + summary,
        description: study.lead,
        alt: study.alt,
        extra: { sameAs: links },
      },
      `<article>
      <h1>${escape(name)}</h1>
      <p class="byline">${escape(summary)}</p>
      <div class="work-thumb">${$.html(cover)}</div>
      ${body}
      ${relatedLinks(study.related)}
    </article>`,
    )
  }

  for (const node of $('a[data-open], a[data-slug]')) {
    const card = $(node)
    const id = card.attr('data-open')
    const { path, name } = directory.get(slugOf(card.attr('href')))
    if (!id) {
      project(card, path, name, card.children('span').last().text())
      continue
    }
    const detail = load($('#' + id).html(), null, false)
    detail('h2, small').remove()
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
            `<a class="text-link" href="/#demo/${id}">Coba demo ${escape(name)} ↗</a>`,
          )
      project(card, path, name, card.attr('data-summary'), detail)
      continue
    }
    const service = services[id]
    const info = service || notes[id]
    if (service) {
      detail('.inquiry').before(
        `<h2>${escape(service.heading)}</h2><p>${escape(service.story)}</p>`,
      )
      detail('.inquiry svg').replaceWith(' ↗')
    }
    page(
      {
        path,
        name,
        description: info.description,
        type: service ? 'Service' : 'Article',
        summary: card.find(service ? '.explain' : '.note-summary').text(),
      },
      `<article>
      <h1>${escape(name)}</h1>
      ${service ? '' : byline}
      ${detail.html()}
      ${relatedLinks(info.related)}
    </article>`,
    )
  }

  const cards = works.map(
    ({ path, title, thumbnail, summary }) =>
      `<a href="${path}"><span class="work-thumb" aria-hidden="true">${thumbnail}</span><strong>${escape(title)}</strong><span>${escape(summary)}</span></a>`,
  )
  page(
    {
      path: '/karya/',
      name: 'Semua karya',
      type: 'CollectionPage',
      title: 'Portofolio aplikasi, web, dan animasi AI',
      alt: 'Pilihan karya MekayaStudio dengan tampilan Tabler, OnTime, dan Duwit',
      description:
        'Jelajahi proyek MekayaStudio, mulai dari aplikasi seluler dan desktop hingga situs web, plugin, API, dan animasi AI.',
      extra: {
        '@type': 'ItemList',
        numberOfItems: works.length,
        itemListElement: works.map(({ path, title }, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: title,
          url: origin + path,
        })),
      },
    },
    `<h1>Semua <em>karya.</em></h1><div class="work-list" data-layout="mixed">${cards.join('\n')}</div>`,
  )

  files.set(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${paths.map((path) => `  <url><loc>${origin + path}</loc><image:image><image:loc>${escape(previewUrl(path))}</image:loc></image:image></url>`).join('\n')}
</urlset>\n`,
  )
  files.set(
    'robots.txt',
    'User-agent: *\nAllow: /\n\nSitemap: ' + origin + '/sitemap.xml\n',
  )
  return files
}
