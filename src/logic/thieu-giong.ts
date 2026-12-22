/**
 * Sổ ghi các câu app đã phải đọc bằng giọng máy vì chưa có bản thu. Nhờ vậy câu của
 * tính năng mới tự hiện ở "Tạo giọng đọc", không cần khai báo tay vào danh sách nào.
 */
const KHOA = 'luyen-doc:thieu-giong'
const TOI_DA = 1000
const DAI_NHAT = 200

let so: Set<string> | undefined
function mo(): Set<string> {
  if (!so) {
    try { so = new Set(JSON.parse(localStorage.getItem(KHOA) ?? '[]') as string[]) } catch { so = new Set() }
  }
  return so
}
function luu(): void {
  try { localStorage.setItem(KHOA, JSON.stringify([...mo()])) } catch { /* đầy bộ nhớ: bỏ qua, không ảnh hưởng việc đọc */ }
}

export function ghiThieu(cau: string): void {
  const c = cau.normalize('NFC').trim()
  if (!/\p{L}/u.test(c) || c.length > DAI_NHAT || mo().has(c) || mo().size >= TOI_DA) return
  mo().add(c)
  luu()
}

export function cacCauThieu(): string[] {
  return [...mo()]
}

/** Bỏ các câu không còn thiếu (đã có bản thu) hoặc ba mẹ không muốn tạo. */
export function boThieu(bo: (cau: string) => boolean): void {
  for (const c of [...mo()]) if (bo(c)) mo().delete(c)
  luu()
}
