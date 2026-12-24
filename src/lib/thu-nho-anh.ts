/** Thu nhỏ ảnh ba mẹ chụp (điện thoại hay cho ảnh vài MB) để máy không đầy và màn của bé mở nhanh. */
export async function thuNhoAnh(anh: Blob, canhDai = 1000): Promise<Blob> {
  try {
    const b = await createImageBitmap(anh)
    const co = Math.min(1, canhDai / Math.max(b.width, b.height))
    const c = document.createElement('canvas')
    c.width = Math.round(b.width * co)
    c.height = Math.round(b.height * co)
    c.getContext('2d')!.drawImage(b, 0, 0, c.width, c.height)
    b.close()
    return await new Promise<Blob>((ok) => c.toBlob((x) => ok(x ?? anh), 'image/jpeg', 0.85))
  } catch { return anh }
}
