import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getMonth } from '../data/db'
import { compositionRows } from '../domain/causes'
import { formatYuan } from '../domain/money'
import type { PayslipMonth } from '../domain/types'
import { GROSS_FIELD, NET_FIELD } from '../domain/types'
import { formatYearMonthLabel } from '../domain/yearMonth'
import './DetailPage.css'

type Status = 'loading' | 'ready' | 'missing' | 'error'

export function DetailPage() {
  const { yearMonth = '' } = useParams()
  const [status, setStatus] = useState<Status>('loading')
  const [month, setMonth] = useState<PayslipMonth | null>(null)

  useEffect(() => {
    let cancelled = false
    setStatus('loading')
    void getMonth(yearMonth)
      .then((m) => {
        if (cancelled) return
        if (!m) {
          setMonth(null)
          setStatus('missing')
          return
        }
        setMonth(m)
        setStatus('ready')
      })
      .catch(() => {
        if (!cancelled) setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [yearMonth])

  if (status === 'loading') {
    return (
      <div>
        <div className="skeleton lg" />
        <div className="skeleton" />
        <div className="skeleton" />
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="empty-state">
        <p>打不开本地数据</p>
        <Link className="btn-ghost" to="/">
          返回
        </Link>
      </div>
    )
  }

  if (status === 'missing' || !month) {
    return (
      <div className="empty-state">
        <p>没有这条</p>
        <Link className="btn-ghost" to="/">
          返回
        </Link>
      </div>
    )
  }

  const rows = compositionRows(month.fields)

  return (
    <div className="detail">
      <Link className="detail__back" to="/">
        返回
      </Link>
      <h1 className="page-title">{formatYearMonthLabel(month.yearMonth)}</h1>
      <div className="detail__summary">
        <div>
          <span className="muted">应发</span>
          <strong>{formatYuan(month.fields[GROSS_FIELD] ?? 0)}</strong>
        </div>
        <div>
          <span className="muted">实发</span>
          <strong>{formatYuan(month.fields[NET_FIELD] ?? 0)}</strong>
        </div>
      </div>
      <h2 className="detail__section">构成</h2>
      <ul className="detail__rows">
        {rows.map((r) => (
          <li key={r.label}>
            <span>{r.label}</span>
            <span className={r.fen < 0 ? 'tone-down' : undefined}>
              {formatYuan(r.fen)}
            </span>
          </li>
        ))}
      </ul>
      {month.remark && (
        <p className="detail__remark muted">备注：{month.remark}</p>
      )}
    </div>
  )
}
