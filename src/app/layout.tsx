import type { Metadata } from 'next'
import { Inter, Instrument_Serif } from 'next/font/google'
import SmoothScroll from '@/components/SmoothScroll'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-instrument',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'HertzOff — Professional Acoustic Panels',
  description:
    'Curb the sound, not the impact. Premium acoustic panels engineered for recording studios, podcasters, and home offices.',
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${instrumentSerif.variable}`}>
      <body>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  )
}

