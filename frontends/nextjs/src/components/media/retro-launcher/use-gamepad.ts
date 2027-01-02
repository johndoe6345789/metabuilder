'use client'

import { useEffect, useState } from 'react'
import type { RetroSystem } from '@/hooks/useRetroSession'
import { pressedButtons } from './pad-map'

/** Polls the first connected controller, forwarding changes to the running
 *  game. Returns the controller's name, or null when none is visible.
 *  Browsers hide a controller until one of its buttons is pressed. */
export function useGamepad(
  active: boolean,
  system: RetroSystem | null,
  sendInput: (button: string, pressed: boolean) => Promise<void>
): string | null {
  const [name, setName] = useState<string | null>(null)

  useEffect(() => {
    let held = new Set<string>()
    let frame = 0
    const poll = () => {
      // getGamepads is missing outside secure contexts and in jsdom.
      const pads =
        typeof navigator.getGamepads === 'function'
          ? navigator.getGamepads()
          : []
      const pad = Array.from(pads).find(p => p !== null && p.connected)
      setName(pad?.id ?? null)
      if (active) {
        const now = pad ? pressedButtons(pad, system) : new Set<string>()
        now.forEach(b => {
          if (!held.has(b)) void sendInput(b, true)
        })
        held.forEach(b => {
          if (!now.has(b)) void sendInput(b, false)
        })
        held = now
      }
      frame = requestAnimationFrame(poll)
    }
    frame = requestAnimationFrame(poll)
    return () => {
      cancelAnimationFrame(frame)
      held.forEach(b => {
        void sendInput(b, false)
      })
    }
  }, [active, system, sendInput])

  return name
}
