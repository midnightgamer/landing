'use client'

import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'

export default function Navbar() {
  const navRef = useRef<HTMLElement>(null)
  let lastY = 0

  useGSAP(() => {
    // Background appears after 80px scroll
    ScrollTrigger.create({
      start: 80,
      onEnter: () =>
        gsap.to(navRef.current, {
          backgroundColor: 'rgba(8,8,8,0.9)',
          backdropFilter: 'blur(20px)',
          borderBottomColor: 'rgba(255,255,255,0.07)',
          duration: 0.3,
        }),
      onLeaveBack: () =>
        gsap.to(navRef.current, {
          backgroundColor: 'transparent',
          borderBottomColor: 'transparent',
          duration: 0.3,
        }),
    })

    // Hide on scroll down, show on scroll up
    ScrollTrigger.create({
      onUpdate: (self) => {
        const y = self.scroll()
        if (y > lastY && y > 120) {
          gsap.to(navRef.current, { yPercent: -110, duration: 0.4, ease: 'power2.inOut' })
        } else {
          gsap.to(navRef.current, { yPercent: 0, duration: 0.35, ease: 'power2.out' })
        }
        lastY = y
      },
    })
  }, [])

  return (
    <nav
      ref={navRef}
      className="fixed top-0 left-0 right-0 z-50 px-8 lg:px-16 py-5 flex items-center justify-between border-b border-transparent"
    >
      <a href="/" className="font-serif italic text-xl text-white tracking-tight">
        HertzOff
      </a>

      <div className="hidden md:flex items-center gap-10 text-sm text-[#888880]">
        <a href="#products" className="hover:text-white transition-colors duration-200">
          Products
        </a>
        <a href="#features" className="hover:text-white transition-colors duration-200">
          Why HertzOff
        </a>
        <a href="#audience" className="hover:text-white transition-colors duration-200">
          Use Cases
        </a>
      </div>

      <a
        href="mailto:hello@hertzoff.com?subject=Quote%20Request"
        className="text-sm px-5 py-2.5 border border-[rgba(255,255,255,0.18)] text-white rounded-full hover:bg-white hover:text-[#080808] transition-all duration-300"
      >
        Request a Quote
      </a>
    </nav>
  )
}
