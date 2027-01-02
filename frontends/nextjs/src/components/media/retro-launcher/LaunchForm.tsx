'use client'

import type { RetroSystem } from '@/hooks/useRetroSession'
import { SystemPicker } from '../SystemPicker'
import type { Rom } from './use-rom-search'
import { ControlsGuide } from './ControlsGuide'
import { BoxArt } from './BoxArt'
import s from '../RetroLauncher.module.scss'

export interface LaunchFormProps {
  system: RetroSystem | null
  onSystemChange: (system: RetroSystem | null) => void
  query: string
  onQueryChange: (query: string) => void
  roms: Rom[]
  romPath: string
  onRomChange: (path: string) => void
  loading: boolean
  error: string | null
  onLaunch: () => void
  padName?: string | null
}

export function LaunchForm(props: LaunchFormProps) {
  const { system, query, roms, romPath, loading, error, onLaunch } = props
  const disabled = system === null || romPath === '' || loading

  return (
    <>
      <p className={s.label}>Select system</p>
      <SystemPicker value={system} onChange={props.onSystemChange} />

      <label className={s.romLabel}>
        Search games
        <input
          className={s.romInput}
          type="search"
          placeholder="Type part of a game's name"
          value={query}
          onChange={e => {
            props.onQueryChange(e.target.value)
          }}
        />
      </label>

      <select
        className={s.romList}
        aria-label="Game"
        size={8}
        value={romPath}
        onChange={e => {
          props.onRomChange(e.target.value)
        }}
      >
        {roms.map(rom => (
          <option key={rom.path} value={rom.path}>
            {rom.name}
          </option>
        ))}
      </select>

      {romPath !== '' && <BoxArt key={romPath} romPath={romPath} />}

      {error !== null && <p className={s.error}>{error}</p>}

      <button className={s.launch} disabled={disabled} onClick={onLaunch}>
        {loading ? 'Launching…' : `Launch ${system?.toUpperCase() ?? ''} game`}
      </button>
      <ControlsGuide system={system} padName={props.padName ?? null} />
    </>
  )
}
