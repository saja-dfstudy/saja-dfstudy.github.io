import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { data, groups, isPatentDraft, localize, validPeriod, webOrder } from '../src/data.mjs'

assert.ok(validPeriod('2026-09'))
assert.ok(validPeriod('2026-09-16'))
assert.ok(validPeriod('2026-09', '2026-09-16'))
assert.ok(validPeriod('2026-09-16', '2026-09'))
assert.ok(validPeriod('2024-02-29', 'present'))
assert.ok(!validPeriod('2026-02-29'))
assert.ok(!validPeriod('2026-09-16', '2026-09-15'))
assert.ok(!validPeriod('2026-09', '2026-13'))

const urls = [data.profile.website, ...Object.values(data.profile.social)]
for (const url of urls) assert.equal(new URL(url).protocol, 'https:', url)
assert.ok(existsSync(data.profile.photo), 'Missing profile image')
for (const path of ['index.html', 'en/index.html', 'resume-ko.html', 'cv-en.html', 'desktop.html']) {
  assert.ok(readFileSync(path).equals(readFileSync('dist/' + path)), 'Stale local page: ' + path)
}
const desktop = readFileSync('desktop.html', 'utf8')
const archive = JSON.parse(desktop.match(/<script[^>]+id="archive"[^>]*>([\s\S]+?)<\/script>/)[1])
for (const lang of ['ko', 'en']) {
  const { rows } = localize(lang)
  assert.deepEqual(
    archive[lang].entries.map(({ id, body }) => [id, body]),
    webOrder.flatMap((key) => rows[key].map((item) => [item.id, item.webHtml])),
    lang + ' desktop records',
  )
  for (const section of groups) {
    const ids = rows[section].map((entry) => entry.id)
    for (const entry of rows[section]) assert.ok(entry.title.trim() && entry.period, entry.id)
    if (lang === 'ko')
      assert.deepEqual(
        ids,
        data[section]
          .filter((entry) => section !== 'patents' || !isPatentDraft(entry, lang))
          .map((entry) => entry.id),
      )
  }
  const file = lang === 'ko' ? 'index.html' : 'en/index.html'
  const html = readFileSync(file, 'utf8')
  assert.ok(html.includes('id="desktop"'), file + ' desktop switch')
  assert.ok(html.includes('lang="' + lang + '"'), file)
  const nav = html.match(/<nav id="links">([\s\S]*?)<\/nav>/)?.[1]
  assert.ok(nav, file + ' missing navigation')
  assert.deepEqual(
    [...nav.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]),
    webOrder.filter((key) => rows[key].length),
    file + ' navigation',
  )
  for (const id of [...groups, 'about', 'skill']) {
    const visible = !rows[id] || rows[id].length > 0
    assert.equal(html.includes('id="' + id + '"'), visible, file + ' ' + id)
  }
  assert.equal((html.match(/<details class="project"/g) || []).length, rows.projects.length, file)
  console.log(lang, groups.flatMap((s) => rows[s]).length, 'records')
}
