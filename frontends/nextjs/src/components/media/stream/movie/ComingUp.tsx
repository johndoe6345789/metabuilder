'use client'

import type { EpgEntry } from '../useTvChannels'
import { airTime } from './air-time'
import s from './Movie.module.scss'

export interface ComingUpProps {
  entries: EpgEntry[]
  channelName?: string
  onRecord: (entry: EpgEntry) => void
}

/** The day's running order, each film with a record button. */
export function ComingUp(props: ComingUpProps) {
  const { entries, channelName, onRecord } = props
  const heading =
    channelName === undefined ? 'Coming up' : `Coming up on ${channelName}`
  return (
    <section className={s.card} aria-label={heading}>
      <h3>{heading}</h3>
      <ul className={s.list}>
        {entries.map(entry => (
          <li key={entry.program.id}>
            <time>{airTime(entry.start_time)}</time>
            <span className={s.name}>{entry.program.title}</span>
            <button
              className={s.button}
              aria-pressed={entry.recording === true}
              onClick={() => {
                onRecord(entry)
              }}
            >
              {entry.recording === true ? '● Recording set' : 'Record'}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
