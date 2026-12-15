const $ = (selector, node = document) => node.querySelector(selector)
const archive = JSON.parse($('#archive').textContent)
const params = new URLSearchParams(location.search)
const ko = params.get('lang') !== 'en',
  lang = ko ? 'ko' : 'en'
document.documentElement.lang = lang
const tr = (k, e) => (ko ? k : e)
const { entries, label, name: owner, interests } = archive[lang]
const { alias, email, social, icons } = archive
const lookup = (id) => entries.find((x) => x.id === id)
const pick = (group) => entries.filter((x) => x.group === group)
const flat = [...entries].sort((a, b) => b.start.localeCompare(a.start))
const indexes = [
  'publications',
  'patents',
  'research',
  'projects',
  'challenges',
  'activity',
  'award',
  'education',
  'training',
  'certification',
].filter((g) => pick(g).length)
const names = {
  ...label,
  ...tr(
    { publications: '논문·발표', research: '연구 과제', training: '교육·연수' },
    {
      publications: 'Papers',
      research: 'Research',
      challenges: 'Challenges',
      certification: 'Certs',
      training: 'Training',
    },
  ),
}
const esc = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const I = (key) => icons[key]
const two = (n) => String(n).padStart(2, '0')
const links =
  '<div class="links"><a href="mailto:' +
  esc(email) +
  '">Email ' +
  I('arrow-up-right') +
  '</a>' +
  Object.entries(social)
    .map(
      ([k, v]) =>
        '<a href="' +
        esc(v) +
        '" target="_blank" rel="noopener">' +
        k +
        ' ' +
        I('arrow-up-right') +
        '</a>',
    )
    .join('') +
  '</div>'
function bodyText(x) {
  return (
    (x.body ? '<div class="copy">' + x.body + '</div>' : '') +
    (x.url
      ? '<a class="source" target="_blank" rel="noopener" href="' +
        esc(x.url) +
        '">' +
        tr('관련 링크', 'Source') +
        ' ' +
        I('arrow-up-right') +
        '</a>'
      : '')
  )
}

const tones = {
  publications: '#c2a4ff',
  patents: '#ffab79',
  research: '#62e4cc',
  projects: '#81bcff',
  challenges: '#ff83b7',
  activity: '#d4e980',
  award: '#ffda6b',
  education: '#a1aaff',
  training: '#70dcea',
  certification: '#e6d6cf',
}
