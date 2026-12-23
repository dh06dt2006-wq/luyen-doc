/** Tiếng động ngắn của máy ghép (tự tạo bằng WebAudio, không cần file). Gọi trong lần chạm. */
let ctx: AudioContext | undefined

function mo(): AudioContext | undefined {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return undefined
  ctx ??= new AC()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function not(c: AudioContext, tanSo: number, luc: number, dai: number, to: number, kieu: OscillatorType): void {
  const o = c.createOscillator()
  const g = c.createGain()
  const t = c.currentTime + luc
  o.type = kieu
  o.frequency.value = tanSo
  g.gain.setValueAtTime(to, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + dai)
  o.connect(g).connect(c.destination)
  o.start(t)
  o.stop(t + dai)
}

/** `cach`: khối vào khe. `gat`: gạt cần, máy chuyển động. */
export function tiengMay(loai: 'cach' | 'gat'): void {
  try {
    const c = mo()
    if (!c) return
    if (loai === 'cach') { not(c, 660, 0, 0.09, 0.16, 'triangle'); not(c, 990, 0.06, 0.12, 0.12, 'triangle') }
    else for (let i = 0; i < 4; i++) not(c, 150 + i * 45, i * 0.09, 0.1, 0.14, 'square')
  } catch { /* máy không hỗ trợ: bỏ qua */ }
}
