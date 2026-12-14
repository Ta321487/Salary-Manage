import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AppBar } from '../components/AppBar'
import { useAppFeedback } from '../context/AppFeedback'
import {
  archiveDownloadName,
  archiveMonthsToPayslips,
  buildArchive,
  parseArchiveJson,
  serializeArchive,
} from '../data/archive'
import { downloadTextFile } from '../data/downloadFile'
import { listMonths, putMonths } from '../data/db'
import { useMonths } from '../hooks/useMonths'
import './SettingsPage.css'

type ImportPhase = 'idle' | 'preview' | 'invalid' | 'importing'

export function SettingsPage() {
  const { dataVersion, bumpData, showToast } = useAppFeedback()
  const { months, status } = useMonths(dataVersion)
  const navigate = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)

  const [exporting, setExporting] = useState(false)
  const [importPhase, setImportPhase] = useState<ImportPhase>('idle')
  const [previewCount, setPreviewCount] = useState(0)
  const [pendingJson, setPendingJson] = useState<string | null>(null)
  const [importError, setImportError] = useState<string | null>(null)

  const hasData = months.length > 0
  const exportDisabled = !hasData || status === 'loading' || exporting

  async function handleExport() {
    if (exportDisabled) return
    setExporting(true)
    try {
      const all = await listMonths()
      const archive = buildArchive(all)
      const text = serializeArchive(archive)
      const mode = await downloadTextFile(
        archiveDownloadName(),
        text,
        'application/json',
      )
      showToast({
        kind: 'success',
        message: mode === 'share' ? '已分享' : '已导出',
      })
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return
      showToast({ kind: 'error', message: '导出失败' })
    } finally {
      setExporting(false)
    }
  }

  async function handleArchiveFile(fileList: FileList | null) {
    if (!fileList?.[0]) return
    setImportError(null)
    try {
      const text = await fileList[0].text()
      const parsed = parseArchiveJson(text)
      if (!parsed.ok) {
        setImportPhase('invalid')
        setImportError(parsed.reason)
        setPendingJson(null)
        return
      }
      setPendingJson(text)
      setPreviewCount(parsed.archive.months.length)
      setImportPhase('preview')
    } catch {
      setImportPhase('invalid')
      setImportError('无法识别')
      setPendingJson(null)
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  async function confirmImport() {
    if (!pendingJson) return
    const parsed = parseArchiveJson(pendingJson)
    if (!parsed.ok) {
      setImportPhase('invalid')
      setImportError(parsed.reason)
      return
    }
    setImportPhase('importing')
    try {
      const payslips = archiveMonthsToPayslips(parsed.archive)
      await putMonths(payslips)
      showToast({ kind: 'success', message: '已恢复' })
      bumpData()
      setImportPhase('idle')
      setPendingJson(null)
      navigate('/')
    } catch {
      setImportPhase('invalid')
      setImportError('写入失败')
    }
  }

  return (
    <div className="settings">
      <AppBar title="设置" />

      <section className="settings__block">
        <h2 className="block-title">归档</h2>
        <button
          type="button"
          className="btn-primary settings__btn"
          disabled={exportDisabled}
          onClick={() => void handleExport()}
        >
          {exporting ? (
            <>
              <span className="spinner" aria-hidden />
              导出中
            </>
          ) : (
            '导出归档'
          )}
        </button>

        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json,text/plain,*/*"
          hidden
          onChange={(e) => void handleArchiveFile(e.target.files)}
        />
        <button
          type="button"
          className="btn-ghost settings__btn"
          disabled={importPhase === 'importing'}
          onClick={() => fileRef.current?.click()}
        >
          导入归档
        </button>

        {importPhase === 'invalid' && importError && (
          <p className="error-banner">{importError}</p>
        )}

        {(importPhase === 'preview' || importPhase === 'importing') && (
          <div className="settings__preview">
            <p className="muted">将恢复 {previewCount} 个月份（同月覆盖）</p>
            <button
              type="button"
              className="btn-primary settings__btn"
              disabled={importPhase === 'importing'}
              onClick={() => void confirmImport()}
            >
              {importPhase === 'importing' ? (
                <>
                  <span className="spinner" aria-hidden />
                  导入中
                </>
              ) : (
                '确认恢复'
              )}
            </button>
          </div>
        )}
      </section>

      <section className="settings__block">
        <h2 className="block-title">对比模式</h2>
        <p className="tertiary settings__disabled-note">全历史（一期）</p>
        <button type="button" className="btn-ghost settings__btn" disabled>
          仅当前项目
        </button>
      </section>
    </div>
  )
}
