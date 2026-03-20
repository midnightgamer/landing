'use client'

import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'

const features = [
  {
    index: '01',
    icon: '◎',
    title: 'The frequencies that were ruining your work',
    desc: 'NRC ratings above 0.90 across the critical range — bass buildup, flutter echo, high-frequency harshness. The acoustic problems you\'ve been blaming on your gear.',
  },
  {
    index: '02',
    icon: '◈',
    title: 'Looks like it belongs. Works harder than it looks.',
    desc: 'Class A fire-rated acoustic core, hand-selected fabric. Built to last in spaces people live and work in — not hidden in a corner because it looks like treatment.',
  },
  {
    index: '03',
    icon: '◇',
    title: 'Nobody notices it. Everyone notices the difference.',
    desc: "Profiles that disappear into any interior. Your guests won't ask about the panels — they'll just wonder why the room sounds so good.",
  },
]

export default function Features() {
  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      gsap.to('.features-heading', {
        y: 0, opacity: 1, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: '.features-heading', start: 'top 85%' },
      })

      gsap.to('.feature-card', {
        y: 0, opacity: 1, duration: 0.7, stagger: 0.14, ease: 'power3.out',
        scrollTrigger: { trigger: '.features-grid', start: 'top 80%' },
      })

      // Subtle parallax on the icon in each card
      gsap.utils.toArray<HTMLElement>('.feature-card').forEach((card) => {
        gsap.to(card.querySelector('.feature-icon'), {
          yPercent: -20, ease: 'none',
          scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: 2 },
        })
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
        <div className="features-heading scroll-hide mb-20">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-6 h-px bg-[#C8A86B]" />
            <span className="text-[#888880] text-[11px] tracking-[0.22em] uppercase">Why HertzOff</span>
          </div>
          <h2 className="font-serif italic text-[clamp(2.4rem,4vw,4.2rem)] text-white leading-[1.1] max-w-2xl">
            What the room<br />was missing.
          </h2>
        </div>

        {/* Cards — separated by 1px borders */}
        <div className="features-grid grid grid-cols-1 md:grid-cols-3 gap-px bg-[rgba(255,255,255,0.06)]">
          {features.map((f) => (
            <div
              key={f.index}
              className="feature-card scroll-hide bg-[#0C0C0C] p-10 group hover:bg-[#111] transition-colors duration-300"
            >
              <div className="text-[#C8A86B] text-3xl mb-9 feature-icon transition-transform duration-300 group-hover:scale-110 origin-left">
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
