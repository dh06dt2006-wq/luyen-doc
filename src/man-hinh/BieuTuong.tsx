import type { ReactNode } from 'react'

/**
 * Biểu tượng cho nút điều khiển (về nhà, loa, tiếp, chơi lại, khoá…): cùng nét, cùng cỡ,
 * ăn theo màu chữ của nút, giống nhau trên mọi máy. Emoji chỉ còn dùng cho nội dung bé học và
 * hình của từng trò.
 */
export type TenBieuTuong = 'nha' | 'loa' | 'tiep' | 'lui' | 'toi' | 'choi-lai' | 'doi' | 'mic' | 'khoa' | 'mo-khoa' | 'cai-dat' | 'dong' | 'dung' | 'xong'

const HINH: Record<TenBieuTuong, ReactNode> = {
  nha: <><path d="M3.4 11.4 12 4l8.6 7.4" /><path d="M5.8 9.8V19a1.2 1.2 0 0 0 1.2 1.2h10a1.2 1.2 0 0 0 1.2-1.2V9.8" /><path d="M9.8 20v-5.2h4.4V20" /></>,
  loa: <><path d="M4 9.6v4.8h3.2l4.6 3.8V5.8L7.2 9.6Z" fill="currentColor" /><path d="M15.2 9.2a4 4 0 0 1 0 5.6" /><path d="M17.8 6.6a7.6 7.6 0 0 1 0 10.8" /></>,
  tiep: <path d="M8 5.4v13.2a.8.8 0 0 0 1.2.7l10.6-6.6a.8.8 0 0 0 0-1.4L9.2 4.7a.8.8 0 0 0-1.2.7Z" fill="currentColor" stroke="none" />,
  lui: <path d="M14.8 5 7.8 12l7 7" />,
  toi: <path d="m9.2 5 7 7-7 7" />,
  'choi-lai': <><path d="M5.2 13.2a7 7 0 1 0 2-6.2L4.8 9.4" /><path d="M4.6 4.8v4.8h4.8" /></>,
  doi: <><path d="M4.6 10.4A7.6 7.6 0 0 1 18.4 8" /><path d="M18.8 3.8v4.6h-4.6" /><path d="M19.4 13.6A7.6 7.6 0 0 1 5.6 16" /><path d="M5.2 20.2v-4.6h4.6" /></>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" /><path d="M5.6 11.4a6.4 6.4 0 0 0 12.8 0" /><path d="M12 17.8V21" /></>,
  khoa: <><rect x="5.4" y="10.6" width="13.2" height="9.6" rx="2.4" fill="currentColor" /><path d="M8.2 10.4V7.8a3.8 3.8 0 0 1 7.6 0v2.6" /></>,
  'mo-khoa': <><rect x="5.4" y="10.6" width="13.2" height="9.6" rx="2.4" /><path d="M8.2 10.4V7.4a3.8 3.8 0 0 1 7.3-1.5" /></>,
  'cai-dat': <><circle cx="12" cy="12" r="3" /><path d="M12 3.2v2.4M12 18.4v2.4M3.2 12h2.4M18.4 12h2.4M5.8 5.8l1.7 1.7M16.5 16.5l1.7 1.7M5.8 18.2l1.7-1.7M16.5 7.5l1.7-1.7" /><circle cx="12" cy="12" r="6.4" /></>,
  dong: <path d="m6.4 6.4 11.2 11.2M17.6 6.4 6.4 17.6" />,
  dung: <><rect x="6.4" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" /><rect x="13.6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" /></>,
  xong: <path d="m5 12.8 4.6 4.6L19 7.4" />,
}

export function BieuTuong(props: { ten: TenBieuTuong }) {
  return (
    <svg className="bieu-tuong-nut" viewBox="0 0 24 24" aria-hidden focusable="false" fill="none" stroke="currentColor"
      strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      {HINH[props.ten]}
    </svg>
  )
}
