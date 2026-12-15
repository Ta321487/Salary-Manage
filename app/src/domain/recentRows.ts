import type { PayslipMonth, YearMonth } from './types'
import { previousYearMonth } from './yearMonth'

export type RecentRow =
  | { kind: 'month'; yearMonth: YearMonth; month: PayslipMonth }
  | { kind: 'gap'; yearMonth: YearMonth }

/**
 * 从最新月往回铺日历行：有数据则出月，缺则出缺口占位。
 * 直到凑满 `presentLimit` 条有数据的月，或达到 `maxSpan` 个日历月。
 */
export function buildRecentRows(
  monthsAsc: PayslipMonth[],
  presentLimit = 6,
  maxSpan = 12,
): RecentRow[] {
  if (monthsAsc.length === 0) return []
  const byYm = new Map(monthsAsc.map((m) => [m.yearMonth, m]))
  let ym: YearMonth = monthsAsc[monthsAsc.length - 1].yearMonth
  const rows: RecentRow[] = []
  let present = 0
  for (let i = 0; i < maxSpan && present < presentLimit; i++) {
    const month = byYm.get(ym)
    if (month) {
      rows.push({ kind: 'month', yearMonth: ym, month })
      present++
    } else {
      rows.push({ kind: 'gap', yearMonth: ym })
    }
    ym = previousYearMonth(ym)
  }
  return rows
}
