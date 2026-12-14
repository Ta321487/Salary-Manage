import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AppBar } from '../components/AppBar'
import { useAppFeedback } from '../context/AppFeedback'
import { deleteMonths, getMonth } from '../data/db'
import { compositionRows } from '../domain/causes'
import { formatFieldValue } from '../domain/fieldKind'
import { formatYuan } from '../domain/money'
import type { PayslipMonth } from '../domain/types'
import { GROSS_FIELD, NET_FIELD } from '../domain/types'
import './DetailPage.css'

type Status = 'loading' | 'ready' | 'missing' | 'error'

export function DetailPage() {
  const { yearMonth = '' } = useParams()
  const navigate = useNavigate()
  const { showToast, bumpData } = useAppFeedback()
  const [status, setStatus] = useState<Status>('loading')
  const [month, setMonth] = useState<PayslipMonth | null>(null)
  const [deleting, setDeleting] = useState(false)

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

  async function handleDelete() {
    if (!month || deleting) return
    setDeleting(true)
    try {
      await deleteMonths([month.yearMonth])
      showToast({ kind: 'success', message: '已删除' })
      bumpData()
      navigate('/')
    } catch {
      showToast({ kind: 'error', message: '删除失败' })
      setDeleting(false)
    }
  }

  if (status === 'loading') {
    return (
      <div>
        <AppBar title={yearMonth || '…'} backTo="/" />
        <div className="skeleton lg" />
        <div className="skeleton" />
        <div className="skeleton" />
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div>
        <AppBar title={yearMonth} backTo="/" />
        <div className="empty-state">
          <p>打不开本地数据</p>
          <Link className="btn-ghost" to="/">
            返回
          </Link>
        </div>
      </div>
    )
  }

  if (status === 'missing' || !month) {
    return (
      <div>
        <AppBar title={yearMonth} backTo="/" />
        <div className="empty-state">
          <p>没有这条</p>
          <Link className="btn-ghost" to="/">
            返回
          </Link>
        </div>
      </div>
    )
  }

  const rows = compositionRows(month.fields)

  return (
    <div className="detail">
      <AppBar title={month.yearMonth} backTo="/" />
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
      <h2 className="block-title">构成</h2>
      <ul className="detail__rows">
        {rows.map((r) => (
          <li key={r.label}>
            <span>{r.label}</span>
            <span className={r.fen < 0 ? 'tone-down' : undefined}>
              {formatFieldValue(r.label, r.fen)}
            </span>
          </li>
        ))}
      </ul>
      {month.remark && (
        <p className="detail__remark muted">备注：{month.remark}</p>
      )}
      <button
        type="button"
        className="btn-ghost detail__delete"
        disabled={deleting}
        onClick={() => void handleDelete()}
      >
        {deleting ? '删除中' : '删除本月'}
      </button>
    </div>
  )
}
