import { useState } from 'react'
import { gopTuFile, guiTienDo } from '../logic/xuat-nhap-client.ts'

/**
 * Khu người lớn: bé học trên hai máy (iPad, iPhone) thì chuyển tiến độ qua lại.
 * Gửi = file bản lưu qua AirDrop/Zalo; Nhận = GỘP vào máy này, không xoá gì.
 */
export function ChuyenMay() {
  const [bao, setBao] = useState<string>()
  const nhan = async (f: File) => {
    try {
      const kq = await gopTuFile(f)
      setBao(`Đã gộp tiến độ của ${kq.soBe} bé (${kq.theMoi} chữ/tiếng mới hơn). Đang tải lại…`)
      setTimeout(() => location.reload(), 1500)
    } catch (e) {
      setBao((e as Error).message)
    }
  }
  return (
    <div className="chuyen-may">
      <ol className="buoc-chuyen">
        <li>Trên máy bé vừa học: bấm <b>📤 Gửi tiến độ</b>, chọn AirDrop sang máy kia (hoặc gửi qua Zalo, Lưu vào Tệp).</li>
        <li>Trên máy kia: mở app, vào đây, bấm <b>📥 Nhận tiến độ</b> và chọn file vừa nhận.</li>
      </ol>
      <div className="hang-nut-nl">
        <button type="button" onClick={() => guiTienDo()}>📤 Gửi tiến độ</button>
        <label className="nut-phu">📥 Nhận tiến độ{' '}
          <input type="file" accept="application/json,.json" style={{ width: 200 }}
            onChange={(e) => { const f = e.target.files?.[0]; if (f) nhan(f); e.target.value = '' }} />
        </label>
      </div>
      {bao && <p className="bao" role="status">{bao}</p>}
      <p className="ghi-chu-nmo">
        Nhận là <b>gộp</b>, không ghi đè: mỗi chữ giữ lần bé làm gần nhất, bài đã xong và sao lấy số lớn hơn.
        Nhận lại cùng một file nhiều lần cũng không sao. Cài đặt riêng từng máy (giới hạn phiên…) giữ nguyên.
      </p>
    </div>
  )
}
