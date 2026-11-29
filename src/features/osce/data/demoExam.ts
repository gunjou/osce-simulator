// Paket ujian contoh untuk prototipe F0 (lokal). Nanti datang dari API kasus (F1) dan CMS (F2).
// Komposisi Blueprint UKAI-OSCE 2017: 9 station soal (3 pembuatan, 2 distribusi, 4 pelayanan) + 1 istirahat,
// urut per kelompok blueprint; istirahat di tengah sirkuit.
import type { Scenario } from '../state/dialog.ts'
import kasusDemamAnak from './kasus-demam-anak.json' with { type: 'json' }
import kasusBatukKaptopril from './kasus-batuk-kaptopril.json' with { type: 'json' }
import kasusFormula from './kasus-pembuatan-formula-tablet.json' with { type: 'json' }
import kasusProduksi from './kasus-pembuatan-produksi-cpob.json' with { type: 'json' }
import kasusQc from './kasus-pembuatan-qc-batch.json' with { type: 'json' }
import kasusSp from './kasus-distribusi-sp-psikotropika.json' with { type: 'json' }
import kasusSimpan from './kasus-distribusi-simpan-musnah.json' with { type: 'json' }
import kasusDrp from './kasus-racik-skrining-drp.json' with { type: 'json' }
import kasusPuyer from './kasus-racik-puyer-anak.json' with { type: 'json' }

// pembuatan = menu aksi di meja lab (simulasi industri 3D tetap F4); istirahat = hanya timer jeda
export type Template = 'konseling' | 'racik' | 'distribusi' | 'pembuatan' | 'istirahat'
export type StationBrief = { no: number; judul: string; template: Template; tujuan: string; kompetensi: string[]; instruksi: string; scenario?: Scenario }
export type Exam = { judul: string; bacaDetik: number; stationDetik: number; jedaDetik: number; stations: StationBrief[] }

export const demoExam: Exam = {
  judul: 'Paket Latihan Contoh',
  bacaDetik: 60,
  stationDetik: 600,
  jedaDetik: 60,
  stations: [
    {
      no: 1, judul: 'Perancangan formula tablet', template: 'pembuatan',
      tujuan: 'Merancang formula sediaan tablet yang memenuhi persyaratan.',
      kompetensi: ['Memilih eksipien', 'Menghitung komposisi formula', 'Memilih metode pembuatan'],
      instruksi: 'Anda diminta merancang formula tablet parasetamol 500 mg. Tentukan eksipien beserta fungsinya, hitung komposisi untuk satu batch, dan pilih metode pembuatan yang sesuai.',
      scenario: kasusFormula as Scenario,
    },
    {
      no: 2, judul: 'Proses produksi sesuai CPOB', template: 'pembuatan',
      tujuan: 'Melaksanakan proses produksi sesuai Cara Pembuatan Obat yang Baik.',
      kompetensi: ['Membaca catatan pengolahan batch', 'Penimbangan & pencampuran', 'Dokumentasi produksi'],
      instruksi: 'Anda bertugas di bagian produksi. Periksa catatan pengolahan batch, tentukan langkah proses yang benar, dan lengkapi dokumentasinya.',
      scenario: kasusProduksi as Scenario,
    },
    {
      no: 3, judul: 'Pengawasan mutu (QC/QA)', template: 'pembuatan',
      tujuan: 'Mengevaluasi mutu produk berdasarkan hasil pengujian.',
      kompetensi: ['Membaca hasil uji IPC', 'Membandingkan dengan spesifikasi', 'Memutuskan pelulusan batch'],
      instruksi: 'Diberikan hasil uji keseragaman bobot, kekerasan, waktu hancur, dan friabilitas sebuah batch tablet. Bandingkan dengan spesifikasi lalu putuskan apakah batch diluluskan.',
      scenario: kasusQc as Scenario,
    },
    {
      no: 4, judul: 'Pengadaan obat psikotropika', template: 'distribusi',
      tujuan: 'Menyusun surat pesanan sesuai ketentuan.',
      kompetensi: ['Memilih jenis surat pesanan', 'Mengisi SP dengan benar', 'Mencatat kartu stok'],
      instruksi: 'Stok alprazolam di apotek menipis. Buat surat pesanan yang sesuai ke PBF dan catat penerimaan di kartu stok.',
      scenario: kasusSp as Scenario,
    },
    {
      no: 5, judul: 'Penyimpanan & pemusnahan obat', template: 'distribusi',
      tujuan: 'Mengelola penyimpanan dan pemusnahan sediaan farmasi sesuai ketentuan.',
      kompetensi: ['Penyimpanan sesuai suhu & FEFO', 'Identifikasi obat kedaluwarsa', 'Berita acara pemusnahan'],
      instruksi: 'Saat stock opname ditemukan beberapa obat kedaluwarsa dan obat yang disimpan tidak sesuai suhu. Atur penyimpanan yang benar dan siapkan berita acara pemusnahan.',
      scenario: kasusSimpan as Scenario,
    },
    {
      no: 6, judul: 'Station istirahat', template: 'istirahat',
      tujuan: 'Beristirahat sebelum melanjutkan ke station berikutnya.',
      kompetensi: [],
      instruksi: 'Tidak ada tugas di station ini. Silakan duduk dan beristirahat sampai bel berbunyi.',
    },
    {
      no: 7, judul: 'Swamedikasi demam pada anak', template: 'konseling',
      tujuan: 'Memberikan pelayanan swamedikasi yang tepat kepada pasien.',
      kompetensi: ['Menggali informasi pasien', 'Memilih obat yang tepat', 'Memberikan KIE'],
      instruksi: 'Seorang ibu datang ke apotek ingin membeli obat untuk anaknya yang demam. Lakukan penggalian informasi, pilih obat yang sesuai, lalu berikan informasi penggunaan obat.',
      scenario: kasusDemamAnak as Scenario,
    },
    {
      no: 8, judul: 'Skrining resep & analisis DRP', template: 'racik',
      tujuan: 'Melakukan skrining resep dan mengidentifikasi masalah terkait obat.',
      kompetensi: ['Skrining administratif, farmasetik, klinis', 'Identifikasi DRP', 'Rekomendasi penyelesaian'],
      instruksi: 'Anda menerima resep dewasa dengan beberapa obat. Lakukan skrining resep, identifikasi masalah terkait obat, dan tuliskan rekomendasi untuk dokter.',
      scenario: kasusDrp as Scenario,
    },
    {
      no: 9, judul: 'Peracikan resep (compounding)', template: 'racik',
      tujuan: 'Menyiapkan sediaan racikan sesuai resep.',
      kompetensi: ['Perhitungan dosis & bahan', 'Peracikan', 'Penulisan etiket'],
      instruksi: 'Anda menerima resep racikan puyer untuk pasien anak. Hitung dosis, ambil bahan dan jumlah yang tepat, racik, lalu tuliskan etiket.',
      scenario: kasusPuyer as Scenario,
    },
    {
      no: 10, judul: 'Dispensing & pemantauan terapi', template: 'konseling',
      tujuan: 'Menyerahkan obat disertai informasi dan memantau efek samping.',
      kompetensi: ['Penyerahan obat & PIO', 'Pemantauan terapi obat', 'Monitoring efek samping (MESO)'],
      instruksi: 'Pasien hipertensi kembali menebus resep dan mengeluh batuk kering. Serahkan obat dengan informasi yang lengkap dan tindak lanjuti keluhan efek sampingnya.',
      scenario: kasusBatukKaptopril as Scenario,
    },
  ],
}
