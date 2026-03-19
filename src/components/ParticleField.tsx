'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { gsap } from '@/lib/gsap'

/**
 * "Sound Absorption" — product-narrative particle system.
 *
 * Three sound sources on the left fire concentric ring-waves of particles.
 * A thin absorption panel sits at PANEL_X. Particles that cross it
 * rapidly decelerate, shift warm-white → gold, and vanish.
 *
 * LEFT  = chaotic noise rings (raw sound)
 * PANEL = the HertzOff surface (thin glowing line)
 * RIGHT = silence (product image sits here, clean)
 *
 * Additive blending: overlapping rings glow brighter naturally.
 */
export default function ParticleField() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    const W = el.clientWidth
    const H = el.clientHeight

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false })
    renderer.setSize(W, H)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setClearColor(0x000000, 0)
    el.appendChild(renderer.domElement)

    const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 100)
    camera.position.set(0, 0, 8)
    const scene = new THREE.Scene()

    // World extents at z = 0
    const halfH = 8 * Math.tan((60 / 2) * (Math.PI / 180))
    const halfW = halfH * (W / H)

    const PANEL_X = halfW * 0.1

    const SOURCES = [
      { x: -halfW * 0.72, y:  halfH * 0.52, nextPulse: 0.0 },
      { x: -halfW * 0.85, y:  0,             nextPulse: 0.9 },
      { x: -halfW * 0.68, y: -halfH * 0.58, nextPulse: 1.8 },
    ]
    const PULSE_INTERVAL = 2.8    // slower — rings breathe, not strobe
    const RING_PARTICLES  = 28    // sparser rings
    const PARTICLE_SPEED  = 2.0   // gentle drift

    const MAX    = 900
    const pX     = new Float32Array(MAX)
    const pY     = new Float32Array(MAX)
    const pVX    = new Float32Array(MAX)
    const pVY    = new Float32Array(MAX)
    const pLife  = new Float32Array(MAX)
    const pState = new Uint8Array(MAX)   // 0=dead 1=travelling 2=absorbing

    function findSlot(): number {
      for (let i = 0; i < MAX; i++) if (pState[i] === 0) return i
      return -1
    }

    function emitRing(sx: number, sy: number) {
      for (let k = 0; k < RING_PARTICLES; k++) {
        const slot = findSlot()
        if (slot < 0) return
        const angle = (k / RING_PARTICLES) * Math.PI * 2
        pX[slot] = sx; pY[slot] = sy
        pVX[slot] = Math.cos(angle) * PARTICLE_SPEED
        pVY[slot] = Math.sin(angle) * PARTICLE_SPEED
        pLife[slot] = 1.0
        pState[slot] = 1
      }
    }

    const gPos = new Float32Array(MAX * 3)
    const gCol = new Float32Array(MAX * 3)
    for (let i = 0; i < MAX; i++) gPos[i * 3 + 1] = 9999

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(gPos, 3))
    geo.setAttribute('color',    new THREE.BufferAttribute(gCol, 3))

    // Soft glow sprite
    const cv = document.createElement('canvas')
    cv.width = cv.height = 64
    const ctx = cv.getContext('2d')!
    const gr  = ctx.createRadialGradient(32, 32, 0, 32, 32, 30)
    gr.addColorStop(0,   'rgba(255,255,255,1)')
    gr.addColorStop(0.4, 'rgba(255,255,255,0.5)')
    gr.addColorStop(1,   'rgba(255,255,255,0)')
    ctx.fillStyle = gr
    ctx.fillRect(0, 0, 64, 64)
    const sprite = new THREE.CanvasTexture(cv)

    const mat = new THREE.PointsMaterial({
      size: 0.055, map: sprite, vertexColors: true,
      transparent: true, opacity: 1, sizeAttenuation: true,
      depthWrite: false, blending: THREE.AdditiveBlending,
    })
    scene.add(new THREE.Points(geo, mat))

    // Source glow dots
    const srcPos = new Float32Array(SOURCES.length * 3)
    const srcCol = new Float32Array(SOURCES.length * 3)
    SOURCES.forEach(({ x, y }, i) => {
      srcPos[i * 3] = x; srcPos[i * 3 + 1] = y
      srcCol[i * 3] = 1.0; srcCol[i * 3 + 1] = 0.88; srcCol[i * 3 + 2] = 0.55
    })
    const srcGeo = new THREE.BufferGeometry()
    srcGeo.setAttribute('position', new THREE.BufferAttribute(srcPos, 3))
    srcGeo.setAttribute('color',    new THREE.BufferAttribute(srcCol, 3))
    const srcMat = new THREE.PointsMaterial({
      size: 0.18, map: sprite, vertexColors: true,
      transparent: true, opacity: 0, sizeAttenuation: true,
      depthWrite: false, blending: THREE.AdditiveBlending,
    })
    scene.add(new THREE.Points(srcGeo, srcMat))

    // Absorption panel — thin glowing vertical line
    const panelGeo = new THREE.PlaneGeometry(0.04, halfH * 2.2)
    const panelMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#C8A86B'), transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    })
    const panelMesh = new THREE.Mesh(panelGeo, panelMat)
    panelMesh.position.set(PANEL_X, 0, 0)
    scene.add(panelMesh)

    gsap.to(srcMat,   { opacity: 0.35, duration: 2.5, ease: 'power2.out', delay: 0.6 })
    gsap.to(panelMat, { opacity: 0.12, duration: 3.0, ease: 'power2.out', delay: 1.2 })

    const C_NOISE = new THREE.Color('#908C84')   // muted warm gray — understated
    const C_ABS   = new THREE.Color('#A88A50')   // dimmer gold on absorption
    const C_DEAD  = new THREE.Color(0, 0, 0)
    const c       = new THREE.Color()

    let rafId: number
    let prevTime = performance.now()

    function tick() {
      rafId = requestAnimationFrame(tick)
      const now = performance.now()
      const dt  = Math.min((now - prevTime) / 1000, 0.05)
      prevTime  = now
      const t   = now / 1000

      SOURCES.forEach((src) => {
        if (t >= src.nextPulse) {
          emitRing(src.x, src.y)
          src.nextPulse = t + PULSE_INTERVAL
        }
      })

      const posAttr = geo.attributes.position as THREE.BufferAttribute
      const colAttr = geo.attributes.color    as THREE.BufferAttribute

      for (let i = 0; i < MAX; i++) {
        if (pState[i] === 0) continue

        if (pState[i] === 1) {
          pX[i] += pVX[i] * dt
          pY[i] += pVY[i] * dt

          if (pX[i] < -halfW - 0.5 || pX[i] > halfW + 0.5 ||
              pY[i] < -halfH - 0.5 || pY[i] > halfH + 0.5) {
            pState[i] = 0; posAttr.setXYZ(i, 0, 9999, 0); colAttr.setXYZ(i, 0, 0, 0)
            continue
          }
          if (pX[i] >= PANEL_X) { pState[i] = 2 }

          posAttr.setXYZ(i, pX[i], pY[i], 0)
          colAttr.setXYZ(i, C_NOISE.r, C_NOISE.g, C_NOISE.b)

        } else {
          const velDecay = Math.pow(0.04, dt)
          pVX[i] *= velDecay; pVY[i] *= velDecay
          pX[i]  += pVX[i] * dt; pY[i] += pVY[i] * dt
          pLife[i] -= dt * 2.2

          if (pLife[i] <= 0) {
            pState[i] = 0; posAttr.setXYZ(i, 0, 9999, 0); colAttr.setXYZ(i, 0, 0, 0)
            continue
          }
          posAttr.setXYZ(i, pX[i], pY[i], 0)
          c.lerpColors(C_DEAD, C_ABS, pLife[i])
          colAttr.setXYZ(i, c.r, c.g, c.b)
        }
      }

      posAttr.needsUpdate = true
      colAttr.needsUpdate = true
      panelMat.opacity = 0.08 + Math.sin(t * 1.8) * 0.04
      renderer.render(scene, camera)
    }

    tick()

    const onResize = () => {
      if (!el) return
      const w = el.clientWidth, h = el.clientHeight
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      renderer.dispose(); geo.dispose(); mat.dispose(); sprite.dispose()
      srcGeo.dispose(); srcMat.dispose(); panelGeo.dispose(); panelMat.dispose()
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement)
    }
  }, [])

  return <div ref={mountRef} className="absolute inset-0 pointer-events-none" aria-hidden="true" />
}
