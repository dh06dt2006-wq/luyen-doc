import { Component, type ReactNode } from 'react'

/** Nếu một màn bị lỗi, hiện thông báo và nút về trang chủ thay vì trắng màn hình. */
export class BatLoi extends Component<{ children: ReactNode }, { loi?: Error }> {
  state: { loi?: Error } = {}

  static getDerivedStateFromError(loi: Error) {
    return { loi }
  }

  componentDidCatch(loi: Error) {
    console.error(loi)
  }

  render() {
    if (!this.state.loi) return this.props.children
    return (
      <main className="man">
        <p>Có lỗi khi mở màn này. Bố mẹ thử về trang chủ rồi mở lại nhé.</p>
        <p className="ghi-chu-nho">{this.state.loi.message}</p>
        <button type="button" className="nut-chinh" onClick={() => { location.hash = ''; location.reload() }}>Về trang chủ</button>
      </main>
    )
  }
}
