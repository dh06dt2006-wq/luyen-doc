import { describe, expect, it } from 'vitest'
import { viTriChu } from './vi-tri-chu.ts'

describe('viTriChu', () => {
  it.each([
    ['anh trai', 'a', [0, 1]], ['ớt', 'ơ', [0, 1]], ['ấm', 'â', [0, 1]], ['sư tử', 'ư', [1, 2]],
    ['chim', 'i', [2, 3]], ['em bé', 'e', [0, 1]], ['nghé', 'ngh', [0, 3]], ['dê', 'd', [0, 1]],
  ] as const)('%s / %s', (tu, chu, kq) => expect(viTriChu(tu, chu)).toEqual(kq))

  it('phân biệt chữ có mũ/móc với chữ gốc', () => {
    expect(viTriChu('ớt', 'o')).toBeUndefined()
    expect(viTriChu('đèn', 'd')).toBeUndefined()
  })
})
