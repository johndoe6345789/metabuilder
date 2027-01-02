'use client'

import type { Recording } from './movie-api'
import { airTime } from './air-time'
import s from './Movie.module.scss'

export interface RecordingsProps {
  recordings: Recording[]
  onPlay: (recording: Recording) => void
  onDelete: (id: string) => void
}

export function Recordings(props: RecordingsProps) {
  const { recordings, onPlay, onDelete } = props
  return (
    <section className={s.card} aria-label="Recordings">
      <h3>Recordings</h3>
      {recordings.length === 0 && (
        <p>Press Record on a film and it appears here.</p>
      )}
      <ul className={s.list}>
        {recordings.map(r => (
          <li key={r.id}>
            <time>{airTime(r.start_time)}</time>
            <span className={s.name}>{r.title}</span>
            <button
              className={s.button}
              disabled={r.status === 'scheduled'}
              onClick={() => {
                onPlay(r)
              }}
            >
              {r.status === 'scheduled' ? 'Not aired yet' : 'Play'}
            </button>
            <button
              className={s.button}
              aria-label={`Delete ${r.title}`}
              onClick={() => {
                onDelete(r.id)
              }}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
