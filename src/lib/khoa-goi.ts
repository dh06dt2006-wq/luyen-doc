/**
 * Khoá gói giọng bằng mã gia đình: mã → PBKDF2 → AES-GCM. File giọng nằm cạnh app ở chỗ công khai
 * nhưng không có mã thì không mở được. Dùng chung cho app và scripts/goi-giong-kem.ts.
 */
const SO_VONG = 600_000
const DAI_IV = 12
/** Bỏ các chữ, số dễ nhìn nhầm: 0/O, 1/I/L, 8/B, 5/S, 2/Z. */
const BANG_CHU = 'ACDEFGHJKMNPQRTUVWXY34679'
const DAI_MA = 16

export const sangHex = (b: Uint8Array): string => [...b].map((x) => x.toString(16).padStart(2, '0')).join('')
export const tuHex = (s: string) => Uint8Array.from(s.match(/../g) ?? [], (x) => parseInt(x, 16))

/** Mã gõ tay: không phân biệt hoa thường, bỏ qua khoảng trắng và dấu gạch. */
export const chuanMa = (ma: string): string => ma.toUpperCase().replace(/[^A-Z0-9]/g, '')
/** Chia nhóm bốn cho dễ đọc, dễ gõ. */
export const hienMa = (ma: string): string => chuanMa(ma).match(/.{1,4}/g)?.join('-') ?? ''

export function taoMa(): string {
  let ma = ''
  // Bỏ các byte ở phần lẻ cuối để mọi chữ có cơ hội như nhau.
  const tran = 256 - (256 % BANG_CHU.length)
  while (ma.length < DAI_MA) for (const x of crypto.getRandomValues(new Uint8Array(32))) if (x < tran && ma.length < DAI_MA) ma += BANG_CHU[x % BANG_CHU.length]
  return hienMa(ma)
}

export async function lapKhoa(ma: string, muoi: string): Promise<CryptoKey> {
  const goc = await crypto.subtle.importKey('raw', new TextEncoder().encode(chuanMa(ma)), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: tuHex(muoi), iterations: SO_VONG }, goc, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
}

export async function khoaLai(khoa: CryptoKey, du: Uint8Array<ArrayBuffer>): Promise<Uint8Array<ArrayBuffer>> {
  const iv = crypto.getRandomValues(new Uint8Array(DAI_IV))
  const than = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, khoa, du))
  const ra = new Uint8Array(DAI_IV + than.length)
  ra.set(iv)
  ra.set(than, DAI_IV)
  return ra
}

/** Sai mã hoặc file hỏng thì ném lỗi. */
export async function moKhoa(khoa: CryptoKey, du: Uint8Array<ArrayBuffer>): Promise<Uint8Array<ArrayBuffer>> {
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: du.subarray(0, DAI_IV) }, khoa, du.subarray(DAI_IV)))
}
