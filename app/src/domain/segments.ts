import { formatAbsYuan } from './money'
import { detectStructureChange } from './structure'
import {
  ATTENDANCE_FIELD,
  FLAT_THRESHOLD_FEN,
  NET_FIELD,
  SEGMENT_OUTLIER_THRESHOLD_FEN,
  type PayslipMonth,
  type SegmentSummary,
} from './types'

function netFenOf(month: PayslipMonth): number | null {
  const v = month.fields[NET_FIELD]
  return typeof v === 'number' ? v : null
}

function classifyMoneyDelta(
  deltaFen: number,
): NonNullable<SegmentSummary['vsPrev']> {
  if (Math.abs(deltaFen) < FLAT_THRESHOLD_FEN) return 'flat'
  return deltaFen > 0 ? 'up' : 'down'
}

export function medianFen(values: number[]): number | null {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  if (sorted.length % 2 === 1) return sorted[mid]
  return Math.round((sorted[mid - 1] + sorted[mid]) / 2)
}

/** 按结构断点把升序月份切成连续段（段 = 可比钱的世界）。 */
export function splitStructureSegments(
  monthsAsc: PayslipMonth[],
): PayslipMonth[][] {
  if (monthsAsc.length === 0) return []
  const sorted = [...monthsAsc].sort((a, b) =>
    a.yearMonth.localeCompare(b.yearMonth),
  )
  const segments: PayslipMonth[][] = [[sorted[0]]]
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1]
    const cur = sorted[i]
    if (detectStructureChange(cur, prev).changed) {
      segments.push([cur])
    } else {
      segments[segments.length - 1].push(cur)
    }
  }
  return segments
}

function netsOf(segment: PayslipMonth[]): number[] {
  const out: number[] = []
  for (const m of segment) {
    const n = netFenOf(m)
    if (n != null) out.push(n)
  }
  return out
}

const SCHEDULED_ATTENDANCE_FIELD = '应出勤天数'

function attendanceDaysScaledOf(month: PayslipMonth): number | null {
  const actual = month.fields[ATTENDANCE_FIELD]
  if (typeof actual === 'number') return actual
  const scheduled = month.fields[SCHEDULED_ATTENDANCE_FIELD]
  return typeof scheduled === 'number' ? scheduled : null
}

/**
 * 针对当前月生成结构段摘要；历史不足时仍尽量给出本段中位。
 */
export function buildSegmentSummary(
  historyAsc: PayslipMonth[],
  current: PayslipMonth,
): SegmentSummary | null {
  const byYm = new Map(historyAsc.map((m) => [m.yearMonth, m]))
  byYm.set(current.yearMonth, current)
  const history = [...byYm.values()]

  const segments = splitStructureSegments(history)
  if (segments.length === 0) return null

  let segIndex = -1
  for (let i = 0; i < segments.length; i++) {
    if (segments[i].some((m) => m.yearMonth === current.yearMonth)) {
      segIndex = i
      break
    }
  }
  if (segIndex < 0) return null

  const currentSeg = segments[segIndex]
  const nets = netsOf(currentSeg)
  const medianNetFen = medianFen(nets)
  if (medianNetFen == null) return null

  const startMonth = currentSeg[0].yearMonth
  const endMonth = currentSeg[currentSeg.length - 1].yearMonth
  const monthCount = nets.length

  let prevMedianNetFen: number | null = null
  let vsPrev: SegmentSummary['vsPrev'] = null
  let vsPrevDeltaFen: number | null = null
  if (segIndex > 0) {
    prevMedianNetFen = medianFen(netsOf(segments[segIndex - 1]))
    if (prevMedianNetFen != null) {
      vsPrevDeltaFen = medianNetFen - prevMedianNetFen
      vsPrev = classifyMoneyDelta(vsPrevDeltaFen)
    }
  }

  let outlier: SegmentSummary['outlier'] = null
  if (monthCount >= 2) {
    const curNet = netFenOf(current)
    if (curNet != null) {
      const d = curNet - medianNetFen
      if (Math.abs(d) >= SEGMENT_OUTLIER_THRESHOLD_FEN) {
        outlier = d > 0 ? 'high' : 'low'
      }
    }
  }

  return {
    startMonth,
    endMonth,
    monthCount,
    medianNetFen,
    prevMedianNetFen,
    vsPrev,
    vsPrevDeltaFen,
    outlier,
    attendanceDaysScaled: attendanceDaysScaledOf(current),
  }
}

export function segmentVsPrevSentence(segment: SegmentSummary): string | null {
  if (segment.vsPrev == null || segment.vsPrevDeltaFen == null) return null
  const amount = formatAbsYuan(segment.vsPrevDeltaFen)
  if (segment.vsPrev === 'flat') return '与上一段接近'
  if (segment.vsPrev === 'up') return `比上一段多了 ${amount}`
  return `比上一段少了 ${amount}`
}
