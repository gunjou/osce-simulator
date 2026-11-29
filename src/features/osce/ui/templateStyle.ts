// Warna & nama per template (selaras etiket pintu di world/Props.tsx)
export const KIND = {
  konseling: { nama: 'Konseling', bg: 'bg-brand', text: 'text-brand', ring: 'border-brand' },
  racik: { nama: 'Racik', bg: 'bg-accent-dark', text: 'text-accent-dark', ring: 'border-accent-dark' },
  distribusi: { nama: 'Distribusi', bg: 'bg-green-700', text: 'text-green-700', ring: 'border-green-700' },
  pembuatan: { nama: 'Pembuatan', bg: 'bg-blue-700', text: 'text-blue-700', ring: 'border-blue-700' },
  istirahat: { nama: 'Istirahat', bg: 'bg-fg-subtle', text: 'text-fg-subtle', ring: 'border-fg-subtle' },
} as const
export const label = 'text-[10px] font-extrabold tracking-[0.22em] uppercase'
