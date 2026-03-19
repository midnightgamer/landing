'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { gsap } from '@/lib/gsap'

/**
 * Acoustic wave landscape.
 *
 * 80×80 grid in the XZ plane, each particle displaced vertically (Y) by two
 * interfering plane waves. Camera sits above + in front so you look across
 * the field at a ~25° angle — waves are directly visible as rolling ridges,
 * not just size hints. Gold at crests, dark at troughs.
 *
 * Mouse moves the camera laterally for a parallax feel.
 */
export default function ParticleField() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    const W = el.clientWidth
    const H = el.clientHeight

    // ── Renderer ────────────────────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false })
    renderer.setSize(W, H)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setClearColor(0x000000, 0)
    el.appendChild(renderer.domElement)

    // ── Camera — elevated + tilted so the wave field recedes to horizon ──────
    const camera = new THREE.PerspectiveCamera(58, W / H, 0.1, 200)
    camera.position.set(0, 6, 14)
    camera.lookAt(0, 0, -4)

    const scene = new THREE.Scene()

    // ── Particle grid in XZ plane ────────────────────────────────────────────
    const COLS = 80
    const ROWS = 80
    const COUNT = COLS * ROWS       // 6 400
    const GAP   = 0.26              // world-unit spacing → 80 × 0.26 ≈ 20.8 wide

    const pos   = new Float32Array(COUNT * 3)
    const baseX = new Float32Array(COUNT)
    const baseZ = new Float32Array(COUNT)

    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r < ROWS; r++) {
        const i = c * ROWS + r
        const x = (c - COLS / 2 + 0.5) * GAP
        const z = (r - ROWS / 2 + 0.5) * GAP - 2   // shift grid toward camera
        baseX[i] = x
        baseZ[i] = z
        pos[i * 3]     = x
        pos[i * 3 + 1] = 0
        pos[i * 3 + 2] = z
      }
    }

    const colors = new Float32Array(COUNT * 3)
    const DARK  = new THREE.Color('#1a1a18')
    const WHITE = new THREE.Color('#9090880')
    const GOLD  = new THREE.Color('#C8A86B')
    const c     = new THREE.Color()

    // init to dark
    for (let i = 0; i < COUNT; i++) {
      colors[i * 3]     = DARK.r
      colors[i * 3 + 1] = DARK.g
      colors[i * 3 + 2] = DARK.b
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('color',    new THREE.BufferAttribute(colors, 3))

    // Round soft-glow sprite
    const cv  = document.createElement('canvas')
    cv.width  = cv.height = 64
    const ctx  = cv.getContext('2d')!
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
    grad.addColorStop(0,    'rgba(255,255,255,1)')
    grad.addColorStop(0.45, 'rgba(255,255,255,0.6)')
    grad.addColorStop(1,    'rgba(255,255,255,0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 64, 64)
    const sprite = new THREE.CanvasTexture(cv)

    const mat = new THREE.PointsMaterial({
      size: 0.12,
      map: sprite,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      sizeAttenuation: true,
      depthWrite: false,
      alphaTest: 0.005,
    })

    scene.add(new THREE.Points(geo, mat))

    // ── Live params ──────────────────────────────────────────────────────────
    const p = { amp: 0, speed: 0.45, mouseX: 0 }

    gsap.to(mat, { opacity: 0.9,  duration: 2.5, ease: 'power2.out', delay: 0.5 })
    gsap.to(p,   { amp: 1.0,     duration: 3.5, ease: 'power3.out', delay: 0.5 })

    const onMouseMove = (e: MouseEvent) => {
      p.mouseX = (e.clientX / window.innerWidth - 0.5) * 2
    }
    window.addEventListener('mousemove', onMouseMove)

    // ── Render loop ──────────────────────────────────────────────────────────
    let rafId: number
    const clock = new THREE.Clock()

    function tick() {
      rafId = requestAnimationFrame(tick)
      const t   = clock.getElapsedTime() * p.speed
      const A   = p.amp

      const posAttr = geo.attributes.position as THREE.BufferAttribute
      const colAttr = geo.attributes.color    as THREE.BufferAttribute

      for (let i = 0; i < COUNT; i++) {
        const x = baseX[i]
        const z = baseZ[i]

        // Two interfering plane waves → visible standing-wave ridge pattern
        const w1 = Math.sin(x * 0.7 + t * 1.3)
        const w2 = Math.sin(z * 0.55 + t * 0.9)
        const w3 = Math.cos((x - z) * 0.4 + t * 0.6) * 0.5

        const y = A * (w1 * w2 + w3)
        posAttr.setY(i, y)

        // Colour: dark → white → gold driven by height
        const norm = (y + A * 1.5) / (A * 3 + 0.001)  // 0 (trough) → 1 (crest)
        if (norm < 0.45) {
          c.lerpColors(DARK, WHITE, norm / 0.45)
        } else {
          c.lerpColors(WHITE, GOLD, (norm - 0.45) / 0.55)
        }
        colAttr.setXYZ(i, c.r, c.g, c.b)
      }

      posAttr.needsUpdate = true
      colAttr.needsUpdate = true

      // Lateral camera drift following mouse
      camera.position.x += (p.mouseX * 1.5 - camera.position.x) * 0.025
      camera.lookAt(camera.position.x * 0.3, 0, -4)

      renderer.render(scene, camera)
    }

    tick()

    // ── Resize ───────────────────────────────────────────────────────────────
    const onResize = () => {
      if (!el) return
      const w = el.clientWidth, h = el.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      geo.dispose()
      mat.dispose()
      sprite.dispose()
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement)
    }
  }, [])

  return (
    <div ref={mountRef} className="absolute inset-0 pointer-events-none" aria-hidden="true" />
  )
}
