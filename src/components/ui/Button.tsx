import type { ButtonHTMLAttributes } from 'react'
import { cn } from './cn'

// Varian & ukuran sama dengan Button landing.
const variants = {
  primary: 'bg-accent text-white text-shadow-xs text-shadow-accent-dark/80 hover:bg-accent-hover',
  brand: 'bg-brand text-white hover:bg-brand-dark',
  secondary: 'tone-light border border-line bg-bg text-fg hover:bg-surface', // tone-light: tetap terbaca di area merah
  ghost: 'text-fg-muted hover:bg-fg/5 hover:text-fg',
}
const sizes = { sm: 'h-9 px-3.5 text-sm gap-1.5', md: 'h-11 px-5 text-sm gap-2', lg: 'h-12 px-6 text-base gap-2' }

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants; size?: keyof typeof sizes }

export function Button({ variant = 'primary', size = 'md', className, ...props }: Props) {
  return (
    <button type="button"
      className={cn('inline-flex items-center justify-center rounded-lg font-semibold whitespace-nowrap transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50', variants[variant], sizes[size], className)}
      {...props} />
  )
}
