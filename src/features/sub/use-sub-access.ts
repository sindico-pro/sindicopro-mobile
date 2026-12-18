import { useEffect, useState } from 'react'

import { getSubAccess, type SubAccessStatus } from '@/features/sub/api/sub-client'

let cachedAccess: { value: SubAccessStatus; fetchedAt: number } | null = null
const CACHE_TTL_MS = 60_000

export function useSubAccess(enabled: boolean) {
  const [data, setData] = useState<SubAccessStatus | null>(() => {
    if (
      enabled &&
      cachedAccess &&
      Date.now() - cachedAccess.fetchedAt < CACHE_TTL_MS
    ) {
      return cachedAccess.value
    }
    return null
  })

  useEffect(() => {
    if (!enabled) {
      setData(null)
      return
    }
    if (cachedAccess && Date.now() - cachedAccess.fetchedAt < CACHE_TTL_MS) {
      setData(cachedAccess.value)
      return
    }

    let cancelled = false
    getSubAccess()
      .then((res) => {
        cachedAccess = { value: res, fetchedAt: Date.now() }
        if (!cancelled) setData(res)
      })
      .catch(() => {
        if (!cancelled) setData(null)
      })

    return () => {
      cancelled = true
    }
  }, [enabled])

  return { data }
}
