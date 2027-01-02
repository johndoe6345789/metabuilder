'use client'

import { useEffect, useState } from 'react'
import type { RetroSystem } from '@/hooks/useRetroSession'

const MEDIA_API =
  process.env.NEXT_PUBLIC_MEDIA_API_URL ?? 'http://localhost:8090'

export interface Rom {
  name: string
  path: string
}

/** Games in the server's library for a system, filtered by name. */
export function useRomSearch(system: RetroSystem | null, query: string) {
  const [roms, setRoms] = useState<Rom[]>([])

  useEffect(() => {
    if (system === null) {
      setRoms([])
      return
    }
    const abort = new AbortController()
    const params = new URLSearchParams({ system, q: query })
    fetch(`${MEDIA_API}/api/retro/roms?${params.toString()}`, {
      signal: abort.signal,
    })
      .then(async res =>
        res.ok ? ((await res.json()) as { roms: Rom[] }) : null
      )
      .then(body => {
        setRoms(body?.roms ?? [])
      })
      .catch(() => {
        if (!abort.signal.aborted) setRoms([])
      })
    return () => {
      abort.abort()
    }
  }, [system, query])

  return roms
}
