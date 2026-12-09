/** Logic các trò chơi trí nhớ (thuần, không phụ thuộc giao diện, có test). */

export type Rng = () => number

export function tron<T>(ds: readonly T[], rng: Rng = Math.random): T[] {
  const a = [...ds]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ---------- Lật thẻ ----------

export interface TheLat {
  id: number
  /** Hai thẻ cùng cặp có cùng `cap`. */
  cap: string
  kieu: 'chu' | 'hinh'
  noiDung: string
}

/**
 * Bộ thẻ lật: mỗi cặp là (chữ, hình) nếu bé đọc được từ đó, không thì (hình, hình).
 * `uuTien`: các từ nên có mặt trước (đến hạn ôn).
 */
export function taoBoThe(
  tu: { tu: string; hinh: string; docDuoc: boolean }[], soCap: number, rng: Rng = Math.random, uuTien: string[] = [],
): TheLat[] {
  const truoc = tron(tu.filter((t) => uuTien.includes(t.tu)), rng)
  const sau = tron(tu.filter((t) => !uuTien.includes(t.tu)), rng)
  const chon = [...truoc, ...sau].slice(0, soCap)
  let id = 0
  const the = chon.flatMap((t) => [
    { id: id++, cap: t.tu, kieu: t.docDuoc ? ('chu' as const) : ('hinh' as const), noiDung: t.docDuoc ? t.tu : t.hinh },
    { id: id++, cap: t.tu, kieu: 'hinh' as const, noiDung: t.hinh },
  ])
  return tron(the, rng)
}

// ---------- Nhớ chuỗi ----------

export function taoChuoi(kho: string[], doDai: number, rng: Rng = Math.random): string[] {
  return tron([...new Set(kho)], rng).slice(0, Math.min(doDai, new Set(kho).size))
}

/** Các nút cho bé bấm: đủ chữ của chuỗi, thêm chữ nhiễu cho đủ `soNut`. */
export function taoNutChuoi(chuoi: string[], kho: string[], soNut: number, rng: Rng = Math.random): string[] {
  const nhieu = tron([...new Set(kho)].filter((x) => !chuoi.includes(x)), rng).slice(0, Math.max(0, soNut - chuoi.length))
  return tron([...chuoi, ...nhieu], rng)
}

export type KetQuaChuoi = 'dung-tiep' | 'xong' | 'sai'

export function kiemTraChuoi(chuoi: string[], daBam: string[]): KetQuaChuoi {
  const i = daBam.length - 1
  if (i < 0 || daBam[i] !== chuoi[i]) return 'sai'
  return daBam.length === chuoi.length ? 'xong' : 'dung-tiep'
}

/** Độ dài chuỗi: bắt đầu 2, thêm 1 sau mỗi 3 lượt đúng liên tiếp, tối đa 5; sai thì lùi 1 (tối thiểu 2). */
export function doDaiTiepTheo(doDai: number, dungLienTiep: number, vuaDung: boolean): number {
  if (!vuaDung) return Math.max(2, doDai - 1)
  return dungLienTiep > 0 && dungLienTiep % 3 === 0 ? Math.min(5, doDai + 1) : doDai
}

// ---------- Xếp câu ----------

export interface TheTieng { id: number; tieng: string }

/** Cắt câu thành thẻ tiếng rồi xáo; bảo đảm thứ tự xáo khác câu gốc (khi câu có ≥ 2 tiếng khác nhau). */
export function taoXepCau(cau: string, rng: Rng = Math.random): TheTieng[] {
  const the = cau.split(/\s+/).filter(Boolean).map((tieng, id) => ({ id, tieng }))
  const khacNhau = new Set(the.map((t) => t.tieng)).size > 1
  for (let lan = 0; lan < 20; lan++) {
    const x = tron(the, rng)
    if (!khacNhau || x.map((t) => t.tieng).join(' ') !== the.map((t) => t.tieng).join(' ')) return x
  }
  return [...the].reverse()
}

/** Đúng nếu chuỗi tiếng khớp câu gốc (thẻ trùng chữ đổi chỗ cho nhau vẫn đúng). */
export function dungThuTu(cau: string, daXep: TheTieng[]): boolean {
  return daXep.map((t) => t.tieng).join(' ') === cau.split(/\s+/).filter(Boolean).join(' ')
}

// ---------- Sao băng chữ ----------

/** Thời gian một chữ bay qua màn hình (ms): nhanh dần theo số lần đúng liên tiếp, không dưới 2,5 giây. */
export function thoiGianBay(dungLienTiep: number): number {
  return Math.max(2500, 6000 - 400 * dungLienTiep)
}

/** Chữ bay ra tiếp theo: khoảng 1/3 là chữ cần tìm. */
export function chuBayTiep(dich: string, nhieu: string[], rng: Rng = Math.random): string {
  if (rng() < 0.35 || nhieu.length === 0) return dich
  return nhieu[Math.floor(rng() * nhieu.length)]
}
