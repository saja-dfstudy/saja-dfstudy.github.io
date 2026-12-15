// History records actual events. The chart includes everything active in its visible months.
const monthIndex = (value) => Number(value.slice(0, 4)) * 12 + Number(value.slice(5, 7)) - 1
const now = new Date()
const currentMonth = now.getFullYear() * 12 + now.getMonth()
// A credential is an acquisition event here. Keep its validity in the original archive.
const timelineRecords = flat.map((x) =>
  x.group === 'certification' ? { ...x, end: null, endText: '', period: x.startText } : x,
)
const intervals = timelineRecords.map((x) => {
  const start = monthIndex(x.start)
  const end =
    x.end === 'present' ? Math.max(currentMonth, start) : x.end ? monthIndex(x.end) : start
  return { x, start, end }
})

const historyEvents = timelineRecords
  .flatMap((item) => {
    if (!item.endText) return [{ item, date: item.start, phase: 'single' }]
    if (item.end === 'present') return [{ item, date: item.start, phase: 'ongoing' }]
    return [
      { item, date: item.end, phase: 'end' },
      { item, date: item.start, phase: 'start' },
    ]
  })
  .sort((a, b) => b.date.localeCompare(a.date))
const phases = {
  start: tr('시작', 'Started'),
  end: tr('종료', 'Ended'),
  ongoing: tr('진행 중', 'Ongoing'),
}
const monthLabel = new Intl.DateTimeFormat(lang, { month: 'short', timeZone: 'UTC' })
const newest = Number(historyEvents[0]?.date.slice(0, 4) || now.getFullYear())
const oldest = Number(flat.at(-1)?.start.slice(0, 4) || newest)
const years = Array.from({ length: newest - oldest + 1 }, (_, i) => String(newest - i))
const lastYear = Math.floor(Math.max(newest * 12, ...intervals.map((v) => v.end)) / 12)
const recentYear = Math.max(newest, Math.min(now.getFullYear(), lastYear))
const totalText = (n) => tr(n + '건', String(n))
const timeline = $('#timeline')
timeline.innerHTML = `<div class="tlHead"><h1>Timeline</h1>
<select id="year" aria-label="${tr('연도', 'Year')}"><option value="">${tr('전체 연도', 'All years')}</option>${years.map((y) => `<option>${y}</option>`).join('')}</select>
<select id="kind" aria-label="${tr('분야', 'Category')}"><option value="">${tr('전체 분야', 'All categories')}</option>${indexes.map((g) => `<option value="${g}">${names[g]}</option>`).join('')}</select></div>
<div class="tlSummary"><output id="total"></output><span id="count-basis"></span></div>
<div id="graph"></div><div id="legend" role="group" aria-label="${tr('분야별 필터', 'Category filters')}">${indexes.map((g) => `<button data-kind="${g}" style="--tone:${tones[g]}">${names[g]} <span></span></button>`).join('')}</div>
<div class="timeline-tabs" role="tablist" aria-label="${tr('타임라인 보기 방식', 'Timeline view')}">
 <button role="tab" id="history-tab" aria-controls="chronology">${I('list')}${tr('연도별 이력', 'History')}</button>
 <button role="tab" id="chart-tab" aria-controls="gantt">${I('chart-gantt')}${tr('기간 비교', 'Gantt chart')}</button>
</div>
<div id="chronology" role="tabpanel" aria-labelledby="history-tab" hidden></div>
<div id="gantt" role="tabpanel" aria-labelledby="chart-tab" hidden>
<div class="range-bar">
 <button id="earlier" title="${tr('1년 이전', 'One year earlier')}">${I('chevron-left')}</button>
 <h2 id="range-title"></h2>
 <button id="later" title="${tr('1년 이후', 'One year later')}">${I('chevron-right')}</button>
 <div class="range-options">
 <button id="recent">${tr('최근 2년', 'Recent 2 years')}</button>
 <button id="full-range">${tr('전체 기간', 'Full span')}</button>
 </div>
</div>
<div id="stream"></div></div>
<dialog id="detail" aria-labelledby="detail-title">
 <div class="detail-frame">
  <div class="detail-bar">
   <div class="record-meta"><span class="category"></span><span id="detail-period"></span></div>
   <button id="detail-close" autofocus aria-label="${tr('닫기', 'Close')}">${I('x')}</button>
  </div>
  <div class="detail-body" tabindex="0">
   <h2 id="detail-title" aria-live="polite"></h2>
   <div id="detail-content"></div>
  </div>
  <div class="detail-nav">
   <button id="detail-prev">${I('chevron-left')}${tr('이전', 'Previous')}</button>
   <output id="detail-count"></output>
   <button id="detail-next">${tr('다음', 'Next')}${I('chevron-right')}</button>
  </div>
 </div>
</dialog>`
const year = $('#year'),
  kind = $('#kind')
const viewTabs = [...timeline.querySelectorAll('[role="tab"]')]
let timelineView = params.get('view') === 'gantt' ? 'gantt' : 'chronology'
let chartStart = recentYear - 1,
  overview = false
const detail = $('#detail')
let detailRows = [],
  detailIndex = 0

function showDetail(index) {
  const item = detailRows[index]
  if (!item) return
  detailIndex = index
  detail.style.setProperty('--tone', tones[item.group])
  $('.category', detail).textContent = item.kind || label[item.group]
  $('#detail-period').textContent = item.period
  $('#detail-title').textContent = item.title
  $('#detail-content').innerHTML =
    (item.sub ? `<p class="detail-sub">${esc(item.sub)}</p>` : '') + bodyText(item)
  $('#detail-count').textContent = index + 1 + ' / ' + detailRows.length
  const body = $('.detail-body', detail)
  // Disabling a focused arrow at either end would drop focus outside the dialog.
  const atEnd = index === detailRows.length - 1
  if (
    (index === 0 && document.activeElement === $('#detail-prev')) ||
    (atEnd && document.activeElement === $('#detail-next'))
  )
    body.focus({ preventScroll: true })
  $('#detail-prev').disabled = index === 0
  $('#detail-next').disabled = atEnd
  if (!detail.open) detail.showModal()
  body.scrollTop = 0
}

$('#detail-close').onclick = () => detail.close()
$('#detail-prev').onclick = () => showDetail(detailIndex - 1)
$('#detail-next').onclick = () => showDetail(detailIndex + 1)
detail.onclick = (e) => {
  if (e.target === detail) detail.close()
}
function detailKeydown(e) {
  if (e.shiftKey) return
  if (e.key === 'Escape') detail.close()
  else if (e.key === 'ArrowLeft') showDetail(detailIndex - 1)
  else if (e.key === 'ArrowRight') showDetail(detailIndex + 1)
  else return
  e.preventDefault()
}

function renderHistory() {
  const visible = historyEvents.filter(
    ({ item, date }) => date.startsWith(year.value) && (!kind.value || item.group === kind.value),
  )
  // Both endpoints open the same record. Next/previous visits it only once.
  detailRows = [...new Set(visible.map(({ item }) => item))]
  $('#chronology').innerHTML =
    years
      .map((y) => {
        const rows = visible.filter(({ date }) => date.startsWith(y))
        if (!rows.length) return ''
        const stamps = rows
          .map(({ item: x, date, phase }) => {
            const month = monthLabel.format(new Date(date.slice(0, 7) + '-01'))
            return `<button data-open="${x.id}" data-phase="${phase}" aria-haspopup="dialog" style="--tone:${tones[x.group]}">
        <span class="stamp-date"><time datetime="${date}">${month}</time>${phases[phase] ? '<span>' + phases[phase] + '</span>' : ''}</span>
        <span class="category">${names[x.group]}</span>
        <b>${esc(x.title)}</b>${I('arrow-up-right')}
      </button>`
          })
          .join('')
        return `<section><h2>${y}</h2><div>${stamps}</div></section>`
      })
      .join('') ||
    `<button id="resetHistory">${tr('해당하는 이력이 없습니다. 전체 보기', 'No matches. Show all')} ↗</button>`
}

function selectTimelineView(tab) {
  timelineView = tab.getAttribute('aria-controls')
  renderTimeline()
  tab.focus({ preventScroll: true })
}
$('.timeline-tabs').onkeydown = (e) => {
  const index = viewTabs.indexOf(e.target)
  const next = {
    ArrowLeft: index - 1,
    ArrowRight: (index + 1) % viewTabs.length,
    Home: 0,
    End: -1,
  }[e.key]
  if (next === undefined) return
  e.preventDefault()
  selectTimelineView(viewTabs.at(next))
}

function renderChart() {
  const startYear = overview ? oldest : Number(year.value || chartStart)
  const endYear = overview ? lastYear : startYear + (year.value ? 0 : 1)
  const from = startYear * 12,
    to = (endYear + 1) * 12 - 1
  const months = to - from + 1
  const annual = months > 24
  const items = intervals.filter(
    ({ x, start, end }) => (!kind.value || kind.value === x.group) && start <= to && end >= from,
  )
  detailRows = items.map(({ x }) => x)
  $('#range-title').textContent = startYear === endYear ? startYear : startYear + ' – ' + endYear
  $('#earlier').disabled = overview || startYear <= oldest
  $('#later').disabled = overview || endYear >= (year.value ? newest : lastYear)
  $('#recent').setAttribute(
    'aria-pressed',
    !overview && !year.value && chartStart === recentYear - 1,
  )
  $('#full-range').setAttribute('aria-pressed', overview)
  const stream = $('#stream')
  const columns = annual ? months / 12 : months
  const axis = Array.from({ length: columns }, (_, i) => {
    const month = from + (annual ? 12 : 1) * i
    const n = items.filter(
      ({ start, end }) => start <= month + (annual ? 11 : 0) && end >= month,
    ).length
    const label = annual ? startYear + i : two((i % 12) + 1)
    const stamp = annual ? label : Math.floor(month / 12) + '.' + label
    const caption = stamp + ' · ' + tr(n + '건', n + ' records')
    return `<button data-column="${i}" aria-pressed="false" aria-label="${caption}" title="${caption}">${label}</button>`
  }).join('')
  const bands = Array.from({ length: months / 12 }, (_, i) => `<b>${startYear + i}</b>`).join('')
  const pct = (n) => (100 * n) / months + '%'
  const rows = items
    .map(({ x, start, end }) => {
      const single = !x.endText
      const left = single ? start - from + 0.5 : Math.max(0, start - from)
      const right = single ? left : Math.min(months, end - from + 1)
      const classes = [
        single ? 'point' : 'span',
        start < from ? 'before' : '',
        end > to ? 'after' : '',
        x.end === 'present' ? 'ongoing' : '',
      ].join(' ')
      return `<button data-open="${x.id}" aria-haspopup="dialog" style="--tone:${tones[x.group]}">
    <span class="record"><span class="record-meta"><span class="category">${names[x.group]}</span> ${esc(x.period)}</span>
    <span class="record-title">${esc(x.title)}</span></span>
    <span class="track" aria-hidden="true"><span class="${classes}" style="left:${pct(left)};${single ? '' : 'width:' + pct(right - left)}"></span></span>
   </button>`
    })
    .join('')
  stream.classList.toggle('annual', annual)
  stream.classList.toggle('dual', months === 24)
  stream.style.setProperty('--cols', columns)
  stream.style.removeProperty('--highlight')
  stream.innerHTML = `<div class="scale">
   <div class="range-count" aria-live="polite">${tr('기간 내 이력 ' + items.length + '건', items.length + ' records in view')}<small>${tr('이전부터 이어진 이력 포함', 'Includes earlier starts')}</small></div>
   <div class="axis">${annual ? '' : '<div class="bands">' + bands + '</div>'}<div class="ticks">${axis}</div></div></div>
   ${rows || `<button id="resetFilters">${tr('이 기간에 해당하는 이력이 없습니다. 전체 보기', 'No records in this period. Show all')} ↗</button>`}`
}

function highlightColumn(button) {
  const stream = $('#stream')
  const selected = $('[data-column][aria-pressed=true]', stream)
  const count = $('.range-count', stream)
  if (!count.dataset.default) count.dataset.default = count.innerHTML
  if (selected) selected.setAttribute('aria-pressed', 'false')
  if (selected === button) {
    stream.style.removeProperty('--highlight')
    count.innerHTML = count.dataset.default
  } else {
    button.setAttribute('aria-pressed', 'true')
    stream.style.setProperty('--highlight', button.dataset.column)
    count.innerHTML =
      button.title + '<small>' + tr('다시 누르면 해제', 'Press again to clear') + '</small>'
  }
}
function renderTimeline() {
  const historyView = timelineView === 'chronology'
  const inYear = (x, y) =>
    x.start.startsWith(y) ||
    (historyView && x.endText && x.end !== 'present' && x.end.startsWith(y))
  $('#count-basis').textContent = historyView
    ? tr('시작·종료일 기준 · 중복 제외', 'Start or end date · unique records')
    : tr('시작일 기준', 'By start date')
  const filtered = timelineRecords.filter((x) => !kind.value || x.group === kind.value)
  const period = timelineRecords.filter((x) => inYear(x, year.value))
  const visible = period.filter((x) => !kind.value || x.group === kind.value)
  $('#total').textContent = tr(
    '전체 ' + entries.length + '건 중 ' + visible.length + '건',
    visible.length + ' of ' + entries.length + ' records',
  )
  for (const b of document.querySelectorAll('#legend [data-kind]')) {
    const group = b.dataset.kind
    b.setAttribute('aria-pressed', kind.value === group)
    $('span', b).textContent = totalText(period.filter((x) => x.group === group).length)
  }
  const buckets = years.map((y) => filtered.filter((x) => inYear(x, y)))
  const peak = Math.max(1, ...buckets.map((items) => items.length))
  const offset = $('#graph').scrollLeft
  $('#graph').innerHTML = years
    .map((y, i) => {
      const items = buckets[i]
      const parts = indexes
        .map((g) => ({ g, n: items.filter((x) => x.group === g).length }))
        .filter((v) => v.n)
      const desc = parts.map(({ g, n }) => names[g] + ' ' + totalText(n)).join(' · ')
      return `<button data-year="${y}" aria-pressed="${y === year.value}" title="${y} · ${desc || tr('0건', '0 records')}">
    <span>${totalText(items.length)}</span>
    <i style="height:${items.length ? Math.max(6, (96 * items.length) / peak) : 2}px"></i>
    <time>${y}</time></button>`
    })
    .join('')
  $('#graph').scrollLeft = offset
  for (const tab of viewTabs) {
    const panel = document.getElementById(tab.getAttribute('aria-controls'))
    const selected = panel.id === timelineView
    tab.setAttribute('aria-selected', selected)
    tab.tabIndex = selected ? 0 : -1
    panel.hidden = !selected
  }
  if (timelineView === 'gantt') renderChart()
  else renderHistory()
}
function changeYear(value) {
  year.value = value
  overview = false
  chartStart = recentYear - 1
  renderTimeline()
}
year.onchange = () => changeYear(year.value)
kind.onchange = renderTimeline
timeline.onclick = (e) => {
  const b = e.target.closest('button')
  if (!b) return
  if (b.dataset.open) showDetail(detailRows.findIndex((x) => x.id === b.dataset.open))
  else if (viewTabs.includes(b)) selectTimelineView(b)
  else if (b.hasAttribute('data-column')) highlightColumn(b)
  else if (b.dataset.kind) {
    kind.value = kind.value === b.dataset.kind ? '' : b.dataset.kind
    renderTimeline()
  } else if (b.dataset.year) {
    const y = b.dataset.year
    changeYear(year.value === y ? '' : y)
    $('#graph [data-year="' + y + '"]').focus({ preventScroll: true })
  } else if (b.id === 'resetHistory') {
    kind.value = ''
    changeYear('')
  } else if (b.id === 'resetFilters' || b.id === 'recent' || b.id === 'full-range') {
    if (b.id === 'resetFilters') kind.value = ''
    overview = b.id !== 'recent'
    year.value = ''
    chartStart = recentYear - 1
    renderTimeline()
  } else if (b.id === 'earlier' || b.id === 'later') {
    const delta = b.id === 'earlier' ? -1 : 1
    if (year.value) changeYear(String(Number(year.value) + delta))
    else {
      chartStart += delta
      renderChart()
    }
  }
}
