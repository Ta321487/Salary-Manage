import { describe, expect, it } from 'vitest'
import {
  detectStructureChange,
  deductionFormChanged,
  fieldSetChanged,
  nightShiftStructureChanged,
} from './structure'
import type { PayslipMonth } from './types'

function month(
  yearMonth: string,
  fields: Record<string, number>,
  nightShiftFen: number | null = null,
): PayslipMonth {
  return {
    yearMonth,
    fields: { 实发工资: 200000, ...fields },
    remark: null,
    nightShiftFen,
    projectId: null,
    updatedAt: '2026-12-15T00:00:00.000Z',
  }
}

describe('structure', () => {
  it('T-D20: night shift present → absent', () => {
    const prev = month('2026-07', {}, 98500)
    const cur = month('2026-08', {}, 0)
    expect(nightShiftStructureChanged(cur, prev)).toBe(true)
    expect(detectStructureChange(cur, prev).reasons).toContain('night_shift')
  })

  it('T-D21: night shift both absent → no night reason', () => {
    const prev = month('2026-09', {}, null)
    const cur = month('2026-10', {}, 0)
    expect(nightShiftStructureChanged(cur, prev)).toBe(false)
  })

  it('T-D22: social/housing fund presence flips', () => {
    const prev = month('2026-07', { 个人社保: 50000, 个人公积金: 30000 })
    const cur = month('2026-08', { 本月预扣个税: 40000 })
    expect(deductionFormChanged(cur, prev)).toBe(true)
    expect(detectStructureChange(cur, prev).reasons).toContain('deduction_form')
  })

  it('T-D23: field set swap triggers', () => {
    const prev = month('2026-07', {
      基本工资: 100000,
      岗位工资: 20000,
      加班工资: 10000,
      补助工资: 5000,
    })
    const cur = month('2026-08', {
      带薪假工资: 8000,
      育儿假工资: 1000,
      项目奖金: 12000,
      特殊补贴: 3000,
      满勤奖: 2000,
    })
    expect(fieldSetChanged(cur, prev)).toBe(true)
    expect(detectStructureChange(cur, prev).changed).toBe(true)
  })

  it('T-D24: same structure → unchanged', () => {
    const fields = {
      基本工资: 223000,
      出勤工资: 250000,
      其它奖金补助: 60000,
      本月预扣个税: 46000,
      个人公积金: 20000,
    }
    const prev = month('2026-09', fields, null)
    const cur = month('2026-10', { ...fields, 其它奖金补助: 50000 }, null)
    const v = detectStructureChange(cur, prev)
    expect(v.changed).toBe(false)
    expect(v.reasons).toEqual([])
  })
})
