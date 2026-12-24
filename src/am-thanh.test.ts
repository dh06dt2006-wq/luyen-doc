import { beforeAll, describe, expect, it, vi } from 'vitest'

// Giả lập giọng đọc của máy để kiểm tra thứ tự gọi.
const daDoc: string[] = []
let cauCuoi: { voice?: { voiceURI: string }; pitch?: number; rate?: number; onboundary?: (e: { charIndex: number }) => void; onstart?: () => void; onend?: () => void; onerror?: () => void } | undefined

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

  it('mảng các tiếng là một câu: đọc liền một hơi, vẫn báo tiếng đang đọc', async () => {
    const { doc } = await import('./am-thanh.ts')
    daDoc.length = 0
    const nhip: number[] = []
    const xong = doc([['bé', 'có', 'bò'], 'Giỏi quá'], { nghi: 0, khiDocNhip: (i) => nhip.push(i) })
    expect(daDoc).toEqual(['bé có bò'])
    cauCuoi?.onboundary?.({ charIndex: 3 })
    cauCuoi?.onboundary?.({ charIndex: 6 })
    cauCuoi?.onend?.()
    await vi.waitFor(() => expect(daDoc).toEqual(['bé có bò', 'Giỏi quá']))
    cauCuoi?.onend?.()
    await xong
    expect(nhip).toEqual([0, 1, 2, 3])
  })

  it('chia thời lượng câu cho từng tiếng để tô sáng', async () => {
    const { tiengDangDoc } = await import('./am-thanh.ts')
    const cau = ['bé', 'nghiêng', 'ô']
    expect([0, 0.2, 0.4, 0.75, 0.95, 1].map((p) => tiengDangDoc(cau, p))).toEqual([0, 0, 1, 1, 2, 2])
  })

  it('báo lời đang đọc cho khuôn mặt nói theo, dừng đọc thì báo thôi', async () => {
    const { doc, dungDoc, theoDoiNoi } = await import('./am-thanh.ts')
    const nghe: (string | undefined)[] = []
    void doc('bé có bò')
    const cu = cauCuoi
    const huy = theoDoiNoi((n) => nghe.push(n?.cau))
    cu?.onstart?.()
    cu?.onboundary?.({ charIndex: 3 })
    void doc('cá') // cắt câu trước
    cu?.onboundary?.({ charIndex: 6 }) // câu cũ báo trễ: bỏ qua
    cauCuoi?.onstart?.()
    dungDoc()
    expect(nghe).toEqual(['bé có bò', 'có bò', undefined, 'cá', undefined])
    huy()
  })
})
