'use client'

import { useState } from 'react'
import { movieApi, type Recording } from './movie-api'
import { MoviePlayer } from './MoviePlayer'
import { skipTo } from './skip-to'
import { useBroadcast } from './use-broadcast'
import p from '../LiveTvSection.module.scss'
import s from './Movie.module.scss'

export interface RecordingPanelProps {
  recording: Recording
  onBack: () => void
}

export function RecordingPanel({ recording, onBack }: RecordingPanelProps) {
  const [from, setFrom] = useState(() => ({ offset: 0, at: Date.now() }))
  const { now, error } = useBroadcast(
    () => movieApi.play(recording.id, from.offset),
    `${recording.id}@${from.offset.toString()}`
  )

  const skip = (by: number) => {
    const elapsed = (Date.now() - from.at) / 1000
    const offset = skipTo(
      from.offset,
      elapsed,
      by,
      recording.duration_seconds
    )
    setFrom({ offset, at: Date.now() })
  }

  return (
    <div className={p.player}>
      <div className={p.playerHeader}>
        <h2 className={p.playerTitle}>{recording.title}</h2>
        <button className={p.backBtn} onClick={onBack}>
          ← Back to guide
        </button>
      </div>
      {error !== null && <p className={s.error}>{error}</p>}
      <div className={p.playerFrame}>
        {now !== null && (
          <MoviePlayer
            key={now.whep_url}
            url={now.whep_url}
            title={recording.title}
          />
        )}
      </div>
      <div className={s.actions}>
        <button
          className={p.backBtn}
          onClick={() => {
            setFrom({ offset: 0, at: Date.now() })
          }}
        >
          Start over
        </button>
        <button
          className={p.backBtn}
          onClick={() => {
            skip(-300)
          }}
        >
          Back 5 min
        </button>
        <button
          className={p.backBtn}
          onClick={() => {
            skip(300)
          }}
        >
          Forward 5 min
        </button>
      </div>
    </div>
  )
}
