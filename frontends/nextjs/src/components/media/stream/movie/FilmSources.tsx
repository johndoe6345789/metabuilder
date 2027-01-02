'use client'

import { useEffect, useState } from 'react'
import { movieApi, type Library } from './movie-api'
import s from './Movie.module.scss'

/** Which store the films come from, and which folders are on the channel. */
export function FilmSources({ channelId }: { channelId: string }) {
  const [library, setLibrary] = useState<Library | null>(null)

  const load = () => {
    movieApi.library(channelId).then(setLibrary, () => {
      setLibrary(null)
    })
  }
  const change = (body: object) => {
    movieApi.setLibrary(channelId, body).then(setLibrary, load)
  }

  // `load` is new each render; the channel is what it depends on.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, [channelId])
  if (library === null) return null

  return (
    <details className={s.card} onToggle={load}>
      <summary>Films on this channel</summary>
      <label className={s.row}>
        Read from
        <select
          value={library.source}
          onChange={event => {
            change({ source: event.target.value })
          }}
        >
          <option value="disk">Disk</option>
          <option value="s3">S3 storage</option>
        </select>
      </label>
      {library.folders.length === 0 && (
        <p>No finished films found here yet.</p>
      )}
      {library.folders.map(folder => (
        <label key={folder.name} className={s.row}>
          <input
            type="checkbox"
            checked={folder.included}
            onChange={event => {
              change({
                folder: folder.name,
                included: event.target.checked,
              })
            }}
          />
          {folder.name} ({folder.films})
        </label>
      ))}
    </details>
  )
}
