import { describe, expect, it } from 'vitest'
import { compositionRows, topCauses } from './causes'
import type { PayslipMonth } from './types'

function month(
  yearMonth: string,
  fields: Record<string, number>,
  nightShiftFen: number | null = null,
): PayslipMonth {
  return {
    yearMonth,
    fields,
    remark: null,
    nightShiftFen,
    projectId: null,
    updatedAt: '2026-12-14T00:00:00.000Z',
  }
}

describe('domain causes', () => {
  it('T-D10: largest field delta uses original header', () => {
    const prev = month('2026-09', {
      实发工资: 270954,
      其它奖金补助: 68693,
      本月预扣个税: 47739,
    })
    const cur = month('2026-10', {
      实发工资: 264000,
      其它奖金补助: 20000,
      本月预扣个税: 40000,
    })
    const causes = topCauses(cur, prev, 2)
    expect(causes[0]?.label).toBe('其它奖金补助')
    expect(causes[0]?.deltaFen).toBe(20000 - 68693)
  })

  it('T-D11: night shift can be named in top causes', () => {
    const prev = month(
      '2026-06',
      { 实发工资: 300000, 其它奖金补助: 98500 },
      98500,
    )
    const cur = month(
      '2026-07',
      { 实发工资: 200000, 其它奖金补助: 0 },
      0,
    )
    const causes = topCauses(cur, prev, 2)
    expect(causes.some((c) => c.label === '夜班补助')).toBe(true)
  })

  it('T-D12: composition uses original headers, non-zero only', () => {
    const rows = compositionRows({
      基本工资: 223000,
      岗位工资: 0,
      实发工资: 264000,
    })
    expect(rows.map((r) => r.label)).toEqual(['基本工资', '实发工资'])
    expect(rows.every((r) => r.label !== '其他浮动')).toBe(true)
  })
})
