import type { YearMonth } from './types'

export function parseYearMonthLabel(text: string): YearMonth | null {
  // 常规：「2026年2月份工资单」；偶发通知标题只有「2026年2月」无「份」
  const m =
    text.match(/(\d{4})年(\d{1,2})月份/) ??
    text.match(/(\d{4})年(\d{1,2})月/)
  if (!m) return null
  const year = m[1]
  const month = Number(m[2])
  if (month < 1 || month > 12) return null
  return `${year}-${String(month).padStart(2, '0')}`
}

export function previousYearMonth(ym: YearMonth): YearMonth {
  const [y, m] = ym.split('-').map(Number)
  if (m === 1) return `${y - 1}-12`
  return `${y}-${String(m - 1).padStart(2, '0')}`
}

export function compareYearMonth(a: YearMonth, b: YearMonth): number {
  return a.localeCompare(b)
}

export function formatYearMonthLabel(ym: YearMonth): string {
  const [y, m] = ym.split('-')
  return `${y}年${Number(m)}月`
}
