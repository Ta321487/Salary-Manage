import { isQuantityHeader } from './fieldKind'
import { GROSS_FIELD, NET_FIELD, type PayslipMonth } from './types'

export type StructureReason =
  | 'night_shift'
  | 'deduction_form'
  | 'field_set'

export type StructureVerdict = {
  changed: boolean
  reasons: StructureReason[]
}

const SOCIAL_KEYS = ['个人社保', '个人公积金'] as const

function positive(fen: number | null | undefined): boolean {
  return typeof fen === 'number' && fen > 0
}

function hasAnyPositive(
  fields: Record<string, number>,
  keys: readonly string[],
): boolean {
  return keys.some((k) => positive(fields[k]))
}

/** 夜班：有 ↔ 无（含 null / 0）。 */
export function nightShiftStructureChanged(
  current: PayslipMonth,
  previous: PayslipMonth,
): boolean {
  const cur = positive(current.nightShiftFen)
  const prev = positive(previous.nightShiftFen)
  return cur !== prev
}

/**
 * 扣款形态：社保/公积金「有无」翻转。
 * （个税几乎每月都有，单靠个税翻转噪声大。）
 */
export function deductionFormChanged(
  current: PayslipMonth,
  previous: PayslipMonth,
): boolean {
  const curSocial = hasAnyPositive(current.fields, SOCIAL_KEYS)
  const prevSocial = hasAnyPositive(previous.fields, SOCIAL_KEYS)
  return curSocial !== prevSocial
}

function nonzeroMoneyKeys(month: PayslipMonth): Set<string> {
  const out = new Set<string>()
  for (const [key, fen] of Object.entries(month.fields)) {
    if (fen === 0) continue
    if (key === NET_FIELD || key === GROSS_FIELD) continue
    if (isQuantityHeader(key)) continue
    out.add(key)
  }
  return out
}

/**
 * 常驻非 0 金额列集合换套：Jaccard &lt; 0.55 且对称差 ≥ 3。
 */
export function fieldSetChanged(
  current: PayslipMonth,
  previous: PayslipMonth,
): boolean {
  const a = nonzeroMoneyKeys(previous)
  const b = nonzeroMoneyKeys(current)
  if (a.size === 0 && b.size === 0) return false
  let inter = 0
  for (const k of a) if (b.has(k)) inter++
  const union = a.size + b.size - inter
  if (union === 0) return false
  const jaccard = inter / union
  const symmetric = a.size + b.size - 2 * inter
  return jaccard < 0.55 && symmetric >= 3
}

/** 相邻月结构是否变化（二期 US-S1）。 */
export function detectStructureChange(
  current: PayslipMonth,
  previous: PayslipMonth,
): StructureVerdict {
  const reasons: StructureReason[] = []
  if (nightShiftStructureChanged(current, previous)) reasons.push('night_shift')
  if (deductionFormChanged(current, previous)) reasons.push('deduction_form')
  if (fieldSetChanged(current, previous)) reasons.push('field_set')
  return { changed: reasons.length > 0, reasons }
}
