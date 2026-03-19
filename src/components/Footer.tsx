export default function Footer() {
  return (
    <footer className="py-10 px-8 lg:px-16 bg-[#080808] border-t border-[rgba(255,255,255,0.07)]">
      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4">

        <div className="flex items-center gap-5">
          <span className="font-serif italic text-lg text-white">HertzOff</span>
          <span className="w-px h-4 bg-[rgba(255,255,255,0.12)]" />
          <span className="text-[#888880] text-xs tracking-wide">
            curb the SOUND not the IMPACT
          </span>
        </div>

        <div className="flex items-center gap-8 text-[#888880] text-xs">
          <a
            href="mailto:hello@hertzoff.com"
            className="hover:text-white transition-colors duration-200"
          >
            hello@hertzoff.com
          </a>
          <span>© {new Date().getFullYear()} HertzOff. All rights reserved.</span>
        </div>
      </div>
    </footer>
  )
}
