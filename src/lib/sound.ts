// Lightweight Web Audio API sound engine: soft music-box chime, gentle rain ambience, and kitty purr.

class SoundEngine {
  private ctx: AudioContext | null = null
  private rainSource: AudioBufferSourceNode | null = null
  private rainGain: GainNode | null = null

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AC) return null
      this.ctx = new AC()
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
    return this.ctx
  }

  public playChime(volume = 0.55): void {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    // Warm celesta/music-box arpeggio (D5 -> F#5 -> A5 -> D6)
    const notes = [587.33, 739.99, 880.0, 1174.66]
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + idx * 0.14)

      const start = now + idx * 0.14
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(Math.max(0.02, volume * 0.22), start + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.1)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 1.15)
    })
  }

  public playPurr(volume = 0.5): void {
    const ctx = this.ensureContext()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const lfo = ctx.createOscillator()
    const lfoGain = ctx.createGain()
    const gain = ctx.createGain()

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(92, now)
    lfo.frequency.setValueAtTime(24, now)
    lfoGain.gain.setValueAtTime(14, now)
    lfo.connect(lfoGain)
    lfoGain.connect(osc.frequency)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.exponentialRampToValueAtTime(Math.max(0.01, volume * 0.09), now + 0.08)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    lfo.start(now)
    osc.stop(now + 0.48)
    lfo.stop(now + 0.48)
  }

  public setRain(enabled: boolean, volume = 0.55): void {
    if (!enabled) {
      this.stopRain()
      return
    }
    const ctx = this.ensureContext()
    if (!ctx) return

    if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(Math.max(0.001, volume * 0.14), ctx.currentTime, 0.15)
      return
    }

    // Generate 3-second seamless soft pink/brown rain noise buffer
    const length = ctx.sampleRate * 3
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    let b0 = 0
    let b1 = 0
    let b2 = 0
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1
      b0 = 0.997 * b0 + white * 0.029
      b1 = 0.985 * b1 + white * 0.032
      b2 = 0.95 * b2 + white * 0.048
      data[i] = (b0 + b1 + b2 + white * 0.012) * 0.85
    }

    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 1150

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(Math.max(0.005, volume * 0.14), ctx.currentTime + 0.4)

    source.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    source.start()

    this.rainSource = source
    this.rainGain = gain
  }

  public stopRain(): void {
    if (this.rainSource) {
      try {
        this.rainSource.stop()
      } catch {
        // already stopped
      }
      this.rainSource.disconnect()
      this.rainSource = null
    }
    if (this.rainGain) {
      this.rainGain.disconnect()
      this.rainGain = null
    }
  }
}

export const soundEngine = new SoundEngine()
