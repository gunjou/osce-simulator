// Paket ujian contoh untuk prototipe F0 (lokal). Nanti datang dari API kasus (F1) dan CMS (F2).
import type { Scenario } from '../state/dialog.ts'
import kasusDemamAnak from './kasus-demam-anak.json' with { type: 'json' }

export type Template = 'konseling' | 'racik' | 'distribusi'
export type StationBrief = { no: number; judul: string; template: Template; tujuan: string; kompetensi: string[]; instruksi: string; scenario?: Scenario }
export type Exam = { judul: string; bacaDetik: number; stationDetik: number; stations: StationBrief[] }

export const demoExam: Exam = {
  judul: 'Paket Latihan Contoh',
  bacaDetik: 60,
  stationDetik: 600,
  stations: [
    {
      no: 1, judul: 'Swamedikasi demam pada anak', template: 'konseling',
      tujuan: 'Memberikan pelayanan swamedikasi yang tepat kepada pasien.',
      kompetensi: ['Menggali informasi pasien', 'Memilih obat yang tepat', 'Memberikan KIE'],
      instruksi: 'Seorang ibu datang ke apotek ingin membeli obat untuk anaknya yang demam. Lakukan penggalian informasi, pilih obat yang sesuai, lalu berikan informasi penggunaan obat.',
      scenario: kasusDemamAnak as Scenario,
    },
    {
      no: 2, judul: 'Skrining dan peracikan resep', template: 'racik',
      tujuan: 'Melakukan skrining resep dan menyiapkan sediaan racikan.',
      kompetensi: ['Skrining administratif & farmasetik', 'Perhitungan dosis', 'Penulisan etiket'],
      instruksi: 'Anda menerima resep racikan untuk pasien anak. Lakukan skrining resep, ambil bahan dan jumlah yang tepat, lalu tuliskan etiket.',
    },
    {
      no: 3, judul: 'Pengadaan obat psikotropika', template: 'distribusi',
      tujuan: 'Menyusun surat pesanan sesuai ketentuan.',
      kompetensi: ['Memilih jenis surat pesanan', 'Mengisi SP dengan benar', 'Mencatat kartu stok'],
      instruksi: 'Stok alprazolam di apotek menipis. Buat surat pesanan yang sesuai ke PBF dan catat penerimaan di kartu stok.',
    },
  ],
}
