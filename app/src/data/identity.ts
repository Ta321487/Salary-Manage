/** Identity headers that must never enter fields / preview / archive. */
const IDENTITY_HEADERS = [
  '员工身份证号',
  '姓名',
  'E-HR编号',
  'E－HR编号',
  '内部工号',
  '工号',
]

export function normalizeHeader(raw: string): string {
  return raw.replace(/\s+/g, '').trim()
}

export function isIdentityHeader(header: string): boolean {
  const n = normalizeHeader(header)
  return IDENTITY_HEADERS.some((h) => normalizeHeader(h) === n)
}

export function isSkippedDateHeader(header: string): boolean {
  const n = normalizeHeader(header)
  return n === '转正日期' || n === '调节日期'
}

export function isRemarkHeader(header: string): boolean {
  return normalizeHeader(header) === '备注'
}

export function stripIdentityKeys(
  fields: Record<string, number>,
): Record<string, number> {
  const out: Record<string, number> = {}
  for (const [k, v] of Object.entries(fields)) {
    if (!isIdentityHeader(k)) out[k] = v
  }
  return out
}
