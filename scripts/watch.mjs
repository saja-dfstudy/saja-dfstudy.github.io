import { watch } from 'node:fs'
import { spawn } from 'node:child_process'

let running = false
let pending = false
let timer
function build() {
  if (running) {
    pending = true
    return
  }
  running = true
  const child = spawn(process.execPath, [process.env.npm_execpath, 'run', 'build'], { stdio: 'inherit' })
  child.on('close', (code) => {
    running = false
    if (code === 0) console.log('사이트 갱신 완료. 브라우저에서 새로고침하세요.')
    else console.error('입력 오류를 수정하고 다시 저장하세요.')
    if (pending) {
      pending = false
      build()
    }
  })
}
watch('content', (_, name) => {
  if (name && !/\.(md|yaml)$/.test(name)) return
  clearTimeout(timer)
  timer = setTimeout(build, 300)
})
build()
