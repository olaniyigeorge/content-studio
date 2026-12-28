// Original 133.33 BPM driving synthwave/electro score for CoopWise Launch Film.
// 60 fps video sync: 27 frames/beat, 108 frames/bar, 8 bars = 864 frames (14.40s).
// 48 kHz 32-bit float stereo interleaved PCM.
module.exports = function score() {
  const hz = 48000
  const frames = 864
  const spf = 800 // 48000 / 60
  const count = frames * spf
  const L = new Float32Array(count)
  const R = new Float32Array(count)
  const {PI, sin, cos, exp, pow, sqrt, round, min, max, tanh} = Math
  const tau = 2 * PI

  let seed = 42071
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2147483648 - 1
  }

  const m2f = note => 440 * pow(2, (note - 69) / 12)

  function mix(startF, durF, pan, gain, fn) {
    const first = max(0, round(startF * spf))
    const n = round(durF * spf)
    const gL = sqrt(0.5 * (1 - pan)) * gain
    const gR = sqrt(0.5 * (1 + pan)) * gain
    const end = min(count, first + n)
    for (let idx = first; idx < end; idx++) {
      const i = idx - first
      const fade = min(1, (n - i) / 480)
      const v = fn(i / hz, i) * fade
      L[idx] += gL * v
      R[idx] += gR * v
    }
  }

  // Band-limited-ish warm sawtooth via additive harmonics (up to 9th)
  function warmSaw(phase, bright = 1) {
    let s = 0
    for (let k = 1; k <= 8; k++) {
      const atten = pow(bright, k - 1) / k
      s += atten * sin(phase * k)
    }
    return s * 0.62
  }

  // Sidechain envelope synced to 27-frame quarter-note kick (calm during break f 702..750)
  function sidechain(sampleIdx) {
    const f = sampleIdx / spf
    if (f >= 702 && f < 752) return 1
    if (f >= 812) return 1
    const beatPhase = (f % 27) / 27
    return 0.28 + 0.72 * (1 - exp(-beatPhase * 7.5))
  }

  // Punchy analog electro kick
  function kick(f, vel = 1) {
    let ph = 0
    mix(f, 16, 0, 0.72 * vel, t => {
      const freq = 47 + 128 * exp(-t * 38) + 45 * exp(-t * 140)
      ph += tau * freq / hz
      const body = sin(ph) * exp(-t * 9.5)
      const click = (sin(tau * 1850 * t) * 0.35 + rand() * 0.22) * exp(-t * 210)
      return tanh((body * 1.45 + click) * 1.25)
    })
  }

  // Crisp gated synthwave snare/clap
  function snare(f, vel = 1) {
    let lp = 0
    let hpPrev = 0
    mix(f, 14, 0.04, 0.44 * vel, t => {
      const n = rand()
      const hp = n - hpPrev * 0.86
      hpPrev = n
      lp += 0.38 * (hp - lp)
      // Clap multi-tap attack + gated body
      const clapEnv = exp(-t * 34) + 0.55 * exp(-max(0, t - 0.011) * 42) + 0.35 * exp(-max(0, t - 0.021) * 28)
      const body = sin(tau * (188 - 55 * min(1, t * 20)) * t) * exp(-t * 24)
      const gate = t < 0.14 ? 1 : exp(-(t - 0.14) * 55)
      return (lp * clapEnv * 0.72 + body * 0.58) * gate
    })
  }

  // Shimmering metallic hi-hat
  function hat(f, open = false, vel = 1, pan = 0.22) {
    let prev1 = 0, prev2 = 0
    const dur = open ? 11 : 4.2
    const dec = open ? 14 : 68
    mix(f, dur, pan, (open ? 0.17 : 0.115) * vel, t => {
      const n = rand()
      const hp = n - 1.5 * prev1 + 0.62 * prev2
      prev2 = prev1; prev1 = n
      const metal = (sin(tau * 6310 * t) + sin(tau * 8420 * t) + sin(tau * 10750 * t)) * 0.14
      return (hp * 0.55 + metal) * exp(-t * dec)
    })
  }

  // Driving 16th-note analog bass pulse with dynamic filter envelope
  function bassPulse(f, note, durF, vel = 1, bright = 0.78) {
    const freq = m2f(note)
    let lp1 = 0, lp2 = 0
    mix(f, durF, 0, 0.38 * vel, t => {
      const ph = tau * freq * t
      const raw = warmSaw(ph, 0.85) + 0.45 * warmSaw(ph * 1.004, 0.7) + 0.52 * sin(ph * 0.5)
      const cut = 0.055 + bright * 0.28 * exp(-t * 26)
      lp1 += cut * (raw - lp1)
      lp2 += cut * (lp1 - lp2)
      const env = (1 - exp(-t * 420)) * exp(-t * 7.5)
      return tanh(lp2 * 1.7) * env
    })
  }

  // Lush sidechained stereo supersaw chord pad
  function padChord(f, notes, durF, vel = 1, cutoff = 0.22) {
    notes.forEach((note, ni) => {
      const baseF = m2f(note)
      const pan = notes.length > 1 ? -0.42 + 0.84 * (ni / (notes.length - 1)) : 0
      const detunes = [-0.0042, 0, 0.0046]
      let lp = 0
      mix(f, durF, pan, (0.145 / sqrt(notes.length)) * vel, (t, i) => {
        let sum = 0
        for (const d of detunes) {
          sum += warmSaw(tau * baseF * (1 + d) * t, 0.72)
        }
        lp += cutoff * (sum / 3 - lp)
        const atk = 1 - exp(-t * 36)
        const sc = sidechain(round(f * spf) + i)
        return lp * atk * sc
      })
    })
  }

  // Crystalline arpeggio / lead synth pluck
  function arpNote(f, note, vel = 1, pan = 0) {
    const freq = m2f(note)
    let lp = 0
    mix(f, 16, pan, 0.19 * vel, t => {
      const ph = tau * freq * t
      const raw = warmSaw(ph, 0.82) * 0.7 + sin(ph * 2) * 0.3
      const cut = 0.09 + 0.38 * exp(-t * 24)
      lp += cut * (raw - lp)
      return lp * (1 - exp(-t * 600)) * exp(-t * 11)
    })
  }

  // Sub-bass cinematic impact boom
  function boom(f, vel = 1) {
    let ph = 0
    mix(f, 36, 0, 0.56 * vel, t => {
      const freq = 38 + 64 * exp(-t * 14)
      ph += tau * freq / hz
      const sub = sin(ph) * exp(-t * 3.4)
      const grit = rand() * exp(-t * 35) * 0.14
      return tanh((sub + grit) * 1.35)
    })
  }

  // Filtered noise riser sweep
  function riser(f, durF, vel = 1) {
    let lp = 0
    const durS = durF / 60
    mix(f, durF, 0, 0.24 * vel, t => {
      const p = min(1, t / durS)
      const cut = 0.02 + 0.45 * pow(p, 2.2)
      const raw = rand() + 0.22 * sin(tau * (180 + 920 * p * p) * t)
      lp += cut * (raw - lp)
      return lp * pow(p, 1.7)
    })
  }

  // Crisp digital telemetry blip / shutter tick
  function glitchTick(f, freq = 1480, vel = 1, pan = 0) {
    mix(f, 2.4, pan, 0.13 * vel, t => {
      return (sin(tau * freq * t) * 0.65 + rand() * 0.35) * exp(-t * 145)
    })
  }

  // Tactile desk ledger book slam
  function bookSlam(f) {
    let ph = 0, lp = 0
    mix(f, 14, 0, 0.68, t => {
      ph += tau * (74 + 90 * exp(-t * 55)) / hz
      const thud = sin(ph) * exp(-t * 18)
      const slap = rand() * exp(-t * 65)
      lp += 0.25 * (slap - lp)
      return tanh((thud * 1.1 + lp * 0.9) * 1.4)
    })
  }

  // Mechanical typewriter / key clack
  function keyClack(f, pan = 0) {
    mix(f, 2.8, pan, 0.22, t => {
      const click = (sin(tau * 2650 * t) * 0.5 + sin(tau * 4120 * t) * 0.3 + rand() * 0.65) * exp(-t * 185)
      const body = sin(tau * 340 * t) * exp(-t * 95) * 0.45
      return click + body
    })
  }

  // === ARRANGEMENT (8 bars, 108 frames/bar, 27 frames/beat, 6.75 frames/16th) ===
  const bassBarRoots = [
    // [startF, durF, midiNote]
    [0, 108, 38],   // Bar 1: D2
    [108, 54, 34],  // Bar 2a: Bb1
    [162, 54, 36],  // Bar 2b: C2
    [216, 108, 38], // Bar 3: D2
    [324, 54, 41],  // Bar 4a: F2
    [378, 54, 36],  // Bar 4b: C2
    [432, 54, 34],  // Bar 5a: Bb1
    [486, 54, 36],  // Bar 5b: C2
    [540, 54, 43],  // Bar 6a: G2 (octave punch)
    [594, 54, 45],  // Bar 6b: A2
    [648, 54, 38],  // Bar 7a: D2
    // f 702..756: Serene calm break (jellyfish breath!) -> soft sub drone only
    [756, 27, 41],  // Bar 8 beat 1: F2
    [783, 27, 36],  // Bar 8 beat 2: C2
    [810, 54, 38],  // Bar 8 beat 3-4: D2 final lockup
  ]

  // 16th-note driving synthwave bassline
  for (const [start, dur, root] of bassBarRoots) {
    if (start >= 810) continue // Final chord holds clean
    const steps = round(dur / 6.75)
    for (let s = 0; s < steps; s++) {
      const sf = start + s * 6.75
      if (sf >= 702 && sf < 756) continue
      const oct = (s % 4 === 2) ? 12 : 0
      const accent = (s % 4 === 0) ? 1.0 : (s % 2 === 0 ? 0.85 : 0.72)
      const bright = sf < 108 ? 0.55 + (sf / 108) * 0.35 : 0.86
      bassPulse(sf, root + oct, 6.2, accent, bright)
    }
  }

  // Drums across 32 beats (beat = 27 frames)
  for (let b = 0; b < 30; b++) {
    const f = b * 27
    // Serene calm break at beats 26..27 (f 702..755)
    if (f >= 702 && f < 756) continue
    // Kick on every beat (driving four-on-the-floor)
    kick(f, f < 54 ? 0.88 : 1.0)
    // Snare/clap on beats 2 & 4 (odd beats) starting from beat 1
    if (b >= 1 && b % 2 === 1) {
      snare(f, b === 19 || b === 23 ? 1.15 : 0.96)
    }
    // 16th-note hi-hats starting bar 1 beat 2
    if (b >= 2) {
      for (let s = 0; s < 4; s++) {
        const hf = f + s * 6.75
        if (hf >= 702 && hf < 756) continue
        const open = (s === 2) && (b >= 4)
        hat(hf, open, s === 2 ? 1.0 : 0.62, s % 2 ? 0.28 : -0.18)
      }
    }
  }
  // Extra tension double-time snare fill into Bar 7 hero stamp (f 621..648)
  for (let i = 0; i < 4; i++) {
    snare(621 + i * 6.75, 0.55 + i * 0.16)
  }
  // Final huge impact kick + boom on end-card lockup (f 810)
  kick(810, 1.15)
  boom(810, 1.1)

  // Lush synthwave chord pads
  padChord(0,   [50, 57, 62, 65], 108, 0.72, 0.16)         // Dm7
  padChord(108, [46, 53, 58, 62], 54,  0.95, 0.25)         // Bbmaj7
  padChord(162, [48, 55, 60, 64], 54,  0.98, 0.28)         // C
  padChord(216, [50, 57, 62, 65, 69], 108, 0.95, 0.24)     // Dm9
  padChord(324, [53, 57, 60, 64], 54,  1.0,  0.27)         // Fmaj7
  padChord(378, [48, 55, 60, 62], 54,  1.0,  0.29)         // Csus2
  padChord(432, [46, 53, 58, 62, 65], 54, 1.04, 0.30)      // Bbmaj9
  padChord(486, [48, 55, 60, 64, 67], 54, 1.08, 0.32)      // Cadd9
  padChord(540, [55, 58, 62, 65], 54,  1.02, 0.26)         // Gm7
  padChord(594, [57, 61, 64, 69], 54,  1.12, 0.34)         // A (dramatic lift)
  padChord(648, [50, 57, 62, 65], 54,  0.92, 0.22)         // Dm
  // Calm ambient shimmer pad during serene breath (f 702..756)
  padChord(702, [50, 57, 64, 69], 54,  0.65, 0.085)        // Soft low-passed Dsus2
  // Triumphant return + final closing chord
  padChord(756, [53, 57, 60, 64], 27,  1.02, 0.28)         // Fmaj7
  padChord(783, [48, 55, 60, 64], 27,  1.06, 0.31)         // C
  padChord(810, [38, 50, 57, 62, 64, 69], 54, 1.18, 0.26)  // Wide heroic Dadd9 lockup

  // Driving melodic arpeggio hook (cuts through the mix like classic launch films)
  const arpPattern = [
    // Bar 2 (kinetic morphing wordmark): soaring melody
    [108, 74], [114.75, 77], [121.5, 81], [128.25, 77], [135, 74], [141.75, 70], [148.5, 74], [155.25, 77],
    [162, 76], [168.75, 79], [175.5, 84], [182.25, 79], [189, 76], [195.75, 72], [202.5, 76], [209.25, 79],
    // Bar 3 (forensic scan): sharp rhythmic motif
    [216, 74], [229.5, 77], [243, 81], [256.5, 79], [270, 77], [283.5, 74], [297, 72], [310.5, 74],
    // Bar 4 (collage + scattered serif): ascending energy
    [324, 77], [337.5, 81], [351, 84], [364.5, 81], [378, 79], [391.5, 84], [405, 86], [418.5, 84],
    // Bar 5 (rapid founder cuts): insistent high pulse
    [432, 74], [438.75, 77], [445.5, 81], [452.25, 86], [459, 81], [465.75, 77], [472.5, 74], [479.25, 77],
    [486, 76], [492.75, 79], [499.5, 84], [506.25, 88], [513, 84], [519.75, 79], [526.5, 76], [533.25, 79],
    // Bar 6 (concentric rings + nocturnal code + fiery surge)
    [540, 79], [553.5, 82], [567, 86], [580.5, 82], [594, 81], [607.5, 85], [621, 88], [634.5, 93],
    // Bar 8 (triumphant finish)
    [756, 81], [769.5, 84], [783, 86], [796.5, 88], [810, 86],
  ]
  arpPattern.forEach(([f, note], i) => {
    const pan = sin(i * 1.4) * 0.45
    arpNote(f, note, f >= 810 ? 1.25 : 0.92, pan)
  })

  // Cinema risers, impacts & synchronized micro-SFX
  boom(0, 0.85)
  riser(54, 54, 0.82)
  boom(108, 0.95)   // Morphing COOPWISE reveal
  boom(162, 0.72)   // Forensic scan entry
  boom(297, 0.9)    // Scattered serif word snap!
  riser(392, 40, 0.75)
  boom(432, 0.85)   // Founders rapid-fire showcase
  boom(540, 0.92)   // Concentric pulse rings
  riser(594, 54, 1.0)
  boom(608, 0.95)   // Hero brand stamp
  bookSlam(648)     // Physical ledger book slams onto green cutting mat!
  for (let i = 0; i < 6; i++) keyClack(676 + i * 3.8, (i % 2 ? 0.3 : -0.3)) // Typewriter keys
  boom(756, 0.88)   // Chess / warm return

  // Rapid cut telemetry ticks on opening eye-cuts & forensic cuts
  for (const tf of [12, 24, 36, 48, 174, 192, 210, 228, 252, 444, 462, 480, 498, 516, 549, 558, 567]) {
    glitchTick(tf, 1200 + (tf % 5) * 320, 0.75, sin(tf) * 0.5)
  }

  // Stereo room reverb + warm bus saturation + clean ending tail
  const output = new Float32Array(count * 2)
  for (let ch = 0; ch < 2; ch++) {
    const dry = ch ? R : L
    const other = ch ? L : R
    const wet = new Float32Array(count)
    for (const baseDelay of [1487, 1931, 2411, 3109]) {
      const d = baseDelay + ch * 149
      const line = new Float32Array(d)
      let damp = 0
      for (let i = 0; i < count; i++) {
        const j = i % d
        const old = line[j]
        damp += 0.46 * (old - damp)
        line[j] = dry[i] * 0.65 + other[i] * 0.35 + damp * 0.72
        wet[i] += old * 0.085
      }
    }
    for (let i = 0; i < count; i++) {
      const fadeOut = min(1, (count - i) / 22000)
      const v = (dry[i] * 0.92 + wet[i] * 0.68) * fadeOut
      output[2 * i + ch] = tanh(v * 1.28) * 0.82
    }
  }
  return Buffer.from(output.buffer)
}
