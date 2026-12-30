import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

export const origin = new URL(
  process.env.SITE_URL || 'https://mekayastudio.com',
).origin
export const escape = (s) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
export const slugOf = (path) => path.split('/').at(-2) || 'beranda'

const ref = (id) => ({ '@id': id })
const person = {
  '@type': 'Person',
  '@id': origin + '/#apriansyah',
  name: 'Apriansyah',
  url: 'http://apriansyah.rizqis.com/',
  sameAs: ['https://github.com/kungfufafa'],
  worksFor: ref(origin + '/#studio'),
  knowsAbout: [
    'Desain UI/UX',
    'Pengembangan web',
    'Aplikasi seluler dan desktop',
  ],
}
const studio = {
  '@type': 'Organization',
  '@id': origin + '/#studio',
  name: 'MekayaStudio',
  alternateName: 'Mekaya',
  url: origin + '/',
  logo: origin + '/mekaya-logo.png',
  email: 'developer@mekayastudio.com',
  description:
    'Studio digital independen Apriansyah di Indonesia yang merancang dan membangun aplikasi bersama tim klien.',
  member: ref(person['@id']),
}
const publisher = ref(studio['@id'])
const author = ref(person['@id'])
const website = {
  '@type': 'WebSite',
  '@id': origin + '/#website',
  name: studio.name,
  url: studio.url,
  inLanguage: 'id',
  publisher,
}

export function previewUrl(path) {
  const file = '/og/' + slugOf(path) + '.jpg'
  const hash = createHash('sha256')
    .update(readFileSync('public' + file))
    .digest('hex')
  return origin + file + '?v=' + hash.slice(0, 12)
}

export function breadcrumbs(path, title) {
  const crumbs = [{ path: '/', name: 'Beranda' }]
  if (path.startsWith('/karya/') && path !== '/karya/')
    crumbs.push({ path: '/karya/', name: 'Semua karya' })
  if (path !== '/') crumbs.push({ path, name: title })
  return crumbs
}

function structuredData(
  { path, type, title, name, description, extra },
  image,
  alt,
) {
  const url = origin + path
  const page = {
    '@type': type === 'CollectionPage' ? type : 'WebPage',
    '@id': url + '#page',
    url,
    name: title,
    description,
    inLanguage: 'id',
    isPartOf: ref(website['@id']),
    publisher,
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: image,
      width: 1200,
      height: 630,
      caption: alt,
    },
  }
  if (path === '/') {
    page.about = [publisher, author]
    page.author = author
  } else {
    page.breadcrumb = {
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs(path, name).map((crumb, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: crumb.name,
        item: origin + crumb.path,
      })),
    }
    if (type === 'CollectionPage') page.mainEntity = extra
    else
      page.mainEntity = {
        '@type': type,
        '@id': url + '#detail',
        name,
        description,
        url,
        image,
        ...(type === 'Service'
          ? { serviceType: name, provider: publisher }
          : {
              inLanguage: 'id',
              publisher,
              mainEntityOfPage: ref(page['@id']),
              ...(type === 'Article'
                ? { headline: name, author }
                : { creator: author }),
            }),
        ...extra,
      }
  }
  return {
    '@context': 'https://schema.org',
    '@graph': [page, website, studio, person],
  }
}

export function metadata(data) {
  const { path, title, description, type, name } = data
  const url = origin + path
  const image = previewUrl(path)
  const alt = data.alt || name + ' — MekayaStudio'
  const shareTitle =
    path === '/' ? title : title.replace(/ — MekayaStudio$/, '')
  const summary = data.summary || description
  const tags = {
    'og:title': shareTitle,
    'og:description': summary,
    'og:url': url,
    'og:image': image,
    ...(image.startsWith('https:') ? { 'og:image:secure_url': image } : {}),
    'og:image:type': 'image/jpeg',
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': alt,
    'og:type': type === 'Article' ? 'article' : 'website',
    'og:locale': 'id_ID',
    'og:site_name': studio.name,
    'twitter:card': 'summary_large_image',
    'twitter:title': shareTitle,
    'twitter:description': summary,
    'twitter:image': image,
    'twitter:image:alt': alt,
  }
  const schema = structuredData(data, image, alt)
  return [
    '<link rel="canonical" href="' + escape(url) + '">',
    '<meta name="robots" content="index,follow,max-image-preview:large">',
    ...Object.entries(tags).map(
      ([key, value]) =>
        `<meta ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${escape(value)}">`,
    ),
    '<script type="application/ld+json">' +
      JSON.stringify(schema).replaceAll('<', '\\u003c') +
      '</script>',
  ].join('\n  ')
}
