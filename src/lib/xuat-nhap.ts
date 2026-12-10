// Xuất / nhập dữ liệu tiến độ (phục vụ sao lưu, chuyển lớp, họp IEP) — GĐ5.3.
// Các hàm đều thuần để kiểm thử được.
export type DongThongKe = {
  idTu: string;
  tu: string;
  soLan: number;
  docLap: number;
  coNhac: number;
  theoMau: number;
  sai: number;
  hop: number; // hộp Leitner hiện tại
};

export function sangCSV(dong: DongThongKe[]): string {
  const thoat = (s: string): string =>
    /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  const head = 'tu,soLan,docLap,coNhac,theoMau,sai,hop';
  const body = dong.map(d =>
    [d.tu, d.soLan, d.docLap, d.coNhac, d.theoMau, d.sai, d.hop]
      .map(x => thoat(String(x)))
      .join(','),
  );
  return [head, ...body].join('\n');
}

export type BanGhiXuat = {
  phienBan: 1;
  ngay: string;
  hoSo: unknown[];
  tienDo: Record<string, unknown>;
};

export function sangJSON(hoSo: unknown[], tienDo: Record<string, unknown>): string {
  const bg: BanGhiXuat = {
    phienBan: 1,
    ngay: new Date().toISOString(),
    hoSo,
    tienDo,
  };
  return JSON.stringify(bg, null, 2);
}

export function tuJSON(
  text: string,
): { hoSo: unknown[]; tienDo: Record<string, unknown> } | null {
  try {
    const d = JSON.parse(text) as unknown;
    if (!d || typeof d !== 'object' || Array.isArray(d)) return null;
    const o = d as Record<string, unknown>;
    const tienDo =
      o.tienDo && typeof o.tienDo === 'object' && !Array.isArray(o.tienDo)
        ? (o.tienDo as Record<string, unknown>)
        : {};
    const hoSo = Array.isArray(o.hoSo) ? o.hoSo : [];
    return { hoSo, tienDo };
  } catch {
    return null;
  }
}
