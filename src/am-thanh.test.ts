import { beforeAll, describe, expect, it, vi } from 'vitest'

// Giả lập giọng đọc của máy để kiểm tra thứ tự gọi.
const daDoc: string[] = []
let cauCuoi: { voice?: { voiceURI: string }; pitch?: number; rate?: number; onend?: () => void; onerror?: () => void } | undefined

beforeAll(() => {
  vi.stubGlobal('SpeechSynthesisUtterance', class { text: string; constructor(t: string) { this.text = t } })
  vi.stubGlobal('speechSynthesis', {
    paused: false,
    getVoices: () => [
      { name: 'Linh', lang: 'vi-VN', voiceURI: 'linh' },
      { name: 'Giọng 2', lang: 'vi-VN', voiceURI: 'giong-2' },
    ],
    addEventListener: () => {},
    resume: () => {},
    cancel: () => {},
    speak: (u: { text: string; onend?: () => void }) => { daDoc.push(u.text); cauCuoi = u },
  })
})

describe('doc()', () => {
  it('gọi lệnh đọc ngay trong lần chạm, không chờ gì trước (iPhone/iPad/Safari cần vậy)', async () => {
    const { doc } = await import('./am-thanh.ts')
    daDoc.length = 0
    void doc(['Bài học', 'một'])
    // Chưa qua một vòng await nào mà nhịp đầu đã phải được đọc.
    expect(daDoc).toEqual(['Bài học'])
  })

  it('dùng ngay giọng và phong cách ba mẹ vừa chọn', async () => {
    const { doc } = await import('./am-thanh.ts')
    const { datCaiDat } = await import('./logic/cai-dat.ts')
    void doc('a')
    expect(cauCuoi).toMatchObject({ voice: { voiceURI: 'linh' }, pitch: 1, rate: 0.8 })
    datCaiDat({ giongMay: 'giong-2', phongCachDoc: 'thieu-nhi' })
    void doc('a')
    expect(cauCuoi).toMatchObject({ voice: { voiceURI: 'giong-2' }, pitch: 1.25 })
    datCaiDat({ giongMay: '', phongCachDoc: 'thuong' })
  })

  it('máy không báo đọc xong thì vẫn kết thúc, bài học không bị treo', async () => {
    vi.useFakeTimers()
    const { doc } = await import('./am-thanh.ts')
    let xong = false
    void doc('a', { nghi: 0 }).then(() => { xong = true })
    expect(cauCuoi).toBeDefined()
    await vi.advanceTimersByTimeAsync(10_000)
    expect(xong).toBe(true)
    vi.useRealTimers()
  })
})
