import { afterEach, expect, it, vi } from 'vitest'
import { denLucHoi, theoDoiBanMoi, thuLenBanMoi } from './cap-nhat.ts'

afterEach(() => vi.unstubAllGlobals())

function gia(controller: unknown) {
  const sw = Object.assign(new EventTarget(), { controller })
  vi.stubGlobal('navigator', { serviceWorker: sw })
  vi.stubGlobal('document', Object.assign(new EventTarget(), { visibilityState: 'visible' }))
  const reload = vi.fn()
  vi.stubGlobal('location', { reload })
  return { reload, doi: () => sw.dispatchEvent(new Event('controllerchange')) }
}

it('có bản mới: chờ bé về trang chủ mới nạp lại, và chỉ một lần', () => {
  const { reload, doi } = gia({})
  let oNha = false
  const thoi = theoDoiBanMoi(() => oNha)
  doi()
  expect(reload).not.toHaveBeenCalled()
  oNha = true
  expect(thuLenBanMoi()).toBe(true)
  expect(thuLenBanMoi()).toBe(false)
  expect(reload).toHaveBeenCalledTimes(1)
  thoi()
})

it('lần cài đầu tiên không nạp lại; bản sau đó thì có', () => {
  const { reload, doi } = gia(null)
  const thoi = theoDoiBanMoi(() => true)
  doi()
  expect(reload).not.toHaveBeenCalled()
  doi()
  expect(reload).toHaveBeenCalledTimes(1)
  thoi()
})

it('không hỏi máy chủ quá dày', () => {
  expect(denLucHoi(0, 60_000)).toBe(false)
  expect(denLucHoi(0, 600_000)).toBe(true)
})
