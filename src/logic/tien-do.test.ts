import { describe, expect, it } from 'vitest'

describe('tiến độ lưu từ bản cũ', () => {
  it('bù ganNhat/ngayDocLap/lienTiep cho thẻ cũ để khu phụ huynh không lỗi', async () => {
    const kho = new Map<string, string>()
    ;(globalThis as Record<string, unknown>).localStorage = {
      getItem: (k: string) => kho.get(k) ?? null,
      setItem: (k: string, v: string) => void kho.set(k, v),
      removeItem: (k: string) => void kho.delete(k),
      key: (i: number) => [...kho.keys()][i] ?? null,
      get length() { return kho.size },
    }
    // Dạng lưu trước PR #9: khoá chung, thẻ chưa có các field mới.
    kho.set('luyen-doc:tien-do', JSON.stringify({
      phienBan: 1, loTrinh: 'chan-troi-sang-tao', baiDaXong: 3,
      the: { 'chu:b': { hop: 2, han: 0, dung: 4, sai: 1, lanCuoi: 1 } },
      phutTheoNgay: {}, phutMoiPhien: 10, nghiDen: 0,
    }))
    const { setHoSoTienDo, layTienDo } = await import('./tien-do.ts')
    setHoSoTienDo('hs-mac-dinh')
    const td = layTienDo()
    expect(td.baiDaXong).toBe(3)
    expect(td.sao).toBe(0)
    expect(td.the['chu:b'].ganNhat).toEqual([])
    expect(td.the['chu:b'].ngayDocLap).toEqual([])
    expect(td.the['chu:b'].lienTiep).toBe(0)
    expect(td.the['chu:b'].dung).toBe(4)
    // Cài đặt giờ học mới: bản cũ chưa có → bù mặc định.
    expect([td.phutMoiPhien, td.phutNghi, td.gioHocLai, td.gioTu, td.gioDen]).toEqual([10, 60, 6, 0, 24])
  })

  it('ba mẹ chỉnh giờ học; khung giờ sai được sửa; xoá tiến độ vẫn giữ cài đặt giờ', async () => {
    const { chuanHoaGio, datGioHoc, layTienDo, xoaTienDo, nghiToi, hetNghi } = await import('./tien-do.ts')
    expect(chuanHoaGio({ gioTu: 20, gioDen: 8 }).gioDen).toBe(24)
    expect(chuanHoaGio({ phutNghi: -5 }).phutNghi).toBe(1)
    datGioHoc({ phutNghi: 15, gioTu: 7, gioDen: 20, gioHocLai: 8 })
    xoaTienDo()
    const td = layTienDo()
    expect([td.phutNghi, td.gioTu, td.gioDen, td.gioHocLai, td.baiDaXong]).toEqual([15, 7, 20, 8, 0])
    // Ba mẹ mở khoá lúc ngoài khung giờ → bỏ qua khung giờ tới lúc lẽ ra được học.
    const den = Date.now() + 3_600_000
    nghiToi(den, 'khung')
    hetNghi()
    expect(layTienDo().nghiDen).toBe(0)
    expect(layTienDo().boQuaDen).toBe(den)
  })
})
