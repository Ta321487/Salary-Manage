import type { CauseItem, PayslipMonth } from './types'
import { isQuantityHeader } from './fieldKind'

/** 环比主因跳过汇总项与非金额列。 */
function skipCauseLabel(key: string): boolean {
  return key === '实发工资' || key === '应发工资' || isQuantityHeader(key)
}

export function compositionRows(
  fields: Record<string, number>,
  options?: { includeZero?: boolean },
): Array<{ label: string; fen: number }> {
  const includeZero = options?.includeZero ?? false
  return Object.entries(fields)
    .filter(([, fen]) => includeZero || fen !== 0)
    .map(([label, fen]) => ({ label, fen }))
}

function fieldDeltas(current: PayslipMonth, previous: PayslipMonth): CauseItem[] {
  const keys = new Set([
    ...Object.keys(current.fields),
    ...Object.keys(previous.fields),
  ])
  const items: CauseItem[] = []
  for (const key of keys) {
    if (skipCauseLabel(key)) continue
    const delta = (current.fields[key] ?? 0) - (previous.fields[key] ?? 0)
    if (delta === 0) continue
    items.push({ label: key, deltaFen: delta })
  }
  return items
}

/**
 * Top N attribution items. Night-shift from remark can be named when it
 * contributes among the largest absolute deltas (or replaces 其它奖金补助 slice).
 */
export function topCauses(
  current: PayslipMonth,
  previous: PayslipMonth,
  limit = 2,
): CauseItem[] {
  const deltas = fieldDeltas(current, previous)
  deltas.sort((a, b) => Math.abs(b.deltaFen) - Math.abs(a.deltaFen))

  const nightCur = current.nightShiftFen ?? 0
  const nightPrev = previous.nightShiftFen ?? 0
  const nightDelta = nightCur - nightPrev

  const result: CauseItem[] = []
  const used = new Set<string>()

  const considerNight =
    nightDelta !== 0 &&
    (current.nightShiftFen != null || previous.nightShiftFen != null)

  if (considerNight) {
    const nightAbs = Math.abs(nightDelta)
    const secondAbs = deltas[1] ? Math.abs(deltas[1].deltaFen) : 0
    const firstAbs = deltas[0] ? Math.abs(deltas[0].deltaFen) : 0
    // Name 夜班补助 if it ranks in top-2 by |Δ|
    if (nightAbs >= secondAbs || nightAbs >= firstAbs || deltas.length === 0) {
      result.push({ label: '夜班补助', deltaFen: nightDelta })
      used.add('夜班补助')
      // Avoid double-counting the same money under 其它奖金补助 when night drove it
      used.add('其它奖金补助')
    }
  }

  for (const item of deltas) {
    if (result.length >= limit) break
    if (used.has(item.label)) continue
    result.push(item)
    used.add(item.label)
  }

  return result.slice(0, limit)
}
