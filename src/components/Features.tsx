'use client'

import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'

const features = [
  {
    index: '01',
    icon: '◎',
    title: 'Precision Sound Absorption',
    desc: 'Engineered NRC ratings above 0.90 across the critical frequency range — eliminating bass buildup, flutter echo, and high-frequency harshness.',
  },
  {
    index: '02',
    icon: '◈',
    title: 'Premium Materials',
    desc: "Class A fire-rated acoustic core wrapped in hand-selected fabric. Built to last and crafted to impress — whether or not anyone knows what they're looking at.",
  },
  {
    index: '03',
    icon: '◇',
    title: 'Invisible in the Room',
    desc: 'Sleek profiles that disappear into any interior. HertzOff panels don\'t broadcast "acoustic treatment" — they just make every room perform.',
  },
]

export default function Features() {
  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      gsap.from('.features-heading', {
        y: 44,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        immediateRender: false,
        scrollTrigger: { trigger: '.features-heading', start: 'top 85%' },
      })

      gsap.from('.feature-card', {
        y: 50,
        opacity: 0,
        duration: 0.7,
        stagger: 0.14,
        ease: 'power3.out',
        immediateRender: false,
        scrollTrigger: { trigger: '.features-grid', start: 'top 80%' },
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      id="features"
      ref={sectionRef}
      className="py-28 lg:py-40 px-8 lg:px-16 bg-[#0C0C0C] border-t border-[rgba(255,255,255,0.05)]"
    >
      <div className="max-w-[1400px] mx-auto">

        {/* Header */}
        <div className="features-heading mb-20">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-6 h-px bg-[#C8A86B]" />
            <span className="text-[#888880] text-[11px] tracking-[0.22em] uppercase">Why HertzOff</span>
          </div>
          <h2 className="font-serif italic text-[clamp(2.4rem,4vw,4.2rem)] text-white leading-[1.1] max-w-2xl">
            Everything you need.<br />Nothing you don't.
          </h2>
        </div>

        {/* Cards — separated by 1px borders */}
        <div className="features-grid grid grid-cols-1 md:grid-cols-3 gap-px bg-[rgba(255,255,255,0.06)]">
          {features.map((f) => (
            <div
              key={f.index}
              className="feature-card bg-[#0C0C0C] p-10 group hover:bg-[#111] transition-colors duration-300"
            >
              <div className="text-[#C8A86B] text-3xl mb-9 transition-transform duration-300 group-hover:scale-110 origin-left">
                {f.icon}
              </div>
              <span className="text-[#888880] text-[11px] tracking-[0.22em] uppercase block mb-3">
                {f.index}
              </span>
              <h3 className="text-white text-xl font-medium leading-snug mb-4">{f.title}</h3>
              <p className="text-[#888880] text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
