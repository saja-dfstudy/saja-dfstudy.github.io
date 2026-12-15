import { readFileSync } from 'node:fs'
import { parse } from 'yaml'
import { unified } from 'unified'
import remark from 'remark-parse'
import { toString } from 'mdast-util-to-string'
import { toHast } from 'mdast-util-to-hast'
import { toHtml } from 'hast-util-to-html'

const read = (path) => readFileSync(path, 'utf8')
export const data = parse(read('content/data.yaml'))
export const groups = [
  'education',
  'certification',
  'training',
  'activity',
  'award',
  'publications',
  'research',
  'projects',
  'challenges',
]
export const labels = {
  ko: [
    '학력',
    '자격증',
    '교육 및 연수',
    '활동',
    '수상',
    '논문 및 학술발표',
    '참여 연구 과제',
    '프로젝트',
    '문제 출제',
    '소개',
    '스킬 및 관심분야',
  ],
  en: [
    'Education',
    'Certifications',
    'Training',
    'Activities',
    'Honors & Awards',
    'Publications & Presentations',
    'Research Projects',
    'Projects',
    'Challenge Authoring',
    'About',
    'Skills & Interests',
  ],
}
const publicationTypes = {
  journal: { ko: '학술지 논문', en: 'Journal Articles' },
  conference: { ko: '학술대회 논문', en: 'Conference Papers' },
  oral: { ko: '구두 발표', en: 'Oral Presentations' },
  poster: { ko: '포스터 발표', en: 'Poster Presentations' },
}
export const icons = Object.fromEntries(
  [
    'arrow-up-right',
    'sun',
    'moon',
    'printer',
    'mail',
    'menu',
    'award',
    'cog',
    'check',
    'trophy',
    'plus',
    'x',
  ].map((name) => [
    name,
    read('node_modules/lucide-static/icons/' + name + '.svg').replace('<svg', '<svg aria-hidden="true"'),
  ]),
)
export const sections = [...groups, 'about', 'skill']
const markdown = (lang) =>
  unified()
    .use(remark)
    .parse(read('content/portfolio.' + lang + '.md'))
const korean = markdown('ko')
// Both languages share the metadata attached to each Korean Markdown entry.
for (const key of groups) {
  if (Object.hasOwn(data, key)) throw Error('content/data.yaml: ' + key + ' 이력은 portfolio.ko.md에 작성하세요.')
  data[key] = []
}
let section
for (const [i, node] of korean.children.entries()) {
  if (node.type !== 'heading') continue
  if (node.depth === 2) section = sections[labels.ko.indexOf(toString(node))]
  if (node.depth !== 3) continue
  const id = toString(node)
  if (id === section && (id === 'about' || id === 'skill')) continue
  const location = 'content/portfolio.ko.md:' + node.position.start.line + ' ' + id
  if (!groups.includes(section)) throw Error(location + ' 이력의 섹션 제목을 확인하세요.')
  const next = korean.children[i + 1]
  if (next?.type !== 'code' || next.lang !== 'yaml') {
    throw Error(location + ' 바로 아래에 시작일(start)이 포함된 yaml 블록이 필요합니다.')
  }
  data[section].push({ ...parse(next.value), id })
}
for (const key of ['publications', 'research', 'projects', 'challenges']) {
  data[key].sort((a, b) => String(b.start).localeCompare(String(a.start)))
}
const ids = new Set(['about', 'skill'])
for (const key of groups)
  for (const item of data[key]) {
    const { id, start, end } = item
    if (key === 'publications' && !Object.hasOwn(publicationTypes, item.type)) {
      throw Error(
        id + ': 논문 및 학술발표 type을 지정하세요. ' + Object.keys(publicationTypes).join(', '),
      )
    }
    if (item.url && new URL(item.url).protocol !== 'https:') throw Error('Use an HTTPS URL: ' + id)
    const valid = (s) => /^\d{4}-(0[1-9]|1[0-2])$/.test(s)
    if (!id || !/^[A-Za-z0-9-]+$/.test(id) || ids.has(id)) throw Error('Invalid or duplicate ID: ' + id)
    if (!valid(start) || (end != null && end !== 'present' && (!valid(end) || end < start)))
      throw Error('Invalid dates: ' + id)
    for (const flag of ['summary', 'highlight'])
      if (flag in item && typeof item[flag] !== 'boolean')
        throw Error(id + ': ' + flag + ' must be boolean')
    ids.add(id)
  }

// Keep GPA lines in the source and printable résumé only.
function webEducation(body) {
  const isGrade = (node) => /평점|\bGPA\b/i.test(toString(node))
  return body.flatMap((node) => {
    if (node.type !== 'list') return isGrade(node) ? [] : [node]
    const children = node.children.filter((item) => !isGrade(item))
    return children.length ? [{ ...node, children }] : []
  })
}

function parseContent(lang) {
  const file = 'content/portfolio.' + lang + '.md'
  const tree = lang === 'ko' ? korean : markdown(lang)
  const entries = new Map()
  let current
  for (const node of tree.children) {
    if (node.type === 'html' && node.value.startsWith('<!--')) continue
    if (node.type === 'heading' && node.depth === 2) {
      current = null
      continue
    }
    if (node.type === 'heading' && node.depth === 3) {
      const id = toString(node)
      if (!ids.has(id) || entries.has(id))
        throw Error(file + ':' + node.position.start.line + ' unknown or duplicate ID: ' + id)
      current = []
      entries.set(id, current)
    } else if (node.type === 'code' && node.lang === 'yaml' && !current?.length) {
      if (lang !== 'ko' || !current)
        throw Error(file + ':' + node.position.start.line + ' metadata belongs under a Korean ID')
    } else if (current) current.push(node)
    else throw Error(file + ':' + node.position.start.line + ' expected ### id')
  }
  const mapped = {}
  for (const id of ids) {
    const nodes = entries.get(id)
    if (!nodes?.length) {
      if (lang === 'ko' || ['about', 'skill'].includes(id)) throw Error(file + ' missing ' + id)
      console.warn(file + ' missing translation: ' + id)
      continue
    }
    const [heading, ...body] = nodes
    const sub = body[0]?.type === 'paragraph' ? toString(body.shift()) : ''
    const points = body.flatMap((n) => (n.type === 'list' ? n.children.map(toString) : [toString(n)]))
    const render = (children) => toHtml(toHast({ type: 'root', children }))
    const html = render(body)
    const webHtml = data.education.some((entry) => entry.id === id) ? render(webEducation(body)) : html
    mapped[id] = { title: toString(heading), sub, points, html, webHtml }
  }
  return mapped
}
export const content = { ko: parseContent('ko'), en: parseContent('en') }
export function localize(lang) {
  const md = content[lang]
  const date = (value) => {
    if (value === 'present') return lang === 'ko' ? '현재' : 'Present'
    if (lang === 'ko') return value.replace('-', '.')
    return new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', timeZone: 'UTC' }).format(
      new Date(value + '-01'),
    )
  }
  const rows = Object.fromEntries(
    groups.map((key) => [
      key,
      data[key]
        .filter((x) => md[x.id])
        .map((x) => ({
          ...x,
          ...md[x.id],
          period: date(x.start) + (x.end && x.start !== x.end ? ' – ' + date(x.end) : ''),
        })),
    ]),
  )
  return {
    rows,
    publications: Object.entries(publicationTypes)
      .map(([type, names]) => ({
        title: names[lang],
        items: rows.publications.filter((item) => item.type === type),
      }))
      .filter((group) => group.items.length),
    about: md.about,
    skill: md.skill,
    label: Object.fromEntries(sections.map((s, i) => [s, labels[lang][i]])),
  }
}
