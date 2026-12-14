import { describe, expect, it } from 'vitest'
import type { PayslipMonth } from '../domain/types'
import {
  archiveMonthsToPayslips,
  buildArchive,
  parseArchiveJson,
  serializeArchive,
} from './archive'

const sample: PayslipMonth = {
  yearMonth: '2026-10',
  fields: { 应发工资: 310000, 实发工资: 264000 },
  remark: '劳务补贴600',
  nightShiftFen: null,
  projectId: null,
  sourceFileName: 'oct.html',
  updatedAt: '2026-12-14T12:00:00.000Z',
}

describe('archive', () => {
  it('T-A01: months → JSON with format/version/fen', () => {
    const archive = buildArchive([sample], '2026-12-14T12:00:00+08:00')
    const json = JSON.parse(serializeArchive(archive)) as {
      format: string
      version: number
      months: Array<{ fields: Record<string, number> }>
    }
    expect(json.format).toBe('salary-insight-archive')
    expect(json.version).toBe(1)
    expect(json.months[0].fields['实发工资']).toBe(264000)
  })

  it('T-A02: round-trip keeps net pay', () => {
    const archive = buildArchive([sample])
    const text = serializeArchive(archive)
    const parsed = parseArchiveJson(text)
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    const months = archiveMonthsToPayslips(parsed.archive)
    expect(months[0].fields['实发工资']).toBe(264000)
    expect(months[0].yearMonth).toBe('2026-10')
  })

  it('T-A03: strips identity keys on serialize', () => {
    const dirty: PayslipMonth = {
      ...sample,
      fields: {
        ...sample.fields,
        姓名: 1,
        员工身份证号: 2,
      },
    }
    const text = serializeArchive(buildArchive([dirty]))
    expect(text).not.toContain('姓名')
    expect(text).not.toContain('员工身份证号')
  })

  it('T-A04: unsupported version fails without implying write', () => {
    const bad = JSON.stringify({
      format: 'salary-insight-archive',
      version: 99,
      exportedAt: '2026-12-14T00:00:00.000Z',
      months: [],
    })
    const r = parseArchiveJson(bad)
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.reason).toBe('无法识别')
  })
})
