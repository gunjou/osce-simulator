// Warna dunia 3D, diturunkan dari token desain (src/index.css). three.js tak membaca CSS var, jadi disalin di sini.
export const PALETTE = {
  brand: '#a11d1d',
  brandDark: '#531d1d',
  accent: '#eab308',
  wall: '#f7f6f5', // surface
  wainscot: '#f9dede', // brand-100: panel bawah dinding
  baseboard: '#531d1d', // brand-dark: plint
  ceiling: '#fbfaf9',
  lamp: '#fffbeb',
  floor: '#e9e6e3', // line
  trim: '#736b68', // fg-subtle: kusen
  door: '#531d1d', // brand-dark
  counter: '#a11d1d',
  shelf: '#a16207', // accent-dark
  stock: '#f9dede', // brand-100: kotak obat di rak
  steel: '#9ca3af', // alat logam: timbangan, mesin, kaki meja
  white: '#ffffff', // kulkas, kertas, dispenser
  glass: '#bfdbfe', // alat gelas
  bench: '#e7e5e4', // permukaan meja kerja/lab
  // tint lantai per template (lembut, tetap netral hangat)
  roomKonseling: '#fdf3f3', // brand-50
  roomRacik: '#fefbe8', // accent-50
  roomDistribusi: '#f0fdf4', // success-50
  roomPembuatan: '#eff6ff', // blue-50
  roomIstirahat: '#f7f6f5', // surface
} as const
