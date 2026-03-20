const ITEMS = [
  'DEAD ROOMS ONLY',
  'STUDIO GRADE',
  'NO MORE FLUTTER',
  'YOUR VOICE, CLEAN',
  'HERTZOFF',
  'SILENCE THE ROOM',
  'CLASS A RATED',
  'BUILT TO DISAPPEAR',
]

const repeated = [...ITEMS, ...ITEMS]

export default function Marquee() {
  return (
    <div className="border-y border-[rgba(255,255,255,0.07)] py-4 overflow-hidden bg-[#080808]">
      <div className="marquee-track flex gap-0 whitespace-nowrap">
        {repeated.map((item, i) => (
          <span
            key={i}
            className="inline-flex items-center text-[11px] tracking-[0.25em] text-[#888880] uppercase"
          >
            {item}
            <span className="mx-8 text-[#C8A86B]">·</span>
          </span>
        ))}
      </div>
    </div>
  )
}
