import { LOGO_PATH } from '../../../components/ui/Logo'
import { cn } from '../../../components/ui/cn'

/** Logo game "OSCE Simulator": lumpang & alu + kapsul (simbol farmasi) dengan emblem Syndrome + wordmark & pita. Warna dari token tema. */
export function GameLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 560 222" role="img" aria-label="OSCE Simulator — Syndrome UKAI" className={cn('w-80 font-sans select-none', className)}>
      {/* emblem farmasi: lumpang & alu + kapsul, emblem Syndrome di badan lumpang */}
      <g transform="translate(3 6)" className="fill-ink/40">
        <path d="M14 104 H156 C156 168 124 198 85 198 C46 198 14 168 14 104 Z" />
      </g>
      <g transform="rotate(-35 32 44)">
        <rect x={6} y={33} width={56} height={24} rx={12} className="fill-white stroke-brand-dark" strokeWidth={4} />
        <path d="M34 33 H50 A12 12 0 0 1 50 57 H34 Z" className="fill-brand" />
      </g>
      <rect x={96} y={10} width={24} height={112} rx={12} transform="rotate(28 108 66)" className="fill-accent stroke-brand-dark" strokeWidth={5} />
      <path d="M14 104 H156 C156 168 124 198 85 198 C46 198 14 168 14 104 Z" className="fill-brand stroke-brand-dark" strokeWidth={5} strokeLinejoin="round" />
      <rect x={6} y={92} width={158} height={20} rx={10} className="fill-accent stroke-brand-dark" strokeWidth={5} />
      <rect x={52} y={194} width={66} height={16} rx={6} className="fill-accent stroke-brand-dark" strokeWidth={5} />
      <svg x={53} y={118} width={64} height={64} viewBox="0 0 1064 1064"><path fillRule="evenodd" d={LOGO_PATH} className="fill-accent" /></svg>
      {/* wordmark OSCE: lapisan tebal ala judul game */}
      <text x={184} y={130} fontSize={122} fontWeight={800} letterSpacing={-2} className="fill-brand-dark" transform="translate(0 8)">OSCE</text>
      <text x={184} y={130} fontSize={122} fontWeight={800} letterSpacing={-2} className="fill-accent stroke-brand-dark" strokeWidth={10} strokeLinejoin="round" paintOrder="stroke">OSCE</text>
      {/* pita SIMULATOR */}
      <path d="M176 150 H556 L540 172 L556 194 H176 L192 172 Z" className="fill-brand stroke-accent" strokeWidth={4} strokeLinejoin="round" />
      <text x={366} y={184} fontSize={30} fontWeight={800} letterSpacing={12} textAnchor="middle" className="fill-white">SIMULATOR</text>
    </svg>
  )
}
