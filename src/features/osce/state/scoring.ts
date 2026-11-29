// Scoring rubrik (desain §Model data). Murni: dipindah ke server F1. Dicek di scoring.check.ts.
export type Rule =
  | { type: 'count_tags'; tags: string[]; map: Record<string, number> } // jumlah tag berbeda yang muncul → skor 0–3
  | { type: 'has_event'; tag: string } // ada → 3, tidak → 0
  | { type: 'forbidden'; tags: string[] } // tidak ada satu pun → 3, ada → 0 (0 juga bila item lain semuanya 0)
  | { type: 'order_before'; a: string; b: string } // a muncul sebelum b pertama → 3
export type RubricItem = { aspek: string; bobot: number; kritis?: boolean; rule: Rule }
export type ItemScore = { aspek: string; skor: number; kritis: boolean }
export type StationScore = { items: ItemScore[]; skor: number; lulusKritis: boolean; global: 1 | 2 | 3 | 4 }

/** `log` = tag per event, urut waktu. */
export function scoreItem(r: Rule, log: string[][]): number {
  const flat = log.flat()
  switch (r.type) {
    case 'count_tags': return r.map[String(r.tags.filter((t) => flat.includes(t)).length)] ?? 0
    case 'has_event': return flat.includes(r.tag) ? 3 : 0
    case 'forbidden': return r.tags.some((t) => flat.includes(t)) ? 0 : 3
    case 'order_before': { const a = flat.indexOf(r.a), b = flat.indexOf(r.b); return a >= 0 && (b < 0 || a < b) ? 3 : 0 }
  }
}

export function scoreStation(rubrik: RubricItem[], log: string[][]): StationScore {
  // `forbidden` hanya bernilai bila ada pekerjaan yang dinilai: tanpa itu, "tidak berbuat salah" = tidak berbuat apa-apa
  const worked = rubrik.some((it) => it.rule.type !== 'forbidden' && scoreItem(it.rule, log) > 0)
  const items = rubrik.map((it) => ({ aspek: it.aspek, skor: it.rule.type === 'forbidden' && !worked ? 0 : scoreItem(it.rule, log), kritis: !!it.kritis }))
  const max = rubrik.reduce((s, it) => s + 3 * it.bobot, 0)
  const skor = max ? Math.round(rubrik.reduce((s, it, i) => s + items[i].skor * it.bobot, 0) / max * 100) : 0
  // shortcut: ambang global rating ditebak (<50/65/80), sesuaikan bila mentor punya standar
  const global = skor >= 80 ? 4 : skor >= 65 ? 3 : skor >= 50 ? 2 : 1
  return { items, skor, lulusKritis: items.every((i) => !i.kritis || i.skor > 0), global }
}
