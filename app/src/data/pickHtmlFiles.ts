export function isHtmlFile(file: File): boolean {
  const name = file.name.toLowerCase()
  return (
    name.endsWith('.html') ||
    name.endsWith('.htm') ||
    file.type === 'text/html'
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
