import { describe, it, expect } from 'vitest';
import { sangCSV, sangJSON, tuJSON } from '../src/lib/xuat-nhap';

const dong = [
  { idTu: 't1', tu: 'bà', soLan: 3, docLap: 2, coNhac: 1, theoMau: 0, sai: 0, hop: 3 },
  { idTu: 't2', tu: 'cà phê, sữa', soLan: 1, docLap: 0, coNhac: 0, theoMau: 1, sai: 0, hop: 1 },
];

describe('sangCSV', () => {
  it('có dòng tiêu đề và đủ số dòng', () => {
    const csv = sangCSV(dong);
    const lines = csv.split('\n');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toBe('tu,soLan,docLap,coNhac,theoMau,sai,hop');
  });

  it('bọc ngoặc kép giá trị chứa dấu phẩy', () => {
    expect(sangCSV(dong).split('\n')[2]).toContain('"cà phê, sữa"');
  });
});

describe('sangJSON / tuJSON', () => {
  it('vòng tròn xuất → nhập giữ nguyên dữ liệu', () => {
    const text = sangJSON([{ id: 'hs-1' }], { t1: { hop: 2 } });
    const kq = tuJSON(text);
    expect(kq).not.toBeNull();
    expect(kq!.hoSo).toHaveLength(1);
    expect((kq!.tienDo as Record<string, { hop: number }>).t1.hop).toBe(2);
  });

  it('trả về null với JSON hỏng', () => {
    expect(tuJSON('{hỏng')).toBeNull();
  });

  it('tự lấp đầy trường thiếu', () => {
    const kq = tuJSON('{}');
    expect(kq).not.toBeNull();
    expect(kq!.hoSo).toEqual([]);
    expect(kq!.tienDo).toEqual({});
  });

  it('chặn input mảng hoặc chuỗi', () => {
    expect(tuJSON('[1,2]')).toBeNull();
    expect(tuJSON('"abc"')).toBeNull();
  });
});
