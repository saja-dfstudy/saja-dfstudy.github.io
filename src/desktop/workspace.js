const exitLabel = tr('기본 화면으로 돌아가기', 'Return to portfolio')
const tabs = ['desktop', 'timeline']
$('header').innerHTML =
  `<button class="brand" data-win="info"><img src="assets/img/favicon.jpg" alt="">${esc(alias)}</button>
<nav>${tabs.map((t) => `<a href="#${t}">${t}</a>`).join('')}</nav>
<time id="clock"><span><span class="clock-year"></span><span class="clock-date"></span></span>
<span><span class="clock-time"></span><span class="clock-seconds"></span></span></time>
<button id="language" aria-label="${tr('Switch to English', '한국어로 전환')}">${tr('<b>KO</b> / EN', 'KO / <b>EN</b>')}</button>
<button id="exit" aria-label="${exitLabel}" title="${exitLabel}">${I('log-out')}<span>Exit</span></button>`
const clock = $('#clock')
const kst = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})
function tick() {
  const { year, month, day, hour, minute, second } = Object.fromEntries(
    kst.formatToParts().map(({ type, value }) => [type, value]),
  )
  clock.dateTime = `${year}-${month}-${day}T${hour}:${minute}:${second}+09:00`
  clock.title = `${year}.${month}.${day} ${hour}:${minute}:${second} KST`
  $('.clock-year', clock).textContent = year + '.'
  $('.clock-date', clock).textContent = month + '.' + day
  $('.clock-time', clock).textContent = hour + ':' + minute
  $('.clock-seconds', clock).textContent = ':' + second + ' KST'
}
tick()
setInterval(tick, 1000)
function exitDesktop() {
  if (parent !== window) parent.postMessage('desktop:exit', '*')
  else location.href = ko ? 'index.html' : 'en/index.html'
}
$('#exit').onclick = exitDesktop

const home = $('#home')
const titles = {
  files: tr('파일', 'Files'),
  editor: tr('문서', 'Editor'),
  info: tr('프로필', 'Profile'),
}
const symbols = { files: 'folder-open', editor: 'file-text', info: 'terminal' }
const win = (key, inner) => `<section class="win" id="w-${key}" aria-label="${titles[key]}">
 <div class="handle">${I(symbols[key])}<b>${titles[key]}</b>
 <button data-hide title="${tr('최소화', 'Minimize')}">${I('minus')}</button>
 <button data-max title="${tr('크기 전환', 'Maximize or restore')}" aria-pressed="false">${I('maximize-2')}</button></div>${inner}</section>`
const folders = indexes
  .map(
    (g) => `<button data-dir="${g}" title="${esc(label[g])}" style="--tone:${tones[g]}">
<svg viewBox="0 0 42 36" aria-hidden="true"><path d="M2 6H5V3H18V6H21V9H39V30H3Z" fill="var(--tone)"/><path d="M5 12H36V25H5Z" fill="#eeeaff"/><path d="M1 15H41V30H38V33H4V30H1Z" fill="var(--tone)"/><path d="M3 16H39V18H3Z" fill="#fff6"/></svg>${names[g]}</button>`,
  )
  .join('')
const searchLabel = tr('전체 기록 검색', 'Search all records')
const about = `<div class="aboutme"><img src="assets/img/favicon.jpg" alt=""><strong>${esc(alias)}</strong> / ${esc(owner)}
<p>Digital Forensics · ${esc(pick('education')[0]?.title)}</p>${links}
<h3>${tr('언어 및 도구', 'Languages & tools')}</h3><p>${[...archive.languages, ...archive.tools].map(esc).join(' · ')}</p>
<h3>${tr('관심 분야', 'Interests')}</h3>${interests}</div>`
const stepper = `<div class="vimline"><span>READ ONLY</span>
  <button id="previous" title="${tr('이전 문서', 'Previous file')}">${I('chevron-left')}</button>
  <output id="position"></output><button id="next" title="${tr('다음 문서', 'Next file')}">${I('chevron-right')}</button>
  <i>UTF-8 &nbsp; Markdown</i></div>`
const petLabel = tr('고양이 쓰다듬기', 'Pet the cat')
home.innerHTML = `<div class="wallpaper"><div class="scene">
<canvas aria-hidden="true"></canvas>
<button id="pet-cat" aria-label="${petLabel}" title="${petLabel}"></button>
</div></div>
<div id="desks">
${win('files', `<div class="folders">${folders}</div><label class="omnibox">${I('search')}<input type="search" autocomplete="off" aria-label="${searchLabel}" placeholder="${searchLabel}"><kbd>/</kbd><output id="count"></output></label><div id="filelist"></div>`)}
${win('info', about)}
${win('editor', '<div class="sheet" tabindex="0"></div>' + stepper)}
</div>
<div class="dock" role="group" aria-label="${tr('작업 표시줄', 'Taskbar')}">${Object.keys(symbols)
  .map(
    (k) =>
      `<button data-win="${k}" aria-controls="w-${k}">${k === 'info' ? '<img src="assets/img/favicon.jpg" alt="">' : I(symbols[k])}<span>${titles[k]}</span></button>`,
  )
  .join('')}
<button id="restore" title="${tr('창 위치와 크기를 처음 배치로 되돌리기', 'Restore initial window sizes and positions')}">${I('panels-top-left')} ${tr('배치 초기화', 'Reset layout')}</button></div>`
city($('.wallpaper canvas'), $('#pet-cat'))

const desk = $('#desks'),
  list = $('#filelist'),
  box = $('.omnibox input')
const windows = [...desk.children],
  narrow = matchMedia('(max-width:850px), (max-height:575px)')
let z = 10,
  active,
  selected,
  folder,
  rows = [],
  sequence = []
function updateTaskbar() {
  for (const w of windows) w.classList.toggle('active', w === active)
  for (const button of document.querySelectorAll('[data-win]')) {
    const w = $('#w-' + button.dataset.win)
    button.setAttribute('aria-pressed', w === active)
    button.classList.toggle('running', !w.hidden)
    const action =
      w === active && button.closest('.dock')
        ? tr('최소화', 'Minimize')
        : w.hidden
          ? tr('열기', 'Open')
          : tr('앞으로 가져오기', 'Bring to front')
    button.title = titles[button.dataset.win] + ' · ' + action
  }
}
function raise(win) {
  if (narrow.matches) windows.forEach((w) => (w.hidden = w !== win))
  win.hidden = false
  if (active !== win || !win.style.zIndex) win.style.zIndex = ++z
  active = win
  updateTaskbar()
}
function minimize(w) {
  w.hidden = true
  const next = windows.filter((v) => !v.hidden).sort((a, b) => b.style.zIndex - a.style.zIndex)[0]
  if (next) raise(next)
  else {
    active = null
    updateTaskbar()
  }
}
function maximize(w, enabled) {
  w.classList.toggle('full', enabled)
  const button = $('[data-max]', w)
  button.setAttribute('aria-pressed', enabled)
  button.title = enabled ? tr('이전 크기로', 'Restore size') : tr('최대화', 'Maximize')
  button.innerHTML = I(enabled ? 'minimize-2' : 'maximize-2')
}
function reset() {
  for (const w of windows) {
    w.style.cssText = ''
    maximize(w, false)
    w.hidden = w.id === 'w-info'
    bounds.delete(w)
  }
  raise($('#w-editor'))
}

// Keep restored geometry independent of fullscreen and viewport changes.
const bounds = new Map()
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
function fit(w, rect) {
  const width = Math.min(rect.width, desk.clientWidth)
  const height = Math.min(rect.height, desk.clientHeight)
  Object.assign(w.style, {
    width: width + 'px',
    height: height + 'px',
    left: clamp(rect.left, 0, desk.clientWidth - width) + 'px',
    top: clamp(rect.top, 0, desk.clientHeight - height) + 'px',
  })
}
function startDrag(e, w, edge) {
  if (narrow.matches || e.button !== 0 || !e.isPrimary || w.classList.contains('full')) return
  const grip = e.currentTarget
  const x = w.offsetLeft,
    y = w.offsetTop,
    width = w.offsetWidth,
    height = w.offsetHeight
  const right = x + width,
    bottom = y + height
  const minWidth = 320,
    minHeight = w.id === 'w-files' ? 320 : 205
  grip.setPointerCapture(e.pointerId)
  desk.classList.add('dragging')
  grip.onpointermove = (move) => {
    if (move.pointerId !== e.pointerId) return
    const dx = move.clientX - e.clientX,
      dy = move.clientY - e.clientY
    let left = x,
      top = y,
      r = right,
      b = bottom
    if (edge.includes('w')) left = clamp(x + dx, 0, right - minWidth)
    if (edge.includes('e')) r = clamp(right + dx, x + minWidth, desk.clientWidth)
    if (edge.includes('n')) top = clamp(y + dy, 0, bottom - minHeight)
    if (edge.includes('s')) b = clamp(bottom + dy, y + minHeight, desk.clientHeight)
    const rect = edge
      ? { left, top, width: r - left, height: b - top }
      : {
          left: clamp(x + dx, 0, desk.clientWidth - width),
          top: clamp(y + dy, 0, desk.clientHeight - height),
          width,
          height,
        }
    bounds.set(w, rect)
    fit(w, rect)
  }
  grip.onlostpointercapture = () => {
    grip.onpointermove = null
    desk.classList.remove('dragging')
  }
}
for (const w of windows) {
  const handle = $('.handle', w)
  w.onpointerdown = () => raise(w)
  w.onfocusin = () => raise(w)
  handle.onpointerdown = (e) => {
    if (!e.target.closest('button')) startDrag(e, w, '')
  }
  for (const edge of ['n', 'e', 's', 'w', 'ne', 'nw', 'se', 'sw']) {
    const grip = document.createElement('div')
    grip.className = 'grip ' + edge
    grip.style.cursor = edge + '-resize'
    grip.onpointerdown = (e) => startDrag(e, w, edge)
    w.append(grip)
  }
  const toggle = () => {
    maximize(w, !w.classList.contains('full'))
    raise(w)
  }
  handle.ondblclick = (e) => {
    if (!e.target.closest('button') && !narrow.matches) toggle()
  }
  $('[data-max]', w).onclick = toggle
  $('[data-hide]', w).onclick = () => minimize(w)
}
$('#restore').onclick = reset
narrow.addEventListener('change', () => {
  if (narrow.matches) {
    for (const w of windows) {
      for (const key of ['left', 'top', 'width', 'height']) w.style[key] = ''
    }
    raise(active || $('#w-editor'))
  } else {
    $('#w-files').hidden = $('#w-editor').hidden = false
    raise(active || $('#w-editor'))
  }
})
new ResizeObserver(() => {
  if (narrow.matches || !desk.clientWidth) return
  for (const [w, rect] of bounds) fit(w, rect)
}).observe(desk)
const searchIndex = new Map(
  flat.map((x) => {
    const parts = [
      x.id,
      x.start,
      ...['ko', 'en'].flatMap((l) => {
        const entry = archive[l].entries.find((other) => other.id === x.id)
        return [archive[l].label[x.group], entry?.title, entry?.sub, entry?.body]
      }),
    ]
    return [
      x,
      parts
        .join(' ')
        .replace(/<[^>]+>/g, ' ')
        .toLowerCase(),
    ]
  }),
)
function recordDates(x) {
  const start = `<time datetime="${x.start}">${esc(x.startText)}</time>`
  if (!x.endText)
    return `<span class="dates"><span><small>${tr('날짜', 'Date')}</small> ${start}</span></span>`
  const end =
    x.end === 'present'
      ? `<strong>${esc(x.endText)}</strong>`
      : `<span><small>${tr('종료', 'End')}</small> <time datetime="${x.end}">${esc(x.endText)}</time></span>`
  return `<span class="dates">
    <span><small>${tr('시작', 'Start')}</small> ${start}</span>
    <span class="until" aria-hidden="true">→</span>
    ${end}
  </span>`
}
function browse(group) {
  if (group) {
    box.value = ''
    folder = group
  }
  const terms = box.value.trim().toLowerCase().split(/\s+/)
  rows = group
    ? pick(group)
    : flat.filter((x) => terms.every((t) => searchIndex.get(x).includes(t)))
  $('#w-files b').textContent = '~/' + alias + '/' + (group ? group + '/' : '*')
  $('#count').textContent = rows.length + ' / ' + entries.length
  for (const b of document.querySelectorAll('[data-dir]'))
    b.setAttribute('aria-pressed', group === b.dataset.dir)
  list.innerHTML =
    rows
      .map(
        (x) =>
          `<button data-file="${x.id}" aria-pressed="${x === selected}">${I('file-text')}<span>${esc(x.title)}
          <small>${group ? '' : esc(names[x.group]) + ' · '}${esc(x.period)}</small></span></button>`,
      )
      .join('') || `<p>${tr('일치하는 기록이 없습니다.', 'No matches.')}</p>`
  list.scrollTop = 0
}
box.oninput = () => browse(box.value.trim() ? null : folder)
box.onkeydown = (e) => {
  if (e.key === 'Enter' && !e.isComposing && rows[0]) read(rows[0])
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    list.querySelector('button')?.focus()
  }
}
function read(x) {
  if (!x) return
  if (!rows.includes(x)) browse(x.group)
  sequence = rows
  selected = x
  $('#w-editor b').textContent = titles.editor + ' · ' + x.id + '.md'
  const lines = [
    `<h1># ${esc(x.title)}</h1>`,
    recordDates(x),
    `<em>${tr('유형', 'Type')}</em> ${esc(x.kind || label[x.group])}`,
    esc(x.sub),
    bodyText(x),
  ].filter(Boolean)
  $('.sheet').innerHTML = lines
    .map((t, i) => `<div><small aria-hidden="true">${i + 1}</small><div>${t}</div></div>`)
    .join('')
  $('.sheet').scrollTop = 0
  $('#position').textContent = two(sequence.indexOf(x) + 1) + ' / ' + two(sequence.length)
  $('#next').disabled = $('#previous').disabled = sequence.length < 2
  for (const file of list.children) {
    file.setAttribute('aria-pressed', file.dataset.file === x.id)
    if (file.dataset.file === x.id) file.scrollIntoView({ block: 'nearest' })
  }
  raise($('#w-editor'))
}
function step(delta) {
  if (sequence.length < 2) return
  const index = (sequence.indexOf(selected) + delta + sequence.length) % sequence.length
  read(sequence[index])
}
$('#previous').onclick = () => step(-1)
$('#next').onclick = () => step(1)

let timelineScroll = 0
function route() {
  const view = location.hash.slice(1)
  const tab = tabs.includes(view) ? view : 'desktop'
  if (!timeline.hidden && tab === 'desktop') timelineScroll = window.scrollY
  home.hidden = tab !== 'desktop'
  timeline.hidden = tab !== 'timeline'
  for (const a of document.querySelectorAll('nav a'))
    a.setAttribute('aria-current', String(a.hash === '#' + tab))
  if (tab === 'timeline' && !$('#graph').childElementCount) renderTimeline()
  window.scrollTo(0, tab === 'timeline' ? timelineScroll : 0)
}
function changeTab(hash) {
  history.replaceState(null, '', hash)
  route()
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]')
  if (a && !e.ctrlKey && !e.metaKey) {
    e.preventDefault()
    changeTab(a.hash)
    return
  }
  const button = e.target.closest('button')
  if (!button) return
  const { file, dir, win } = button.dataset
  if (file) read(lookup(file))
  if (dir) {
    browse(dir)
    raise($('#w-files'))
  }
  if (win) {
    if (home.hidden) changeTab('#desktop')
    const target = $('#w-' + win)
    if (button.closest('.dock') && active === target) minimize(target)
    else raise(target)
  }
})
$('#language').onclick = () => {
  const next = new URL(location.href)
  next.searchParams.set('lang', tr('en', 'ko'))
  if (selected) next.searchParams.set('doc', selected.id)
  if (folder) next.searchParams.set('folder', folder)
  next.searchParams.set('window', active?.id || 'w-editor')
  next.searchParams.set('year', year.value)
  next.searchParams.set('view', timelineView)
  next.searchParams.set('span', overview ? 'all' : String(chartStart))
  next.searchParams.set('kind', kind.value)
  location.replace(next.href)
}
document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
  if (detail.open) return detailKeydown(e)
  if (e.key === 'Escape') {
    e.preventDefault()
    if (e.target === box) {
      box.value = ''
      browse(folder)
      box.blur()
      return
    }
    if (!home.hidden && active?.classList.contains('full')) {
      maximize(active, false)
      return
    }
    exitDesktop()
    return
  }
  if (home.hidden || e.target.matches('input,select,textarea')) return
  if (e.key === '/') {
    e.preventDefault()
    raise($('#w-files'))
    box.focus()
    box.select()
  }
  if (list.contains(e.target) && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
    e.preventDefault()
    const node =
      e.key === 'ArrowDown' ? e.target.nextElementSibling : e.target.previousElementSibling
    node?.focus()
  }
  if (active === $('#w-editor') && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault()
    step(e.key === 'ArrowLeft' ? -1 : 1)
  }
})

window.addEventListener('hashchange', route)
const first = lookup(params.get('doc')) || pick(indexes[0])[0]
if (first) {
  browse(first.group)
  read(first)
  if (indexes.includes(params.get('folder'))) browse(params.get('folder'))
  reset()
  const last = windows.find((w) => w.id === params.get('window'))
  if (last) raise(last)
} else {
  $('#w-editor .sheet').textContent = tr('등록된 기록이 없습니다.', 'No records yet.')
  raise($('#w-info'))
}
if (years.includes(params.get('year'))) year.value = params.get('year')
else if (params.get('span') === 'all') overview = true
else if (Number(params.get('span')) >= oldest && Number(params.get('span')) < lastYear)
  chartStart = Number(params.get('span'))
if (indexes.includes(params.get('kind'))) kind.value = params.get('kind')
route()
