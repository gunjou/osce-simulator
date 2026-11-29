import { LOGO_PATH } from '../../../components/ui/Logo'
import { cn } from '../../../components/ui/cn'

/** Logo game "OSCE Simulator": perisai merah-emas berisi emblem Syndrome + wordmark & pita. Warna dari token tema. */
export function GameLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 560 222" role="img" aria-label="OSCE Simulator — Syndrome UKAI" className={cn('w-80 font-sans select-none', className)}>
      {/* perisai: bayangan, isi merah, bingkai emas, emblem */}
      <path d="M85 14 L162 40 V112 C162 162 128 194 85 214 C42 194 8 162 8 112 V40 Z" className="fill-ink/40" transform="translate(3 6)" />
      <path d="M85 14 L162 40 V112 C162 162 128 194 85 214 C42 194 8 162 8 112 V40 Z" className="fill-brand stroke-accent" strokeWidth={8} strokeLinejoin="round" />
      <path d="M85 30 L148 51 V112 C148 152 121 178 85 196 C49 178 22 152 22 112 V51 Z" className="fill-none stroke-brand-dark" strokeWidth={3} />
      <svg x={33} y={52} width={104} height={104} viewBox="0 0 1064 1064"><path fillRule="evenodd" d={LOGO_PATH} className="fill-accent" /></svg>
      {/* wordmark OSCE: lapisan tebal ala judul game */}
      <text x={184} y={130} fontSize={122} fontWeight={800} letterSpacing={-2} className="fill-brand-dark" transform="translate(0 8)">OSCE</text>
      <text x={184} y={130} fontSize={122} fontWeight={800} letterSpacing={-2} className="fill-accent stroke-brand-dark" strokeWidth={10} strokeLinejoin="round" paintOrder="stroke">OSCE</text>
      {/* pita SIMULATOR */}
      <path d="M176 150 H556 L540 172 L556 194 H176 L192 172 Z" className="fill-brand stroke-accent" strokeWidth={4} strokeLinejoin="round" />
      <text x={366} y={184} fontSize={30} fontWeight={800} letterSpacing={12} textAnchor="middle" className="fill-white">SIMULATOR</text>
    </svg>
  )
}
