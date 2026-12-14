export function isHtmlFile(file: File): boolean {
  const name = file.name.toLowerCase()
  return (
    name.endsWith('.html') ||
    name.endsWith('.htm') ||
    file.type === 'text/html' ||
    file.type === 'text/htm' ||
    // 部分国产浏览器 type 为空，只认扩展名
    (file.type === '' && /\.html?$/i.test(file.name))
  )
}

export function filesFromList(fileList: FileList | null): File[] {
  if (!fileList || fileList.length === 0) return []
  return Array.from(fileList).filter(isHtmlFile)
}

type DirHandle = {
  values: () => AsyncIterableIterator<
    | { kind: 'file'; getFile: () => Promise<File> }
    | { kind: 'directory'; values: DirHandle['values'] }
    | { kind: string }
  >
}

async function collectHtmlFromDir(dir: DirHandle): Promise<File[]> {
  const out: File[] = []
  for await (const entry of dir.values()) {
    if (entry.kind === 'file' && 'getFile' in entry) {
      const file = await entry.getFile()
      if (isHtmlFile(file)) out.push(file)
    } else if (entry.kind === 'directory' && 'values' in entry) {
      out.push(...(await collectHtmlFromDir(entry as DirHandle)))
    }
  }
  return out
}

export function canShowDirectoryPicker(): boolean {
  return typeof window !== 'undefined' && 'showDirectoryPicker' in window
}

/** 已知文件夹选择不可靠 / 假支持的 UA（Android 国产壳为主） */
export function isUnreliableFolderUa(ua: string): boolean {
  return /MiuiBrowser|XiaoMi\/|MQQBrowser|UCBrowser|HuaweiBrowser|HUAWEI|VivoBrowser|HeyTap|OppoBrowser|SamsungBrowser|QihooBrowser|SogouMobileBrowser|Baidu|NewsArticle|MicroMessenger|QQ\//i.test(
    ua,
  )
}

/**
 * 是否展示「选择文件夹」。
 * - 有 showDirectoryPicker：可展示（失败时再降级文案）
 * - Android 无该 API：不展示（含小米等假 webkitdirectory）
 * - 桌面：webkitdirectory 可用
 */
export function supportsFolderPickUi(
  ua: string = typeof navigator !== 'undefined' ? navigator.userAgent : '',
): boolean {
  if (typeof window === 'undefined') return false
  if (canShowDirectoryPicker()) {
    // 部分壳浏览器也挂了 API 名但不工作 → 仍展示，点击失败有短错误
    // 小米等若同时带 MiuiBrowser，宁可隐藏，避免「点了没反应」
    if (isUnreliableFolderUa(ua)) return false
    return true
  }
  if (/Android/i.test(ua)) return false
  if (typeof document === 'undefined') return false
  const input = document.createElement('input')
  input.type = 'file'
  return 'webkitdirectory' in input
}

/**
 * Prefer File System Access directory picker (Chrome Android 132+ / desktop).
 * Returns null if user cancels; throws on other failures.
 */
export async function pickHtmlViaDirectoryPicker(): Promise<File[] | null> {
  if (!canShowDirectoryPicker()) {
    throw new Error('unsupported')
  }
  const showDirectoryPicker = (
    window as unknown as {
      showDirectoryPicker: (opts?: { mode?: string }) => Promise<DirHandle>
    }
  ).showDirectoryPicker
  try {
    const handle = await showDirectoryPicker({ mode: 'read' })
    return collectHtmlFromDir(handle)
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') return null
    throw err
  }
}
