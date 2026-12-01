import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { tapProps } from './tap'
import { cn } from '../../../components/ui/cn'

// Kit tampilan in-game: panel gelap tembus pandang + tombol keycap, satu gaya untuk semua HUD & dialog.
export const panel = 'tone-brand-dark bg-ink/75! backdrop-blur-md border border-white/10 rounded-xl shadow-[0_16px_40px_-16px_rgb(0_0_0/0.6)] text-white'

/** Keycap 3D kecil. */
export function Key({ k, accent, className }: { k: string; accent?: boolean; className?: string }) {
  return (
    <kbd className={cn('inline-grid h-6 min-w-6 place-items-center rounded-md border border-b-[3px] px-1.5 font-sans text-[11px] leading-none font-extrabold',
      accent ? 'border-accent-dark bg-accent text-white text-shadow-xs text-shadow-accent-dark/80' : 'border-white/25 border-b-black/50 bg-white/15 text-white', className)}>{k}</kbd>
  )
}

/** Tombol HUD/dialog bergaya game; `hotkey` ditampilkan sebagai keycap. */
export function GameButton({ hotkey, primary, children, className, onClick, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { hotkey?: string; primary?: boolean; children: ReactNode }) {
  return (
    <button type="button" {...p} {...tapProps(onClick)} className={cn('flex h-10 items-center gap-2 rounded-lg border px-3 text-sm font-bold tracking-wide uppercase outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent',
      primary ? 'border-accent bg-accent text-white text-shadow-xs text-shadow-accent-dark/80 hover:bg-accent-hover' : 'border-white/15 bg-ink/70 text-white backdrop-blur-md hover:border-accent hover:text-accent', className)}>
      {children}{hotkey && <Key k={hotkey} className={primary ? 'border-white/40 bg-white/20 text-white' : ''} />}
    </button>
  )
}

/** Dialog in-game: judul dengan garis emas, isi, dan baris tombol. */
export function GameDialog({ id, kicker, title, children, actions, role = 'dialog' }: { id: string; kicker?: string; title: string; children?: ReactNode; actions: ReactNode; role?: 'dialog' | 'alertdialog' }) {
  return (
    <div className="absolute inset-0 z-50 flex overflow-auto bg-ink/55 p-4 backdrop-blur-[2px] short:p-2" role={role} aria-modal="true" aria-labelledby={id}>
      <div className={cn(panel, 'relative m-auto w-full max-w-lg')}>
        <div className="h-1 bg-linear-to-r from-accent via-accent/60 to-transparent" />
        <div className="px-6 pt-5">
          {kicker && <p className="text-[11px] font-bold tracking-[0.25em] text-accent uppercase">{kicker}</p>}
          <h2 id={id} className="mt-1 text-2xl font-extrabold tracking-tight">{title}</h2>
        </div>
        {children && <div className="px-6 pt-3 text-sm text-white/75">{children}</div>}
        <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-white/10 bg-black/20 px-6 py-4">{actions}</div>
      </div>
    </div>
  )
}
