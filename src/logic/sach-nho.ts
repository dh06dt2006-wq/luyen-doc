/**
 * Sách nhỏ bé TỰ ĐỌC: mỗi cuốn 4–5 trang, mỗi trang một tranh và một câu ngắn chỉ dùng
 * chữ bé đã học. Khác với Đọc truyện (ba mẹ đọc cùng, chữ khó hơn): ở đây bé đọc trước,
 * chạm vào chữ nào mới nghe chữ đó, app không tự đọc hộ.
 *
 * Thêm sách: viết vào SACH_NHO. Bài cần học tính tự động từ chữ trong sách (tên sách và
 * các câu), nên chỉ cần viết câu; test kiểm mọi tiếng có trong bảng tiếng và tranh có tên.
 * Tranh không phải gợi ý đọc từng chữ, nên không dùng `[từ]` như trong truyện.
 */
import type { BaiHoc, Tieng } from '../engine/noi-dung.ts'
import { apLop, theoLop, type MucDe } from './lop-de.ts'
import { baiCanHoc, type TrangTruyen } from './truyen.ts'

export interface SachNho {
  id: string
  ten: string
  bia: string
  /** Tên riêng của tranh trong sách này, khi khác tên thường gọi. */
  tenCanh?: Record<string, string>
  trang: TrangTruyen[]
}

const sach = (id: string, ten: string, bia: string, trang: [canh: string, cau: string][], tenCanh?: Record<string, string>): SachNho =>
  ({ id, ten, bia, ...(tenCanh && { tenCanh }), trang: trang.map(([canh, cau]) => ({ canh, cau: [cau] })) })

export const SACH_NHO: readonly SachNho[] = [
  sach('bo-co-co', 'Bò có cỏ', '🐄🌿', [
    ['👨🐄', 'Ba có bò.'], ['👨🌿', 'Ba có cỏ.'], ['👨🌿🌿', 'Ba bó cỏ.'], ['🐄🌿', 'Bò có cỏ.'],
  ], { '🐄': 'bò' }),
  sach('ba-co-o', 'Ba có ô', '👨☂️', [
    ['👩‍🏫🚩', 'Cô có cờ.'], ['👵🐟', 'Bà có cá.'], ['🐄🌿', 'Bò có cỏ.'], ['👨☂️', 'Ba có ô.'],
  ], { '👩‍🏫': 'cô', '🚩': 'cờ', '☂️': 'ô', '🐟': 'cá', '🐄': 'bò' }),
  sach('be-ve', 'Bé vẽ', '👧🖍️', [
    ['👧🖍️🐄', 'Bé vẽ bò.'], ['👧🖍️🐟', 'Bé vẽ cá.'], ['👧🖍️👵', 'Bé vẽ bà.'], ['👵👧', 'Bà bế bé.'],
  ], { '🐄': 'bò', '🐟': 'cá' }),
  sach('de-be-be', 'Dê be be', '🐐', [
    ['👧🐐', 'Bé có dê.'], ['🐐💬', 'Dê be be.'], ['👧🌿', 'Bé bê cỏ.'], ['🐐🌿', 'Dê có cỏ.'], ['👧🐐❤️', 'Bé vỗ về dê.'],
  ], { '🐐': 'dê' }),
  sach('di-do', 'Bé đi đò', '👵👧🚤', [
    ['👵👧🚤', 'Bà và bé đi đò.'], ['👵👧', 'Bé đi kề bà.'], ['🌿🐄', 'Ở bờ đê có bò.'], ['👵👧❤️', 'Bà bế bé về.'],
  ], { '🚤': 'đò', '🐄': 'bò' }),
  sach('la-do', 'Lá đỏ', '🍁', [
    ['👧🏞️', 'Bé đi bộ ở hồ.'], ['🏞️🍁', 'Hồ có lá đỏ.'], ['👧💬🍁', 'Bé hô: “Lá đỏ!”'], ['👧🍁', 'Bé có lá đỏ.'], ['📖🍁', 'Bé để lá ở vở.'],
  ], { '🍁': 'lá đỏ', '🏞️': 'hồ', '📖': 'vở' }),
  sach('di-cho', 'Bé đi chợ', '👩👧🧺', [
    ['👩👧🧺', 'Chị và bé đi chợ.'], ['🐟🍐', 'Chợ có cá, có lê.'], ['👩🐟', 'Chị có cá.'], ['👧🍐', 'Bé có lê.'], ['👵🍲', 'Bà kho cá.'],
  ], { '👩': 'chị', '🧺': 'giỏ đi chợ', '🐟': 'cá', '🍐': 'lê', '🍲': 'nồi cá kho' }),
  sach('khi-va-cho', 'Khỉ và chó', '🐒🐕', [
    ['🐒🍐', 'Khỉ có lê.'], ['🐕🐒', 'Chó chờ khỉ.'], ['🐒🍐🐕', 'Khỉ cho chó lê.'], ['🐒🐕', 'Chó đi kề khỉ.'],
  ], { '🐒': 'khỉ', '🐕': 'chó', '🍐': 'lê' }),
  sach('no-do', 'Nơ đỏ', '🎀🐕', [
    ['👩🎀', 'Mẹ có nơ đỏ.'], ['👩🎀👧', 'Mẹ cho bé nơ.'], ['👧🎀🐕', 'Bé cho chó nơ.'], ['🐕🎀', 'Chó có nơ đỏ.'], ['👩👧🐕', 'Mẹ và bé bế chó.'],
  ], { '🎀': 'nơ đỏ', '🐕': 'chó' }),
  sach('chu-co-mu', 'Chú có mũ', '👨🎩🐒', [
    ['👨🎩', 'Chú có mũ.'], ['🐒🎩💨', 'Khỉ bê mũ đi.'], ['👨🍐🐒', 'Chú cho khỉ lê.'], ['🐒🍐🎩', 'Khỉ bỏ mũ ở đó.'], ['👨🎩🐒🍐', 'Chú có mũ. Khỉ có lê.'],
  ], { '👨': 'chú', '🎩': 'mũ', '🐒': 'khỉ', '🍐': 'lê' }),
  sach('be-ngu', 'Bé ngủ', '👧😴', [
    ['👩👧', 'Mẹ kể cho bé nghe.'], ['🐔😴', 'Gà ngủ.'], ['🐐😴', 'Dê ngủ.'], ['🐕😴', 'Chó ngủ kề dê.'], ['👧😴', 'Bé ngủ.'],
  ], { '🐔': 'gà', '🐐': 'dê', '🐕': 'chó' }),
  sach('tho-nho-de', 'Thỏ nhờ dê', '🐇🐐🍆', [
    ['🐇🏡', 'Thỏ ở nhà nhỏ.'], ['🐇🍆🍆', 'Thỏ có cà to.'], ['🐇💬🐐', 'Thỏ nhờ dê bê cà.'], ['🐇🍆🐐', 'Thỏ và dê bê cà về.'], ['🐐🍆❤️', 'Thỏ cho dê cà.'],
  ], { '🍆': 'cà', '🐐': 'dê', '🏡': 'nhà' }),
  sach('ro-nho', 'Rổ nho', '🍇', [
    ['👩🍇', 'Mẹ có rổ nho.'], ['👧🍇', 'Bé bê rổ nho to.'], ['🍇💥', 'Ồ, rổ nho đổ!'], ['🐔🍇', 'Gà ra mổ nho.'], ['👩👧🐔', 'Mẹ và bé cho gà nho.'],
  ], { '🍇': 'nho', '🐔': 'gà' }),
  sach('cua-va-rua', 'Cua và rùa', '🦀🐢', [
    ['🦀🐢', 'Cua rủ rùa đi chợ.'], ['🐢🍉', 'Rùa mua dưa.'], ['🦀🥥', 'Cua mua dừa.'], ['🌧️🐢🦀', 'Mưa to. Rùa che cho cua.'], ['🦀🐢🏡', 'Cua và rùa về nhà.'],
  ], { '🦀': 'cua', '🐢': 'rùa', '🍉': 'dưa', '🥥': 'dừa', '🏡': 'nhà' }),
  sach('ra-pho', 'Bé ra phố', '👨👧🛵', [
    ['👨👧🛵', 'Ba chở bé ra phố.'], ['🚚🚗', 'Phố có xe to, xe nhỏ.'], ['👨🍜', 'Ba mua phở cho bà.'], ['🐦👧', 'Chú sẻ ngó bé.'], ['👨👧🏡', 'Ba và bé về nhà.'],
  ], { '🛵': 'xe', '🚚': 'xe to', '🚗': 'xe nhỏ', '🍜': 'phở', '🐦': 'chim sẻ', '🏡': 'nhà' }),
  sach('gio-qua', 'Giỏ quà cho bà', '🧺👵', [
    ['👧🏡', 'Bé về quê.'], ['👧🧺', 'Bé có giỏ quà cho bà.'], ['🍐🍇', 'Giỏ có lê, có nho.'], ['🌬️👧🧺', 'Gió to quá! Bé giữ giỏ.'], ['👵👧❤️', 'Bà bế bé.'],
  ], { '🧺': 'giỏ', '🍐': 'lê', '🍇': 'nho', '🏡': 'nhà bà' }),
  sach('meo-cau-ca', 'Mèo câu cá', '🐱🎣', [
    ['🐱🎣', 'Mèo đi câu cá.'], ['🐱💭', 'Mèo chờ lâu quá.'], ['🐱💨', 'Mèo bỏ đi.'], ['🐻🐟', 'Gấu chờ lâu và có cá.'], ['🐻🐟🐱', 'Gấu cho mèo cá to.'],
  ], { '🐱': 'mèo', '🎣': 'cần câu', '🐻': 'gấu', '🐟': 'cá', '💭': 'chờ' }),
  sach('voi-di-choi', 'Voi đi chơi', '🐘🐒', [
    ['🐘', 'Chú voi đi chơi.'], ['🐘🌿', 'Vòi voi vẫy vẫy.'], ['🐒🐘', 'Khỉ nhảy tới chơi với voi.'], ['🐘🐒🏞️', 'Cả hai bơi ở hồ.'], ['🌙🏡', 'Tối rồi, cả hai về nhà.'],
  ], { '🐘': 'voi', '🐒': 'khỉ', '🏞️': 'hồ', '🏡': 'nhà' }),
  sach('soc-nhat-hat', 'Sóc nhặt hạt', '🐿️🌰', [
    ['🐿️🌳', 'Sóc ở gốc cây.'], ['🐿️🌰', 'Sóc nhặt hạt.'], ['🌧️🦉', 'Mưa to. Cú đói quá.'], ['🐿️🌰🦉', 'Sóc cho cú hạt.'], ['🦉🎶🐿️', 'Cú hát cho sóc nghe.'],
  ], { '🐿️': 'sóc', '🌰': 'hạt', '🦉': 'cú' }),
  sach('vit-vot-mu', 'Vịt vớt mũ', '🦆🎩', [
    ['🦆💧', 'Vịt bơi ở ao.'], ['🐔🎩', 'Gà có mũ.'], ['🎩💧', 'Mũ gà rớt ra ao.'], ['🦆🎩', 'Vịt bơi ra vớt mũ.'], ['🐔🦆❤️', 'Gà và vịt rất vui.'],
  ], { '🦆': 'vịt', '🎩': 'mũ', '🐔': 'gà' }),
  sach('ga-con-bi-lac', 'Gà con bị lạc', '🐥', [
    ['🐔🐥🐥', 'Đàn gà con đi ăn.'], ['🐥🌳', 'Một gà con bị lạc.'], ['🐥💬', 'Gà con kêu: “Mẹ ơi!”'], ['🐕🐥', 'Chó con dẫn gà về.'], ['🐔🐥❤️', 'Gà mẹ vui quá!'],
  ], { '🐔': 'gà mẹ', '🐥': 'gà con', '🐕': 'chó con' }),
  sach('trang-sang', 'Trăng sáng', '🌕🐇', [
    ['🌕', 'Trời tối, trăng lên.'], ['🌕🏡', 'Trăng sáng cả làng.'], ['🐇🌕', 'Thỏ con nhìn trăng.'], ['🐇🎶🌕', 'Thỏ hát cho trăng nghe.'], ['🌕🐇😴', 'Trăng sáng, thỏ ngủ ngon.'],
  ], { '🌕': 'trăng', '🏡': 'nhà' }),
]

/** Sách ba mẹ soạn hoặc sửa trong khu Quản trị: mỗi trang một tranh và một câu. */
export function sachTuO(o: MucDe, id: string): SachNho {
  const t = o as { ten: string; bia: string; tenCanh?: Record<string, string>; trang: { canh: string; cau: string }[] }
  return { id, ten: t.ten, bia: t.bia, tenCanh: t.tenCanh, trang: t.trang.map((p) => ({ canh: p.canh, cau: [p.cau] })) }
}

/** Các cuốn đang dùng, đã tính cả phần ba mẹ thêm, sửa, ẩn. */
export const cacSachNho = theoLop(['sach-nho'], (lop): SachNho[] => apLop(SACH_NHO, (s) => s.id, lop('sach-nho'), sachTuO))

/** Bài nhỏ nhất mà học xong thì đọc được cả tên sách lẫn mọi câu. undefined: có chữ ngoài lộ trình. */
export function baiCuaSach(s: SachNho, loTrinh: BaiHoc[], traCuu: Map<string, Tieng>): number | undefined {
  return baiCanHoc({ trang: [{ canh: '', cau: [s.ten] }, ...s.trang] }, loTrinh, traCuu)
}

export interface SachCuaBe { sach: SachNho; bai: number; mo: boolean }

/** Cả kệ, xếp dễ tới khó. Sách mở khi bé đã học xong bài cần học (ba mẹ tắt lộ trình thì mở hết). */
export function keSach(loTrinh: BaiHoc[], traCuu: Map<string, Tieng>, baiDaXong: number, theoLoTrinh: boolean, ds: SachNho[] = cacSachNho()): SachCuaBe[] {
  return ds
    // Sách ba mẹ soạn có tên riêng ngoài bảng tiếng ("Bin"): vẫn cho đọc, xếp cuối kệ.
    .map((s) => ({ sach: s, bai: baiCuaSach(s, loTrinh, traCuu) ?? Infinity }))
    .sort((a, b) => a.bai - b.bai)
    .map((x) => ({ ...x, mo: !theoLoTrinh || x.bai <= baiDaXong || x.bai === Infinity }))
}

/** Cuốn để mời bé đọc: đã mở, chưa đọc, gần bài vừa học nhất. */
export function sachMoi(ke: SachCuaBe[], daDoc: Record<string, unknown>): SachNho | undefined {
  return ke.filter((x) => x.mo && x.bai !== Infinity && !daDoc[x.sach.id]).at(-1)?.sach
}
