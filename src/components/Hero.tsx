'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import ParticleField from '@/components/ParticleField'

// Splits text into word spans; GSAP animates the inner .word-inner spans
function SplitWords({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {text.split(' ').map((word, i, arr) => (
        <span key={i} className="inline-block overflow-hidden">
          <span className="word-inner inline-block">{word}</span>
          {i < arr.length - 1 && '\u00A0'}
        </span>
      ))}
    </span>
  )
}

export default function Hero() {
  const containerRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const words = gsap.utils.toArray<HTMLElement>('.word-inner', containerRef.current)
      const label = containerRef.current!.querySelector<HTMLElement>('.hero-label')
      const sub = containerRef.current!.querySelector<HTMLElement>('.hero-sub')
      const cta = containerRef.current!.querySelector<HTMLElement>('.hero-cta')
      const image = containerRef.current!.querySelector<HTMLElement>('.hero-image')
      const scrollInd = containerRef.current!.querySelector<HTMLElement>('.scroll-indicator')

      const tl = gsap.timeline({ delay: 0.2 })

      tl.from(label, { y: 16, opacity: 0, duration: 0.6, ease: 'power3.out' })
        .from(words, {
          y: '105%',
          opacity: 0,
          duration: 0.85,
          stagger: 0.055,
          ease: 'power3.out',
        }, '-=0.3')
        .from(sub, { y: 18, opacity: 0, duration: 0.6, ease: 'power3.out' }, '-=0.5')
        .from(cta, { y: 18, opacity: 0, duration: 0.6, ease: 'power3.out' }, '-=0.45')
        .fromTo(
          image,
          { clipPath: 'inset(0 100% 0 0)', opacity: 0 },
          { clipPath: 'inset(0 0% 0 0)', opacity: 1, duration: 1.3, ease: 'power4.inOut' },
          0.4,
        )
        .from(scrollInd, { opacity: 0, y: -8, duration: 0.5, ease: 'power2.out' }, '-=0.3')

      // Hero image parallax on scroll — smooth scrub (1.5 = natural lag)
      gsap.to(image, {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 1.5,
        },
      })

      // Badge parallaxes at a slightly different rate for depth
      const badge = containerRef.current!.querySelector<HTMLElement>('.hero-badge')
      if (badge) {
        gsap.to(badge, {
          yPercent: 22, ease: 'none',
          scrollTrigger: { trigger: containerRef.current, start: 'top top', end: 'bottom top', scrub: 2 },
        })
      }
    },
    { scope: containerRef },
  )

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen flex items-center bg-[#080808] overflow-hidden pt-24"
    >
      {/* Three.js particle field — acoustic interference pattern */}
      <ParticleField />

      {/* Warm ambient glow */}
      <div className="absolute top-1/2 right-[15%] w-[700px] h-[700px] rounded-full bg-[#C8A86B] opacity-[0.045] blur-[140px] pointer-events-none -translate-y-1/2" />

      <div className="w-full max-w-[1400px] mx-auto px-8 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-6 items-center py-16">

        {/* ── Left: Copy ── */}
        <div className="lg:col-span-6 flex flex-col justify-center">
          {/* Label */}
          <div className="hero-label flex items-center gap-3 mb-8">
            <span className="block w-6 h-px bg-[#C8A86B]" />
            <span className="text-[#888880] text-[11px] tracking-[0.22em] uppercase font-sans">
              When the room is the problem
            </span>
          </div>

          {/* Headline — typographic hierarchy */}
          <h1 className="mb-8 leading-[1.0]">
            <span className="block font-serif italic text-[#888880] text-[clamp(2rem,3.5vw,3.2rem)]">
              <SplitWords text="curb the" />
            </span>
            <span className="block font-serif italic text-white text-[clamp(3.5rem,6.5vw,7rem)]">
              <SplitWords text="SOUND," />
            </span>
            <span className="block font-serif italic text-[#888880] text-[clamp(1.8rem,3vw,2.8rem)]">
              <SplitWords text="not the" />
            </span>
            <span className="block font-serif italic text-[#C8A86B] text-[clamp(3.5rem,6.5vw,7rem)]">
              <SplitWords text="IMPACT." />
            </span>
          </h1>

          {/* Sub copy */}
          <p className="hero-sub text-[#888880] text-base lg:text-[1.05rem] leading-relaxed max-w-[420px] mb-10">
            Every hollow take. Every echo-soaked call. Every recording ruined by
            a room that doesn't know how to behave. HertzOff fixes the room —
            without touching what makes it yours.
          </p>

          {/* CTAs */}
          <div className="hero-cta flex items-center gap-6 flex-wrap">
            <a
              href="mailto:hello@hertzoff.com?subject=Quote%20Request"
              className="group inline-flex items-center gap-3 bg-white text-[#080808] text-sm font-medium px-7 py-3.5 rounded-full hover:bg-[#C8A86B] transition-all duration-300"
            >
              Request a Quote
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </a>
            <a href="#products" className="text-[#888880] text-sm hover:text-white transition-colors duration-200">
              What's killing your sound ↓
            </a>
          </div>
        </div>

        {/* ── Right: Product image ── */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end relative">
          <div className="hero-image relative w-full max-w-[560px] aspect-[3/4] rounded-2xl overflow-hidden">
            <Image
              src="/18_03_2026_AI.png"
              alt="HertzOff acoustic panel"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              priority
            />
            {/* Edge vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/50 via-transparent to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#080808]/20 via-transparent to-transparent" />
          </div>

          {/* Floating badge */}
          <div className="hero-badge absolute bottom-8 -left-4 lg:-left-8 bg-[#0F0F0F] border border-[rgba(255,255,255,0.1)] rounded-xl px-5 py-3.5 backdrop-blur-sm">
            <div className="text-[#C8A86B] text-xs tracking-widest uppercase mb-1">Studio Grade</div>
            <div className="text-white text-lg font-serif italic">Professional Series</div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="scroll-indicator absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2.5">
        <span className="text-[#888880] text-[10px] tracking-[0.25em] uppercase">Scroll</span>
        <div className="scroll-line w-px h-10 bg-gradient-to-b from-[#888880] to-transparent" />
      </div>
    </section>
  )
}
