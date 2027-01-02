'use client'

import type { ScheduledChannel } from '../useTvChannels'
import { ComingUp, type ComingUpProps } from './ComingUp'
import { FilmSources } from './FilmSources'
import { Recordings, type RecordingsProps } from './Recordings'

export type MovieExtrasProps = RecordingsProps & {
  channels: ScheduledChannel[]
  onRecord: ComingUpProps['onRecord']
}

/** What sits below the guide for the movie channels. */
export function MovieExtras(props: MovieExtrasProps) {
  return (
    <>
      {props.channels.map(channel => (
        <div key={channel.id}>
          <ComingUp
            channelName={channel.name}
            entries={channel.epgEntries}
            onRecord={props.onRecord}
          />
          <FilmSources channelId={channel.id} />
        </div>
      ))}
      <Recordings
        recordings={props.recordings}
        onPlay={props.onPlay}
        onDelete={props.onDelete}
      />
    </>
  )
}
