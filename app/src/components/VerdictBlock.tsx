import { verdictSentence } from '../domain/compare'
import { formatYuan } from '../domain/money'
import type { HomeVerdict } from '../domain/types'
import { formatYearMonthLabel } from '../domain/yearMonth'
import './VerdictBlock.css'

interface Props {
  verdict: HomeVerdict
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

  return (
    <section className="verdict">
      <p className="verdict__month muted">{formatYearMonthLabel(verdict.yearMonth)}</p>
      <p className="verdict__net">{formatYuan(verdict.netFen)}</p>
      {verdict.compare === 'missing_previous' ? (
        <div className="info-banner">缺少上月</div>
      ) : (
        <p className={`verdict__sentence verdict__sentence--${tone}`}>
          {verdictSentence(verdict)}
        </p>
      )}
      {verdict.causes.length > 0 && (
        <ul className="verdict__causes">
          {verdict.causes.map((c) => (
            <li key={c.label}>
              <span>{c.label}</span>
              <span className={c.deltaFen >= 0 ? 'tone-up' : 'tone-down'}>
                {c.deltaFen >= 0 ? '+' : ''}
                {formatYuan(c.deltaFen)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
