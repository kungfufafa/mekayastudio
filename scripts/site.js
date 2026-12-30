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
    title: 'Desain <em>UI/UX.</em>',
    heading: 'Bagaimana menguji alur sebelum menulis kode?',
    story:
      'Ambil contoh penandatanganan di Paraf. Berikan prototipe pada seorang peninjau dan minta ia mencari dokumen yang perlu ditandatangani. Amati bagian yang membuatnya ragu. Label, urutan langkah, dan tampilan status bisa diperbaiki sebelum tim membangun fitur.',
    related: ['paraf', 'unboxing', 'merancang-aplikasi-untuk-keyboard'],
  },
  web: {
    description:
      'MekayaStudio membangun situs profil, toko online, dan aplikasi operasional berbasis web dengan integrasi CMS, basis data, atau API.',
    title: 'Pengembangan <em>web.</em>',
    heading: 'Apa yang perlu disiapkan untuk proyek web?',
    story:
      'Mulailah dengan satu contoh pekerjaan dari awal sampai akhir. Untuk aplikasi dukungan, tunjukkan laporan yang biasa masuk, siapa yang menerima laporan, dan bagaimana tim tahu masalah sudah selesai. Contoh seperti ini membantu menentukan bagian yang bisa diakses publik dan bagian yang perlu panel khusus.',
    related: ['helpdesk', 'oceanmall', 'ocean-space'],
  },
  aplikasi: {
    description:
      'MekayaStudio merancang dan membangun aplikasi seluler dan desktop, dari prototipe sampai pengujian di perangkat pengguna dan persiapan rilis.',
    title: 'Aplikasi seluler <em>&amp; desktop.</em>',
    heading: 'Bagaimana menentukan platform yang tepat?',
    story:
      'Ceritakan di mana pekerjaan dilakukan. Untuk petugas yang mengunjungi gerai seperti pengguna SAM, ponsel memudahkan pencatatan di lokasi. Untuk pekerjaan berulang dengan tabel seperti di Tabler, layar lebar dan pintasan keyboard jadi pertimbangan utama.',
    related: ['sam', 'tabler', 'duwit-tanpa-internet'],
  },
}

const sections = { karya: 'Karya', layanan: 'Layanan', catatan: 'Catatan' }
const icon = (id) =>
  `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`

export function staticFiles(html, script = '/shell.js') {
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
    const summary = id
      ? card.attr('data-summary')
      : card.children('span').last().text()
    directory.set(slugOf(path), { path, name, summary })
  }
  const profile = $('#studio a[href^="http://apriansyah."]').attr('href')
  const byline = `<p class="byline">Oleh <a href="${escape(profile)}">Apriansyah</a> · MekayaStudio</p>`
  const symbols = $.html($('svg.symbols'))

  // The italic face is only worth an early request where a title uses it.
  function head(accent) {
    return $('link[rel=icon],link[rel=stylesheet],link[as=font]')
      .toArray()
      .filter((n) => accent || !n.attribs.href.includes('InstrumentSerif'))
      .map((n) => $.html(n))
      .join('\n  ')
  }

  // Every page wears the home page's header and contact panel. Section links
  // lead back to the home page; the work index is a page of its own.
  function masthead(path) {
    const top = $('header.top').clone()
    top.find('.wordmark').attr('href', '/')
    top.find('.find').remove()
    for (const node of top.find('#nav a')) {
      const link = $(node)
      const id = link.attr('href').slice(1)
      link.attr('href', id === 'karya' ? '/karya/' : '/#' + id)
      if (path === '/' + id + '/') link.attr('aria-current', 'page')
      else if (path.startsWith('/' + id + '/')) link.addClass('here')
    }
    return $.html(top)
  }
  const contact = $('footer#kontak').clone()
  contact.find('.wordmark').attr('href', '/')
  for (const node of contact.find('.foot-nav a[href^="#"]'))
    node.attribs.href = '/' + node.attribs.href
  const footer = $.html(contact)

  // Dialogs on the home page write their arrows as text; pages use the icon.
  function arrows(detail) {
    detail('a').each((_, node) => {
      const link = detail(node)
      if (!link.text().endsWith(' ↗')) return
      link.text(link.text().slice(0, -2)).append(icon('north-east'))
    })
  }

  // Related reading, then the next project or note in the order of the home page.
  function readingLinks(path, ids) {
    const section = path.split('/')[1]
    const peers = [...directory.values()].filter((entry) =>
      entry.path.startsWith('/' + section + '/'),
    )
    const next =
      section !== 'layanan' &&
      peers[(peers.findIndex((entry) => entry.path === path) + 1) % peers.length]
    const rows = ids
      .map((id) => directory.get(id))
      .filter((entry) => entry !== next)
      .map((entry) => [
        sections[entry.path.split('/')[1]],
        entry.name,
        entry.path,
      ])
    if (next)
      rows.push([
        section === 'karya' ? 'Karya berikutnya' : 'Baca berikutnya',
        next.summary ? next.name + ' · ' + next.summary : next.name,
        next.path,
      ])
    return `<aside class="more" aria-labelledby="baca-juga">
          <h2 id="baca-juga">Baca <em>juga.</em></h2>
          <div class="reading-links">${rows
            .map(
              ([label, name, href]) =>
                `<a href="${href}"><span>${label}</span>${escape(name)}${icon('north-east')}</a>`,
            )
            .join('')}</div>
        </aside>`
  }

  // A project or service keeps its title beside the text; a note puts its
  // longer title on top and its cover beside the text.
  function sheet(path, { kind, title, lead, kicker, extra = '', visual, body, related }) {
    return `<article class="sheet" data-kind="${kind}">
      <header class="sheet-head">
        <h1>${title}</h1>
        <p class="lead">${escape(lead)}</p>
        <p class="kicker mono">${escape(kicker)}</p>
        ${extra}
      </header>
      ${visual}
      <div class="sheet-body">
        ${body}
        ${readingLinks(path, related)}
      </div>
    </article>`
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
  <meta name="theme-color" content="#ffffff">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  ${metadata({ ...data, title })}
  ${head(data.accent)}
  <script type="module" src="${script}"></script>
</head>
<body class="publication" id="atas">
  ${symbols}
  <a href="#isi" class="skip">Lewati navigasi</a>
  ${masthead(path)}
  <div class="artwork"></div>
  <main id="isi" class="wrap">
    <nav class="trail mono" aria-label="Posisi halaman">${trail}</nav>
    ${content}
  </main>
  ${footer}
</body>
</html>\n`,
    )
  }

  function project(card, path, name, summary, detail, kicker, demo) {
    const study = projects[slugOf(path)]
    const cover = card.children().first().clone()
    const pictures = cover.find('img').addBack('img')
    pictures.attr('loading', 'lazy').removeAttr('fetchpriority')
    if (cover.is('.app-art'))
      pictures.attr(
        'sizes',
        '(max-width: 620px) 47vw, (max-width: 960px) 23vw, 25vw',
      )
    works.push({
      path,
      title: name,
      thumbnail: $.html(cover),
      summary,
      type: card.attr('data-type'),
    })
    pictures.removeAttr('loading').removeAttr('decoding')
    if (cover.is('.app-art'))
      pictures.attr('sizes', '(max-width: 830px) 43vw, 25vw')
    if (cover.is('.reel-covers'))
      pictures.attr('sizes', '(max-width: 830px) 30vw, 17vw')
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
    // The way to the product itself stays beside the title: its stores, its
    // demo on the home page, or where it is published.
    const pill = (href, label, primary) =>
      `<a class="pill${primary ? ' primary' : ''}" href="${escape(href)}"${href.startsWith('/') ? '' : ' target="_blank" rel="noopener"'}>${escape(label)} ${icon('north-east')}</a>`
    let actions
    if (detail) {
      const sourceLink = detail('a[href^="https://github.com/"]')
      sourceLink.before(more)
      const stores = detail('.store-links')
      if (stores.length) {
        // The stores' badges come along as they are.
        actions = stores
          .find('a')
          .toArray()
          .map((n) => detail.html(n))
        // The dialog fills this strip from the slide; a page carries it itself.
        const shots = card
          .find('img')
          .toArray()
          .map((n) =>
            $.html(
              $(n)
                .clone()
                .removeAttr('draggable')
                .removeAttr('fetchpriority')
                .attr({
                  loading: 'lazy',
                  decoding: 'async',
                  sizes: '(max-width: 760px) 245px, 17vw',
                }),
            ),
          )
        stores.replaceWith(
          `<div class="screens" role="group" aria-label="Tangkapan layar aplikasi" tabindex="0">${shots.join('')}</div>`,
        )
      } else if (demo) {
        actions = [pill('/#demo/' + demo, 'Coba demo ' + name, true)]
      }
      arrows(detail)
    }
    actions ||= [pill(links.at(-1), action + ' di ' + platform)]
    const body = detail
      ? detail.html()
      : `<p>${escape(study.lead)}</p>
      ${more}<p>${escape(study.detail)}</p>`
    page(
      {
        path,
        name,
        type: 'CreativeWork',
        title: name + ' · ' + summary,
        description: study.lead,
        alt: study.alt,
        extra: {
          sameAs: links,
          // Work that someone else made is credited to its maker.
          ...(study.creator
            ? { creator: { '@type': 'Person', name: study.creator } }
            : {}),
        },
      },
      sheet(path, {
        kind: 'project',
        title: escape(name),
        lead: summary,
        kicker: kicker || card.attr('data-type') + ' / ' + platform,
        extra: `<div class="inquiry">${actions.join('')}</div>`,
        visual: `<div class="sheet-visual work-thumb">${$.html(cover)}</div>`,
        body,
        related: study.related,
      }),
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
    const kicker = detail('small').text()
    const heading = detail('h2').html()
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
      const demo = $('.lab-choices [data-project="' + id + '"]').length && id
      project(card, path, name, card.attr('data-summary'), detail, kicker, demo)
      continue
    }
    const service = services[id]
    const info = service || notes[id]
    let visual
    let extra = byline
    arrows(detail)
    if (service) {
      const inquiry = detail('.inquiry')
      inquiry.before(
        `<h2>${escape(service.heading)}</h2><p>${escape(service.story)}</p>`,
      )
      extra = detail.html(inquiry)
      inquiry.remove()
      const picture = card.find('.picture').clone()
      picture
        .find('img')
        .removeAttr('loading')
        .removeAttr('decoding')
        .attr('sizes', '(max-width: 830px) 52vw, 35vw')
      const theme = card.attr('class').replace('skill ', '')
      visual = `<div class="sheet-visual ${theme}">${$.html(picture)}</div>`
    } else {
      const cover = card.find('.cover').clone()
      cover.find('.note-arrow').remove()
      const pictures = cover.find('img')
      pictures.removeAttr('loading').removeAttr('decoding')
      // A cover that is one picture stands in for the copy inside the text.
      const inline = detail('.note-cover')
      if (inline.length) {
        cover.removeAttr('aria-hidden')
        pictures
          .attr('alt', inline.attr('alt'))
          .attr('sizes', '(max-width: 830px) min(88vw, 420px), 33vw')
        inline.remove()
      }
      visual = `<div class="sheet-visual">${$.html(cover)}</div>`
    }
    page(
      {
        path,
        name,
        description: info.description,
        type: service ? 'Service' : 'Article',
        summary: card.find(service ? '.explain' : '.note-summary').text(),
        accent: true,
      },
      sheet(path, {
        kind: service ? 'service' : 'note',
        title: service ? service.title : heading,
        lead: card.find(service ? '.explain' : '.note-summary').text(),
        kicker,
        extra,
        visual,
        body: detail.html(),
        related: info.related,
      }),
    )
  }

  const description =
    'Jelajahi proyek MekayaStudio, mulai dari aplikasi seluler dan desktop hingga situs web, plugin, API, dan animasi AI.'
  // The first row is on screen when the page opens.
  const cards = works.map(
    ({ path, title, thumbnail, summary, type }, i) =>
      `<a href="${path}" data-type="${escape(type)}"><span class="work-thumb" aria-hidden="true">${i < 2 ? thumbnail.replaceAll(' loading="lazy"', '') : thumbnail}</span><strong>${escape(title)}</strong><span>${escape(summary)}</span><small>${escape(type)}</small>${icon('arrow')}</a>`,
  )
  page(
    {
      path: '/karya/',
      name: 'Semua karya',
      type: 'CollectionPage',
      title: 'Portofolio aplikasi, web, dan animasi AI',
      alt: 'Pilihan karya MekayaStudio dengan tampilan Tabler, OnTime, dan Duwit',
      description,
      accent: true,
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
    `<div class="gallery-page">
      <div class="page-head">
        <div>
          <h1>Semua <em>karya.</em></h1>
          <p class="lead">${escape(description)}</p>
        </div>
        ${$.html($('.filters').clone().attr('hidden', ''))}
      </div>
      <div class="work-list" data-layout="mixed">${cards.join('\n')}</div>
    </div>`,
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
