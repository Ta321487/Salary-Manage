import { useEffect, useRef, useState } from 'react'
import { useBlocker, useNavigate } from 'react-router-dom'
import { AppBar } from '../components/AppBar'
import { useAppFeedback } from '../context/AppFeedback'
import { deleteMonths, putMonths } from '../data/db'
import {
  canShowDirectoryPicker,
  filesFromList,
  pickHtmlViaDirectoryPicker,
  supportsFolderPickUi,
} from '../data/pickHtmlFiles'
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

function mergeSuccesses(
  prev: ParseSuccess[],
  next: ParseSuccess[],
): ParseSuccess[] {
  const map = new Map<string, ParseSuccess>()
  for (const s of prev) map.set(s.month.yearMonth, s)
  for (const s of next) map.set(s.month.yearMonth, s) // 同月后追加覆盖
  return [...map.values()].sort((a, b) =>
    b.month.yearMonth.localeCompare(a.month.yearMonth),
  )
}

export function ImportPage() {
  const pickRef = useRef<HTMLInputElement>(null)
  const appendInputRef = useRef<HTMLInputElement>(null)
  const folderRef = useRef<HTMLInputElement>(null)
  /** 仅文件夹路径还用 ref 标记是否追加 */
  const folderAppendRef = useRef(false)
  const navigate = useNavigate()
  const { showToast, bumpData, dataVersion, setHideNav } = useAppFeedback()
  const { months } = useMonths(dataVersion)
  const [phase, setPhase] = useState<Phase>('idle')
  const [successes, setSuccesses] = useState<ParseSuccess[]>([])
  const [failures, setFailures] = useState<ParseFailure[]>([])
  const [error, setError] = useState<string | null>(null)
  const [selecting, setSelecting] = useState(false)
  const [selected, setSelected] = useState<Set<string>>(() => new Set())
  const [deleting, setDeleting] = useState(false)
  const [folderApi, setFolderApi] = useState(false)
  const [appending, setAppending] = useState(false)

  const inPreview =
    phase === 'preview' ||
    phase === 'preview_empty' ||
    phase === 'saving' ||
    appending

  const hasPendingPreview =
    inPreview &&
    phase !== 'saving' &&
    (successes.length > 0 || failures.length > 0)

  const blocker = useBlocker(hasPendingPreview)

  useEffect(() => {
    setHideNav(inPreview)
    return () => setHideNav(false)
  }, [inPreview, setHideNav])

  useEffect(() => {
    const el = folderRef.current
    if (!el) return
    el.setAttribute('webkitdirectory', '')
    el.setAttribute('directory', '')
    setFolderApi(supportsFolderPickUi())
  }, [])

  useEffect(() => {
    if (!hasPendingPreview) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [hasPendingPreview])

  useEffect(() => {
    if (blocker.state !== 'blocked') return
    const leave = window.confirm('未导入，确定离开？')
    if (leave) blocker.proceed()
    else blocker.reset()
  }, [blocker])

  function clearPreview() {
    folderAppendRef.current = false
    setPhase('idle')
    setSuccesses([])
    setFailures([])
    setError(null)
  }

  function requestLeavePreview() {
    if (phase === 'saving' || appending) return
    if (hasPendingPreview && !window.confirm('未导入，确定离开？')) return
    clearPreview()
  }

  function toggleSelect(yearMonth: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(yearMonth)) next.delete(yearMonth)
      else next.add(yearMonth)
      return next
    })
  }

  function exitSelecting() {
    setSelecting(false)
    setSelected(new Set())
  }

  async function handleDeleteSelected() {
    if (selected.size === 0 || deleting) return
    setDeleting(true)
    try {
      const keys = [...selected]
      await deleteMonths(keys)
      showToast({ kind: 'success', message: `已删除 ${keys.length}` })
      bumpData()
      exitSelecting()
    } catch {
      showToast({ kind: 'error', message: '删除失败' })
    } finally {
      setDeleting(false)
    }
  }

  async function ingestHtmlFiles(htmlFiles: File[], append: boolean) {
    if (htmlFiles.length === 0) {
      setError('未找到 HTML')
      return
    }
    setError(null)
    exitSelecting()
    if (append) setAppending(true)
    else setPhase('parsing')
    try {
      const files = await Promise.all(
        htmlFiles.map(async (f) => ({
          name: f.name,
          html: await f.text(),
        })),
      )
      const { successes: ok, failures: bad } = parsePayslipBatch(files)
      if (append) {
        const nextSuccesses = mergeSuccesses(successes, ok)
        setSuccesses(nextSuccesses)
        setFailures((prev) => [...prev, ...bad])
        setPhase(nextSuccesses.length === 0 ? 'preview_empty' : 'preview')
      } else {
        setSuccesses(ok)
        setFailures(bad)
        setPhase(ok.length === 0 ? 'preview_empty' : 'preview')
      }
    } catch {
      if (!append) setPhase('idle')
      setError('无法读取文件')
    } finally {
      setAppending(false)
      folderAppendRef.current = false
      if (pickRef.current) pickRef.current.value = ''
      if (appendInputRef.current) appendInputRef.current.value = ''
      if (folderRef.current) folderRef.current.value = ''
    }
  }

  async function handlePickFiles(fileList: FileList | null) {
    await ingestHtmlFiles(filesFromList(fileList), false)
  }

  async function handleAppendFiles(fileList: FileList | null) {
    await ingestHtmlFiles(filesFromList(fileList), true)
  }

  async function handleFolderFiles(fileList: FileList | null) {
    const append = folderAppendRef.current
    await ingestHtmlFiles(filesFromList(fileList), append)
  }

  async function handlePickFolder(append: boolean) {
    if (busy || selecting) return
    setError(null)
    folderAppendRef.current = append
    if (!folderApi) {
      folderAppendRef.current = false
      setError('请用选择文件')
      return
    }
    if (canShowDirectoryPicker()) {
      try {
        const files = await pickHtmlViaDirectoryPicker()
        if (files == null) {
          folderAppendRef.current = false
          return
        }
        await ingestHtmlFiles(files, append)
        return
      } catch {
        folderAppendRef.current = false
        setError('请用选择文件')
        showToast({ kind: 'error', message: '请用选择文件' })
        return
      }
    }
    // 桌面 Safari 等：webkitdirectory
    folderRef.current?.click()
  }

  async function handleConfirm() {
    if (successes.length === 0 || phase === 'saving') return
    setPhase('saving')
    const batch = successes
    const failCount = failures.length
    try {
      const now = new Date().toISOString()
      await putMonths(
        batch.map((s) => ({
          ...s.month,
          updatedAt: now,
          projectId: s.month.projectId ?? null,
          sourceFileName: s.month.sourceFileName ?? null,
        })),
      )
      const batchTotal = batch.length + failCount
      const msg =
        failCount > 0 ? `${batch.length} / ${batchTotal}` : `${batch.length}`
      // 先清预览，避免 navigate 被离开确认拦住
      setSuccesses([])
      setFailures([])
      setPhase('idle')
      showToast({ kind: 'success', message: `已导入 ${msg}` })
      bumpData()
      navigate('/')
    } catch {
      setPhase('preview')
      showToast({ kind: 'error', message: '写入失败' })
    }
  }

  const busy = phase === 'parsing' || phase === 'saving' || appending
  const total = successes.length + failures.length
  const existing = [...months].reverse()

  // 始终挂载：label 点选（勿 hidden+程序化 click，国产壳常无响应）
  // 不设 accept：部分壳会筛空列表；由 isHtmlFile 过滤
  const fileInputs = (
    <>
      <input
        ref={pickRef}
        id="import-pick-files"
        type="file"
        multiple
        className="sr-only"
        tabIndex={-1}
        disabled={busy || selecting}
        onChange={(e) => void handlePickFiles(e.target.files)}
      />
      <input
        ref={appendInputRef}
        id="import-append-files"
        type="file"
        multiple
        className="sr-only"
        tabIndex={-1}
        disabled={busy}
        onChange={(e) => void handleAppendFiles(e.target.files)}
      />
      <input
        ref={folderRef}
        type="file"
        multiple
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => void handleFolderFiles(e.target.files)}
      />
    </>
  )

  if (inPreview) {
    return (
      <div className="import-page import-page--preview">
        {fileInputs}
        <AppBar title="预览" onBack={requestLeavePreview} />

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
              {f.sourceFileName && (
                <div className="preview-card__file muted">{f.sourceFileName}</div>
              )}
              <div className="preview-card__reason">{f.reason}</div>
            </div>
          ))}
          {error && <p className="error-banner">{error}</p>}
        </div>

        <div className="import-page__footer">
          {total > 0 && (
            <div className="import-page__sum">
              {successes.length} / {total}
            </div>
          )}
          <label
            htmlFor="import-append-files"
            className={`btn-ghost import-page__append${busy ? ' is-disabled' : ''}`}
            aria-disabled={busy}
            onClick={(e) => {
              if (busy) e.preventDefault()
            }}
          >
            {appending ? (
              <>
                <span className="spinner dark" aria-hidden />
                解析中
              </>
            ) : (
              '追加'
            )}
          </label>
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
      {fileInputs}
      <AppBar title="导入" />

      <label
        htmlFor="import-pick-files"
        className={`btn-primary import-page__pick${busy || selecting ? ' is-disabled' : ''}`}
        aria-disabled={busy || selecting}
        onClick={(e) => {
          if (busy || selecting) {
            e.preventDefault()
            return
          }
          setError(null)
        }}
      >
        {phase === 'parsing' ? (
          <>
            <span className="spinner" aria-hidden />
            解析中
          </>
        ) : (
          '选择文件'
        )}
      </label>
      {folderApi ? (
        <button
          type="button"
          className="btn-ghost import-page__pick"
          disabled={busy || selecting}
          onClick={() => void handlePickFolder(false)}
        >
          选择文件夹
        </button>
      ) : (
        <p className="import-page__hint tertiary">
          一次选一份也可，预览里可追加
        </p>
      )}

      {error && <p className="error-banner import-page__gap">{error}</p>}

      {existing.length > 0 && (
        <section className="import-page__existing">
          <div className="import-page__existing-head">
            <h2 className="block-title">已导入</h2>
            {selecting ? (
              <button
                type="button"
                className="import-page__text-btn"
                onClick={exitSelecting}
              >
                完成
              </button>
            ) : (
              <button
                type="button"
                className="import-page__text-btn"
                onClick={() => setSelecting(true)}
              >
                选择
              </button>
            )}
          </div>
          <ul>
            {existing.map((m) => {
              const checked = selected.has(m.yearMonth)
              return (
                <li key={m.yearMonth}>
                  {selecting ? (
                    <button
                      type="button"
                      className={`import-page__row${checked ? ' is-selected' : ''}`}
                      onClick={() => toggleSelect(m.yearMonth)}
                    >
                      <span className="import-page__check" aria-hidden>
                        {checked ? '✓' : ''}
                      </span>
                      <span className="import-page__row-main">
                        <span>{m.yearMonth}</span>
                        <strong>{formatYuan(m.fields['实发工资'] ?? 0)}</strong>
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="import-page__row"
                      onClick={() => navigate(`/month/${m.yearMonth}`)}
                    >
                      <span className="import-page__row-main">
                        <span>{m.yearMonth}</span>
                        <strong>{formatYuan(m.fields['实发工资'] ?? 0)}</strong>
                      </span>
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
          {selecting && (
            <button
              type="button"
              className="btn-danger import-page__delete"
              disabled={selected.size === 0 || deleting}
              onClick={() => void handleDeleteSelected()}
            >
              {deleting ? (
                <>
                  <span className="spinner" aria-hidden />
                  删除中
                </>
              ) : (
                `删除${selected.size > 0 ? ` ${selected.size}` : ''}`
              )}
            </button>
          )}
        </section>
      )}
    </div>
  )
}
