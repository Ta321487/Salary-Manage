import { formatAbsYuan } from './money'
import {
  FLAT_THRESHOLD_FEN,
  NET_FIELD,
  type CompareKind,
  type HomeVerdict,
  type PayslipMonth,
} from './types'
import { previousYearMonth } from './yearMonth'
import { topCauses } from './causes'
import { detectStructureChange } from './structure'

export function getNetFen(month: PayslipMonth): number | null {
  const v = month.fields[NET_FIELD]
  return typeof v === 'number' ? v : null
}

export function classifyDelta(deltaFen: number): Exclude<CompareKind, 'missing_previous'> {
  if (Math.abs(deltaFen) < FLAT_THRESHOLD_FEN) return 'flat'
  return deltaFen > 0 ? 'up' : 'down'
}

export function buildHomeVerdict(
  current: PayslipMonth,
  previous: PayslipMonth | null | undefined,
): HomeVerdict | null {
  const netFen = getNetFen(current)
  if (netFen == null) return null

  const expectedPrev = previousYearMonth(current.yearMonth)
  const prev =
    previous && previous.yearMonth === expectedPrev ? previous : null

  if (!prev) {
    return {
      yearMonth: current.yearMonth,
      netFen,
      compare: 'missing_previous',
      deltaFen: null,
      causes: [],
      structureChanged: false,
    }
  }

  const prevNet = getNetFen(prev)
  if (prevNet == null) {
    return {
      yearMonth: current.yearMonth,
      netFen,
      compare: 'missing_previous',
      deltaFen: null,
      causes: [],
      structureChanged: false,
    }
  }

  const deltaFen = netFen - prevNet
  const compare = classifyDelta(deltaFen)
  const causes = topCauses(current, prev, 2)
  const structureChanged = detectStructureChange(current, prev).changed

  return {
    yearMonth: current.yearMonth,
    netFen,
    compare,
    deltaFen,
    causes,
    structureChanged,
  }
}

export function verdictSentence(verdict: HomeVerdict): string {
  if (verdict.compare === 'missing_previous') return '缺少上月'
  if (verdict.deltaFen == null) return '缺少上月'
  const amount = formatAbsYuan(verdict.deltaFen)
  if (verdict.compare === 'flat') return '与上月基本持平'
  if (verdict.compare === 'up') return `比上月多了 ${amount}`
  return `比上月少了 ${amount}`
}
