import { Coins } from 'lucide-react'
import { cn } from '../../../components/ui/cn'
import { useWallet } from '../state/shopApi'

/** Saldo coin (demo). */
export function CoinBadge({ className }: { className?: string }) {
  const saldo = useWallet((w) => w.saldo)
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-sm font-extrabold text-ink tabular-nums shadow', className)} aria-label={`Saldo ${saldo} coin`}>
      <Coins className="size-4" aria-hidden />{saldo.toLocaleString('id-ID')}
    </span>
  )
}
