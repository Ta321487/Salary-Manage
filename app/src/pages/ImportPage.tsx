import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AppBar } from '../components/AppBar'
import { useAppFeedback } from '../context/AppFeedback'
import { putMonths } from '../data/db'
import {
  parsePayslipBatch,
  type ParseFailure,
  type ParseSuccess,
} from '../data/parsePayslipHtml'
import { formatYuan } from '../domain/money'
import { useMonths } from '../hooks/useMonths'
import './ImportPage.css'

type Phase =
  | 'idle'
  | 'parsing'
  | 'preview'
  | 'preview_empty'
  | 'saving'

const PREVIEW_FIELDS = [
  '出勤工资',
  '其它奖金补助',
  '应发工资',
  '本月预扣个税',
  '实发工资',
] as const

export function ImportPage() {
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const { showToast, bumpData, dataVersion, setHideNav } = useAppFeedback()
  const { months } = useMonths(dataVersion)
  const [phase, setPhase] = useState<Phase>('idle')
  const [successes, setSuccesses] = useState<ParseSuccess[]>([])
  const [failures, setFailures] = useState<ParseFailure[]>([])
  const [error, setError] = useState<string | null>(null)

  const inPreview =
    phase === 'preview' || phase === 'preview_empty' || phase === 'saving'

  useEffect(() => {
    setHideNav(inPreview)
    return () => setHideNav(false)
  }, [inPreview, setHideNav])

  function resetToIdle() {
    if (phase === 'saving') return
    setPhase('idle')
    setSuccesses([])
    setFailures([])
    setError(null)
  }

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return
    setError(null)
    setPhase('parsing')
    try {
      const files = await Promise.all(
        Array.from(fileList).map(async (f) => ({
          name: f.name,
          html: await f.text(),
        })),
      )
      const { successes: ok, failures: bad } = parsePayslipBatch(files)
      setSuccesses(ok)
      setFailures(bad)
      setPhase(ok.length === 0 ? 'preview_empty' : 'preview')
    } catch {
      setPhase('idle')
      setError('无法读取文件')
    } finally {
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  async function handleConfirm() {
    if (successes.length === 0) return
    setPhase('saving')
    const now = new Date().toISOString()
    await putMonths(
      successes.map((s) => ({
        ...s.month,
        updatedAt: now,
        projectId: s.month.projectId ?? null,
        sourceFileName: s.month.sourceFileName ?? null,
      })),
    )
    const total = successes.length + failures.length
    const msg =
      failures.length > 0
        ? `${successes.length} / ${total}`
        : `${successes.length}`
    showToast({ kind: 'success', message: `已导入 ${msg}` })
    bumpData()
    navigate('/')
  }

  const busy = phase === 'parsing' || phase === 'saving'
  const total = successes.length + failures.length
  const existing = [...months].reverse().slice(0, 8)

  if (inPreview) {
    return (
      <div className="import-page import-page--preview">
        <AppBar title="预览" onBack={resetToIdle} />

        <div className="import-page__preview">
          {successes.map((s) => (
            <div key={s.month.yearMonth} className="preview-card">
              <div className="preview-card__title">{s.month.yearMonth}</div>
              {PREVIEW_FIELDS.map((key) => {
                const fen = s.month.fields[key]
                if (typeof fen !== 'number') return null
                return (
                  <div key={key} className="preview-card__row">
                    <span className="muted">{key}</span>
                    <span>{formatYuan(fen)}</span>
                  </div>
                )
              })}
            </div>
          ))}
          {failures.map((f, i) => (
            <div
              key={`${f.sourceFileName ?? 'fail'}-${i}`}
              className="preview-card preview-card--fail"
            >
              <div className="preview-card__title">跳过</div>
              <div className="preview-card__reason">{f.reason}</div>
            </div>
          ))}
        </div>

        <div className="import-page__footer">
          {total > 0 && (
            <div className="import-page__sum">
              {successes.length} / {total}
            </div>
          )}
          <button
            type="button"
            className="btn-primary import-page__confirm"
            disabled={successes.length === 0 || busy}
            onClick={() => void handleConfirm()}
          >
            {phase === 'saving' ? (
              <>
                <span className="spinner" aria-hidden />
                导入中
              </>
            ) : (
              '导入'
            )}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="import-page">
      <AppBar title="导入" />

      <input
        ref={inputRef}
        type="file"
        accept=".html,text/html"
        multiple
        hidden
        onChange={(e) => void handleFiles(e.target.files)}
      />

      <button
        type="button"
        className="btn-primary import-page__pick"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
      >
        {phase === 'parsing' ? (
          <>
            <span className="spinner" aria-hidden />
            解析中
          </>
        ) : (
          '选择文件'
        )}
      </button>

      {error && <p className="error-banner import-page__gap">{error}</p>}

      {existing.length > 0 && (
        <section className="import-page__existing">
          <h2 className="block-title">已导入</h2>
          <ul>
            {existing.map((m) => (
              <li key={m.yearMonth}>
                <Link to={`/month/${m.yearMonth}`}>
                  <span>{m.yearMonth}</span>
                  <strong>{formatYuan(m.fields['实发工资'] ?? 0)}</strong>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
