# OSCE Apoteker 3D Simulator — Dokumen Proyek

Versi: 29 November 2026 (rev. 5: main menu & Karakter jadi overlay di scene game; status F0)

## Ringkasan proyek

Kita membangun game simulator 3D berbasis web (third-person) yang mensimulasikan ujian OSCE apoteker (UKAI-OSCE), sebagai fitur di dalam produk Syndrome UKAI. Peserta memainkan karakter apoteker miliknya sendiri, berjalan di gedung ujian virtual, berpindah dari station ke station dengan timer, mengerjakan kasus (konseling pasien, peracikan, surat pesanan, dsb.), lalu mendapat skor otomatis berdasarkan rubrik.

**Tujuan:**

1. Peserta bisa berlatih alur dan tekanan waktu OSCE kapan saja, dari PC maupun HP.
2. Admin dan mentor bisa menambah kasus dan rubrik sendiri tanpa developer (konten berbasis data).
3. Penilaian objektif dan konsisten: setiap aksi peserta tercatat dan dicocokkan ke rubrik.
4. Sumber pendapatan tambahan dari penjualan coin untuk item kosmetik karakter premium.

**Prinsip yang menjaga scope:**

- Mesin game tidak tahu isi kasus. Developer membuat sedikit *template station*, sedangkan mentor membuat banyak *kasus* di atas template itu.
- **Coin hanya untuk kosmetik.** Item premium tidak pernah memengaruhi skor, timer, hint, atau akses kasus. Ini aturan tetap, bukan sekadar keputusan sementara.
- Fitur baru di luar dokumen ini masuk backlog, bukan ke fase yang sedang berjalan.

## Scope

MVP mencakup 3 template station (Konseling, Racik, Distribusi), kamera third-person, karakter custom dasar (gratis), mode Latihan dan Tryout, skor otomatis, dan CMS kasus sederhana. Toko item premium dan coin dirilis tepat setelah MVP (Fase 3).

**In scope (MVP, Fase 0–2):**

- Gedung ujian 3D low-poly: lobby, lorong, 9 pintu station + 1 rest station
- Kontrol third-person untuk PC (keyboard + mouse) dan HP (joystick virtual, landscape)
- Karakter blocky low-poly (gaya mirip Roblox) yang bisa dikustomisasi dengan skin dasar gratis (wajah/warna kulit, rambut atau hijab, jas apoteker, celana, sepatu)
- Alur sesi: baca soal di pintu → kerjakan dengan timer → bel → station berikutnya → hasil
- Template **Konseling**: NPC pasien + dialog pilihan (dialog tree) + menyerahkan obat
- Template **Racik**: skrining resep, memilih bahan dan jumlah dari rak, mengisi etiket dengan diketik
- Template **Distribusi**: mengisi Surat Pesanan (narkotika/psikotropika/prekursor) dan kartu stok
- Penilaian otomatis berbasis rubrik (skor 0–3 per aspek, bobot, item kritis, global rating)
- Laporan: log aksi bertimestamp + isian peserta + skor per item
- Route di web Syndrome UKAI, memakai login dan role yang sudah ada
- CMS: mentor membuat kasus, admin mereview dan menyusun paket ujian

**In scope (Fase 3, monetisasi):**

- Item kosmetik premium (rambut, outfit, aksesori, emote/animasi idle, nametag)
- Dompet coin per akun, pembelian paket coin lewat payment gateway
- Toko di dalam game: preview item pada karakter sebelum membeli
- Admin mengelola katalog item, harga coin, dan paket coin

**Out of scope (backlog):**

- Template **Industri/Lab** (CPOB, QC, pengemasan) → Fase 4
- Chat bebas dengan pasien berbasis AI, suara (STT/TTS) → Fase 5
- Item atau fitur berbayar yang memengaruhi gameplay atau penilaian (tidak akan pernah dibuat)
- Gacha/loot box, trading item antar-peserta, coin bisa ditukar ke uang
- Peracikan realistis langkah demi langkah (timbang, gerus, bagi, bungkus)
- Replay sesi 3D, penilaian manual atau komentar mentor
- Multiplayer (melihat karakter peserta lain), leaderboard, badge/level
- Aplikasi native (Android/iOS), mode offline

## Referensi domain: OSCE apoteker

Game mengikuti komposisi Blueprint UKAI-OSCE 2017: 9 station (3 pembuatan, 2 distribusi, 4 pelayanan) ditambah 1 rest station, sekitar 10 menit per station.

- UKAI terdiri dari CBT (aspek kognitif) dan OSCE (kognitif, afektif, psikomotorik).
- Peserta berotasi antar-station dengan waktu tetap. Station bisa interaktif (dengan pasien terstandar) atau non-interaktif.
- Asesor menilai dengan checklist dan rubrik: skor 0/1/2/3 per aspek, ditambah global rating.
- Setiap soal memiliki: judul station, alokasi waktu, tujuan, kompetensi yang diujikan, dan instruksi peserta.

| Kelompok | Jumlah station | Contoh kasus | Template game |
| --- | --- | --- | --- |
| Pelayanan | 4 | Swamedikasi, KIE/dispensing, PIO, konseling, monitoring ESO | Konseling, Racik |
| Distribusi | 2 | Surat pesanan narkotika/psikotropika/prekursor, kartu stok | Distribusi |
| Pembuatan/Industri | 3 | Perancangan formula, produksi CPOB, QC/QA | Pembuatan (menu aksi di meja lab); simulasi industri 3D Fase 4 |

Sumber: [Blueprint UKAI-OSCE 2017 (UGM)](https://apoteker.farmasi.ugm.ac.id/wp-content/uploads/sites/467/2019/11/Blueprint-UKAI_OSCE-2017.pdf), [Blueprint UKAI-OSCE (UNS)](https://mipa.uns.ac.id/wp-content/uploads/2026/02/Blueprint-UKAI-OSCE-.pdf), [OSCE Examination, Farmasi Unpad](https://farmasi.unpad.ac.id/?p=28770), [Contoh soal OSCE swamedikasi](https://id.scribd.com/document/421078733/CND).

## Keputusan desain

Semua keputusan di bawah ini sudah disepakati. Perubahan terhadapnya harus dicatat di sini dulu sebelum dikerjakan.

| Aspek | Keputusan | Alasan |
| --- | --- | --- |
| Platform | Web, untuk PC dan HP, orientasi landscape | Satu codebase, akses langsung dari web Syndrome UKAI |
| Sudut pandang | **Third-person** (default), kamera di belakang bahu; tombol **V** / tombol HUD beralih ke **first-person** (mata karakter, gaya game blok) dan kembali | Karakter custom terlihat di TPV; FPV atas permintaan user untuk melihat detail ruang |
| Karakter | Karakter blocky low-poly (Kenney Blocky Characters, CC0): satu model, tampilan ditentukan tekstur atlas (skin) | Gratis, gaya mirip Roblox, kosmetik cukup gambar 2D tanpa modeling 3D, file sangat kecil |
| Monetisasi | Coin dibeli dengan uang, hanya untuk item kosmetik | Pendapatan tambahan tanpa merusak keadilan penilaian |
| Gaya visual | Low-poly | Ringan di HP kelas menengah, produksi aset cepat |
| Integrasi | **Service tersendiri** (game di `/`); Syndrome UKAI me-redirect `/osce` ke URL service ini. Login & role tetap akun Syndrome UKAI (SSO/token, dirancang F1) | User 2026-11-29: dikembangkan & dideploy terpisah dulu, dihubungkan belakangan |
| Interaksi pasien | **Menu aksi terbuka** dulu (daftar panjang pertanyaan/aksi per kategori, tanpa urutan, termasuk aksi tak relevan/keliru; pasien hanya menjawab yang ditanya), **chat AI menyusul (Fase 5, tetap direncanakan)** | Seperti OSCE asli: yang dinilai inisiatif peserta, bukan memilih jawaban benar dari 2–3 opsi. Rubrik tetap sama karena berbasis tag, AI nanti memetakan pesan bebas ke tag yang sama |
| Asesor | Figur asesor diam di tiap ruang station (tanpa interaksi); penilaian tetap otomatis dari event log | OSCE asli: asesor mengamati dengan checklist, tidak berbicara |
| Peracikan | F0: menu aksi di meja racik (hitung, timbang, gerus, bagi, etiket — termasuk pilihan keliru). F1: pilih bahan + jumlah diketik, lalu isi etiket | User 2026-11-29: semua station bisa dimainkan & dinilai dulu memakai mesin yang sama; isian ketik menyusul |
| Dokumen | F0: SP, kartu stok, berita acara sebagai aksi di meja administrasi. F1: diisi dengan diketik (panel 2D) | Sama dengan Peracikan |
| Menu & Karakter | Main menu, Karakter, Pengaturan = overlay di atas scene gedung `/osce` (bukan Lemari di lobby 3D, bukan halaman terpisah) | Permintaan user: terasa seperti game; karakter 3D jadi pratinjau langsung |
| Konten | Dibuat admin dan mentor lewat CMS | Developer tidak menjadi bottleneck konten |
| Laporan | Log aksi + isian peserta + skor otomatis | Tanpa replay dan penilaian manual di MVP |
| Rubrik | Format umum UKAI: skor 0–3, bobot, item kritis, global rating | Belum ada standar internal, jadi kita ikuti format yang lazim |

**Kamera third-person:**

- Kamera mengikuti dari belakang bahu karakter, bisa diputar mengelilingi karakter, dengan batas sudut atas/bawah.
- Collision kamera: kamera maju mendekat otomatis saat terhalang dinding, supaya tidak menembus tembok di ruang station yang sempit.
- Saat berinteraksi (bicara dengan pasien, mengambil obat, mengisi form), kamera berpindah ke posisi tetap yang rapi untuk interaksi itu, lalu kembali ke mode bebas.
- Konsekuensi level design: ruang station dibuat lebih lega (minimal sekitar 5 × 5 m) agar kamera punya ruang.

**Kontrol:**

- **PC:** tombol panah ← → ↑ ↓ untuk bergerak (karakter menghadap arah gerak), WASD atau tahan klik + geser (mouse atau touchpad) untuk memutar kamera (W/S naik-turun), scroll untuk zoom, Shift untuk lari, **Spasi** untuk lompat, **V** untuk FPV/TPV, **C** untuk mode kamera Ikuti (default)/Bebas, **E** untuk interaksi, **Tab** untuk tas/dokumen, **Esc** untuk jeda.
- **HP:** joystick virtual di kiri, geser di area kanan untuk memutar kamera, tombol Lompat, FPV/TPV, Interaksi, dan Tas. Saat portrait, tampil overlay "Putar perangkat".
- **Grafis:** preset rendah/sedang/tinggi (resolusi render, bayangan, anti-aliasing), dipilih otomatis berdasarkan perangkat.

## Karakter custom dan coin

Setiap peserta punya satu karakter yang dipakai di semua sesi. Item dasar gratis, sedangkan item premium dibeli dengan coin. Semua item murni tampilan.

**Slot kustomisasi:**

| Slot | Gratis (MVP) | Premium (Fase 3) |
| --- | --- | --- |
| Tubuh & wajah | Satu bentuk tubuh blocky; beberapa preset wajah dan 6 warna kulit | Tidak dijual (identitas dasar selalu gratis) |
| Ekspresi | Ekspresi standar | Ekspresi tambahan |
| Rambut / hijab | Beberapa gaya + warna dasar | Gaya dan warna eksklusif |
| Atasan | Jas apoteker putih standar | Jas dengan warna, bordir, atau desain khusus |
| Bawahan & sepatu | Pilihan dasar | Desain khusus |
| Aksesori | Name tag polos | Kacamata, jam tangan, pin, stetoskop dekoratif, name tag bergaya |
| Animasi | Idle standar | Emote dan animasi idle khusus |

**Aturan coin:**

- Coin dibeli dalam paket (contoh: 100, 500, 1.200 coin) lewat payment gateway. Harga ditentukan admin.
- Coin hanya bisa dipakai untuk membeli item kosmetik. Tidak bisa ditukar ke uang, tidak bisa dipindah ke akun lain, dan tidak bisa dipakai untuk paket ujian.
- Item yang sudah dibeli permanen di akun.
- Setiap transaksi coin tercatat (ledger) agar saldo bisa diaudit dan kasus refund bisa ditangani.
- Toko menampilkan preview item langsung pada karakter peserta sebelum membeli.

**Teknis karakter:**

- Model: Kenney Blocky Characters 2.0 (CC0). Satu `.glb` berisi 6 bagian rigid (kepala, badan, 2 lengan, 2 kaki) dan 27 animasi bawaan (idle, walk, sprint, pick-up, interact, emote-yes/no, sit, dll.). Tidak memakai skeleton/skinning.
- Tampilan = tekstur atlas PNG 1024 px berlabel Head/Torso/Arm/Leg (mirip skin Roblox/Minecraft). Slot kepala, atasan, lengan, dan bawahan adalah area pada atlas, sehingga loadout digabung menjadi satu tekstur saat dimuat.
- Item kosmetik dibuat dengan melukis atau me-recolor atlas 2D (skrip di `tools/`), tanpa Blender. Contoh: jas apoteker, versi wanita, dan hijab diturunkan dari skin bawaan.
- Aksesori yang menonjol keluar (kacamata, topi, stetoskop) berupa mesh kecil yang ditempel ke node bagian tubuh (mis. `head`), karena bagiannya rigid.
- Batasan: bentuk tubuh hanya satu; variasi bentuk (rambut panjang 3D, rok) tidak bisa lewat tekstur saja.
- Loadout peserta disimpan di server dan dimuat saat game dibuka. Item yang dipakai divalidasi server (harus dimiliki).

## Gameplay dan alur sesi

### Mekanik station (F0)

Semua station memakai satu mesin: **menu aksi terbuka**. Peserta membuka menu dengan [E], memilih aksi per kategori dalam urutan bebas, lalu tiap aksi memunculkan respons netral (ucapan pasien atau hasil kerja, tanpa label benar/salah). Tiap aksi yang dipilih tercatat sebagai event bertag, dan rubrik menilai dari tag itu. Dengan begitu mentor cukup menulis kasus (`scenario_json`), sedangkan developer tidak perlu menulis kode per kasus.

| Template | Titik interaksi | Kategori aksi (contoh) | Yang dinilai (contoh) |
| --- | --- | --- | --- |
| Konseling (Pelayanan) | Pasien terstandar (`pasien`) | Pembuka, Gali informasi, Analisis, Rekomendasi/Tindak lanjut, KIE/PIO, Penutup | Kelengkapan penggalian informasi, urutan gali → rekomendasi, obat tepat, KIE, konfirmasi; kritis: obat berbahaya, menghentikan terapi sendiri |
| Racik (Pelayanan) | Meja racik (`meja`) | Skrining administratif/farmasetik/klinis, Perhitungan, Penyiapan, Etiket, Tindak lanjut | Skrining lengkap, identifikasi DRP, hitung sebelum timbang, higiene & pembagian rata, etiket; kritis: salah hitung, melayani DRP tanpa konfirmasi dokter |
| Distribusi | Meja administrasi (`meja`) | Perencanaan, Surat pesanan, Isi SP, Penerimaan, Penyimpanan, Kedaluwarsa, Pemusnahan | Jenis SP tepat, SP sah, penerimaan & kartu stok, penyimpanan khusus/suhu/FEFO, prosedur pemusnahan; kritis: SP salah/tidak sah, menjual obat ED |
| Pembuatan | Meja lab (`meja`) | Preformulasi, Metode, Eksipien, Perhitungan, Persiapan, Pengolahan, Dokumentasi, Baca hasil, Evaluasi, Keputusan | Formula & metode tepat, urutan proses CPOB, dokumentasi, evaluasi hasil uji vs spesifikasi; kritis: kadar eksipien keliru, melompati tahap, meluluskan batch OOS |
| Istirahat | — | — | Tidak dinilai; hanya timer |

- Kasus berisi tepat satu dari `pasien` (Konseling) atau `meja` (template lain); divalidasi `validateScenario`.
- Aksi pengecoh (tidak relevan atau keliru) sengaja ada di menu; aksi keliru diberi tag yang dilarang rubrik (`forbidden`, bisa kritis). Item `forbidden` hanya bernilai bila peserta mendapat skor di item lain, sehingga station yang tidak dikerjakan bernilai 0.
- Kamera: pasien = wajah pasien di tengah; meja = dari belakang bahu, permukaan meja terlihat.
- Paket contoh F0 (`data/demoExam.ts`): 1 formula tablet, 2 produksi CPOB, 3 QC batch, 4 SP psikotropika, 5 penyimpanan & pemusnahan, 6 istirahat, 7 swamedikasi demam anak, 8 skrining resep & DRP, 9 puyer anak, 10 dispensing kaptopril + MESO. Semua draf, perlu validasi mentor.
- F1: Racik dan Distribusi menambah isian ketik (jumlah bahan, etiket, SP) sebagai event bertag yang sama.

### Alur sesi

Satu sesi meniru hari ujian: peserta mengerjakan setiap station secara berurutan dengan timer, lalu melihat hasil di akhir.

**Alur satu sesi:**

1. Peserta membuka paket ujian dari web Syndrome UKAI, lalu memilih mode Latihan atau Tryout.
2. Main menu (`/` service OSCE) tampil di atas scene gedung; karakter peserta berdiri di lorong sebagai pratinjau. Dari sini peserta membuka panel Karakter (ganti item, pengganti "Lemari"), Toko, dan Pengaturan (grafis, suara, kamera, FPS); Mulai = karakter dijatuhkan ke lantai lalu langsung bermain.
3. Peserta berjalan ke pintu station 1. Panel soal muncul dengan timer baca (default 1 menit).
4. Bel berbunyi, pintu terbuka, dan timer station berjalan (default 10 menit).
5. Peserta mengerjakan tugas. Setiap aksi dicatat ke event log.
6. Bel habis: pintu terkunci, isian dikunci, lalu panah penunjuk mengarah ke station berikutnya dan hitung mundur jeda pindah station berjalan (default 1 menit). Saat jeda habis, waktu baca station berikutnya dimulai otomatis. Peserta juga bisa menekan "Selesai" lebih awal.
7. Langkah 3–6 diulang untuk semua station. Rest station hanya berisi timer jeda.
8. Layar hasil: skor per station, item rubrik yang terpenuhi/terlewat, dan isian peserta.

Toko dan Karakter tidak bisa dibuka selama sesi Tryout berjalan, supaya ujian tidak terganggu.

**Perbedaan mode:**

| | Latihan | Tryout |
| --- | --- | --- |
| Timer | Opsional | Wajib, sesuai paket |
| Hint | Ada | Tidak ada |
| Feedback | Langsung per station | Di akhir sesi |
| Pilih station | Bebas | Urutan tetap |

**Tugas per template:**

| Template | Yang dilakukan peserta | Event utama yang dicatat |
| --- | --- | --- |
| Konseling | Menyapa, menggali informasi lewat dialog, memilih obat, memberi KIE, menyerahkan obat | `dialog_choice` (dengan tag), `give_item`, `finish` |
| Racik | Membaca resep, menandai masalah resep, mengambil bahan dari rak, mengisi jumlah, mengisi etiket | `flag_prescription`, `pick_item`, `set_qty`, `fill_field` |
| Distribusi | Memilih jenis SP, mengisi SP, mengisi kartu stok | `select_form`, `fill_field`, `submit_form` |

## Arsitektur teknis dan stack

Game dibangun sebagai route di app React Syndrome UKAI dan memakai backend Flask yang sudah ada sebagai modul `osce` dan `shop`, jadi tidak ada service atau login baru.

```mermaid
flowchart LR
  subgraph FE["Web Syndrome UKAI (React)"]
    R["Service OSCE: route / (lazy load)"]
    G["Game 3D: React Three Fiber + Rapier"]
    CH["Karakter blocky (skin tekstur) + kamera TPV"]
    H["HUD, dialog, form, toko: React + Tailwind"]
    S["State Zustand + event logger"]
    C["CMS kasus + katalog item (mentor, admin)"]
  end
  subgraph BE["Backend Flask"]
    A["Auth, role, paket (sudah ada)"]
    K["API kasus, rubrik, paket ujian"]
    T["API attempt + event log"]
    SC["Scoring engine (aturan rubrik)"]
    SH["API toko: item, dompet coin, loadout"]
  end
  FE <-->|REST JSON| BE
  BE --> DB[(PostgreSQL)]
  BE --> CDN["Aset .glb (CDN)"]
  SH <-->|order + webhook| PG["Payment gateway"]
```

Game mengambil kasus dari API, mengirim event selama bermain, lalu scoring engine di server menghitung skor. Skor dan saldo coin tidak pernah dihitung di browser supaya tidak bisa dimanipulasi.

| Lapisan | Teknologi | Catatan |
| --- | --- | --- |
| Render 3D | Three.js via React Three Fiber, @react-three/drei | Versi R3F menyesuaikan versi React app |
| Fisika & collision | @react-three/rapier | Character controller, dinding, collision kamera, raycast interaksi |
| Kamera TPV | Kamera follow custom (spring arm + raycast ke dinding) | Tersedia juga helper `CameraControls` di drei |
| Karakter | Kenney Blocky (.glb rigid + animasi bawaan), skin = tekstur atlas, `AnimationMixer` | Semua skin berbagi satu model dan animasi |
| State game | Zustand | Timer, station aktif, inventori, isian, loadout |
| UI overlay | React + Tailwind | HUD, panel soal, dialog, form etiket/SP, lemari, toko |
| Kontrol HP | Joystick virtual (mis. nipplejs) + touch untuk kamera | Hanya aktif di perangkat sentuh |
| Aset | Kenney (low-poly, CC0), skin dibuat dengan skrip recolor/lukis 2D | Format .glb + PNG atlas; kompresi Meshopt bila perlu |
| Audio | Howler.js atau Web Audio | Bel, langkah kaki, suara ambient |
| Backend | Flask (blueprint `osce` dan `shop`), SQLAlchemy | Memperluas backend Syndrome UKAI |
| Pembayaran | Payment gateway lokal (mis. Midtrans atau Xendit): QRIS, e-wallet, VA | Coin baru ditambahkan setelah webhook pembayaran sukses diverifikasi |
| Database | PostgreSQL | JSONB untuk scenario, rule, payload event |
| Hosting aset | Object storage + CDN | Aset station dan item dimuat sesuai kebutuhan |

**Struktur folder frontend (usulan):**

```text
src/features/osce/
  routes/        OsceLobby, OscePlay, OsceResult
  engine/        PlayerController, ThirdPersonCamera, Controls (PC/mobile), Interactable, Door, Timer
  character/     CharacterRig, ItemSlot, loadout loader, animasi
  stations/      konseling/, racik/, distribusi/ (scene + logika template)
  ui/            Hud, DoorBrief, DialogPanel, FormEtiket, FormSP, Inventory, Wardrobe, Shop
  state/         useExamStore, useEventLog, useCharacterStore
  api/           osceApi.ts, shopApi.ts
  assets/        loader + manifest .glb
```

## Model data dan format skenario

Kasus disimpan sebagai data (`scenario_json`) di atas template. Rubrik dinilai dari event log, sehingga game, CMS, dan mode AI nanti memakai aturan penilaian yang sama. Data karakter dan coin dipisah di modul `shop`.

**Tabel inti modul `osce`:**

| Tabel | Kolom utama | Keterangan |
| --- | --- | --- |
| `osce_station_template` | id, kode, nama, scene_key, schema_version | Dibuat developer: konseling, racik, distribusi, industri |
| `osce_case` | id, template_id, judul, kategori, waktu_detik, tujuan, kompetensi[], instruksi_peserta, scenario_json, status, created_by | status: draft → review → publish |
| `osce_rubric_item` | id, case_id, urutan, aspek, deskriptor_0..3, bobot, rule_json, kritis | Satu baris per aspek yang dinilai |
| `osce_exam` | id, judul, mode, durasi_baca, durasi_station, paket_id | Disusun admin, terhubung ke paket Syndrome UKAI |
| `osce_exam_station` | exam_id, urutan, case_id atau rest | Urutan station dalam ujian |
| `osce_attempt` | id, exam_id, user_id, mode, mulai, selesai, total_skor, global_rating | Satu kali percobaan peserta |
| `osce_event_log` | attempt_id, station_urutan, t_ms, tipe, payload_json | Semua aksi peserta, append-only |
| `osce_station_result` | attempt_id, case_id, skor_per_item_json, skor, lulus_kritis, isian_json | Hasil dan isian per station |

**Tabel modul `shop` (karakter dan coin):**

| Tabel | Kolom utama | Keterangan |
| --- | --- | --- |
| `char_item` | id, slot, nama, asset_url, thumbnail_url, harga_coin, is_free, rarity, aktif | Katalog item; `harga_coin` = 0 untuk item gratis |
| `char_inventory` | user_id, item_id, sumber (free/purchase/grant), acquired_at | Item yang dimiliki peserta |
| `char_loadout` | user_id, slot_json (slot → item_id), warna_json, updated_at | Karakter yang sedang dipakai |
| `coin_package` | id, nama, jumlah_coin, bonus_coin, harga_rupiah, aktif | Paket coin yang dijual |
| `coin_wallet` | user_id, saldo, updated_at | Saldo saat ini, hanya diubah lewat ledger |
| `coin_ledger` | id, user_id, delta, alasan (topup/purchase/refund/grant), ref_id, saldo_setelah, created_at | Riwayat setiap perubahan saldo, append-only |
| `payment_order` | id, user_id, package_id, gateway, gateway_ref, nominal, status (pending/paid/failed/expired/refunded), paid_at | Order top-up; coin masuk hanya saat status `paid` dari webhook |

**Contoh `scenario_json` (template Konseling):**

```json
{
  "pasien": {"nama": "Ibu Sari", "usia": 34, "avatar": "female_adult_01"},
  "keluhan_awal": "Saya mau beli obat untuk anak saya yang demam.",
  "aksi": [
    {"id": "tanya_usia", "kategori": "Gali informasi", "text": "Obatnya untuk siapa, berapa usianya?",
     "jawaban": "Untuk anak saya, 4 tahun, sekitar 16 kilo.", "tags": ["tanya_pasien", "tanya_usia"]},
    {"id": "beri_antibiotik", "kategori": "Rekomendasi", "text": "Sarankan amoksisilin sirup",
     "jawaban": "Antibiotik? Bukannya harus pakai resep?", "tags": ["pilih_antibiotik"]},
    {"id": "tutup", "kategori": "Penutup", "text": "Akhiri konseling", "jawaban": "Terima kasih.", "akhir": true}
  ],
  "rubrik": [ /* item rubrik seperti contoh di bawah */ ],
  "items_tersedia": ["paracetamol_syr_120mg_5ml", "ibuprofen_syr_100mg_5ml", "amoksisilin_syr"],
  "jawaban_benar": {"give_item": "paracetamol_syr_120mg_5ml"}
}
```

**Contoh item rubrik:**

```json
{
  "aspek": "Menggali informasi pasien (usia, gejala, durasi, riwayat alergi)",
  "bobot": 2,
  "kritis": false,
  "deskriptor": {"0": "Tidak menggali", "1": "1 dari 4", "2": "2–3 dari 4", "3": "Lengkap 4 dari 4"},
  "rule": {"type": "count_tags", "tags": ["tanya_usia", "tanya_gejala", "tanya_durasi", "tanya_alergi"],
           "map": {"0": 0, "1": 1, "2": 2, "3": 2, "4": 3}}
}
```

**Menu aksi (Konseling):** peserta memilih sendiri dari `aksi` (dikelompokkan per `kategori`, urutan bebas, boleh diulang); pasien membalas `jawaban`. Tiap pilihan = event `dialog_choice` berisi `tags`. Daftar sengaja memuat aksi tak relevan/keliru agar tidak menuntun. Fase 5: chat AI menggantikan menu, tagging otomatis ke tag yang sama, rubrik tidak berubah.

**Jenis aturan (`rule.type`) untuk MVP:** `count_tags` (jumlah tag dialog yang muncul), `has_event` (aksi tertentu dilakukan), `field_equals` (isian sama dengan kunci, dengan normalisasi huruf dan spasi), `field_in` (isian salah satu dari beberapa jawaban), `order_before` (aksi A sebelum aksi B), `forbidden` (aksi yang tidak boleh dilakukan; dipakai untuk item kritis).

**Perhitungan skor:** skor station = Σ(skor_item × bobot) / Σ(3 × bobot) × 100. Jika ada item kritis yang gagal, station dinyatakan tidak lulus. Global rating 1–4 diturunkan dari rentang skor station.

**Alur pembelian coin:**

1. Peserta memilih paket coin → backend membuat `payment_order` (pending) dan meminta link/QR ke payment gateway.
2. Peserta membayar di halaman gateway.
3. Gateway mengirim webhook → backend memverifikasi signature dan nominal → status `paid` → tambah baris `coin_ledger` (+coin) dan perbarui `coin_wallet` dalam satu transaksi database.
4. Membeli item: backend mengecek saldo → `coin_ledger` (−harga) + `char_inventory` dalam satu transaksi. Pembelian ganda item yang sama ditolak.

## Peran pengguna dan laporan

Tiga peran memakai role yang sudah ada di Syndrome UKAI. Tidak ada role baru.

| Peran | Bisa melakukan |
| --- | --- |
| Peserta | Memainkan paket OSCE sesuai akses paketnya, melihat hasil dan riwayat attempt sendiri, mengatur karakter, membeli coin dan item |
| Mentor | Membuat dan mengedit kasus (draft), menulis rubrik, mengirim ke review, melihat laporan peserta bimbingannya |
| Admin | Mereview dan mempublikasi kasus, menyusun paket ujian, mengatur akses paket, melihat semua laporan, mengelola katalog item dan paket coin, melihat transaksi, memberi coin/item manual (kompensasi/promo) |

**Isi laporan per attempt:**

- Ringkasan: total skor, global rating, lulus/tidak per station, item kritis yang gagal
- Per station: skor per item rubrik beserta alasannya (aturan mana yang terpenuhi)
- Isian peserta: etiket, SP, kartu stok, dan jawaban skrining, ditampilkan apa adanya
- Log aksi: daftar event bertimestamp (misalnya `02:14 dialog: tanya_alergi`, `05:40 give_item: paracetamol_syr`)
- Ekspor: unduh CSV untuk admin (rekap banyak peserta)

**Laporan toko (admin):** pendapatan per periode, paket coin terlaris, item terlaris, daftar order dan statusnya, riwayat ledger per peserta.

Tidak termasuk MVP: replay 3D, penilaian manual, dan komentar mentor.

## Roadmap

MVP (Fase 0–2) diperkirakan selesai dalam 10–14 minggu dengan 1 developer. Kamera third-person dan karakter custom menambah sekitar 1 minggu dibanding rencana awal. Toko coin (Fase 3) rilis tepat setelah MVP.

```mermaid
flowchart LR
  F0["F0 Prototipe<br/>3–4 minggu"] --> G1{{"Gate: core loop OK"}}
  G1 --> F1["F1 Game MVP<br/>4–6 minggu"]
  F1 --> F2["F2 CMS dan rilis<br/>3–4 minggu"]
  F2 --> G2{{"Gate: MVP rilis"}}
  G2 --> F3["F3 Toko & coin<br/>3–4 minggu"]
  F3 --> F4["F4 Industri<br/>3–4 minggu"]
  F4 --> F5["F5 Pasien AI<br/>4–6 minggu"]
```

Setiap fase ditutup dengan demo ke pemilik produk. Fase berikutnya dimulai hanya jika kriteria gate terpenuhi.

### Fase 0: Prototipe (3–4 minggu)

- [x] Setup feature folder `osce`, R3F + Rapier + Zustand, lazy route `/osce/play`
- [x] Karakter blocky + skin jas apoteker (pria, wanita, hijab) + animasi idle/jalan/lari
- [x] Character controller third-person + kamera follow dengan collision dinding
- [x] Kontrol PC dan HP (joystick + touch kamera), overlay landscape
- [x] Lorong low-poly + 3 pintu + 1 ruang Konseling (ukuran ruang disesuaikan untuk kamera TPV)
- [x] Sistem interaksi (prompt "[E]" + kamera interaksi), timer, bel, panel soal di pintu
- [x] (tambahan) Main menu, halaman Karakter (wajah, kulit, hijab, celana), pengaturan, layar loading, tema Syndrome
- [ ] NPC pasien + dialog tree dari JSON lokal
- [ ] Event log + scoring rubrik di frontend (sementara) + layar hasil sederhana

**Gate: core loop OK.** Satu kasus konseling bisa dimainkan dari awal sampai skor, di PC dan HP, dengan kamera yang nyaman dan performa yang layak.

### Fase 1: Game MVP (4–6 minggu)

- [ ] Template Racik: rak obat, skrining resep, pilih bahan + jumlah, form etiket
- [ ] Template Distribusi: form SP narkotika/psikotropika/prekursor, kartu stok
- [ ] Gedung lengkap: lobby, 9 station + rest station, navigasi antar-station
- [ ] Karakter custom: semua slot gratis (sebagian sudah di F0), simpan loadout ke server (F0 masih localStorage)
- [ ] Mode Latihan dan Tryout
- [ ] Backend Flask modul `osce`: tabel, API kasus, API attempt + event, scoring engine di server
- [ ] Integrasi login dan akses paket Syndrome UKAI
- [ ] Preset grafis otomatis per perangkat (F0: pilihan manual Tinggi/Rendah) + kompresi aset

### Fase 2: CMS dan rilis (3–4 minggu)

- [ ] CMS mentor: form kasus per template, dialog editor sederhana, editor rubrik
- [ ] Alur review: draft → review → publish oleh admin
- [ ] Penyusun paket ujian untuk admin
- [ ] Halaman laporan attempt + ekspor CSV
- [ ] Uji coba dengan mentor dan peserta beta, kalibrasi rubrik

**Gate: MVP rilis.** Semua poin "Definisi selesai (MVP)" di bawah terpenuhi.

### Fase 3: Toko item premium dan coin (3–4 minggu)

- [ ] Backend modul `shop`: katalog item, inventory, loadout, wallet, ledger
- [ ] Integrasi payment gateway (sandbox → produksi): order, webhook, verifikasi signature, idempotensi
- [ ] UI Toko: daftar item per slot, preview pada karakter, beli dengan coin, beli paket coin (prototipe UI dengan API tiruan dikerjakan lebih awal, setelah F0 — saldo demo di localStorage, bukan sumber kebenaran)
- [ ] Admin: kelola katalog item, harga, paket coin, laporan transaksi, grant coin/item manual
- [ ] Produksi set item premium pertama (sekitar 15–20 item lintas slot)
- [ ] Halaman syarat & ketentuan coin dan kebijakan refund

**Gate: toko rilis.** Pembelian coin dan item berjalan end-to-end di produksi, saldo cocok dengan ledger, dan tidak ada item yang memengaruhi gameplay.

### Fase 4: Template Industri dan optimasi (3–4 minggu)

- [ ] Template Industri/Lab: CPOB, QC, pengemasan dan pelabelan
- [ ] Paket lengkap 9 station sesuai blueprint
- [ ] Optimasi untuk HP kelas bawah, perbaikan dari feedback

### Fase 5: Pasien AI (4–6 minggu)

- [ ] Endpoint chat: LLM dengan persona dan data kasus pasien, dibatasi konteks kasus
- [ ] Tagging otomatis pesan peserta ke tag rubrik yang sama dengan dialog
- [ ] Opsi suara: speech-to-text dan text-to-speech
- [ ] Pengaman: batas token per sesi, filter topik di luar kasus

## Risiko, pertanyaan terbuka, definisi selesai

Risiko terbesar ada di performa HP, validitas konten kasus, dan kepercayaan peserta terhadap sistem coin.

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Performa lambat di HP kelas bawah | Peserta berhenti main | Low-poly, karakter satu model + skin tekstur, aset Meshopt, preset grafis otomatis, target 30 fps di HP menengah |
| Kamera TPV menembus dinding atau sulit dikontrol di ruang sempit | Pengalaman buruk | Collision kamera, kamera tetap saat interaksi, ruang station dibuat lega |
| Konten kasus tidak valid secara farmasi | Kredibilitas produk turun | Alur review mentor → admin sebelum publish |
| Peserta menganggap game "pay-to-win" | Reputasi produk turun | Aturan tetap: coin hanya untuk kosmetik, ditulis jelas di toko dan S&K |
| Saldo coin salah atau order ganda | Komplain dan kerugian | Ledger append-only, transaksi database, webhook idempoten, rekonsiliasi berkala dengan laporan gateway |
| Refund dan sengketa pembayaran | Beban operasional | Kebijakan refund tertulis, admin bisa membalik transaksi lewat ledger |
| Scope creep (fitur realistis, AI, item baru) | MVP molor | Semua ide baru masuk backlog di bagian Scope; dikerjakan setelah MVP rilis |
| Dialog editor untuk mentor terlalu rumit | Konten lambat bertambah | Mulai dengan form sederhana (node + pilihan + tag), editor visual menyusul |
| Ukuran unduhan besar di koneksi lambat | Loading lama | Lazy load route, aset station dan item dimuat bertahap, cache browser |
| Penilaian otomatis tidak sesuai penilaian mentor | Skor dianggap tidak adil | Uji rubrik dengan mentor di Fase 1, aturan disesuaikan |

**Pertanyaan terbuka:**

- [ ] Model akses paket OSCE: masuk paket mana, ada demo gratis atau tidak?
- [ ] Payment gateway yang dipakai, dan apakah Syndrome UKAI sudah punya akun merchant
- [ ] Harga paket coin dan rentang harga item premium
- [ ] Siapa yang membuat aset item karakter (internal, freelancer 3D, atau aset berbayar)
- [ ] Siapa yang menyiapkan 3 kasus pertama untuk MVP?
- [ ] Versi React dan bundler app Syndrome UKAI saat ini (untuk menentukan versi React Three Fiber)
- [ ] Contoh checklist asli yang dipakai mentor (jika ada) untuk validasi format rubrik

**Definisi selesai (MVP):**

- [ ] Peserta bisa menyelesaikan 1 paket 3 station dari awal sampai layar hasil, di Chrome PC dan Chrome Android, dengan kamera third-person
- [ ] Peserta bisa mengatur karakter dengan item gratis, dan karakter itu tersimpan di akunnya
- [ ] Rata-rata ≥30 fps di HP Android kelas menengah dengan preset rendah
- [ ] Mentor bisa membuat 1 kasus baru lewat CMS tanpa bantuan developer, dan kasus itu bisa dimainkan setelah dipublish admin
- [ ] Skor otomatis untuk 3 kasus contoh sesuai dengan penilaian manual mentor (selisih maksimal 1 poin per item)
- [ ] Laporan per attempt menampilkan log, isian, dan skor per item
