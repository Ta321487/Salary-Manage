import { yuanToFen } from '../domain/money'
import type { PayslipMonth } from '../domain/types'
import { NET_FIELD } from '../domain/types'
import { parseYearMonthLabel } from '../domain/yearMonth'
import {
  isIdentityHeader,
  isRemarkHeader,
  isSkippedDateHeader,
} from './identity'

export type ParseSuccess = {
  ok: true
  month: Omit<PayslipMonth, 'updatedAt'> & { updatedAt?: string }
}

export type ParseFailure = {
  ok: false
  reason: string
  sourceFileName?: string | null
}

export type ParseResult = ParseSuccess | ParseFailure

const NIGHT_RE = /夜班补助\s*([0-9]+(?:\.[0-9]+)?)/

export function parseNightShiftFen(remark: string | null): number | null {
  if (!remark) return null
  const m = remark.match(NIGHT_RE)
  if (!m) return null
  return yuanToFen(Number(m[1]))
}

function parseNumericCell(text: string): number | null {
  const t = text.replace(/,/g, '').trim()
  if (!t) return null
  const n = Number(t)
  if (!Number.isFinite(n)) return null
  return yuanToFen(n)
}

function findYearMonth(doc: Document): string | null {
  const span = doc.querySelector('span')?.textContent ?? ''
  const title = doc.querySelector('title')?.textContent ?? ''
  return parseYearMonthLabel(span) ?? parseYearMonthLabel(title)
}

export function parsePayslipHtml(
  html: string,
  sourceFileName?: string | null,
): ParseResult {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const yearMonth = findYearMonth(doc)
  if (!yearMonth) {
    return {
      ok: false,
      reason: '无法识别月份',
      sourceFileName,
    }
  }

  const table = doc.querySelector('table')
  if (!table) {
    return { ok: false, reason: '未找到表格', sourceFileName }
  }

  const headers = Array.from(table.querySelectorAll('tr:first-child th, tr:first-child td')).map(
    (el) => el.textContent?.trim() ?? '',
  )
  const dataRow = table.querySelector('tr:nth-child(2)')
  if (!dataRow) {
    return { ok: false, reason: '未找到数据行', sourceFileName }
  }
  const cells = Array.from(dataRow.children).map(
    (el) => el.textContent?.trim() ?? '',
  )

  const fields: Record<string, number> = {}
  let remark: string | null = null

  for (let i = 0; i < headers.length; i++) {
    const header = headers[i]
    if (!header) continue
    if (isIdentityHeader(header)) continue
    if (isSkippedDateHeader(header)) continue
    if (isRemarkHeader(header)) {
      const raw = cells[i] ?? ''
      remark = raw || null
      continue
    }
    const fen = parseNumericCell(cells[i] ?? '')
    if (fen == null) continue
    fields[header] = fen
  }

  if (typeof fields[NET_FIELD] !== 'number') {
    return { ok: false, reason: '缺少实发工资', sourceFileName }
  }

  const nightShiftFen = parseNightShiftFen(remark)

  return {
    ok: true,
    month: {
      yearMonth,
      fields,
      remark,
      nightShiftFen,
      projectId: null,
      sourceFileName: sourceFileName ?? null,
    },
  }
}

export function parsePayslipBatch(
  files: Array<{ name: string; html: string }>,
): { successes: ParseSuccess[]; failures: ParseFailure[] } {
  const successes: ParseSuccess[] = []
  const failures: ParseFailure[] = []
  for (const file of files) {
    const result = parsePayslipHtml(file.html, file.name)
    if (result.ok) successes.push(result)
    else failures.push(result)
  }
  return { successes, failures }
}
