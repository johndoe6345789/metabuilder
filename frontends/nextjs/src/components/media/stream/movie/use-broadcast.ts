'use client'

import { useEffect, useState } from 'react'
import type { Broadcast } from './movie-api'

const HEARTBEAT_MS = 5000

/**
 * Asks for a broadcast, and keeps asking while mounted: the server only
 * encodes while someone does, and the answer says when the film changes.
 */
export function useBroadcast(ask: () => Promise<Broadcast>, key: string) {
  const [now, setNow] = useState<Broadcast | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const beat = () => {
      ask().then(
        broadcast => {
          if (!active) return
          setNow(broadcast)
          setError(null)
        },
        (cause: unknown) => {
          if (active) setError(cause instanceof Error ? cause.message : 'Off air')
        }
      )
    }
    beat()
    const timer = setInterval(beat, HEARTBEAT_MS)
    return () => {
      active = false
      clearInterval(timer)
    }
    // `ask` is a new closure every render; `key` says when it really changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return { now, error }
}
