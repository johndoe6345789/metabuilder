'use client'

import { movieApi } from './movie-api'
import { MoviePlayer } from './MoviePlayer'
import { useBroadcast } from './use-broadcast'
import p from '../LiveTvSection.module.scss'
import s from './Movie.module.scss'

export interface MovieLivePanelProps {
  channelId: string
  channelName: string
  onBack: () => void
}

export function MovieLivePanel(props: MovieLivePanelProps) {
  const { channelId, channelName, onBack } = props
  const { now, error } = useBroadcast(
    () => movieApi.tune(channelId),
    channelId
  )

  return (
    <div className={p.player}>
      <div className={p.playerHeader}>
        <div className={p.playerTitleGroup}>
          <span className={p.playerLive}>
            <span className={p.playerLiveDot} />
            LIVE
          </span>
          <h2 className={p.playerTitle}>
            {now === null ? channelName : now.title}
          </h2>
        </div>
        <button className={p.backBtn} onClick={onBack}>
          ← Back to guide
        </button>
      </div>
      {error !== null && <p className={s.error}>{error}</p>}
      <div className={p.playerFrame}>
        {now !== null && (
          <MoviePlayer
            key={now.start_time}
            url={now.whep_url}
            title={now.title}
          />
        )}
      </div>
    </div>
  )
}
