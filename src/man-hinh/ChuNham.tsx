import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { doc, dungDoc } from '../am-thanh.ts'
import type { DuLieuApp } from '../du-lieu.ts'
import { useCaiDat } from '../logic/cai-dat.ts'
import { baiDaMo, loiChuaMo } from '../logic/lo-trinh.ts'
import { useTienDo } from '../logic/tien-do.ts'
import { baiDayChu, CHU_CAI, type BaiViet } from '../tap-viet/mau.ts'
import { BangVe } from './BangVe.tsx'
import { KhungMan, type Di } from './chung.tsx'
import { BieuTuong } from './BieuTuong.tsx'

/** Mỗi chữ tô mấy lần: Montessori cho bé lặp lại tới khi thuộc tay. */
const SO_LAN_TO = 3

/**
 * Chữ nhám (Montessori PR 4): chữ to trên bảng màu (hồng: phụ âm, xanh: nguyên âm),
 * nét có vân nhám. Bé tô bằng hai ngón đúng chiều; tô xong một lần thì app đọc ÂM
 * của chữ ("mờ", không phải tên chữ "em-mờ") và bé nói theo. Không chấm sao:
 * nét sai chỉ được nhắc lại như ở Tập viết.
 * Nghiên cứu: trẻ 5 tuổi tô chữ nổi bằng ngón tay đọc tiếng vô nghĩa tốt hơn nhóm
 * chỉ nhìn chữ (Bara, Gentaz và cộng sự 2004).
 */
export function ChuNham(props: { di: Di; dl: DuLieuApp; veTapViet: () => void }) {
  const td = useTienDo()
  const { hocTheoLoTrinh } = useCaiDat()
  const loTrinh = props.dl.loTrinh[td.loTrinh] ?? []
  const ds = useMemo(() => [...CHU_CAI].sort((a, b) => (baiDayChu(loTrinh, a.nhan!) ?? 999) - (baiDayChu(loTrinh, b.nhan!) ?? 999)), [loTrinh])
  const loai = (b: BaiViet) => (props.dl.chuCai.find((c) => c.chu === b.nhan)?.loai === 'nguyen_am' ? 'nguyen-am' : 'phu-am')
  const am = (b: BaiViet) => props.dl.chuCai.find((c) => c.chu === b.nhan)?.tenAm ?? b.nhan ?? ''
  const [dang, setDang] = useState<BaiViet>()
  const [lan, setLan] = useState(0)
  const [daTo, setDaTo] = useState<Set<string>>(new Set())
  const [dangIn, setDangIn] = useState(false)

  useEffect(() => { if (!dang) doc('Con chọn một chữ để tô nhé') }, [dang])
  useEffect(() => {
    if (!dang) return
    setLan(0)
    doc(['Con lấy hai ngón tay', 'tô theo chữ nhé', 'Đây là', am(dang)])
  }, [dang])

  // In thẻ chữ: ba mẹ dán giấy nhám lên chữ để có học cụ thật.
  useEffect(() => {
    if (!dangIn) return
    const xongIn = () => { document.body.classList.remove('dang-in-the'); setDangIn(false) }
    document.body.classList.add('dang-in-the')
    window.addEventListener('afterprint', xongIn, { once: true })
    const h = setTimeout(() => window.print(), 50)
    return () => { clearTimeout(h); window.removeEventListener('afterprint', xongIn); document.body.classList.remove('dang-in-the') }
  }, [dangIn])

  if (dang) {
    const xong = () => {
      const a = am(dang)
      setDaTo(new Set(daTo).add(dang.id))
      if (lan + 1 < SO_LAN_TO) {
        doc([a, 'Con nói theo nhé', a, 'Mình tô lần nữa'])
        setLan(lan + 1)
      } else {
        doc([a, 'Con nói theo nhé', a, 'Con giỏi lắm'])
        setLan(SO_LAN_TO)
      }
    }
    const i = ds.findIndex((b) => b.id === dang.id)
    return (
      <KhungMan di={props.di} tieuDe={`Chữ nhám ${dang.nhan}`}
        huongDan={{ hinh: '✋', loi: ['Con lấy hai ngón tay', 'tô theo chữ nhé'] }}
        ben={<button type="button" className="nut-tron" aria-label="Các chữ" onClick={() => { dungDoc(); setDang(undefined) }}>📋</button>}>
        <p className="chu-nham-am" aria-live="polite">
          {Array.from({ length: SO_LAN_TO }, (_, k) => (k < lan ? '🖐️' : '○')).join(' ')}
        </p>
        {lan < SO_LAN_TO ? (
          <BangVe key={`${dang.id}-${lan}`} bai={dang} muc={2} doKho="de" nham={loai(dang)} xong={xong} />
        ) : (
          <section className="hoan-thanh">
            <p className="sao-lon">🖐️✨</p>
            <div className="nut-viet">
              <button type="button" className="nut-chinh" aria-label="Tô lại" onClick={() => { setLan(0); doc(am(dang)) }}><BieuTuong ten="choi-lai" /></button>
              {ds[i + 1] && <button type="button" className="nut-chinh" aria-label="Chữ tiếp theo" onClick={() => setDang(ds[i + 1])}><BieuTuong ten="tiep" /></button>}
            </div>
          </section>
        )}
      </KhungMan>
    )
  }

  return (
    <KhungMan di={props.di} tieuDe="Chữ nhám"
      ben={<button type="button" className="nut-tron" aria-label="Về Tập viết" onClick={props.veTapViet}>✏️</button>}>
      <div className="luoi-nham">
        {ds.map((b) => {
          const bai = baiDayChu(loTrinh, b.nhan!)
          const chuaHoc = bai !== undefined && bai > td.baiDaXong + 1
          const khoa = !baiDaMo(bai, td.baiDaXong, hocTheoLoTrinh)
          return (
            <button key={b.id} type="button" className={`o-nham ${loai(b)} ${daTo.has(b.id) ? 'da-to' : ''} ${chuaHoc && !khoa ? 'mo' : ''} ${khoa ? 'chua-mo-lt' : ''}`}
              aria-label={`Chữ ${b.nhan}${khoa ? ' (chưa mở)' : ''}`} onClick={() => { if (khoa) { doc(loiChuaMo(bai)); return } doc(am(b)); setDang(b) }}>
              {b.nhan}
            </button>
          )
        })}
      </div>
      <p className="ghi-chu-nmo">
        Ba mẹ: bấm <button type="button" onClick={() => setDangIn(true)}>🖨️ In thẻ chữ</button> để in chữ rỗng cỡ lớn,
        dán giấy nhám (hoặc rắc cát lên keo) theo nét chữ, cho bé tô bằng hai ngón và nói âm. Cắt bìa hồng cho phụ âm, xanh cho nguyên âm.
      </p>
      {dangIn && createPortal(
        <div className="the-chu-in" aria-hidden>
          {ds.map((b) => <div key={b.id} className="the">{b.nhan}</div>)}
        </div>,
        document.body,
      )}
    </KhungMan>
  )
}
