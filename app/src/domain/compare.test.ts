import { describe, expect, it } from 'vitest'
import { buildHomeVerdict, classifyDelta } from './compare'
import type { PayslipMonth } from './types'

function month(
  yearMonth: string,
  netFen: number,
  extraFields: Record<string, number> = {},
  extra: Partial<Omit<PayslipMonth, 'yearMonth' | 'fields'>> = {},
): PayslipMonth {
  return {
    yearMonth,
    fields: { 实发工资: netFen, ...extraFields },
    remark: extra.remark ?? null,
    nightShiftFen: extra.nightShiftFen ?? null,
    projectId: extra.projectId ?? null,
    updatedAt: extra.updatedAt ?? '2026-12-14T00:00:00.000Z',
    sourceFileName: extra.sourceFileName,
  }
}

describe('domain compare', () => {
  it('T-D01: 264000 vs 270954 → down ≈ -6954', () => {
    const cur = month('2026-10', 264000)
    const prev = month('2026-09', 270954)
    const v = buildHomeVerdict(cur, prev)
    expect(v).not.toBeNull()
    expect(v!.compare).toBe('down')
    expect(v!.deltaFen).toBe(-6954)
    expect(v!.netFen).toBe(264000)
  })

  it('T-D02: |Δ| < 5000 → flat', () => {
    expect(classifyDelta(4999)).toBe('flat')
    expect(classifyDelta(-4999)).toBe('flat')
    const v = buildHomeVerdict(month('2026-10', 270000), month('2026-09', 269500))
    expect(v!.compare).toBe('flat')
  })

  it('T-D03: missing previous month → missing_previous', () => {
    const v = buildHomeVerdict(month('2026-10', 264000), month('2026-08', 250000))
    expect(v!.compare).toBe('missing_previous')
    expect(v!.deltaFen).toBeNull()
  })

  it('T-D03b: no previous at all', () => {
    const v = buildHomeVerdict(month('2026-10', 264000), null)
    expect(v!.compare).toBe('missing_previous')
  })

  it('T-D04: uses 实发 only for main verdict', () => {
    const cur = month('2026-10', 264000, { 应发工资: 999999 })
    const prev = month('2026-09', 270954, { 应发工资: 100 })
    const v = buildHomeVerdict(cur, prev)
    expect(v!.netFen).toBe(264000)
    expect(v!.deltaFen).toBe(-6954)
  })

  it('T-D05: night-shift break sets structureChanged', () => {
    const prev = month('2026-07', 300000, {}, { nightShiftFen: 98500 })
    const cur = month('2026-08', 250000, {}, { nightShiftFen: 0 })
    const v = buildHomeVerdict(cur, prev)
    expect(v!.compare).not.toBe('missing_previous')
    expect(v!.structureChanged).toBe(true)
  })
})
