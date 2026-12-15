import { verdictSentence } from '../domain/compare'
import { formatYuan } from '../domain/money'
import type { HomeVerdict } from '../domain/types'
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
    </section>
  )
}
