import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BUOC_BAI, HUONG_DAN, MUC_VIET, loiTieuDe } from './huong-dan.ts'

/** Lấy các tên ô ("ten: '...'") của một màn danh sách. */
function tenCacO(file: string): string[] {
  const s = readFileSync(new URL(`../man-hinh/${file}`, import.meta.url), 'utf8')
  return [...s.matchAll(/ten: '([^']+)'/g)].map((m) => m[1])
}

describe('hướng dẫn khi chạm tiêu đề', () => {
  it('mọi ô ở trang chủ, Trò chơi, Ghép vần đều có hình và lời hướng dẫn', () => {
    for (const f of ['TrangChu.tsx', 'TroChoi.tsx', 'LuyenVan.tsx']) {
      for (const ten of tenCacO(f)) {
        expect(HUONG_DAN[ten], ten).toBeDefined()
        expect(HUONG_DAN[ten].hinh, ten).toBeTruthy()
        expect(HUONG_DAN[ten].loi.length, ten).toBeGreaterThan(0)
      }
    }
  })
  it('đọc tên màn trước rồi tới việc cần làm', () => {
    expect(loiTieuDe('Lật thẻ', HUONG_DAN['Lật thẻ'])).toEqual(['Lật thẻ', 'Con lật thẻ, tìm hai thẻ giống nhau nhé'])
    expect(loiTieuDe('Xếp lớp', undefined)).toEqual(['Xếp lớp'])
  })
  it('đủ lời cho các bước bài học và 4 mức tập viết', () => {
    for (const b of ['on-bai-cu', 'tro-choi', 'ke-chuyen', 'lam-quen', 'nhan-ra', 'goi-ten', 'tim-hinh', 'noi', 'doc-cau', 'tap-to', 'ghi-am', 'nghe-chi', 'xong']) {
      expect(BUOC_BAI[b]?.loi, b).toBeTruthy()
    }
    expect(MUC_VIET).toHaveLength(4)
  })
})
