'use client'

import { useCallback, useEffect, useState } from 'react'
import type { EpgEntry } from '../useTvChannels'
import { movieApi, type Recording } from './movie-api'

const POLL_MS = 15000

/** The recordings, and the guide's record toggle. */
export function useRecordings(refreshGuide: () => Promise<void>) {
  const [recordings, setRecordings] = useState<Recording[]>([])

  const load = useCallback(() => {
    movieApi.recordings().then(
      data => {
        setRecordings(data.recordings ?? [])
      },
      () => {
        setRecordings([])
      }
    )
  }, [])

  useEffect(() => {
    load()
    const timer = setInterval(load, POLL_MS)
    return () => {
      clearInterval(timer)
    }
  }, [load])

  const after = async (change: Promise<unknown>) => {
    await change.catch(() => undefined)
    load()
    await refreshGuide()
  }

  /** Programme "<channel>:<start>" is recording "<channel>-<start>". */
  const toggle = (entry: EpgEntry) =>
    after(
      entry.recording === true
        ? movieApi.forget(entry.program.id.replace(':', '-'))
        : movieApi.record(entry.program.id)
    )

  const remove = (id: string) => after(movieApi.forget(id))

  return { recordings, toggle, remove }
}
