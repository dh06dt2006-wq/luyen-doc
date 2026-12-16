/**
 * Nhắc giờ học. Web app trên iPhone/iPad không tự gửi thông báo được nếu không có
 * máy chủ, nên app tạo một file lịch (.ics) lặp lại hằng tuần: ba mẹ thêm vào
 * app Lịch của máy một lần, máy sẽ tự nhắc đúng giờ kể cả khi app đang tắt.
 * Trong app: tới giờ mà hôm nay bé chưa học thì trang chủ hiện lời nhắc.
 * Hàm thuần (trừ phần localStorage cuối file), test được.
 */

/** Thứ theo chuẩn iCalendar, T2 → CN. */
export const THU_ICS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'] as const
export type ThuIcs = (typeof THU_ICS)[number]
export const TEN_THU: Record<ThuIcs, string> = { MO: 'T2', TU: 'T3', WE: 'T4', TH: 'T5', FR: 'T6', SA: 'T7', SU: 'CN' }

export interface NhacGio {
  /** "HH:MM" theo giờ trên máy. */
  gio: string
  thu: ThuIcs[]
  /** Báo trước bao nhiêu phút (0 = đúng giờ). */
  baoTruoc: 0 | 5 | 10 | 15
}

export const NHAC_MAC_DINH: NhacGio = { gio: '19:00', thu: ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'], baoTruoc: 0 }

export function hopNhacGio(goc: unknown): NhacGio | undefined {
  if (!goc || typeof goc !== 'object') return undefined
  const d = goc as Record<string, unknown>
  const gio = typeof d.gio === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(d.gio) ? d.gio : undefined
  const thu = Array.isArray(d.thu) ? THU_ICS.filter((t) => (d.thu as unknown[]).includes(t)) : []
  if (!gio || !thu.length) return undefined
  const baoTruoc = [0, 5, 10, 15].includes(Number(d.baoTruoc)) ? (Number(d.baoTruoc) as NhacGio['baoTruoc']) : 0
  return { gio, thu, baoTruoc }
}

/** Escape chữ theo RFC 5545 (\\, ;, , và xuống dòng). */
function escIcs(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
}

/** Gấp dòng dài quá 75 byte (RFC 5545 §3.1), không cắt giữa ký tự UTF-8. */
export function gapDong(dong: string): string {
  const enc = new TextEncoder()
  const ra: string[] = []
  let hien = ''
  let byte = 0
  for (const c of dong) {
    const n = enc.encode(c).length
    const gioiHan = ra.length ? 74 : 75 // dòng tiếp có 1 khoảng trắng đầu
    if (byte + n > gioiHan) { ra.push(hien); hien = ''; byte = 0 }
    hien += c
    byte += n
  }
  ra.push(hien)
  return ra.join('\r\n ')
}

const p2 = (n: number) => String(n).padStart(2, '0')

/** Ngày bắt đầu: lần nhắc đầu tiên từ `tu` trở đi rơi vào một thứ đã chọn. */
export function ngayBatDau(nhac: NhacGio, tu: Date): Date {
  const [h, m] = nhac.gio.split(':').map(Number)
  for (let i = 0; i < 8; i++) {
    const d = new Date(tu.getFullYear(), tu.getMonth(), tu.getDate() + i, h, m)
    const thu = THU_ICS[(d.getDay() + 6) % 7]
    if (nhac.thu.includes(thu) && d.getTime() > tu.getTime()) return d
  }
  return new Date(tu.getFullYear(), tu.getMonth(), tu.getDate() + 1, h, m)
}

/**
 * File lịch: một sự kiện 15 phút lặp hằng tuần vào các thứ đã chọn, có chuông.
 * Giờ "trôi" (không kèm múi giờ) để máy luôn nhắc theo giờ đang dùng.
 */
export function taoFileLich(nhac: NhacGio, tenBe: string, urlApp: string, bayGio = new Date()): string {
  const d = ngayBatDau(nhac, bayGio)
  const dtStart = `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}T${p2(d.getHours())}${p2(d.getMinutes())}00`
  const u = bayGio
  const dtStamp = `${u.getUTCFullYear()}${p2(u.getUTCMonth() + 1)}${p2(u.getUTCDate())}T${p2(u.getUTCHours())}${p2(u.getUTCMinutes())}${p2(u.getUTCSeconds())}Z`
  const dong = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Luyen Doc//Nhac gio hoc//VI',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:nhac-gio-${u.getTime()}@luyen-doc`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    'DURATION:PT15M',
    `RRULE:FREQ=WEEKLY;BYDAY=${nhac.thu.join(',')}`,
    `SUMMARY:${escIcs(`📖 Giờ tập đọc của ${tenBe}`)}`,
    `DESCRIPTION:${escIcs(`Mở app Luyện Đọc cùng bé: ${urlApp}`)}`,
    `URL:${urlApp}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escIcs(`Đến giờ tập đọc của ${tenBe}`)}`,
    `TRIGGER:${nhac.baoTruoc ? `-PT${nhac.baoTruoc}M` : 'PT0M'}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return dong.map(gapDong).join('\r\n') + '\r\n'
}

/** Đã tới giờ học hôm nay chưa (thứ hôm nay có trong lịch và đã qua giờ hẹn). */
export function denGioHoc(nhac: NhacGio | undefined, bayGio = new Date()): boolean {
  if (!nhac) return false
  const thu = THU_ICS[(bayGio.getDay() + 6) % 7]
  if (!nhac.thu.includes(thu)) return false
  const [h, m] = nhac.gio.split(':').map(Number)
  return bayGio.getHours() * 60 + bayGio.getMinutes() >= h * 60 + m
}

const KHOA = 'luyen-doc:nhac-gio'

export function docNhacGio(): NhacGio | undefined {
  try { return hopNhacGio(JSON.parse(localStorage.getItem(KHOA) ?? 'null')) } catch { return undefined }
}

export function luuNhacGio(nhac: NhacGio | undefined): void {
  try {
    if (nhac) localStorage.setItem(KHOA, JSON.stringify(nhac))
    else localStorage.removeItem(KHOA)
  } catch { /* bỏ qua */ }
}
