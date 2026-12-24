/**
 * Tập phát âm: mỗi âm có khẩu hình (môi), chỗ đặt lưỡi, đường hơi và lời dặn.
 * Âm vị theo giọng miền Nam như giọng đọc của app (d, gi là âm mặt lưỡi, có phân biệt s–x, tr–ch).
 * Nguồn đối chiếu vị trí cấu âm: en.wikipedia.org/wiki/Vietnamese_phonology.
 * Hàm thuần, test được.
 */
import type { DuLieuApp } from '../du-lieu.ts'
import type { Tieng } from '../engine/noi-dung.ts'
import { apLop, theoLop } from './lop-de.ts'
import { chayMayGhep } from './may-ghep.ts'

/** Khẩu hình nhìn từ ngoài: tên ảnh trong public/mieng/. */
export const KHAU_HINH = ['nghi', 'a', 'e', 'e2', 'i', 'u2', 'o3', 'o', 'o2', 'u', 'moi', 'rang-moi', 'dau-luoi', 'l', 'x', 's', 'mat-luoi', 'cuoi-luoi', 'h'] as const
export type KhauHinh = (typeof KHAU_HINH)[number]

/** Chỗ đặt lưỡi nhìn nghiêng (xem hinh-cat.ts). */
export type Luoi = 'nghi' | 'thap' | 'e' | 'e2' | 'i' | 'o3' | 'u2' | 'u' | 'o2' | 'o' | 'loi' | 'rang' | 'l' | 'x' | 's' | 'tr' | 'r' | 'd' | 'ch' | 'c' | 'kh'

/** Hơi: chặn lại, ra miệng, ra mạnh, ra mũi, hít vào bằng mũi. */
export type Hoi = 'khong' | 'mieng' | 'manh' | 'mui' | 'hit'

export interface Dang {
  hinh: KhauHinh
  luoi: Luoi
  hoi: Hoi
  /** Cổ họng rung (âm có tiếng). */
  rung: boolean
  /** Giữ bao lâu (ms) khi chạy trong một tiếng. */
  giu: number
}

const d = (hinh: KhauHinh, luoi: Luoi, hoi: Hoi, rung: boolean, giu: number): Dang => ({ hinh, luoi, hoi, rung, giu })

export const NGHI: Dang = d('nghi', 'nghi', 'khong', false, 0)

const NGUYEN_AM: Record<string, Dang> = {
  a: d('a', 'thap', 'mieng', true, 300), ă: d('a', 'thap', 'mieng', true, 220),
  e: d('e', 'e', 'mieng', true, 300), ê: d('e2', 'e2', 'mieng', true, 300), i: d('i', 'i', 'mieng', true, 300), y: d('i', 'i', 'mieng', true, 300),
  ơ: d('o3', 'o3', 'mieng', true, 300), â: d('o3', 'o3', 'mieng', true, 220), ư: d('u2', 'u2', 'mieng', true, 300),
  o: d('o', 'o', 'mieng', true, 300), ô: d('o2', 'o2', 'mieng', true, 300), u: d('u', 'u', 'mieng', true, 300),
}

const PHU_AM: Record<string, Dang> = {
  m: d('moi', 'nghi', 'mui', true, 320), b: d('moi', 'nghi', 'khong', true, 220), p: d('moi', 'nghi', 'khong', false, 220),
  ph: d('rang-moi', 'nghi', 'manh', false, 320), v: d('rang-moi', 'nghi', 'mieng', true, 320),
  n: d('dau-luoi', 'loi', 'mui', true, 320), đ: d('dau-luoi', 'loi', 'khong', true, 220), t: d('dau-luoi', 'rang', 'khong', false, 220),
  th: d('dau-luoi', 'rang', 'manh', false, 320), l: d('l', 'l', 'mieng', true, 320),
  x: d('x', 'x', 'manh', false, 340), s: d('s', 's', 'manh', false, 340), r: d('s', 'r', 'mieng', true, 340), tr: d('s', 'tr', 'khong', false, 240),
  d: d('mat-luoi', 'd', 'mieng', true, 260), ch: d('mat-luoi', 'ch', 'khong', false, 240), nh: d('mat-luoi', 'ch', 'mui', true, 320),
  c: d('cuoi-luoi', 'c', 'khong', false, 220), qu: d('u', 'c', 'khong', false, 260), kh: d('cuoi-luoi', 'kh', 'manh', false, 340),
  g: d('cuoi-luoi', 'kh', 'mieng', true, 300), ng: d('cuoi-luoi', 'c', 'mui', true, 320), h: d('h', 'o3', 'manh', false, 300),
}
/** Các cách viết khác của cùng một âm. */
const CUNG_AM: Record<string, string> = { k: 'c', gh: 'g', ngh: 'ng', gi: 'd', q: 'c' }

const AM_DAU = /^(ngh|ng|gh|gi(?=[aăâeêioôơuưy])|qu|ph|th|tr|ch|nh|kh|[bcdđghklmnpqrstvx])/
const boThanh = (s: string) => s.normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '').normalize('NFC').toLowerCase()

/** Tách một tiếng (đã bỏ dấu thanh) thành âm đầu, các nguyên âm, âm cuối. */
export function tachAm(tieng: string): { dau: string; giua: string[]; cuoi: string } {
  let s = boThanh(tieng).replace(/[^a-zăâđêôơư]/g, '')
  let dau = AM_DAU.exec(s)?.[0] ?? ''
  s = s.slice(dau.length)
  // gì, gìn: chữ i vừa thuộc gi vừa là vần.
  if (dau === 'g' && s.startsWith('i')) dau = 'gi'
  const cuoi = /(ch|ng|nh|[cmnpt])$/.exec(s)?.[0] ?? ''
  return { dau, giua: [...s.slice(0, s.length - cuoi.length)], cuoi }
}

/** Dãy khẩu hình khi đọc một nhịp ("bờ", "ang", "huyền", "bà"). */
export function dangCuaTieng(nhip: string): Dang[] {
  const ra: Dang[] = []
  for (const tieng of nhip.split(/\s+/).filter(Boolean)) {
    const { dau, giua, cuoi } = tachAm(tieng)
    const phu = PHU_AM[CUNG_AM[dau] ?? dau]
    if (phu) ra.push(phu)
    giua.forEach((c, i) => {
      const truoc = giua[i - 1]
      let k = c
      // ia, ua, ưa: chữ a cuối đọc như ơ. oa, oe: chữ o đọc tròn môi như u. ao, eo: chữ o cuối cũng vậy.
      if (c === 'a' && i === giua.length - 1 && !cuoi && 'iuư'.includes(truoc ?? '-')) k = 'ơ'
      if (c === 'o' && ((i === 0 && 'aăe'.includes(giua[1] ?? '-')) || (i > 0 && i === giua.length - 1))) k = 'u'
      const dang = NGUYEN_AM[k]
      if (dang) ra.push(giua.length > 1 ? { ...dang, giu: 190 } : dang)
    })
    const c = cuoi && PHU_AM[cuoi]
    // Âm cuối m, n, ng, nh hơi ra mũi; p, t, c, ch thì chặn hơi lại. ong, ôc, ung… khép thêm môi.
    if (c) ra.push({ ...c, hinh: 'oôu'.includes(giua.at(-1) ?? '-') && (cuoi === 'ng' || cuoi === 'c') ? 'moi' : c.hinh, giu: 320 })
  }
  return ra
}

/**
 * Lịch đổi khẩu hình khi đọc `cau` trong `ms`: mỗi khẩu hình bắt đầu lúc nào, cuối cùng khép miệng.
 * Đọc nhanh quá thì bỏ bớt âm khó thấy (giữ nguyên âm rồi tới âm môi) để miệng không giật.
 */
export function lichDang(cau: string, ms: number, toiThieu = 100): { luc: number; dang: Dang }[] {
  const ds = cau.split(/\s+/).flatMap((t) => dangCuaTieng(t).map((x, _, het) => {
    const am = !Object.values(PHU_AM).some((p) => p.hinh === x.hinh && p.luoi === x.luoi)
    const tatCa = het.length === 1
    return { x, uuTien: am || tatCa ? 2 : x.hinh === 'moi' || x.hinh === 'rang-moi' ? 1 : 0 }
  }))
  if (!ds.length) return []
  let giu = ds
  for (let bac = 1; bac <= 2 && ms / giu.length < toiThieu; bac++) giu = ds.filter((d) => d.uuTien >= bac)
  if (!giu.length) giu = ds
  const tong = giu.reduce((a, d) => a + d.x.giu, 0)
  let luc = 0
  const lich = giu.map(({ x }) => {
    const dai = (x.giu / tong) * ms
    const muc = { luc, dang: { ...x, giu: dai } }
    luc += dai
    return muc
  })
  return [...lich, { luc: ms, dang: NGHI }]
}

export interface AmTap {
  /** Khoá lưu tiến độ, cũng là chữ hiện to. */
  chu: string
  /** Các chữ khác viết cùng âm này (k, gh…). */
  cung?: string[]
  /** Tiếng app đọc mẫu. */
  doc: string
  dang: Dang
  /** Lời dặn bé, một câu, đọc to. */
  loi: string
  moi: string
  luoi: string
  hoi: string
  /** Mẹo để ba mẹ thử cùng bé. */
  meo: string
}

export interface NhomAm { id: string; ten: string; am: AmTap[] }

const nguyen = (chu: string, doc: string, loi: string, moi: string, luoi: string, meo: string, hoi = 'Hơi ra đều bằng miệng, cổ họng rung.'): AmTap =>
  ({ chu, doc, dang: NGUYEN_AM[chu], loi, moi, luoi, hoi, meo })
const phu = (chu: string, doc: string, loi: string, moi: string, luoi: string, hoi: string, meo: string, cung?: string[]): AmTap =>
  ({ chu, doc, dang: PHU_AM[CUNG_AM[chu] ?? chu], loi, moi, luoi, hoi, meo, cung })

/** Xếp từ âm dễ nhìn miệng tới âm khó. */
export const NHOM_AM: NhomAm[] = [
  { id: 'nguyen-am', ten: 'Mở miệng', am: [
    nguyen('a', 'a', 'Con há miệng thật to', 'Há to, môi thả lỏng.', 'Nằm thấp và phẳng trong miệng.', 'Chơi bác sĩ khám họng, cùng bé nói a thật dài.'),
    nguyen('o', 'o', 'Con há miệng tròn to', 'Tròn, mở rộng.', 'Lùi về phía sau, để thấp.', 'Dùng ngón tay vẽ một vòng tròn to trước miệng.'),
    nguyen('ô', 'ô', 'Con làm miệng tròn nhỏ lại', 'Tròn, nhỏ hơn khi nói o.', 'Lùi về phía sau, nâng vừa.', 'Nói o rồi ô, cho bé thấy vòng môi nhỏ dần.'),
    nguyen('u', 'u', 'Con chu môi ra trước', 'Chúm nhỏ, đưa ra trước.', 'Lùi về phía sau, nâng cao.', 'Chơi làm tàu hoả tu tu.'),
    nguyen('ơ', 'ơ', 'Con hé miệng, để môi thả lỏng', 'Hé vừa, không tròn, không cười.', 'Nằm giữa miệng, thả lỏng.', 'Nói ô rồi ơ: chỉ có môi thôi chúm lại.'),
    nguyen('ư', 'ư', 'Con hé răng, đừng chu môi', 'Hơi dẹt, không tròn.', 'Lùi về phía sau, nâng cao.', 'Nói u rồi ư: lưỡi để yên, chỉ bỏ chu môi.'),
    nguyen('i', 'i', 'Con cười để hé răng', 'Kéo sang hai bên như cười.', 'Thân lưỡi nâng cao về phía trước, đầu lưỡi ở sau răng dưới.', 'Cùng bé cười trước gương rồi nói i.'),
    nguyen('ê', 'ê', 'Con cười nhẹ, hé miệng', 'Hơi kéo sang hai bên, mở hơn i.', 'Nâng vừa ở phía trước.', 'Nói i rồi ê: hàm hạ xuống một chút.'),
    nguyen('e', 'e', 'Con cười và mở miệng rộng hơn', 'Kéo sang hai bên, mở rộng hơn ê.', 'Phía trước, để thấp.', 'Nói i, ê, e: miệng mở dần.'),
    nguyen('ă', 'á', 'Con há to và nói thật ngắn', 'Há to như a.', 'Nằm thấp như a.', 'Vỗ tay một cái thật nhanh khi nói.', 'Hơi ra thật ngắn rồi dừng.'),
    nguyen('â', 'ớ', 'Con hé miệng và nói thật ngắn', 'Hé vừa như ơ.', 'Nằm giữa miệng như ơ.', 'Vỗ tay một cái thật nhanh khi nói.', 'Hơi ra thật ngắn rồi dừng.'),
  ] },
  { id: 'moi', ten: 'Âm bằng môi', am: [
    phu('m', 'mờ', 'Con mím môi, để hơi ra mũi', 'Mím kín.', 'Để yên.', 'Hơi ra bằng mũi, cổ họng rung.', 'Đặt ngón tay lên cánh mũi bé để thấy mũi rung khi ngân m.'),
    phu('b', 'bờ', 'Con mím môi rồi bật ra', 'Mím kín rồi mở bật ra.', 'Để yên.', 'Hơi bị môi chặn lại rồi ra khi mở môi, cổ họng rung.', 'Chơi ba ba ba, nhìn môi nhau chạm vào rồi mở.'),
    phu('p', 'pờ', 'Con mím môi rồi bật hơi nhẹ', 'Mím kín rồi mở bật ra.', 'Để yên.', 'Hơi bị môi chặn lại, cổ họng không rung.', 'Chữ p thường đứng cuối tiếng: dép, bắp. Mím môi lại và dừng.'),
    phu('ph', 'phờ', 'Con cắn nhẹ môi dưới rồi thổi hơi', 'Răng trên chạm nhẹ môi dưới.', 'Để yên.', 'Hơi thổi qua khe giữa răng và môi, cổ họng không rung.', 'Để lòng bàn tay trước miệng, bé sẽ thấy hơi mát.'),
    phu('v', 'vờ', 'Con cắn nhẹ môi dưới rồi rung giọng', 'Răng trên chạm nhẹ môi dưới.', 'Để yên.', 'Hơi ra qua khe giữa răng và môi, cổ họng rung.', 'Đặt tay lên cổ: nói ph thì im, nói v thì cổ rung.'),
  ] },
  { id: 'dau-luoi', ten: 'Âm bằng đầu lưỡi', am: [
    phu('n', 'nờ', 'Con đưa đầu lưỡi lên sau răng trên, để hơi ra mũi', 'Hé, thả lỏng.', 'Đầu lưỡi chạm nướu sau răng cửa trên.', 'Hơi ra bằng mũi, cổ họng rung.', 'Nói n thật dài rồi bịt nhẹ mũi mình: tiếng sẽ tắt.'),
    phu('đ', 'đờ', 'Con đưa đầu lưỡi lên sau răng trên rồi thả xuống', 'Hé, thả lỏng.', 'Đầu lưỡi chạm nướu sau răng cửa trên rồi hạ nhanh.', 'Hơi bị lưỡi chặn lại rồi ra khi hạ lưỡi, cổ họng rung.', 'Chơi gõ trống đa đa đa.'),
    phu('t', 'tờ', 'Con chạm đầu lưỡi vào răng trên rồi thả ra', 'Hé, thả lỏng.', 'Đầu lưỡi chạm sau răng cửa trên rồi hạ nhanh.', 'Hơi bị lưỡi chặn lại rồi ra nhẹ, cổ họng không rung.', 'Chơi tí ta tí tách như giọt nước.'),
    phu('th', 'thờ', 'Con chạm đầu lưỡi vào răng trên rồi thổi hơi ra', 'Hé, thả lỏng.', 'Đầu lưỡi chạm sau răng cửa trên rồi hạ xuống.', 'Bật hơi mạnh ra miệng, cổ họng không rung.', 'Để mảnh giấy mỏng trước miệng: nói th giấy bay, nói t giấy gần như đứng yên.'),
    phu('l', 'lờ', 'Con cong đầu lưỡi lên rồi thả xuống', 'Mở vừa.', 'Đầu lưỡi chạm nướu sau răng cửa trên, hai bên lưỡi để hở.', 'Hơi ra hai bên lưỡi, cổ họng rung.', 'Hát la la la trước gương, nhìn đầu lưỡi lên xuống.'),
  ] },
  { id: 'mat-luoi', ten: 'Âm bằng mặt lưỡi', am: [
    phu('d', 'dờ', 'Con nâng mặt lưỡi lên gần vòm miệng', 'Hé, hơi dẹt.', 'Mặt lưỡi nâng gần vòm miệng, đầu lưỡi để thấp.', 'Hơi ra đều bằng miệng, cổ họng rung.', 'Nói i rồi trượt nhanh sang ơ, bé sẽ ra gần đúng dờ. Đây là cách đọc miền Nam.', ['gi']),
    phu('ch', 'chờ', 'Con áp mặt lưỡi lên vòm miệng rồi bật ra', 'Hé, hơi dẹt.', 'Mặt lưỡi áp vào vòm miệng rồi hạ nhanh.', 'Hơi bị lưỡi chặn lại rồi ra khi hạ lưỡi, cổ họng không rung.', 'Chơi gọi gà: chiếp chiếp chiếp.'),
    phu('nh', 'nhờ', 'Con áp mặt lưỡi lên vòm miệng, để hơi ra mũi', 'Hé, hơi dẹt.', 'Mặt lưỡi áp vào vòm miệng.', 'Hơi ra bằng mũi, cổ họng rung.', 'Giả vờ nhai kẹo nhóp nhép: nhăm nhăm.'),
  ] },
  { id: 'cuong-luoi', ten: 'Âm ở cuống lưỡi, họng', am: [
    phu('c', 'cờ', 'Con nâng cuống lưỡi lên rồi bật ra', 'Mở vừa.', 'Cuống lưỡi chạm phía sau vòm miệng, đầu lưỡi để thấp.', 'Hơi bị chặn ở phía sau rồi bật ra, cổ họng không rung.', 'Chơi gà kêu cục cục cục.', ['k']),
    phu('qu', 'quờ', 'Con chu môi rồi bật ra', 'Chúm lại rồi mở ra.', 'Cuống lưỡi nâng lên phía sau.', 'Hơi bật ra cùng lúc mở môi.', 'Giả làm quạ kêu quạ quạ.'),
    phu('g', 'gờ', 'Con nâng cuống lưỡi lên và rung cổ họng', 'Mở vừa.', 'Cuống lưỡi nâng gần phía sau vòm miệng.', 'Hơi ra qua khe hẹp ở phía sau, cổ họng rung.', 'Đặt tay lên cổ bé để thấy cổ rung khi nói gờ.', ['gh']),
    phu('ng', 'ngờ', 'Con nâng cuống lưỡi lên, để hơi ra mũi', 'Mở vừa.', 'Cuống lưỡi chạm phía sau vòm miệng.', 'Hơi ra bằng mũi, cổ họng rung.', 'Ngân ng như tiếng chuông boong, tay đặt trên cánh mũi.', ['ngh']),
    phu('kh', 'khờ', 'Con nâng cuống lưỡi lên rồi đẩy hơi ra', 'Mở vừa.', 'Cuống lưỡi nâng gần phía sau vòm miệng, chừa một khe hẹp.', 'Đẩy hơi mạnh qua khe hẹp, cổ họng không rung.', 'Hà hơi lên gương như để lau kính, rồi nâng cuống lưỡi cao hơn.'),
    phu('h', 'hờ', 'Con há miệng rồi hà hơi ra', 'Mở vừa, thả lỏng.', 'Nằm yên giữa miệng.', 'Hơi ra từ họng, nhẹ và ấm, cổ họng không rung.', 'Hà hơi vào lòng bàn tay cho ấm.'),
  ] },
  { id: 'xi-hoi', ten: 'Xì hơi, cong lưỡi', am: [
    phu('x', 'xờ', 'Con khép răng rồi xì hơi ra', 'Hơi cười, hai hàm răng gần chạm nhau.', 'Đầu lưỡi ở sau răng, chừa một khe hẹp.', 'Hơi xì qua khe răng, cổ họng không rung.', 'Chơi làm bánh xe xì hơi: x x x.'),
    phu('s', 'sờ', 'Con cong đầu lưỡi lên rồi xì hơi ra', 'Hơi chu ra trước.', 'Đầu lưỡi cong lên phía sau nướu, chừa một khe hẹp.', 'Hơi xì ra mạnh, cổ họng không rung.', 'Đưa ngón tay lên miệng: suỵt. Âm này khó, bé nói gần giống x là bình thường.'),
    phu('r', 'rờ', 'Con cong đầu lưỡi lên và rung giọng', 'Hơi chu ra trước.', 'Đầu lưỡi cong lên phía sau nướu, không chạm hẳn.', 'Hơi ra đều qua đầu lưỡi, cổ họng rung.', 'Chơi làm xe máy rừm rừm. Âm này thường nói rõ muộn hơn âm khác.'),
    phu('tr', 'trờ', 'Con cong đầu lưỡi lên rồi bật ra', 'Hơi chu ra trước.', 'Đầu lưỡi cong lên chạm phía sau nướu rồi hạ nhanh.', 'Hơi bị lưỡi chặn lại rồi bật ra, cổ họng không rung.', 'Nói ch trước cho quen rồi cong đầu lưỡi thêm.'),
  ] },
]

export const CAC_AM: AmTap[] = NHOM_AM.flatMap((n) => n.am)

/** Các ô ba mẹ sửa được của một âm: chỉ lời dặn. Khẩu hình và chỗ đặt lưỡi giữ theo app. */
export const O_AM = ['loi', 'moi', 'luoi', 'hoi', 'meo'] as const
/** Các âm đang dùng, tính cả phần ba mẹ sửa, ẩn. */
export const nhomAm = theoLop(['phat-am'], (lop): NhomAm[] => NHOM_AM.map((n) => ({
  ...n, am: apLop(n.am, (a) => a.chu, lop('phat-am'), (o, _id, goc) => ({ ...goc!, ...Object.fromEntries(O_AM.map((k) => [k, String(o[k])])) })),
})).filter((n) => n.am.length))
export const cacAm = theoLop(['phat-am'], (): AmTap[] => nhomAm().flatMap((n) => n.am))

/** Ảnh khẩu hình đại diện của một âm (dùng ở ô chọn). */
export const timAm = (chu: string): AmTap | undefined => CAC_AM.find((a) => a.chu === chu || a.cung?.includes(chu))

/** Một tiếng để đánh vần: các nhịp đọc, tiếng cả từ. */
export interface TiengDanhVan { t: Tieng; nhip: string[] }

export function danhVanCua(dl: DuLieuApp, t: Tieng): TiengDanhVan {
  const kq = chayMayGhep(dl, t.amDau, t.van, t.thanh)
  return { t, nhip: kq?.hopLe ? [...kq.nhipVan, ...kq.nhip] : [t.tieng] }
}

/** Vài tiếng quen thuộc có âm này để đánh vần: ưu tiên tiếng có hình, vần ngắn, mỗi vần một tiếng. */
export function tiengCoAm(dl: DuLieuApp, am: AmTap, toiDa = 4): TiengDanhVan[] {
  const chu = [am.chu, ...(am.cung ?? [])]
  const nguyenAm = am.chu in NGUYEN_AM
  const hop = (t: Tieng) => {
    if (am.chu === 'p') return t.van.endsWith('p')
    return nguyenAm ? tachAm(t.van).giua.join('') === am.chu && t.amDau !== 'qu' : chu.includes(t.amDau)
  }
  const diem = (t: Tieng) => (t.hinh ? 0 : 20) + t.van.length * 6 + (t.thanh === 'ngang' ? 0 : 1)
  const ds = dl.tieng.filter((t) => t.muc === 'thong_dung' && hop(t)).map((t, i) => ({ t, k: diem(t) * 10000 + i })).sort((a, b) => a.k - b.k)
  const ra: Tieng[] = []
  const daCo = new Set<string>()
  for (const { t } of ds) {
    const khoa = nguyenAm ? t.amDau : t.van
    if (daCo.has(khoa)) continue
    daCo.add(khoa)
    ra.push(t)
    if (ra.length === toiDa) break
  }
  return ra.map((t) => danhVanCua(dl, t))
}

export interface PhaHoi { loi: string; giay: number; dang: Dang; vao: boolean }
export interface BaiHoi { id: string; ten: string; hinh: string; pha: PhaHoi[]; meo: string }

const HIT: PhaHoi = { loi: 'Con hít vào bằng mũi', giay: 3, dang: { ...NGHI, hoi: 'hit' }, vao: true }
export const SO_LUOT_HOI = 3

/** Tập lấy hơi: hít bằng mũi, đẩy hơi ra bằng miệng, rồi đưa hơi vào tiếng nói. */
export const BAI_HOI: BaiHoi[] = [
  { id: 'hit-tho', ten: 'Hít vào, thở ra', hinh: '🎈', meo: 'Đặt tay bé lên bụng: hít vào bụng phình ra, thở ra bụng xẹp xuống. Vai để yên.',
    pha: [HIT, { loi: 'Con thở ra bằng miệng', giay: 4, dang: d('o3', 'o3', 'mieng', false, 0), vao: false }] },
  { id: 'thoi-nen', ten: 'Thổi nến', hinh: '🕯️', meo: 'Giơ một ngón tay làm cây nến cho bé thổi. Hơi ra dài và đều, không cần thổi mạnh.',
    pha: [HIT, { loi: 'Con chu môi thổi nến', giay: 4, dang: d('u', 'u', 'manh', false, 0), vao: false }] },
  { id: 'xi-hoi', ten: 'Xì hơi thật dài', hinh: '🛞', meo: 'Giả làm bánh xe xì hơi. Ba mẹ xì cùng bé, xem ai xì được dài.',
    pha: [HIT, { loi: 'Con khép răng, xì hơi ra', giay: 4, dang: PHU_AM.x, vao: false }] },
  { id: 'noi-dai', ten: 'Nói a thật dài', hinh: '😮', meo: 'Đây là lúc đưa hơi vào tiếng nói. Bé nói được một hơi ngắn cũng tốt, lần sau dài thêm.',
    pha: [HIT, { loi: 'Con nói a thật dài', giay: 4, dang: NGUYEN_AM.a, vao: false }] },
]

/** Các câu cố định của khu này, cho Phòng thu và Tạo giọng đọc. */
export function loiPhatAm(): string[] {
  return [
    'Lấy hơi', 'Con nhìn miệng rồi nói theo nhé', 'Con nhìn miệng mình trong gương nhé', 'Mình đánh vần nhé',
    ...cacAm().flatMap((a) => [a.doc, a.loi, `Âm ${a.doc}`]),
    ...BAI_HOI.flatMap((b) => [b.ten, ...b.pha.map((p) => p.loi)]),
  ]
}
