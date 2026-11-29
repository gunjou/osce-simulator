// Jalankan dari folder berisi sharp: node labcoat.mjs <texture-q.png> <texture-apoteker.png>
// Buat skin "jas apoteker" dari skin Kenney q (jas hitam) -> jas putih, kemeja biru muda.
import sharp from 'sharp'
const [input, output] = process.argv.slice(2)
const { data, info } = await sharp(input).raw().toBuffer({ resolveWithObject: true })
const W = info.width, C = info.channels
// area atlas (koordinat 1024 px): torso net, lengan kiri/kanan bagian atas (tanpa manset/tangan)
const AREAS = [[0, 688, 448, 928], [480, 536, 736, 700], [768, 536, 1024, 700]]
const inArea = (x, y) => AREAS.some(([x0, y0, x1, y1]) => x >= x0 && x < x1 && y >= y0 && y < y1)
const inShirt = (x, y) => AREAS.slice(0, 1).some(([x0, y0, x1, y1]) => x >= x0 && x < x1 && y >= y0 && y < y1) || y >= 700 && y < 724 && x >= 480
for (let y = 0; y < info.height; y++) for (let x = 0; x < W; x++) {
  const i = (y * W + x) * C, r = data[i], g = data[i + 1], b = data[i + 2]
  const gray = Math.abs(r - g) < 12 && Math.abs(b - r) < 16
  if (inArea(x, y) && gray && r < 0x60) {
    const v = Math.min(255, Math.round(250 - (0x3c - r) * 1.1)) // jas: abu gelap -> putih, bayangan dipertahankan
    data[i] = v - 4; data[i + 1] = v - 2; data[i + 2] = v
  } else if (inShirt(x, y) && r > 0xf0 && g > 0xf0 && b > 0xf0) {
    data[i] = 0xbf; data[i + 1] = 0xdb; data[i + 2] = 0xfe // kemeja & manset biru muda
  }
}
await sharp(data, { raw: info }).png({ compressionLevel: 9, palette: true }).toFile(output)
