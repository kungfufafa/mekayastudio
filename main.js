const $ = (selector) => document.querySelector(selector)
const all = (selector) => [...document.querySelectorAll(selector)]
const menu = $('#menu')
const nav = $('#nav')

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu')
  nav.classList.toggle('open', open)
}

menu.addEventListener('click', () => {
  const open = !nav.classList.contains('open')
  toggleMenu(open)
  if (open) nav.querySelector('a').focus({ preventScroll: true })
})
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target)) toggleMenu(false)
})
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false)
    menu.focus()
  }
})
document.addEventListener('focusin', (event) => {
  if (!event.target.closest('.nav-row')) toggleMenu(false)
})
matchMedia('(min-width: 761px)').addEventListener('change', () =>
  toggleMenu(false),
)

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const ease = 'cubic-bezier(.21,.77,.2,1)'
const reader = $('#reader')
const article = $('article')
function useDialog(event) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false
  event.preventDefault()
  return true
}
for (const opener of all('[data-open]:not(.case)')) {
  opener.addEventListener('click', (event) => {
    if (!opener.href || useDialog(event)) openDetail(opener.dataset.open)
  })
}
function openDetail(id) {
  article.replaceChildren(document.getElementById(id).content.cloneNode(true))
  article.querySelector('h2').id = 'detail-title'
  if (!reader.open) reader.showModal()
  else $('.close').focus({ preventScroll: true })
  const example = article.querySelector('[data-example]')
  if (example)
    example.addEventListener('click', () => openDetail(example.dataset.example))
  const stores = article.querySelector('.store-links')
  if (stores) {
    const screens = document.createElement('div')
    screens.className = 'screens'
    screens.tabIndex = 0
    screens.setAttribute('role', 'group')
    screens.setAttribute('aria-label', 'Tangkapan layar aplikasi')
    const slide = cases.find((item) => item.dataset.open === id)
    for (const image of slide.querySelectorAll('img')) {
      screens.append(image.cloneNode())
    }
    stores.after(screens)
  }
  const preview = makeDemo(id)
  if (preview) article.querySelector('p').after(preview)
  connectReading(id)
  reader.dataset.page = id
  $('.permalink [role=status]').textContent = ''
  $('.permalink input').hidden = true
  reader.scrollTop = 0
}
$('.close').addEventListener('click', () => reader.close())
reader.addEventListener('click', (event) => {
  if (event.target === reader) reader.close()
})

// Show the brand sculpture or isolate one of the letter shapes.
const letters = all('.letters button')
const study = $('.letter-study')
const strokes = {
  M: $('#letter-path').getAttribute('d'),
  E: 'M288.15 55.06 155.21 188 288.15 320.94 M155.21 188H343.21',
  K: 'M155.21 0V376M288.15 55.06 155.21 188 288.15 320.94',
  A: 'M22.27 320.94 155.21 188 288.15 320.94',
  Y: 'M155.21 0V188H343.21M155.21 188 22.27 320.94',
}
letters.forEach((button, index) => {
  button.addEventListener('click', () => {
    const showAll =
      button.classList.contains('reset-mark') ||
      button.getAttribute('aria-pressed') === 'true'
    const selection = showAll ? $('.reset-mark') : button
    for (const item of letters)
      item.setAttribute('aria-pressed', String(item === selection))
    study.classList.toggle('tracing', !showAll)
    $('.measure').textContent = showAll
      ? 'Mekaya'
      : button.textContent + ' — 0' + (index + 1) + ' / 05'
    if (showAll) return
    const line = $('#letter-path')
    line.setAttribute('d', strokes[button.textContent])
    if (!reduced.matches)
      line.animate(
        [{ strokeDasharray: '0 950' }, { strokeDasharray: '950 950' }],
        { duration: 530, easing: 'ease-out' },
      )
  })
})

$('.letters').addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return
  const next = letters.find(
    (button) => button.textContent === e.key.toUpperCase(),
  )
  if (!next) return
  e.preventDefault()
  next.focus()
  if (next.getAttribute('aria-pressed') !== 'true') next.click()
})

const serviceSection = $('#layanan')
if ('IntersectionObserver' in window && !reduced.matches) {
  const reveal = new IntersectionObserver(
    ([entry], observer) => {
      if (!entry.isIntersecting) return
      serviceSection.classList.add('in-view')
      observer.disconnect()
    },
    { threshold: 0.2 },
  )
  reveal.observe(serviceSection)
}

// Mobile journal controls track the closest cover, including after a swipe.
const notes = $('.notes')
const posts = all('.notes [data-open]')
const previousNote = $('.before-note'),
  nextNote = $('.after-note')
function activePost() {
  const x = notes.scrollLeft
  if (x <= 1) return posts[0]
  if (x + notes.clientWidth >= notes.scrollWidth - 1)
    return posts[posts.length - 1]
  return posts.reduce((nearest, post) =>
    Math.abs(post.offsetLeft - x) < Math.abs(nearest.offsetLeft - x)
      ? post
      : nearest,
  )
}
function updateNotes() {
  const current = activePost()
  previousNote.disabled = current === posts[0]
  nextNote.disabled = current === posts[posts.length - 1]
}
function stepNote(delta) {
  const next = posts[posts.indexOf(activePost()) + delta]
  if (next)
    notes.scrollTo({
      left: next.offsetLeft,
      behavior: reduced.matches ? 'instant' : 'smooth',
    })
}
previousNote.onclick = () => stepNote(-1)
nextNote.onclick = () => stepNote(1)
notes.addEventListener('scroll', updateNotes, { passive: true })
new ResizeObserver(updateNotes).observe(notes)

let timer
$('.copy').addEventListener('click', async () => {
  const address = $('.address a')
  const status = $('.status')
  try {
    await navigator.clipboard.writeText(address.textContent.trim())
    status.textContent = 'Alamat email disalin'
  } catch {
    const selection = window.getSelection()
    selection.selectAllChildren(address)
    status.textContent = 'Alamat dipilih. Salin dengan ⌘C atau Ctrl+C.'
  }
  clearTimeout(timer)
  timer = setTimeout(() => {
    status.textContent = ''
  }, 3000)
})
$('#year').textContent = new Date().getFullYear()

// Keep two slides on either side ready for a swipe through the wrap.
const gallery = $('.gallery')
const deck = $('.deck')
const cases = all('.case')
const link = $('.case-link')
const number = (value) => String(value).padStart(2, '0')
$('.total').textContent = number(cases.length)
$('.progress').style.setProperty('--count', cases.length)
let current = 0,
  moving = false,
  drag = null,
  ignoreClick = false
const positionOf = (delta) => (current + delta + cases.length) % cases.length
function arrange(step = 0) {
  cases.forEach((card, index) => {
    let distance = (index - current + cases.length) % cases.length
    if (distance > cases.length / 2) distance -= cases.length
    if (Math.abs(distance) <= 2) card.dataset.position = distance
    else delete card.dataset.position
    card.tabIndex = distance === 0 ? 0 : -1
    card.setAttribute('aria-hidden', String(distance !== 0))
  })
  const project = cases[current].dataset
  $('.caption').dataset.project = project.open
  link.querySelector('strong').textContent = project.name
  link.querySelector('span').textContent = project.summary
  link.querySelector('span').dataset.type = project.type
  $('.serial').textContent = number(current + 1)
  $('.progress').style.setProperty('--slot', current * 100 + '%')
  if (!step || reduced.matches) return
  // The label arrives from the side the cards came from, and the count ticks.
  const side = Math.sign(step)
  for (const [part, from] of [
    [link.querySelector('strong'), side * 16 + 'px 0'],
    [link.querySelector('span'), side * 16 + 'px 0'],
    [$('.serial'), '0 ' + side * 70 + '%'],
  ])
    part.animate(
      [
        { opacity: 0, translate: from },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 420, easing: ease },
    )
}
function stride() {
  return (
    cases[positionOf(1)].getBoundingClientRect().left -
    cases[current].getBoundingClientRect().left
  )
}
function advance(direction, offset = 0) {
  if (moving || drag) return
  moving = true
  const target = -direction * stride()
  function finish() {
    const refocus = cases.includes(document.activeElement)
    current = positionOf(direction)
    deck.style.transform = ''
    arrange(direction)
    if (refocus) cases[current].focus({ preventScroll: true })
    moving = false
  }
  if (reduced.matches) return finish()
  deck
    .animate(
      [
        { transform: 'translateX(' + offset + 'px)' },
        { transform: 'translateX(' + target + 'px)' },
      ],
      { duration: direction ? 590 : 280, easing: 'cubic-bezier(.22,.78,.2,1)' },
    )
    .finished.then(finish, finish)
}
arrange()
$('.prev').onclick = () => advance(-1)
$('.next').onclick = () => advance(1)
link.onclick = () => openDetail(cases[current].dataset.open)
gallery.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    advance(e.key === 'ArrowLeft' ? -1 : 1)
  }
})
cases.forEach((card) =>
  card.addEventListener('click', (event) => {
    if (!useDialog(event)) return
    if (moving || (ignoreClick && event.detail)) return
    const step = Number(card.dataset.position)
    if (step) advance(step)
    else openDetail(card.dataset.open)
  }),
)
deck.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary || e.button !== 0 || moving) return
  ignoreClick = false
  drag = { start: e.clientX, id: e.pointerId, offset: 0, width: stride() }
})
window.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return
  const distance = e.clientX - drag.start
  if (!ignoreClick && Math.abs(distance) < 7) return
  if (!ignoreClick) {
    ignoreClick = true
    deck.setPointerCapture(e.pointerId)
  }
  drag.offset = Math.min(drag.width, Math.max(-drag.width, distance))
  deck.style.transform = 'translateX(' + drag.offset + 'px)'
})
function release(e) {
  if (!drag || e.pointerId !== drag.id) return
  const { offset, width } = drag
  drag = null
  if (ignoreClick)
    advance(
      e.type === 'pointerup' && Math.abs(offset) > Math.min(width * 0.14, 70)
        ? -Math.sign(offset)
        : 0,
      offset,
    )
}
window.addEventListener('pointerup', release)
window.addEventListener('pointercancel', release)

const archive = $('#semua-karya')
const trigger = $('.index-trigger')
const list = $('.work-list')
const featured = cases.map((card) => {
  const { dataset } = card
  const button = document.createElement('button')
  button.dataset.type = dataset.type
  button.setAttribute('aria-haspopup', 'dialog')
  button.onclick = () => openDetail(dataset.open)
  const name = document.createElement('strong')
  name.textContent = dataset.name
  const summary = document.createElement('span')
  summary.textContent = dataset.summary
  button.append(card.firstElementChild.cloneNode(true), name, summary)
  return button
})
list.prepend(...featured)
const entries = [...list.children]
trigger.querySelector('sup').textContent = entries.length
for (const entry of entries) {
  const thumb = document.createElement('span')
  thumb.className = 'work-thumb'
  thumb.setAttribute('aria-hidden', 'true')
  thumb.append(entry.firstElementChild)
  entry.prepend(thumb)
  const source = document.createElement('small')
  if (entry.href && !entry.dataset.source) {
    entry.target = '_blank'
    entry.rel = 'noopener'
    const account = entry.pathname.split('/')[1]
    source.textContent = entry.dataset.platform
      ? entry.dataset.platform + ' · @' + account
      : 'GitHub · ' + account
  } else {
    source.textContent = 'Lihat detail'
  }
  entry.append(source, $('.case-link svg').cloneNode(true))
}
const filters = all('.filters button')
filters.forEach((filter, index) => {
  filter.onclick = () => {
    const scrolled = archive.getBoundingClientRect().top < 0
    for (const item of filters)
      item.setAttribute('aria-pressed', item === filter)
    for (const entry of entries)
      entry.hidden = index !== 0 && entry.dataset.type !== filter.textContent
    const count = entries.filter((entry) => !entry.hidden).length
    if (index === 0) list.dataset.layout = 'mixed'
    else if (count === 1) list.dataset.layout = 'single'
    else list.dataset.layout = count <= 4 ? 'pairs' : 'triples'
    if (scrolled)
      archive.scrollIntoView({ block: 'start', behavior: 'instant' })
  }
})
function toggleArchive(open) {
  archive.hidden = !open
  trigger.setAttribute('aria-expanded', String(open))
  if (open) {
    archive.scrollIntoView({ block: 'start' })
  } else {
    if (location.hash === '#semua-karya')
      history.replaceState(null, '', '#karya')
    trigger.focus({ preventScroll: true })
    trigger.scrollIntoView({ block: 'center' })
  }
}
trigger.onclick = () => {
  toggleArchive(true)
  $('.filters [aria-pressed="true"]').focus({ preventScroll: true })
}
$('.archive-close').onclick = () => toggleArchive(false)
$('.archive-foot button').onclick = () => toggleArchive(false)
function revealArchive() {
  if (location.hash === '#semua-karya') toggleArchive(true)
}
window.addEventListener('hashchange', revealArchive)
revealArchive()

function makeDemo(id) {
  const host = document.createElement('div')
  host.className = 'sandbox ' + id
  if (id === 'tabler') {
    host.innerHTML =
      '<div class="window-top"><i></i>Tabler　/　Pelanggan</div><label><span>Cari pelanggan</span><input type="search" placeholder="Cari nama atau kota" autocomplete="off"></label><table><thead><tr><th>ID</th><th>Nama</th><th>Kota</th></tr></thead><tbody></tbody></table><output></output>'
    const rows = [
      ['301', 'Andra Putra', 'Bandung'],
      ['302', 'Hana Wibowo', 'Surabaya'],
      ['303', 'Anindya Putri', 'Denpasar'],
      ['304', 'Dani Kurnia', 'Jakarta'],
    ]
    const field = host.querySelector('input')
    field.oninput = () => {
      const filtered = rows.filter((r) =>
        r.join(' ').toLowerCase().includes(field.value.trim().toLowerCase()),
      )
      host.querySelector('tbody').innerHTML = filtered
        .map((r) => '<tr><td>' + r.join('</td><td>') + '</td></tr>')
        .join('')
      host.querySelector('output').textContent = filtered.length
        ? filtered.length + ' baris data contoh'
        : 'Tidak ada hasil. Coba kata lain.'
    }
    field.oninput()
  } else if (id === 'duwit') {
    host.innerHTML =
      '<div class="spend-label">Pengeluaran <span></span></div><output></output><div class="chart"></div><div class="receipt-total">Total minggu ini <strong></strong></div>'
    const spends = [62000, 93000, 58000, 145000, 82000, 100000, 60000]
    const days = [
      'Senin',
      'Selasa',
      'Rabu',
      'Kamis',
      'Jumat',
      'Sabtu',
      'Minggu',
    ]
    const money = (value) => 'Rp' + value.toLocaleString('id-ID')
    host.querySelector('strong').textContent = money(
      spends.reduce((total, n) => total + n, 0),
    )
    days.forEach((day, i) => {
      const b = document.createElement('button')
      b.style.setProperty('--fraction', spends[i] / Math.max(...spends))
      b.style.setProperty('--i', i)
      b.append(document.createElement('i'), day.slice(0, 3))
      b.setAttribute('aria-label', day + ', ' + money(spends[i]))
      b.onclick = () => {
        host
          .querySelectorAll('button')
          .forEach((o) => o.setAttribute('aria-pressed', String(o === b)))
        host.querySelector('.spend-label span').textContent = day
        host.querySelector('output').textContent = money(spends[i])
        if (!host.isConnected || reduced.matches) return
        // The pressed bar dips and springs back while the amount ticks over.
        b.querySelector('i').animate(
          [{ transform: 'scaleY(.86)' }, { transform: 'scaleY(1)' }],
          { duration: 420, easing: 'cubic-bezier(.3,1.7,.5,1)' },
        )
        host.querySelector('output').animate(
          [
            { opacity: 0, translate: '0 .2em' },
            { opacity: 1, translate: '0 0' },
          ],
          { duration: 300, easing: ease },
        )
      }
      host.querySelector('.chart').append(b)
    })
    host.querySelectorAll('button')[3].click()
  } else if (id === 'paraf') {
    host.innerHTML =
      '<b>Buat paraf</b><canvas aria-label="Bidang coret untuk mencoba paraf" width="1000" height="300"></canvas><div class="pad-footer">Coretan hanya di perangkat ini.<button>Hapus</button></div>'
    const pad = host.querySelector('canvas'),
      ctx = pad.getContext('2d')
    ctx.lineCap = 'round'
    ctx.lineWidth = 5
    ctx.strokeStyle = '#223599'
    function draw(e, start = false) {
      if (!pad.hasPointerCapture(e.pointerId)) return
      const r = pad.getBoundingClientRect()
      const x = ((e.clientX - r.left) * pad.width) / r.width
      const y = ((e.clientY - r.top) * pad.height) / r.height
      if (start) {
        ctx.beginPath()
        ctx.moveTo(x, y)
      }
      ctx.lineTo(x + 0.01, y)
      ctx.stroke()
    }
    pad.onpointerdown = (e) => {
      pad.setPointerCapture(e.pointerId)
      draw(e, true)
    }
    pad.onpointermove = (e) => draw(e)
    host.querySelector('button').onclick = () =>
      ctx.clearRect(0, 0, pad.width, pad.height)
  } else return
  return host
}

// Product reel. Keep all chapters and controls on one seekable timeline.
let frames
function prepareFilm() {
  for (const card of cases) {
    const frame = document.createElement('div')
    frame.className = 'frame show'
    const title = document.createElement('strong')
    title.textContent = card.dataset.name
    const subtitle = document.createElement('span')
    subtitle.textContent = card.dataset.summary
    frame.append(card.firstElementChild.cloneNode(true), title, subtitle)
    $('.frame.end').before(frame)
  }
  frames = all('.frame')
}
const film = $('#film'),
  toggle = $('#toggle'),
  seek = $('.player input')
const cut = [0, 2]
for (const card of cases) cut.push(cut.at(-1) + 3.5)
const filmLength = cut.at(-1) + 3
cut.push(filmLength)
seek.max = filmLength
const clockTime = (t) =>
  number(Math.floor(t / 60)) + ':' + number(Math.floor(t % 60))
let playhead = 0,
  playing = false,
  started = 0,
  tick
function renderFilm(t) {
  playhead = Math.max(0, Math.min(filmLength, t))
  seek.value = playhead
  $('.player span').textContent =
    clockTime(playhead) + ' / ' + clockTime(filmLength)
  frames.forEach((frame, i) => {
    const local = playhead - cut[i]
    const duration = cut[i + 1] - cut[i]
    const nextStarts =
      !reduced.matches && i !== frames.length - 1 && local < duration + 0.7
    const visible =
      local >= 0 && (local < duration || nextStarts || i === frames.length - 1)
    frame.hidden = !visible
    if (!visible || reduced.matches) return
    const intro = 1 - Math.pow(1 - Math.min(1, local / 0.7), 4)
    const exit = Math.max(0, (local - duration) / 0.7)
    frame.style.clipPath = 'inset(0 ' + (i ? 1 - intro : 0) * 100 + '% 0 0)'
    const art = frame.querySelector(':scope > img, :scope > .app-art')
    if (art)
      art.style.transform =
        'scale(' + (1.03 + (local / duration) * 0.1 + (1 - intro) * 0.17) + ')'
    const title = frame.querySelector('strong')
    if (title)
      title.style.transform =
        'translateY(' + ((1 - intro) * 55 + exit * 20) + '%)'
  })
}
function setPlaying(run) {
  cancelAnimationFrame(tick)
  playing = run
  toggle.textContent = run ? 'Jeda' : playhead >= filmLength ? 'Ulang' : 'Putar'
  if (!run) return
  if (playhead >= filmLength) renderFilm(0)
  started = performance.now() - playhead * 1000
  function animate(now) {
    renderFilm((now - started) / 1000)
    if (playhead >= filmLength) setPlaying(false)
    else tick = requestAnimationFrame(animate)
  }
  tick = requestAnimationFrame(animate)
}
$('.play').onclick = () => {
  if (!frames) prepareFilm()
  film.showModal()
  renderFilm(0)
  setPlaying(true)
}
$('.dismiss').onclick = () => film.close()
film.onclick = (e) => {
  if (e.target === film) film.close()
}
film.onclose = () => setPlaying(false)
toggle.onclick = () => setPlaying(!playing)
$('.screen').onclick = () => setPlaying(!playing)
seek.oninput = () => {
  renderFilm(Number(seek.value))
  setPlaying(playing && playhead < filmLength)
}
film.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && e.target.tagName !== 'BUTTON') {
    e.preventDefault()
    setPlaying(!playing)
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && playing) setPlaying(false)
})

// Product playground. Keep each local demo intact while switching between tools.
const tryout = $('#tryout')
const options = all('.lab-choices button')
const trials = new Map()
const guides = {
  duwit: 'Pilih hari pada grafik untuk melihat pengeluaran contoh.',
  tabler: 'Coba ketik “Bandung” di kolom pencarian.',
  paraf: 'Gunakan jari atau mouse untuk mencoret bidang putih.',
}
function selectDemo(option) {
  const id = option.dataset.project
  for (const item of options)
    item.setAttribute('aria-pressed', String(item === option))
  if (!trials.has(id)) {
    const surface = document.createElement('div')
    surface.className = 'scene'
    if (id === 'duwit') {
      surface.innerHTML =
        '<div class="wallet" aria-hidden="true"><strong>Duwit</strong><i></i><span>••••　0924</span></div>'
    } else if (id === 'paraf') {
      surface.innerHTML =
        '<div class="paper-sheet" aria-hidden="true"><strong>Surat persetujuan</strong><i></i><i></i><i></i></div>'
    }
    surface.append(makeDemo(id))
    trials.set(id, surface)
  }
  tryout.dataset.project = id
  tryout.setAttribute(
    'aria-label',
    'Demo ' + option.querySelector('strong').textContent,
  )
  tryout.replaceChildren(trials.get(id))
  $('#demo-hint').textContent = guides[id]
}
options.forEach((option) => (option.onclick = () => selectDemo(option)))
selectDemo(options[0])
$('.demo-caption button').onclick = () => openDetail(tryout.dataset.project)

// Cross-links between the journal, the studio and the work they describe.
function connectReading(id) {
  const related = {
    nama: 'studio',
    offline: 'duwit',
    keyboard: 'tabler',
    duwit: 'offline',
    tabler: 'keyboard',
  }
  const target = related[id]
  const note = posts.findIndex((post) => post.dataset.open === id)
  const project = cases.findIndex((card) => card.dataset.open === id)
  if (project < 0 && note < 0) return
  const links = document.createElement('div')
  links.className = 'reading-links'
  const addLink = (label, title, action) => {
    const button = document.createElement('button')
    const hint = document.createElement('span')
    hint.textContent = label
    button.append(hint, title, $('.case-link svg').cloneNode(true))
    button.onclick = action
    links.append(button)
  }
  if (target === 'studio') {
    addLink('Coba sendiri', 'Telusuri huruf di logo', () => {
      reader.close()
      $('.letters button').focus({ preventScroll: true })
      $('.letter-study').scrollIntoView({ block: 'center' })
    })
  } else if (target) {
    const title = document
      .getElementById(target)
      .content.querySelector('h2').textContent
    addLink(note >= 0 ? 'Demo produk' : 'Catatan terkait', title, () =>
      openDetail(target),
    )
  }
  if (note >= 0) {
    const next = posts[(note + 1) % posts.length].dataset.open
    addLink(
      'Baca berikutnya',
      document.getElementById(next).content.querySelector('h2').textContent,
      () => openDetail(next),
    )
  } else {
    const next = cases[(project + 1) % cases.length].dataset
    addLink('Karya berikutnya', next.name + ' · ' + next.summary, () =>
      openDetail(next.open),
    )
  }
  article.append(links)
}

const finder = $('#finder')
const brief = $('#brief')
for (const panel of [finder, brief]) {
  panel.querySelector('[data-dismiss]').onclick = () => panel.close()
  panel.addEventListener('click', (e) => {
    if (e.target !== panel) return
    const r = panel.getBoundingClientRect()
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      panel.close()
  })
}

// Search only the content already on this page, including the collapsed gallery.
const query = $('#query')
const results = $('.results')
const directory = [
  ...all('#nav a').map((link) => ({
    name: link.textContent,
    kind: 'Halaman',
    href: link.hash,
  })),
  { name: 'Semua karya', kind: 'Galeri', href: '#semua-karya' },
  {
    name: 'Sebelum mulai',
    kind: 'Tanya jawab',
    href: '#tanya',
    keywords: 'proses biaya waktu pertanyaan FAQ',
  },
  {
    name: 'Ceritakan idemu',
    kind: 'Kontak',
    keywords: 'brief proyek email',
    action: () => brief.showModal(),
  },
  ...entries.map((entry, i) => ({
    name: entry.querySelector('strong').textContent,
    kind: entry.dataset.type,
    keywords:
      entry.querySelector('strong + span').textContent +
      ' ' +
      entry.dataset.type +
      ' ' +
      (entry.dataset.source || entry.href || cases[i].getAttribute('aria-label') || ''),
    artwork: entry.querySelector('.work-thumb'),
    href: entry.href,
    action: () => entry.click(),
  })),
  ...[...all('.skill'), ...posts].map((el) => ({
    name: document.getElementById(el.dataset.open).content.querySelector('h2')
      .textContent,
    kind: el.matches('.skill') ? 'Layanan' : 'Catatan',
    keywords:
      el.textContent +
      ' ' +
      document.getElementById(el.dataset.open).content.textContent,
    action: () => openDetail(el.dataset.open),
  })),
]
function showResults() {
  const words = query.value.toLowerCase().trim().split(/\s+/)
  const phrase = words.join(' ')
  const rank = ({ name }) => {
    const title = name.toLowerCase()
    if (title === phrase) return 0
    if (title.startsWith(phrase)) return 1
    if (title.includes(phrase)) return 2
    return 3
  }
  const found = directory
    .filter((item) => {
      const label = [item.name, item.kind, item.keywords]
        .join(' ')
        .toLowerCase()
      return words.every((word) => label.includes(word))
    })
    .sort((a, b) => rank(a) - rank(b))
  results.replaceChildren()
  for (const item of found) {
    const row = document.createElement(item.href ? 'a' : 'button')
    if (item.href) {
      row.href = item.href
      if (row.origin !== location.origin) {
        row.target = '_blank'
        row.rel = 'noopener'
      }
    }
    row.onclick = () => {
      finder.close()
      if (!item.href) item.action()
      if (item.href === '#semua-karya' && location.hash === item.href)
        revealArchive()
    }
    const kind = document.createElement('small')
    kind.textContent = item.kind
    if (item.artwork) row.append(item.artwork.cloneNode(true))
    row.append(item.name, kind, $('.case-link svg').cloneNode(true))
    results.append(row)
  }
  if (!found.length)
    results.textContent = 'Belum ketemu. Coba nama produk atau topik lain.'
  results.scrollTop = 0
  $('.finder-help [role=status]').textContent = found.length + ' hasil'
}
function startSearch() {
  toggleMenu(false)
  query.value = ''
  finder.showModal()
  showResults()
  query.focus()
}
$('.find').onclick = startSearch
query.oninput = showResults
document.addEventListener('keydown', (event) => {
  if (
    (event.metaKey || event.ctrlKey) &&
    event.key.toLowerCase() === 'k' &&
    !$('dialog[open]')
  ) {
    event.preventDefault()
    startSearch()
  }
})
finder.addEventListener('keydown', (e) => {
  if (e.isComposing) return
  const rows = [...results.children]
  if (e.key === 'Enter' && e.target === query) {
    e.preventDefault()
    rows[0]?.click()
  }
  if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
  e.preventDefault()
  const fields = [query, ...rows]
  const index = fields.indexOf(document.activeElement)
  fields[
    (index + (e.key === 'ArrowDown' ? 1 : -1) + fields.length) % fields.length
  ].focus()
})

// A brief stays in the current tab until the visitor chooses email or copy.
const form = brief.querySelector('form')
const feedback = $('#brief-status')
const manual = $('#manual-copy')
const intro = feedback.textContent
const email = $('.address a').textContent.trim()
for (const launch of all('[data-brief]'))
  launch.onclick = () => brief.showModal()
const story = form.elements.description
const needs = [...form.elements.need]
const undecided = needs.at(-1)
for (const choice of needs) {
  choice.onchange = () => {
    if (!choice.checked) return
    if (choice === undecided)
      needs.slice(0, -1).forEach((box) => (box.checked = false))
    else undecided.checked = false
  }
}
form.oninput = () => {
  story.setCustomValidity('')
  manual.hidden = true
  feedback.textContent = intro
}
function draft() {
  if (!story.value.trim())
    story.setCustomValidity('Ceritakan sedikit tentang idemu.')
  if (!form.reportValidity()) return
  const data = new FormData(form)
  const needs = data.getAll('need').join(', ')
  const sender = data.get('sender').trim()
  return [
    'Halo MekayaStudio,',
    sender && 'Saya ' + sender + '.',
    undecided.checked
      ? 'Saya masih ingin mendiskusikan pilihan yang paling cocok.'
      : needs && 'Saya tertarik dengan layanan ' + needs + '.',
    story.value.trim(),
  ]
    .filter(Boolean)
    .join('\n\n')
}
form.onsubmit = (e) => {
  e.preventDefault()
  const text = draft()
  if (!text) return
  feedback.textContent =
    'Kalau aplikasi email tidak terbuka, salin draf dan kirim ke ' + email + '.'
  location.href =
    'mailto:' +
    email +
    '?subject=Diskusi%20proyek%20MekayaStudio&body=' +
    encodeURIComponent(text)
}
$('#copy-brief').onclick = async () => {
  const text = draft()
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
    feedback.textContent =
      'Draf disalin. Kirim ke ' + email + ' saat kamu siap.'
  } catch {
    manual.hidden = false
    manual.value = text
    manual.select()
    feedback.textContent =
      'Salin teks yang dipilih, lalu kirim ke ' + email + '.'
  }
}

// Keep old fragment links working. New shares use the static HTML pages.
const detailRoutes = new Map()
for (const [section, items] of [
  ['karya', cases],
  ['layanan', all('.skill')],
  ['catatan', posts],
]) {
  for (const { dataset } of items)
    detailRoutes.set('#' + section + '/' + dataset.open, dataset.open)
}
$('.permalink button').onclick = async () => {
  const target = new URL($('a[data-open="' + reader.dataset.page + '"]').href)
  const feedback = $('.permalink [role=status]')
  try {
    await navigator.clipboard.writeText(target.href)
    feedback.textContent = 'Tautan disalin'
  } catch {
    const field = $('.permalink input')
    field.value = target.href
    field.hidden = false
    field.select()
    feedback.textContent = 'Salin teks yang dipilih.'
  }
}
let openedFrom = ''
function readLocation() {
  const demo = options.find((item) => location.hash === '#demo/' + item.dataset.project)
  if (demo) {
    selectDemo(demo)
    $('#demo').scrollIntoView({ behavior: 'instant' })
  }
  const key = detailRoutes.get(location.hash)
  openedFrom = key ? location.hash : ''
  if (!key) {
    if (reader.open) reader.close()
    return
  }
  const section = location.hash.split('/')[0]
  $(section).scrollIntoView({ behavior: 'instant' })
  openDetail(key)
}
reader.addEventListener('close', () => {
  // A new detail can open before the previous dialog's close event fires.
  if (reader.open) return
  article.replaceChildren()
  if (openedFrom && location.hash === openedFrom)
    history.replaceState(null, '', location.hash.split('/')[0])
  openedFrom = ''
})
window.addEventListener('hashchange', readLocation)
readLocation()

// Interactive motion. Springs chase the pointer and write plain numbers into
// custom properties; the stylesheet decides what each number moves.
const jobs = new Set()
let pending = 0,
  before = 0
function turn(now) {
  const dt = Math.max(0.001, Math.min(0.05, (now - before) / 1000))
  before = now
  for (const job of jobs) if (!job(dt)) jobs.delete(job)
  pending = jobs.size ? requestAnimationFrame(turn) : 0
}
function run(job) {
  jobs.add(job)
  if (pending) return
  before = performance.now()
  pending = requestAnimationFrame(turn)
}
const clamp = (value, limit = 1) => Math.max(-limit, Math.min(limit, value))
const glide = (rate, dt) => 1 - Math.exp(-rate * dt)

// Ease a few numbers toward their targets and publish them on an element.
function follow(element, names) {
  const value = names.map(() => 0)
  const goal = names.map(() => 0)
  function chase(dt) {
    let unsettled = false
    names.forEach((name, i) => {
      value[i] += (goal[i] - value[i]) * glide(8, dt)
      if (Math.abs(goal[i] - value[i]) < 0.002) value[i] = goal[i]
      else unsettled = true
      if (value[i]) element.style.setProperty(name, value[i].toFixed(3))
      else element.style.removeProperty(name)
    })
    return unsettled
  }
  return (...next) => {
    next.forEach((n, i) => (goal[i] = n))
    run(chase)
  }
}
// Where the pointer sits inside a box: -1 at its left or top edge, 1 opposite.
function track(stage, names, target = stage) {
  const move = follow(target, names)
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || reduced.matches) return
    const box = stage.getBoundingClientRect()
    move(
      clamp(((e.clientX - box.left) / box.width) * 2 - 1),
      clamp(((e.clientY - box.top) / box.height) * 2 - 1),
    )
  })
  stage.addEventListener('pointerleave', () => move(0, 0))
}
track($('.hero'), ['--px', '--py'])
track($('.footer-body'), ['--px', '--py'])
track($('.letter-study'), ['--sx', '--sy'], $('.mark-stage'))
for (const card of all('.skill')) track(card, ['--sx', '--sy'])

// Keys are loose objects. Pick one up and it follows the hand on a short
// elastic; let go, or throw it, and a spring carries it home.
const tether = 340
function loosen(key) {
  let x = 0,
    y = 0,
    vx = 0,
    vy = 0,
    lean = 0,
    grip = null,
    carried = false
  function swing(dt) {
    if (grip) {
      vx += (clamp((grip.x - x) / dt, 2500) - vx) * 0.4
      vy += (clamp((grip.y - y) / dt, 2500) - vy) * 0.4
      x = grip.x
      y = grip.y
    } else {
      vx += (-210 * x - 15 * vx) * dt
      vy += (-210 * y - 15 * vy) * dt
      x += vx * dt
      y += vy * dt
    }
    lean += (clamp(vx * 0.014, 16) - lean) * glide(10, dt)
    const home = !grip && Math.hypot(x, y) < 0.1 && Math.hypot(vx, vy) < 4
    if (home) x = y = vx = vy = lean = 0
    key.classList.toggle('adrift', !home)
    for (const [name, value] of [
      ['--dx', x.toFixed(1) + 'px'],
      ['--dy', y.toFixed(1) + 'px'],
      ['--lean', lean.toFixed(2) + 'deg'],
    ])
      if (home) key.style.removeProperty(name)
      else key.style.setProperty(name, value)
    return !home
  }
  // The pull eases off with distance, so a key never quite leaves its tether.
  function stretch(dx, dy) {
    const give = tether / (tether + Math.hypot(dx, dy))
    return [dx * give, dy * give]
  }
  key.addEventListener('pointerdown', (e) => {
    if (e.button || reduced.matches) return
    key.classList.add('held')
    carried = false
    if (e.pointerType === 'touch') return
    key.setPointerCapture(e.pointerId)
    // Catching a key in flight continues from where it is.
    const taut = tether / (tether - Math.min(Math.hypot(x, y), tether - 1))
    grip = {
      id: e.pointerId,
      x,
      y,
      fromX: x * taut - e.clientX,
      fromY: y * taut - e.clientY,
    }
    run(swing)
  })
  key.addEventListener('pointermove', (e) => {
    if (e.pointerId !== grip?.id) return
    const dx = grip.fromX + e.clientX
    const dy = grip.fromY + e.clientY
    carried ||= Math.hypot(dx, dy) > 6
    ;[grip.x, grip.y] = stretch(dx, dy)
  })
  function drop(e) {
    key.classList.remove('held')
    if (e.pointerId === grip?.id) grip = null
    // No click follows a cancelled press, so nothing is left to swallow.
    if (e.type === 'pointercancel') carried = false
  }
  key.addEventListener('pointerup', drop)
  key.addEventListener('pointercancel', drop)
  key.addEventListener('lostpointercapture', drop)
  // Putting a key down after carrying it is not a click on its link.
  key.addEventListener('click', (e) => {
    if (carried) e.preventDefault()
    carried = false
  })
  key.addEventListener('dragstart', (e) => {
    if (!reduced.matches) e.preventDefault()
  })
  key.classList.add('loose')
}
for (const key of all('.key, .enter-key')) loosen(key)

// The footer keys also answer the real keyboard while they are on screen.
const command = $('footer .key')
const mirrored = new Map([
  ['Meta', command],
  ['Control', command],
  ['Enter', $('.enter-key')],
])
document.addEventListener('keydown', (e) => {
  const key = mirrored.get(e.key)
  if (!key || e.repeat || reduced.matches || $('dialog[open]')) return
  const box = key.getBoundingClientRect()
  if (box.bottom > 0 && box.top < innerHeight) key.classList.add('held')
})
function letGo() {
  for (const key of mirrored.values()) key.classList.remove('held')
}
document.addEventListener('keyup', letGo)
window.addEventListener('blur', letGo)

// Halftone lens. Every dotted texture is a pseudo-element, so a canvas with the
// same box, turn and mask sits on top of it and paints only the dots near the
// pointer or inside a ripple. At rest the canvas is empty and the texture is
// exactly the one in the stylesheet.
const lenses = []
function halftone(host, pseudo) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  const pointer = { x: 0, y: 0 }
  const spot = { x: 0, y: 0 }
  let layers = [],
    ripples = [],
    width = 0,
    height = 0,
    density = 1,
    upright,
    wanted = 0,
    strength = 0
  function measure() {
    const look = getComputedStyle(host, pseudo)
    width = parseFloat(look.width)
    height = parseFloat(look.height)
    for (const side of ['left', 'top', 'width', 'height'])
      canvas.style[side] = look[side]
    canvas.style.transform = look.transform
    canvas.style.zIndex = look.zIndex
    for (const part of ['Image', 'Size', 'Position', 'Repeat', 'Composite'])
      canvas.style['mask' + part] = look['mask' + part]
    canvas.style.opacity = Math.min(1, look.opacity * 1.7)
    upright = new DOMMatrix(look.transform)
    upright.e = upright.f = 0
    upright.invertSelf()
    density = Math.min(2, devicePixelRatio, Math.sqrt(3e6 / (width * height)))
    // Read the dots back from the gradients that draw them.
    const sizes = look.backgroundSize.split(', ')
    const starts = look.backgroundPosition.split(', ')
    layers = [
      ...look.backgroundImage.matchAll(
        /radial-gradient\(rgba?\(([^)]+)\) ([\d.]+)(%|px)/g,
      ),
    ].map(([, channels, stop, unit], i) => {
      const pitch = parseFloat(sizes[i] || sizes[0])
      const [x, y] = (starts[i] || starts[0])
        .split(' ')
        .map((at, axis) =>
          at.endsWith('%')
            ? (((axis ? height : width) - pitch) * parseFloat(at)) / 100
            : parseFloat(at),
        )
      return {
        // A faint dot brightens as it swells, so its own alpha is dropped.
        color: 'rgb(' + channels.split(',').slice(0, 3) + ')',
        pitch,
        x: x + pitch / 2,
        y: y + pitch / 2,
        radius: unit === '%' ? (stop / 100) * pitch * Math.SQRT1_2 : +stop,
      }
    })
  }
  measure()
  if (!layers.length || !(width * height)) return
  canvas.className = 'dots'
  canvas.width = canvas.height = 0
  host.append(canvas)
  new ResizeObserver(measure).observe(host)

  function toLocal(x, y) {
    const box = canvas.getBoundingClientRect()
    const point = upright.transformPoint({
      x: x - box.left - box.width / 2,
      y: y - box.top - box.height / 2,
    })
    return { x: point.x + width / 2, y: point.y + height / 2 }
  }
  const firstFrom = (origin, pitch, edge) =>
    origin + Math.ceil((edge - origin) / pitch) * pitch
  function paint(dt) {
    strength += (wanted - strength) * glide(10, dt)
    spot.x += (pointer.x - spot.x) * glide(18, dt)
    spot.y += (pointer.y - spot.y) * glide(18, dt)
    for (const ripple of ripples) ripple.age += dt
    ripples = ripples.filter((ripple) => ripple.age < 1.3)
    const span = Math.round(width * density)
    if (canvas.width !== span) {
      canvas.width = span
      canvas.height = Math.round(height * density)
    }
    ctx.setTransform(density, 0, 0, density, 0, 0)
    ctx.clearRect(0, 0, width, height)
    const centre = strength > 0.01 ? toLocal(spot.x, spot.y) : null
    for (const { color, pitch, x, y, radius } of layers) {
      if (!centre && !ripples.length) break
      const reach = pitch * 13
      const wide = ripples.length > 0
      const left = wide ? -pitch : Math.max(-pitch, centre.x - reach)
      const right = wide ? width + pitch : Math.min(width, centre.x + reach)
      const top = wide ? -pitch : Math.max(-pitch, centre.y - reach)
      const bottom = wide ? height + pitch : Math.min(height, centre.y + reach)
      // Four shades are enough to fade a dot in without a fill per dot.
      const shades = [0, 1, 2, 3].map(() => new Path2D())
      for (let cy = firstFrom(y, pitch, top); cy <= bottom; cy += pitch)
        for (let cx = firstFrom(x, pitch, left); cx <= right; cx += pitch) {
          let lift = 0
          if (centre) {
            const away = Math.hypot(cx - centre.x, cy - centre.y) / reach
            if (away < 1) lift = strength * (1 - away * away) ** 2
          }
          for (const ripple of ripples) {
            const band =
              (Math.hypot(cx - ripple.x, cy - ripple.y) - ripple.age * 440) /
              (pitch * 7)
            if (band > -1 && band < 1)
              lift += (1 - band * band) ** 2 * (1 - ripple.age / 1.3)
          }
          if (lift < 0.04) continue
          const size = radius * (1 + Math.min(lift, 1.15))
          const shade = shades[Math.min(3, Math.floor(lift * 8))]
          shade.moveTo(cx + size, cy)
          shade.arc(cx, cy, size, 0, 7)
        }
      ctx.fillStyle = color
      shades.forEach((shade, i) => {
        ctx.globalAlpha = (i + 1) / 4
        ctx.fill(shade)
      })
    }
    const busy =
      Math.abs(wanted - strength) > 0.01 ||
      Math.hypot(pointer.x - spot.x, pointer.y - spot.y) > 0.5 ||
      ripples.length > 0
    // A lens that has faded out hands its pixels back.
    if (!busy && !wanted) canvas.width = canvas.height = 0
    return busy
  }
  return {
    aim(x, y) {
      pointer.x = x
      pointer.y = y
      // A lens that had faded out reappears under the pointer, not from afar.
      if (strength < 0.01) Object.assign(spot, pointer)
      wanted = 1
      run(paint)
    },
    rest() {
      wanted = 0
      run(paint)
    },
    ripple(x, y) {
      ripples.push({ ...toLocal(x, y), age: 0 })
      run(paint)
    },
    wake() {
      if (wanted) run(paint)
    },
  }
}
// The pointer swells the dots under it; a press sends a ring through them.
// A texture gets its canvases the first time it is used, so a page nobody
// has touched yet carries none.
function texture(stage, hosts = [stage]) {
  let set
  function ready() {
    if (set) return set
    set = hosts
      .flatMap((host) => [
        halftone(host, '::before'),
        halftone(host, '::after'),
      ])
      .filter(Boolean)
    lenses.push(...set)
    return set
  }
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || reduced.matches) return
    for (const lens of ready()) lens.aim(e.clientX, e.clientY)
  })
  stage.addEventListener('pointerleave', () => {
    for (const lens of set || []) lens.rest()
  })
  stage.addEventListener('pointerdown', (e) => {
    if (reduced.matches) return
    for (const lens of ready()) lens.ripple(e.clientX, e.clientY)
  })
}
if (!reduced.matches) {
  texture($('.hero'), [$('.hero .artwork')])
  texture($('.footer-body'), [$('.footer-body .artwork')])
  texture($('.studio'), [$('.studio'), $('.mark-stage')])
  for (const card of all('.skill'))
    texture(card, [card.querySelector('.picture')])
  for (const cover of all('.finance, .shortcuts')) texture(cover)
  // The page can move under a still pointer.
  window.addEventListener(
    'scroll',
    () => {
      for (const lens of lenses) lens.wake()
    },
    { passive: true },
  )
}

// Pen strokes redraw when the word they mark is pointed at.
for (const stroke of all('.circled img, .underline'))
  stroke.parentElement.addEventListener('pointerenter', () => {
    if (reduced.matches) return
    stroke.animate(
      [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }],
      { duration: 550, easing: ease },
    )
  })

// Words, covers and keys that start below the fold wait there, then arrive
// once. Anything already on screen when the page opens is left alone.
if ('IntersectionObserver' in window && !reduced.matches) {
  const shares = new Map()
  const arrivals = new IntersectionObserver(
    (entries) => {
      for (const { target, intersectionRatio } of entries) {
        if (intersectionRatio < shares.get(target) - 0.05) continue
        target.classList.add('in-view')
        arrivals.unobserve(target)
      }
    },
    { threshold: [0.25, 0.45, 0.6] },
  )
  for (const [selector, share] of [
    ['main h2, .pitch h2', 0.6],
    ['.letters, .prompt, .footer-body', 0.6],
    ['#tryout, .mark-stage', 0.45],
    ['.notes', 0.25],
  ])
    for (const element of all(selector)) {
      const box = element.getBoundingClientRect()
      if (box.height && box.top < innerHeight) continue
      shares.set(element, share)
    }
  for (const element of shares.keys()) {
    element.classList.add('reveal')
    arrivals.observe(element)
  }
  for (const group of all('.notes, .letters'))
    [...group.children].forEach((child, i) => child.style.setProperty('--i', i))
}
