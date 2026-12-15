import { Link } from 'react-router-dom'
import { AppBar } from '../components/AppBar'
import { VerdictBlock } from '../components/VerdictBlock'
import { useAppFeedback } from '../context/AppFeedback'
import { buildHomeVerdict } from '../domain/compare'
import { formatYuan } from '../domain/money'
import { buildRecentRows } from '../domain/recentRows'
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
  const verdict = buildHomeVerdict(latest, previous, months)
  const recent = buildRecentRows(months, 6, 12)

  return (
    <div className="home">
      <AppBar title="工资洞察" meta={latest.yearMonth} />
      {verdict && <VerdictBlock verdict={verdict} />}
      <section className="home__recent">
        <h2 className="block-title">近月</h2>
        <ul>
          {recent.map((row) =>
            row.kind === 'gap' ? (
              <li key={`gap-${row.yearMonth}`} className="home__recent-gap">
                <span>{row.yearMonth}</span>
                <span className="tertiary">缺月</span>
              </li>
            ) : (
              <li key={row.yearMonth}>
                <Link to={`/month/${row.yearMonth}`}>
                  <span>{row.yearMonth}</span>
                  <span className="home__recent-amt">
                    {formatYuan(row.month.fields['实发工资'] ?? 0)}
                  </span>
                </Link>
              </li>
            ),
          )}
        </ul>
        <p className="home__hint tertiary">管理与删除请到「导入」</p>
      </section>
    </div>
  )
}
