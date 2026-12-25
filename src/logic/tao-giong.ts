/**
 * Tạo giọng đọc bằng FPT.AI Text to Speech, gọi thẳng từ trình duyệt của ba mẹ (khu Quản trị)
 * hoặc từ scripts/tao-giong-fpt.ts. Khoá API chỉ lưu trên máy này (localStorage), không nằm
 * trong mã nguồn hay file xuất. Bản tạo ra chỉ nằm trên máy, không xuất bản lên GitHub.
 */
import type { NhomThu } from './danh-sach-thu.ts'
import { khoaAm } from './kho-thu-am.ts'
import { LOI_NOI_TIEP } from './loi-noi.ts'

export const API_FPT = 'https://token-api.fpt.ai/v1/audio/speech'
export const GIONG_FPT = 'std_kimngan'
/** FPT.TTS-pro rẻ hơn nhưng đọc giọng Nam sai nhiều, đừng đổi. */
export const MODEL_FPT = 'FPT.TTS-ultra'
const USD_MOI_KY_TU = 50 / 1_000_000

const KHOA = 'luyen-doc:khoa-fpt'
export const layKhoaFpt = () => localStorage.getItem(KHOA) ?? ''
export const luuKhoaFpt = (k: string) => localStorage.setItem(KHOA, k.trim())
export const xoaKhoaFpt = () => localStorage.removeItem(KHOA)

const TEN_CHU: Record<string, string> = { ă: 'á', â: 'ớ', k: 'cờ', q: 'cu', i: 'y', qu: 'quờ' }

/** Vần/tiếng kết thúc bằng c, ch, p, t mà chưa có dấu: đọc như thanh sắc (ac → ác). */
function themSac(c: string): string {
  const roi = c.normalize('NFD')
  if (!/(ch|[cpt])$/.test(c) || /[\u0300\u0301\u0303\u0309\u0323]/.test(roi)) return c
  return roi.replace(/([aeiouy][\u0302\u0306\u031b]?)(ch|[cpt])$/, '$1\u0301$2').normalize('NFC')
}

const PHU_AM = /^([bcdđghlmnprstvx]|[ckpt]h|gh|gi|nh|ngh?|tr)$/
/** Chữ, vần nhắc tên trong câu: "h" → "hờ", "ng" → "ngờ", "ac" → "ác". */
const tenTrongCau = (x: string) => TEN_CHU[x] ?? (PHU_AM.test(x) ? `${x}ờ` : themSac(x))

/**
 * Chữ gửi cho FPT, viết sao cho máy đọc đúng cách đánh vần:
 * - câu, từ nhiều tiếng: viết hoa đầu câu, có dấu chấm (thiếu thì máy đọc líu, nuốt chữ);
 * - vần/tiếng kết thúc bằng c, ch, p, t mà không dấu (ac, bac): đọc như thanh sắc (ác, bác);
 * - ă, â đọc là á, ớ. FPT cần ít nhất 3 ký tự nên chữ ngắn thêm dấu chấm.
 */
export function vanBanDoc(chu: string): string {
  const c = chu.normalize('NFC').trim()
  if (LOI_NOI_TIEP.has(c)) return `${c},` // còn đọc tiếp, không hạ giọng
  // "Chữ h", "Chữ ph, tr", "Vần ac": đọc tên âm như trong bài (hờ), không đọc kiểu "hát".
  if (/^(chữ|vần) /i.test(c)) {
    const cau = c.split(' ').map((x) => x.replace(/^\p{L}+/u, tenTrongCau)).join(' ')
    return cau[0].toUpperCase() + cau.slice(1) + (/[.!?]$/.test(cau) ? '' : '.')
  }
  if (c.includes(' ')) return c[0].toUpperCase() + c.slice(1) + (/[.!?]$/.test(c) ? '' : '.')
  // Nguyên âm đứng một mình hay bị đọc cụt hoặc lặp: nghe lại, bản nào hỏng thì tạo "Chữ a."
  // rồi cắt lấy tiếng cuối.
  if (c === 'ă') return 'á..'
  if (c === 'â') return 'ớ..'
  if (c === 'i') return 'y..' // "i" bị đọc kiểu tiếng Anh ("ai")
  if (c === 'ynh') return 'Inh.'
  return themSac(c).padEnd(3, '.')
}

export const uocTinhUSD = (chu: readonly string[]) => chu.reduce((s, c) => s + [...vanBanDoc(c)].length, 0) * USD_MOI_KY_TU

export interface NhomThieu { id: string; ten: string; chu: string[] }

/** Từ, câu chưa có bản thu: theo bài học, truyện, trò chơi; thêm câu app từng phải đọc bằng giọng máy. */
export function timChuThieu(canCo: readonly NhomThu[], daCo: (chu: string) => boolean, daNghe: readonly string[] = []): NhomThieu[] {
  const nhom: NhomThieu[] = []
  const thay = new Set<string>()
  for (const n of canCo) {
    const chu = n.muc.map((m) => m.chu).filter((c) => { thay.add(khoaAm(c)); return !daCo(c) })
    if (chu.length) nhom.push({ id: n.id, ten: n.ten, chu })
  }
  const khac: string[] = []
  for (const c of daNghe) {
    const k = khoaAm(c)
    if (!k || thay.has(k) || daCo(c)) continue
    thay.add(k)
    khac.push(c)
  }
  if (khac.length) nhom.unshift({ id: 'da-nghe', ten: 'Câu khác app vừa đọc bằng giọng máy', chu: khac })
  return nhom
}

/** Lỗi làm mọi lần gọi sau cũng hỏng (sai khoá, hết tiền): dừng luôn, không thử tiếp. */
export class LoiDung extends Error {}

export async function goiFpt(chu: string, khoa: string, tc: { giong?: string; model?: string; tin?: AbortSignal; cho?: (ms: number) => Promise<void> } = {}): Promise<Uint8Array> {
  const cho = tc.cho ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)))
  for (let lan = 1; ; lan++) {
    const r = await fetch(API_FPT, {
      method: 'POST',
      headers: { Authorization: `Bearer ${khoa}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: tc.model ?? MODEL_FPT, voice: tc.giong ?? GIONG_FPT, input: vanBanDoc(chu), response_format: 'mp3' }),
      signal: tc.tin,
    })
    if (r.ok && !(r.headers.get('content-type') ?? '').includes('json')) return new Uint8Array(await r.arrayBuffer())
    if ((r.status === 429 || r.status >= 500) && lan < 4) { await cho(1000 * 2 ** lan); continue }
    if (r.status === 401 || r.status === 403) throw new LoiDung('FPT không nhận khoá này. Kiểm tra lại khoá API.')
    if (r.status === 402) throw new LoiDung('Tài khoản FPT đã hết tiền. Nạp thêm rồi bấm tạo tiếp.')
    throw new Error(`FPT báo lỗi ${r.status}: ${(await r.text()).slice(0, 150)}`)
  }
}

/** Chạy lần lượt nhiều việc cùng lúc; dừng khi gặp LoiDung, khi bị huỷ hoặc quá nhiều lỗi. */
export async function chayHang(ds: readonly string[], viec: (chu: string) => Promise<void>, tin: AbortSignal, soLuong = 4): Promise<{ xong: number; loi: { chu: string; bao: string }[]; dung?: string }> {
  const hang = [...ds]
  const loi: { chu: string; bao: string }[] = []
  let xong = 0
  let dung: string | undefined
  const tho = async () => {
    while (!tin.aborted && dung === undefined) {
      const chu = hang.shift()
      if (chu === undefined) return
      try { await viec(chu); xong++ } catch (e) {
        if (tin.aborted) return
        const bao = (e as Error).message
        if (e instanceof LoiDung) dung = bao
        else if (loi.push({ chu, bao }) >= 10) dung = `Nhiều lỗi quá nên tạm dừng. Lỗi cuối: ${bao}`
      }
    }
  }
  await Promise.all(Array.from({ length: soLuong }, tho))
  return { xong, loi, dung }
}
