import { useEffect, useState } from 'react'
import { khungBao } from '../engine/net-viet.ts'
import { docVo, moNet, type TrangVo } from '../logic/vo-cua-be.ts'
import { timBai } from '../tap-viet/mau.ts'

/** Khu người lớn: chữ bé tự viết (mức 4), mới nhất trước, nhóm theo ngày. */
export function VoCuaBe() {
  const [vo, setVo] = useState<TrangVo[]>()
  useEffect(() => { docVo().then(setVo) }, [])
  if (!vo) return <p className="ghi-chu-nmo">Đang mở vở…</p>
  if (!vo.length) return <p className="ghi-chu-nmo">Chưa có trang nào. Bé viết xong mức ✍️ (tự viết) ở Tập viết thì chữ sẽ hiện ở đây.</p>
  const theoNgay = new Map<string, TrangVo[]>()
  for (const t of vo.slice(0, 60)) {
    const ngay = new Date(t.luc).toLocaleDateString('vi-VN')
    theoNgay.set(ngay, [...(theoNgay.get(ngay) ?? []), t])
  }
  return (
    <div className="vo-cua-be">
      {[...theoNgay].map(([ngay, ds]) => (
        <section key={ngay}>
          <h3>{ngay}</h3>
          <div className="luoi-vo">
            {ds.map((t) => <TrangNho key={`${t.id}-${t.luc}`} trang={t} />)}
          </div>
        </section>
      ))}
    </div>
  )
}

function TrangNho(props: { trang: TrangVo }) {
  const mau = timBai(props.trang.id)
  const net = moNet(props.trang.net)
  const tat = [...net.flat(), ...(mau?.net.flatMap((n) => n.diem) ?? [])]
  if (!tat.length) return null
  const k = khungBao(tat)
  const le = 0.6
  return (
    <figure className="trang-vo">
      <svg viewBox={`${k.x0 - le} ${-k.y1 - le} ${k.x1 - k.x0 + 2 * le} ${k.y1 - k.y0 + 2 * le}`} aria-label={`Bé viết ${props.trang.ten}`}>
        <line x1={k.x0 - le} x2={k.x1 + le} y1={0} y2={0} className="ke-chan" />
        <line x1={k.x0 - le} x2={k.x1 + le} y1={-2} y2={-2} className="ke-li" />
        {mau?.net.map((n, i) => <polyline key={`m${i}`} points={n.diem.map((p) => `${p.x},${-p.y}`).join(' ')} className="vo-mau" />)}
        {net.map((ds, i) => <polyline key={i} points={ds.map((p) => `${p.x},${-p.y}`).join(' ')} className="vo-be" />)}
      </svg>
      <figcaption>{props.trang.ten} {'⭐'.repeat(props.trang.sao)}</figcaption>
    </figure>
  )
}
