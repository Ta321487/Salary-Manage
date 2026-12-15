import { describe, expect, it } from 'vitest'
import {
  buildSegmentSummary,
  medianFen,
  segmentVsPrevSentence,
  splitStructureSegments,
} from './segments'
import type { PayslipMonth } from './types'

function month(
  yearMonth: string,
  netFen: number,
  extra: Partial<PayslipMonth> & { fields?: Record<string, number> } = {},
): PayslipMonth {
  return {
    yearMonth,
    fields: { 实发工资: netFen, ...extra.fields },
    remark: null,
    nightShiftFen: extra.nightShiftFen ?? null,
    projectId: null,
    updatedAt: '2026-12-15T00:00:00.000Z',
  }
}

describe('segments', () => {
  it('T-D40: median of odd/even', () => {
    expect(medianFen([100, 300, 200])).toBe(200)
    expect(medianFen([100, 200])).toBe(150)
  })

  it('T-D41: splits on night-shift structure break', () => {
    const months = [
      month('2026-06', 300000, { nightShiftFen: 90000 }),
      month('2026-07', 310000, { nightShiftFen: 80000 }),
      month('2026-08', 250000, { nightShiftFen: 0 }),
      month('2026-09', 260000, { nightShiftFen: 0 }),
    ]
    const segs = splitStructureSegments(months)
    expect(segs).toHaveLength(2)
    expect(segs[0].map((m) => m.yearMonth)).toEqual(['2026-06', '2026-07'])
    expect(segs[1].map((m) => m.yearMonth)).toEqual(['2026-08', '2026-09'])
  })

  it('T-D42: current segment median and vs previous segment', () => {
    const months = [
      month('2026-06', 300000, { nightShiftFen: 90000 }),
      month('2026-07', 320000, { nightShiftFen: 80000 }),
      month('2026-08', 240000, { nightShiftFen: 0 }),
      month('2026-09', 260000, { nightShiftFen: 0 }),
      month('2026-10', 250000, { nightShiftFen: 0 }),
    ]
    const s = buildSegmentSummary(months, months[4])
    expect(s).not.toBeNull()
    expect(s!.startMonth).toBe('2026-08')
    expect(s!.endMonth).toBe('2026-10')
    expect(s!.monthCount).toBe(3)
    expect(s!.medianNetFen).toBe(250000)
    expect(s!.prevMedianNetFen).toBe(310000)
    expect(s!.vsPrev).toBe('down')
    expect(s!.vsPrevDeltaFen).toBe(250000 - 310000)
    expect(segmentVsPrevSentence(s!)?.startsWith('比上一段少了')).toBe(true)
  })

  it('T-D43: outlier and attendance对照', () => {
    const months = [
      month('2026-08', 250000, {
        nightShiftFen: 0,
        fields: { 实际出勤天数: 2200 },
      }),
      month('2026-09', 250000, {
        nightShiftFen: 0,
        fields: { 实际出勤天数: 2100 },
      }),
      month('2026-10', 280000, {
        nightShiftFen: 0,
        fields: { 实际出勤天数: 2300 },
      }),
    ]
    const s = buildSegmentSummary(months, months[2])
    expect(s!.outlier).toBe('high')
    expect(s!.attendanceDaysScaled).toBe(2300)
  })

  it('T-D44: single segment has no vsPrev', () => {
    const months = [
      month('2026-08', 250000),
      month('2026-09', 270000),
      month('2026-10', 264000),
    ]
    const s = buildSegmentSummary(months, months[2])
    expect(s!.vsPrev).toBeNull()
    expect(s!.monthCount).toBe(3)
  })

  it('T-D45: sparse one-month segment after break', () => {
    const months = [
      month('2026-07', 300000, { nightShiftFen: 98500 }),
      month('2026-08', 250000, { nightShiftFen: 0 }),
    ]
    const s = buildSegmentSummary(months, months[1])
    expect(s!.monthCount).toBe(1)
    expect(s!.outlier).toBeNull()
    expect(s!.vsPrev).toBe('down')
  })
})
