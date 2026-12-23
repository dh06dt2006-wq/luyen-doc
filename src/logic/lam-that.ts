/**
 * Đang làm thật ngoài đời (rửa tay, cất đồ chơi…): màn hình chỉ để một hình đứng yên, nên
 * App không tính phút học và không khoá giữa chừng. Quá lâu (quên tắt) thì tính lại như thường.
 */
export const TOI_DA_LAM_THAT = 20 * 60_000

let tu = 0

export function datLamThat(bat: boolean, bayGio = Date.now()): void {
  tu = bat ? bayGio : 0
}

export function dangLamThat(bayGio = Date.now()): boolean {
  return tu > 0 && bayGio - tu < TOI_DA_LAM_THAT
}
