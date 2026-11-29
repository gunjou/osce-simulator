// Jalankan dari folder berisi sharp:
//   node skins-wanita.mjs <texture-apoteker.png> <texture-e.png> <outDir>
// Hasil: texture-apoteker-wanita.png (kepala skin e + badan jas apoteker)
//        texture-apoteker-hijab.png  (sama, rambut & anting -> hijab)
import sharp from 'sharp'
const [apo, fem, outDir] = process.argv.slice(2)
const load = (f) => sharp(f).removeAlpha().raw().toBuffer({ resolveWithObject: true })
const A = await load(apo), E = await load(fem)
const W = A.info.width, C = 3
const HEAD = [0, 0, 512, 384] // area kepala pada atlas 1024 px
const hex = (h) => [0, 2, 4].map((o) => parseInt(h.slice(o, o + 2), 16))
const SKIN_APO = hex('8d5641'), SKIN_FEM = hex('f6d1a5') // tangan ikut warna kulit wajah
const HIJAB = hex('115e59')
const inHead = (x, y) => x >= HEAD[0] && x < HEAD[2] && y >= HEAD[1] && y < HEAD[3]
// sisi kepala (telinga) & bawah kepala (leher) tertutup penuh saat hijab
const covered = (x, y) => (y >= 128 && y < 256 && (x < 128 || (x >= 256 && x < 384))) || (y >= 256 && y < 384 && x >= 128 && x < 256)
const inEyes = (x, y) => x >= 150 && x < 240 && y >= 170 && y < 220 // alis & mata di wajah depan, jangan jadi hijab
// kulit gelap skin q (termasuk gradasi bayangan 6f..8d), bukan merah dasi
const darkSkin = (d, i) => d[i] >= 0x60 && d[i] <= 0x95 && d[i] > d[i + 1] + 40 && d[i + 1] > d[i + 2]

function build(hijab) {
  const out = Buffer.from(A.data)
  for (let y = 0; y < A.info.height; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * C
    if (inHead(x, y)) {
      const r = E.data[i], g = E.data[i + 1], b = E.data[i + 2]
      const hair = r > g + 25 && g > b && r < 0xc0 // coklat rambut (bukan kulit terang)
      const earring = r > 0xf8 && g > 0xf8 && b > 0xf8
      if (hijab && (covered(x, y) || ((hair || earring) && !inEyes(x, y)))) {
        const k = hair ? r / 0x99 : 1 // pertahankan bayangan rambut
        out[i] = Math.min(255, HIJAB[0] * k); out[i + 1] = Math.min(255, HIJAB[1] * k); out[i + 2] = Math.min(255, HIJAB[2] * k)
      } else { out[i] = r; out[i + 1] = g; out[i + 2] = b }
    } else if (darkSkin(A.data, i)) { const k = A.data[i] / SKIN_APO[0]; out[i] = Math.min(255, SKIN_FEM[0] * k); out[i + 1] = Math.min(255, SKIN_FEM[1] * k); out[i + 2] = Math.min(255, SKIN_FEM[2] * k) }
  }
  return sharp(out, { raw: { width: W, height: A.info.height, channels: C } }).png({ compressionLevel: 9, palette: true })
}
await build(false).toFile(`${outDir}/texture-apoteker-wanita.png`)
await build(true).toFile(`${outDir}/texture-apoteker-hijab.png`)
