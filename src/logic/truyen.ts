/**
 * Đọc truyện cùng bé: truyện tranh-chữ, một số danh từ được thay bằng tranh nhỏ
 * để bé tự đọc phần chữ (bé "đọc" tranh bằng cách nói tên con vật, đồ vật).
 *
 * Mọi truyện ở đây do app tự soạn (truyện dân gian, ngụ ngôn kể lại bằng lời mới),
 * không chép câu chữ hay hình từ sách có bản quyền. Tranh tạm là emoji.
 *
 * Cách viết: `[thỏ]` là một tranh (tra emoji trong HINH), chữ còn lại bé tự đọc.
 * Truyện luôn mở hết (ba mẹ đọc cùng bé). Bài cần học để tự đọc được phần chữ
 * (không tính tranh) tính tự động, chỉ dùng để xếp truyện từ dễ tới khó.
 */
import type { BaiHoc, Tieng } from '../engine/noi-dung.ts'
import { apLop, theoLop, type MucDe } from './lop-de.ts'
import { daMoToiBai, docDuoc } from './mo-khoa.ts'
import { CO_TICH } from './kho-truyen/co-tich.ts'
import { HINH_KHO, TEN_CANH_KHO } from './kho-truyen/hinh.ts'
import { NGHIN_LE_MOT_DEM } from './kho-truyen/nghin-le.ts'
import { NGU_NGON } from './kho-truyen/ngu-ngon.ts'
import { SU_TICH } from './kho-truyen/su-tich.ts'
import { THAN_THOAI } from './kho-truyen/than-thoai.ts'
import { TRUYEN_VUI } from './kho-truyen/vui.ts'

export interface TrangTruyen {
  /** Tranh lớn đầu trang (emoji ghép thành cảnh). */
  canh: string
  /** Các câu của trang, viết theo cách trên. */
  cau: string[]
  /** Lời mời bé làm theo nhân vật, hiện thành nút dưới các câu. */
  lam?: string
  /** Câu hỏi khi đọc xong trang, chỉ dùng khi ba mẹ bật "Hỏi chuyện" (xem `luotHoiTruyen`). */
  hoi?: string
}

export interface Truyen {
  id: string
  ten: string
  bia: string
  /** Ý nghĩa câu chuyện: app đọc cho bé nghe cuối truyện (bé không cần tự đọc). */
  yNghia: string[]
  /** Câu hỏi gợi ý để ba mẹ trò chuyện với bé. */
  hoi: string
  /** Tên riêng của tranh lớn trong truyện này, khi khác tên thường gọi (TEN_CANH). */
  tenCanh?: Record<string, string>
  trang: TrangTruyen[]
}

/** Tranh nhỏ thay chữ. */
export const HINH: Record<string, string> = {
  ...HINH_KHO,
  'bê': '🐮', 'dê': '🐐', 'cờ': '🚩', 'cà': '🍆', 'cá': '🐟', 'bò': '🐄', 'bé': '👧',
  'gà': '🐔', 'gà con': '🐥', 'hồ': '🏞️', 'mồi': '🪱', 'nhà': '🏡',
  'thỏ': '🐇', 'rùa': '🐢', 'con đường': '🛣️', 'đường': '🛣️', 'trời': '🌤️', 'mây': '☁️', 'cỏ': '🌿',
  'gốc cây': '🌳', 'cầu': '🌉', 'đồi': '⛰️', 'đích': '🏁', 'rừng': '🌲',
  'mèo con': '🐱', 'cặp': '🎒', 'chim sẻ': '🐦', 'cô giáo': '👩‍🏫', 'lớp': '🏫', 'sách': '📕', 'mẹ': '👩',
  'hạt bí': '🌰', 'vườn': '🏡', 'mưa': '🌧️', 'nắng': '☀️', 'mầm': '🌱', 'giàn': '🪜',
  'hoa bí': '🌼', 'quả bí': '🎃', 'canh bí': '🍲', 'bà': '👵',
  'quạ': '🐦‍⬛', 'nước': '💧', 'cái bình': '🏺', 'bình': '🏺', 'sỏi': '🪨', 'cây': '🌳',
  'cáo': '🦊', 'chùm nho': '🍇', 'nho': '🍇', 'kiến': '🐜', 'châu chấu': '🦗', 'mùa đông': '❄️', 'tuyết': '❄️', 'thóc': '🌾',
  'sư tử': '🦁', 'chuột': '🐭', 'chuột nhắt': '🐭', 'lưới': '🕸️', 'thợ săn': '🏹',
  'cậu bé': '👦', 'cừu': '🐑', 'sói': '🐺', 'dân làng': '👨‍👩‍👧',
  'miếng thịt': '🍖', 'gà mái': '🐔', 'trứng': '🥚', 'trứng vàng': '🥚', 'ông lão': '👴',
  'dê đen': '🐐', 'dê trắng': '🐐', 'suối': '🌊', 'đũa': '🥢', 'bó đũa': '🥢', 'ba': '👨', 'các con': '👦👧',
  'bồ câu': '🕊️', 'chiếc lá': '🍃', 'mèo': '🐈', 'chuông': '🔔', 'chó': '🐕', 'khúc xương': '🦴', 'bóng': '🌊',
  'gió': '🌬️', 'mặt trời': '☀️', 'áo khoác': '🧥', 'người': '🚶',
}

/** Tên các hình trong tranh lớn đầu trang, dùng khi truyện không có sẵn từ `[...]` cho hình đó. */
export const TEN_CANH: Record<string, string> = {
  ...TEN_CANH_KHO,
  '👵': 'bà', '👧': 'bé', '👦': 'cậu bé', '👨': 'ba', '👴': 'ông lão', '👩': 'mẹ',
  '🌳': 'cây', '🌿': 'cỏ', '☀️': 'mặt trời', '🌙': 'mặt trăng', '🖍️': 'bút màu', '🍲': 'nồi canh', '🌉': 'cầu',
  '🏆': 'cúp vàng', '❤️': 'yêu thương', '💬': 'nói chuyện', '💨': 'chạy nhanh', '⬆️': 'nhảy lên cao',
  '🎶': 'ca hát', '😴': 'ngủ', '🙏': 'cầu xin', '📢': 'la to', '😆': 'cười khúc khích', '👀': 'nhìn',
  '💭': 'suy nghĩ', '😢': 'buồn', '❌': 'không còn', '😠': 'tức giận', '💥': 'ầm ầm', '✋': 'bàn tay',
  '🤗': 'ôm nhau', '🦵': 'cái chân', '💡': 'nghĩ ra cách', '👏': 'vỗ tay', '❓': 'câu hỏi', '😊': 'vui vẻ',
}

/** Truyện đầu tiên của app: 4 truyện tự soạn rồi tới ngụ ngôn. */
const TRUYEN_DAU: Truyen[] = [
  {
    id: 'di-bo',
    ten: 'Bé đi bộ',
    bia: '👵👧',
    yNghia: ["Đi bộ cùng bà, bé nhìn thấy bao nhiêu điều hay quanh mình.", "Đi chơi cùng ông bà, ba mẹ là niềm vui lớn của cả nhà."],
    hoi: "Hôm nay con muốn đi bộ cùng ai?",
    trang: [
      { canh: '👵👧🌳', cau: ['Bà và bé đi bộ.', 'Bé đi, bà đi.'], lam: 'Con đi bộ tại chỗ nào!', hoi: 'Con đoán xem bà và bé đi bộ ở đâu?' },
      { canh: '🐮🐐', cau: ['Bé có [bê], có [dê].', 'Bé có [cờ] đỏ.'] },
      { canh: '🍆🐟', cau: ['Bà có [cà], có [cá].'], hoi: 'Con thích ăn món gì bà nấu?' },
      { canh: '🖍️🐄', cau: ['Bé về, bé vẽ [bò].', 'Bé vẽ cả bà.'], hoi: 'Con muốn vẽ ai trong nhà mình?' },
    ],
  },
  {
    id: 'nha-ba',
    ten: 'Về nhà bà',
    bia: '🏡🐔',
    yNghia: ["Nhà bà có gà, có chó, có hồ cá, cái gì cũng đáng yêu.", "Bà thương bé, bé cũng thương bà. Con hãy hay về thăm ông bà nhé."],
    hoi: "Con thích nhất điều gì ở nhà ông bà?",
    trang: [
      { canh: '🏡👵', cau: ['Bé về [nhà] bà.', 'Nhà bà có [gà], có [chó], có [hồ].'] },
      { canh: '🐔🐥🐥🐥', cau: ['[gà] mẹ đi ra bờ [hồ].', 'Ba [gà con] đi kề mẹ.'], hoi: 'Gà con đi theo ai?' },
      { canh: '🏞️🐟', cau: ['Hồ có [cá] to, [cá] nhỏ.', 'Bé thả [mồi] cho [cá].'], hoi: 'Vì sao cá bơi lại gần bé?' },
      { canh: '🌙😴', cau: ['Bà ru bé ngủ.', 'Bé mơ có [gà], có [cá].'], lam: 'Con giả vờ ngủ thật ngon nào!', hoi: 'Tối qua con mơ thấy gì?' },
    ],
  },
  {
    id: 'cay-bi',
    ten: 'Cây bí của bé',
    bia: '🌱🌼',
    yNghia: ["Một hạt bí nhỏ, nhờ chăm sóc mỗi ngày mà thành quả bí to.", "Việc gì mình chăm chỉ làm từng chút, rồi sẽ có kết quả tốt."],
    hoi: "Con có muốn trồng một cái cây không?",
    tenCanh: { '🌿': 'dây bí' },
    trang: [
      { canh: '👵👧🏡', cau: ['Bà cho bé [hạt bí].', 'Bé gieo [hạt bí] ở góc [vườn].'], hoi: 'Con đoán hạt bí sẽ thành cái gì?' },
      { canh: '🌧️☀️🌱', cau: ['[mưa] rơi, rồi [nắng] lên.', '[hạt bí] nảy [mầm].'], lam: 'Con ngồi xuống rồi từ từ đứng lên như mầm cây nào!', hoi: 'Hạt bí cần gì để nảy mầm?' },
      { canh: '🌿🌼', cau: ['[cây] bí bò lên [giàn].', '[hoa bí] nở to.'] },
      { canh: '🎃🍲', cau: ['Ít lâu sau, có [quả bí] to.', '[bà] và bé nấu [canh bí].', 'Cả nhà ăn ngon.'], hoi: 'Quả bí to từ đâu mà có?' },
    ],
  },
  {
    id: 'meo-di-hoc',
    ten: 'Mèo con đi học',
    bia: '🐱🎒',
    yNghia: ["Mèo con chăm đi học, chào hỏi bạn bè và đọc bài thật to.", "Đi học là vui, vì mỗi ngày mình biết thêm điều mới."],
    hoi: "Hôm nay con đã học được chữ gì?",
    trang: [
      { canh: '🐱🎒☀️', cau: ['Sáng nay, [mèo con] đeo [cặp] đi học.'], hoi: 'Mèo con bỏ gì vào cặp để đi học?' },
      { canh: '🐱🐦', cau: ['Ở bờ ao, [mèo con] gặp [chim sẻ].', '[chim sẻ] hót: “Chào [mèo con]!”'], lam: 'Con vẫy tay chào chim sẻ nào!', hoi: 'Khi gặp bạn, con chào bạn thế nào?' },
      { canh: '🏫👩‍🏫', cau: ['Đến [lớp], [cô giáo] cho cả lớp đọc [sách].', '[mèo con] đọc to, rõ ràng.'] },
      { canh: '🐱👩❤️', cau: ['Về nhà, [mèo con] kể cho [mẹ] nghe.', '[mẹ] ôm [mèo con] thật chặt.'], hoi: 'Mèo con kể gì cho mẹ nghe?' },
    ],
  },
  {
    id: 'tho-rua',
    ten: 'Thỏ và rùa thi chạy',
    bia: '🐇🐢',
    yNghia: ["Thỏ chạy nhanh nhưng chủ quan, nên đã thua.", "Rùa chậm nhưng cố gắng không bỏ cuộc, nên đã thắng.", "Con đừng coi thường người khác, và cứ kiên trì, con sẽ làm được."],
    hoi: "Khi làm việc gì khó, con sẽ cố gắng như bạn rùa chứ?",
    trang: [
      { canh: '🌲🐇🐢', cau: ['Ở bìa [rừng] có [thỏ] và [rùa].', '[thỏ] chạy rất nhanh.', '[rùa] bò rất chậm.'] },
      { canh: '🐇💬🐢', cau: ['[thỏ] chê: “[rùa] ơi, bạn chậm quá!”', '[rùa] nói: “Mình thi chạy nhé!”'], hoi: 'Con đoán ai sẽ thắng?' },
      { canh: '🛣️🐇💨', cau: ['Hai bạn chạy trên [con đường] nhỏ.', '[thỏ] vọt lên trước.', '[rùa] cứ bò, bò mãi.'], lam: 'Con chạy tại chỗ thật nhanh như thỏ nào!' },
      { canh: '🌤️☁️🌿', cau: ['[thỏ] ngắm [trời], ngắm [mây].', 'Nó nhai mấy lá [cỏ] non, rồi nằm ngủ.'], hoi: 'Chuyện gì xảy ra nếu thỏ ngủ quên?' },
      { canh: '🐢🌉⛰️', cau: ['[rùa] không nghỉ chút nào.', 'Nó bò qua [cầu], bò qua [đồi].'], lam: 'Con bò thật chậm như rùa nào!', hoi: 'Vì sao rùa không dừng lại nghỉ?' },
      { canh: '🏁🐢🏆', cau: ['Lúc [thỏ] thức dậy, [rùa] đã về [đích].', 'Chậm mà chăm thì vẫn thắng.'], hoi: 'Lúc thức dậy, thỏ thấy thế nào?' },
    ],
  },
  {
    id: 'qua-khat-nuoc',
    ten: 'Quạ khát nước',
    bia: '🐦‍⬛🏺',
    yNghia: ["Quạ không với được nước, nhưng quạ không khóc, mà chịu khó nghĩ cách.", "Khi gặp khó, con hãy bình tĩnh suy nghĩ, sẽ tìm ra cách hay."],
    hoi: "Nếu là quạ, con sẽ làm gì?",
    trang: [
      { canh: '☀️🐦‍⬛', cau: ['Trời nắng to.', '[quạ] khát [nước] lắm.'], hoi: 'Khi khát nước, con làm gì?' },
      { canh: '🐦‍⬛🏺', cau: ['[quạ] bay mãi, thấy một [cái bình].', 'Trong [bình] có ít [nước], [quạ] không uống được.'], lam: 'Con vẫy hai tay bay như quạ nào!', hoi: 'Con đoán quạ sẽ làm cách nào để uống được nước?' },
      { canh: '🐦‍⬛🪨🪨', cau: ['[quạ] nghĩ ra một cách.', 'Nó gắp từng hòn [sỏi] thả vào [bình].'] },
      { canh: '🏺💧🐦‍⬛', cau: ['[nước] dâng lên dần dần.', '[quạ] uống no rồi bay đi.'], hoi: 'Vì sao thả sỏi vào thì nước dâng lên?' },
    ],
  },
  {
    id: 'cao-nho',
    ten: 'Cáo và chùm nho',
    bia: '🦊🍇',
    yNghia: ["Cáo không hái được nho, lại nói là nho chua.", "Khi chưa làm được, mình nên nói thật và thử lại, đừng chê bai."],
    hoi: "Có việc gì con chưa làm được mà muốn thử lại không?",
    tenCanh: { '🌿': 'lá nho', '💨': 'bỏ đi' },
    trang: [
      { canh: '🦊☀️', cau: ['Một hôm, [cáo] đi tìm cái ăn.', 'Bụng [cáo] đói meo.'], hoi: 'Bụng đói thì mình thấy thế nào?' },
      { canh: '🍇🌿', cau: ['[cáo] thấy [chùm nho] chín mọng treo trên cao.'] },
      { canh: '🦊⬆️🍇', cau: ['[cáo] nhảy lên, nhảy mãi mà không với tới.'], lam: 'Con nhón chân với chùm nho nào!', hoi: 'Con có cách nào giúp cáo hái nho không?' },
      { canh: '🦊💨', cau: ['[cáo] bỏ đi và nói: “[nho] còn xanh, chua lắm!”', 'Không làm được thì đừng chê bai nhé.'], hoi: 'Cáo có biết nho chua thật không?' },
    ],
  },
  {
    id: 'kien-chau-chau',
    ten: 'Kiến và châu chấu',
    bia: '🐜🦗',
    yNghia: ["Kiến chăm làm nên mùa đông có cái ăn. Châu chấu chỉ mải chơi nên bị đói.", "Con chơi vui, nhưng cũng nhớ làm việc của mình nhé.", "Kiến còn biết chia sẻ với bạn lúc khó khăn."],
    hoi: "Hôm nay con đã giúp ba mẹ việc gì?",
    trang: [
      { canh: '☀️🐜🌾', cau: ['Mùa hè, [kiến] chăm chỉ tha [thóc] về tổ.'], lam: 'Con giả vờ vác bao thóc nặng nào!' },
      { canh: '🦗🎶', cau: ['[châu chấu] chỉ ca hát, nhảy nhót cả ngày.', '[châu chấu] cười: “Làm chi cho mệt!”'], hoi: 'Con thích giống kiến hay giống châu chấu?' },
      { canh: '❄️🦗', cau: ['[mùa đông] tới, trời lạnh buốt.', '[châu chấu] đói, run cầm cập.'], hoi: 'Con đoán kiến có giúp châu chấu không?' },
      { canh: '🐜🦗🍲', cau: ['[kiến] cho [châu chấu] vào nhà, chia cho bạn ít [thóc].', 'Từ đó, [châu chấu] biết chăm làm.'], hoi: 'Vì sao kiến chia thóc cho bạn?' },
    ],
  },
  {
    id: 'su-tu-chuot',
    ten: 'Sư tử và chuột nhắt',
    bia: '🦁🐭',
    yNghia: ["Sư tử tha cho chuột, rồi chuột nhỏ lại cứu được sư tử.", "Ai cũng có thể giúp người khác, dù bé nhỏ.", "Mình tốt với bạn, bạn sẽ tốt với mình."],
    hoi: "Con đã giúp được ai chưa?",
    trang: [
      { canh: '🦁😴🐭', cau: ['[sư tử] đang ngủ thì [chuột nhắt] chạy qua mặt.', '[sư tử] tỉnh dậy, tóm lấy [chuột].'], hoi: 'Con đoán sư tử sẽ làm gì chuột?' },
      { canh: '🐭🙏', cau: ['[chuột] xin: “Thả tôi ra, mai sau tôi sẽ giúp bạn.”', '[sư tử] cười rồi thả [chuột] đi.'], lam: 'Con gầm lên như sư tử nào!' },
      { canh: '🦁🕸️🏹', cau: ['Ít lâu sau, [sư tử] bị mắc vào [lưới] của [thợ săn].'], hoi: 'Ai sẽ đến cứu sư tử?' },
      { canh: '🐭🕸️🦁', cau: ['[chuột] chạy tới, gặm đứt [lưới].', 'Bạn nhỏ cũng giúp được bạn lớn.'], hoi: 'Chuột nhỏ giúp sư tử bằng cách nào?' },
    ],
  },
  {
    id: 'cau-be-chan-cuu',
    ten: 'Cậu bé chăn cừu',
    bia: '👦🐑',
    yNghia: ["Cậu bé nói dối nhiều lần, nên khi nói thật thì không ai tin nữa.", "Con hãy luôn nói thật, để mọi người tin con nhé."],
    hoi: "Vì sao lần cuối không ai đến giúp cậu bé?",
    trang: [
      { canh: '👦🐑🐑', cau: ['Có [cậu bé] đi chăn [cừu] trên đồi.', 'Cậu thấy buồn, muốn trêu mọi người.'] },
      { canh: '👦📢', cau: ['Cậu la lên: “[sói] tới! [sói] tới!”', '[dân làng] chạy lên, chẳng có [sói] nào.'], hoi: 'Dân làng thấy thế nào khi không có con sói nào?' },
      { canh: '👦😆', cau: ['Cậu cười khúc khích.', 'Lần sau, cậu lại nói dối như thế.'], hoi: 'Cậu bé làm vậy có đúng không?' },
      { canh: '🐺🐑👦', cau: ['Rồi [sói] tới thật.', 'Cậu la to mà không ai tin nữa.', 'Con nhớ nói thật nhé.'], hoi: 'Nếu là cậu bé, con sẽ nói gì với dân làng?' },
    ],
  },
  {
    id: 'cao-qua',
    ten: 'Cáo và quạ',
    bia: '🦊🐦‍⬛',
    yNghia: ["Cáo khen quạ chỉ để lấy miếng thịt.", "Khi ai khen mình quá lời, con hãy suy nghĩ kỹ, đừng vội tin."],
    hoi: "Nếu là quạ, con có mở miệng hát không?",
    trang: [
      { canh: '🐦‍⬛🍖🌳', cau: ['[quạ] ngậm [miếng thịt], đậu trên cành [cây].'] },
      { canh: '🦊👀', cau: ['[cáo] thèm lắm, bèn khen: “[quạ] ơi, bạn hát hay lắm!”'] },
      { canh: '🐦‍⬛🎶🍖', cau: ['[quạ] mở mỏ ra hát.', '[miếng thịt] rơi xuống đất.'] },
      { canh: '🦊🍖', cau: ['[cáo] chộp lấy rồi chạy mất.', 'Đừng tin lời khen nịnh, con nhé.'] },
    ],
  },
  {
    id: 'ga-de-trung-vang',
    ten: 'Gà đẻ trứng vàng',
    bia: '🐔🥚',
    yNghia: ["Ông lão muốn có thật nhiều vàng ngay, nên mất cả con gà quý.", "Có cái tốt rồi thì mình biết đủ và giữ gìn, đừng tham lam."],
    hoi: "Con có món đồ nào con rất quý không?",
    trang: [
      { canh: '👴🐔', cau: ['[ông lão] có một con [gà mái] lạ.', 'Mỗi ngày, gà đẻ một quả [trứng vàng].'] },
      { canh: '👴💭', cau: ['[ông lão] nghĩ: “Bụng gà chắc có nhiều vàng lắm.”'] },
      { canh: '👴😢', cau: ['[ông lão] mổ bụng gà ra xem.', 'Trong bụng gà chẳng có gì cả.'] },
      { canh: '🥚❌', cau: ['Từ đó, [ông lão] không còn [trứng vàng] nữa.', 'Tham quá thì mất hết.'] },
    ],
  },
  {
    id: 'hai-de-qua-cau',
    ten: 'Hai dê qua cầu',
    bia: '🐐🌉🐐',
    yNghia: ["Hai bạn dê không ai chịu nhường ai, nên cả hai cùng ngã.", "Biết nhường nhịn bạn bè thì ai cũng vui và an toàn."],
    hoi: "Khi con và bạn cùng muốn một món đồ chơi, con sẽ làm gì?",
    tenCanh: { '💥': 'húc nhau' },
    trang: [
      { canh: '🐐🌉🐐', cau: ['[dê đen] và [dê trắng] cùng qua một [cầu] nhỏ.'] },
      { canh: '🐐😠🐐', cau: ['[dê đen] nói: “Bạn lùi lại cho tôi qua trước!”', '[dê trắng] nói: “Không, tôi qua trước!”'] },
      { canh: '🐐💥🐐', cau: ['Hai bạn húc nhau ở giữa [cầu].'] },
      { canh: '🌊🐐🐐', cau: ['Cả hai cùng rơi tõm xuống [suối].', 'Biết nhường nhau thì không ai bị ngã.'] },
    ],
  },
  {
    id: 'bo-dua',
    ten: 'Bó đũa',
    bia: '🥢',
    yNghia: ["Một chiếc đũa thì dễ gãy, cả bó đũa thì rất chắc.", "Anh chị em trong nhà thương yêu nhau, đoàn kết, thì sẽ mạnh mẽ."],
    hoi: "Con sẽ làm gì để anh chị em trong nhà vui?",
    tenCanh: { '👦': 'con trai', '👧': 'con gái' },
    trang: [
      { canh: '👨👦👧', cau: ['Có [ba] và [các con] hay cãi nhau.'] },
      { canh: '🥢', cau: ['[ba] đưa ra một [bó đũa]: “Ai bẻ gãy được bó này?”', 'Không ai bẻ được.'] },
      { canh: '🥢✋', cau: ['[ba] tháo bó ra, bẻ từng chiếc [đũa].', 'Chiếc nào cũng gãy dễ dàng.'] },
      { canh: '👨🤗👦👧', cau: ['[ba] nói: “Các con thương nhau thì sẽ mạnh như [bó đũa].”'] },
    ],
  },
  {
    id: 'kien-bo-cau',
    ten: 'Kiến và bồ câu',
    bia: '🐜🕊️',
    yNghia: ["Bồ câu cứu kiến, rồi kiến lại cứu bồ câu.", "Giúp đỡ nhau lúc khó khăn, ai cũng có lúc cần bạn."],
    hoi: "Bạn nào đã từng giúp con?",
    trang: [
      { canh: '🐜🌊', cau: ['[kiến] ra [suối] uống [nước], chẳng may bị trượt chân.'] },
      { canh: '🕊️🍃', cau: ['[bồ câu] thấy vậy, thả [chiếc lá] xuống.', '[kiến] bò lên lá, vào bờ.'] },
      { canh: '🏹🕊️', cau: ['Hôm sau, [thợ săn] nhắm bắn [bồ câu].'] },
      { canh: '🐜🦵🕊️', cau: ['[kiến] cắn vào chân [thợ săn].', '[bồ câu] bay đi, thoát nạn.', 'Giúp bạn thì bạn sẽ giúp lại mình.'], lam: 'Con dang tay bay như bồ câu nào!' },
    ],
  },
  {
    id: 'chuot-deo-chuong',
    ten: 'Đeo chuông cho mèo',
    bia: '🐭🔔🐈',
    yNghia: ["Ý kiến nghe thì hay, nhưng không ai dám làm.", "Nói thì dễ, làm mới khó. Con hãy nghĩ xem việc mình nói có làm được không nhé."],
    hoi: "Con có nghĩ ra cách nào khác cho các bạn chuột không?",
    trang: [
      { canh: '🐭🐭🐭', cau: ['Họ nhà [chuột] họp bàn.', 'Ai cũng sợ [mèo].'] },
      { canh: '🐭💡🔔', cau: ['Một [chuột] nói: “Ta đeo [chuông] vào cổ [mèo].”', '“[mèo] tới là [chuông] kêu, ta chạy kịp.”'] },
      { canh: '🐭👏', cau: ['Cả bọn khen hay quá.'] },
      { canh: '🐭❓🐈', cau: ['[chuột] già hỏi: “Thế ai sẽ đeo [chuông] cho [mèo]?”', 'Cả bọn im lặng.', 'Nói thì dễ, làm mới khó.'] },
    ],
  },
  {
    id: 'cho-va-bong',
    ten: 'Chó và cái bóng',
    bia: '🐕🦴',
    yNghia: ["Chó đã có khúc xương, lại muốn lấy thêm, nên mất cả cái mình có.", "Biết quý những gì mình đang có, đừng tham lam con nhé."],
    hoi: "Cái bóng dưới nước là gì vậy con?",
    tenCanh: { '💬': 'sủa to' },
    trang: [
      { canh: '🐕🦴', cau: ['[chó] ngậm một [khúc xương] to, đi qua [cầu].'] },
      { canh: '🌊🐕', cau: ['Nhìn xuống [suối], nó thấy một con chó khác.', 'Con chó kia cũng ngậm [khúc xương].'] },
      { canh: '🐕💬', cau: ['[chó] muốn giành nốt [khúc xương] kia, bèn sủa to.'] },
      { canh: '🦴🌊😢', cau: ['[khúc xương] rơi tõm xuống [suối].', 'Con chó kia chỉ là cái [bóng] của nó.', 'Tham lam thì mất cả.'] },
    ],
  },
  {
    id: 'gio-mat-troi',
    ten: 'Gió và mặt trời',
    bia: '🌬️☀️',
    yNghia: ["Gió thổi mạnh mà không làm được, mặt trời ấm áp thì làm được.", "Nói nhẹ nhàng, dịu dàng thì người khác dễ nghe theo hơn là la to."],
    hoi: "Con muốn nói chuyện với bạn nhẹ nhàng như mặt trời không?",
    trang: [
      { canh: '🌬️☀️', cau: ['[gió] và [mặt trời] thi xem ai mạnh hơn.'] },
      { canh: '🚶🧥', cau: ['Có [người] mặc [áo khoác] đi trên [đường].', 'Ai làm [người] đó cởi áo thì thắng.'] },
      { canh: '🌬️🧥', cau: ['[gió] thổi thật mạnh.', '[người] đó càng kéo chặt áo.'], lam: 'Con thổi thật mạnh như gió nào!' },
      { canh: '☀️😊', cau: ['[mặt trời] chiếu nắng ấm.', '[người] đó thấy nóng, cởi áo ra.', 'Hiền lành làm được nhiều việc hơn.'] },
    ],
  },
]

export interface KeTruyen { id: string; ten: string; hinh: string; ds: Truyen[] }

/** Số truyện tự soạn đứng đầu TRUYEN_DAU, phần còn lại là ngụ ngôn. */
const SO_TU_SOAN = 4

/** Các kệ truyện theo loại, đúng thứ tự hiện trong màn Đọc truyện. */
export const KE_TRUYEN: KeTruyen[] = [
  { id: 'cua-be', ten: 'Truyện của bé', hinh: '👧📖', ds: TRUYEN_DAU.slice(0, SO_TU_SOAN) },
  { id: 'ngu-ngon', ten: 'Truyện ngụ ngôn', hinh: '🐇🐢', ds: [...TRUYEN_DAU.slice(SO_TU_SOAN), ...NGU_NGON] },
  { id: 'vui', ten: 'Truyện vui', hinh: '🥕😆', ds: TRUYEN_VUI },
  { id: 'co-tich', ten: 'Truyện cổ tích', hinh: '👸🏰', ds: CO_TICH },
  { id: 'nghin-le', ten: 'Nghìn lẻ một đêm', hinh: '🧞🌙', ds: NGHIN_LE_MOT_DEM },
  { id: 'than-thoai', ten: 'Thần thoại', hinh: '☀️⚡', ds: THAN_THOAI },
  { id: 'su-tich', ten: 'Truyền thuyết, sự tích', hinh: '🐉🎋', ds: SU_TICH },
]

export const TRUYEN: Truyen[] = KE_TRUYEN.flatMap((k) => k.ds)

/** Truyện ba mẹ soạn hoặc sửa: các ô trong khu Quản trị thành một truyện. */
export function truyenTuO(o: MucDe, id: string): Truyen {
  const t = o as unknown as Truyen
  const hoi = t.hoi.trim()
  return { id, ten: t.ten, bia: t.bia, yNghia: t.yNghia, hoi: hoi.endsWith('?') ? hoi : `${hoi}?`, tenCanh: t.tenCanh, trang: t.trang.map(({ hoi: h, lam, ...tr }) => ({ ...tr, ...(lam?.trim() && { lam }), ...(h?.trim() && { hoi: h }) })) }
}

/** Đọc xong một trang thì hỏi gì. `ai`: nhân vật hỏi, hay nhường ba mẹ hỏi (câu có sẵn là gợi ý). */
export interface LuotHoi { ai: 'nhan-vat' | 'ba-me'; hoi: string }

/**
 * Nhân vật hỏi trước cho ba mẹ quen cách hỏi, tới cuối truyện thì nhường ba mẹ
 * (trang cuối, hoặc hai trang cuối nếu truyện từ 6 trang).
 */
export function luotHoiTruyen(t: Truyen, trang: number): LuotHoi | undefined {
  const hoi = t.trang[trang]?.hoi?.trim()
  if (!hoi) return undefined
  const nhuong = t.trang.length >= 6 ? 2 : 1
  return { ai: trang >= t.trang.length - nhuong ? 'ba-me' : 'nhan-vat', hoi }
}

/** Các kệ và truyện đang dùng, đã tính cả phần ba mẹ thêm, sửa, ẩn. Kệ trống thì bỏ. */
export const cacKe = theoLop(['truyen', 'ke-truyen'], (lop): KeTruyen[] => {
  if (!lop('truyen') && !lop('ke-truyen')) return KE_TRUYEN
  const ke = apLop(KE_TRUYEN, (k) => k.id, lop('ke-truyen'), (o, id, goc): KeTruyen => ({ id, ten: String(o.ten), hinh: String(o.hinh), ds: goc?.ds ?? [] }))
  const truyen = apLop(
    KE_TRUYEN.flatMap((k) => k.ds.map((t) => ({ ke: k.id, t }))), (x) => x.t.id, lop('truyen'),
    (o, id) => ({ ke: String(o.ke), t: truyenTuO(o, id) }),
  )
  return ke.map((k) => ({ ...k, ds: truyen.filter((x) => x.ke === k.id).map((x) => x.t) })).filter((k) => k.ds.length)
})
export const cacTruyen = theoLop(['truyen', 'ke-truyen'], (): Truyen[] => cacKe().flatMap((k) => k.ds))

/** Tranh ba mẹ chọn cho từ chưa có trong HINH, dùng chung cho mọi truyện. */
const hinhBaMe = theoLop(['truyen'], (lop): Record<string, string> =>
  Object.assign({}, ...Object.values(lop('truyen') ?? {}).map((o) => o?.tranh)))

/** Một mẩu trong câu: chữ bé tự đọc, tranh, hoặc dấu câu (không chạm được). */
export type Manh =
  | { loai: 'chu'; chu: string }
  | { loai: 'hinh'; tu: string; hinh: string }
  | { loai: 'dau'; chu: string }

/** Tách một câu thành chữ, tranh, dấu câu. Chữ viết hoa đầu câu giữ nguyên để hiện. */
export function tachCau(cau: string, them: Record<string, string> = hinhBaMe()): Manh[] {
  const ra: Manh[] = []
  const re = /\[([^\]]+)\]|([\p{L}]+)|([^\s\p{L}[\]]+)/gu
  for (const m of cau.normalize('NFC').matchAll(re)) {
    if (m[1]) {
      // Tên riêng ([Rùa Vàng]) giữ chữ hoa để hiện dưới tranh; tra tranh thì không phân biệt.
      ra.push({ loai: 'hinh', tu: m[1], hinh: HINH[m[1].toLowerCase()] ?? them[m[1].toLowerCase()] ?? '❓' })
    } else if (m[2]) ra.push({ loai: 'chu', chu: m[2] })
    else if (m[3]) ra.push({ loai: 'dau', chu: m[3] })
  }
  return ra
}

/** Một chữ/tranh kèm dấu câu dính hai bên, để dấu câu không bị xuống dòng một mình. */
export interface Cum { truoc: string; m: Exclude<Manh, { loai: 'dau' }>; sau: string }

export function gomCum(ds: Manh[]): Cum[] {
  const ra: Cum[] = []
  let cho = ''
  for (const m of ds) {
    if (m.loai !== 'dau') { ra.push({ truoc: cho, m, sau: '' }); cho = ''; continue }
    // Ngoặc mở dính vào chữ sau; dấu khác dính vào chữ trước.
    const mo = m.chu.match(/^[“"(]+$/) || !ra.length
    if (mo) cho += m.chu
    else ra[ra.length - 1].sau += m.chu
  }
  return ra
}

/** Một emoji trọn vẹn, kể cả emoji ghép (👩‍🏫, 🐦‍⬛). */
const RE_EMOJI = /\p{Extended_Pictographic}\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*/gu

/** Các từ `[...]` có hình này, theo thứ tự xuất hiện, không lặp. */
function tuCoHinh(cacTrang: TrangTruyen[], hinh: string, them?: Record<string, string>): string[] {
  const ra = new Set<string>()
  for (const tr of cacTrang) for (const c of tr.cau) for (const m of tachCau(c, them)) if (m.loai === 'hinh' && m.hinh === hinh) ra.add(m.tu)
  return [...ra]
}

let nguoc: Map<string, string> | undefined
/** Tên lấy ngược từ kho tranh nhỏ (🐱 là "mèo con"), cho truyện ba mẹ soạn dùng hình chưa có trong TEN_CANH. */
function tenTheoTranh(hinh: string): string | undefined {
  nguoc ??= new Map(Object.entries(HINH).reverse().map(([ten, h]) => [h, ten]))
  return nguoc.get(hinh)
}

/**
 * Tách tranh lớn đầu trang thành từng hình kèm tên để bé chạm nghe. Ưu tiên đúng từ
 * truyện đang dùng (trong trang, rồi cả truyện), sau đó mới tới tên thường gọi.
 * Hình lặp lại thì lấy lần lượt các tên: 🐐🌉🐐 là dê đen, cầu, dê trắng.
 */
export function hinhTrongCanh(t: Pick<Truyen, 'trang' | 'tenCanh'>, trang: TrangTruyen, them?: Record<string, string>): { hinh: string; ten: string }[] {
  const lan = new Map<string, number>()
  return (trang.canh.match(RE_EMOJI) ?? []).map((hinh) => {
    const n = lan.get(hinh) ?? 0
    lan.set(hinh, n + 1)
    const trongTrang = tuCoHinh([trang], hinh, them)
    const tu = trongTrang.length ? trongTrang : tuCoHinh(t.trang, hinh, them)
    const ten = t.tenCanh?.[hinh] ?? tu[Math.min(n, tu.length - 1)] ?? TEN_CANH[hinh] ?? tenTheoTranh(hinh) ?? ''
    return { hinh, ten }
  })
}

/** Câu để máy đọc: tranh đổi thành chữ, viết hoa chữ đầu câu. */
export function cauDeDoc(cau: string): string {
  const s = cau.normalize('NFC').replace(/\[([^\]]+)\]/g, '$1').trim()
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/** Các nhịp đọc chậm từng chữ (tranh đọc nguyên cụm). */
export function nhipTungChu(cau: string): string[] {
  return tachCau(cau).flatMap((m) => (m.loai === 'chu' ? [m.chu.toLowerCase()] : m.loai === 'hinh' ? [m.tu.toLowerCase()] : []))
}

/** Mọi tiếng bé phải tự đọc trong truyện (không tính tranh). */
export function tiengCuaTruyen(t: Pick<Truyen, 'trang'>): string[] {
  const ra = new Set<string>()
  for (const tr of t.trang) for (const c of tr.cau) for (const m of tachCau(c)) if (m.loai === 'chu') ra.add(m.chu.toLowerCase())
  return [...ra]
}

const moTheoBai = new WeakMap<BaiHoc[], ReturnType<typeof daMoToiBai>[]>()

/**
 * Bài nhỏ nhất mà học xong thì đọc được mọi chữ trong truyện.
 * undefined: có tiếng không có trong bảng tiếng (viết sai) hoặc lộ trình chưa dạy.
 */
export function baiCanHoc(t: Pick<Truyen, 'trang'>, loTrinh: BaiHoc[], traCuu: Map<string, Tieng>): number | undefined {
  // Phần đã mở của mỗi bài chỉ tính một lần cho mỗi lộ trình, dùng chung cho mọi truyện.
  let mo = moTheoBai.get(loTrinh)
  if (!mo) moTheoBai.set(loTrinh, (mo = []))
  let lon = 1
  for (const x of tiengCuaTruyen(t)) {
    const tg = traCuu.get(x)
    if (!tg) return undefined
    const k = loTrinh.findIndex((_, i) => docDuoc(tg, (mo[i] ??= daMoToiBai(loTrinh, i + 1))))
    if (k < 0) return undefined
    lon = Math.max(lon, k + 1)
  }
  return lon
}

/** Truyện xếp từ dễ tới khó, kèm bài cần học. */
export function dsTruyen(loTrinh: BaiHoc[], traCuu: Map<string, Tieng>, ds: Truyen[] = cacTruyen()): { truyen: Truyen; bai: number }[] {
  return ds.map((truyen) => ({ truyen, bai: baiCanHoc(truyen, loTrinh, traCuu) ?? loTrinh.length }))
    .sort((a, b) => a.bai - b.bai)
}

// ---------- Truyện bé đã đọc xong (lưu trên máy) ----------

const KHOA = 'luyen-doc:truyen-da-doc'

export function truyenDaDoc(): Set<string> {
  try {
    const s = localStorage.getItem(KHOA)
    const ds = s ? JSON.parse(s) : []
    return new Set(Array.isArray(ds) ? ds.filter((x) => typeof x === 'string') : [])
  } catch {
    return new Set()
  }
}

export function ghiDaDoc(id: string): void {
  try {
    const ds = truyenDaDoc()
    ds.add(id)
    localStorage.setItem(KHOA, JSON.stringify([...ds]))
  } catch { /* máy không cho lưu thì thôi */ }
}
