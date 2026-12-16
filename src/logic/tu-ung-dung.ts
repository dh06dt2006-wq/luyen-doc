/**
 * "Từ ứng dụng" dưới Bảng tiếng (như trang sách: phở bò, phố cổ… và một câu):
 * chọn từ ngữ và câu có chứa tiếng trong bảng đang xem.
 */
const tach = (s: string) => s.toLowerCase().split(/\s+/).filter(Boolean)

/** Xếp theo số tiếng thuộc bảng (nhiều trước), rồi theo thứ tự gốc. Bỏ những cái không có tiếng nào. */
function chon(ds: string[], trongBang: Set<string>, toiDa: number): string[] {
  return ds
    .map((x, i) => ({ x, i, so: tach(x).filter((t) => trongBang.has(t)).length }))
    .filter((d) => d.so > 0)
    .sort((a, b) => b.so - a.so || a.i - b.i)
    .slice(0, toiDa)
    .map((d) => d.x)
}

export function tuUngDung(trongBang: Iterable<string>, tuNgu: string[], cau: string[], toiDa = { tu: 8, cau: 2 }) {
  const bang = new Set([...trongBang].map((t) => t.toLowerCase()))
  // Từ một tiếng ("bà") đã có ngay trong bảng: chỉ lấy từ hai tiếng trở lên.
  const tu = chon([...new Set(tuNgu)].filter((t) => tach(t).length > 1), bang, toiDa.tu)
  return { tu, cau: chon(cau, bang, toiDa.cau) }
}
