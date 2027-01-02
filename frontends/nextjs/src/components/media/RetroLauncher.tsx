'use client'

import { useState } from 'react'
import type { RetroSystem } from '@/hooks/useRetroSession'
import { useRetroSession } from '@/hooks/useRetroSession'
import { useKeyboardInput } from './retro-launcher/use-keyboard-input'
import { useGamepad } from './retro-launcher/use-gamepad'
import { LaunchForm } from './retro-launcher/LaunchForm'
import { useRomSearch } from './retro-launcher/use-rom-search'
import { SessionView } from './retro-launcher/SessionView'
import s from './RetroLauncher.module.scss'

export function RetroLauncher() {
  const [system, setSystem] = useState<RetroSystem | null>(null)
  const [query, setQuery] = useState('')
  const [romPath, setRomPath] = useState('')
  const roms = useRomSearch(system, query)
  const { session, loading, error, start, stop, sendInput } = useRetroSession()

  useKeyboardInput(session !== null, sendInput)
  const padName = useGamepad(
    session !== null,
    session?.system ?? system,
    sendInput
  )

  const handleLaunch = async () => {
    if (system === null || romPath === '') return
    await start(system, romPath)
  }

  return (
    <div className={s.root}>
      {session === null ? (
        <LaunchForm
          system={system}
          onSystemChange={next => {
            setSystem(next)
            setRomPath('')
          }}
          query={query}
          onQueryChange={setQuery}
          roms={roms}
          romPath={romPath}
          onRomChange={setRomPath}
          padName={padName}
          loading={loading}
          error={error}
          onLaunch={() => {
            void handleLaunch()
          }}
        />
      ) : (
        <SessionView
          session={session}
          padName={padName}
          onPress={(button, pressed) => {
            void sendInput(button, pressed)
          }}
          onStop={() => {
            void stop()
          }}
        />
      )}
    </div>
  )
}
