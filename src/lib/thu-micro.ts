/** Thu âm bằng micro của trình duyệt và giải mã thành mẫu số (dùng ở Phòng thu). */

export async function moMicro(): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({
    // Tắt tự chỉnh âm lượng: app tự cân âm lượng sau khi thu để các bản đều nhau.
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false, channelCount: 1 },
  })
}

export interface LuotThu { dung(): Promise<Blob> }

export function batDauThu(stream: MediaStream): LuotThu {
  const r = new MediaRecorder(stream)
  const phan: Blob[] = []
  r.ondataavailable = (e) => { if (e.data.size) phan.push(e.data) }
  r.start()
  return {
    dung: () => new Promise((xong) => {
      r.onstop = () => xong(new Blob(phan, { type: r.mimeType }))
      if (r.state === 'recording') r.stop()
      else xong(new Blob(phan, { type: r.mimeType }))
    }),
  }
}

let ctx: AudioContext | undefined
export async function giaiMa(blob: Blob): Promise<{ kenh: Float32Array[]; tanSo: number }> {
  ctx ??= new AudioContext()
  const ab = await ctx.decodeAudioData(await blob.arrayBuffer())
  return { kenh: [...Array(ab.numberOfChannels)].map((_, i) => ab.getChannelData(i)), tanSo: ab.sampleRate }
}
