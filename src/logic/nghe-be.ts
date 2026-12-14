/**
 * So lời bé đọc (máy nghe được) với đáp án. Hàm thuần, không đụng tới micro.
 *
 * Máy nhận giọng trả về vài phương án (vd "bờ", "Bơ.", "3" cho "ba"), nên ta:
 * chuẩn hoá chữ thường + NFC, bỏ dấu câu, đổi số thành chữ, rồi xem có từ/cụm từ
 * nào trùng đáp án. Mức "dễ" bỏ qua dấu thanh (giữ ă â ê ô ơ ư đ) vì máy nghe
 * một tiếng đứng riêng của trẻ nhỏ hay sai thanh.
 */

const SO: Record<string, string> = {
  '0': 'không', '1': 'một', '2': 'hai', '3': 'ba', '4': 'bốn', '5': 'năm',
  '6': 'sáu', '7': 'bảy', '8': 'tám', '9': 'chín', '10': 'mười',
}

/** Chữ thường, NFC, bỏ dấu câu, số → chữ. Trả về danh sách từ. */
export function tachTu(cau: string): string[] {
  return cau
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .replace(/-/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => SO[w] ?? w)
}

/** Bỏ dấu thanh (huyền, sắc, hỏi, ngã, nặng), giữ dấu mũ/trăng/móc và đ. */
export function boThanh(s: string): string {
  return s.normalize('NFD').replace(/[̣̀́̃̉]/g, '').normalize('NFC')
}

/**
 * Có phương án nào khớp đáp án không. Đáp án có thể nhiều từ ("anh trai"):
 * cần xuất hiện liền nhau trong câu máy nghe được.
 */
export function khopLoiDoc(nghe: string[], dapAn: string[], de: boolean): boolean {
  const chuan = (w: string) => (de ? boThanh(w) : w)
  const dsDapAn = dapAn.map((d) => tachTu(d).map(chuan)).filter((d) => d.length > 0)
  for (const cau of nghe) {
    const tu = tachTu(cau).map(chuan)
    for (const d of dsDapAn) {
      for (let i = 0; i + d.length <= tu.length; i++) {
        if (d.every((w, j) => tu[i + j] === w)) return true
      }
    }
  }
  return false
}
