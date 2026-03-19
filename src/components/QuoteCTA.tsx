'use client'

import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import ParticleField from '@/components/ParticleField'

export default function QuoteCTA() {
  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      gsap.from('.cta-content', {
        y: 60,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        immediateRender: false,
        scrollTrigger: { trigger: '.cta-content', start: 'top 82%' },
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      className="relative py-36 lg:py-52 px-8 lg:px-16 bg-[#0C0C0C] border-t border-[rgba(255,255,255,0.05)] overflow-hidden"
    >
      {/* Particles */}
      <ParticleField />

      {/* Ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[500px] bg-[#C8A86B] opacity-[0.04] blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-[1400px] mx-auto">
        <div className="cta-content text-center">
          {/* Eyebrow */}
          <div className="flex items-center justify-center gap-4 mb-7">
            <span className="w-8 h-px bg-[#C8A86B]" />
            <span className="text-[#888880] text-[11px] tracking-[0.22em] uppercase">
              Get Started
            </span>
            <span className="w-8 h-px bg-[#C8A86B]" />
          </div>

          {/* Headline */}
          <h2 className="font-serif italic text-[clamp(2.8rem,5.5vw,6rem)] text-white leading-[1.08] mb-6">
            Let's build your<br />perfect acoustic space.
          </h2>

          {/* Sub */}
          <p className="text-[#888880] text-lg max-w-lg mx-auto mb-12 leading-relaxed">
            Tell us about your space and we'll put together a custom panel
            recommendation and quote — no obligation.
          </p>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="mailto:hello@hertzoff.com?subject=Quote%20Request&body=Hi%2C%20I'd%20like%20to%20request%20a%20quote%20for%20HertzOff%20acoustic%20panels."
              className="group inline-flex items-center gap-3 bg-white text-[#080808] text-sm font-medium px-9 py-4 rounded-full hover:bg-[#C8A86B] transition-all duration-300"
            >
              Request a Quote
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </a>
            <a
              href="#audience"
              className="text-[#888880] text-sm hover:text-white transition-colors duration-200"
            >
              See use cases ↑
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
