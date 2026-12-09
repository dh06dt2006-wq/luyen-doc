/** Logic trò "Nghe và tìm": chọn chữ cần tìm và các lựa chọn gây nhiễu. */

export interface MucChu {
  chu: string
  tenAm: string
}

/** Các nhóm chữ bé hay lẫn (về hình hoặc về chính tả). */
export const NHOM_DE_LAN: string[][] = [
  ['b', 'd', 'đ', 'p'],
  ['p', 'q', 'g'],
  ['n', 'm', 'u', 'h'],
  ['c', 'k', 'q'],
  ['g', 'gh'],
  ['ng', 'ngh', 'nh'],
  ['ch', 'tr', 'th'],
  ['s', 'x'],
  ['d', 'gi', 'r'],
  ['o', 'ô', 'ơ', 'a'],
  ['u', 'ư'],
  ['e', 'ê'],
  ['a', 'ă', 'â'],
  ['i', 'l', 't'],
]

export interface CauHoi {
  dich: MucChu
  luaChon: MucChu[]
}

type Rng = () => number

function tron<T>(ds: T[], rng: Rng): T[] {
  const a = [...ds]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Tạo một câu hỏi. Ở chế độ "phân biệt", lựa chọn nhiễu ưu tiên chữ cùng nhóm dễ lẫn.
 * Không bao giờ có hai lựa chọn cùng tên âm (c và k cùng đọc "cờ"), để bé không bị đánh đố.
 */
export function taoCauHoi(
  kho: MucChu[], soLuaChon: number, phanBiet: boolean, rng: Rng = Math.random, tranh?: string, uuTien: string[] = [],
): CauHoi {
  const ungVien = kho.filter((m) => m.chu !== tranh)
  // Một nửa số câu lấy từ chữ đến hạn ôn (nếu có), để bé ôn chữ đang quên.
  const denHan = ungVien.filter((m) => uuTien.includes(m.chu))
  const nguon = denHan.length && rng() < 0.5 ? denHan : ungVien
  const dich = nguon[Math.floor(rng() * nguon.length)]
  const daCoAm = new Set([dich.tenAm])
  const chon: MucChu[] = []
  const them = (m: MucChu) => {
    if (chon.length >= soLuaChon - 1 || daCoAm.has(m.tenAm) || m.chu === dich.chu) return
    chon.push(m)
    daCoAm.add(m.tenAm)
  }
  if (phanBiet) {
    const gan = new Set(NHOM_DE_LAN.filter((n) => n.includes(dich.chu)).flat())
    tron(kho.filter((m) => gan.has(m.chu)), rng).forEach(them)
  }
  tron(kho, rng).forEach(them)
  return { dich, luaChon: tron([dich, ...chon], rng) }
}
