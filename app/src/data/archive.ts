import type {
  ArchiveMonth,
  PayslipMonth,
  SalaryArchiveV1,
} from '../domain/types'
import { stripIdentityKeys } from './identity'

export type ArchiveParseOk = { ok: true; archive: SalaryArchiveV1 }
export type ArchiveParseErr = { ok: false; reason: string }
export type ArchiveParseResult = ArchiveParseOk | ArchiveParseErr

const IDENTITY_FIELD_NAMES = new Set([
  '员工身份证号',
  '姓名',
  'E-HR编号',
  'E－HR编号',
  '内部工号',
  '工号',
])

export function toArchiveMonth(month: PayslipMonth): ArchiveMonth {
  return {
    yearMonth: month.yearMonth,
    fields: stripIdentityKeys(month.fields),
    remark: month.remark,
    nightShiftFen: month.nightShiftFen,
    projectId: month.projectId,
  }
}

export function buildArchive(
  months: PayslipMonth[],
  exportedAt = new Date().toISOString(),
): SalaryArchiveV1 {
  const sorted = [...months].sort((a, b) =>
    a.yearMonth.localeCompare(b.yearMonth),
  )
  return {
    format: 'salary-insight-archive',
    version: 1,
    exportedAt,
    months: sorted.map(toArchiveMonth),
  }
}

export function serializeArchive(archive: SalaryArchiveV1): string {
  const cleaned: SalaryArchiveV1 = {
    ...archive,
    months: archive.months.map((m) => ({
      ...m,
      fields: stripIdentityKeys(m.fields),
    })),
  }
  // Reject if identity somehow still present as top-level keys on month
  for (const m of cleaned.months) {
    for (const key of Object.keys(m as unknown as Record<string, unknown>)) {
      if (IDENTITY_FIELD_NAMES.has(key)) {
        throw new Error('归档含身份字段')
      }
    }
  }
  return JSON.stringify(cleaned, null, 2)
}

export function parseArchiveJson(text: string): ArchiveParseResult {
  let raw: unknown
  try {
    raw = JSON.parse(text) as unknown
  } catch {
    return { ok: false, reason: '无法识别' }
  }

  if (!raw || typeof raw !== 'object') {
    return { ok: false, reason: '无法识别' }
  }

  const obj = raw as Record<string, unknown>
  if (obj.format !== 'salary-insight-archive') {
    return { ok: false, reason: '无法识别' }
  }
  if (obj.version !== 1) {
    return { ok: false, reason: '无法识别' }
  }
  if (!Array.isArray(obj.months)) {
    return { ok: false, reason: '无法识别' }
  }

  const months: ArchiveMonth[] = []
  for (const item of obj.months) {
    if (!item || typeof item !== 'object') {
      return { ok: false, reason: '无法识别' }
    }
    const m = item as Record<string, unknown>
    if (typeof m.yearMonth !== 'string') {
      return { ok: false, reason: '无法识别' }
    }
    if (!m.fields || typeof m.fields !== 'object') {
      return { ok: false, reason: '无法识别' }
    }
    const fields = stripIdentityKeys(m.fields as Record<string, number>)
    months.push({
      yearMonth: m.yearMonth,
      fields,
      remark: typeof m.remark === 'string' ? m.remark : m.remark === null ? null : null,
      nightShiftFen:
        typeof m.nightShiftFen === 'number' ? m.nightShiftFen : null,
      projectId: typeof m.projectId === 'string' ? m.projectId : null,
    })
  }

  return {
    ok: true,
    archive: {
      format: 'salary-insight-archive',
      version: 1,
      exportedAt:
        typeof obj.exportedAt === 'string'
          ? obj.exportedAt
          : new Date().toISOString(),
      months,
    },
  }
}

export function archiveMonthsToPayslips(
  archive: SalaryArchiveV1,
  updatedAt = new Date().toISOString(),
): PayslipMonth[] {
  return archive.months.map((m) => ({
    yearMonth: m.yearMonth,
    fields: stripIdentityKeys(m.fields),
    remark: m.remark,
    nightShiftFen: m.nightShiftFen,
    projectId: m.projectId,
    sourceFileName: null,
    updatedAt,
  }))
}

export function archiveDownloadName(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `salary-archive-${y}${m}${day}.json`
}
