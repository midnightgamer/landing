'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { gsap } from '@/lib/gsap'

/**
 * Acoustic particle field — 2400 points displaced by overlapping sine waves
 * creating a Chladni-style interference pattern. Reacts to mouse movement.
 * Placed behind hero content as a full-screen WebGL canvas.
 */
export default function ParticleField() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    const W = el.clientWidth
    const H = el.clientHeight

    // ─── Scene ──────────────────────────────────────────────────────────────
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 100)
    camera.position.set(0, 0, 6)

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false })
    renderer.setSize(W, H)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setClearColor(0x000000, 0)
    el.appendChild(renderer.domElement)

    // ─── Particles ──────────────────────────────────────────────────────────
    const COUNT = 2400
    const pos = new Float32Array(COUNT * 3)
    const base = new Float32Array(COUNT * 3)      // resting positions
    const meta = new Float32Array(COUNT * 3)       // [speed, offset, layer]
    const colors = new Float32Array(COUNT * 3)     // vertex colors

    const GOLD = new THREE.Color('#C8A86B')
    const WHITE = new THREE.Color('#E8E8E0')
    const DIM = new THREE.Color('#333330')

    for (let i = 0; i < COUNT; i++) {
      const x = (Math.random() - 0.5) * 18
      const y = (Math.random() - 0.5) * 10
      const z = (Math.random() - 0.5) * 5 - 1   // push slightly behind camera

      base[i * 3] = x
      base[i * 3 + 1] = y
      base[i * 3 + 2] = z
      pos[i * 3] = x
      pos[i * 3 + 1] = y
      pos[i * 3 + 2] = z

      meta[i * 3] = 0.3 + Math.random() * 0.8    // drift speed
      meta[i * 3 + 1] = Math.random() * Math.PI * 2  // phase offset
      meta[i * 3 + 2] = Math.random()             // layer 0–1

      // ~12% gold, ~55% white, ~33% dim
      const r = Math.random()
      const c = r < 0.12 ? GOLD : r < 0.67 ? WHITE : DIM
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const mat = new THREE.PointsMaterial({
      size: 0.028,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      sizeAttenuation: true,
      depthWrite: false,
    })

    const points = new THREE.Points(geo, mat)
    scene.add(points)

    // ─── Wave params (driven by GSAP) ────────────────────────────────────────
    const wave = {
      amp: 0,      // overall wave amplitude — animated in on mount
      freq: 1.2,   // spatial frequency
      speed: 0.4,  // time speed multiplier
      mouseX: 0,
      mouseY: 0,
    }

    // Fade in + wave rises on mount
    gsap.to(mat, { opacity: 0.85, duration: 2.5, ease: 'power2.out', delay: 0.5 })
    gsap.to(wave, { amp: 0.55, duration: 3, ease: 'power2.out', delay: 0.5 })

    // ─── Mouse parallax ──────────────────────────────────────────────────────
    function onMouseMove(e: MouseEvent) {
      wave.mouseX = (e.clientX / window.innerWidth - 0.5) * 2   // -1 → 1
      wave.mouseY = -(e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('mousemove', onMouseMove)

    // ─── Scroll: wave intensifies mid-hero then fades ────────────────────────
    const scrollHandler = () => {
      const prog = Math.min(window.scrollY / window.innerHeight, 1)
      wave.amp = 0.55 + prog * 0.6
      wave.speed = 0.4 + prog * 0.5
    }
    window.addEventListener('scroll', scrollHandler, { passive: true })

    // ─── Render loop ─────────────────────────────────────────────────────────
    let rafId: number
    const clock = new THREE.Clock()

    function animate() {
      rafId = requestAnimationFrame(animate)
      const t = clock.getElapsedTime() * wave.speed

      // Gentle camera drift following mouse
      camera.position.x += (wave.mouseX * 0.3 - camera.position.x) * 0.04
      camera.position.y += (wave.mouseY * 0.2 - camera.position.y) * 0.04

      const posAttr = geo.attributes.position as THREE.BufferAttribute

      for (let i = 0; i < COUNT; i++) {
        const bx = base[i * 3]
        const by = base[i * 3 + 1]
        const bz = base[i * 3 + 2]
        const spd = meta[i * 3]
        const off = meta[i * 3 + 1]
        const layer = meta[i * 3 + 2]

        // Two interfering wave sources — acoustic Chladni pattern
        const wave1 = Math.sin(bx * wave.freq + t * spd + off)
        const wave2 = Math.cos(by * wave.freq * 0.8 + t * spd * 0.7 + off * 1.3)
        const wave3 = Math.sin((bx + by) * 0.5 * wave.freq + t * 0.3)

        const displacement = (wave1 + wave2 * 0.6 + wave3 * 0.4) * wave.amp * (0.5 + layer * 0.5)

        posAttr.setXYZ(
          i,
          bx + displacement * 0.25,
          by + displacement * 0.6,
          bz + Math.sin(t * 0.15 + off) * 0.12,
        )
      }

      posAttr.needsUpdate = true
      points.rotation.z = Math.sin(t * 0.05) * 0.015

      renderer.render(scene, camera)
    }

    animate()

    // ─── Resize ──────────────────────────────────────────────────────────────
    function onResize() {
      if (!el) return
      const w = el.clientWidth
      const h = el.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    // ─── Cleanup ─────────────────────────────────────────────────────────────
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('scroll', scrollHandler)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      geo.dispose()
      mat.dispose()
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement)
    }
  }, [])

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 pointer-events-none"
      aria-hidden="true"
    />
  )
}
