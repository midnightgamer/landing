'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'

const products = [
  {
    src: '/file_005.png',
    alt: 'HertzOff Studio Series panel',
    index: '01',
    title: 'Studio Series',
    desc: 'Maximum absorption for critical listening environments. Flat response, zero coloration.',
  },
  {
    src: '/file_006.png',
    alt: 'HertzOff Podcast Edition panel',
    index: '02',
    title: 'Podcast Edition',
    desc: 'Clean, present sound without cluttering your on-camera setup.',
  },
  {
    src: '/file_007.png',
    alt: 'HertzOff Home Office panel',
    index: '03',
    title: 'Home Office',
    desc: 'Crystal-clear calls and deep focus, day after day.',
  },
]

export default function ProductShowcase() {
  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      // Heading reveal (CSS scroll-hide sets opacity:0/translateY — GSAP animates TO visible)
      gsap.to('.showcase-heading', {
        y: 0, opacity: 1, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: '.showcase-heading', start: 'top 85%' },
      })

      gsap.utils.toArray<HTMLElement>('.showcase-item').forEach((item) => {
        const wrapper = item.querySelector<HTMLElement>('.showcase-img')
        const inner   = wrapper?.querySelector<HTMLElement>('img')
        const text    = item.querySelector('.showcase-text')

        // Clip-path reveal on the image container
        gsap.fromTo(
          wrapper,
          { clipPath: 'inset(0 0 100% 0)' },
          { clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'power4.inOut',
            scrollTrigger: { trigger: item, start: 'top 80%' } },
        )

        // Parallax on the inner image — moves up slower than container (depth illusion)
        if (inner) {
          gsap.set(inner, { scale: 1.18 })   // slightly oversized so movement stays in-bounds
          gsap.to(inner, {
            yPercent: -14, ease: 'none',
            scrollTrigger: { trigger: wrapper, start: 'top bottom', end: 'bottom top', scrub: 1.5 },
          })
        }

        // Text fade up
        gsap.to(text, {
          y: 0, opacity: 1, duration: 0.65, ease: 'power3.out', delay: 0.2,
          scrollTrigger: { trigger: item, start: 'top 80%' },
        })
      })
    },
    { scope: sectionRef },
  )

  return (
    <section id="products" ref={sectionRef} className="py-28 lg:py-40 px-8 lg:px-16 bg-[#080808]">
      <div className="max-w-[1400px] mx-auto">

        {/* Section header */}
        <div className="showcase-heading scroll-hide mb-16 lg:mb-24 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <h2 className="font-serif italic text-[clamp(2.4rem,4vw,4.2rem)] text-white leading-[1.1]">
            Engineered for<br />your space
          </h2>
          <p className="text-[#888880] text-base max-w-[360px] leading-relaxed">
            Every panel in the HertzOff line is designed to perform — in the studio,
            at the desk, or on camera.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {products.map((p) => (
            <div key={p.index} className="showcase-item group cursor-pointer">
              {/* Image */}
              <div className="showcase-img relative aspect-[3/4] rounded-xl overflow-hidden mb-5 bg-[#111]">
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/55 via-transparent to-transparent" />
              </div>

              {/* Text */}
              <div className="showcase-text scroll-hide">
                <span className="text-[#C8A86B] text-[11px] tracking-[0.22em] uppercase block mb-2">
                  {p.index}
                </span>
                <h3 className="text-white text-xl font-serif italic mb-2">{p.title}</h3>
                <p className="text-[#888880] text-sm leading-relaxed">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
