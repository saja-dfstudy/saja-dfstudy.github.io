import { cpSync, copyFileSync, mkdirSync, renameSync } from 'node:fs'
const media = 'dist/assets'
mkdirSync(media, { recursive: true })
cpSync('assets/img', media + '/img', { recursive: true })
cpSync('assets/mono', media + '/mono', { recursive: true })
for (const [path, name] of [
  ['pretendard/dist/web/variable/woff2/PretendardVariable.woff2', 'font.woff2'],
  ['pretendard/dist/LICENSE.txt', 'pretendard-license.txt'],
  ['@fortawesome/free-brands-svg-icons/LICENSE.txt', 'fontawesome-license.txt'],
  ['lucide-static/LICENSE', 'lucide-license.txt'],
]) {
  copyFileSync('node_modules/' + path, media + '/' + name)
  copyFileSync(media + '/' + name, 'assets/' + name)
}
mkdirSync('dist/en', { recursive: true })
renameSync('dist/en.html', 'dist/en/index.html')
mkdirSync('en', { recursive: true })
for (const file of ['index.html', 'en/index.html', 'resume-ko.html', 'cv-en.html', 'desktop.html']) {
  copyFileSync('dist/' + file, file)
}
