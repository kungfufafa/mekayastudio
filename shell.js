// Behaviour every page shares: the header menu, the contact panel and the
// work filters. main.js adds the home page's own interactions on top.
export const $ = (selector) => document.querySelector(selector)
export const all = (selector) => [...document.querySelectorAll(selector)]
const menu = $('#menu')
const nav = $('#nav')

export function toggleMenu(open) {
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

// Each filter shows one kind of work and picks the grid that suits the count.
export function filterWorks(scope, entries) {
  const list = scope.querySelector('.work-list')
  const filters = [...scope.querySelectorAll('.filters button')]
  filters.forEach((filter, index) => {
    filter.onclick = () => {
      const scrolled = scope.getBoundingClientRect().top < 0
      for (const item of filters)
        item.setAttribute('aria-pressed', item === filter)
      for (const entry of entries)
        entry.hidden = index !== 0 && entry.dataset.type !== filter.textContent
      const count = entries.filter((entry) => !entry.hidden).length
      if (index === 0) list.dataset.layout = 'mixed'
      else if (count === 1) list.dataset.layout = 'single'
      else list.dataset.layout = count <= 4 ? 'pairs' : 'triples'
      if (scrolled)
        scope.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  })
}

// The work index is complete without a script, so its filters wait for one.
const index = $('.gallery-page')
if (index) {
  index.querySelector('.filters').hidden = false
  filterWorks(index, all('.gallery-page .work-list > a'))
}
