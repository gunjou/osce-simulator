// Bel ujian disintesis Web Audio (tanpa file audio). Butuh interaksi user sebelumnya (kebijakan autoplay).
let ctx: AudioContext | null = null

/** `vol` 0–1 dari pengaturan volume. */
export function ring(times = 1, vol = 1) {
  if (vol <= 0) return
  ctx ??= new AudioContext()
  const c = ctx
  if (c.state === 'suspended') void c.resume()
  for (let i = 0; i < times; i++) {
    const t = c.currentTime + i * 0.45
    for (const [freq, gain] of [[880, 0.25], [1320, 0.08]]) { // nada dasar + harmonik ala bel
      const o = c.createOscillator(), g = c.createGain()
      o.frequency.value = freq
      g.gain.setValueAtTime(gain * vol, t)
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.2)
      o.connect(g).connect(c.destination)
      o.start(t); o.stop(t + 1.2)
    }
  }
}
