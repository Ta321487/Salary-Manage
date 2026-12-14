import { Link } from 'react-router-dom'
import { AppBar } from '../components/AppBar'
import { VerdictBlock } from '../components/VerdictBlock'
import { useAppFeedback } from '../context/AppFeedback'
import { buildHomeVerdict } from '../domain/compare'
import { formatYuan } from '../domain/money'
import { previousYearMonth } from '../domain/yearMonth'
import { useMonths } from '../hooks/useMonths'
import './HomePage.css'

export function HomePage() {
  const { dataVersion } = useAppFeedback()
  const { months, status, reload } = useMonths(dataVersion)

  if (status === 'loading') {
    return (
      <div>
        <AppBar title="工资洞察" />
        <p className="verdict__label">实发</p>
        <div className="skeleton lg" />
        <div className="skeleton" />
        <div className="skeleton" />
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div>
        <AppBar title="工资洞察" />
        <div className="empty-state">
          <p>打不开本地数据</p>
          <button type="button" className="btn-primary" onClick={() => void reload()}>
            重试
          </button>
        </div>
      </div>
    )
  }

  if (months.length === 0) {
    return (
      <div>
        <AppBar title="工资洞察" />
        <div className="empty-state">
          <p>还没有数据</p>
          <Link className="btn-primary" to="/import">
            导入工资条
          </Link>
        </div>
      </div>
    )
  }

  const latest = months[months.length - 1]
  const prevYm = previousYearMonth(latest.yearMonth)
  const previous = months.find((m) => m.yearMonth === prevYm) ?? null
  const verdict = buildHomeVerdict(latest, previous)
  const recent = [...months].reverse().slice(0, 6)

  return (
    <div className="home">
      <AppBar title="工资洞察" meta={latest.yearMonth} />
      {verdict && <VerdictBlock verdict={verdict} />}
      <section className="home__recent">
        <h2 className="block-title">近月</h2>
        <ul>
          {recent.map((m) => (
            <li key={m.yearMonth}>
              <Link to={`/month/${m.yearMonth}`}>
                <span>{m.yearMonth}</span>
                <span className="home__recent-amt">
                  {formatYuan(m.fields['实发工资'] ?? 0)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Link className="home__detail-link" to={`/month/${latest.yearMonth}`}>
        明细
      </Link>
    </div>
  )
}
