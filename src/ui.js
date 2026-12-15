const $ = (selector) => document.querySelector(selector)
const root = document.documentElement
const params = new URLSearchParams(location.search)
const range = $('#range')
const save = (key, value) => {
  try {
    localStorage.setItem(key, value)
  } catch {}
}
if (range) {
  range.value = params.get('range') === 'full' ? 'full' : 'summary'
  const update = () => {
    document.body.classList.toggle('full', range.value === 'full')
    $('#printlang').href = $('#printlang').href.split('?')[0] + '?range=' + range.value
  }
  update()
  range.onchange = update
  $('#printNow').onclick = () => window.print()
  if (params.has('print'))
    window.addEventListener('load', async () => {
      await document.fonts.ready
      window.print()
    })
} else {
  const theme = $('#theme')
  const apply = (value) => {
    root.dataset.theme = value
    theme.setAttribute('aria-pressed', value === 'dark')
  }
  apply(root.dataset.theme)
  theme.onclick = () => {
    apply(root.dataset.theme === 'dark' ? 'light' : 'dark')
    save('saja-theme', root.dataset.theme)
    if (params.has('theme')) {
      params.set('theme', root.dataset.theme)
      history.replaceState(null, '', '?' + params + location.hash)
    }
  }
  const nav = $('#links')
  if (document.querySelector('base'))
    for (const a of document.querySelectorAll('a[href^="#"]')) a.href = new URL(a.hash, location.href).href
  const toggle = (open) => {
    nav.classList.toggle('open', open)
    $('#menu').setAttribute('aria-expanded', open)
  }
  $('#menu').onclick = () => toggle(!nav.classList.contains('open'))
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#menu')) toggle(false)
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      toggle(false)
      $('#menu').focus()
    }
  })
  const sections = [...document.querySelectorAll('main section')]
  const language = $('.language')
  if (location.protocol === 'file:' && language.getAttribute('href').endsWith('/')) {
    language.href += 'index.html'
  }
  const sync = () => {
    const bottom = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 2
    const target = sections.find((s) => '#' + s.id === location.hash)
    const onTarget = target && Math.abs(target.getBoundingClientRect().top - 90) < 3
    const active =
      onTarget || (bottom && target && target.getBoundingClientRect().top >= 0)
        ? target
        : bottom
          ? sections.at(-1)
          : sections.filter((s) => s.getBoundingClientRect().top <= 115).at(-1) || sections[0]
    for (const a of nav.children) {
      if (a.hash === '#' + active.id) a.setAttribute('aria-current', 'location')
      else a.removeAttribute('aria-current')
    }
    language.hash = active.id
  }
  window.addEventListener('scroll', sync, { passive: true })
  window.addEventListener('hashchange', sync)
  window.addEventListener('load', sync)
  sync()
  language.onclick = () => {
    save('saja-lang', root.lang === 'ko' ? 'en' : 'ko')
    if (location.protocol === 'file:') language.search = '?theme=' + root.dataset.theme
  }
  const dialog = $('dialog')
  const desktop = $('#desktop-view')
  const frame = desktop.querySelector('iframe')
  $('#desktop').onclick = () => {
    frame.src = 'desktop.html?lang=' + root.lang
    desktop.showModal()
  }
  desktop.onclose = () => {
    frame.removeAttribute('src')
    $('#desktop').focus({ preventScroll: true })
  }
  window.addEventListener('message', (event) => {
    if (!desktop.open || event.source !== frame.contentWindow) return
    // Browsers may report an opaque origin ("null") for a local file.
    if (location.protocol !== 'file:' && event.origin !== location.origin) return
    if (event.data === 'desktop:exit') desktop.close()
  })
  $('#print').onclick = () => dialog.showModal()
  $('#cancel').onclick = () => dialog.close()
  dialog.querySelector('form').onsubmit = (e) => {
    e.preventDefault()
    const values = new FormData(e.currentTarget)
    const page = values.get('document') + '.html?range=' + values.get('range')
    dialog.close()
    window.open(page + (e.submitter.value === 'print' ? '&print=1' : ''), '_blank', 'noopener')
  }
}
