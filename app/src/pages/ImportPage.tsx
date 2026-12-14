import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppFeedback } from '../context/AppFeedback'
import { putMonths } from '../data/db'
import {
  parsePayslipBatch,
  type ParseFailure,
  type ParseSuccess,
} from '../data/parsePayslipHtml'
import { formatYuan } from '../domain/money'
import { formatYearMonthLabel } from '../domain/yearMonth'
import './ImportPage.css'

type Phase =
  | 'idle'
  | 'parsing'
  | 'preview'
  | 'preview_empty'
  | 'saving'

export function ImportPage() {
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const { showToast, bumpData } = useAppFeedback()
  const [phase, setPhase] = useState<Phase>('idle')
  const [successes, setSuccesses] = useState<ParseSuccess[]>([])
  const [failures, setFailures] = useState<ParseFailure[]>([])
  const [error, setError] = useState<string | null>(null)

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

  return (
    <div className="import-page">
      <h1 className="page-title">导入</h1>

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
        className="btn-primary"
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

      {(phase === 'preview' ||
        phase === 'preview_empty' ||
        phase === 'saving') && (
        <div className="import-page__preview">
          {successes.map((s) => (
            <div key={s.month.yearMonth} className="preview-card">
              <div className="preview-card__title">
                {formatYearMonthLabel(s.month.yearMonth)}
              </div>
              <div className="preview-card__row">
                <span className="muted">实发</span>
                <span>{formatYuan(s.month.fields['实发工资'] ?? 0)}</span>
              </div>
              <div className="preview-card__row">
                <span className="muted">应发</span>
                <span>{formatYuan(s.month.fields['应发工资'] ?? 0)}</span>
              </div>
            </div>
          ))}
          {failures.map((f, i) => (
            <div
              key={`${f.sourceFileName ?? 'fail'}-${i}`}
              className="preview-card preview-card--fail"
            >
              <div className="preview-card__title">{f.sourceFileName ?? '文件'}</div>
              <div className="preview-card__reason">{f.reason}</div>
            </div>
          ))}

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
              `导入${successes.length > 0 ? ` ${successes.length}` : ''}`
            )}
          </button>
        </div>
      )}
    </div>
  )
}
