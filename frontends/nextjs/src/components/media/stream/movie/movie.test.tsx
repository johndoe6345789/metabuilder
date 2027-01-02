import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'

import { EpgGrid } from '../EpgGrid'
import { ComingUp } from './ComingUp'
import { Recordings } from './Recordings'
import { skipTo } from './skip-to'

const at = (minutes: number) =>
  new Date(Date.now() + minutes * 60000).toISOString()

const entry = (title: string, from: number, recording = false) => ({
  channel_id: 'scary-movies',
  channel_name: 'Scary Movie Channel',
  start_time: at(from),
  end_time: at(from + 30),
  recording,
  program: { id: `scary-movies:${title}`, title } as never,
})

const channel = {
  id: 'scary-movies',
  name: 'Scary Movie Channel',
  channel_number: 13,
  kind: 'movie' as const,
  is_live: true,
  viewers: 0,
  hls_url: '',
  dash_url: '',
  epgEntries: [entry('On air', -10), entry('Later', 20)],
}

afterEach(cleanup)

describe('movie channel', () => {
  it('watches the film on air and records a later one', () => {
    const onWatch = vi.fn()
    const onRecord = vi.fn()
    render(
      <EpgGrid
        channels={[channel]}
        busyId={null}
        onWatch={onWatch}
        onRecord={onRecord}
      />
    )
    fireEvent.click(screen.getByTitle('On air'))
    fireEvent.click(screen.getByTitle('Record: Later'))
    expect(onWatch).toHaveBeenCalledTimes(1)
    expect(onRecord).toHaveBeenCalledWith(channel.epgEntries[1])
  })

  it('shows which films are set to record', () => {
    render(
      <ComingUp
        entries={[entry('A', 0, true), entry('B', 30)]}
        onRecord={vi.fn()}
      />
    )
    expect(screen.getByText('● Recording set')).toBeTruthy()
    expect(screen.getByText('Record')).toBeTruthy()
  })

  it('cannot play a recording before it airs', () => {
    render(
      <Recordings
        recordings={[
          {
            id: '1',
            title: 'A',
            start_time: at(60),
            duration_seconds: 60,
            status: 'scheduled',
          },
        ]}
        onPlay={vi.fn()}
        onDelete={vi.fn()}
      />
    )
    const button = screen.getByText('Not aired yet') as HTMLButtonElement
    expect(button.disabled).toBe(true)
  })

  it('keeps a skip inside the film', () => {
    expect(skipTo(0, 30, -300, 5000)).toBe(0)
    expect(skipTo(600, 60, 300, 5000)).toBe(960)
    expect(skipTo(4900, 0, 300, 5000)).toBe(4990)
  })
})
