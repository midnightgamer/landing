'use client'

import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'

const audiences = [
  {
    tag: 'Recording Studios',
    headline: 'Mix in a room that tells the truth.',
    body: 'Flat frequency response, controlled early reflections, zero coloration. HertzOff gives studios the acoustic foundation they need to make decisions they can trust.',
    stat: { value: 'NRC 0.95', label: 'Noise Reduction Coefficient' },
  },
  {
    tag: 'Podcasters',
    headline: 'Your voice, clean and present.',
    body: 'No more boxy rooms or echo-laden recordings. HertzOff panels absorb room noise without boxing out your sound — so your audience hears you, not the room.',
    stat: { value: '−12 dB', label: 'RT60 Reduction (typical)' },
  },
  {
    tag: 'Home Offices',
    headline: 'Focus in. Block the world out.',
    body: "Whether it's noisy calls or distracting echoes, HertzOff brings acoustic control to your workspace — discreetly, without ruining your aesthetic.",
    stat: { value: 'Class A', label: 'Fire Safety Rating' },
  },
]

export default function Audience() {
  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      gsap.to('.audience-heading', {
        y: 0, opacity: 1, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: '.audience-heading', start: 'top 85%' },
      })

      gsap.to('.audience-card', {
        y: 0, opacity: 1, duration: 0.7, stagger: 0.14, ease: 'power3.out',
        scrollTrigger: { trigger: '.audience-grid', start: 'top 80%' },
      })

      // Each card scrolls at a slightly different speed for depth
      gsap.utils.toArray<HTMLElement>('.audience-card').forEach((card, i) => {
        gsap.to(card, {
          y: -20 - i * 8, ease: 'none',
          scrollTrigger: { trigger: '.audience-grid', start: 'top bottom', end: 'bottom top', scrub: 1.5 + i * 0.3 },
        })
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      id="audience"
      ref={sectionRef}
      className="py-28 lg:py-40 px-8 lg:px-16 bg-[#080808] border-t border-[rgba(255,255,255,0.05)]"
    >
      <div className="max-w-[1400px] mx-auto">

        {/* Header */}
        <div className="audience-heading scroll-hide mb-20">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-6 h-px bg-[#C8A86B]" />
            <span className="text-[#888880] text-[11px] tracking-[0.22em] uppercase">Built for</span>
          </div>
          <h2 className="font-serif italic text-[clamp(2.4rem,4vw,4.2rem)] text-white leading-[1.1]">
            Who uses HertzOff
          </h2>
        </div>

        {/* Cards */}
        <div className="audience-grid grid grid-cols-1 md:grid-cols-3 gap-6">
          {audiences.map((a) => (
            <div
              key={a.tag}
              className="audience-card scroll-hide border border-[rgba(255,255,255,0.08)] rounded-2xl p-8 lg:p-10 hover:border-[rgba(200,168,107,0.35)] transition-colors duration-300 group flex flex-col"
            >
              {/* Tag pill */}
              <div className="inline-flex self-start text-[#C8A86B] text-[11px] tracking-[0.2em] uppercase border border-[rgba(200,168,107,0.3)] rounded-full px-3 py-1 mb-8">
                {a.tag}
              </div>

              {/* Headline */}
              <h3 className="text-white text-2xl font-serif italic leading-snug mb-4">
                {a.headline}
              </h3>

              {/* Body */}
              <p className="text-[#888880] text-sm leading-relaxed mb-auto pb-8">{a.body}</p>

              {/* Stat */}
              <div className="border-t border-[rgba(255,255,255,0.07)] pt-6">
                <div className="text-[#C8A86B] text-[2rem] font-serif italic leading-none">
                  {a.stat.value}
                </div>
                <div className="text-[#888880] text-[11px] tracking-widest uppercase mt-2">
                  {a.stat.label}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
