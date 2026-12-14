import { describe, expect, it } from 'vitest'
import sepHtml from '../../testdata/sep-2026.html?raw'
import octHtml from '../../testdata/oct-2026.html?raw'
import nightHtml from '../../testdata/night-shift.html?raw'
import noNetHtml from '../../testdata/no-net.html?raw'
import { parsePayslipBatch, parsePayslipHtml } from './parsePayslipHtml'

describe('parsePayslipHtml', () => {
  it('T-P01: parses yearMonth and key amounts', () => {
    const r = parsePayslipHtml(sepHtml, 'sep.html')
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.month.yearMonth).toBe('2026-09')
    expect(r.month.fields['实发工资']).toBe(270954)
    expect(r.month.fields['应发工资']).toBe(318693)
    expect(r.month.fields['基本工资']).toBe(223000)
  })

  it('T-P02: drops identity headers', () => {
    const r = parsePayslipHtml(sepHtml)
    expect(r.ok).toBe(true)
    if (!r.ok) return
    const keys = Object.keys(r.month.fields)
    expect(keys).not.toContain('员工身份证号')
    expect(keys).not.toContain('姓名')
    expect(keys).not.toContain('内部工号')
    expect(keys).not.toContain('E－HR编号')
    expect(JSON.stringify(r.month)).not.toMatch(/000000190001010011/)
    expect(JSON.stringify(r.month)).not.toMatch(/测试员/)
    expect(JSON.stringify(r.month)).not.toMatch(/E000000001/)
  })

  it('T-P03: missing net pay fails', () => {
    const r = parsePayslipHtml(noNetHtml)
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.reason).toMatch(/实发/)
  })

  it('T-P04: night shift from remark', () => {
    const r = parsePayslipHtml(nightHtml)
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.month.nightShiftFen).toBe(98500)
    expect(r.month.remark).toContain('夜班补助985')
  })

  it('T-P05: batch 2 success 1 failure', () => {
    const { successes, failures } = parsePayslipBatch([
      { name: 'a.html', html: sepHtml },
      { name: 'b.html', html: octHtml },
      { name: 'c.html', html: noNetHtml },
    ])
    expect(successes).toHaveLength(2)
    expect(failures).toHaveLength(1)
  })
})
