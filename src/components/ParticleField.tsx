'use client'

import { useEffect, useRef } from 'react'

/**
 * Acoustic Wave Visualization
 *
 * Expanding circular wavefronts travel from a source on the left.
 * They hit an absorption panel at the center:
 *   – 80 % absorbed  → panel glows on impact
 *   – 20 % transmitted → smaller, dimmer arcs continue from the panel rightward
 *
 * Three spawn streams at different intervals simulate "multiple wavelengths".
 */

interface Wave {
  id: number
  radius: number
  speed: number        // px / s at current canvas width
  baseOpacity: number
  width: number        // stroke lineWidth
  hue: number          // left-side color (blue range)
  panelHit: boolean    // have we spawned the right-side arc yet?
}

interface Flash {
  t: number            // timestamp of impact (ms)
  opacity: number      // starting opacity
}

let _nextId = 0

export default function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!

    let animId: number
    const waves: Wave[] = []
    const flashes: Flash[] = []

    // Three spawn streams: fast / medium / slow  →  sense of multiple wavelengths
    const STREAMS = [
      { interval: 850,  speedMul: 1.00 },
      { interval: 1500, speedMul: 0.72 },
      { interval: 2400, speedMul: 0.52 },
    ]
    const lastSpawn = STREAMS.map(() => -9999)
    let prevTime = 0

    /* ── resize ── */
    function resize() {
      const dpr = window.devicePixelRatio || 1
      const rect = canvas.getBoundingClientRect()
      canvas.width  = rect.width  * dpr
      canvas.height = rect.height * dpr
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    /* ── spawn ── */
    function spawn(speedMul: number) {
      waves.push({
        id: _nextId++,
        radius: 0,
        speed: canvas.offsetWidth * (0.11 + Math.random() * 0.03) * speedMul,
        baseOpacity: 0.42 + Math.random() * 0.28,
        width: 0.8 + Math.random() * 0.9,
        hue: 195 + Math.random() * 25,
        panelHit: false,
      })
    }

    /* ── main loop ── */
    function draw(now: number) {
      if (!prevTime) prevTime = now
      const dt = Math.min((now - prevTime) / 1000, 0.05)
      prevTime = now

      const dpr  = window.devicePixelRatio || 1
      const W    = canvas.width  / dpr
      const H    = canvas.height / dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)

      /* geometry */
      const srcX   = W * 0.04    // sound source — left edge
      const srcY   = H * 0.50
      const panelX = W * 0.50    // absorption panel — center
      const dist   = panelX - srcX

      /* spawn waves */
      STREAMS.forEach(({ interval, speedMul }, i) => {
        if (now - lastSpawn[i] > interval) {
          spawn(speedMul)
          lastSpawn[i] = now
        }
      })

      /* ── panel glow (base) ── */
      let panelAlpha = 0.20
      // boost alpha for active flashes
      flashes.forEach((f, fi) => {
        const age = (now - f.t) / 400          // fade over 400 ms
        if (age > 1) { flashes.splice(fi, 1); return }
        panelAlpha = Math.max(panelAlpha, f.opacity * (1 - age))
      })

      const pg = ctx.createLinearGradient(0, 0, 0, H)
      pg.addColorStop(0,   `rgba(200,168,107,0)`)
      pg.addColorStop(0.15,`rgba(200,168,107,${panelAlpha * 0.4})`)
      pg.addColorStop(0.5, `rgba(200,168,107,${panelAlpha})`)
      pg.addColorStop(0.85,`rgba(200,168,107,${panelAlpha * 0.4})`)
      pg.addColorStop(1,   `rgba(200,168,107,0)`)

      ctx.save()
      ctx.strokeStyle = pg
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(panelX, H * 0.04)
      ctx.lineTo(panelX, H * 0.96)
      ctx.stroke()
      ctx.restore()

      /* ── waves ── */
      const maxR = dist + H * 1.1

      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i]
        w.radius += w.speed * dt

        if (w.radius > maxR) { waves.splice(i, 1); continue }

        const r = w.radius
        // opacity fades as wave expands (energy spreads over longer wavefront)
        const leftFade  = Math.max(0, 1 - r / (dist + H * 0.55))
        const leftAlpha = w.baseOpacity * leftFade

        /* ── LEFT arc — blue/white, clipped to x < panelX ── */
        ctx.save()
        ctx.beginPath()
        ctx.rect(0, 0, panelX - 0.5, H)
        ctx.clip()

        ctx.strokeStyle = `hsla(${w.hue}, 72%, 74%, ${leftAlpha})`
        ctx.lineWidth   = w.width
        ctx.beginPath()
        ctx.arc(srcX, srcY, r, 0, Math.PI * 2)
        ctx.stroke()
        ctx.restore()

        /* ── RIGHT arc — 20 % transmitted, clipped to x > panelX ── */
        if (r > dist) {
          // Record panel impact on first crossing
          if (!w.panelHit) {
            w.panelHit = true
            flashes.push({ t: now, opacity: w.baseOpacity * 0.75 })
          }

          const rightR    = r - dist
          const rightFade = Math.max(0, 1 - rightR / (H * 0.85))
          const rightAlpha = w.baseOpacity * 0.18 * rightFade  // 20 % through

          ctx.save()
          ctx.beginPath()
          ctx.rect(panelX + 0.5, 0, W - panelX, H)
          ctx.clip()

          ctx.strokeStyle = `hsla(38, 60%, 62%, ${rightAlpha})`
          ctx.lineWidth   = w.width * 0.65
          ctx.beginPath()
          // Arc emanates FROM the panel (physically: panel becomes secondary source)
          ctx.arc(panelX, srcY, rightR, 0, Math.PI * 2)
          ctx.stroke()
          ctx.restore()
        }
      }

      animId = requestAnimationFrame(draw)
    }

    animId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(animId)
      ro.disconnect()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ opacity: 0.55 }}
    />
  )
}
