import { describe, expect, it } from 'vitest'
import { formatFieldValue, isQuantityHeader } from './fieldKind'

describe('fieldKind', () => {
  it('detects day / coeff / ratio headers', () => {
    expect(isQuantityHeader('实际出勤天数')).toBe(true)
    expect(isQuantityHeader('月绩效系数')).toBe(true)
    expect(isQuantityHeader('在项时长占比')).toBe(true)
    expect(isQuantityHeader('实发工资')).toBe(false)
    expect(isQuantityHeader('事假扣款')).toBe(false)
  })

  it('formats quantity without yuan sign', () => {
    expect(formatFieldValue('实际出勤天数', 2200)).toBe('22天')
    expect(formatFieldValue('事假天数', 163)).toBe('1.63天')
    expect(formatFieldValue('月绩效系数', 100)).toBe('1')
    expect(formatFieldValue('在项时长占比', 0)).toBe('0')
  })

  it('formats money with yuan', () => {
    expect(formatFieldValue('实发工资', 264000)).toBe('¥2,640.00')
  })
})
