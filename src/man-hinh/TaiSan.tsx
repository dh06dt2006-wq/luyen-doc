import { useEffect, useRef, useState } from 'react'
import { anhDaCo, coTheTaiSan, doMB, dsAnh, taiNhieu, tongByte, type TepAnh } from '../logic/tai-san.ts'

/** Khu người lớn: tải hết ảnh về máy để bé học khi không có mạng (đi xe, về quê). */
export function TaiSan() {
  const [ds, setDs] = useState<TepAnh[]>()
  const [co, setCo] = useState<Set<string>>(new Set())
  const [dang, setDang] = useState(false)
  const [bao, setBao] = useState<string>()
  const dung = useRef<AbortController>(undefined)
  const nap = () => Promise.all([dsAnh(), anhDaCo()]).then(([d, c]) => { setDs(d); setCo(c) })
  useEffect(() => {
    if (coTheTaiSan()) nap().catch(() => setBao('Chưa đọc được danh sách ảnh. Nối mạng rồi mở lại trang này.'))
    return () => dung.current?.abort()
  }, [])

  if (!coTheTaiSan()) return <p>Trình duyệt này không giữ được ảnh trên máy.</p>

  const thieu = ds?.filter((t) => !co.has(t.duong)) ?? []
  const tong = tongByte(ds ?? [])
  const con = tongByte(thieu)
  const tai = async () => {
    setBao(undefined)
    setDang(true)
    const c = new AbortController()
    dung.current = c
    // Xin máy đừng tự dọn khi thiếu chỗ; máy có thể từ chối, không sao.
    navigator.storage?.persist?.().catch(() => {})
    const conLai = await taiNhieu(thieu, (t) => setCo((s) => new Set(s).add(t.duong)), c.signal)
    if (dung.current !== c) return
    setDang(false)
    if (conLai && !c.signal.aborted) setBao(`Còn ${conLai} ảnh chưa tải được. Kiểm tra mạng và chỗ trống của máy rồi bấm tải tiếp.`)
  }

  return (
    <>
      <p>Bài học, truyện và trò chơi đã nằm sẵn trên máy sau lần mở app đầu tiên. Riêng ảnh thật (Nhìn hình đoán chữ, hình trong bài) nặng hơn nên bình thường mở tới đâu mới tải tới đó. Tải hết một lần thì đi xe hay về quê bé vẫn học được.</p>
      {ds && (
        <>
          <progress className="ts-vach" max={tong} value={tong - con} aria-label="Ảnh đã tải" />
          <p className="ghi-chu-nmo" role="status">
            {thieu.length ? `Đã có ${doMB(tong - con)} trên ${doMB(tong)} (${ds.length - thieu.length}/${ds.length} ảnh).` : `Đã tải đủ ${ds.length} ảnh (${doMB(tong)}). Bé học được khi không có mạng.`}
          </p>
          {thieu.length > 0 && (
            <div className="hang-nut-nl">
              {dang
                ? <button type="button" onClick={() => dung.current?.abort()}>Dừng</button>
                : <button type="button" className="nut-chinh" onClick={tai}>{co.size ? 'Tải tiếp' : 'Tải hết'} ({doMB(con)})</button>}
            </div>
          )}
          {thieu.length > 0 && <p className="ghi-chu-nmo">Nên tải khi có Wi-Fi và để màn hình này mở tới khi xong.</p>}
        </>
      )}
      {bao && <p role="alert">{bao}</p>}
    </>
  )
}
