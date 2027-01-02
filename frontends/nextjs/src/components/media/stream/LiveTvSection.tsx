'use client'

import { useState } from 'react'
import { useLiveTv } from './live-tv/use-live-tv'
import { NowWatchingPanel } from './live-tv/NowWatchingPanel'
import { EmptyChannelsNotice } from './live-tv/EmptyChannelsNotice'
import { EpgGrid } from './EpgGrid'
import { MovieLivePanel } from './movie/MovieLivePanel'
import { RecordingPanel } from './movie/RecordingPanel'
import { MovieExtras } from './movie/MovieExtras'
import type { Recording } from './movie/movie-api'
import { useRecordings } from './movie/use-recordings'
import s from './LiveTvSection.module.scss'

interface Props {
  // Set by the hero's "Watch now" button to jump straight into a channel
  // without the user having to find it in the guide first. `nonce` changes
  // on every click so the same channel can be re-triggered.
  externalWatchTrigger?: { channelId: string; nonce: number } | null
}

export function LiveTvSection({ externalWatchTrigger }: Props) {
  const {
    channels,
    loading,
    error,
    refresh,
    nowWatching,
    busyId,
    handleWatch,
    handleStopWatching,
  } = useLiveTv(externalWatchTrigger)
  const { recordings, toggle, remove } = useRecordings(refresh)
  const [playing, setPlaying] = useState<Recording | null>(null)

  if (loading) return <div className={s.status}>Loading channels…</div>
  if (error !== null) return <div className={s.statusError}>{error}</div>

  const stop = () => {
    void handleStopWatching()
  }

  if (playing !== null) {
    return (
      <RecordingPanel
        recording={playing}
        onBack={() => {
          setPlaying(null)
        }}
      />
    )
  }

  if (nowWatching !== null) {
    return nowWatching.movie ? (
      <MovieLivePanel
        channelId={nowWatching.id}
        channelName={nowWatching.title}
        onBack={stop}
      />
    ) : (
      <NowWatchingPanel
        title={nowWatching.title}
        url={nowWatching.url}
        onBack={stop}
      />
    )
  }

  if (channels.length === 0) return <EmptyChannelsNotice />
  const movies = channels.filter(c => c.kind === 'movie')

  return (
    <>
      <EpgGrid
        channels={channels}
        busyId={busyId}
        onWatch={(id, title) => {
          void handleWatch(id, title)
        }}
        onRecord={entry => {
          void toggle(entry)
        }}
      />
      {movies.length > 0 && (
        <MovieExtras
          channels={movies}
          recordings={recordings}
          onRecord={entry => {
            void toggle(entry)
          }}
          onPlay={setPlaying}
          onDelete={id => {
            void remove(id)
          }}
        />
      )}
    </>
  )
}
