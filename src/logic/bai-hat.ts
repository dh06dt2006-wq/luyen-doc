/**
 * Học hát: bài hát có lời chạy theo nhạc và karaoke.
 *
 * BẢN QUYỀN: repo và bản web công khai nên ở đây chỉ có đồng dao dân gian (giai điệu app tự đặt) và
 * giai điệu nước ngoài đã hết hạn bảo hộ kèm lời Việt app tự viết. Đừng chép lời, nhạc của bài có
 * tác giả vào đây; ba mẹ muốn bài đó thì thêm ở khu người lớn → Bài hát của nhà mình (bai-hat-nha.ts),
 * chỉ nằm trên máy.
 *
 * Giai điệu viết bằng số bậc: 1 = đô, 2 = rê… 7 = si; dấu phẩy sau là thấp một quãng tám ("5,"),
 * dấu nháy là cao một quãng tám ("1'"); ":2" là ngân 2 đơn vị (không ghi là 1). Mỗi nốt hát một tiếng.
 * Hàm thuần, test được.
 */
import { apLop, theoLop, type MucDe } from './lop-de.ts'

export interface Not { /** Số nửa cung tính từ nốt đô của bài. */ cao: number; dai: number }

export interface DieuNhac {
  id: string
  ten: string
  /** Nốt đô của bài (Hz), chọn sao cho cả bài nằm trong tầm giọng trẻ nhỏ. */
  doHz: number
  /** Số đơn vị mỗi phút ở tốc độ vừa, và số đơn vị mỗi ô nhịp. */
  toc: number
  o: number
  cau: string[]
}

const DO = 261.63, RE = 293.66, FA = 349.23

export const CAC_DIEU: readonly DieuNhac[] = [
  { id: 'ngoi-sao', ten: 'Ngôi sao nhỏ (Ah! vous dirai-je, maman)', doHz: DO, toc: 92, o: 4, cau: ['1 1 5 5 6 6 5:2', '4 4 3 3 2 2 1:2', '5 5 4 4 3 3 2:2', '5 5 4 4 3 3 2:2', '1 1 5 5 6 6 5:2', '4 4 3 3 2 2 1:2'] },
  { id: 'chuong-ngan', ten: 'Tiếng chuông ngân (Frère Jacques)', doHz: RE, toc: 92, o: 4, cau: ['1 2 3 1', '1 2 3 1', '3 4 5:2', '3 4 5:2', '5:0.5 6:0.5 5:0.5 4:0.5 3 1', '5:0.5 6:0.5 5:0.5 4:0.5 3 1', '1 5, 1:2', '1 5, 1:2'] },
  { id: 'cuu-con', ten: 'Chú cừu nhỏ (Mary Had a Little Lamb)', doHz: DO, toc: 96, o: 4, cau: ['3 2 1 2 3 3 3:2', '2 2 2:2 3 5 5:2', '3 2 1 2 3 3 3:2', '3 2 2 3 2 1:3'] },
  { id: 'cay-cau', ten: 'Cây cầu (London Bridge)', doHz: DO, toc: 96, o: 4, cau: ['5:1.5 6:0.5 5 4 3 4 5:2', '2 3 4:2 3 4 5:2', '5:1.5 6:0.5 5 4 3 4 5:2', '2:2 5:2 3 1:3'] },
  { id: 'nong-trai', ten: 'Nông trại (Old MacDonald)', doHz: FA, toc: 100, o: 4, cau: ['1 1 1 5, 6, 6, 5,:2', '3 3 2 2 1:4', '1 1 1 5, 6, 6, 5,:2', '3 3 2 2 1:4', '5, 5, 1 1 1:4', '5, 5, 1 1 1:4', '1 1 1:2 1 1 1:2', '1 1 1 5, 6, 6, 5,:2', '3 3 2 2 1:4'] },
  { id: 'cheo-thuyen', ten: 'Chèo thuyền (Row, Row, Row Your Boat)', doHz: DO, toc: 150, o: 6, cau: ['1:3 1:3 1:2 2 3:3', '3:2 2 3:2 4 5:6', "1' 1' 1' 5 5 5 3 3 3 1 1 1", '5:2 4 3:2 2 1:6'] },
  { id: 'niem-vui', ten: 'Niềm vui (Beethoven)', doHz: DO, toc: 96, o: 4, cau: ['3 3 4 5 5 4 3 2', '1 1 2 3 3:1.5 2:0.5 2:2', '3 3 4 5 5 4 3 2', '1 1 2 3 2:1.5 1:0.5 1:2'] },
  // Giai điệu năm nốt app tự đặt cho đồng dao, lên xuống theo dấu thanh của lời.
  { id: 'nu-na', ten: 'Đồng dao: Nu na nu nống', doHz: DO, toc: 100, o: 4, cau: ['3 3 3 5', '5 6 2 3', '3 5 2 1', '2 3 5 1', '2 1 2 5', '3 5 2 3', '3 1 5 1', '1 1 2 3', '1 3 5 2', '1 3 2 1'] },
  { id: 'dung-dang', ten: 'Đồng dao: Dung dăng dung dẻ', doHz: DO, toc: 104, o: 4, cau: ['3 5 3 2', '5 2 3 3', '5 2 1 1', '1 2 1 1', '3 5 1 3', '3 5 3 1', '3 5 2 1', '3 1 3 5', '2 1 2 1', '1 1 3 1'] },
  { id: 'chi-chi', ten: 'Đồng dao: Chi chi chành chành', doHz: DO, toc: 104, o: 4, cau: ['3 3 1 1', '5 3 2 2', '3 1 5 3', '3 3 5 5', '5 5 3 1', '2 1 2 1'] },
  { id: 'keo-cua', ten: 'Đồng dao: Kéo cưa lừa xẻ', doHz: DO, toc: 92, o: 4, cau: ['5 3 1 2', '3 1 1 2', '1 3 5 3', '3 1 2 3', '1 5 5 1'] },
]
export const dieuCua = (id: string): DieuNhac | undefined => CAC_DIEU.find((d) => d.id === id)

const BAC = [0, 2, 4, 5, 7, 9, 11]
export function docNot(cau: string): Not[] {
  return cau.split(' ').map((s) => {
    const m = /^([1-7])([,']?)(?::([\d.]+))?$/.exec(s)
    if (!m) throw new Error(`Nốt viết sai: "${s}"`)
    return { cao: BAC[Number(m[1]) - 1] + (m[2] === ',' ? -12 : m[2] ? 12 : 0), dai: Number(m[3] ?? 1) }
  })
}

export interface BaiHat {
  id: string
  ten: string
  hinh: string
  dieu: string
  /** Mỗi câu một dòng; nhiều lời thì viết nối tiếp, giai điệu tự quay lại từ đầu. */
  loi: string[]
  /** Hình cho từng câu, để bé chưa đọc được vẫn biết đang hát về gì. */
  canh?: string[]
  nguon: string
}

const DONG_DAO = 'Đồng dao Việt Nam. Mỗi vùng hát một khác, ba mẹ sửa lời được.'
const loiMoi = (dieu: string) => `Giai điệu ${dieu}, đã hết hạn bảo hộ. Lời Việt viết riêng cho app.`

export const BAI_HAT: readonly BaiHat[] = [
  {
    id: 'meo-con', ten: 'Mèo con', hinh: '🐱', dieu: 'chuong-ngan', nguon: loiMoi('dân ca Pháp Frère Jacques'),
    loi: ['Mèo con đến rồi', 'Mèo con đến rồi', 'Meo meo meo', 'Meo meo meo', 'Con thích ăn cơm cùng bà', 'Con thích leo lên giường nằm', 'Con mèo con', 'Con mèo con'],
    canh: ['🐱🏠', '🐱🏠', '🐱💬', '🐱💬', '🐱🍚👵', '🐱🛏️', '🐱', '🐱💛'],
  },
  {
    id: 'vit-vang', ten: 'Con vịt vàng', hinh: '🦆', dieu: 'cuu-con', nguon: loiMoi('Mary Had a Little Lamb (thế kỷ 19)'),
    loi: ['Con vịt vàng đi ra ao chơi', 'Bơi bơi bơi, bơi bơi bơi', 'Con vịt vàng đi ra ao chơi', 'Vui cùng bạn, bơi đều đều', 'Con gà vàng đi quanh sân chơi', 'Chíu chíu chíu, chíu chíu chíu', 'Con gà vàng đi quanh sân chơi', 'Đi cùng mẹ, không về muộn'],
    canh: ['🦆🌿', '🦆🌊', '🦆🌿', '🦆🦆🌊', '🐥🏡', '🐥🎵', '🐥🏡', '🐥🐔'],
  },
  {
    id: 'xe-buyt', ten: 'Xe buýt', hinh: '🚌', dieu: 'cay-cau', nguon: loiMoi('dân ca Anh London Bridge'),
    loi: ['Xe buýt đi qua nhà em đây', 'Tin tin tin, tin tin tin', 'Xe buýt đi qua nhà em đây', 'Mời lên xe nào', 'Xe bé đi quanh vườn nhà em', 'Leng leng leng, leng leng leng', 'Xe bé đi quanh vườn nhà em', 'Mời lên xe nào'],
    canh: ['🚌🏠', '🚌📢', '🚌🏠', '👋🚌', '🚲🌳', '🚲🔔', '🚲🌳', '👋🚲'],
  },
  {
    id: 'ngoi-sao', ten: 'Bé đếm sao', hinh: '⭐', dieu: 'ngoi-sao', nguon: loiMoi('dân ca Pháp Ah! vous dirai-je, maman'),
    loi: ['Trời đầy lấp lánh những ánh sao', 'Lấp lánh trông xa như là đèn', 'Bé đếm sao trên cao thật nhiều', 'Bé vẫy tay kêu sao về nhà', 'Trời đầy lấp lánh những ánh sao', 'Lấp lánh trông xa như là đèn'],
    canh: ['🌙✨', '⭐💡', '👧⭐⭐', '👋⭐🏠', '🌙✨', '⭐💡'],
  },
  {
    id: 'cheo-thuyen', ten: 'Chèo thuyền', hinh: '🚣', dieu: 'cheo-thuyen', nguon: loiMoi('Row, Row, Row Your Boat (thế kỷ 19)'),
    loi: ['Chèo thuyền cùng đi chơi', 'Ra dòng sông xanh xanh', 'Tí tí tí, lao xao xao, rào rào rào, đều đều đều', 'Sóng đưa ta về nhà'],
    canh: ['🚣😊', '🏞️', '💧🌊', '🌊🏠'],
  },
  {
    id: 'bo-vang', ten: 'Vườn nhà bà', hinh: '🐄', dieu: 'nong-trai', nguon: loiMoi('dân ca Old MacDonald'),
    loi: ['Bên kia sông là vườn nhà bà', 'I a i a o', 'Nơi đây nuôi một đàn bò vàng', 'I a i a o', 'Bò vàng kêu to ghê', 'Bò vàng kêu vang xa', 'Ò ò ò, ò ò ò', 'Bên kia sông là vườn nhà bà', 'I a i a o'],
    canh: ['🏞️👵🏡', '🎵', '🐄🐄', '🎵', '🐄📢', '🐄📢', '🐄💬', '🏞️👵🏡', '🎵'],
  },
  {
    id: 'nam-tay', ten: 'Nắm tay nhau', hinh: '🤝', dieu: 'niem-vui', nguon: loiMoi('Ode to Joy của Beethoven'),
    loi: ['Nắm tay nhau ta hát vang lên nào', 'Bạn và em vui quá đi thôi', 'Nắng lên cao soi sáng sân trường mình', 'Mình cùng nhau múa ca thật đều'],
    canh: ['🤝🎶', '🧒👧😄', '☀️🏫', '💃🎶'],
  },
  {
    id: 'keo-cua', ten: 'Kéo cưa lừa xẻ', hinh: '🪚', dieu: 'keo-cua', nguon: DONG_DAO,
    loi: ['Kéo cưa lừa xẻ', 'Ông thợ nào khoẻ', 'Về ăn cơm vua', 'Ông thợ nào thua', 'Về bú tí mẹ'],
    canh: ['🪚', '👷💪', '🍚👑', '👷😅', '🤱'],
  },
  {
    id: 'nu-na', ten: 'Nu na nu nống', hinh: '🦶', dieu: 'nu-na', nguon: DONG_DAO,
    loi: ['Nu na nu nống', 'Cái trống nằm trong', 'Con ong nằm ngoài', 'Củ khoai chấm mật', 'Bụt ngồi bụt khóc', 'Con cóc nhảy ra', 'Con gà ú ụ', 'Bà mụ thổi xôi', 'Nhà tôi nấu chè', 'Tè he chân rụt'],
    canh: ['🦶🦶', '🥁', '🐝', '🍠🍯', '😢', '🐸', '🐔', '👵🍚', '🍲', '🦶'],
  },
  {
    id: 'dung-dang', ten: 'Dung dăng dung dẻ', hinh: '👫', dieu: 'dung-dang', nguon: DONG_DAO,
    loi: ['Dung dăng dung dẻ', 'Dắt trẻ đi chơi', 'Đến cửa nhà trời', 'Lạy cậu lạy mợ', 'Cho cháu về quê', 'Cho dê đi học', 'Cho cóc ở nhà', 'Cho gà bới bếp', 'Xì xà xì xụp', 'Ngồi thụp xuống đây'],
    canh: ['👫', '🧒👧', '☁️🚪', '🙏', '🧒🌾', '🐐🎒', '🐸🏠', '🐔🔥', '🍜', '🧎'],
  },
  {
    id: 'chi-chi', ten: 'Chi chi chành chành', hinh: '☝️', dieu: 'chi-chi', nguon: DONG_DAO,
    loi: ['Chi chi chành chành', 'Cái đanh thổi lửa', 'Con ngựa đứt cương', 'Ba vương ngũ đế', 'Cấp kế đi tìm', 'Ù à ù ập'],
    canh: ['☝️✋', '🔥', '🐎', '👑👑👑', '🔍', '✊'],
  },
]

/** Các tiếng của một câu, giữ dấu câu để hiện chữ. */
export const tiengCua = (cau: string): string[] => cau.trim().split(/\s+/).filter(Boolean)
/** Bỏ dấu câu, về chữ thường: "bơi," → "bơi". */
export const tiengTron = (t: string): string => t.normalize('NFC').toLowerCase().replace(/[^\p{L}]/gu, '')

/** Lời có khớp giai điệu không: mỗi câu phải đủ số tiếng của câu nhạc tương ứng. */
export function kiemLoi(dieu: string, loi: readonly string[]): string[] {
  const d = dieuCua(dieu)
  if (!d) return ['Chọn lại giai điệu nhé.']
  return [
    ...loi.flatMap((c, i) => {
      const can = docNot(d.cau[i % d.cau.length]).length
      const co = tiengCua(c).length
      return co === can ? [] : [`Câu ${i + 1} "${c}" có ${co} tiếng, giai điệu cần đúng ${can} tiếng.`]
    }),
    ...(loi.length % d.cau.length ? [`Giai điệu này có ${d.cau.length} câu, lời đang có ${loi.length} câu. Viết đủ ${d.cau.length} câu (hoặc ${d.cau.length * 2} nếu hát hai lời).`] : []),
    ...(loi.length > 24 ? ['Bài dài quá, bớt còn 24 câu nhé.'] : []),
  ]
}

const tuO = (o: MucDe, id: string, goc?: BaiHat): BaiHat => {
  const loi = o.loi as string[]
  return {
    id, ten: String(o.ten), hinh: String(o.hinh), dieu: String(o.dieu), loi,
    canh: goc?.loi.length === loi.length ? goc.canh : undefined,
    nguon: goc?.nguon ?? 'Lời ba mẹ viết.',
  }
}
export const cacBaiHat = theoLop(['bai-hat'], (lop) => apLop(BAI_HAT, (b) => b.id, lop('bai-hat'), tuO).filter((b) => !kiemLoi(b.dieu, b.loi).length))

// ---------- Dòng thời gian ----------

/**
 * `nghe`: hát mẫu cả bài. `tap`: từng câu, app hát rồi tới lượt bé. `karaoke`: chỉ có nhạc, bé hát.
 */
export type CachHat = 'nghe' | 'tap' | 'karaoke'

export interface NotLuc { /** Giây. */ luc: number; dai: number; hz: number; tieng: string }
export interface CauLuc { cau: number; tu: number; den: number; mau: boolean; not: NotLuc[] }
export interface HopAm { luc: number; dai: number; /** Nửa cung của nốt gốc tính từ đô. */ goc: number }
export interface DongThoiGian { doHz: number; phach: number; cau: CauLuc[]; hop: HopAm[]; dem: number[]; giay: number }

/** Nốt của ba hợp âm chính (đô, fa, sol) trong một quãng tám. */
const HOP_AM: readonly { goc: number; not: number[] }[] = [{ goc: 0, not: [0, 4, 7] }, { goc: 5, not: [5, 9, 0] }, { goc: 7, not: [7, 11, 2] }]

/** Chọn hợp âm đệm cho một khoảng: hợp với giai điệu nhất, ưu tiên đô, câu kết luôn về đô. */
function chonHop(not: { luc: number; dai: number; cao: number }[], tu: number, den: number, ket: boolean): number {
  if (ket) return 0
  let hay = 0, diem = -1
  for (const h of HOP_AM) {
    let d = h.goc === 0 ? 0.3 : 0
    for (const n of not) {
      const chung = Math.min(den, n.luc + n.dai) - Math.max(tu, n.luc)
      if (chung > 0 && h.not.includes(((n.cao % 12) + 12) % 12)) d += chung * (n.luc <= tu + 0.01 ? 1.5 : 1)
    }
    if (d > diem) { diem = d; hay = h.goc }
  }
  return hay
}

/** Xếp cả bài lên trục thời gian. `tocDo` 1 là vừa, nhỏ hơn là chậm. */
export function xepBai(bai: Pick<BaiHat, 'dieu' | 'loi'>, cach: CachHat, tocDo = 1): DongThoiGian {
  const d = dieuCua(bai.dieu)
  if (!d) throw new Error('Không có giai điệu này')
  const mot = 60 / (d.toc * tocDo)
  const phach = d.o === 6 ? mot * 3 : mot
  const cau: CauLuc[] = []
  const hop: HopAm[] = []
  // Nhạc dạo một ô: đếm vào nhịp cho bé kịp chuẩn bị.
  const dao = d.o * mot * (d.o === 6 ? 2 : 1)
  const dem = Array.from({ length: Math.round(dao / phach) }, (_, i) => i * phach)
  hop.push({ luc: 0, dai: dao, goc: 0 })
  let luc = dao
  bai.loi.forEach((loi, i) => {
    const not = docNot(d.cau[i % d.cau.length])
    const tieng = tiengCua(loi).map(tiengTron)
    const tong = not.reduce((s, n) => s + n.dai, 0)
    // Mỗi câu chiếm trọn số ô nhịp để đệm không lệch.
    const dv = Math.ceil(tong / d.o - 1e-6) * d.o
    for (const mau of cach === 'tap' ? [true, false] : [cach === 'nghe']) {
      let o = 0
      const viTri = not.map((n) => { const v = { luc: o, dai: n.dai, cao: n.cao }; o += n.dai; return v })
      cau.push({
        cau: i, tu: luc, den: luc + dv * mot, mau,
        not: viTri.map((n, k) => ({ luc: luc + n.luc * mot, dai: n.dai * mot, hz: d.doHz * 2 ** (n.cao / 12), tieng: tieng[k] ?? '' })),
      })
      const nua = d.o / 2
      for (let b = 0; b < dv; b += nua) {
        const ket = i === bai.loi.length - 1 && b + nua >= dv
        hop.push({ luc: luc + b * mot, dai: nua * mot, goc: chonHop(viTri, b, b + nua, ket) })
      }
      luc += dv * mot
    }
  })
  return { doHz: d.doHz, phach, cau, hop, dem, giay: luc + 1.2 }
}

/** Đang ở câu nào, tiếng thứ mấy (‑1: chưa tới tiếng đầu). */
export function dangHat(t: DongThoiGian, giay: number): { muc: number; tieng: number } {
  let muc = 0
  while (muc < t.cau.length - 1 && giay >= t.cau[muc + 1].tu - 0.02) muc++
  let tieng = -1
  for (const [i, n] of t.cau[muc].not.entries()) if (giay >= n.luc - 0.03) tieng = i
  return { muc, tieng }
}

/**
 * Bài của nhà mình: tiếng là một file có sẵn, `moc` là giây bắt đầu từng câu do ba mẹ chạm.
 * Trong một câu, chia đều theo độ dài chữ, đủ khớp để bé nhìn theo.
 */
export function xepTheoMoc(loi: readonly string[], moc: readonly number[], giay: number): DongThoiGian {
  const cau = loi.slice(0, moc.length).map((c, i): CauLuc => {
    const den = moc[i + 1] ?? giay
    const ds = tiengCua(c)
    const nang = ds.map((t) => t.length + 2)
    const tong = nang.reduce((a, b) => a + b, 0)
    const hat = Math.min((den - moc[i]) * 0.92, ds.length * 0.9)
    let o = 0
    return {
      cau: i, tu: moc[i], den, mau: true,
      not: ds.map((t, k) => { const dai = (hat * nang[k]) / tong; const n = { luc: moc[i] + o, dai, hz: 0, tieng: tiengTron(t) }; o += dai; return n }),
    }
  })
  return { doHz: 0, phach: 0, cau, hop: [], dem: [], giay }
}

// ---------- Tiếng để hát ----------

const THANH = ['', '\u0300', '\u0301', '\u0309', '\u0303', '\u0323']
/**
 * Các tiếng dùng thay được khi chưa có bản thu của `tieng`: cùng âm, khác dấu. Hát thì cao độ theo
 * nốt nhạc nên khác dấu gần như không nghe ra.
 */
export function tiengThay(tieng: string): string[] {
  const roi = tieng.normalize('NFD')
  const cho = roi.search(/[\u0300\u0301\u0303\u0309\u0323]/)
  const tron = roi.replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '')
  // Vị trí đặt dấu: chỗ dấu cũ, hoặc nguyên âm đầu tiên (kèm mũ, móc) khi tiếng không dấu.
  const m = /[aeiouy][\u0302\u0306\u031b]?/.exec(tron)
  const viTri = cho >= 0 ? cho : m ? m.index + m[0].length : tron.length
  return THANH.map((t) => (tron.slice(0, viTri) + t + tron.slice(viTri)).normalize('NFC')).filter((t) => t !== tieng.normalize('NFC'))
}
/** Mọi cách viết tìm được bản thu cho một tiếng, ưu tiên đúng tiếng; d/gi, s/x người miền Nam đọc gần nhau. */
export function cachTim(tieng: string): string[] {
  const t = tieng.normalize('NFC')
  const gan = /^d/.test(t) ? `gi${t.slice(1)}` : /^x/.test(t) ? `s${t.slice(1)}` : undefined
  return [t, ...tiengThay(t), ...(gan ? [gan, ...tiengThay(gan)] : [])]
}

/** Lời dặn của màn Học hát. */
export const LOI_HAT = {
  nghe: 'Con nghe hát rồi hát theo nhé', tap: 'Con nghe một câu rồi hát lại nhé', karaoke: 'Bây giờ con tự hát nhé',
  xong: 'Con hát hay quá',
} as const

/** Tên bài, câu hát và từng tiếng: để màn Tạo giọng đọc biết còn thiếu tiếng nào. */
export function loiBaiHat(): string[] {
  const ds = cacBaiHat()
  return [...new Set([...Object.values(LOI_HAT), ...ds.map((b) => b.ten), ...ds.flatMap((b) => b.loi.flatMap(tiengCua).map(tiengTron))])]
}
