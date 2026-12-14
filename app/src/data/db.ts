import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { PayslipMonth, Prefs } from '../domain/types'

interface SalaryInsightDB extends DBSchema {
  months: {
    key: string
    value: PayslipMonth
  }
  meta: {
    key: string
    value: Prefs
  }
}

const DB_NAME = 'salary-insight'
const DB_VERSION = 1

let dbPromise: Promise<IDBPDatabase<SalaryInsightDB>> | null = null

export function getDb(): Promise<IDBPDatabase<SalaryInsightDB>> {
  if (!dbPromise) {
    dbPromise = openDB<SalaryInsightDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('months')) {
          db.createObjectStore('months', { keyPath: 'yearMonth' })
        }
        if (!db.objectStoreNames.contains('meta')) {
          db.createObjectStore('meta')
        }
      },
    })
  }
  return dbPromise
}

export async function listMonths(): Promise<PayslipMonth[]> {
  const db = await getDb()
  const all = await db.getAll('months')
  return all.sort((a, b) => a.yearMonth.localeCompare(b.yearMonth))
}

export async function getMonth(yearMonth: string): Promise<PayslipMonth | undefined> {
  const db = await getDb()
  return db.get('months', yearMonth)
}

export async function putMonth(month: PayslipMonth): Promise<void> {
  const db = await getDb()
  await db.put('months', month)
}

export async function putMonths(months: PayslipMonth[]): Promise<void> {
  const db = await getDb()
  const tx = db.transaction('months', 'readwrite')
  await Promise.all(months.map((m) => tx.store.put(m)))
  await tx.done
}

export async function deleteMonths(yearMonths: string[]): Promise<void> {
  if (yearMonths.length === 0) return
  const db = await getDb()
  const tx = db.transaction('months', 'readwrite')
  await Promise.all(yearMonths.map((ym) => tx.store.delete(ym)))
  await tx.done
}

export async function clearMonths(): Promise<void> {
  const db = await getDb()
  await db.clear('months')
}

export async function getPrefs(): Promise<Prefs> {
  const db = await getDb()
  return (await db.get('meta', 'prefs')) ?? { compareMode: 'all' }
}

export async function setPrefs(prefs: Prefs): Promise<void> {
  const db = await getDb()
  await db.put('meta', prefs, 'prefs')
}

/** Test helper: reset module-level db promise (fake-indexeddb / isolation). */
export function resetDbPromise(): void {
  dbPromise = null
}
