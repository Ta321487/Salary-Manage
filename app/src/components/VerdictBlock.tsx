import { verdictSentence } from '../domain/compare'
import { formatFieldValue } from '../domain/fieldKind'
import { formatYuan } from '../domain/money'
import { segmentVsPrevSentence } from '../domain/segments'
import { ATTENDANCE_FIELD, type HomeVerdict } from '../domain/types'
import './VerdictBlock.css'

interface Props {
  verdict: HomeVerdict
}

function formatCauseDelta(deltaFen: number): string {
  const abs = formatYuan(Math.abs(deltaFen))
  if (deltaFen > 0) return `+${abs}`
  if (deltaFen < 0) return `−${abs}`
  return abs
}

export function VerdictBlock({ verdict }: Props) {
  const tone =
    verdict.compare === 'up'
      ? 'up'
      : verdict.compare === 'down'
        ? 'down'
        : verdict.compare === 'flat'
          ? 'flat'
          : 'gap'

  const segment = verdict.segment
  const sparse = segment != null && segment.monthCount < 2
  const vsPrevLine =
    segment && !sparse ? segmentVsPrevSentence(segment) : null
  const rangeLabel =
    segment &&
    (segment.startMonth === segment.endMonth
      ? segment.startMonth
      : `${segment.startMonth.slice(5)}–${segment.endMonth.slice(5)}`)

  return (
    <section className="verdict">
      <p className="verdict__label">实发</p>
      <p className="verdict__net">{formatYuan(verdict.netFen)}</p>
      {verdict.compare === 'missing_previous' ? (
        <div className="info-banner">缺少上月</div>
      ) : (
        <p className={`verdict__sentence verdict__sentence--${tone}`}>
          {verdictSentence(verdict)}
        </p>
      )}
      {verdict.structureChanged && (
        <div className="warn-banner" role="status">
          结构有变化
        </div>
      )}
      {verdict.causes.length > 0 && (
        <>
          <h2 className="block-title">主因</h2>
          <ul className="verdict__causes">
            {verdict.causes.map((c) => (
              <li key={c.label}>
                <span>{c.label}</span>
                <span className={c.deltaFen >= 0 ? 'tone-up' : 'tone-down'}>
                  {formatCauseDelta(c.deltaFen)}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      {segment && (
        <div className="verdict__segment">
          <h2 className="block-title">本段</h2>
          <p className="verdict__segment-main">
            {sparse ? (
              <>
                自 {segment.startMonth}
                <span className="verdict__segment-sep">·</span>
                {segment.monthCount} 个月
              </>
            ) : (
              <>
                {rangeLabel}
                <span className="verdict__segment-sep">·</span>
                {segment.monthCount} 个月
                <span className="verdict__segment-sep">·</span>
                中位 {formatYuan(segment.medianNetFen)}
              </>
            )}
          </p>
          {vsPrevLine && (
            <p
              className={`verdict__segment-vs${
                segment.vsPrev === 'up'
                  ? ' is-up'
                  : segment.vsPrev === 'down'
                    ? ' is-down'
                    : ''
              }`}
            >
              {vsPrevLine}
            </p>
          )}
          {!sparse &&
            (segment.outlier || segment.attendanceDaysScaled != null) && (
              <p className="verdict__segment-meta tertiary">
                {segment.outlier === 'high' && '偏高月'}
                {segment.outlier === 'low' && '偏低月'}
                {segment.outlier &&
                  segment.attendanceDaysScaled != null &&
                  ' · '}
                {segment.attendanceDaysScaled != null &&
                  `出勤 ${formatFieldValue(ATTENDANCE_FIELD, segment.attendanceDaysScaled)}`}
              </p>
            )}
        </div>
      )}
    </section>
  )
}
