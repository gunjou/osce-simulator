import { GameLogo } from './GameLogo'

/** Layar "putar perangkat" (HP portrait): ponsel beranimasi berputar ke landscape. Hanya tampil saat portrait. */
export function RotateHint() {
  return (
    <div className="absolute inset-0 z-[60] hidden flex-col items-center justify-center gap-6 overflow-hidden bg-[radial-gradient(circle_at_50%_40%,var(--color-brand)_0%,var(--color-brand-dark)_55%,var(--color-ink)_100%)] p-8 text-center text-white portrait:flex" role="alert">
      <GameLogo className="w-56 drop-shadow-lg" />
      <div className="relative grid size-40 place-items-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-accent/15 [animation-duration:2.4s]" aria-hidden />
        <span className="absolute inset-4 rounded-full border-2 border-dashed border-accent/40" aria-hidden />
        {/* ponsel: berputar 90° lalu kembali, dengan layar game kecil */}
        <div className="rotate-phone relative h-24 w-13 rounded-xl border-4 border-white bg-ink shadow-[0_0_24px_rgb(234_179_8/0.45)]" aria-hidden>
          <div className="absolute inset-1 rounded-md bg-linear-to-b from-brand to-brand-dark" />
          <span className="absolute top-1/2 left-1/2 size-3 -translate-1/2 rounded-sm bg-accent" />
        </div>
      </div>
      <div>
        <p className="text-xl font-extrabold tracking-wide uppercase">Putar perangkat</p>
        <p className="mt-1 text-sm text-white/70">OSCE Simulator dimainkan dalam mode <span className="font-bold text-accent">landscape</span>.</p>
      </div>
      <p className="absolute bottom-6 text-[11px] font-semibold tracking-[0.25em] text-white/40 uppercase">Matikan kunci rotasi bila layar tidak berputar</p>
    </div>
  )
}
