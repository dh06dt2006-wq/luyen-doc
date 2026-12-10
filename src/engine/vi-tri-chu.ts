/** Bỏ dấu thanh của một ký tự, giữ mũ/móc/trăng: "ớ" → "ơ", "ấ" → "â", "đ" → "đ". */
function boThanh(kyTu: string): string {
  return kyTu.normalize('NFD').replace(/[̣̀́̃̉]/g, '').normalize('NFC')
}

/**
 * Vị trí [đầu, cuối) lần xuất hiện đầu tiên của chữ (hoặc chữ ghép) trong từ, không tính dấu thanh.
 * Vd viTriChu("ớt", "ơ") → [0, 1]; viTriChu("sư tử", "ư") → [1, 2]. Không có thì undefined.
 */
export function viTriChu(tu: string, chu: string): [number, number] | undefined {
  const kt = [...tu.normalize('NFC').toLowerCase()]
  const bo = kt.map(boThanh)
  const can = [...chu.normalize('NFC').toLowerCase()]
  for (let i = 0; i + can.length <= bo.length; i++) {
    if (can.every((c, j) => bo[i + j] === c)) return [i, i + can.length]
  }
  return undefined
}
