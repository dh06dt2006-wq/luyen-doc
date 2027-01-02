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
  /** Số đơn vị lấy đà trước phách mạnh đầu tiên của câu. */
  da?: number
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
  { id: 'nu-na', ten: 'Đồng dao: Nu na nu nống', doHz: DO, toc: 84, o: 4, cau: ['3 3 3 5', '5 6 2 3', '3 5 2 1', '2 3 5 1', '2 1 2 5', '3 5 2 3', '3 1 5 1', '1 1 2 3', '1 3 5 2', '1 3 2 1'] },
  { id: 'dung-dang', ten: 'Đồng dao: Dung dăng dung dẻ', doHz: DO, toc: 84, o: 4, cau: ['3 5 3 2', '5 2 3 3', '5 2 1 1', '1 2 1 1', '3 5 1 3', '3 5 3 1', '3 5 2 1', '3 1 3 5', '2 1 2 1', '1 1 3 1'] },
  { id: 'chi-chi', ten: 'Đồng dao: Chi chi chành chành', doHz: DO, toc: 84, o: 4, cau: ['3 3 1 1', '5 3 2 2', '3 1 5 3', '3 3 5 5', '5 5 3 1', '2 1 2 1'] },
  { id: 'keo-cua', ten: 'Đồng dao: Kéo cưa lừa xẻ', doHz: DO, toc: 84, o: 4, cau: ['5 3 1 2', '3 1 1 2', '1 3 5 3', '3 1 2 3', '1 5 5 1'] },
  { id: 'chuong-xe', ten: 'Chuông xe (Jingle Bells)', doHz: DO, toc: 112, o: 4, cau: ['3 3 3:2 3 3 3:2', '3 5 1:1.5 2:0.5 3:4', '4 4 4:1.5 4:0.5 4 3 3 3:0.5 3:0.5', '3 2 2 3 2:2 5:2', '3 3 3:2 3 3 3:2', '3 5 1:1.5 2:0.5 3:4', '4 4 4:1.5 4:0.5 4 3 3 3:0.5 3:0.5', '5 5 4 2 1:4'] },
  { id: 'sinh-nhat', ten: 'Mừng sinh nhật (Happy Birthday)', doHz: FA, toc: 100, o: 3, da: 1, cau: ['5,:0.75 5,:0.25 6, 5, 1 7,:2', '5,:0.75 5,:0.25 6, 5, 2 1:2', '5,:0.75 5,:0.25 5 3 1 7, 6,', '4:0.75 4:0.25 3 1 2 1:2'] },
  { id: 'di-chan', ten: 'Bước nhẹ nhàng (Lightly Row)', doHz: DO, toc: 100, o: 4, cau: ['5 3 3:2 4 2 2:2', '1 2 3 4 5 5 5:2', '5 3 3:2 4 2 2:2', '1 3 5 5 1:4'] },
  { id: 'anh-trang', ten: 'Dưới ánh trăng (Au clair de la lune)', doHz: FA, toc: 96, o: 4, cau: ['1 1 1 2 3:2 2:2', '1 3 2 2 1:4', '1 1 1 2 3:2 2:2', '1 3 2 2 1:4', '2 2 2 2 6,:2 6,:2', '2 1 7, 6, 5,:4', '1 1 1 2 3:2 2:2', '1 3 2 2 1:4'] },
  { id: 'banh-nong', ten: 'Bánh nóng (Hot Cross Buns)', doHz: DO, toc: 100, o: 4, cau: ['3:2 2:2 1:4', '3:2 2:2 1:4', '1 1 1 1 2 2 2 2', '3:2 2:2 1:4'] },
  { id: 'ngua-con', ten: 'Chú ngựa (Yankee Doodle)', doHz: FA, toc: 112, o: 4, cau: ['1 1 2 3 1 3 2:2', '1 1 2 3 1:2 7,:2', '1 1 2 3 4 3 2 1', '7, 5, 6, 7, 1:2 1:2'] },
  { id: 'ngay-xua', ten: 'Ngày xưa (Long, Long Ago)', doHz: DO, toc: 104, o: 4, cau: ['1:2 1 2 3:2 3 4 5:2 6 5 3:4', '5:2 4 3 2:4 4:2 3 2 1:4', '1:2 1 2 3:2 3 4 5:2 6 5 3:4', '5:2 4 3 2:4 4:2 3 2 1:4'] },
  { id: 'ru-ngong', ten: 'Ru ngỗng con (Go Tell Aunt Rhody)', doHz: DO, toc: 88, o: 4, cau: ['3:2 3 2 1:2 1:2', '2:2 2 4 3 2 1:2', '5:2 5 4 3:2 3:2', '2 1 2 3 1:4'] },
  { id: 'u-oa', ten: 'Ú oà (Pop Goes the Weasel)', doHz: DO, toc: 176, o: 6, cau: ['1:2 1 2:2 2 3 5 3 1:3', '1:2 1 2:2 2 3:3 1:3', '1:2 1 2:2 2 3 5 3 1:3', '6:3 2:2 4 3:3 1:3'] },
  { id: 'tren-cau', ten: 'Trên cầu (Sur le pont d’Avignon)', doHz: FA, toc: 108, o: 4, cau: ['1 1 1:2 2 2 2:2', '3 4 5 1 7, 1 2 5,', '1 1 1:2 2 2 2:2', '3 4 5 1 2 7, 1:2'] },
  { id: 'mung-xuan', ten: 'Chúc mừng (We Wish You a Merry Christmas)', doHz: FA, toc: 132, o: 3, da: 1, cau: ['5, 1 1:0.5 2:0.5 1:0.5 7,:0.5 6, 6,', '6, 2 2:0.5 3:0.5 2:0.5 1:0.5 7, 5,', '5, 3 3:0.5 4:0.5 3:0.5 2:0.5 1 6,', '5,:0.5 5,:0.5 6, 2 7, 1:2'] },
  { id: 'tam-vong', ten: 'Đồng dao: Tập tầm vông', doHz: DO, toc: 84, o: 4, cau: ['1 1 3:2', '3 3 3 5', '1 1 5:2', '3 5 3 1'] },
  { id: 'cau-vong', ten: 'Đồng dao: Lộn cầu vồng', doHz: DO, toc: 84, o: 4, cau: ['1 2 1:2', '5 3 5 2', '5 3 1 2', '5 1 2 3', '3 1 3 5', '2 1 2 1'] },
  { id: 'rong-ran', ten: 'Đồng dao: Rồng rắn lên mây', doHz: DO, toc: 84, o: 4, cau: ['1 5 3 3', '5 3 5 5', '5 1 2 3', '2 3 1 5', '5 2 3 1'] },
  { id: 'ong-trang', ten: 'Đồng dao: Ông trẳng ông trăng', doHz: DO, toc: 84, o: 4, cau: ['3 2 3 5', '5 3 5 3', '5 1 5 1', '5 5 3 3', '5 1 3 5', '5 2 3 1'] },
  { id: 'meo-cau', ten: 'Đồng dao: Con mèo trèo cây cau', doHz: DO, toc: 96, o: 4, cau: ['3 1 1 1 3 3:3', '2 3 5 1 3 3 5 1', '5 1 3 1 1 3:3', '3 5 3 5 5 3 3 1'] },
  { id: 'con-kien', ten: 'Đồng dao: Con kiến leo cành đa', doHz: DO, toc: 96, o: 4, cau: ['3 5 2 3 1 3:3', '3 2 1 1 3 5 3 1', '3 5 2 3 1 1:3', '3 2 1 1 3 2 3 1'] },
  { id: 'cai-bong', ten: 'Đồng dao: Cái Bống', doHz: DO, toc: 84, o: 4, cau: ['5 5 1 5 5 3:3', '5 2 5 1 3 1 5 3', '1 5 3 1 1 3:3', '5 3 5 5 1 3 3 1'] },
  { id: 'con-cong', ten: 'Đồng dao: Con công hay múa', doHz: DO, toc: 84, o: 4, cau: ['3 3 3 5', '5 5 1 3', '5 1 2 1', '5 1 5 3', '5 5 1 3', '5 3 5 5', '5 5 1 5', '5 3 1 1'] },
  { id: 'vit-con', ten: 'Đàn vịt con (Alle meine Entchen)', doHz: DO, toc: 100, o: 4, cau: ['1 2 3 4 5:2 5:2', '6 6 6 6 5:4', '6 6 6 6 5:4', '4 4 4 4 3:2 3:2', '2 2 2 2 1:4'] },
  { id: 'con-ong', ten: 'Con ong (Summ, summ, summ)', doHz: DO, toc: 100, o: 4, cau: ['5:2 4:2 3:4', '2 3 4 2 1:4', '3 4 5 3 2 3 4 2', '3 4 5 3 2 3 4 2', '5:2 4:2 3:4', '2 3 4 2 1:4'] },
  { id: 'cuc-cu', ten: 'Chim cúc cu (Kuckuck, Kuckuck)', doHz: DO, toc: 116, o: 3, cau: ['5 3:2 5 3:2 2 1 2 1:3', '2 2 3 4 2:2 3 3 4 5 3:2', '5 3:2 5 3:2 4 3 2 1:3'] },
  { id: 'son-ca', ten: 'Chim sơn ca (Alouette)', doHz: FA, toc: 80, o: 4, cau: ['1:1.5 2:0.5 3 3 2:0.5 1:0.5 2:0.5 3:0.5 1 5,', '1:1.5 2:0.5 3 3 2:0.5 1:0.5 2:0.5 3:0.5 1:2'] },
  { id: 'lay-troi', ten: 'Đồng dao: Lạy trời mưa xuống', doHz: DO, toc: 84, o: 4, cau: ['1 2 3 5', '5 5 3 5', '5 1 3 1', '5 1 5 3', '5 1 1 3'] },
  { id: 'thang-bom', ten: 'Đồng dao: Thằng Bờm', doHz: DO, toc: 96, o: 4, cau: ['1 1 5 5 1 3:3', '5 3 3 2 3 1 5 3', '1 1 1 2 5 3:3', '5 3 3 2 3 3 5 1', '1 1 1 2 5 1:3', '5 3 3 2 3 1 5 3', '1 1 1 2 5 3:3', '5 3 3 2 3 3 1 1', '1 1 1 2 5 1:3', '5 3 3 2 5 3 1 1'] },
  { id: 'ba-cong', ten: 'Đồng dao: Bà Còng đi chợ', doHz: DO, toc: 96, o: 4, cau: ['1 1 3 1 1 3:3', '5 3 5 5 3 3 1 1', '3 1 3 5 1 3:3', '3 1 1 1 5 3 1 1'] },
  { id: 'chu-cuoi', ten: 'Đồng dao: Chú Cuội ngồi gốc cây đa', doHz: DO, toc: 96, o: 4, cau: ['5 1 1 5 3 3:3', '2 3 3 5 1 3 1 1', '3 1 5 2 3 1:3', '1 1 5 1 3 1 3 1'] },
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

export type NhomBai = 'vui' | 'sinh-hoat' | 'dong-dao'
export const CAC_NHOM_BAI: readonly { id: NhomBai; hinh: string; ten: string }[] = [
  { id: 'vui', hinh: '🎶', ten: 'Bài hát vui' },
  { id: 'sinh-hoat', hinh: '🧼', ten: 'Hát khi làm việc' },
  { id: 'dong-dao', hinh: '🪁', ten: 'Đồng dao' },
]
export const nhomCuaBai = (b: Pick<BaiHat, 'nhom' | 'dieu'>): NhomBai => b.nhom ?? (dieuCua(b.dieu)?.ten.startsWith('Đồng dao') ? 'dong-dao' : 'vui')

export interface BaiHat {
  id: string
  ten: string
  hinh: string
  dieu: string
  /** Không ghi thì xếp theo giai điệu: đồng dao hoặc bài hát vui. */
  nhom?: NhomBai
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
    id: 'sinh-nhat', ten: 'Mừng sinh nhật con', hinh: '🎂', dieu: 'sinh-nhat', nguon: loiMoi('Happy Birthday to You (1893)'),
    loi: ['Mừng ngày sinh, mừng con yêu', 'Mừng ngày sinh, mừng con ngoan', 'Nào cùng hát vang lên cả nhà', 'Chúc bé ngoan và vui hoài'],
    canh: ['🎂🧒', '🎈🧒', '👨‍👩‍👧🎶', '🎁💛'],
  },
  {
    id: 'leng-leng', ten: 'Xe chuông leng leng', hinh: '🔔', dieu: 'chuong-xe', nguon: loiMoi('Jingle Bells (1857)'),
    loi: ['Leng leng leng, leng leng leng', 'Xe đến rồi kìa em', 'Ngồi bên nhau ta vui cùng ca trên xe', 'Đi về nhà ông bà nhé', 'Leng leng leng, leng leng leng', 'Xe đến rồi kìa em', 'Ngồi bên nhau ta vui cùng ca trên xe', 'Leng leng leng về nhà'],
    canh: ['🔔🔔', '🛷👀', '🧒👧🎶', '👴👵🏡', '🔔🔔', '🛷👀', '🧒👧🎶', '🔔🏡'],
  },
  {
    id: 'mung-xuan', ten: 'Mừng xuân sang', hinh: '🌸', dieu: 'mung-xuan', nguon: loiMoi('We Wish You a Merry Christmas (dân ca Anh)'),
    loi: ['Mừng xuân sang, chúc ông bà cười nhiều', 'Mừng xuân sang, chúc ba mẹ cười nhiều', 'Mừng xuân sang, bé thêm ngoan thật nhiều', 'Nhà nhà cùng ca mừng xuân'],
    canh: ['🌸👴👵', '🌸👨👩', '🌸🧒', '🏡🎶'],
  },
  {
    id: 'nha-minh', ten: 'Nhà mình', hinh: '👨‍👩‍👧', dieu: 'ngay-xua', nguon: loiMoi('Long, Long Ago (1833)'),
    loi: ['Nhà mình đông vui quanh mâm cơm có em bà', 'Má thương con nhiều, ba thương nhiều nhiều', 'Nhà mình đông vui quanh mâm cơm có em bà', 'Bé thương ông bà, thương ba thật nhiều'],
    canh: ['🍚👨‍👩‍👧', '👩👨💛', '🍚👨‍👩‍👧', '🧒💛'],
  },
  {
    id: 'di-choi', ten: 'Đi chơi', hinh: '🌼', dieu: 'di-chan', nguon: loiMoi('Lightly Row (dân ca Đức)'),
    loi: ['Bé đi chơi, trên đường làng', 'Kìa đàn chim bay trên cây cao', 'Bé đi chơi, trên đường về', 'Về ăn bánh với bà'],
    canh: ['🧒🏞️', '🐦🌳', '🧒🏡', '🥮👵'],
  },
  {
    id: 'ngua-vang', ten: 'Ngựa vàng', hinh: '🐎', dieu: 'ngua-con', nguon: loiMoi('Yankee Doodle (thế kỷ 18)'),
    loi: ['Ngựa vàng đi nhanh, ngựa đi nhanh', 'Ngựa vàng đi xa đường làng', 'Ngựa vàng đi qua bến sông rồi về', 'Chân ngựa chạy nhanh nhanh nhanh'],
    canh: ['🐎💨', '🐎🏞️', '🐎🌊', '🐎💨'],
  },
  {
    id: 'tron-tim', ten: 'Ú oà', hinh: '🙈', dieu: 'u-oa', nguon: loiMoi('Pop Goes the Weasel (thế kỷ 19)'),
    loi: ['Cùng tìm xem em, ai trốn đâu rồi', 'Tìm ngoài sân, xem trong nhà', 'Tìm vào trong xem, sau ghế sau bàn', 'Ú oà, em đây rồi'],
    canh: ['🔍🙈', '🌳🏠', '🪑', '🙉😄'],
  },
  {
    id: 'xoay-vong', ten: 'Xoay vòng', hinh: '🔄', dieu: 'tren-cau', nguon: loiMoi('dân ca Pháp Sur le pont d’Avignon'),
    loi: ['Vòng vòng vòng, xoay xoay xoay', 'Đi quanh nhé, bạn và mình đi đều', 'Vòng vòng vòng, xoay xoay xoay', 'Đi quanh nhé, rồi ta cùng ngồi'],
    canh: ['🔄', '🧒👧', '🔄', '🧒👧🪑'],
  },
  {
    id: 'ba-cho', ten: 'Bà chờ con về', hinh: '🏮', dieu: 'anh-trang', nguon: loiMoi('dân ca Pháp Au clair de la lune'),
    loi: ['Nhà bà đèn lên sáng rồi', 'Bà đang chờ con về', 'Trời vàng màu trăng sáng rồi', 'Ngoài sân đầy hoa vàng', 'Con đi qua vườn nhà bà', 'Hoa rơi rơi đầy vườn', 'Nhà bà đèn lên sáng rồi', 'Bà đang chờ con về'],
    canh: ['🏡💡', '👵🧒', '🌕', '🌼🌼', '🧒🌳', '🌼🍃', '🏡💡', '👵🧒'],
  },
  {
    id: 'dan-ca', ten: 'Đàn cá', hinh: '🐟', dieu: 'vit-con', nguon: loiMoi('dân ca Đức Alle meine Entchen'),
    loi: ['Mình cùng đi xem cá nào', 'Cá bơi tung tăng kìa', 'Cá to cá con kìa', 'Nước trong xanh xanh màu trời', 'Con vui ca hoài hoài'],
    canh: ['👀🐟', '🐟🌊', '🐋🐟', '💧🌤️', '😄🎶'],
  },
  {
    id: 'ong-vo-ve', ten: 'Ong vo ve', hinh: '🐝', dieu: 'con-ong', nguon: loiMoi('dân ca Đức Summ, summ, summ'),
    loi: ['Ong vo ve', 'Ong bay quanh vườn nhà', 'Tìm bông hoa này, tìm bông hoa kìa', 'Chào cô ong vàng, mời cô ra về', 'Ong vo ve', 'Ong bay quanh vườn nhà'],
    canh: ['🐝', '🐝🏡', '🌼🌷', '👋🐝', '🐝', '🐝🏡'],
  },
  {
    id: 'cuc-cu', ten: 'Chim cúc cu', hinh: '🐦', dieu: 'cuc-cu', nguon: loiMoi('dân ca Đức Kuckuck, Kuckuck'),
    loi: ['Cúc cu, cúc cu, kìa là chim gì', 'Con nghe chim hót vang, trên cây me lá vàng', 'Cúc cu, cúc cu, hót lên đi nào'],
    canh: ['🐦❓', '👂🌳', '🐦🎵'],
  },
  {
    id: 'tho-con', ten: 'Bầy thỏ con', hinh: '🐰', dieu: 'son-ca', nguon: loiMoi('dân ca Canada Alouette'),
    loi: ['Cùng bầy thỏ con, ra đồng chơi vui cùng bà', 'Cùng bầy thỏ con, ra đồng ăn rau nào', 'Cùng bầy thỏ con, nghe trời mưa rơi về nhà', 'Cùng bầy thỏ con, ăn cà trong sân nhà'],
    canh: ['🐰🌾👵', '🐰🥬', '🐰🌧️🏠', '🐰🍅'],
  },
  {
    id: 'tap-dem', ten: 'Bé tập đếm', hinh: '🔢', dieu: 'ngoi-sao', nguon: loiMoi('dân ca Pháp Ah! vous dirai-je, maman'),
    loi: ['Một, hai, ba, bốn, năm, sáu, bảy', 'Tám, chín, mười, tay con đều đều', 'Có mấy con chim bay về vườn', 'Bé đếm thêm hoa bên thềm nhà', 'Một, hai, ba, bốn, năm, sáu, bảy', 'Tám, chín, mười, tay con đều đều'],
    canh: ['🖐️✌️', '👐', '🐦🐦🐦', '🌼🌼🌼', '🖐️✌️', '👐'],
  },
  {
    id: 'troi-mua', ten: 'Trời mưa', hinh: '☔', dieu: 'cheo-thuyen', nguon: loiMoi('Row, Row, Row Your Boat (thế kỷ 19)'),
    loi: ['Trời à trời mưa rơi', 'Mưa ngoài sân tí tách', 'Tí tí tí, lao xao xao, rào rào rào, ào ào ào', 'Gió đưa mưa về trời'],
    canh: ['🌧️', '💧💧', '🌧️🌧️', '💨🌤️'],
  },
  {
    id: 'den-xanh', ten: 'Đèn xanh', hinh: '🚦', dieu: 'cay-cau', nguon: loiMoi('dân ca Anh London Bridge'),
    loi: ['Em đứng yên, chờ đèn màu xanh', 'Yên yên yên, yên yên yên', 'Em đứng yên, chờ đèn màu xanh', 'Rồi ta qua đường', 'Em nắm tay, bà và mình đi', 'Đi đi đi, đi đi đi', 'Em nắm tay, bà và mình đi', 'Rồi ta qua đường'],
    canh: ['🧍🚦', '✋', '🧍🚦', '🟢🚶', '🧒👵', '🚶🚶', '🧒👵', '🟢🚶'],
  },
  {
    id: 'con-voi', ten: 'Con voi to', hinh: '🐘', dieu: 'cuu-con', nguon: loiMoi('Mary Had a Little Lamb (thế kỷ 19)'),
    loi: ['Con voi là con to ghê ta', 'To to to, to to to', 'Con voi là con to ghê ta', 'Voi cầm vòi, phun nhiều nhiều'],
    canh: ['🐘', '🐘🐘', '🐘', '🐘💦'],
  },
  {
    id: 'tau-chay', ten: 'Tàu chạy', hinh: '🚂', dieu: 'ngua-con', nguon: loiMoi('Yankee Doodle (thế kỷ 18)'),
    loi: ['Tàu chạy đi xa, tàu đi xa', 'Tàu chạy đi qua ruộng vườn', 'Tàu chạy đi qua bến sông cầu làng', 'Tu tu tu tu tu tu'],
    canh: ['🚂💨', '🚂🌾', '🚂🌉', '🚂📢'],
  },
  {
    id: 'vo-tay', ten: 'Vỗ tay nào', hinh: '👏', dieu: 'di-chan', nguon: loiMoi('Lightly Row (dân ca Đức)'),
    loi: ['Đứng lên nào, vỗ tay nào', 'Mình cùng xoay xoay thêm hai vòng', 'Đứng lên nào, hát lên nào', 'Rồi con múa với bà'],
    canh: ['🧍👏', '🔄', '🧍🎶', '💃👵'],
  },
  {
    id: 'rua-tay', ten: 'Rửa tay', hinh: '🧼', dieu: 'chuong-ngan', nhom: 'sinh-hoat', nguon: loiMoi('dân ca Pháp Frère Jacques'),
    loi: ['Cùng rửa tay nào', 'Cùng rửa tay nào', 'Xoa xoa xoa', 'Xoa xoa xoa', 'Xoa ngón tay, xoa đều đều', 'Xoa ngón tay, xoa đều đều', 'Tay thật thơm', 'Tay thật thơm'],
    canh: ['🧼', '🧼', '👐', '👐', '🖐️🫧', '🖐️🫧', '✋✨', '✋✨'],
  },
  {
    id: 'danh-rang', ten: 'Đánh răng', hinh: '🪥', dieu: 'cuu-con', nhom: 'sinh-hoat', nguon: loiMoi('Mary Had a Little Lamb (thế kỷ 19)'),
    loi: ['Con cầm bàn chải xinh xinh xinh', 'Chà chà chà, chà chà chà', 'Con cầm bàn chải xinh xinh xinh', 'Răng thật sạch, thơm thật nhiều'],
    canh: ['🪥', '🦷🫧', '🪥', '🦷✨'],
  },
  {
    id: 'don-do', ten: 'Dọn đồ chơi', hinh: '🧸', dieu: 'cay-cau', nhom: 'sinh-hoat', nguon: loiMoi('dân ca Anh London Bridge'),
    loi: ['Cho hết xe vô thùng nào em', 'Nhanh nhanh nhanh, nhanh nhanh nhanh', 'Cho hết xe vô thùng nào em', 'Nhà ta xinh rồi', 'Cho gấu bông lên giường nằm im', 'Êm êm êm, êm êm êm', 'Cho gấu bông lên giường nằm im', 'Nhà ta xinh rồi'],
    canh: ['🚗📦', '💨', '🚗📦', '🏠✨', '🧸🛏️', '🤫', '🧸🛏️', '🏠✨'],
  },
  {
    id: 'banh-bao', ten: 'Bánh bao nào', hinh: '🥟', dieu: 'banh-nong', nhom: 'sinh-hoat', nguon: loiMoi('dân ca Anh Hot Cross Buns'),
    loi: ['Bánh bao nào', 'Bánh bao nào', 'Bà làm bà làm, con ăn con ăn', 'Bánh bao nào'],
    canh: ['🥟', '🥟', '👵🥟😋', '🥟'],
  },
  {
    id: 'ngu-ngoan', ten: 'Ru con ngủ', hinh: '😴', dieu: 'ru-ngong', nhom: 'sinh-hoat', nguon: loiMoi('Go Tell Aunt Rhody (thế kỷ 18)'),
    loi: ['Con ơi nằm ngủ nào', 'Trăng lên sáng bên thềm nhà', 'Gió ru êm êm êm', 'Con cùng trăng mơ màng'],
    canh: ['🧒🛏️', '🌙🏡', '🍃', '😴🌙'],
  },
  {
    id: 'troi-sang', ten: 'Trời sáng rồi', hinh: '🌞', dieu: 'chuong-ngan', nhom: 'sinh-hoat', nguon: loiMoi('dân ca Pháp Frère Jacques'),
    loi: ['Trời vừa sáng rồi', 'Trời vừa sáng rồi', 'Dậy đi con', 'Dậy đi con', 'Con đánh răng, đi rửa mặt', 'Con đánh răng, đi rửa mặt', 'Con chào ba', 'Con chào ba'],
    canh: ['🌞', '🌞', '🛏️🧒', '🛏️🧒', '🪥💧', '🪥💧', '👋👨', '👋👨'],
  },
  {
    id: 'chao-ba', ten: 'Con chào bà', hinh: '🙇', dieu: 'banh-nong', nhom: 'sinh-hoat', nguon: loiMoi('dân ca Anh Hot Cross Buns'),
    loi: ['Con chào bà', 'Con mời bà', 'Bà ngồi bà cười, con thương con thương', 'Con chào bà'],
    canh: ['🙇👵', '🍵👵', '👵😊💛', '🙇👵'],
  },
  {
    id: 'tam-biet', ten: 'Tạm biệt bạn', hinh: '👋', dieu: 'ru-ngong', nhom: 'sinh-hoat', nguon: loiMoi('Go Tell Aunt Rhody (thế kỷ 18)'),
    loi: ['Chia tay bạn rồi nào', 'Mai ta đến chơi cùng bạn', 'Bé vẫy tay theo xe', 'Mai mình chơi chung nào'],
    canh: ['👋', '🧒👧', '👋🚗', '🌞🧒👧'],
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
  {
    id: 'tam-vong', ten: 'Tập tầm vông', hinh: '✊', dieu: 'tam-vong', nguon: DONG_DAO,
    loi: ['Tập tầm vông', 'Tay không tay có', 'Tập tầm vó', 'Tay có tay không'],
    canh: ['✊✊', '✋✊', '✊✊', '✊✋'],
  },
  {
    id: 'cau-vong', ten: 'Lộn cầu vồng', hinh: '🌈', dieu: 'cau-vong', nguon: DONG_DAO,
    loi: ['Lộn cầu vồng', 'Nước trong nước chảy', 'Có cô mười bảy', 'Có chị mười ba', 'Hai chị em ta', 'Cùng lộn cầu vồng'],
    canh: ['🌈', '💧', '👩', '👧', '👭', '👭🌈'],
  },
  {
    id: 'rong-ran', ten: 'Rồng rắn lên mây', hinh: '🐉', dieu: 'rong-ran', nguon: DONG_DAO,
    loi: ['Rồng rắn lên mây', 'Có cây núc nác', 'Có nhà khiển binh', 'Hỏi thăm thầy thuốc', 'Có nhà hay không'],
    canh: ['🐉☁️', '🌳', '🏠', '👨‍⚕️', '🏠❓'],
  },
  {
    id: 'ong-trang', ten: 'Ông trẳng ông trăng', hinh: '🌝', dieu: 'ong-trang', nguon: DONG_DAO,
    loi: ['Ông trẳng ông trăng', 'Xuống chơi với tôi', 'Có bầu có bạn', 'Có ván cơm xôi', 'Có nồi cơm nếp', 'Có tệp bánh chưng'],
    canh: ['🌝', '🌝🧒', '👫', '🍚', '🍲', '🎁'],
  },
  {
    id: 'meo-cau', ten: 'Con mèo trèo cây cau', hinh: '🌴', dieu: 'meo-cau', nguon: DONG_DAO,
    loi: ['Con mèo mà trèo cây cau', 'Hỏi thăm chú chuột đi đâu vắng nhà', 'Chú chuột đi chợ đường xa', 'Mua mắm mua muối giỗ cha con mèo'],
    canh: ['🐱🌴', '🐱🐭❓', '🐭🧺', '🧂🐱'],
  },
  {
    id: 'con-kien', ten: 'Con kiến leo cành đa', hinh: '🐜', dieu: 'con-kien', nguon: DONG_DAO,
    loi: ['Con kiến mà leo cành đa', 'Leo phải cành cụt leo ra leo vào', 'Con kiến mà leo cành đào', 'Leo phải cành cụt leo vào leo ra'],
    canh: ['🐜🌳', '🐜🌿', '🐜🌸', '🐜🌿'],
  },
  {
    id: 'cai-bong', ten: 'Cái Bống', hinh: '👧', dieu: 'cai-bong', nguon: DONG_DAO,
    loi: ['Cái Bống là cái bống bang', 'Khéo sảy khéo sàng cho mẹ nấu cơm', 'Mẹ Bống đi chợ đường trơn', 'Bống ra gánh đỡ chạy cơn mưa ròng'],
    canh: ['👧', '🌾🍚', '👩🧺', '👧🌧️'],
  },
  {
    id: 'con-cong', ten: 'Con công hay múa', hinh: '🦚', dieu: 'con-cong', nguon: DONG_DAO,
    loi: ['Con công hay múa', 'Nó múa làm sao', 'Nó rụt cổ vào', 'Nó xoè cánh ra', 'Nó đỗ cành đa', 'Nó kêu ríu rít', 'Nó đỗ cành mít', 'Nó kêu vịt chè'],
    canh: ['🦚', '🦚❓', '🦚', '🦚✨', '🦚🌳', '🦚🎵', '🦚🌳', '🦚🎵'],
  },
  {
    id: 'lay-troi', ten: 'Lạy trời mưa xuống', hinh: '🌧️', dieu: 'lay-troi', nguon: DONG_DAO,
    loi: ['Lạy trời mưa xuống', 'Lấy nước tôi uống', 'Lấy ruộng tôi cày', 'Lấy đầy bát cơm', 'Lấy rơm đun bếp'],
    canh: ['🙏🌧️', '💧', '🌾', '🍚', '🔥'],
  },
  {
    id: 'thang-bom', ten: 'Thằng Bờm', hinh: '🍃', dieu: 'thang-bom', nguon: DONG_DAO,
    loi: ['Thằng Bờm có cái quạt mo', 'Phú ông xin đổi ba bò chín trâu', 'Bờm rằng Bờm chẳng lấy trâu', 'Phú ông xin đổi ao sâu cá mè', 'Bờm rằng Bờm chẳng lấy mè', 'Phú ông xin đổi ba bè gỗ lim', 'Bờm rằng Bờm chẳng lấy lim', 'Phú ông xin đổi đôi chim đồi mồi', 'Bờm rằng Bờm chẳng lấy mồi', 'Phú ông xin đổi nắm xôi Bờm cười'],
    canh: ['🧒🍃', '🎩🐄🐃', '🙅🐃', '🎩🐟', '🙅🐟', '🎩🪵', '🙅🪵', '🎩🐦🐦', '🙅🐦', '🍙😄'],
  },
  {
    id: 'ba-cong', ten: 'Bà Còng đi chợ', hinh: '👵', dieu: 'ba-cong', nguon: DONG_DAO,
    loi: ['Bà Còng đi chợ trời mưa', 'Cái tôm cái tép đi đưa bà Còng', 'Đưa bà qua quãng đường cong', 'Đưa bà về tận ngõ trong nhà bà'],
    canh: ['👵🌧️', '🦐👵', '👵🛤️', '👵🏡'],
  },
  {
    id: 'chu-cuoi', ten: 'Chú Cuội ngồi gốc cây đa', hinh: '🌕', dieu: 'chu-cuoi', nguon: DONG_DAO,
    loi: ['Chú Cuội ngồi gốc cây đa', 'Thả trâu ăn lúa gọi cha ời ời', 'Cha còn cắt cỏ trên trời', 'Mẹ còn cưỡi ngựa đi mời quan viên'],
    canh: ['🌕🌳', '🐃🌾', '👨🌿', '👩🐎'],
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
    id, ten: String(o.ten), hinh: String(o.hinh), dieu: String(o.dieu), loi, nhom: goc?.nhom,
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
  const da = d.da ?? 0
  const dao = (d.o === 4 ? 4 : d.o * 2) * mot - da * mot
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
      const nua = d.o === 3 ? 3 : d.o / 2
      for (let b = da; b < dv; b += nua) {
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
  return [...new Set([...Object.values(LOI_HAT), ...CAC_NHOM_BAI.map((n) => n.ten), ...ds.map((b) => b.ten), ...ds.flatMap((b) => b.loi.flatMap(tiengCua).map(tiengTron))])]
}
