/** 触发本机保存；OEM 壳上 download 可能被忽略，尽量给可用路径。 */
export async function downloadTextFile(
  filename: string,
  text: string,
  mime = 'application/json',
): Promise<'download' | 'share' | 'opened'> {
  const blob = new Blob([text], { type: mime })
  const file = new File([blob], filename, { type: mime })

  const nav = navigator as Navigator & {
    canShare?: (data: ShareData & { files?: File[] }) => boolean
    share?: (data: ShareData & { files?: File[] }) => Promise<void>
  }

  // 手机上「分享/存到文件」往往比 a.download 更稳
  if (typeof nav.canShare === 'function' && typeof nav.share === 'function') {
    try {
      if (nav.canShare({ files: [file] })) {
        await nav.share({ files: [file], title: filename })
        return 'share'
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err
      }
      // fall through
    }
  }

  const url = URL.createObjectURL(blob)
  try {
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.rel = 'noopener'
    a.style.display = 'none'
    document.body.appendChild(a)
    a.click()
    a.remove()
    return 'download'
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 2000)
  }
}
