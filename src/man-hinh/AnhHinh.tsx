import { useEffect, useState } from 'react'
import type { TuHinh } from '../engine/nhin-hinh.ts'
import { khoaAnhHinh, taiAnh } from '../logic/anh-nguoi-dung.ts'
import { laIdRieng } from '../logic/lop-de.ts'
import { duongAnh } from '../logic/nhin-hinh.ts'

/** Hình của một từ trong Nhìn hình đoán chữ: ảnh ba mẹ chọn → ảnh có sẵn → emoji (từ ba mẹ tự thêm). */
export function AnhHinh(props: { t: Pick<TuHinh, 'id' | 'chuDe' | 'thuMuc' | 'hinh' | 'coAnh'> }) {
  const { t } = props
  const [rieng, setRieng] = useState<{ id: string; url: string }>()
  useEffect(() => {
    if (!t.coAnh) return
    let song = true
    taiAnh(khoaAnhHinh(t.id)).then((url) => { if (song && url) setRieng({ id: t.id, url }) })
    return () => { song = false }
  }, [t.id, t.coAnh])
  if (t.coAnh && rieng?.id === t.id) return <img src={rieng.url} alt="" />
  if (laIdRieng(t.id)) return <span className="nh-emoji" aria-hidden>{t.hinh}</span>
  return <img src={duongAnh(t)} alt="" loading="lazy" />
}
