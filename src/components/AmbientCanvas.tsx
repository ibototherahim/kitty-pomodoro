import React, { useEffect, useRef } from 'react'

interface AmbientCanvasProps {
  rainBoost?: boolean
}

// Native pixel-art grid matching room-scene.png (985x703 at ~3x pixel scale)
const GRID_W = 328
const GRID_H = 234

interface RainDrop {
  x: number
  y: number
  len: number
  speed: number
  layer: 0 | 1 // 0 = distant fine rain, 1 = foreground crisp rain
}

interface GlassDroplet {
  x: number
  y: number
  speed: number
  pauseTimer: number
  maxY: number
}

interface Splash {
  x: number
  y: number
  life: number
  maxLife: number
}

interface CandleSpark {
  x: number
  y: number
  vy: number
  phase: number
  life: number
  maxLife: number
}

const WIN_X1 = 16
const WIN_X2 = 99
const WIN_Y1 = 4
const WIN_Y2 = 141
const RAIN_SLOPE = 0.27 // down-left diagonal matching original pixel art

function spawnRainDrop(layer: 0 | 1, randomY = false): RainDrop {
  return {
    x: WIN_X1 + Math.random() * (WIN_X2 - WIN_X1 + 26),
    y: randomY ? WIN_Y1 + Math.random() * (WIN_Y2 - WIN_Y1) : WIN_Y1 - 4 - Math.random() * 14,
    len: layer === 0 ? 4 + Math.floor(Math.random() * 3) : 6 + Math.floor(Math.random() * 5),
    speed: layer === 0 ? 44 + Math.random() * 18 : 82 + Math.random() * 28,
    layer
  }
}

function spawnGlassDroplet(): GlassDroplet {
  const startY = WIN_Y1 + 14 + Math.random() * 90
  return {
    x: WIN_X1 + 4 + Math.floor(Math.random() * (WIN_X2 - WIN_X1 - 8)),
    y: startY,
    speed: 4.5 + Math.random() * 5.5,
    pauseTimer: Math.random() * 1.4,
    maxY: Math.min(WIN_Y2 - 2, startY + 18 + Math.random() * 35)
  }
}

function spawnCandleSpark(): CandleSpark {
  return {
    x: 294 + (Math.random() * 6 - 3),
    y: 112 + (Math.random() * 4 - 2),
    vy: 4 + Math.random() * 5,
    phase: Math.random() * Math.PI * 2,
    life: 0,
    maxLife: 1.2 + Math.random() * 1.4
  }
}

export const AmbientCanvas: React.FC<AmbientCanvasProps> = ({ rainBoost = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const rainBoostRef = useRef(rainBoost)
  rainBoostRef.current = rainBoost

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Offscreen rain buffer so we can mask rain strictly inside gothic glass panes (behind mullions)
    const rainBuf = document.createElement('canvas')
    rainBuf.width = GRID_W
    rainBuf.height = GRID_H
    const rctx = rainBuf.getContext('2d')
    if (!rctx) return

    // Pre-scaled glass pane mask at GRID_W x GRID_H
    const maskBuf = document.createElement('canvas')
    maskBuf.width = GRID_W
    maskBuf.height = GRID_H
    const mctx = maskBuf.getContext('2d')
    let maskReady = false

    const maskImg = new Image()
    maskImg.src = './art/window-glass-mask.png'
    maskImg.onload = () => {
      if (!mctx) return
      mctx.imageSmoothingEnabled = false
      mctx.clearRect(0, 0, GRID_W, GRID_H)
      mctx.drawImage(maskImg, 0, 0, GRID_W, GRID_H)
      maskReady = true
    }

    // Initialize particles
    const drops: RainDrop[] = [
      ...Array.from({ length: 34 }, () => spawnRainDrop(0, true)),
      ...Array.from({ length: 28 }, () => spawnRainDrop(1, true))
    ]
    const droplets: GlassDroplet[] = Array.from({ length: 9 }, () => spawnGlassDroplet())
    const splashes: Splash[] = []
    const sparks: CandleSpark[] = Array.from({ length: 4 }, () => {
      const s = spawnCandleSpark()
      s.life = Math.random() * s.maxLife
      return s
    })

    // Bottom edges of the gothic window panes (logical Y) where tiny pixel splashes occur
    const paneSills = [74, 108, 139]

    let rafId = 0
    let lastTs = performance.now()
    let elapsed = 0

    const drawPixelSteppedLine = (
      g: CanvasRenderingContext2D,
      x0: number,
      y0: number,
      len: number,
      layer: 0 | 1
    ) => {
      for (let i = 0; i < len; i++) {
        // i=0 is top tail, i=len-1 is bright falling tip
        const px = Math.round(x0 - i * RAIN_SLOPE)
        const py = Math.round(y0 + i)
        if (py < WIN_Y1 - 1 || py > WIN_Y2 + 1) continue

        const ratio = (i + 1) / len
        if (layer === 1) {
          if (i === len - 1) {
            g.fillStyle = 'rgba(218, 232, 248, 0.78)'
          } else if (ratio > 0.55) {
            g.fillStyle = 'rgba(168, 195, 224, 0.52)'
          } else {
            g.fillStyle = 'rgba(130, 158, 194, 0.24)'
          }
        } else {
          if (ratio > 0.6) {
            g.fillStyle = 'rgba(154, 180, 212, 0.38)'
          } else {
            g.fillStyle = 'rgba(122, 148, 184, 0.18)'
          }
        }
        g.fillRect(px, py, 1, 1)
      }
    }

    const drawCoffeeSteam = (g: CanvasRenderingContext2D, t: number) => {
      // Three sinuous rising pixel-art plumes emerging from the hot coffee mug (x ~ 44..60, y ~ 177 -> 136)
      const plumes = [
        { baseX: 46.5, height: 34, phase: 0.0, freq: 0.22, speed: 2.3, amp: 2.6, thick: 2, alpha: 0.34 },
        { baseX: 52.5, height: 42, phase: 2.1, freq: 0.19, speed: 2.0, amp: 3.3, thick: 3, alpha: 0.44 },
        { baseX: 58.0, height: 31, phase: 4.3, freq: 0.24, speed: 2.5, amp: 2.4, thick: 2, alpha: 0.30 }
      ]

      for (const p of plumes) {
        for (let dy = 0; dy < p.height; dy++) {
          const u = dy / p.height // 0 at coffee surface, 1 at vanishing tip
          const py = Math.round(177 - dy)

          // Smooth rising envelope: softly appear above rim, fuller in middle, dissolve cleanly at top
          const fadeIn = Math.min(1, u / 0.16)
          const fadeOut = Math.pow(Math.max(0, 1 - Math.max(0, (u - 0.35) / 0.65)), 1.35)
          const env = fadeIn * fadeOut
          if (env < 0.05) continue

          // Curling wave that travels upward with time `t`
          const wave =
            Math.sin(dy * p.freq - t * p.speed + p.phase) * p.amp * (0.35 + u * 0.85) +
            Math.sin(dy * 0.11 - t * 1.15 + p.phase * 0.7) * 1.1
          const driftLeft = -u * 2.2 // subtle room draft toward window
          const cx = Math.round(p.baseX + wave + driftLeft)

          // Width tapers as steam rises & dissipates
          const width = u > 0.72 ? 1 : u > 0.18 && p.thick === 3 ? 3 : 2
          const coreAlpha = p.alpha * env

          // Core pixel(s)
          g.fillStyle = `rgba(218, 208, 220, ${coreAlpha.toFixed(3)})`
          if (width === 3) {
            g.fillRect(cx, py, 2, 1)
            // Soft flanking pixel-art antialias edge
            g.fillStyle = `rgba(188, 176, 194, ${(coreAlpha * 0.48).toFixed(3)})`
            g.fillRect(cx - 1, py, 1, 1)
            g.fillRect(cx + 2, py, 1, 1)
          } else if (width === 2) {
            g.fillRect(cx, py, 1, 1)
            g.fillStyle = `rgba(194, 182, 200, ${(coreAlpha * 0.62).toFixed(3)})`
            g.fillRect(cx + 1, py, 1, 1)
          } else {
            // Subtle pixel dithering at dissipating tips
            if ((dy + Math.floor(t * 6)) % 2 === 0 || env > 0.35) {
              g.fillRect(cx, py, 1, 1)
            }
          }
        }
      }
    }

    const drawCandleDetails = (g: CanvasRenderingContext2D, t: number, dt: number) => {
      // Subtle 1px pixel flame tip sway at (296, 108)
      const sway = Math.sin(t * 7.5) > 0.35 ? 1 : Math.sin(t * 5.2) < -0.55 ? -1 : 0
      const flickerAlpha = 0.25 + 0.2 * (0.5 + 0.5 * Math.sin(t * 9.3))
      g.fillStyle = `rgba(255, 240, 185, ${flickerAlpha.toFixed(3)})`
      g.fillRect(296 + sway, 105, 1, 1)

      // Tiny warm golden pixel motes lazily floating near candle
      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i]
        s.life += dt
        s.y -= s.vy * dt
        if (s.life >= s.maxLife) {
          sparks[i] = spawnCandleSpark()
          continue
        }
        const u = s.life / s.maxLife
        const a = Math.sin(u * Math.PI) * 0.72
        const px = Math.round(s.x + Math.sin(t * 2.5 + s.phase) * 1.4)
        const py = Math.round(s.y)
        g.fillStyle = `rgba(255, 224, 148, ${a.toFixed(3)})`
        g.fillRect(px, py, 1, 1)
      }
    }

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000)
      lastTs = now
      elapsed += dt

      ctx.imageSmoothingEnabled = false
      ctx.clearRect(0, 0, GRID_W, GRID_H)

      // 1. Render rain into offscreen buffer, then mask strictly to gothic glass panes
      if (maskReady) {
        rctx.imageSmoothingEnabled = false
        rctx.globalCompositeOperation = 'source-over'
        rctx.clearRect(0, 0, GRID_W, GRID_H)

        const speedMult = rainBoostRef.current ? 1.18 : 1.0

        // Falling pixel rain streaks
        for (let i = 0; i < drops.length; i++) {
          const d = drops[i]
          d.y += d.speed * speedMult * dt
          d.x -= d.speed * speedMult * RAIN_SLOPE * dt

          // Occasional tiny pixel splash when foreground drop crosses a pane sill
          if (d.layer === 1 && Math.random() < 0.045) {
            const tipY = d.y + d.len
            const tipX = d.x - d.len * RAIN_SLOPE
            for (const sillY of paneSills) {
              if (Math.abs(tipY - sillY) < 1.5 && tipX > WIN_X1 + 2 && tipX < WIN_X2 - 2) {
                if (splashes.length < 14) {
                  splashes.push({ x: Math.round(tipX), y: sillY, life: 0, maxLife: 0.22 })
                }
              }
            }
          }

          if (d.y > WIN_Y2 + 4 || d.x < WIN_X1 - 12) {
            drops[i] = spawnRainDrop(d.layer, false)
          }
          drawPixelSteppedLine(rctx, d.x, d.y, d.len, d.layer)
        }

        // Slow glistening droplets sliding down the glass panes
        for (let i = 0; i < droplets.length; i++) {
          const dr = droplets[i]
          if (dr.pauseTimer > 0) {
            dr.pauseTimer -= dt
          } else {
            dr.y += dr.speed * dt
            if (Math.random() < 0.03) {
              dr.pauseTimer = 0.35 + Math.random() * 0.9
            }
          }
          if (dr.y > dr.maxY) {
            droplets[i] = spawnGlassDroplet()
          }
          const gx = Math.round(dr.x)
          const gy = Math.round(dr.y)
          rctx.fillStyle = 'rgba(202, 222, 244, 0.50)'
          rctx.fillRect(gx, gy, 1, 1)
          rctx.fillStyle = 'rgba(148, 176, 210, 0.28)'
          rctx.fillRect(gx, gy - 1, 1, 1)
        }

        // Tiny 2-frame splash ticks on pane sills
        for (let i = splashes.length - 1; i >= 0; i--) {
          const sp = splashes[i]
          sp.life += dt
          if (sp.life >= sp.maxLife) {
            splashes.splice(i, 1)
            continue
          }
          const spread = sp.life > sp.maxLife * 0.5 ? 2 : 1
          const a = (1 - sp.life / sp.maxLife) * 0.55
          rctx.fillStyle = `rgba(204, 224, 246, ${a.toFixed(3)})`
          rctx.fillRect(sp.x - spread, sp.y - 1, 1, 1)
          rctx.fillRect(sp.x + spread, sp.y - 1, 1, 1)
        }

        // Clip rain strictly to window glass panes so wood mullions & curtains sit cleanly in front
        rctx.globalCompositeOperation = 'destination-in'
        rctx.drawImage(maskBuf, 0, 0)
        rctx.globalCompositeOperation = 'source-over'

        ctx.drawImage(rainBuf, 0, 0)
      }

      // 2. Render pixelated rising coffee steam
      drawCoffeeSteam(ctx, elapsed)

      // 3. Render subtle pixel candle flicker & warm floating motes
      drawCandleDetails(ctx, elapsed, dt)

      rafId = window.requestAnimationFrame(step)
    }

    rafId = window.requestAnimationFrame(step)
    return () => window.cancelAnimationFrame(rafId)
  }, [])

  return (
    <canvas
      ref={canvasRef}
      width={GRID_W}
      height={GRID_H}
      className="ambient-pixel-canvas"
      aria-hidden="true"
    />
  )
}
