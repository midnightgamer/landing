import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import Marquee from '@/components/Marquee'
import ProductShowcase from '@/components/ProductShowcase'
import Features from '@/components/Features'
import Audience from '@/components/Audience'
import QuoteCTA from '@/components/QuoteCTA'
import Footer from '@/components/Footer'

export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />
      <Marquee />
      <ProductShowcase />
      <Features />
      <Audience />
      <QuoteCTA />
      <Footer />
    </main>
  )
}
