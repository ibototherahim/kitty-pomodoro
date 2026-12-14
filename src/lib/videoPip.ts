import { formatTime, phaseTitle } from './usePomodoro'
import type { Phase } from './types'

export interface PipRenderState {
  phase: Phase
  running: boolean
  secondsLeft: number
  completedToday: number
}

// Fallback OS-level always-on-top Picture-in-Picture via Canvas -> Video stream
// Works in Safari, Firefox, and browsers without Document Picture-in-Picture.
export class VideoPipController {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D | null
  private video: HTMLVideoElement
  private catAwake: HTMLImageElement
  private catSleep: HTMLImageElement
  private active = false
  private onCloseCb: (() => void) | null = null

  constructor() {
    this.canvas = document.createElement('canvas')
    this.canvas.width = 420
    this.canvas.height = 200
    this.ctx = this.canvas.getContext('2d')

    this.video = document.createElement('video')
    this.video.muted = true
    this.video.playsInline = true
    this.video.style.position = 'fixed'
    this.video.style.width = '1px'
    this.video.style.height = '1px'
    this.video.style.opacity = '0'
    this.video.style.pointerEvents = 'none'

    this.catAwake = new Image()
    this.catAwake.src = new URL('./art/cat-awake.png', window.location.href).href
    this.catSleep = new Image()
    this.catSleep.src = new URL('./art/cat-sleep.png', window.location.href).href

    this.video.addEventListener('leavepictureinpicture', () => {
      this.active = false
      this.cleanup()
      this.onCloseCb?.()
    })
  }

  public isSupported(): boolean {
    return (
      typeof document !== 'undefined' &&
      'pictureInPictureEnabled' in document &&
      document.pictureInPictureEnabled &&
      typeof this.canvas.captureStream === 'function'
    )
  }

  public isActive(): boolean {
    return this.active
  }

  public render(state: PipRenderState): void {
    const ctx = this.ctx
    if (!ctx) return
    const W = this.canvas.width
    const H = this.canvas.height

    ctx.imageSmoothingEnabled = false

    // Obsidian-plum card background
    ctx.fillStyle = '#1b1324'
    ctx.fillRect(0, 0, W, H)

    // Antique gold border
    ctx.strokeStyle = '#d4b072'
    ctx.lineWidth = 4
    ctx.strokeRect(4, 4, W - 8, H - 8)

    // Header bar
    ctx.fillStyle = '#251a30'
    ctx.fillRect(6, 6, W - 12, 46)
    ctx.fillStyle = '#483856'
    ctx.fillRect(6, 52, W - 12, 2)

    // Cat sprite in header
    const cat = state.running ? this.catAwake : this.catSleep
    if (cat.complete && cat.naturalWidth > 0) {
      ctx.drawImage(cat, 16, 12, 42, 34)
    }

    // Title + phase
    ctx.fillStyle = '#f5eaf0'
    ctx.font = 'bold 18px "Silkscreen", monospace'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillText('KITTY', 68, 25)

    ctx.fillStyle = '#dba5b7'
    ctx.font = '13px "Pixelify Sans", monospace'
    ctx.fillText(phaseTitle(state.phase), 68, 43)

    // Status pill right
    ctx.fillStyle = state.running ? '#8f506b' : '#322440'
    ctx.fillRect(W - 110, 16, 94, 26)
    ctx.strokeStyle = '#d4b072'
    ctx.lineWidth = 2
    ctx.strokeRect(W - 110, 16, 94, 26)
    ctx.fillStyle = '#fff6f9'
    ctx.font = 'bold 12px "Silkscreen", monospace'
    ctx.textAlign = 'center'
    ctx.fillText(state.running ? 'RUNNING' : 'PAUSED', W - 63, 29)

    // Ivory parchment plaque with live countdown
    ctx.fillStyle = '#efe1c6'
    ctx.fillRect(36, 72, W - 72, 76)
    ctx.strokeStyle = '#d4b072'
    ctx.lineWidth = 3
    ctx.strokeRect(36, 72, W - 72, 76)

    ctx.fillStyle = '#35232e'
    ctx.font = 'bold 46px "Silkscreen", monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(formatTime(state.secondsLeft), W / 2, 112)

    // Bottom count line
    ctx.fillStyle = '#b5a3b8'
    ctx.font = '13px "Silkscreen", monospace'
    ctx.textAlign = 'center'
    ctx.fillText(`TODAY'S COUNT: ${state.completedToday}`, W / 2, 174)
  }

  public async open(
    state: PipRenderState,
    onToggle: () => void,
    onClose: () => void
  ): Promise<boolean> {
    if (!this.isSupported()) return false
    this.onCloseCb = onClose
    this.render(state)

    try {
      if (!this.video.parentElement) {
        document.body.appendChild(this.video)
      }
      const stream = this.canvas.captureStream(10)
      this.video.srcObject = stream
      await this.video.play()
      await this.video.requestPictureInPicture()
      this.active = true

      // Wire native PiP play/pause button to timer toggle
      if ('mediaSession' in navigator) {
        navigator.mediaSession.setActionHandler('play', () => onToggle())
        navigator.mediaSession.setActionHandler('pause', () => onToggle())
      }
      return true
    } catch {
      this.cleanup()
      return false
    }
  }

  public async close(): Promise<void> {
    if (document.pictureInPictureElement === this.video) {
      try {
        await document.exitPictureInPicture()
      } catch {
        // ignore
      }
    }
    this.active = false
    this.cleanup()
  }

  private cleanup(): void {
    const stream = this.video.srcObject as MediaStream | null
    if (stream) {
      stream.getTracks().forEach((t) => t.stop())
      this.video.srcObject = null
    }
    if (this.video.parentElement) {
      this.video.remove()
    }
  }
}
