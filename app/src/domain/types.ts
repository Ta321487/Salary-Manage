export type YearMonth = string // YYYY-MM

export interface PayslipMonth {
  yearMonth: YearMonth
  fields: Record<string, number>
  remark: string | null
  nightShiftFen: number | null
  projectId: string | null
  sourceFileName?: string | null
  updatedAt: string
}

export type CompareKind = 'up' | 'down' | 'flat' | 'missing_previous'

export interface CauseItem {
  label: string
  deltaFen: number
}

export type SegmentOutlier = 'high' | 'low'

export interface SegmentSummary {
  startMonth: YearMonth
  endMonth: YearMonth
  monthCount: number
  medianNetFen: number
  prevMedianNetFen: number | null
  vsPrev: Exclude<CompareKind, 'missing_previous'> | null
  vsPrevDeltaFen: number | null
  outlier: SegmentOutlier | null
  attendanceDaysScaled: number | null
}

export interface HomeVerdict {
  yearMonth: YearMonth
  netFen: number
  compare: CompareKind
  deltaFen: number | null
  causes: CauseItem[]
  /** 二期：与上月相比结构有变化（缺上月时为 false） */
  structureChanged: boolean
  /** 二期补强：结构段摘要 */
  segment: SegmentSummary | null
}

/** 段内偏离阈值（分）；约 150 元 */
export const SEGMENT_OUTLIER_THRESHOLD_FEN = 15000

export interface ArchiveMonth {
  yearMonth: YearMonth
  fields: Record<string, number>
  remark: string | null
  nightShiftFen: number | null
  projectId: string | null
}

export interface SalaryArchiveV1 {
  format: 'salary-insight-archive'
  version: 1
  exportedAt: string
  months: ArchiveMonth[]
}

export interface Prefs {
  compareMode: 'all' | 'project'
}

export const NET_FIELD = '实发工资'
export const GROSS_FIELD = '应发工资'
export const ATTENDANCE_FIELD = '实际出勤天数'
export const FLAT_THRESHOLD_FEN = 5000
