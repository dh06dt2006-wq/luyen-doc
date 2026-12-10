import { beforeAll, describe, expect, it, vi } from 'vitest'

// Giả lập giọng đọc của máy để kiểm tra thứ tự gọi.
const daDoc: string[] = []
let cauCuoi: { onend?: () => void; onerror?: () => void } | undefined

beforeAll(() => {
  vi.stubGlobal('SpeechSynthesisUtterance', class { text: string; constructor(t: string) { this.text = t } })
  vi.stubGlobal('speechSynthesis', {
    paused: false,
    getVoices: () => [],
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
