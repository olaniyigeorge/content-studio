// CoopWise Launch Film — 14.4s @ 60 fps (864 frames), 1920x1080, 133.33 BPM (27 frames/beat).
// Pure procedural motion graphics + bespoke editorial photography + synthesized stereo score.
const {createCanvas, loadImage, GlobalFonts, Path2D} = require('@napi-rs/canvas')
const fs = require('node:fs')
const {spawn} = require('node:child_process')
const {once} = require('node:events')
const {join} = require('node:path')
const score = require('./score.cjs')

const {sin, cos, PI, exp, hypot, abs, max, min, pow, floor, round} = Math
const tau = 2 * PI
const W = 1920, H = 1080, X = W / 2, Y = H / 2
const TOTAL_FRAMES = 864

// Brand tokens (from apps/frontend/app/globals.css & tailwind.config.mjs)
const PAPER = '#F7F4EC'
const INK = '#0B1712'
const TEAL = '#096157'
const DEEP = '#063D36'
const MINT = '#83D5B6'
const NEON_EMERALD = '#18F2B2'
const GOLD = '#B8892B'
const BRIGHT_GOLD = '#F5C451'
const CORAL = '#FF4D2E'
const COBALT = '#2E5BFF'

const canvas = createCanvas(W, H)
const c = canvas.getContext('2d')

// Offscreen buffers for special FX (halftone, CRT, 3D collage, LED glow)
const fxCanvas = createCanvas(W, H)
const fx = fxCanvas.getContext('2d')

// Load the production copy of the CoopWise SVG mark
const svgRaw = fs.readFileSync(join(__dirname, 'coopwise-logo.svg'), 'utf8')
const mark = new Path2D([...svgRaw.matchAll(/<path d="([^"]+)"/g)].map(m => m[1]).join(' '))

// Register brand & editorial fonts
for (const [name, family, weight] of [
  ['Headline', 'stack-sans-notch', 700],
  ['SansReg', 'inter', 400],
  ['SansMed', 'inter', 500],
  ['SansBold', 'inter', 700],
  ['SansHeavy', 'inter', 900],
]) {
  const p = require.resolve(`@fontsource/${family}/files/${family}-latin-${weight}-normal.woff2`)
  if (!GlobalFonts.registerFromPath(p, name)) throw Error('Missing font ' + family)
}
// Register macOS editorial serif & monospace fonts (with fallback if unavailable)
const sysFonts = [
  ['Serif', '/System/Library/Fonts/Supplemental/Georgia.ttf'],
  ['SerifBold', '/System/Library/Fonts/Supplemental/Georgia Bold.ttf'],
  ['Mono', '/System/Library/Fonts/Supplemental/Courier New Bold.ttf'],
]
for (const [name, p] of sysFonts) {
  if (fs.existsSync(p)) GlobalFonts.registerFromPath(p, name)
}

let sheets = {}

// Easing & math helpers
const clamp = n => max(0, min(1, n))
const out3 = n => 1 - pow(1 - clamp(n), 3)
const out4 = n => 1 - pow(1 - clamp(n), 4)
const inOut = n => { const t = clamp(n); return t < 0.5 ? 2 * t * t : 1 - pow(-2 * t + 2, 2) / 2 }
const backOut = n => {
  const t = clamp(n)
  const c1 = 1.70158, c3 = c1 + 1
  return 1 + c3 * pow(t - 1, 3) + c1 * pow(t - 1, 2)
}
const bell = n => exp(-n * n)
const hash = n => {
  const x = sin(n * 127.1 + 311.7) * 43758.5453123
  return x - floor(x)
}

function bg(color) {
  c.fillStyle = color
  c.fillRect(0, 0, W, H)
}

function withAlpha(a, fn) {
  c.save()
  c.globalAlpha *= clamp(a)
  fn()
  c.restore()
}

function withTransform(x, y, sx, sy, rot, fn) {
  c.save()
  c.translate(x, y)
  if (rot) c.rotate(rot)
  if (sx !== 1 || sy !== 1) c.scale(sx, sy)
  fn()
  c.restore()
}

function logo(color = PAPER, h = 120, x = X, y = Y, ctx = c) {
  ctx.save()
  ctx.translate(x, y)
  const s = h / 143
  ctx.scale(s, s)
  ctx.translate(-52.5, -70)
  ctx.fillStyle = color
  ctx.fill(mark)
  ctx.restore()
}

// Tracked typography helper
const widthCache = new Map()
function drawType(str, x, y, size, color, align = 'center', font = 'SansBold', tracking = -0.04, ctx = c) {
  ctx.font = `${size}px ${font}`
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  const key = ctx.font + '|' + str
  let ws = widthCache.get(key)
  if (!ws) {
    ws = Array.from(str, ch => ctx.measureText(ch).width)
    widthCache.set(key, ws)
  }
  const gap = tracking * size
  const totalW = ws.reduce((a, b) => a + b, 0) + gap * max(0, ws.length - 1)
  let cx = x - (align === 'center' ? totalW / 2 : align === 'right' ? totalW : 0)
  ctx.fillStyle = color
  const chars = Array.from(str)
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cx, y + size * 0.35)
    cx += ws[i] + gap
  }
  return totalW
}

// Draw one cell (0..8) from a 3x3 contact sheet (1248x832 -> 416x277.33 per cell)
function drawCell(sheetName, idx, x, y, w, h, zoom = 1, focusX = 0.5, focusY = 0.5, rot = 0, radius = 0, ctx = c) {
  const img = sheets[sheetName]
  const cw = img.width / 3
  const ch = img.height / 3
  const pad = 5 // inset to avoid any edge bleed between cells
  const usableW = cw - pad * 2
  const usableH = ch - pad * 2
  const col = idx % 3
  const row = floor(idx / 3)

  ctx.save()
  ctx.translate(x, y)
  if (rot) ctx.rotate(rot)
  ctx.beginPath()
  if (radius > 0) ctx.roundRect(-w / 2, -h / 2, w, h, radius)
  else ctx.rect(-w / 2, -h / 2, w, h)
  ctx.clip()

  const scale = max(w / usableW, h / usableH) * zoom
  const sw = w / scale
  const sh = h / scale
  const sx = col * cw + pad + (usableW - sw) * focusX
  const sy = row * ch + pad + (usableH - sh) * focusY
  ctx.drawImage(img, sx, sy, sw, sh, -w / 2, -h / 2, w, h)
  ctx.restore()
}

// Cinematic film vignette + subtle animated organic grain
function filmGrade(f, vignetteStrength = 0.42, grainAlpha = 0.045) {
  // Vignette
  const g = c.createRadialGradient(X, Y, H * 0.34, X, Y, W * 0.68)
  g.addColorStop(0, 'rgba(0,0,0,0)')
  g.addColorStop(1, `rgba(4,10,8,${vignetteStrength})`)
  c.fillStyle = g
  c.fillRect(0, 0, W, H)

  // Subtle deterministic film grain specks
  if (grainAlpha > 0) {
    c.save()
    c.fillStyle = `rgba(255,255,255,${grainAlpha})`
    for (let i = 0; i < 160; i++) {
      const gx = hash(f * 31.7 + i * 1.37) * W
      const gy = hash(f * 19.3 + i * 2.91) * H
      c.fillRect(gx, gy, 2.2, 2.2)
    }
    c.restore()
  }
}

// Impact shutter flash on hard cuts
function cutFlash(localF, color = '#FFFFFF', strength = 0.35) {
  if (localF < 0 || localF > 4) return
  withAlpha(strength * (1 - localF / 4), () => bg(color))
}

// Editorial documentary bottom subtitle pill (like ref.mp4)
function subtitle(text, y = H - 72, size = 34) {
  c.save()
  c.font = `${size}px SansMed`
  const tw = c.measureText(text).width
  const padX = 24, padY = 12
  c.fillStyle = 'rgba(6, 12, 10, 0.78)'
  c.beginPath()
  c.roundRect(X - tw / 2 - padX, y - size * 0.65 - padY / 2, tw + padX * 2, size + padY * 1.4, 8)
  c.fill()
  drawType(text, X, y, size, '#FFFFFF', 'center', 'SansMed', -0.015)
  c.restore()
}

// Corner reticle bracket
function bracket(x, y, w, h, color = '#FFFFFF', lw = 2, len = 18) {
  c.save()
  c.strokeStyle = color
  c.lineWidth = lw
  const l = x - w / 2, r = x + w / 2, t = y - h / 2, b = y + h / 2
  c.beginPath()
  // TL
  c.moveTo(l, t + len); c.lineTo(l, t); c.lineTo(l + len, t)
  // TR
  c.moveTo(r - len, t); c.lineTo(r, t); c.lineTo(r, t + len)
  // BR
  c.moveTo(r, b - len); c.lineTo(r, b); c.lineTo(r - len, b)
  // BL
  c.moveTo(l + len, b); c.lineTo(l, b); c.lineTo(l, b - len)
  c.stroke()
  c.restore()
}

// =========================================================================
// ACT 1: THE HUMAN PRIMITIVE & KINETIC LAUNCH (f 0..161)
// =========================================================================
function act1(f) {
  if (f < 12) {
    // 0..11: Engraved banknote eyes — razor-sharp intaglio match-cut #1
    const t = f / 12
    const shakeX = (hash(f * 3.1) - 0.5) * 6 * (1 - t)
    drawCell('cinema', 0, X + shakeX, Y, W, H, 1.05 + t * 0.16, 0.5, 0.44)
    // Subtle warm paper contrast punch
    c.save()
    c.globalCompositeOperation = 'overlay'
    withAlpha(0.18, () => bg(GOLD))
    c.restore()
    cutFlash(f, PAPER, 0.25)
    filmGrade(f, 0.35, 0.05)
  } else if (f < 24) {
    // 12..23: Halftone dot-screen newsprint eyes — match-cut #2
    const lf = f - 12
    const t = lf / 12
    bg('#111312')
    drawCell('cinema', 0, X, Y, W, H, 1.24 + t * 0.18, 0.52, 0.43, -0.05)
    // Desaturate + high-contrast diagonal halftone dot screen overlay
    c.save()
    c.globalCompositeOperation = 'saturation'
    c.fillStyle = '#000000'
    c.fillRect(0, 0, W, H)
    c.restore()
    c.save()
    c.fillStyle = 'rgba(11,23,18,0.68)'
    const step = 11
    for (let y = 0; y < H; y += step) {
      for (let x = 0; x < W; x += step) {
        const ox = (floor(y / step) % 2) * (step * 0.5)
        const r = 2.6 + 1.4 * sin((x + y) * 0.015 + lf * 0.4)
        c.beginPath()
        c.arc(x + ox, y, r, 0, tau)
        c.fill()
      }
    }
    c.restore()
    cutFlash(lf, '#FFFFFF', 0.2)
    filmGrade(f, 0.5, 0.07)
  } else if (f < 40) {
    // 24..39: Real golden-hour Nigerian woman's eyes — match-cut #3
    const lf = f - 24
    const t = lf / 16
    drawCell('cinema', 1, X, Y, W, H, 1.08 + t * 0.14, 0.5, 0.46)
    // Warm sunlit edge flare
    const g = c.createRadialGradient(W * 0.22, H * 0.18, 20, W * 0.22, H * 0.18, 720)
    g.addColorStop(0, 'rgba(255,214,130,0.34)')
    g.addColorStop(1, 'rgba(255,214,130,0)')
    c.fillStyle = g
    c.fillRect(0, 0, W, H)
    filmGrade(f, 0.38, 0.04)
  } else if (f < 66) {
    // 40..65: Collective ignition / architectural capital thrust (rocket energy analog)
    const lf = f - 40
    const t = lf / 26
    bg('#050A08')
    const shakeX = (hash(f * 7.7) - 0.5) * 14
    const shakeY = (hash(f * 13.3) - 0.5) * 10
    c.save()
    c.translate(shakeX, shakeY)
    // Radiant golden-amber & emerald exhaust plumes rising/thrusting from a circular cooperative ring
    const plumeG = c.createRadialGradient(X, Y + 140, 40, X, Y + 180, 660)
    plumeG.addColorStop(0, 'rgba(255, 212, 118, 0.92)')
    plumeG.addColorStop(0.28, 'rgba(220, 128, 38, 0.65)')
    plumeG.addColorStop(0.62, 'rgba(9, 97, 87, 0.35)')
    plumeG.addColorStop(1, 'rgba(5, 10, 8, 0)')
    c.fillStyle = plumeG
    c.fillRect(0, 0, W, H)

    // 19 circular turbine/member nodes arranged in a tight ring (like rocket nozzles, but a cooperative cluster!)
    for (let ring = 0; ring < 3; ring++) {
      const count = ring === 0 ? 1 : ring * 7
      const rx = ring * 115
      const ry = ring * 40
      for (let i = 0; i < count; i++) {
        const a = (i / count) * tau + t * 0.4
        const nx = X + cos(a) * rx
        const ny = Y - 95 + sin(a) * ry
        // Downward plasma/tally jet
        const jetH = 380 + 180 * hash(i * 11 + f * 0.5)
        const jg = c.createLinearGradient(nx, ny, nx, ny + jetH)
        jg.addColorStop(0, 'rgba(255, 240, 195, 0.9)')
        jg.addColorStop(0.35, 'rgba(235, 150, 52, 0.55)')
        jg.addColorStop(0.75, 'rgba(131, 213, 182, 0.18)')
        jg.addColorStop(1, 'rgba(0,0,0,0)')
        c.fillStyle = jg
        c.fillRect(nx - 22, ny, 44, jetH)

        // Nozzle rim
        c.beginPath()
        c.ellipse(nx, ny, 32, 13, 0, 0, tau)
        c.fillStyle = '#0D1C16'
        c.fill()
        c.strokeStyle = BRIGHT_GOLD
        c.lineWidth = 2.5
        c.stroke()
      }
    }
    // Kinetic speed lines
    c.strokeStyle = 'rgba(247,244,236,0.22)'
    c.lineWidth = 2
    for (let i = 0; i < 36; i++) {
      const lx = X + (hash(i * 4.1) - 0.5) * 900
      const ly = ((hash(i * 9.2) * H + lf * 55) % H)
      c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx, ly + 85); c.stroke()
    }
    c.restore()
    cutFlash(lf, BRIGHT_GOLD, 0.25)
    filmGrade(f, 0.55, 0.06)
  } else if (f < 108) {
    // 66..107: Accelerating zoom-in toward centered moon in dusk sky
    const lf = f - 66
    const t = lf / 42
    // Exponential punch-in right onto the moon
    const zoom = 1.02 + pow(t, 2.2) * 1.55
    drawCell('cinema', 2, X, Y, W, H, zoom, 0.5, 0.5)
    filmGrade(f, 0.22, 0.03)
  } else {
    // 108..161: Kinetic morphing COOPWISE wordmark over moon & warm twilight clouds!
    const lf = f - 108
    const t = lf / 54
    const zoom = 1.48 - out4(t * 1.4) * 0.36
    drawCell('cinema', 2, X, Y, W, H, zoom, 0.5, 0.5)
    // Soft twilight contrast lift so white wordmark pops with cinema elegance
    withAlpha(0.18, () => bg('#0C1E26'))

    const word = 'COOPWISE'
    const size = 148
    // Compute proportional kerning positions so "I" sits naturally between W and S
    c.font = `${size}px Headline`
    const charWs = Array.from(word, ch => c.measureText(ch).width)
    const gap = 0.045 * size
    const totalW = charWs.reduce((a, b) => a + b, 0) + gap * (word.length - 1)
    let curX = X - totalW / 2
    const reveal = out4(lf / 14)

    for (let i = 0; i < word.length; i++) {
      const cx = curX + charWs[i] / 2
      curX += charWs[i] + gap
      const cy = Y + (1 - reveal) * 24 * (i % 2 ? 1 : -1)
      // Morph glyphs rapidly on beat before locking cleanly at lf >= 30!
      const lockFrame = 14 + i * 2.4
      if (lf < lockFrame) {
        const mode = (floor(lf / 3) + i) % 4
        c.save()
        c.translate(cx, cy)
        if (mode === 0) {
          logo(PAPER, 94, 0, 0)
        } else if (mode === 1) {
          c.fillStyle = PAPER
          for (let k = -1.5; k <= 1.5; k++) {
            c.beginPath(); c.roundRect(k * 16 - 3.5, -40, 8, 80, 4); c.fill()
          }
          c.rotate(-0.48)
          c.beginPath(); c.roundRect(-48, -4.5, 96, 9, 4); c.fill()
        } else if (mode === 2) {
          c.fillStyle = PAPER
          for (let k = 0; k < 8; k++) {
            c.save(); c.rotate((k * PI) / 4)
            c.beginPath(); c.ellipse(0, -26, 11, 20, 0, 0, tau); c.fill()
            c.restore()
          }
          c.beginPath(); c.arc(0, 0, 13, 0, tau); c.fillStyle = '#536A7E'; c.fill()
        } else {
          drawType('₦', 0, 0, size * 0.88, PAPER, 'center', 'Headline', 0)
        }
        c.restore()
      } else {
        drawType(word[i], cx, cy, size, PAPER, 'center', 'Headline', 0)
      }
    }
    cutFlash(lf, '#FFFFFF', 0.28)
    filmGrade(f, 0.28, 0.03)
  }
}

// =========================================================================
// ACT 2: FORENSIC TRUST SCAN, 3D COLLAGE & SCATTERED SERIF (f 162..359)
// =========================================================================
function act2(f) {
  if (f < 192) {
    // 162..191: Forensic Scan #1 — Coiled Raffia Basket + Neon False-Color Data HUD
    const lf = f - 162
    const t = lf / 30
    bg('#050807')
    drawCell('forensic', 0, X, Y, W, H, 1.06 + t * 0.14, 0.5, 0.5)

    // Vivid fluorescent thermal/false-color scan regions (just like ref.mp4 00:02.4!)
    const scanY = 180 + t * 620
    // Region 1: Neon emerald/magenta false-color overlay block
    c.save()
    c.beginPath(); c.rect(X + 40, 120, 640, 410); c.clip()
    c.globalCompositeOperation = 'color'
    c.fillStyle = lf % 6 < 3 ? NEON_EMERALD : '#D11EFF'
    c.fillRect(X + 40, 120, 640, 410)
    c.globalCompositeOperation = 'screen'
    c.fillStyle = 'rgba(24, 242, 178, 0.28)'
    c.fillRect(X + 40, 120, 640, 410)
    c.restore()
    c.strokeStyle = NEON_EMERALD; c.lineWidth = 2.5
    c.strokeRect(X + 40, 120, 640, 410)

    // Region 2: Cobalt & electric yellow-gold lower-left scan box
    c.save()
    c.beginPath(); c.rect(240, 560, 560, 390); c.clip()
    c.globalCompositeOperation = 'color'
    c.fillStyle = COBALT
    c.fillRect(240, 560, 560, 390)
    c.globalCompositeOperation = 'overlay'
    c.fillStyle = BRIGHT_GOLD
    c.fillRect(240, 560, 560, 390)
    c.restore()
    c.strokeStyle = BRIGHT_GOLD; c.lineWidth = 2.5
    c.strokeRect(240, 560, 560, 390)

    // Scanning horizontal laser hairline
    c.strokeStyle = 'rgba(24, 242, 178, 0.75)'
    c.lineWidth = 2
    c.beginPath(); c.moveTo(0, scanY); c.lineTo(W, scanY); c.stroke()

    // Monospace forensic metadata along margins
    drawType('ECONOMIC ENTITY SCAN // COOP_048', 74, 86, 22, PAPER, 'left', 'Mono', 0.04)
    drawType('MODEL: POOLED_CAPITAL_VENTURE', 74, 118, 20, NEON_EMERALD, 'left', 'Mono', 0.04)
    drawType(`REPUTATION_IDX: ${(96.4 + t * 2.8).toFixed(1)}%`, W - 74, 86, 22, BRIGHT_GOLD, 'right', 'Mono', 0.04)
    drawType('COLLECTIVE EQUITY PRIMITIVE', W - 74, H - 74, 22, PAPER, 'right', 'Mono', 0.04)
    drawType('GROUPS → FORMIDABLE ENTITIES', 74, H - 74, 20, MINT, 'left', 'Mono', 0.04)
    cutFlash(lf, '#FFFFFF', 0.22)
    filmGrade(f, 0.35, 0.05)
  } else if (f < 216) {
    // 192..215: Forensic Scan #2 — Wax Textile + Stark Red/White Geometric Cutout + Vector Graph
    const lf = f - 192
    const t = lf / 24
    bg('#000000')
    drawCell('forensic', 1, X, Y, W * 0.88, H * 0.88, 1.05 + t * 0.14, 0.5, 0.5)

    // Stark modernist editorial color blocks (exact ref.mp4 00:02.8 rhythm!)
    c.fillStyle = CORAL
    c.fillRect(X + 210, 145, 380, 360)
    c.fillStyle = PAPER
    c.fillRect(250, Y + 40, 410, 350)
    // Stamp CoopWise emblem inside the white editorial block
    logo(INK, 128, 250 + 205, Y + 215)

    // Crisp vector bounding box + connected trust nodes
    c.strokeStyle = 'rgba(255,255,255,0.88)'
    c.lineWidth = 2
    c.strokeRect(430, 120, 1020, 820)
    const nodes = [[520, 260], [920, 190], [1290, 420], [1080, 780], [640, 680], [960, 510]]
    c.beginPath()
    nodes.forEach(([nx, ny], i) => {
      const [mx, my] = nodes[(i + 1) % nodes.length]
      c.moveTo(nx, ny); c.lineTo(mx, my)
      c.moveTo(nx, ny); c.lineTo(nodes[5][0], nodes[5][1])
    })
    c.stroke()
    nodes.forEach(([nx, ny], i) => {
      c.beginPath(); c.arc(nx, ny, 7, 0, tau); c.fillStyle = i % 2 ? NEON_EMERALD : BRIGHT_GOLD; c.fill()
    })

    drawType('6.5244° N  3.3792° E // LAGOS', 450, 102, 20, PAPER, 'left', 'Mono', 0.04)
    drawType('OWNERSHIP: SHARED_ENTITY_EQUITY', 1430, 968, 20, NEON_EMERALD, 'right', 'Mono', 0.04)
    cutFlash(lf, CORAL, 0.18)
    filmGrade(f, 0.3, 0.04)
  } else if (f < 246) {
    // 216..245: Curved 3D Video-Wall Collage zooming through Cooperative History -> Bronze Heritage Relief!
    const lf = f - 216
    if (lf < 20) {
      const t = lf / 20
      bg('#040806')
      const tiles = [
        ['forensic', 0], ['forensic', 2], ['forensic', 3], ['forensic', 5], ['cinema', 0],
        ['cinema', 1], ['founders', 5], ['founders', 6], ['forensic', 4], ['forensic', 1],
        ['founders', 7], ['cinema', 8], ['founders', 0], ['founders', 1], ['founders', 2],
      ]
      // Perspective-curved 5x3 grid flying rapidly toward camera
      const zoom = 0.85 + pow(t, 1.6) * 0.72
      c.save()
      c.translate(X, Y)
      c.scale(zoom, zoom)
      for (let row = -1; row <= 1; row++) {
        for (let col = -2; col <= 2; col++) {
          const idx = (row + 1) * 5 + (col + 2)
          const [sh, cell] = tiles[(idx + floor(lf / 4)) % tiles.length]
          const dist = hypot(col * 0.55, row * 0.7)
          const bend = 1 + dist * 0.22
          const px = col * 395 * bend
          const py = row * 280 * bend
          const tilt = col * 0.045 * (row === 0 ? 0.4 : row)
          drawCell(sh, cell, px, py, 360, 240, 1.08, 0.5, 0.5, tilt, 6)
          c.strokeStyle = 'rgba(131,213,182,0.28)'
          c.lineWidth = 2
          c.strokeRect(px - 180, py - 120, 360, 240)
        }
      }
      // Floating bright center hero card popping forward out of the collage
      const pop = 0.72 + out3(t) * 0.44
      c.save()
      c.shadowColor = 'rgba(0,0,0,0.85)'; c.shadowBlur = 45
      drawCell('forensic', lf < 10 ? 3 : 4, 0, 0, 680 * pop, 450 * pop, 1.04, 0.5, 0.5, 0, 8)
      c.restore()
      c.restore()
    } else {
      // 236..245: Punchy 10-frame full-screen hit of West African Bronze Heritage Relief!
      const t = (lf - 20) / 10
      drawCell('forensic', 4, X, Y, W, H, 1.06 + t * 0.14, 0.5, 0.48)
      cutFlash(lf - 20, BRIGHT_GOLD, 0.24)
    }
    filmGrade(f, 0.46, 0.05)
  } else if (f < 285) {
    // 246..284: Forensic Scan #3 — Aerial Market Grid & Collaborating Hands + Mosaic Heatmap Tiles + Caption
    const lf = f - 246
    const t = lf / 39
    const secondHalf = lf >= 19
    drawCell('forensic', secondHalf ? 3 : 2, X, Y, W, H, 1.04 + t * 0.15, 0.5, 0.5)

    // Fine technical grid overlay (exact ref.mp4 00:04.4 look!)
    c.save()
    c.strokeStyle = 'rgba(255,255,255,0.16)'
    c.lineWidth = 1
    for (let x = 0; x < W; x += 96) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke() }
    for (let y = 0; y < H; y += 96) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke() }
    c.restore()

    // Glowing heatmap mosaic pixel tiles revealing vibrant warmth over B&W
    const boxes = secondHalf
      ? [[540, 220, 340, 290, '#D96B27'], [880, 440, 390, 320, TEAL], [1160, 180, 240, 220, GOLD]]
      : [[380, 170, 320, 280, '#E07A22'], [920, 420, 430, 330, '#D9531E'], [680, 280, 250, 210, NEON_EMERALD]]
    boxes.forEach(([bx, by, bw, bh, col], i) => {
      const pop = out4((lf - i * 4) / 8)
      if (pop <= 0) return
      c.save()
      c.beginPath(); c.rect(bx, by, bw * pop, bh * pop); c.clip()
      c.globalCompositeOperation = 'color'
      c.fillStyle = col
      c.fillRect(bx, by, bw, bh)
      c.globalCompositeOperation = 'screen'
      c.fillStyle = col
      c.globalAlpha = 0.28
      c.fillRect(bx, by, bw, bh)
      c.restore()
      bracket(bx + (bw * pop) / 2, by + (bh * pop) / 2, bw * pop, bh * pop, '#FFFFFF', 2, 16)
    })

    // Telemetry annotations
    drawType('COLLECTIVE CAPITAL TOPOLOGY', 84, 150, 20, PAPER, 'left', 'Mono', 0.04)
    drawType('GOVERNANCE: ENTITY_CHARTER', 1240, 290, 19, NEON_EMERALD, 'left', 'Mono', 0.03)
    drawType('EXIT_RULE: VALUATION_LOCKED', 1240, 640, 19, BRIGHT_GOLD, 'left', 'Mono', 0.03)
    drawType(`TIMESTAMPED // 00:0${floor(f / 60)}:${String(f % 60).padStart(2, '0')}`, 84, 860, 19, PAPER, 'left', 'Mono', 0.04)

    subtitle('Not just saving. Building economic entities.', H - 72, 34)
    cutFlash(lf, '#FFFFFF', 0.18)
    filmGrade(f, 0.34, 0.04)
  } else if (f < 324) {
    // 285..323: Scattered-to-Snapped Editorial Serif ("alone?") over joyful candid smile!
    const lf = f - 285
    const t = lf / 39
    drawCell('cinema', 4, X, Y, W, H, 1.05 + t * 0.14, 0.5, 0.45)
    // Subtle dark center readability scrim
    withAlpha(0.16, () => bg(INK))

    const word = 'alone?'
    const size = 122
    const snapF = 12 // snaps cleanly onto beat at f=297!
    const snap = lf < snapF ? 0 : out4((lf - snapF) / 7)

    // Measure tight serif widths with clean 3px breathing room
    c.font = `${size}px Serif`
    const ws = Array.from(word, ch => c.measureText(ch).width)
    const kerning = 3
    const totalW = ws.reduce((a, b) => a + b, 0) + kerning * (word.length - 1)
    let targetX = X - totalW / 2

    // Organic scatter coordinates (mirroring ref.mp4 00:04.8!)
    const scatters = [
      [-420, -150], [-210, 175], [20, -210], [220, 165], [380, -110], [490, 185],
    ]

    for (let i = 0; i < word.length; i++) {
      const tx = targetX + ws[i] / 2
      const ty = Y + 8
      const [ox, oy] = scatters[i]
      const driftX = ox + sin(lf * 0.35 + i) * 14
      const driftY = oy + cos(lf * 0.28 + i * 1.7) * 14
      const cx = tx + driftX * (1 - snap)
      const cy = ty + driftY * (1 - snap)

      c.save()
      c.shadowColor = 'rgba(0,0,0,0.55)'
      c.shadowBlur = 18
      drawType(word[i], cx, cy, size, '#FFFFFF', 'center', 'Serif', 0)
      c.restore()
      targetX += ws[i] + kerning
    }
    if (lf === snapF) cutFlash(0, '#FFFFFF', 0.2)
    filmGrade(f, 0.32, 0.04)
  } else {
    // 324..359: Forward Momentum Stride (Lagos boots striding forward)
    const lf = f - 324
    const t = lf / 36
    const bob = abs(sin(t * PI * 2.5)) * 18
    drawCell('cinema', 3, X, Y - bob * 0.4, W, H, 1.04 + t * 0.18, 0.5, 0.52)
    filmGrade(f, 0.4, 0.05)
  }
}

// =========================================================================
// ACT 3: THE BUILDERS — RAPID-FIRE COMMUNITY CUTS & MILESTONES (f 360..539)
// =========================================================================
function act3(f) {
  if (f < 387) {
    // 360..386: Builder 1 — Amara Okafor (Tailors' Cooperative)
    const lf = f - 360
    const t = lf / 27
    drawCell('founders', 0, X, Y, W, H, 1.03 + t * 0.08, 0.5, 0.38)
    // Crisp bottom-left documentary lower-third (ref.mp4 00:05.8!)
    const slide = (1 - out4(lf / 8)) * 42
    c.save()
    c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 14
    drawType('Amara Okafor', 112 - slide, H - 152, 40, '#FFFFFF', 'left', 'SansBold', -0.025)
    drawType('Co-Founder • Surulere Garment Co.', 112 - slide, H - 104, 30, 'rgba(247,244,236,0.88)', 'left', 'SansReg', -0.01)
    c.restore()
    filmGrade(f, 0.3, 0.03)
  } else if (f < 414) {
    // 387..413: Builder 2 — Tunde Bakare + Glassmorphic CoopWise Pill Card (ref.mp4 00:06.0!)
    const lf = f - 387
    const t = lf / 27
    drawCell('founders', 1, X, Y, W, H, 1.03 + t * 0.08, 0.5, 0.35)
    const pop = backOut(lf / 9)
    withTransform(X, H - 182, 0.85 + 0.15 * pop, 0.85 + 0.15 * pop, 0, () => {
      c.save()
      c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 32; c.shadowOffsetY = 12
      c.fillStyle = PAPER
      c.beginPath(); c.roundRect(-248, -50, 496, 100, 26); c.fill()
      c.restore()
      logo(TEAL, 58, -172, 0)
      drawType('CoopWise', -120, 2, 46, INK, 'left', 'Headline', -0.02)
      // Gold badge "OS"
      c.fillStyle = TEAL
      c.beginPath(); c.roundRect(148, -22, 68, 44, 14); c.fill()
      drawType('OS', 182, 1, 24, PAPER, 'center', 'SansBold', 0.02)
    })
    subtitle('Turn pooled resources into real economic entities,', H - 64, 32)
    filmGrade(f, 0.28, 0.03)
  } else if (f < 441) {
    // 414..440: Builder 3 — Zainab Musa (Member-Owned Logistics Co-op) (ref.mp4 00:06.4!)
    const lf = f - 414
    const t = lf / 27
    drawCell('founders', 2, X, Y, W, H, 1.03 + t * 0.08, 0.5, 0.35)
    c.save()
    c.shadowColor = 'rgba(0,0,0,0.65)'; c.shadowBlur = 16
    drawType('MANAGING PARTNER • COLD-CHAIN CO-OP', 96, H - 360, 22, MINT, 'left', 'SansBold', 0.08)
    drawType('ZAINAB MUSA', 96, H - 306, 52, '#FFFFFF', 'left', 'SansBold', -0.01)
    c.restore()
    subtitle('42 owners. One formidable logistics company.', H - 72, 34)
    filmGrade(f, 0.3, 0.03)
  } else if (f < 474) {
    // 441..473: Giant Animated Milestone Counter "₦50M" above two builders (ref.mp4 00:06.8!)
    const lf = f - 441
    const t = lf / 33
    drawCell('founders', 4, X, Y, W, H, 1.03 + t * 0.08, 0.5, 0.34)
    const num = round(14 + out3(t * 1.15) * 36)
    c.save()
    c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 28
    drawType(`₦${num}M`, X, 178, 198, '#FF9E82', 'center', 'SansBold', -0.045)
    c.restore()
    subtitle('Pooled capital. Shared company equity.', H - 72, 34)
    filmGrade(f, 0.3, 0.03)
  } else if (f < 516) {
    // 474..515: Clean Studio Wall Backdrop with Giant "CoopWise" Wordmark cleanly ABOVE Co-Founders!
    const lf = f - 474
    const t = lf / 42
    drawCell('founders', 3, X, Y, W, H, 1.08 + t * 0.06, 0.5, 0.16)
    const a = out4(lf / 10)
    // Composited directly on the bright white architectural wall above their heads
    c.save()
    c.globalAlpha = 0.94 * a
    c.shadowColor = 'rgba(11,23,18,0.14)'; c.shadowBlur = 14; c.shadowOffsetY = 5
    logo(TEAL, 122, X - 365, 162)
    drawType('CoopWise', X + 62, 166, 152, TEAL, 'center', 'Headline', -0.024)
    c.restore()
    // Clean high-contrast editorial role tags left & right
    c.save()
    c.shadowColor = 'rgba(0,0,0,0.75)'; c.shadowBlur = 16
    drawType('Chidi', 112, H - 148, 44, '#FFFFFF', 'left', 'SansBold', -0.02)
    drawType('Managing Partner', 112, H - 100, 28, 'rgba(247,244,236,0.92)', 'left', 'SansMed', 0)
    drawType('Ngozi', W - 112, H - 148, 44, '#FFFFFF', 'right', 'SansBold', -0.02)
    drawType('Equity Lead', W - 112, H - 100, 28, 'rgba(247,244,236,0.92)', 'right', 'SansMed', 0)
    c.restore()
    filmGrade(f, 0.24, 0.025)
  } else {
    // 516..539: Punchy B&W Production House Flash ("The economic entity they own together")
    const lf = f - 516
    const t = lf / 24
    drawCell('forensic', 5, X, Y, W, H, 1.04 + t * 0.16, 0.5, 0.5)
    bracket(X, Y, 760, 480, NEON_EMERALD, 3, 28)
    drawType('ENTITY #014 // MEMBER-OWNED PRODUCTION HOUSE', X, Y + 286, 24, NEON_EMERALD, 'center', 'Mono', 0.05)
    cutFlash(lf, '#FFFFFF', 0.24)
    filmGrade(f, 0.4, 0.05)
  }
}

// =========================================================================
// ACT 4: CONCENTRIC PULSE, NOCTURNAL PROJECTED RULES & HERO STAMP (f 540..647)
// =========================================================================
function act4(f) {
  if (f < 582) {
    // 540..581: Pitch-black concentric radial pulse match-cuts! (ref.mp4 00:07.4..00:07.9)
    const lf = f - 540
    bg('#000000')
    if (lf < 11) {
      // Cut 1: Coiled Raffia Basket circular disc on black
      const t = lf / 11
      drawCell('forensic', 0, X, Y, 920, 920, 1.02 + t * 0.12, 0.5, 0.5, t * 0.18, 460)
      cutFlash(lf, '#FFFFFF', 0.18)
    } else if (lf < 22) {
      // Cut 2: Procedural Radial Governance Telemetry Radar on pure black!
      const t = (lf - 11) / 11
      c.save()
      c.translate(X, Y)
      for (let r = 80; r <= 390; r += 62) {
        c.beginPath(); c.arc(0, 0, r, 0, tau)
        c.strokeStyle = 'rgba(131,213,182,0.38)'; c.lineWidth = 1.6; c.stroke()
      }
      // Radial tick spokes + glowing emerald/gold arcs
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * tau + t * 0.9
        const r1 = 110 + (i % 4) * 45
        const r2 = r1 + 60 + (i % 3) * 38
        c.beginPath()
        c.moveTo(cos(a) * r1, sin(a) * r1)
        c.lineTo(cos(a) * r2, sin(a) * r2)
        c.strokeStyle = i % 7 === 0 ? CORAL : i % 3 === 0 ? NEON_EMERALD : BRIGHT_GOLD
        c.lineWidth = i % 5 === 0 ? 3 : 1.5
        c.stroke()
      }
      // Highlight wedge + telemetry label
      c.beginPath(); c.arc(0, 0, 390, -1.3 + t, -0.7 + t)
      c.strokeStyle = CORAL; c.lineWidth = 14; c.stroke()
      logo(PAPER, 92, 0, 0)
      c.restore()
      drawType('TRUST_CONSENSUS // 99.8%', X + 430, Y - 180, 20, CORAL, 'left', 'Mono', 0.05)
      drawType('SHARES_LOCKED // 100%', X + 430, Y - 148, 20, NEON_EMERALD, 'left', 'Mono', 0.05)
    } else if (lf < 32) {
      // Cut 3: Hypnotic Golden Concentric Interference Rings on pure black!
      const t = (lf - 22) / 10
      const g = c.createRadialGradient(X, Y, 10, X, Y, 420)
      g.addColorStop(0, '#FFD452')
      g.addColorStop(0.55, '#B86E14')
      g.addColorStop(0.88, 'rgba(92,42,4,0.25)')
      g.addColorStop(1, 'rgba(0,0,0,0)')
      c.fillStyle = g
      c.beginPath(); c.arc(X, Y, 420, 0, tau); c.fill()
      // Concentric glowing ripple rings
      for (let r = 24; r < 400; r += 26) {
        const wave = 0.5 + 0.5 * sin(r * 0.14 - t * 9)
        c.beginPath(); c.arc(X, Y, r, 0, tau)
        c.strokeStyle = `rgba(255, 224, 128, ${0.15 + wave * 0.58})`
        c.lineWidth = 7 * wave + 2
        c.stroke()
      }
      // Fine speckled outer ring
      c.strokeStyle = 'rgba(247,244,236,0.35)'; c.lineWidth = 2
      c.beginPath(); c.arc(X, Y, 445, 0, tau); c.stroke()
    } else {
      // Cut 4: Centered Cream Thread Spool Disc on black
      const t = (lf - 32) / 10
      drawCell('forensic', 6, X, Y, 900, 900, 1.03 + t * 0.12, 0.5, 0.5, -t * 0.25, 450)
    }
    filmGrade(f, 0.2, 0.04)
  } else if (f < 612) {
    // 582..611: Nocturnal Screen-Lit Builder + Glowing Projected Rules on Face! (ref.mp4 00:08.6..00:09.1)
    const lf = f - 582
    const t = lf / 30
    const projectedBeat = lf >= 14
    drawCell('cinema', 5, X, Y, W, H, projectedBeat ? 1.24 + (t - 0.45) * 0.18 : 1.05 + t * 0.12, 0.55, 0.44)

    if (!projectedBeat) {
      // Cool cyan/emerald screen code reflections on left edge
      c.save()
      c.globalCompositeOperation = 'screen'
      const lines = ['entity.incorporate()', 'capital: pooled_shared', 'equity_shares: verified', 'governance: active']
      lines.forEach((ln, i) => {
        drawType(ln, 64, 520 + i * 74, 46, 'rgba(24, 242, 178, 0.52)', 'left', 'Mono', 0.02)
      })
      c.restore()
    } else {
      // Glowing green phosphor entity-building rule text projected right across his face in darkness!
      withAlpha(0.32, () => bg('#030806'))
      c.save()
      c.globalCompositeOperation = 'screen'
      c.translate(X + 45, Y + 12)
      c.rotate(-0.08)
      c.shadowColor = NEON_EMERALD
      c.shadowBlur = 22
      drawType('economic_entity', 0, -44, 54, '#72FF9C', 'center', 'Mono', 0.02)
      drawType('pool_and_build()', 0, 26, 54, '#48F582', 'center', 'Mono', 0.02)
      drawType('equity: locked', 0, 92, 42, 'rgba(114,255,156,0.72)', 'center', 'Mono', 0.03)
      c.restore()
      cutFlash(lf - 14, NEON_EMERALD, 0.16)
    }
    filmGrade(f, 0.48, 0.05)
  } else if (f < 630) {
    // 612..629: Explosive Fiery Molten-Amber Surge! (ref.mp4 00:09.6)
    const lf = f - 612
    const t = lf / 18
    const sx = (hash(f * 5.3) - 0.5) * 16
    const sy = (hash(f * 8.1) - 0.5) * 10
    drawCell('cinema', 6, X + sx, Y + sy, W, H, 1.06 + t * 0.22, 0.5, 0.5)
    c.save()
    c.globalCompositeOperation = 'screen'
    withAlpha(0.22, () => bg('#FF6A00'))
    c.restore()
    cutFlash(lf, BRIGHT_GOLD, 0.3)
    filmGrade(f, 0.42, 0.06)
  } else {
    // 630..647: Dramatic Hero Portrait + Centered Typing "[Logo] CoopWise"! (ref.mp4 00:10.0!)
    const lf = f - 630
    const t = lf / 18
    drawCell('cinema', 7, X, Y, W, H, 1.04 + t * 0.1, 0.5, 0.42)
    withAlpha(0.24, () => bg(INK))

    const full = 'CoopWise'
    const charsShown = min(full.length, max(1, floor(lf * 0.72) + 2))
    const shown = full.slice(0, charsShown)

    // Measure full lockup width once so mark + wordmark are optically centered
    c.font = '108px Headline'
    const fullW = c.measureText(full).width
    const lockupW = 92 + 32 + fullW
    const leftEdge = X - lockupW / 2

    c.save()
    c.shadowColor = 'rgba(0,0,0,0.68)'; c.shadowBlur = 24
    logo('#FFFFFF', 98, leftEdge + 46, Y)
    drawType(shown, leftEdge + 124, Y + 4, 108, '#FFFFFF', 'left', 'Headline', -0.02)
    c.restore()
    cutFlash(lf, '#FFFFFF', 0.22)
    filmGrade(f, 0.45, 0.04)
  }
}

// =========================================================================
// ACT 5: TACTILE LEDGER, CRT, CALM BREATH, TRIUMPH & END-CARD (f 648..863)
// =========================================================================
function act5(f) {
  if (f < 672) {
    // 648..671: Overhead Green Cutting Mat + Physical Ledger Book Slam! (ref.mp4 00:10.4!)
    const lf = f - 648
    const t = lf / 24
    const hitF = 5
    const impactShake = lf >= hitF && lf < hitF + 6 ? (1 - (lf - hitF) / 6) * 14 : 0
    const sx = (hash(f * 11.3) - 0.5) * impactShake
    const sy = (hash(f * 17.1) - 0.5) * impactShake

    drawCell('founders', 5, X + sx, Y + sy, W, H, 1.03 + t * 0.05, 0.5, 0.5)

    // Physical Emerald-and-Gold Ledger Book slamming onto the center of the cutting mat!
    const slamP = clamp(lf / hitF)
    const bookY = lf < hitF ? Y + 540 * pow(1 - slamP, 2) : Y + sin((lf - hitF) * 1.1) * 5 * exp(-(lf - hitF) * 0.4)
    const bookScale = lf < hitF ? 1.24 - 0.24 * slamP : 1.0
    const bookRot = lf < hitF ? -0.14 * (1 - slamP) : -0.025

    withTransform(X + sx, bookY + sy, bookScale, bookScale, bookRot, () => {
      // Realistic table drop shadow
      c.save()
      c.shadowColor = 'rgba(0,0,0,0.62)'
      c.shadowBlur = lf < hitF ? 48 : 22
      c.shadowOffsetX = 12
      c.shadowOffsetY = lf < hitF ? 36 : 14
      c.fillStyle = DEEP
      c.beginPath(); c.roundRect(-215, -285, 430, 570, 12); c.fill()
      c.restore()

      // Crop tight onto the emerald hardcover book from forensic[8]
      drawCell('forensic', 8, 0, 0, 430, 570, 1.48, 0.5, 0.5, 0, 10)

      // Gold-leaf debossed CoopWise seal & title stamped onto the ledger cover!
      logo(BRIGHT_GOLD, 96, 0, -56)
      drawType('COOPWISE', 0, 52, 40, BRIGHT_GOLD, 'center', 'Headline', 0.08)
      drawType('ENTITY CHARTER', 0, 98, 22, 'rgba(245,196,81,0.85)', 'center', 'Mono', 0.12)
      // Tally-mark rule under title
      c.fillStyle = 'rgba(245,196,81,0.75)'
      for (let k = -6; k <= 6; k++) c.fillRect(k * 16 - 2, 134, 4, 18)
    })
    filmGrade(f, 0.34, 0.04)
  } else if (f < 687) {
    // 672..686: Retro Green Phosphor CRT Terminal executing entity formation rules (ref.mp4 00:11.0!)
    const lf = f - 672
    const t = lf / 15
    bg('#03100B')
    // Subtle phosphor radial glow
    const g = c.createRadialGradient(X, Y, 60, X, Y, 860)
    g.addColorStop(0, 'rgba(24, 242, 178, 0.22)')
    g.addColorStop(1, 'rgba(3, 16, 11, 0.95)')
    c.fillStyle = g
    c.fillRect(0, 0, W, H)

    const codeLines = [
      '// coopwise.engine :: economic entity formation',
      'const entity = createEntity("POOLED_VENTURE");',
      'while (entity.capital < entity.target) {',
      '  verifyContribution(member.id, amount);',
      '  member.trustScore += reputationDelta;',
      '  ledger.issueEquityShare(member.id);',
      '}',
      'if (consensus.approved) launchEntity(entity);',
    ]
    c.save()
    c.translate(X, Y)
    c.rotate(-0.025)
    c.scale(1.04 + t * 0.06, 1.04 + t * 0.06)
    c.shadowColor = NEON_EMERALD
    c.shadowBlur = 18
    let cursorX = -740, cursorY = -240 + 7 * 72
    codeLines.forEach((line, idx) => {
      const revealChars = idx < 4 ? line.length : floor(clamp((lf - (idx - 3) * 1.8) / 4) * line.length)
      const txt = line.slice(0, max(0, revealChars))
      const col = idx === 0 ? 'rgba(131,213,182,0.7)' : idx === 4 ? BRIGHT_GOLD : '#59FFA8'
      const w = drawType(txt, -740, -240 + idx * 72, 40, col, 'left', 'Mono', 0.01)
      if (idx === 7) {
        cursorX = -740 + w + 8
        cursorY = -240 + idx * 72 - 22
      }
    })
    // Blinking phosphor cursor tracking the live typing head
    if (lf % 4 < 2) {
      c.fillStyle = '#59FFA8'
      c.fillRect(cursorX, cursorY, 22, 42)
    }
    c.restore()

    // Horizontal CRT scanlines
    c.fillStyle = 'rgba(0,0,0,0.34)'
    for (let y = 0; y < H; y += 6) c.fillRect(0, y, W, 3)
    filmGrade(f, 0.58, 0.07)
  } else if (f < 702) {
    // 687..701: Mechanical Typewriter Keys + Brief Archival VHS Flash (ref.mp4 00:11.2..00:11.6)
    const lf = f - 687
    if (lf < 8) {
      drawCell('founders', 6, X, Y, W, H, 1.06 + (lf / 8) * 0.14, 0.5, 0.5)
      filmGrade(f, 0.5, 0.06)
    } else {
      // Archival VHS frame with scanlines & subtle RGB chroma offset
      const t = (lf - 8) / 7
      drawCell('forensic', 3, X, Y, W, H, 1.1 + t * 0.1, 0.5, 0.5)
      c.save()
      c.globalCompositeOperation = 'screen'
      withAlpha(0.18, () => drawCell('forensic', 3, X + 8, Y, W, H, 1.1 + t * 0.1, 0.5, 0.5))
      c.restore()
      c.fillStyle = 'rgba(0,0,0,0.38)'
      for (let y = 0; y < H; y += 5) c.fillRect(0, y, W, 2)
      drawType('● PLAY  ENTITY_ARCHIVE_01', 90, 92, 28, '#FFFFFF', 'left', 'Mono', 0.06)
      drawType('BUILT TO LAST DECADES', W - 90, H - 82, 28, BRIGHT_GOLD, 'right', 'Mono', 0.06)
      filmGrade(f, 0.52, 0.08)
    }
  } else if (f < 756) {
    // 702..755: Serene Calm Luminous Breath — Translucent Jellyfish in Pitch Black (ref.mp4 00:11.8!)
    const lf = f - 702
    const t = lf / 54
    bg('#020605')
    const driftX = X + sin(t * PI) * 26
    const driftY = Y - t * 28
    drawCell('forensic', 7, driftX, driftY, W, H, 1.02 + t * 0.08, 0.52, 0.48)
    // Ultra-delicate floating bioluminescent trust particles
    for (let i = 0; i < 24; i++) {
      const px = hash(i * 13.7) * W
      const py = (hash(i * 29.1) * H - lf * (0.4 + hash(i) * 0.6) + H) % H
      const r = 1.5 + hash(i * 5.3) * 2.5
      withAlpha(0.35 + 0.35 * sin(t * 6 + i), () => {
        c.beginPath(); c.arc(px, py, r, 0, tau); c.fillStyle = MINT; c.fill()
      })
    }
    filmGrade(f, 0.35, 0.025)
  } else if (f < 774) {
    // 756..773: Decisive Strategic Chess Move (ref.mp4 00:12.4!)
    const lf = f - 756
    const t = lf / 18
    drawCell('founders', 7, X, Y, W, H, 1.03 + t * 0.12, 0.52, 0.54)
    cutFlash(lf, '#FFFFFF', 0.22)
    filmGrade(f, 0.26, 0.03)
  } else if (f < 792) {
    // 774..791: Warm Intimate Bistro Laughter (ref.mp4 00:12.8!)
    const lf = f - 774
    const t = lf / 18
    drawCell('cinema', 8, X, Y, W, H, 1.04 + t * 0.1, 0.52, 0.44)
    filmGrade(f, 0.36, 0.04)
  } else if (f < 810) {
    // 792..809: Confident Outdoor Hero with Smartphone + Punchy Closing Line! (ref.mp4 00:13.3!)
    const lf = f - 792
    const t = lf / 18
    drawCell('founders', 8, X, Y, W, H, 1.03 + t * 0.1, 0.5, 0.35)
    subtitle('Started as a group. Now we own the whole company.', H - 72, 34)
    filmGrade(f, 0.26, 0.03)
  } else {
    // 810..863: Iconic CoopWise Launch End-Card!
    const lf = f - 810
    const t = lf / 54
    // Rich deep CoopWise teal with subtle radial depth
    const g = c.createRadialGradient(X, Y, 80, X, Y, W * 0.68)
    g.addColorStop(0, '#0D786C')
    g.addColorStop(0.55, TEAL)
    g.addColorStop(1, '#042924')
    c.fillStyle = g
    c.fillRect(0, 0, W, H)

    // Animated tally-mark horizon pulse across center line (signature CoopWise motif!)
    const pulse = out4(lf / 22)
    for (let i = -54; i <= 54; i++) {
      if (abs(i) < 28) continue
      const wave = bell((abs(i) - 28 - pulse * 24) / 6)
      const h = 8 + wave * 34
      withAlpha(0.16 + wave * 0.55, () => {
        c.fillStyle = i % 5 === 0 ? BRIGHT_GOLD : MINT
        c.beginPath(); c.roundRect(X + i * 16 - 2, Y - 24 - h / 2, 4, h, 2); c.fill()
      })
    }

    // Smooth CoopWise mark + wordmark reveal
    const a = out4(lf / 18)
    const offset = 365 * a
    c.save()
    c.beginPath()
    c.rect(X - offset + 86, 0, 860 * a, H)
    c.clip()
    drawType('CoopWise', X - offset + 104 - 90 * (1 - a), Y - 22, 162, PAPER, 'left', 'Headline', -0.016)
    c.restore()
    logo(PAPER, 152, X - offset, Y - 26)

    // Locked positioning subtitle fading cleanly beneath
    const subA = out3((lf - 10) / 16)
    withAlpha(subA, () => {
      drawType('Pool resources. Build formidable economic entities.', X, Y + 122, 34, MINT, 'center', 'SansMed', -0.01)
    })

    cutFlash(lf, '#FFFFFF', 0.25)
    filmGrade(f, 0.28, 0.025)

    // Crisp fade to brand ink on final 10 frames
    if (lf > 43) {
      withAlpha((lf - 43) / 10, () => bg(INK))
    }
  }
}

function render(f) {
  if (f < 162) act1(f)
  else if (f < 360) act2(f)
  else if (f < 540) act3(f)
  else if (f < 648) act4(f)
  else act5(f)
}

async function main() {
  sheets.cinema = await loadImage(join(__dirname, 'assets/sheet-cinema.jpg'))
  sheets.founders = await loadImage(join(__dirname, 'assets/sheet-founders.jpg'))
  sheets.forensic = await loadImage(join(__dirname, 'assets/sheet-forensic.jpg'))
  c.imageSmoothingQuality = 'high'

  if (process.argv[2] === 'proof') {
    // 6x4 contact proof sheet of 24 key frames across every single cut!
    const cols = 4, rows = 6, tw = 480, th = 270
    const sheet = createCanvas(cols * tw, rows * th)
    const ctx = sheet.getContext('2d')
    const sampleFrames = [
      4, 16, 30, 52,
      86, 118, 148, 174,
      202, 224, 240, 266,
      290, 304, 340, 372,
      398, 426, 458, 492,
      546, 556, 566, 602,
    ]
    sampleFrames.forEach((f, i) => {
      render(f)
      ctx.drawImage(canvas, (i % cols) * tw, floor(i / cols) * th, tw, th)
    })
    fs.writeFileSync(process.argv[3] || 'proof-sheet-1.png', sheet.toBuffer('image/png'))

    // Also render second half proof sheet (frames 618..845)
    const sheet2 = createCanvas(cols * tw, 3 * th)
    const ctx2 = sheet2.getContext('2d')
    const sampleFrames2 = [
      618, 638, 646, 650,
      658, 680, 690, 698,
      728, 764, 782, 800,
    ]
    sampleFrames2.forEach((f, i) => {
      render(f)
      ctx2.drawImage(canvas, (i % cols) * tw, floor(i / cols) * th, tw, th)
    })
    const secondPath = (process.argv[3] || 'proof-sheet.png').replace(/\.png$/, '-2.png')
    fs.writeFileSync(secondPath, sheet2.toBuffer('image/png'))

    // Render final end-card frame separately for crisp verification
    render(840)
    const endPath = (process.argv[3] || 'proof-sheet.png').replace(/\.png$/, '-end.png')
    fs.writeFileSync(endPath, canvas.toBuffer('image/png'))
    console.log('Proof sheets written.')
    return
  }

  const outPath = join(__dirname, 'CoopWise-Launch.mp4')
  const ff = spawn('ffmpeg', [
    '-loglevel', 'error', '-y',
    '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', '60', '-i', 'pipe:0',
    '-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', 'pipe:3',
    '-vf', 'scale=out_color_matrix=bt709,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-c:v', 'libx264', '-threads', '6', '-preset', 'fast', '-crf', '15',
    '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart',
    outPath,
  ], {stdio: ['pipe', 'inherit', 'inherit', 'pipe']})

  const finished = once(ff, 'close')
  ff.stdio[3].end(score())

  for (let f = 0; f < TOTAL_FRAMES; f++) {
    render(f)
    if (!ff.stdin.write(Buffer.from(canvas.data()))) {
      await once(ff.stdin, 'drain')
    }
  }
  ff.stdin.end()
  const [code] = await finished
  if (code !== 0) throw Error('FFmpeg encoding failed with exit code ' + code)
  console.log('Rendered', outPath)
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
