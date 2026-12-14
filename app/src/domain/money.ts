/** Yuan (float) → fen (integer), round half away from zero via Math.round. */
export function yuanToFen(yuan: number): number {
  return Math.round(yuan * 100)
}

export function fenToYuan(fen: number): number {
  return fen / 100
}

/** Display as ¥#,##0.00 */
export function formatYuan(fen: number): string {
  const yuan = fenToYuan(fen)
  const abs = Math.abs(yuan)
  const formatted = abs.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  const sign = yuan < 0 ? '-' : ''
  return `${sign}¥${formatted}`
}

export function formatDeltaYuan(deltaFen: number): string {
  const abs = formatYuan(Math.abs(deltaFen))
  if (deltaFen > 0) return `+${abs}`
  if (deltaFen < 0) return `-${abs.replace('¥', '¥')}`
  return abs
}

/** Signed delta without forcing + for positive (UI often adds 多了/少了). */
export function formatAbsYuan(fen: number): string {
  return formatYuan(Math.abs(fen))
}
