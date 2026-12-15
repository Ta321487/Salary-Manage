import { describe, expect, it } from 'vitest'
import { buildRecentRows } from './recentRows'
import type { PayslipMonth } from './types'

function month(yearMonth: string): PayslipMonth {
  return {
    yearMonth,
    fields: { 实发工资: 100000 },
    remark: null,
    nightShiftFen: null,
    projectId: null,
    updatedAt: '2026-12-15T00:00:00.000Z',
  }
}

describe('recentRows', () => {
  it('T-D30: inserts calendar gaps between present months', () => {
    const rows = buildRecentRows(
      [month('2026-06'), month('2026-08'), month('2026-09'), month('2026-10')],
      4,
      12,
    )
    expect(rows.map((r) => `${r.kind}:${r.yearMonth}`)).toEqual([
      'month:2026-10',
      'month:2026-09',
      'month:2026-08',
      'gap:2026-07',
      'month:2026-06',
    ])
  })

  it('T-D31: no gaps when continuous', () => {
    const rows = buildRecentRows(
      [month('2026-08'), month('2026-09'), month('2026-10')],
      3,
      12,
    )
    expect(rows.every((r) => r.kind === 'month')).toBe(true)
    expect(rows).toHaveLength(3)
  })
})
