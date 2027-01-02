'use client'

import type { RetroSession } from '@/hooks/useRetroSession'
import { GameStream } from './GameStream'
import { GamepadPad } from './GamepadPad'
import { ControlsGuide } from './ControlsGuide'
import s from '../RetroLauncher.module.scss'

export interface SessionViewProps {
  session: RetroSession
  onPress: (button: string, pressed: boolean) => void
  onStop: () => void
  padName?: string | null
}

export function SessionView(props: SessionViewProps) {
  const { session, onPress, onStop, padName = null } = props
  return (
    <>
      <GameStream
        url={session.streamUrl}
        title={`${session.system.toUpperCase()} — session ${session.id.slice(0, 8)}`}
      />
      <GamepadPad onPress={onPress} />
      <button className={s.stopBtn} onClick={onStop}>
        Stop session
      </button>
      <ControlsGuide system={session.system} padName={padName} />
    </>
  )
}
