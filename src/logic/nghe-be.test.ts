import { describe, expect, it } from 'vitest'
import { boThanh, khopLoiDoc, tachTu } from './nghe-be.ts'

describe('tachTu', () => {
  it('chữ thường, bỏ dấu câu, đổi số', () => {
    expect(tachTu('Bờ.')).toEqual(['bờ'])
    expect(tachTu('3')).toEqual(['ba'])
    expect(tachTu('e-lờ')).toEqual(['e', 'lờ'])
  })
})

describe('boThanh', () => {
  it('bỏ thanh, giữ mũ/móc/trăng và đ', () => {
    expect(boThanh('bờ')).toBe('bơ')
    expect(boThanh('ấm')).toBe('âm')
    expect(boThanh('ặ')).toBe('ă')
    expect(boThanh('đổ')).toBe('đô')
  })
})

describe('khopLoiDoc', () => {
  it('chuẩn: phải đúng cả thanh', () => {
    expect(khopLoiDoc(['bà'], ['bà'], false)).toBe(true)
    expect(khopLoiDoc(['ba'], ['bà'], false)).toBe(false)
    expect(khopLoiDoc(['Bà ơi'], ['bà'], false)).toBe(true)
  })
  it('dễ: bỏ qua thanh nhưng không bỏ qua mũ/móc', () => {
    expect(khopLoiDoc(['bơ'], ['bờ'], true)).toBe(true)
    expect(khopLoiDoc(['bo'], ['bờ'], true)).toBe(false)
    expect(khopLoiDoc(['3'], ['bà'], true)).toBe(true)
  })
  it('xét mọi phương án máy đưa ra', () => {
    expect(khopLoiDoc(['vờ', 'bờ'], ['bờ'], false)).toBe(true)
    expect(khopLoiDoc([], ['a'], true)).toBe(false)
  })
  it('đáp án nhiều từ phải liền nhau', () => {
    expect(khopLoiDoc(['con thấy anh trai'], ['anh trai'], false)).toBe(true)
    expect(khopLoiDoc(['anh và trai'], ['anh trai'], false)).toBe(false)
  })
  it('không khớp một phần của từ', () => {
    expect(khopLoiDoc(['ban'], ['ba'], false)).toBe(false)
  })
})
