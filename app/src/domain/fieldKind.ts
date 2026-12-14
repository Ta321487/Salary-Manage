import { fenToYuan, formatYuan } from './money'

function compactHeader(header: string): string {
  return header.replace(/\s+/g, '').trim()
}

/** 天数 / 系数 / 占比：与金额一样 ×100 存整数，展示不得带 ¥。 */
export function isQuantityHeader(header: string): boolean {
  const n = compactHeader(header)
  return /天数$/.test(n) || /系数$/.test(n) || /占比$/.test(n)
}

function formatPlainNumber(value: number): string {
  if (Number.isInteger(value)) return String(value)
  return value.toLocaleString('zh-CN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  })
}

/** `scaled` 为库内整数（原值 ×100）。 */
export function formatFieldValue(header: string, scaled: number): string {
  if (!isQuantityHeader(header)) return formatYuan(scaled)
  const value = fenToYuan(scaled)
  const text = formatPlainNumber(value)
  const n = compactHeader(header)
  if (/天数$/.test(n)) return `${text}天`
  if (/占比$/.test(n)) return text
  return text
}
