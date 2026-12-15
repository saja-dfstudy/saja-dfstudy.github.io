function city(canvas, petButton) {
  const w = 384,
    h = 212
  // Keep the original pixel grid for the scenery, and use quarter steps for motion.
  const scale = 4
  canvas.width = w * scale
  canvas.height = h * scale
  // Keep the moving moon behind the skyline and the power lines.
  function layer() {
    const buffer = document.createElement('canvas')
    buffer.width = w
    buffer.height = h
    return buffer
  }
  const skyline = layer(),
    background = layer()
  let c = background.getContext('2d')
  let s = 179
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647
  const rect = (x, y, w, h, f) => {
    c.fillStyle = f
    if (c.canvas === canvas) {
      c.fillRect(Math.round(x * scale) / scale, Math.round(y * scale) / scale, w, h)
    } else {
      c.fillRect(Math.floor(x), Math.floor(y), w, h)
    }
  }
  const sky = c.createLinearGradient(0, 0, 0, 175)
  ;['#191734', '#533a96', '#d17fc0', '#ffb188'].forEach((v, i) => sky.addColorStop(i / 3, v))
  rect(0, 0, w, h, sky)
  for (let i = 0; i < 95; i++) rect(rand() * w, rand() * 125, i % 6 ? 1 : 2, 1, '#e8cfff')
  const clouds = Array.from({ length: 44 }, (_, i) => ({
    x: rand() * w,
    y: rand() * 66 + 10,
    width: Math.ceil(rand() * 39) + 3,
    height: 1 + Math.floor(rand() * 2),
    speed: 1 + (i % 3),
  }))
  c = skyline.getContext('2d')
  const ink = '#101222'
  function buildings() {
    for (let level = 0; level < 3; level++) {
      for (let i = 0; i < w;) {
        const bw = 6 + Math.floor(rand() * 24),
          z = 92 + level * 29 + rand() * 35 - 42 * Math.pow(Math.abs(i - 214) / 218, 2)
        const base = ['#634485', '#352d64', '#191c36'][level]
        rect(i, z, bw, h, base)
        if (rand() > 0.66) {
          rect(i + 4, z - 7, 4, 8, base)
          rect(i + 5, z - 24, 1, 24, base)
          rect(i + 5, z - 25, 1, 2, '#ffc7b3')
        }
        for (let j = i + 2; j < i + bw - 2; j += 4)
          for (let y = z + 2; y < h; y += 5)
            if (rand() > 0.55) rect(j, y, 2, 2, rand() > 0.75 ? '#ffbb89' : '#b283d4')
        i += bw
      }
    }
    rect(0, 183, w, 30, ink)
    rect(0, 181, w, 2, '#ad7dca')
  }
  buildings()
  // Fill wide screens once, without enlarging the animated canvas or repeating the moon.
  const edge = layer()
  c = edge.getContext('2d')
  c.drawImage(background, 0, 0)
  buildings()
  canvas.parentElement.style.setProperty('--city-edge', `url("${edge.toDataURL()}")`)
  // The sky above the scene on tall screens uses the same low-resolution buffer.
  c.clearRect(0, 0, w, h)
  for (let i = 0; i < 184; i++) {
    const x = rand() * w,
      y = rand() * h
    rect(x, y, 1, 1, i % 3 ? '#c4bbff80' : '#e8cfff')
    if (i % 27 === 0) {
      rect(x - 1, y, 3, 1, '#eadfff')
      rect(x, y - 1, 1, 3, '#eadfff')
    }
  }
  canvas.parentElement.style.setProperty('--night-stars', `url("${edge.toDataURL()}")`)
  c = skyline.getContext('2d')
  for (let a of [34, 348]) {
    rect(a, 8, 4, 176, ink)
    rect(a - 10, 24, 23, 3, ink)
    rect(a - 6, 34, 18, 3, ink)
  }
  for (let j = 0; j < 315; j++) {
    rect(j + 35, 27 + Math.sin((j / 315) * Math.PI) * 33, 1, 1, ink)
    rect(j + 35, 38 + Math.sin((j / 315) * Math.PI) * 41, 1, 1, ink)
  }
  c = canvas.getContext('2d')
  c.scale(scale, scale)
  c.imageSmoothingEnabled = false
  function moon(t) {
    const x = 243 + 13 * Math.sin(t / 10500)
    const y = 43 + 5 * Math.cos(t / 8800)
    // Fade out before reaching the top edge where the extra sky begins.
    const glow = c.createRadialGradient(x, y, 27, x, y + 22, 59)
    glow.addColorStop(0, '#ffdf99')
    glow.addColorStop(1, '#ffb2cc00')
    c.globalAlpha = 0.26 + 0.09 * Math.sin(t / 1600)
    rect(x - 65, y - 65, 130, 130, glow)
    c.globalAlpha = 1
    for (let k = -27; k <= 27; k++) {
      const width = Math.round(Math.sqrt(729 - k * k))
      rect(x - width, y + k, 2 * width, 1, k > 13 ? '#ffe4b7' : '#fff1c7')
    }
    for (const [dx, dy, r] of [
      [-13, -12, 4],
      [-6, -6, 2],
      [14, 7, 3],
      [9, 12, 2],
    ]) {
      rect(x + dx - r, y + dy - r + 1, r * 2, r * 2 - 2, '#fbe1b4')
      rect(x + dx - r + 1, y + dy - r, r * 2 - 2, r * 2, '#fbe1b4')
    }
    for (const cloud of clouds) {
      const offset = ((cloud.x + (t * cloud.speed) / 850) % (w + 48)) - 48
      rect(offset, cloud.y, cloud.width, cloud.height, '#c385d488')
    }
  }

  const sprite = [
    '  ##             ##  ',
    '  ###           ###  ',
    '  ####  ###### ####  ',
    '  #################  ',
    ' ################### ',
    ' ##yyyyyy###yyyyyy## ',
    ' ###yyyy#####yyyy### ',
    '  #################  ',
    '   ###############   ',
    '     #####y#####     ',
    '    #############    ',
    '   ###############   ',
    '   ###############   ',
    '  #################  ',
    '  #################  ',
    '  #################  ',
    '  #################  ',
    '  #################  ',
  ]
  let look = 0,
    target = 0,
    lastPointer = -Infinity
  let petAt = -Infinity
  const heart = [' ## ## ', '#######', '#######', ' ##### ', '  ###  ', '   #   ']
  const home = document.querySelector('#home')
  home.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return
    target = 6 * (e.clientX / home.clientWidth - 0.5)
    lastPointer = performance.now()
  })
  home.addEventListener('pointerleave', () => {
    lastPointer = -Infinity
  })
  // Work in sprite coordinates. Measure the windows only when a walk is requested.
  const origin = 188.5
  let position = origin,
    trip = null,
    returnAt = Infinity,
    hitX = 0,
    hitY = 0
  function travel(goal, t) {
    const delta = goal - position
    // In a narrow gap there isn't room for a full stride. Hop sideways instead.
    const hop = Math.abs(delta) < 34
    trip = {
      from: position,
      delta,
      hop,
      start: t,
      duration: hop ? 390 : Math.abs(delta) * 14 + 140,
    }
    returnAt = Infinity
  }
  function walkTo(clientX) {
    if (reduced.matches) return
    const scene = canvas.getBoundingClientRect()
    const toPixel = (x) => ((x - scene.left) * w) / scene.width
    const eyeLine = scene.top + (146 / h) * scene.height
    let min = Math.max(0, toPixel(0)) + 39
    let max = Math.min(w, toPixel(home.clientWidth)) - 39
    for (const win of home.querySelectorAll('.win:not([hidden])')) {
      const box = win.getBoundingClientRect()
      if (box.bottom < eyeLine || box.top > eyeLine) continue
      const left = toPixel(box.left)
      const right = toPixel(box.right)
      if (right <= origin) min = Math.max(min, right + 14)
      if (left >= origin) max = Math.min(max, left - 14)
    }
    const goal = toPixel(clientX)
    petAt = -Infinity
    travel(
      Math.max(Math.min(min, origin), Math.min(goal, Math.max(max, origin))),
      performance.now(),
    )
  }
  canvas.closest('.wallpaper').onclick = (e) => {
    if (!petButton.contains(e.target)) walkTo(e.clientX)
  }
  petButton.onkeydown = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.stopPropagation()
    e.preventDefault()
    walkTo(e.key === 'ArrowLeft' ? 0 : home.clientWidth)
  }
  // Side profile, facing right. The opposite direction mirrors the whole pose.
  const profile = [
    '              ##      ##',
    '              ###    ###',
    '              ##########',
    '              ###########',
    '             #######yyy##',
    '             ########yy##',
    '   #########  ############',
    '  #######################',
    ' #####################',
    ' ####################',
    ' ####################',
    ' ###################',
    '  ######      #####',
  ]
  function walk(direction, distance, t) {
    c.translate(origin, 183)
    c.scale(direction, 1)
    const phase = (distance % 42) / 42
    const bob = Math.round(Math.cos(phase * Math.PI * 4))
    // The planted paw travels backwards by the same amount the torso advances.
    function leg(hip, offset, color) {
      const cycle = (phase + offset) % 1
      const swing = Math.max(0, (cycle - 0.55) / 0.45)
      const lift = 6 * Math.sin(Math.PI * swing)
      const x = hip + (swing ? -11.55 * Math.cos(Math.PI * swing) : 11.55 - 42 * cycle)
      const knee = hip + (x - hip) * 0.43 + (hip < 0 ? 4 : -3)
      for (let j = 0; j < 9; j++) {
        const u = j / 8
        const foot = u < 0.5 ? hip + (knee - hip) * u * 2 : knee + (x - knee) * (u * 2 - 1)
        rect(
          Math.round(foot / 2) * 2 - 4,
          Math.round(-22 + (18 - lift) * u),
          j < 4 ? 10 : 7,
          5,
          color,
        )
      }
      rect(Math.round(x) - 3, -4 - Math.round(lift), 10, 4, color)
    }
    leg(-18, 0.5, '#292745')
    leg(15, 0.24, '#292745')
    leg(-18, 0, ink)
    leg(15, 0.74, ink)
    // A raised, curved tail trails the hips.
    for (let j = 0; j <= 23; j++) {
      const u = j / 23
      const x = -26 - 21 * u - 6 * Math.sin(2 * Math.PI * u) + 4 * u * Math.sin(t / 360)
      const y = -28 - 28 * u + 7 * Math.sin(Math.PI * u * 2) + bob
      rect(Math.round(x) - 3, Math.round(y) - 3, 7, 7, ink)
    }
    profile.forEach((line, row) => {
      for (let col = 0; col < line.length; col++) {
        if (line[col] !== ' ')
          rect(col * 3 - 33, row * 3 - 54 + bob, 3, 3, line[col] === 'y' ? '#74ffdf' : ink)
      }
    })
  }
  function cat(t) {
    const elapsed = t - petAt
    const happy = elapsed >= 0 && elapsed < 1300
    const lift = happy && !reduced.matches ? Math.sin((Math.PI * elapsed) / 1300) : 0
    let jump = lift && elapsed < 480 ? 12 * Math.sin((Math.PI * elapsed) / 480) : 0
    if (t >= returnAt) travel(origin, t)
    if (trip) {
      const u = Math.max(0, Math.min(1, (t - trip.start) / trip.duration))
      position = trip.from + trip.delta * u
      if (trip.hop) jump = 8 * Math.sin(Math.PI * u)
      if (u === 1) {
        trip = null
        if (position !== origin) returnAt = t + 1400
      }
    }
    const dx = Math.round((position - origin) * scale) / scale
    const dy = -Math.round(jump * scale) / scale
    if (dx !== hitX || dy !== hitY) {
      hitX = dx
      hitY = dy
      petButton.style.transform = `translate(${(100 * dx) / (w * 0.16)}%, ${(100 * dy) / (h * 0.26)}%)`
    }
    c.save()
    c.translate(dx, dy)
    if (trip && !trip.hop) {
      walk(Math.sign(trip.delta), Math.abs(position - trip.from), t)
      c.restore()
      return
    }
    const time = t % 11800
    const blink =
      (time > 2500 && time < 2730) || (time > 6900 && time < 7150) || (time > 7350 && time < 7510)
    const twitch = (time > 1200 && time < 1420) || (time > 1600 && time < 1740)
    const rightEar = time > 8350 && time < 8570
    const breath = 1.35 * Math.sin(t / 825) - 2 * lift
    const glance = t - lastPointer < 1400 ? target : 2.5 * Math.sin(t / 1600)
    look += 0.13 * (glance - look)
    const turn = look
    // The tail curls into the space below the files window.
    for (let j = 0; j < 52; j++) {
      const u = j / 51
      const x = 166 - j + 10 * u * u * Math.sin(t / 1070)
      const y = 176 - u * (12 + 9 * Math.sin(t / 860 - u * 3) + 9 * lift) - 6 * Math.sin(u * 5)
      rect(x, y, 6, 7, ink)
    }
    sprite.forEach((line, row) => {
      const head = row < 10
      const dx = head ? turn : 0
      const dy = head ? breath : 0
      for (const [col, ch] of [...line].entries()) {
        if (ch === ' ') continue
        const ear = row < 3 && (col < 5 ? twitch : rightEar)
        const px = 157 + col * 3 + dx
        const py = 129 + row * 3 + dy
        if (ear && row === 0) continue
        rect(px, py, 3, 3, ch === 'y' && ((!blink && !happy) || row > 6) ? '#74ffdf' : ink)
        if (ear && row === 1) rect(px + (col < 5 ? -2 : 2), py + 1, 3, 2, ink)
      }
    })
    rect(175, 156, 27, 6, ink)
    rect(184 + turn, 153 + breath, 9, 2, '#74ffdf')
    rect(187 + turn, 155 + breath, 3, 2, '#74ffdf')
    if (happy) {
      for (const x of [168, 192]) {
        rect(x + turn, 147 + breath, 3, 3, '#74ffdf')
        rect(x + 3 + turn, 144 + breath, 6, 3, '#74ffdf')
        rect(x + 9 + turn, 147 + breath, 3, 3, '#74ffdf')
      }
      const progress = reduced.matches ? 0.5 : elapsed / 1300
      c.globalAlpha = Math.min(1, (1 - progress) * 4)
      heart.forEach((line, row) => {
        for (let col = 0; col < line.length; col++) {
          if (line[col] === '#') rect(181 + col * 2, 113 + row * 2 - 18 * progress, 2, 2, '#ff90bf')
        }
      })
      c.globalAlpha = 1
    } else if (blink) {
      for (const x of [167, 191]) rect(x + turn, 148 + breath, 14, 1, '#74ffdf')
    }
    c.restore()
  }
  function animate(t) {
    c.drawImage(background, 0, 0)
    for (let i = 0; i < 15; i++) {
      const px = (i * 59 + 5) % 380,
        py = (i * 17 + 4) % 55
      if (Math.sin(t * 0.0015 + i * 6.9) > 0.65) {
        rect(px - 1, py, 3, 1, '#f9d6ff')
        rect(px, py - 1, 1, 3, '#f9d6ff')
      }
    }
    moon(t)
    c.drawImage(skyline, 0, 0)
    cat(t)
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const interval = 1000 / 30
  let resetPet
  petButton.onclick = () => {
    petAt = performance.now()
    trip = null
    returnAt = position === origin ? Infinity : petAt + 1500
    if (!reduced.matches) return
    // With motion disabled, draw the response and its reset just once each.
    petAt = 0
    animate(0)
    clearTimeout(resetPet)
    resetPet = setTimeout(sync, 1300)
  }
  let frame,
    previous = 0
  function loop(t) {
    if (t - previous >= interval) {
      previous = t - ((t - previous) % interval)
      animate(t)
    }
    frame = requestAnimationFrame(loop)
  }
  function sync() {
    cancelAnimationFrame(frame)
    clearTimeout(resetPet)
    petAt = -Infinity
    position = origin
    trip = null
    returnAt = Infinity
    if (document.hidden || home.hidden) return
    if (reduced.matches) {
      look = target = 0
      animate(0)
      return
    }
    previous = performance.now()
    animate(previous)
    frame = requestAnimationFrame(loop)
  }
  sync()
  document.addEventListener('visibilitychange', sync)
  reduced.addEventListener('change', sync)
  new MutationObserver(sync).observe(document.querySelector('#home'), {
    attributes: true,
    attributeFilter: ['hidden'],
  })
}
