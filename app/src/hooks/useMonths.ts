import { useCallback, useEffect, useState } from 'react'
import { listMonths } from '../data/db'
import type { PayslipMonth } from '../domain/types'

type Status = 'loading' | 'ready' | 'error'

export function useMonths(reloadKey = 0) {
  const [months, setMonths] = useState<PayslipMonth[]>([])
  const [status, setStatus] = useState<Status>('loading')

  const reload = useCallback(async () => {
    setStatus('loading')
    try {
      const data = await listMonths()
      setMonths(data)
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    void reload()
  }, [reload, reloadKey])

  return { months, status, reload }
}
